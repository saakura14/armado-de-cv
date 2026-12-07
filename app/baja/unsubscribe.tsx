'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Loader2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'

/**
 * Reads the private token of the link and stops the emails for that person: the Test ATS follow-up or, with
 * ?tipo=alertas, the job alerts.
 */
export function Unsubscribe() {
  const [state, setState] = useState<'working' | 'done' | 'invalid'>('working')
  const [alerts, setAlerts] = useState(false)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const token = params.get('t') ?? ''
    const isAlerts = params.get('tipo') === 'alertas'
    setAlerts(isAlerts)
    if (!/^[0-9a-f-]{36}$/i.test(token)) { setState('invalid'); return }
    supabase.rpc(isAlerts ? 'job_alert_unsubscribe' : 'ats_unsubscribe', { p_token: token }).then(({ data, error }) => setState(!error && data ? 'done' : 'invalid'))
  }, [])

  if (state === 'working') return <Loader2 className="mx-auto h-6 w-6 animate-spin text-rosa" />
  return (
    <>
      <p className="font-script text-5xl text-rosa">{state === 'done' ? 'Listo' : 'Link no válido'}</p>
      <p className="mt-3 text-piedra">{state === 'done'
        ? (alerts ? 'No te voy a mandar más búsquedas. Si cambiás de idea, te volvés a anotar en armadodecv.com/empleos. ¡Mucha suerte!' : 'No te voy a mandar más mails por el test ATS. ¡Mucha suerte en tu búsqueda!')
        : 'No encontré ese pedido de baja. Si querés dejar de recibir mails, respondé el mail que te llegó y lo hago a mano.'}</p>
      <Link href={alerts ? '/empleos' : '/'} className="mt-6 inline-block font-semibold text-rosa-deep underline">{alerts ? 'Ver las búsquedas abiertas' : 'Ir a Armado de CV'}</Link>
    </>
  )
}
