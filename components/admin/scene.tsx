'use client'

import { memo, useEffect, useRef, useState } from 'react'
import { useCharacter, useMotion, type CharacterId } from './characters'
import { ParticleField } from './particles'
import { heroArt, pageArt } from './scene-art'

const FRAME_MS = 33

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

/** The petals, leaves or stars over a landscape (`density`: how many every 100,000 px²). They move with the pointer, jump with a tap and celebrate with her. */
function Particles({ character, density, onDark }: { character: CharacterId; density: number; onDark: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [moving] = useMotion()

  useEffect(() => {
    const element = canvas.current
    if (!element) return
    const field = new ParticleField(element, character, density, onDark)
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
    const onTap = (event: PointerEvent) => { const point = place(event); if (point) field.burst(point.x, point.y, 8) }
    const onCelebrate = () => field.party(18)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onTap, { passive: true })
    window.addEventListener('acv-celebrate', onCelebrate)
    return () => {
      cancelAnimationFrame(request)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onTap)
      window.removeEventListener('acv-celebrate', onCelebrate)
    }
  }, [character, density, onDark, moving])

  return <canvas ref={canvas} className="pointer-events-none absolute inset-0 h-full w-full" />
}

/** The landscape of the character she picked, soft, behind the whole panel (at night in the dark theme). */
export const PageScene = memo(function PageScene() {
  const [character] = useCharacter()
  const dark = useDarkTheme()
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      <div data-character={character} className="acv-scene acv-scene-page absolute inset-0" dangerouslySetInnerHTML={{ __html: pageArt(character) }} />
      <Particles character={character} density={4.3} onDark={dark} />
    </div>
  )
})

/** The same landscape in full color, behind the greeting. */
export const HeroScene = memo(function HeroScene({ character }: { character: CharacterId }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      <div data-character={character} className="acv-scene acv-scene-hero absolute inset-0" dangerouslySetInnerHTML={{ __html: heroArt(character) }} />
      <Particles character={character} density={11} onDark />
    </div>
  )
})
