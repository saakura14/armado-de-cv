'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, Hourglass, Link2, RefreshCw } from 'lucide-react'
import { formatARS } from '@/lib/catalog'
import { deliveryDeadline, nextDueText, teamDueOn } from '@/lib/dashboard'
import { STAGES, kindsOf, missesLinkedIn, moveTo, needsTexts, notStarted, priorityReason, sortForStage, stageOf, textsReason, toStage, todayReason, type Kind, type LegacyFilter, type Reason, type Stage } from '@/lib/order-stages'
import { memberName, stepShare } from '@/lib/order-steps'
import { ORDER_SELECT, STATUS } from '@/lib/orders'
import { errorMessage, supabase } from '@/lib/supabase'
import { CharacterPeek } from './characters'
import { celebrate } from '@/components/scenes/scene'
import { HideMoneyButton } from './hide-money-button'
import { OpenForms, type FormSale } from './open-forms'
import { OrderDetail, type AdminOrder, type Buyer } from './order-detail'
import { OrderLinkDialog } from './order-link-dialog'
import { StageTabs } from './stage-tabs'
import { useFlash } from './ui'

const ADMIN_ORDER_SELECT = `${ORDER_SELECT}, card_payments(uala_order_id, status, amount), order_links(created_at), order_private(canva_url), team_tasks(id, order_item_id, status, assigned_at, started_at, finished_at, due_on, team_members(name)), cv_drafts(order_item_id, status, error), cv_builds(order_item_id, status, edit_url, error), linkedin_drafts(order_item_id, status, error), sessions(id, title, status, scheduled_at), client_forms(token, submitted_at, seen_at, updated_at, files)`

/** Stages of the board, or an older view name (from the home or a notification) that is mapped to one. */
export type Filter = Stage | LegacyFilter

const REASON_TONE: Record<Reason['tone'], string> = { rojo: 'bg-rosa-deep text-white', naranja: 'acv-hot', rosa: 'bg-rosa text-white', arena: 'bg-arena text-ciruela' }

/** What the row says on the right: why it is in this stage, when it is due, or its status. */
function rowChip(order: AdminOrder, reason?: Reason | null) {
  if (reason) return { label: reason.label, tone: REASON_TONE[reason.tone] }
  if (missesLinkedIn(order)) return { label: 'Falta LinkedIn', tone: REASON_TONE.arena }
  const working = order.status === 'paid' || order.status === 'in_progress'
  if (!working || !order.order_items.some((item) => item.products?.delivery === 'service')) return { label: STATUS[order.status].label, tone: STATUS[order.status].tone }
  if (order.waiting_since) return { label: 'Espera al cliente', tone: 'bg-arena text-piedra' }
  const deadline = deliveryDeadline(order)
  if (!deadline) return { label: STATUS[order.status].label, tone: STATUS[order.status].tone }
  const { remaining, due } = deadline
  if (remaining < 0) return { label: `Atrasado ${-remaining} ${remaining === -1 ? 'día' : 'días'}`, tone: REASON_TONE.rojo }
  if (remaining === 0) return { label: 'Vence hoy', tone: REASON_TONE.rojo }
  return remaining === 1 ? { label: nextDueText(due), tone: REASON_TONE.naranja } : { label: `${remaining} días`, tone: REASON_TONE.arena }
}

/** One order in the list: who, what and what is due, with a ring that fills as it goes forward. It can be dragged to a stage. */
function OrderRow({ order, buyer, fresh, reason, open, onOpen, onDragStart }: { order: AdminOrder; buyer?: Buyer; fresh: boolean; reason?: Reason | null; open: boolean; onOpen: () => void; onDragStart: (event: React.DragEvent) => void }) {
  const name = order.customer_name || buyer?.full_name || buyer?.email || 'Cliente'
  const initials = name.split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase()
  const chip = rowChip(order, reason)
  // With the team: who is building it.
  const builder = stageOf(order) === 'equipo' ? order.team_tasks?.find((task) => task.status !== 'terminado') : undefined
  return (
    <button type="button" draggable onDragStart={onDragStart} onClick={onOpen} aria-expanded={open}
      className={`acv-card flex w-full items-center gap-3 px-3 py-2.5 text-left transition-shadow md:cursor-grab md:active:cursor-grabbing ${open ? 'ring-2 ring-rosa' : 'hover:ring-1 hover:ring-rosa/40'}`}>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full" style={{ background: `conic-gradient(var(--acv-rosa) ${stepShare(order)}%, var(--acv-arena) 0)` }}>
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white font-display text-xs font-extrabold text-rosa-deep">{initials}</span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5"><span className="truncate font-display text-sm font-bold text-ink">{name}</span>{fresh && <span className="shrink-0 rounded-full bg-rosa px-1.5 py-0.5 font-display text-[10px] font-bold leading-none text-white">Nuevo</span>}</span>
        <span className="block truncate text-xs text-piedra">#{order.number} · {builder && <b className="font-semibold text-rosa-deep">{memberName(builder)} · </b>}{order.order_items.map((item) => item.product_name).join(' + ')}</span>
      </span>
      {chip.label !== 'Nuevo' && <span className={`max-w-32 shrink-0 rounded-full px-2.5 py-1 text-center font-display text-[11px] font-bold leading-tight ${chip.tone}`}>{chip.label}</span>}
      <ChevronDown aria-hidden className={`h-4 w-4 shrink-0 text-piedra transition-transform lg:-rotate-90 ${open ? 'rotate-180' : ''}`} />
    </button>
  )
}

/** On a computer the open order goes beside the list; on the phone, under its row. */
function useWide() {
  const [wide, setWide] = useState(false)
  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)')
    const read = () => setWide(query.matches)
    read()
    query.addEventListener('change', read)
    return () => query.removeEventListener('change', read)
  }, [])
  return wide
}

const PAGE_SIZE = 12
/** The order that had opened by itself was closed by hand. */
const CLOSED = 'cerrado'

/** Page numbers to show: first, last and the ones around the current page (null = "…"). */
function pageList(current: number, pages: number): (number | null)[] {
  const list: (number | null)[] = []
  for (let index = 0; index < pages; index++) {
    if (index === 0 || index === pages - 1 || Math.abs(index - current) <= 1) list.push(index)
    else if (list[list.length - 1] !== null) list.push(null)
  }
  return list
}

function Pages({ current, pages, shown, onGo }: { current: number; pages: number; shown: number; onGo: (page: number) => void }) {
  const arrow = 'inline-flex h-9 items-center rounded-xl bg-white px-2.5 text-ciruela disabled:opacity-40'
  return (
    <nav aria-label="Páginas de pedidos" className="mt-4 flex flex-col items-center gap-2">
      <div className="flex items-center gap-1.5">
        <button type="button" onClick={() => onGo(current - 1)} disabled={current === 0} className={arrow} aria-label="Página anterior"><ChevronLeft className="h-4 w-4" /></button>
        {pageList(current, pages).map((item, index) => item === null
          ? <span key={`gap-${index}`} className="px-1 text-piedra">…</span>
          : <button key={item} type="button" onClick={() => onGo(item)} aria-current={item === current ? 'page' : undefined} className={`h-9 min-w-9 rounded-xl px-2 font-display text-[13px] font-bold ${item === current ? 'bg-ciruela text-white' : 'bg-white text-piedra hover:text-ciruela'}`}>{item + 1}</button>)}
        <button type="button" onClick={() => onGo(current + 1)} disabled={current === pages - 1} className={arrow} aria-label="Página siguiente"><ChevronRight className="h-4 w-4" /></button>
      </div>
      <p className="text-xs text-piedra">Pedidos {current * PAGE_SIZE + 1}–{Math.min((current + 1) * PAGE_SIZE, shown)} de {shown}</p>
    </nav>
  )
}

const KINDS: { id: Kind | 'todos'; label: string }[] = [
  { id: 'todos', label: 'Todos los productos' },
  { id: 'cv', label: 'CV y LinkedIn' },
  { id: 'guias', label: 'Guías' },
  { id: 'asesorias', label: 'Asesorías y sesiones' },
]
const CHANNELS: { id: 'todos' | 'web' | 'whatsapp'; label: string }[] = [
  { id: 'todos', label: 'Web y WhatsApp' },
  { id: 'web', label: 'Solo web' },
  { id: 'whatsapp', label: 'Solo WhatsApp' },
]
const filterSelect = 'h-9 rounded-xl border border-line bg-white px-3 font-display text-xs font-bold text-ciruela outline-none focus:border-rosa'

/**
 * Orders as a board of work stages. `initialFilter` / `initialSearch` come from the home
 * (a status counter, or "Ver" on one order as "#7"); older view names are mapped to the stages.
 */
export function OrdersAdmin({ initialFilter = 'hoy', initialSearch = '', onNewSale }: { initialFilter?: Filter; initialSearch?: string; onNewSale: (sale: FormSale) => void }) {
  const [stage, setStage] = useState<Stage>(toStage(initialFilter))
  const [kind, setKind] = useState<Kind | 'todos'>('todos')
  const [channel, setChannel] = useState<'todos' | 'web' | 'whatsapp'>(initialFilter === 'whatsapp' ? 'whatsapp' : 'todos')
  const [orders, setOrders] = useState<AdminOrder[]>([])
  const [buyers, setBuyers] = useState<Record<string, Buyer>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState(initialSearch)
  const [linkOpen, setLinkOpen] = useState(false)
  const [page, setPage] = useState(0)
  // The open order; null: the first one on a computer, none on the phone.
  const [openId, setOpenId] = useState<string | null>(null)
  const wide = useWide()
  const [dragging, setDragging] = useState<AdminOrder | null>(null)
  const [over, setOver] = useState<Stage | null>(null)
  const flash = useFlash()
  // Orders that were new when this visit started keep the "Nuevo" label until the panel is reopened.
  const [fresh, setFresh] = useState<Set<string>>(new Set())
  const top = useRef<HTMLDivElement>(null)

  // Every order is loaded once and sorted into stages here, so switching stages is instant.
  const load = useCallback(async () => {
    setLoading(true)
    const { data, error: loadError } = await supabase.from('orders').select(ADMIN_ORDER_SELECT).order('created_at', { ascending: false }).limit(1000)
    setError(loadError ? errorMessage(loadError) : '')
    const list = (data as AdminOrder[] | null) ?? []
    setOrders(list)
    // The team's date follows the order's (one business day before it is due), so their list keeps the same priority as hers.
    for (const order of list) {
      if (order.status !== 'paid' && order.status !== 'in_progress') continue
      const due = teamDueOn(order)
      for (const task of order.team_tasks ?? []) {
        if (task.status !== 'terminado' && due && task.due_on !== due) await supabase.from('team_tasks').update({ due_on: due }).eq('id', task.id)
      }
    }
    const ids = [...new Set(list.flatMap((order) => (order.user_id ? [order.user_id] : [])))]
    if (ids.length) {
      const { data: profiles } = await supabase.from('profiles').select('id, email, full_name, phone').in('id', ids)
      setBuyers(Object.fromEntries(((profiles as Buyer[] | null) ?? []).map((profile) => [profile.id, profile])))
    }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  // Keep the board live while it is open (new web orders, WhatsApp sales, status changes).
  useEffect(() => {
    let timer: number | undefined
    const soon = () => { window.clearTimeout(timer); timer = window.setTimeout(load, 700) }
    // Team tasks too: a CV finished by the team shows up in Hoy (and a customer's form, when they send it).
    const channelSub = supabase.channel('admin-orders').on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, soon).on('postgres_changes', { event: '*', schema: 'public', table: 'team_tasks' }, soon).on('postgres_changes', { event: '*', schema: 'public', table: 'cv_drafts' }, soon).on('postgres_changes', { event: '*', schema: 'public', table: 'cv_builds' }, soon).on('postgres_changes', { event: '*', schema: 'public', table: 'linkedin_drafts' }, soon).on('postgres_changes', { event: '*', schema: 'public', table: 'client_forms' }, soon).subscribe()
    return () => { window.clearTimeout(timer); supabase.removeChannel(channelSub) }
  }, [load])

  const isNew = useCallback((order: AdminOrder) => (!order.seen_at && order.status !== 'cancelled' && order.number < 90000) || fresh.has(order.id), [fresh])
  const filtered = useMemo(() => orders.filter((order) => (channel === 'todos' || order.source === channel) && (kind === 'todos' || kindsOf(order).includes(kind))), [orders, channel, kind])
  const reasons = useMemo(() => new Map(filtered.map((order) => [order.id, todayReason(order, isNew(order))])), [filtered, isNew])
  const byStage = useMemo(() => {
    const groups = Object.fromEntries(STAGES.map((item) => [item.id, [] as AdminOrder[]])) as Record<Stage, AdminOrder[]>
    for (const order of filtered) {
      const at = stageOf(order)
      groups[at].push(order)
      // The ones the team is building are in progress too.
      if (at === 'equipo') groups.proceso.push(order)
      if (reasons.get(order.id)) groups.hoy.push(order)
      if (isNew(order)) groups.nuevos.push(order)
      if (needsTexts(order)) groups.textos.push(order)
      if (notStarted(order)) groups.prioridad.push(order)
    }
    return groups
  }, [filtered, reasons, isNew])

  // Search by order number, customer name, email or phone across every stage; "#7" means exactly order 7.
  const term = search.trim().toLowerCase().replace(/^#/, '')
  const exact = /^#\d+$/.test(search.trim())
  const searching = Boolean(term)
  const matches = exact ? orders.filter((order) => String(order.number) === term) : orders.filter((order) => {
    const buyer = order.user_id ? buyers[order.user_id] : undefined
    return [String(order.number), order.customer_name, order.customer_phone, order.customer_email, buyer?.email, buyer?.full_name, buyer?.phone].some((value) => value?.toLowerCase().includes(term))
  })
  const sorted = searching ? matches : sortForStage(stage, byStage[stage], reasons) as AdminOrder[]
  // Texts for the team: the ones still waiting for the client's information go apart, below, not mixed with the ones to write.
  const parked = !searching && stage === 'textos' ? sorted.filter((order) => order.waiting_since) : []
  const shown = parked.length ? sorted.filter((order) => !order.waiting_since) : sorted

  // Long stages are split into pages.
  const pages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE))
  const current = Math.min(page, pages - 1)
  const pageOrders = shown.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE)
  useEffect(() => { setPage(0); setOpenId(null) }, [stage, search, kind, channel])
  const listed = [...pageOrders, ...parked]
  // A single result ("#7", or the only match) opens by itself.
  const opened = listed.find((order) => order.id === openId) ?? (wide || (searching && listed.length === 1 && openId !== CLOSED) ? listed[0] : undefined)

  // Unseen orders on screen count as seen after a moment (the red number on Pedidos goes down).
  const unseenKey = pageOrders.filter((order) => !order.seen_at).map((order) => order.id).join(',')
  useEffect(() => {
    const unseen = unseenKey ? unseenKey.split(',') : []
    if (!unseen.length) return
    const timer = window.setTimeout(() => {
      if (document.visibilityState !== 'visible') return
      setFresh((currentSet) => new Set([...currentSet, ...unseen]))
      supabase.rpc('admin_mark_orders_seen', { p_orders: unseen }).then(() => undefined, () => undefined)
    }, 2500)
    return () => window.clearTimeout(timer)
  }, [unseenKey])

  function goTo(next: number) {
    setPage(next)
    top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // A drag that ends outside a stage leaves everything as it was.
  useEffect(() => {
    const reset = () => { setDragging(null); setOver(null) }
    window.addEventListener('dragend', reset)
    return () => window.removeEventListener('dragend', reset)
  }, [])

  // Drag a card onto a stage to move it there (only the moves that make sense; the rest from the card).
  async function drop(target: Stage) {
    const order = dragging
    setDragging(null); setOver(null)
    if (!order) return
    const move = moveTo(order, target)
    const label = STAGES.find((item) => item.id === target)?.label ?? ''
    if (!move) {
      // The team's are already in En proceso: nothing to move.
      const at = stageOf(order)
      if (at !== target && !(at === 'equipo' && target === 'proceso')) flash.show('error', `El pedido #${order.number} no se puede pasar a "${label}" arrastrándolo: hacelo desde su ficha.`)
      return
    }
    if (move.kind === 'status' && move.confirm === 'paid' && !window.confirm(`¿Ya te llegó el pago de ${formatARS(order.total)} del pedido #${order.number}?`)) return
    if (move.kind === 'status' && move.confirm === 'linkedin' && !window.confirm(`El pedido #${order.number} lleva LinkedIn. ¿Ya lo entregaste también?\n\nSi todavía falta, cancelá y arrastralo a "Falta LinkedIn".`)) return
    const { error: moveError } = move.kind === 'status'
      ? await supabase.rpc('admin_set_order_status', { p_order: order.id, p_status: move.status, p_note: null })
      : move.kind === 'linkedin'
      ? await supabase.rpc('admin_set_linkedin_pending', { p_order: order.id, p_pending: move.pending })
      : await supabase.rpc('admin_set_waiting', { p_order: order.id, p_waiting: move.waiting })
    if (moveError) { flash.show('error', errorMessage(moveError)); return }
    flash.show('ok', `Pedido #${order.number} pasado a "${label}".`)
    if ((move.kind === 'status' && move.status === 'delivered') || (move.kind === 'linkedin' && !move.pending)) celebrate(`¡El pedido #${order.number} está entregado! 🎉`)
    load()
  }

  const buyerOf = (order: AdminOrder) => (order.user_id ? buyers[order.user_id] : undefined)
  const reasonOf = (order: AdminOrder) => (searching || stage === 'hoy' ? reasons.get(order.id) ?? todayReason(order, isNew(order)) : stage === 'textos' ? textsReason(order) : stage === 'prioridad' ? priorityReason(order) : null)
  // With so few orders a column for the list would be empty: they go in a row on top and the open one takes the whole width.
  const few = wide && listed.length <= 3
  const list = (items: AdminOrder[]) => (
    <ul className={few ? 'grid grid-cols-2 gap-2 xl:grid-cols-3' : 'space-y-2'}>
      {items.map((order) => (
        <li key={order.id}>
          <OrderRow order={order} buyer={buyerOf(order)} fresh={isNew(order)} reason={reasonOf(order)} open={opened?.id === order.id}
            onOpen={() => setOpenId(opened?.id === order.id && !wide ? CLOSED : order.id)}
            onDragStart={(event) => { event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', order.id); setDragging(order) }} />
          {!wide && opened?.id === order.id && <div className="mt-1.5"><OrderDetail order={order} buyer={buyerOf(order)} onChanged={load} /></div>}
        </li>
      ))}
    </ul>
  )

  const stageInfo = STAGES.find((item) => item.id === stage)!
  const tabs = STAGES.filter((item) => item.id !== 'nuevos' || byStage.nuevos.length > 0 || stage === 'nuevos')
    // Texts waiting for the client can't be written yet: they don't count.
    .map(({ id, label }) => ({ id, label, count: id === 'textos' ? byStage.textos.filter((order) => !order.waiting_since).length : byStage[id].length }))

  return (
    <div ref={top} className="scroll-mt-24">
      <div className="flex flex-wrap items-center gap-2">
        <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar en todos: nombre, # o teléfono" aria-label="Buscar pedidos" className="h-9 min-w-0 basis-full rounded-xl border border-line bg-white px-4 text-base outline-none sm:basis-auto sm:flex-1 focus:border-rosa sm:max-w-sm sm:text-sm" />
        <HideMoneyButton className="h-9 w-9 justify-center text-[13px] sm:w-auto sm:px-4" />
        <button type="button" onClick={() => setLinkOpen(true)} className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-ciruela px-4 font-display text-[13px] font-bold text-white hover:bg-rosa sm:flex-none"><Link2 className="h-4 w-4" />Link de pedido</button>
        <button type="button" onClick={load} className="inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-line bg-white font-display text-[13px] font-bold text-piedra hover:text-ciruela sm:w-auto sm:px-4" aria-label="Actualizar"><RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /><span className="hidden sm:inline">Actualizar</span></button>
      </div>

      {!searching && <OpenForms onNewSale={onNewSale} onAttached={(number) => { setSearch(`#${number}`); load() }} />}

      {searching ? (
        <button type="button" onClick={() => setSearch('')} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-rosa-deep hover:underline">{exact ? `Mostrando el pedido ${search.trim()}` : `${matches.length} ${matches.length === 1 ? 'pedido encontrado' : 'pedidos encontrados'} en todas las etapas`} · Volver al tablero</button>
      ) : (
        <>
          <StageTabs tabs={tabs} stage={stage} over={over} canDrop={(id) => Boolean(dragging && moveTo(dragging, id))} onPick={setStage} onOver={setOver} onDrop={drop} />
          <div className="mt-2 flex flex-wrap items-center gap-2 lg:mt-3">
            <div className="order-last min-w-0 basis-full lg:order-none lg:flex-1 lg:basis-0"><CharacterPeek line={wide ? `${stageInfo.hint} Para mover un pedido de etapa, arrastralo hasta la etapa, arriba.` : stageInfo.hint} /></div>
            <select value={kind} onChange={(event) => setKind(event.target.value as Kind | 'todos')} aria-label="Producto" className={filterSelect}>{KINDS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select>
            <select value={channel} onChange={(event) => setChannel(event.target.value as 'todos' | 'web' | 'whatsapp')} aria-label="Canal" className={filterSelect}>{CHANNELS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select>
            {(kind !== 'todos' || channel !== 'todos') && <button type="button" onClick={() => { setKind('todos'); setChannel('todos') }} className="text-xs font-semibold text-rosa-deep hover:underline">Quitar filtros</button>}
          </div>
        </>
      )}

      {flash.node && <div className="mt-3">{flash.node}</div>}
      {error && <p className="mt-4 text-sm text-rosa-deep">{error}</p>}
      {!loading && !listed.length ? (
        <p className="acv-card mt-4 p-8 text-center text-sm text-piedra">{searching ? 'No encontré pedidos con esa búsqueda.' : stage === 'hoy' ? '¡Nada urgente hoy! Todo al día.' : stage === 'prioridad' ? 'No queda ningún CV sin empezar. 🎉' : 'No hay pedidos en esta etapa.'}</p>
      ) : (
        <div className={`mt-3 ${few ? 'space-y-3' : 'lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(400px,1.05fr)] lg:items-start lg:gap-4'}`}>
          {/* The only one found: its card already says it all. */}
          <div className={few && searching && listed.length === 1 ? 'hidden' : ''}>
            {list(pageOrders)}
            {pages > 1 && <Pages current={current} pages={pages} shown={shown.length} onGo={goTo} />}
            {parked.length > 0 && (
              <section aria-labelledby="parked-title" className="mt-6 border-t border-line pt-4">
                <h2 id="parked-title" className="flex items-center gap-2 font-display text-sm font-bold text-piedra"><Hourglass className="h-4 w-4" />Esperando al cliente ({parked.length})</h2>
                <p className="mb-3 mt-1 text-xs text-piedra">Todavía no te pasaron la info. Cuando respondan, tocá &quot;El cliente ya respondió&quot; en la ficha y suben a la lista de arriba.</p>
                {list(parked)}
              </section>
            )}
          </div>
          {wide && opened && (
            <aside aria-label="Pedido abierto" className={`acv-detail ${few ? 'relative' : 'sticky top-4 max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-[1.125rem]'}`}>
              <OrderDetail key={opened.id} order={opened} buyer={buyerOf(opened)} roomy={few} onChanged={load} />
            </aside>
          )}
        </div>
      )}
      {linkOpen && <OrderLinkDialog onClose={() => setLinkOpen(false)} />}
    </div>
  )
}
