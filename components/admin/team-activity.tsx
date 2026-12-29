'use client'

import { useState } from 'react'
import { AlertTriangle, Bell, Check, Copy, Eye, FileText, LogIn, LogOut, MessageCircle, type LucideIcon } from 'lucide-react'
import { openAdminChat } from '@/components/team-chat'
import { dayKey } from '@/lib/dashboard'
import { errorMessage, supabase } from '@/lib/supabase'
import { formatMinutes, type TeamMember, type TeamTask } from '@/lib/team'
import { clock, dayName, daySteps, lastDays, screenLabel, summarize, teamStatus, type Log, type Step } from '@/lib/team-activity'
import { LiveDot } from './team-strip'
import { useFlash } from './ui'

const ICONS: Record<Step['icon'], LucideIcon> = { entro: LogIn, salio: LogOut, abrio: FileText, copio: Copy, termino: Check, chat: MessageCircle, error: AlertTriangle, miro: Eye }
const TONES: Partial<Record<Step['icon'], string>> = { termino: 'bg-whatsapp/15 text-whatsapp', error: 'acv-hot', miro: 'bg-arena text-piedra', salio: 'bg-arena text-piedra' }
const PERIODS = [{ id: 'hoy', label: 'Hoy' }, { id: 'ayer', label: 'Ayer' }, { id: 'semana', label: 'Semana' }] as const

const capital = (text: string) => text[0].toUpperCase() + text.slice(1)

/** One line of the timeline: when, a mark and what happened. */
function Line({ when, icon, title, detail, last }: { when: string; icon: Step['icon']; title: string; detail?: string; last: boolean }) {
  const Icon = ICONS[icon]
  return (
    <li className="relative flex gap-2.5 pb-3.5 last:pb-0">
      {!last && <span aria-hidden className="absolute bottom-0 left-[4.3rem] top-8 w-0.5 bg-line" />}
      <time className="w-11 shrink-0 pt-1.5 text-xs text-piedra">{when}</time>
      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${TONES[icon] ?? 'bg-petalo-wash text-rosa-deep'}`}><Icon className="h-4 w-4" /></span>
      <span className="min-w-0 flex-1 pt-1">
        <span className="block break-words font-display text-[13px] font-bold leading-snug text-ink">{title}</span>
        {detail && <span className="line-clamp-2 break-words text-xs text-piedra">{detail}</span>}
      </span>
    </li>
  )
}

/** Only in Vale's panel: what the team member is doing now, and step by step what they did today, yesterday or in the week. */
export function TeamActivity({ member, log }: { member: TeamMember; log: Log }) {
  const [period, setPeriod] = useState<(typeof PERIODS)[number]['id']>('hoy')
  const name = member.name.split(' ')[0]
  const status = teamStatus(name, log.visits[0], log.tasks)
  const week = lastDays(7)
  const days = period === 'hoy' ? [week[0]] : period === 'ayer' ? [week[1]] : week
  const totals = summarize(days, log)
  const steps = period === 'semana' ? [] : daySteps(days[0], log)
  const figures = [
    { value: String(totals.finished), label: totals.finished === 1 ? 'CV terminado' : 'CV terminados' },
    { value: totals.averageMinutes === null ? '—' : formatMinutes(totals.averageMinutes), label: 'por CV' },
    { value: totals.seconds === null ? '—' : screenLabel(totals.seconds), label: 'con el panel en pantalla' },
  ]

  return (
    <>
      <section aria-label="Ahora" className="acv-card flex items-center gap-3 px-4 py-3.5">
        <LiveDot active={status.active} />
        <div className="min-w-0 flex-1">
          <p className="font-display text-[15px] font-bold text-ink">{status.title}</p>
          <p className="text-xs text-piedra">{status.detail}</p>
        </div>
        <button type="button" onClick={openAdminChat} className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-xl bg-papel px-3 font-display text-xs font-bold text-rosa-deep hover:bg-petalo-wash"><MessageCircle className="h-4 w-4" />Escribirle</button>
      </section>

      <section aria-labelledby="activity-title">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h2 id="activity-title" className="font-display text-base font-bold text-ciruela">Qué hizo</h2>
          <div role="group" aria-label="Período" className="inline-flex rounded-xl bg-white p-1">
            {PERIODS.map(({ id, label }) => <button key={id} type="button" aria-pressed={period === id} onClick={() => setPeriod(id)} className={`min-h-8 rounded-lg px-3 font-display text-xs font-bold ${period === id ? 'acv-grad' : 'text-piedra hover:text-ciruela'}`}>{label}</button>)}
          </div>
        </div>
        <div className="acv-card p-4">
          <dl className="grid grid-cols-3 gap-2 border-b border-line pb-3">
            {figures.map((figure) => <div key={figure.label} className="flex flex-col-reverse justify-end"><dt className="text-xs leading-tight text-piedra">{figure.label}</dt><dd className="font-display text-lg font-extrabold leading-tight text-rosa-deep">{figure.value}</dd></div>)}
          </dl>
          <ol className="max-h-[26rem] overflow-y-auto pt-3.5">
            {period === 'semana' ? week.map((day, index) => {
              const summary = summarize([day], log)
              const screen = summary.seconds === null ? '' : `${screenLabel(summary.seconds)} en pantalla`
              return summary.finished
                ? <Line key={day} when={weekday(day)} icon="termino" title={`${summary.finished} ${summary.finished === 1 ? 'CV terminado' : 'CV terminados'}`} detail={[summary.averageMinutes === null ? '' : `${formatMinutes(summary.averageMinutes)} por CV`, screen].filter(Boolean).join(' · ')} last={index === week.length - 1} />
                : <Line key={day} when={weekday(day)} icon="miro" title={!summary.visits ? 'No entró' : summary.worked ? 'Trabajó, sin terminar ninguno' : 'Entró a mirar, sin empezar ninguno'} detail={screen} last={index === week.length - 1} />
            }) : steps.map((step, index) => <Line key={step.id} when={clock(step.at)} icon={step.icon} title={step.title} detail={step.detail} last={index === steps.length - 1} />)}
            {period !== 'semana' && !steps.length && <li className="py-4 text-center text-sm text-piedra">{period === 'hoy' ? 'Hoy todavía no entró.' : 'Ayer no entró.'}</li>}
          </ol>
          <p className="mt-3 border-t border-line pt-2.5 text-[11px] leading-snug text-piedra">Solo lo ves vos. &quot;En pantalla&quot; es el tiempo real con el panel a la vista: mientras arma en Canva no cuenta. Se mide desde el 29/12.</p>
        </div>
      </section>
    </>
  )
}

const weekdayFormat = new Intl.DateTimeFormat('es-AR', { weekday: 'short', day: 'numeric', timeZone: 'America/Argentina/Buenos_Aires' })
const weekday = (day: string) => capital(weekdayFormat.format(new Date(`${day}T12:00:00-03:00`)).replace(/[.,]/g, ''))

/** The CVs assigned before today and still not started, with a button to ask about each one by the chat. */
export function WaitingTasks({ tasks, name }: { tasks: TeamTask[]; name: string }) {
  const [sent, setSent] = useState<string[]>([])
  const [busy, setBusy] = useState('')
  const flash = useFlash()
  const today = dayKey(new Date())
  const waiting = tasks.filter((task) => task.status === 'asignado' && dayKey(task.assigned_at) < today).sort((a, b) => a.assigned_at.localeCompare(b.assigned_at))
  if (!waiting.length) return null

  async function ask(task: TeamTask) {
    const body = `¡Hola ${name}! Te quedó para hacer el CV de ${task.client_name} (#${task.order_number}). ¿Cómo venís con ese?`
    if (!window.confirm(`Le mando este mensaje a ${name} por el chat:\n\n${body}`)) return
    setBusy(task.id)
    const { data, error } = await supabase.from('team_messages').insert({ member_id: task.member_id, sender: 'admin', body, task_id: task.id }).select('id').single()
    setBusy('')
    if (error) { flash.show('error', errorMessage(error)); return }
    setSent((list) => [...list, task.id])
    // It also gets to their phone or tablet.
    supabase.functions.invoke('notify-admin', { body: { kind: 'chat', message_id: (data as { id: string }).id } }).then(() => undefined, () => undefined)
  }

  return (
    <section aria-labelledby="waiting-title">
      <h2 id="waiting-title" className="mb-2 font-display text-base font-bold text-ciruela">Sin empezar</h2>
      <ul className="acv-card divide-y divide-line px-4 py-1">
        {waiting.map((task) => (
          <li key={task.id} className="flex items-center gap-3 py-2.5">
            <span className="min-w-0 flex-1">
              <span className="block truncate font-display text-sm font-bold text-ink">{task.client_name}</span>
              <span className="block truncate text-xs text-piedra">#{task.order_number} · {task.pack_name} · asignado {dayName(dayKey(task.assigned_at))}</span>
            </span>
            {sent.includes(task.id)
              ? <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-whatsapp"><Check className="h-4 w-4" />Avisado</span>
              : <button type="button" disabled={busy === task.id} onClick={() => ask(task)} className="acv-grad inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-xl px-3 font-display text-xs font-bold hover:brightness-110 disabled:opacity-50"><Bell className="h-3.5 w-3.5" />Avisarle</button>}
          </li>
        ))}
      </ul>
      {flash.node && <div className="mt-2">{flash.node}</div>}
    </section>
  )
}
