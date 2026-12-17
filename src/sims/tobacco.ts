import { animate, C, easeInOut, mix, readout, reducedMotion, row, segmented } from "./lib";
import { tr } from "../i18n";

// A long-exposure impression. Vary the tilt, foreshortening and light across
// the rosette, with the brightest traces following the midribs.
export function mount(el: HTMLElement): void {
  // Illuminate the green blade with the course's light-energy colour. Higher
  // gains trace the bright veins. Keep a near-black plate behind the specimen.
  const glow = (gain: number) => {
    const channels = [1, 3, 5].map(i => {
      const leaf = parseInt(C.ok.slice(i, i + 2), 16);
      const light = parseInt(C.energy.slice(i, i + 2), 16);
      return Math.round((leaf * 0.7 + light * 0.3) * gain);
    });
    return `rgb(${channels.join(",")})`;
  };
  const label = tr("复原图", "Reconstruction");
  const alt = tr("复原图。黑暗里，一株烟草的叶片发着微弱的黄绿色光，隐约看得出叶脉。", "Reconstruction. The tobacco leaves glow faintly yellow-green against the dark, just enough to see the veins.");
  const host = document.createElement("div");
  el.prepend(host);
  // The short, tapering secondary veins follow the midrib rather than a
  // repeating texture. A single clipped plate is reused at different angles.
  const veins: string[] = [];
  const stipple: string[] = [];
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < 49; i++) {
      const x = 19 + i * 2.97, y = -6 * Math.sin(x / 55);
      const length = Math.sin(Math.PI * x / 183) * (25 + 11 * Math.sin(i * 2.7));
      veins.push(`M${x} ${y} q${length * 0.54} ${side * 3} ${length * 0.87} ${side * length}`);
      for (let j = 0; j < 4; j++) {
        const v = Math.abs(Math.sin(i * 31 + j * j * 4.7)) * 35;
        stipple.push(`M${x + j} ${y + v * side}l1 -.45`);
      }
    }
  }
  host.insertAdjacentHTML("afterbegin", `<div style="position:relative">
    <svg role="img" aria-label="${alt}" viewBox="0 0 480 310" style="display:block;width:100%;border-radius:12px">
      <defs>
        <!-- The blade is light recorded by the camera. The veins expose first. -->
        <linearGradient id="blade" x2="0.2" y2="1">
          <stop stop-color="${glow(0.4)}"/><stop offset=".28" stop-color="${glow(1)}"/>
          <stop offset=".47" stop-color="${glow(1.46)}"/><stop offset=".53" stop-color="${glow(0.84)}"/>
          <stop offset=".8" stop-color="${glow(0.55)}"/><stop offset="1" stop-color="${mix(C.ink, C.ok, 0.2)}"/>
        </linearGradient>
        <linearGradient id="stem" x2="0" y2="1">
          <stop stop-color="${glow(1.95)}"/><stop offset=".72" stop-color="${glow(1.32)}"/>
          <stop offset="1" stop-color="${C.ink}" stop-opacity="0"/>
        </linearGradient>
        <radialGradient id="darkroom">
          <stop stop-color="${mix(C.ink, C.ok, 0.22)}"/><stop offset="1" stop-color="${C.ink}"/>
        </radialGradient>
        <filter id="afterlight" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="5"/>
        </filter>
        <g id="leaf">
          <path id="blade-edge" fill="url(#blade)" stroke="${glow(1.85)}" stroke-width=".8"
            d="M0 0 C22 -5 22 -21 41 -26 C56 -32 67 -42 84 -38 C105 -41 117 -28 132 -25 C149 -19 160 -6 182 3 C157 1 151 15 134 16 C119 22 99 32 80 27 C68 29 51 22 42 17 Q25 10 19 4Z"/>
          <clipPath id="blade-inside"><use href="#blade-edge"/></clipPath>
          <g clip-path="url(#blade-inside)" fill="none" stroke-linecap="round">
            <path stroke="${glow(0.38)}" stroke-width=".9" opacity=".62" d="${veins.join("")}"/>
            <path stroke="${glow(2.13)}" stroke-width=".5" opacity=".68" transform="translate(.9 0)" d="${veins.join("")}"/>
            <path stroke="${glow(2.25)}" stroke-width=".6" opacity=".55" d="${stipple.join("")}"/>
          </g>
          <path fill="none" stroke="${glow(1.82)}" stroke-width=".65" opacity=".78"
            d="M37 -12L37 -20M44 -19L56 -21M59 -11L64 -25M69 -21L84 -26M78 -11L92 -14M91 -23L93 -33M108 -13L122 -14M113 -18L113 -27M132 -10L140 -10M46 7L50 17M52 14L67 16M65 5L77 7M75 15L75 23M90 4L102 6M99 14L99 22M116 4L129 6M139 0L150 -6"/>
          <g fill="none" stroke="${glow(2.2)}" stroke-linecap="round">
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
      <rect width="480" height="310" fill="url(#darkroom)"/>
      <g data-exposure>
        <use href="#plant" filter="url(#afterlight)" opacity=".74"/>
        <use href="#plant"/>
      </g>
      <path d="M18 38V18H38M442 18H462V38M462 272V292H442" fill="none" stroke="${mix(C.paper, C.ok, 0.16)}" stroke-opacity=".65" stroke-width="1.5"/>
    </svg>
    <span style="position:absolute;bottom:9px;left:13px;color:${mix(C.paper, C.ok, 0.16)};font:13px var(--figure-font,var(--sans))">1986 · ${label}</span>
  </div>`);
  const specimen = host.querySelector<SVGGElement>("[data-exposure]")!;
  const still = reducedMotion();
  let from = 1, to = 1, t = 1, exposure = 1;
  segmented(row(host), tr("相机", "Camera"), [
    { label: tr("短曝光", "Short exposure"), value: false },
    { label: tr("长曝光", "Long exposure"), value: true },
  ], true, long => {
    from = exposure;
    to = long ? 1 : 0.16;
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
    t = Math.min(1, t + dt / (to > from ? 1.35 : 0.35));
    paint();
  });
}
