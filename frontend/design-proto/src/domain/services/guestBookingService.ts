import { t } from '../../i18n/id'
import { repository } from '../../data/repositories'
import { DomainError, minute, type Database } from '../model'
import type { CommandContext } from './context'
import { reservationService } from './reservationService'

type Contact = { name: string; email: string; phone: string }
type Booking = Omit<Parameters<typeof reservationService.create>[2], 'customerId'>

function minutes(time: string) {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

export const guestBookingService = {
  validateContact(contact: Contact) {
    const clean = { name: contact.name.trim(), email: contact.email.trim().toLowerCase(), phone: contact.phone.trim() }
    if (!clean.name || clean.name.length > 100) throw new DomainError('invalid', t('enter_your_name_up_to_100_characters'))
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email) || clean.email.length > 254) throw new DomainError('invalid', t('enter_a_valid_email_address'))
    if (!/^\+?[\d ()-]+$/.test(clean.phone) || !/^\d{7,15}$/.test(clean.phone.replace(/\D/g, ''))) throw new DomainError('invalid', t('enter_a_valid_phone_number_with_7'))
    return clean
  },
  validateTime(db: Database, start: number, now: number) {
    if (!Number.isSafeInteger(start) || start <= now || start > 8.64e15) throw new DomainError('invalid', t('choose_a_future_date_and_time'))
    const local = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: db.settings.timeZone }).format(start)
    const opening = minutes(db.settings.opensAt)
    const closing = minutes(db.settings.closesAt)
    const duration = db.settings.durationMinutes
    let begins = minutes(local)
    if (closing <= opening && begins < opening) begins += 1440
    if (begins < opening || begins + duration > closing + (closing <= opening ? 1440 : 0) || start + duration * minute > 8.64e15) {
      throw new DomainError('invalid', t('choose_a_time_that_fits_the_full'))
    }
  },
  create(ctx: CommandContext, contact: Contact, booking: Booking) {
    const clean = guestBookingService.validateContact(contact)
    guestBookingService.validateTime(ctx.db, booking.start, ctx.now)
    // Match only prior guest bookings, never an existing staff or account identity.
    const existing = ctx.db.customers.find(c => c.id.startsWith('GUEST-') && c.email === clean.email && c.phone === clean.phone && c.name === clean.name)
    const customerId = existing?.id ?? `GUEST-${ctx.id()}`
    if (!existing) repository(ctx.db, 'customers').put({ id: customerId, ...clean })
    return reservationService.create(ctx, { kind: 'customer', id: customerId }, { ...booking, customerId })
  },
}
