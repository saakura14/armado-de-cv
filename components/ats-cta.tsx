import Link from 'next/link'
import { ArrowRight, FileSearch } from 'lucide-react'

/**
 * The bridge from the job pages (where most visits arrive) to the free ATS test. The link is a plain /test-ats on purpose:
 * VisitTracker counts the click as "test_empleos" when it comes from /empleos.
 */
export function AtsCta({ title = 'Antes de postularte: ¿tu CV pasa el filtro?' }: { title?: string }) {
  return (
    <Link href="/test-ats" className="group mx-auto flex max-w-5xl flex-col gap-4 rounded-[28px] bg-ciruela p-6 text-white sm:flex-row sm:items-center sm:p-8">
      <span className="hidden h-16 w-16 shrink-0 place-items-center rounded-full bg-white/10 sm:grid"><FileSearch className="h-8 w-8 text-petalo" /></span>
      <span className="flex-1">
        <span className="block font-display text-xs font-semibold uppercase tracking-[0.2em] text-petalo">Test ATS gratis · 1 minuto</span>
        <span className="mt-2 block font-display text-2xl font-extrabold leading-tight">{title}</span>
        <span className="mt-2 block text-white/85">Subí tu CV en PDF y mirá tu puntaje al instante: qué datos lee un sistema de selección y qué palabras del puesto te faltan.</span>
      </span>
      <span className="inline-flex min-h-12 items-center justify-center gap-2 self-start rounded-full bg-rosa px-6 py-3 font-display text-sm font-bold text-white transition-transform group-hover:translate-x-1 sm:self-center">Probar mi CV gratis<ArrowRight className="h-4 w-4" /></span>
    </Link>
  )
}
