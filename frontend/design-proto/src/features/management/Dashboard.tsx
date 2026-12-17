import { t, displayActivity, displayLabel } from '../../i18n/id'
import { restaurantDate, type Database } from '../../domain/model'
import { activityLogService } from '../../domain/services/activityLogService'
import { tableService } from '../../domain/services/tableService'
import { Badge, Card, EmptyState } from '../../ui/surfaces'
import { currency, dateLabel, Heading, Icon } from './shared'

export function Dashboard({ db, now, canBook }: { db: Database; now: number; canBook: boolean }) {
  const zone = db.settings.timeZone
  const today = restaurantDate(now, zone)
  const todays = db.reservations.filter(r => restaurantDate(r.start, zone) === today)
  const upcoming = db.reservations.filter(r => r.end > now && ['Pending', 'Confirmed', 'Checked-In'].includes(r.status)).sort((a, b) => a.start - b.start).slice(0, 5)
  const tableStatuses = db.tables.map(table => tableService.status(db, table, now))
  const available = tableStatuses.filter(status => status === 'Available').length
  const occupied = tableStatuses.filter(status => status === 'Occupied').length
  const reserved = tableStatuses.filter(status => status === 'Reserved').length
  const maintenance = tableStatuses.length - available - occupied - reserved
  const paid = db.transactions.filter(tx => tx.status === 'Paid' && restaurantDate(tx.createdAt, zone) === today).reduce((sum, tx) => sum + tx.amount, 0)
  const metrics = [
    { title: t('reservations_today'), value: todays.length, note: t('all_stages'), icon: 'reservations' },
    { title: t('pending_approval'), value: db.reservations.filter(r => r.status === 'Pending').length, note: t('across_all_dates'), icon: 'clock' },
    { title: t('available_tables'), value: available, note: t('0_occupied_now', occupied), icon: 'tables' },
    { title: t('revenue_today'), value: currency(paid), note: t('simulated_paid_transactions'), icon: 'revenue' },
  ] as const
  const distribution = [
    { label: 'Available', count: available, color: 'bg-success' }, { label: 'Reserved', count: reserved, color: 'bg-warning' },
    { label: 'Occupied', count: occupied, color: 'bg-burgundy' }, { label: 'Maintenance', count: maintenance, color: 'bg-muted' },
  ] as const
  return <>
    <Heading title={t('dashboard')} description={t('a_live_overview_of_reservations_seating_and')} action={canBook && <a href="#/management/reservations/new" className="inline-flex min-h-11 items-center rounded-md bg-burgundy px-4 font-bold text-white hover:bg-wine">{t('new_reservation')}</a>} />
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(metric => <Card key={metric.title} className="p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2"><p className="font-semibold text-muted">{metric.title}</p><span className="grid size-9 shrink-0 place-items-center rounded-md bg-blush text-burgundy"><Icon name={metric.icon} /></span></div>
      <p className="mt-3 text-section font-extrabold tracking-tight">{metric.value}</p><p className="mt-1 text-muted">{metric.note}</p>
    </Card>)}</div>
    <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-subheading font-extrabold">{t('upcoming_reservations')}</h2><p className="mt-1 text-muted">{t('active_and_next_scheduled_bookings')}</p></div>
        {canBook && <a className="inline-flex min-h-11 items-center font-bold text-burgundy hover:underline" href="#/management/reservations">{t('view_all')}</a>}</div>
        {upcoming.length ? <ul className="divide-y divide-line">{upcoming.map(r => <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
          <div>{canBook ? <a href={`#/management/reservations/${r.id}`} className="inline-flex min-h-11 items-center font-bold text-burgundy hover:underline">{db.customers.find(c => c.id === r.customerId)?.name}</a> : <p className="font-bold">{r.tableId} · {r.guests} {t('guests_2')}</p>}
          <p className="text-muted">{dateLabel(r.start, zone)}{canBook && t('0_guests_1', r.guests, r.tableId)}</p></div>
          <Badge kind="reservation" status={r.status} />
        </li>)}</ul> : <EmptyState title={t('no_upcoming_bookings')} description={t('upcoming_and_checked_in_reservations_will_appear')} />}
      </Card>
      <Card><h2 className="text-subheading font-extrabold">{t('table_occupancy')}</h2><p className="mt-1 text-muted">{t('current_dining_room_status')}</p>
        <div className="mt-5 text-heading font-extrabold">{db.tables.length ? Math.round(occupied / db.tables.length * 100) : 0}% <span className="text-sm font-semibold text-muted">{t('occupied')}</span></div>
        <div aria-hidden="true" className="my-4 flex h-3 overflow-hidden rounded-full bg-cream">{distribution.filter(item => item.count).map(item => <span key={item.label} className={item.color} style={{ flex: item.count }} />)}</div>
        <ul className="grid gap-3">{distribution.map(item => <li key={item.label} className="flex items-center gap-2"><span aria-hidden="true" className={`size-2.5 rounded-full ${item.color}`} />{displayLabel(item.label)}<strong className="ml-auto">{item.count}</strong></li>)}</ul>
      </Card>
    </div>
    <div className="grid gap-4 xl:grid-cols-[1fr_1.6fr]">
      <Card><h2 className="text-subheading font-extrabold">{t('today_s_booking_status')}</h2><dl className="mt-4 grid gap-3">{(['Pending', 'Confirmed', 'Checked-In'] as const).map(status => <div key={status} className="flex justify-between gap-3 border-b border-line pb-2"><dt><Badge kind="reservation" status={status} /></dt><dd className="font-bold">{todays.filter(r => r.status === status).length}</dd></div>)}</dl></Card>
      <Card><h2 className="text-subheading font-extrabold">{t('recent_activity')}</h2><ul className="mt-2 divide-y divide-line">
        {activityLogService.list(db).slice(0, 4).map(log => <li key={log.id} className="flex flex-wrap items-center justify-between gap-2 py-3"><span className="inline-flex items-center gap-2 font-semibold capitalize"><Icon name="activity" className="size-4 text-burgundy" />{displayActivity(log.action)}</span><span className="text-muted">{dateLabel(log.createdAt, zone)}</span></li>)}
      </ul>{!db.activityLogs.length && <p className="mt-3 text-muted">{t('no_activity_recorded_yet')}</p>}</Card>
    </div>
  </>
}
