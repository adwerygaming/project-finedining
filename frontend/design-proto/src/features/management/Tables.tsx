import { t, displayLabel } from '../../i18n/id'
import { useState, type FormEvent } from 'react'
import { restaurantStore } from '../../data/store'
import { areas, type Actor, type Area, type Database, type Table } from '../../domain/model'
import { tableService } from '../../domain/services/tableService'
import { Button, Checkbox, Input, Select } from '../../ui/controls'
import { DataTable } from '../../ui/navigation'
import { Badge, Card, ConfirmDialog, EmptyState, Modal, Toast } from '../../ui/surfaces'
import { Heading, Icon } from './shared'

function TableEditor({ table, onSave, onClose }: { table?: Table; onSave: (table: Table) => void; onClose: () => void }) {
  const [id, setId] = useState(table?.id ?? '')
  const [area, setArea] = useState<Area>(table?.area ?? 'Indoor')
  const [capacity, setCapacity] = useState(String(table?.capacity ?? 2))
  const [maintenance, setMaintenance] = useState(table?.maintenance ?? false)
  const [error, setError] = useState('')
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    try { onSave({ id, area, capacity: Number(capacity), maintenance }) }
    catch (failure) { setError((failure as Error).message) }
  }
  return <form className="grid gap-4" onSubmit={submit}>
    <Input label={t('table_code')} required maxLength={20} value={id} disabled={!!table} onChange={e => setId(e.target.value)} />
    <Select label={t('area')} value={area} onChange={e => { const selected = areas.find(item => item === e.target.value); if (selected) setArea(selected) }}>{areas.map(item => <option key={item} value={item}>{displayLabel(item)}</option>)}</Select>
    <Input label={t('seats_2')} type="number" min={1} required value={capacity} onChange={e => setCapacity(e.target.value)} />
    <Checkbox label={t('mark_as_under_maintenance')} checked={maintenance} onChange={e => setMaintenance(e.target.checked)} />
    {error && <p role="alert" className="text-danger">{error}</p>}
    <div className="flex flex-wrap gap-2"><Button type="submit">{t('save_table')}</Button><Button variant="secondary" onClick={onClose}>{t('cancel')}</Button></div>
  </form>
}

export function Tables({ db, actor, now }: { db: Database; actor: Actor; now: number }) {
  const [area, setArea] = useState<Area | 'All'>('All')
  const [view, setView] = useState<'floor' | 'list'>('floor')
  const [edit, setEdit] = useState<Table | 'new'>()
  const [remove, setRemove] = useState<Table>()
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const statusOf = (table: Table) => tableService.status(db, table, now)
  const filtered = db.tables.filter(table => area === 'All' || table.area === area)
  const totals = (['Available', 'Reserved', 'Occupied', 'Maintenance'] as const).map(status => ({ status, count: db.tables.filter(table => statusOf(table) === status).length }))
  return <>
    <Heading title={t('tables')} description={t('see_live_seating_availability_and_manage_your')} action={<Button onClick={() => { setError(''); setEdit('new') }}>{t('add_table')}</Button>} />
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{totals.map(({ status, count }) => <Card key={status}><Badge kind="table" status={status} /><p className="mt-2 text-section font-extrabold">{count}</p></Card>)}</div>
    <Card>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div className="flex gap-2" role="group" aria-label={t('table_view')}>
        <Button variant={view === 'floor' ? 'primary' : 'secondary'} aria-pressed={view === 'floor'} onClick={() => setView('floor')}>{t('floor_plan')}</Button>
        <Button variant={view === 'list' ? 'primary' : 'secondary'} aria-pressed={view === 'list'} onClick={() => setView('list')}>{t('table_list')}</Button>
      </div><Select label={t('dining_area')} value={area} onChange={event => setArea((['All', ...areas] as const).find(item => item === event.target.value) ?? 'All')}><option value="All">{t('all_areas')}</option>{areas.map(item => <option key={item} value={item}>{displayLabel(item)}</option>)}</Select></div>
      {error && <p role="alert" className="mb-4 text-danger">{error}</p>}
      {!filtered.length ? <EmptyState title={t('no_tables_in_this_view')} description={t('select_another_dining_area_or_add_a')} /> : view === 'floor' ? <div className="grid gap-3 lg:grid-cols-3">
        {areas.filter(item => area === 'All' || area === item).map(item => <section key={item} className="rounded-md border border-line bg-cream p-4">
          <h2 className="mb-3 font-extrabold">{displayLabel(item)}</h2>
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-1 xl:grid-cols-2">{filtered.filter(table => table.area === item).map(table => <button type="button" key={table.id} className="grid min-h-24 min-w-0 justify-items-start gap-2 rounded-md border border-line bg-white p-3 text-left hover:border-control" onClick={() => { setError(''); setEdit(table) }}>
            <span className="flex items-center gap-2 font-bold break-all"><Icon name="tables" className="size-4 shrink-0 text-burgundy" />{table.id}</span><span className="text-muted">{table.capacity} {t('seats')}</span><Badge kind="table" status={statusOf(table)} />
          </button>)}</div>
          {!filtered.some(table => table.area === item) && <p className="text-muted">{t('no_tables_assigned')}</p>}
        </section>)}
      </div> : <DataTable key={area} rows={filtered} label={t('dining_tables')} rowKey={table => table.id} pageSize={6} columns={[
        { key: 'id', label: t('table'), sortValue: table => table.id, render: table => table.id },
        { key: 'area', label: t('area'), sortValue: table => table.area, render: table => displayLabel(table.area) },
        { key: 'seats', label: t('seats_2'), sortValue: table => table.capacity, render: table => table.capacity },
        { key: 'status', label: t('status'), render: table => <Badge kind="table" status={statusOf(table)} /> },
        { key: 'actions', label: t('actions'), render: table => <div className="flex flex-wrap gap-2"><Button variant="secondary" onClick={() => { setError(''); setEdit(table) }}>{t('edit')}</Button><Button variant="ghost" onClick={() => { setError(''); setRemove(table) }}>{t('delete')}</Button></div> },
      ]} />}
    </Card>
    <Modal open={!!edit} title={edit === 'new' ? t('add_table_2') : t('edit_0', edit?.id ?? 'table')} onClose={() => setEdit(undefined)}>{edit && <TableEditor key={edit === 'new' ? 'new' : edit.id} table={edit === 'new' ? undefined : edit} onClose={() => setEdit(undefined)} onSave={table => {
      restaurantStore.execute(ctx => tableService.save(ctx, actor, table, edit === 'new'))
      setEdit(undefined); setMessage(t('table_0_saved', table.id.trim()))
    }} />}</Modal>
    <ConfirmDialog open={!!remove} title={t('delete_0', remove?.id ?? t('table').toLowerCase())} message={t('only_tables_without_reservation_history_can_be')} confirmLabel={t('delete_table')} onClose={() => setRemove(undefined)} onConfirm={() => {
      if (!remove) return
      setRemove(undefined)
      try { restaurantStore.execute(ctx => tableService.remove(ctx, actor, remove.id)); setMessage(t('table_0_deleted', remove.id)) }
      catch (failure) { setError((failure as Error).message) }
    }} />
    <Toast message={message} onDismiss={() => setMessage('')} />
  </>
}
