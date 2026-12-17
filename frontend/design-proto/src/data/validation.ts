import { areas, bookingOptions, methods, orderStatuses, reservationStatuses, roles, type Database } from '../domain/model'

type Check = (value: unknown) => boolean
const text = (v: unknown): v is string => typeof v === 'string'
const nonempty: Check = v => text(v) && !!v.trim()
const bool: Check = v => typeof v === 'boolean'
const number = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0
const integer: Check = v => number(v) && Number.isSafeInteger(v)
const positive: Check = v => integer(v) && Number(v) > 0
const instant: Check = v => integer(v) && Number(v) <= 8.64e15
const time: Check = v => text(v) && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v)
const zone: Check = v => {
  if (!nonempty(v)) return false
  try { new Intl.DateTimeFormat('en', { timeZone: String(v) }); return true } catch { return false }
}
const oneOf = (values: readonly string[]): Check => v => text(v) && values.includes(v)
const optional = (check: Check): Check => v => v === undefined || check(v)
const list = (check: Check): Check => v => Array.isArray(v) && v.every(check)
const shape = (fields: Record<string, Check>): Check => v =>
  typeof v === 'object' && v !== null && !Array.isArray(v) && Object.entries(fields).every(([key, check]) => check((v as Record<string, unknown>)[key]))
const entities = (fields: Record<string, Check>) => list(shape({ id: nonempty, ...fields }))
const rate: Check = v => integer(v) && Number(v) <= 10000

const validShape = shape({
  tables: entities({ area: oneOf(areas), capacity: positive, maintenance: bool }),
  customers: entities({ name: nonempty, email: nonempty, phone: text }),
  reservations: entities({ customerId: nonempty, tableId: nonempty, guests: positive, start: instant, end: instant, status: oneOf(reservationStatuses),
    source: oneOf(['Online', 'Staff', 'Walk-in']), notes: text, options: list(oneOf(bookingOptions)), preOrderMenuIds: list(nonempty),
    checkedInAt: optional(instant), checkedOutAt: optional(instant) }),
  menuCategories: entities({ name: nonempty }),
  menuItems: entities({ categoryId: nonempty, name: nonempty, description: text, price: integer, available: bool, promotionalPrice: optional(integer) }),
  orders: entities({ customerId: nonempty, reservationId: optional(nonempty), status: oneOf(orderStatuses), createdAt: instant,
    lines: list(shape({ menuItemId: nonempty, name: nonempty, unitPrice: integer, quantity: positive })), subtotal: integer, tax: integer, serviceCharge: integer, total: integer }),
  transactions: entities({ orderId: nonempty, amount: integer, method: oneOf(methods), status: oneOf(['Paid', 'Failed']), createdAt: instant, simulated: v => v === true }),
  staff: entities({ name: nonempty, email: nonempty, role: oneOf(roles), active: bool }),
  suppliers: entities({ name: nonempty, phone: text }),
  inventoryItems: entities({ supplierId: nonempty, name: nonempty, unit: nonempty, stock: number, reorderAt: number }),
  activityLogs: entities({ actor: v => v === null || shape({ kind: oneOf(['staff', 'customer']), id: nonempty })(v), action: nonempty, entityId: nonempty, createdAt: instant,
    staffAudit: optional(shape({ username: nonempty, role: oneOf(roles), source: oneOf(['BP2', 'PWL']) })) }),
  notifications: entities({ customerId: nonempty, message: nonempty, read: bool, createdAt: instant }),
  settings: shape({ restaurantName: nonempty, timeZone: zone, opensAt: time, closesAt: time, durationMinutes: positive, cancellationMinutes: integer,
    taxBps: rate, serviceBps: rate, reservationPolicy: text, cancellationPolicy: text, notificationsEnabled: bool }),
})

export function isDatabase(value: unknown): value is Database {
  if (!validShape(value)) return false
  const db = value as Database
  const index = <T extends { id: string }>(records: T[]) => new Map(records.map(item => [item.id, item]))
  const tables = index(db.tables), customers = index(db.customers), reservations = index(db.reservations)
  const categories = index(db.menuCategories), menu = index(db.menuItems), orders = index(db.orders), suppliers = index(db.suppliers)
  const unique = (records: { id: string }[]) => index(records).size === records.length
  const paid = db.transactions.filter(tx => tx.status === 'Paid')
  return [db.tables, db.customers, db.reservations, db.menuCategories, db.menuItems, db.orders, db.transactions, db.staff, db.suppliers,
    db.inventoryItems, db.activityLogs, db.notifications].every(unique)
    && db.reservations.every(r => customers.has(r.customerId) && tables.has(r.tableId) && r.start < r.end
      && r.preOrderMenuIds.every(id => menu.has(id))
      && (r.status !== 'Checked-In' || r.checkedInAt !== undefined)
      && (r.status !== 'Completed' || (r.checkedInAt !== undefined && r.checkedOutAt !== undefined && r.checkedOutAt >= r.checkedInAt)))
    && db.menuItems.every(item => categories.has(item.categoryId) && (item.promotionalPrice === undefined || item.promotionalPrice <= item.price))
    && db.orders.every(order => customers.has(order.customerId) && (!order.reservationId || reservations.get(order.reservationId)?.customerId === order.customerId)
      && order.lines.length > 0 && order.lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0) === order.subtotal
      && order.total === order.subtotal + order.tax + order.serviceCharge)
    && db.transactions.every(tx => orders.get(tx.orderId)?.total === tx.amount)
    && new Set(paid.map(tx => tx.orderId)).size === paid.length
    && db.inventoryItems.every(item => suppliers.has(item.supplierId))
    && db.notifications.every(item => customers.has(item.customerId))
}
