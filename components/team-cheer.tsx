'use client'

import { useEffect, useState } from 'react'
import { MusgoFigure } from '@/components/scenes/musgo'
import { formatARS } from '@/lib/catalog'
import { useSaved } from '@/lib/use-saved'

export type CharacterId = 'kenshin' | 'snake' | 'ezio' | 'musgo'
/** His numbers, for the phrases: CVs to do, finished today, earned this month and how close the next payment is. */
export type Mood = { pending: number; today: number; month: number; count: number; size: number }

const STORAGE_KEY = 'acv-cheer-character'

/**
 * A character he likes cheers him up with phrases in its own style (written here, no song lyrics). The drawings are
 * original silhouettes, not photos or game art. Their colors are fixed, so they look the same in light and dark.
 */
export const CHARACTERS: Record<CharacterId, {
  name: string; card: string; accent: string; chip: string; bubble: string
  /** Optional texture over the background (scanlines). */
  overlay?: string
  figure: React.ReactNode
  lines: (mood: Mood) => string[]
}> = {
  kenshin: {
    name: '⚔️ Kenshin', figure: <Figure id="kenshin" />, card: 'bg-[radial-gradient(120%_90%_at_20%_0%,#8f1f2f_0%,#4a1220_50%,#1f0a10_100%)]',
    accent: 'text-[#ffc2b0]', chip: 'bg-[#ffe1e6] text-[#5a0f1c]', bubble: 'bg-[#fff4ef] text-[#4a1220]',
    lines: ({ pending, today, month }) => [
      'Espada sin filo, textos con filo: así se arma un buen CV. ⚔️',
      '¿Oro? ¿Ya terminaste otro? Este servidor no te vio ni desenvainar. 😳',
      pending ? `Hay ${pending} ${pending === 1 ? 'duelo' : 'duelos'} en el camino. De a uno y sin apuro, pero sin pausa.` : 'No quedan duelos. Este servidor se va a tomar un té. 🍵',
      today ? `${today} ${today === 1 ? 'CV' : 'CVs'} hoy, cada uno de un solo corte. Qué técnica. 🌸` : 'El dojo está en silencio. Falta el primer corte del día.',
      month ? `Este mes ya juntaste ${formatARS(month)}. Alcanza para arreglar el techo del dojo. 🏯` : 'Un samurái errante también empieza el mes con el primer paso.',
      'Si un texto tiene un error, avisale a Vale. Hasta la mejor espada se afila. 🌸',
    ],
  },
  snake: {
    name: '❗ Snake', figure: <Figure id="snake" />, overlay: 'bg-[repeating-linear-gradient(0deg,rgba(125,255,168,0.06)_0_1px,transparent_1px_3px)]', card: 'bg-[linear-gradient(180deg,#0d1f14_0%,#07130c_100%)]',
    accent: 'text-[#7dffa8]', chip: 'bg-[#7dffa8] text-[#07130c]', bubble: 'bg-[#0f2d1b] text-[#c9ffd9] ring-1 ring-[#7dffa8]/50 font-mono',
    lines: ({ pending, today, month }) => [
      '¿Te hice esperar, eh? Vamos con el próximo CV.',
      '📡 Codec: Vale reporta que vas excelente. Cambio.',
      pending ? `❗ ¡Alerta! Hay ${pending} ${pending === 1 ? 'CV' : 'CVs'} en la zona. Entrá en silencio.` : '¿Snake? ¿¡Snake!? ...Tranqui: no quedan CVs en la zona. 😎',
      'Cuando dudes, metete en la caja y seguí. 📦',
      today ? `Objetivos neutralizados hoy: ${today}. Rango: leyenda. ★` : 'Infiltración en curso. El primer CV del día te espera.',
      month ? `Misión del mes: ${formatARS(month)} en la mochila. Extracción asegurada. 🎒` : 'Equipo listo. La misión empieza con el primer CV.',
    ],
  },
  ezio: {
    name: '🦅 Ezio', figure: <Figure id="ezio" />, card: 'bg-[linear-gradient(160deg,#2b2b2e_0%,#151517_60%,#3a0d0d_100%)]',
    accent: 'text-[#ff5a4e]', chip: 'bg-[#e8e4da] text-[#151517]', bubble: 'bg-[#f1ece2] text-[#151517]',
    lines: ({ pending, today, month, count, size }) => [
      'Nada es verdad, todo está permitido... menos un CV con errores. 🦅',
      pending ? `Subí al punto de vista: ${pending} ${pending === 1 ? 'CV' : 'CVs'} a la vista.` : 'Desde el punto de vista no se ve ningún CV pendiente. Descansá, hermano.',
      'Salto de fe: el próximo CV es tuyo. 🍂',
      `Sincronización con el próximo cobro: ${Math.min(Math.round((count / Math.max(size, 1)) * 100), 100)}%.`,
      today ? `Requiescat in pace, ${today} ${today === 1 ? 'CV pendiente' : 'CVs pendientes'}. Buen trabajo hoy. 🗡️` : 'La Hermandad confía en vos. Arrancá con el primero.',
      month ? `Florines del mes: ${formatARS(month)}. La Hermandad está orgullosa. 💰` : 'De techo en techo, CV a CV.',
    ],
  },
  musgo: {
    name: '🌿 Musgo', figure: <MusgoFigure />, card: 'bg-[radial-gradient(120%_90%_at_20%_0%,#1c8a83_0%,#0f5054_50%,#08292d_100%)]',
    accent: 'text-[#ffd976]', chip: 'bg-[#ffd976] text-[#123b3e]', bubble: 'bg-[#f3fbf4] text-[#123b3e]',
    lines: ({ pending, today, month }) => [
      'Prendí el farol para que no pierdas ni un renglón. 🏮',
      pending ? `${pending === 1 ? 'Brotó 1 CV' : `Brotaron ${pending} CVs`} en el claro. Se cosechan de a uno. 🌱` : 'El claro está vacío y prolijo. Hora de una siesta bajo el hongo. 🍄',
      today ? `Hoy ya ${today === 1 ? 'floreció 1 CV' : `florecieron ${today} CVs`}. El bosque huele bien. 🌼` : 'Todavía no floreció ninguno hoy. Regá el primero.',
      'Despacito también se llega: preguntale a cualquier helecho. 🌿',
      month ? `Este mes guardaste ${formatARS(month)} en el tronco hueco. No le digas a las ardillas. 🐿️` : 'El tronco hueco espera el primer ahorro del mes.',
    ],
  },
}
export const CHARACTER_IDS = Object.keys(CHARACTERS) as CharacterId[]

/** Original silhouettes: a red-haired swordsman under the moon, a soldier with a bandana in his box, a hooded assassin. */
function Figure({ id }: { id: Exclude<CharacterId, 'musgo'> }) {
  if (id === 'kenshin') return (
    <svg viewBox="0 0 120 140" className="h-full w-full" aria-hidden>
      {/* Full moon and a few petals */}
      <circle cx="72" cy="42" r="38" fill="#ffd9c7" opacity="0.2" />
      <path d="M14 26 q5 -6 9 0 q-4 6 -9 0 z M100 88 q5 -6 9 0 q-4 6 -9 0 z M18 78 q4 -5 8 0 q-4 5 -8 0 z M104 20 q4 -5 8 0 q-4 5 -8 0 z" fill="#ffb7c9" />
      {/* Long ponytail in the wind, behind the body */}
      <path d="M66 26 q24 0 30 22 q5 20 18 26 q-18 4 -27 -10 q-3 12 5 20 q-19 -5 -20 -28 z" fill="#b32d1c" />
      {/* Sheathed sword at the waist */}
      <path d="M36 88 L104 112" stroke="#8a5f6b" strokeWidth="5.5" strokeLinecap="round" />
      <path d="M36 88 L20 82" stroke="#f1ece2" strokeWidth="5" strokeLinecap="round" />
      <path d="M38 82 l-5 12" stroke="#d9a441" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M54 48 h10 v14 h-10 z" fill="#e3bd9c" />
      {/* White hakama */}
      <path d="M42 90 h34 l12 44 h-26 l-3 -20 l-3 20 h-26 z" fill="#f4f1ea" />
      <path d="M50 96 l-6 36 M68 96 l7 36" stroke="#d6cfc2" strokeWidth="1.8" />
      {/* Red kimono with its collar and wide sleeves */}
      <path d="M44 58 q15 -6 30 0 l5 34 h-40 z" fill="#c2283b" />
      <path d="M44 58 q-13 8 -17 26 l13 5 l8 -14 z" fill="#a81f31" />
      <path d="M74 58 q13 8 16 28 l-13 4 l-7 -16 z" fill="#a81f31" />
      <path d="M52 56 l7 15 l8 -15" fill="#e9c7a8" />
      <path d="M51 56 l9 18 M68 56 l-10 21" stroke="#fff4ef" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M40 88 h38 v5 h-38 z" fill="#fff4ef" />
      {/* Hand on the hilt */}
      <circle cx="30" cy="86" r="5" fill="#e9c7a8" />
      {/* Head, bangs and the cross-shaped scar on the cheek */}
      <circle cx="59" cy="39" r="14.5" fill="#efcfb0" />
      <path d="M44 42 q-4 -23 15 -24 q19 0 16 24 q-1 -8 -6 -13 q-1 6 -5 9 q0 -6 -3 -9 q-3 7 -8 9 q1 -5 0 -8 q-6 4 -9 12 z" fill="#d23b24" />
      <path d="M45 38 q-4 10 -1 20 q4 -6 4 -14 z M74 38 q4 10 2 19 q-5 -5 -5 -13 z" fill="#d23b24" />
      <path d="M51.5 41.5 q2.5 -2 5 0 M62.5 41.5 q2.5 -2 5 0" stroke="#3a1a22" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M50 45.5 l5 4 M55 45 l-4.5 5" stroke="#b3202c" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M57.5 50 q2.5 1.8 5 0" stroke="#7a3a2c" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  )
  if (id === 'snake') return (
    <svg viewBox="0 0 120 140" className="h-full w-full" aria-hidden>
      <text x="60" y="34" textAnchor="middle" fontSize="34" fontWeight="900" fill="#ff4848" fontFamily="system-ui">!</text>
      {/* Head peeking out of the box, with a bandana */}
      <circle cx="60" cy="66" r="13" fill="#c9a27e" />
      <path d="M46 62 h28 v-6 h-28 z" fill="#3b4f6b" />
      <path d="M74 59 q14 -2 20 -10 M74 61 q12 6 22 2" stroke="#3b4f6b" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M53 66 h4 M63 66 h4" stroke="#1d1418" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M50 74 q10 6 20 0" stroke="#4a3727" strokeWidth="3" fill="none" />
      {/* Cardboard box */}
      <path d="M22 84 l38 -10 l38 10 v40 l-38 12 l-38 -12 z" fill="#b8925a" />
      <path d="M22 84 l38 12 l38 -12 M60 96 v40" stroke="#7a5a2e" strokeWidth="2.4" fill="none" />
      <path d="M30 104 l18 5 M30 110 l12 3" stroke="#7a5a2e" strokeWidth="2" />
      <circle cx="60" cy="70" r="56" stroke="#7dffa8" strokeOpacity="0.15" fill="none" />
    </svg>
  )
  return (
    <svg viewBox="0 0 120 140" className="h-full w-full" aria-hidden>
      {/* Hooded assassin with a red sash */}
      <path d="M60 24 l-16 22 q-4 18 4 26 l-12 62 h48 l-12 -62 q8 -8 4 -26 z" fill="#ece7dc" />
      <path d="M60 30 l-10 16 q0 12 10 16 q10 -4 10 -16 z" fill="#1a1a1c" />
      <path d="M48 56 l12 8 l12 -8" stroke="#bdb6a8" strokeWidth="2" fill="none" />
      <path d="M42 92 h36 v8 h-36 z" fill="#c8302b" />
      <path d="M78 98 l14 30" stroke="#9aa0a6" strokeWidth="3" strokeLinecap="round" />
      {/* Eagle above */}
      <path d="M98 14 c-6 -5 -13 -6 -20 -3 c6 1 10 4 14 7 c-4 0 -7 1 -9 3 c5 -1 9 -1 13 0 l2 3 l2 -3 c4 -1 8 -1 13 0 c-2 -2 -5 -3 -9 -3 c4 -3 8 -6 14 -7 c-7 -3 -14 -2 -20 3 z" fill="#e8e4da" />
    </svg>
  )
}

const CELEBRATION: Record<CharacterId, { title: string; text: (count: number) => string }> = {
  kenshin: { title: '¡Oro! ¡Lo lograste!', text: (count) => `¡${count} CVs, cada uno de un corte limpio! Este servidor se inclina ante tu espada. El cobro te espera en el dojo. ⚔️🌸` },
  snake: { title: 'MISIÓN CUMPLIDA ★', text: (count) => `${count} objetivos completados sin que nadie te detecte. Rango: leyenda. ¿Te hice esperar, eh? Extracción con el cobro asegurada. 📦` },
  ezio: { title: 'Sincronización 100%', text: (count) => `${count} CVs completados. La Hermandad celebra tu trabajo: ¡salto de fe hacia tu cobro! 🦅` },
  musgo: { title: '¡Bosque en flor!', text: (count) => `${count} CVs florecidos, uno por uno. Musgo prendió todos los faroles para acompañarte hasta tu cobro. 🏮🌼` },
}
const CONFETTI = ['#f6c945', '#ff4f7b', '#7dffa8', '#6fb6ff', '#ffffff', '#ff8a3d']

/** Full screen party when he completes the CVs of a payment: his character jumps, confetti falls and it congratulates him. */
export function TeamCelebration({ count, onClose }: { count: number; onClose: () => void }) {
  const [id] = useCheerCharacter()
  const look = CHARACTERS[id]
  const words = CELEBRATION[id]
  return (
    <div className={`fixed inset-0 z-[80] flex flex-col items-center justify-center overflow-hidden p-6 text-center text-white ${look.card}`} role="dialog" aria-modal="true" aria-label="¡Felicitaciones!">
      {look.overlay && <div className={`pointer-events-none absolute inset-0 ${look.overlay}`} />}
      {/* Confetti */}
      {Array.from({ length: 42 }, (_, index) => (
        <span key={index} aria-hidden className="pointer-events-none absolute top-[-5%] block h-3 w-2 animate-[confetti-fall_linear_infinite] rounded-sm motion-reduce:hidden"
          style={{ left: `${(index * 37) % 100}%`, background: CONFETTI[index % CONFETTI.length], animationDuration: `${2.6 + (index % 7) * 0.45}s`, animationDelay: `${(index % 11) * 0.25}s` }} />
      ))}
      <p className={`relative font-display text-3xl font-extrabold tracking-wide ${look.accent}`}>{words.title}</p>
      <div className="relative mt-4 h-64 w-48 animate-[cheer-bounce_1.1s_ease-in-out_infinite] motion-reduce:animate-none">{look.figure}</div>
      <p className={`relative mt-4 max-w-sm animate-[goal-in_0.6s_ease-out] rounded-3xl px-5 py-4 text-lg font-bold leading-snug shadow-2xl ${look.bubble}`}>{words.text(count)}</p>
      <p className="relative mt-3 text-sm text-white/80">¡Completaste los {count} CVs de este cobro! 🎉</p>
      <button type="button" onClick={onClose} className={`relative mt-6 rounded-full px-8 py-3 font-display text-base font-extrabold shadow-lg ${look.chip}`}>¡Gracias! 🙌</button>
    </div>
  )
}

/** The character he picked on the greeting (Kenshin until he picks one). Everything that uses it changes right away. */
export function useCheerCharacter() {
  const [saved, save] = useSaved(STORAGE_KEY, 'acv-character')
  const id: CharacterId = CHARACTER_IDS.find((item) => item === saved) ?? 'kenshin'
  return [id, save as (id: CharacterId) => void] as const
}

/** An urgent CV, in the style of his character: the alert over Snake's head, the hidden blade, Kenshin's duel. */
const URGENT_MARK: Record<CharacterId, { icon: string; label: string }> = {
  snake: { icon: '❗', label: '¡Alerta!' },
  ezio: { icon: '🗡️', label: 'Objetivo prioritario' },
  kenshin: { icon: '⚔️', label: 'Duelo de hoy' },
  musgo: { icon: '🏮', label: 'Farol rojo' },
}
export function UrgentMark({ compact = false, short = false }: { compact?: boolean; short?: boolean }) {
  const [id] = useCheerCharacter()
  const mark = URGENT_MARK[id]
  // Snake's "!" pops up when it appears, like when a guard spots him.
  const pop = id === 'snake' ? ' inline-block animate-[alert-pop_0.7s_ease-out_2]' : ''
  if (compact) return <span role="img" aria-label={`Urgente: ${mark.label}`} className={`shrink-0 self-center text-sm leading-none${pop}`}>{mark.icon}</span>
  return <span title={mark.label} className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#d6342c] px-2 py-px font-display text-[11px] font-bold text-white"><span aria-hidden className={pop}>{mark.icon}</span>{short ? 'Urgente' : `Urgente · ${mark.label}`}</span>
}

/** What his character says each time he finishes a CV (written here, in each one's style): a friendly "threat" about the next one, for a laugh. */
const DONE_LINES: Record<CharacterId, string[]> = {
  kenshin: [
    'Impecable. Pero si el próximo se atrasa, te toca lavar toda la ropa del dojo. 🧺',
    'Un corte limpio. Un atraso y esta noche cocina Kaoru… y te lo comés todo. 🍚',
    '¿Oro? ¿Ya está? Atrasate con el próximo y Sanosuke anota sus almuerzos a tu cuenta. 🐟',
    'Este servidor juró no volver a pelear… pero de los atrasos no dijo nada. ⚔️',
    'Bien hecho. Si el siguiente se demora, barrés los pétalos del patio. De a uno. 🌸',
  ],
  snake: [
    'Misión cumplida. Pero si el próximo llega tarde, el ❗ va a aparecer arriba de TU cabeza.',
    'Buen trabajo. Un atraso y Otacon te esconde todas las raciones. 📦',
    'Rango Big Boss… por ahora. Un CV tarde y bajás directo a rango Gallina. 🐔',
    '📡 Codec: Excelente. Si el próximo se demora, te mando a patrullar todo el día adentro de una caja de cartón.',
    'Objetivo asegurado. Ocelot ya está girando los revólveres esperando que te atrases. 🔫',
  ],
  ezio: [
    'Objetivo cumplido. Si el próximo se atrasa, te tiro del salto de fe… y sin el carro de heno abajo. 🍂',
    'Sincronización 100%. Bajá de ahí y te desincronizo yo, hermano. 🦅',
    'Bien hecho. Un CV tarde y la hoja oculta va a querer tener una charlita con vos. 🗡️',
    'La Hermandad está orgullosa. Los Templarios te miran: no les des el gusto de un atraso.',
    'Otro objetivo menos. Si el próximo no sale a tiempo, te toca subir a todas las atalayas de Florencia. A pie. 🦅',
  ],
  musgo: [
    'Floreció. Si el próximo se atrasa, te toca peinar el musgo de todas las piedras. 🪨',
    'Qué lindo quedó. Un atraso y esta noche dormís con las ranas, que cantan fuerte. 🐸',
    'Cosecha perfecta. Si el siguiente se demora, le contás vos a los caracoles que son más rápidos. 🐌',
    'Muy bien. Un CV tarde y te escondo las galletitas adentro del hongo. 🍄',
    'Otro brote arriba. Atrasate y barrés las hojas del bosque. Todas. 🍂',
  ],
}

const BURST: Record<CharacterId, string> = { snake: '★', ezio: '🍂', kenshin: '🌸', musgo: '🌼' }

/** What his character asks when he is about to report a mistake in a text, and what it says once it was sent. */
const REPORT_LINES: Record<CharacterId, { ask: string; sent: string[] }> = {
  kenshin: { ask: '¿Oro? ¿Algo no está bien en este texto? Contale a Vale y sigan el camino.', sent: ['Buen ojo. Ni un espadachín lo hubiera visto tan rápido. 🌸', 'Reportado de un solo corte. Este servidor confía en tu vista. ⚔️'] },
  snake: { ask: '📡 Codec abierto. Describí la anomalía, la base escucha.', sent: ['❗ Anomalía transmitida. Buen trabajo de reconocimiento. 📡', 'Codec: la base recibió el reporte. Seguí en silencio. 📦'] },
  ezio: { ask: 'La vista de águila encontró algo. ¿Qué viste, hermano?', sent: ['Nada se le escapa a tu vista de águila. La Hermandad ya está avisada. 🦅', 'Paloma mensajera en camino. Buen ojo, hermano. 🕊️'] },
  musgo: { ask: 'Se me movió el farol. ¿Qué viste raro en este texto?', sent: ['Las luciérnagas ya le llevan el aviso a Vale. Gracias por mirar tan bien. ✨', 'Raíz torcida encontrada. Vale la endereza. 🌱'] },
}

/** On top of the report form: his character asking what he found. */
export function ReportAsk() {
  const [id] = useCheerCharacter()
  const look = CHARACTERS[id]
  return (
    <div className={`relative flex items-end gap-2 overflow-hidden pl-4 pr-14 pt-3 text-white ${look.card}`}>
      {look.overlay && <div className={`pointer-events-none absolute inset-0 ${look.overlay}`} />}
      <div className="relative h-24 w-[4.5rem] shrink-0">{look.figure}</div>
      <p className={`relative mb-5 flex-1 animate-[goal-in_0.5s_ease-out] rounded-2xl rounded-bl-sm px-3 py-2.5 text-sm font-bold leading-snug ${look.bubble}`}>{REPORT_LINES[id].ask}</p>
    </div>
  )
}

/** The message when he finishes a CV (or reports a mistake): his character's colors, a phrase of its own and how it went (his time, the next one). */
export function FinishCheer({ text, moment = 'done' }: { text: string; moment?: 'done' | 'report' }) {
  const [id] = useCheerCharacter()
  const look = CHARACTERS[id]
  const [pick] = useState(() => Math.floor(Math.random() * 1000))
  const lines = moment === 'report' ? REPORT_LINES[id].sent : DONE_LINES[id]
  return (
    <div role="status" className={`fixed inset-x-4 top-[calc(1rem+env(safe-area-inset-top))] z-[60] mx-auto flex max-w-md animate-[goal-in_0.5s_ease-out] items-center gap-3 overflow-hidden rounded-3xl p-3 text-white shadow-2xl ${look.card}`}>
      {look.overlay && <div className={`pointer-events-none absolute inset-0 ${look.overlay}`} />}
      {/* A short burst: leaves of the leap of faith, stage sparkles or mission stars. */}
      {Array.from({ length: 7 }, (_, index) => (
        <span key={index} aria-hidden className="pointer-events-none absolute top-0 animate-[leaf-fall_1.8s_ease-in_forwards] text-base opacity-0 motion-reduce:hidden"
          style={{ left: `${8 + index * 13}%`, animationDelay: `${(index % 4) * 0.18}s` }}>{BURST[id]}</span>
      ))}
      <div className="relative h-20 w-14 shrink-0">{look.figure}</div>
      <div className="relative min-w-0 flex-1">
        <p className={`rounded-2xl rounded-bl-sm px-3 py-2 text-sm font-bold leading-snug ${look.bubble}`}>{lines[pick % lines.length]}</p>
        <p className="mt-1.5 text-xs font-semibold leading-snug text-white/85">{text}</p>
      </div>
    </div>
  )
}

/** Once per device, the first time he opens the panel after a change: what's new. Change NEWS_KEY for the next news. */
const NEWS_KEY = 'acv-news-musgo'
export function PanelNews() {
  const [open, setOpen] = useState(false)
  useEffect(() => { try { if (!localStorage.getItem(NEWS_KEY)) setOpen(true) } catch { /* private mode */ } }, [])
  const [id] = useCheerCharacter()
  if (!open) return null
  const look = CHARACTERS[id]
  function close() { setOpen(false); try { localStorage.setItem(NEWS_KEY, '1') } catch { /* private mode */ } }
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Novedades del panel">
      <div className={`relative max-h-full w-full max-w-sm animate-[goal-in_0.5s_ease-out] overflow-y-auto rounded-3xl p-5 text-center text-white shadow-2xl ${look.card}`}>
        <p className={`font-display text-xs font-extrabold uppercase tracking-[0.25em] ${look.accent}`}>Novedades del panel</p>
        <p className="mt-1 font-display text-2xl font-extrabold">Tu panel, renovado y con Musgo</p>
        <div className="mx-auto mt-2 h-32 w-28 animate-[cheer-bounce_1.6s_ease-in-out_infinite] motion-reduce:animate-none">{look.figure}</div>
        <ul className={`mt-3 space-y-2 rounded-2xl px-4 py-3 text-left text-sm font-semibold leading-snug ${look.bubble}`}>
          <li>🏯 Cada personaje tiene su propio paisaje y sus colores. Se cambia arriba, en el saludo.</li>
          <li>🌿 Se suma <b>Musgo</b>, el guardián del bosque.</li>
          <li>🍃 El fondo se mueve con el dedo. Si te distrae, lo frenás con el botón de pausa.</li>
          <li>🌙 Con el modo oscuro, el paisaje se hace de noche.</li>
          <li>⚠️ ¿Un error en un CV? Usá <b>Reportar error</b>: le llega a Vale.</li>
          <li>💰 Tus pagos y adelantos, separados y con su total.</li>
        </ul>
        <button type="button" onClick={close} className={`mt-4 w-full rounded-xl px-6 py-3 font-display text-base font-extrabold shadow-lg ${look.chip}`}>¡Vamos!</button>
      </div>
    </div>
  )
}
