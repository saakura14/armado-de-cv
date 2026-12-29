'use client'

import { useState } from 'react'
import { ChevronDown, Copy, ExternalLink, FileText, Hourglass, Link2, Palette, Pencil, Trash2, Video } from 'lucide-react'
import { WhatsAppIcon } from '@/components/whatsapp-icon'
import { formatARS } from '@/lib/catalog'
import { clientFormUrl, oneForm, takesForm } from '@/lib/client-form'
import { deliveryDeadline, formatDue } from '@/lib/dashboard'
import { useHideMoney } from '@/lib/hide-money'
import { cvWithLinkedIn, missesLinkedIn, teamState } from '@/lib/order-stages'
import { hasSteps, orderHistory, stepsDone, stepsOf } from '@/lib/order-steps'
import { STATUS, formatDate, pendingSessions, type Order, type OrderStatus } from '@/lib/orders'
import { errorMessage, supabase } from '@/lib/supabase'
import type { SaleItem } from '@/lib/whatsapp-sale'
import { TeamRow, type DraftState, type OrderTask } from './assign-task'
import type { BuildState } from './build-cv'
import { openBusinessWhatsapp, waLink } from './business-whatsapp'
import { celebrate } from '@/components/scenes/scene'
import { ClientFormRow } from './client-form-row'
import { DeadlineChip } from './dashboard-admin'
import { LinkedInRow, type LinkedInState } from './linkedin-draft'
import { SaleItemsEditor, useSaleCatalog } from './sale-items'
import { Button, inputClass, useFlash } from './ui'

// The admin also sees every Ualá checkout opened for the order (buyers can't read that table).
export type AdminOrder = Order & { card_payments?: { uala_order_id: string; status: string; amount: number }[]; order_links?: { created_at: string }[]; order_private?: { canva_url: string | null } | { canva_url: string | null }[] | null; team_tasks?: OrderTask[]; cv_drafts?: DraftState[]; cv_builds?: BuildState[]; linkedin_drafts?: LinkedInState[] }
export type Buyer = { id: string; email: string | null; full_name: string | null; phone: string | null }

/**
 * "Modificar venta": fix or complete a WhatsApp sale or a web order (e.g. the customer asked to drop the Express): what
 * was bought, amount, name, phone and payment date (web orders not paid yet have no date).
 */
function EditSale({ order, onSaved }: { order: AdminOrder; onSaved: () => void }) {
  const toDay = (value: string | null) => (value ? new Date(new Date(value).getTime() - 3 * 60 * 60 * 1000).toISOString().slice(0, 10) : '')
  const [open, setOpen] = useState(false)
  const [total, setTotal] = useState(String(order.total))
  const [name, setName] = useState(order.customer_name ?? '')
  const [phone, setPhone] = useState(order.customer_phone ?? '')
  const [date, setDate] = useState(toDay(order.paid_at))
  // Each line keeps what was charged for it, so adding something later doesn't reprice what was already sold.
  const initialItems: SaleItem[] = order.order_items.map((item) => ({ productId: item.product_id, price: item.unit_price, detail: item.detail ?? null, extras: item.extras.map((extra) => ({ groupId: extra.group_id, optionId: extra.option_id })) }))
  const [items, setItems] = useState<SaleItem[]>(initialItems)
  // The amount follows the prices while it isn't typed by hand.
  const [totalTouched, setTotalTouched] = useState(false)
  const [busy, setBusy] = useState(false)
  const flash = useFlash()
  const { products, extras, totalOf } = useSaleCatalog()
  const itemsChanged = JSON.stringify(items) !== JSON.stringify(initialItems)

  function changeItems(next: SaleItem[]) {
    setItems(next)
    // What was already charged plus (or minus) what changed: an e-book sold later adds its price to the total.
    if (!totalTouched) setTotal(String(Math.max(order.total + totalOf(next) - totalOf(initialItems), 0)))
  }

  async function save() {
    setBusy(true)
    if (itemsChanged) {
      const { error } = await supabase.rpc('admin_update_whatsapp_sale_items', {
        p_order: order.id,
        p_items: items.map((item) => ({ product_id: item.productId, price: item.price ?? undefined, detail: item.detail?.trim() || undefined, extras: item.extras.map((extra) => ({ group_id: extra.groupId, option_id: extra.optionId })) })),
        p_total: Number(total),
      })
      if (error) { setBusy(false); flash.show('error', errorMessage(error)); return }
    }
    const { error } = await supabase.rpc('admin_update_whatsapp_sale', {
      p_order: order.id, p_total: Number(total), p_name: name, p_phone: phone,
      p_paid_on: date && date !== toDay(order.paid_at) ? date : null,
    })
    setBusy(false)
    if (error) { flash.show('error', errorMessage(error)); return }
    setOpen(false)
    onSaved()
  }

  if (!open) {
    return <button type="button" onClick={() => setOpen(true)} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-rosa-deep hover:underline"><Pencil className="h-3.5 w-3.5" />Modificar venta</button>
  }
  const lines = totalOf(items)
  // Something was added to what she had already charged for.
  const added = items.length > initialItems.length
  return (
    <div className="mt-3 rounded-2xl border border-rosa/40 bg-petalo-wash/60 p-4">
      <p className="font-display text-sm font-bold text-ciruela">Modificar venta {order.source === 'web' ? 'de la web' : 'por WhatsApp'}</p>
      {order.source === 'web' && <p className="mt-1 text-xs text-piedra">Por ejemplo, si el cliente pidió sacar el Express o cambiar de pack. Lo que cambies se ve en su pedido{order.status === 'pending_payment' ? ', con el nuevo total a transferir' : ''}.</p>}
      <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-piedra">Qué compró</p>
      <SaleItemsEditor items={items} onChange={changeItems} products={products} extras={extras} />
      <div className="mt-3 grid grid-cols-2 gap-3">
        <label className="col-span-2 text-xs font-semibold uppercase tracking-wider text-piedra sm:col-span-1">Cliente<input value={name} onChange={(event) => setName(event.target.value)} className={inputClass} /></label>
        <label className="col-span-2 text-xs font-semibold uppercase tracking-wider text-piedra sm:col-span-1">WhatsApp<input type="tel" inputMode="tel" value={phone} onChange={(event) => setPhone(event.target.value)} className={inputClass} /></label>
        {/* A web order not paid yet has no payment date to fix. */}
        {(order.source === 'whatsapp' || order.paid_at) && <label className="text-xs font-semibold uppercase tracking-wider text-piedra">Fecha de pago<input type="date" value={date} onChange={(event) => setDate(event.target.value)} className={inputClass} /></label>}
        <label className="text-xs font-semibold uppercase tracking-wider text-piedra">{order.source === 'web' && !order.paid_at ? 'Total a pagar (todo el pedido)' : 'Total cobrado (todo el pedido)'}<input inputMode="numeric" value={total} onChange={(event) => { setTotal(event.target.value.replace(/\D/g, '')); setTotalTouched(true) }} className={inputClass} /></label>
      </div>
      {/* Adding something sold later: the amount is the whole order, not just the new item. */}
      {added && Number(total) < order.total && (
        <p className="mt-2 rounded-xl bg-rosa/10 px-3 py-2 text-xs font-semibold text-rosa-deep">
          Ojo: el total quedó menor que lo que ya habías cobrado ({formatARS(order.total)}). Va el total de todo: {formatARS(order.total)} + lo que cobraste por lo nuevo.
          {Number(total) > 0 && <> <button type="button" className="underline" onClick={() => { setTotal(String(order.total + Number(total))); setTotalTouched(true) }}>Usar {formatARS(order.total + Number(total))}</button></>}
        </p>
      )}
      {added && !totalTouched && <p className="mt-2 text-xs font-semibold text-ciruela">Total: lo que ya habías cobrado ({formatARS(order.total)}) + lo nuevo ({formatARS(Math.max(Number(total) - order.total, 0))}). Si cobraste otro precio, cambialo al lado del producto.</p>}
      {added && <p className="mt-2 text-xs text-piedra">Si lo nuevo lo vendiste otro día, conviene cargarlo como venta nueva: así cuenta en el mes en que lo cobraste.</p>}
      {totalTouched && lines > 0 && lines !== Number(total) && <p className="mt-2 text-xs text-piedra">Según los precios de lo que compró: {formatARS(lines)}. <button type="button" className="font-semibold text-rosa-deep hover:underline" onClick={() => { setTotal(String(lines)); setTotalTouched(false) }}>usar ese</button></p>}
      {itemsChanged && items.some((item) => item.extras.some((extra) => extra.groupId === 'express')) && <p className="mt-2 text-xs font-semibold text-ciruela">Con Express, el plazo pasa a 24 hs hábiles desde la fecha de pago.</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button busy={busy} disabled={!name.trim() || !(Number(total) > 0) || !items.length || items.some((item) => !item.productId || (item.productId === 'personalizado' && (!item.detail?.trim() || !item.price)))} onClick={save}>Guardar cambios</Button>
        <Button variant="secondary" onClick={() => setOpen(false)}>Cancelar</Button>
      </div>
      {flash.node && <div className="mt-3">{flash.node}</div>}
    </div>
  )
}

/** How long an order has been waiting for the payment, to know when to send the reminder. */
function UnpaidSince({ createdAt }: { createdAt: string }) {
  const hours = (Date.now() - new Date(createdAt).getTime()) / 36e5
  if (hours < 24) return null
  const days = Math.floor(hours / 24)
  return <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-petalo-wash px-3 py-1 font-display text-xs font-bold text-rosa-deep">Sin pagar hace {days} {days === 1 ? 'día' : 'días'} · mandale el recordatorio</p>
}

/** The Canva design of the order, saved only for the admin (the customer never sees it). */
function CanvaLink({ order }: { order: AdminOrder }) {
  const initial = (Array.isArray(order.order_private) ? order.order_private[0] : order.order_private)?.canva_url ?? ''
  const [saved, setSaved] = useState(initial)
  const [url, setUrl] = useState(initial)
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const flash = useFlash()

  async function save() {
    const value = url.trim()
    if (value && !/^https?:\/\//i.test(value)) { flash.show('error', 'Pegá el link completo (empieza con https://).'); return }
    setBusy(true)
    const { error } = await supabase.from('order_private').upsert({ order_id: order.id, canva_url: value || null, updated_at: new Date().toISOString() })
    setBusy(false)
    if (error) { flash.show('error', errorMessage(error)); return }
    setSaved(value)
    setUrl(value)
    setEditing(false)
    flash.show('ok', value ? 'Link de Canva guardado.' : 'Link de Canva borrado.')
  }

  const current = saved === url ? url.trim() : saved
  if (!editing && !current) {
    return <button type="button" onClick={() => setEditing(true)} className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-piedra hover:text-rosa-deep"><Palette className="h-3.5 w-3.5 text-rosa" />+ Link de Canva <span className="text-xs font-normal">(solo lo ves vos)</span></button>
  }
  return (
    <div className="mt-3">
      {editing ? (
        <div className="flex flex-wrap items-center gap-2">
          <Palette className="h-4 w-4 shrink-0 text-rosa" />
          <input value={url} onChange={(event) => setUrl(event.target.value)} placeholder="Pegá el link de Canva de este pedido" aria-label="Link de Canva" autoFocus className="min-w-0 flex-1 rounded-lg border border-line bg-white px-2.5 py-1.5 text-sm outline-none focus:border-rosa" />
          <Button variant="secondary" busy={busy} onClick={save}>Guardar</Button>
          <button type="button" onClick={() => { setUrl(saved); setEditing(false) }} className="text-xs font-semibold text-piedra hover:text-ciruela">Cancelar</button>
        </div>
      ) : (
        <p className="flex flex-wrap items-center gap-2 text-sm">
          <Palette className="h-4 w-4 shrink-0 text-rosa" />
          <a href={current} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-rosa-deep hover:underline">Abrir diseño en Canva<ExternalLink className="h-3.5 w-3.5" /></a>
          <button type="button" onClick={() => setEditing(true)} className="text-xs font-semibold text-piedra hover:text-ciruela">Cambiar</button>
          <span className="text-xs text-piedra">· solo lo ves vos</span>
        </p>
      )}
      {flash.node && <div className="mt-2">{flash.node}</div>}
    </div>
  )
}

/** Pago → Datos → Textos → Armado → Entrega: what is done, and the one in course. */
function OrderSteps({ order }: { order: AdminOrder }) {
  const done = stepsDone(order)
  return (
    <ol aria-label="Avance del pedido" className="mt-3 flex">
      {stepsOf(order).map((step, index) => (
        <li key={step} aria-current={index === done ? 'step' : undefined} className="relative flex-1 text-center">
          {index > 0 && <span aria-hidden className={`absolute right-1/2 top-3 h-0.5 w-full ${index <= done ? 'bg-rosa' : 'bg-line'}`} />}
          <span className={`relative mx-auto flex h-6 w-6 items-center justify-center rounded-full font-display text-xs font-bold ${index < done ? 'acv-grad' : index === done ? 'border-2 border-rosa bg-white text-rosa-deep' : 'bg-arena text-piedra'}`}>{index < done ? '✓' : index + 1}</span>
          <span className={`mt-1 block text-[11px] ${index === done ? 'font-bold text-rosa-deep' : 'text-piedra'}`}>{step}</span>
        </li>
      ))}
    </ol>
  )
}

// Same height and width for every action button on the card.
const action = 'w-full px-3 text-center !text-[13px] leading-tight'
/** Everything about one order: where it is, what was bought, the texts, the team and the next step. `roomy`: it has the whole width, so it goes in two columns. */
export function OrderDetail({ order, buyer, roomy = false, onChanged }: { order: AdminOrder; buyer?: Buyer; roomy?: boolean; onChanged: () => void }) {
  const [busy, setBusy] = useState('')
  const [note, setNote] = useState(order.admin_note ?? '')
  const [more, setMore] = useState(false)
  const { money } = useHideMoney()
  const flash = useFlash()

  // Stops (or restarts) the delivery clock while the customer owes corrections or information.
  async function setWaiting(waiting: boolean) {
    setBusy('waiting')
    const { error } = await supabase.rpc('admin_set_waiting', { p_order: order.id, p_waiting: waiting })
    setBusy('')
    if (error) { flash.show('error', errorMessage(error)); return }
    flash.show('ok', waiting ? 'Plazo en pausa: no cuenta como atrasado mientras esperás al cliente.' : 'Listo: el plazo sigue desde hoy, sumando los días que esperaste.')
    onChanged()
  }

  // A sale loaded twice by mistake: deleting it also takes it out of the metrics. Typing the number is the approval.
  async function deleteSale() {
    const typed = window.prompt(`Eliminar el pedido #${order.number} (${name}, ${formatARS(order.total)}) para siempre: sale de las métricas y no se puede deshacer.\n\nSi es una venta repetida, escribí ${order.number} para confirmar.`)
    if (typed === null) return
    if (typed.trim().replace('#', '') !== String(order.number)) { flash.show('error', 'El número no coincide: no se eliminó nada.'); return }
    setBusy('delete')
    const { error } = await supabase.rpc('admin_delete_order', { p_order: order.id, p_number: order.number })
    setBusy('')
    if (error) { flash.show('error', errorMessage(error)); return }
    onChanged()
  }

  async function setStatus(status: OrderStatus, fallbackNote?: string) {
    if (status === 'cancelled' && !window.confirm(`¿Cancelar el pedido #${order.number}?`)) return
    setBusy(status)
    const { data, error } = await supabase.rpc('admin_set_order_status', { p_order: order.id, p_status: status, p_note: note.trim() || fallbackNote || null })
    setBusy('')
    if (error) { flash.show('error', errorMessage(error)); return }
    flash.show('ok', data === 'delivered' && status === 'paid' ? 'Pago aprobado: los e-books ya están disponibles para el cliente.' : status === order.status ? 'Guardado.' : 'Pedido actualizado.')
    if (status !== order.status && status === 'paid') celebrate(`¡Entró el pago de ${firstName}! 🎉`)
    if (status !== order.status && status === 'delivered') celebrate(`¡El pedido de ${firstName} está entregado! 🎉`)
    onChanged()
  }

  // CV delivered, LinkedIn still to coordinate: the clock stops and the order stays in sight until the LinkedIn is done.
  async function setLinkedInPending(pending: boolean) {
    setBusy(pending ? 'linkedin-pending' : 'linkedin-done')
    const { error } = await supabase.rpc('admin_set_linkedin_pending', { p_order: order.id, p_pending: pending })
    setBusy('')
    if (error) { flash.show('error', errorMessage(error)); return }
    flash.show('ok', pending ? 'Quedó en "Falta LinkedIn", sin plazo, hasta que lo entregues.' : 'LinkedIn entregado: pedido completo.')
    // Marked as complete by mistake: bringing it back is no party.
    if (!pending || order.status !== 'delivered') celebrate(pending ? `¡${firstName} ya tiene su CV! 🎉` : `¡El pedido de ${firstName} está completo! 🎉`)
    onChanged()
  }

  // The customer paid but sent the receipt by WhatsApp instead of uploading it: approve after checking the bank.
  function approveOutsideWeb() {
    if (!window.confirm(`¿Ya viste los ${formatARS(order.total)} del pedido #${order.number} en tu cuenta del banco? Se aprueba aunque no tenga comprobante en la web.`)) return
    setStatus('paid', '¡Gracias! Recibí tu pago por WhatsApp.')
  }

  // E-books unlocked on upload: confirm the transfer arrived, or take the access back.
  async function reviewInstant(received: boolean) {
    if (!received && !window.confirm(`¿No llegó la transferencia del pedido #${order.number}? Se le quita el acceso a los e-books y el pedido queda cancelado.`)) return
    setBusy(received ? 'received' : 'rejected')
    const { error } = await supabase.rpc('admin_review_instant_payment', { p_order: order.id, p_received: received, p_note: note.trim() || null })
    setBusy('')
    if (error) { flash.show('error', errorMessage(error)); return }
    flash.show('ok', received ? 'Listo: transferencia verificada.' : 'Acceso quitado y pedido cancelado.')
    onChanged()
  }

  // The message to ask for the testimonial was opened: it leaves the list of today.
  async function markReviewAsked() {
    const { error } = await supabase.rpc('admin_mark_review_asked', { p_order: order.id })
    if (error) flash.show('error', errorMessage(error))
    else onChanged()
  }

  async function openReceipt() {
    if (!order.receipt_path) return
    const { data, error } = await supabase.storage.from('receipts').createSignedUrl(order.receipt_path, 300)
    if (error || !data) flash.show('error', errorMessage(error))
    else window.open(data.signedUrl, '_blank', 'noopener')
  }

  // A CV with the team says so on the card: building it, or finished and waiting for her to check it.
  const team = order.status === 'paid' || order.status === 'in_progress' ? teamState(order) : 'none'
  const status = team === 'working' ? { label: 'En proceso por el equipo', tone: 'bg-rosa text-white' }
    : team === 'done' ? { label: 'Listo del equipo', tone: 'bg-whatsapp/15 text-whatsapp' }
    : missesLinkedIn(order) ? { label: 'Falta LinkedIn', tone: 'bg-arena text-ciruela' }
    : STATUS[order.status]
  const name = order.customer_name || buyer?.full_name || buyer?.email || 'Cliente'
  const phone = order.customer_phone || buyer?.phone || null
  // Bought without an account: the email is on the order, not on a profile.
  const email = order.customer_email || buyer?.email || null
  const firstName = name.split(' ')[0]
  // What the team sees: nombre y apellido when we have them (never the email), without notes like "- CV para el hijo".
  const clientName = (order.customer_name || buyer?.full_name || '').split(/\s+[-–(]/)[0].trim().replace(/\s+/g, ' ') || firstName
  const products = order.order_items.map((item) => item.product_name).join(' + ')
  const whatsapp = waLink(phone, `¡Hola ${firstName}! Te escribo por tu pedido #${order.number} de Armado de CV.`)
  const service = order.order_items.some((item) => item.products?.delivery === 'service')
  // A 1:1 session: its own product, or the Meet feedback of the vocational test.
  const session = order.order_items.some((item) => item.products?.delivery === 'session' || item.extras.some((extra) => extra.group_id === 'devolucion'))
  const withLinkedIn = cvWithLinkedIn(order)
  const deadline = service && (order.status === 'paid' || order.status === 'in_progress') ? deliveryDeadline(order) : null
  const nextSession = pendingSessions(order)[0]
  // The customer's data form: its link goes in "Pedir los datos" until they send it.
  const form = oneForm(order.client_forms)
  // Ready-made message for the next step of this order.
  const template: { label: string; text: string; review?: boolean } | null = order.status === 'pending_payment'
    ? { label: 'Recordar el pago', text: `¡Hola ${firstName}! Vi tu pedido #${order.number} (${products}) por ${formatARS(order.total)}. ¿Pudiste hacer la transferencia? Acá tenés los datos para pagar: https://armadodecv.com/cuenta/pedido/${order.id}\nCuando transfieras, mandame el comprobante por acá y arranco. Si tenés alguna duda, te ayudo.` }
    : service && (order.status === 'paid' || order.status === 'in_progress')
      // Before starting, ask for the data; after that, a plain WhatsApp button (Vale writes to them herself).
      ? order.status === 'paid' && !(order.team_tasks ?? []).length && !form?.submitted_at
        ? { label: 'Pedir los datos', text: form && takesForm(order.order_items.map((item) => item.product_id))
          ? `¡Hola ${firstName}! Ya confirmé tu pago del pedido #${order.number} 🙌 Para arrancar, completá tus datos en este link (te lleva unos 10 minutos y podés subir tu CV actual):\n${clientFormUrl(form.token)}\nSi te queda más cómodo, también podés mandarme todo por acá.`
          : `¡Hola ${firstName}! Ya confirmé tu pago del pedido #${order.number} 🙌 Para arrancar, pasame tu CV actual (si tenés) y contame a qué puesto o rubro apuntás.` }
        : null
      : session && (order.status === 'paid' || order.status === 'in_progress')
        ? { label: 'Coordinar la sesión', text: `¡Hola ${firstName}! Ya confirmé tu pago del pedido #${order.number} 🙌 ¿Qué días y horarios te quedan cómodos para la sesión por Google Meet?` }
      // CV + LinkedIn: once the CV is delivered, the profile comes next.
      : missesLinkedIn(order)
        ? { label: 'Coordinar el LinkedIn', text: `¡Hola ${firstName}! Ya tenés tu CV 🙌 Ahora sigo con tu perfil de LinkedIn: ¿me pasás el link? Si todavía no tenés, avisame y lo armamos desde cero.` }
      // CV + session: once the CV is delivered, the session comes next.
      // Already scheduled: a reminder with the day; done (or none recorded yet): the testimonial.
      : service && session && order.status === 'delivered' && nextSession?.status === 'scheduled' && nextSession.scheduled_at
        ? { label: 'Recordar la sesión', text: `¡Hola ${firstName}! Te recuerdo nuestra sesión por Google Meet el ${formatDate(nextSession.scheduled_at, true)} 🙌 Cualquier cosa me avisás.` }
      : service && session && order.status === 'delivered' && (nextSession || !order.sessions)
        ? { label: 'Coordinar la sesión', text: `¡Hola ${firstName}! Ya tenés tu CV 🙌 Ahora sigue la sesión por Google Meet: ¿qué días y horarios te quedan cómodos?` }
      : order.status === 'delivered'
        ? { label: order.review_asked_at ? 'Volver a pedir opinión' : 'Pedir opinión', review: true, text: `¡Hola ${firstName}! ¿Cómo te fue con tu ${products}? Si te gustó, me ayudaría muchísimo que me cuentes tu experiencia en un mensajito 💕 Si me das permiso, lo comparto en Instagram solo con tu nombre.` }
        : null
  const history = orderHistory(order)
  const templateLink = template ? waLink(phone, template.text) : null

  async function copyMessage(text: string) {
    try {
      await navigator.clipboard.writeText(phone ? `${phone}\n\n${text}` : text)
      flash.show('ok', phone ? 'Copiados el número y el mensaje: pegalos en WhatsApp Business.' : 'Mensaje copiado: pegalo en WhatsApp Business.')
    } catch {
      flash.show('error', 'No se pudo copiar. Mantené apretado el mensaje para copiarlo a mano.')
    }
  }

  return (
    <article aria-label={`Pedido #${order.number} de ${name}`} className={`acv-card p-4 ${roomy ? 'lg:p-6' : ''}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-piedra">
          <span>#{order.number} · {formatDate(order.created_at, true)}</span>
          {order.source === 'whatsapp' && <span className="inline-flex items-center gap-1 rounded-full bg-whatsapp/15 px-2 py-0.5 font-semibold text-whatsapp"><WhatsAppIcon className="h-3 w-3" />WhatsApp</span>}
          {(order.order_links?.length ?? 0) > 0 && <span className="inline-flex items-center gap-1 rounded-full bg-petalo-wash px-2 py-0.5 font-semibold text-rosa-deep"><Link2 className="h-3 w-3" />Por link</span>}
        </p>
        <span className={`shrink-0 rounded-full px-2.5 py-0.5 font-display text-[11px] font-bold ${status.tone}`}>{status.label}</span>
      </div>
      <div className="mt-2 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-display text-base font-bold text-ink">{name}</p>
          {(email || phone) && <p className="truncate text-xs text-piedra">{email}{email && phone ? ' · ' : ''}{phone}{order.customer_email && <span className="ml-1 rounded-full bg-papel px-1.5 py-0.5 text-[10px] font-semibold text-piedra">sin cuenta</span>}</p>}
        </div>
        <p className="shrink-0 font-display text-lg font-extrabold text-ciruela">{money(order.total)}</p>
      </div>
      {hasSteps(order) && order.status !== 'cancelled' && <OrderSteps order={order} />}
      {deadline && <p className="mt-3 flex flex-wrap items-center gap-2"><DeadlineChip deadline={deadline} /><span className="text-xs text-piedra">{deadline.waiting ? `Plazo en pausa desde el ${formatDate(order.waiting_since!)}` : `Entregar el ${formatDue(deadline.due)}${deadline.express ? ' · Express' : ''}`}</span></p>}
      {missesLinkedIn(order) && <p className="mt-2 flex flex-wrap items-center gap-2"><span className="inline-flex items-center gap-1.5 rounded-full bg-arena px-3 py-1 font-display text-xs font-bold text-ciruela"><Link2 className="h-3.5 w-3.5" />Falta el LinkedIn</span><span className="text-xs text-piedra">CV entregado{order.delivered_at ? ` el ${formatDate(order.delivered_at)}` : ''}: el plazo ya no corre</span></p>}
      {order.status === 'pending_payment' && <UnpaidSince createdAt={order.created_at} />}

      {order.payment_check === 'pending' && (
        <div className="mt-4 rounded-2xl border border-rosa/40 bg-petalo-wash p-4 text-sm">
          <p className="font-bold text-rosa-deep">E-books entregados al instante: verificá la transferencia</p>
          <p className="mt-1 text-ink">El cliente ya puede descargar. Fijate en tu banco que haya llegado {formatARS(order.total)} y confirmalo.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="success" busy={busy === 'received'} onClick={() => reviewInstant(true)}>Me llegó la transferencia</Button>
            <Button variant="danger" busy={busy === 'rejected'} onClick={() => reviewInstant(false)}>No llegó: quitar acceso</Button>
          </div>
        </div>
      )}
      {order.receipt_ai && (
        <div className={`mt-3 rounded-2xl p-3 text-xs ${order.receipt_ai.veredicto === 'aprobar' ? 'bg-whatsapp/10 text-ink' : 'bg-arena text-ink'}`}>
          <p className="font-bold">{order.receipt_ai.veredicto === 'aprobar' ? 'Lectura del comprobante: coincide' : 'Lectura del comprobante: revisalo vos'}</p>
          <p className="mt-1">{order.receipt_ai.motivo}</p>
          {order.receipt_ai.leido && (
            <p className="mt-1 text-piedra">
              Destinatario: {order.receipt_ai.leido.destinatario ?? '—'} · Alias: {order.receipt_ai.leido.alias ?? '—'} · Monto: {order.receipt_ai.leido.monto != null ? formatARS(order.receipt_ai.leido.monto) : '—'} · Fecha: {order.receipt_ai.leido.fecha ?? '—'} · Operación: {order.receipt_ai.leido.operacion ?? '—'}
            </p>
          )}
        </div>
      )}
      {order.payment_method === 'card'
        ? <p className="mt-3 text-xs font-semibold text-whatsapp">✓ Pagado con tarjeta (Ualá): {formatARS(order.card_total ?? order.total)}, a vos te queda {formatARS(order.total)}</p>
        : order.payment_check === 'ok' && <p className="mt-3 text-xs font-semibold text-whatsapp">✓ Transferencia verificada</p>}
      {order.card_payments?.filter((card) => card.status.startsWith('REVISAR')).map((card) => (
        <p key={card.uala_order_id} className="mt-3 rounded-2xl bg-arena p-3 text-xs text-ink"><b>Pago con tarjeta para revisar:</b> Ualá informó un pago ({card.status.replace('REVISAR_', '')}) que no coincide con el pedido. Buscá la orden {card.uala_order_id} en tu panel de Ualá antes de aprobar.</p>
      ))}
      {order.payment_check === 'rejected' && <p className="mt-3 text-xs font-semibold text-rosa-deep">✗ Transferencia no acreditada: se quitó el acceso</p>}

      <div className={roomy ? 'lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-6 lg:grid-rows-[auto_1fr]' : ''}>
      <div>
      <ul className="mt-3 space-y-1.5 rounded-2xl bg-papel px-3.5 py-3 text-[13px]">
        {order.order_items.map((item) => (
          <li key={item.id}>
            <p className="font-semibold text-ink">{item.product_name}{item.ebooks ? ` — ${item.ebooks.title}` : ''} <span className="font-normal text-piedra">({money(item.unit_price)})</span></p>
            {item.detail && <p className="text-ink">📝 {item.detail}</p>}
            {item.extras.map((extra) => <p key={`${extra.group_id}-${extra.option_id}`} className="text-piedra">+ {extra.label}{extra.detail ? `: ${extra.detail}` : ''}{extra.price ? ` (${money(extra.price)})` : ''}</p>)}
            {item.products?.category === 'regalos' && order.download_token && (
              <p className="mt-1 font-semibold text-rosa-deep">🎁 Código REGALO-{order.number} · <a href={`/regalo/tarjeta?t=${order.download_token}`} target="_blank" rel="noopener noreferrer" className="underline">ver la tarjeta</a> (para mandarla por WhatsApp si no le llegó el mail)</p>
            )}
          </li>
        ))}
        {order.customer_note && <li className="border-t border-line pt-2 text-ink"><b>Nota del cliente:</b> {order.customer_note}</li>}
      </ul>
      {/* Sessions go on after the CV is delivered: each one with its own state (it is handled in Sesiones). */}
      {(order.sessions ?? []).length > 0 && order.status !== 'cancelled' && (
        <ul className="mt-2 space-y-1 text-[13px]">
          {order.sessions!.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <Video className="h-4 w-4 shrink-0 text-rosa" /><span className="font-semibold text-ink">{item.title}</span>
              <span className={`rounded-full px-2 py-0.5 font-display text-[11px] font-bold ${item.status === 'done' ? 'bg-whatsapp/15 text-whatsapp' : item.status === 'cancelled' ? 'bg-papel text-piedra' : 'bg-arena text-ciruela'}`}>
                {item.status === 'done' ? 'Realizada' : item.status === 'cancelled' ? 'Cancelada' : item.status === 'scheduled' && item.scheduled_at ? `Agendada: ${formatDate(item.scheduled_at, true)}` : 'Por agendar'}
              </span>
            </li>
          ))}
        </ul>
      )}
      </div>
      {/* The work: beside what was bought and the next step when there is room. */}
      <div className={roomy ? 'empty:hidden lg:col-start-2 lg:row-span-2 lg:row-start-1' : ''}>
      {service && order.status !== 'cancelled' && order.status !== 'pending_payment' && <CanvaLink order={order} />}
      <ClientFormRow order={order} firstName={firstName} onChanged={onChanged} />
      <TeamRow order={order} tasks={order.team_tasks ?? []} drafts={order.cv_drafts ?? []} builds={order.cv_builds ?? []} firstName={firstName} clientName={clientName} onChanged={onChanged} />
      <LinkedInRow order={order} drafts={order.linkedin_drafts ?? []} firstName={firstName} onChanged={onChanged} />

      </div>
      <div>
      {/* One main action (the next step), one WhatsApp button (with the message for this step) and the rest under "Más opciones". */}
      {(order.status === 'pending_payment' || order.status === 'payment_review') && !order.receipt_path && <p className="mt-4 text-sm text-piedra">Sin comprobante todavía.</p>}
      {/* Every action button has the same size: two per row, so cards line up whatever the step. */}
      <div className="mt-3 grid grid-cols-2 gap-2">
        {(order.status === 'pending_payment' || order.status === 'payment_review') && (order.receipt_path
          ? <Button variant="success" className={action} busy={busy === 'paid'} onClick={() => setStatus('paid')}>Aprobar pago</Button>
          : <Button variant="success" className={action} busy={busy === 'paid'} onClick={approveOutsideWeb}>Me llegó el pago</Button>)}
        {order.status === 'paid' && team !== 'done' && <Button className={action} busy={busy === 'in_progress'} onClick={() => setStatus('in_progress')}>Pasar a En proceso</Button>}
        {/* Finished by the team: straight to the customer, without going through En proceso. */}
        {(order.status === 'in_progress' || team === 'done') && withLinkedIn && <Button className={action} busy={busy === 'linkedin-pending'} onClick={() => setLinkedInPending(true)}>CV entregado, falta LinkedIn</Button>}
        {(order.status === 'in_progress' || (order.status === 'paid' && team === 'done')) && <Button variant={withLinkedIn ? 'secondary' : undefined} className={action} busy={busy === 'delivered'} onClick={() => setStatus('delivered')}>{withLinkedIn ? 'CV y LinkedIn entregados' : service && session ? 'Marcar CV entregado' : 'Marcar entregado'}</Button>}
        {missesLinkedIn(order) && <Button variant="success" className={action} busy={busy === 'linkedin-done'} onClick={() => setLinkedInPending(false)}>LinkedIn entregado</Button>}
        {order.status === 'cancelled' && <Button variant="secondary" className={action} busy={busy === 'pending_payment'} onClick={() => setStatus('pending_payment')}>Reabrir</Button>}
        {(templateLink ?? whatsapp) && (
          <a href={(templateLink ?? whatsapp)!} onClick={(event) => { openBusinessWhatsapp(event, (templateLink ?? whatsapp)!); if (template?.review) markReviewAsked() }} target="_blank" rel="noreferrer" title={template?.text ?? 'Se abre en WhatsApp Business (11 5106-0953)'} className={`${action} inline-flex items-center justify-center gap-2 rounded-xl border border-whatsapp/40 px-3 py-2 font-display text-[13px] font-bold text-whatsapp hover:bg-whatsapp hover:text-white`}>
            <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />{template?.label ?? 'WhatsApp'}
          </a>
        )}
        {order.receipt_path && <Button variant="secondary" className={action} onClick={openReceipt}><FileText className="h-4 w-4" />Comprobante</Button>}
      </div>
      {order.review_asked_at && <p className="mt-2 text-xs font-semibold text-whatsapp">✓ Le pediste su opinión el {formatDate(order.review_asked_at)}</p>}
      <details className="group mt-3 border-t border-line pt-3">
        <summary className="flex cursor-pointer list-none items-center gap-1 font-display text-xs font-bold text-ciruela [&::-webkit-details-marker]:hidden">Historia<ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" /></summary>
        <ul className="mt-2 space-y-1 text-[13px]">
          {history.map((step) => <li key={`${step.label}-${step.at}`} className="flex justify-between gap-3 text-ink"><span className="min-w-0">{step.label}</span><time className="shrink-0 text-xs text-piedra">{step.at}</time></li>)}
        </ul>
      </details>
      <div className="mt-1.5 flex justify-end">
        <button type="button" onClick={() => setMore((open) => !open)} aria-expanded={more} className="inline-flex items-center gap-1 py-0.5 text-xs font-semibold text-piedra hover:text-ciruela">
          Más opciones<ChevronDown className={`h-3.5 w-3.5 transition-transform ${more ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {more && (
        <div className="mt-3 space-y-3 rounded-2xl bg-papel/60 p-3">
          {/* WhatsApp sales have no customer account, so the note is only for Vale. */}
          <label className="block text-xs font-semibold uppercase tracking-wider text-piedra">{order.source === 'whatsapp' ? 'Nota interna' : 'Mensaje para el cliente (lo ve en su pedido)'}
            <div className="mt-1 flex gap-2">
              <input value={note} onChange={(event) => setNote(event.target.value)} placeholder={order.source === 'whatsapp' ? 'Ej: Me pasó el CV viejo, falta la foto.' : 'Ej: ¡Gracias! Te escribo hoy por WhatsApp.'} className={`${inputClass} mt-0`} />
              <Button variant="secondary" busy={busy === order.status} disabled={note.trim() === (order.admin_note ?? '').trim()} onClick={() => setStatus(order.status)}>Guardar</Button>
            </div>
          </label>
          <div className="flex flex-wrap gap-2">
            {order.status === 'paid' && team !== 'done' && <Button variant="secondary" busy={busy === 'delivered'} onClick={() => setStatus('delivered')}>Marcar entregado</Button>}
            {deadline && (order.waiting_since
              ? <Button variant="secondary" busy={busy === 'waiting'} onClick={() => setWaiting(false)}><Hourglass className="h-4 w-4" />El cliente ya respondió</Button>
              : <Button variant="secondary" busy={busy === 'waiting'} onClick={() => setWaiting(true)}><Hourglass className="h-4 w-4" />Esperando al cliente</Button>)}
            {order.status === 'delivered' && withLinkedIn && !order.linkedin_pending && <Button variant="secondary" busy={busy === 'linkedin-pending'} onClick={() => setLinkedInPending(true)}>Falta el LinkedIn</Button>}
            {order.status === 'delivered' && <Button variant="secondary" busy={busy === 'in_progress'} onClick={() => setStatus('in_progress')}>Volver a En proceso</Button>}
            {template && whatsapp && <a href={whatsapp} onClick={(event) => openBusinessWhatsapp(event, whatsapp)} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center gap-2 rounded-xl border border-line bg-white px-4 py-2 font-display text-[13px] font-bold text-ciruela"><WhatsAppIcon className="h-4 w-4" />Escribir sin mensaje</a>}
            {/* Fallback when the device opens the personal WhatsApp: copy and paste it in WhatsApp Business. */}
            <Button variant="secondary" onClick={() => copyMessage(template?.text ?? `¡Hola ${firstName}! Te escribo por tu pedido #${order.number} de Armado de CV.`)}><Copy className="h-4 w-4" />Copiar mensaje{phone ? ' y número' : ''}</Button>
            {order.status !== 'cancelled' && order.status !== 'delivered' && <Button variant="danger" busy={busy === 'cancelled'} onClick={() => setStatus('cancelled')}>Cancelar pedido</Button>}
            {order.payment_method !== 'card' && <Button variant="danger" busy={busy === 'delete'} onClick={deleteSale}><Trash2 className="h-4 w-4" />Eliminar venta repetida</Button>}
          </div>
          {/* WhatsApp sales, and web orders unless already paid by card (Ualá charged that amount). */}
          {(order.source === 'whatsapp' || (order.source === 'web' && order.status !== 'cancelled' && !(order.payment_method === 'card' && order.status !== 'pending_payment'))) && <EditSale order={order} onSaved={onChanged} />}
        </div>
      )}
      {flash.node && <div className="mt-3">{flash.node}</div>}
      </div>
      </div>
    </article>
  )
}
