import { MUSGO_SCENE } from '@/components/scenes/musgo'
import { blobs, city } from '@/components/scenes/draw'
import type { Kind } from '@/components/scenes/particles'
import type { CharacterId } from './characters'

/** The place of each character, drawn in a 900 × 300 box with the interesting part on the right. Original drawings. */
export const SCENES: Record<CharacterId, { art: string; kinds: Kind[] }> = {
  // A cherry tree over the park, with the tower behind.
  sakura: { kinds: ['petal'], art: `<circle cx="390" cy="70" r="34" fill="#fff6d8"/><path d="M0 205Q120 150 260 195T520 180T760 190T900 170V300H0z" fill="#f4a9c4"/>
    <g stroke="#d8475a" stroke-width="5" fill="none" stroke-linecap="round"><path d="M470 48V26M470 48C466 120 452 168 432 214M470 48C474 120 488 168 508 214M459 122h22M451 158h38M441 190h58"/><path d="M464 90l14 30M476 90l-14 30M456 126l30 30M484 126l-30 30M446 162l46 28M494 162l-46 28" stroke-width="2.5"/></g>
    <path d="M0 235Q220 195 470 222T900 208V300H0z" fill="#8fc79a"/><path d="M0 262Q260 232 560 254T900 244V300H0z" fill="#74b588"/><path d="M560 300Q520 262 610 236L640 236Q590 262 650 300z" fill="#fbe3c6"/>
    <path d="M655 262C672 225 664 190 640 158L650 152C668 172 674 178 678 190C682 160 690 140 716 122L724 130C700 152 694 178 696 206C697 232 702 248 716 264z" fill="#7a4a3a"/>
    ${blobs(7, { count: 46, x: 684, y: 104, width: 118, height: 58, size: 30, colors: ['#e77fa9', '#f29bbd', '#f8b6cf', '#ffd3e2'] })}${blobs(11, { count: 60, x: 690, y: 262, width: 210, height: 16, size: 3, colors: ['#ffd3e2', '#fff0f5'] })}` },
  // The sacred tree with its rope and the old well, under the full moon.
  inuyasha: { kinds: ['leaf', 'firefly', 'firefly'], art: `<circle cx="455" cy="128" r="50" fill="#ffe9bd"/><circle cx="440" cy="114" r="9" fill="#f5d99e"/><circle cx="474" cy="140" r="13" fill="#f5d99e"/>
    <path d="M0 220L110 130L190 196L300 108L420 205L540 140L660 206L780 128L900 200V300H0z" fill="#5a2f5c"/><path d="M0 238Q160 196 330 226T640 214T900 222V300H0z" fill="#3b2148"/><path d="M0 262Q240 236 480 256T900 246V300H0z" fill="#2c3a35"/>
    <path d="M632 268C652 220 650 150 640 84H716C708 150 710 220 734 268z" fill="#4c2f2a"/><path d="M660 268C668 210 668 150 662 90M692 268C688 210 690 150 696 90" stroke="#38211f" stroke-width="4" fill="none"/>
    ${blobs(5, { count: 46, x: 680, y: 62, width: 132, height: 44, size: 32, colors: ['#1f3b30', '#2a5140', '#376a4f', '#4c8560'] })}
    <path d="M643 168Q678 186 712 168" stroke="#efe0b8" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M656 178l-5 11 7 3-5 11M678 183l-5 11 7 3-5 11M700 178l-5 11 7 3-5 11" stroke="#fff" stroke-width="4" fill="none"/>
    <g stroke="#2a1716" stroke-width="2.5" stroke-linejoin="round"><path d="M500 232h84l-6 42h-72z" fill="#7a5034"/><path d="M494 222h96v13h-96z" fill="#96683f"/><path d="M521 236l2 37M542 236v37M563 236l-2 37" fill="none"/></g>` },
  // The city at night with the crystal palace, under a big moon.
  serena: { kinds: ['star', 'star', 'star', 'spark'], art: `<circle cx="478" cy="146" r="64" fill="#fff3c4"/><circle cx="456" cy="122" r="11" fill="#f7e2a0"/><circle cx="500" cy="160" r="15" fill="#f7e2a0"/><circle cx="500" cy="112" r="7" fill="#f7e2a0"/>
    ${city(9, 212, ['#4a3a8c', '#54409a'], '#c9a6ea')}${city(31, 246, ['#2b2566', '#332b75'], '#ffd98a')}
    <path d="M664 300V150L684 104L704 150V300zM628 300V196L642 164L656 196V300zM712 300V196L726 164L740 196V300z" fill="#e9d5ff" opacity=".9"/><path d="M684 104V300M642 164V300M726 164V300" stroke="#c39bf0" stroke-width="3"/><path d="M0 270Q300 250 560 266T900 258V300H0z" fill="#1d1a4d"/>` },
  musgo: MUSGO_SCENE,
}
