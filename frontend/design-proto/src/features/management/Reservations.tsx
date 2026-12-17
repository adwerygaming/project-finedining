import { t, displayLabel, displayActivity, displayContent } from '../../i18n/id'
import { useState } from 'react'
import { restaurantStore } from '../../data/store'
import { reservationStatuses, restaurantDate, type Actor, type Database, type Reservation } from '../../domain/model'
import { activityLogService } from '../../domain/services/activityLogService'
import { reservationService } from '../../domain/services/reservationService'
import { Button, DatePicker, Input, Select } from '../../ui/controls'
import { DataTable } from '../../ui/navigation'
import { Badge, Card, ConfirmDialog, EmptyState, Toast } from '../../ui/surfaces'
import { ReservationForm } from './ReservationForm'
import { dateLabel, Heading } from './shared'

const base = '#/management/reservations'
const openReservation = (id: string) => { location.hash = `${base}/${id}` }
const actionLabels = { approve: t('approve'), reject: t('reject'), checkIn: t('check_in'), checkOut: t('check_out'), noShow: t('mark_no_show'), cancel: t('cancel_reservation') }
type Action = keyof typeof actionLabels

function ReservationDetail({ db, now, actor, booking }: { db: Database; now: number; actor: Actor; booking: Reservation }) {
  const [edit, setEdit] = useState(false)
  const [action, setAction] = useState<Action>()
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const zone = db.settings.timeZone
  const guest = db.customers.find(customer => customer.id === booking.customerId)
  const active = booking.status === 'Pending' || booking.status === 'Confirmed'
  const deadline = reservationService.cancellationDeadline(db, booking)
  const actions: Action[] = booking.status === 'Pending' ? [...(booking.end > now ? ['approve' as const] : []), 'reject'] :
    booking.status === 'Confirmed' ? [...(booking.end > now ? ['checkIn' as const] : []), ...(now >= booking.start ? ['noShow' as const] : [])] : booking.status === 'Checked-In' ? ['checkOut'] : []
  if (active && now < deadline) actions.push('cancel')
  const fields = [
    [t('reservation_id'), booking.id], [t('guest'), guest?.name ?? t('unknown_guest')], [t('seating'), `${booking.tableId} · ${displayLabel(db.tables.find(t => t.id === booking.tableId)?.area ?? t('unknown_area'))}`],
    [t('party_size'), String(booking.guests)], [t('starts'), dateLabel(booking.start, zone)], [t('ends'), dateLabel(booking.end, zone)],
    [t('source'), displayLabel(booking.source)], [t('special_requests'), booking.notes || t('none')],
    ...(booking.options.length ? [[t('booking_options'), booking.options.map(displayLabel).join(', ')]] : []),
    ...(booking.preOrderMenuIds.length ? [[t('pre_order_selections'), booking.preOrderMenuIds.map(id => displayContent(db.menuItems.find(item => item.id === id)?.name ?? id)).join(', ')]] : []),
    ...(active ? [[t('cancellation_deadline'), dateLabel(deadline, zone)]] : []),
    ...(booking.checkedInAt !== undefined ? [[t('checked_in'), dateLabel(booking.checkedInAt, zone)]] : []),
    ...(booking.checkedOutAt !== undefined ? [[t('checked_out'), dateLabel(booking.checkedOutAt, zone)]] : []),
  ]
  const logs = activityLogService.list(db, booking.id)
  return <>
    <a href={base} className="inline-flex min-h-11 w-fit items-center font-bold text-burgundy hover:underline">{t('all_reservations')}</a>
    <Heading title={edit ? t('edit_reservation') : guest?.name ?? t('reservation_details')} description={edit ? t('update_the_seating_time_party_size_or') : t('review_the_booking_and_manage_its_service')} action={<Badge kind="reservation" status={booking.status} />} />
    <Card>
      {edit ? <ReservationForm db={db} now={now} actor={actor} reservation={booking} onCancel={() => setEdit(false)} onSave={() => { setEdit(false); setMessage(t('reservation_updated')) }} /> :
        <><dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{fields.map(([name, value]) => <div key={name} className="min-w-0"><dt className="font-semibold text-muted">{name}</dt><dd className="mt-1 font-bold break-words">{value}</dd></div>)}</dl>
        {active && now >= deadline && <p className="mt-4 text-muted">{t('the_cancellation_deadline_has_passed')}</p>}
        {(active || !!actions.length) && <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-4">
          {actions.map(item => <Button key={item} variant={['reject', 'cancel', 'noShow'].includes(item) ? 'secondary' : 'primary'} onClick={() => { setError(''); setAction(item) }}>{actionLabels[item]}</Button>)}
          {active && <Button variant="secondary" onClick={() => { setError(''); setEdit(true) }}>{t('edit_reschedule')}</Button>}
        </div>}</>}
      {error && <p role="alert" className="mt-4 text-danger">{error}</p>}
    </Card>
    <Card><h2 className="text-subheading font-extrabold">{t('reservation_history')}</h2>
      {logs.length ? <ul className="mt-2 divide-y divide-line">{logs.map(log => <li key={log.id} className="flex flex-wrap justify-between gap-2 py-3"><strong className="capitalize">{displayActivity(log.action)}</strong><span className="text-muted">{dateLabel(log.createdAt, zone)}</span></li>)}</ul> : <p className="mt-3 text-muted">{t('no_activity_has_been_recorded_for_this')}</p>}
    </Card>
    <ConfirmDialog open={!!action} title={action ? `${actionLabels[action]}?` : t('confirm_action')} message={t('this_updates_the_shared_booking_record_and')} confirmLabel={action && actionLabels[action]} onClose={() => setAction(undefined)} onConfirm={() => {
      if (!action) return
      setAction(undefined)
      try {
        const saved = restaurantStore.execute(ctx => action === 'cancel' ? reservationService.cancel(ctx, actor, booking.id) : reservationService.transition(ctx, actor, booking.id, action))
        setMessage(t('reservation_updated_0', displayLabel(saved.status)))
      } catch (failure) { setError((failure as Error).message) }
    }} />
    <Toast message={message} onDismiss={() => setMessage('')} />
  </>
}

function Schedule({ rows, db, now }: { rows: Reservation[]; db: Database; now: number }) {
  const zone = db.settings.timeZone
  const [date, setDate] = useState(() => restaurantDate(now, zone))
  const move = (days: number) => {
    const instant = Date.parse(`${date}T00:00:00Z`)
    if (Number.isFinite(instant)) setDate(new Date(instant + days * 86400000).toISOString().slice(0, 10))
  }
  const dayRows = rows.filter(r => restaurantDate(r.start, zone) === date).sort((a, b) => a.start - b.start)
  return <div className="grid gap-4"><div className="flex flex-wrap items-end gap-2"><Button variant="secondary" onClick={() => move(-1)}>{t('previous_day')}</Button><DatePicker label={t('calendar_date')} value={date} onChange={setDate} /><Button variant="secondary" onClick={() => move(1)}>{t('next_day')}</Button><Button variant="ghost" onClick={() => setDate(restaurantDate(now, zone))}>{t('today')}</Button></div>
    {dayRows.length ? <ul className="divide-y divide-line rounded-md border border-line">{dayRows.map(r => <li key={r.id} className="flex flex-wrap items-center gap-3 px-4 py-2">
      <strong>{dateLabel(r.start, zone, { timeStyle: 'short' })}</strong><a href={`${base}/${r.id}`} className="inline-flex min-h-11 items-center font-bold text-burgundy hover:underline">{db.customers.find(c => c.id === r.customerId)?.name} · {r.tableId}</a><Badge kind="reservation" status={r.status} />
    </li>)}</ul> : <EmptyState title={t('no_bookings_for_this_date')} description={t('try_another_date_or_clear_the_reservation')} />}
  </div>
}

export function Reservations({ db, now, actor, reservationId }: { db: Database; now: number; actor: Actor; reservationId?: string }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [view, setView] = useState<'list' | 'calendar' | 'history'>('list')
  const [revision, setRevision] = useState(0)
  const [notice, setNotice] = useState('')
  if (reservationId === 'new') return <>
    <Heading title={t('new_reservation_2')} description={t('book_a_table_for_an_existing_guest')} />
    <Card><ReservationForm db={db} now={now} actor={actor} onCancel={() => { location.hash = base }} onSave={saved => { setNotice(t('reservation_created_0', displayLabel(saved.status))); openReservation(saved.id) }} /></Card>
  </>
  if (reservationId) {
    const booking = db.reservations.find(r => r.id === reservationId)
    return <>{booking ? <ReservationDetail key={booking.id} db={db} now={now} actor={actor} booking={booking} /> : <EmptyState title={t('reservation_not_found_2')} description={t('this_booking_may_no_longer_exist_in')} action={<a className="inline-flex min-h-11 items-center font-bold text-burgundy underline" href={base}>{t('all_reservations_2')}</a>} />}
      {notice && <Toast message={notice} onDismiss={() => setNotice('')} />}
    </>
  }
  const name = (r: Reservation) => db.customers.find(c => c.id === r.customerId)?.name ?? t('unknown_guest')
  const rows = db.reservations.filter(r => (!status || r.status === status)
    && (view !== 'history' || ['Completed', 'Cancelled', 'Rejected', 'No-Show'].includes(r.status))
    && `${r.id} ${r.tableId} ${name(r)}`.toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => b.start - a.start)
  return <>
    <Heading title={t('reservations')} description={t('plan_upcoming_service_and_manage_every_stage')} action={<a className="inline-flex min-h-11 items-center rounded-md bg-burgundy px-4 font-bold text-white hover:bg-wine" href={`${base}/new`}>{t('new_reservation')}</a>} />
    <Card><div className="mb-4 flex flex-wrap gap-2" aria-label={t('reservation_views')} role="group">
      {(['list', 'calendar', 'history'] as const).map(item => <Button key={item} className="capitalize" variant={view === item ? 'primary' : 'secondary'} aria-pressed={view === item} onClick={() => { setView(item); setStatus(''); setRevision(revision + 1) }}>{displayLabel(item)}</Button>)}
    </div>
    <div className="mb-5 grid gap-3 sm:grid-cols-[2fr_1fr]">
      <Input label={t('search_reservations')} type="search" placeholder={t('guest_table_or_booking_id')} value={query} onChange={e => { setQuery(e.target.value); setRevision(revision + 1) }} />
      <Select label={t('status')} value={status} onChange={e => { setStatus(e.target.value); setRevision(revision + 1) }}><option value="">{t('all_statuses')}</option>{reservationStatuses.map(item => <option key={item} value={item}>{displayLabel(item)}</option>)}</Select>
    </div>
    {view === 'calendar' ? <Schedule rows={rows} db={db} now={now} /> : <DataTable key={revision} rows={rows} rowKey={r => r.id} label={t('reservations')} pageSize={6} columns={[
      { key: 'guest', label: t('guest'), sortValue: name, render: r => <a className="inline-flex min-h-11 items-center font-bold text-burgundy hover:underline" href={`${base}/${r.id}`}>{name(r)}</a> },
      { key: 'date', label: t('date_and_time'), sortValue: r => r.start, render: r => dateLabel(r.start, db.settings.timeZone) },
      { key: 'party', label: t('guests'), sortValue: r => r.guests, render: r => r.guests },
      { key: 'table', label: t('table'), sortValue: r => r.tableId, render: r => r.tableId },
      { key: 'status', label: t('status'), sortValue: r => r.status, render: r => <Badge kind="reservation" status={r.status} /> },
    ]} />}</Card>
  </>
}
