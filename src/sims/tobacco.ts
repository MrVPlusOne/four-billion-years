import { tr } from "../i18n";

// A long-exposure impression. Vary the tilt, foreshortening and light across
// the rosette, with the brightest traces following the midribs.
export function mount(el: HTMLElement): void {
  const label = tr("复原图", "Reconstruction");
  const alt = tr("复原图。黑暗里，一株烟草的叶片发着微弱的黄绿色光，隐约看得出叶脉。", "Reconstruction. The tobacco leaves glow faintly yellow-green against the dark, just enough to see the veins.");
  el.insertAdjacentHTML("afterbegin", `<div style="position:relative">
    <svg role="img" aria-label="${alt}" viewBox="0 0 480 310" style="display:block;width:100%;border-radius:12px">
      <defs>
        <radialGradient id="night">
          <stop stop-color="#122322"/><stop offset="1" stop-color="#03090e"/>
        </radialGradient>
        <linearGradient id="blade" x2="0.2" y2="1">
          <stop stop-color="#506c42"/><stop offset=".42" stop-color="#8cb663"/>
          <stop offset=".53" stop-color="#638946"/><stop offset="1" stop-color="#294638"/>
        </linearGradient>
        <linearGradient id="stem" x2="0" y2="1">
          <stop stop-color="#c9e58c"/><stop offset=".72" stop-color="#93b864"/>
          <stop offset="1" stop-color="#314639" stop-opacity="0"/>
        </linearGradient>
        <filter id="glow" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="8"/></filter>
        <filter id="soft"><feGaussianBlur stdDeviation="0.85"/></filter>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency=".76" numOctaves="3" stitchTiles="stitch"/>
          <feColorMatrix type="saturate" values="0"/>
        </filter>
        <g id="leaf">
          <path fill="url(#blade)" stroke="#9bbf69" stroke-width=".7"
            d="M0 0 C22 -5 22 -21 41 -26 C56 -32 67 -42 84 -38 C105 -41 117 -28 132 -25 C149 -19 160 -6 182 3 C157 1 151 15 134 16 C119 22 99 32 80 27 C68 29 51 22 42 17 Q25 10 19 4Z"/>
          <g fill="none" stroke="#c4df81" stroke-linecap="round">
            <path d="M0 0 Q41 -5 93 -6 Q126 -6 178 3" stroke-width="2"/>
            <path stroke-width="1.1" d="M25 -3 Q40 -7 53 -30 M46 -4 Q65 -11 80 -36 M68 -5 Q93 -15 103 -35 M94 -6 Q114 -13 126 -26 M120 -4 Q136 -8 145 -17 M34 -3 Q44 10 59 21 M56 -5 Q73 15 86 25 M79 -6 Q97 13 110 22 M105 -6 Q125 8 133 15 M131 -3 L152 8"/>
          </g>
        </g>
        <g id="plant">
          <use href="#leaf" transform="translate(238 209) rotate(27) scale(.83 .95)" opacity=".46"/>
          <use href="#leaf" transform="translate(244 172) rotate(9) scale(-.91 .88)" opacity=".53"/>
          <use href="#leaf" transform="translate(249 134) rotate(-48) scale(.78 .61)" opacity=".55"/>
          <use href="#leaf" transform="translate(246 119) rotate(62) scale(-.61 .55)" opacity=".58"/>
          <path fill="none" stroke="url(#stem)" stroke-width="8" d="M239 295 C225 230 250 181 248 132 Q245 90 232 74"/>
          <use href="#leaf" transform="translate(237 224) rotate(-4) scale(-1.06 1.12)" opacity=".82"/>
          <use href="#leaf" transform="translate(243 198) rotate(-6) scale(1.1 1.08)" opacity=".86"/>
          <use href="#leaf" transform="translate(246 174) rotate(31) scale(-.99 1.15)" opacity=".83"/>
          <use href="#leaf" transform="translate(247 149) rotate(-21) scale(.91 1.05)" opacity=".93"/>
          <use href="#leaf" transform="translate(248 130) rotate(16) scale(-.65 .72)" opacity=".89"/>
          <use href="#leaf" transform="translate(245 113) rotate(-64) scale(.53 .44)" opacity=".75"/>
          <use href="#leaf" transform="translate(241 103) rotate(46) scale(-.55 .6)" opacity=".94"/>
          <use href="#leaf" transform="translate(244 117) rotate(-12) scale(.45 .53)" opacity=".95"/>
          <use href="#leaf" transform="translate(240 205) rotate(67) scale(.43 1)" opacity=".78"/>
        </g>
      </defs>
      <rect width="480" height="310" fill="url(#night)"/>
      <use href="#plant" filter="url(#glow)" opacity=".68"/>
      <use href="#plant" filter="url(#soft)" opacity=".86"/>
      <rect width="480" height="310" filter="url(#grain)" opacity=".32" style="mix-blend-mode:overlay"/>
    </svg>
    <span style="position:absolute;bottom:9px;left:13px;color:#cfdbc4;font:13px var(--sans)">${label}</span>
  </div>`);
}
