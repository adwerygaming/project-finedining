import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { test } from 'node:test'

registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith('.') && !/\.[a-z]+$/i.test(specifier)) return next(`${specifier}.ts`, context)
    return next(specifier, context)
  },
})

const { createStorage } = await import('../src/data/storage.ts')
const { createStore } = await import('../src/data/store.ts')
const { seedDatabase } = await import('../src/data/seed.ts')
const { guestBookingService } = await import('../src/domain/services/guestBookingService.ts')
const { reservationService } = await import('../src/domain/services/reservationService.ts')
const { tableService } = await import('../src/domain/services/tableService.ts')
const { rememberBooking, savedBookingIds } = await import('../src/features/customer/savedBookings.ts')
const hour = 3_600_000
const initial = Date.parse('2027-01-08T11:00:00+07:00')
const contact = { name: 'Stage Six', email: 'stage6@example.test', phone: '081234567890' }

function fixture() {
  let now = initial, id = 0
  const values = new Map()
  const port = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) }
  const seed = () => ({ ...seedDatabase(initial), reservations: [], orders: [], transactions: [], activityLogs: [] })
  const store = () => createStore(createStorage(() => port, seed), () => now, () => String(++id))
  const bp2 = store(), pwl = store()
  const state = () => pwl.getSnapshot().data
  const staff = { kind: 'staff', id: state().staff.find(s => s.role === 'Manager').id }
  const input = { start: initial + 5 * hour, tableId: 'T01', guests: 2 }
  const book = (overrides = {}) => pwl.execute(ctx => guestBookingService.create(ctx, contact, { ...input, ...overrides }))
  const approve = r => bp2.execute(ctx => reservationService.transition(ctx, staff, r.id, 'approve'))
  const availability = (start = input.start, guests = 2) => tableService.available(state(), { start, end: start + 2 * hour, guests }).map(t => t.id)
  return { bp2, pwl, state, staff, input, book, approve, availability, port, clock: value => { now = value } }
}

test('online booking reaches BP2 as Pending; approval reaches saved PWL booking', () => {
  const f = fixture(), r = f.book()
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: f.port })
  assert.equal(rememberBooking(r.id), true)
  f.bp2.refresh()
  assert.equal(f.bp2.getSnapshot().data.reservations.find(b => b.id === r.id)?.status, 'Pending')
  f.approve(r)
  f.pwl.refresh()
  assert.equal(f.state().reservations.find(b => savedBookingIds().includes(b.id))?.status, 'Confirmed')
})

test('overlap is rejected, adjacent bookings are allowed, approval rechecks conflicts', () => {
  const f = fixture(), r = f.book()
  assert.throws(() => f.book({ start: r.start + hour }), { code: 'conflict' })
  const adjacent = f.book({ start: r.end })
  f.bp2.execute(ctx => { ctx.db.reservations.find(b => b.id === adjacent.id).start = r.start })
  assert.throws(() => f.approve(r), { code: 'conflict' })
})

for (const [rule, overrides, update] of [
  ['maintenance', { tableId: 'T05' }, { maintenance: true }],
  ['capacity', { guests: 3 }, { capacity: 1 }],
]) {
  test(`${rule} is enforced in availability, creation and approval`, () => {
    const f = fixture()
    assert.ok(!f.availability(f.input.start, overrides.guests).includes(overrides.tableId ?? 'T01'))
    assert.throws(() => f.book(overrides), { code: 'invalid' })
    const r = f.book()
    f.bp2.execute(ctx => Object.assign(ctx.db.tables.find(t => t.id === r.tableId), update))
    assert.throws(() => f.approve(r), { code: 'invalid' })
  })
}

test('cancellation works before cutoff, fails at and after cutoff for both products', () => {
  const f = fixture(), r = f.book(), second = f.book({ tableId: 'T02' })
  const deadline = reservationService.cancellationDeadline(f.state(), r)
  const cancel = (reservation, actor) => f.pwl.execute(ctx => reservationService.cancel(ctx, actor, reservation.id))
  const guest = { kind: 'customer', id: r.customerId }
  f.clock(deadline - 1)
  assert.equal(cancel(r, guest).status, 'Cancelled')
  assert.ok(f.availability().includes('T01'))
  f.clock(deadline)
  assert.throws(() => cancel(second, guest), { code: 'deadline' })
  f.clock(deadline + 1)
  assert.throws(() => cancel(second, f.staff), { code: 'deadline' })
})

test('walk-in blocks PWL availability until checkout', () => {
  const f = fixture()
  const r = f.bp2.execute(ctx => reservationService.create(ctx, f.staff, { ...f.input, customerId: 'C01' }, true))
  assert.equal(r.status, 'Checked-In')
  f.pwl.refresh()
  assert.equal(tableService.status(f.state(), f.state().tables[0], initial), 'Occupied')
  assert.ok(!f.availability().includes('T01'))
  assert.throws(() => f.book(), { code: 'conflict' })
  f.bp2.execute(ctx => reservationService.transition(ctx, f.staff, r.id, 'checkOut'))
  f.pwl.refresh()
  assert.ok(f.availability().includes('T01'))
})

test('successful actions log actor and entity; rejected commands do not write logs', () => {
  const f = fixture(), r = f.book()
  assert.throws(() => f.book(), { code: 'conflict' })
  f.approve(r)
  const guest = { kind: 'customer', id: r.customerId }
  f.pwl.execute(ctx => reservationService.cancel(ctx, guest, r.id))
  const walkIn = f.bp2.execute(ctx => reservationService.create(ctx, f.staff, { ...f.input, customerId: 'C01' }, true))
  f.bp2.execute(ctx => reservationService.transition(ctx, f.staff, walkIn.id, 'checkOut'))
  f.pwl.refresh()
  const logs = f.state().activityLogs.map(({ action, actor, entityId }) => [action, actor, entityId])
  assert.deepEqual(logs, [
    ['reservation.created', guest, r.id],
    ['reservation.confirmed', f.staff, r.id],
    ['reservation.cancelled', guest, r.id],
    ['reservation.walk-in', f.staff, walkIn.id],
    ['reservation.completed', f.staff, walkIn.id],
  ])
})
