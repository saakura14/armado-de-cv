import { blobs } from './draw'
import type { Kind } from './particles'

/** Musgo, the guardian of the forest: our own character, on both panels (Vale's and the team's). */
export function MusgoFigure() {
  return (
    <svg viewBox="0 0 120 140" className="h-full w-full" aria-hidden>
      {/* Curled tail with an autumn tip */}
      <path d="M78 122 q34 4 34 -24 q0 -18 -15 -17 q-11 2 -7 13 q4 8 -4 12 q-8 3 -14 -2 z" fill="#2c8c86" />
      <path d="M97 81 q-11 2 -7 13 q2 4 1 7 q9 -2 9 -10 q0 -6 7 -7 q-4 -4 -10 -3 z" fill="#f2a24b" />
      {/* Two fern sprouts, curled at the top */}
      <path d="M46 38 q-6 -14 -18 -17 q-10 -1 -9 7 q2 6 8 3 M66 37 q5 -16 17 -20 q10 -2 10 6 q-1 6 -7 4" stroke="#7fae3f" strokeWidth="4.5" fill="none" strokeLinecap="round" />
      <path d="M38 26 q-1 -7 4 -10 M34 24 q-6 5 -6 11 M74 24 q-3 -6 1 -11 M79 21 q6 4 7 10" stroke="#9bc757" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* Pear body in teal, with a mossy back */}
      <path d="M56 34 q24 0 27 26 q12 16 9 40 q-2 30 -36 30 q-34 0 -36 -30 q-3 -24 9 -40 q3 -26 27 -26 z" fill="#38a39b" />
      <path d="M33 47 q8 -13 23 -13 q16 0 23 13 q-5 5 -9 0 q-4 6 -9 0 q-5 6 -10 0 q-5 6 -9 0 q-5 5 -9 0 z" fill="#8dbb48" />
      <circle cx="40" cy="43" r="2.2" fill="#fff3d6" /><circle cx="71" cy="41" r="2.6" fill="#ff9e80" /><circle cx="60" cy="38" r="1.8" fill="#fff3d6" />
      {/* Sleepy eyes, snout and freckles */}
      <ellipse cx="45" cy="62" rx="5" ry="6" fill="#143b3d" /><ellipse cx="68" cy="62" rx="5" ry="6" fill="#143b3d" />
      <circle cx="43.4" cy="59.6" r="1.8" fill="#fff" /><circle cx="66.4" cy="59.6" r="1.8" fill="#fff" />
      <path d="M39 57 q6 -4 12 0 M62 57 q6 -4 12 0" stroke="#1f6d69" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <ellipse cx="56.5" cy="71" rx="10" ry="6.5" fill="#d8f0dc" /><path d="M53.5 67.5 h6 l-3 3.4 z" fill="#143b3d" /><path d="M52 73 q4.5 3 9 0" stroke="#143b3d" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <circle cx="36" cy="70" r="3" fill="#ff9e80" opacity="0.7" /><circle cx="77" cy="70" r="3" fill="#ff9e80" opacity="0.7" />
      {/* Striped scarf */}
      <path d="M28 80 q28 12 57 0 l2 9 q-30 13 -61 0 z" fill="#f2b441" /><path d="M40 84.500 l-1 9 M56 86.500 v9 M72 84.500 l1 9" stroke="#d9762f" strokeWidth="4" />
      <path d="M36 90 l-5 24 l10 2 l5 -23 z" fill="#f2b441" /><path d="M33.500 103 l10 2" stroke="#d9762f" strokeWidth="4" />
      {/* Feet, and a paw holding a lantern on a stick */}
      <ellipse cx="42" cy="130" rx="12" ry="5.500" fill="#1f6d69" /><ellipse cx="70" cy="130" rx="12" ry="5.500" fill="#1f6d69" />
      <path d="M22 98 q-9 4 -9 12" stroke="#2c8c86" strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M12 132 V62 q0 -7 8 -7" stroke="#7a4f2c" strokeWidth="3.500" fill="none" strokeLinecap="round" />
      <circle cx="20" cy="69" r="12" fill="#ffd976" opacity="0.35" /><path d="M20 55 v5 M14 61 h12 l2 13 h-16 z" fill="#ffd976" stroke="#7a4f2c" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  )
}

/** Its clearing: a mushroom house by the stream, paper lanterns between the trunks, and fireflies. Original drawing (900 × 300). */
export const MUSGO_SCENE: { art: string; kinds: Kind[] } = {
  kinds: ['firefly', 'leaf', 'firefly'],
  art: `<circle cx="430" cy="104" r="46" fill="#fff2c2"/><path d="M0 200Q130 128 290 176T560 150T900 168V300H0z" fill="#9ccfbd"/><path d="M0 226Q190 172 400 206T900 190V300H0z" fill="#6fb09b"/>
    <g fill="#4d9580"><path d="M250 224l26-84 26 84zM300 232l20-66 20 66zM372 222l24-78 24 78zM486 214l22-72 22 72z"/></g>
    <path d="M0 256Q240 222 520 246T900 236V300H0z" fill="#4f9361"/><path d="M430 300Q520 282 566 262T660 246L684 248Q640 268 600 284T560 300z" fill="#8fd6e0"/><path d="M548 274q26-22 58-10" stroke="#8a5a34" stroke-width="7" fill="none"/><path d="M552 268v-14M602 258v-14M550 256q26-18 54-10" stroke="#8a5a34" stroke-width="3.500" fill="none"/>
    <g><path d="M646 250q-4-44 6-62h42q10 18 6 62z" fill="#f6e6c8"/><path d="M612 192Q620 128 674 124Q728 128 736 192Q674 210 612 192z" fill="#d9603f"/><g fill="#fff0d6"><circle cx="652" cy="158" r="9"/><circle cx="690" cy="144" r="7"/><circle cx="706" cy="172" r="9"/><circle cx="672" cy="184" r="6"/><circle cx="634" cy="180" r="5"/></g><path d="M664 250v-24q9-13 18 0v24z" fill="#7a4f2c"/><circle cx="673" cy="211" r="5.500" fill="#ffd976"/></g>
    <g><path d="M494 250q-2-20 3-28h14q5 8 3 28z" fill="#f6e6c8"/><path d="M478 224q3-28 26-30q23 2 26 30q-26 8-52 0z" fill="#e8973f"/><circle cx="496" cy="212" r="4" fill="#fff0d6"/><circle cx="514" cy="208" r="4" fill="#fff0d6"/></g>
    <path d="M770 262q14-80 2-262h44q-8 180 12 262zM866 262q8-90 0-262h34v262z" fill="#5b4636"/>
    ${blobs(17, { count: 40, x: 822, y: 14, width: 130, height: 40, size: 30, colors: ['#2f7a5a', '#46966a', '#69b277', '#93cc83'] })}
    <path d="M700 62Q740 98 782 88M810 88Q842 104 872 84" stroke="#5b4636" stroke-width="2" fill="none"/><g fill="#ffcf6b" stroke="#d9762f" stroke-width="2"><ellipse cx="728" cy="98" rx="9" ry="11"/><ellipse cx="760" cy="104" rx="9" ry="11"/><ellipse cx="842" cy="110" rx="9" ry="11"/></g>
    ${blobs(23, { count: 46, x: 680, y: 274, width: 220, height: 16, size: 3, colors: ['#ffe9a8', '#fff7e0', '#ff9e80'] })}`,
}
