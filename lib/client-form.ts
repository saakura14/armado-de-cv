// "Tus datos para el CV" (armadodecv.com/datos/<token>): the questions of Vale's old Google form, shared by the
// customer's page and the panel, and the text that goes to "Textos con Claude".
import { SITE_URL } from './catalog'
import { publishedSetup, type FormNeeds, type FormSetup, type Question, type QuestionId } from './form-setup'
import { supabase } from './supabase'
import { ATS_ONLY_PACKS, LINKEDIN_PACKS, PACKS_WITH_LETTER, TEAM_PACKS } from './team'

export type Answers = Partial<Record<QuestionId, string>> & { first_job?: boolean }

export type ClientForm = {
  token: string
  answers: Answers
  files: string[]
  photo: string | null
  /** The payment receipt, when they came from the fixed link (armadodecv.com/datos). */
  receipt?: string | null
  /** When they accepted the conditions of the service, and the text they had on screen. */
  terms_at?: string | null
  terms_text?: string | null
  submitted_at: string | null
  seen_at?: string | null
  updated_at?: string | null
}

export function formNeeds(productIds: string[]): FormNeeds {
  const cvPacks = productIds.filter((id) => TEAM_PACKS.includes(id))
  return {
    cv: cvPacks.length > 0,
    modern: cvPacks.some((id) => !ATS_ONLY_PACKS.includes(id)),
    letter: productIds.some((id) => PACKS_WITH_LETTER.includes(id)),
    linkedin: productIds.some((id) => LINKEDIN_PACKS.includes(id)),
  }
}

/** What they can pick on the fixed link (client_form_start only takes these ids; "no-se" is a form without a pack). What each one says is in lib/form-setup.ts. */
export const FORM_PACKS = [
  { id: 'cv-primer-empleo', name: 'Pack Primer Empleo' },
  { id: 'cv-simple', name: 'Pack Simple' },
  { id: 'cv-medium', name: 'Pack Medium' },
  { id: 'cv-premium', name: 'Pack Premium' },
  { id: 'linkedin', name: 'Perfil de LinkedIn' },
  { id: 'no-se', name: 'Todavía no sé' },
]

/** The form started from the fixed link on this device, to go on with it later. */
export const LAST_FORM_KEY = 'datos-cv-empezado'

/** A form of the fixed link: without a pack yet, the usual CV questions. */
export const looseNeeds = (pack: string | null | undefined): FormNeeds => (pack ? formNeeds([pack]) : { cv: true, modern: true, letter: false, linkedin: false })

/** Orders that get the form: the ones Vale writes texts for (CV packs and the LinkedIn profile). */
export const takesForm = (productIds: string[]) => {
  const needs = formNeeds(productIds)
  return needs.cv || needs.linkedin
}

/** What is asked for these needs. */
export const questionsFor = (needs: FormNeeds, setup: FormSetup) => setup.questions.filter((question) => !question.hidden && (!question.when || needs[question.when]))

/** What they answered, to read it: also the questions that were taken out of the form later. */
export const answeredQuestions = (answers: Answers, needs: FormNeeds, setup: FormSetup) =>
  setup.questions.filter((question) => (!question.when || needs[question.when]) && filled(answers[question.id]))

const filled = (value: string | undefined) => Boolean(value?.trim())

/** What still has to be answered before sending (experience can be skipped by a first job). */
export function missingAnswers(answers: Answers, needs: FormNeeds, setup: FormSetup): Question[] {
  return questionsFor(needs, setup).filter((question) => question.id === 'experience'
    // Somebody looking for their first job has none to tell.
    ? needs.cv && !answers.first_job && !filled(answers.experience)
    : question.required && !filled(answers[question.id]))
}

/** The answers as Claude and Vale read them: one block per question, in the form's order. */
export function formatAnswers(answers: Answers, needs: FormNeeds, setup: FormSetup): string {
  const blocks = setup.questions.filter((question) => !question.when || needs[question.when]).flatMap((question) => {
    if (question.id === 'target') return []
    const value = answers[question.id]?.trim() ?? ''
    const text = question.id === 'experience' && answers.first_job ? [value, 'Busca su primer empleo (sin experiencia laboral formal).'].filter(Boolean).join('\n') : value
    return text ? [`${question.label.replace(/\s*\(si ya tenés\)$/, '')}:\n${text}`] : []
  })
  return blocks.length ? `RESPUESTAS DEL FORMULARIO DEL CLIENTE\n\n${blocks.join('\n\n')}` : ''
}

/** "Puesto objetivo y lo que pidió el cliente" in Textos con Claude. */
export function formTarget(answers: Answers): string {
  return [
    filled(answers.target) ? answers.target!.trim() : '',
    filled(answers.letter_for) ? `Carta: ${answers.letter_for!.trim()}` : '',
    filled(answers.linkedin_goal) ? `LinkedIn: ${answers.linkedin_goal!.trim()}` : '',
  ].filter(Boolean).join('\n')
}

export const hasContent = (form: Pick<ClientForm, 'answers' | 'files' | 'photo'> | null | undefined) =>
  Boolean(form && (Object.values(form.answers ?? {}).some((value) => typeof value === 'string' ? value.trim() : value) || form.files.length || form.photo))

/** Sent and not opened by Vale since (a new submission after she looked counts again). */
export const unseenForm = (form: Pick<ClientForm, 'submitted_at' | 'seen_at'> | null | undefined) =>
  Boolean(form?.submitted_at && (!form.seen_at || form.seen_at < form.submitted_at))

/** The one link for everybody, without an order (short, to paste in any chat). */
export const FIXED_FORM_URL = 'https://armadodecv.com/datos'

export const clientFormUrl = (token: string) => `${SITE_URL}/datos/${token}`

/** PostgREST returns a one-to-one embed as an object (or a list on older relations): either way, one form or none. */
export const oneForm = <T>(value: T | T[] | null | undefined): T | null => (Array.isArray(value) ? value[0] ?? null : value ?? null)

/** "forms/<token>/1731…-mi_cv.pdf" → "mi_cv.pdf". */
export const formFileLabel = (path: string) => path.split('/').pop()!.replace(/^\d+-/, '')

/** Accepted on the form: the CV (PDF, Word or photos) and the photo for the CV. */
export const FORM_CV_ACCEPT = '.pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/*'
export const FORM_MAX_BYTES = 15 * 1024 * 1024

/**
 * The customer's form as material for "Textos con Claude" (CV and LinkedIn): the answers as text, the target job and
 * the CV they uploaded. null when they haven't written anything yet. The photo stays out (it is for the design).
 */
export async function formMaterial(orderId: string, productIds: string[]): Promise<{ source: string; target: string; files: string[] } | null> {
  const [{ data }, setup] = await Promise.all([supabase.from('client_forms').select('answers, files').eq('order_id', orderId).maybeSingle(), publishedSetup()])
  const form = data as Pick<ClientForm, 'answers' | 'files'> | null
  if (!form) return null
  const source = formatAnswers(form.answers ?? {}, formNeeds(productIds), setup)
  const files = form.files ?? []
  return source || files.length ? { source, target: formTarget(form.answers ?? {}), files } : null
}
