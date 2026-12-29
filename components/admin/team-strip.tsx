'use client'

import { useCallback, useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { TASK_SELECT, todayWork, type TeamMember, type TeamTask } from '@/lib/team'
import { teamStatus } from '@/lib/team-activity'
import { useTeamLog } from './use-team-log'

/** The dot next to someone's name: green and beating while they have their panel open. */
export function LiveDot({ active }: { active: boolean }) {
  return <span aria-hidden className={`h-2.5 w-2.5 shrink-0 rounded-full ${active ? 'animate-[acv-live_1.8s_infinite] bg-whatsapp' : 'bg-piedra/40'}`} />
}

/** On Inicio: what the team is doing, what they finished today and what they have left. It opens Equipo. */
export function TeamStrip({ onOpen }: { onOpen: () => void }) {
  const [member, setMember] = useState<TeamMember | null>(null)
  const [tasks, setTasks] = useState<TeamTask[]>([])
  const log = useTeamLog(member?.id, 1)

  const load = useCallback(async () => {
    const { data } = await supabase.from('team_members').select('*').eq('active', true).order('created_at').limit(1).maybeSingle()
    setMember(data as TeamMember | null)
    if (!data) return
    const since = new Date(Date.now() - 2 * 864e5).toISOString()
    const { data: rows } = await supabase.from('team_tasks').select(TASK_SELECT).eq('member_id', data.id).or(`status.neq.terminado,finished_at.gte.${since}`)
    setTasks((rows as TeamTask[] | null) ?? [])
  }, [])

  useEffect(() => {
    load()
    let timer: number | undefined
    const soon = () => { window.clearTimeout(timer); timer = window.setTimeout(load, 700) }
    const channel = supabase.channel('admin-team-strip').on('postgres_changes', { event: '*', schema: 'public', table: 'team_tasks' }, soon).subscribe()
    return () => { window.clearTimeout(timer); supabase.removeChannel(channel) }
  }, [load])

  if (!member || !log) return null
  const status = teamStatus(member.name.split(' ')[0], log.visits[0], tasks)
  const pending = tasks.filter((task) => task.status !== 'terminado').length
  return (
    <button type="button" onClick={onOpen} className="acv-card flex w-full items-center gap-3 px-4 py-3 text-left transition-transform hover:-translate-y-0.5">
      <LiveDot active={status.active} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-display text-sm font-bold text-ink">{status.title}</span>
        <span className="block truncate text-xs text-piedra">Hoy terminó {todayWork(tasks).count} · {pending === 1 ? 'le queda 1' : `le quedan ${pending}`}</span>
      </span>
      <span className="inline-flex shrink-0 items-center gap-1 font-display text-xs font-bold text-rosa-deep">Ver<ArrowRight className="h-3.5 w-3.5" /></span>
    </button>
  )
}
