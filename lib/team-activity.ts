import { dayKey } from './dashboard'
import { formatMinutes, workMinutes, type TeamTask } from './team'

/** A visit joins the looks less than 20 minutes apart; `screen_seconds` is the time the panel was really on screen (null: not measured yet). */
export type Visit = { id: string; member_id: string; started_at: string; last_seen_at: string; ended_at: string | null; screen_seconds: number | null; on_screen_since: string | null }
export type Activity = { id: string; task_id: string | null; kind: 'abrio' | 'copio' | 'vista' | 'chat' | 'tutorial'; detail: { section?: string; done?: number; total?: number; view?: string }; created_at: string; updated_at: string }
export type MemberMessage = { id: string; task_id: string | null; body: string; report: { kind: string; label: string } | null; created_at: string }
export type Log = { visits: Visit[]; activity: Activity[]; messages: MemberMessage[]; tasks: TeamTask[] }

export type Step = { id: string; at: string; icon: 'entro' | 'salio' | 'abrio' | 'copio' | 'termino' | 'chat' | 'error' | 'miro'; title: string; detail?: string }

/** The team's screen sends a signal every minute: without one for 2.5 minutes it is no longer open. */
const ACTIVE_MS = 150 * 1000
const time = (value: string) => new Date(value).getTime()
const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`

export const isActive = (visit: Visit | undefined, now = Date.now()) => Boolean(visit && !visit.ended_at && now - time(visit.last_seen_at) < ACTIVE_MS)
export const visitEnd = (visit: Visit) => visit.ended_at ?? visit.last_seen_at

/** "40 segundos", "12 min", "1 h 05 min". */
export const screenLabel = (seconds: number) => (seconds < 60 ? plural(Math.max(Math.round(seconds), 1), 'segundo', 'segundos') : formatMinutes(Math.round(seconds / 60)))

/** Seconds with the panel on screen, counting what is still running; null when that visit was not measured. */
export function screenSeconds(visit: Visit, now = Date.now()) {
  if (visit.screen_seconds === null) return null
  const running = visit.on_screen_since ? (isActive(visit, now) ? now : time(visit.last_seen_at)) - time(visit.on_screen_since) : 0
  return visit.screen_seconds + Math.max(running, 0) / 1000
}

const SECTION: Record<string, string> = { moderno: 'el CV moderno', ats: 'el CV ATS', carta: 'la carta' }
function sectionName(id: string | undefined) {
  const [kind, version] = (id ?? '').split('-')
  return `${SECTION[kind] ?? 'un texto'}${version ? ' traducido' : ''}`
}
const VIEW: Record<string, string> = { terminados: 'sus CV terminados', meses: 'el resumen de sus meses' }

/** The moments of real work on a CV: started, opened again, copied or finished. */
function workMoments({ activity, tasks }: Log) {
  return [
    ...tasks.flatMap((task) => [task.started_at, task.finished_at]),
    ...activity.filter((row) => row.kind === 'abrio' || row.kind === 'copio').flatMap((row) => [row.created_at, row.updated_at]),
  ].filter((at): at is string => Boolean(at)).map(time)
}

/** Whether during that visit there was work on some CV, or it was only a look at the panel. */
export function workedDuring(visit: Visit, log: Log) {
  // A CV is finished a moment after copying, sometimes from the next signal: one minute of margin.
  const from = time(visit.started_at) - 60000, to = (isActive(visit) ? Date.now() : time(visitEnd(visit))) + 60000
  return workMoments(log).some((at) => at >= from && at <= to)
}

/** Everything done in one day ("YYYY-MM-DD" in Argentina), first to last. */
export function daySteps(day: string, log: Log): Step[] {
  const names = new Map(log.tasks.map((task) => [task.id, `${task.client_name} #${task.order_number}`]))
  const cv = (id: string | null) => (id && names.get(id)) || 'un CV'
  const on = (value: string | null | undefined): value is string => Boolean(value) && dayKey(value!) === day
  const steps: Step[] = []

  for (const visit of log.visits) {
    const seconds = screenSeconds(visit)
    const worked = workedDuring(visit, log)
    const active = isActive(visit)
    if (on(visit.started_at)) {
      steps.push(worked || active
        ? { id: `${visit.id}-in`, at: visit.started_at, icon: 'entro', title: 'Entró al panel' }
        : { id: `${visit.id}-in`, at: visit.started_at, icon: 'miro', title: 'Entró a mirar', detail: `No empezó ningún CV${seconds === null ? '' : ` · ${screenLabel(seconds)} en pantalla`}` })
    }
    if (worked && !active && on(visitEnd(visit))) steps.push({ id: `${visit.id}-out`, at: visitEnd(visit), icon: 'salio', title: 'Salió del panel', detail: seconds === null ? undefined : `${screenLabel(seconds)} con el panel en pantalla` })
  }
  for (const task of log.tasks) {
    const minutes = workMinutes(task)
    if (on(task.started_at)) steps.push({ id: `${task.id}-start`, at: task.started_at, icon: 'abrio', title: `Empezó a ${cv(task.id)}`, detail: task.pack_name })
    if (on(task.finished_at)) steps.push({ id: `${task.id}-end`, at: task.finished_at, icon: 'termino', title: `Terminó a ${cv(task.id)}`, detail: [minutes ? formatMinutes(minutes) : '', task.design_url ? 'dejó el link de Canva' : ''].filter(Boolean).join(' · ') || task.pack_name })
  }
  for (const row of log.activity) {
    if (!on(row.created_at)) continue
    const step = { id: row.id, at: row.created_at }
    if (row.kind === 'abrio') steps.push({ ...step, icon: 'abrio', title: `Volvió a abrir a ${cv(row.task_id)}` })
    else if (row.kind === 'copio') {
      const minutes = Math.round((time(row.updated_at) - time(row.created_at)) / 60000)
      const parts = row.detail.total && row.detail.total > 1 ? `${row.detail.done} de ${row.detail.total} partes` : ''
      steps.push({ ...step, icon: 'copio', title: `Copió ${sectionName(row.detail.section)}`, detail: [cv(row.task_id), parts, minutes ? `en ${minutes} min` : ''].filter(Boolean).join(' · ') })
    } else if (row.kind === 'vista') steps.push({ ...step, icon: 'miro', title: `Miró ${VIEW[row.detail.view ?? ''] ?? 'otra sección'}` })
    else steps.push({ ...step, icon: row.kind === 'chat' ? 'chat' : 'miro', title: row.kind === 'chat' ? 'Abrió el chat' : 'Miró el video tutorial' })
  }
  for (const message of log.messages) {
    if (!on(message.created_at)) continue
    steps.push(message.report
      ? { id: message.id, at: message.created_at, icon: 'error', title: 'Reportó un error en los textos', detail: `${cv(message.task_id)} · ${message.report.kind}` }
      : { id: message.id, at: message.created_at, icon: 'chat', title: 'Te escribió por el chat', detail: message.body })
  }
  return steps.sort((a, b) => a.at.localeCompare(b.at))
}

export type DaySummary = { day: string; finished: number; averageMinutes: number | null; seconds: number | null; visits: number; worked: boolean }

/** The numbers of one or more days: CVs finished, minutes per CV and time with the panel on screen. */
export function summarize(days: string[], log: Log): DaySummary {
  const inside = (value: string | null) => Boolean(value) && days.includes(dayKey(value!))
  const finished = log.tasks.filter((task) => task.status === 'terminado' && inside(task.finished_at))
  const minutes = finished.flatMap((task) => workMinutes(task) ?? [])
  const visits = log.visits.filter((visit) => inside(visit.started_at))
  const measured = visits.flatMap((visit) => screenSeconds(visit) ?? [])
  return {
    day: days[0],
    finished: finished.length,
    averageMinutes: minutes.length ? Math.round(minutes.reduce((sum, value) => sum + value, 0) / minutes.length) : null,
    seconds: measured.length ? measured.reduce((sum, value) => sum + value, 0) : null,
    visits: visits.length,
    worked: visits.some((visit) => workedDuring(visit, log)),
  }
}

/** The last `count` days, today first. */
export const lastDays = (count: number) => Array.from({ length: count }, (_, index) => dayKey(new Date(Date.now() - index * 864e5)))

/** The CV in hand: the one started and not finished that moved last. */
export function currentTask(tasks: TeamTask[]) {
  const moved = (task: TeamTask) => Math.max(...[task.progress_at, task.started_at, task.assigned_at].map((at) => (at ? time(at) : 0)))
  return tasks.filter((task) => task.status === 'haciendo').sort((a, b) => moved(b) - moved(a))[0] as TeamTask | undefined
}

const minutesAgo = (at: number, now: number) => { const minutes = Math.round((now - at) / 60000); return minutes < 1 ? 'recién' : `hace ${formatMinutes(minutes)}` }
const momentFormat = new Intl.DateTimeFormat('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Argentina/Buenos_Aires' })
const dayFormat = new Intl.DateTimeFormat('es-AR', { weekday: 'long', day: 'numeric', month: 'numeric', timeZone: 'America/Argentina/Buenos_Aires' })
export const clock = (at: string) => momentFormat.format(new Date(at))
/** "hoy", "ayer" or "el jueves 24/12". */
export function dayName(day: string, now = Date.now()) {
  if (day === dayKey(new Date(now))) return 'hoy'
  if (day === dayKey(new Date(now - 864e5))) return 'ayer'
  return `el ${dayFormat.format(new Date(`${day}T12:00:00-03:00`)).replace(',', '')}`
}

/** What the team member is doing right now, in one line and its detail. */
export function teamStatus(name: string, visit: Visit | undefined, tasks: TeamTask[], now = Date.now()) {
  const active = isActive(visit, now)
  const task = currentTask(tasks)
  const moved = task ? Math.max(...[task.progress_at, task.started_at].map((at) => (at ? time(at) : 0))) : 0
  // He copies from the panel and builds in Canva: the panel goes off the screen while the CV goes on.
  const building = Boolean(task && now - moved < 45 * 60000 && visit && now - time(visit.last_seen_at) < 20 * 60000)
  const [section, parts] = Object.entries(task?.progress ?? {}).find(([, [done, total]]) => done > 0 && done < total) ?? []
  const progress = section && parts ? `Va por ${sectionName(section)}, ${parts[0]} de ${parts[1]} partes` : ''
  if (task && building) {
    return { active, title: `${name} está armando a ${task.client_name}`, detail: [progress, active ? `último movimiento ${minutesAgo(moved, now)}` : `dejó el panel ${minutesAgo(time(visitEnd(visit!)), now)}, seguro está en Canva`].filter(Boolean).join(' · ') }
  }
  if (active) return { active, title: `${name} tiene el panel abierto`, detail: `Entró a las ${clock(visit!.started_at)}, sin trabajar en ningún CV por ahora` }
  const seconds = visit ? screenSeconds(visit, now) : null
  return {
    active,
    title: task ? `${name} dejó empezado a ${task.client_name}` : `${name} no está conectado`,
    detail: visit ? `Última vez: ${dayName(dayKey(visitEnd(visit)), now)} a las ${clock(visitEnd(visit))}${seconds === null ? '' : ` · ${screenLabel(seconds)} en pantalla`}` : 'Todavía no entró al panel',
  }
}
