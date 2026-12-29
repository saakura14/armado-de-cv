'use client'

import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Activity, Log, MemberMessage, Visit } from '@/lib/team-activity'

/** The last `days` days of a team member: visits, steps on the CVs and messages. Only Vale can read them. It updates live. */
export function useTeamLog(memberId: string | undefined, days: number): Omit<Log, 'tasks'> | null {
  const [log, setLog] = useState<Omit<Log, 'tasks'> | null>(null)
  const [channelId] = useState(() => Math.random().toString(36).slice(2))

  const load = useCallback(async () => {
    if (!memberId) return
    const since = new Date(Date.now() - days * 864e5).toISOString()
    const [recent, last, activity, messages] = await Promise.all([
      supabase.from('team_sessions').select('*').eq('member_id', memberId).gte('started_at', since).order('started_at', { ascending: false }).limit(300),
      // The last visit, even if it was before those days.
      supabase.from('team_sessions').select('*').eq('member_id', memberId).order('started_at', { ascending: false }).limit(1),
      supabase.from('team_activity').select('id, task_id, kind, detail, created_at, updated_at').eq('member_id', memberId).gte('created_at', since).order('created_at').limit(1000),
      supabase.from('team_messages').select('id, task_id, body, report, created_at').eq('member_id', memberId).eq('sender', 'member').gte('created_at', since).limit(500),
    ])
    const visits = (recent.data as Visit[] | null) ?? []
    setLog({ visits: visits.length ? visits : (last.data as Visit[] | null) ?? [], activity: (activity.data as Activity[] | null) ?? [], messages: (messages.data as MemberMessage[] | null) ?? [] })
  }, [memberId, days])

  useEffect(() => {
    setLog(null)
    if (!memberId) return
    load()
    let timer: number | undefined
    const soon = () => { window.clearTimeout(timer); timer = window.setTimeout(load, 600) }
    const channel = supabase.channel(`team-log-${memberId}-${channelId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'team_sessions', filter: `member_id=eq.${memberId}` }, soon)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'team_activity', filter: `member_id=eq.${memberId}` }, soon)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'team_messages', filter: `member_id=eq.${memberId}` }, soon)
      .subscribe()
    return () => { window.clearTimeout(timer); supabase.removeChannel(channel) }
  }, [load, memberId, channelId])

  // "Active now" and the minutes age by themselves, without new signals.
  const [, setTick] = useState(0)
  useEffect(() => { const timer = window.setInterval(() => setTick((value) => value + 1), 30000); return () => window.clearInterval(timer) }, [])
  return log
}
