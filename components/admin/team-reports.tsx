'use client'

import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { sectionsOf } from '@/components/team-task-card'
import { formatDate } from '@/lib/orders'
import { errorMessage, supabase } from '@/lib/supabase'
import type { TeamReport, TeamTask } from '@/lib/team'
import { Button, cardClass, inputClass, useFlash } from './ui'

/** The columns to save when one of the texts of a task changes (a translation lives inside `translations`). */
function withSection(task: TeamTask, section: string, text: string): Partial<TeamTask> | null {
  if (section === 'moderno') return { cv_modern: text }
  if (section === 'ats') return { cv_ats: text }
  if (section === 'carta') return { letter: text }
  const [kind, position] = section.split('-')
  const index = Number(position)
  if (!task.translations?.[index]) return null
  return { translations: task.translations.map((version, at) => (at !== index ? version : kind === 'moderno' ? { ...version, cv_modern: text } : { ...version, cv_ats: text })) }
}

/** One reported mistake: what he found and the text to correct right there. Saving it tells him in the chat. */
function ReportCard({ report, task, name, onChanged }: { report: TeamReport; task?: TeamTask; name: string; onChanged: () => void }) {
  const original = task ? sectionsOf(task).find((item) => item.id === report.report.section)?.text ?? '' : ''
  const [text, setText] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const flash = useFlash()
  const comment = report.body.split('\n').slice(1).join('\n').replace(`«${report.report.quote}»`, '').trim()

  async function close(message: string) {
    const { error } = await supabase.rpc('admin_team_report_fixed', { p_message: report.id })
    if (error) { flash.show('error', errorMessage(error)); return }
    // He finds out in the chat and with a notification.
    const { data } = await supabase.from('team_messages').insert({ member_id: report.member_id, sender: 'admin', body: message, task_id: report.task_id }).select('id').single()
    if (data) supabase.functions.invoke('notify-admin', { body: { kind: 'chat', message_id: (data as { id: string }).id } }).then(() => undefined, () => undefined)
    onChanged()
  }
  async function save() {
    if (!task || text === null || !text.trim()) return
    const changes = withSection(task, report.report.section, text.trim())
    if (!changes) { flash.show('error', 'Ese texto ya no está en este CV.'); return }
    setBusy(true)
    const { error } = await supabase.from('team_tasks').update(changes).eq('id', task.id)
    if (error) flash.show('error', errorMessage(error))
    else await close(`✅ Corregí el texto (${report.report.label}). Volvé a copiar esa parte.`)
    setBusy(false)
  }
  async function dismiss() {
    setBusy(true)
    await close(`👍 Lo revisé (${report.report.label}): está bien así, seguí tranqui.`)
    setBusy(false)
  }

  return (
    <li className="rounded-2xl border border-line p-3.5">
      <p className="flex flex-wrap items-baseline gap-x-2 text-sm"><b className="text-ink">{task ? `${task.client_name} #${task.order_number}` : 'CV que ya no está asignado'}</b><span className="text-xs text-piedra">{report.report.label} · {formatDate(report.created_at, true)}</span></p>
      <p className="mt-1.5"><span className="rounded-full bg-[#ffe9c2] px-2.5 py-0.5 font-display text-[11px] font-bold text-[#7a4a00]">{report.report.kind}</span></p>
      {report.report.quote && <p className="mt-2 whitespace-pre-wrap break-words border-l-4 border-rosa/40 pl-3 text-sm text-ink">{report.report.quote}</p>}
      {comment && <p className="mt-2 whitespace-pre-wrap break-words text-sm text-piedra"><b className="text-ink">{name}:</b> {comment}</p>}
      {text === null ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {original && <Button onClick={() => setText(original)}>Corregir el texto</Button>}
          <Button variant="secondary" busy={busy} onClick={dismiss}>Está bien así</Button>
        </div>
      ) : (
        <div className="mt-3 space-y-2">
          <label className="block text-xs font-semibold uppercase tracking-wider text-piedra">{report.report.label}
            <textarea value={text} onChange={(event) => setText(event.target.value)} rows={14} className={`${inputClass} normal-case leading-relaxed tracking-normal`} />
          </label>
          <div className="flex flex-wrap gap-2">
            <Button variant="success" busy={busy} disabled={!text.trim() || text.trim() === original.trim()} onClick={save}>Guardar y avisarle</Button>
            <Button variant="secondary" disabled={busy} onClick={() => setText(null)}>Cancelar</Button>
          </div>
          <p className="text-xs text-piedra">Cambia el texto que ve {name}. Si el CV ya está armado en Canva, hay que cambiarlo también ahí.</p>
        </div>
      )}
      {flash.node && <div className="mt-2">{flash.node}</div>}
    </li>
  )
}

/** The mistakes the team member found and Vale didn't answer yet, on top of Equipo. */
export function TeamReports({ reports, tasks, name, onChanged }: { reports: TeamReport[]; tasks: TeamTask[]; name: string; onChanged: () => void }) {
  const open = reports.filter((report) => !report.fixed_at)
  if (!open.length) return null
  return (
    <section className={cardClass} aria-labelledby="reports-title">
      <h2 id="reports-title" className="flex items-center gap-2 font-display text-base font-bold text-ciruela"><AlertTriangle aria-hidden className="h-5 w-5 text-[#c77700]" />{name} encontró {open.length === 1 ? 'un error' : `${open.length} errores`}</h2>
      <ul className="mt-3 space-y-3">
        {open.map((report) => <ReportCard key={report.id} report={report} task={tasks.find((task) => task.id === report.task_id)} name={name} onChanged={onChanged} />)}
      </ul>
    </section>
  )
}
