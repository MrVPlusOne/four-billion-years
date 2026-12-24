import { tr } from "../../i18n";
import { bloom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { face } from "./devil-art";
import { opening } from "./devil-night";
import { bite, cancer } from "./devil-bite";

function timing(m: Moments) {
  const q = (zh: string, en: string) => m("whatspreads", zh, en);
  const b = (zh: string, en: string) => m("bite", zh, en);
  return {
    study: m("whatspreads"),
    chromosomes: q("里面的染色体", "The chromosomes"), break: q("断的断", "broken"),
    join: q("接错的接错", "joined up wrong"), other: q("可换一只袋獾", "But take another devil"),
    own: q("跟袋獾自己的", "And they didn't match"),
    compare: q("换一个肿瘤", "and another tumor"), same: q("居然乱得一样", "scrambled in the same way"),
    question: q("在它们中间传来传去的", "So what is it that's"),
    answer: m("bite"),
    bite: b("咬上一口", "One bite"),
  };
}
type Timing = ReturnType<typeof timing>;

// Two representative chromosomes. A single yellow fragment leaves its
// original end and attaches to the blue chromosome, with no change in length.
function rod(c: Pen, x: number, y: number, length: number, blue: boolean, marks: number[]) {
  const tile = cached("rod-" + length + blue + marks.join(), () => plate(length + 8, 38, q => {
    const d = new Path2D();
    d.roundRect(4, 4, length, 30, 10);
    const colour = blue ? C.membrane : C.energy;
    fill(q, d, colour);
    q.save(); q.clip(d);
    bloom(q, length * .6, 6, length, 19, C.paper, .5, 41);
    for (let j = 7; j < length; j += 6) line(q, `M${j} 5l3 30`, wash(C.ink, .23), .9);
    for (const u of marks) line(q, `M${u + 4} 1v37`, wash(C.ink, .85), 12);
    grain(q, d, .57);
    q.restore();
    line(q, d, C.ink, 2.4);
  }));
  c.drawImage(tile, x - 4, y - 19, length + 8, 38);
}

function chromosomes(c: Pen, host: number, split = 0, join = 0, mark = 0) {
  if (host >= 0) {
    const bands = [[29], [66, 89], [21, 65, 108]][host];
    rod(c, -67, -21, 134, true, bands);
    rod(c, -67, 21, 134, false, bands.map(x => 134 - x));
    return;
  }
  rod(c, -96, -21, 134, true, [29]);
  rod(c, -67, 21, 76, false, []);
  const lift = split * (1 - join);
  c.save();
  c.translate(9 + 29 * join + 26 * lift, 21 - 42 * join + 8 * lift);
  c.rotate(-.23 * lift);
  rod(c, 0, 0, 58, false, [29]);
  c.restore();
  ring(c, 47, -21, 57, 29, mark, C.selfish);
}

function comparison(c: Pen, t: number, p: Timing) {
  const arrive = ease(t, p.study - .69, 1.46);
  const focus = ease(t, p.chromosomes - 1.07, 1.03);
  // Clear the muzzle before the chromosomes move into the left column.
  const portraits = ease(t, p.other, .71);
  const group = ease(t, p.other + .42, .87);
  const large = focus * (1 - portraits), one = focus * (1 - group);
  const expose = ease(t, p.chromosomes, .52);
  const separate = ease(t, p.break, Math.max(.26, p.join - p.break));
  const join = ease(t, p.join, .78), same = ease(t, p.same, .62);
  const answer = ease(t, p.answer + .35, .84);
  const reveal = ease(t, p.answer + .35, .67);
  const bars = 1 - ease(t, p.answer - .31, .46);
  const narrow = ease(t, p.question - 1.53, 1.4) * (1 - answer);
  const spacing = lerp(288, 149, narrow);
  const center = 480 - 24 * narrow - 212 * ease(t, p.answer - .1, .6) * (1 - answer);
  const own = ease(t, p.own, .58);
  const scale = 1.26 - .56 * narrow + .47 * one;
  const ink = mix(C.selfish, C.ink, .27);
  for (let i = 0; i < 3; i++) {
    const col = center + (i - 1) * spacing;
    const x = lerp(477 + (i - 1) * 65, lerp(col, 246, large), arrive);
    const y = lerp([222, 336, 190][i], 250 - 176 * focus + 180 * large, arrive);
    const size = lerp(61, 255 - 125 * focus + 267 * large - 19 * narrow, arrive);
    const appear = i ? 1 - ease(focus, 0, .51) + ease(group, .78, .22) : 1;
    faded(c, appear * ease(t, p.study - .69 + i * .1, .52), () => {
      face(c, x, y + 1.4 * Math.sin(2 * t + i), size, i);
      const axis = lerp(col, 667, one);
      if (!i) faded(c, ease(large, .83, .17) * expose, () => {
        const u = x + size * .31, v = y + size * .1;
        line(c, `M${u} ${v}L462 ${v}L${axis - 168} 127`, ink, 2.2);
      });
      const visible = i ? ease(t, p.compare + .21 * (i - 1), .53) : expose;
      faded(c, visible * bars, () => {
        c.translate(axis, 239 - 86 * one);
        c.scale(scale, scale * (1 + .44 * narrow));
        chromosomes(c, -1, separate, join, Math.max(ease(join, .68, .32) * (1 - ease(group, 0, .37)), same));
      });
      faded(c, expose * bars * (1 - .4 * group * (1 - own)), () => {
        c.translate(axis, 405 - 33 * one);
        c.scale(scale, scale * (1 + .44 * narrow));
        chromosomes(c, i);
      });
      faded(c, reveal, () => cancer(c, t + i, col, 281, 75 + answer * 103 + 3 * Math.sin(t * 2 + i)));
    });
  }
  const label = { size: 30, weight: 650, alpha: expose * bars };
  const x = lerp(center, 667, one);
  say(c, tr("肿瘤的染色体", "Tumor chromosomes"), x, 149 - 97 * one, { ...label, color: ink, alpha: label.alpha * (1 - .98 * Math.sin(Math.PI * group) ** 2) });
  say(c, tr("袋獾自己的染色体", "Devils’ own chromosomes"), x, 326 - 52 * one, label);
  say(c, tr("癌细胞", "Cancer cells"), 480, 428, { size: 36, color: ink, weight: 680, alpha: ease(t, p.answer + .62, .53) });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = timing(m);
  const paper = ease(t, p.study - .51, 1.21);
  if (paper < 1) opening(c, t, m);
  faded(c, paper, () => c.drawImage(ground(), 0, 0, 960, 540));
  const visit = ease(t, p.bite, .58);
  if (visit < 1) comparison(c, t, p);
  faded(c, visit, () => bite(c, t, m));
}
