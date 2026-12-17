import { tr } from "../i18n";
import { C, mix, readout, row, segmented } from "./lib";

/** Two enlargements locate the machinery on a fold of the inner membrane. */
export function mount(el: HTMLElement): void {
  const alt = tr(
    "细胞里有许多线粒体。放大一个，能看见外膜和向里折叠的内膜。再放大一段内膜，呼吸链和涡轮都嵌在上面。",
    "A cell contains many mitochondria. One is enlarged to show its outer membrane and folded inner membrane. A close-up of one fold shows the respiratory chain and turbine embedded side by side.",
  );
  const host = document.createElement("div");
  el.prepend(host);
  const matrix = mix(C.membrane, C.paper, 0.84);
  host.insertAdjacentHTML("afterbegin", `<svg role="img" aria-label="${alt}" viewBox="0 0 360 258"
    style="display:block;width:100%;max-width:510px;margin:auto;border-radius:12px;background:var(--paper);font:13px var(--sans);text-anchor:middle;fill:var(--ink-soft)">
    <defs>
      <g id="small-mito" stroke="${C.membrane}" stroke-width="1.2">
        <rect x="-10" y="-4.6" width="20" height="9.2" rx="4.6" fill="${matrix}"/>
        <path d="M-5 -3v4m4 2v-4m4-2v4m4 1v-3" fill="none"/>
      </g>
      <pattern id="inner-lipids" width="8" height="16" patternUnits="userSpaceOnUse">
        <path d="M3 2v12M5 2v12" stroke="${C.membrane}" stroke-opacity=".55" stroke-width="1.1"/>
        <circle cx="4" cy="3" r="2.7" fill="${C.membrane}"/>
        <circle cx="4" cy="13" r="2.7" fill="${C.membrane}"/>
      </pattern>
    </defs>
    <text x="64" y="15">${tr("细胞", "Cell")}</text>
    <text x="245" y="15">${tr("线粒体", "Mitochondrion")}</text>
    <path d="M106 61L160 43L160 101L106 77Z M206 102L16 182H344L265 102Z" fill="var(--water)"/>
    <path d="M14 75C14 42 43 25 68 30S117 45 114 76S90 124 62 123S12 106 14 75Z"
      fill="${C.water}" stroke="${C.membrane}" stroke-width="1.7"/>
    <circle cx="53" cy="75" r="20" fill="${matrix}" stroke="${C.machine}" stroke-width="1.5"/>
    <circle cx="48" cy="70" r="6" fill="${C.machine}" opacity=".6"/>
    <use href="#small-mito" transform="translate(32 49) rotate(-47) scale(.82)"/>
    <use href="#small-mito" transform="translate(69 43) rotate(12)"/>
    <use href="#small-mito" transform="translate(87 99) rotate(-48)"/>
    <use href="#small-mito" transform="translate(50 108) rotate(17) scale(.92)"/>
    <use href="#small-mito" transform="translate(92 67)"/>
    <circle cx="92" cy="67" r="14" fill="none" stroke="var(--ink-soft)" stroke-width="1.4"/>
    <path data-layer="outer" d="M151 77C151 44 175 30 207 31Q245 34 274 30C318 25 341 45 341 74
      S316 122 277 119Q248 116 204 120C172 123 151 106 151 77Z"
      fill="${matrix}" stroke="${C.membrane}" stroke-width="1.6"/>
    <path data-layer="inner" d="M160 76Q161 47 184 43C195 41 174 88 187 88S192 43 201 42
      C212 41 194 98 213 98H257C277 98 258 42 270 42S276 82 287 82S286 38 299 41
      Q333 46 332 74Q332 96 316 102C304 106 321 65 309 65S304 108 292 109
      C281 110 290 95 281 95S278 110 265 110H204C175 114 159 103 160 76Z"
      fill="var(--paper)" stroke="${C.membrane}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M106 61L160 43M106 77L160 101M200 106L16 178M271 110L344 178"
      stroke="var(--ink-soft)" stroke-opacity=".55" stroke-dasharray="3 3" fill="none"/>
    <rect x="205" y="90" width="61" height="15" rx="6" fill="none" stroke="var(--ink-soft)" stroke-width="1.4"/>
    <text x="202" y="139">${tr("内膜（放大）", "Inner membrane")}</text>
    <g fill="var(--accent)">
      <circle cx="85" cy="161" r="3"/><circle cx="131" cy="151" r="3"/><circle cx="143" cy="155" r="3"/>
      <circle cx="188" cy="157" r="3"/><circle cx="216" cy="168" r="3"/><circle cx="247" cy="159" r="3"/>
      <circle cx="276" cy="158" r="3"/><circle cx="115" cy="147" r="3"/>
    </g>
    <rect x="16" y="176" width="328" height="16" fill="url(#inner-lipids)" opacity=".8"/>
    <g fill="${C.machine}" stroke="var(--paper)" stroke-width="1.5">
      <path d="M42 173Q42 168 47 168H72Q78 168 78 176V188H91Q96 188 96 193V205Q96 209 91 209H71Q64 209 64 200V198H48Q42 198 42 192Z"/>
      <rect x="104" y="163" width="30" height="39" rx="8"/>
      <rect x="153" y="169" width="25" height="30" rx="7"/>
      <circle cx="91" cy="183" r="5"/><circle cx="144" cy="171" r="5"/>
    </g>
    <g fill="${C.machine}" stroke="var(--paper)" stroke-width="1.3">
      <path d="M267 186H274V213H267Z" stroke="none"/>
      <rect x="252" y="170" width="37" height="27" rx="8"/>
      <ellipse cx="270.5" cy="171" rx="17" ry="5"/>
      <ellipse cx="270.5" cy="215" rx="19" ry="10"/>
      <ellipse cx="270.5" cy="215" rx="8" ry="11"/>
    </g>
    <path d="M58 170V196M119 165V200M165 171V197M259 176V192M267 177V193M275 177V193M283 176V192"
      stroke="${C.water}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M42 214V219H178V214" stroke="${C.machine}" fill="none" stroke-width="1.4"/>
    <text x="110" y="243">${tr("呼吸链", "Respiratory chain")}</text>
    <text x="271" y="243">${tr("涡轮", "Turbine")}</text>
  </svg>`);
  const outer = host.querySelector<SVGPathElement>('[data-layer="outer"]')!;
  const inner = host.querySelector<SVGPathElement>('[data-layer="inner"]')!;
  segmented(row(host), tr("找一找", "Trace"), [
    { label: tr("外膜", "Outer membrane"), value: false },
    { label: tr("内膜", "Inner membrane"), value: true },
  ], true, focus);
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  function focus(fold: boolean) {
    outer.setAttribute("stroke-width", fold ? "1.5" : "3.5");
    inner.setAttribute("stroke-width", fold ? "3.5" : "1.5");
    outer.setAttribute("stroke", fold ? C.machine : C.membrane);
    inner.setAttribute("stroke", fold ? C.membrane : C.machine);
    out.textContent = fold
      ? tr("沿粗线看，内膜向里折，放大的正是其中一折。", "Follow the thick line into a fold of the inner membrane. That fold is enlarged below.")
      : tr("外膜沿着线粒体的外缘，包住整张折叠的内膜。", "The outer membrane wraps around all the folds of the inner one.");
  }
  focus(true);
}
