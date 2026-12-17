import { t, displayLabel } from '../../i18n/id'
import { useState, type FormEvent } from 'react'
import { restaurantStore } from '../../data/store'
import { minute, type Actor, type Database, type Reservation } from '../../domain/model'
import { reservationService } from '../../domain/services/reservationService'
import { tableService } from '../../domain/services/tableService'
import { Button, Checkbox, DatePicker, Input, Select, Textarea } from '../../ui/controls'
import { dateTimeFields, parseSlot } from './shared'

export function ReservationForm({ db, now, actor, reservation, onSave, onCancel }: { db: Database; now: number; actor: Actor; reservation?: Reservation; onSave: (reservation: Reservation) => void; onCancel: () => void }) {
  const zone = db.settings.timeZone
  const initial = dateTimeFields(reservation?.start ?? now + 60 * minute, zone)
  const [date, setDate] = useState(initial.date)
  const [time, setTime] = useState(initial.time)
  const [guests, setGuests] = useState(String(reservation?.guests ?? 2))
  const [tableId, setTableId] = useState(reservation?.tableId ?? '')
  const [customerId, setCustomerId] = useState(reservation?.customerId ?? '')
  const [notes, setNotes] = useState(reservation?.notes ?? '')
  const [walkIn, setWalkIn] = useState(false)
  const [error, setError] = useState('')
  const start = walkIn ? now : reservation && date === initial.date && time === initial.time ? reservation.start : parseSlot(date, time, zone)
  const duration = db.settings.durationMinutes * minute
  const options = tableService.available(db, { start, end: start + duration, guests: Number(guests), ignoreId: reservation?.id })
  const original = reservation && db.tables.find(t => t.id === reservation.tableId)
  const includeOriginal = original && start === reservation?.start && Number(guests) === reservation.guests && !options.some(t => t.id === original.id)
  const choices = includeOriginal ? [...options, original] : options
  const selected = choices.some(t => t.id === tableId) ? tableId : ''
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    try {
      const input = { start, guests: Number(guests), tableId: selected, customerId, notes }
      const saved = restaurantStore.execute(ctx => reservation ? reservationService.reschedule(ctx, actor, reservation.id, input) : reservationService.create(ctx, actor, input, walkIn))
      onSave(saved)
    } catch (failure) { setError((failure as Error).message) }
  }
  return <form className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
    {!reservation && <div className="sm:col-span-2"><Checkbox label={t('walk_in_seat_the_party_now')} checked={walkIn} onChange={e => setWalkIn(e.target.checked)} /></div>}
    <Select label={t('guest_account')} required value={customerId} disabled={!!reservation} onChange={e => setCustomerId(e.target.value)}><option value="">{t('select_a_guest')}</option>{db.customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
    <Input label={t('party_size')} type="number" min={1} step={1} required value={guests} onChange={e => setGuests(e.target.value)} />
    {!walkIn && <><DatePicker label={t('reservation_date')} required value={date} onChange={setDate} /><Input label={t('reservation_time')} type="time" required value={time} onChange={e => setTime(e.target.value)} hint={zone} /></>}
    <div className="sm:col-span-2"><Select label={t('table')} required value={selected} onChange={e => setTableId(e.target.value)} hint={!choices.length ? t('no_tables_meet_these_seating_and_time') : t('0_eligible_tables', choices.length)}>
      <option value="">{t('select_a_table')}</option>{choices.map(table => <option key={table.id} value={table.id}>{table.id} · {displayLabel(table.area)} · {table.capacity} {t('seats')}</option>)}
    </Select></div>
    <div className="sm:col-span-2"><Textarea label={t('special_requests')} value={notes} onChange={e => setNotes(e.target.value)} /></div>
    {error && <p role="alert" className="text-danger sm:col-span-2">{error}</p>}
    <div className="flex flex-wrap gap-2 sm:col-span-2"><Button type="submit">{reservation ? t('save_changes') : walkIn ? t('check_in_walk_in') : t('create_reservation')}</Button><Button variant="secondary" onClick={onCancel}>{t('cancel')}</Button></div>
  </form>
}
