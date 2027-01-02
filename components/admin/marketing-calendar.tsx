'use client'

import { useCallback, useEffect, useState } from 'react'
import { Check, ChevronLeft, ChevronRight, Copy, ExternalLink, Plus, Trash2, X } from 'lucide-react'
import { monthLabel, shiftMonth } from '@/lib/dashboard'
import { HOLIDAYS } from '@/lib/holidays'
import { PIECE_FORMAT, PIECE_STATUS, hourOf, longDay, monthGrid, todayKey, type Piece, type PieceFormat, type PieceStatus } from '@/lib/marketing'
import { errorMessage, supabase } from '@/lib/supabase'
import { Button, Field, inputClass, useBackdropClose, useFlash } from './ui'

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const blank = (day: string): Piece => ({ id: '', day, at: '21:00', format: 'carrusel', title: '', body: '', link: null, status: 'idea' })

/** The content calendar: a month at a glance on the computer, the days with something on the phone. */
export function MarketingCalendar({ pieces, open, onOpen, onChanged }: { pieces: Piece[]; open: Piece | null; onOpen: (piece: Piece | null) => void; onChanged: () => void }) {
  const today = todayKey()
  const [month, setMonth] = useState(today.slice(0, 7))
  const shown = pieces.filter((piece) => piece.status !== 'descartada')
  const on = (day: string) => shown.filter((piece) => piece.day === day)
  const days = monthGrid(month)
  // On the phone: the days of the month with something, and the ones to come that are still empty.
  const list = days.filter((day) => day.slice(0, 7) === month && (on(day).length > 0 || day >= today))
  const close = useCallback(() => onOpen(null), [onOpen])

  return (
    <section aria-labelledby="calendar-title">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h2 id="calendar-title" className="font-display text-base font-bold text-ciruela">Calendario</h2>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={() => setMonth(shiftMonth(month, -1))} aria-label="Mes anterior" className="rounded-xl border border-line bg-white p-2 text-ciruela"><ChevronLeft className="h-4 w-4" /></button>
          <span className="min-w-32 text-center font-display text-sm font-bold text-ink">{monthLabel(month)}</span>
          <button type="button" onClick={() => setMonth(shiftMonth(month, 1))} aria-label="Mes siguiente" className="rounded-xl border border-line bg-white p-2 text-ciruela"><ChevronRight className="h-4 w-4" /></button>
          <Button onClick={() => onOpen(blank(month === today.slice(0, 7) ? today : `${month}-01`))}><Plus className="h-4 w-4" />Sumar</Button>
        </div>
      </div>

      <div className="acv-card hidden overflow-hidden md:block">
        <div className="grid grid-cols-7 border-b border-line bg-papel">{WEEKDAYS.map((name) => <p key={name} className="px-2 py-1.5 font-display text-xs font-bold text-piedra">{name}</p>)}</div>
        <div className="grid grid-cols-7">
          {days.map((day) => (
            <div key={day} className={`group min-h-24 border-b border-r border-line p-1.5 [&:nth-child(7n)]:border-r-0 ${day.slice(0, 7) === month ? '' : 'opacity-45'}`}>
              <div className="flex items-center justify-between gap-1">
                <span className={`flex h-6 min-w-6 items-center justify-center rounded-full px-1 font-display text-xs font-bold ${day === today ? 'acv-grad' : 'text-piedra'}`}>{Number(day.slice(8))}</span>
                {HOLIDAYS[day] && <span className="truncate text-[10px] text-piedra" title={HOLIDAYS[day]}>{HOLIDAYS[day]}</span>}
                <button type="button" onClick={() => onOpen(blank(day))} aria-label={`Sumar algo el ${longDay(day)}`} className="rounded-lg p-1 text-piedra opacity-0 hover:bg-petalo-wash focus:opacity-100 group-hover:opacity-100"><Plus className="h-3.5 w-3.5" /></button>
              </div>
              <div className="mt-1 space-y-1">{on(day).map((piece) => <Chip key={piece.id} piece={piece} onOpen={onOpen} />)}</div>
            </div>
          ))}
        </div>
      </div>

      <ul className="acv-card divide-y divide-line px-3.5 py-1 md:hidden">
        {list.map((day) => (
          <li key={day} className="flex items-start gap-3 py-2.5">
            <span className="w-11 shrink-0 text-center">
              <span className="block text-[11px] text-piedra">{WEEKDAYS[(new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7]}</span>
              <span className={`mx-auto flex h-7 w-7 items-center justify-center rounded-full font-display text-sm font-bold ${day === today ? 'acv-grad' : 'text-ink'}`}>{Number(day.slice(8))}</span>
            </span>
            <div className="min-w-0 flex-1 space-y-1">
              {HOLIDAYS[day] && <p className="text-[11px] text-piedra">{HOLIDAYS[day]}</p>}
              {on(day).map((piece) => <Chip key={piece.id} piece={piece} onOpen={onOpen} />)}
              {!on(day).length && <button type="button" onClick={() => onOpen(blank(day))} className="flex min-h-9 items-center gap-1 text-xs font-semibold text-piedra"><Plus className="h-3.5 w-3.5" />Sin nada todavía</button>}
            </div>
          </li>
        ))}
      </ul>

      <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Estados">
        {(Object.keys(PIECE_STATUS) as PieceStatus[]).filter((id) => id !== 'descartada').map((id) => <li key={id} className={`rounded-full px-2 py-0.5 font-display text-[11px] font-bold ${PIECE_STATUS[id].tone}`}>{PIECE_STATUS[id].label}</li>)}
      </ul>

      {open && <PieceDialog key={open.id || open.day} piece={open} onClose={close} onSaved={onChanged} />}
    </section>
  )
}

function Chip({ piece, onOpen }: { piece: Piece; onOpen: (piece: Piece) => void }) {
  return (
    <button type="button" onClick={() => onOpen(piece)} title={`${PIECE_FORMAT[piece.format]} · ${PIECE_STATUS[piece.status].label}: ${piece.title}`} className={`block w-full rounded-lg px-1.5 py-1 text-left text-[11px] leading-tight hover:brightness-105 ${PIECE_STATUS[piece.status].tone}`}>
      <span className="block font-bold">{hourOf(piece.at)} {PIECE_FORMAT[piece.format]}</span>
      <span className="line-clamp-2">{piece.title}</span>
    </button>
  )
}

/** One piece: when it goes out, its text and where it stands. Saving here doesn't touch Instagram. */
function PieceDialog({ piece, onClose, onSaved }: { piece: Piece; onClose: () => void; onSaved: () => void }) {
  const backdrop = useBackdropClose(onClose)
  const [form, setForm] = useState({ ...piece, at: hourOf(piece.at), link: piece.link ?? '' })
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const flash = useFlash()

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [onClose])

  async function save(status: PieceStatus = form.status) {
    setBusy(true)
    const row = { day: form.day, at: form.at || null, format: form.format, title: form.title.trim(), body: form.body.trim(), link: form.link.trim() || null, status, updated_at: new Date().toISOString() }
    const { error } = piece.id ? await supabase.from('marketing_calendar').update(row).eq('id', piece.id) : await supabase.from('marketing_calendar').insert(row)
    setBusy(false)
    if (error) { flash.show('error', /link/.test(error.message) ? 'El link tiene que empezar con https://' : errorMessage(error)); return }
    onSaved(); onClose()
  }

  async function remove() {
    if (!window.confirm(`¿Borrar "${piece.title}" del calendario? No se puede deshacer.${piece.status === 'programada' ? ' En Instagram sigue programada.' : ''}`)) return
    const { error } = await supabase.from('marketing_calendar').delete().eq('id', piece.id)
    if (error) flash.show('error', errorMessage(error)); else { onSaved(); onClose() }
  }

  const set = (change: Partial<typeof form>) => setForm((current) => ({ ...current, ...change }))
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ciruela/55 backdrop-blur-sm sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="piece-title" {...backdrop}>
      <div className="flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-[28px] bg-blanco shadow-2xl sm:max-w-xl sm:rounded-[28px]">
        <div className="flex items-start justify-between gap-4 bg-ciruela px-5 py-4 text-white sm:px-7">
          <p id="piece-title" className="font-display text-lg font-bold">{piece.id ? piece.title : 'Sumar al calendario'}</p>
          <button type="button" onClick={onClose} className="rounded-full bg-white/15 p-2 hover:bg-white/25" aria-label="Cerrar"><X className="h-5 w-5" /></button>
        </div>
        <div className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7">
          <Field label="Título"><input value={form.title} maxLength={200} onChange={(event) => set({ title: event.target.value })} className={inputClass} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Día"><input type="date" value={form.day} onChange={(event) => set({ day: event.target.value })} className={inputClass} /></Field>
            <Field label="Hora"><input type="time" value={form.at} onChange={(event) => set({ at: event.target.value })} className={inputClass} /></Field>
            <Field label="Formato"><select value={form.format} onChange={(event) => set({ format: event.target.value as PieceFormat })} className={inputClass}>{(Object.keys(PIECE_FORMAT) as PieceFormat[]).map((id) => <option key={id} value={id}>{PIECE_FORMAT[id]}</option>)}</select></Field>
            <Field label="Estado"><select value={form.status} onChange={(event) => set({ status: event.target.value as PieceStatus })} className={inputClass}>{(Object.keys(PIECE_STATUS) as PieceStatus[]).map((id) => <option key={id} value={id}>{PIECE_STATUS[id].label}</option>)}</select></Field>
          </div>
          <Field label="Texto y placas"><textarea rows={10} value={form.body} onChange={(event) => set({ body: event.target.value })} className={inputClass} /></Field>
          <div className="flex flex-wrap gap-2">
            {form.body.trim() && <Button variant="secondary" onClick={() => navigator.clipboard.writeText(form.body).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1500) }, () => undefined)}><Copy className="h-4 w-4" />{copied ? 'Copiado' : 'Copiar el texto'}</Button>}
            {/^https?:\/\//.test(form.link) && <a href={form.link} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-rosa-deep hover:underline"><ExternalLink className="h-4 w-4" />Abrir el link</a>}
          </div>
          <Field label="Link (página, diseño o publicación)"><input type="url" value={form.link} placeholder="https://" onChange={(event) => set({ link: event.target.value })} className={inputClass} /></Field>
          <p className="text-xs text-piedra">Cambiar algo acá no lo cambia en Instagram: si ya está programada en Meta, hay que corregirla también ahí.</p>
        </div>
        <div className="border-t border-line bg-white px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 sm:px-7 sm:pb-5">
          {flash.node && <div className="mb-2">{flash.node}</div>}
          <div className="flex flex-wrap justify-end gap-2">
            {piece.id && <Button variant="danger" className="mr-auto" onClick={remove}><Trash2 className="h-4 w-4" />Borrar</Button>}
            <Button variant={piece.status === 'para_aprobar' ? 'secondary' : 'primary'} busy={busy} disabled={!form.title.trim() || !form.day} onClick={() => save()}>Guardar</Button>
            {piece.status === 'para_aprobar' && <Button busy={busy} disabled={!form.title.trim()} onClick={() => save('aprobada')}><Check className="h-4 w-4" />Aprobar</Button>}
          </div>
        </div>
      </div>
    </div>
  )
}
