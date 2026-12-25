// Back in the dark room the leaf lights up. Then the chain that did it, still loose, and the question it leaves.
import { tr } from "../../i18n";
import { fill, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, W, H, camera, clamp, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { chain, protein, ribosome } from "../molecules";
import type { Point } from "../molecules-art";
import { molecules, water } from "../replicators/finale-art";
import { black, light, photograph, shine } from "./tobacco-plant";
import { studio } from "./tobacco-room";

const residues = "MEDAKNIKKGPAPFYP";

export function relay(c: Pen, t: number, m: Moments) {
  const start = m("relay");
  const leaf = m("relay", "叶子", "And the leaf"), glow = m("relay", "就亮了", "begins to glow");
  const last = m("finale"), next = m("finale", "下一集", "Next time");
  const ocean = ease(t, next, .83);
  if (ocean === 1) return card(c, t, m, next);
  const dark = ease(t, leaf - .5, .9), open = ease(t, leaf, 1.03);
  const string = ease(t, last + .32, 1.78);
  c.drawImage(ground("night"), 0, 0, W, H);
  if (dark < 1) {
    const push = ease(t, start, leaf - start);
    faded(c, 1 - dark, () => camera(c, 480 + push * 283, 270 - push * 146, 1 + 1.45 * push, () => studio(c)));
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
