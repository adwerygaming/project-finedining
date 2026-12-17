import { t } from '../i18n/id'
import { useId, useState, type ReactNode } from 'react'
import { Button } from './controls'

export function Tabs({ items }: { items: { label: string; content: ReactNode }[] }) {
  const [active, setActive] = useState(0)
  const id = useId()
  return <div>
    <div role="tablist" aria-label={t('content_views')} className="flex flex-wrap border-b border-line">
      {items.map(({ label }, index) => <Button key={label} id={`${id}-tab-${index}`} variant="ghost" role="tab" aria-selected={active === index} aria-controls={`${id}-panel-${index}`} tabIndex={active === index ? 0 : -1} className={`rounded-none border-b-2 ${active === index ? 'border-burgundy bg-blush' : 'border-transparent'}`} onClick={() => setActive(index)} onKeyDown={event => {
        const next = ({ ArrowLeft: (index + items.length - 1) % items.length, ArrowRight: (index + 1) % items.length, Home: 0, End: items.length - 1 })[event.key]
        if (next === undefined) return
        event.preventDefault()
        setActive(next)
        document.getElementById(`${id}-tab-${next}`)?.focus()
      }}>{label}</Button>)}
    </div>
    {items.map(({ label, content }, index) => <div key={label} role="tabpanel" id={`${id}-panel-${index}`} aria-labelledby={`${id}-tab-${index}`} tabIndex={0} hidden={active !== index} className="py-4 text-muted">{content}</div>)}
  </div>
}

export function Stepper({ steps, current, onChange }: { steps: string[]; current: number; onChange?: (index: number) => void }) {
  return <ol aria-label={t('progress')} className="flex flex-wrap gap-2">
    {steps.map((step, index) => <li key={step} aria-current={index === current ? 'step' : undefined} className="min-w-0">
      <Button variant={index === current ? 'primary' : 'secondary'} disabled={!onChange} onClick={() => onChange?.(index)}><span aria-hidden="true">{index + 1}.</span> {step}</Button>
    </li>)}
  </ol>
}

type Column<T> = { key: string; label: string; render: (row: T) => ReactNode; sortValue?: (row: T) => number | string }

export function DataTable<T>({ rows, columns, rowKey, label, pageSize = 3 }: { rows: T[]; columns: Column<T>[]; rowKey: (row: T) => string; label: string; pageSize?: number }) {
  const [page, setPage] = useState(0)
  const [sort, setSort] = useState<{ key: string; descending: boolean }>()
  const size = Math.max(1, Math.floor(pageSize) || 1)
  const pages = Math.max(1, Math.ceil(rows.length / size))
  const current = Math.min(page, pages - 1)
  const value = columns.find(column => column.key === sort?.key)?.sortValue
  const ordered = value ? [...rows].sort((a, b) => {
    const x = value(a), y = value(b)
    return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))) * (sort?.descending ? -1 : 1)
  }) : rows
  return <div>
    <div className="overflow-x-auto rounded-md border border-line" tabIndex={0} role="region" aria-label={label}>
      <table className="w-full text-left">
        <caption className="sr-only">{label}</caption>
        <thead className="bg-cream"><tr>{columns.map(column => {
          const selected = sort?.key === column.key
          return <th scope="col" key={column.key} aria-sort={selected ? sort.descending ? 'descending' : 'ascending' : undefined} className={column.sortValue ? 'px-1' : 'px-4 py-3'}>
            {column.sortValue ? <Button variant="ghost" onClick={() => { setSort({ key: column.key, descending: selected && !sort.descending }); setPage(0) }}>{column.label} <span aria-hidden="true">{selected ? sort.descending ? '↓' : '↑' : '↕'}</span></Button> : column.label}
          </th>
        })}</tr></thead>
        <tbody>{ordered.slice(current * size, (current + 1) * size).map(row => <tr key={rowKey(row)} className="border-t border-line">{columns.map(column => <td key={column.key} className="px-4 py-3">{column.render(row)}</td>)}</tr>)}
          {!rows.length && <tr><td colSpan={columns.length} className="px-4 py-5 text-muted">{t('no_records_to_display')}</td></tr>}
        </tbody>
      </table>
    </div>
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><p role="status" className="text-muted">{rows.length ? t('0_1_of_2', current * size + 1, Math.min((current + 1) * size, rows.length), rows.length) : t('0_records')}</p>
      <div className="flex gap-2"><Button variant="secondary" disabled={!current} onClick={() => setPage(current - 1)}>{t('previous')}</Button><Button variant="secondary" disabled={current + 1 >= pages} onClick={() => setPage(current + 1)}>{t('next')}</Button></div>
    </div>
  </div>
}
