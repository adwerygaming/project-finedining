import { t } from '../i18n/id'
import { useId, type ComponentProps, type ReactNode, type SyntheticEvent } from 'react'

const variants = {
  primary: 'bg-burgundy text-white hover:bg-wine',
  secondary: 'border border-control bg-white text-burgundy hover:bg-blush',
  ghost: 'text-burgundy hover:bg-blush',
  danger: 'bg-danger text-white hover:bg-red-800',
}

export function Spinner({ label = t('loading') }: { label?: string }) {
  return <span role="status" className="inline-flex items-center gap-2"><span aria-hidden="true" className="size-4 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin" />{label}</span>
}

export function Button({ variant = 'primary', busy, disabled, children, className = '', type = 'button', ...props }: ComponentProps<'button'> & { variant?: keyof typeof variants; busy?: boolean }) {
  return <button {...props} type={type} disabled={disabled || busy} aria-busy={busy || undefined} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:bg-cream disabled:text-muted ${variants[variant]} ${className}`}>
    {busy && <span aria-hidden="true" className="size-4 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin" />}{children}
  </button>
}

type FieldProps = { label: string; hint?: string; error?: string }
type FieldRender = { id: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean }
const fieldClass = 'min-h-11 w-full rounded-md border border-control bg-white px-3 py-2 text-sm aria-invalid:border-danger disabled:bg-cream'

function localizeInvalid(event: SyntheticEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
  const field = event.currentTarget
  const { validity } = field
  if (validity.customError) return
  field.setCustomValidity(validity.valueMissing ? t('field_required') :
    validity.typeMismatch && field.type === 'email' ? t('enter_a_valid_email_address') :
    field instanceof HTMLInputElement && validity.rangeUnderflow ? t('min_value', field.min) :
    field instanceof HTMLInputElement && validity.rangeOverflow ? t('max_value', field.max) :
    field.type === 'time' ? t('time_invalid') : t('invalid_value'))
}

function Field({ label, hint, error, id, children }: FieldProps & { id?: string; children: (props: FieldRender) => ReactNode }) {
  const generated = useId()
  const control = id ?? generated
  return <div className="grid min-w-0 gap-1.5">
    <label className="font-bold" htmlFor={control}>{label}</label>
    {children({ id: control, 'aria-describedby': error || hint ? `${generated}-message` : undefined, 'aria-invalid': error ? true : undefined })}
    {(error || hint) && <p id={`${generated}-message`} className={error ? 'text-danger' : 'text-muted'}>{error || hint}</p>}
  </div>
}

export function Input({ label, hint, error, id, className = '', ...props }: ComponentProps<'input'> & FieldProps) {
  return <Field {...{ label, hint, error, id }}>{attrs => <input lang="id-ID" {...props} {...attrs} onInvalid={props.onInvalid ?? localizeInvalid} onInput={event => { event.currentTarget.setCustomValidity(''); props.onInput?.(event) }} className={`${fieldClass} ${className}`} />}</Field>
}

export { DatePicker } from './DatePicker'

export function Select({ label, hint, error, id, children, className = '', ...props }: ComponentProps<'select'> & FieldProps) {
  return <Field {...{ label, hint, error, id }}>{attrs => <select {...props} {...attrs} onInvalid={props.onInvalid ?? localizeInvalid} onChange={event => { event.currentTarget.setCustomValidity(''); props.onChange?.(event) }} className={`${fieldClass} ${className}`}>{children}</select>}</Field>
}

export function Textarea({ label, hint, error, id, className = '', ...props }: ComponentProps<'textarea'> & FieldProps) {
  return <Field {...{ label, hint, error, id }}>{attrs => <textarea rows={3} {...props} {...attrs} onInvalid={props.onInvalid ?? localizeInvalid} onInput={event => { event.currentTarget.setCustomValidity(''); props.onInput?.(event) }} className={`${fieldClass} ${className}`} />}</Field>
}

export function Checkbox({ label, className = '', ...props }: Omit<ComponentProps<'input'>, 'type'> & { label: ReactNode }) {
  return <label className="flex min-h-11 items-center gap-3 font-semibold"><input {...props} type="checkbox" className={`size-5 accent-burgundy ${className}`} />{label}</label>
}
