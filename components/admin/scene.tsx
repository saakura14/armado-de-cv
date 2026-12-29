'use client'

import { PageScene } from '@/components/scenes/scene'
import { useCharacter } from './characters'
import { SCENES } from './scene-art'

/** The landscape of the character she picked, soft, behind the whole panel. */
export function PanelScene() {
  const [character] = useCharacter()
  return <PageScene id={character} {...SCENES[character]} />
}
