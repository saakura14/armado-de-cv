'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Camera, Check, ClipboardList, Copy, FileText, Link2, Plus, Receipt, Search, Trash2, X } from 'lucide-react'
import { FIXED_FORM_URL, FORM_PACKS, hasContent, looseNeeds, oneForm, takesForm, type ClientForm } from '@/lib/client-form'
import { ORIGINAL, usePublishedSetup } from '@/lib/form-setup'
import { formatDate } from '@/lib/orders'
import { errorMessage, supabase } from '@/lib/supabase'
import type { LooseForm } from '@/lib/today'
import { FormContent, formText } from './client-form-row'
import { Button, inputClass, useBackdropClose, useFlash } from './ui'

/** A sale to load from a customer's data: the note for "Venta por WhatsApp", their phone and the form to join. */
export type FormSale = { token: string; text: string; phone: string }

type OpenForm = ClientForm & { pack: string | null; created_at: string }
type Candidate = {
  id: string
  number: number
  customer_name: string | null
  customer_phone: string | null
  status: string
  linkedin_pending: boolean | null
  created_at: string
  order_items: { product_id: string; product_name: string }[]
  client_forms: { submitted_at: string | null } | { submitted_at: string | null }[] | null
}

const packName = (pack: string | null) => FORM_PACKS.find((row) => row.id === pack)?.name ?? null
const nameOf = (form: { answers: { full_name?: string } }) => form.answers.full_name?.trim() || 'Sin nombre'
const plain = (text: string | null | undefined) => (text ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const lastDigits = (phone: string | null | undefined) => { const digits = (phone ?? '').replace(/\D/g, ''); return digits.length >= 8 ? digits.slice(-8) : '' }

/** The sale to load for somebody who sent their data by the fixed link: their name, the pack they chose and their phone. */
export function saleFromForm(form: LooseForm): FormSale {
  const pack = form.pack === 'linkedin' ? 'servicio de linkedin' : packName(form.pack) ?? ''
  return { token: form.token, text: `${nameOf(form).replace(/[/\n]/g, ' ')} / ${pack}`, phone: form.answers.phone?.trim() ?? '' }
}

/** Joins the data to an order; returns the error, if any. */
export async function attachForm(token: string, number: number): Promise<string | null> {
  const { error } = await supabase.rpc('admin_attach_form', { p_token: token, p_number: number })
  return error ? errorMessage(error) : null
}

/** How much an order looks like the one of this form: same phone, or words of the name in common. */
function likeness(form: OpenForm, order: Candidate) {
  const phone = lastDigits(form.answers.phone)
  const words = new Set(plain(form.answers.full_name).split(/[^a-z]+/).filter((word) => word.length > 2))
  const shared = plain(order.customer_name).split(/[^a-z]+/).filter((word) => words.has(word)).length
  return (phone && phone === lastDigits(order.customer_phone) ? 5 : 0) + shared
}

/**
 * In Pedidos: the fixed link to ask anybody for their data (armadodecv.com/datos) and what came through it that is not
 * in an order yet. Each one is joined to an order, or turned into a new sale, and its answers and files go along.
 */
export function OpenForms({ onNewSale, onAttached }: { onNewSale: (sale: FormSale) => void; onAttached: (number: number) => void }) {
  const [forms, setForms] = useState<OpenForm[]>([])
  const [viewing, setViewing] = useState<OpenForm | null>(null)
  const [joining, setJoining] = useState<OpenForm | null>(null)
  const flash = useFlash()

  const load = useCallback(() => {
    supabase.from('open_forms').select('token, pack, answers, files, photo, receipt, submitted_at, seen_at, updated_at, created_at, terms_at, terms_text')
      .is('order_id', null).is('archived_at', null).not('updated_at', 'is', null)
      .order('updated_at', { ascending: false }).limit(60)
      .then(({ data }) => setForms((data as OpenForm[] | null) ?? []))
  }, [])

  useEffect(() => {
    load()
    let timer: number | undefined
    const channel = supabase.channel('admin-open-forms').on('postgres_changes', { event: '*', schema: 'public', table: 'open_forms' }, () => { window.clearTimeout(timer); timer = window.setTimeout(load, 700) }).subscribe()
    return () => { window.clearTimeout(timer); supabase.removeChannel(channel) }
  }, [load])

  const sent = forms.filter((form) => form.submitted_at)
  const started = forms.filter((form) => !form.submitted_at && hasContent(form))

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(FIXED_FORM_URL)
      flash.show('ok', 'Link copiado: pegalo en el chat.')
    } catch {
      flash.show('error', `No se pudo copiar. El link es ${FIXED_FORM_URL}`)
    }
  }

  async function view(form: OpenForm) {
    setViewing(form)
    if (!form.seen_at) await supabase.from('open_forms').update({ seen_at: new Date().toISOString() }).eq('token', form.token)
  }

  async function discard(form: OpenForm) {
    if (!window.confirm(`¿Sacar de la lista los datos de ${nameOf(form)}? No se borran, pero dejan de aparecer acá.`)) return
    const { error } = await supabase.from('open_forms').update({ archived_at: new Date().toISOString() }).eq('token', form.token)
    if (error) flash.show('error', errorMessage(error))
    else load()
  }

  const row = (form: OpenForm) => (
    <li key={form.token} className="rounded-2xl border border-line bg-white p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-display text-sm font-bold text-ciruela">{nameOf(form)}</p>
          <p className="text-xs text-piedra">{packName(form.pack) ?? 'No sabe qué pack'} · {form.submitted_at ? formatDate(form.submitted_at, true) : `empezado el ${formatDate(form.created_at)}`}</p>
        </div>
        <button type="button" onClick={() => discard(form)} className="shrink-0 rounded-full p-1 text-piedra hover:bg-petalo-wash hover:text-rosa-deep" aria-label={`Sacar de la lista a ${nameOf(form)}`}><Trash2 className="h-4 w-4" /></button>
      </div>
      <p className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-semibold">
        {form.submitted_at && !form.seen_at && <span className="rounded-full bg-rosa px-2 py-0.5 text-white">Nuevo</span>}
        {form.receipt && <span className="inline-flex items-center gap-1 rounded-full bg-whatsapp/15 px-2 py-0.5 text-whatsapp"><Receipt className="h-3 w-3" />Comprobante</span>}
        {form.files.length > 0 && <span className="inline-flex items-center gap-1 rounded-full bg-papel px-2 py-0.5 text-piedra"><FileText className="h-3 w-3" />CV</span>}
        {form.photo && <span className="inline-flex items-center gap-1 rounded-full bg-papel px-2 py-0.5 text-piedra"><Camera className="h-3 w-3" />Foto</span>}
      </p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <button type="button" onClick={() => view(form)} className="inline-flex min-h-9 items-center gap-1 rounded-xl border border-line px-3 font-display text-xs font-bold text-ciruela hover:bg-papel"><FileText className="h-3.5 w-3.5 text-rosa" />Ver datos</button>
        {form.submitted_at && <button type="button" onClick={() => setJoining(form)} className="inline-flex min-h-9 items-center gap-1 rounded-xl border border-rosa/40 px-3 font-display text-xs font-bold text-rosa-deep hover:bg-petalo-wash"><Link2 className="h-3.5 w-3.5" />Unir a un pedido</button>}
        {form.submitted_at && <button type="button" onClick={() => onNewSale(saleFromForm(form))} className="inline-flex min-h-9 items-center gap-1 rounded-xl bg-whatsapp px-3 font-display text-xs font-bold text-white hover:brightness-95"><Plus className="h-3.5 w-3.5" />Crear la venta</button>}
      </div>
    </li>
  )

  return (
    <section aria-labelledby="open-forms-title" className={`acv-card mt-3 px-4 py-3`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 id="open-forms-title" className="flex items-center gap-1.5 font-display text-sm font-bold text-ciruela"><ClipboardList className="h-4 w-4 text-rosa" />{sent.length ? `Datos recibidos sin pedido (${sent.length})` : 'Link para pedir los datos'}</h2>
          <p className="text-xs text-piedra">armadodecv.com/datos<span className="hidden sm:inline"> · el mismo para todos, sin cargar el pedido antes</span></p>
        </div>
        <button type="button" onClick={copyLink} className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-ciruela px-4 font-display text-xs font-bold text-white hover:bg-rosa"><Copy className="h-3.5 w-3.5" />Copiar link</button>
      </div>
      {flash.node && <div className="mt-2">{flash.node}</div>}
      {sent.length > 0 && <ul className="mt-3 grid gap-2 md:grid-cols-2">{sent.map(row)}</ul>}
      {started.length > 0 && (
        <details className="mt-3">
          <summary className="cursor-pointer text-xs font-semibold text-piedra">Empezados y sin enviar ({started.length})</summary>
          <ul className="mt-2 grid gap-2 md:grid-cols-2">{started.map(row)}</ul>
        </details>
      )}
      {viewing && <ViewDialog form={viewing} onClose={() => { setViewing(null); load() }} />}
      {joining && <JoinDialog form={joining} onClose={() => setJoining(null)} onDone={(number) => { setJoining(null); load(); onAttached(number) }} />}
    </section>
  )
}

function useDialog(onClose: () => void) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
    // Only while it is open: the callback changes on every render of the list.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

function Dialog({ title, text, onClose, footer, children }: { title: string; text: string; onClose: () => void; footer: React.ReactNode; children: React.ReactNode }) {
  const backdrop = useBackdropClose(onClose)
  useDialog(onClose)
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ciruela/55 backdrop-blur-sm sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="open-form-title" {...backdrop}>
      <div className="flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-[28px] bg-blanco shadow-2xl sm:max-w-2xl sm:rounded-[28px]">
        <div className="flex items-start justify-between gap-4 bg-ciruela px-5 py-4 text-white sm:px-7">
          <div>
            <p id="open-form-title" className="flex items-center gap-2 font-display text-lg font-bold"><ClipboardList className="h-5 w-5" />{title}</p>
            <p className="text-sm text-white/85">{text}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-full bg-white/15 p-2 hover:bg-white/25" aria-label="Cerrar"><X className="h-5 w-5" /></button>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7">{children}</div>
        <div className="border-t border-line bg-white px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 sm:px-7 sm:pb-5">{footer}</div>
      </div>
    </div>
  )
}

function ViewDialog({ form, onClose }: { form: OpenForm; onClose: () => void }) {
  const setup = usePublishedSetup() ?? ORIGINAL
  const [copied, setCopied] = useState(false)
  const flash = useFlash()
  const needs = looseNeeds(form.pack)

  async function open(path: string) {
    const { data, error } = await supabase.storage.from('cv-sources').createSignedUrl(path, 300)
    if (error || !data) flash.show('error', errorMessage(error))
    else window.open(data.signedUrl, '_blank', 'noopener')
  }

  // For good, files included: for tests and for people who won't buy.
  async function remove() {
    if (!window.confirm(`¿Borrar para siempre los datos y archivos de ${nameOf(form)}? No se pueden recuperar.`)) return
    const paths = [...form.files, form.photo, form.receipt].filter((path): path is string => Boolean(path))
    const { error: filesError } = paths.length ? await supabase.storage.from('cv-sources').remove(paths) : { error: null }
    const { error } = filesError ? { error: filesError } : await supabase.from('open_forms').delete().eq('token', form.token)
    if (error) flash.show('error', errorMessage(error))
    else onClose()
  }

  function copyAll() {

    navigator.clipboard.writeText(formText(form, needs, setup)).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1500) }, () => flash.show('error', 'No se pudo copiar.'))
  }

  return (
    <Dialog title={`Datos de ${nameOf(form)}`} text={`${packName(form.pack) ?? 'No sabe qué pack'} · ${form.submitted_at ? `enviados el ${formatDate(form.submitted_at, true)}` : 'todavía no los envió'}`} onClose={onClose}
      footer={<>{flash.node && <div className="mb-2">{flash.node}</div>}<Button className="w-full" onClick={copyAll}>{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copied ? '¡Copiado!' : 'Copiar todas las respuestas'}</Button></>}>
      <p className="rounded-2xl bg-papel px-4 py-3 text-sm text-ink">Al unirlos a un pedido, las respuestas y el CV vienen cargados solos en <b>Textos con Claude</b>.</p>
      <FormContent form={form} needs={needs} setup={setup} onOpen={open} />
      <button type="button" onClick={remove} className="inline-flex items-center gap-1.5 text-sm font-semibold text-rosa-deep hover:underline"><Trash2 className="h-4 w-4" />Borrar estos datos para siempre</button>

    </Dialog>
  )
}

function JoinDialog({ form, onClose, onDone }: { form: OpenForm; onClose: () => void; onDone: (number: number) => void }) {
  const [orders, setOrders] = useState<Candidate[] | null>(null)
  const [search, setSearch] = useState('')
  const [chosen, setChosen] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const flash = useFlash()

  useEffect(() => {
    supabase.from('orders')
      .select('id, number, customer_name, customer_phone, status, linkedin_pending, created_at, order_items(product_id, product_name), client_forms(submitted_at)')
      .in('status', ['pending_payment', 'payment_review', 'paid', 'in_progress', 'delivered'])
      .order('created_at', { ascending: false }).limit(300)
      .then(({ data }) => {
        const list = ((data as Candidate[] | null) ?? [])
          .filter((order) => takesForm(order.order_items.map((item) => item.product_id)) && (order.status !== 'delivered' || order.linkedin_pending))
          .sort((a, b) => likeness(form, b) - likeness(form, a))
        setOrders(list)
        // The obvious one comes chosen: same phone, or name and surname.
        if (list[0] && likeness(form, list[0]) >= 2) setChosen(list[0].number)
      })
  }, [form])

  const shown = useMemo(() => {
    const query = plain(search.trim().replace(/^#/, ''))
    const digits = query.replace(/\D/g, '')
    return (orders ?? []).filter((order) => !query || String(order.number) === query || plain(order.customer_name).includes(query)
      || (digits.length >= 4 && (order.customer_phone ?? '').replace(/\D/g, '').includes(digits))).slice(0, 30)
  }, [orders, search])

  async function join() {
    if (!chosen) return
    setBusy(true)
    const error = await attachForm(form.token, chosen)
    setBusy(false)
    if (error) flash.show('error', error)
    else onDone(chosen)
  }

  return (
    <Dialog title={`¿Qué pedido es el de ${nameOf(form).split(' ')[0]}?`} text="Los datos, el CV y el comprobante quedan en ese pedido." onClose={onClose}
      footer={<>{flash.node && <div className="mb-2">{flash.node}</div>}<Button className="w-full" busy={busy} disabled={!chosen} onClick={join}>{chosen ? `Unir al pedido #${chosen}` : 'Elegí un pedido'}</Button></>}>
      <label className="block text-sm font-semibold text-ink">Buscá el pedido
        <span className="relative mt-1 block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-piedra" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Nombre, #número o teléfono" className={`${inputClass} mt-0 pl-9`} />
        </span>
      </label>
      {orders === null ? <p className="text-sm text-piedra">Cargando pedidos…</p> : shown.length === 0 ? (
        <p className="text-sm text-piedra">Ningún pedido en curso coincide. Si todavía no lo cargaste, usá &quot;Crear la venta&quot;.</p>
      ) : (
        <ul className="divide-y divide-line rounded-2xl border border-line bg-white">
          {shown.map((order) => (
            <li key={order.id}>
              <label className={`flex cursor-pointer items-center gap-3 px-3 py-2.5 text-sm ${chosen === order.number ? 'bg-petalo-wash/60' : ''}`}>
                <input type="radio" name="join-order" checked={chosen === order.number} onChange={() => setChosen(order.number)} className="accent-rosa" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-ink">#{order.number} · {order.customer_name || 'Cliente'}</span>
                  <span className="block truncate text-xs text-piedra">{order.order_items.map((item) => item.product_name).join(' + ')} · {formatDate(order.created_at)}{oneForm(order.client_forms)?.submitted_at ? ' · ya tiene datos (se suman)' : ''}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </Dialog>
  )
}
