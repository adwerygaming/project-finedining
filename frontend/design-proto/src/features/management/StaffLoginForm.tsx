import { t } from '../../i18n/id'
import { useEffect, useRef, useState } from 'react'
import type { Database, StaffAudit } from '../../domain/model'
import { STAFF_PASSWORD } from '../../domain/staffAccounts'
import { staffSessionService } from '../../domain/services/staffSessionService'
import { Button, Input } from '../../ui/controls'

export function StaffLoginForm({ db, source }: { db: Database; source: StaffAudit['source'] }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)
  const frame = useRef(0)
  useEffect(() => () => cancelAnimationFrame(frame.current), [])
  return <>
    <p className="mt-2 text-muted">{t('for_restaurant_staff_only_this_sign_in')}</p>
    {pending && <p className="mt-3 text-muted" role="status">{t('signing_in')}</p>}
    <form className="mt-5 grid gap-4" aria-busy={pending} onSubmit={event => {
      event.preventDefault()
      if (pending) return
      setError(''); setMessage(''); setPending(true)
      frame.current = requestAnimationFrame(() => {
        frame.current = requestAnimationFrame(() => {
          try { staffSessionService.login(db, username, password, source); location.hash = '/management/dashboard' }
          catch (failure) { setError(failure instanceof Error ? failure.message : t('staff_sign_in_failed')) }
          finally { setPending(false) }
        })
      })
    }}>
      <Input label={t('staff_username')} required value={username} disabled={pending} onChange={e => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" />
      <Input label={t('password')} type="password" required value={password} disabled={pending} onChange={e => setPassword(e.target.value)} autoComplete="current-password" hint={source === 'BP2' ? t('demo_password_0', STAFF_PASSWORD) : undefined} />
      {error && <p role="alert" className="text-danger">{error}</p>}
      {message && <p role="status" className="text-info">{message}</p>}
      <Button type="submit" disabled={pending}>{pending ? t('signing_in') : t('sign_in')}</Button>
      {source === 'BP2' && <Button variant="ghost" disabled={pending} onClick={() => {
        setError(''); setMessage('')
        try { setMessage(staffSessionService.recover(db, username)) } catch (e) { setError((e as Error).message) }
      }}>{t('forgot_password')}</Button>}
    </form>
  </>
}
