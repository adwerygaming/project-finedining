import { t } from '../../i18n/id'
import { DomainError, type Actor, type Database, type Staff } from '../model'

export interface CommandContext { db: Database; now: number; id: () => string }
export function requireStaff(db: Database, actor: Actor, roles: Staff['role'][]) {
  if (actor.kind !== 'staff' || !db.staff.some(staff => staff.id === actor.id && staff.active && roles.includes(staff.role))) {
    throw new DomainError('forbidden', t('this_action_is_not_available_to_your'))
  }
}
export const bookingRoles: Staff['role'][] = ['Super Admin', 'Manager', 'Receptionist']
export const billingRoles: Staff['role'][] = ['Super Admin', 'Manager', 'Cashier']
export function authorizeCustomer(db: Database, actor: Actor, customerId: string, staffRoles: Staff['role'][]) {
  if (actor.kind === 'staff') requireStaff(db, actor, staffRoles)
  else if (actor.kind !== 'customer' || actor.id !== customerId) throw new DomainError('forbidden', t('you_can_only_manage_your_own_records'))
  if (!db.customers.some(customer => customer.id === customerId)) throw new DomainError('not-found', t('customer_not_found'))
}
