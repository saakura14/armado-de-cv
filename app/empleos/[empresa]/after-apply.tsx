'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { FileSearch, X } from 'lucide-react'

const SHOWN = 'acv-after-apply'

/**
 * Whoever taps "Postularme" leaves for the company's portal: when they come back to this tab, a small card offers the free
 * ATS test (or the CV) before the next application. Once per visit, and it never covers the page.
 */
export function AfterApply() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    let applied = false
    const onClick = (event: MouseEvent) => {
      if ((event.target as Element | null)?.closest?.('a[data-postular]')) applied = true
    }
    const onBack = () => {
      if (!applied || document.visibilityState !== 'visible') return
      applied = false
      try {
        if (sessionStorage.getItem(SHOWN)) return
        sessionStorage.setItem(SHOWN, '1')
      } catch { /* private mode: show it anyway */ }
      setOpen(true)
    }
    document.addEventListener('click', onClick, true)
    document.addEventListener('visibilitychange', onBack)
    return () => { document.removeEventListener('click', onClick, true); document.removeEventListener('visibilitychange', onBack) }
  }, [])

  if (!open) return null
  return (
    <div role="region" aria-label="Antes de tu próxima postulación" className="fixed inset-x-3 bottom-[calc(76px+env(safe-area-inset-bottom))] z-[60] mx-auto max-w-md rounded-3xl border border-line bg-white p-5 shadow-[0_22px_44px_-18px_rgba(67,32,44,0.55)] lg:inset-x-auto lg:bottom-6 lg:left-6">
      <button type="button" onClick={() => setOpen(false)} aria-label="Cerrar" className="absolute right-2 top-2 grid h-10 w-10 place-items-center rounded-full text-piedra hover:text-ciruela"><X className="h-5 w-5" /></button>
      <p className="flex items-center gap-2 pr-8 font-display text-lg font-extrabold leading-tight text-ciruela"><FileSearch className="h-5 w-5 shrink-0 text-rosa" />¿Te postulaste? ¡Bien!</p>
      <p className="mt-2 text-sm leading-relaxed text-ink">Antes de la próxima, mirá gratis si tu CV pasa el filtro. Es 1 minuto y ves tu puntaje al instante.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href="/test-ats" className="inline-flex min-h-11 items-center rounded-full bg-rosa px-5 font-display text-sm font-bold text-white hover:bg-rosa-deep">Probar mi CV gratis</Link>
        <a href="#tu-cv" onClick={() => setOpen(false)} className="inline-flex min-h-11 items-center rounded-full border border-ciruela/25 px-5 font-display text-sm font-bold text-ciruela hover:border-ciruela">Que me lo armes</a>
      </div>
    </div>
  )
}
