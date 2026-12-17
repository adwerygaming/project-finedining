export const areas = ['Indoor', 'Outdoor', 'VIP'] as const
export const reservationStatuses = ['Pending', 'Confirmed', 'Checked-In', 'Completed', 'Cancelled', 'Rejected', 'No-Show'] as const
export const orderStatuses = ['Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'] as const
export const roles = ['Super Admin', 'Manager', 'Receptionist', 'Cashier'] as const
export const methods = ['Cash', 'Card', 'Transfer', 'E-wallet'] as const
export const bookingOptions = ['Baby chair', 'Birthday', 'Special occasion', 'Smoke-free'] as const
export type Area = typeof areas[number]
export type ReservationStatus = typeof reservationStatuses[number]
export type OrderStatus = typeof orderStatuses[number]
export type PaymentMethod = typeof methods[number]
export type BookingOption = typeof bookingOptions[number]
export type Actor = { kind: 'staff' | 'customer'; id: string }
export interface Table { id: string; area: Area; capacity: number; maintenance: boolean }
export interface Customer { id: string; name: string; email: string; phone: string }
export interface Reservation {
  id: string; customerId: string; tableId: string; guests: number; start: number; end: number;
  status: ReservationStatus; source: 'Online' | 'Staff' | 'Walk-in'; notes: string; options: BookingOption[];
  preOrderMenuIds: string[]; checkedInAt?: number; checkedOutAt?: number
}
export interface MenuCategory { id: string; name: string }
export interface MenuItem { id: string; categoryId: string; name: string; description: string; price: number; available: boolean; promotionalPrice?: number }
export interface OrderLine { menuItemId: string; name: string; unitPrice: number; quantity: number }
export interface Order {
  id: string; customerId: string; reservationId?: string; status: OrderStatus;
  lines: OrderLine[]; subtotal: number; tax: number; serviceCharge: number; total: number; createdAt: number
}
export interface Transaction { id: string; orderId: string; amount: number; method: PaymentMethod; status: 'Paid' | 'Failed'; createdAt: number; simulated: true }
export interface Staff { id: string; name: string; email: string; role: typeof roles[number]; active: boolean }
export interface Supplier { id: string; name: string; phone: string }
export interface InventoryItem { id: string; supplierId: string; name: string; unit: string; stock: number; reorderAt: number }
export type StaffAudit = { username: string; role: Staff['role']; source: 'BP2' | 'PWL' }
export interface ActivityLog { id: string; actor: Actor | null; action: string; entityId: string; createdAt: number; staffAudit?: StaffAudit }
export interface Settings {
  restaurantName: string; timeZone: string; opensAt: string; closesAt: string;
  durationMinutes: number; cancellationMinutes: number; taxBps: number; serviceBps: number;
  reservationPolicy: string; cancellationPolicy: string; notificationsEnabled: boolean
}
export interface Notification { id: string; customerId: string; message: string; read: boolean; createdAt: number }
export interface Database {
  tables: Table[]; customers: Customer[]; reservations: Reservation[]; menuCategories: MenuCategory[];
  menuItems: MenuItem[]; orders: Order[]; transactions: Transaction[]; staff: Staff[];
  suppliers: Supplier[]; inventoryItems: InventoryItem[]; activityLogs: ActivityLog[];
  notifications: Notification[]; settings: Settings
}
export type EntityKey = Exclude<keyof Database, 'settings'>
export const entityKeys = ['tables', 'customers', 'reservations', 'menuCategories', 'menuItems', 'orders', 'transactions', 'staff', 'suppliers', 'inventoryItems', 'activityLogs', 'notifications'] as const satisfies readonly EntityKey[]
export const minute = 60_000

export function restaurantDate(time: number, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(time)
  return ['year', 'month', 'day'].map(key => parts.find(part => part.type === key)?.value).join('-')
}

export class DomainError extends Error {
  constructor(public code: 'invalid' | 'not-found' | 'forbidden' | 'conflict' | 'transition' | 'deadline' | 'storage', message: string) {
    super(message)
    this.name = 'DomainError'
  }
}
