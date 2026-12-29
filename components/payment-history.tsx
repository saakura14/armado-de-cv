import { ChevronRight } from 'lucide-react'
import { formatARS } from '@/lib/catalog'
import { monthLabel } from '@/lib/dashboard'
import type { TeamPayment } from '@/lib/team'

const KINDS = [{ kind: 'pago', title: 'Pagos' }, { kind: 'adelanto', title: 'Adelantos' }] as const
const dayFormat = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const total = (payments: TeamPayment[]) => payments.reduce((sum, payment) => sum + payment.amount, 0)

type Options = { money?: (value: number) => string; notes?: boolean }

/** Payments and advances apart, each with its total; the detail of each one opens with a tap. `notes`: Vale's notes, only for her. */
export function PaymentKinds({ payments, money = formatARS, notes = false }: { payments: TeamPayment[] } & Options) {
  return (
    <div className="space-y-1.5">
      {KINDS.map(({ kind, title }) => ({ title, items: payments.filter((payment) => payment.kind === kind) })).filter(({ items }) => items.length).map(({ title, items }) => (
        <details key={title} className="group/kind rounded-xl bg-papel">
          <summary className="flex min-h-10 cursor-pointer list-none items-center gap-2 px-3 text-sm [&::-webkit-details-marker]:hidden">
            <ChevronRight aria-hidden className="h-4 w-4 shrink-0 text-piedra transition-transform group-open/kind:rotate-90" />
            <span className="font-semibold text-ink">{title}</span><span className="text-xs text-piedra">{items.length}</span>
            <span className="ml-auto font-display font-bold text-ciruela">{money(total(items))}</span>
          </summary>
          <ul className="border-t border-line px-3 pb-2 text-[13px]">
            {items.map((payment) => (
              <li key={payment.id} className="flex items-baseline gap-2 border-t border-line py-1.5 first:border-0">
                <span className="w-14 shrink-0 text-piedra">{dayFormat.format(new Date(`${payment.paid_on}T12:00:00Z`)).replace('.', '')}</span>
                <span className="min-w-0 flex-1 text-ink">{[payment.kind === 'pago' && payment.packs ? `${payment.packs} CVs` : '', notes ? payment.note : ''].filter(Boolean).join(' · ')}</span>
                <span className="shrink-0 font-display font-bold text-ciruela">{money(payment.amount)}</span>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  )
}

/** The whole history, month by month: the last month open, the rest folded with their total. */
export function PaymentMonths({ payments, ...options }: { payments: TeamPayment[] } & Options) {
  const { money = formatARS } = options
  const keys = [...new Set(payments.map((payment) => payment.paid_on.slice(0, 7)))].sort().reverse()
  return (
    <div className="divide-y divide-line">
      {keys.map((key, index) => {
        const items = payments.filter((payment) => payment.paid_on.startsWith(key))
        return (
          <details key={key} open={index === 0} className="group/month py-1">
            <summary className="flex min-h-10 cursor-pointer list-none items-center gap-2 text-sm [&::-webkit-details-marker]:hidden">
              <ChevronRight aria-hidden className="h-4 w-4 shrink-0 text-piedra transition-transform group-open/month:rotate-90" />
              <span className="font-display font-bold text-ciruela">{monthLabel(key)}</span>
              <span className="ml-auto font-display font-bold text-ciruela">{money(total(items))}</span>
            </summary>
            <div className="pb-2"><PaymentKinds payments={items} {...options} /></div>
          </details>
        )
      })}
    </div>
  )
}
