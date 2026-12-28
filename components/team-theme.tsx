'use client'

import type { CharacterId } from '@/components/team-cheer'
import type { TeamTask } from '@/lib/team'

/**
 * Gustavo's panel dressed as the character he picked: only the page around the cards changes (background, greeting,
 * titles, a status strip and soft animations). The CV cards and the work mode stay white, so the texts read the same.
 * Everything is drawn here (no game art, music or logos), and the moving parts stop with "reduce motion".
 */
export const PANEL_THEMES: Record<CharacterId, {
  page: string; hello: string; text: string; label: string; strip: string
  groups: [urgent: string, rest: string]; empty: string
}> = {
  snake: {
    page: 'bg-[#07130c]', hello: 'font-mono text-[#7dffa8]', text: 'text-[#c9ffd9]/80', label: 'font-mono text-[#7dffa8]/85',
    strip: 'bg-[#0f2d1b] text-[#c9ffd9] ring-1 ring-[#7dffa8]/40 font-mono',
    groups: ['❗ Alerta · primero estos', 'En la zona'], empty: 'Zona despejada: no hay CVs. Cuando Vale te pase uno, te llega por codec (un aviso).',
  },
  ezio: {
    page: 'bg-[#efe9dd]', hello: 'text-[#c8302b]', text: 'text-[#5a5650]', label: 'text-[#5a5650]',
    strip: 'bg-[#f8f4ec] text-[#151517] ring-1 ring-[#c8302b]/30',
    groups: ['🗡️ Objetivos prioritarios', 'Próximos objetivos'], empty: 'Ningún objetivo a la vista. Cuando Vale te pase un CV, te llega un aviso.',
  },
  kenshin: {
    page: 'bg-[linear-gradient(180deg,#5a1522_0%,#34101a_50%,#1a090e_100%)]', hello: 'text-[#ffc2b0]', text: 'text-white/85', label: 'text-[#ffc2b0]/90',
    strip: 'bg-white/10 text-white ring-1 ring-[#ffc2b0]/40 backdrop-blur-sm',
    groups: ['⚔️ Duelo de hoy · primero estos', 'El camino sigue'], empty: 'El dojo está en paz: no hay CVs. Cuando Vale te pase uno, te llega un aviso.',
  },
  neon: {
    page: 'bg-[linear-gradient(180deg,#140726_0%,#2a0f45_55%,#4a1550_100%)]', hello: 'text-[#ff7ac6]', text: 'text-white/80', label: 'text-[#5ef2e8]/90',
    strip: 'bg-white/10 text-white ring-1 ring-[#ff7ac6]/50 backdrop-blur-sm',
    groups: ['🚨 Te buscan · primero estos', 'Próximos golpes'], empty: 'Ciudad tranquila: no hay CVs. Cuando Vale te pase uno, te llega un aviso.',
  },
}

/** The background of each theme, behind everything: scanlines; rooftops and an eagle crossing now and then; a torii under the moon with falling petals. */
export function ThemeBackdrop({ id }: { id: CharacterId }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {id === 'snake' && (
        <>
          <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(125,255,168,0.05)_0_1px,transparent_1px_3px)]" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(125,255,168,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(125,255,168,0.05)_1px,transparent_1px)] bg-[size:48px_48px]" />
        </>
      )}
      {id === 'ezio' && (
        <>
          <svg viewBox="0 0 400 80" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-40 w-full opacity-[0.12]">
            <path d="M0 80V52h24V40h18v12h14V30l10-12 10 12v22h26V44h30V30h14v22h22V36h12v16h26V24l6-14 6 14v28h24V46h30V34h16v18h22V42h20v38z" fill="#151517" />
          </svg>
          <span className="absolute bottom-36 animate-[eagle-fly_34s_linear_infinite] text-2xl opacity-60 motion-reduce:hidden">🦅</span>
        </>
      )}
      {id === 'kenshin' && (
        <>
          {/* Moonlit night, a torii on the hill and cherry petals falling */}
          <div className="absolute right-[8%] top-24 h-40 w-40 rounded-full bg-[#ffd9c7]/15" />
          <svg viewBox="0 0 400 120" preserveAspectRatio="xMaxYMax meet" className="absolute inset-x-0 bottom-0 h-56 w-full opacity-50">
            <path d="M0 120 q120 -44 230 -20 q90 18 170 -12 v32 z" fill="#12060a" />
            <path d="M286 38 q38 8 76 0 v9 q-38 5 -76 0 z M294 56 h60 v6 h-60 z M301 46 h7 v58 h-7 z M340 46 h7 v58 h-7 z" fill="#8f1f2f" />
          </svg>
          {[6, 19, 33, 48, 61, 74, 88].map((left, index) => (
            <span key={left} className="absolute top-[-4%] h-2.5 w-3.5 animate-[petal-fall_linear_infinite] rounded-[100%_0_100%_0] bg-[#ffb7c9]/60 motion-reduce:hidden" style={{ left: `${left}%`, animationDuration: `${13 + (index % 4) * 3}s`, animationDelay: `-${index * 4}s` }} />
          ))}
        </>
      )}
      {id === 'neon' && (
        <>
          {/* Sunset with stripes, palm trees and a neon grid floor */}
          <div className="absolute bottom-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-[linear-gradient(180deg,#ffd166_0%,#ff7a59_55%,#ff4f9a_100%)] opacity-25 [mask-image:repeating-linear-gradient(180deg,#000_0_14px,transparent_14px_20px)]" />
          <svg viewBox="0 0 400 120" preserveAspectRatio="xMidYMax meet" className="absolute inset-x-0 bottom-0 h-56 w-full opacity-60">
            <path d="M40 120 q10 -50 -4 -92 M36 28 q-20 -6 -32 8 M36 28 q-8 -18 -28 -18 M36 28 q10 -18 30 -14 M36 28 q20 0 28 16" stroke="#12061f" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M360 120 q-8 -40 6 -74 M366 46 q-18 -6 -28 6 M366 46 q-6 -16 -24 -16 M366 46 q10 -16 26 -12 M366 46 q18 0 24 14" stroke="#12061f" strokeWidth="5" fill="none" strokeLinecap="round" />
          </svg>
          <div className="absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(rgba(94,242,232,0.18)_1px,transparent_1px),linear-gradient(90deg,rgba(94,242,232,0.18)_1px,transparent_1px)] bg-[size:40px_20px] [mask-image:linear-gradient(to_top,#000,transparent)]" />
        </>
      )}
    </div>
  )
}

/** Ciudad Neón: five wanted stars, lit one per CV in the list (up to five). */
function WantedStars({ count }: { count: number }) {
  return (
    <span className="shrink-0 font-display text-lg leading-none tracking-wider" aria-hidden>
      {Array.from({ length: 5 }, (_, index) => <span key={index} className={index < count ? 'text-[#ffd166] drop-shadow-[0_0_6px_rgba(255,209,102,0.8)]' : 'text-white/20'}>★</span>)}
    </span>
  )
}

/** Snake's radar: a dot for each CV in the list, red for the urgent ones. */
function Radar({ urgent, others }: { urgent: number; others: number }) {
  const dots = [...Array(Math.min(urgent, 6)).fill(true), ...Array(Math.min(others, 10)).fill(false)] as boolean[]
  return (
    <svg viewBox="0 0 64 64" className="h-14 w-14 shrink-0" aria-hidden>
      <circle cx="32" cy="32" r="30" fill="#07130c" stroke="#3ddc84" strokeOpacity="0.6" />
      <circle cx="32" cy="32" r="20" fill="none" stroke="#3ddc84" strokeOpacity="0.25" />
      <circle cx="32" cy="32" r="10" fill="none" stroke="#3ddc84" strokeOpacity="0.25" />
      <g className="origin-center animate-[radar-sweep_4s_linear_infinite] motion-reduce:animate-none" style={{ transformBox: 'view-box' }}>
        <path d="M32 32 L32 2 A30 30 0 0 1 58 17 Z" fill="#3ddc84" fillOpacity="0.28" />
      </g>
      {dots.map((isUrgent, index) => {
        // Spread on a spiral, the urgent ones closer to the center.
        const angle = index * 2.4
        const radius = 7 + (index % 4) * 5.5
        return <circle key={index} cx={32 + Math.cos(angle) * radius} cy={32 + Math.sin(angle) * radius} r={isUrgent ? 2.6 : 2} fill={isUrgent ? '#ff4848' : '#7dffa8'} />
      })}
    </svg>
  )
}

/** One line on top of the list, in each character's words, that also says where to start. */
export function ThemeStrip({ id, urgent, pending }: { id: CharacterId; urgent: TeamTask[]; pending: TeamTask[] }) {
  const theme = PANEL_THEMES[id]
  const others = pending.length - urgent.length
  const first = urgent[0] ?? pending[0]
  let text: string
  if (id === 'snake') text = pending.length ? `Radar: ${urgent.length ? `${urgent.length} ${urgent.length === 1 ? 'urgente' : 'urgentes'} · ` : ''}${others} en la zona.${first ? ` Objetivo: ${first.client_name} #${first.order_number}.` : ''}` : 'Radar limpio. Sin CVs en la zona.'
  else if (id === 'ezio') text = urgent.length ? `Vista de águila: ${urgent.length === 1 ? 'el urgente brilla' : `los ${urgent.length} urgentes brillan`}, el resto espera. Empezá por ${first!.client_name}.` : pending.length ? `Sin objetivos urgentes. Seguí en orden: ${first!.client_name} primero.` : 'La Hermandad descansa: no hay CVs pendientes.'
  else if (id === 'neon') text = pending.length ? `Nivel de búsqueda: ${urgent.length ? `${urgent.length} con sirenas · ` : ''}${pending.length} en la ciudad. Arrancá por ${first!.client_name}.` : 'Cero estrellas: la ciudad está tranquila. 🌅'
  else text = pending.length ? `${pending.length === 1 ? 'Un duelo' : `${pending.length} duelos`} en el camino${urgent.length ? `, ${urgent.length} ${urgent.length === 1 ? 'urgente' : 'urgentes'}` : ''}. Desenvainá con ${first!.client_name}.` : 'El dojo está en paz: no hay CVs pendientes. 🍵'
  return (
    <div className={`mt-3 flex items-center gap-3 rounded-2xl px-3 py-2 text-[13px] font-semibold leading-snug ${theme.strip}`}>
      {id === 'snake' ? <Radar urgent={urgent.length} others={others} /> : id === 'neon' ? <WantedStars count={Math.min(pending.length, 5)} /> : <span aria-hidden className="text-2xl">{id === 'ezio' ? '👁️' : '⚔️'}</span>}
      <p className="min-w-0 flex-1">{text}</p>
    </div>
  )
}

/** Snake only: opening a CV looks like an incoming codec call for a moment (it doesn't block anything). */
export function CodecCall({ task }: { task: TeamTask }) {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[58] flex items-center justify-center bg-[#07130c]/70 animate-[codec-in_1.1s_ease-out_forwards] motion-reduce:hidden">
      <div className="rounded-2xl bg-[#0f2d1b] px-6 py-4 text-center font-mono text-[#c9ffd9] ring-1 ring-[#7dffa8]/60">
        <p className="text-xs tracking-[0.3em] text-[#7dffa8]">📡 CODEC · LLAMADA ENTRANTE</p>
        <p className="mt-1 text-lg font-bold">Pedido #{task.order_number} · {task.client_name}</p>
      </div>
    </div>
  )
}
