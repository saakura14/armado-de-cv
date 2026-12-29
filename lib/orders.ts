export type OrderStatus = 'pending_payment' | 'payment_review' | 'paid' | 'in_progress' | 'delivered' | 'cancelled'

export type OrderExtra = { group_id: string; option_id: string; label: string; detail: string | null; price: number }

export type OrderItem = {
  id: string
  product_id: string
  product_name: string
  unit_price: number
  chosen_ebook_id: string | null
  extras: OrderExtra[]
  line_total: number
  /** What a "Trabajo personalizado" line was (the custom work Vale charged for). */
  detail?: string | null
  products?: { delivery: string; category: string } | null
  ebooks?: { title: string } | null
}

export type ReceiptReading = {
  veredicto: 'aprobar' | 'revisar'
  motivo: string
  leido?: { destinatario: string | null; alias: string | null; cbu: string | null; monto: number | null; fecha: string | null; operacion: string | null }
}

export type Order = {
  id: string
  number: number
  /** null for sales recorded by hand from WhatsApp (no customer account). */
  user_id: string | null
  source: 'web' | 'whatsapp'
  status: OrderStatus
  total: number
  customer_name: string | null
  customer_phone: string | null
  /** Asked only when buying without an account (the anonymous session has no email of its own). */
  customer_email?: string | null
  customer_note: string | null
  receipt_path: string | null
  receipt_uploaded_at: string | null
  admin_note: string | null
  paid_at: string | null
  delivered_at: string | null
  /** Instant e-book access: 'pending' until the admin checks the transfer arrived. */
  payment_check: 'pending' | 'ok' | 'rejected' | null
  /** What the automatic receipt reading saw (verify-receipt), for the admin. */
  receipt_ai: ReceiptReading | null
  /** 'card' when paid through Ualá; card_total is what the buyer paid, fee included. */
  payment_method: 'transfer' | 'card' | null
  card_total: number | null
  created_at: string
  /** When the admin first saw it in Pedidos; null = "Nuevo" (web orders only, her own WhatsApp sales start seen). */
  seen_at?: string | null
  /** "Esperando al cliente": the delivery clock is stopped since then. */
  waiting_since?: string | null
  /** Business days the order waited for the customer, added to the deadline. */
  paused_days?: number
  /** No longer used for the deadline (it counts from the payment since 22/10). */
  data_received_at?: string | null
  /** CV delivered but the LinkedIn profile still to do: the order is delivered (no clock) and stays in sight until it is done. */
  linkedin_pending?: boolean
  /** When Vale asked for the testimonial (admin). */
  review_asked_at?: string | null
  /** Private token for the guide downloads and the gift card links. */
  download_token?: string
  order_items: OrderItem[]
  /** 1:1 sessions of the order (admin select only): they go on after the CV is delivered. */
  sessions?: OrderSession[]
  /** The customer's data form (armadodecv.com/datos/…), admin select only: one per order. */
  client_forms?: ClientFormSummary | ClientFormSummary[] | null
}

export type ClientFormSummary = { token: string; submitted_at: string | null; seen_at: string | null; updated_at: string | null; files?: string[] }

export type OrderSession = { id: string; title: string; status: 'to_schedule' | 'scheduled' | 'done' | 'cancelled'; scheduled_at: string | null }

/** Sessions of a delivered order that still have to happen: the order is not finished yet. */
export const pendingSessions = (order: Order) => (order.sessions ?? []).filter((session) => session.status === 'to_schedule' || session.status === 'scheduled')

export const ORDER_SELECT = '*, order_items(*, products(delivery, category), ebooks(title))'

/** Card price: Ualá's fee (4.9% + IVA) goes on top so the store receives the full price. Rounded up to $10, like the uala edge function. */
export function cardTotal(total: number, fee: number) {
  return Math.ceil(total / (1 - fee) / 10) * 10
}

export const STATUS: Record<OrderStatus, { label: string; tone: string; text: string }> = {
  pending_payment: { label: 'Esperando pago', tone: 'bg-arena text-ciruela', text: 'Transferí el total y subí el comprobante.' },
  payment_review: { label: 'Revisando pago', tone: 'bg-petalo-wash text-rosa-deep', text: 'Recibí tu comprobante. Lo confirmo a la brevedad.' },
  paid: { label: 'Pago confirmado', tone: 'bg-whatsapp/15 text-whatsapp', text: 'Tu pago está confirmado. Coordinamos por WhatsApp.' },
  in_progress: { label: 'En proceso', tone: 'bg-rosa/15 text-rosa-deep', text: 'Estoy trabajando en tu pedido.' },
  delivered: { label: 'Entregado', tone: 'bg-ciruela text-white', text: '¡Listo! Tu pedido está entregado.' },
  cancelled: { label: 'Cancelado', tone: 'bg-line text-piedra', text: 'Este pedido fue cancelado.' },
}

/** Orders with only e-books and guides unlock as soon as the receipt is uploaded. */
export function isDigitalOnly(order: Order) {
  return order.order_items.every((item) => item.products?.delivery === 'digital')
}

/** Orders with CV packs, tests or sessions need a WhatsApp conversation after paying. */
export function needsCoordination(order: Order) {
  return order.order_items.some((item) => item.products?.delivery === 'service' || item.products?.delivery === 'session')
}

export function formatDate(value: string, withTime = false) {
  return new Intl.DateTimeFormat('es-AR', { dateStyle: 'medium', ...(withTime ? { timeStyle: 'short' } : {}), timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date(value))
}
