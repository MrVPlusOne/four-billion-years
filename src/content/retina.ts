// Cross-sections of a retina, wired backwards (ours) and forwards (octopus).
// Light comes from the top in both, so the two can be compared directly.

import type { Lang } from "../i18n";

const LIGHT = "#e0a81c";
const FIBER = "#2f6db5";
const CELL = "#7a8fa8";
const RECEPTOR = "#c2562b";
const PIGMENT = "#5b4636";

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
<svg viewBox="0 0 680 330" role="img" aria-label="${kind === "ours" ? L.oursAlt : L.octopusAlt}">
  ${lightArrows(L)}
  ${body}
</svg>
<figcaption>${caption}</figcaption>
</figure>`;
}

function lightArrows(L: Labels): string {
  const xs = [70, 170, 270, 410, 510, 610];
  const arrows = xs
    .map((x) => `<line x1="${x}" y1="6" x2="${x}" y2="34" stroke="${LIGHT}" stroke-width="3"/><path d="M${x - 6} 28 L${x} 38 L${x + 6} 28" fill="none" stroke="${LIGHT}" stroke-width="3"/>`)
    .join("");
  return `${arrows}<text x="340" y="26" text-anchor="middle" class="r-light">${L.light}</text>`;
}

/** Photoreceptor: a stalk with its light-sensing end drawn darker, at `up` or bottom. */
function receptor(x: number, top: number, bottom: number, senseUp: boolean): string {
  const h = bottom - top;
  const sense = senseUp ? `<rect x="${x - 7}" y="${top}" width="14" height="${h * 0.45}" rx="7" fill="${RECEPTOR}"/>` : `<rect x="${x - 7}" y="${bottom - h * 0.45}" width="14" height="${h * 0.45}" rx="7" fill="${RECEPTOR}"/>`;
  return `<rect x="${x - 7}" y="${top}" width="14" height="${h}" rx="7" fill="#f0d2c4"/>${sense}`;
}

function ours(L: Labels): string {
  const cx = 340;
  const gap = 46;
  const xs: number[] = [];
  for (let x = 40; x <= 640; x += 30) if (Math.abs(x - cx) > gap) xs.push(x);
  // Fibre layer: each column's fibre runs along the top toward the centre, then dives through the hole.
  const fibres = xs
    .map((x, i) => {
      const y = 58 + (i % 4) * 4;
      const ex = cx + (x < cx ? -10 + (i % 4) * 3 : 10 - (i % 4) * 3);
      return `<path d="M${x} 104 L${x} ${y} L${ex} ${y} L${ex} 318" fill="none" stroke="${FIBER}" stroke-width="1.6" opacity="0.85"/>`;
    })
    .join("");
  const cells = xs.map((x) => `<circle cx="${x}" cy="112" r="8" fill="${CELL}"/><line x1="${x}" y1="120" x2="${x}" y2="160" stroke="${CELL}" stroke-width="2"/>`).join("");
  const receptors = xs.map((x) => receptor(x, 160, 232, false)).join("");
  const pigment = `<rect x="20" y="238" width="${cx - gap - 20 + 8}" height="16" fill="${PIGMENT}"/><rect x="${cx + gap - 8}" y="238" width="${660 - cx - gap + 8}" height="16" fill="${PIGMENT}"/>`;
  return `${fibres}${cells}${receptors}${pigment}
  <rect x="${cx - 22}" y="150" width="44" height="168" fill="none" stroke="${RECEPTOR}" stroke-width="2" stroke-dasharray="5 4" rx="8"/>
  <text x="${cx + 30}" y="206" class="r-hot">${L.blind}</text>
  <text x="${cx + 30}" y="312" class="r-label">${L.nerve}</text>
  <text x="24" y="92" class="r-label">① ${L.fibres}</text>
  <text x="24" y="150" class="r-label">② ${L.cells}</text>
  <text x="24" y="282" class="r-label">③ ${L.receptors}</text>`;
}

function octopus(L: Labels): string {
  const cx = 340;
  const xs: number[] = [];
  for (let x = 40; x <= 640; x += 30) xs.push(x);
  const receptors = xs.map((x) => receptor(x, 56, 128, true)).join("");
  const fibres = xs
    .map((x, i) => {
      const y = 190 + (i % 4) * 4;
      const ex = cx + (x < cx ? -10 + (i % 4) * 3 : 10 - (i % 4) * 3);
      return `<path d="M${x} 128 L${x} ${y} L${ex} ${y} L${ex} 318" fill="none" stroke="${FIBER}" stroke-width="1.6" opacity="0.85"/>`;
    })
    .join("");
  return `${receptors}${fibres}
  <text x="24" y="160" class="r-label">① ${L.receptors}</text>
  <text x="24" y="236" class="r-label">② ${L.fibres}</text>
  <text x="${cx + 30}" y="312" class="r-label">${L.nerve}</text>`;
}
