import { deliveryDeadline, nextDueText, type Deadline } from './dashboard'
import { oneForm } from './client-form'
import { needsTexts, notStarted, stageOf } from './order-stages'
import type { Order } from './orders'
import { memberName, type Followed } from './order-steps'

/** Data sent by the fixed link (armadodecv.com/datos) that is not in an order yet. */
export type LooseForm = { token: string; pack: string | null; answers: { full_name?: string; phone?: string }; receipt?: string | null }
/** A mistake the team reported in the texts, still to answer. */
export type OpenReport = { id: string; report: { kind: string; label: string }; team_members: { name: string } | null; team_tasks: { client_name: string } | null }
/** Delivered some days ago and nobody asked them how it went. */
export type ToReview = { number: number; customer_name: string | null }

export type TodayTarget = { kind: 'order'; number: number } | { kind: 'filter'; filter: 'cobrar' | 'prioridad' } | { kind: 'sale'; form: LooseForm } | { kind: 'team' } | { kind: 'sessions' }
export type TodayItem = {
  id: string
  icon: 'pago' | 'entregar' | 'datos' | 'textos' | 'asignar' | 'corregir' | 'sesion' | 'opinion' | 'seguir'
  title: string
  detail: string
  action: string
  target: TodayTarget
  /** Due today or late. */
  hot?: boolean
}

const first = (name: string | null | undefined) => name?.trim().split(/\s+/)[0] || 'cliente'

/** What an order needs from Vale now, or null when it is with the team or waiting for the customer. */
function orderItem(order: Followed): Omit<TodayItem, 'id' | 'target' | 'hot'> | null {
  const name = first(order.customer_name)
  switch (stageOf(order)) {
    case 'cobrar': return order.status === 'payment_review' || order.payment_check === 'pending'
      ? { icon: 'pago', title: `Revisar el pago de ${name}`, detail: 'Mandó el comprobante', action: 'Revisar' } : null
    case 'revisar': {
      const task = order.team_tasks?.find((row) => row.finished_at)
      return { icon: 'entregar', title: `Entregar a ${name}`, detail: `${task ? memberName(task) : 'El equipo'} ya lo terminó`, action: 'Entregar' }
    }
    case 'arrancar': case 'proceso': {
      if (!order.order_items.some((item) => item.products?.delivery === 'service')) return null
      if (!needsTexts(order)) return { icon: 'seguir', title: `Seguir con ${name}`, detail: order.order_items.map((item) => item.product_name).join(' + '), action: 'Abrir' }
      const draft = order.cv_drafts?.[0]?.status
      if (draft === 'listo') return { icon: 'asignar', title: `Asignar a ${name}`, detail: 'Los textos ya están listos', action: 'Asignar' }
      if (draft === 'error') return { icon: 'textos', title: `Revisar los textos de ${name}`, detail: 'Claude no los pudo hacer', action: 'Ver' }
      // Claude is on it: nothing to do until they are ready.
      if (draft) return null
      if (oneForm(order.client_forms)?.submitted_at) return { icon: 'textos', title: `Hacer los textos de ${name}`, detail: 'Ya mandó sus datos', action: 'Hacer textos' }
      return { icon: 'datos', title: `Pedirle los datos a ${name}`, detail: 'Pagó y falta su información', action: 'Pedir datos' }
    }
    case 'linkedin': return { icon: 'seguir', title: `Hacer el LinkedIn de ${name}`, detail: 'Ya tiene su CV', action: 'Abrir' }
    default: return null
  }
}

/** Lower goes first: what is late or due today, then payments and what unlocks work, then the rest by its date. */
const urgency = (deadline: Deadline | null) => (deadline ? deadline.remaining * 10 : 25)

/** "Tu lista de hoy": everything that needs something from Vale, most urgent first, each with one button. */
export function todayList({ orders, forms, reports, unpaid, sessions, reviews }: { orders: Order[]; forms: LooseForm[]; reports: OpenReport[]; unpaid: number; sessions: number; reviews: ToReview[] }): TodayItem[] {
  const list: (TodayItem & { rank: number })[] = []
  for (const order of orders as Followed[]) {
    const item = orderItem(order)
    if (!item) continue
    const deadline = item.icon === 'pago' || order.status === 'delivered' ? null : deliveryDeadline(order)
    const hot = deadline !== null && deadline.remaining <= 0
    const due = !deadline ? '' : deadline.remaining < 0 ? 'Atrasado' : deadline.remaining === 0 ? 'Vence hoy' : deadline.remaining === 1 ? nextDueText(deadline.due) : ''
    list.push({ ...item, id: order.id, hot, detail: [due, item.detail].filter(Boolean).join(' · '), target: { kind: 'order', number: order.number }, rank: item.icon === 'pago' ? 2 : urgency(deadline) })
  }
  // With the team since before it was due, and they didn't start it.
  const stuck = orders.filter((order) => notStarted(order) && !order.waiting_since && stageOf(order) === 'equipo' && (deliveryDeadline(order)?.remaining ?? 9) <= 0)
  if (stuck.length) list.push({ id: 'sin-empezar', icon: 'seguir', title: stuck.length === 1 ? `El equipo no empezó a ${first(stuck[0].customer_name)}` : `El equipo no empezó ${stuck.length} CV`, detail: 'Ya vencen', action: 'Ver', target: { kind: 'filter', filter: 'prioridad' }, hot: true, rank: 1 })
  for (const form of forms) list.push({ id: form.token, icon: 'datos', title: `${first(form.answers.full_name ?? 'Alguien')} mandó sus datos`, detail: form.receipt ? 'Con comprobante, sin venta cargada' : 'Falta cargar la venta', action: 'Crear venta', target: { kind: 'sale', form }, rank: 3 })
  for (const report of reports) list.push({ id: report.id, icon: 'corregir', title: `Corregir un texto de ${first(report.team_tasks?.client_name)}`, detail: `${report.team_members ? first(report.team_members.name) : 'El equipo'} avisó: ${report.report.kind.toLowerCase()}`, action: 'Corregir', target: { kind: 'team' }, rank: 4 })
  if (sessions) list.push({ id: 'sesiones', icon: 'sesion', title: sessions === 1 ? 'Agendar una sesión' : `Agendar ${sessions} sesiones`, detail: 'Falta coordinar día y horario', action: 'Agendar', target: { kind: 'sessions' }, rank: 45 })
  if (unpaid) list.push({ id: 'sin-pagar', icon: 'pago', title: unpaid === 1 ? 'Recordar un pago' : `Recordar ${unpaid} pagos`, detail: 'Hace más de 24 hs que no pagan', action: 'Recordar', target: { kind: 'filter', filter: 'cobrar' }, rank: 46 })
  if (reviews.length) list.push({ id: 'opinion', icon: 'opinion', title: `Pedirle la opinión a ${first(reviews[0].customer_name)}`, detail: reviews.length > 1 ? `Ya tiene su CV · y ${reviews.length - 1} más` : 'Ya tiene su CV', action: 'Pedir', target: { kind: 'order', number: reviews[0].number }, rank: 60 })
  return list.sort((a, b) => a.rank - b.rank)
}
