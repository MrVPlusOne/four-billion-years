import { animate, easeInOut, readout, reducedMotion, row, segmented } from "./lib";
import { tr } from "../i18n";

// A long-exposure impression. Vary the tilt, foreshortening and light across
// the rosette, with the brightest traces following the midribs.
export function mount(el: HTMLElement): void {
  const label = tr("复原图", "Reconstruction");
  const alt = tr("复原图。黑暗里，一株烟草的叶片发着微弱的黄绿色光，隐约看得出叶脉。", "Reconstruction. The tobacco leaves glow faintly yellow-green against the dark, just enough to see the veins.");
  const host = document.createElement("div");
  el.prepend(host);
  host.insertAdjacentHTML("afterbegin", `<div style="position:relative">
    <svg role="img" aria-label="${alt}" viewBox="0 0 480 310" style="display:block;width:100%;border-radius:12px">
      <defs>
        <!-- The blade is light recorded by the camera. The veins expose first. -->
        <linearGradient id="blade" x2="0.2" y2="1">
          <stop stop-color="#506c42"/><stop offset=".42" stop-color="#8cb663"/>
          <stop offset=".53" stop-color="#638946"/><stop offset="1" stop-color="#294638"/>
        </linearGradient>
        <linearGradient id="stem" x2="0" y2="1">
          <stop stop-color="#c9e58c"/><stop offset=".72" stop-color="#93b864"/>
          <stop offset="1" stop-color="#314639" stop-opacity="0"/>
        </linearGradient>
        <g id="leaf">
          <path fill="url(#blade)" stroke="#9bbf69" stroke-width=".7"
            d="M0 0 C22 -5 22 -21 41 -26 C56 -32 67 -42 84 -38 C105 -41 117 -28 132 -25 C149 -19 160 -6 182 3 C157 1 151 15 134 16 C119 22 99 32 80 27 C68 29 51 22 42 17 Q25 10 19 4Z"/>
          <path fill="none" stroke="#bdd888" stroke-width=".65" opacity=".78"
            d="M37 -12L37 -20M44 -19L56 -21M59 -11L64 -25M69 -21L84 -26M78 -11L92 -14M91 -23L93 -33M108 -13L122 -14M113 -18L113 -27M132 -10L140 -10M46 7L50 17M52 14L67 16M65 5L77 7M75 15L75 23M90 4L102 6M99 14L99 22M116 4L129 6M139 0L150 -6"/>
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
      <rect width="480" height="310" fill="#071117"/>
      <use href="#plant"/>
      <path d="M18 38V18H38M442 18H462V38M462 272V292H442" fill="none" stroke="#cfdbc4" stroke-opacity=".65" stroke-width="1.5"/>
    </svg>
    <span style="position:absolute;bottom:9px;left:13px;color:#cfdbc4;font:13px var(--sans)">1986 · ${label}</span>
  </div>`);
  const specimen = host.querySelector<SVGUseElement>('svg > use')!;
  const still = reducedMotion();
  let from = 1, to = 1, t = 1, exposure = 1;
  segmented(row(host), tr("相机", "Camera"), [
    { label: tr("短曝光", "Short exposure"), value: false },
    { label: tr("长曝光", "Long exposure"), value: true },
  ], true, long => {
    from = exposure;
    to = long ? 1 : 0.12;
    t = still ? 1 : 0;
    paint(); describe(long);
  });
  const out = readout(host);
  function describe(long: boolean) {
    out.textContent = long
      ? tr("光积得够久，连叶脉都能看清了。", "Given time to collect light, the camera picks out even the veins.")
      : tr("同一株烟草，短时间里相机只收集到一点光。", "A short exposure collects very little light from the same plant.");
  }
  function paint() {
    exposure = from + (to - from) * easeInOut(t);
    specimen.style.opacity = String(exposure);
  }
  describe(true);
  animate(host, dt => {
    if (t === 1) return;
    t = Math.min(1, t + dt / (to > from ? 0.8 : 0.35));
    paint();
  });
}
