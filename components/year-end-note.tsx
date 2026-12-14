'use client'

import { useEffect, useState } from 'react'
import { CalendarCheck } from 'lucide-react'

// Orders with their data in by Tue 22/12 are due 29/12 at the latest (4 business days: 23, 24, 28, 29). Hidden from 23/12.
const UNTIL = Date.parse('2026-12-23T03:00:00Z')

/** "Before New Year" delivery line for the sales pages, gone by itself after the last day. Not a discount: prices don't change. */
export function YearEndNote({ className = '' }: { className?: string }) {
  const [open, setOpen] = useState(false)
  useEffect(() => { setOpen(Date.now() < UNTIL) }, [])
  if (!open) return null
  return (
    <p className={`inline-flex items-start gap-2 rounded-2xl bg-petalo-wash px-4 py-3 text-left text-sm text-ink ${className}`}>
      <CalendarCheck className="mt-0.5 h-4 w-4 shrink-0 text-rosa" />
      <span><b className="text-ciruela">Arrancá enero con tu CV listo:</b> pedilo y mandame tus datos hasta el martes 22/12 y lo tenés antes de Año Nuevo.</span>
    </p>
  )
}
