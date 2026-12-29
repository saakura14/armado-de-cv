'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Loader2, ShieldCheck } from 'lucide-react'
import { WhatsAppIcon } from '@/components/whatsapp-icon'
import { whatsappUrl } from '@/lib/catalog'
import { FORM_PACKS, LAST_FORM_KEY } from '@/lib/client-form'
import { errorMessage, supabase } from '@/lib/supabase'

/**
 * armadodecv.com/datos: the one link Vale sends to everybody (like her old Google form), for customers whose order is
 * not in the panel yet. They pick the pack and go on to their own form (/datos/<token>), which waits in Pedidos until
 * she joins it to an order.
 */
export default function StartFormPage() {
  const router = useRouter()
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

  return (
    <section className="bg-arena/40 px-4 py-10 sm:px-6 lg:py-16">
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="rounded-[28px] bg-ciruela p-6 text-white sm:p-8">
          <h1 className="font-script text-5xl leading-none text-petalo">Tus datos para el CV</h1>
          <p className="mt-3 text-sm leading-relaxed text-white/85">Completá tus datos y subí tu CV actual, si tenés. Te lleva unos 10 minutos y con eso ya puedo empezar.</p>
        </div>

        {last && (
          <button type="button" onClick={() => router.push(`/datos/${last}`)} className="flex w-full items-center justify-between gap-3 rounded-[28px] border border-rosa/40 bg-white p-5 text-left sm:px-8">
            <span><span className="block font-display text-base font-bold text-ciruela">Seguir con el que empezaste</span><span className="block text-sm text-piedra">Tenés un formulario guardado en este dispositivo.</span></span>
            <ArrowRight className="h-5 w-5 shrink-0 text-rosa" />
          </button>
        )}

        <div className="rounded-[28px] bg-white p-6 shadow-[0_22px_44px_-30px_rgba(67,32,44,0.55)] sm:p-8">
          <h2 className="font-display text-lg font-bold text-ciruela">¿Qué pack elegiste?</h2>
          <ul className="mt-4 space-y-2">
            {FORM_PACKS.map((pack) => (
              <li key={pack.id}>
                <button type="button" onClick={() => start(pack.id)} disabled={busy !== null} className="flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border border-line px-4 py-3 text-left transition-colors hover:border-rosa hover:bg-petalo-wash disabled:opacity-60">
                  <span><span className="block font-display text-sm font-bold text-ciruela">{pack.name}</span><span className="block text-xs text-piedra">{pack.text}</span></span>
                  {busy === pack.id ? <Loader2 className="h-5 w-5 shrink-0 animate-spin text-rosa" /> : <ArrowRight className="h-5 w-5 shrink-0 text-rosa" />}
                </button>
              </li>
            ))}
          </ul>
          {error && <p role="alert" className="mt-4 rounded-xl bg-petalo-wash px-3 py-2 text-sm font-semibold text-rosa-deep">{error}</p>}
          <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-xs text-piedra"><ShieldCheck className="h-4 w-4 shrink-0" />Tus datos y archivos los uso solo para armar tu pedido.</p>
        </div>

        <p className="text-center text-sm text-piedra">¿Alguna duda? <a href={whatsappUrl('¡Hola! Tengo una duda con el formulario de datos.')} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-rosa-deep hover:underline"><WhatsAppIcon className="h-4 w-4 text-whatsapp" />Escribime por WhatsApp</a></p>
      </div>
    </section>
  )
}
