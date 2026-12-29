'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, Camera, Check, ChevronDown, Copy, ExternalLink, Eye, EyeOff, FileText, Loader2, Pencil, Plus, Receipt, RotateCcw, Trash2, Upload } from 'lucide-react'
import { DataForm, PackPicker, TermsCheck, UploadSlot, formCard } from '@/components/data-form'
import { FIXED_FORM_URL, FORM_PACKS, looseNeeds } from '@/lib/client-form'
import { ASKED_PACKS, FIRST_JOB_PACK, LOCKED, ORIGINAL, SECTIONS, isOwn, readSetup, sameSetup, type Block, type BlockId, type FormSetup, type Question, type QuestionId, type SectionId } from '@/lib/form-setup'
import { errorMessage, supabase } from '@/lib/supabase'
import { Button, Field, Segmented, inputClass, useFlash } from './ui'

const SAVE_DELAY = 900
const shortName = (pack: string) => FORM_PACKS.find((item) => item.id === pack)?.short ?? pack
/** Who gets a question, in few words; nothing when it is for every pack. */
function askedTo(packs: string[]) {
  const out = ASKED_PACKS.filter((pack) => !packs.includes(pack))
  if (!out.length) return ''
  return out.length === 1 ? `todos menos ${shortName(out[0])}` : `solo ${packs.map(shortName).join(', ')}`
}
const SECTION_NAME: Record<SectionId, string> = { contacto: 'Contacto', perfil: 'Qué busca', experiencia: 'Recorrido', pack: 'Según el pack' }

type Part = 'inicio' | 'bienvenida' | 'condiciones' | SectionId | 'archivos'
const PARTS: { id: Part; label: string }[] = [
  { id: 'inicio', label: 'Primera pantalla' },
  { id: 'bienvenida', label: 'Saludo y CV actual' },
  { id: 'condiciones', label: 'Condiciones del servicio' },
  ...SECTIONS.map((id) => ({ id, label: SECTION_NAME[id] })),
  { id: 'archivos', label: 'Foto y comprobante' },
]
/** Where the preview goes when a part is opened. */
const PREVIEW_BLOCK: Record<Part, string> = { inicio: 'inicio', bienvenida: 'bienvenida', condiciones: 'condiciones', contacto: 'contacto', perfil: 'perfil', experiencia: 'experiencia', pack: 'pack', archivos: 'foto' }

/**
 * Panel → Formulario: the questions and texts of armadodecv.com/datos. What Vale changes is kept as a draft while she
 * writes, with the page as customers see it beside; it only reaches the page with "Publicar en la página".
 */
export function FormAdmin() {
  const [draft, setDraft] = useState<FormSetup | null>(null)
  const [published, setPublished] = useState<FormSetup>(ORIGINAL)
  const [saving, setSaving] = useState<'' | 'draft' | 'publish'>('')
  const [part, setPart] = useState<Part>('inicio')
  const [view, setView] = useState<'editar' | 'ver'>('editar')
  const [focus, setFocus] = useState<string>('inicio')
  const flash = useFlash()
  const { show } = flash
  const pending = useRef<FormSetup | null>(null)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    supabase.from('form_versions').select('id, content').then(({ data, error }) => {
      if (error) { show('error', errorMessage(error)); return }
      const rows = data as { id: string; content: Partial<FormSetup> }[]
      const live = readSetup(rows.find((row) => row.id === 'publicado')?.content)
      const own = rows.find((row) => row.id === 'borrador')
      setPublished(live)
      setDraft(own ? readSetup(own.content) : live)
    })
  }, [show])

  const saveDraft = useCallback(async () => {
    window.clearTimeout(timer.current)
    const next = pending.current
    if (!next) return
    pending.current = null
    setSaving('draft')
    const { error } = await supabase.from('form_versions').upsert({ id: 'borrador', content: next, updated_at: new Date().toISOString() })
    setSaving('')
    if (error) { pending.current ??= next; show('error', `No se guardó el borrador: ${errorMessage(error)}`) }
  }, [show])
  // Leaving the section with something just written: it is saved too.
  useEffect(() => () => { saveDraft() }, [saveDraft])

  function change(next: FormSetup) {
    setDraft(next)
    pending.current = next
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(saveDraft, SAVE_DELAY)
  }

  if (!draft) return <div>{flash.node ?? <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-rosa" /></div>}</div>

  const dirty = !sameSetup(draft, published)

  async function publish() {
    if (!draft) return
    const nameless = draft.questions.find((question) => !question.hidden && !question.label.trim())
    if (nameless) { open(nameless.section); show('error', 'Hay una pregunta sin texto: escribila o sacala.'); return }
    window.clearTimeout(timer.current)
    pending.current = null
    setSaving('publish')
    const content = readSetup(draft)
    const at = new Date().toISOString()
    const { error } = await supabase.from('form_versions').upsert([{ id: 'publicado', content, updated_at: at }, { id: 'borrador', content, updated_at: at }])
    setSaving('')
    if (error) { show('error', errorMessage(error)); return }
    setPublished(content); setDraft(content)
    show('ok', '¡Publicado! Ya se ve en la página.')
  }

  function open(id: Part) { setPart(id); setFocus(PREVIEW_BLOCK[id]) }
  const setBlock = (id: BlockId, block: Partial<Block>) => { setFocus(id); change({ ...draft, blocks: { ...draft.blocks, [id]: { ...draft.blocks[id], ...block } } }) }

  const blockFields = (id: BlockId, name?: string) => (
    <div key={id} className="space-y-2.5">
      {name && <p className="font-display text-sm font-bold text-ink">{name}</p>}
      {id !== 'bienvenida' && <Field label="Título"><input value={draft.blocks[id].title} onChange={(event) => setBlock(id, { title: event.target.value })} placeholder={ORIGINAL.blocks[id].title} maxLength={120} className={inputClass} /></Field>}
      <Field label={id === 'condiciones' ? 'Condiciones (una por renglón)' : 'Texto'}><textarea value={draft.blocks[id].text} onChange={(event) => setBlock(id, { text: event.target.value })} rows={id === 'condiciones' ? 12 : 3} maxLength={id === 'condiciones' ? 4000 : 1200} className={inputClass} /></Field>
    </div>
  )

  return (
    <div className="space-y-4">
      <section className="acv-card flex flex-wrap items-center gap-2 px-4 py-3">
        <div className="min-w-0 basis-full sm:flex-1 sm:basis-0">
          <p className="flex items-center gap-2 font-display text-sm font-bold text-ink"><span className={`h-2.5 w-2.5 rounded-full ${dirty ? 'bg-[#e0a43a]' : 'bg-whatsapp'}`} />{dirty ? 'Tenés cambios sin publicar' : 'Publicado'}</p>
          <p className="text-xs text-piedra">{saving === 'draft' ? 'Guardando el borrador…' : dirty ? 'El borrador se guarda solo. Tus clientes todavía ven la versión anterior.' : 'Esto es lo que ven tus clientes en armadodecv.com/datos.'}</p>
        </div>
        <CopyLink />
        <a href="/datos" target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-white px-3 font-display text-[13px] font-bold text-ink hover:bg-papel"><ExternalLink className="h-4 w-4 text-rosa" />Abrir</a>
        {dirty && <Button variant="secondary" onClick={() => { if (window.confirm('¿Descartar los cambios y volver a lo que está publicado?')) change(published) }}>Descartar</Button>}
        <Button busy={saving === 'publish'} disabled={!dirty} onClick={publish}>{saving !== 'publish' && <Check className="h-4 w-4" />}Publicar en la página</Button>
      </section>
      {flash.node}

      <Segmented label="Qué mostrar" options={[{ id: 'editar', label: 'Editar' }, { id: 'ver', label: 'Vista previa' }]} value={view} onChange={setView} className="!flex lg:!hidden" />

      <div className="lg:grid lg:grid-cols-[minmax(320px,0.58fr)_minmax(0,1fr)] lg:items-start lg:gap-4">
        <div className={`space-y-2 ${view === 'editar' ? '' : 'hidden lg:block'}`}>
          {PARTS.map(({ id, label }) => {
            const opened = part === id
            const section = SECTIONS.find((item) => item === id)
            const asked = section ? draft.questions.filter((question) => question.section === section && !question.hidden).length : 0
            return (
              <section key={id} className="acv-card overflow-hidden">
                <button type="button" onClick={() => open(id)} aria-expanded={opened} className="flex min-h-12 w-full items-center gap-2 px-4 text-left">
                  <span className="flex-1 font-display text-sm font-bold text-ink">{label}</span>
                  {section && <span className="text-xs text-piedra">{asked} {asked === 1 ? 'pregunta' : 'preguntas'}</span>}
                  <ChevronDown aria-hidden className={`h-4 w-4 text-piedra transition-transform ${opened ? 'rotate-180' : ''}`} />
                </button>
                {opened && (
                  <div className="space-y-4 border-t border-line p-4">
                    {id === 'inicio' && <>
                      {blockFields('inicio')}
                      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                        {FORM_PACKS.map((pack) => <Field key={pack.id} label={pack.name}><input value={draft.packs[pack.id]} onChange={(event) => { setFocus('inicio'); change({ ...draft, packs: { ...draft.packs, [pack.id]: event.target.value } }) }} maxLength={120} className={inputClass} /></Field>)}
                      </div>
                    </>}
                    {id === 'bienvenida' && <>{blockFields('bienvenida', 'Saludo (arriba dice "¡Hola!" y el nombre)')}{blockFields('cv', 'Si ya tiene un CV')}<p className="text-xs leading-relaxed text-piedra">El CV actual se pide en todos los packs de CV. A quien compra solo LinkedIn no le aparece.</p></>}
                    {id === 'condiciones' && <>{blockFields('condiciones')}<p className="text-xs leading-relaxed text-piedra">Para enviar sus datos tienen que marcar que las aceptan, junto con los términos de la web. En cada pedido queda la fecha y el texto que aceptaron, aunque después lo cambies.</p></>}
                    {id === 'archivos' && <>{blockFields('foto', 'Foto para el CV')}<p className="text-xs leading-relaxed text-piedra">La foto se pide solo en los packs con CV moderno: Simple, Medium y Premium. En Primer Empleo y LinkedIn no aparece.</p>{blockFields('comprobante', 'Comprobante de pago')}</>}
                    {section && <>
                      {blockFields(section)}
                      <Questions section={section} setup={draft} published={published} onFocus={setFocus} onChange={(questions) => change({ ...draft, questions })} />
                    </>}
                  </div>
                )}
              </section>
            )
          })}
          {!sameSetup(draft, ORIGINAL) && <button type="button" onClick={() => { if (window.confirm('¿Volver al formulario original? Se pierden tus textos y tus preguntas del borrador. La página no cambia hasta que publiques.')) change(ORIGINAL) }} className="inline-flex items-center gap-1.5 px-1 py-2 text-xs font-semibold text-piedra hover:text-rosa-deep"><RotateCcw className="h-3.5 w-3.5" />Volver al formulario original</button>}
        </div>

        <Preview setup={readSetup(draft)} focus={focus} className={view === 'ver' ? '' : 'hidden lg:block'} />
      </div>
    </div>
  )
}

function CopyLink() {
  const [copied, setCopied] = useState(false)
  const copy = () => navigator.clipboard.writeText(FIXED_FORM_URL).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1500) }, () => window.prompt('Copiá el link:', FIXED_FORM_URL))
  return <button type="button" onClick={copy} className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-white px-3 font-display text-[13px] font-bold text-ink hover:bg-papel">{copied ? <Check className="h-4 w-4 text-whatsapp" /> : <Copy className="h-4 w-4 text-rosa" />}{copied ? '¡Copiado!' : 'Copiar link'}</button>
}

/** The questions of a section: order, whether they are asked, and their texts. New ones can be added. */
function Questions({ section, setup, published, onFocus, onChange }: { section: SectionId; setup: FormSetup; published: FormSetup; onFocus: (id: string) => void; onChange: (questions: Question[]) => void }) {
  const [openId, setOpenId] = useState<QuestionId | null>(null)
  const list = setup.questions.filter((question) => question.section === section)

  const edit = (id: QuestionId, changes: Partial<Question>) => { onFocus(id); onChange(setup.questions.map((question) => (question.id === id ? { ...question, ...changes } : question))) }
  function move(id: QuestionId, step: -1 | 1) {
    const from = list.findIndex((question) => question.id === id)
    const other = list[from + step]
    if (!other) return
    onFocus(id)
    onChange(setup.questions.map((question) => (question.id === id ? other : question.id === other.id ? list[from] : question)))
  }
  function add() {
    const id: QuestionId = `own_${Date.now().toString(36)}`
    const last = setup.questions.findLastIndex((question) => question.section === section)
    onChange(setup.questions.toSpliced(last + 1, 0, { id, section, label: '' }))
    setOpenId(id)
  }
  function remove(question: Question) {
    if (question.label.trim() && !window.confirm(`¿Borrar la pregunta "${question.label}"?`)) return
    onChange(setup.questions.filter((row) => row.id !== question.id))
  }

  const small = 'flex h-8 w-7 items-center justify-center rounded-lg text-piedra hover:bg-papel hover:text-rosa-deep disabled:opacity-25'
  return (
    <div>
      <ul className="space-y-2">
        {list.map((question, index) => {
          const open = openId === question.id
          const locked = LOCKED.includes(question.id)
          const own = isOwn(question.id)
          const packs = question.packs ?? ASKED_PACKS
          return (
            <li key={question.id} className={`rounded-xl border bg-white ${open ? 'border-rosa' : 'border-line'}`}>
              <div className="flex items-center gap-1 py-1.5 pl-1 pr-2">
                <span className="flex">
                  <button type="button" onClick={() => move(question.id, -1)} disabled={index === 0} className={small} aria-label={`Subir ${question.label}`}><ArrowUp className="h-4 w-4" /></button>
                  <button type="button" onClick={() => move(question.id, 1)} disabled={index === list.length - 1} className={small} aria-label={`Bajar ${question.label}`}><ArrowDown className="h-4 w-4" /></button>
                </span>
                <button type="button" onClick={() => { setOpenId(open ? null : question.id); onFocus(question.id) }} aria-expanded={open} className="min-w-0 flex-1 px-1 text-left">
                  <span className={`block text-sm font-semibold leading-tight ${question.hidden ? 'text-piedra line-through' : 'text-ink'}`}>{question.label || 'Pregunta nueva'}</span>
                  <span className="text-xs text-piedra">{[question.hidden ? 'No se pregunta' : question.id === 'experience' ? 'Obligatoria, salvo primer empleo' : question.required ? 'Obligatoria' : 'Opcional', askedTo(packs), own ? 'tuya' : ''].filter(Boolean).join(' · ')}</span>
                </button>
                {!locked && <button type="button" onClick={() => edit(question.id, { hidden: !question.hidden })} className={small} aria-label={question.hidden ? `Volver a preguntar ${question.label}` : `No preguntar ${question.label}`} title={question.hidden ? 'Volver a preguntar' : 'No preguntar'}>{question.hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>}
                <button type="button" onClick={() => { setOpenId(open ? null : question.id); onFocus(question.id) }} className={small} aria-label={`Editar ${question.label}`} title="Editar"><Pencil className="h-4 w-4" /></button>
              </div>
              {open && (
                <div className="space-y-2.5 border-t border-line p-3">
                  <Field label="Pregunta"><input autoFocus={!question.label} value={question.label} onChange={(event) => edit(question.id, { label: event.target.value })} maxLength={160} className={inputClass} /></Field>
                  <Field label="Aclaración (abajo de la pregunta)"><textarea value={question.help ?? ''} onChange={(event) => edit(question.id, { help: event.target.value })} rows={2} maxLength={600} className={inputClass} /></Field>
                  <Field label="Ejemplo (en gris, dentro del casillero)"><input value={question.placeholder ?? ''} onChange={(event) => edit(question.id, { placeholder: event.target.value })} maxLength={300} className={inputClass} /></Field>
                  {own && <Field label="Respuesta"><select value={question.short ? 'corta' : 'larga'} onChange={(event) => edit(question.id, { short: event.target.value === 'corta' })} className={inputClass}><option value="larga">Larga (cuadro)</option><option value="corta">Corta (un renglón)</option></select></Field>}
                  {!locked && <PackChips packs={packs} onChange={(next) => edit(question.id, { packs: next })} />}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-ink">
                    {locked ? <p className="text-xs text-piedra">Siempre se pregunta: con esto el panel reconoce de quién es cada pedido.</p>
                      : question.id === 'experience' ? <p className="text-xs text-piedra">Es obligatoria, salvo que marque que busca su primer empleo.</p>
                        : <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={Boolean(question.required)} onChange={(event) => edit(question.id, { required: event.target.checked })} className="accent-rosa" />Obligatoria</label>}
                    {/* Once published there may be answers to it: it is only hidden, so they can still be read. */}
                    {own && !published.questions.some((row) => row.id === question.id) && <button type="button" onClick={() => remove(question)} className="inline-flex items-center gap-1 font-semibold text-rosa-deep hover:underline"><Trash2 className="h-4 w-4" />Borrar</button>}
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ul>
      <Button variant="danger" className="mt-3" onClick={add}><Plus className="h-4 w-4" />Agregar pregunta</Button>
    </div>
  )
}

/** Which packs get a question; at least one (to stop asking it there is the eye). */
function PackChips({ packs, onChange }: { packs: string[]; onChange: (packs: string[]) => void }) {
  return (
    <div role="group" aria-label="En qué packs se pide">
      <p className="text-sm font-semibold text-ink">En qué packs se pide</p>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {ASKED_PACKS.map((pack) => {
          const on = packs.includes(pack)
          return (
            <button key={pack} type="button" aria-pressed={on} disabled={on && packs.length === 1} onClick={() => onChange(ASKED_PACKS.filter((id) => (id === pack ? !on : packs.includes(id))))} className={`inline-flex min-h-8 items-center gap-1 rounded-full border px-3 font-display text-xs font-bold transition-colors ${on ? 'border-rosa bg-petalo-wash text-rosa-deep' : 'border-line bg-white text-piedra hover:text-ink'}`}>
              {on && <Check aria-hidden className="h-3.5 w-3.5" />}{shortName(pack)}
            </button>
          )
        })}
      </div>
      <p className="mt-1.5 text-xs text-piedra">Quien elige "Todavía no sé" ve lo mismo que en el Simple.</p>
    </div>
  )
}

type Screen = 'compu' | 'celu'
/** The page as a customer sees it, at its real size and with the draft; it goes to what is being edited. */
function Preview({ setup, focus, className }: { setup: FormSetup; focus: string; className: string }) {
  const [pack, setPack] = useState('cv-simple')
  const [screen, setScreen] = useState<Screen>('compu')
  const box = useRef<HTMLDivElement>(null)
  const start = focus === 'inicio'
  const name = FORM_PACKS.find((item) => item.id === pack)!.name
  const latest = useRef(setup)
  latest.current = setup

  // Opening something this pack doesn't get: the preview goes to one that does.
  useEffect(() => {
    const packs = focus === 'foto' ? ['cv-simple', 'cv-medium', 'cv-premium'] : focus === 'cv' ? ASKED_PACKS.filter((id) => id !== 'linkedin') : latest.current.questions.find((question) => question.id === focus)?.packs
    if (packs?.length) setPack((current) => (packs.includes(current === 'no-se' ? 'cv-simple' : current) ? current : packs[0]))
  }, [focus])

  useEffect(() => {
    const target = box.current?.querySelector<HTMLElement>(`[data-block="${focus}"]`)
    if (box.current && target) box.current.scrollTo({ top: target.getBoundingClientRect().top - box.current.getBoundingClientRect().top + box.current.scrollTop - 12, behavior: 'smooth' })
  }, [focus, pack, screen])

  return (
    <aside aria-label="Vista previa" className={`lg:sticky lg:top-4 ${className}`}>
      <div className="mb-2 flex items-center gap-2">
      <label className="flex min-w-0 flex-1 items-center gap-2 text-xs font-semibold text-piedra">Así lo ve quien eligió
        <select value={pack} onChange={(event) => setPack(event.target.value)} className="h-8 min-w-0 flex-1 rounded-xl border border-line bg-white px-2 font-display text-xs font-bold text-ink outline-none focus:border-rosa">
          {FORM_PACKS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      <Segmented label="Tamaño" options={[{ id: 'compu', label: 'Compu' }, { id: 'celu', label: 'Celu' }]} value={screen} onChange={setScreen} className="!hidden lg:!inline-flex" />
      </div>
      <div ref={box} className={`acv-site acv-thin-bar h-[calc(100dvh-11rem)] overflow-y-auto overscroll-contain rounded-[28px] border-4 border-[#33202a] bg-blanco lg:h-[calc(100dvh-5rem)] ${screen === 'celu' ? 'lg:mx-auto lg:max-w-[400px]' : ''}`}>
        <div inert className={`min-h-full bg-arena/40 p-3 ${screen === 'celu' ? '' : 'lg:px-6 lg:py-8'}`}><div className="mx-auto max-w-2xl space-y-4">
          {start ? <PackPicker setup={setup} /> : <>
            <DataForm setup={setup} needs={looseNeeds(pack === 'no-se' ? null : pack)} eyebrow={pack === 'no-se' ? 'Tus datos' : `Tus datos · ${name}`} firstName="" answers={{ first_job: pack === FIRST_JOB_PACK }} loose
              uploads={{
                cv: <UploadSlot icon={FileText} button={Upload} files={[]} label="Subir mi CV" multiple />,
                photo: <UploadSlot icon={Camera} files={[]} label="Subir mi foto" />,
                receipt: <UploadSlot icon={Receipt} files={[]} label="Subir el comprobante" />,
              }} />
            <div className={formCard}><TermsCheck setup={setup} /></div>
          </>}
        </div></div>
      </div>
    </aside>
  )
}
