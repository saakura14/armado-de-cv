'use client'

import { memo, useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { useSaved } from '@/lib/use-saved'
import { heroArt, pageArt } from './draw'
import { ParticleField, type Kind } from './particles'
import './scenes.css'

/** A character's world: its colors are in scenes.css (`id`), the drawing and what floats in it come from each panel. */
export type Scene = { id: string; art: string; kinds: Kind[] }

const FRAME_MS = 33

/** Whether the background moves: on by default, unless the device asks for less motion. */
function useMotion() {
  const [saved, save] = useSaved('acv-panel-motion', 'acv-motion')
  const [reduced, setReduced] = useState(false)
  useEffect(() => { setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches) }, [])
  const moving = saved ? saved === 'on' : !reduced
  return [moving, () => save(moving ? 'off' : 'on')] as const
}

/** Something went forward (an order delivered, a CV finished): the background and the character celebrate it. */
export const celebrate = (text: string) => { window.dispatchEvent(new CustomEvent('acv-celebrate', { detail: text })) }

function useDarkTheme() {
  const [dark, setDark] = useState(false)
  useEffect(() => {
    const root = document.documentElement
    const read = () => setDark(root.dataset.theme === 'dark')
    read()
    const observer = new MutationObserver(read)
    observer.observe(root, { attributeFilter: ['data-theme'] })
    return () => observer.disconnect()
  }, [])
  return dark
}

/** What floats over a landscape (`density`: how many every 100,000 px²). They move with the pointer, jump with a tap and join the celebrations. */
function Particles({ kinds, density, onDark }: { kinds: Kind[]; density: number; onDark: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [moving] = useMotion()

  useEffect(() => {
    const element = canvas.current
    if (!element) return
    const field = new ParticleField(element, kinds, density, onDark)
    if (!moving) {
      const observer = new ResizeObserver(() => field.frame(false))
      observer.observe(element)
      return () => observer.disconnect()
    }

    let request = 0, last = 0
    // The browser stops these frames by itself while the panel is hidden.
    const loop = (time: number) => {
      request = requestAnimationFrame(loop)
      if (time - last < FRAME_MS) return
      last = time
      field.frame(true)
    }
    request = requestAnimationFrame(loop)

    const place = (event: PointerEvent) => {
      const box = element.getBoundingClientRect()
      const x = event.clientX - box.left, y = event.clientY - box.top
      return x >= 0 && y >= 0 && x <= box.width && y <= box.height ? { x, y } : null
    }
    const onMove = (event: PointerEvent) => { const point = place(event); if (point) field.wind(point.x, point.y, event.movementX, event.movementY) }
    const onTap = (event: PointerEvent) => { const point = place(event); if (point) field.burst(point.x, point.y, 3) }
    const onCelebrate = () => field.party(9)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onTap, { passive: true })
    window.addEventListener('acv-celebrate', onCelebrate)
    return () => {
      cancelAnimationFrame(request)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onTap)
      window.removeEventListener('acv-celebrate', onCelebrate)
    }
  }, [kinds, density, onDark, moving])

  return <canvas ref={canvas} className="pointer-events-none absolute inset-0 h-full w-full" />
}

/** The landscape, soft, behind the whole panel (at night in the dark theme). `boxed`: inside a box that scrolls, like the team preview. */
export const PageScene = memo(function PageScene({ id, art, kinds, boxed = false }: Scene & { boxed?: boolean }) {
  const dark = useDarkTheme()
  return (
    <div aria-hidden className={`pointer-events-none inset-0 -z-10 ${boxed ? 'absolute' : 'fixed'}`}>
      <div className={boxed ? 'sticky top-0 h-[calc(100dvh-4.5rem)] max-h-full' : 'absolute inset-0'}>
        <div data-character={id} className="acv-scene acv-scene-page absolute inset-0 overflow-hidden" dangerouslySetInnerHTML={{ __html: pageArt(art) }} />
        <Particles kinds={kinds} density={2.15} onDark={dark} />
      </div>
    </div>
  )
})

/** The same landscape in full color, behind the greeting. */
export const HeroScene = memo(function HeroScene({ id, art, kinds }: Scene) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      <div data-character={id} className="acv-scene acv-scene-hero absolute inset-0" dangerouslySetInnerHTML={{ __html: heroArt(art) }} />
      <Particles kinds={kinds} density={5.5} onDark />
    </div>
  )
})

/** Stops or moves the background, in the corner of the greeting. */
export function MotionButton() {
  const [moving, toggle] = useMotion()
  const label = moving ? 'Frenar el fondo' : 'Mover el fondo'
  return <button type="button" onClick={toggle} aria-label={label} title={label} className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/35 text-[#fff] hover:bg-black/50">{moving ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}</button>
}
