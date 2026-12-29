// What armadodecv.com/datos says and asks. The original is here; Vale changes it in Panel → Formulario, which keeps a
// draft and what is published (table form_versions).
import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import { LINKEDIN_PACKS, PACKS_WITH_LETTER } from './team'

/** The packs a question can be for (their names are in FORM_PACKS). */
export const ASKED_PACKS = ['cv-primer-empleo', 'cv-simple', 'cv-medium', 'cv-premium', 'linkedin']
export const FIRST_JOB_PACK = 'cv-primer-empleo'

/** What the order needs: its packs, and if they bring a CV and the modern design (the only one with a photo). */
export type FormNeeds = { packs: string[]; cv: boolean; modern: boolean }

export type SectionId = 'contacto' | 'perfil' | 'experiencia' | 'pack'
type OriginalId = 'full_name' | 'phone' | 'email' | 'city' | 'target' | 'about' | 'experience' | 'education' | 'courses' | 'languages' | 'tools' | 'strengths' | 'style' | 'letter_for' | 'linkedin_url' | 'linkedin_goal' | 'extra'
/** The questions Vale adds are "own_…". */
export type QuestionId = OriginalId | `own_${string}`

export type Question = {
  id: QuestionId
  section: SectionId
  label: string
  help?: string
  placeholder?: string
  /** Short answers go on one line; the rest are boxes. */
  short?: boolean
  inputMode?: 'tel' | 'email' | 'url'
  required?: boolean
  /** The packs that get it; without a list, all of them. */
  packs?: string[]
  /** Taken out of the form (what was already answered is still read in the panel). */
  hidden?: boolean
}

export type BlockId = 'inicio' | 'bienvenida' | 'condiciones' | 'cv' | SectionId | 'foto' | 'comprobante'
export type Block = { title: string; text: string }

export type FormSetup = {
  blocks: Record<BlockId, Block>
  /** What each pack says on the first screen; the names are the ones of the products. */
  packs: Record<string, string>
  questions: Question[]
}

export const SECTIONS: SectionId[] = ['contacto', 'perfil', 'experiencia', 'pack']
/** Always asked: the panel matches the data with the order by these. */
export const LOCKED: QuestionId[] = ['full_name', 'phone']
export const isOwn = (id: QuestionId) => id.startsWith('own_')

export const ORIGINAL: FormSetup = {
  blocks: {
    inicio: { title: 'Tus datos para el CV', text: 'Completá tus datos y subí tu CV actual, si tenés. Te lleva unos 10 minutos y con eso ya puedo empezar.' },
    bienvenida: { title: '¡Hola!', text: 'Estos son los datos que necesito para armar tu pedido. Te lleva unos 10 minutos: contame con detalle, que después yo elijo qué va y cómo se escribe. Lo que escribas queda guardado en este celu, y podés tocar "Guardar y seguir después" para terminarlo en otro momento.' },
    // One point per line. What was on screen is kept with each acceptance (termsText).
    condiciones: {
      title: 'Antes de empezar',
      text: [
        'El trabajo empieza con el pago total y todos tus datos completos.',
        'La demora es de 3 a 4 días hábiles. Si contratás después de las 17 hs, empiezo el día hábil siguiente por la tarde.',
        'Atiendo de lunes a viernes de 8 a 18 hs. Cuanto antes me respondas, antes lo tenés.',
        'Es 1 pack por persona y por rubro.',
        'Te paso el boceto para que lo revisemos juntos. Desde la entrega tenés 24 hs para pedir cambios sin costo; después, cada cambio sale $5.000.',
        '¿Lo necesitás dentro de las 24 hs hábiles? Tiene un extra de $15.000 y se avisa antes de empezar.',
      ].join('\n'),
    },
    cv: { title: '¿Tenés un CV actual?', text: 'Subilo para que lo evalúe: PDF, Word o fotos. Si no tenés, no pasa nada, completá las preguntas de abajo.' },
    contacto: { title: 'Tus datos de contacto', text: 'Para armar tu pedido y escribirte.' },
    perfil: { title: 'Qué buscás', text: 'Con esto armo tu perfil y elijo las palabras clave que buscan las empresas.' },
    experiencia: { title: 'Tu recorrido', text: 'Contame todo con detalle: después yo elijo qué va y cómo se escribe. Si me pasás un CV que ya tengas, completá solo lo que no esté ahí o lo que cambió.' },
    pack: { title: 'Para tu pack', text: '' },
    foto: { title: 'Foto para el CV (opcional)', text: 'De frente, con buena luz, fondo liso y ropa como para una entrevista. Si no querés foto en el CV, contámelo arriba.' },
    comprobante: { title: '¿Ya pagaste? (opcional)', text: 'Subí el comprobante de la transferencia. Si ya me lo mandaste por el chat, no hace falta.' },
  },
  packs: {
    'cv-primer-empleo': 'Tu primer CV',
    'cv-simple': 'CV moderno + CV ATS',
    'cv-medium': 'CV moderno + CV ATS + carta de presentación',
    'cv-premium': 'CV moderno + CV ATS + carta + perfil de LinkedIn',
    linkedin: 'Solo tu perfil de LinkedIn',
    'no-se': 'Dejame tus datos y lo vemos por mensaje',
  },
  questions: [
    { id: 'full_name', section: 'contacto', label: 'Nombre y apellido', short: true, required: true },
    { id: 'phone', section: 'contacto', label: 'Teléfono', short: true, inputMode: 'tel', required: true },
    { id: 'email', section: 'contacto', label: 'Email', short: true, inputMode: 'email', required: true },
    { id: 'city', section: 'contacto', label: 'Localidad', placeholder: 'Ej.: San Martín, Buenos Aires', short: true, required: true },
    { id: 'target', section: 'perfil', label: '¿A qué puesto o rubro apuntás?', help: 'Si apuntás a un público en particular o es general. Ej.: IT, abogacía, comunicación, cadenas de comida, primer empleo. Si tenés un aviso que te interesa, pegá el link.', required: true },
    { id: 'about', section: 'perfil', label: 'Una breve descripción sobre vos', help: 'Cómo sos trabajando, qué te gusta hacer y qué te diferencia.' },
    { id: 'strengths', section: 'perfil', label: 'Tus fortalezas', help: '¿Por qué alguien debería contratarte?' },
    { id: 'experience', section: 'experiencia', label: 'Experiencia laboral', help: 'Por cada trabajo: empresa, puesto, desde y hasta (mes y año), qué hacías y algún logro. Valen también changas, trabajos por tu cuenta, pasantías y voluntariado.', placeholder: 'Ej.: Supermercado Día · Cajera · mar 2022 a hoy · Cobro, cierre de caja, atención al cliente. Me eligieron para capacitar a las chicas nuevas.' },
    { id: 'education', section: 'experiencia', label: 'Estudios', help: 'Secundario, terciario, universidad: institución, título y años (o en qué año vas).', required: true },
    { id: 'courses', section: 'experiencia', label: 'Cursos y certificaciones', help: 'Nombre del curso, dónde lo hiciste y el año.' },
    { id: 'languages', section: 'experiencia', label: 'Idiomas', help: 'Y tu nivel: básico, intermedio, avanzado o nativo.' },
    { id: 'tools', section: 'experiencia', label: 'Herramientas informáticas', help: 'Excel, Word, sistemas de gestión, programas de diseño, redes sociales… y qué tan bien los manejás.' },
    { id: 'style', section: 'pack', packs: ['cv-simple', 'cv-medium', 'cv-premium'], label: 'CV moderno: ¿hay colores que te gusten?', help: 'Si no tenés preferencia, elijo yo los que van con tu rubro.', short: true },
    { id: 'letter_for', section: 'pack', packs: PACKS_WITH_LETTER, label: 'Carta de presentación: ¿para quién es?', help: 'Si es para una empresa o búsqueda puntual, contame cuál (o pegá el aviso). Si no, la armo general para tu rubro.' },
    { id: 'linkedin_url', section: 'pack', packs: LINKEDIN_PACKS, label: 'Link de tu perfil de LinkedIn (si ya tenés)', short: true, inputMode: 'url', placeholder: 'linkedin.com/in/…' },
    { id: 'linkedin_goal', section: 'pack', packs: LINKEDIN_PACKS, label: 'LinkedIn: ¿qué te gustaría que te ofrezcan los reclutadores?', help: 'Puestos, modalidad (presencial, híbrido, remoto) y zona.' },
    { id: 'extra', section: 'pack', label: '¿Algo más que quieras contarme?', help: 'Lo que no entró arriba: licencia de conducir, disponibilidad horaria…' },
  ],
}

/** The same question always written the same way, so two versions can be compared. */
function tidy(question: Question, original?: Question): Question {
  const base = original ?? question
  const locked = LOCKED.includes(question.id)
  // Always the whole list: a version saved before there were packs per question takes the original's.
  const packs = locked ? ASKED_PACKS : question.packs ?? original?.packs ?? ASKED_PACKS
  return {
    id: question.id,
    section: base.section,
    label: question.label || original?.label || '',
    help: question.help || undefined,
    placeholder: question.placeholder || undefined,
    short: base.short || undefined,
    inputMode: base.inputMode,
    required: locked || question.required || undefined,
    packs: ASKED_PACKS.filter((pack) => packs.includes(pack)),
    hidden: (!locked && question.hidden) || undefined,
  }
}

/** A saved version, complete: what it doesn't have (or is new since then) comes from the original. */
export function readSetup(saved: Partial<FormSetup> | null | undefined): FormSetup {
  const originals = new Map(ORIGINAL.questions.map((question) => [question.id, question]))
  const kept = (saved?.questions ?? []).filter((question) => originals.has(question.id) || isOwn(question.id))
  const questions = [...kept, ...ORIGINAL.questions.filter((question) => !kept.some((row) => row.id === question.id))]
  return {
    blocks: Object.fromEntries(Object.entries(ORIGINAL.blocks).map(([id, block]) => {
      const own = saved?.blocks?.[id as BlockId]
      return [id, { title: own?.title || block.title, text: own?.text ?? block.text }]
    })) as FormSetup['blocks'],
    packs: Object.fromEntries(Object.entries(ORIGINAL.packs).map(([id, text]) => [id, saved?.packs?.[id] ?? text])),
    questions: SECTIONS.flatMap((section) => questions.map((question) => tidy(question, originals.get(question.id))).filter((question) => question.section === section)),
  }
}

/** The points of a text, one per line. */
export const pointsOf = (text: string) => text.split('\n').map((line) => line.replace(/^\s*[-•·*]\s*/, '').trim()).filter(Boolean)

/** What they accept when they tick the box, as it was on their screen. */
export function termsText(setup: FormSetup) {
  const { title, text } = setup.blocks.condiciones
  const points = pointsOf(text)
  return [...(points.length ? [title, ...points.map((point) => `- ${point}`)] : []), 'Términos y condiciones de armadodecv.com/terminos'].join('\n')
}

export const sameSetup = (a: FormSetup, b: FormSetup) => JSON.stringify(readSetup(a)) === JSON.stringify(readSetup(b))

/** What customers see right now. If it can't be read, the original: the form always works. */
export async function publishedSetup(): Promise<FormSetup> {
  const { data } = await supabase.from('form_versions').select('content').eq('id', 'publicado').maybeSingle()
  return readSetup((data as { content: Partial<FormSetup> } | null)?.content)
}

/** The published form, or null while it loads. */
export function usePublishedSetup() {
  const [setup, setSetup] = useState<FormSetup | null>(null)
  useEffect(() => { publishedSetup().then(setSetup, () => setSetup(ORIGINAL)) }, [])
  return setup
}
