'use client'

import { useState } from 'react'
import { AlertTriangle, ClipboardList, FileText, HandCoins, Heart, PackageCheck, Palette, UserPlus, Video, type LucideIcon } from 'lucide-react'
import type { TodayItem } from '@/lib/today'

const ICONS: Record<TodayItem['icon'], LucideIcon> = {
  pago: HandCoins, entregar: PackageCheck, datos: ClipboardList, textos: FileText, asignar: UserPlus,
  corregir: AlertTriangle, sesion: Video, opinion: Heart, seguir: Palette,
}
const SHOWN = 6

/** "Tu lista de hoy": what needs Vale, most urgent first, with one button for each thing. */
export function TodayList({ items, loading, onOpen }: { items: TodayItem[]; loading: boolean; onOpen: (item: TodayItem) => void }) {
  const [all, setAll] = useState(false)
  if (!items.length) return <p className="acv-card px-4 py-6 text-center text-sm text-piedra">{loading ? 'Buscando qué hay para hoy…' : 'No quedó nada pendiente. ¡Todo al día!'}</p>
  return (
    <div className="acv-card px-3.5 py-1">
      <ul className="divide-y divide-line">
        {(all ? items : items.slice(0, SHOWN)).map((item) => {
          const Icon = ICONS[item.icon]
          return (
            <li key={item.id} className="flex items-center gap-3 py-2.5">
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${item.hot ? 'acv-hot' : 'bg-petalo-wash text-rosa-deep'}`}><Icon className="h-4 w-4" /></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-display text-sm font-bold text-ink">{item.title}</span>
                <span className="block truncate text-xs text-piedra">{item.detail}</span>
              </span>
              <button type="button" onClick={() => onOpen(item)} className="acv-grad inline-flex min-h-9 min-w-24 shrink-0 items-center justify-center rounded-xl px-3 font-display text-xs font-bold hover:brightness-110">{item.action}</button>
            </li>
          )
        })}
      </ul>
      {items.length > SHOWN && <button type="button" onClick={() => setAll((value) => !value)} className="w-full border-t border-line py-2.5 text-center font-display text-xs font-bold text-rosa-deep">{all ? 'Ver menos' : `Ver las ${items.length}`}</button>}
    </div>
  )
}
