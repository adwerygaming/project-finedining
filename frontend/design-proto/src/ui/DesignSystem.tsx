import { t, displayLabel } from '../i18n/id'
import { useEffect, useState, type ReactNode } from 'react'
import { Button, Checkbox, DatePicker, Input, Select, Spinner, Textarea } from './controls'
import { Badge, Card, ConfirmDialog, EmptyState, ErrorState, Modal, statuses, Toast } from './surfaces'
import { DataTable, Stepper, Tabs } from './navigation'

const chapters = [t('foundations'), t('controls'), t('status_badges'), t('navigation'), t('data_table'), t('feedback')]
const palette = [
  [t('burgundy'), '#5B2333', 'bg-burgundy'], [t('wine'), '#7A3448', 'bg-wine'],
  [t('cream'), '#F7F3EE', 'bg-cream'], [t('white'), '#FFFFFF', 'bg-white'],
  [t('charcoal'), '#292426', 'bg-charcoal'], [t('muted_gray'), '#6B6260', 'bg-muted'],
  [t('success'), '#166534', 'bg-success'], [t('warning'), '#92400E', 'bg-warning'],
  [t('danger'), '#B42318', 'bg-danger'], [t('info'), '#1D4ED8', 'bg-info'],
]
const rows = [
  { id: 'T01', area: 'Indoor', seats: 2, status: 'Available' },
  { id: 'T02', area: 'Indoor', seats: 4, status: 'Reserved' },
  { id: 'T03', area: 'Outdoor', seats: 4, status: 'Occupied' },
  { id: 'T04', area: 'VIP', seats: 6, status: 'Maintenance' },
] as const

function Section({ index, description, children }: { index: number; description: string; children: ReactNode }) {
  return <section id={`chapter-${index}`} tabIndex={-1} className="scroll-mt-6">
    <div className="mb-4 flex items-start gap-3">
      <span className="mt-1 inline-flex rounded bg-blush px-2 py-1 text-xs font-bold text-burgundy">0{index + 1}</span>
      <div><h2 className="text-section font-extrabold tracking-tight">{chapters[index]}</h2><p className="mt-1 text-muted">{description}</p></div>
    </div>
    {children}
  </section>
}

function ControlsDemo({ notify }: { notify: (message: string) => void }) {
  const [name, setName] = useState('')
  const [tried, setTried] = useState(false)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (!busy) return
    const timer = window.setTimeout(() => { setBusy(false); notify(t('loading_preview_complete')) }, 1200)
    return () => window.clearTimeout(timer)
  }, [busy, notify])
  return <div className="grid gap-4 xl:grid-cols-[1fr_2fr]">
    <Card><h3 className="mb-4 text-subheading font-bold">{t('buttons')}</h3><div className="flex flex-wrap gap-2">
      {(['primary', 'secondary', 'ghost', 'danger'] as const).map(variant => <Button className="capitalize" variant={variant} key={variant} onClick={() => notify(t('0_1_button_activated', displayLabel(variant), ''))}>{displayLabel(variant)}</Button>)}
      <Button disabled>{t('disabled')}</Button><Button variant="secondary" busy={busy} onClick={() => setBusy(true)}>{busy ? t('loading_2') : t('try_loading')}</Button>
    </div></Card>
    <Card><h3 className="mb-4 text-subheading font-bold">{t('form_fields')}</h3>
      <form noValidate className="grid gap-4 sm:grid-cols-2" onSubmit={event => {
        event.preventDefault()
        setTried(true)
        if (!name.trim()) { event.currentTarget.querySelector('input')?.focus(); return }
        notify(t('preview_submitted_for_0_nothing_was_saved', name.trim()))
      }}>
        <Input label={t('guest_name')} placeholder={t('e_g_andi_pratama')} value={name} onChange={event => setName(event.target.value)} required error={tried && !name.trim() ? t('enter_a_guest_name') : undefined} />
        <Select label={t('seating_area')} defaultValue="Indoor">{['Indoor', 'Outdoor', 'VIP'].map(area => <option key={area} value={area}>{displayLabel(area)}</option>)}</Select>
        <DatePicker label={t('reservation_date')} />
        <Checkbox label={t('request_a_baby_chair')} />
        <div className="sm:col-span-2"><Textarea label={t('special_requests')} placeholder={t('anything_we_should_know')} /></div>
        <div><Button type="submit">{t('validate_form')}</Button></div>
      </form>
    </Card>
  </div>
}

export function DesignSystem() {
  const [notice, setNotice] = useState('')
  const [dialog, setDialog] = useState<'modal' | 'confirm' | null>(null)
  const [step, setStep] = useState(0)
  const [chapter, setChapter] = useState(0)
  const close = () => setDialog(null)
  return <div className="min-h-screen lg:grid lg:grid-cols-[15rem_1fr]">
    <aside className="border-b border-line bg-white p-5 lg:sticky lg:top-0 lg:h-dvh lg:border-r lg:border-b-0 lg:p-6">
      <div className="flex items-center gap-3">
        <svg viewBox="0 0 40 40" aria-hidden="true" className="size-10 shrink-0 rounded-md bg-burgundy text-white" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M13 10v8a4 4 0 0 0 8 0v-8m-4 0v20m10 0V10c-3 2-3 6-3 10h3" /></svg>
        <div><p className="font-extrabold text-burgundy">Ruang Rasa</p><p className="text-muted">{t('design_system')}</p></div>
      </div>
      <nav aria-label={t('component_index')} className="mt-6 flex flex-wrap gap-1 lg:mt-10 lg:grid">
        {chapters.map((name, index) => <Button key={name} variant="ghost" aria-current={chapter === index ? 'location' : undefined} className={`justify-start ${chapter === index ? 'bg-blush' : ''}`} onClick={() => {
          setChapter(index)
          const target = document.getElementById(`chapter-${index}`)
          target?.focus({ preventScroll: true })
          target?.scrollIntoView({ block: 'start' })
        }}><span className="text-xs">0{index + 1}</span>{name}</Button>)}
      </nav>
    </aside>
    <main className="min-w-0 px-4 py-7 sm:px-8 lg:px-10">
      <div className="mx-auto grid max-w-6xl gap-9">
        <header className="relative isolate overflow-hidden rounded-lg bg-burgundy px-6 py-9 text-white sm:px-9">
          <svg aria-hidden="true" viewBox="0 0 300 210" className="pointer-events-none absolute -right-10 -bottom-14 -z-10 hidden w-80 text-wine sm:block" fill="none" stroke="currentColor" strokeWidth="2">{[38, 58, 78, 98, 118, 138].map(radius => <circle key={radius} cx="180" cy="125" r={radius} />)}</svg>
          <p className="mb-3 text-xs font-bold tracking-widest uppercase">{t('internal_preview_stage_02')}</p>
          <h1 className="text-heading font-extrabold tracking-tight sm:text-display">{t('component_library')}</h1>
          <p className="mt-3 max-w-xl text-base">{t('shared_styles_and_interactive_components_for_the')}</p>
        </header>
        <Section index={0} description={t('the_color_and_type_tokens_used_across')}>
          <Card><div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
            <div><h3 className="mb-3 text-subheading font-bold">{t('color_palette')}</h3><div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {palette.map(([name, hex, color]) => <div key={name} className="overflow-hidden rounded-md border border-line"><div className={`h-12 border-b border-line ${color}`} /><div className="p-2"><p className="font-bold">{name}</p><p className="font-mono text-muted">{hex}</p></div></div>)}
            </div></div>
            <div className="border-t border-line pt-4 xl:border-t-0 xl:border-l xl:pt-0 xl:pl-6"><h3 className="mb-2 text-subheading font-bold">{t('typography')}</h3><p className="text-muted">Plus Jakarta Sans</p><p className="mt-3 text-display leading-tight font-extrabold">Aa</p><p className="text-heading font-bold">{t('heading')}</p><p className="text-section font-semibold">{t('section_title')}</p><p className="text-subheading font-semibold">{t('subheading')}</p><p className="mt-1 text-base">{t('body_text_and_labels')}</p></div>
          </div></Card>
        </Section>
        <Section index={1} description={t('try_button_states_native_pickers_and_inline')}><ControlsDemo notify={setNotice} /></Section>
        <Section index={2} description={t('every_badge_includes_a_readable_label_so')}>
          <Card className="grid gap-5 sm:grid-cols-2">
            <BadgeGroup title={t('reservations')}>{(Object.keys(statuses.reservation) as (keyof typeof statuses.reservation)[]).map(status => <Badge key={status} kind="reservation" status={status} />)}</BadgeGroup>
            <BadgeGroup title={t('tables')}>{(Object.keys(statuses.table) as (keyof typeof statuses.table)[]).map(status => <Badge key={status} kind="table" status={status} />)}</BadgeGroup>
            <BadgeGroup title={t('orders')}>{(Object.keys(statuses.order) as (keyof typeof statuses.order)[]).map(status => <Badge key={status} kind="order" status={status} />)}</BadgeGroup>
            <BadgeGroup title={t('payments')}>{(Object.keys(statuses.payment) as (keyof typeof statuses.payment)[]).map(status => <Badge key={status} kind="payment" status={status} />)}</BadgeGroup>
          </Card>
        </Section>
        <Section index={3} description={t('switch_views_with_tabs_or_preview_progress')}>
          <div className="grid gap-4 xl:grid-cols-2"><Card><h3 className="mb-3 text-subheading font-bold">{t('tabs')}</h3><Tabs items={[{ label: t('overview'), content: t('general_information_about_this_example') }, { label: t('details'), content: t('use_the_arrow_keys_home_or_end') }]} /></Card>
            <Card><h3 className="mb-3 text-subheading font-bold">{t('stepper')}</h3><Stepper current={step} steps={[t('date'), t('guests'), t('table'), t('details'), t('review'), t('ticket')]} onChange={setStep} /></Card></div>
        </Section>
        <Section index={4} description={t('sort_by_table_area_or_capacity_and')}>
          <Card><DataTable rows={[...rows]} label={t('sample_dining_tables')} rowKey={row => row.id} columns={[
            { key: 'id', label: t('table'), render: row => row.id, sortValue: row => row.id },
            { key: 'area', label: t('area'), render: row => displayLabel(row.area), sortValue: row => row.area },
            { key: 'seats', label: t('seats_2'), render: row => row.seats, sortValue: row => row.seats },
            { key: 'status', label: t('status'), render: row => <Badge kind="table" status={row.status} /> },
          ]} /></Card>
        </Section>
        <Section index={5} description={t('preview_dialogs_notifications_and_responses_to_loading')}>
          <Card><div className="mb-5 flex flex-wrap items-center gap-2">
            <Button onClick={() => setDialog('modal')}>{t('open_modal')}</Button>
            <Button variant="secondary" onClick={() => setDialog('confirm')}>{t('open_confirmation')}</Button>
            <Button variant="ghost" onClick={() => setNotice(t('this_is_a_sample_notification'))}>{t('show_toast')}</Button>
            <Spinner label={t('loading_preview')} />
          </div><div className="grid gap-4 sm:grid-cols-2">
            <EmptyState title={t('no_reservations')} description={t('new_reservations_will_appear_here')} />
            <ErrorState title={t('couldn_t_load_records')} description={t('this_is_a_simulated_error')} action={<Button variant="secondary" onClick={() => setNotice(t('retry_preview_complete'))}>{t('try_again')}</Button>} />
          </div></Card>
        </Section>
        <footer className="border-t border-line py-4 text-muted">{t('component_preview_only_sample_interactions_are_not')}</footer>
      </div>
    </main>
    <Modal open={dialog === 'modal'} title={t('sample_modal')} onClose={close}><p className="mb-4 text-muted">{t('this_dialog_can_be_dismissed_with_escape')}</p><Button onClick={close}>{t('done')}</Button></Modal>
    <ConfirmDialog open={dialog === 'confirm'} title={t('clear_preview_selection')} message={t('this_demonstrates_a_destructive_confirmation_no_restaurant')} confirmLabel={t('clear_selection')} onClose={close} onConfirm={() => { setStep(0); close(); setNotice(t('preview_selection_cleared')) }} />
    <Toast message={notice} onDismiss={() => setNotice('')} />
  </div>
}

function BadgeGroup({ title, children }: { title: string; children: ReactNode }) {
  return <div><h3 className="mb-2 font-bold">{title}</h3><div className="flex flex-wrap gap-2">{children}</div></div>
}
