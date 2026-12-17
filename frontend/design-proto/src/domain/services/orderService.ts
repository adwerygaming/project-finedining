import { t } from '../../i18n/id'
import { repository } from '../../data/repositories'
import { DomainError, type Actor, type Order, type OrderStatus } from '../model'
import { activityLogService } from './activityLogService'
import { authorizeCustomer, billingRoles, requireStaff, type CommandContext } from './context'

export type CartLine = { menuItemId: string; quantity: number }
const next: Record<OrderStatus, OrderStatus[]> = { Pending: ['Preparing', 'Cancelled'], Preparing: ['Ready', 'Cancelled'], Ready: ['Completed', 'Cancelled'], Completed: [], Cancelled: [] }

export const orderService = {
  quote(db: CommandContext['db'], cart: CartLine[]) {
    if (!cart.length) throw new DomainError('invalid', t('add_an_item_before_checking_out'))
    const quantities = new Map<string, number>()
    for (const item of cart) {
      if (!Number.isSafeInteger(item.quantity) || item.quantity < 1) throw new DomainError('invalid', t('quantities_must_be_positive_whole_numbers'))
      quantities.set(item.menuItemId, (quantities.get(item.menuItemId) ?? 0) + item.quantity)
    }
    const menu = repository(db, 'menuItems')
    const lines = [...quantities].map(([menuItemId, quantity]) => {
      const item = menu.find(menuItemId)
      if (!item?.available) throw new DomainError('invalid', t('an_item_is_no_longer_available_update'))
      if (!Number.isSafeInteger(quantity)) throw new DomainError('invalid', t('the_requested_quantity_is_too_large'))
      return { menuItemId, quantity, name: item.name, unitPrice: item.promotionalPrice ?? item.price }
    })
    const subtotal = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0)
    const tax = Math.round(subtotal * (db.settings.taxBps / 10_000))
    const serviceCharge = Math.round(subtotal * (db.settings.serviceBps / 10_000))
    const total = subtotal + tax + serviceCharge
    if (!Number.isSafeInteger(total)) throw new DomainError('invalid', t('the_order_total_is_too_large'))
    return { lines, subtotal, tax, serviceCharge, total }
  },
  create(ctx: CommandContext, actor: Actor, input: { customerId: string; reservationId?: string; cart: CartLine[] }) {
    authorizeCustomer(ctx.db, actor, input.customerId, billingRoles)
    if (input.reservationId && repository(ctx.db, 'reservations').find(input.reservationId)?.customerId !== input.customerId) {
      throw new DomainError('invalid', t('choose_a_reservation_that_belongs_to_this'))
    }
    const order: Order = { ...orderService.quote(ctx.db, input.cart), id: `ORD-${ctx.id()}`, customerId: input.customerId, reservationId: input.reservationId, status: 'Pending', createdAt: ctx.now }
    repository(ctx.db, 'orders').put(order)
    activityLogService.record(ctx, actor, 'order.created', order.id)
    return order
  },
  transition(ctx: CommandContext, actor: Actor, id: string, status: OrderStatus) {
    requireStaff(ctx.db, actor, billingRoles)
    const orders = repository(ctx.db, 'orders')
    const order = orders.find(id)
    if (!order) throw new DomainError('not-found', t('order_not_found'))
    if (!next[order.status].includes(status)) throw new DomainError('transition', t('this_order_cannot_move_to_the_selected'))
    const paid = ctx.db.transactions.some(tx => tx.orderId === id && tx.status === 'Paid')
    if (status === 'Cancelled' && paid) throw new DomainError('transition', t('a_paid_order_cannot_be_cancelled_in'))
    if (status === 'Completed' && !paid) throw new DomainError('transition', t('record_a_successful_payment_before_completing_the'))
    const updated = orders.put({ ...order, status })
    activityLogService.record(ctx, actor, `order.${status.toLowerCase()}`, id)
    return updated
  },
}
