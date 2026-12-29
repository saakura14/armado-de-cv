import type { Kind } from '@/components/scenes/particles'
import { MUSGO_SCENE } from '@/components/scenes/musgo'
import { blobs, city } from '@/components/scenes/draw'

import type { CharacterId } from '@/components/team-cheer'

/** The place of each of his characters and what floats in it. Original drawings (900 × 300, the interesting part on the right). */
export const TEAM_SCENES: Record<CharacterId, { art: string; kinds: Kind[] }> = {
  // The dojo and a torii among cherry trees, with the sun coming up.
  kenshin: {
    kinds: ['petal'],
    art: `<circle cx="468" cy="112" r="52" fill="#f0563f" opacity=".85"/><path d="M0 215L120 130L200 180L330 84L372 112L402 92L540 200L700 140L900 210V300H0z" fill="#d99a9c"/><path d="M330 84l-42 34 24-6 14 12 20-12 22 12 14-10 20 6-30-28z" fill="#fff4ee"/>
      <path d="M0 236Q200 196 420 224T900 206V300H0z" fill="#a9746f"/>
      <g><path d="M560 218h112v44h-112z" fill="#f3e2cf"/><path d="M574 226h20v36h-20zM606 226h20v36h-20zM638 226h20v36h-20z" fill="#7a3b32"/><path d="M540 220q18-4 28-22h96q10 18 28 22z" fill="#4a2a35"/><path d="M584 170h64v28h-64z" fill="#f3e2cf"/><path d="M566 174q14-4 22-20h56q8 16 22 20z" fill="#4a2a35"/><path d="M612 154v-14h8v14z" fill="#4a2a35"/></g>
      <path d="M0 266Q240 236 520 256T900 246V300H0z" fill="#7f5a4c"/><path d="M430 300Q470 276 612 262h24Q560 282 540 300z" fill="#e8cdb0"/>
      <g fill="#c2283b"><path d="M432 172q52 10 104 0v11q-52 7-104 0zM444 194h80v8h-80zM454 182h9v84h-9zM505 182h9v84h-9z"/></g>
      <path d="M742 270C754 232 748 200 728 170L738 164C754 182 760 190 764 200C768 172 776 152 800 136L807 144C786 164 780 188 782 214C783 240 788 254 800 270z" fill="#5a3430"/>
      ${blobs(7, { count: 48, x: 768, y: 112, width: 118, height: 56, size: 30, colors: ['#e0718f', '#ef94ab', '#f8b8c6', '#ffd7de'] })}${blobs(11, { count: 60, x: 690, y: 274, width: 210, height: 14, size: 3, colors: ['#ffd7de', '#fff0f2'] })}`,
  },
  // A base in the snow: the dish, a watchtower with its light, and a box that wasn't there before.
  snake: {
    kinds: ['snow', 'snow', 'snow', 'signal'],
    art: `<path d="M0 210L90 120L160 170L280 70L390 176L470 118L590 200L720 96L820 170L900 120V300H0z" fill="#8fb3a4"/><path d="M280 70l-46 42 22-4 20 16 18-14 22 14 14-10zM720 96l-40 32 20-2 18 14 16-12 24 10zM90 120l-26 28 18-4 14 10 18-8z" fill="#f4fbf6"/>
      <path d="M0 232Q210 196 440 222T900 208V300H0z" fill="#c9ddd2"/>
      <path d="M690 176L560 252L520 276H840z" fill="#eaff9f" opacity=".38"/>
      <g><path d="M560 196h112v62h-112z" fill="#4b6358"/><path d="M552 188h128v12h-128z" fill="#364a41"/><path d="M572 212h22v14h-22zM604 212h22v14h-22z" fill="#c8ff9a"/><path d="M640 218h22v40h-22z" fill="#26362e"/></g>
      <g stroke="#364a41" stroke-width="5" fill="none"><path d="M470 256l12-58 12 58M474 232h16"/></g><path d="M446 196a40 40 0 0 0 64-34z" fill="#e3efe7" stroke="#364a41" stroke-width="3"/><path d="M478 180l-14-24" stroke="#364a41" stroke-width="4"/><circle cx="463" cy="154" r="5" fill="#ff4848"/>
      <g stroke="#2c3d35" stroke-width="5"><path d="M694 262l10-84M738 262l-10-84M698 232h36M700 208l32 24M732 208l-32 24"/></g><path d="M688 150h56v30h-56z" fill="#4b6358"/><path d="M682 142h68v10h-68z" fill="#2c3d35"/><path d="M696 158h40v12h-40z" fill="#eaff9f"/>
      <path d="M0 262Q260 240 540 254T900 246V300H0z" fill="#f2f8f3"/>
      <g fill="#3f5f50"><path d="M800 262l26-74 26 74zM806 236l20-66 20 66zM850 268l22-62 22 62z"/></g><path d="M826 170l-9 28 9-5 9 5zM872 206l-7 22 7-4 7 4z" fill="#f4fbf6"/>
      <g><path d="M588 262l30-9 30 9v24l-30 9-30-9z" fill="#c39a5f"/><path d="M588 262l30 9 30-9M618 271v24" stroke="#7a5a2e" stroke-width="2" fill="none"/><path d="M594 272l14 4" stroke="#3a2a14" stroke-width="3"/></g>`,
  },
  // Florence at sunset: the dome, the bell tower and an eagle over the roofs, with a cart of hay below.
  ezio: {
    kinds: ['autumn', 'autumn', 'feather'],
    art: `<circle cx="420" cy="118" r="44" fill="#fff0c9"/><path d="M0 200Q130 150 280 186T560 168T900 160V300H0z" fill="#c99a83"/><path d="M0 218Q180 184 380 208T900 190V300H0z" fill="#b27f6c"/>
      ${city(9, 272, ['#d8a57f', '#caa083', '#e0b48d'], '#8a4a35', '#c07a5c')}
      <g transform="translate(120 60) scale(.8)"><path d="M548 92h34v170h-34z" fill="#efd9bd"/><path d="M544 88h42v8h-42zM548 128h34v4h-34zM548 168h34v4h-34z" fill="#a8452f"/><path d="M558 102h14v20h-14zM558 140h14v20h-14z" fill="#7a3b2c"/><path d="M544 88l21-24 21 24z" fill="#a8452f"/></g>
      <g transform="translate(120 60) scale(.8)"><path d="M622 176h132v90h-132z" fill="#efd9bd"/><path d="M618 172h140v8h-140z" fill="#c98a63"/><path d="M628 172C628 112 662 82 688 78C714 82 748 112 748 172z" fill="#b84a30"/><path d="M688 78V172M660 92Q648 124 648 172M716 92Q728 124 728 172" stroke="#f3e2c9" stroke-width="3" fill="none"/><path d="M680 60h16v20h-16z" fill="#efd9bd"/><path d="M676 62l12-16 12 16z" fill="#a8452f"/><path d="M688 46v-12M683 38h10" stroke="#7a3b2c" stroke-width="2.5"/><circle cx="650" cy="206" r="9" fill="#7a3b2c"/><circle cx="688" cy="206" r="9" fill="#7a3b2c"/><circle cx="726" cy="206" r="9" fill="#7a3b2c"/></g>
      <path d="M0 270V250h70v-12h60v16h90v-10h80v14h110v-12h90v12h120v-8h80v10h110v-12h90V300H0z" fill="#7d3526"/>
      <path d="M0 284Q260 270 520 280T900 274V300H0z" fill="#5a2a20"/>
      <g><path d="M770 276q-6-26 18-32q16-16 36-4q22-4 26 14q14 8 6 22z" fill="#e2b04a"/><path d="M782 262l12-12M802 268l8-22M826 268l4-20M842 266l-8-12" stroke="#b98427" stroke-width="2.5"/><path d="M764 274h98v9h-98z" fill="#6b4226"/><circle cx="788" cy="287" r="10" fill="none" stroke="#4a2c18" stroke-width="4"/><circle cx="838" cy="287" r="10" fill="none" stroke="#4a2c18" stroke-width="4"/></g>
      <path d="M470 62c-12-9-26-11-40-6c12 2 20 7 28 13c-8 0-14 2-18 6c10-2 18-2 26 0l4 6 4-6c8-2 16-2 26 0c-4-4-10-6-18-6c8-6 16-11 28-13c-14-5-28-3-40 6z" fill="#5a2a20"/>`,
  },
  musgo: MUSGO_SCENE,
}
