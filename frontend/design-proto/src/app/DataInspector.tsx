import { t, displayLabel } from '../i18n/id'
import { useState } from 'react'
import { entityKeys, type Database } from '../domain/model'
import { staffSessionService } from '../domain/services/staffSessionService'
import { STORAGE_KEY, STORAGE_VERSION } from '../data/storage'
import { restaurantStore } from '../data/store'
import { useRestaurantStore } from '../data/useRestaurantStore'
import { Button, Select } from '../ui/controls'
import { Card, ConfirmDialog, Toast } from '../ui/surfaces'

const collections = [...entityKeys, 'settings'] as const
const label = displayLabel

export function DataInspector() {
  const { data, notice } = useRestaurantStore()
  const [collection, setCollection] = useState<keyof Database>('reservations')
  const [confirm, setConfirm] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')
  return <main className="mx-auto grid max-w-5xl gap-5 px-4 py-8 sm:px-8">
    <header>
      <p className="mb-2 font-bold text-burgundy">{t('ruang_rasa_internal_tools')}</p>
      <h1 className="text-heading font-extrabold">{t('demo_data_inspector')}</h1>
      <p className="mt-2 text-muted">{t('inspect_the_shared_prototype_data_it_is')}</p>
    </header>
    {notice && <p role="alert" className="rounded-md border border-warning bg-amber-100 p-4 text-warning">{notice.message}</p>}
    {error && <p role="alert" className="rounded-md border border-danger bg-red-100 p-4 text-danger">{error}</p>}
    <Card>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="w-full sm:w-auto"><Select label={t('collection')} value={collection} onChange={event => {
          const key = collections.find(key => key === event.target.value)
          if (key) setCollection(key)
        }}>
          {collections.map(key => <option key={key} value={key}>{label(key)}{key !== 'settings' ? ` (${data[key].length})` : ''}</option>)}
        </Select></div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => { setError(''); restaurantStore.refresh(); setToast(t('data_reloaded')) }}>{t('reload_data')}</Button>
          <Button variant="danger" onClick={() => setConfirm(true)}>{t('reset_demo_data')}</Button>
        </div>
      </div>
      <h2 className="mb-2 text-subheading font-bold">{label(collection)}</h2>
      <pre tabIndex={0} aria-label={t('0_json', label(collection))} className="max-h-[60dvh] overflow-auto rounded-md border border-line bg-cream p-4 font-mono text-sm">{JSON.stringify(data[collection], null, 2)}</pre>
      <p className="mt-3 break-all text-muted">{t('storage_key')} <code>{STORAGE_KEY}</code> {t('schema_version')} {STORAGE_VERSION}</p>
    </Card>
    <ConfirmDialog open={confirm} title={t('reset_demo_data_2')} message={t('this_replaces_the_restaurant_records_and_clears')} confirmLabel={t('reset_demo_data')} onClose={() => setConfirm(false)} onConfirm={() => {
      setConfirm(false)
      setError('')
      setToast('')
      try { restaurantStore.reset(); staffSessionService.clearForReset(); setToast(t('demo_data_reset_and_sessions_cleared')) }
      catch (failure) { setError(failure instanceof Error ? failure.message : t('demo_data_could_not_be_reset')) }
    }} />
    <Toast message={toast} onDismiss={() => setToast('')} />
  </main>
}
