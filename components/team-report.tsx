'use client'

import { useCallback, useEffect, useState } from 'react'
import { CheckCircle2, Clock, Loader2, Send, X } from 'lucide-react'
import { ReportAsk } from '@/components/team-cheer'
import { sectionsOf } from '@/components/team-task-card'
import { errorMessage, supabase } from '@/lib/supabase'
import type { TeamReport, TeamTask } from '@/lib/team'

/** What can be wrong in a text: one tap says it, the comment is optional except for "Otra cosa". */
const REPORT_KINDS = ['Ortografía', 'Un dato no coincide', 'Falta información', 'Está repetido o cortado', 'Otra cosa']
const QUOTE_MAX = 600

/** The mistakes one team member reported (chat messages with `report`), newest first and live. */
export function useTeamReports(memberId: string | null | undefined) {
  const [reports, setReports] = useState<TeamReport[]>([])
  // The panel and its preview can be on screen at once: each one needs its own channel name.
  const [channelId] = useState(() => Math.random().toString(36).slice(2))
  const reload = useCallback(() => {
    if (!memberId) return
    supabase.from('team_messages').select('id, member_id, task_id, body, report, created_at, fixed_at').eq('member_id', memberId).not('report', 'is', null).order('created_at', { ascending: false }).limit(200)
      .then(({ data, error }) => { if (!error) setReports((data as TeamReport[] | null) ?? []) })
  }, [memberId])
  useEffect(() => {
    setReports([])
    if (!memberId) return
    reload()
    const channel = supabase.channel(`team-reports-${memberId}-${channelId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'team_messages', filter: `member_id=eq.${memberId}` }, reload)
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [memberId, channelId, reload])
  return { reports, reload }
}

/** The label on a CV of the list: something reported and waiting, or already fixed by Vale. */
export function ReportTag({ reports }: { reports: TeamReport[] }) {
  if (!reports.length) return null
  const open = reports.some((report) => !report.fixed_at)
  return <span className={`shrink-0 rounded-full px-2 py-px font-display text-[11px] font-bold ${open ? 'bg-[#ffe9c2] text-[#7a4a00]' : 'bg-whatsapp/15 text-whatsapp'}`}>{open ? '⚠️ Error reportado' : '✅ Corregido'}</span>
}

/** What he reported about one CV and whether Vale already fixed it. */
export function ReportStatus({ reports }: { reports: TeamReport[] }) {
  if (!reports.length) return null
  return (
    <ul className="space-y-1.5" aria-label="Errores que reportaste">
      {reports.map((report) => (
        <li key={report.id} className={`flex items-start gap-2 rounded-2xl px-3.5 py-2.5 text-sm ${report.fixed_at ? 'bg-whatsapp/10 text-ink' : 'bg-[#ffe9c2] text-[#4d2f00]'}`}>
          {report.fixed_at ? <CheckCircle2 aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-whatsapp" /> : <Clock aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />}
          <span className="min-w-0">
            <b>{report.fixed_at ? 'Vale ya lo revisó' : 'Reportado, Vale lo está viendo'}:</b> {report.report.label} · {report.report.kind}
            {report.report.quote && <span className="block truncate text-xs opacity-80">«{report.report.quote}»</span>}
          </span>
        </li>
      ))}
    </ul>
  )
}

/**
 * "Reportar error": which text, what is wrong and the exact bit (it comes filled in when he had it selected).
 * It is sent as a chat message about that CV, so Vale gets the notification. In the preview nothing is sent.
 */
export function ReportSheet({ task, section, quote: initialQuote, preview, memberId, onClose, onSent }: {
  task: TeamTask; section?: string; quote?: string; preview?: boolean; memberId: string; onClose: () => void; onSent: () => void
}) {
  const sections = sectionsOf(task)
  const [where, setWhere] = useState(sections.find((item) => item.id === section)?.id ?? sections[0].id)
  const [kind, setKind] = useState('')
  const [quote, setQuote] = useState((initialQuote ?? '').trim().slice(0, QUOTE_MAX))
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])
  const ready = Boolean(kind) && Boolean(quote.trim() || comment.trim())

  async function send() {
    if (!ready || busy) return
    if (preview) { onSent(); return }
    setBusy(true); setError('')
    const label = sections.find((item) => item.id === where)?.label ?? 'CV'
    const body = [`⚠️ Error en: ${label} · ${kind}`, quote.trim() && `«${quote.trim()}»`, comment.trim()].filter(Boolean).join('\n')
    const { data, error: sendError } = await supabase.from('team_messages')
      .insert({ member_id: memberId, sender: 'member', body, task_id: task.id, report: { section: where, label, kind, quote: quote.trim() } }).select('id').single()
    setBusy(false)
    if (sendError) { setError(errorMessage(sendError)); return }
    supabase.functions.invoke('notify-admin', { body: { kind: 'chat', message_id: (data as { id: string }).id } }).then(() => undefined, () => undefined)
    onSent()
  }

  const chip = (active: boolean) => `rounded-full border px-3.5 py-2 font-display text-xs font-bold ${active ? 'border-ciruela bg-ciruela text-white' : 'border-line bg-white text-ciruela hover:border-ciruela'}`
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-ciruela/70 backdrop-blur-sm sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Reportar un error">
      <div className="relative flex max-h-[92dvh] w-full max-w-md animate-[sheet_0.25s_ease-out] flex-col overflow-hidden rounded-t-3xl bg-blanco shadow-2xl sm:rounded-3xl">
        <ReportAsk />
        <button type="button" onClick={onClose} aria-label="Cerrar" className="absolute right-3 top-3 rounded-full bg-black/30 p-2 text-white hover:bg-black/50"><X className="h-4 w-4" /></button>
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
          <p className="text-sm text-piedra"><b className="text-ink">{task.client_name}</b>{task.order_number ? ` #${task.order_number}` : ''} · {task.pack_name}</p>
          <div>
            <p className="font-display text-sm font-bold text-ciruela">¿En qué texto?</p>
            <div role="radiogroup" aria-label="En qué texto" className="mt-1.5 flex flex-wrap gap-1.5">
              {sections.map((item) => <button key={item.id} type="button" role="radio" aria-checked={where === item.id} onClick={() => setWhere(item.id)} className={chip(where === item.id)}>{item.label}</button>)}
            </div>
          </div>
          <div>
            <p className="font-display text-sm font-bold text-ciruela">¿Qué pasa?</p>
            <div role="radiogroup" aria-label="Qué pasa" className="mt-1.5 flex flex-wrap gap-1.5">
              {REPORT_KINDS.map((item) => <button key={item} type="button" role="radio" aria-checked={kind === item} onClick={() => setKind(item)} className={chip(kind === item)}>{item}</button>)}
            </div>
          </div>
          <label className="block font-display text-sm font-bold text-ciruela">La parte que está mal
            <textarea value={quote} maxLength={QUOTE_MAX} onChange={(event) => setQuote(event.target.value)} rows={2} placeholder="Copiala o escribila acá" className="mt-1.5 w-full rounded-2xl border border-line bg-white px-3 py-2.5 font-sans text-base font-normal text-ink outline-none focus:border-rosa sm:text-sm" />
          </label>
          <label className="block font-display text-sm font-bold text-ciruela">Contale a Vale <span className="font-normal text-piedra">(opcional si ya pusiste la parte)</span>
            <textarea value={comment} maxLength={1500} onChange={(event) => setComment(event.target.value)} rows={2} placeholder="Ej: arriba dice 2022 y abajo 2021" className="mt-1.5 w-full rounded-2xl border border-line bg-white px-3 py-2.5 font-sans text-base font-normal text-ink outline-none focus:border-rosa sm:text-sm" />
          </label>
          {error && <p role="alert" className="rounded-xl bg-petalo-wash px-3 py-2 text-sm font-semibold text-rosa-deep">{error}</p>}
        </div>
        <div className="border-t border-line px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3">
          <button type="button" onClick={send} disabled={!ready || busy} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-rosa px-4 font-display text-sm font-bold text-white hover:bg-rosa-deep disabled:opacity-40">
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-4 w-4" />}Avisarle a Vale
          </button>
          {!ready && <p className="mt-1.5 text-center text-xs text-piedra">{kind ? 'Poné la parte que está mal o contá qué viste.' : 'Elegí qué pasa.'}</p>}
        </div>
      </div>
    </div>
  )
}
