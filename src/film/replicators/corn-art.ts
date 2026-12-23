// The skin of a kernel, cell by cell, and the ear it sits on. Forty young cells
// double seven times. Every spot in this shot is the family of one of those cells,
// so its size and its ragged edge come out of the divisions, never from a brush.
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import type { Point } from "../../sims/maize-model";
import { C, cached, clamp, faded, lerp, mix, wash } from "../kit";

export const ROUNDS = 7;
/** Development runs a little past the last division, while the cells settle. */
export const GROWN = ROUNDS + .5;
export const FOUNDERS = 40;
const STEPS = 12;
/** One of many runs, chosen because the two families compared at the end came out compact. */
const SEED = 5348;
const HALF_W = 200, HALF_H = 220;

/** 0 below `a`, 1 above `b`. */
export const smooth = (x: number, a: number, b: number) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

export const plum = mix(mix(C.selfish, C.membrane, .36), C.ink, .06);
export const honey = mix(C.energy, C.proton, .34);
export const umber = mix(mix(C.energy, C.proton, .6), C.ink, .62);

export interface Cell {
  x: number;
  y: number;
  /** Where it was one step earlier. */
  fx: number;
  fy: number;
  /** Rounds since the forty, and its address. A cell's daughters are 2i and 2i + 1. */
  level: number;
  index: number;
  born: number;
  due: number;
}
/** A family: the cell in round `level` that lost its transposon, and all its descendants. */
export type Family = [level: number, index: number];
export const belongs = (s: Cell, [level, index]: Family) => s.level >= level && s.index >> (s.level - level) === index;

/** A cell's corners, and which cell lies across the wall that starts at each. */
export interface Shape { x: number[]; y: number[]; near: number[] }

const rim = Array.from({ length: 72 }, (_, i): Point => {
  const a = i * Math.PI / 36, curve = (u: number) => Math.sign(u) * Math.abs(u) ** .66;
  const y = HALF_H * curve(Math.sin(a));
  return [HALF_W * curve(Math.cos(a)) * (1 + .00016 * y), y];
});
const area = rim.reduce((sum, [x, y], i) => sum + (x * rim[(i + 1) % 72][1] - rim[(i + 1) % 72][0] * y) / 2, 0);
/** How wide a cell is after so many rounds, in a kernel 400 wide. */
export const cellSize = (tau: number) => Math.sqrt(area / FOUNDERS) * 2 ** (-Math.min(tau, ROUNDS) / 2);
const inside = (x: number, y: number) => (Math.abs(x) / HALF_W / (1 + .00016 * y)) ** 3.03 + (Math.abs(y) / HALF_H) ** 3.03 < .985;

/** Keep the side of a shape where (x − px)·dx + (y − py)·dy ≤ 0. */
function cut(s: Shape, px: number, py: number, dx: number, dy: number, near: number) {
  const n = s.x.length, d = s.x.map((x, i) => (x - px) * dx + (s.y[i] - py) * dy);
  if (d.every(v => v <= 0)) return s;
  const out: Shape = { x: [], y: [], near: [] };
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    if (d[i] <= 0) {
      out.x.push(s.x[i]);
      out.y.push(s.y[i]);
      out.near.push(s.near[i]);
    }
    if (d[i] <= 0 === d[j] <= 0) continue;
    const k = d[i] / (d[i] - d[j]);
    out.x.push(lerp(s.x[i], s.x[j], k));
    out.y.push(lerp(s.y[i], s.y[j], k));
    out.near.push(d[i] <= 0 ? near : s.near[i]);
  }
  return out;
}

/** Everyone owns the ground nearest to them. `wanted` skips cells nobody will look at. */
export function shapes(at: { x: number; y: number }[], wanted: (i: number) => boolean = () => true) {
  const gap = Math.sqrt(area / at.length), g = gap * .8;
  const cols = Math.ceil(2.4 * HALF_W / g), rows = Math.ceil(2.4 * HALF_H / g);
  const col = (x: number) => clamp(Math.floor((x + 1.2 * HALF_W) / g), 0, cols - 1), row = (y: number) => clamp(Math.floor((y + 1.2 * HALF_H) / g), 0, rows - 1);
  const bins: number[][] = Array.from({ length: cols * rows }, () => []);
  at.forEach((p, i) => bins[row(p.y) * cols + col(p.x)].push(i));
  return at.map((p, i) => {
    let s: Shape = { x: [], y: [], near: [] };
    if (!wanted(i)) return s;
    const far = gap * 3;
    s = { x: [p.x - far, p.x + far, p.x + far, p.x - far], y: [p.y - far, p.y - far, p.y + far, p.y + far], near: [-1, -1, -1, -1] };
    const u = col(p.x), v = row(p.y);
    let reach = far * 1.5;
    for (let ring = 0; (ring - 1) * g < 2 * reach; ring++) {
      for (let b = v - ring; b <= v + ring; b++) for (let a = u - ring; a <= u + ring; a++) {
        if (Math.max(Math.abs(a - u), Math.abs(b - v)) !== ring || a < 0 || b < 0 || a >= cols || b >= rows) continue;
        for (const j of bins[b * cols + a]) {
          const q = at[j], dx = q.x - p.x, dy = q.y - p.y;
          if (j !== i && dx * dx + dy * dy < 4 * reach * reach) s = cut(s, (p.x + q.x) / 2, (p.y + q.y) / 2, dx, dy, j);
        }
      }
      reach = Math.max(...s.x.map((x, k) => Math.hypot(x - p.x, s.y[k] - p.y)));
    }
    if (s.x.some((x, k) => !inside(x, s.y[k]))) rim.forEach(([x, y], k) => {
      const [bx, by] = rim[(k + 1) % 72];
      s = cut(s, x, y, by - y, x - bx, -1);
    });
    return s;
  });
}

function middle(s: Shape): Point {
  let sum = 0, x = 0, y = 0;
  for (let i = 0, j = s.x.length - 1; i < s.x.length; j = i++) {
    const cross = s.x[j] * s.y[i] - s.x[i] * s.y[j];
    sum += cross;
    x += (s.x[i] + s.x[j]) * cross;
    y += (s.y[i] + s.y[j]) * cross;
  }
  return [x / 3 / sum, y / 3 / sum];
}

/** Cells push each other apart until everyone has about the same room. */
function settle(cells: Cell[]) {
  shapes(cells).forEach((s, i) => {
    const [x, y] = middle(s);
    cells[i].x = lerp(cells[i].x, x, .55);
    cells[i].y = lerp(cells[i].y, y, .55);
  });
}

let history: Cell[][] | undefined;
/** Everything that ever happened to this skin, a step at a time, so that any second can be painted. */
function development() {
  if (history) return history;
  const random = brushRandom(SEED);
  const due = (level: number) => level + .5 + .6 * (random() - .5);
  let cells: Cell[] = [];
  while (cells.length < FOUNDERS) {
    const x = (random() - .5) * 2 * HALF_W, y = (random() - .5) * 2 * HALF_H;
    if (inside(x, y)) cells.push({ x, y, fx: x, fy: y, level: 0, index: cells.length, born: -9, due: due(0) });
  }
  for (let i = 0; i < 40; i++) settle(cells);
  history = [cells];
  for (let step = 1; step <= GROWN * STEPS; step++) {
    const tau = step / STEPS;
    const forms = cells.some(s => s.due <= tau) ? shapes(cells, i => cells[i].due <= tau && cells[i].level < ROUNDS) : [];
    cells = cells.flatMap((s, i) => {
      if (s.due > tau || s.level === ROUNDS) return [{ ...s, fx: s.x, fy: s.y }];
      // Divide across the long axis.
      let u = 0, v = 0;
      forms[i].x.forEach((x, k) => {
        const dx = x - s.x, dy = forms[i].y[k] - s.y;
        u += dx * dx - dy * dy;
        v += 2 * dx * dy;
      });
      const a = Math.atan2(v, u) / 2 + (random() - .5) * .7, d = cellSize(s.level) * .13;
      return [0, 1].map(k => {
        const x = (2 * k - 1) * Math.cos(a), y = (2 * k - 1) * Math.sin(a);
        return { x: s.x + x * d, y: s.y + y * d, fx: s.x + x * d * .1, fy: s.y + y * d * .1, level: s.level + 1, index: 2 * s.index + k, born: tau, due: due(s.level + 1) };
      });
    });
    settle(cells);
    history.push(cells);
  }
  return history;
}

/** The cells after `tau` rounds of growth. */
export function skin(tau: number): Cell[] {
  const film = development(), exact = clamp(tau, 0, GROWN) * STEPS, step = Math.min(film.length - 1, Math.ceil(exact)), part = exact - step + 1;
  return film[step].map(s => ({ ...s, x: lerp(s.fx, s.x, part), y: lerp(s.fy, s.y, part) }));
}

/** Follow the outer walls of a group of cells. */
export function around(all: Shape[], group: number[], member: (i: number) => boolean) {
  const loops: Point[][] = [], done = new Set<number>();
  for (const first of group) for (let e = 0; e < all[first].near.length; e++) {
    if (member(all[first].near[e]) || done.has(first * 32 + e)) continue;
    const loop: Point[] = [];
    let i = first, k = e;
    while (!done.has(i * 32 + k) && loop.length < 4000) {
      done.add(i * 32 + k);
      loop.push([all[i].x[k], all[i].y[k]]);
      k = (k + 1) % all[i].near.length;
      for (let hop = 0; member(all[i].near[k]) && hop < 9; hop++) {
        const j = all[i].near[k], back = all[j].near.indexOf(i);
        if (back < 0) k = (k + 1) % all[i].near.length;
        else [i, k] = [j, (back + 1) % all[j].near.length];
      }
    }
    loops.push(loop);
  }
  return loops;
}

/** A closed line through the corners, each turned softly. `soft` .5 keeps no straight run at all. */
export function softly(path: Path2D, p: Point[], soft = .5) {
  p.forEach(([x, y], i) => {
    const [ax, ay] = p[(i + p.length - 1) % p.length], [bx, by] = p[(i + 1) % p.length];
    path.lineTo(lerp(x, ax, soft), lerp(y, ay, soft));
    path.quadraticCurveTo(x, y, lerp(x, bx, soft), lerp(y, by, soft));
  });
  path.closePath();
}

let grown: { cells: Cell[]; forms: Shape[] } | undefined;
/** The finished skin, in the order of the family tree: a family is one run of neighbours in the list. */
export function mature() {
  if (grown) return grown;
  const cells = skin(GROWN).sort((a, b) => a.index - b.index);
  return grown = { cells, forms: shapes(cells) };
}
export const members = ([level, index]: Family) => Array.from({ length: 2 ** (ROUNDS - level) }, (_, i) => (index << (ROUNDS - level)) + i);

/** The middle of a family's ground in the finished kernel. */
export const heartOf = (f: Family): Point => {
  const all = members(f).map(i => mature().cells[i]);
  return [all.reduce((s, p) => s + p.x, 0) / all.length, all.reduce((s, p) => s + p.y, 0) / all.length];
};

const outlines = new Map<string, Path2D>();
/** The ground one family covers in the finished kernel. */
export function patch(f: Family) {
  let path = outlines.get(f.join());
  if (path) return path;
  outlines.set(f.join(), path = new Path2D());
  const group = members(f), last = group[group.length - 1];
  for (const loop of around(mature().forms, group, i => i >= group[0] && i <= last)) softly(path, loop);
  return path;
}

export const rimPath = new Path2D();
softly(rimPath, rim);

/** The coloured layer of a kernel, 460 × 500 about its middle. */
export function coat(name: "pale0" | "pale1" | "pale2" | "dark") {
  return cached(`coat-${name}`, () => plate(460, 500, c => {
    c.translate(230, 250);
    const dark = name === "dark", tone = dark ? 0 : Number(name[4]);
    c.save();
    c.clip(rimPath);
    fill(c, rimPath, dark ? plum : mix(C.paper, mix(C.energy, honey, .25 + tone * .2), .27 + .07 * tone));
    bloom(c, 150, 90, 170, 260, dark ? C.ink : honey, dark ? .16 : .27, 16 + tone);
    bloom(c, -40, 226, 240, 90, dark ? C.ink : honey, dark ? .15 : .32, 45 + tone);
    bloom(c, -190, 60, 60, 210, dark ? C.selfish : honey, dark ? .26 : .17, 5 + tone);
    bloom(c, -50, -70, 130, 120, C.paper, dark ? .1 : .5, 28 + tone);
    bloom(c, -70, -110, 70, 50, C.paper, dark ? .1 : .5, 31 + tone);
    const cuts = new Path2D(), random = brushRandom(37 + tone);
    for (let i = 0; i < 74; i++) {
      const x = -190 + i * 5.2;
      cuts.moveTo(x, 222);
      cuts.quadraticCurveTo(x * .99, 200, x * .95, 188 - random() * 38);
    }
    for (let i = 0; i < 70; i++) {
      const y = -190 + i * 5.4;
      cuts.moveTo(204, y);
      cuts.quadraticCurveTo(188, y - 3, 178 - random() * 26, y - 10);
    }
    hatch(c, rimPath, cuts, wash(dark ? C.paper : umber, dark ? .16 : .42));
    grain(c, rimPath, dark ? .3 : .2);
    c.restore();
  }));
}

/** Later rounds have more cells, so small spots outnumber large ones. How strongly differs from kernel to kernel: in some the transposon mostly jumps early, in others late. */
function jumps(random: () => number, rate: number, lateness: number) {
  const out: Family[] = [];
  for (let level = 0; level <= ROUNDS; level++) {
    const n = Math.floor(rate * 2 ** (level * lateness) + random());
    for (let i = 0; i < n; i++) out.push([level, Math.floor(random() * FOUNDERS * 2 ** level)]);
  }
  return out;
}

/** A jump before the forty: everyone on one side of the kernel is family. */
function sector(random: () => number) {
  const a = random() * 6.28, edge = 90 * random() - 20;
  return Array.from({ length: FOUNDERS }, (_, i): Family => [0, i]).filter(f => {
    const [x, y] = heartOf(f);
    return x * Math.cos(a) + y * Math.sin(a) > edge;
  });
}

export interface Kernel { x: number; y: number; w: number; h: number; turn: number; tone: number; full: boolean; spots: Family[] }

/** One kernel, in its own 400 × 440 space. */
export function kernel(c: Pen, k: Pick<Kernel, "tone" | "full" | "spots">, ink = 5) {
  fill(c, rimPath, C.paper);
  c.drawImage(coat(k.full ? "dark" : `pale${k.tone}` as "pale0"), -230, -250, 460, 500);
  const spots = new Path2D();
  for (const f of k.spots) spots.addPath(patch(f));
  c.save();
  c.clip(spots);
  c.drawImage(coat("dark"), -230, -250, 460, 500);
  c.restore();
  line(c, rimPath, umber, ink);
}

/** Kernel units to ear units, and where on the ear the kernel we follow sits. */
export const ON_EAR = .13;
export const HERO: Point = [-96, 0];
const RADIUS = 200, AROUND = 22;
const girth = (x: number) => x > 60 ? Math.max(0, 1 - ((x - 60) / 590) ** 2.5) ** .62 : 1 - .16 * clamp((-x - 250) / 380) ** 2;

let planted: Kernel[] | undefined;
/** Every kernel on the near side of the ear, the farthest rows first. The one we follow has no spots of its own here. */
export function kernels() {
  if (planted) return planted;
  const random = brushRandom(4021);
  const out: (Kernel & { side: number })[] = [];
  const rings = [HERO[0]];
  const pitch = (x: number) => 52 * (.42 + .58 * girth(x));
  while (rings[rings.length - 1] < 612) rings.push(rings[rings.length - 1] + pitch(rings[rings.length - 1]));
  while (rings[0] > -590) rings.unshift(rings[0] - pitch(rings[0]));
  rings.forEach((ring, i) => {
    for (let j = -5; j <= 5; j++) {
      const hero = ring === HERO[0] && !j;
      const wobble = hero ? 0 : 1, turn = j * 2 * Math.PI / AROUND;
      const w = pitch(ring), x = ring + (Math.abs(j) % 2) * w / 2 + wobble * (random() - .5) * 4;
      const r = RADIUS * girth(x), lean = Math.atan(RADIUS * (girth(x + 6) - girth(x - 6)) / 12 * Math.sin(turn));
      const rate = .3 + 1.2 * random() ** 1.6, lateness = .15 + .6 * random(), luck = random();
      if (r < 24) continue;
      out.push({
        x, y: r * Math.sin(turn) + wobble * (random() - .5) * 3, side: Math.abs(j) - (hero ? 1 : 0),
        w: w / 400, h: r * 2 * Math.PI / AROUND / 440 * (Math.cos(turn) * .84 + .16),
        turn: lean + wobble * (random() - .5) * .07, tone: hero ? 0 : (i + j * 3 + 30) % 3, full: !hero && luck < .03,
        spots: hero ? [] : luck > .03 && luck < .1 ? sector(random) : jumps(random, luck > .9 ? 2.6 : rate, lateness),
      });
      if (random() < .5) out[out.length - 1].w *= hero ? 1 : -1;
      if (random() < .5) out[out.length - 1].h *= hero ? 1 : -1;
    }
  });
  return planted = out.sort((a, b) => b.side - a.side);
}

export const EAR_W = 1480, EAR_H = 600;
/** The whole ear, painted once, 1480 × 600 about its middle. */
export function ear() {
  return cached("ear", () => plate(EAR_W, EAR_H, c => {
    c.translate(EAR_W / 2, EAR_H / 2);
    husk(c);
    const body = new Path2D();
    for (let x = -610; x <= 640; x += 10) body.lineTo(x, -girth(x) * RADIUS * .97);
    for (let x = 640; x >= -610; x -= 10) body.lineTo(x, girth(x) * RADIUS * .97);
    fill(c, body, mix(umber, C.ink, .35));
    for (const k of kernels()) placed(c, k, () => kernel(c, k, 9));
    // The ear turns away from the light above and below.
    c.save();
    c.globalCompositeOperation = "source-atop";
    for (let i = 0; i < 9; i++) {
      bloom(c, -560 + i * 140, 232, 130, 78, umber, .3, 60 + i);
      bloom(c, -560 + i * 140, -236, 130, 50, umber, .17, 80 + i);
    }
    c.restore();
  }));
}

export function placed(c: Pen, k: Kernel, paint: () => void) {
  c.save();
  c.translate(k.x, k.y);
  c.rotate(k.turn);
  c.scale(k.w, k.h);
  paint();
  c.restore();
}

function husk(c: Pen) {
  const straw = mix(mix(C.energy, C.ok, .42), C.paper, .5);
  // Silk at the tip.
  const random = brushRandom(77);
  for (let i = 0; i < 46; i++) {
    const y = (random() - .5) * 40, bend = (random() - .5) * 150;
    line(c, `M610 ${y}Q${650 + 30 * random()} ${y + bend * .2} ${690 + 40 * random()} ${y * 2 + bend}`, wash(mix(umber, honey, random()), .7), 1.3);
  }
  line(c, "M-600 0H-735", mix(straw, umber, .4), 62);
  const leaves: [string, number][] = [
    ["M-640 -20C-600 -210 -470 -285 -250 -262C-330 -225 -420 -150 -520 -20Z", .1],
    ["M-640 20C-600 215 -450 290 -200 268C-310 226 -420 160 -520 20Z", .25],
    ["M-700 -30C-690 -170 -590 -240 -440 -226C-505 -150 -520 -60 -540 30Z", 0],
    ["M-700 20C-690 160 -600 236 -450 222C-510 150 -525 60 -540 -30Z", .15],
  ];
  leaves.forEach(([d, k], i) => {
    const leaf = new Path2D(d);
    c.save();
    fill(c, leaf, mix(straw, umber, k * .5));
    c.clip(leaf);
    bloom(c, -480, i % 2 ? 230 : -190, 170, 60, C.paper, .4, 12 + i);
    bloom(c, -610, i % 2 ? 90 : -90, 90, 110, umber, .3, 22 + i);
    const veins = new Path2D(), s = i % 2 ? 1 : -1;
    for (let v = 0; v < 22; v++) {
      veins.moveTo(-690 + v * 7, s * 5);
      veins.bezierCurveTo(-650 + v * 6, s * (120 + v * 5), -520 + v * 4, s * (300 - v * 7), -180, s * (290 - v * 5));
    }
    line(c, veins, wash(umber, .38), .9);
    grain(c, leaf, .3);
    c.restore();
    line(c, leaf, umber, 1.6);
  });
}

// ---------- the gene ----------

/** Half a turn of the double strand, in units where the young cell is 600 wide. */
const TURN = 22, AMP = 21;
const vein = (x: number) => -82 + 9 * Math.sin(x / 48);

/** A length of double strand from `x`, `n` half turns long, following `bend`. */
function strand(c: Pen, x: number, n: number, tint: string, amp: number, bend: (x: number) => number = () => 0, ink: string = C.ink) {
  const a = new Path2D(), b = new Path2D(), lobes = new Path2D(), rungs = new Path2D();
  for (let i = 0; i <= n * 10; i++) {
    const px = x + i * TURN / 10, s = amp * Math.sin(i * Math.PI / 10), y = bend(px);
    a.lineTo(px, y + s);
    b.lineTo(px, y - s);
    if (i % 10 % 5 !== 3 && i % 10 % 5 !== 0) continue;
    rungs.moveTo(px, y + s);
    rungs.lineTo(px, y - s);
  }
  for (let k = 0; k < n; k++) for (let i = 0; i < 20; i++) {
    const px = x + (k + (i < 10 ? i : 20 - i) / 10) * TURN, py = bend(px) + amp * Math.sin(i * Math.PI / 10);
    if (i) lobes.lineTo(px, py);
    else lobes.moveTo(px, py);
  }
  fill(c, lobes, tint);
  line(c, rungs, wash(ink, .55), 1.5);
  line(c, b, ink, 2.2);
  c.save();
  c.clip(lobes);
  line(c, a, tint, 6);
  c.restore();
  line(c, a, ink, 2.6);
}

/** What the DNA in a nucleus is doing. */
export interface Gene {
  /** Where the transposon is: 0 at its old place, 1 in the pigment gene, 2 at its new place. */
  seat: number;
  /** How far the gene stands open for it. */
  open: number;
  /** The gene is whole and can be read. */
  works: number;
}

/** Where the transposon is on its way. It lifts straight out before it travels, and drops straight in. */
export function perch(seat: number) {
  const leg = seat <= 1 ? seat : 2 - seat, end = seat <= 1 ? -112 : 118;
  return { leg, x: lerp(end, 0, smooth(leg, .12, .78)), y: lerp(vein(end), 14, smooth(leg, .35, 1)) - 26 * Math.sin(Math.PI * leg) * (1 - leg) };
}

/** A young cell's nucleus. The cell is 600 wide in these units and `size` on screen. */
export function nucleus(c: Pen, g: Gene, size: number, t: number) {
  const sway = (x: number) => 2.6 * Math.sin(x / 50 + t * 1.4);
  c.drawImage(cached("corn-nucleus", () => plate(500, 300, p => {
    p.translate(250, 150);
    const body = new Path2D("M-226 -8C-222 -92 -120 -134 6 -132C140 -132 224 -86 226 2C224 92 128 134 -8 132C-140 132 -224 82 -226 -8Z");
    fill(p, body, mix(C.water, C.paper, .35));
    p.save();
    p.clip(body);
    bloom(p, 120, 90, 170, 90, C.membrane, .13, 4);
    bloom(p, -170, 40, 90, 130, C.membrane, .1, 7);
    grain(p, body, .14);
    p.restore();
    line(p, body, mix(C.membrane, C.ink, .45), 3);
  })), -250, -150, 500, 300);
  const fine = smooth(size, 165, 205), shift = 2 * TURN * g.open;
  const tint = mix(mix(C.dead, C.paper, .35), mix(plum, C.paper, .22), g.works);
  if (fine < 1) faded(c, 1 - fine, () => {
    c.lineCap = "butt";
    line(c, "M-170 -72H170", mix(C.ink, C.paper, .35), 12);
    for (const s of [-1, 1]) line(c, `M${s * shift * 1.3} 12H${s * (shift * 1.3 + 118)}`, mix(tint, C.ink, .25), 46);
  });
  if (fine > 0) faded(c, fine, () => {
    c.save();
    c.beginPath();
    c.ellipse(0, 0, 219, 126, 0, 0, 7);
    c.clip();
    strand(c, -TURN * 7, 14, mix(C.paper, C.ink, .06), 9, vein, mix(C.ink, C.paper, .3));
    for (const s of [-1, 1]) {
      c.save();
      c.translate(s * shift, 14);
      strand(c, s < 0 ? -9 * TURN : 5 * TURN, 4, C.paper, AMP, px => sway(px + s * shift));
      strand(c, s < 0 ? -5 * TURN : 0, 5, tint, AMP, px => sway(px + s * shift));
      c.restore();
    }
    c.restore();
  });
  const { x, y, leg } = perch(g.seat);
  c.save();
  c.translate(x, y);
  c.rotate(.5 * Math.sin(Math.PI * leg) * (g.seat <= 1 ? -1 : 1));
  c.scale(lerp(.56, 1, leg), lerp(.56, 1, leg));
  if (fine < 1) faded(c, 1 - fine, () => fill(c, "M-54 -34H54V34H-54Z", C.selfish));
  if (fine > 0) faded(c, fine, () => strand(c, -2 * TURN, 4, C.selfish, AMP + 2, px => leg * sway(px + x), mix(C.selfish, C.ink, .62)));
  c.restore();
}

/** Pigment made at a working gene, drifting out into its cell. */
export function pigment(c: Pen, t: number, amount: number, reach: number) {
  const random = brushRandom(311);
  for (let i = 0; i < 34; i++) {
    const phase = (t * .42 + random()) % 1, side = i % 2 ? -1 : 1, x0 = (random() - .5) * 190, x1 = x0 * 1.5 + (random() - .5) * 120;
    const shown = clamp(amount * 34 - i) * Math.min(1, phase * 6, (1 - phase) * 3);
    if (shown <= 0) continue;
    const y = 14 + side * lerp(20, reach, phase) + 5 * Math.sin(t * 2 + i);
    faded(c, shown, () => dot(c, lerp(x0, x1, phase), y, (4 + 5 * random()) * Math.min(1, .3 + phase * 3), plum));
  }
}
