'use client'

import { countSessionsToSchedule } from '@/lib/sessions'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { AlertTriangle, ArrowDownRight, ArrowRight, ArrowUpRight, Clock, Download, Hourglass, RefreshCw, ShoppingBag } from 'lucide-react'
import { useHideMoney } from '@/lib/hide-money'
import { HideMoneyButton } from './hide-money-button'
import { WhatsAppIcon } from '@/components/whatsapp-icon'
import { ORDER_SELECT, type Order } from '@/lib/orders'
import { stageOf, type LegacyFilter, type Stage } from '@/lib/order-stages'
import { todayList, type LooseForm, type OpenReport, type TodayItem, type ToReview } from '@/lib/today'
import { SALE_SELECT, bestSellers, funnel, change, dayKey, nextDueText, monthKey, monthLabel, monthStats, salesByOrigin, salesInMonth, shiftMonth, shortMonthLabel, weeksOfMonth, welcome, type Deadline, type EventRow, type Sale, type VisitRow } from '@/lib/dashboard'
import { errorMessage, supabase } from '@/lib/supabase'
import { Button, cardClass } from './ui'
import { HomeHero } from './home-hero'
import { saleFromForm, type FormSale } from './open-forms'
import { TeamStrip } from './team-strip'
import { TodayList } from './today-list'

/** Where "Ver" and the status counters take you: a tab, optionally a filter or a single order. */
export type OpenTarget = { tab: 'pedidos' | 'sesiones' | 'analisis' | 'equipo'; filter?: Stage | LegacyFilter; order?: number }

const PAGES: Record<string, string> = { '/': 'Inicio (Armado de CV)', '/asesorias': 'Asesorías', '/gratis': 'Checklist gratis', '/test-ats': 'Test ATS', '/guias/cv-ats': 'Guía ATS (anuncio)', '/links': 'Links de la bio', '/empleos/decathlon': 'Trabajar en Decathlon', '/empleos/temporada': 'Trabajo de temporada', '/empleos/kfc': 'KFC', '/empleos/dota': 'DOTA', '/empleos/toyota': 'Trabajar en Toyota', '/empleos/petroleo': 'Trabajar en el petróleo', '/empleos/starbucks': 'Trabajar en Starbucks', '/empleos/laanonima': 'Trabajar en La Anónima', '/empleos/aeropuertos': 'Trabajar en Aeropuertos Argentina', '/cursos': 'Cursos', '/terminos': 'Términos', '/privacidad': 'Privacidad', '/arrepentimiento': 'Arrepentimiento', '/otras': 'Otras' }
const number = new Intl.NumberFormat('es-AR')
const percent = new Intl.NumberFormat('es-AR', { style: 'percent', maximumFractionDigits: 1 })

export function DeadlineChip({ deadline }: { deadline: Deadline }) {
  if (deadline.waiting) return <span className="inline-flex items-center gap-1.5 rounded-full bg-papel px-3 py-1 font-display text-xs font-bold text-piedra"><Hourglass className="h-3.5 w-3.5" />Esperando al cliente</span>
  const { remaining } = deadline
  const late = remaining < 0
  const text = late ? `Atrasado ${-remaining} ${remaining === -1 ? 'día hábil' : 'días hábiles'}` : remaining === 0 ? 'Vence hoy' : remaining === 1 ? nextDueText(deadline.due) : `Quedan ${remaining} días hábiles`
  const tone = late ? 'bg-rosa-deep text-white' : remaining <= 1 ? 'acv-hot' : 'bg-arena text-ciruela'
  const Icon = late || remaining === 0 ? AlertTriangle : Clock
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-display text-xs font-bold ${tone}`}><Icon className="h-3.5 w-3.5" />{text}</span>
}

function Delta({ value, previous }: { value: number | null; previous: string }) {
  if (value === null) return <p className="mt-1 text-xs text-piedra">Sin datos de {previous}</p>
  const up = value >= 0
  const Icon = up ? ArrowUpRight : ArrowDownRight
  return <p className="mt-1 flex items-center gap-1 text-xs text-piedra"><Icon className={`h-3.5 w-3.5 ${up ? 'text-whatsapp' : 'text-rosa-deep'}`} />{up ? '+' : ''}{percent.format(value)} vs {previous}</p>
}

function Tile({ label, value, delta, previous, note }: { label: string; value: string; delta: number | null; previous: string; note?: string }) {
  return (
    <div className="acv-card p-4">
      <p className="text-xs text-piedra">{label}</p>
      <p className="mt-1 font-display text-xl font-extrabold text-ciruela sm:text-2xl">{value}</p>
      {note && <p className="text-xs font-semibold text-whatsapp">{note}</p>}
      <Delta value={delta} previous={previous} />
    </div>
  )
}

/** Revenue of the last 6 months: one series, the selected month labeled, the rest on hover. */
function RevenueBars({ months, selected, money }: { months: { key: string; revenue: number; sales: number }[]; selected: string; money: (value: number) => string }) {
  const max = Math.max(...months.map((month) => month.revenue), 1)
  return (
    <div>
      <div className="flex h-44 items-end gap-3 border-b border-line pt-6" role="img" aria-label="Facturación de los últimos 6 meses">
        {months.map((month) => {
          const active = month.key === selected
          return (
            <div key={month.key} className="group relative flex h-full flex-1 flex-col justify-end" tabIndex={0}>
              <span className={`pointer-events-none absolute inset-x-0 whitespace-nowrap text-center font-display text-xs font-bold text-ciruela ${active ? '' : 'opacity-0 group-hover:opacity-100 group-focus:opacity-100'}`} style={{ bottom: `calc(${(month.revenue / max) * 100}% + 6px)`, top: 'auto' }}>
                {money(month.revenue)}
              </span>
              <div className={`mx-auto w-full max-w-12 rounded-t-[4px] transition-colors ${active ? 'bg-rosa' : 'bg-petalo group-hover:bg-rosa/70'}`} style={{ height: `${Math.max((month.revenue / max) * 100, month.revenue ? 2 : 0)}%` }} title={`${monthLabel(month.key)}: ${money(month.revenue)} · ${month.sales} ${month.sales === 1 ? 'venta' : 'ventas'}`} />
            </div>
          )
        })}
      </div>
      <div className="mt-2 flex gap-3">
        {months.map((month) => <span key={month.key} className={`flex-1 text-center font-display text-xs ${month.key === selected ? 'font-bold text-ciruela' : 'text-piedra'}`}>{shortMonthLabel(month.key)}</span>)}
      </div>
    </div>
  )
}

/** A status number that opens the matching orders. */
function StatusTile({ label, value, note, onClick }: { label: string; value: number; note: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="acv-card flex items-center gap-3 px-3.5 py-3 text-left transition-transform hover:-translate-y-0.5 sm:px-4">
      <span className="font-display text-2xl font-extrabold tabular-nums text-rosa-deep">{value}</span>
      <span className="min-w-0"><span className="block font-display text-[13px] font-bold leading-tight text-ink">{label}</span><span className="block text-xs leading-tight text-piedra">{note}</span></span>
    </button>
  )
}

type Data = { orders: Order[]; sales: Sale[]; visits: VisitRow[]; events: EventRow[]; created: string[]; delivered: string[]; unpaid: number; fresh: number; sessionsToSchedule: number; forms: LooseForm[]; reports: OpenReport[]; reviews: ToReview[] }

/** Loads everything the home needs; the view below only draws it. */
export function DashboardAdmin({ firstName, onOpen, onNewSale }: { firstName: string; onOpen: (target: OpenTarget) => void; onNewSale: (sale: FormSale) => void }) {
  const [data, setData] = useState<Data>({ orders: [], sales: [], visits: [], events: [], created: [], delivered: [], unpaid: 0, fresh: 0, sessionsToSchedule: 0, forms: [], reports: [], reviews: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    const [open, paid, traffic, sessions, steps, created, delivered, unpaid, fresh, forms, reports, reviews] = await Promise.all([
      supabase.from('orders').select(`${ORDER_SELECT}, team_tasks(order_item_id, status, started_at, finished_at, team_members(name)), cv_drafts(order_item_id, status), cv_builds(order_item_id, status), client_forms(token, submitted_at, seen_at, updated_at)`).or('status.in.(payment_review,paid,in_progress),payment_check.eq.pending,and(status.eq.delivered,linkedin_pending.is.true)').order('created_at'),
      supabase.from('orders').select(SALE_SELECT).not('paid_at', 'is', null).neq('status', 'cancelled').lt('number', 90000),
      supabase.from('site_visits').select('day, path, visits, views').order('day'),
      countSessionsToSchedule(),
      supabase.from('site_events').select('day, event, count'),
      supabase.from('orders').select('created_at').lt('number', 90000).eq('source', 'web'),
      supabase.from('orders').select('delivered_at, paid_at').eq('status', 'delivered').lt('number', 90000),
      // Orders waiting for the payment for more than a day: time for a reminder.
      supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'pending_payment').lt('number', 90000).lt('created_at', new Date(Date.now() - 864e5).toISOString()),
      // Web orders not seen yet in Pedidos.
      supabase.from('orders').select('id', { count: 'exact', head: true }).is('seen_at', null).neq('status', 'cancelled').lt('number', 90000),
      // Data sent by the fixed link, still without an order.
      supabase.from('open_forms').select('token, pack, answers, receipt').is('order_id', null).is('archived_at', null).not('submitted_at', 'is', null).order('submitted_at'),
      supabase.from('team_messages').select('id, report, team_members(name), team_tasks(client_name)').not('report', 'is', null).is('fixed_at', null).order('created_at'),
      // Delivered between 3 and 21 days ago (LinkedIn included): they already used it, and they still remember.
      supabase.from('orders').select('number, customer_name').eq('status', 'delivered').eq('linkedin_pending', false).is('review_asked_at', null).lt('number', 90000).not('customer_phone', 'is', null)
        .gte('delivered_at', new Date(Date.now() - 21 * 864e5).toISOString()).lte('delivered_at', new Date(Date.now() - 3 * 864e5).toISOString()).order('delivered_at', { ascending: false }),
    ])
    const failed = open.error ?? paid.error ?? traffic.error
    setError(failed ? errorMessage(failed) : '')
    setData({
      orders: (open.data as Order[] | null) ?? [],
      sales: (paid.data as unknown as Sale[] | null) ?? [],
      visits: (traffic.data as VisitRow[] | null) ?? [],
      events: (steps.data as EventRow[] | null) ?? [],
      created: ((created.data as { created_at: string }[] | null) ?? []).map((row) => row.created_at),
      delivered: ((delivered.data as { delivered_at: string | null; paid_at: string | null }[] | null) ?? []).flatMap((row) => { const at = row.delivered_at ?? row.paid_at; return at ? [at] : [] }),
      unpaid: unpaid.count ?? 0,
      fresh: fresh.count ?? 0,
      sessionsToSchedule: sessions,
      forms: (forms.data as LooseForm[] | null) ?? [],
      reports: (reports.data as unknown as OpenReport[] | null) ?? [],
      reviews: (reviews.data as ToReview[] | null) ?? [],
    })
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  // Live numbers: any order created, paid, moved or loaded from WhatsApp refreshes the home (and so does coming back to the app).
  useEffect(() => {
    let timer: number | undefined
    const soon = () => { window.clearTimeout(timer); timer = window.setTimeout(load, 700) }
    const channel = supabase.channel('admin-home').on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, soon).on('postgres_changes', { event: '*', schema: 'public', table: 'team_tasks' }, soon).on('postgres_changes', { event: '*', schema: 'public', table: 'team_messages' }, soon).on('postgres_changes', { event: '*', schema: 'public', table: 'open_forms' }, soon).on('postgres_changes', { event: '*', schema: 'public', table: 'client_forms' }, soon).subscribe()
    const onVisible = () => { if (document.visibilityState === 'visible') soon() }
    document.addEventListener('visibilitychange', onVisible)
    return () => { window.clearTimeout(timer); supabase.removeChannel(channel); document.removeEventListener('visibilitychange', onVisible) }
  }, [load])

  return <DashboardView firstName={firstName} data={data} loading={loading} loadError={error} onReload={load} onOpen={onOpen} onNewSale={onNewSale} />
}

export function DashboardView({ firstName, data, loading, loadError, onReload, onOpen, onNewSale }: { firstName: string; data: Data; loading: boolean; loadError: string; onReload: () => void; onOpen: (target: OpenTarget) => void; onNewSale: (sale: FormSale) => void }) {
  const { sales, visits } = data
  const greeting = useMemo(() => welcome(firstName), [firstName])
  const today = useMemo(() => todayList({ orders: data.orders, forms: data.forms, reports: data.reports, unpaid: data.unpaid, sessions: data.sessionsToSchedule, reviews: data.reviews }), [data])
  const [month, setMonth] = useState(() => monthKey(new Date()))
  const [year, setYear] = useState(() => monthKey(new Date()).slice(0, 4))
  const [exporting, setExporting] = useState(false)
  // Amounts can be hidden (someone looking at the screen); shared with Pedidos and remembered on this device.
  const { money } = useHideMoney()
  const [exportError, setExportError] = useState('')
  const error = loadError || exportError

  const current = monthKey(new Date())
  const months = useMemo(() => {
    const first = [...sales.map((sale) => monthKey(sale.paid_at)), ...visits.map((row) => row.day.slice(0, 7)), current].sort()[0]
    const list: string[] = []
    for (let key = current; key >= first; key = shiftMonth(key, -1)) list.push(key)
    return list
  }, [sales, visits, current])
  const years = [...new Set(months.map((key) => key.slice(0, 4)))]

  const stats = monthStats(month, sales, visits)
  const previousKey = shiftMonth(month, -1)
  const previous = monthStats(previousKey, sales, visits)
  const previousName = monthLabel(previousKey).split(' ')[0].toLowerCase()
  const history = Array.from({ length: 6 }, (_, index) => monthStats(shiftMonth(month, index - 5), sales, visits))
  const top = bestSellers(salesInMonth(month, sales)).slice(0, 5)
  const topMax = Math.max(...top.map((item) => item.units), 1)
  const weeks = weeksOfMonth(month, sales)
  const origins = salesByOrigin(salesInMonth(month, sales))
  const webToWhatsapp = data.events.filter((row) => row.event === 'whatsapp' && row.day.startsWith(month)).reduce((sum, row) => sum + row.count, 0)
  const weekMax = Math.max(...weeks.map((week) => week.revenue), 1)
  const landings = Object.entries(visits.filter((row) => row.day.startsWith(month)).reduce<Record<string, number>>((acc, row) => ({ ...acc, [row.path]: (acc[row.path] ?? 0) + row.visits }), {})).sort((a, b) => b[1] - a[1]).slice(0, 4)

  const whatsappSales = salesInMonth(month, sales).filter((sale) => sale.source === 'whatsapp').length
  const steps = funnel(month, visits, data.events, data.created, sales)
  const webSales = steps[steps.length - 1].value
  const stepMax = Math.max(...steps.map((step) => step.value), whatsappSales, webToWhatsapp, 1)

  // Status counters by who has the work: Vale, the team building it, or the team done and Vale checking it.
  const stages = data.orders.map((order) => stageOf(order))
  const count = (stage: Stage) => stages.filter((value) => value === stage).length
  const toStart = count('arrancar')
  const mine = toStart + count('proceso')
  const teamDone = count('revisar')
  const teamWorking = count('equipo')
  const waiting = count('esperando')
  const deliveredMonth = data.delivered.filter((at) => monthKey(at) === current).length
  // How many sales today and this month, for the character's phrases (null until they are loaded).
  const todayKey = dayKey(new Date())
  const mood = loading && !sales.length ? null : { today: sales.filter((sale) => dayKey(sale.paid_at) === todayKey).length, month: salesInMonth(current, sales).length }

  function openItem({ target }: TodayItem) {
    if (target.kind === 'order') onOpen({ tab: 'pedidos', order: target.number })
    else if (target.kind === 'filter') onOpen({ tab: 'pedidos', filter: target.filter })
    else if (target.kind === 'sale') onNewSale(saleFromForm(target.form))
    else onOpen({ tab: target.kind === 'team' ? 'equipo' : 'sesiones' })
  }

  async function exportYear() {
    setExporting(true)
    setExportError('')
    try {
      const { downloadYearReport } = await import('@/lib/export-excel')
      await downloadYearReport(year, sales, visits)
    } catch (failure) {
      setExportError(`No se pudo generar el Excel: ${errorMessage(failure)}`)
    }
    setExporting(false)
  }

  return (
    <div className="space-y-6">
      <HomeHero greeting={greeting.title} encouragement={greeting.line} count={loading && !today.length ? null : today.length} firstTask={today[0]?.title ?? null} mood={mood} />

      {error && <p role="alert" className="rounded-2xl bg-petalo-wash px-4 py-3 text-sm font-semibold text-rosa-deep">{error}</p>}
      {data.fresh > 0 && (
        <button type="button" onClick={() => onOpen({ tab: 'pedidos', filter: 'nuevos' })} className="acv-grad flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left text-sm">
          <span className="flex items-center gap-2"><ShoppingBag className="h-4 w-4 shrink-0" /><b>{data.fresh === 1 ? '¡Tenés un pedido nuevo de la web!' : `¡Tenés ${data.fresh} pedidos nuevos de la web!`}</b></span>
          <ArrowRight className="h-4 w-4 shrink-0" />
        </button>
      )}

      {/* Orders at a glance, by who has the work. */}
      <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
        <StatusTile label="Te tocan" value={mine} note={toStart ? `${toStart} sin empezar` : mine ? 'en proceso' : 'nada pendiente'} onClick={() => onOpen({ tab: 'pedidos', filter: toStart || !mine ? 'arrancar' : 'proceso' })} />
        <StatusTile label="Para entregar" value={teamDone} note="listos del equipo" onClick={() => onOpen({ tab: 'pedidos', filter: 'revisar' })} />
        <StatusTile label="En el equipo" value={teamWorking} note="los están armando" onClick={() => onOpen({ tab: 'pedidos', filter: 'equipo' })} />
        <StatusTile label="Entregados" value={deliveredMonth} note={`este mes · ${data.delivered.length} en total`} onClick={() => onOpen({ tab: 'pedidos', filter: 'delivered' })} />
      </div>
      <TeamStrip onOpen={() => onOpen({ tab: 'equipo' })} />

      <section aria-labelledby="today-title">
        <div className="mb-2 flex items-center justify-between gap-3">
          <h2 id="today-title" className="font-display text-base font-bold text-ciruela">Tu lista de hoy <span className="font-sans text-xs font-normal text-piedra">en orden de urgencia</span></h2>
          <button type="button" onClick={onReload} className="inline-flex min-h-9 items-center gap-1.5 font-display text-xs font-bold text-rosa-deep"><RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />Actualizar</button>
        </div>
        <TodayList items={today} loading={loading} onOpen={openItem} />
        {waiting > 0 && <button type="button" onClick={() => onOpen({ tab: 'pedidos', filter: 'esperando' })} className="mt-2 inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-piedra hover:text-ciruela"><Hourglass className="h-4 w-4" />{waiting} {waiting === 1 ? 'pedido espera' : 'pedidos esperan'} al cliente<ArrowRight className="h-4 w-4" /></button>}
      </section>

      {/* Monthly figures */}
      <section aria-labelledby="stats-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="stats-title" className="font-display text-base font-bold text-ciruela">Cómo viene el mes</h2>
          <div className="flex items-center gap-2">
          <button type="button" onClick={() => onOpen({ tab: 'analisis' })} className="inline-flex items-center gap-1 text-sm font-semibold text-rosa-deep hover:underline">Gastos y ganancia<ArrowRight className="h-4 w-4" /></button>
          <HideMoneyButton />
          <select value={month} onChange={(event) => setMonth(event.target.value)} aria-label="Mes" className="rounded-full border border-line bg-white px-4 py-2 font-display text-sm font-semibold text-ciruela">
            {months.map((key) => <option key={key} value={key}>{monthLabel(key)}</option>)}
          </select>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 xl:grid-cols-5">
          <Tile label="Ventas" value={number.format(stats.sales)} delta={change(stats.sales, previous.sales)} previous={previousName} note={whatsappSales ? `${whatsappSales} por WhatsApp` : undefined} />
          <Tile label="Facturado" value={money(stats.revenue)} delta={change(stats.revenue, previous.revenue)} previous={previousName} />
          <Tile label="Ticket promedio" value={stats.sales ? money(stats.average) : '—'} delta={change(stats.average, previous.average)} previous={previousName} />
          <Tile label="Visitas" value={number.format(stats.visits)} delta={change(stats.visits, previous.visits)} previous={previousName} />
          <Tile label="Conversión" value={stats.conversion === null ? '—' : percent.format(stats.conversion)} delta={stats.conversion !== null && previous.conversion ? change(stats.conversion, previous.conversion) : null} previous={previousName} />
        </div>
        <p className="mt-2 text-xs text-piedra">Ventas: pedidos con pago confirmado, sin cancelados ni pruebas. Visitas: personas que entraron a la web (se cuentan desde el 28/09/2026, sin tus propias visitas). Conversión: ventas sobre visitas.</p>
      </section>

      <section className={cardClass} aria-labelledby="weeks-title">
        <h2 id="weeks-title" className="font-display text-base font-bold text-ciruela">Semana a semana</h2>
        <p className="text-sm text-piedra">{monthLabel(month)} · lo que cobraste cada semana, de lunes a domingo</p>
        {weeks.length === 0 ? <p className="mt-6 text-sm text-piedra">Todavía no hay semanas para mostrar.</p> : (
          <ol className="mt-4 space-y-3">
            {weeks.map((week, index) => {
              const before = index > 0 ? weeks[index - 1] : null
              const delta = before ? change(week.revenue, before.revenue) : null
              return (
                <li key={week.key} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 sm:grid-cols-[170px_1fr_190px]">
                  <span className="col-start-1 row-start-1 text-sm font-semibold text-ink">
                    {week.label}
                    {week.current && <span className="ml-2 rounded-full bg-petalo-wash px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-wider text-rosa-deep">En curso</span>}
                  </span>
                  <span className="col-span-2 row-start-2 h-2.5 rounded-full bg-papel sm:col-span-1 sm:col-start-2 sm:row-start-1"><span className={`block h-2.5 rounded-full ${week.current ? 'bg-rosa' : 'bg-petalo'}`} style={{ width: `${(week.revenue / weekMax) * 100}%` }} /></span>
                  <span className="col-start-2 row-start-1 text-right sm:col-start-3">
                    <span className="font-display text-sm font-bold tabular-nums text-ciruela">{money(week.revenue)}</span>
                    <span className="ml-1.5 text-xs text-piedra">{week.sales} {week.sales === 1 ? 'venta' : 'ventas'}{week.whatsapp ? ` · ${week.whatsapp} WA` : ''}</span>
                    {delta !== null && !week.current && <span className={`ml-1.5 text-xs font-semibold ${delta >= 0 ? 'text-whatsapp' : 'text-rosa-deep'}`}>{delta >= 0 ? '▲' : '▼'} {percent.format(Math.abs(delta))}</span>}
                  </span>
                </li>
              )
            })}
          </ol>
        )}
        <p className="mt-3 text-xs text-piedra">Cuenta las ventas con pago confirmado (web y WhatsApp) por la fecha de pago. La flecha compara con la semana anterior; la semana en curso todavía no se compara. Si una semana cruza de mes, se muestra completa.</p>
      </section>

      <section className={cardClass} aria-labelledby="funnel-title">
        <h2 id="funnel-title" className="font-display text-base font-bold text-ciruela">Del clic a la venta</h2>
        <p className="text-sm text-piedra">{monthLabel(month)} · cuántas personas llegan a cada paso en la web (desde el 28/09/2026), y lo que vendiste por WhatsApp</p>
        <ol className="mt-4 space-y-3">
          {steps.map((step, index) => {
            const before = index > 0 ? steps[index - 1].value : 0
            return (
              <li key={step.label} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 sm:grid-cols-[250px_1fr_110px]">
                <span className="col-start-1 row-start-1 text-sm font-semibold text-ink">{step.label} <span className="font-normal text-piedra">· {step.hint}</span></span>
                <span className="col-span-2 row-start-2 h-2.5 rounded-full bg-papel sm:col-span-1 sm:col-start-2 sm:row-start-1"><span className="block h-2.5 rounded-full bg-rosa" style={{ width: `${(step.value / stepMax) * 100}%` }} /></span>
                <span className="col-start-2 row-start-1 text-right font-display text-sm font-bold text-ciruela sm:col-start-3">{number.format(step.value)}{index > 0 && before > 0 && <span className="ml-1.5 font-sans text-xs font-normal text-piedra">({percent.format(step.value / before)})</span>}</span>
              </li>
            )
          })}
        </ol>
        {/* WhatsApp sales don't go through the web steps: they are shown apart and added to the total. */}
        <div className="mt-4 space-y-3 border-t border-line pt-4">
          <div className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 sm:grid-cols-[250px_1fr_110px]">
            <span className="col-start-1 row-start-1 text-sm font-semibold text-ink">Fueron de la web al WhatsApp <span className="font-normal text-piedra">· tocaron &quot;Pedilo por WhatsApp&quot;</span></span>
            <span className="col-span-2 row-start-2 h-2.5 rounded-full bg-papel sm:col-span-1 sm:col-start-2 sm:row-start-1"><span className="block h-2.5 rounded-full bg-whatsapp/50" style={{ width: `${(webToWhatsapp / stepMax) * 100}%` }} /></span>
            <span className="col-start-2 row-start-1 text-right font-display text-sm font-bold text-ciruela sm:col-start-3">{number.format(webToWhatsapp)}</span>
          </div>
          <div className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 sm:grid-cols-[250px_1fr_110px]">
            <span className="col-start-1 row-start-1 text-sm font-semibold text-ink"><WhatsAppIcon className="mr-1.5 inline h-4 w-4 -translate-y-px text-whatsapp" />Vendiste por WhatsApp <span className="font-normal text-piedra">· ventas cargadas</span></span>
            <span className="col-span-2 row-start-2 h-2.5 rounded-full bg-papel sm:col-span-1 sm:col-start-2 sm:row-start-1"><span className="block h-2.5 rounded-full bg-whatsapp" style={{ width: `${(whatsappSales / stepMax) * 100}%` }} /></span>
            <span className="col-start-2 row-start-1 text-right font-display text-sm font-bold text-ciruela sm:col-start-3">{number.format(whatsappSales)}</span>
          </div>
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-papel px-4 py-3">
            <span>
              <span className="block text-sm font-bold text-ciruela">Total de ventas del mes</span>
              <span className="block text-xs text-piedra">{number.format(webSales)} por la web · {number.format(whatsappSales)} por WhatsApp</span>
            </span>
            <span className="font-display text-2xl font-extrabold tabular-nums text-ciruela">{number.format(webSales + whatsappSales)}</span>
          </div>
        </div>
        <p className="mt-3 text-xs text-piedra">En la web, el porcentaje es sobre el paso anterior. Si mucha gente llega a comprar pero no confirma, el freno está en los datos o en el pago.</p>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <section className={cardClass} aria-labelledby="revenue-title">
          <h2 id="revenue-title" className="font-display text-base font-bold text-ciruela">Facturación</h2>
          <p className="text-sm text-piedra">Últimos 6 meses hasta {monthLabel(month).toLowerCase()}</p>
          <div className="mt-4"><RevenueBars months={history} selected={month} money={money} /></div>
        </section>

        <section className={cardClass} aria-labelledby="top-title">
          <h2 id="top-title" className="font-display text-base font-bold text-ciruela">Lo más vendido</h2>
          <p className="text-sm text-piedra">{monthLabel(month)}</p>
          {top.length === 0 ? <p className="mt-6 text-sm text-piedra">Todavía no hay ventas este mes.</p> : (
            <ol className="mt-4 space-y-3">
              {top.map((item) => (
                <li key={item.name}>
                  <div className="flex items-baseline justify-between gap-3 text-sm"><span className="font-semibold text-ink">{item.name}</span><span className="shrink-0 text-piedra">{item.units} u. · {money(item.revenue)}</span></div>
                  <div className="mt-1.5 h-2 rounded-full bg-papel"><div className="h-2 rounded-full bg-rosa" style={{ width: `${(item.units / topMax) * 100}%` }} /></div>
                </li>
              ))}
            </ol>
          )}
          {origins.length > 0 && (
            <>
              <h3 className="mt-6 font-display text-sm font-bold text-ciruela">De dónde vinieron las ventas</h3>
              <ul className="mt-2 space-y-1 text-sm">{origins.map((row) => <li key={row.label} className="flex justify-between gap-3"><span className={row.label === 'Sin dato' ? 'text-piedra' : 'text-ink'}>{row.label}</span><span className="text-piedra">{row.sales} {row.sales === 1 ? 'venta' : 'ventas'} · {money(row.revenue)}</span></li>)}</ul>
              <p className="mt-1 text-xs text-piedra">Las ventas de WhatsApp toman el origen que elegís al cargarlas; las de la web se marcan solas.</p>
            </>
          )}
          {landings.length > 0 && (
            <>
              <h3 className="mt-6 font-display text-sm font-bold text-ciruela">Por dónde entraron</h3>
              <ul className="mt-2 space-y-1 text-sm">{landings.map(([path, count]) => <li key={path} className="flex justify-between gap-3"><span className="text-ink">{PAGES[path] ?? path}</span><span className="text-piedra">{number.format(count)}</span></li>)}</ul>
            </>
          )}
        </section>
      </div>

      {/* Export */}
      <section className={`${cardClass} flex flex-col gap-4 sm:flex-row sm:items-center`} aria-labelledby="export-title">
        <div className="flex-1">
          <h2 id="export-title" className="font-display text-base font-bold text-ciruela">Reporte en Excel</h2>
          <p className="text-sm text-piedra">Resumen mes a mes, lo más vendido, el detalle de ventas y las visitas, con tu logo y tus colores.</p>
        </div>
        <div className="flex items-center gap-2">
          <select value={year} onChange={(event) => setYear(event.target.value)} aria-label="Año" className="rounded-full border border-line bg-white px-4 py-2 font-display text-sm font-semibold text-ciruela">
            {years.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <Button busy={exporting} onClick={exportYear} disabled={loading}><Download className="h-4 w-4" />Descargar Excel</Button>
        </div>
      </section>
    </div>
  )
}
