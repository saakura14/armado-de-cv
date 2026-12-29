'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { PackPicker } from '@/components/data-form'
import { LAST_FORM_KEY } from '@/lib/client-form'
import { usePublishedSetup } from '@/lib/form-setup'
import { errorMessage, supabase } from '@/lib/supabase'

/**
 * armadodecv.com/datos: the one link Vale sends to everybody (like her old Google form), for customers whose order is
 * not in the panel yet. They pick the pack and go on to their own form (/datos/<token>), which waits in Pedidos until
 * she joins it to an order.
 */
export default function StartFormPage() {
  const router = useRouter()
  const setup = usePublishedSetup()
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState('')
  // A form started on this device and not sent yet.
  const [last, setLast] = useState<string | null>(null)

  useEffect(() => {
    try { setLast(window.localStorage.getItem(LAST_FORM_KEY)) } catch { /* private mode */ }
  }, [])

  async function start(pack: string) {
    setBusy(pack); setError('')
    const { data, error: failure } = await supabase.rpc('client_form_start', { p_pack: pack === 'no-se' ? null : pack })
    if (failure || !data) { setError(errorMessage(failure)); setBusy(null); return }
    try { window.localStorage.setItem(LAST_FORM_KEY, data as string) } catch { /* nothing kept */ }
    router.push(`/datos/${data as string}`)
  }

  if (!setup) return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-rosa" /></div>
  return (
    <section className="bg-arena/40 px-4 py-10 sm:px-6 lg:py-16">
      <PackPicker setup={setup} busy={busy} error={error} unsent={Boolean(last)} onStart={start} onResume={() => router.push(`/datos/${last}`)} />
    </section>
  )
}
