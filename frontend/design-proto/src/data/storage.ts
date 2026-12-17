import { t } from '../i18n/id'
import { DomainError, type Database } from '../domain/model'
import { seedDatabase } from './seed'
import { isDatabase } from './validation'

export const STORAGE_VERSION = 2
export const STORAGE_KEY = `ruang-rasa:database:v${STORAGE_VERSION}`
const legacyKey = 'ruang-rasa:database:v1'
export type StorageNotice = { kind: 'corrupt' | 'unavailable'; message: string }
export type StorageSnapshot = { data: Database; notice: StorageNotice | null }
type StoragePort = Pick<Storage, 'getItem' | 'setItem'>

export function createStorage(port: () => StoragePort, seed = seedDatabase) {
  let fallback: Database | undefined
  const seeds = () => fallback ??= seed()
  const unavailable: StorageNotice = { kind: 'unavailable', message: t('browser_storage_is_unavailable_changes_cannot_be') }
  function write(data: Database) {
    if (!isDatabase(data)) throw new DomainError('invalid', t('the_change_would_leave_invalid_or_incomplete'))
    try { port().setItem(STORAGE_KEY, JSON.stringify({ version: STORAGE_VERSION, data })) }
    catch { throw new DomainError('storage', unavailable.message) }
  }
  function load(): StorageSnapshot {
    let raw: string | null
    try { raw = port().getItem(STORAGE_KEY) }
    catch { return { data: seeds(), notice: unavailable } }
    if (raw === null) {
      let old: string | null
      try { old = port().getItem(legacyKey) } catch { return { data: seeds(), notice: unavailable } }
      let data = seeds()
      if (old !== null) {
        try {
          const legacy = JSON.parse(old)
          if (legacy?.version !== 1 || !isDatabase(legacy.data)) throw new Error('Invalid legacy data')
          const staff = data.staff.map(person => ({ ...person, active: legacy.data.staff.find((previous: Database['staff'][number]) => previous.id === person.id)?.active ?? true }))
          const extra = legacy.data.staff.filter((person: Database['staff'][number]) => !staff.some(entry => entry.id === person.id))
          data = { ...legacy.data, staff: [...staff, ...extra] }
        } catch { return { data: seeds(), notice: { kind: 'corrupt', message: t('previous_demo_data_is_invalid_reset_demo') } } }
      }
      try { write(data); return { data, notice: null } }
      catch { return { data, notice: unavailable } }
    }
    try {
      const saved = JSON.parse(raw)
      if (saved?.version === STORAGE_VERSION && isDatabase(saved.data)) return { data: saved.data, notice: null }
    } catch { /* Preserve the invalid record until explicitly reset. */ }
    return { data: seeds(), notice: { kind: 'corrupt', message: t('saved_demo_data_is_invalid_showing_sample') } }
  }
  return { load, write, reset() { const data = seed(); write(data); fallback = data; return data } }
}
