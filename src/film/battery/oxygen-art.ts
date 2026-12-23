// The places an oxygen atom goes: an air sac, the vessel round it, a muscle cell and
// its mitochondria, and the pocket inside the machine that uses it up.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, clamp, lerp, mix, wash } from "../kit";
import { membrane, oxygen, pump, pumpGap, pumpSize, water } from "../membrane";
import { flesh, slate } from "../membrane-art";

export type Spot = [number, number];

const ROSE = mix(C.selfish, C.paper, .55), EDGE = mix(C.selfish, C.ink, .5), AIR = "#e9f3f4";
const CYTOSOL = mix(C.water, C.membrane, .06), BEAN = mix(mix(C.machine, C.membrane, .3), C.paper, .42), NAVY = mix(C.membrane, C.ink, .5);

// ---------- the atom to follow ----------

const starPath = (q: number) => {
  const p = new Path2D();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5 - Math.PI / 2, r = q * (i % 2 ? .45 : 1);
    p.lineTo(r * Math.cos(a), r * Math.sin(a));
  }
  p.closePath();
  return p;
};
/** Where the brush is on the star when `k` of it is painted: round the outline, then to and fro over the middle. */
export function starTip(q: number, k: number): Spot {
  if (k > .6) { const u = (k - .6) / .4; return [q * .42 * Math.sin(u * 15), lerp(-q * .5, q * .4, u)]; }
  const s = k / .6 * 10, i = Math.floor(s) % 10, at = (i: number): Spot => { const a = i * Math.PI / 5 - Math.PI / 2, r = q * (i % 2 ? .45 : 1); return [r * Math.cos(a), r * Math.sin(a)]; };
  const [a, b] = at(i), [x, y] = at(i + 1), f = s % 1;
  return [lerp(a, x, f), lerp(b, y, f)];
}
/** The gold star, `k` of it painted. */
export function star(c: Pen, x: number, y: number, q: number, k = 1) {
  if (k <= 0) return;
  c.save();
  c.translate(x, y);
  c.lineJoin = c.lineCap = "round";
  const shape = starPath(q), gold = "#ffd557";
  if (k < 1) {
    const trace = new Path2D(), upTo = Math.min(k, .6);
    for (let i = 0; i <= 60; i++) if (i / 60 * .6 <= upTo) trace.lineTo(...starTip(q, i / 60 * .6 * .999));
    line(c, trace, gold, q * .2);
    c.save();
    c.beginPath();
    c.rect(-q, -q, 2 * q, q * (.4 + 1.6 * clamp((k - .6) / .4)));
    c.clip();
    if (k > .6) fill(c, shape, gold);
    c.restore();
  } else {
    line(c, shape, mix(C.selfish, C.ink, .55), q * .3);
    line(c, shape, "#fff6d8", q * .16);
    fill(c, shape, gold);
  }
  c.restore();
}

/** The molecule we ride with. The star, painted as far as `k`, is on its left atom. */
export function rider(c: Pen, x: number, y: number, r: number, angle: number, k = 1) {
  oxygen(c, x, y, r, { angle });
  star(c, x - .82 * r * Math.cos(angle), y - .82 * r * Math.sin(angle), .68 * r, k);
}
export function starred(c: Pen, x: number, y: number, r: number, angle = 0) {
  water(c, x, y, r, { angle });
  star(c, x, y, .68 * r);
}

/** A small round brush, its wet tip at (x, y), its handle up to the right. */
export function brush(c: Pen, x: number, y: number, lean: number) {
  c.save();
  c.translate(x, y);
  c.rotate(.72 + lean);
  c.drawImage(cached("brush", () => plate(60, 420, c => {
    c.translate(30, 414);
    const ink = "#20262b", hair = new Path2D("M0 2C-4 -8 -12 -26 -10 -48L-8 -62H8L10 -48C12 -26 4 -8 0 2Z");
    fill(c, hair, "#6b4a33");
    c.save();
    c.clip(hair);
    for (let i = -4; i < 5; i++) line(c, `M${i * 2} -64Q${i * 2.6} -30 0 2`, i % 2 ? "#a87c55" : "#4a3222", 1);
    fill(c, new Path2D("M-14 6V-24Q-4 -17 2 -25Q8 -30 14 -22V6Z"), "#f0b92f");
    bloom(c, 3, -10, 6, 12, "#ffe58c", .5, 4);
    c.restore();
    line(c, hair, ink, 1.8);
    const ferrule = new Path2D("M-8.500 -60L-7 -108H7L8.500 -60Q0 -56 -8.500 -60Z"), handle = new Path2D("M-7 -106C-11 -150 -10 -190 -6 -260L-3 -410H3L6 -260C10 -190 11 -150 7 -106Z");
    for (const [p, tone, light] of [[handle, "#2f5a66", "#7fa6ad"], [ferrule, "#b8bcbb", "#f4f2ea"]] as const) {
      fill(c, p, tone);
      c.save();
      c.clip(p);
      bloom(c, 5, -120, 4, 200, C.ink, .4, 7);
      bloom(c, -3, -150, 2, 220, light, .7, 3);
      c.restore();
      grain(c, p, .4);
      line(c, p, ink, 1.8);
    }
    line(c, "M-8 -70H8M-7.500 -98H7.500", wash(ink, .6), 1.2);
  })), -30, -414, 60, 420);
  c.restore();
}

// ---------- from the lung to a muscle, in one world ----------

/** The inside of the sac is a circle about the origin. */
const SAC = 430, WALL = 17;
const VESSEL = "M170 -478A508 508 0 0 1 500 88C486 300 610 462 860 468S1300 440 1560 470S2000 480 2300 470";
/** Half the width of the vessel's inside. */
const LUMEN = 53;
/** The muscle cell's skin, and the target mitochondrion's middle and size. */
const SKIN = "M2400 566C2000 552 1500 570 1100 558C900 552 760 566 700 640C660 700 640 800 640 1300H2400Z";
export const BEAN_AT: Spot = [1320, 744];
const LONG = 400, HIGH = 176;
/** Where the atom comes to rest in the mitochondrion: under a flat stretch of its inner membrane. */
export const REST: Spot = [BEAN_AT[0] - 38, BEAN_AT[1] - 30];

let steps: Spot[] | undefined;
/** The point `s` units along the vessel. */
export function along(s: number): Spot {
  steps ??= (() => {
    const guide = document.createElementNS("http://www.w3.org/2000/svg", "path");
    guide.setAttribute("d", VESSEL);
    return Array.from({ length: Math.floor(guide.getTotalLength() / 10) }, (_, i): Spot => { const p = guide.getPointAtLength(i * 10); return [p.x, p.y]; });
  })();
  const k = clamp(s / 10, 0, steps.length - 1.001), i = Math.floor(k), [a, b] = steps[i], [x, y] = steps[i + 1];
  return [lerp(a, x, k - i), lerp(b, y, k - i)];
}
/** How far along the vessel it passes nearest to a point. */
export function nearest(x: number, y: number) {
  let best = 0, near = Infinity;
  for (let s = 0; s < 2600; s += 10) { const [u, v] = along(s), d = Math.hypot(u - x, v - y); if (d < near) [best, near] = [s, d]; }
  return best;
}

const X0 = -620, Y0 = -620, WIDE = 2700, TALL = 1800, SOFT = .42;
const round = (r: number, wobble = 0) => {
  const p = new Path2D();
  for (let i = 0; i <= 120; i++) { const a = i * Math.PI / 60, k = r * (1 + wobble * (Math.sin(3 * a + 1) + .7 * Math.sin(5 * a))); p.lineTo(Math.cos(a) * k, Math.sin(a) * k); }
  p.closePath();
  return p;
};
/** The broad washes of the whole journey. Its lines are drawn sharp on top. */
const land = () => cached("land", () => plate(WIDE * SOFT, TALL * SOFT, c => {
  c.scale(SOFT, SOFT);
  c.translate(-X0, -Y0);
  const all = new Path2D(`M${X0} ${Y0}h${WIDE}v${TALL}h${-WIDE}Z`), rand = brushRandom(8);
  fill(c, all, "#f1dccd");
  for (let i = 0; i < 46; i++) bloom(c, X0 + WIDE * rand(), Y0 + TALL * rand(), 210, 130, i % 3 ? ROSE : C.paper, .22, 3 + i);
  // Loose threads between the organs.
  for (let i = 0; i < 120; i++) { const x = X0 + WIDE * rand(), y = Y0 + TALL * rand(); line(c, `M${x} ${y}q60 ${50 * (rand() - .5)} 150 ${70 * (rand() - .5)}`, wash(EDGE, .1), 2); }

  const cell = new Path2D(SKIN);
  fill(c, cell, CYTOSOL);
  c.save();
  c.clip(cell);
  for (let i = 0; i < 30; i++) bloom(c, 640 + 1500 * rand(), 560 + 400 * rand(), 150, 70, i % 2 ? C.membrane : C.paper, i % 2 ? .07 : .4, 5 + i);
  // The threads that pull, striped, run the length of the cell.
  for (let j = 0; j < 5; j++) {
    const y = 930 + j * 62, h = 50, p = new Path2D(`M600 ${y}H2400V${y + h}H600Z`);
    fill(c, p, mix(ROSE, C.paper, .24));
    for (let x = 610 + (j % 2) * 9; x < 2100; x += 74) {
      fill(c, new Path2D(`M${x} ${y}h42v${h}h-42Z`), wash(C.selfish, .3));
      bloom(c, x + 21, y + h * .7, 22, 15, EDGE, .22, 3 + j);
      line(c, `M${x + 58} ${y}v${h}`, wash(EDGE, .7), 2.6);
      line(c, `M${x + 21} ${y + 3}v${h - 6}`, wash(C.paper, .3), 5);
    }
    for (let i = 1; i < 6; i++) line(c, `M600 ${y + i * 8.500}H2400`, wash(EDGE, .15), 1);
    line(c, p, wash(EDGE, .75), 2.6);
  }
  // The nucleus lies flat under the skin.
  const core = new Path2D("M770 700C770 640 830 622 900 624S1030 640 1030 696S960 764 892 764S770 756 770 700Z"), plum = mix("#7a5f86", C.machine, .35);
  fill(c, core, mix(plum, C.paper, .5));
  c.save();
  c.clip(core);
  bloom(c, 940, 736, 110, 40, plum, .55, 7);
  bloom(c, 860, 660, 60, 26, C.paper, .4, 9);
  for (let i = 0; i < 90; i++) dot(c, 770 + 260 * rand(), 620 + 150 * rand(), 3 + 6 * rand(), wash(plum, .3));
  dot(c, 880, 700, 22, mix(plum, C.ink, .25));
  c.restore();
  line(c, core, mix(plum, C.ink, .5), 4);
  for (let i = 0; i < 420; i++) dot(c, 660 + 1500 * rand(), 580 + 330 * rand(), 2 + 3.500 * rand(), wash(i % 3 ? C.machine : C.membrane, .26));
  c.restore();

  line(c, VESSEL, ROSE, 2 * LUMEN + 24);
  line(c, VESSEL, "#f7ead6", 2 * LUMEN);
  for (let i = 0; i < 26; i++) { const [x, y] = along(i * 90); bloom(c, x + 14, y + 22, 74, 24, mix(C.energy, C.selfish, .4), .13, 7 + i); }

  const sac = round(SAC + WALL);
  fill(c, sac, ROSE);
  const air = round(SAC);
  fill(c, air, AIR);
  c.save();
  c.clip(air);
  line(c, air, wash(C.selfish, .16), 90);
  for (let i = 0; i < 60; i++) bloom(c, 760 * (rand() - .5), 760 * (rand() - .5), 150, 110, i % 3 ? C.card : C.membrane, i % 3 ? .13 : .035, 11 + i);
  c.restore();
  c.save();
  c.scale(1.7, 1.7);
  c.translate(X0 * .1, 0);
  const cloth = new Path2D(`M-700 -500H1600V900H-700Z`);
  grain(c, cloth, .3);
  c.restore();
}));

const redCell = () => cached("red-cell", () => plate(110, 110, c => {
  c.translate(55, 55);
  const p = round(47, .008), red = mix(C.selfish, C.paper, .3);
  line(c, p, mix(C.selfish, C.ink, .45), 4.4);
  fill(c, p, red);
  c.save();
  c.clip(p);
  bloom(c, 12, 26, 44, 24, C.selfish, .55, 5);
  // Thin in the middle, so the light comes through.
  for (let i = 0; i < 6; i++) bloom(c, -1, -1, 35 - 2.500 * i, 32 - 2.500 * i, "#fbe9df", .42, 9 + i);
  line(c, "M-34 -6A34 32 0 0 1 14 -31", wash(C.paper, .55), 3);
  grain(c, p, .45);
  c.restore();
}));

/** The outer skin of a mitochondrion about its middle, and the inner one: folded into shelves from both sides, with a level stretch above `REST`. */
function skins() {
  const half = (x: number, a: number, b: number) => b * (1 - Math.abs(x / a) ** 3.4) ** (1 / 2.3);
  const bow = (x: number) => 9 * Math.cos(x / LONG * Math.PI * 1.1) - 6;
  const outer = new Path2D(), inner = new Path2D(), A = LONG / 2, B = HIGH / 2, a = A - RIND, b = B - RIND;
  for (let i = 0; i <= 200; i++) { const k = i / 100, x = A * (k < 1 ? -Math.cos(k * Math.PI) : Math.cos((k - 1) * Math.PI)); outer.lineTo(x, (k < 1 ? -1 : 1) * half(x, A, B) - bow(x)); }
  outer.closePath();
  const edge = (x: number, side: number) => side * half(x, a, b) - bow(x), level = edge(-38, -1);
  const shelf = (x: number, deep: number, side: number, lean: number) => {
    // Walks rightwards along the top and leftwards along the bottom.
    const d = -side, w = 8.500, y = edge(x, side), to = y - side * deep, q = x + lean;
    inner.lineTo(x - d * (w + 5), edge(x - d * (w + 5), side));
    inner.bezierCurveTo(x - d * w * .6, y, x - d * w * .5, y - side * 8, x - d * w * .62, y - side * 17);
    inner.bezierCurveTo(x - d * w * 1.2, y - side * deep * .5, q - d * w * .5, y - side * deep * .7, q - d * w * .9, to + side * 7);
    inner.bezierCurveTo(q - d * w * .8, to - side * 3, q + d * w * .8, to - side * 3, q + d * w * .9, to + side * 7);
    inner.bezierCurveTo(q + d * w * .6, y - side * deep * .7, x + d * w * 1.2, y - side * deep * .5, x + d * w * .62, y - side * 17);
    inner.bezierCurveTo(x + d * w * .5, y - side * 8, x + d * w * .6, y, x + d * (w + 5), edge(x + d * (w + 5), side));
  };
  const walk = (folds: [number, number, number][], side: number) => {
    const d = -side;
    let from = -a * d;
    for (const [x, deep, lean] of [...folds, [a * d, 0, 0]] as [number, number, number][]) {
      const stop = deep ? x - d * 14 : x, n = Math.max(2, Math.ceil(Math.abs(stop - from) / 3)), flat = side < 0 && x === 16;
      for (let i = 0; i <= n; i++) { const u = lerp(from, stop, i / n); inner.lineTo(u, flat ? lerp(edge(u, side), level, clamp(Math.min(u - from, stop - u) / 16)) : edge(u, side)); }
      if (deep) shelf(x, deep, side, lean);
      from = x + d * 14;
    }
  };
  walk([[-138, 84, 5], [-92, 108, -4], [16, 112, 4], [60, 104, -5], [104, 106, 4], [146, 78, -3]], -1);
  walk([[126, 88, 4], [82, 104, -4], [38, 100, 5], [-8, 58, -4], [-40, 44, 3], [-70, 60, 4], [-115, 96, -4], [-156, 60, 3]], 1);
  inner.closePath();
  return { outer, inner, seat: [-38, level] as Spot };
}
/** The gap between the two skins. */
export const RIND = 9;
/** A mitochondrion's two skins about its middle, and `seat`, a spot in the middle of the inner one's level stretch. */
export const SKINS = skins();
export const BEAN_INK = BEAN, BEAN_EDGE = NAVY;
/** How large the picture of `bean` is, in the same units. */
export const BEAN_SIZE: Spot = [LONG + 16, 480 * (LONG + 16) / 1040];

/** The nearest thing to a capsule, cut open. */
export const bean = () => cached("bean", () => plate(1040, 480, c => {
  const s = 1040 / (LONG + 16);
  c.scale(s, s);
  c.translate(LONG / 2 + 8, 480 / s / 2);
  const { outer, inner } = SKINS, a = LONG / 2 - RIND, b = HIGH / 2 - RIND;
  fill(c, outer, mix(C.membrane, C.paper, .74));
  c.save();
  c.clip(outer);
  bloom(c, 40, 80, 190, 40, C.membrane, .3, 6);
  c.restore();
  fill(c, inner, BEAN);
  c.save();
  c.clip(inner);
  const rand = brushRandom(44);
  bloom(c, 60, 50, 170, 50, mix(C.machine, C.ink, .2), .42, 14);
  bloom(c, -60, -50, 150, 40, C.paper, .34, 18);
  bloom(c, 120, -20, 70, 60, C.membrane, .2, 23);
  for (let i = 0; i < 380; i++) dot(c, 2 * a * (rand() - .5), 2 * b * (rand() - .5), .7 + 1.5 * rand(), wash(i % 3 ? C.card : NAVY, .3));
  line(c, inner, wash(NAVY, .26), 9);
  c.restore();
  // Knobs stand on the inner side of the folded skin: the turbines, too small to make out.
  c.save();
  c.clip(inner);
  c.setLineDash([.1, 5.600]);
  c.lineCap = "round";
  line(c, inner, wash(NAVY, .75), 7.600);
  c.restore();
  line(c, inner, NAVY, 2.300);
  line(c, inner, mix(C.membrane, C.paper, .7), .8);
  line(c, outer, NAVY, 3.200);
  line(c, outer, mix(C.membrane, C.paper, .78), 1.200);
  grain(c, outer, .5);
}));

const OTHERS: [number, number, number, number][] = [[1690, 668, .6, -.08], [1660, 812, .5, .06], [1960, 740, .8, -.1], [1096, 652, .32, .3], [1024, 818, .46, .05], [800, 822, .46, -.12]];

/** Everything between a breath in the lung and a mitochondrion in a leg. `s` is how far the followed red cell has come along the vessel. */
export function body(c: Pen, t: number, s: number) {
  c.drawImage(land(), X0, Y0, WIDE, TALL);
  // Red cells, in single file.
  for (let i = -6; i <= 9; i++) {
    const at = s + i * 124 + (i ? 9 * Math.sin(i * 2.7) : 0);
    if (at < 0 || at > 2500) continue;
    const [x, y] = along(at), [u, v] = along(at + 12);
    c.save();
    c.translate(x, y);
    c.rotate(Math.atan2(v - y, u - x));
    c.scale(1, i ? .97 + .03 * Math.sin(t * 1.3 + i) : 1);
    c.drawImage(redCell(), -55, -55, 110, 110);
    c.restore();
  }
  const thin = (p: Path2D | string, w = 2.600, k = .8) => line(c, p, wash(EDGE, k), w);
  // The two sides of the vessel's wall, and the flat cells it is made of.
  for (const side of [-1, 1]) for (const off of [LUMEN, LUMEN + 12]) {
    const p = new Path2D();
    for (let k = 0; k < 2600; k += 10) { const [x, y] = along(k), [u, v] = along(k + 10), a = Math.atan2(v - y, u - x); p.lineTo(x - Math.sin(a) * off * side, y + Math.cos(a) * off * side); }
    thin(p);
  }
  for (let k = 60; k < 2500; k += 190) for (const side of [-1, 1]) {
    const [x, y] = along(k + side * 45), [u, v] = along(k + side * 45 + 10), a = Math.atan2(v - y, u - x);
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.translate(0, side * (LUMEN + 5));
    fill(c, new Path2D("M-34 0Q-16 -9 0 -9T34 0Q16 9 0 9T-34 0Z"), mix("#7a5f86", ROSE, .45));
    thin("M-34 0Q-16 -9 0 -9T34 0Q16 9 0 9T-34 0Z", 2, .7);
    c.restore();
  }
  thin(round(SAC), 2.800);
  thin(round(SAC + WALL), 2.200);
  for (let i = 0; i < 17; i++) {
    const a = i * 2 * Math.PI / 17 + .12;
    c.save();
    c.rotate(a);
    thin(`M${SAC} -4L${SAC + WALL} 4`, 1.800, .6);
    if (i % 2) {
      c.rotate(.18);
      c.translate(SAC + WALL / 2, 0);
      c.rotate(Math.PI / 2);
      fill(c, new Path2D("M-30 0Q-14 -11 0 -11T30 0Q14 9 0 9T-30 0Z"), mix("#7a5f86", ROSE, .45));
      thin("M-30 0Q-14 -11 0 -11T30 0Q14 9 0 9T-30 0Z", 2, .7);
    }
    c.restore();
  }
  const skin = new Path2D(SKIN);
  line(c, skin, NAVY, 7);
  line(c, skin, mix(C.membrane, C.paper, .6), 3);
  OTHERS.forEach(([x, y, k, a], i) => mitochondrion(c, x + 5 * Math.sin(t * .5 + i * 2), y + 4 * Math.cos(t * .6 + i), k, a + .03 * Math.sin(t * .4 + i)));
  mitochondrion(c, ...BEAN_AT, 1, 0);
}
function mitochondrion(c: Pen, x: number, y: number, k: number, a: number) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(k, k);
  const w = LONG + 16, h = 480 * w / 1040;
  c.drawImage(bean(), -w / 2, -h / 2, w, h);
  c.restore();
}

// ---------- the machine ----------

/** The last station of the staircase, and the way into it from below. */
export const MACHINE: Spot = [490, 205], THICK = 170, DOOR: Spot = [553, 262];

/** The inner membrane with one machine in it, in the units of the frame. Whatever `inside` paints is behind the machine. */
export function machine(c: Pen, t: number, light: number, inside: () => void) {
  c.drawImage(cached("matrix", () => plate(1000, 650, c => {
    c.scale(.5, .5);
    c.translate(500, 350);
    const all = new Path2D("M-500 -350H1500V950H-500Z"), rand = brushRandom(12), above = new Path2D("M-500 -350H1500V205H-500Z");
    fill(c, all, mix(C.water, C.membrane, .05));
    fill(c, above, "#a9c8d4");
    for (let i = 0; i < 30; i++) bloom(c, -500 + 2000 * rand(), -300 + 440 * rand(), 220, 80, i % 2 ? C.membrane : "#8fb4c4", .13, 4 + i);
    for (let i = 0; i < 40; i++) bloom(c, -500 + 2000 * rand(), 300 + 640 * rand(), 230, 100, i % 3 ? C.paper : C.membrane, i % 3 ? .3 : .07, 9 + i);
    grain(c, all, .3);
  })), -500, -350, 2000, 1300);
  membrane(c, { x0: -480, x1: 1480, y: MACHINE[1], thick: THICK, t, gaps: [pumpGap(MACHINE[0], THICK)] });
  inside();
  pump(c, ...MACHINE, pumpSize(THICK), { inner: 0, outer: 0, station: 3 });
  if (light <= 0) return;
  // The room darkens so that the light tells.
  c.fillStyle = wash("#0f2836", .34 * light);
  c.fillRect(-500, -350, 2000, 1300);
  c.save();
  c.globalCompositeOperation = "screen";
  for (const [r, a] of [[210, .8], [90, 1], [34, 1]]) {
    const g = c.createRadialGradient(...DOOR, 0, ...DOOR, r);
    g.addColorStop(0, wash("#ffe9a8", a * light));
    g.addColorStop(.4, wash("#ffc95a", a * light * .5));
    g.addColorStop(1, wash("#ffb52e", 0));
    c.fillStyle = g;
    c.fillRect(DOOR[0] - r, DOOR[1] - r, 2 * r, 2 * r);
  }
  c.restore();
}

const POCKET = "M-520 292C-60 292 60 300 118 322C160 420 280 474 480 474S800 420 842 322C900 300 1020 292 1480 292V172C1020 172 900 164 846 150C800 66 680 24 480 24S160 66 114 150C60 164 -60 172 -520 172Z";
/** The pocket in the machine: a hollow in the slate with one way in from the left and one from the right. It fills the frame. */
export function pocket(c: Pen) {
  c.drawImage(cached("pocket", () => plate(1160, 660, c => {
    c.scale(.6, .6);
    c.translate(487, 280);
    const all = new Path2D("M-487 -280H1447V820H-487Z"), ink = mix(slate, C.ink, .3);
    fill(c, all, mix(ink, C.paper, .3));
    const shape = flesh(c, w => w * .9, all, [-490, -290, 1450, 830], { grit: 19, seed: 33, ink });
    c.save();
    c.clip(shape);
    const shade = c.createRadialGradient(480, 240, 260, 480, 240, 640);
    shade.addColorStop(0, wash(C.ink, 0));
    shade.addColorStop(1, wash("#0d1820", .62));
    c.fillStyle = shade;
    c.fill(all);
    c.restore();
    const hole = new Path2D(POCKET);
    fill(c, hole, "#dcebef");
    c.save();
    c.clip(hole);
    for (let i = 0; i < 9; i++) bloom(c, 480, 236, 330 - 24 * i, 190 - 14 * i, "#fffdf4", .16, 5 + i);
    c.restore();
    grain(c, hole, .22);
  })), -487, -280, 1160 / .6, 660 / .6);
  line(c, POCKET, mix(slate, C.ink, .8), 17);
  line(c, POCKET, mix(slate, C.paper, .74), 12);
  line(c, POCKET, mix(slate, C.ink, .6), 1.6);
}

// ---------- small pictures ----------

export function bread(c: Pen, x: number, y: number, s = 1) {
  c.drawImage(cached("bread", () => plate(150, 130, c => {
    c.translate(75, 65);
    const crust = new Path2D("M-46 54C-54 54 -56 48 -55 40L-52 -4C-72 -14 -68 -46 -34 -50Q0 -58 34 -50C68 -46 72 -14 52 -4L55 40C56 48 54 54 46 54Z"), crumb = new Path2D("M-42 45Q-47 45 -46 38L-43 -9C-60 -18 -54 -39 -31 -42Q0 -49 31 -42C54 -39 60 -18 43 -9L46 38Q47 45 42 45Z");
    fill(c, crust, "#b9783c");
    c.save();
    c.clip(crust);
    bloom(c, 20, 46, 60, 18, "#6f3f1c", .5, 5);
    c.restore();
    line(c, crust, "#4a2b17", 3);
    fill(c, crumb, "#f5e0b5");
    c.save();
    c.clip(crumb);
    bloom(c, 14, 26, 44, 26, "#d9a760", .35, 8);
    const rand = brushRandom(3);
    for (let i = 0; i < 46; i++) { const u = 90 * (rand() - .5), v = 84 * (rand() - .5); c.save(); c.translate(u, v); c.rotate(3 * rand()); c.scale(1.500, 1); dot(c, 0, 0, 1 + 2.200 * rand(), wash("#c48f4b", .6)); c.restore(); }
    c.restore();
    grain(c, crust, .5);
  })), x - 75 * s, y - 65 * s, 150 * s, 130 * s);
}
export function drop(c: Pen, x: number, y: number, s = 1) {
  c.drawImage(cached("drop", () => plate(110, 140, c => {
    c.translate(55, 78);
    const p = new Path2D("M0 -68C10 -44 40 -16 40 14C40 38 22 54 0 54S-40 38 -40 14C-40 -16 -10 -44 0 -68Z");
    fill(c, p, mix(C.membrane, C.paper, .5));
    c.save();
    c.clip(p);
    bloom(c, 12, 34, 40, 26, C.membrane, .55, 6);
    bloom(c, -12, -8, 18, 26, C.paper, .4, 9);
    c.restore();
    line(c, "M-26 16C-26 30 -18 38 -8 41", wash(C.card, .9), 5);
    grain(c, p, .4);
    line(c, p, mix(C.membrane, C.ink, .5), 3);
  })), x - 55 * s, y - 70 * s, 110 * s, 140 * s);
}
