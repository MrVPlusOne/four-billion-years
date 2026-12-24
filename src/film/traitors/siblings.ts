// Two lines from one egg. Only a copy on the blue branch goes any further.
import { tr } from "../../i18n";
import { fill, line, type Pen } from "../../sims/illustration";
import { animalCell } from "../cells";
import type { Moments } from "../film";
import { C, camera, clamp, drawn, during, ease, faded, ground, lerp, mix, ring, say, through } from "../kit";
import { dna } from "../molecules";
import { swimmer } from "../symbiosis/mothers-art";
import { cleavage, epidermis, ovum, phalanx, segment, skinTip } from "./siblings-art";
import { turncoat } from "./siblings-sheet";

const green = mix(C.ok, C.ink, .14), blue = mix(C.membrane, C.ink, .1);

function plan(m: Moments) {
  const s = (zh: string, en: string) => m("siblings", zh, en);
  return {
    start: m("siblings"), finger: s("你手指上的细胞", "The cells in your finger"),
    working: s("天天干活", "work all day long"), lost: s("可它们没有一个", "not one of them"),
    ask: s("那它们图什么", "So what's in it"), back: s("往回看", "Go back"),
    egg: s("一个受精卵", "one fertilized egg"), divide: s("它一分再分", "It divided"),
    left: s("有一支", "One branch"), skin: s("后来做了皮肤", "became your skin"),
    right: s("另一支，将来", "Another branch"), sperm: s("精子", "sperm"), eggCell: s("卵子", "or eggs"),
    both: s("两支带的", "Both carry"), genes: s("几乎一样的基因", "almost exactly the same genes"),
    care: s("皮肤把你照顾好了", "When your skin"), copies: s("另一支里的", "the copies in the other"),
    pass: s("传下去", "being passed on"), together: s("所以，它们", "So they're working"),
    next: m("turncoat"),
  };
}
type Plan = ReturnType<typeof plan>;

function branch(c: Pen, path: string, length: number, k: number, colour: string, width = 7) {
  drawn(c, path, length, k, colour, width);
  drawn(c, path, length, k, mix(colour, C.paper, .56), width * .43);
}

function copy(c: Pen, x: number, y: number, pitch: number, ink: string) {
  const d = pitch * segment.length / 2;
  const p = new Path2D();
  p.roundRect(x - d - 8, y - pitch * .84, d * 2 + 16, pitch * 1.78, 9);
  fill(c, p, C.paper);
  line(c, p, ink, 2.2);
  dna(c, [[x - d, y + pitch * .62], [x + d, y + pitch * .62]], { seq: segment, strands: [ink, null] });
}

interface Tree {
  left: number;
  skin: number;
  right: number;
  sperm: number;
  egg: number;
  genes: number;
  care: number;
  copies: number;
  pass: number;
}

// The left and right cell groups are already there when the matching
// passages come into focus. No DNA has to cross from one to the other.
export function familyTree(c: Pen, t: number, k: Tree, root = { y: 89, d: 137, phase: 2 }) {
  const atWork = k.care * (1 - k.copies);
  const path = k.copies * (1 - k.pass);
  branch(c, `M480 ${root.y} C441 164 300 76 249 203`, 280, k.left, green, 13);
  branch(c, `M480 ${root.y} C519 164 660 76 711 203`, 280, k.right, blue, 13);
  branch(c, "M242 216C218 276 124 249 128 320", 171, k.skin, green, 8 + 5 * atWork);
  branch(c, "M264 219Q309 265 289 331", 129, k.skin, green, 4);
  branch(c, "M293 270C342 291 417 251 418 336", 170, k.skin, green, 4);
  const quiet = 1 - ease(k.pass, 0, .24);
  faded(c, quiet, () => branch(c, "M687 218Q657 251 619 299", 116, k.sperm, blue, 5));
  branch(c, "M742 222C785 246 827 240 836 312", 150, k.egg, blue, 6 + 7 * path);
  for (const [i, x] of [249, 711].entries()) {
    const ink = i ? blue : green, grow = i ? k.right : k.left;
    const sign = i ? 1 : -1;
    for (const [j, [u, v, d]] of [[122, 127, 38], [169, 143, 36], [25, 5, 78],
      [-31, -8, 69], [-32, 34, 49], [10, 44, 55], [66, -26, 52]].entries()) {
      const a = ease(grow, j < 2 ? .1 + j * .23 : .48 + j * .02, .36);
      animalCell(c, j < 2 ? 480 + u * sign : x + u * sign, j < 2 ? v : 189 + v, d, { t: t + u, alpha: j > 1 ? a * (1 - k.genes) : a });
    }
    const emphasis = i ? path : atWork;
    const pitch = k.skin ? 58 + 3 * emphasis : 41 + 4 * emphasis;
    faded(c, k.genes, () => copy(c, x, k.skin ? 193 : 196, pitch, ink));
  }
  say(c, tr("基因", "Genes"), 480, 201, { size: 26, weight: 680, alpha: k.genes });

  faded(c, ease(k.skin, .34, .63), () => {
    skinTip(c, t, k.care);
    faded(c, 1 - k.copies, () => ring(c, 128, 351, 107, 69, k.care, green));
    say(c, tr("皮肤", "Skin"), 128, 438, { size: 25, color: green, weight: 650 });
    for (let i = -1; i <= 1; i++) animalCell(c, 287 + 4 * i, 343 + 28 * i, 107, { shape: "muscle", t, angle: -.1 });
    phalanx(c);
  });

  faded(c, k.sperm, () => {
    c.save();
    c.translate(607, 300); c.rotate(.14); c.scale(-.086, .122);
    swimmer(c, t * .38, .21, 0);
    c.restore();
    say(c, tr("精子", "Sperm"), 542, 349, { size: 23, weight: 620, color: blue });
  });
  faded(c, k.egg, () => {
    ovum(c, t, 836, 312, 109);
    say(c, tr("或者", "or"), 728, 292, { size: 22, weight: 610, alpha: quiet });
    say(c, tr("卵子", "Egg"), 870, 388, { size: 23, weight: 620, color: blue });
  });

  // Disconnect the alternative branch before linking the other parent's sperm.
  branch(c, "M618 304Q610 368 671 407", 135, ease(k.pass, .24, .76), blue);
  branch(c, "M813 363Q784 423 721 427", 125, k.pass, blue);
  faded(c, ease(k.pass, .36, .64), () => {
    cleavage(c, t, 693, 425, 111, 2);
    say(c, tr("孩子", "Child"), 793, 437, { size: 25, weight: 670 });
  });
  cleavage(c, t, 480, root.y, root.d, root.phase);
}

function family(c: Pen, t: number, p: Plan) {
  const close = .43 * ease(t, p.divide, p.left - p.divide) + .57 * ease(t, p.left, .88);
  const y = lerp(252, 89, close), d = lerp(374, 137, close);
  const phase = 2 * clamp((t - p.divide) / (p.left - p.divide + .24));
  familyTree(c, t, {
    left: ease(t, p.left, .86), skin: ease(t, p.skin, .93),
    right: ease(t, p.right, .92), sperm: ease(t, p.sperm, .58), egg: ease(t, p.eggCell, .62),
    genes: ease(t, p.both, p.genes - p.both + .45),
    care: ease(t, p.care, Math.max(.7, p.copies - p.care - .33)), copies: ease(t, p.copies, .78),
    pass: ease(t, p.pass - .19, 1.04),
  }, { y, d, phase });
  say(c, tr("受精卵", "Fertilized egg"), 480 + d * .5 + 18, y - close * 28,
    { size: 26 - close * 4, weight: 660, align: "left", alpha: during(t, p.egg, p.divide + .96, .33) });
}

function section(c: Pen, t: number, p: Plan) {
  const retreat = ease(t, p.back, Math.max(1.5, p.egg - p.back));
  const zoom = through(t, [p.start, 1.19], [p.working, 1.04], [p.ask, 1], [p.back, 1], [p.egg, 2.22]);
  camera(c, 480, 270 + 130 * retreat, zoom, () => {
    const divide = ease(t, p.working, 1.45);
    const lift = clamp((t - p.lost) / (p.ask - p.lost + .85));
    epidermis(c, t, divide, lift);
    const attention = during(t, p.finger + .52, p.lost + 1.05, .7);
    faded(c, attention, () => ring(c, 480, 399, 68 + 31 * divide, 60, attention, green));
  });
  say(c, tr("手指上的皮肤", "Fingertip skin"), 180, 68, {
    size: 28, weight: 640, color: C.ink, alpha: during(t, p.finger, p.back, .67),
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const rewind = ease(t, p.back + .41, Math.max(.8, p.egg - p.back - .4));
  const sheet = ease(t, p.next, .85);
  c.drawImage(ground(), 0, 0, 960, 540);
  if (rewind < 1) {
    section(c, t, p);
    faded(c, rewind, () => c.drawImage(ground(), 0, 0, 960, 540));
  }
  faded(c, rewind * (1 - sheet), () => {
    // Leave the skin on the page as the other leaves dissolve. Only then
    // move in, so the words at the other end never travel across the edge.
    const focus = ease(t, Math.max(p.together, p.next - 1.55), .73);
    const into = ease(t, p.next - 1.42, 2.16);
    if (focus < 1) family(c, t, p);
    faded(c, focus, () => {
      c.drawImage(ground(), 0, 0, 960, 540);
      c.translate(128 + 352 * into, 349 - 79 * into);
      c.scale(1 + 4.36 * into, 1 + 4.36 * into);
      c.translate(-128, -349);
      skinTip(c, t, 1);
    });
  });
  faded(c, sheet, () => turncoat(c, t, m));
}
