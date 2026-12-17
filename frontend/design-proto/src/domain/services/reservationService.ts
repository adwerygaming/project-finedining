import { t, displayLabel } from '../../i18n/id'
import { repository } from '../../data/repositories'
import { bookingOptions, DomainError, minute, restaurantDate, type Actor, type Database, type Reservation } from '../model'
import { activityLogService } from './activityLogService'
import { authorizeCustomer, bookingRoles, requireStaff, type CommandContext } from './context'
import { tableService } from './tableService'

type Booking = Pick<Reservation, 'customerId' | 'tableId' | 'start' | 'guests'> & Partial<Pick<Reservation, 'notes' | 'options' | 'preOrderMenuIds'>>
const transitions = {
  approve: ['Pending', 'Confirmed'], reject: ['Pending', 'Rejected'],
  checkIn: ['Confirmed', 'Checked-In'], checkOut: ['Checked-In', 'Completed'], noShow: ['Confirmed', 'No-Show'],
} as const

function get(db: Database, id: string) {
  const booking = repository(db, 'reservations').find(id)
  if (!booking) throw new DomainError('not-found', t('reservation_not_found'))
  return booking
}
function slot({ db }: CommandContext, input: Pick<Booking, 'start' | 'tableId' | 'guests'>, ignoreId?: string) {
  const end = input.start + db.settings.durationMinutes * minute
  if (!Number.isSafeInteger(input.start) || input.start < 0 || !Number.isSafeInteger(end) || end > 8.64e15 || !Number.isSafeInteger(input.guests) || input.guests < 1) {
    throw new DomainError('invalid', t('enter_a_valid_date_time_and_guest'))
  }
  const table = repository(db, 'tables').find(input.tableId)
  if (!table || table.maintenance || table.capacity < input.guests) throw new DomainError('invalid', t('select_an_active_table_with_enough_seats'))
  if (tableService.conflict(db, input.tableId, input.start, end, ignoreId)) throw new DomainError('conflict', t('this_table_is_already_reserved_or_occupied'))
  return end
}
function save(ctx: CommandContext, actor: Actor, reservation: Reservation, action: string) {
  repository(ctx.db, 'reservations').put(reservation)
  activityLogService.record(ctx, actor, `reservation.${action}`, reservation.id)
  if (ctx.db.settings.notificationsEnabled) repository(ctx.db, 'notifications').put({
    id: `N-${ctx.id()}`, customerId: reservation.customerId, message: t('reservation_notification', reservation.id, displayLabel(action === 'rescheduled' ? 'Rescheduled' : reservation.status)), read: false, createdAt: ctx.now,
  })
  return reservation
}

export const reservationService = {
  conflict: tableService.conflict,
  cancellationDeadline(db: Database, reservation: Reservation) {
    return reservation.start - db.settings.cancellationMinutes * minute
  },
  create(ctx: CommandContext, actor: Actor, input: Booking, walkIn = false) {
    authorizeCustomer(ctx.db, actor, input.customerId, bookingRoles)
    if (walkIn) requireStaff(ctx.db, actor, bookingRoles)
    const start = walkIn ? ctx.now : input.start
    if (start < ctx.now) throw new DomainError('invalid', t('choose_a_reservation_time_that_has_not'))
    const end = slot(ctx, { ...input, start })
    const options = [...new Set(input.options ?? [])]
    const preOrderMenuIds = [...new Set(input.preOrderMenuIds ?? [])]
    if (options.some(option => !bookingOptions.includes(option)) || preOrderMenuIds.some(id => !ctx.db.menuItems.some(item => item.id === id && item.available))) {
      throw new DomainError('invalid', t('choose_valid_booking_options_and_available_pre'))
    }
    const date = restaurantDate(start, ctx.db.settings.timeZone).replace(/-/g, '')
    return save(ctx, actor, {
      id: `RSV-${date}-${ctx.id()}`, customerId: input.customerId, tableId: input.tableId, guests: input.guests,
      start, end, status: walkIn ? 'Checked-In' : actor.kind === 'customer' ? 'Pending' : 'Confirmed',
      source: walkIn ? 'Walk-in' : actor.kind === 'customer' ? 'Online' : 'Staff',
      notes: input.notes?.trim() ?? '', options, preOrderMenuIds, ...(walkIn ? { checkedInAt: ctx.now } : {}),
    }, walkIn ? 'walk-in' : 'created')
  },
  reschedule(ctx: CommandContext, actor: Actor, id: string, input: Pick<Booking, 'start' | 'tableId' | 'guests' | 'notes'>) {
    requireStaff(ctx.db, actor, bookingRoles)
    const r = get(ctx.db, id)
    if (r.status !== 'Pending' && r.status !== 'Confirmed') throw new DomainError('transition', t('only_pending_or_confirmed_bookings_can_be'))
    const changed = input.start !== r.start || input.tableId !== r.tableId || input.guests !== r.guests
    if (changed && input.start < ctx.now) throw new DomainError('invalid', t('select_a_future_reservation_time'))
    const end = changed ? slot(ctx, input, id) : r.end
    return save(ctx, actor, { ...r, start: input.start, tableId: input.tableId, guests: input.guests, end, notes: input.notes?.trim() ?? r.notes }, changed ? 'rescheduled' : 'updated')
  },
  cancel(ctx: CommandContext, actor: Actor, id: string) {
    const r = get(ctx.db, id)
    authorizeCustomer(ctx.db, actor, r.customerId, bookingRoles)
    if (r.status !== 'Pending' && r.status !== 'Confirmed') throw new DomainError('transition', t('only_pending_or_confirmed_bookings_can_be_2'))
    if (ctx.now >= reservationService.cancellationDeadline(ctx.db, r)) throw new DomainError('deadline', t('the_cancellation_deadline_has_passed'))
    return save(ctx, actor, { ...r, status: 'Cancelled' }, 'cancelled')
  },
  transition(ctx: CommandContext, actor: Actor, id: string, action: keyof typeof transitions) {
    requireStaff(ctx.db, actor, bookingRoles)
    const r = get(ctx.db, id)
    const [from, status] = transitions[action]
    if (r.status !== from) throw new DomainError('transition', t('this_action_requires_a_0_reservation', displayLabel(from)))
    if (action === 'noShow' && ctx.now < r.start) throw new DomainError('deadline', t('the_reservation_has_not_started'))
    if (action === 'approve' || action === 'checkIn') {
      if (ctx.now >= r.end) throw new DomainError('deadline', t('this_reservation_window_has_ended'))
      const table = repository(ctx.db, 'tables').find(r.tableId)
      if (!table || table.maintenance || table.capacity < r.guests) throw new DomainError('invalid', t('this_table_can_no_longer_seat_the'))
      const start = action === 'checkIn' ? Math.min(ctx.now, r.start) : r.start
      if (tableService.conflict(ctx.db, r.tableId, start, r.end, id)) throw new DomainError('conflict', t('another_reservation_is_using_this_table'))
    }
    return save(ctx, actor, { ...r, status,
      ...(action === 'checkIn' ? { checkedInAt: ctx.now } : {}),
      ...(action === 'checkOut' ? { checkedOutAt: ctx.now } : {}),
    }, status.toLowerCase())
  },
}
