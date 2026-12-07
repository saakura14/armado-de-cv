'use client'

import { useState, type FormEvent } from 'react'
import { BellRing, Check, Loader2 } from 'lucide-react'
import { errorMessage, supabase } from '@/lib/supabase'
import { track } from '@/lib/pixel'

const ZONES = ['CABA', 'GBA Norte', 'GBA Oeste', 'GBA Sur', 'Interior']
const field = 'rounded-2xl border-0 bg-white px-4 py-3 text-base text-ink outline-none'

/**
 * "Avisame de búsquedas nuevas": people pick rubros (the job pages) and a zone and get today's openings by email, then
 * the new ones once a week at most (job-alerts function). On a job page that page comes ticked.
 */
export function JobAlerts({ topics, initial = [], source }: { topics: { slug: string; label: string }[]; initial?: string[]; source: string }) {
  const [chosen, setChosen] = useState<string[]>(initial)
  const [zone, setZone] = useState('')
  const [form, setForm] = useState({ name: '', email: '', phone: '', ok: false })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState<'new' | 'updated' | null>(null)

  const toggle = (slug: string) => setChosen((list) => (list.includes(slug) ? list.filter((item) => item !== slug) : [...list, slug]))

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!chosen.length) { setError('Elegí al menos un rubro.'); return }
    setBusy(true)
    setError('')
    const { data, error: rpcError } = await supabase.rpc('job_alert_subscribe', {
      p_name: form.name, p_email: form.email, p_topics: chosen, p_zone: zone || null, p_phone: form.phone || null, p_source: source,
    })
    setBusy(false)
    if (rpcError) { setError(errorMessage(rpcError)); return }
    track('Lead', { content_name: 'Alertas de búsquedas' })
    setDone((data as { new?: boolean } | null)?.new ? 'new' : 'updated')
  }

  return (
    <section id="alertas" className="scroll-mt-20 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-3xl rounded-[28px] bg-ciruela p-6 text-white sm:p-8">
        <p className="flex items-center gap-2 font-display text-xs font-semibold uppercase tracking-[0.2em] text-petalo"><BellRing className="h-4 w-4" />Alertas de búsquedas</p>
        <h2 className="mt-2 font-display text-2xl font-extrabold leading-tight sm:text-3xl">Te aviso por mail cuando aparezcan búsquedas nuevas</h2>
        {done ? (
          <div className="mt-5 rounded-2xl bg-white/10 p-5">
            <p className="flex items-center gap-2 font-display text-lg font-bold"><Check className="h-5 w-5 text-petalo" />{done === 'new' ? '¡Listo, ya estás anotado/a!' : 'Listo, actualicé tus alertas'}</p>
            <p className="mt-2 text-sm leading-relaxed text-white/85">{done === 'new'
              ? 'En unos minutos te llega un mail con las búsquedas abiertas hoy. Si no lo ves, revisá Promociones o Spam y agregame a tus contactos.'
              : 'Desde ahora te llegan las búsquedas nuevas de lo que elegiste.'}</p>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-5">
            <p className="text-sm text-white/85">Gratis, una vez por semana como máximo y solo si hay búsquedas nuevas. ¿Qué te interesa?</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {topics.map(({ slug, label }) => {
                const on = chosen.includes(slug)
                return (
                  <button key={slug} type="button" onClick={() => toggle(slug)} aria-pressed={on}
                    className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-2 font-display text-sm font-bold transition-colors ${on ? 'bg-rosa text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}>
                    {on && <Check className="h-4 w-4" />}{label}
                  </button>
                )
              })}
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <select value={zone} onChange={(event) => setZone(event.target.value)} aria-label="Zona" className={`${field} sm:col-span-2`}>
                <option value="">Todas las zonas</option>
                {ZONES.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
              <input required minLength={2} maxLength={80} value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} placeholder="Tu nombre" autoComplete="given-name" className={field} />
              <input required type="email" maxLength={120} value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} placeholder="Tu mail" autoComplete="email" className={field} />
              <input inputMode="tel" value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} placeholder="Tu WhatsApp (opcional)" autoComplete="tel" className={`${field} sm:col-span-2`} />
            </div>
            <label className="mt-4 flex items-start gap-2 text-sm leading-relaxed text-white/85">
              <input type="checkbox" required checked={form.ok} onChange={(event) => setForm((current) => ({ ...current, ok: event.target.checked }))} className="mt-1 accent-rosa" />
              <span>Quiero recibir las búsquedas por mail y que Vale me escriba sobre mi CV. Me doy de baja cuando quiera. <a href="/privacidad" className="underline">Privacidad</a></span>
            </label>
            {error && <p className="mt-3 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-rosa-deep">{error}</p>}
            <button type="submit" disabled={busy} className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-rosa px-6 py-3 font-display font-bold text-white hover:bg-rosa-deep disabled:opacity-60">
              {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <BellRing className="h-5 w-5" />}Avisame de búsquedas nuevas
            </button>
          </form>
        )}
      </div>
    </section>
  )
}
