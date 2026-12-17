import { t, displayLabel } from '../i18n/id'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Button } from './controls'

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`min-w-0 rounded-lg border border-line bg-white p-5 sm:p-6 ${className}`}>{children}</div>
}

const tones = {
  amber: 'bg-amber-100 text-warning', green: 'bg-green-100 text-success',
  blue: 'bg-blue-100 text-info', gray: 'bg-stone-100 text-muted',
  red: 'bg-red-100 text-danger', dark: 'bg-stone-200 text-charcoal',
  wine: 'bg-blush text-burgundy',
}

export const statuses = {
  reservation: { Pending: 'amber', Confirmed: 'green', 'Checked-In': 'blue', Completed: 'gray', Cancelled: 'red', Rejected: 'red', 'No-Show': 'dark' },
  table: { Available: 'green', Reserved: 'amber', Occupied: 'wine', Maintenance: 'gray' },
  order: { Pending: 'amber', Preparing: 'blue', Ready: 'green', Completed: 'gray', Cancelled: 'red' },
  payment: { Unpaid: 'gray', Pending: 'amber', Paid: 'green', Failed: 'red', Refunded: 'blue' },
} as const

type StatusProps = { [K in keyof typeof statuses]: { kind: K; status: keyof typeof statuses[K] } }[keyof typeof statuses]

export function Badge({ kind, status }: StatusProps) {
  const tone = (statuses[kind] as Record<string, keyof typeof tones>)[status]
  return <span className={`inline-flex items-center gap-1.5 max-w-full rounded-full px-2.5 py-1 text-xs font-bold ${tones[tone]}`}><span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />{displayLabel(status)}</span>
}

type DialogProps = { open: boolean; onClose: () => void; title: string; children: ReactNode }

export function Modal({ open, onClose, title, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    const dialog = ref.current
    if (!dialog || !open) return
    const trigger = document.activeElement
    dialog.showModal()
    return () => {
      dialog.close()
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus()
    }
  }, [open])
  return <dialog ref={ref} aria-labelledby={titleId} onCancel={event => { event.preventDefault(); onClose() }} className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-lg overflow-auto rounded-lg border border-line bg-white p-6 text-charcoal shadow-xl">
    <div className="mb-4 flex items-center justify-between gap-3"><h2 id={titleId} className="text-subheading font-extrabold">{title}</h2><Button variant="ghost" aria-label={t('close_dialog')} onClick={onClose}>×</Button></div>
    {children}
  </dialog>
}

export function ConfirmDialog({ message, onConfirm, confirmLabel = t('confirm'), ...props }: Omit<DialogProps, 'children'> & { message: string; onConfirm: () => void; confirmLabel?: string }) {
  return <Modal {...props}><p className="text-muted">{message}</p><div className="mt-6 flex flex-wrap justify-end gap-2"><Button variant="secondary" onClick={props.onClose}>{t('cancel')}</Button><Button variant="danger" onClick={onConfirm}>{confirmLabel}</Button></div></Modal>
}

export function Toast({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  return <div className="pointer-events-none fixed inset-x-4 bottom-4 z-20 flex justify-end">
    <div className={message ? 'pointer-events-auto flex max-w-sm items-center gap-3 rounded-lg border border-line bg-white p-3 shadow-lg' : 'sr-only'}>
      <p role="status" className="px-2 font-semibold">{message}</p>
      {message && <Button variant="ghost" onClick={onDismiss} aria-label={t('dismiss_notification')}>×</Button>}
    </div>
  </div>
}

type StateProps = { title: string; description: string; action?: ReactNode }
function FeedbackState({ title, description, action, error }: StateProps & { error?: boolean }) {
  return <div className="grid justify-items-center gap-2 rounded-lg border border-dashed border-control px-5 py-7 text-center">
    <span aria-hidden="true" className={`grid size-9 place-items-center rounded-full text-lg font-bold ${error ? 'bg-red-100 text-danger' : 'bg-cream text-burgundy'}`}>{error ? '!' : '–'}</span>
    <h3 className="font-extrabold">{title}</h3><p className="text-muted">{description}</p>{action}
  </div>
}
export function EmptyState(props: StateProps) { return <FeedbackState {...props} /> }
export function ErrorState(props: StateProps) { return <FeedbackState {...props} error /> }
