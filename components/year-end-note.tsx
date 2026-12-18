'use client'

import { useEffect, useState } from 'react'
import { CalendarCheck } from 'lucide-react'
import { YEAR_END_UNTIL } from '@/lib/year-end'


/** "Before New Year" delivery line for the sales pages, gone by itself after the last day. Not a discount: prices don't change. */
export function YearEndNote({ className = '' }: { className?: string }) {
  const [open, setOpen] = useState(false)
  useEffect(() => { setOpen(Date.now() < YEAR_END_UNTIL) }, [])
  if (!open) return null
  return (
    <p className={`inline-flex items-start gap-2 rounded-2xl bg-petalo-wash px-4 py-3 text-left text-sm text-ink ${className}`}>
      <CalendarCheck className="mt-0.5 h-4 w-4 shrink-0 text-rosa" />
      <span><b className="text-ciruela">Arrancá enero con tu CV listo:</b> pedilo y mandame tus datos hasta el martes 22/12 y lo tenés antes de Año Nuevo.</span>
    </p>
  )
}
