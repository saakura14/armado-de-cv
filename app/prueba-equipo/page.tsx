'use client'
import { TeamView, EXAMPLE_TASK } from '@/components/team-view'
import { TeamReports } from '@/components/admin/team-reports'
import { ReportStatus, ReportTag } from '@/components/team-report'
import type { TeamReport, TeamTask } from '@/lib/team'
const base: TeamTask = { ...EXAMPLE_TASK, order_number: 300, has_letter: true }
const tasks: TeamTask[] = [
  { ...base, id: '00000000-0000-4000-8000-000000000001', status: 'haciendo', started_at: new Date().toISOString() },
  { ...base, id: '00000000-0000-4000-8000-000000000002', order_number: 301, client_name: 'Lucas Romero', pack_name: 'Pack Simple', urgent: true, notes: null },
  { ...base, id: '00000000-0000-4000-8000-000000000003', order_number: 299, client_name: 'Ana Suárez', status: 'terminado', finished_at: new Date().toISOString() },
]
const report = (id: string, fixed: boolean): TeamReport => ({ id, member_id: 'x', task_id: tasks[0].id, created_at: new Date().toISOString(), fixed_at: fixed ? new Date().toISOString() : null, body: '⚠️ Error en: CV ATS · Un dato no coincide\n«Licenciatura en Relaciones del Trabajo, UBA (2021)»\nEn el moderno dice otra cosa', report: { section: 'ats', label: 'CV ATS', kind: 'Un dato no coincide', quote: 'Licenciatura en Relaciones del Trabajo, UBA (2021)' } })
export default function Page() {
  return (
    <div>
      <TeamView member={{ id: '00000000-0000-4000-8000-0000000000aa', email: '', name: 'Gustavo', rate: 7000, batch_size: 10, active: true, user_id: null, created_at: '' }} tasks={tasks} payments={[]} preview onChanged={() => undefined}
        locked={[{ id: 'a', order_number: 302, client_name: 'Carla Díaz', pack_name: 'Pack Simple' }, { id: 'b', order_number: 303, client_name: 'Juan Pérez', pack_name: 'Pack Medium' }]} />
      <div id="vale" className="max-w-2xl space-y-3 bg-arena p-4"><TeamReports reports={[report('1', false)]} tasks={tasks} name="Gustavo" onChanged={() => undefined} /><ReportStatus reports={[report('1', false), report('2', true)]} /><ReportTag reports={[report('1', false)]} /> <ReportTag reports={[report('2', true)]} /></div>
    </div>
  )
}
