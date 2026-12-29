import type { Stage } from '@/lib/order-stages'

export type StageTab = { id: Stage; label: string; count: number }

/** The ones that look across the stages: what to do now. The rest are the steps an order goes through. */
const VIEWS: Stage[] = ['hoy', 'prioridad', 'nuevos', 'textos']
const SHORT: Partial<Record<Stage, string>> = { prioridad: 'Prioridad', textos: 'Textos' }

/**
 * The board of Pedidos: on top what needs attention, below every stage in the order of the work with how many orders
 * it has. All of them are always in sight (three per row on the phone), and an order can be dropped on one.
 */
export function StageTabs({ tabs, stage, over, canDrop, onPick, onOver, onDrop }: {
  tabs: StageTab[]; stage: Stage; over: Stage | null
  /** While an order is being dragged: whether it can go to that stage. */
  canDrop: (id: Stage) => boolean
  onPick: (id: Stage) => void; onOver: (id: Stage | null) => void; onDrop: (id: Stage) => void
}) {
  const shared = (id: Stage) => ({
    type: 'button' as const, role: 'tab', 'aria-selected': stage === id, onClick: () => onPick(id),
    onDragOver: (event: React.DragEvent) => { event.preventDefault(); onOver(id) },
    onDragLeave: () => { if (over === id) onOver(null) },
    onDrop: (event: React.DragEvent) => { event.preventDefault(); onDrop(id) },
  })
  const look = (id: Stage) => over === id && canDrop(id) ? 'bg-whatsapp text-white' : `${stage === id ? 'acv-grad' : 'text-ink hover:bg-petalo-wash'} ${canDrop(id) ? 'ring-2 ring-inset ring-whatsapp/60' : ''}`
  const views = tabs.filter((tab) => VIEWS.includes(tab.id))
  const stages = tabs.filter((tab) => !VIEWS.includes(tab.id))
  return (
    <div role="tablist" aria-label="Etapas de los pedidos" className="acv-card mt-3 overflow-hidden">
      <div className="flex gap-1 bg-papel p-1.5">
        {views.map(({ id, label, count }) => (
          <button key={id} {...shared(id)} aria-label={`${label}: ${count}`} className={`flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl px-1.5 font-display text-xs font-bold transition-colors sm:text-[13px] ${look(id)}`}>
            <span className="sm:hidden">{SHORT[id] ?? label}</span><span className="hidden sm:inline">{label}</span>
            <span className={`min-w-5 rounded-full px-1.5 py-0.5 text-center text-[11px] leading-none ${stage === id ? 'bg-[#fff]/25' : count ? 'bg-rosa text-white' : 'bg-white text-piedra'}`}>{count}</span>
          </button>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-1 p-1.5 lg:grid-cols-9">
        {stages.map(({ id, label, count }) => (
          <button key={id} {...shared(id)} className={`flex min-h-14 flex-col items-center rounded-xl px-1 py-1.5 text-center font-display transition-colors ${look(id)}`}>
            <span className={`text-lg font-extrabold leading-tight ${stage === id || over === id ? '' : count ? 'text-rosa-deep' : 'text-piedra/60'}`}>{count}</span>
            <span className={`text-[11px] font-semibold leading-tight ${stage === id || over === id ? '' : 'text-piedra'}`}>{label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
