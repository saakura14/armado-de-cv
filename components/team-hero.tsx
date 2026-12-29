'use client'

import { useEffect, useState } from 'react'
import { HeroScene, MotionButton } from '@/components/scenes/scene'
import { CHARACTERS, CHARACTER_IDS, useCheerCharacter, type Mood } from '@/components/team-cheer'
import { TEAM_SCENES } from '@/components/team-scene'

/**
 * The greeting, inside the world of the character he picked, who cheers him up with a phrase that changes every few seconds
 * or with a tap. It follows the width of its box (the screen, or the frame of Vale's preview).
 */
export function TeamHero({ greeting, summary, mood }: { greeting: string; summary: string; mood: Mood }) {
  const [id, pick] = useCheerCharacter()
  const [line, setLine] = useState(0)
  const [jump, setJump] = useState(0)
  useEffect(() => { const timer = window.setInterval(() => setLine((value) => value + 1), 9000); return () => window.clearInterval(timer) }, [])
  const look = CHARACTERS[id]
  const phrases = look.lines(mood)
  const next = () => { setLine((value) => value + 1); setJump((value) => value + 1) }

  return (
    <section aria-label="Saludo" className="acv-grad relative isolate grid grid-cols-[minmax(0,1fr)_100px] gap-x-2 overflow-hidden rounded-[22px] px-4 pt-4 @2xl:grid-cols-[minmax(0,1fr)_150px] @2xl:px-6 @2xl:pt-5">
      <HeroScene id={id} {...TEAM_SCENES[id]} />
      <MotionButton />
      <div>
        <h1 className="pr-8 font-script text-[2.1rem] font-normal leading-none @2xl:text-[2.5rem]">{greeting}</h1>
        <p className="mt-1 max-w-sm text-[13px] leading-snug text-[#fff]/90 @2xl:text-sm">{summary}</p>
        {/* Room for the longest phrase, so the screen below doesn't move when it changes. */}
        <div className="mt-2.5 min-h-[5.75rem] @lg:min-h-[3.75rem]">
          <button key={`${id}-${line}`} type="button" onClick={next} title="Otra frase" className={`max-w-md animate-[goal-in_0.35s_ease-out] rounded-2xl rounded-br-sm px-3 py-2 text-left text-[13px] font-semibold leading-snug shadow-lg @2xl:text-sm ${look.bubble}`}>{phrases[line % phrases.length]}</button>
        </div>
      </div>
      <button key={`${id}-${jump}`} type="button" onClick={next} aria-label={`Otra frase de ${look.name}`} className={`row-span-2 h-32 self-end @2xl:h-44 ${jump ? 'animate-[acv-jump_0.7s]' : ''}`}>{look.figure}</button>
      <div role="radiogroup" aria-label="Personaje" className="flex flex-wrap gap-1 self-end py-3 @lg:gap-1.5">
        {CHARACTER_IDS.map((key) => (
          <button key={key} type="button" role="radio" aria-checked={id === key} onClick={() => { pick(key); setLine(0) }} className={`inline-flex min-h-8 items-center whitespace-nowrap rounded-xl px-2 font-display text-[11px] font-bold transition-colors @lg:px-3 @lg:text-xs ${id === key ? look.chip : 'bg-black/35 hover:bg-black/50'}`}>{CHARACTERS[key].name}</button>
        ))}
      </div>
    </section>
  )
}
