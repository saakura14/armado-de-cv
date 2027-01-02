'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, BarChart3, BookOpen, ClipboardList, CreditCard, ExternalLink, FileSearch, Home, Loader2, HelpCircle, LogOut, Megaphone, Menu, PiggyBank, PlayCircle, Plus, ShoppingBag, Star, Tag, UserRound, Users, Video, Wallet, X, type LucideIcon } from 'lucide-react'
import { WhatsAppIcon } from '@/components/whatsapp-icon'
import { Avatar } from '@/components/avatar'
import { AppSetup } from '@/components/admin/app-setup'
import { ThemeToggle } from '@/components/theme-toggle'
import { AdminTeamChat } from '@/components/team-chat'
import { WhatsappSaleDialog } from '@/components/admin/whatsapp-sale-dialog'
import { SharedFilesDialog } from '@/components/admin/shared-files'
import { attachForm, type FormSale } from '@/components/admin/open-forms'
import { UpdateBanner } from '@/components/admin/update-banner'
import { MetaAlert } from '@/components/admin/meta-alert'
import { AuthPanel } from '@/components/auth-panel'
import { AnalysisAdmin } from '@/components/admin/analysis-admin'
import { SavingsAdmin } from '@/components/admin/savings-admin'
import { FinancesAdmin } from '@/components/admin/finances-admin'
import { AtsAdmin } from '@/components/admin/ats-admin'
import { AlertsAdmin } from '@/components/admin/alerts-admin'
import { CoursesAdmin } from '@/components/admin/courses-admin'
import { DashboardAdmin, type OpenTarget } from '@/components/admin/dashboard-admin'
import { EbooksAdmin } from '@/components/admin/ebooks-admin'
import { FaqsAdmin } from '@/components/admin/faqs-admin'
import { FormAdmin } from '@/components/admin/form-admin'
import { MarketingAdmin } from '@/components/admin/marketing-admin'
import { OrdersAdmin, type Filter } from '@/components/admin/orders-admin'
import { PanelScene } from '@/components/admin/scene'
import { PaymentAdmin } from '@/components/admin/payment-admin'
import { ProductsAdmin } from '@/components/admin/products-admin'
import { SessionsAdmin } from '@/components/admin/sessions-admin'
import { TestimonialsAdmin } from '@/components/admin/testimonials-admin'
import { TeamAdmin } from '@/components/admin/team-admin'
import { formatARS } from '@/lib/catalog'
import { todayKey } from '@/lib/marketing'
import { setAppBadge, syncPush } from '@/lib/push'
import { countSessionsToSchedule } from '@/lib/sessions'
import { supabase } from '@/lib/supabase'
import { useSession } from '@/lib/use-session'

type TabId = 'inicio' | 'pedidos' | 'sesiones' | 'equipo' | 'marketing' | 'analisis' | 'ahorro' | 'finanzas' | 'pago' | 'productos' | 'ebooks' | 'cursos' | 'testimonios' | 'formulario' | 'test-ats' | 'sakura'
type Tab = { id: TabId; label: string; short: string; icon: LucideIcon }
// The menu, by area. `short` is used in the menus; `label` in the title of the section.
const GROUPS: { title: string; tabs: Tab[] }[] = [
  { title: 'Día a día', tabs: [
    { id: 'inicio', label: 'Inicio', short: 'Inicio', icon: Home },
    { id: 'pedidos', label: 'Pedidos', short: 'Pedidos', icon: ShoppingBag },
    { id: 'sesiones', label: 'Sesiones', short: 'Sesiones', icon: Video },
    { id: 'equipo', label: 'Equipo', short: 'Equipo', icon: Users },
    { id: 'marketing', label: 'Marketing', short: 'Marketing', icon: Megaphone },
  ] },
  { title: 'Plata', tabs: [
    { id: 'analisis', label: 'Análisis', short: 'Análisis', icon: BarChart3 },
    { id: 'ahorro', label: 'Ahorro', short: 'Ahorro', icon: PiggyBank },
    { id: 'finanzas', label: 'Mis finanzas', short: 'Finanzas', icon: Wallet },
    { id: 'pago', label: 'Datos de pago', short: 'Cobros', icon: CreditCard },
  ] },
  { title: 'Tienda', tabs: [
    { id: 'productos', label: 'Packs y precios', short: 'Precios', icon: Tag },
    { id: 'ebooks', label: 'E-books', short: 'E-books', icon: BookOpen },
    { id: 'cursos', label: 'Cursos', short: 'Cursos', icon: PlayCircle },
    { id: 'testimonios', label: 'Testimonios', short: 'Opiniones', icon: Star },
  ] },
  { title: 'Clientes', tabs: [
    { id: 'formulario', label: 'Formulario de datos', short: 'Formulario', icon: ClipboardList },
    { id: 'test-ats', label: 'Test ATS y alertas', short: 'Leads', icon: FileSearch },
    { id: 'sakura', label: 'Preguntas del chat', short: 'Preguntas', icon: HelpCircle },
  ] },
]
const TABS = GROUPS.flatMap((group) => group.tabs)
const isTab = (value: unknown): value is TabId => TABS.some((item) => item.id === value)
// On the phone the bottom bar holds the daily sections; the rest live under "Más".
const BAR: TabId[] = ['inicio', 'pedidos', 'sesiones']

const standalone = () => typeof window !== 'undefined' && window.matchMedia('(display-mode: standalone)').matches

export default function AdminPage() {
  const { user, profile, ready, isAdmin, avatarUrl } = useSession()
  const [tab, setTab] = useState<TabId>('inicio')
  // pedidos: new orders not seen yet + payments to check; sessions: to schedule; marketing: to decide.
  const [counts, setCounts] = useState<{ orders: number; sessions: number; team: number; marketing: number }>({ orders: 0, sessions: 0, team: 0, marketing: 0 })
  // A web order that came in while the panel is open.
  const [incoming, setIncoming] = useState<{ number: number; name: string; total: number } | null>(null)
  // WhatsApp sale form: opened by the button, the app shortcut (?venta=1) or by sharing a WhatsApp note to the app (?text=...).
  const [sale, setSale] = useState<string | null>(null)
  // A sale made from the data a customer sent by the fixed link: once saved, the data goes to that order.
  const [saleForm, setSaleForm] = useState<FormSale | null>(null)
  // Files shared to the app from WhatsApp (a CV, photos, voice notes): which order they go to. The text that came with them.
  const [sharedFiles, setSharedFiles] = useState<string | null>(null)
  // Files shared before the app's service worker was ready: they didn't arrive and have to be shared again.
  const [lostShare, setLostShare] = useState(false)
  const [more, setMore] = useState(false)
  const [account, setAccount] = useState(false)
  const [refresh, setRefresh] = useState(0)
  // How Pedidos opens when coming from the home: a status filter or one order ("#7").
  const [ordersView, setOrdersView] = useState<{ filter: Filter; search: string } | null>(null)
  const historyReady = useRef(false)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const shared = [params.get('title'), params.get('text'), params.get('url')].filter(Boolean).join('\n').trim()
    if (params.has('archivos')) setSharedFiles(shared)
    else if (params.has('archivos_perdidos')) setLostShare(true)
    else if (shared || params.has('venta')) setSale(shared)
    if (shared || params.has('venta') || params.has('archivos') || params.has('archivos_perdidos')) history.replaceState(history.state, '', `/admin${window.location.hash}`)
  }, [])

  /*
   * The phone's back button moves between sections and closes windows instead of leaving the panel.
   * Without this, after logging in with Google, "back" went to Google's login pages.
   * A base entry sits under the sections: reaching it inside the app re-opens Inicio.
   */
  useEffect(() => {
    if (!isAdmin || historyReady.current) return
    historyReady.current = true
    // After Google, the section she was on comes from the login (see AuthPanel).
    let saved: string | null = null
    try { saved = sessionStorage.getItem('acv-return-hash'); sessionStorage.removeItem('acv-return-hash') } catch { /* private mode */ }
    const fromHash = isTab(window.location.hash.slice(1)) ? window.location.hash.slice(1) : saved ?? ''
    const first: TabId = isTab(fromHash) ? fromHash : 'inicio'
    setTab(first)
    history.replaceState({ acv: 'base' }, '', `/admin#${first}`)
    history.pushState({ acv: 'tab', tab: first }, '', `/admin#${first}`)
    const onPop = (event: PopStateEvent) => {
      const state = event.state as { acv?: string; tab?: string } | null
      setMore(false); setAccount(false); setSale(null); setSaleForm(null)
      if (state?.acv === 'tab' && isTab(state.tab)) { setTab(state.tab); return }
      if (state?.acv === 'overlay') return
      if (standalone()) {
        history.pushState({ acv: 'tab', tab: 'inicio' }, '', '/admin#inicio')
        setTab('inicio')
      } else {
        history.back()
      }
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [isAdmin])

  const recount = useCallback(() => {
    Promise.all([
      supabase.from('orders').select('id', { count: 'exact', head: true })
        .or('seen_at.is.null,status.eq.payment_review,payment_check.eq.pending').neq('status', 'cancelled').lt('number', 90000),
      countSessionsToSchedule(),
      // Data sent by the fixed link that is not in an order yet (badge on Pedidos).
      supabase.from('open_forms').select('token', { count: 'exact', head: true }).is('order_id', null).is('archived_at', null).not('submitted_at', 'is', null),
      // Team chat messages not read yet, and reported mistakes not answered yet (badge on Equipo).
      supabase.from('team_messages').select('id', { count: 'exact', head: true }).eq('sender', 'member').or('read_at.is.null,and(report.not.is.null,fixed_at.is.null)'),
      // What the marketing agents propose and the pieces to approve (badge on Marketing).
      supabase.from('marketing_tasks').select('id', { count: 'exact', head: true }).eq('status', 'propuesta'),
      supabase.from('marketing_calendar').select('id', { count: 'exact', head: true }).eq('status', 'para_aprobar').gte('day', todayKey()),
    ]).then(([orders, sessions, forms, team, proposals, pieces]) => setCounts({ orders: (orders.count ?? 0) + (forms.count ?? 0), sessions, team: team.count ?? 0, marketing: (proposals.count ?? 0) + (pieces.count ?? 0) }))
  }, [])

  useEffect(() => { if (isAdmin) recount() }, [isAdmin, tab, refresh, recount])

  // Live: recount on every change and show a notice when a web order comes in, even if the phone notification is late.
  useEffect(() => {
    if (!isAdmin) return
    let timer: number | undefined
    const channel = supabase.channel('admin-shell')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, (change) => {
        window.clearTimeout(timer); timer = window.setTimeout(recount, 800)
        const row = change.new as { number?: number; source?: string; customer_name?: string | null; total?: number }
        if (change.eventType === 'INSERT' && row.source === 'web' && (row.number ?? 90000) < 90000) {
          setIncoming({ number: row.number!, name: row.customer_name || 'Cliente', total: row.total ?? 0 })
          navigator.vibrate?.(200)
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'open_forms' }, () => { window.clearTimeout(timer); timer = window.setTimeout(recount, 800) })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sessions' }, () => { window.clearTimeout(timer); timer = window.setTimeout(recount, 800) })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'team_messages' }, () => { window.clearTimeout(timer); timer = window.setTimeout(recount, 800) })
      .subscribe()
    return () => { window.clearTimeout(timer); supabase.removeChannel(channel) }
  }, [isAdmin, recount])

  // Keep this device's notification subscription saved.
  useEffect(() => { if (isAdmin && user) syncPush(user.id) }, [isAdmin, user])

  // Pending count on the browser tab and on the app icon.
  useEffect(() => {
    if (!isAdmin) return
    const pending = counts.orders + counts.sessions + counts.team
    document.title = counts.orders ? `(${counts.orders}) Administración · Armado de CV` : 'Administración · Armado de CV'
    setAppBadge(pending)
  }, [isAdmin, counts])

  const select = useCallback((id: TabId, view: { filter: Filter; search: string } | null = null) => {
    setOrdersView(view)
    setMore(false); setAccount(false)
    if (id === tab && history.state?.acv === 'tab') return
    // From a menu window, replace its entry so "back" doesn't reopen it.
    if (history.state?.acv === 'overlay') history.replaceState({ acv: 'tab', tab: id }, '', `/admin#${id}`)
    else history.pushState({ acv: 'tab', tab: id }, '', `/admin#${id}`)
    setTab(id)
    window.scrollTo(0, 0)
  }, [tab])

  const openFromHome = useCallback((target: OpenTarget) => {
    if (target.tab !== 'pedidos') { select(target.tab); return }
    select('pedidos', target.order ? { filter: 'todos', search: `#${target.order}` } : { filter: target.filter ?? 'activos', search: '' })
  }, [select])

  // Windows (menu, account, WhatsApp sale) get their own history entry so "back" closes them.
  function openOverlay(open: () => void) {
    if (history.state?.acv !== 'overlay') history.pushState({ acv: 'overlay' }, '', window.location.href)
    open()
  }
  function closeOverlay() {
    if (history.state?.acv === 'overlay') history.back()
    else { setMore(false); setAccount(false); setSale(null); setSaleForm(null) }
  }

  const newSale = () => openOverlay(() => setSale(''))
  const saleFromData = (form: FormSale) => openOverlay(() => { setSaleForm(form); setSale(form.text) })

  // The sale came from a customer's data: join them, so the answers are on the new order.
  async function saleSaved(numbers: number[]) {
    if (saleForm?.token && numbers.length) {
      const error = await attachForm(saleForm.token, numbers[0])
      if (error) window.alert(`La venta se guardó (#${numbers[0]}), pero los datos no se pudieron unir: ${error} Unilos desde Pedidos.`)
      // Joined once; the phone stays as it is, so the dialog doesn't read the note again.
      setSaleForm((form) => form && { ...form, token: '' })
    }
    setRefresh((value) => value + 1)
  }

  async function signOut() {
    // Only this device: signing out elsewhere (phone app, computer) stays as it is.
    await supabase.auth.signOut({ scope: 'local' })
    window.location.replace('/')
  }

  if (!ready) return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-rosa" /></div>
  if (!user) return <section className="min-h-[80vh] bg-arena/40 px-4 py-16"><AdminLogo className="mb-8 justify-center" /><AuthPanel title="Administración" text="Área privada." /></section>
  if (!isAdmin) return <section className="mx-auto max-w-md px-4 py-20 text-center"><p className="font-script text-5xl text-rosa">Sin acceso</p><p className="mt-3 text-piedra">Esta sección es solo para administración.</p><Link href="/cuenta" className="mt-6 inline-block font-semibold text-rosa-deep underline">Ir a Mi cuenta</Link></section>

  const badge = (id: TabId) => (id === 'pedidos' ? counts.orders : id === 'sesiones' ? counts.sessions : id === 'equipo' ? counts.team : id === 'marketing' ? counts.marketing : 0)
  const current = TABS.find((item) => item.id === tab)!
  const moreBadge = TABS.filter((item) => !BAR.includes(item.id)).reduce((sum, item) => sum + badge(item.id), 0)
  const name = profile?.full_name?.trim() || user.email || ''

  return (
    <div className="acv-admin relative isolate min-h-dvh lg:flex">
      <PanelScene />

      {/* Computer: every section on the left, by area */}
      <aside className="sticky top-0 z-40 hidden h-dvh w-52 shrink-0 flex-col gap-4 overflow-y-auto border-r border-line bg-white px-3 py-4 lg:flex">
        <AdminLogo className="px-1.5" />
        <button type="button" onClick={newSale} className="acv-grad inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl font-display text-[13px] font-bold hover:brightness-110"><WhatsAppIcon className="h-4 w-4" />Nueva venta</button>
        <nav aria-label="Secciones del panel" className="flex-1 space-y-3">
          {GROUPS.map((group) => (
            <div key={group.title}>
              <p className="px-2.5 pb-1 font-display text-[11px] font-bold text-piedra">{group.title}</p>
              <ul>
                {group.tabs.map(({ id, short, icon: Icon }) => (
                  <li key={id}>
                    <button type="button" onClick={() => select(id)} aria-current={tab === id ? 'page' : undefined} className={`flex min-h-8 w-full items-center gap-2.5 rounded-xl px-2.5 text-left font-display text-[13px] font-semibold transition-colors ${tab === id ? 'bg-petalo-wash text-rosa-deep' : 'text-piedra hover:bg-papel hover:text-ink'}`}>
                      <Icon className="h-4 w-4 shrink-0" /><span className="flex-1">{short}</span>
                      {badge(id) > 0 && <span className="rounded-full bg-rosa px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">{badge(id)}</span>}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-2 border-t border-line pt-3">
          <button type="button" onClick={() => openOverlay(() => setAccount(true))} className="flex min-w-0 flex-1 items-center gap-2 text-left">
            <Avatar src={avatarUrl} size="h-8 w-8" /><span className="truncate font-display text-xs font-bold text-ink">{name.split(' ')[0]}</span>
          </button>
          <ThemeToggle className="!h-9 !w-9" />
        </div>
      </aside>

      {/* Phone: logo and account on top (the sections are in the bottom bar) */}
      <header className="sticky top-0 z-40 border-b border-line bg-blanco/95 pt-[env(safe-area-inset-top)] backdrop-blur lg:hidden">
        <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6">
          <AdminLogo />
          <div className="flex items-center gap-3">
            <ThemeToggle className="!h-9 !w-9" />
            <button type="button" onClick={() => openOverlay(() => setAccount(true))} aria-label="Tu cuenta" className="rounded-full ring-2 ring-transparent transition hover:ring-rosa/40"><Avatar src={avatarUrl} size="h-9 w-9" /></button>
          </div>
        </div>
      </header>

      <div className="mx-auto min-w-0 max-w-6xl px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-4 sm:px-6 lg:mx-0 lg:flex-1 lg:pb-12 lg:pt-6 xl:mx-auto">
        {tab !== 'inicio' && <h1 className="mb-4 flex items-center gap-2 font-display text-xl font-bold text-ciruela"><current.icon className="h-5 w-5 text-rosa" />{current.label}</h1>}
        <MetaAlert onOpen={() => select('analisis')} />
        <div key={refresh}>
          {tab === 'inicio' && (
            <div className="space-y-6">
              <DashboardAdmin firstName={profile?.full_name?.trim().split(/\s+/)[0] || 'Vale'} onOpen={openFromHome} onNewSale={saleFromData} />
              <AppSetup userId={user.id} />
            </div>
          )}
          {tab === 'pedidos' && <OrdersAdmin key={`${ordersView?.filter}-${ordersView?.search}`} initialFilter={ordersView?.filter} initialSearch={ordersView?.search} onNewSale={saleFromData} />}
          {tab === 'sesiones' && <SessionsAdmin />}
          {tab === 'analisis' && <AnalysisAdmin />}
          {tab === 'ahorro' && <SavingsAdmin />}
          {tab === 'finanzas' && <FinancesAdmin />}
          {tab === 'equipo' && <TeamAdmin />}
          {tab === 'marketing' && <MarketingAdmin onOpenAnalysis={() => select('analisis')} onChanged={recount} />}
          {tab === 'formulario' && <FormAdmin />}
          {tab === 'test-ats' && <div className="space-y-8"><AlertsAdmin /><AtsAdmin /></div>}
          {tab === 'productos' && <ProductsAdmin />}
          {tab === 'ebooks' && <EbooksAdmin />}
          {tab === 'cursos' && <CoursesAdmin />}
          {tab === 'sakura' && <FaqsAdmin />}
          {tab === 'testimonios' && <TestimonialsAdmin />}
          {tab === 'pago' && <PaymentAdmin />}
        </div>
      </div>

      {/* Phone: floating bar with the daily sections and the new sale in the middle */}
      <nav aria-label="Secciones del panel" className="fixed inset-x-3 bottom-[calc(0.6rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-md rounded-[22px] border border-line bg-white shadow-[0_16px_40px_-16px_rgba(90,20,60,0.5)] lg:hidden">
        <ul className="grid grid-cols-5 items-end">
          {BAR.slice(0, 2).map((id) => <BarButton key={id} tab={TABS.find((item) => item.id === id)!} active={tab === id} badge={badge(id)} onClick={() => select(id)} />)}
          <li className="flex justify-center">
            <button type="button" onClick={newSale} aria-label="Nueva venta" className="mb-1.5 flex flex-col items-center gap-0.5 font-display text-[11px] font-bold text-rosa-deep">
              <span className="acv-grad -mt-5 flex h-12 w-12 items-center justify-center rounded-full shadow-lg ring-4 ring-[var(--acv-card)]"><Plus className="h-6 w-6" /></span>
              Venta
            </button>
          </li>
          <BarButton tab={TABS.find((item) => item.id === 'sesiones')!} active={tab === 'sesiones'} badge={badge('sesiones')} onClick={() => select('sesiones')} />
          <li>
            <button type="button" onClick={() => openOverlay(() => setMore(true))} aria-expanded={more} className={`relative flex w-full flex-col items-center gap-0.5 py-2 font-display text-[11px] font-semibold ${!BAR.includes(tab) ? 'text-rosa-deep' : 'text-piedra'}`}>
              <Menu className="h-5 w-5" />Más
              {moreBadge > 0 && <span className="absolute right-4 top-1.5 h-2 w-2 rounded-full bg-rosa" />}
            </button>
          </li>
        </ul>
      </nav>

      {/* Chat with the team: a bubble on every section. */}
      <AdminTeamChat />

      {/* "Más": the rest of the sections */}
      {more && (
        <Sheet title="Todas las secciones" onClose={closeOverlay}>
          <div className="max-h-[70dvh] space-y-4 overflow-y-auto">
            {GROUPS.map((group) => (
              <div key={group.title}>
                <p className="mb-1.5 font-display text-xs font-bold text-piedra">{group.title}</p>
                <ul className="grid grid-cols-4 gap-2">
                  {group.tabs.map(({ id, short, icon: Icon }) => (
                    <li key={id}>
                      <button type="button" onClick={() => select(id)} aria-current={tab === id ? 'page' : undefined} className={`relative flex w-full flex-col items-center gap-1.5 rounded-2xl px-1 py-2.5 font-display text-[11px] font-semibold ${tab === id ? 'acv-grad' : 'bg-papel text-ink'}`}>
                        <Icon className={`h-5 w-5 ${tab === id ? '' : 'text-rosa'}`} />{short}
                        {badge(id) > 0 && <span className="absolute right-2 top-1.5 min-w-4 rounded-full bg-rosa px-1 text-center text-[10px] font-bold leading-4 text-white">{badge(id)}</span>}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Sheet>
      )}

      {/* Account */}
      {account && (
        <Sheet title="Tu cuenta" onClose={closeOverlay}>
          <div className="flex items-center gap-3">
            <Avatar src={avatarUrl} size="h-14 w-14" />
            <div className="min-w-0"><p className="truncate font-bold text-ink">{name}</p><p className="truncate text-sm text-piedra">{user.email}</p></div>
          </div>
          <ul className="mt-5 divide-y divide-line rounded-2xl border border-line bg-white">
            <li><a href="/" className="flex items-center gap-3 px-4 py-3.5 text-sm font-semibold text-ink"><ExternalLink className="h-4 w-4 text-rosa" />Ver la web</a></li>
            <li><a href="/cuenta?cliente" className="flex items-center gap-3 px-4 py-3.5 text-sm font-semibold text-ink"><UserRound className="h-4 w-4 text-rosa" />Ver mi cuenta como cliente</a></li>
            <li><button type="button" onClick={signOut} className="flex w-full items-center gap-3 px-4 py-3.5 text-left text-sm font-semibold text-rosa-deep"><LogOut className="h-4 w-4" />Cerrar sesión</button></li>
          </ul>
        </Sheet>
      )}

      {incoming && <IncomingOrder order={incoming} onOpen={() => { setIncoming(null); select('pedidos', { filter: 'activos', search: '' }) }} onClose={() => setIncoming(null)} />}
      <UpdateBanner />
      {sale !== null && <WhatsappSaleDialog initialText={sale} initialPhone={saleForm?.phone} onClose={closeOverlay} onSaved={saleSaved} />}
      {sharedFiles !== null && isAdmin && <SharedFilesDialog text={sharedFiles} onClose={() => setSharedFiles(null)} onDone={(number) => { setSharedFiles(null); select('pedidos', { filter: 'todos', search: `#${number}` }) }} />}
      {lostShare && (
        <div role="alert" className="fixed inset-x-4 top-4 z-50 mx-auto flex max-w-md items-start gap-3 rounded-2xl bg-ciruela px-4 py-3 text-sm text-white shadow-2xl">
          <p className="flex-1">No llegaron los archivos que compartiste (la app se estaba actualizando). Compartilos de nuevo desde WhatsApp.</p>
          <button type="button" onClick={() => setLostShare(false)} className="font-display text-xs font-bold text-petalo">Cerrar</button>
        </div>
      )}
    </div>
  )
}

/** Notice for an order that just came in through the web. Stays until opened or closed. */
function IncomingOrder({ order, onOpen, onClose }: { order: { number: number; name: string; total: number }; onOpen: () => void; onClose: () => void }) {
  return (
    <div role="status" className="fixed inset-x-3 top-3 z-[60] mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-ciruela p-3 pl-4 text-white shadow-2xl">
      <ShoppingBag className="h-5 w-5 shrink-0 text-petalo" />
      <button type="button" onClick={onOpen} className="min-w-0 flex-1 text-left">
        <span className="block font-display text-sm font-bold">¡Nuevo pedido #{order.number}!</span>
        <span className="block truncate text-xs text-white/80">{order.name}{order.total ? ` · ${formatARS(order.total)}` : ''}</span>
      </button>
      <button type="button" onClick={onOpen} className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-3 py-1.5 font-display text-xs font-bold text-ciruela">Ver<ArrowRight className="h-3.5 w-3.5" /></button>
      <button type="button" onClick={onClose} aria-label="Cerrar" className="shrink-0 rounded-full p-1 text-white/70 hover:text-white"><X className="h-4 w-4" /></button>
    </div>
  )
}

function AdminLogo({ className = '' }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/isotipo.svg" alt="" className="h-9 w-9" />
      <span className="leading-none">
        <span className="block font-script text-2xl text-rosa">Armado de CV</span>
        <span className="block font-display text-[10px] font-bold uppercase tracking-[0.3em] text-ciruela">Admin</span>
      </span>
    </span>
  )
}

function BarButton({ tab, active, badge, onClick }: { tab: Tab; active: boolean; badge: number; onClick: () => void }) {
  const Icon = tab.icon
  return (
    <li>
      <button type="button" onClick={onClick} aria-current={active ? 'page' : undefined} className={`relative flex w-full flex-col items-center gap-0.5 py-2 font-display text-[11px] font-semibold ${active ? 'text-rosa-deep' : 'text-piedra'}`}>
        <Icon className="h-5 w-5" />{tab.short}
        {badge > 0 && <span className="absolute right-3 top-1 min-w-4 rounded-full bg-rosa px-1 text-center text-[10px] font-bold leading-4 text-white">{badge}</span>}
      </button>
    </li>
  )
}

function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-[59] flex items-end justify-center bg-ciruela/40 backdrop-blur-sm sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div className="w-full rounded-t-[28px] bg-blanco px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-3 shadow-2xl sm:max-w-md sm:rounded-[28px] sm:pb-5" onClick={(event) => event.stopPropagation()}>
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line sm:hidden" aria-hidden="true" />
        <div className="mb-4 flex items-center justify-between">
          <p className="font-display text-base font-bold text-ciruela">{title}</p>
          <button type="button" onClick={onClose} className="rounded-full p-1.5 text-piedra hover:bg-papel" aria-label="Cerrar"><X className="h-5 w-5" /></button>
        </div>
        {children}
      </div>
    </div>
  )
}
