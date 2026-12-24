// Follow the first few codons of firefly luciferase in the darkroom. The
// messenger that peels off the template goes straight through the reader.
import { tr } from "../../i18n";
import { fill, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, W, H, camera, clamp, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { aminoAcid, chain, dna, porter, protein, ribosome, slip } from "../molecules";
import type { Point } from "../molecules-art";
import { molecules, water } from "../replicators/finale-art";
import { anticodon, folds, section } from "./heart-art";
import { black, light, photograph, shine } from "./tobacco-plant";
import { studio } from "./tobacco-room";

const message = "AUGGAAGACGCCAAAAAC";
const residues = "MEDAKNIKKGPAPFYP";
const pitch = 7.2, seat = 1.68 * pitch;

export function relay(c: Pen, t: number, m: Moments) {
  const start = m("relay"), letters = m("relay", "萤火虫的", "A passage of firefly");
  const leaf = m("relay", "叶子", "And the leaf"), glow = m("relay", "就亮了", "begins to glow");
  const last = m("finale"), next = m("finale", "下一集", "Next time");
  const ocean = ease(t, next, .83);
  if (ocean === 1) return card(c, t, m, next);
  const dark = ease(t, letters, 1.46), open = ease(t, leaf, 1.03);
  const string = ease(t, last + .32, 1.78);
  c.drawImage(ground("night"), 0, 0, W, H);
  if (dark < 1) {
    const push = ease(t, start, letters - start + 1.4);
    faded(c, 1 - dark, () => camera(c, 480 + push * 292, 270 - push * 146, 1 + 1.45 * push, () => studio(c)));
  }
  c.fillStyle = wash(black, .52 + dark * .3 + open * .18);
  c.fillRect(0, 0, W, H);
  if (open) {
    // The very same midrib we followed in the opening photograph. Resolve
    // the ribs, then the branches, then the lace between them.
    const pull = ease(t, leaf, last - leaf + .53);
    camera(c, lerp(585, 401, pull), lerp(129, 261, pull), lerp(2.48, .93, pull), () => {
      faded(c, 1 - .85 * string, () => expose(c, t, leaf, glow));
    });
  }
  if (open < 1) faded(c, (1 - open) * ease(t, letters, .63), () => reading(c, t, m, open));
  faded(c, string, () => loose(c, t, m, next));
  faded(c, ocean, () => card(c, t, m, next));
}

// A long exposure. First the midribs. The finer branches emerge from the
// stem to the tips of the leaves as more light reaches the film.
function expose(c: Pen, t: number, leaf: number, glow: number) {
  photograph(c, ease(t, leaf, .93), ease(t, glow, .82), ease(t, glow, .56), ease(t, glow + .22, .51));
  if (t >= glow + 1.38) return;
  const shade = c.createLinearGradient(0, 0, 800, 0);
  for (let i = 0; i <= 32; i++) {
    const delay = Math.abs(i / 16 - 1) * .87;
    shade.addColorStop(i / 32, wash(black, .81 * (1 - ease(t, glow + delay - .1, .61))));
  }
  c.fillStyle = shade;
  c.fillRect(0, 0, 800, 540);
}

function reading(c: Pen, t: number, m: Moments, away: number) {
  const copy = m("relay", "抄成一张纸条", "is copied"), read = m("relay", "核糖体", "A ribosome");
  const three = m("relay", "三个三个", "three by three"), bring = m("relay", "搬运工", "Porters bring");
  const heart = m("relay", "机器那颗", "and in a heart"), join = m("relay", "把它们接成", "they're joined");

  const part = ease(t, copy, .42), peel = ease(t, copy + .79, Math.max(.67, read - copy - .15));
  const group = ease(t, read, .75), zoom = ease(t, heart, join - heart);
  const scale = lerp(4.1, 6.12, zoom) * (1 - .71 * away);
  const x = 480, y = lerp(383, 446, zoom) - 150 * away;
  // Template faces down, the copy faces up. T in the coding strand becomes U.
  const left = 480 - message.length * 20, seq = message.replaceAll("U", "T");
  faded(c, 1 - ease(peel, 0, .49), () => {
    shine(c, 480, 244, 452, light, .24);
    dna(c, [[left, 235], [960 - left, 235]], {
      seq: Array.from(seq, base => ({ A: "T", C: "G", G: "C", T: "A" })[base]).join(""),
      strands: [light, light], bubble: () => 1.2 * part + peel * 2.6, t,
    });
    say(c, "DNA", 480, 89, { size: 35, color: C.paper, weight: 600, halo: false });
  });

  // The second porter carries the new bond to the left while its foot
  // and the strip advance by exactly one triplet.
  const arrived = ease(t, bring, .56), next = ease(t, bring + .38, .62);
  const gather = Math.min(heart - .1, Math.max(bring + .92, heart - .65));
  const together = ease(t, gather, heart + .34 - gather);
  const bond = ease(t, heart + .31, .4);
  const move = ease(t, heart + .72, Math.max(.47, join - heart - .94));
  const third = ease(t, join - .61, .67);
  const last = ease(t, join, .42);
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  shine(c, 0, -22, 79, light, .17 * group);
  faded(c, group, () => {
    ribosome(c, 0, 0, 100, { seq: "", t, cut: 1 });
    section(c);
    folds(c, t, ease(t, heart, .68));
  });
  const first = t >= three + .23 && move < .5, second = t >= lerp(three, bring, .57) + .215;
  const length = (message.length + .36 * group * (message.length / 3 - 1)) * pitch;
  const start = -seat - 1.5 * pitch - 2 * seat * move;
  const written = message.length * ease(t, copy + .24, .75);
  const path = (u: number): Point => {
    const bow = Math.sin(Math.PI * peel);
    return [lerp((left + 40 * message.length * u - x) / scale, start + u * length, peel),
      lerp((211 - y) / scale, 0, peel) + bow * (5 - 10 * u)];
  };
  if (written) slip(c, path, { seq: message, grouped: group, alpha: clamp(written),
    mark: i => ({ missing: 1 - clamp(written - i), highlight: Number(i < 3 ? first : i < 6 ? second : i < 9 && move >= .5) }) });
  const leftTip: Point = [lerp(-seat, -7.8, together) - 2.8 * move, -44 - (1 - arrived) * 18 - 13 * move];
  const tip: Point = [lerp(seat, 7.8, together) - move * 2 * 7.8 + (1 - next) * 26, -44 - (1 - next) * 18];
  const newTip: Point = [lerp(32, 7.8, third), -44 - (1 - third) * 23];
  const foot = -pitch * 1.18;
  porter(c, -seat - 2 * seat * move, foot - (1 - arrived) * 22 - move * 8, pitch, {
    anticodon: anticodon(message, 0), tip: [leftTip[0] - 9 * move, leftTip[1] + 10 * bond + 19 * move], t, alpha: arrived * (1 - move),
  });
  porter(c, seat - 2 * seat * move + (1 - next) * 28, foot - (1 - next) * 24, pitch, {
    anticodon: anticodon(message, 1), tip: [tip[0], tip[1] + 10 * last], t, alpha: next,
  });
  porter(c, seat + (1 - third) * 28, foot - (1 - third) * 28, pitch, {
    anticodon: anticodon(message, 2), tip: newTip, t, right: true, alpha: third,
  });
  const tail: Point = [leftTip[0] - 1.5 * move, leftTip[1] - 1.6 * bond];
  const points: Point[] = [tail, tip, newTip];
  const alphas = [arrived, next, third];
  for (const [i, k] of [bond, last].entries()) {
    const [a, b] = points[i], [d, e] = points[i + 1];
    if (k <= 0) continue;
    const path = `M${a} ${b}L${lerp(a, d, k)} ${lerp(b, e, k)}`;
    line(c, path, C.paper, 3);
    line(c, path, C.ok, 1.8);
  }
  points.forEach(([a, b], i) => aminoAcid(c, a, b, 6.35, { kind: residues[i], alpha: alphas[i] }));
  c.restore();
}

// The polygonal grain is the fuel poured into the pot in the opening.
function fuel(c: Pen, x: number, y: number, k: number) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  const chip = "M-15 -6L-5 -15L9 -12L16 0L8 12L-6 14L-15 6Z";
  fill(c, chip, C.energy);
  line(c, chip, mix(C.energy, C.paper, .21), 2);
  line(c, "M-11 -5L-4 -11L6 -9", C.paper, 2.2);
  c.restore();
}

/** Each new link pushes the leading end one bond farther out of the tunnel.
 * Turning the bonds themselves keeps the contour length as the tip curls. */
function hanging(c: Pen, t: number, count: number, folded: number) {
  const points: Point[] = [];
  let x = 0, y = 0;
  for (let i = Math.floor(count); i >= 0; i--) {
    const length = (i === Math.floor(count) ? count - i : 1) * 27;
    const sway = .48 * Math.sin(t * 1.18 + i * .56) + .39 * Math.cos(i * .96 - t * .67);
    const turn = lerp(sway, (6 - i) * .58 + .21 * Math.sin(t + i), folded * clamp((7 - i) / 2));
    x += length * Math.sin(turn);
    y += length * Math.cos(turn);
    points.unshift([x, y]);
  }
  const [u, v] = points[points.length - 1];
  line(c, `M0 -14L${u} ${v}`, C.machine, 6);
  chain(c, points, 14, { seq: residues });
}

function loose(c: Pen, t: number, m: Moments, next: number) {
  const out = m("finale", "机器吐出来的", "What comes out"), floppy = m("finale", "是一条软软的线", "is a floppy string");
  const pocket = m("finale", "它得折出", "it has to fold"), fit = m("finale", "刚好装得下", "just the right shape");
  const fuelWord = m("finale", "燃料", "the fuel"), still = m("finale", "可还没等接完", "And before");
  const front = m("finale", "前面那一段", "the front end"), turn = m("finale", "就自己折起来了", "already started folding");
  const bend = m("finale", "怎么知道", "How does a string");
  const ghost = during(t, pocket, still + .78, .74);
  const amount = through(t, [out, 5.8], [floppy + .85, 10.6], [still, 10.6], [front + 1.3, 12.5], [bend, 14.5]);
  const fold = through(t, [front, 0], [turn, .28], [turn + 1.44, .94], [bend, .87], [next, 1]);
  const right = during(t, pocket - .4, front + .65, 1.64);
  const closer = ease(t, bend, 2.15);
  const x = 455 - 196 * right;
  const y = 139 - 24 * ease(t, still, 2.3);
  shine(c, 480, 270, 521, black, .92);
  camera(c, x + 60 * closer + 196 * right, 270 + 54 * closer, 1.15 + .54 * closer, () => {
    c.save();
    c.translate(x, y);
    hanging(c, t, amount, fold);
    c.rotate(Math.PI);
    ribosome(c, -43, 214, 278, { seq: "", t });
    c.restore();
  });
  faded(c, ghost, () => {
    const joined = ease(t, fit, Math.min(1, Math.max(.72, fuelWord - fit)));
    const py = 314 + 4 * Math.sin(t * 1.12);
    protein(c, 694, py, 307, { t, alpha: .85, surface: .84 });
    faded(c, ease(t, fit, .46), () => {
      fuel(c, 694, lerp(88, py - 55, joined), 2.2);
      shine(c, 694, py - 55, 179, light, ease(joined, .78, .22) * .72);
      say(c, tr("燃料", "Fuel"), 694, 128, { color: C.paper, halo: false, size: 27, weight: 600, alpha: ease(t, Math.min(fuelWord, fit + .72), .42) });
    });
  });
}

// Keep the two 300 × 169 video spaces empty. The chain drifts on below.
function card(c: Pen, t: number, m: Moments, next: number) {
  const from = m("end"), to = m.end("end");
  water(c, t);
  molecules(c, t, .69);
  const strand = (u: number): Point => [232 + 496 * u, 505 + 12 * Math.cos(t * .8 - u * 10)];
  chain(c, strand, 14, { seq: residues, alpha: .59 * ease(t, from, 1.3) });
  const words = { color: C.paper, halo: false };
  say(c, tr("下一集：蛋白质的折纸术", "Next: Protein Origami"), W / 2, 104,
    { ...words, size: 44, weight: 600, serif: true, alpha: ease(t, next + .57, .55) });
  const alpha = ease(t, from + 1.6, .9);
  say(c, tr("四十亿年 · 一门从第一性原理讲起的生物课", "Four Billion Years · a biology course from first principles"),
    W / 2, 414, { ...words, size: 23, alpha });
  c.fillStyle = wash(black, .96 * ease(t, to - 1, .95));
  c.fillRect(0, 0, W, H);
}
