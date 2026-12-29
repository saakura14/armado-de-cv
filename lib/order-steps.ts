import { oneForm } from './client-form'
import type { Order } from './orders'
import { cvWithLinkedIn, missesLinkedIn, teamState } from './order-stages'
import { LINKEDIN_PACKS, TEAM_PACKS, formatMinutes, workMinutes } from './team'

/** The way of a CV order, from the payment to the customer's hands. */
const STEPS = ['Pago', 'Datos', 'Textos', 'Armado', 'Entrega']
/** With LinkedIn in the order there is one more step after the CV. */
export const stepsOf = (order: Order) => (cvWithLinkedIn(order) ? [...STEPS, 'LinkedIn'] : STEPS)

type Member = { name: string }
/** What the admin selects next to each order to know where it is. */
export type Followed = Order & {
  team_tasks?: { status: string; assigned_at?: string; started_at: string | null; finished_at?: string | null; team_members?: Member | Member[] | null }[]
  cv_drafts?: { status: string }[]
  cv_builds?: { status?: string }[]
  linkedin_drafts?: { status: string }[]
}

const momentFormat = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Argentina/Buenos_Aires' })

/** Who on the team has (or had) that CV. */
export const memberName = (task: NonNullable<Followed['team_tasks']>[number]) => (Array.isArray(task.team_members) ? task.team_members[0] : task.team_members)?.name.split(' ')[0] ?? 'El equipo'

/** CVs and LinkedIn go through every step; guides and sessions are only paid and delivered. */
export const hasSteps = (order: Order) => order.order_items.some((item) => TEAM_PACKS.includes(item.product_id) || LINKEDIN_PACKS.includes(item.product_id))

/** How many of the steps are done (the next one is the one in course). */
export function stepsDone(order: Followed) {
  if (order.status === 'delivered') return missesLinkedIn(order) ? STEPS.length : stepsOf(order).length
  if (order.status !== 'paid' && order.status !== 'in_progress') return 0
  const tasks = order.team_tasks ?? [], builds = order.cv_builds ?? []
  const drafts = [...(order.cv_drafts ?? []), ...(order.linkedin_drafts ?? [])]
  if (teamState(order) === 'done' || (builds.length > 0 && builds.every((build) => build.status === 'listo'))) return 4
  if (tasks.length || builds.length || (drafts.length > 0 && drafts.every((draft) => draft.status === 'listo'))) return 3
  if (drafts.length || order.status === 'in_progress' || oneForm(order.client_forms)?.submitted_at) return 2
  return 1
}

/** From 0 to 100, for the ring with the initials. */
export const stepShare = (order: Followed) => (hasSteps(order) ? (stepsDone(order) / stepsOf(order).length) * 100 : order.status === 'delivered' ? 100 : order.paid_at ? 50 : 0)

/** What happened with the order, in the order it happened. */
export function orderHistory(order: Followed): { label: string; at: string }[] {
  const form = oneForm(order.client_forms)
  const steps: { label: string; at: string | null | undefined }[] = [
    { label: order.source === 'whatsapp' ? 'Cargaste la venta' : 'Hizo el pedido en la web', at: order.created_at },
    { label: 'Pagó', at: order.paid_at },
    { label: 'Mandó sus datos', at: form?.submitted_at },
    ...(order.team_tasks ?? []).flatMap((task) => {
      const minutes = workMinutes({ started_at: task.started_at, finished_at: task.finished_at ?? null })
      return [
        { label: `Asignado a ${memberName(task)}`, at: task.assigned_at },
        task.finished_at
          ? { label: `${memberName(task)} terminó el CV${minutes ? ` en ${formatMinutes(minutes)}` : ''}`, at: task.finished_at }
          : { label: `${memberName(task)} lo empezó`, at: task.started_at },
      ]
    }),
    { label: 'Esperando al cliente', at: order.waiting_since },
    { label: missesLinkedIn(order) ? 'CV entregado (falta el LinkedIn)' : 'Entregado', at: order.status === 'delivered' ? order.delivered_at : null },
    { label: 'Le pediste su opinión', at: order.review_asked_at },
  ]
  return steps.filter((step): step is { label: string; at: string } => Boolean(step.at))
    .sort((a, b) => a.at.localeCompare(b.at))
    .map((step) => ({ label: step.label, at: momentFormat.format(new Date(step.at)) }))
}
