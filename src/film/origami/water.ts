// A close look at what water has to do around oil. Then the same water
// buffets a whole chain, twice, with just two beads trading places.
import { tr } from "../../i18n";
import { line, type Pen } from "../../sims/illustration";
import { restingPlate } from "../../sims/ribosome-art";
import type { Moments } from "../film";
import { C, H, W, clamp, during, ease, faded, ground, lerp, ring, say } from "../kit";
import { hit, water } from "../soup/swarm-art";
import { bath, bead, contact, depths, hold, oil, thread } from "./water-art";
import { after, before, first, fold, second, straight, type Point, type Stop, type Strand } from "./water-fold";

const rad = Math.PI / 180;
const width = .38;

function backbone(pts: Point[]) {
  const d = new Path2D();
  d.moveTo(...pts[0]);
  pts.slice(1).forEach(([x, y], i) => {
    const [a, b] = pts[i], [p, q] = pts[i - 1] ?? pts[0], [u, v] = pts[i + 2] ?? [x, y];
    d.bezierCurveTo(a + (x - p) / 5, b + (y - q) / 5, x - (u - a) / 5, y - (v - b) / 5, x, y);
  });
  return d;
}

interface Exchange { travel: number; mark: number }

/** The thread is continuous. Short broken gold bridges are contacts across it. */
function strand(c: Pen, { pts, links, size }: Strand, order: string, swap?: Exchange) {
  const r = width * size;
  thread(c, backbone(pts), .16 * size);
  for (const { i, j, strength } of links) faded(c, strength, () => contact(c, pts[i], pts[j], r));
  pts.forEach(([x, y], i) => {
    if (swap && (i === 1 || i === 4)) return;
    bead(c, x, y, r, order[i] === "1");
  });
  if (!swap) return;
  const { travel, mark } = swap, lift = Math.sin(Math.PI * travel), across = (1 - Math.cos(Math.PI * travel)) / 2;
  for (const i of [1, 4]) {
    const [x, y] = pts[i], [u, v] = pts[5 - i], sign = i === 1 ? 1 : -1;
    if (lift > 0) faded(c, lift, () => {
      c.setLineDash([5, 6]);
      const p = new Path2D();
      p.arc(x, y, r, 0, 7);
      line(c, p, C.inkSoft, 2.5);
    });
    const a = lerp(x, u, across), b = lerp(y, v, across) - sign * 132 * lift;
    bead(c, a, b, r * (1 + .09 * lift), before[i] === "1");
    faded(c, mark, () => ring(c, a, b, r * 1.26, r * 1.26, 1));
  }
}

/** Aim each approaching molecule at a bead on the exposed side. */
function knocks(c: Pen, s: Strand, since: number, level: number) {
  const { pts, size } = s, r = width * size;
  for (let j = 0; j < 18; j++) {
    const moment = since - j * .43 - .48;
    if (Math.abs(moment) > .61) continue;
    const index = [1, 10, 7, 4, 0, 13, 6, 1, 5][j % 9];
    const a = [265, 89, 290, 129, 205, 356, 80, 245, 136][j % 9] * rad, dx = Math.cos(a), dy = Math.sin(a);
    const [x, y] = pts[index];
    const dist = r * 1.62 + Math.abs(moment) * 246;
    const px = x + dx * dist - dy * moment * 55, py = y + dy * dist + dx * moment * 55;
    const visible = clamp(3 - Math.abs(moment) * 5);
    faded(c, visible * level, () => {
      water(c, px, py, r * 1.07, a + moment * 2);
      if (moment > 0 && moment < .31) hit(c, x + r * dx, y + r * dy, a, r * .84, moment / .31);
    });
  }
}

function clasp(c: Pen, s: Strand, i: number, j: number, t: number) {
  const [x, y] = s.pts[i], [u, v] = s.pts[j];
  faded(c, 1 - ease(t, 1.45, .42), () => {
    c.translate((x + u) / 2, (y + v) / 2);
    c.rotate(Math.atan2(v - y, u - x) + .12);
    ring(c, 0, 0, s.size * 1.04, s.size * .54, ease(t, 0, .46));
  });
}

function jiggle(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("jiggle", zh, en);
  const start = m("jiggle"), knock = at("水分子从", "Water molecules"), twist = at("一直扭", "never stops");
  const bad = at("扭成这样", "This pose"), fall = at("散了", "falls apart"), retry = at("再扭", "Try again");
  const chance = at("碰巧", "two oily beads"), linger = at("就多待", "and the pose");
  const third = at("又贴上一颗", "Another one joins"), alone = at("没有谁", "No one");
  const oily = at("可怕水的", "But one by one"), inside = at("一颗一颗", "the oily beads end up");
  const outside = at("爱水的", "the ones that like water"), misfit = at("光躲进去", "And hiding");
  const fit = at("大小也得挤得下", "They have to fit"), match = at("脾气也得合得来", "and get along");
  const lose = at("就散开", "comes apart"), again = at("再来", "tries again");
  const last = at("慢慢地", "In the end"), finish = at("折好了", "Folded.");
  const stops: Stop[] = [
    [start, first[0], 82], [knock + .38, first[0], 82], [twist, first[2], 84],
    [bad + .25, first[4], 74], [fall - .16, first[4], 74], [retry, first[5], 80],
    [chance - .18, first[6], 84], [linger - .42, first[13], 86],
    [linger + .21, first[13], 86], [third, first[32], 91], [third + .76, first[33], 91],
    [alone, first[33], 94], [oily, first[35], 90], [inside, first[38], 97],
    [outside, first[51], 105], [misfit, first[73], 101],
    [lerp(misfit, fit, .5), first[81], 100], [fit, first[92], 97], [match, first[94], 101],
    [lose - .36, first[184], 101], [again + .25, first[213], 100], [last + .42, first[219], 99],
    [finish - 1.35, first[246], 94], [finish, first[250], 114],
  ];
  const moving = during(t, knock, finish, 1);
  const s = fold(t, stops, moving * (1 - .67 * ease(t, linger - 1)));
  bath(c, t, s.pts.map(([x, y]) => [x + 480, y + 254]), s.size * width, .8);
  c.save();
  c.translate(480, 254);
  knocks(c, s, t - knock, during(t, knock, bad + .26));
  // Like the blue bead in the close-up, the exposed ones can take a hand.
  const wet = during(t, outside, misfit + .38, .55);
  faded(c, wet, () => {
    for (const [i, angle] of [[0, -164], [3, -135], [6, 0], [9, 155], [10, 152]]) {
      const [x, y] = s.pts[i], a = angle * rad + .13 * Math.sin(t * 2 + i);
      const u = x + 78 * Math.cos(a), v = y + 78 * Math.sin(a);
      hold(c, [x, y], [u, v], .85, 3);
      water(c, u, v, 26, a - Math.PI / 4);
    }
  });
  strand(c, s, before);
  clasp(c, s, 8, 11, t - linger + .42);
  clasp(c, s, 8, 13, t - third - .76);
  c.restore();
}

const original = first[250], changed = second[374];

// Show a coding strand above the example. One triplet per bead. The two
// classes here are represented by serine and valine, respectively.
function letters(c: Pen, t: number, write: number, y: number, guide: number) {
  const letters = ["TCT", "GTT", "AGC", "TCC", "TCA", "GTC", "AGT", "GTA", "GTT", "TCG", "AGC", "GTG", "GTC", "GTA"];
  const count = clamp((t - write) / 1.18) * letters.length;
  const opt = { size: 20, weight: 680, halo: false };
  letters.forEach((triplet, i) => {
    const x = 480 + (i - 6.5) * 61;
    faded(c, clamp(count - i), () => {
      faded(c, guide, () => {
        c.setLineDash([2, 5]);
        line(c, `M${x} ${y + 21}V199`, C.inkSoft, 1.65);
      });
      for (let k = 0; k < 3; k++) {
        const px = x + (k - 1) * 18;
        c.drawImage(restingPlate, px - 9.25, y - 15, 18.5, 30);
        say(c, triplet[k], px, y - 1, opt);
      }
    });
  });
}

function comparison(c: Pen, sequence: string, name: string) {
  c.save();
  c.translate(0, 167);
  const row = fold(0, [[0, straight, 28], [1, straight, 28]], 0);
  strand(c, row, sequence);
  for (const i of [1, 4]) ring(c, ...row.pts[i], 14.6, 14.6, 1);
  say(c, name, 0, 47, { size: 26, weight: 680 });
  c.restore();
}

function swap(c: Pen, t: number, m: Moments) {
  const when = (zh: string, en: string) => m("swap", zh, en);
  const choose = when("只把其中两颗", "Now let's"), trade = when("换一下位置", "swap just two");
  const same = when("珠子还是", "It's the same set"), order = when("次序变了", "in a different order");
  const start = when("再折一遍", "Let it fold again"), done = when("折出来", "And it comes out");
  const so = when("所以", "So the order"), dna = when("写说明书的", "DNA writes"), help = when("帮它折出来", "And water");
  const settle = m.end("swap");
  const lift = Math.max(trade, m("swap") + .96);
  const u = clamp((t - lift) / Math.max(1.52, same - lift + .12));
  const travel = u * u * (3 - 2 * u);
  const lower = Math.max(same + .24, lift + 1.52);
  const split = ease(t, done, 1.15), back = ease(t, so + .17, 1.5);
  const compare = during(t, done + .76, so + .45, .44);
  const stops: Stop[] = [
    [m("swap"), original, 114], [m("swap") + .92, first[246], 91],
    [lower, first[246], 91], [order + .21, straight, 61],
    [start, straight, 61], [lerp(start, done, .25), second[0], 77], [lerp(start, done, .5), second[9], 85],
    [lerp(start, done, .71), second[341], 92], [lerp(start, done, .81), second[367], 96], [done, changed, 108],
    [done + 1.15, changed, 68], [so + .17, changed, 68], [dna, straight, 61],
    [help, straight, 61], [settle, changed, 71],
  ];
  const s = fold(t, stops, during(t, start, done, .65) * .45);
  const joined = ease(t, help - .18, .61);
  const cx = 480 + 231 * split * (1 - back), cy = 254 - 23 * split + 64 * joined;
  const ambient = .72 * (1 - .9 * during(t, choose, start, .6)) * (1 - during(t, done, help + .24, .5));
  bath(c, t, s.pts.map(([x, y]) => [cx + x, cy + y]), s.size * width, ambient);
  faded(c, compare, () => {
    c.translate(249, 231);
    strand(c, fold(0, [[0, original, 63], [1, original, 63]], 0), before);
    comparison(c, before, tr("原来", "Before"));
  });
  c.save();
  c.translate(cx, cy);
  knocks(c, s, t - help + .26, during(t, help, settle, .45));
  strand(c, s, t < same ? before : after, t < start ? { travel, mark: during(t, choose, start, .45) } : undefined);
  faded(c, compare, () => comparison(c, after, tr("换位后", "Swapped")));
  c.restore();
  if (t >= dna) {
    const y = 126 - joined * 39;
    letters(c, t, dna, y, 1 - ease(t, help, .34));
    say(c, "DNA", 480, y - 44, { size: 24, weight: 700, alpha: ease(t, when("是 DNA", "DNA writes"), .35) });
  }
}

export function paint(c: Pen, t: number, m: Moments) {
  c.drawImage(ground("water"), 0, 0, W, H);
  const out = ease(t, m("jiggle"), .64);
  depths(c, t, 1 - out);
  faded(c, 1 - out, () => oil(c, t, m));
  if (t < m("swap")) faded(c, out, () => jiggle(c, t, m));
  else swap(c, t, m);
}
