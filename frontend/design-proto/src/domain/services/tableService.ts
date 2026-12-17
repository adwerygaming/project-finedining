import { t } from '../../i18n/id'
import { repository } from '../../data/repositories'
import { areas, DomainError, type Actor, type Area, type Database, type Table } from '../model'
import { activityLogService } from './activityLogService'
import { bookingRoles, requireStaff, type CommandContext } from './context'

type Slot = { start: number; end: number; guests: number; area?: Area; ignoreId?: string }
const blocking = (status: string) => status === 'Pending' || status === 'Confirmed' || status === 'Checked-In'
const live = (db: Database, id: string, now: number) => db.reservations.some(r => r.tableId === id && blocking(r.status) && (r.status === 'Checked-In' || r.end > now))

export const tableService = {
  conflict(db: Database, tableId: string, start: number, end: number, ignoreId?: string) {
    return db.reservations.find(r => r.id !== ignoreId && r.tableId === tableId && blocking(r.status)
      && (r.status === 'Checked-In' ? end > Math.min(r.start, r.checkedInAt ?? r.start) : start < r.end && r.start < end))
  },
  status(db: Database, table: Table, at: number): 'Available' | 'Reserved' | 'Occupied' | 'Maintenance' {
    if (table.maintenance) return 'Maintenance'
    if (db.reservations.some(r => r.tableId === table.id && r.status === 'Checked-In' && (r.checkedInAt ?? r.start) <= at)) return 'Occupied'
    if (db.reservations.some(r => r.tableId === table.id && (r.status === 'Pending' || r.status === 'Confirmed') && r.start <= at && at < r.end)) return 'Reserved'
    return 'Available'
  },
  available(db: Database, { start, end, guests, area, ignoreId }: Slot) {
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || end <= start || !Number.isSafeInteger(guests) || guests < 1) return []
    return db.tables.filter(table => !table.maintenance && table.capacity >= guests && (!area || area === table.area) && !tableService.conflict(db, table.id, start, end, ignoreId))
  },
  save(ctx: CommandContext, actor: Actor, table: Table, createOnly = false) {
    requireStaff(ctx.db, actor, bookingRoles)
    const clean = { ...table, id: table.id.trim() }
    if (!clean.id || !areas.includes(clean.area) || !Number.isSafeInteger(clean.capacity) || clean.capacity < 1) throw new DomainError('invalid', t('enter_a_table_code_area_and_valid'))
    if (createOnly && repository(ctx.db, 'tables').find(clean.id)) throw new DomainError('conflict', t('this_table_code_already_exists'))
    if (live(ctx.db, clean.id, ctx.now) && (clean.maintenance || ctx.db.reservations.some(r => r.tableId === clean.id && r.guests > clean.capacity && blocking(r.status) && (r.status === 'Checked-In' || r.end > ctx.now)))) {
      throw new DomainError('conflict', t('resolve_active_reservations_before_making_this_table'))
    }
    const saved = repository(ctx.db, 'tables').put(clean)
    activityLogService.record(ctx, actor, 'table.saved', saved.id)
    return saved
  },
  remove(ctx: CommandContext, actor: Actor, id: string) {
    requireStaff(ctx.db, actor, bookingRoles)
    if (ctx.db.reservations.some(r => r.tableId === id)) throw new DomainError('conflict', t('this_table_has_reservation_history_and_cannot'))
    if (!repository(ctx.db, 'tables').remove(id)) throw new DomainError('not-found', t('table_not_found'))
    activityLogService.record(ctx, actor, 'table.deleted', id)
  },
}
