'use client'

import type { CharacterId } from '@/components/team-cheer'
import type { TeamTask } from '@/lib/team'

/**
 * The words of the panel in each character's style. The colors are in team.css and the landscapes in team-scene.ts;
 * everything is drawn here (no game art, music or logos).
 */
export const PANEL_THEMES: Record<CharacterId, { font: string; groups: [urgent: string, rest: string]; empty: string }> = {
  snake: { font: 'font-mono', groups: ['❗ Alerta · primero estos', 'En la zona'], empty: 'Zona despejada: no hay CVs. Cuando Vale te pase uno, te llega por codec (un aviso).' },
  ezio: { font: 'font-display', groups: ['🗡️ Objetivos prioritarios', 'Próximos objetivos'], empty: 'Ningún objetivo a la vista. Cuando Vale te pase un CV, te llega un aviso.' },
  kenshin: { font: 'font-display', groups: ['⚔️ Duelo de hoy · primero estos', 'El camino sigue'], empty: 'El dojo está en paz: no hay CVs. Cuando Vale te pase uno, te llega un aviso.' },
  musgo: { font: 'font-display', groups: ['🏮 Farol rojo · primero estos', 'Brotes en el claro'], empty: 'El claro está tranquilo: no hay CVs. Cuando Vale te pase uno, te llega un aviso.' },
}
const STRIP_ICON = { ezio: '👁️', kenshin: '⚔️', musgo: '🏮' }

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
  const others = pending.length - urgent.length
  const first = urgent[0] ?? pending[0]
  let text: string
  if (id === 'snake') text = pending.length ? `Radar: ${urgent.length ? `${urgent.length} ${urgent.length === 1 ? 'urgente' : 'urgentes'} · ` : ''}${others} en la zona.${first ? ` Objetivo: ${first.client_name} #${first.order_number}.` : ''}` : 'Radar limpio. Sin CVs en la zona.'
  else if (id === 'ezio') text = urgent.length ? `Vista de águila: ${urgent.length === 1 ? 'el urgente brilla' : `los ${urgent.length} urgentes brillan`}, el resto espera. Empezá por ${first!.client_name}.` : pending.length ? `Sin objetivos urgentes. Seguí en orden: ${first!.client_name} primero.` : 'La Hermandad descansa: no hay CVs pendientes.'
  else if (id === 'musgo') text = pending.length ? `${pending.length === 1 ? 'Un brote' : `${pending.length} brotes`} en el claro${urgent.length ? `, ${urgent.length} con farol rojo` : ''}. Empezá por ${first!.client_name}.` : 'El bosque descansa: no hay CVs pendientes. 🍄'
  else text = pending.length ? `${pending.length === 1 ? 'Un duelo' : `${pending.length} duelos`} en el camino${urgent.length ? `, ${urgent.length} ${urgent.length === 1 ? 'urgente' : 'urgentes'}` : ''}. Desenvainá con ${first!.client_name}.` : 'El dojo está en paz: no hay CVs pendientes. 🍵'
  return (
    <div className={`acv-card mt-3 flex items-center gap-3 px-3 py-2 text-[13px] font-semibold leading-snug text-ink ${id === 'snake' ? 'font-mono' : ''}`}>
      {id === 'snake' ? <Radar urgent={urgent.length} others={others} /> : <span aria-hidden className="text-2xl">{STRIP_ICON[id]}</span>}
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
