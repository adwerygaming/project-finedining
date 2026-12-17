import { t } from '../../i18n/id'
import { useSyncExternalStore } from 'react'
import { restaurantStore } from '../../data/store'
import { DomainError, type Database, type Staff, type StaffAudit } from '../model'
import { CUSTOMER_KEY, STAFF_KEY, STAFF_PASSWORD, staffAccounts } from '../staffAccounts'

type Session = Pick<StaffAudit, 'username' | 'role'> & { name: string; loginTime: number }
const change = 'rrr:staff-session-change'
const legacyKey = 'ruang-rasa:staff-session:v1'
function read() { try { return localStorage.getItem(STAFF_KEY) } catch { return null } }
function updateSession(key: string, value?: string) {
  try {
    if (value === undefined) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch { throw new DomainError('storage', t('browser_storage_is_unavailable_changes_cannot_be')) }
}
function publish() { window.dispatchEvent(new Event(change)) }
function subscribe(listener: () => void) {
  const storage = (event: StorageEvent) => { if (event.key === STAFF_KEY || event.key === null) listener() }
  window.addEventListener('storage', storage)
  window.addEventListener(change, listener)
  return () => { window.removeEventListener('storage', storage); window.removeEventListener(change, listener) }
}
function account(db: Database, username: string) {
  const credentials = staffAccounts.find(entry => entry.username === username)
  const staff = db.staff.find(person => person.id === credentials?.id && person.active && person.role === credentials.role)
  return staff
}
function parse(db: Database, raw: string | null) {
  try {
    const session = JSON.parse(raw ?? 'null') as Session | null
    if (!session || typeof session.username !== 'string' || !Number.isSafeInteger(session.loginTime) || session.loginTime <= 0) return null
    const staff = account(db, session.username)
    return staff && session.name === staff.name && session.role === staff.role ? { ...session, id: staff.id } : null
  } catch { return null }
}
function log(action: 'Staff login' | 'Staff logout', username: string, staff: Pick<Staff, 'id' | 'role'>, source: StaffAudit['source']) {
  restaurantStore.execute(({ db, now, id }) => db.activityLogs.push({
    id: `LOG-${id()}`, actor: { kind: 'staff', id: staff.id }, entityId: staff.id, action, createdAt: now,
    staffAudit: { username, role: staff.role, source },
  }))
}
export function useStaffSession(db: Database) {
  return parse(db, useSyncExternalStore(subscribe, read))
}
export const staffSessionService = {
  login(db: Database, username: string, password: string, source: StaffAudit['source']) {
    const user = username.trim().toLowerCase()
    const staff = account(db, user)
    if (!staff || password !== STAFF_PASSWORD) throw new DomainError('forbidden', t('incorrect_staff_username_or_password'))
    const previous = read()
    const session: Session = { username: user, name: staff.name, role: staff.role, loginTime: Date.now() }
    updateSession(STAFF_KEY, JSON.stringify(session))
    try { log('Staff login', user, staff, source) }
    catch (failure) {
      if (previous === null) updateSession(STAFF_KEY)
      else updateSession(STAFF_KEY, previous)
      throw failure
    } finally { publish() }
  },
  logout(db: Database, source: StaffAudit['source']) {
    const session = parse(db, read())
    updateSession(STAFF_KEY)
    publish()
    if (session) log('Staff logout', session.username, session, source)
  },
  clearForReset() {
    updateSession(STAFF_KEY)
    publish()
    updateSession(CUSTOMER_KEY)
    try { sessionStorage.removeItem(legacyKey) } catch { /* Legacy sessions are no longer read. */ }
  },
  recover(db: Database, username: string) {
    if (!account(db, username.trim().toLowerCase())) throw new DomainError('not-found', t('enter_an_active_staff_username_first'))
    return t('simulated_recovery_no_email_was_sent_use', STAFF_PASSWORD)
  },
  canBook(staff: Pick<Staff, 'role'>) { return staff.role !== 'Cashier' },
}
