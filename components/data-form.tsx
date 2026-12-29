'use client'

import { ArrowRight, Check, Loader2, ShieldCheck, X, type LucideIcon } from 'lucide-react'
import { WhatsAppIcon } from '@/components/whatsapp-icon'
import { whatsappUrl } from '@/lib/catalog'
import { FORM_PACKS, formFileLabel, questionsFor, type Answers } from '@/lib/client-form'
import { SECTIONS, pointsOf, type BlockId, type FormNeeds, type FormSetup, type Question, type QuestionId } from '@/lib/form-setup'

/*
 * What the customer sees on armadodecv.com/datos. The pages (app/datos) and the preview of Panel → Formulario draw it
 * with these same pieces. `data-block` marks each part, for the preview to go to the one being edited.
 */

export const formCard = 'rounded-[28px] bg-white p-6 shadow-[0_22px_44px_-30px_rgba(67,32,44,0.55)] sm:p-8'
const input = 'mt-1.5 w-full rounded-xl border border-line bg-white px-3 py-3 text-base font-normal outline-none focus:border-rosa'

export function PrivacyNote({ className = '' }: { className?: string }) {
  return <p className={`flex items-center justify-center gap-1.5 text-center text-xs text-piedra ${className}`}><ShieldCheck className="h-4 w-4 shrink-0" />Tus datos y archivos los uso solo para armar tu pedido.</p>
}

/** First screen of the fixed link: which pack they chose. */
export function PackPicker({ setup, busy = null, error = '', unsent = false, onStart, onResume }: { setup: FormSetup; busy?: string | null; error?: string; unsent?: boolean; onStart?: (pack: string) => void; onResume?: () => void }) {
  const { title, text } = setup.blocks.inicio
  return (
    <div data-block="inicio" className="mx-auto max-w-2xl space-y-5">
      <div className="rounded-[28px] bg-ciruela p-6 text-white sm:p-8">
        <h1 className="font-script text-5xl leading-none text-petalo">{title}</h1>
        {text && <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-white/85">{text}</p>}
      </div>

      {unsent && (
        <button type="button" onClick={onResume} className="flex w-full items-center justify-between gap-3 rounded-[28px] border border-rosa/40 bg-white p-5 text-left sm:px-8">
          <span><span className="block font-display text-base font-bold text-ciruela">Seguir con el que empezaste</span><span className="block text-sm text-piedra">Tenés un formulario guardado en este dispositivo.</span></span>
          <ArrowRight className="h-5 w-5 shrink-0 text-rosa" />
        </button>
      )}

      <div className={formCard}>
        <h2 className="font-display text-lg font-bold text-ciruela">¿Qué pack elegiste?</h2>
        <p className="mt-1 text-sm text-piedra">Según el pack, te pido solo lo que hace falta.</p>
        <ul className="mt-4 space-y-2">
          {FORM_PACKS.map((pack) => (
            <li key={pack.id}>
              <button type="button" onClick={() => onStart?.(pack.id)} disabled={busy !== null} className="flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border border-line px-4 py-3 text-left transition-colors hover:border-rosa hover:bg-petalo-wash disabled:opacity-60">
                <span><span className="block font-display text-sm font-bold text-ciruela">{pack.name}</span><span className="block text-xs text-piedra">{setup.packs[pack.id]}</span></span>
                {busy === pack.id ? <Loader2 className="h-5 w-5 shrink-0 animate-spin text-rosa" /> : <ArrowRight className="h-5 w-5 shrink-0 text-rosa" />}
              </button>
            </li>
          ))}
        </ul>
        {error && <p role="alert" className="mt-4 rounded-xl bg-petalo-wash px-3 py-2 text-sm font-semibold text-rosa-deep">{error}</p>}
        <PrivacyNote className="mt-5" />
      </div>

      <p className="text-center text-sm text-piedra">¿Alguna duda? <a href={whatsappUrl('¡Hola! Tengo una duda con el formulario de datos.')} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-rosa-deep hover:underline"><WhatsAppIcon className="h-4 w-4 text-whatsapp" />Escribime por WhatsApp</a></p>
    </div>
  )
}

/** The files already uploaded and the button to upload (one, or as many as they want). */
export function UploadSlot({ icon: Icon, button: ButtonIcon = Icon, files, label, accept, multiple = false, uploading = false, disabled = false, onPick, onRemove }: {
  icon: LucideIcon; button?: LucideIcon; files: string[]; label: string; accept?: string; multiple?: boolean; uploading?: boolean; disabled?: boolean
  onPick?: (list: FileList | null) => void; onRemove?: (path: string) => void
}) {
  return (
    <>
      {files.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {files.map((path) => (
            <li key={path} className="flex items-center justify-between gap-2 rounded-xl bg-papel/70 px-3 py-2 text-sm">
              <span className="flex min-w-0 items-center gap-1.5"><Icon className="h-4 w-4 shrink-0 text-rosa" /><span className="truncate">{formFileLabel(path)}</span></span>
              <button type="button" onClick={() => onRemove?.(path)} className="rounded-full p-1 text-piedra hover:bg-white" aria-label={`Quitar ${formFileLabel(path)}`}><X className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
      )}
      {(multiple || !files.length) && (
        <label className={`mt-3 inline-flex min-h-11 items-center gap-2 rounded-full border border-rosa/40 px-5 font-display text-sm font-bold text-rosa-deep hover:bg-petalo-wash ${disabled ? 'pointer-events-none opacity-60' : 'cursor-pointer'}`}>
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ButtonIcon className="h-4 w-4" />}{uploading ? 'Subiendo…' : files.length ? 'Subir otro archivo' : label}
          <input type="file" multiple={multiple} accept={accept} className="sr-only" onChange={(event) => { onPick?.(event.target.files); event.target.value = '' }} />
        </label>
      )}
    </>
  )
}

function QuestionField({ question, value, invalid, onChange }: { question: Question; value: string; invalid: boolean; onChange: (value: string) => void }) {
  const shared = { value, placeholder: question.placeholder, 'aria-invalid': invalid, className: `${input} ${invalid ? 'border-rosa' : ''}` }
  return (
    <label className="block text-sm font-semibold text-ciruela">
      {question.label}{question.required && <span className="text-rosa"> *</span>}
      {question.help && <span className="mt-0.5 block whitespace-pre-line text-xs font-normal leading-relaxed text-piedra">{question.help}</span>}
      {question.short
        ? <input {...shared} onChange={(event) => onChange(event.target.value)} type={question.inputMode === 'email' ? 'email' : question.inputMode === 'tel' ? 'tel' : 'text'} inputMode={question.inputMode} maxLength={200} />
        : <textarea {...shared} onChange={(event) => onChange(event.target.value)} rows={question.id === 'experience' ? 8 : 4} maxLength={6000} />}
    </label>
  )
}

/** Title and text of a part of the form. */
function BlockHeading({ setup, id, small = false }: { setup: FormSetup; id: BlockId; small?: boolean }) {
  const { title, text } = setup.blocks[id]
  return (
    <>
      <p className={small ? 'text-sm font-semibold text-ciruela' : 'font-display text-lg font-bold text-ciruela'}>{title}</p>
      {text && <p className={`whitespace-pre-line text-piedra ${small ? 'mt-0.5 text-xs leading-relaxed' : 'mt-1 text-sm'}`}>{text}</p>}
    </>
  )
}

/** The box to accept the conditions, before sending. */
export function TermsCheck({ setup, checked = false, invalid = false, onChange }: { setup: FormSetup; checked?: boolean; invalid?: boolean; onChange?: (checked: boolean) => void }) {
  const { title, text } = setup.blocks.condiciones
  return (
    <label className={`flex cursor-pointer items-start gap-3 rounded-2xl border px-4 py-3 text-sm leading-relaxed text-ink ${invalid ? 'border-rosa bg-petalo-wash' : 'border-line'}`}>
      <input type="checkbox" checked={checked} onChange={(event) => onChange?.(event.target.checked)} aria-invalid={invalid} className="mt-1 h-4 w-4 shrink-0 accent-rosa" />
      <span>Leí y acepto {pointsOf(text).length > 0 && <>las condiciones de &quot;{title}&quot; y </>}los <a href="/terminos" target="_blank" className="font-semibold text-rosa-deep underline">términos del servicio</a>.<span className="text-rosa"> *</span></span>
    </label>
  )
}

/** The form itself: greeting, conditions, CV they already have, questions by section, photo and receipt. */
export function DataForm({ setup, needs, eyebrow, firstName, answers, missing = [], loose, uploads, onAnswer, onFirstJob }: {
  setup: FormSetup
  needs: FormNeeds
  eyebrow: string
  firstName: string
  answers: Answers
  /** To mark what they left without answering. */
  missing?: QuestionId[]
  /** From the fixed link: Vale doesn't have the order yet, so the receipt tells her it is paid. */
  loose: boolean
  uploads: { cv: React.ReactNode; photo: React.ReactNode; receipt: React.ReactNode }
  onAnswer?: (id: QuestionId, value: string) => void
  onFirstJob?: (value: boolean) => void
}) {
  const questions = questionsFor(needs, setup)
  const conditions = pointsOf(setup.blocks.condiciones.text)
  return (
    <>
      <div data-block="bienvenida" className="rounded-[28px] bg-ciruela p-6 text-white sm:p-8">
        <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-white/70">{eyebrow}</p>
        <p className="mt-2 font-script text-5xl leading-none text-petalo">{firstName ? `¡Hola, ${firstName}!` : '¡Hola!'}</p>
        {setup.blocks.bienvenida.text && <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-white/85">{setup.blocks.bienvenida.text}</p>}
      </div>

      {conditions.length > 0 && (
        <div data-block="condiciones" className={formCard}>
          <p className="font-display text-lg font-bold text-ciruela">{setup.blocks.condiciones.title}</p>
          <ul className="mt-3 space-y-2">
            {conditions.map((point, index) => <li key={index} className="flex gap-2.5 text-sm leading-relaxed text-ink"><Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-rosa" /><span>{point}</span></li>)}
          </ul>
        </div>
      )}

      {/* The base CV first: with it, many answers can be short. */}
      {needs.cv && <div data-block="cv" className={formCard}><BlockHeading setup={setup} id="cv" />{uploads.cv}</div>}

      {SECTIONS.map((section) => {
        const list = questions.filter((question) => question.section === section)
        // The photo goes with the pack questions: only the modern CV has one.
        const photo = section === 'pack' && needs.modern
        if (!list.length && !photo) return null
        return (
          <fieldset key={section} data-block={section} className={formCard}>
            <legend className="sr-only">{setup.blocks[section].title}</legend>
            <BlockHeading setup={setup} id={section} />
            <div className="mt-5 space-y-5">
              {list.map((question) => (
                <div key={question.id} data-block={question.id}>
                  <QuestionField question={question} value={answers[question.id] ?? ''} invalid={missing.includes(question.id)} onChange={(value) => onAnswer?.(question.id, value)} />
                  {question.id === 'experience' && (
                    <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm text-ink">
                      <input type="checkbox" checked={Boolean(answers.first_job)} onChange={(event) => onFirstJob?.(event.target.checked)} className="accent-rosa" />
                      Busco mi primer empleo (todavía no trabajé)
                    </label>
                  )}
                </div>
              ))}
              {photo && <div data-block="foto"><BlockHeading setup={setup} id="foto" small />{uploads.photo}</div>}
            </div>
          </fieldset>
        )
      })}

      {loose && <div data-block="comprobante" className={formCard}><BlockHeading setup={setup} id="comprobante" />{uploads.receipt}</div>}
    </>
  )
}

