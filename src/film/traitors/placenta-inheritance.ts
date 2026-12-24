// Independent captures in the mammal family tree, then the fate of two
// versions of one gene in a family. Time runs down the page in both.
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { virus } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { dna } from "../molecules";
import { fieldMouse } from "./testtubes-rack";
import { inks, layer, syncytin } from "./placenta-cells";

// Small sections of the exchange surface, viewed from the side. In cattle
// fusion is local (a binucleate cell joins one maternal epithelial cell).
function tissue(c: Pen, cow: boolean) {
  const d = new Path2D("M1 20Q35 4 98 13T199 19Q171 66 144 70Q109 77 111 98L90 98Q89 82 50 69Q16 53 1 20Z");
  fill(c, d, mix(C.selfish, C.paper, .74));
  c.save();
  c.clip(d);
  bloom(c, 30, 44, 88, 45, C.selfish, .33, 4);
  bloom(c, 157, 26, 64, 60, C.energy, .23, 53);
  const cuts = cow ? [32, 88, 134, 163] : [12, 26, 49, 69, 93, 118, 136, 162, 178];
  for (const [i, x] of cuts.entries()) {
    const stem = `M${96 + i} 97C${102 + (x - 100) * .4} 49 ${x} 69 ${x} 20`;
    line(c, stem, mix(C.selfish, C.ink, .45), 5);
    line(c, stem, mix(C.selfish, C.paper, .35), 3.1);
    line(c, `M${x} 27q${i % 2 ? -13 : 11} 6 ${i % 2 ? -8 : 5} 16`, C.selfish, 1.6);
    dot(c, x, 24, 4.3, C.selfish);
  }
  grain(c, d, .66);
  c.restore();
  line(c, d, mix(C.selfish, C.ink, .43), 1.65);
}

function specimen(c: Pen, t: number, i: number, k: number, label: string) {
  const cow = i === 3;
  c.drawImage(cached(cow ? "cotyledon" : "villus", () => plate(202, 100, p => tissue(p, cow))), -101, 0, 202, 100);
  layer(c, 0, 8, 207, t, [1, 1, 1], inks[i]);
  faded(c, k, () => syncytin(c, 0, -1, 39, t, inks[i]));
  say(c, label, 0, 126, { size: 28, weight: 650, color: mix(inks[i], C.ink, .53) });
}

export function again(c: Pen, t: number, m: Moments) {
  const a = (zh: string, en: string) => m("again", zh, en);
  const first = a("这种事", "this happened"), mouse = a("老鼠胎盘", "in a mouse's placenta");
  const second = a("来自另一种病毒", "came from a different virus");
  const cow = a("牛的", "A cow's"), rabbit = a("兔子的", "And so did a rabbit's");
  const ancestors = a("它们的祖先", "Their ancestors"), when = a("不同的时候", "different times");
  const keep = a("又各自", "and each of them");
  const two = ease(t, Math.max(mouse - 1.96, first), Math.min(1.96, mouse - first));
  const pair = ease(t, second, 1.6), four = ease(t, cow - .46, 1.56), tree = ease(t, ancestors, 1.88);
  const names = [tr("人", "Human"), tr("小鼠", "Mouse"), tr("兔", "Rabbit"), tr("牛", "Cow")];
  const appear = [m("again"), mouse, rabbit, cow + .34], show = [first, mouse + .25, rabbit + .33, cow + .54];
  c.drawImage(ground(), 0, 0, 960, 540);

  // Mouse and rabbit share a more recent ancestor with each other than
  // with human. The cow branch separates first. Lengths are schematic.
  const fork = [
    "M490 0V26Q490 50 456 51C375 57 266 33 266 79",
    "M490 26C490 77 816 9 816 119",
    "M266 79C266 119 144 84 144 144",
    "M266 79C266 113 480 75 480 128",
    "M480 128C480 160 368 131 368 185",
    "M480 128C480 160 592 131 592 185",
  ];
  say(c, tr("哺乳动物的家谱", "Family tree of mammals"), 480, 49,
    { size: 33, weight: 670, alpha: tree });
  c.save(); c.translate(0, 86); c.scale(1, .73);
  for (const [i, d] of fork.entries()) {
    const depth = Math.floor(i / 2);
    const k = ease(tree, depth * .18, .44);
    drawn(c, d, 420, k, C.inkSoft, 6 - depth);
    drawn(c, d, 420, k, C.dead, 3 - depth * .7);
  }
  c.restore();
  for (let i = 0; i < 4; i++) {
    const x = lerp(i === 0 ? 480 - 204 * two : i === 1 ? 688 : 816, 144 + 224 * i, four);
    const y = lerp(201 + 83 * pair, 330, tree);
    const size = lerp(1.92 - .33 * two - .29 * pair, 1, four), ink = inks[i];
    const at = lerp(74, [201, 228, 244, 182][i], tree);
    const start = 86 + .73 * [144, 185, 185, 119][i];
    const arrive = ease(t, lerp(when, keep, .12 + .17 * [1, 2, 3, 0][i]), .76);
    const grow = ease(tree, .66, .34);
    const present = ease(t, show[i]) * (1 - tree + tree * ease(t, keep, .72));
    const base = y - 10 - 25 * present;
    if (grow) {
      drawn(c, `M${x} ${start}V${base}`, base - start, grow, C.inkSoft, 4);
      drawn(c, `M${x} ${at}V${base}`, base - at, arrive, ink, 7);
    }
    const seen = (i < 2 ? ease(pair, .56, .44) : ease(t, show[i])) * (1 - tree + tree * arrive);
    faded(c, seen, () => {
      const r = 46 - 15 * tree;
      fill(c, oval(x, at, r * 1.12), C.paper);
      virus(c, x, at, 1.5 * r, { t: t + i, angle: i });
      fill(c, oval(x, at, .7 * r), wash(ink, .52));
      line(c, oval(x, at, .73 * r), ink, 3.2);
    });
    faded(c, ease(t, appear[i], .64), () => {
      c.translate(x, y);
      c.scale(size, size);
      specimen(c, t + i, i, present, names[i]);
    });
  }
}

// The same nine illustrative bases stand for the much longer gene each time.
export const geneLetters = "ATGGACTCA";
const sequence = "ATTAGCCG" + geneLetters + "AGTCCGAT";
const strong = mix(C.ok, C.ink, .27);

const losses = [3, 20, 1, 24, 17, 5, 6, 19, 0, 22, 23, 7, 18, 4];
export function fossils(c: Pen, t: number, age: number, clear: number, unwind: number) {
  c.drawImage(ground(), 0, 0, 960, 540);
  const y = 267;
  const seq = [...sequence].map((base, i) => {
    const index = losses.indexOf(i);
    if (index < 0 || age <= .055 * index + .05) return base;
    return "TGAC"["ACGT".indexOf(base)];
  }).join("");
  dna(c, [[-20, y], [980, y]], { seq, t, twist: 1 - unwind, strands: [C.dead, C.dead] });
  for (const i of losses) {
    const k = ease(age, .055 * losses.indexOf(i), .14);
    faded(c, k, () => {
      c.globalCompositeOperation = "saturation";
      c.fillStyle = "#808080";
      c.fillRect(40 * i - 20, 219, 40, 96);
    });
  }
  faded(c, clear, () => {
    dna(c, [[300, y], [660, y]], { seq: geneLetters, strands: [C.ok, C.ok], t });
    line(c, "M300 330v10h360v-10", strong, 4);
    if (!age) line(c, "M300 203v-10h360v10", strong, 4);
    say(c, tr("合胞素基因", "Syncytin gene"), 480, 378, { size: 32, weight: 650, color: strong, alpha: age });
    faded(c, age, () => syncytin(c, 480, 212, 139, t));
  });
}

function inheritance(c: Pen, t: number, m: Moments) {
  const broken = m("kept", "因为它只要坏了", "Because if it breaks");
  const child = m("kept", "那个孩子", "that baby");
  const stop = m("kept", "坏的那一份", "and the broken copy");
  const useful = m("kept", "用得着的", "That's how something useful");
  const generations = m("kept", "一代一代", "one generation after another");
  const age = ease(t, broken + .24, 1.33);
  const divide = ease(t, broken + .21, Math.min(1.07, child - broken));
  const row = ease(t, Math.max(child, broken + 1.27), .68);
  const fuse = ease(t, Math.max(child + .1, broken + 1.45), .87), end = ease(t, stop, 1.15);
  c.drawImage(ground(), 0, 0, 960, 540);
  const root = lerp(267, 69, age);
  const half = lerp(180, 123, age);
  const y = root + 104;
  dna(c, [[480 - half, root], [480 + half, root]], { seq: geneLetters, strands: [C.ok, C.ok], t });
  for (const s of [-1, 1]) {
    const good = s > 0, ink = good ? C.ok : C.dead, x = 480 + 221 * s;
    drawn(c, `M480 ${root + 34}c0 34 ${x - 480} -4 ${x - 480} 38`, 249, divide, ink, 5);
    faded(c, ease(divide, .33, .67), () => {
      dna(c, [[x - 123, y], [x + 123, y]], {
        seq: good ? geneLetters : geneLetters.slice(0, 4) + "C" + geneLetters.slice(5),
        strands: [ink, ink], t
      });
      if (!good) {
        line(c, `M${x - 12} ${y - 19}l24 38m0-38l-24 38`, C.selfish, 4.5);
      }
      faded(c, row, () => {
        layer(c, x, 288, 387, t, good ? [fuse, fuse] : [0, 0]);
        if (good) syncytin(c, x, 255, 54, t);
      });
    });
    drawn(c, `M${x} ${good ? 329 : 339}V365`, 36, end, ink, 5.2);
    if (!good) faded(c, end, () => {
      dot(c, x, 365, 6.1, ink);
      say(c, tr("传不下去", "Not passed on"), x, 410, { size: 28, weight: 620, color: C.inkSoft });
    });
  }

  const children = ease(t, useful, 1.04), grandchildren = ease(t, generations, .82);
  for (const s of [-1, 1]) {
    const x = 701 + s * 110;
    drawn(c, `M701 365C701 389 ${x} 361 ${x} 396`, 142, children, C.ok, 5);
    faded(c, children, () => fieldMouse(c, t, x, 396, 110));
    for (const d of [-1, 1]) {
      const xx = x + d * 50;
      drawn(c, `M${x} 402C${x} 428 ${xx} 415 ${xx} 450`, 78, grandchildren, C.ok, 4);
      faded(c, grandchildren, () => fieldMouse(c, t, xx, 461, 80));
    }
  }
}

export function kept(c: Pen, t: number, m: Moments) {
  const k = (zh: string, en: string) => m("kept", zh, en);
  const time = k("几千万年下来", "for tens of millions of years"), one = k("偏偏这一段", "But this stretch");
  const why = k("因为它只要坏了", "Because if it breaks");
  const branch = ease(t, why, .61);
  if (branch < 1) {
    const age = clamp((t - time) / Math.max(1, one - time));
    fossils(c, t - m("kept"), age, ease(t, one), ease(t, m("kept"), 1.36));
    say(c, tr("几千万年", "Tens of millions of years"), 480, 94,
      { size: 36, weight: 620, alpha: ease(t, time) * (1 - ease(t, one, .43)) });
  }
  faded(c, branch, () => inheritance(c, t, m));
}
