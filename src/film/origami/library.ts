// Back out of the lungs and into other cells, which carry the same thread of letters. Then the end card.
import { tr } from "../../i18n";
import { type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, clamp, ease, faded, lerp, mix } from "../kit";
import { dna } from "../molecules";
import { endCard } from "../replicators/finale";
import { molecules, water } from "../replicators/finale-art";
import { airway, brain, full, light, shade, view } from "./plates";

const { cos, PI } = Math;
const gilt = mix(C.energy, C.paper, .4);

export function library(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("finale", zh, en);
  // The end card takes half a second to bring in the title.
  const next = at("下一集", "Next time"), card = at("基因开关", "gene switches") - .5;
  if (t >= card) return endCard(c, t, card, m.end("end"), tr("基因开关", "Gene Switches"),
    () => helix(c, t), tr("它们怎么知道，自己该读哪几页？", "How do they know which pages to read?"));
  const start = m("finale"), others = at("别的细胞", "The others"), same = at("也带着同一套", "carry the same");
  const on = clamp((t - start + 1) / 8), over = ease(t, others - .5, 1.2), dusk = ease(t, next, card - next);
  view(c, lerp(600, 500, on), 262, lerp(1.5, 1.2, on), () => {
    full(c, airway);
    light(c, 787, 231, 200, .3, "#ffe9a0");
  });
  faded(c, over, () => {
    view(c, 440, 262, 1.06 + .012 * (t - others), () => full(c, brain));
    shade(c, .62 * ease(t, same, 1.2));
  });
  faded(c, ease(t, same - .1, 1.4) * (1 - dusk), () => helix(c, t));
  faded(c, dusk, () => {
    water(c, t);
    molecules(c, t);
    helix(c, t);
  });
}

function helix(c: Pen, t: number) {
  dna(c, u => [-60 + 1080 * u, 286 + 19 * cos(PI * 2 * u + .38 * t)], {
    seq: "GACTTGCCAATGTACAGACAGTATCGATGA", twist: 1, t: t * .51,
    strands: [mix(C.membrane, C.paper, .42), gilt], alpha: .95,
  });
}
