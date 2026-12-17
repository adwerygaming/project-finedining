import type { ReactNode } from 'react'
import { formatDate, formatRupiah } from '../../i18n/id'

const paths = {
  dashboard: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  reservations: 'M4 6h16v15H4z M4 10h16 M8 3v6 M16 3v6 M8 14h2 M14 14h2',
  tables: 'M3 4h18v16H3z M12 4v16 M3 12h18',
  guests: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 6v6l4 2',
  revenue: 'M3 6h18v12H3z M3 10h18 M7 14h3',
  check: 'm5 12 4 4L19 6',
  activity: 'M2 12h5l3-7 4 14 3-7h5',
  brand: 'M5 3v6a3 3 0 0 0 6 0V3 M8 3v18 M17 21V3c-2 2-3 5-3 9h3',
}
export function Icon({ name, className = 'size-5' }: { name: keyof typeof paths; className?: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}
export function Heading({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <header className="flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-heading leading-tight font-extrabold tracking-tight">{title}</h1><p className="mt-2 text-muted">{description}</p></div>{action}</header>
}
export function dateLabel(value: number, timeZone: string, options?: Intl.DateTimeFormatOptions) {
  return formatDate(value, timeZone, options)
}
export function currency(value: number) {
  return formatRupiah(value)
}
export function dateTimeFields(value: number, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(value)
  const get = (type: string) => parts.find(part => part.type === type)?.value
  return { date: `${get('year')}-${get('month')}-${get('day')}`, time: `${get('hour')}:${get('minute')}` }
}
export function parseSlot(date: string, time: string, zone: string) {
  const target = Date.parse(`${date}T${time}:00Z`)
  if (!Number.isFinite(target)) return NaN
  let guess = target
  for (let i = 0; i < 3; i++) {
    const actual = dateTimeFields(guess, zone)
    if (actual.date === date && actual.time === time) return guess
    guess += target - Date.parse(`${actual.date}T${actual.time}:00Z`)
  }
  return NaN
}
