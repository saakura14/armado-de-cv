'use client'

import { useCallback, useEffect, useState } from 'react'
import { ArrowRight, Bell, CalendarDays, Check, Images, Megaphone, MessageCircle, RefreshCw, Send, ShoppingBag, Sparkles, X, type LucideIcon } from 'lucide-react'
import { HideMoneyButton } from '@/components/admin/hide-money-button'
import { MarketingCalendar } from '@/components/admin/marketing-calendar'
import { useHideMoney } from '@/lib/hide-money'
import { AGENTS, PIECE_FORMAT, REPORT_STATUS, addDays, agentName, hourOf, longDay, shortDay, todayKey, type AgentId, type MarketingTask, type Piece, type Pulse, type Report, type TaskStatus } from '@/lib/marketing'
import { errorMessage, supabase } from '@/lib/supabase'
import { Button, inputClass, useFlash } from './ui'

const ICONS: Record<AgentId, LucideIcon> = { resumen: Sparkles, ventas: ShoppingBag, presupuesto: Megaphone, contenido: Images, calendario: CalendarDays, comunidad: MessageCircle, avisos: Bell }
const timeFormat = new Intl.DateTimeFormat('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Argentina/Buenos_Aires' })
const usd = (value: number) => `US$${value.toFixed(2).replace('.', ',')}`
const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** Vale's marketing team: the day's report of each agent, what they propose for her to decide, and the content calendar. */
export function MarketingAdmin({ onOpenAnalysis, onChanged }: { onOpenAnalysis: () => void; onChanged: () => void }) {
  const [pulse, setPulse] = useState<Pulse | null>(null)
  const [reports, setReports] = useState<Report[]>([])
  const [tasks, setTasks] = useState<MarketingTask[]>([])
  const [pieces, setPieces] = useState<Piece[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [open, setOpen] = useState<Piece | null>(null)
  const { money, hidden } = useHideMoney()

  const load = useCallback(async () => {
    const [numbers, daily, todo, calendar] = await Promise.all([
      supabase.rpc('marketing_pulse'),
      supabase.from('marketing_reports').select('*').gte('day', addDays(todayKey(), -6)).order('day', { ascending: false }),
      supabase.from('marketing_tasks').select('id, agent, asked_by, title, detail, urgent, due_on, status, answer, created_at').neq('status', 'rechazada').order('created_at', { ascending: false }).limit(80),
      supabase.from('marketing_calendar').select('id, day, at, format, title, body, link, status').gte('day', addDays(todayKey(), -95)).order('day').order('at'),
    ])
    const failure = numbers.error ?? daily.error ?? todo.error ?? calendar.error
    setError(failure ? errorMessage(failure) : '')
    if (numbers.data) setPulse(numbers.data as Pulse)
    if (daily.data) setReports(daily.data as Report[])
    if (todo.data) setTasks(todo.data as MarketingTask[])
    if (calendar.data) setPieces(calendar.data as Piece[])
    setLoading(false)
  }, [])

  // Live: when the agents write their report, it shows up by itself.
  useEffect(() => {
    let timer: number | undefined
    const soon = () => { window.clearTimeout(timer); timer = window.setTimeout(load, 600) }
    load()
    const channel = supabase.channel('admin-marketing')
    for (const table of ['marketing_reports', 'marketing_tasks', 'marketing_calendar']) channel.on('postgres_changes', { event: '*', schema: 'public', table }, soon)
    channel.subscribe()
    return () => { window.clearTimeout(timer); supabase.removeChannel(channel) }
  }, [load])

  const changed = useCallback(() => { load(); onChanged() }, [load, onChanged])

  async function setTask(task: MarketingTask, status: TaskStatus) {
    const { error: failure } = await supabase.from('marketing_tasks').update({ status, updated_at: new Date().toISOString() }).eq('id', task.id)
    if (failure) setError(errorMessage(failure)); else changed()
  }

  // The latest report of each agent: today's, or the last one while today's isn't in.
  const latest = (agent: AgentId) => reports.find((report) => report.agent === agent)
  const summary = latest('resumen')
  const proposals = tasks.filter((task) => task.status === 'propuesta').sort((a, b) => Number(b.urgent) - Number(a.urgent))
  const toApprove = pieces.filter((piece) => piece.status === 'para_aprobar' && piece.day >= todayKey())
  const approved = tasks.filter((task) => task.status === 'aprobada')
  const asked = tasks.filter((task) => task.status === 'pedido' || task.status === 'respondido')
  const costPerSale = pulse && pulse.ads.sales ? pulse.ads.spend / pulse.ads.sales : null
  const weekChange = pulse && pulse.sales.before_total ? Math.round(((pulse.sales.week_total - pulse.sales.before_total) / pulse.sales.before_total) * 100) : null

  return (
    <div className="space-y-6">
      {error && <p role="alert" className="rounded-2xl bg-petalo-wash px-4 py-3 text-sm font-semibold text-rosa-deep">{error}</p>}

      <section className="acv-grad rounded-3xl p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="flex items-center gap-2 font-display text-xs font-bold"><Sparkles className="h-4 w-4" />{sentence(longDay(todayKey()))}</p>
          <button type="button" onClick={load} aria-label="Actualizar" className="rounded-full bg-[#fff]/20 p-2 hover:bg-[#fff]/30"><RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /></button>
        </div>
        <p className="mt-2 font-display text-lg font-bold leading-snug sm:text-xl">{summary?.headline ?? (loading ? 'Juntando lo de hoy…' : latest('ventas')?.headline ?? 'Mañana a la mañana llega el primer reporte.')}</p>
        {summary && summary.points.length > 0 && <ul className="mt-3 space-y-1.5 text-sm">{summary.points.map((point) => <li key={point} className="flex gap-2"><ArrowRight className="mt-0.5 h-4 w-4 shrink-0" />{point}</li>)}</ul>}
        {summary && <p className="mt-3 text-xs opacity-85">{summary.day === todayKey() ? 'Hoy' : sentence(shortDay(summary.day))} a las {timeFormat.format(new Date(summary.updated_at))}</p>}
      </section>

      <section aria-labelledby="marketing-numbers">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h2 id="marketing-numbers" className="font-display text-base font-bold text-ciruela">Ahora mismo</h2>
          <div className="flex items-center gap-3">
            <button type="button" onClick={onOpenAnalysis} className="inline-flex items-center gap-1 text-sm font-semibold text-rosa-deep hover:underline">Ver en Análisis<ArrowRight className="h-4 w-4" /></button>
            <HideMoneyButton />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
          <Figure label="Ingresos, 7 días" value={pulse ? money(pulse.sales.week_total) : '—'} note={pulse ? `${pulse.sales.week} ventas${weekChange === null ? '' : ` · ${weekChange >= 0 ? '▲' : '▼'} ${Math.abs(weekChange)}% que la anterior`}` : ''} />
          <Figure label="Costo por venta" value={costPerSale === null ? '—' : hidden ? 'US$ •••' : usd(costPerSale)} note={pulse ? `conviene hasta US$${pulse.ads.target_per_sale}${hidden ? '' : ` · gasto ${usd(pulse.ads.spend)}`}` : ''} hot={Boolean(pulse && costPerSale !== null && costPerSale > pulse.ads.target_per_sale)} />
          <Figure label="Límite de Meta" value={pulse?.meta.left == null ? '—' : hidden ? 'US$ •••' : usd(Math.max(pulse.meta.left, 0))} note={pulse?.meta.left != null && pulse.ads.per_day ? `alcanza para ${Math.max(Math.floor(pulse.meta.left / pulse.ads.per_day), 0)} días` : 'queda por gastar'} hot={Boolean(pulse && pulse.meta.left !== null && pulse.meta.left < pulse.ads.per_day * 3)} />
          <Figure label="Próxima publicación" value={pulse?.calendar.next ? `${shortDay(pulse.calendar.next.day)} ${hourOf(pulse.calendar.next.at)}` : 'Ninguna'} note={pulse?.calendar.next?.title ?? 'no hay nada programado'} hot={Boolean(pulse && !pulse.calendar.next)} />
        </div>
      </section>

      <section aria-labelledby="marketing-decide">
        <h2 id="marketing-decide" className="mb-2 font-display text-base font-bold text-ciruela">Para decidir {proposals.length + toApprove.length > 0 && <span className="ml-1 rounded-full bg-rosa px-2 py-0.5 text-xs text-white">{proposals.length + toApprove.length}</span>}</h2>
        {proposals.length + toApprove.length === 0 ? <p className="acv-card px-4 py-5 text-center text-sm text-piedra">{loading ? 'Cargando…' : 'No hay propuestas esperando.'}</p> : (
          <ul className="acv-card divide-y divide-line px-3.5 py-1">
            {toApprove.map((piece) => (
              <li key={piece.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3">
                <AgentIcon agent="calendario" />
                <span className="min-w-0 flex-1 basis-48">
                  <span className="block font-display text-sm font-bold text-ink">{piece.title}</span>
                  <span className="block text-xs text-piedra">{PIECE_FORMAT[piece.format]} para el {shortDay(piece.day)} {hourOf(piece.at)}</span>
                </span>
                <Button onClick={() => setOpen(piece)}>Ver la pieza</Button>
              </li>
            ))}
            {proposals.map((task) => <Proposal key={task.id} task={task} onSet={setTask} />)}
          </ul>
        )}
        <p className="mt-2 text-xs text-piedra">Aprobar no publica ni gasta nada: queda anotado para hacerlo, y la pieza final la ves antes de que salga.</p>
      </section>

      <section aria-labelledby="marketing-team">
        <h2 id="marketing-team" className="mb-2 font-display text-base font-bold text-ciruela">El equipo</h2>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {AGENTS.filter((agent) => agent.id !== 'resumen').map((agent) => <AgentCard key={agent.id} agent={agent} reports={reports.filter((report) => report.agent === agent.id)} onAsked={changed} />)}
        </ul>
      </section>

      <MarketingCalendar pieces={pieces} open={open} onOpen={setOpen} onChanged={changed} />

      {(approved.length > 0 || asked.length > 0) && (
        <section aria-labelledby="marketing-going">
          <h2 id="marketing-going" className="mb-2 font-display text-base font-bold text-ciruela">En marcha</h2>
          <ul className="acv-card divide-y divide-line px-3.5 py-1">
            {[...asked, ...approved].map((task) => (
              <li key={task.id} className="flex flex-wrap items-start gap-x-3 gap-y-2 py-3">
                <AgentIcon agent={task.agent} />
                <div className="min-w-0 flex-1 basis-48">
                  <p className="font-display text-sm font-bold text-ink">{task.title}</p>
                  <p className="text-xs text-piedra">{task.status === 'pedido' ? `Se lo pediste a ${agentName(task.agent)}: lo ve en la próxima revisión` : task.status === 'respondido' ? `Te respondió ${agentName(task.agent)}` : 'Aprobada, falta hacerla'}</p>
                  {task.answer && <p className="mt-2 whitespace-pre-line rounded-xl bg-papel px-3 py-2 text-sm text-ink">{task.answer}</p>}
                </div>
                <Button variant="secondary" onClick={() => setTask(task, task.status === 'pedido' ? 'rechazada' : 'hecha')}>{task.status === 'pedido' ? 'Cancelar' : task.status === 'respondido' ? 'Listo' : 'Ya está hecha'}</Button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

function AgentIcon({ agent }: { agent: AgentId }) {
  const Icon = ICONS[agent]
  return <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-petalo-wash text-rosa-deep"><Icon className="h-4 w-4" /></span>
}

function Figure({ label, value, note, hot = false }: { label: string; value: string; note: string; hot?: boolean }) {
  return (
    <div className="acv-card min-w-0 px-4 py-3">
      <p className="text-xs font-semibold text-piedra">{label}</p>
      <p className={`mt-0.5 truncate font-display text-xl font-bold tabular-nums ${hot ? 'text-rosa-deep' : 'text-ciruela'}`}>{value}</p>
      <p className="line-clamp-2 text-xs text-piedra">{note}</p>
    </div>
  )
}

function Proposal({ task, onSet }: { task: MarketingTask; onSet: (task: MarketingTask, status: TaskStatus) => void }) {
  return (
    <li className="flex flex-wrap items-start gap-x-3 gap-y-2 py-3">
      <AgentIcon agent={task.agent} />
      <div className="min-w-0 flex-1 basis-56">
        <p className="font-display text-sm font-bold text-ink">{task.urgent && <span className="mr-1.5 rounded-full bg-rosa px-2 py-0.5 text-[11px] text-white">Urgente</span>}{task.title}</p>
        {task.detail && <p className="mt-0.5 whitespace-pre-line text-sm text-piedra">{task.detail}</p>}
        <p className="mt-1 text-xs text-piedra">{agentName(task.agent)}{task.due_on ? ` · para el ${shortDay(task.due_on)}` : ''}</p>
      </div>
      <span className="flex gap-2">
        <Button variant="secondary" onClick={() => onSet(task, 'rechazada')}><X className="h-4 w-4" />No</Button>
        <Button onClick={() => onSet(task, 'aprobada')}><Check className="h-4 w-4" />Aprobar</Button>
      </span>
    </li>
  )
}

/** One agent: what it looks after, its last report, how the week went (a dot per day) and a box to ask it something. */
function AgentCard({ agent, reports, onAsked }: { agent: (typeof AGENTS)[number]; reports: Report[]; onAsked: () => void }) {
  const [asking, setAsking] = useState(false)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const flash = useFlash()
  const report = reports[0]
  const week = Array.from({ length: 7 }, (_, index) => addDays(todayKey(), index - 6))

  async function ask() {
    const request = text.trim()
    if (!request) return
    setBusy(true)
    // The first line is the title; the rest, if any, goes whole in the detail.
    const title = request.split('\n')[0].slice(0, 140)
    const { error } = await supabase.from('marketing_tasks').insert({ agent: agent.id, asked_by: 'vale', status: 'pedido', title, detail: title === request ? '' : request })
    setBusy(false)
    if (error) { flash.show('error', errorMessage(error)); return }
    setText(''); setAsking(false)
    flash.show('ok', 'Anotado para la próxima revisión.')
    onAsked()
  }

  return (
    <li className="acv-card flex flex-col p-4">
      <div className="flex items-start gap-3">
        <AgentIcon agent={agent.id} />
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-sm font-bold text-ink">{agent.name}</h3>
          <p className="text-xs text-piedra">{agent.job}</p>
        </div>
        {report && <span className={`shrink-0 rounded-full px-2 py-0.5 font-display text-[11px] font-bold ${REPORT_STATUS[report.status].tone}`}>{REPORT_STATUS[report.status].label}</span>}
      </div>
      <div className="mt-3 flex-1">
        {report ? (
          <>
            <p className="text-sm font-semibold text-ink">{report.headline}</p>
            {report.points.length > 0 && <ul className="mt-1.5 list-disc space-y-1 pl-4 text-sm text-piedra marker:text-petalo">{report.points.map((point) => <li key={point}>{point}</li>)}</ul>}
          </>
        ) : <p className="text-sm text-piedra">Todavía no dejó su primer reporte.</p>}
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
        <span className="flex items-center gap-1" aria-hidden="true">
          {week.map((day) => { const row = reports.find((item) => item.day === day); return <span key={day} title={`${shortDay(day)}: ${row ? REPORT_STATUS[row.status].label : 'sin reporte'}`} className={`h-2 w-2 rounded-full ${row ? REPORT_STATUS[row.status].dot : 'bg-line'}`} /> })}
        </span>
        {report && <span className="flex-1 truncate text-xs text-piedra">{report.day === todayKey() ? timeFormat.format(new Date(report.updated_at)) : shortDay(report.day)}</span>}
        <button type="button" onClick={() => setAsking((value) => !value)} aria-expanded={asking} className="min-h-8 font-display text-xs font-bold text-rosa-deep hover:underline">{asking ? 'Cerrar' : 'Pedirle algo'}</button>
      </div>
      {asking && (
        <div className="mt-2 space-y-2">
          <textarea rows={3} value={text} onChange={(event) => setText(event.target.value)} placeholder={agent.ask} aria-label={`Pedirle algo a ${agent.name}`} className={inputClass} />
          <Button busy={busy} disabled={!text.trim()} onClick={ask} className="w-full"><Send className="h-4 w-4" />Pedir</Button>
        </div>
      )}
      {flash.node && <div className="mt-2">{flash.node}</div>}
    </li>
  )
}
