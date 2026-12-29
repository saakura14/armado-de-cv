'use client'

import { useCallback, useEffect, useState } from 'react'
import { BellRing, Check } from 'lucide-react'
import { WhatsAppIcon } from '@/components/whatsapp-icon'
import { errorMessage, supabase } from '@/lib/supabase'
import { yearEndLine } from '@/lib/year-end'
import { openBusinessWhatsapp, waLink } from './business-whatsapp'
import { cardClass, useFlash } from './ui'

type Alert = { id: string; created_at: string; name: string; email: string; phone: string | null; topics: string[]; zone: string | null; source: string | null; unsubscribed_at: string | null; welcome_sent_at: string | null; last_sent_at: string | null; sent_count: number; contacted_at: string | null }

// Same names as the job pages (lib/empleos.ts).
const TOPICS: Record<string, string> = {
  starbucks: 'Starbucks', burgerking: 'Burger King', laanonima: 'La Anónima', aeropuertos: 'Aeropuertos', callcenters: 'Call centers',
  findeano: 'Fiestas', shoppings: 'Shoppings', seguridad: 'Seguridad', heladerias: 'Heladerías', parquedelacosta: 'Parque de la Costa',
  toyota: 'Toyota', petroleo: 'Petróleo', decathlon: 'Decathlon', kfc: 'KFC', dota: 'DOTA', temporada: 'Temporada de verano',
}
const topicNames = (alert: Alert) => alert.topics.map((slug) => TOPICS[slug] ?? slug)
const day = (value: string) => new Date(value).toLocaleDateString('es-AR', { day: 'numeric', month: 'short' })

function message(alert: Alert) {
  const first = alert.name.trim().split(/\s+/)[0]
  return `¡Hola ${first}! Soy Vale, de Armado de CV 🌸 Vi que te anotaste para recibir las búsquedas de ${topicNames(alert).join(', ').toLowerCase()}. ¿Ya te postulaste a alguna? Antes de mandar el CV, probá gratis si pasa el filtro: www.armadodecv.com/test-ats (1 minuto). Y si preferís que te lo arme yo: CV moderno + CV ATS a $35.000, o tu primer CV a $20.000 si todavía no trabajaste.${yearEndLine()} ¿Para qué puesto estás buscando?`
}

/** People signed up for the job alerts (armadodecv.com/empleos#alertas): how many, which rubros, and who left a WhatsApp. */
export function AlertsAdmin() {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [loaded, setLoaded] = useState(false)
  const [pendingOnly, setPendingOnly] = useState(true)
  const flash = useFlash()

  const load = useCallback(async () => {
    const { data } = await supabase.from('job_alerts').select('*').order('created_at', { ascending: false }).limit(500)
    setAlerts((data as Alert[] | null) ?? [])
    setLoaded(true)
  }, [])

  useEffect(() => { load() }, [load])

  async function toggleContacted(alert: Alert) {
    const { error } = await supabase.from('job_alerts').update({ contacted_at: alert.contacted_at ? null : new Date().toISOString() }).eq('id', alert.id)
    if (error) flash.show('error', errorMessage(error)); else load()
  }

  const active = alerts.filter((alert) => !alert.unsubscribed_at)
  const week = active.filter((alert) => Date.parse(alert.created_at) > Date.now() - 7 * 24 * 60 * 60 * 1000).length
  const byTopic = Object.entries(active.reduce<Record<string, number>>((count, alert) => {
    for (const name of topicNames(alert)) count[name] = (count[name] ?? 0) + 1
    return count
  }, {})).sort((a, b) => b[1] - a[1])
  const withPhone = active.filter((alert) => alert.phone)
  const pending = withPhone.filter((alert) => !alert.contacted_at)
  const shown = pendingOnly ? pending : active

  return (
    <div className="space-y-4">
      <div className={`${cardClass} flex flex-wrap items-center gap-x-8 gap-y-2`}>
        <p className="flex items-center gap-2 font-display font-bold text-ciruela"><BellRing className="h-5 w-5 text-rosa" />Alertas de búsquedas</p>
        <p className="text-sm text-piedra"><b className="text-ciruela">{active.length}</b> anotados · <b className="text-ciruela">{week}</b> esta semana · <b className="text-ciruela">{alerts.length - active.length}</b> se dieron de baja · <b className="text-ciruela">{withPhone.length}</b> dejaron WhatsApp · <b className="text-rosa-deep">{pending.length}</b> sin escribir</p>
        <a href="/empleos#alertas" target="_blank" rel="noreferrer" className="text-sm font-semibold text-rosa-deep hover:underline">Ver el formulario</a>
        <label className="ml-auto flex items-center gap-2 text-sm text-piedra"><input type="checkbox" checked={pendingOnly} onChange={(event) => setPendingOnly(event.target.checked)} className="accent-rosa" />Solo con WhatsApp sin escribir</label>
      </div>
      {loaded && active.length === 0 && <p className="text-sm text-piedra">Todavía no se anotó nadie. Está al final de armadodecv.com/empleos y de cada página de búsquedas: mencionalo en las historias de los posts de empleos.</p>}
      {byTopic.length > 0 && <p className="text-sm text-piedra">Por rubro: {byTopic.map(([name, count]) => `${name} ${count}`).join(' · ')}</p>}
      <ul className="grid gap-3 lg:grid-cols-2">
        {shown.slice(0, 100).map((alert) => {
          const link = alert.phone ? waLink(alert.phone, message(alert)) : null
          return (
            <li key={alert.id} className={`${cardClass} ${alert.contacted_at ? 'opacity-60' : ''}`}>
              <p className="font-display font-bold text-ciruela">{alert.name}</p>
              <p className="text-xs text-piedra break-all">{alert.email}{alert.phone ? ` · ${alert.phone}` : ''}</p>
              <p className="mt-1 text-sm text-ink">{topicNames(alert).join(' · ')}{alert.zone ? ` — ${alert.zone}` : ''}</p>
              <p className="mt-1 text-xs text-piedra">Se anotó el {day(alert.created_at)}{alert.source ? ` desde /${alert.source === 'empleos' ? 'empleos' : `empleos/${alert.source}`}` : ''} · {alert.sent_count === 0 ? 'el primer mail sale en unos minutos' : `${alert.sent_count} ${alert.sent_count === 1 ? 'mail' : 'mails'}, el último el ${day(alert.last_sent_at ?? alert.created_at)}`}</p>
              {link && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <a href={link} onClick={(event) => openBusinessWhatsapp(event, link)} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center gap-2 rounded-xl bg-whatsapp px-4 py-2 font-display text-[13px] font-bold text-white"><WhatsAppIcon className="h-4 w-4" />Escribirle</a>
                  <button type="button" onClick={() => toggleContacted(alert)} className="inline-flex min-h-9 items-center gap-2 rounded-xl border border-line px-4 py-2 font-display text-[13px] font-bold text-ciruela hover:border-ciruela"><Check className="h-4 w-4" />{alert.contacted_at ? 'Marcar sin escribir' : 'Ya le escribí'}</button>
                </div>
              )}
            </li>
          )
        })}
      </ul>
      {flash.node}
    </div>
  )
}
