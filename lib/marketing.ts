// "Marketing" in Vale's panel: the areas each agent looks after, their daily reports, what they propose and the calendar.
// The reports are written by marketing_daily_check (SQL, every day at 7:40) and by the scheduled Claude agents.

export type AgentId = 'resumen' | 'ventas' | 'presupuesto' | 'contenido' | 'calendario' | 'comunidad' | 'avisos'
export type ReportStatus = 'bien' | 'atencion' | 'urgente'
export type Report = { day: string; agent: AgentId; status: ReportStatus; headline: string; points: string[]; source: 'control' | 'agente'; updated_at: string }

/** An agent proposes (propuesta → aprobada or rechazada → hecha) or Vale asks (pedido → respondido → hecha). */
export type TaskStatus = 'propuesta' | 'aprobada' | 'rechazada' | 'pedido' | 'respondido' | 'hecha'
export type MarketingTask = { id: string; agent: AgentId; asked_by: 'agente' | 'vale'; title: string; detail: string; urgent: boolean; due_on: string | null; status: TaskStatus; answer: string | null; created_at: string }

export type PieceStatus = 'idea' | 'para_aprobar' | 'aprobada' | 'programada' | 'publicada' | 'descartada'
export type PieceFormat = 'carrusel' | 'reel' | 'historia' | 'foto' | 'anuncio' | 'mail' | 'otro'
export type Piece = { id: string; day: string; at: string | null; format: PieceFormat; title: string; body: string; link: string | null; status: PieceStatus }

/** What marketing_pulse() returns: the live numbers. */
export type Pulse = {
  today: string
  sales: { today: number; today_total: number; yesterday: number; yesterday_total: number; week: number; week_total: number; before: number; before_total: number; unpaid: number }
  ads: { from: string | null; to: string | null; spend: number; conversations: number; sales: number; per_day: number; target_per_sale: number }
  meta: { limit: number | null; left: number | null; balance: number | null; charge_at: number | null }
  site: { week: number; before: number; whatsapp: number }
  calendar: { next: Omit<Piece, 'body'> | null; empty: number; to_approve: number }
  pending: number
}

/** The team. "resumen" is the coordinator: it goes on top, over the rest. */
export const AGENTS: { id: AgentId; name: string; job: string; ask: string }[] = [
  { id: 'resumen', name: 'Coordinación', job: 'Junta lo de todos y te dice por dónde empezar.', ask: '¿Qué necesitás que organice?' },
  { id: 'ventas', name: 'Ventas e ingresos', job: 'Cuánto entró, de dónde vino y qué se está frenando.', ask: 'Ej.: ¿qué pack se vendió más en diciembre?' },
  { id: 'presupuesto', name: 'Anuncios y presupuesto', job: 'Gasto, costo por venta, límite y saldo de Meta.', ask: 'Ej.: ¿conviene subir el presupuesto esta semana?' },
  { id: 'contenido', name: 'Contenido', job: 'Cómo rindió cada publicación y qué hacer después.', ask: 'Ej.: armame un carrusel de errores en el CV' },
  { id: 'calendario', name: 'Calendario', job: 'Que no queden días vacíos ni piezas vencidas.', ask: 'Ej.: completá la semana del 11' },
  { id: 'comunidad', name: 'Comentarios y mensajes', job: 'Quién espera respuesta y qué comentarios hay que sacar.', ask: 'Ej.: respuestas para quien pregunta el precio' },
  { id: 'avisos', name: 'Avisos', job: 'Lo que se puede cortar o vencer si no lo mirás.', ask: 'Ej.: avisame si cierra la búsqueda de Decathlon' },
]
export const agentName = (id: AgentId) => AGENTS.find((agent) => agent.id === id)?.name ?? id

export const REPORT_STATUS: Record<ReportStatus, { label: string; tone: string; dot: string }> = {
  bien: { label: 'Bien', tone: 'bg-whatsapp/10 text-whatsapp', dot: 'bg-whatsapp' },
  atencion: { label: 'Para mirar', tone: 'acv-hot', dot: 'bg-petalo' },
  urgente: { label: 'Urgente', tone: 'bg-rosa text-white', dot: 'bg-rosa' },
}
export const PIECE_STATUS: Record<PieceStatus, { label: string; tone: string }> = {
  idea: { label: 'Idea', tone: 'bg-papel text-piedra' },
  para_aprobar: { label: 'Para aprobar', tone: 'acv-hot' },
  aprobada: { label: 'Aprobada', tone: 'bg-petalo-wash text-rosa-deep' },
  programada: { label: 'Programada', tone: 'acv-grad' },
  publicada: { label: 'Publicada', tone: 'bg-whatsapp/20 text-ink' },
  descartada: { label: 'Descartada', tone: 'bg-papel text-piedra line-through' },
}
export const PIECE_FORMAT: Record<PieceFormat, string> = { carrusel: 'Carrusel', reel: 'Reel', historia: 'Historia', foto: 'Foto', anuncio: 'Anuncio', mail: 'Mail', otro: 'Otro' }

// ---- Argentine calendar days as 'YYYY-MM-DD' ----
export const todayKey = () => new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString().slice(0, 10)
const toDate = (day: string) => new Date(`${day}T00:00:00Z`)
export const addDays = (day: string, count: number) => new Date(toDate(day).getTime() + count * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
const longFormat = new Intl.DateTimeFormat('es-AR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })
const shortFormat = new Intl.DateTimeFormat('es-AR', { weekday: 'short', day: 'numeric', month: 'numeric', timeZone: 'UTC' })
export const longDay = (day: string) => longFormat.format(toDate(day))
// 'lun 4/1' (the browser writes '4-1').
export const shortDay = (day: string) => shortFormat.format(toDate(day)).replace(',', '').replace('-', '/')
export const hourOf = (at: string | null) => (at ? at.slice(0, 5) : '')

/** The weeks (Monday to Sunday) a month takes up, with the days of the months beside it. */
export function monthGrid(month: string) {
  const first = `${month}-01`
  let day = addDays(first, -((toDate(first).getUTCDay() + 6) % 7))
  const days: string[] = []
  while (days.length < 28 || day.slice(0, 7) === month || days.length % 7) { days.push(day); day = addDays(day, 1) }
  return days
}
