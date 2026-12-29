'use client'

import { useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { CHARACTERS, CHARACTER_IDS, Figure, useCelebration, useCharacter, useMotion, type Mood } from './characters'
import { HeroScene } from './scene'

/**
 * The greeting on Inicio, inside the world of the character she picked. The character says what to do first; tapping it
 * brings its other phrases, with her sales of today and this month.
 */
export function HomeHero({ greeting, encouragement, count, firstTask, mood }: { greeting: string; encouragement: string; count: number | null; firstTask: string | null; mood: Mood | null }) {
  const [id, pick] = useCharacter()
  const [moving, toggleMotion] = useMotion()
  const [line, setLine] = useState(0)
  const party = useCelebration()
  const character = CHARACTERS[id]
  // The task in the middle of a phrase starts in lower case ("Empezá por entregar a Lucía").
  const phrases = [
    // Nothing about the list while it loads (count is null).
    ...(count === null ? [] : [firstTask ? character.next(count, firstTask[0].toLowerCase() + firstTask.slice(1)) : character.clear]),
    encouragement,
    ...(mood ? character.cheer(mood) : []),
  ]
  const text = party?.text ?? phrases[line % phrases.length]
  const next = () => setLine((value) => value + 1)

  return (
    <section aria-label="Saludo" className="acv-grad relative isolate grid grid-cols-[minmax(0,1fr)_104px] gap-x-2 overflow-hidden rounded-[26px] px-4 pt-4 sm:min-h-56 sm:grid-cols-[minmax(0,1fr)_150px] sm:content-end sm:px-6 sm:pt-6">
      <HeroScene character={id} />
      <button type="button" onClick={toggleMotion} aria-label={moving ? 'Frenar el fondo' : 'Mover el fondo'} title={moving ? 'Frenar el fondo' : 'Mover el fondo'} className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-[#50002d]/40 hover:bg-[#50002d]/60">{moving ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}</button>
      <div>
        <h1 className="font-script text-[2.1rem] font-normal leading-none sm:text-[2.6rem]">{greeting}</h1>
        <button key={text} type="button" onClick={next} aria-live="polite" className="acv-card mt-2.5 max-w-md animate-[goal-in_0.35s_ease-out] !rounded-2xl !rounded-br-sm px-3 py-2 text-left text-[13px] font-semibold leading-snug text-ink sm:text-sm">{text}</button>
      </div>
      <button key={`${id}-${line}-${party?.at ?? 0}`} type="button" onClick={next} aria-label={`Otra frase de ${character.name}`} className={`row-span-2 h-32 self-end sm:h-44 ${line || party ? 'animate-[acv-jump_0.7s]' : ''}`}><Figure id={id} /></button>
      <div role="radiogroup" aria-label="Personaje" className="flex flex-wrap gap-1.5 py-3">
        {CHARACTER_IDS.map((key) => (
          <button key={key} type="button" role="radio" aria-checked={id === key} onClick={() => { pick(key); setLine(0) }} className={`inline-flex min-h-8 items-center rounded-xl px-2.5 font-display text-xs font-bold transition-colors sm:px-3 ${id === key ? 'bg-[#fff] text-[#b01070]' : 'bg-[#50002d]/40 hover:bg-[#50002d]/60'}`}>{CHARACTERS[key].name}</button>
        ))}
      </div>
    </section>
  )
}
