// Cross-sections of a retina, wired backwards (ours) and forwards (octopus).
// Light comes from the top in both, so the two can be compared directly.

import type { Lang } from "../i18n";
import { C, mix } from "../sims/lib";

// A shared label margin keeps even the longer English names off the fibres.
const cx = 420;
const columns = Array.from({ length: 21 }, (_, i) => cx + (i - 10) * 23);
const rust = mix(C.selfish, C.energy, 0.26);
const umber = mix(rust, C.ink, 0.64);

const LABELS = {
  zh: {
    light: "光", blind: "← 盲点", nerve: "视神经", fibres: "神经纤维", cells: "神经细胞", receptors: "感光细胞",
    oursAlt: "人眼视网膜的切面：神经纤维在前，感光细胞在后，纤维穿出的地方形成盲点",
    octopusAlt: "章鱼视网膜的切面：感光细胞朝着光，纤维从后面走，没有盲点",
  },
  en: {
    light: "light", blind: "← blind spot", nerve: "optic nerve", fibres: "nerve fibres", cells: "nerve cells", receptors: "light sensors",
    oursAlt: "Cross-section of a human retina: nerve fibres in front, light-sensing cells behind, and a blind spot where the fibres leave",
    octopusAlt: "Cross-section of an octopus retina: light-sensing cells face the light, fibres run behind, no blind spot",
  },
};
type Labels = (typeof LABELS)["zh"];

export function retinaFigure(lang: Lang, kind: "ours" | "octopus", caption: string): string {
  const L = LABELS[lang];
  const body = kind === "ours" ? ours(L) : octopus(L);
  return `<figure class="retina">
<svg viewBox="0 0 680 352" stroke-linejoin="round" stroke-linecap="round" role="img" aria-label="${kind === "ours" ? L.oursAlt : L.octopusAlt}">
  <rect width="680" height="352" fill="${C.paper}"/>
  <path d="M165 85Q261 42 358 50T646 47Q672 74 671 193Q659 251 546 233T342 229Q214 263 173 218Z" fill="${C.water}"/>
  <path d="M161 88Q221 41 360 69T665 64L658 127Q556 153 373 116T174 145Z" fill="${C.membrane}" opacity=".05"/>
  ${lightArrows(L)}
  ${body}
</svg>
<figcaption>${caption}</figcaption>
</figure>`;
}

function lightArrows(L: Labels): string {
  const xs = [190, 260, 330, 510, 580, 650];
  const arrows = xs
    .map((x) => `<line x1="${x}" y1="6" x2="${x}" y2="34" stroke="${C.energy}" stroke-width="3"/><path d="M${x - 6} 28 L${x} 38 L${x + 6} 28" fill="none" stroke="${C.energy}" stroke-width="3"/>`)
    .join("");
  return `${arrows}<text x="${cx}" y="26" text-anchor="middle" class="r-light">${L.light}</text>`;
}

// One silhouette, reversed between sections. The ink cuts are confined to
// the dark sensing end so its orientation is visible even without colour.
function receptors(xs: number[], up: boolean): string {
  const id = up ? "sensor-up" : "sensor-down";
  return `<defs><g id="${id}" stroke="${umber}" stroke-width="1.7">
    <path d="M0 0C-2 12-11 16-9 29L-6 43H6L9 29C11 17 3 11 0 0Z" fill="${mix(rust, C.paper, 0.73)}"/>
    <path d="M-5 15Q-13 31-3 41L0 40Q-6 27-5 15Z" fill="${rust}" opacity=".42" stroke="none"/>
    <path d="M-7 41Q0 38 7 41L8 65Q7 76 0 76Q-8 76-8 65Z" fill="${rust}"/>
    <path d="M-6 46L5 45M-6 51L5 50M-6 56L5 55M-6 61L5 60M-6 66L5 65M-5 71L3 70" stroke="${C.paper}" opacity=".76" stroke-width="1.3"/>
  </g></defs>
  <g transform="translate(0 ${up ? 135 : 173}) scale(1 ${up ? -1 : 1})">
    ${xs.map(x => `<use href="#${id}" x="${x}"/>`).join("")}
  </g>`;
}

// Every fibre turns into the same narrow bundle. The steeper central bends
// let the two innermost columns meet the nerve without folding back.
function fibres(xs: number[], front: boolean): string {
  const paths = xs.map((x, i) => {
    const dir = Math.sign(cx - x);
    if (!dir) return `<path d="M${cx} 135V337"/>`;
    const y = (front ? 54 : 185) + (i % 4) * 5;
    const end = cx - dir * (3 + (i % 4) * 4);
    const bend = Math.min(24, Math.abs(x - end) / 2);
    return `<path d="M${x} ${front ? 115 : 135} Q${x} ${y} ${x + dir * bend} ${y}
      H${end - dir * bend} Q${end} ${y} ${end} ${y + 38} V337"/>`;
  });
  return `<g fill="none" stroke="${C.membrane}" stroke-width="2.4" opacity=".92">${paths.join("")}</g>`;
}

function ours(L: Labels): string {
  const xs = columns.filter(x => Math.abs(x - cx) > 23);
  const slate = mix(C.machine, C.water, 0.34);
  const cells = xs.map(x => `<g transform="translate(${x} 122)">
    <path d="M0 0Q4 26 0 51" fill="none" stroke="${C.machine}" stroke-width="2.4"/>
    <path d="M0-11C12-9 14 5 1 12C-12 8-15-9 0-11Z" fill="${slate}" stroke="${C.inkSoft}" stroke-width="1.8"/>
    <circle cx="-2" r="4" fill="${C.inkSoft}"/>
  </g>`).join("");
  const pigment = [175, 455].map(x => `<g transform="translate(${x} 252)">
    <path d="M0 0Q62-3 103 0T210 0L210 14Q177 17 116 14T0 14Z" fill="${umber}"/>
    <path d="M6 5H204" stroke="${rust}" stroke-width="6" stroke-dasharray="2 6" opacity=".52"/>
  </g>`).join("");
  return `${fibres(xs, true)}${cells}${receptors(xs, false)}${pigment}
  <rect x="${cx - 25}" y="165" width="50" height="132" fill="none" stroke="${rust}" stroke-width="2.4" stroke-dasharray="6 6" rx="10"/>
  <text x="${cx + 32}" y="293" class="r-hot" style="fill:${C.selfish}">${L.blind}</text>
  <text x="${cx + 32}" y="334" class="r-label">${L.nerve}</text>
  <text x="15" y="73" class="r-label">① ${L.fibres}</text>
  <text x="15" y="129" class="r-label">② ${L.cells}</text>
  <text x="15" y="225" class="r-label">③ ${L.receptors}</text>`;
}

function octopus(L: Labels): string {
  return `${receptors(columns, true)}${fibres(columns, false)}
  <text x="15" y="93" class="r-label">① ${L.receptors}</text>
  <text x="15" y="201" class="r-label">② ${L.fibres}</text>
  <text x="${cx + 32}" y="334" class="r-label">${L.nerve}</text>`;
}
