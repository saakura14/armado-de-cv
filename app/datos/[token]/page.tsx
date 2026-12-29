'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'next/navigation'
import { Camera, Check, FileText, Loader2, Receipt, Upload } from 'lucide-react'
import { DataForm, PrivacyNote, TermsCheck, UploadSlot, formCard } from '@/components/data-form'
import { WhatsAppIcon } from '@/components/whatsapp-icon'
import { whatsappUrl } from '@/lib/catalog'
import { FORM_CV_ACCEPT, FORM_MAX_BYTES, LAST_FORM_KEY, formNeeds, looseNeeds, missingAnswers, takesForm, type Answers } from '@/lib/client-form'
import { FIRST_JOB_PACK, ORIGINAL, termsText, usePublishedSetup } from '@/lib/form-setup'
import { notifyClientForm } from '@/lib/push'
import { errorMessage, supabase } from '@/lib/supabase'

type FormData = {
  /** null on the fixed link (armadodecv.com/datos), until Vale joins it to an order. */
  number: number | null
  customer_name: string | null
  customer_phone: string | null
  items: { product_id: string; product_name: string }[]
  answers: Answers
  files: string[]
  photo: string | null
  receipt: string | null
  submitted_at: string | null
  /** The conditions they accepted when they sent it. */
  terms_text: string | null
  /** From the fixed link and still without an order. */
  loose: boolean
  open: boolean
}

// Phones sometimes send Word files without a type; the bucket needs one.
const TYPES: Record<string, string> = { pdf: 'application/pdf', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }
const typeOf = (file: File) => file.type || TYPES[file.name.split('.').pop()?.toLowerCase() ?? ''] || undefined
const needsOf = (form: FormData) => (form.loose ? looseNeeds(form.items[0]?.product_id) : formNeeds(form.items.map((item) => item.product_id)))
const safeName = (name: string) => name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w.-]+/g, '_').slice(-80)

/**
 * "Tus datos para el CV": the private link Vale sends after the payment (armadodecv.com/datos/<token>), or the one the
 * fixed link (armadodecv.com/datos) opens for customers without an order in the panel yet. The customer
 * answers the questions of Panel → Formulario and uploads their CV and photo; everything stays on the order and comes
 * loaded in "Textos con Claude". A draft is kept on this device and can be saved to go on later.
 */
export default function ClientFormPage() {
  const { token } = useParams<{ token: string }>()
  const [form, setForm] = useState<FormData | null | undefined>(undefined)
  const setup = usePublishedSetup()
  const [answers, setAnswers] = useState<Answers>({})
  const [files, setFiles] = useState<string[]>([])
  const [photo, setPhoto] = useState<string | null>(null)
  const [receipt, setReceipt] = useState<string | null>(null)
  const [editing, setEditing] = useState(true)
  const [busy, setBusy] = useState<'' | 'save' | 'send' | 'upload' | 'photo' | 'receipt'>('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [tried, setTried] = useState(false)
  const [ticked, setTicked] = useState<boolean | null>(null)
  const draftKey = `datos-cv-${token}`
  const loaded = useRef(false)

  useEffect(() => {
    supabase.rpc('client_form_get', { p_token: token }).then(({ data, error: failure }) => {
      const row = failure ? null : (data as FormData | null)
      setForm(row)
      if (!row) return
      // Their own unsent draft on this device wins over what is saved (it is newer).
      let draft: Answers | null = null
      try { draft = JSON.parse(window.localStorage.getItem(draftKey) ?? 'null') as Answers | null } catch { draft = null }
      const saved = row.answers ?? {}
      // The first job pack starts with that box ticked: experience is only asked to those who have some.
      const firstJob = !row.submitted_at && needsOf(row).packs.includes(FIRST_JOB_PACK)
      setAnswers({ full_name: row.customer_name ?? '', phone: row.customer_phone ?? '', ...(firstJob ? { first_job: true } : {}), ...saved, ...(row.submitted_at ? {} : draft ?? {}) })
      setFiles(row.files ?? [])
      setPhoto(row.photo)
      setReceipt(row.receipt)
      setEditing(!row.submitted_at)
      loaded.current = true
    })
  }, [token, draftKey])

  useEffect(() => {
    if (!loaded.current) return
    try { window.localStorage.setItem(draftKey, JSON.stringify(answers)) } catch { /* private mode: nothing to keep */ }
  }, [answers, draftKey])

  const needs = useMemo(() => (form ? needsOf(form) : formNeeds([])), [form])
  const missing = missingAnswers(answers, needs, setup ?? ORIGINAL)

  const terms = termsText(setup ?? ORIGINAL)
  // Sent before with these same conditions: they are already accepted.
  const accepted = ticked ?? form?.terms_text === terms

  const save = useCallback(async (submit: boolean, next?: { files?: string[]; photo?: string | null; receipt?: string | null }) => {
    const { data, error: failure } = await supabase.rpc('client_form_save', {
      p_token: token, p_answers: answers, p_files: next?.files ?? files, p_photo: next && 'photo' in next ? next.photo ?? null : photo, p_submit: submit,
      p_receipt: next && 'receipt' in next ? next.receipt ?? null : receipt,
      p_terms: submit ? terms : null,
    })
    if (failure) { setError(errorMessage(failure)); return false }
    setForm((current) => (current ? { ...current, submitted_at: (data as string | null) ?? current.submitted_at, terms_text: submit ? terms : current.terms_text } : current))
    return true
  }, [token, answers, files, photo, receipt, terms])

  async function upload(list: FileList | null, as: 'cv' | 'photo' | 'receipt') {
    const chosen = Array.from(list ?? [])
    if (!chosen.length) return
    setError(''); setNotice('')
    setBusy(as === 'cv' ? 'upload' : as)
    const added: string[] = []
    for (const file of as === 'cv' ? chosen : chosen.slice(0, 1)) {
      if (file.size > FORM_MAX_BYTES) { setError(`${file.name} pesa más de 15 MB. Probá con una versión más liviana o mandámela por WhatsApp.`); continue }
      if (as === 'photo' && !file.type.startsWith('image/')) { setError('La foto tiene que ser una imagen (JPG o PNG).'); continue }
      const path = `forms/${token}/${Date.now()}-${safeName(file.name)}`
      const { error: failure } = await supabase.storage.from('cv-sources').upload(path, file, { contentType: typeOf(file) })
      if (failure) { setError(`${file.name}: no se pudo subir (${errorMessage(failure)}).`); continue }
      added.push(path)
    }
    // Saved right away, so an upload is never lost if they close the page.
    if (added.length) {
      if (as === 'photo') { setPhoto(added[0]); await save(false, { photo: added[0] }) }
      else if (as === 'receipt') { setReceipt(added[0]); await save(false, { receipt: added[0] }) }
      else { const next = [...files, ...added].slice(0, 12); setFiles(next); await save(false, { files: next }) }
    }
    setBusy('')
  }

  async function removeFile(path: string) {
    const next = files.filter((row) => row !== path)
    setFiles(next)
    await save(false, { files: next })
  }

  async function removePhoto() {
    setPhoto(null)
    await save(false, { photo: null })
  }

  async function removeReceipt() {
    setReceipt(null)
    await save(false, { receipt: null })
  }

  async function keepForLater() {
    setError(''); setBusy('save')
    if (await save(false)) setNotice('Guardado. Podés cerrar y seguir después desde este mismo link.')
    setBusy('')
  }

  async function send(event: React.FormEvent) {
    event.preventDefault()
    setTried(true); setError(''); setNotice('')
    if (missing.length) { setError(`Te falta completar: ${missing.map((question) => question.label.replace(/\?$/, '').replace(/^¿/, '')).join(', ')}.`); return }
    if (!accepted) { setError('Para enviar tus datos, marcá que leíste y aceptás las condiciones.'); return }
    setBusy('send')
    const ok = await save(true)
    setBusy('')
    if (!ok) return
    try {
      window.localStorage.removeItem(draftKey)
      if (window.localStorage.getItem(LAST_FORM_KEY) === token) window.localStorage.removeItem(LAST_FORM_KEY)
    } catch { /* nothing kept */ }
    notifyClientForm(token)
    setEditing(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (form === undefined || !setup) return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-rosa" /></div>

  const firstName = (answers.full_name || form?.customer_name || '').trim().split(/\s+/)[0]
  const packs = (form?.items ?? []).filter((item) => takesForm([item.product_id])).map((item) => item.product_name)
  const help = whatsappUrl(`¡Hola! Te escribo por los datos de mi pedido${form?.number ? ` #${form.number}` : ''}.`)

  if (!form || (!packs.length && !form.loose)) {
    return (
      <section className="mx-auto max-w-md px-4 py-20 text-center">
        <p className="font-script text-5xl text-rosa">No encontramos este formulario</p>
        <p className="mt-3 text-sm text-piedra">Revisá que el link esté completo, o escribime y te paso uno nuevo.</p>
        <a href={help} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-full bg-whatsapp px-5 py-3 font-display text-sm font-bold text-white"><WhatsAppIcon className="h-4 w-4" />Escribirme por WhatsApp</a>
      </section>
    )
  }

  if (!form.open) {
    return (
      <section className="mx-auto max-w-md px-4 py-20 text-center">
        <p className="font-script text-5xl text-rosa">Este formulario ya está cerrado</p>
        <p className="mt-3 text-sm text-piedra">{form.number ? `Tu pedido #${form.number} ya está` : 'Ya está'} {form.submitted_at ? 'en marcha con los datos que me pasaste' : 'cerrado'}. Si querés cambiar o sumar algo, escribime.</p>
        <a href={help} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-full bg-whatsapp px-5 py-3 font-display text-sm font-bold text-white"><WhatsAppIcon className="h-4 w-4" />Escribirme por WhatsApp</a>
      </section>
    )
  }

  if (!editing) {
    return (
      <section className="bg-arena/40 px-4 py-10 sm:px-6 lg:py-16">
        <div className="mx-auto max-w-xl rounded-[28px] bg-white p-6 text-center shadow-[0_22px_44px_-30px_rgba(67,32,44,0.55)] sm:p-8">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp/15 text-whatsapp"><Check className="h-7 w-7" /></span>
          <p className="mt-4 font-script text-5xl leading-none text-rosa">¡Gracias{firstName ? `, ${firstName}` : ''}!</p>
          <p className="mt-3 text-sm leading-relaxed text-ink">{form.loose
            ? <>Ya tengo tus datos{packs.length > 0 && ` para ${packs.join(' y ')}`}. {receipt ? 'Reviso el comprobante y arranco.' : 'Si todavía no me mandaste el comprobante de pago, pasámelo por el chat y arranco.'} Si me falta algo, te escribo.</>
            : <>Ya tengo tus datos para {packs.join(' y ')}. Me pongo a trabajar y, si me falta algo, te escribo por WhatsApp.</>}</p>
          <div className="mt-6 grid gap-2 sm:grid-cols-2">
            <button type="button" onClick={() => setEditing(true)} className="min-h-12 rounded-full border border-ciruela px-5 py-3 font-display text-sm font-bold text-ciruela hover:bg-petalo-wash">Cambiar o sumar algo</button>
            <a href={help} target="_blank" rel="noreferrer" className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-whatsapp px-5 py-3 font-display text-sm font-bold text-white"><WhatsAppIcon className="h-4 w-4" />Escribirme</a>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="bg-arena/40 px-4 py-10 sm:px-6 lg:py-16">
      <form onSubmit={send} className="mx-auto max-w-2xl space-y-5">
        <DataForm
          setup={setup}
          needs={needs}
          eyebrow={[form.number ? `Pedido #${form.number}` : 'Tus datos', packs.join(' + ')].filter(Boolean).join(' · ')}
          firstName={firstName}
          answers={answers}
          missing={tried ? missing.map((question) => question.id) : []}
          loose={form.loose}
          onAnswer={(id, value) => setAnswers((current) => ({ ...current, [id]: value }))}
          onFirstJob={(value) => setAnswers((current) => ({ ...current, first_job: value }))}
          uploads={{
            cv: <UploadSlot icon={FileText} button={Upload} files={files} label="Subir mi CV" accept={FORM_CV_ACCEPT} multiple uploading={busy === 'upload'} disabled={Boolean(busy)} onPick={(list) => upload(list, 'cv')} onRemove={removeFile} />,
            photo: <UploadSlot icon={Camera} files={photo ? [photo] : []} label="Subir mi foto" accept="image/*" uploading={busy === 'photo'} disabled={Boolean(busy)} onPick={(list) => upload(list, 'photo')} onRemove={removePhoto} />,
            receipt: <UploadSlot icon={Receipt} files={receipt ? [receipt] : []} label="Subir el comprobante" accept="image/*,application/pdf" uploading={busy === 'receipt'} disabled={Boolean(busy)} onPick={(list) => upload(list, 'receipt')} onRemove={removeReceipt} />,
          }}
        />

        <div className={formCard}>
          <div className="mb-4"><TermsCheck setup={setup} checked={accepted} invalid={tried && !accepted} onChange={setTicked} /></div>
          {error && <p role="alert" className="mb-4 rounded-xl bg-petalo-wash px-3 py-2 text-sm font-semibold text-rosa-deep">{error}</p>}
          {notice && <p role="status" className="mb-4 rounded-xl bg-whatsapp/10 px-3 py-2 text-sm font-semibold text-whatsapp">{notice}</p>}
          <div className="grid gap-2 sm:grid-cols-[1fr_1.4fr]">
            <button type="button" onClick={keepForLater} disabled={Boolean(busy)} className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-ciruela px-5 py-3 font-display text-sm font-bold text-ciruela hover:bg-petalo-wash disabled:opacity-50">
              {busy === 'save' && <Loader2 className="h-4 w-4 animate-spin" />}Guardar y seguir después
            </button>
            <button disabled={Boolean(busy)} className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-rosa px-5 py-3 font-display text-sm font-bold text-white transition-colors hover:bg-rosa-deep disabled:opacity-50">
              {busy === 'send' && <Loader2 className="h-4 w-4 animate-spin" />}Enviar mis datos
            </button>
          </div>
          <PrivacyNote className="mt-3" />
        </div>
      </form>
    </section>
  )
}
