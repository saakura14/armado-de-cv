'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AlertTriangle, ArrowLeft, ArrowRight, Check, ChevronDown, Columns2, Copy, ExternalLink, MessageCircle, RotateCcw, SkipForward, X } from 'lucide-react'
import { UrgentMark } from '@/components/team-cheer'
import { whatsappUrl } from '@/lib/catalog'
import { dueLabel, type TeamTask } from '@/lib/team'

/** Paragraphs (separated by a blank line), each with its lines: the pieces that get pasted one by one in Canva. */
function splitPieces(text: string) {
  return text.replace(/\r\n/g, '\n').split(/\n[ \t]*\n+/).map((piece) => piece.replace(/^\n+|\n+$/g, '')).filter((piece) => piece.trim())
}

/** `text` is what gets copied (without the section titles); `lines` is everything shown, titles included. */
type Piece = { text: string; lines: string[] }

/** The pieces "Copiar siguiente" goes through. */
/** A short line in capitals ("HERRAMIENTAS", "OBJETIVO PROFESIONAL", but also a name or a job in capitals). */
export function isHeading(line: string) {
  const value = line.trim()
  // At least 5 letters, so a tool alone in capitals ("SQL", "HTML") isn't taken for a title; no digits, so a school
  // with its years ("EEM N.º 4 | 2011 – 2016") or a license number stays with its section.
  return value.length <= 50 && (value.match(/\p{L}/gu)?.length ?? 0) >= 5 && !/\d/.test(value) && value === value.toLocaleUpperCase('es') && !/^[•\-–—*·]/.test(value)
}

/** Markdown marks the texts sometimes come with ("## PERFIL", "**Educación**"): pasted in Canva they would have to be erased. */
function cleanLine(line: string) {
  return line.trim().replace(/^#+\s*/, '').replace(/^\*\*(.+)\*\*$/, '$1')
}

// How the CV's section titles start. Names and jobs in capitals ("ENFERMERO PROFESIONAL") don't, so they are still copied.
const SECTION_TITLE = /^(perfil|formaci[oó]n|experiencias?|idiomas?|competencias|herramientas|informaci[oó]n adicional|educaci[oó]n|habilidades|objetivo|cursos|capacitaci[oó]n|capacitaciones|certificaciones|licencias|disponibilidad|[aá]reas de inter[eé]s|fortalezas|referencias|datos personales|contacto|logros|proyectos|voluntariado|conocimientos|aptitudes|estudios|resumen|sobre m[ií]|acerca de m[ií]|intereses|inform[aá]tica|cv moderno|cv ats)(?=$|[\s:—–-])/i
// The same titles written in lowercase, only when the line is just the title ("Idiomas", not "Idiomas: Inglés B1").
const SECTION_TITLE_LOWER = /^(perfil|perfil profesional|experiencia|experiencia laboral|experiencia profesional|formaci[oó]n|formaci[oó]n acad[eé]mica|educaci[oó]n|idiomas|herramientas|competencias|habilidades|cursos|capacitaciones|certificaciones|referencias|fortalezas|informaci[oó]n adicional|datos personales|objetivo laboral|objetivo profesional|inform[aá]tica)$/i

// Sections that are a list: a line in capitals there is an item (a school or institute like "CENAFE" or "UTN"), not
// the start of a new piece. In Experiencia it is, because each job in capitals starts its own piece.
const LIST_SECTION = /^(formaci[oó]n|educaci[oó]n|estudios|cursos|capacitaci[oó]n|capacitaciones|certificaciones|idiomas?|habilidades|competencias|herramientas|conocimientos|aptitudes|licencias|referencias|informaci[oó]n adicional|datos personales|fortalezas|[aá]reas de inter[eé]s|intereses|inform[aá]tica)/i

/** A section title of the CV: it is already in the Canva template, so it is shown (to know where each text goes) but not copied. */
export function isSectionTitle(line: string) {
  const value = cleanLine(line).replace(/:$/, '').trim()
  return (isHeading(value) && SECTION_TITLE.test(value)) || SECTION_TITLE_LOWER.test(value)
}

/** A line in capitals shown in bold: only when it opens its piece (a job), not when it's an item of a list (an institute). */
const leads = (lines: string[], index: number) => isHeading(lines[index]) && lines.slice(0, index).every((line) => !line.trim() || isSectionTitle(line))

/** What a piece puts in the clipboard: its lines without the section titles. */
const copyText = (lines: string[]) => lines.filter((line) => !isSectionTitle(line)).join('\n').replace(/^\n+|\n+$/g, '')

function piecesOf(text: string, whole = false): Piece[] {
  // The cover letter goes whole (one block).
  if (whole) return [{ text: text.trim(), lines: text.trim().split('\n') }]
  // A CV with section titles: one piece per section, title and content together, blank lines or not
  // (a title glued to the previous section, like "FORTALEZAS" after the tools, still starts its own piece).
  const lines = text.replace(/\r\n/g, '\n').split('\n').map(cleanLine)
  let list: string[][]
  if (lines.filter(isHeading).length >= 2) {
    const sections: string[][] = []
    // A title in lowercase ("Idiomas") also starts its section.
    const starts = (line: string) => isHeading(line) || isSectionTitle(line)
    let inList = false
    for (const [index, line] of lines.entries()) {
      if (!line) continue
      const last = sections[sections.length - 1]
      const title = isSectionTitle(line)
      if (title) inList = LIST_SECTION.test(line.replace(/:$/, '').trim())
      // In a list, a line in capitals glued to the next one ("CENAFE" and then "2022") is an item; alone with a blank line
      // after it, it is a title the lists above don't know ("INFORMÁTICA").
      const opens = title || (isHeading(line) && (!inList || !lines[index + 1]))
      if (opens && !title) inList = false
      // A title right after another one ("EXPERIENCIA PROFESIONAL" and then the first job in capitals) stays in the
      // same piece, so no bubble is left with a title and nothing under it.
      if (opens && last?.every(starts)) last.push(line)
      else if (opens || !last) sections.push([line])
      else sections[sections.length - 1].push(line)
    }
    list = sections
  } else {
    // Without titles: paragraph by paragraph.
    const paragraphs = splitPieces(lines.join('\n'))
    // A long text pasted without blank lines: each line is a piece, so "Copiar siguiente" still goes bit by bit.
    list = (paragraphs.length === 1 && paragraphs[0].split('\n').length > 6 ? paragraphs[0].split('\n').filter((line) => line.trim()) : paragraphs).map((piece) => piece.split('\n'))
  }
  // A piece that is only a section title (nothing to copy) goes with the next one.
  const pieces: Piece[] = []
  let carry: string[] = []
  for (const piece of list) {
    const all = [...carry, ...piece]
    if (copyText(all).trim()) { pieces.push({ text: copyText(all), lines: all }); carry = [] } else carry = all
  }
  return pieces
}

/** A paragraph is done when it was copied whole, or line by line (the section titles don't count: they aren't copied). */
function isPieceDone(pieces: Piece[], copied: string[], index: number) {
  return copied.includes(`p${index}`) || pieces[index].lines.every((line, lineIndex) => !line.trim() || isSectionTitle(line) || copied.includes(`p${index}l${lineIndex}`))
}

const BULLET = /^\s*[•\-–—*·▪●◦]\s+/
const escapeHtml = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** The same text as HTML, with the bullet lines as a real list: Canva pastes them as a bulleted list, not as loose lines. */
function asHtml(text: string) {
  const parts: string[] = []
  let list: string[] = []
  const close = () => { if (list.length) { parts.push(`<ul>${list.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`); list = [] } }
  for (const line of text.split('\n')) {
    if (BULLET.test(line)) { list.push(line.replace(BULLET, '').trim()); continue }
    close()
    if (line.trim()) parts.push(`<p>${escapeHtml(line.trim())}</p>`)
  }
  close()
  return parts.join('')
}

async function writeClipboard(text: string) {
  // With bullets, it goes as HTML too (Canva keeps the list); plain text stays for everything else.
  if (text.split('\n').some((line) => BULLET.test(line)) && typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'text/plain': new Blob([text], { type: 'text/plain' }), 'text/html': new Blob([asHtml(text)], { type: 'text/html' }) })])
      return true
    } catch { /* falls back to plain text */ }
  }
  try { await navigator.clipboard.writeText(text); return true } catch { return false }
}

/** Remembered on this device, so going to Canva and back (or closing the app) keeps track of what was already copied. */
function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial)
  useEffect(() => {
    try { const saved = localStorage.getItem(key); if (saved) setValue(JSON.parse(saved) as T) } catch { /* private mode: only for this visit */ }
  }, [key])
  function save(next: T | ((current: T) => T)) {
    setValue((current) => {
      const value = typeof next === 'function' ? (next as (current: T) => T)(current) : next
      try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* private mode */ }
      // The lists show how much was copied: they listen to this.
      window.setTimeout(() => window.dispatchEvent(new Event('acv-stored')), 0)
      return value
    })
  }
  return [value, save] as const
}

type NextStep = { label: string; go: () => void }

/**
 * One text to paste in Canva (CV moderno, ATS or the letter), split in paragraphs.
 * Tap a line to copy that line, the button of a paragraph to copy the paragraph, "Copiar siguiente" for the next one not copied yet,
 * or select any part by hand. What was copied stays ticked, and the next paragraph is highlighted.
 * `focus` is the work mode: always open, with the buttons in a bar at the bottom (the thumb's reach) and, once everything
 * is copied, a button to the next text.
 */
function CopyBlock({ storageKey, label, text, whole = false, focus = false, hidden = false, nextStep, onProgress, onCopied, onReport }: {
  storageKey: string; label: string; text: string; whole?: boolean
  focus?: boolean; hidden?: boolean; nextStep?: NextStep; onProgress?: (done: number, total: number) => void; onCopied?: () => void
  /** "Tiene un error" on a selected part: opens the report with it filled in. */
  onReport?: (quote: string) => void
}) {
  const pieces = useMemo(() => piecesOf(text, whole), [text, whole])
  const [storedOpen, setOpen] = useStored(`acv-open-${storageKey}`, false)
  const open = focus || storedOpen
  // "copied2": since the pieces are whole sections, what was ticked with the old paragraph split no longer applies.
  const [copied, setCopied] = useStored<string[]>(`acv-copied2-${storageKey}`, [])
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const refs = useRef<(HTMLDivElement | null)[]>([])
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const textRef = useRef<HTMLDivElement>(null)
  // "Marcar" mode: tapping the text doesn't copy, so placing the finger and dragging the handles is easy.
  const [mode, setMode] = useStored<'tocar' | 'marcar'>('acv-copy-mode', 'tocar')
  // The part marked by hand inside this text, for the "Copiar lo marcado" button.
  const [marked, setMarked] = useState('')
  useEffect(() => {
    let clear: number | undefined
    function onSelection() {
      const selection = window.getSelection()
      const value = selection && !selection.isCollapsed ? selection.toString() : ''
      window.clearTimeout(clear)
      if (value.trim() && textRef.current?.contains(selection!.anchorNode)) { setMarked(value); return }
      // On a tablet the selection goes away as the button is touched: keep it a moment so the tap still copies it.
      clear = window.setTimeout(() => setMarked(''), 700)
    }
    document.addEventListener('selectionchange', onSelection)
    return () => { document.removeEventListener('selectionchange', onSelection); window.clearTimeout(clear) }
  }, [])
  async function copyMarked() {
    const value = marked
    setMarked('')
    window.getSelection()?.removeAllRanges()
    await copy(value, [])
  }

  const pieceDone = (index: number) => isPieceDone(pieces, copied, index)
  const doneCount = whole ? (copied.length ? 1 : 0) : pieces.filter((_, index) => pieceDone(index)).length
  const next = pieces.findIndex((_, index) => !pieceDone(index))
  useEffect(() => { onProgress?.(doneCount, pieces.length) }, [onProgress, doneCount, pieces.length])

  function notify(ok: boolean, message: string) {
    window.clearTimeout(timer.current)
    setToast({ ok, text: message })
    timer.current = window.setTimeout(() => setToast(null), 1800)
  }
  async function copy(value: string, mark: string[], element?: HTMLElement | null, tap = false) {
    // Dragging over a line to select part of it is not a tap to copy the whole line.
    if (tap && window.getSelection()?.toString()) return
    if (await writeClipboard(value)) {
      setCopied((current) => [...new Set([...current, ...mark])])
      onCopied?.()
      const preview = value.replace(/\s+/g, ' ').trim()
      notify(true, `Copiado: «${preview.length > 42 ? `${preview.slice(0, 42)}…` : preview}»`)
    } else if (element) {
      // No clipboard access: leave it selected so the system "Copiar" works.
      const range = document.createRange()
      range.selectNodeContents(element)
      const selection = window.getSelection()
      selection?.removeAllRanges(); selection?.addRange(range)
      notify(false, 'Quedó seleccionado: tocá "Copiar" en el menú.')
    }
  }
  function copyNext() {
    if (next < 0) return
    if (!open) setOpen(true)
    copy(pieces[next].text, [`p${next}`], refs.current[next])
    // Shows where it is in the text.
    window.setTimeout(() => refs.current[next]?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80)
  }

  const copyAll = (
    <button type="button" onClick={() => copy(whole ? text : pieces.map((piece) => piece.text).join('\n\n'), ['all'])} className={`inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-full px-3.5 font-display text-xs font-bold ${copied.includes('all') ? 'bg-whatsapp text-white' : 'bg-ciruela text-white hover:bg-rosa'}`}>
      {copied.includes('all') ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{whole ? 'Copiar la carta' : 'Todo'}
    </button>
  )
  // Floating messages sit above the work mode's bottom bar.
  const floating = focus ? 'bottom-[calc(5.5rem+env(safe-area-inset-bottom))]' : 'bottom-[calc(1.25rem+env(safe-area-inset-bottom))]'

  return (
    <div className={`${hidden ? 'hidden' : ''} ${focus ? '' : '@container rounded-2xl border border-line bg-white'}`}>
      {!focus && (
        // Stays at the top while scrolling a long text, so "Copiar siguiente" is always at hand.
        <div className={`flex flex-col gap-2 rounded-t-2xl bg-white px-3 py-2 @md:flex-row @md:items-center ${open ? 'sticky top-[calc(3.5rem+env(safe-area-inset-top))] z-10 border-b border-line shadow-[0_8px_16px_-14px_rgba(67,32,44,0.5)]' : 'rounded-b-2xl'}`}>
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex min-h-9 min-w-0 flex-1 items-center gap-2 text-left">
            <ChevronDown className={`h-4 w-4 shrink-0 text-piedra transition-transform ${open ? 'rotate-180' : ''}`} />
            <span className="whitespace-nowrap font-display text-sm font-bold text-ciruela">{label}</span>
            {!whole && <span className={`rounded-full px-2 py-0.5 font-display text-[11px] font-bold ${doneCount === pieces.length ? 'bg-whatsapp/15 text-whatsapp' : 'bg-papel text-piedra'}`}>{doneCount}/{pieces.length}</span>}
          </button>
          {/* Side by side when there is room; under the title, sharing the width, in a narrow box (phone, two columns). */}
          <div className={`grid gap-2 ${!whole && next >= 0 ? 'grid-cols-2' : 'grid-cols-1'} @md:flex @md:shrink-0`}>
            {!whole && next >= 0 && (
              <button type="button" onClick={copyNext} className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-rosa px-3.5 font-display text-xs font-bold text-white hover:bg-rosa-deep">
                <SkipForward className="h-4 w-4" />{doneCount ? 'Copiar siguiente' : 'Copiar el 1°'}
              </button>
            )}
            {copyAll}
          </div>
        </div>
      )}

      {open && (
        <div className={focus ? '' : 'px-2 py-2 sm:px-3'}>
          {/* How tapping the text works: copy the line, or mark by hand just the part needed. */}
          <div className="flex flex-wrap items-center gap-2 px-1.5 pb-2">
            <div role="radiogroup" aria-label="Al tocar el texto" className="inline-flex rounded-full bg-papel p-0.5">
              {([['tocar', 'Tocar copia el renglón'], ['marcar', 'Seleccionar texto']] as const).map(([id, text]) => (
                <button key={id} type="button" role="radio" aria-checked={mode === id} onClick={() => setMode(id)} className={`rounded-full px-3 py-1 font-display text-[11px] font-bold ${mode === id ? 'bg-ciruela text-white' : 'text-piedra'}`}>{text}</button>
              ))}
            </div>
            <p className="text-[11px] leading-snug text-piedra">{mode === 'tocar' ? 'O el botón del bloque para el párrafo entero.' : 'Seleccioná solo la parte que necesites y tocá "Copiar lo seleccionado".'}{!whole && ' Los títulos en gris no se copian: ya están en la plantilla.'}</p>
          </div>
          <div ref={textRef} className="space-y-1.5">
            {pieces.map((piece, index) => {
              const done = pieceDone(index)
              return (
                <div key={index} ref={(element) => { refs.current[index] = element }} className={`flex scroll-mt-20 items-start gap-2 rounded-xl border p-1.5 transition-colors ${index === next && !whole ? 'border-rosa bg-petalo-wash/40' : done ? 'border-transparent bg-whatsapp/5' : 'border-transparent bg-papel/50'}`}>
                  <div className="min-w-0 flex-1 select-text font-sans text-[15px] leading-relaxed text-ink">
                    {piece.lines.map((line, lineIndex) => !line.trim() ? <span key={lineIndex} className="block h-2" /> : !whole && isSectionTitle(line) ? (
                      // Already in the Canva template: shown to know where the text goes, but it can't be tapped or selected.
                      <span key={lineIndex} className="block select-none px-1.5 pt-0.5 font-display text-[11px] font-bold uppercase tracking-wider text-piedra">{line}</span>
                    ) : mode === 'marcar' ? (
                      <span key={lineIndex} className={`block cursor-text whitespace-pre-wrap break-words px-1.5 py-0.5 ${leads(piece.lines, lineIndex) ? 'font-display text-[13px] font-bold tracking-wide text-ciruela' : ''} ${!done && copied.includes(`p${index}l${lineIndex}`) ? 'text-whatsapp' : ''}`}>{line}</span>
                    ) : (
                      <span key={lineIndex} role="button" tabIndex={0}
                        onClick={(event) => copy(line.trim(), [`p${index}l${lineIndex}`], event.currentTarget, true)}
                        onKeyDown={(event) => { if (event.key === 'Enter') copy(line.trim(), [`p${index}l${lineIndex}`], event.currentTarget, true) }}
                        className={`block cursor-pointer whitespace-pre-wrap break-words rounded-lg px-1.5 py-0.5 hover:bg-white active:bg-rosa/10 ${leads(piece.lines, lineIndex) ? 'font-display text-[13px] font-bold tracking-wide text-ciruela' : ''} ${!done && copied.includes(`p${index}l${lineIndex}`) ? 'text-whatsapp' : ''}`}>{line}</span>
                    ))}
                  </div>
                  <button type="button" onClick={(event) => copy(piece.text, [`p${index}`], event.currentTarget.previousElementSibling as HTMLElement | null)} aria-label={`Copiar el bloque ${index + 1}`}
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${done ? 'bg-whatsapp text-white' : index === next ? 'bg-rosa text-white' : 'bg-white text-ciruela hover:bg-ciruela hover:text-white'}`}>
                    {done ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </button>
                </div>
              )
            })}
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1.5">
            {copied.length > 0 ? <button type="button" onClick={() => setCopied([])} className="inline-flex items-center gap-1 text-xs font-semibold text-piedra hover:text-ciruela"><RotateCcw className="h-3.5 w-3.5" />Desmarcar lo copiado</button> : <span />}
            {!focus && <button type="button" onClick={() => setOpen(false)} className="text-xs font-semibold text-piedra hover:text-ciruela">Cerrar texto</button>}
          </div>
        </div>
      )}

      {/* Work mode: the main buttons at the bottom, where the thumb is. */}
      {focus && (
        <div className="fixed inset-x-0 bottom-0 z-[56] border-t border-line bg-blanco/95 px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur">
          <div className="mx-auto flex max-w-3xl items-center gap-2">
            {copyAll}
            {!whole && next >= 0 ? (
              <button type="button" onClick={copyNext} className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-rosa px-4 font-display text-sm font-bold text-white hover:bg-rosa-deep">
                <SkipForward className="h-5 w-5" />{doneCount ? `Copiar siguiente (${doneCount + 1} de ${pieces.length})` : 'Copiar el 1° bloque'}
              </button>
            ) : nextStep ? (
              <button type="button" onClick={nextStep.go} className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-whatsapp px-4 font-display text-sm font-bold text-white">
                {nextStep.label}<ArrowRight className="h-5 w-5" />
              </button>
            ) : <span className="flex-1" />}
          </div>
        </div>
      )}

      {marked && !toast && (
        // pointerdown is cancelled so a click with the mouse doesn't erase the selection before copying it.
        <div className={`fixed inset-x-4 ${floating} z-[60] mx-auto flex max-w-md items-center gap-2`}>
          <button type="button" onPointerDown={(event) => event.preventDefault()} onClick={copyMarked}
            className="flex min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-rosa px-4 py-3 font-display text-sm font-bold text-white shadow-lg">
            <Copy className="h-4 w-4 shrink-0" /><span className="truncate">{onReport ? 'Copiar' : 'Copiar lo seleccionado'}: «{marked.replace(/\s+/g, ' ').trim().slice(0, 30)}{marked.trim().length > 30 ? '…' : ''}»</span>
          </button>
          {onReport && (
            <button type="button" onPointerDown={(event) => event.preventDefault()} onClick={() => { const value = marked; setMarked(''); window.getSelection()?.removeAllRanges(); onReport(value) }}
              className="flex shrink-0 items-center gap-1.5 rounded-full bg-[#ffe9c2] px-4 py-3 font-display text-sm font-bold text-[#5c3700] shadow-lg">
              <AlertTriangle className="h-4 w-4" />Error
            </button>
          )}
        </div>
      )}
      {toast && (
        <p role="status" className={`pointer-events-none fixed inset-x-4 ${floating} z-[60] mx-auto max-w-md rounded-full px-4 py-2.5 text-center text-sm font-semibold text-white shadow-lg ${toast.ok ? 'bg-ciruela' : 'bg-rosa-deep'}`}>{toast.text}</p>
      )}
    </div>
  )
}

/**
 * The texts of a task, in order: CV moderno, CV ATS and the letter when there is one, and then the same CV in each
 * language the client asked for (its own pages after the Spanish ones, never with a letter).
 */
export function sectionsOf(task: Pick<TeamTask, 'cv_modern' | 'cv_ats' | 'has_letter' | 'letter' | 'translations'>) {
  // The first job pack has only the ATS CV: no modern text, no tab for it.
  const list: { id: string; label: string; text: string; whole?: boolean; language?: string }[] = [
    ...(task.cv_modern.trim() ? [{ id: 'moderno', label: 'CV moderno', text: task.cv_modern }] : []),
    { id: 'ats', label: 'CV ATS', text: task.cv_ats },
  ]
  if (task.has_letter && task.letter) list.push({ id: 'carta', label: 'Carta', text: task.letter, whole: true })
  for (const [index, version] of (task.translations ?? []).entries()) {
    if (version.cv_modern?.trim()) list.push({ id: `moderno-${index}`, label: `CV moderno en ${version.language}`, text: version.cv_modern, language: version.language })
    if (version.cv_ats?.trim()) list.push({ id: `ats-${index}`, label: `CV ATS en ${version.language}`, text: version.cv_ats, language: version.language })
  }
  return list
}

/** The languages of a task with their texts, for the list ("+ Inglés"). */
export const taskLanguages = (task: Pick<TeamTask, 'translations'>) => (task.translations ?? []).filter((version) => version.cv_ats?.trim() || version.cv_modern?.trim()).map((version) => version.language)

/**
 * Work mode: one CV at a time, full screen, made to sit next to Canva in split screen (it works narrow).
 * Tabs for each text, the big "Copiar siguiente" at the bottom, and "Empecé"/"Terminé" at the end.
 * Canva can't be shown inside the panel (Canva doesn't allow it), so there is a button to open it.
 */
export function TaskWorkspace({ task, actions, status, onClose, onAsk, onReport, onStart, onProgress }: { task: TeamTask; actions?: React.ReactNode; status?: React.ReactNode; onClose: () => void; onAsk?: () => void; onReport?: (section: string, quote: string) => void; onStart?: () => void; onProgress?: (progress: Record<string, [number, number]>) => void }) {
  const sections = sectionsOf(task)
  const [tab, setTab] = useState(sections[0].id)
  const [progress, setProgress] = useState<Record<string, [number, number]>>({})
  const [tipSeen, setTipSeen] = useStored('acv-split-tip', false)
  const actionsRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const due = dueLabel(task.due_on)
  const report = useCallback((id: string) => (done: number, total: number) => setProgress((current) => (current[id]?.[0] === done && current[id]?.[1] === total ? current : { ...current, [id]: [done, total] })), [])
  const reporters = useMemo(() => Object.fromEntries(sections.map((section) => [section.id, report(section.id)])), [report, sections.length]) // eslint-disable-line react-hooks/exhaustive-deps

  // What he copied goes to Vale's panel a moment after he stops (once every text reported its count).
  useEffect(() => {
    if (!onProgress || Object.keys(progress).length < sections.length) return
    const timer = window.setTimeout(() => onProgress(progress), 1500)
    return () => window.clearTimeout(timer)
  }, [progress, onProgress, sections.length])

  // The phone's back button closes the work mode instead of leaving the screen.
  useEffect(() => {
    // Going straight to the next CV reuses the same history entry.
    if (!(history.state as { work?: boolean } | null)?.work) history.pushState({ acv: 'overlay', work: true }, '')
    const onPop = () => onClose()
    window.addEventListener('popstate', onPop)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('popstate', onPop); document.body.style.overflow = '' }
  }, [onClose])
  const close = () => { if ((history.state as { work?: boolean } | null)?.work) history.back(); else onClose() }

  function goTo(id: string) {
    setTab(id)
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="fixed inset-0 z-[55] flex flex-col bg-blanco" role="dialog" aria-modal="true" aria-label={`Armando el CV del pedido ${task.order_number}`}>
      <header className="border-b border-line bg-blanco pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-3 py-2">
          <button type="button" onClick={close} aria-label="Volver" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-papel text-ciruela hover:bg-arena"><ArrowLeft className="h-5 w-5" /></button>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1 truncate font-display text-[11px] font-semibold uppercase tracking-wider text-piedra">{task.urgent && <UrgentMark compact />}{task.order_number ? `Pedido #${task.order_number}` : 'Ejemplo'}{due ? ` · ${due.text}` : ''}</p>
            <p className="truncate text-[15px] font-bold text-ink">{task.pack_name} · {task.client_name}</p>
          </div>
          {onReport && (
            <button type="button" onClick={() => onReport(tab, '')} aria-label="Reportar un error" title="Reportar un error" className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#ffe9c2] px-3 font-display text-xs font-bold text-[#5c3700] hover:brightness-95">
              <AlertTriangle className="h-4 w-4" /><span><span className="hidden sm:inline">Reportar </span><span className="capitalize sm:lowercase">error</span></span>
            </button>
          )}
          <a href="https://www.canva.com/" target="_blank" rel="noreferrer" className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-line bg-white px-3.5 font-display text-xs font-bold text-ciruela hover:border-ciruela">Canva<ExternalLink className="h-3.5 w-3.5" /></a>
        </div>
        <div role="tablist" className="mx-auto flex max-w-3xl gap-1.5 overflow-x-auto px-3 pb-2">
          {sections.map((section) => {
            const [done, total] = progress[section.id] ?? [0, 0]
            const complete = total > 0 && done >= total
            return (
              <button key={section.id} type="button" role="tab" aria-selected={tab === section.id} onClick={() => goTo(section.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 font-display text-sm font-bold ${tab === section.id ? 'bg-ciruela text-white' : 'bg-white text-piedra hover:text-ciruela'}`}>
                {complete && <Check className="h-4 w-4 text-whatsapp" />}{section.label}{!section.whole && total > 0 && !complete ? <span className="text-xs font-semibold opacity-75">{done}/{total}</span> : null}
              </button>
            )
          })}
        </div>
      </header>

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto max-w-3xl space-y-3 px-3 pb-32 pt-3">
          {!tipSeen && (
            <div className="flex items-start gap-3 rounded-2xl bg-petalo-wash/60 p-3 text-sm text-ink">
              <Columns2 className="mt-0.5 h-5 w-5 shrink-0 text-rosa" />
              <div className="flex-1 space-y-1">
                <p className="font-semibold">Tené Canva y esta app lado a lado</p>
                <p className="text-xs leading-relaxed text-piedra"><b>iPad:</b> abrí Canva, deslizá desde abajo para ver el Dock y arrastrá esta app hacia un costado. <b>Android:</b> botón de apps recientes → tocá el ícono de esta app → &quot;Pantalla dividida&quot;. Esta pantalla se acomoda angosta.</p>
              </div>
              <button type="button" onClick={() => setTipSeen(true)} aria-label="Entendido" className="rounded-full p-1 text-piedra hover:text-ciruela"><X className="h-4 w-4" /></button>
            </div>
          )}
          {task.notes && <p className="rounded-2xl bg-papel px-3.5 py-2.5 text-sm text-ink"><b>Notas de Vale:</b> {task.notes}</p>}
          {task.has_letter && !task.letter && <p className="px-1 text-xs font-semibold text-rosa-deep">Lleva carta: el texto te lo pasa Vale.</p>}
          {status}

          {sections.map((section, index) => {
            const following = sections[index + 1]
            return (
              <div key={section.id} className={tab === section.id ? 'space-y-3' : 'contents'}>
              {/* A language version goes on its own pages after the Spanish ones, and the template's titles are in Spanish. */}
              {section.language && tab === section.id && <p className="rounded-2xl bg-papel px-3.5 py-2.5 text-sm text-ink"><b>🌎 Versión en {section.language}:</b> va en páginas aparte, después de las de español. Copiá también los <b>títulos de las secciones</b>: en la plantilla están en español.</p>}
              <CopyBlock focus hidden={tab !== section.id} onCopied={task.status === 'asignado' ? onStart : undefined} storageKey={`${task.id}-${section.id}`} label={section.label} text={section.text} whole={section.whole}
                onProgress={reporters[section.id]} onReport={onReport ? (quote) => onReport(section.id, quote) : undefined}
                nextStep={following
                  ? { label: `Seguir con ${following.label === 'Carta' ? 'la carta' : `el ${following.label}`}`, go: () => goTo(following.id) }
                  : actions ? { label: 'Listo: marcalo como terminado', go: () => actionsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }) } : undefined} />
              </div>
            )
          })}

          {actions && <div ref={actionsRef} className="rounded-2xl bg-white p-3">{actions}</div>}
          {onReport && (
            <button type="button" onClick={() => onReport(tab, '')} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#ffe9c2] px-4 font-display text-sm font-bold text-[#5c3700] hover:brightness-95">
              <AlertTriangle className="h-4 w-4" />¿Encontraste un error en el texto? Reportalo
            </button>
          )}
          {/* A doubt about this CV: the panel chat with the CV already attached (or WhatsApp where there is no chat, like the preview). */}
          {onAsk ? (
            <button type="button" onClick={onAsk} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl border border-line bg-white px-4 font-display text-sm font-bold text-ciruela hover:border-ciruela">
              <MessageCircle className="h-4 w-4 text-rosa" />¿Una duda con este CV? Escribile a Vale
            </button>
          ) : (
            <a href={whatsappUrl(`Hola Vale, tengo una duda con el CV del pedido #${task.order_number} (${task.pack_name} de ${task.client_name}): `)} target="_blank" rel="noreferrer"
              className="flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-line bg-white px-4 font-display text-sm font-bold text-ciruela hover:border-ciruela">
              <MessageCircle className="h-4 w-4 text-whatsapp" />¿Una duda con este CV? Escribile a Vale
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

/** How much of a CV was already copied on this device (0 to 1), from what CopyBlock keeps. Updates as it is copied. */
function useTaskProgress(task: TeamTask) {
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    function read() {
      let done = 0
      let total = 0
      for (const section of sectionsOf(task)) {
        const pieces = piecesOf(section.text, section.whole)
        let copied: string[] = []
        try { copied = JSON.parse(localStorage.getItem(`acv-copied2-${task.id}-${section.id}`) ?? '[]') as string[] } catch { /* private mode */ }
        total += pieces.length
        done += section.whole ? (copied.length ? 1 : 0) : pieces.filter((_, index) => isPieceDone(pieces, copied, index)).length
      }
      setProgress(total ? done / total : 0)
    }
    read()
    window.addEventListener('acv-stored', read)
    return () => window.removeEventListener('acv-stored', read)
  }, [task])
  return progress
}

/** Vale's notes and the texts with their copy buttons (for looking at a CV without opening the work mode). */
export function TaskTexts({ task }: { task: TeamTask }) {
  return (
    <div className="space-y-2">
      {task.notes && <p className="rounded-xl bg-papel px-3 py-2 text-sm text-ink"><b>Notas de Vale:</b> {task.notes}</p>}
      {sectionsOf(task).map((section) => <CopyBlock key={section.id} storageKey={`${task.id}-${section.id}`} label={section.id === 'carta' ? 'Carta de presentación' : section.label} text={section.text} whole={section.whole} />)}
      {task.has_letter && !task.letter && <p className="px-1 text-xs font-semibold text-rosa-deep">Lleva carta: el texto te lo pasa Vale.</p>}
    </div>
  )
}

/**
 * One CV in a list, as a card of four fixed lines (all the same size): who, urgent and for when, which pack and how much was copied, and Vale's note, with one button on the right.
 * The colored edge tells the state at a glance (grey to do, pink in progress, green finished).
 * `onOpen` makes the line open the work mode; otherwise `children` unfold under it.
 * `reported` (Vale's panel): the share he reported from his work mode, instead of what was copied on this device.
 * `tag`: an extra label next to the due date (a reported mistake).
 */
export function TaskRow({ task, action, tag, onOpen, children, reported }: { task: TeamTask; action?: React.ReactNode; tag?: React.ReactNode; onOpen?: () => void; children?: React.ReactNode; reported?: number | null }) {
  const [expanded, setExpanded] = useState(false)
  // In Vale's panel the bar shows what the team member reported, not what was copied on her own device (her tests).
  const local = useTaskProgress(task)
  const progress = reported === undefined ? local : reported ?? 0
  const due = task.status !== 'terminado' ? dueLabel(task.due_on) : null
  // Only the urgent ones (the 24 h Express, ticked when assigning; a regular CV due today is not the same): in red, with the mark of his character, first in his list.
  const urgent = task.status !== 'terminado' && !!task.urgent
  const edge = urgent ? 'bg-[#d6342c]' : task.status === 'terminado' ? 'bg-whatsapp' : task.status === 'haciendo' ? 'bg-rosa' : 'bg-line'
  const toggle = onOpen ?? (children ? () => setExpanded((value) => !value) : undefined)
  return (
    // Open, it takes the whole width of the list so its texts have room (and the neighbor keeps its own height).
    <li className={`relative overflow-hidden rounded-2xl bg-white shadow-[0_10px_30px_-26px_rgba(67,32,44,0.6)] ${urgent ? 'ring-2 ring-[#d6342c]' : ''} ${expanded ? 'col-span-full' : ''}`}>
      {/* Every card has the same four lines, each in one line (cut with "…" if long), so they are all the same size. */}
      <div className="flex min-h-[7rem] items-stretch">
        <span aria-hidden className={`w-1.5 shrink-0 ${edge}`} />
        <div className="flex min-w-0 flex-1 items-center gap-3 py-2.5 pl-3 pr-2.5">
          <button type="button" onClick={toggle} disabled={!toggle} aria-expanded={children && !onOpen ? expanded : undefined} className="min-w-0 flex-1 text-left">
            <p className="flex items-baseline gap-2 whitespace-nowrap">
              <span title={task.client_name} className={`truncate text-[15px] font-bold ${urgent ? 'text-[#d6342c]' : 'text-ink'}`}>{task.client_name}</span>
              <span className="shrink-0 text-xs text-piedra">{task.order_number ? `#${task.order_number}` : 'Ejemplo'}</span>
              {task.status === 'haciendo' && <span className="shrink-0 font-display text-[11px] font-bold text-rosa-deep">· En curso</span>}
            </p>
            <p className="mt-1 flex h-5 items-center gap-1.5 overflow-hidden whitespace-nowrap">
              {urgent && <UrgentMark short />}
              {due && <span className={`shrink-0 rounded-full px-2 py-px font-display text-[11px] font-bold ${due.urgent ? 'bg-rosa-deep text-white' : 'bg-papel text-ciruela'}`}>{due.text}</span>}
              {tag}
            </p>
            <p className="mt-1 truncate text-xs text-piedra">
              {task.pack_name}{task.has_letter ? ' · con carta' : ''}{taskLanguages(task).length > 0 && <b className="font-semibold text-ciruela"> · 🌎 + {taskLanguages(task).join(', ')}</b>}
              {task.status !== 'terminado' && progress > 0 && <b className="font-semibold text-rosa-deep"> · {Math.round(progress * 100)}% copiado</b>}
            </p>
            {/* Vale's note in sight on the card itself, before and after it is finished (the whole note is inside the CV). */}
            <p className="mt-1 h-4 truncate text-xs leading-4 text-ink" title={task.notes || undefined}>{task.notes && <><span aria-hidden>📝 </span>{task.notes}</>}</p>
          </button>
          {action}
          {children && !onOpen && <ChevronDown aria-hidden className={`h-4 w-4 shrink-0 text-piedra transition-transform ${expanded ? 'rotate-180' : ''}`} />}
        </div>
      </div>
      {/* How much was copied, as a thin bar along the bottom edge. */}
      {task.status !== 'terminado' && progress > 0 && <span aria-hidden className="absolute bottom-0 left-0 h-1 bg-rosa" style={{ width: `${Math.round(progress * 100)}%` }} />}
      {expanded && children && <div className="border-t border-line px-3 py-3">{children}</div>}
    </li>
  )

}
