// How far oxygen gets into living tissue. A ball of cells grows until its middle
// starves, a capillary brings the blue back, and the ball turns out to be a
// piece of you: what the lens sees in one muscle of a body full of arteries.
import type { Pen } from "../../sims/illustration";
import { bloom, dot, fill, grain, line, plate } from "../../sims/illustration";
import { LOW, N, index } from "../../sims/oxygen-art";
import { oxygenGrid, oxygenProfile } from "../../sims/oxygen-field";
import { arrow } from "../../sims/lib";
import type { Moments } from "../film";
import { C, W, H, cached, camera, clamp, during, ease, faded, ground, lerp, mix, ring, say, simulation, through, wash } from "../kit";
import { tr } from "../../i18n";
import { CELL, FLESH, HEART, MUSCLE, SHADE, type XY, blood, deepBlood, outside, oxygenPair, person, sand, seeded } from "./oxygen-art";

// Lengths in the tissue are in thousandths of a millimetre (µm).

/** The ball the size of a grain of sand, the ball that starves, and the ball that vessels let it become. */
const FED = 215, STARVED = 292, LARGE = 424;
/** Units of the frame to one µm once the ball has been cut open, and in the last close-up. */
const NEAR = .8, CLOSE = 6;

// ---------- the oxygen ----------

/** Diffusion in mm²/s, greatest uptake per second and half-saturation, as in the course's own figure. */
const D = .002, Q = .22, K = .04;

/** The settled oxygen in balls of every size on the way from fed to starved. */
function settled() {
  let last: Float64Array | undefined;
  return Array.from({ length: 21 }, (_, k) => {
    const p = oxygenProfile("ball", lerp(FED, STARVED, k / 20) / 1000, D, K, .04);
    p.c.set(last ?? p.c.fill(1));
    for (let i = 0; i < 20000 && p.step(Q) > 1e-6; i++);
    return last = p.c;
  });
}
let balls: Float64Array[];
/** Oxygen at a distance from the middle of a ball without vessels, as a share of what the water holds. */
function inBall(d: number, radius: number) {
  const k = clamp((radius - FED) / (STARVED - FED)) * 20, p = balls[Math.round(k)];
  const x = clamp(d / radius) * 64, i = Math.min(63, Math.floor(x));
  return lerp(p[i], p[i + 1], x - i);
}

type Oxygen = (x: number, y: number) => number;

/** The same slice once vessels run through it. What reaches it from above and below stays as it was in the ball. */
const slice = (begin: number, radius: (t: number) => number, m: Moments) => {
  const rate = 150, reached = new Float32Array(N * N).fill(Infinity);
  for (const v of bed().points) {
    const i = index(v.x / 10, v.y / 10);
    if (Math.hypot(v.x, v.y) < LARGE + 10) reached[i] = Math.min(reached[i], v.at);
  }
  return simulation(begin, rate, 5, () => {
    const g = oxygenGrid(N, N, D * .01 / .01 ** 2, K);
    g.uptake.fill(Q * .01);
    for (let y = -48; y <= 48; y++) for (let x = -48; x <= 48; x++) {
      const d = 10 * Math.hypot(x, y), i = index(x, y), v = inBall(d, STARVED);
      g.c[i] = d < STARVED ? v : 1;
      if (d < STARVED - 10 && d) g.supply[i] = .01 * D * 1e6 * (inBall(d + 5, STARVED) - inBall(d - 5, STARVED)) / 10 / d / (1 - v);
    }
    return g;
  }, (g, step) => {
    if (step % 5 === 0) {
      const now = begin + step / rate, r = radius(now);
      for (let y = -48; y <= 48; y++) for (let x = -48; x <= 48; x++) {
        const i = index(x, y);
        g.fixed[i] = +(10 * Math.hypot(x, y) > r - 5 || reached[i] <= now - threading(m));
      }
    }
    g.step();
  });
};
const between = (c: Float32Array): Oxygen => (x, y) => {
  const u = clamp(x / 10 + 48, 0, 95.99), v = clamp(y / 10 + 48, 0, 95.99), i = Math.floor(u), j = Math.floor(v), k = i + N * j;
  return lerp(lerp(c[k], c[k + 1], u - i), lerp(c[k + N], c[k + N + 1], u - i), v - j);
};

/** Oxygen molecules everywhere, each on its own random walk. How many of them show depends on the oxygen there. */
const SEA = { w: 1320, h: 860, n: 230 };
const swarm = (begin: number, stride: (t: number) => number) => simulation(begin, 5, 83, random => {
  const now = Array.from({ length: SEA.n }, (): XY => [(random() - .5) * SEA.w, (random() - .5) * SEA.h]);
  return { now, before: now, earlier: now };
}, (s, step, random) => {
  const far = stride(begin + step / 5) * 1.75;
  s.earlier = s.before;
  s.before = s.now;
  s.now = s.now.map(([x, y]): XY => {
    const a = random() * 2 * Math.PI, d = far * (.35 + random());
    return [x + d * Math.cos(a), y + d * Math.sin(a)];
  });
});
const curve = (a: number, b: number, c: number, u: number) => .5 * (1 - u) ** 2 * a + (.5 + u * (1 - u)) * b + .5 * u * u * c;
const wrap = (x: number, w: number) => ((x + w / 2) % w + w) % w - w / 2;

const red = () => mix(C.selfish, C.proton, .18);
/** Pairs of oxygen atoms of size `r`, each more or less faint, tumbling slowly. */
function pairs(c: Pen, t: number, all: Iterable<readonly [x: number, y: number, alpha: number, id?: number]>, r: number) {
  let n = 0;
  for (const [x, y, alpha, id = n] of all) {
    n++;
    faded(c, alpha, () => oxygenPair(c, x, y, r, id * 2.4 + .7 * Math.sin(t * 1.3 + id)));
  }
}

// ---------- the vessels ----------

interface Vein { x: number; y: number; at: number; edge: number }
interface Edge { points: Vein[]; width: number }

const SIDE = 88, STEP = SIDE * Math.sqrt(3) / 2;
/** The mesh this shot ends in, and the lens's view of it. */
const LENS: XY = [6, -72];

/** A bed of capillaries, meeting three by three. One runs in from the left through the middle, the rest sprout from it. `at` is seconds after it sets off. */
function capillaries() {
  const random = seeded(23), nodes = new Map<string, { x: number; y: number; at: number }>();
  const node = (i: number, j: number) => {
    const key = `${i},${j}`;
    if (!nodes.has(key)) nodes.set(key, { x: i * STEP + (random() - .5) * 44, y: j * SIDE / 2 + (random() - .5) * 44, at: Infinity });
    return key;
  };
  const links = new Map<string, [string, string]>();
  for (let r = -4; r <= 4; r++) for (let q = -5; q <= 5; q++) {
    const i = 2 * q + (r & 1), j = 3 * r - 2;
    if (Math.hypot(i * STEP, j * SIDE / 2) > 560) continue;
    const around: XY[] = [[0, -2], [1, -1], [1, 1], [0, 2], [-1, 1], [-1, -1]];
    around.forEach(([a, b], k) => {
      const [u, v] = around[(k + 1) % 6], ends = [node(i + a, j + b), node(i + u, j + v)].sort() as [string, string];
      links.set(ends.join(), ends);
    });
  }
  const spine = Array.from({ length: 11 }, (_, k) => node(k - 5, (k - 5) % 2 ? -1 : 0));
  const route: XY[] = [[-1000, 90], [-760, 52], [-540, 20], ...spine.map((k): XY => [nodes.get(k)!.x, nodes.get(k)!.y])];
  const edges: Edge[] = [], main: Vein[] = [];
  let s = 0;
  for (let i = 1; i < route.length - 1; i++) for (let k = 0; k < 40; k++) {
    const [a, b, d, e] = [route[i - 1], route[i], route[i + 1], route[i + 2] ?? route[i + 1]], u = k / 40;
    const at = (j: 0 | 1) => .5 * (2 * b[j] + (d[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * u * u + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * u ** 3);
    const p = { x: at(0), y: at(1), at: 0, edge: 0 }, last = main[main.length - 1];
    if (last) s += Math.hypot(p.x - last.x, p.y - last.y);
    p.at = s / 520;
    if (i > 2 && k === 0) nodes.get(spine[i - 3])!.at = p.at;
    main.push(p);
  }
  nodes.get(spine[10])!.at = s / 520;
  edges.push({ points: main, width: 12 });
  // The others sprout once the first has found the starving middle.
  const middle = nodes.get(spine[5])!.at;
  const along = new Set(spine.slice(1).map((k, i) => [k, spine[i]].sort().join()));
  for (let round = 0; round < 12; round++) for (const [a, b] of links.values()) {
    const p = nodes.get(a)!, q = nodes.get(b)!, l = Math.hypot(p.x - q.x, p.y - q.y) / 330;
    q.at = Math.min(q.at, Math.max(middle, p.at) + l);
    p.at = Math.min(p.at, Math.max(middle, q.at) + l);
  }
  for (const [key, ends] of links) {
    if (along.has(key)) continue;
    const [a, b] = ends.map(k => nodes.get(k)!).sort((p, q) => p.at - q.at);
    if (Math.hypot(a.x, a.y) > LARGE) continue;
    const l = Math.hypot(b.x - a.x, b.y - a.y), n = Math.ceil(l / 3), bend = (random() - .5) * 34, sway = (random() - .5) * 16;
    edges.push({ width: 10, points: Array.from({ length: n + 1 }, (_, k) => {
      const u = k / n, off = bend * Math.sin(Math.PI * u) + sway * Math.sin(2 * Math.PI * u);
      return { x: lerp(a.x, b.x, u) - (b.y - a.y) / l * off, y: lerp(a.y, b.y, u) + (b.x - a.x) / l * off, at: Math.max(middle, a.at) + u * l / 330, edge: edges.length };
    }) });
  }
  return { edges, points: edges.flatMap(e => e.points), done: Math.max(...edges.flatMap(e => e.points.map(p => p.at))) };
}
let vessels: ReturnType<typeof capillaries>;
const bed = () => vessels ??= capillaries();
/** The second at which the first capillary sets off. */
const threading = (m: Moments) => m("vessel", "就要把水路", "you have to run") - .35;

const redCell = () => cached("red-cell", () => plate(48, 48, c => {
  // Squeezed into a capillary, a red cell folds into a cup, its round end first.
  const p = new Path2D("M37 24C37 12 27 6 13 6C8 7 9 13 13 16C17 19 17 29 13 32C9 35 8 41 13 42C27 42 37 36 37 24Z");
  fill(c, p, mix(blood(), "#d9553f", .3));
  c.save();
  c.clip(p);
  bloom(c, 17, 35, 13, 9, deepBlood(), .5, 3);
  bloom(c, 29, 17, 8, 6, C.paper, .35, 8);
  c.restore();
  grain(c, p, .5);
  line(c, p, deepBlood(), 2);
}));

/** The vessels that start `within` the ball, or `only` the first few, as far as they have grown, with red cells rolling through in single file. */
function blooded(c: Pen, since: number, flow: number, z: number, within: number, only = Infinity) {
  const { done } = bed(), edges = bed().edges.slice(0, only), wall = new Path2D(), tip: Vein[] = [];
  const outlying = (e: Edge, i: number) => i > 0 && Math.hypot(e.points[0].x, e.points[0].y) > within;
  const first = new Path2D();
  edges.forEach((e, i) => {
    const p = i ? wall : first;
    if (e.points[0].at > since || outlying(e, i)) return;
    p.moveTo(e.points[0].x, e.points[0].y);
    let last = e.points[0];
    for (const v of e.points) {
      if (v.at > since) break;
      p.lineTo(v.x, v.y);
      last = v;
    }
    if (last !== e.points[e.points.length - 1]) tip.push(last);
  });
  const lumen = mix(mix(blood(), C.paper, .3), mix(blood(), C.paper, .8), clamp((z - 1) / 3));
  for (const [p, w] of [[wall, 10], [first, 12]] as const) line(c, p, deepBlood(), w + .4);
  for (const v of tip) dot(c, v.x, v.y, 6.4, deepBlood());
  for (const [p, w] of [[wall, 10], [first, 12]] as const) {
    line(c, p, mix(blood(), C.paper, .45), w - 1.2);
    line(c, p, lumen, w - 2.6);
  }
  for (const v of tip) dot(c, v.x, v.y, 4.6, mix(blood(), C.paper, .3));
  const r = 6.2, gap = 27;
  edges.forEach((e, i) => {
    if (outlying(e, i) || since < done && e.points[e.points.length - 1].at > since) return;
    const step = Math.hypot(e.points[1].x - e.points[0].x, e.points[1].y - e.points[0].y) || 3;
    const count = Math.floor(e.points.length * step / gap);
    for (let k = 0; k < count; k++) {
      const s = ((flow + (k + (i * .37) % 1) * gap) / (count * gap) % 1) * (e.points.length - 2), j = Math.floor(s);
      const a = e.points[j], b = e.points[j + 1];
      if (Math.abs(a.x) > 700) continue;
      c.save();
      c.translate(lerp(a.x, b.x, s - j), lerp(a.y, b.y, s - j));
      c.rotate(Math.atan2(b.y - a.y, b.x - a.x));
      c.drawImage(redCell(), -r, -r, 2 * r, 2 * r);
      c.restore();
    }
  });
}

// ---------- the cells ----------

interface Cell {
  x: number; y: number;
  /** Distance from the middle of the ball. */
  d: number;
  corners: XY[];
  shape: Path2D;
  /** The nearest point of a vessel, and this cell's shape once the vessel has squeezed past. */
  vessel: Vein;
  reach: number;
  squeezed: Path2D;
  /** A number between 0 and 1 of its own. */
  luck: number;
}

const rounded = (p: XY[]) => {
  const s = new Path2D();
  p.forEach(([x, y], i) => {
    const [a, b] = p[(i + p.length - 1) % p.length], [u, v] = p[(i + 1) % p.length];
    s[i ? "lineTo" : "moveTo"](lerp(x, a, .3), lerp(y, b, .3));
    s.quadraticCurveTo(x, y, lerp(x, u, .3), lerp(y, v, .3));
  });
  s.closePath();
  return s;
};

/** A section through packed cells. Each one's corners lie midway between it and two neighbours. */
function packed(): Cell[] {
  const random = seeded(47), reach = 27, places = new Map<string, XY>();
  for (let r = -reach; r <= reach; r++) for (let q = -2 * reach; q <= 2 * reach; q++) {
    const a = random() * 7, d = CELL * .3 * Math.sqrt(random());
    places.set(`${q},${r}`, [CELL * (q + r / 2) + d * Math.cos(a), CELL * .866 * r + d * Math.sin(a)]);
  }
  const { points } = bed();
  const nearest = (x: number, y: number) => {
    let best = points[0], d = Infinity;
    for (const v of points) {
      const e = (v.x - x) ** 2 + (v.y - y) ** 2;
      if (e < d) [best, d] = [v, e];
    }
    return [best, Math.sqrt(d)] as const;
  };
  const cells: Cell[] = [];
  for (const [key, [x, y]] of places) {
    const d = Math.hypot(x, y);
    if (d > LARGE) continue;
    const [q, r] = key.split(",").map(Number);
    const around = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]].map(([a, b]) => places.get(`${q + a},${r + b}`)!);
    const corners = around.map((p, k): XY => {
      const n = around[(k + 1) % 6], u = (x + p[0] + n[0]) / 3, v = (y + p[1] + n[1]) / 3, l = Math.hypot(u - x, v - y);
      return [u - (u - x) / l * .55, v - (v - y) / l * .55];
    });
    const [vessel, reach] = nearest(x, y);
    // A vessel pushes the cells on either side out of its way.
    const aside = corners.map(([u, v]): XY => {
      const [w, far] = nearest(u, v), half = (w.edge ? 10 : 12) / 2 + .9;
      if (far > 13) return [u, v];
      const [nx, ny] = [x - w.x, y - w.y], e = bed().edges[w.edge].points, i = e.indexOf(w), p = e[Math.max(0, i - 1)], n = e[Math.min(e.length - 1, i + 1)];
      const l = Math.hypot(n.x - p.x, n.y - p.y) || 1, across: XY = [-(n.y - p.y) / l, (n.x - p.x) / l];
      const mine = Math.sign(nx * across[0] + ny * across[1]) || 1, off = ((u - w.x) * across[0] + (v - w.y) * across[1]) * mine;
      return off > half ? [u, v] : [u + across[0] * mine * (half - off), v + across[1] * mine * (half - off)];
    });
    cells.push({ x, y, d, corners, shape: rounded(corners), vessel, reach, squeezed: rounded(aside), luck: random() });
  }
  return cells;
}
let tissue: Cell[];

const pale = () => mix(FLESH, C.paper, .3), gray = () => mix(C.dead, C.ink, .3);
const inks = new Map<number, string>();
/** The wash of a cell: blue for the oxygen around it, gray when there is next to none. `known` is how much of that is shown yet. */
function stain(v: number, known: number) {
  const a = Math.round(clamp(v) * 60), b = Math.round(clamp(known) * 12), key = a * 13 + b;
  let ink = inks.get(key);
  if (!ink) {
    const x = a / 60, starved = clamp((LOW * 1.25 - x) / (LOW * .9));
    const full = mix(mix(mix(C.paper, FLESH, .3 * (1 - x)), C.membrane, .68 * x ** .85), gray(), starved);
    inks.set(key, ink = mix(pale(), full, b / 12));
  }
  return ink;
}

interface View {
  radius: number;
  oxygen: Oxygen;
  /** Units of the frame to one µm. */
  z: number;
  known?: (cell: Cell) => number;
  /** How strongly each cell swells as it takes, from 0 to 1. */
  taking?: (cell: Cell) => number;
  /** Seconds since the first vessel set off. */
  since?: number;
  /** A cell to pick out. */
  marked?: Cell;
  /** Where in the tissue the middle of the view is, to skip what lies outside. */
  about?: XY;
}

/** Watercolour and paper over the whole section, so that no two cells are quite alike. */
const washes = () => cached("washes", () => plate(440, 440, c => {
  const all = new Path2D(), random = seeded(5);
  all.arc(220, 220, 214, 0, 7);
  c.save();
  c.clip(all);
  for (let i = 0; i < 46; i++) bloom(c, 440 * random(), 440 * random(), 14 + 34 * random(), 10 + 26 * random(), i % 2 ? C.paper : mix(C.membrane, C.ink, .4), i % 2 ? .12 : .03, 7 + i);
  c.restore();
  grain(c, all, .34);
}));

function section(c: Pen, { radius, oxygen, z, known = () => 1, taking = () => 0, since = -1, marked, about = [0, 0] }: View) {
  const ink = mix(C.inkSoft, C.membrane, .25), nuclei = new Path2D(), rx = 520 / z + CELL, ry = 300 / z + CELL;
  dot(c, 0, 0, radius - 9, mix(mix(SHADE, C.membrane, .3), C.paper, .62));
  c.strokeStyle = wash(ink, .62);
  const swollen: [Cell, number][] = [], seen: Cell[] = [];
  const width = Math.max(.35, .75 / z);
  for (const cell of tissue) {
    const young = clamp((radius - cell.d) / 14);
    if (young <= 0 || Math.abs(cell.x - about[0]) > rx || Math.abs(cell.y - about[1]) > ry) continue;
    const grown = .6 + .4 * young, take = taking(cell), shape = cell.vessel.at < since ? cell.squeezed : cell.shape;
    if (take > .02) swollen.push([cell, take]);
    c.fillStyle = stain(oxygen(cell.x, cell.y), known(cell));
    c.lineWidth = width;
    if (young < 1) {
      c.save();
      c.translate(cell.x, cell.y);
      c.scale(grown, grown);
      c.translate(-cell.x, -cell.y);
    }
    c.fill(shape);
    c.stroke(shape);
    if (young < 1) c.restore();
    seen.push(cell);
    if (cell.reach < 9 && cell.vessel.at < since) continue;
    const x = cell.x + 3 * (cell.luck - .5), y = cell.y + 3 * (cell.luck * 7 % 1 - .5), r = (2.9 + .7 * cell.luck) * grown;
    nuclei.moveTo(x + r, y);
    nuclei.arc(x, y, r, 0, 7);
  }
  fill(c, nuclei, wash(mix(C.ink, SHADE, .3), .3));
  if (z > 1.5) faded(c, (z - 1.5) / 2, () => seen.forEach(cell => insides(c, cell, cell.vessel.at < since)));
  for (const [cell, k] of swollen) {
    c.save();
    c.translate(cell.x, cell.y);
    c.scale(1 + .12 * k, 1 + .12 * k);
    c.translate(-cell.x, -cell.y);
    c.fillStyle = mix(stain(oxygen(cell.x, cell.y), 1), C.membrane, .16 * k);
    c.fill(cell.shape);
    c.lineWidth = Math.max(.5, 1.5 / z);
    c.strokeStyle = wash(C.membrane, .8 * k);
    c.stroke(cell.shape);
    c.restore();
  }
  c.save();
  c.beginPath();
  c.arc(0, 0, radius - 7, 0, 7);
  c.clip();
  faded(c, 1 - .75 * clamp((z - 1.5) / 3), () => c.drawImage(washes(), -440, -440, 880, 880));
  c.restore();
  if (marked) line(c, marked.squeezed, C.ink, 3.4 / z);
}

/** What can be made out of a cell from very near: its nucleus and the mitochondria that use the oxygen. */
function insides(c: Pen, cell: Cell, squeezed: boolean) {
  c.save();
  c.clip(squeezed ? cell.squeezed : cell.shape);
  c.drawImage(cached(`inside-${Math.floor(cell.luck * 3)}`, () => plate(96, 96, p => {
    const random = seeded(3 + Math.floor(cell.luck * 3));
    bloom(p, 30, 30, 26, 20, C.paper, .5, 5);
    bloom(p, 66, 68, 30, 22, C.membrane, .16, 8);
    const box = new Path2D();
    box.rect(0, 0, 96, 96);
    grain(p, box, .22);
    for (let i = 0; i < 4; i++) {
      const a = i * 1.57 + random(), r = 26 + 5 * random();
      p.save();
      p.translate(48 + r * Math.cos(a), 48 + r * Math.sin(a));
      p.rotate(a + 1.2 + random());
      const bean = new Path2D("M-7 0C-7 -5 7 -5 7 0C7 5 -7 5 -7 0Z");
      fill(p, bean, mix("#c98a5a", C.paper, .3));
      line(p, "M-4 -2.6L-3 2M-1 -3.2L0 2.6M2.4 -3L3.4 2", wash(SHADE, .8), .8);
      line(p, bean, mix(SHADE, C.ink, .3), 1);
      p.restore();
    }
    const nucleus = new Path2D();
    nucleus.ellipse(48, 48, 15, 13, .4, 0, 7);
    fill(p, nucleus, mix(mix(C.membrane, SHADE, .5), C.paper, .45));
    p.save();
    p.clip(nucleus);
    bloom(p, 54, 54, 11, 9, mix(C.membrane, C.ink, .4), .4, 12);
    p.restore();
    grain(p, nucleus, .5);
    line(p, nucleus, mix(C.membrane, C.ink, .55), 1.3);
    dot(p, 44, 45, 3.4, wash(C.ink, .5));
  })), cell.x - 12, cell.y - 12, 24, 24);
  c.restore();
}

// ---------- one crowd of molecules, eaten on the way ----------

interface Fare { cell: Cell; from: XY; arrive: number; spin: number }
const BAND = 62;
/** One molecule for each cell of a band from the rim inwards. The nearest cells take first, and none is left for the middle. */
function crowd(): Fare[] {
  const random = seeded(91);
  return tissue.filter(c => Math.abs(c.y) < BAND && c.x < -26 && c.d < FED - 6).map(cell => ({
    cell, from: [-FED - 10 - 30 * random(), cell.y * 1.02 + 16 * (random() - .5)],
    arrive: clamp(.1 + .9 * clamp((FED - cell.d) / (FED - 24)) + .3 * (random() - .5), .05, 1), spin: 100 * random(),
  }));
}
let fares: Fare[];
/** A wander that starts and ends where it should. */
function wander([ax, ay]: XY, [bx, by]: XY, u: number, spin: number, wide: number): XY {
  const w = wide * Math.sin(Math.PI * clamp(u)) ** .7, s = spin + u * 9;
  return [lerp(ax, bx, u) + w * (.6 * Math.sin(2.1 * s) + .5 * Math.sin(4.7 * s + 1) + .3 * Math.sin(9.1 * s)), lerp(ay, by, u) + w * (.6 * Math.cos(1.7 * s) + .5 * Math.sin(5.3 * s) + .3 * Math.cos(8.3 * s))];
}

/** A cell puts out a lip towards a molecule and draws it in. */
function reaching(c: Pen, cell: Cell, to: XY, k: number, ink: string, z: number) {
  let p = cell.corners;
  for (let i = 0; i < 3; i++) p = p.flatMap((a, j): XY[] => {
    const b = p[(j + 1) % p.length];
    return [[lerp(a[0], b[0], .25), lerp(a[1], b[1], .25)], [lerp(a[0], b[0], .75), lerp(a[1], b[1], .75)]];
  });
  const way = Math.atan2(to[1] - cell.y, to[0] - cell.x), shape = new Path2D();
  for (const [x, y] of p) {
    const a = Math.atan2(y - cell.y, x - cell.x) - way, near = Math.exp(-((Math.atan2(Math.sin(a), Math.cos(a)) / .55) ** 2));
    const s = 1.06 + .75 * k * near;
    shape.lineTo(cell.x + (x - cell.x) * s, cell.y + (y - cell.y) * s);
  }
  shape.closePath();
  fill(c, shape, ink);
  dot(c, cell.x, cell.y, 3.2, wash(C.ink, .3));
  line(c, shape, C.membrane, 2.6 / z);
}

// ---------- the last gap ----------

interface Walk { path: XY[]; arrives: number }
const STRIDE = .2;
/** The cell in the middle of a mesh, as far from any vessel as cells here get, and walks that start at the wall beside it. */
function lastGap(begin: number, from: number, to: number) {
  const target = tissue.filter(c => Math.hypot(c.x, c.y + SIDE) < 30).sort((a, b) => b.reach - a.reach)[0];
  const wall = bed().points.filter(v => v.x < target.x - 40 && Math.abs(v.y - target.y) < 60 && Math.hypot(v.x - target.x, v.y - target.y) < 110);
  const beside = wall.reduce((a, b) => Math.abs(a.y - target.y) < Math.abs(b.y - target.y) ? a : b);
  const line = target.y - 14, across = wall.reduce((a, b) => Math.abs(a.y - line) < Math.abs(b.y - line) ? a : b);
  const walls = bed().points.filter((v, i) => i % 2 && Math.hypot(v.x - target.x, v.y - target.y) < 150);
  const others: Walk[] = [];
  let hero: Walk | undefined;
  // Nobody steers these. Most lose their way, so try walks until one happens to arrive while the voice says so.
  for (let seed = 1; seed < 60000 && !(hero && others.length === 6); seed++) {
    const random = seeded(seed), path: XY[] = [[beside.x + 7, beside.y + (random() - .5) * 46]];
    let arrives = Infinity;
    for (let k = 1; begin + k * STRIDE < to + 2.5; k++) {
      const a = random() * 7, d = 11.5 * Math.sqrt(random()), [x, y] = path[k - 1];
      const next: XY = [x + d * Math.cos(a), y + d * Math.sin(a)];
      path.push(walls.some(v => Math.hypot(v.x - next[0], v.y - next[1]) < 7.5) ? [x, y] : next);
      if (arrives === Infinity && Math.hypot(path[k][0] - target.x, path[k][1] - target.y) < 6) arrives = begin + (k + 1) * STRIDE;
    }
    if (arrives > from && arrives < to) hero ??= { path, arrives };
    else if (arrives === Infinity && others.length < 6 && path.every(([, y]) => Math.abs(y - beside.y) < 42)) others.push({ path, arrives });
  }
  return { begin, target, beside, across, line, walks: hero ? [hero, ...others] : others };
}
let gap: ReturnType<typeof lastGap>;
const along = (path: XY[], s: number): XY => {
  const i = clamp(Math.floor(s), 0, path.length - 3), [a, b, d] = [path[i], path[i + 1], path[i + 2]], u = clamp(s - i);
  return [curve(a[0], b[0], d[0], u), curve(a[1], b[1], d[1], u)];
};

// ---------- the shot ----------

let sea: ReturnType<typeof swarm>, supplied: ReturnType<typeof slice>;

export function paint(c: Pen, t: number, m: Moments) {
  balls ??= settled();
  tissue ??= packed();
  fares ??= crowd();
  const start = m("lump"), vessel = m("vessel");
  const inside = m("vessel", "在你身上", "Wherever your body");
  const dive = m("vessel", "也只是把氧气", "all it does");
  const last = m("vessel", "最后这零点二", "That last fifth");
  const close = (t: number) => through(t, [dive, 0], [last + .3, 1]);
  const zoom = (t: number) => (NEAR - .03 * ease(t, inside, 1.7)) * (CLOSE / (NEAR - .03)) ** close(t);
  sea ??= swarm(start - 1, t => 8 * (zoom(t) / NEAR) ** -.72);
  if (t < vessel) alone(c, t, m);
  else supply(c, t, m, zoom(t), close(t));
}

/** Oxygen that shows, given how much there is, in units around the middle of the ball. */
function* adrift(t: number, there: (x: number, y: number) => number): Iterable<[number, number, number, number]> {
  const { s, part } = sea(t);
  for (let i = 0; i < SEA.n; i++) {
    const x = wrap(curve(s.earlier[i][0], s.before[i][0], s.now[i][0], part), SEA.w), y = wrap(curve(s.earlier[i][1], s.before[i][1], s.now[i][1], part), SEA.h);
    const alpha = clamp((there(x, y) - (i * .618034) % 1) / .07);
    if (alpha > .05) yield [x, y, alpha, i];
  }
}

/** A ball that lives on what the water brings: it grows, is cut open, and starves in the middle. */
function alone(c: Pen, t: number, m: Moments) {
  const start = m("lump"), ball = m("ball");
  const cut = m("ball", "可氧气走", "But didn't") + .55;
  const sets = m("ball", "一两分钟", "a minute or two");
  const no = m("ball", "没用", "It wouldn't help");
  const because = m("ball", "因为一路上", "Because every");
  const outsideKeeps = m("ball", "外面一直在补", "The outside keeps");
  const insideKeeps = m("ball", "里面一直在用", "the inside keeps");
  const middle = m("ball", "到了正中间", "and by the time");
  const look = m("ball", "你看", "See the center");
  const starved = m("ball", "那里缺氧", "It's starved");

  const radius = through(t, [start - 2, 34], [ball - .4, 172], [ball + .6, FED], [look, FED], [starved + .5, STARVED]);
  const rho = through(t, [start - 2, 92], [ball - .5, 142], [ball + .4, 160], [cut, 160], [cut + 1.4, 214], [look, 214], [starved + .5, STARVED * NEAR]);
  const scale = rho / radius;
  const cx = through(t, [ball - .4, 0], [ball + .5, 225], [cut, 225], [cut + 1.4, 0], [sets - .1, 0], [sets + 1.2, -58], [outsideKeeps - .1, -58], [outsideKeeps + 1.2, 0]);
  const zoom = through(t, [sets - .1, 1], [sets + 1.2, 2.4], [outsideKeeps - .1, 2.4], [outsideKeeps + 1.2, 1]);
  const cy = through(t, [sets, 8], [sets + 1.2, 6], [outsideKeeps, 6], [outsideKeeps + 1.2, 8]);
  const at = (x: number, y: number): XY => [W / 2 + (x - cx) * zoom, H / 2 + (y - cy) * zoom];

  // How deep the crowd has been eaten into: the oxygen inside is shown only that far.
  const eaten = (t - because - .2) / (outsideKeeps - because - .1);
  const front = clamp((eaten - .1) / .9) * (FED - 24);
  const known = (d: number) => eaten >= 1 ? 1 : eaten <= 0 ? .5 * clamp(1 - (radius - d) / 24) : clamp((front - (radius - d)) / 26 + .5 * clamp(1 - (radius - d) / 24));
  const opened = t > cut;

  const same = ease(t, ball + .25, .35) * (1 - ease(t, cut - .05, .35)), blue = during(t, outsideKeeps + 1.3, look + .1, .4);
  const [bx, half] = [Number(tr("824", "786")), Number(tr("74", "126"))];
  const words: [x: number, y: number, half: number, on: number][] = [[255, 68, 90, same], [480, 262, 60, same], [705, 68, 90, same], [bx, 72, half, blue]];

  c.drawImage(ground("water"), 0, 0, W, H);
  camera(c, cx, cy, zoom, () => {
    pairs(c, t, (function* () {
      for (const [x, y, alpha, id] of adrift(t, (x, y) => Number(Math.hypot(x, y) > rho + 6))) {
        // None in the way of the words.
        const [u, v] = at(x, y), hidden = words.reduce((k, [wx, wy, half, on]) => Math.max(k, on * clamp((half + 34 - Math.abs(u - wx)) / 16) * clamp((40 - Math.abs(v - wy)) / 14)), 0);
        yield [x, y, alpha * (1 - hidden), id] as const;
      }
    })(), 7.5 / zoom ** .4);
    if (opened) {
      const arrivals = new Map(fares.map(f => [f.cell, because + .2 + f.arrive * (outsideKeeps - because - .1)]));
      const using = ease(t, insideKeeps - .1, .5);
      c.save();
      c.scale(scale, scale);
      section(c, {
        radius, z: scale * zoom, oxygen: (x, y) => inBall(Math.hypot(x, y), radius),
        known: cell => {
          const met = arrivals.get(cell);
          return met && t < outsideKeeps ? Math.max(.5 * clamp(1 - (radius - cell.d) / 24), ease(t, met - .05, .3)) : known(cell.d);
        },
        taking: cell => {
          const u = (t / 3.4 + cell.luck) % 1;
          return using && u < .14 && inBall(cell.d, radius) > LOW ? using * Math.sin(Math.PI * u / .14) : 0;
        },
      });
      c.restore();
      pairs(c, t, adrift(t, (x, y) => {
        const d = Math.hypot(x, y);
        return d < rho ? inBall(d / scale, radius) * known(d / scale) * ease(t, outsideKeeps - .3, .8) : 0;
      }), 6.4 / zoom ** .4);
      c.save();
      c.scale(scale, scale);
      const z = scale * zoom;
      crowdOf(c, t, arrivals, because);
      hero(c, t, sets, no, z);
      c.restore();
    }
    // The front half of the ball comes away like a lid.
    const lid = ease(t, cut, 1.3);
    if (lid < 1) {
      c.save();
      c.translate(-820 * lid, -70 * lid);
      c.rotate(-.5 * lid);
      c.scale(1 + .12 * lid, 1 + .12 * lid);
      outside(c, radius, scale, .12 * (t - start));
      c.restore();
    }
    const fallen = ease(t, ball - .55, 1.05), gone = ease(t, cut, 1.2);
    if (t > ball - .55 && gone < 1) {
      c.save();
      c.translate(450 + 500 * gone, lerp(-520, 0, fallen) + 3 * Math.sin(t * 1.3));
      c.rotate(-1.1 * (1 - fallen) + .8 * gone + .015 * Math.sin(t));
      c.drawImage(sand(), -184.3 * rho / 160, -184.3 * rho / 160, 368.5 * rho / 160, 368.5 * rho / 160);
      c.restore();
    }
  });

  // The ball and the grain are one height.
  faded(c, ease(t, ball + .45, .4) * (1 - ease(t, cut - .05, .35)), () => {
    const top = 262 - 160, bottom = 262 + 160, k = ease(t, ball + .45, .5);
    c.setLineDash([7, 7]);
    for (const y of [top, bottom]) line(c, `M${480 - 224 * k} ${y}H${480 + 224 * k}`, C.inkSoft, 1.8);
    c.setLineDash([]);
    arrow(c, 480, 232, 480, top + 5, C.ink, 2.6);
    arrow(c, 480, 292, 480, bottom - 5, C.ink, 2.6);
    say(c, tr("0.4 毫米", "0.4 mm"), 480, 262, { size: 27, weight: 650 });
  });
  say(c, tr("一粒沙", "A grain of sand"), 705, 68, { size: 24, weight: 600, alpha: same });
  say(c, tr("一团细胞", "A ball of cells"), 255, 68, { size: 24, weight: 600, alpha: same });

  // The way to the middle.
  const way = ease(t, sets + .3, .9) * (1 - ease(t, no + .3, .4));
  if (way > 0 && t < because + 1) {
    const [x1, y1] = at(-FED * scale + 26, 0), [x2] = at(-10, 0);
    faded(c, 1 - ease(t, no + .3, .4), () => {
      c.setLineDash([3, 9]);
      line(c, `M${x1} ${y1}H${lerp(x1, x2, ease(t, sets + .3, 1.2))}`, C.ink, 2.2);
      c.setLineDash([]);
      const [mx, my] = at(0, 0), k = ease(t, sets + 1, .5);
      ring(c, mx, my, 19, 19, k, C.ink);
      say(c, tr("正中间", "The middle"), mx, my + 42, { size: 25, weight: 600, alpha: k });
    });
  }

  // It comes in from every side.
  faded(c, during(t, outsideKeeps + .5, look, .5), () => {
    for (let i = 0; i < 12; i++) {
      const a = (i + .5) * Math.PI / 6, push = 5 * Math.sin((t - outsideKeeps) * 4), [x, y] = at(0, 0), far = rho + 40 - push, near = rho + 9 - push;
      arrow(c, x + far * Math.cos(a), y + far * Math.sin(a), x + near * Math.cos(a), y + near * Math.sin(a), red(), 3.4);
    }
  });
  // What the blue means, said once.
  faded(c, blue, () => {
    const [x, y] = at(rho * .72, -rho * .58);
    line(c, `M${x} ${y}L738 92`, wash(C.paper, .85), 5);
    line(c, `M${x} ${y}L738 92`, C.ink, 1.8);
    dot(c, x, y, 3.4, C.ink);
    say(c, tr("蓝色：氧气多", "Blue: plenty of oxygen"), bx, 72, { size: Number(tr("26", "23")), weight: 650 });
  });
  faded(c, 1 - ease(t, look + .2, .5), () => ring(c, ...at(0, 0), 46, 44, ease(t, middle + .2, .6), C.ink));
  short(c, ...at(0, 0), ease(t, starved - .1, .4));
}

/** The name of the gray middle, in white on the gray, which deepens under it. It takes two lines where the words are long. */
function short(c: Pen, x: number, y: number, alpha: number) {
  for (let i = 0; i < 8; i++) dot(c, x, y, 92 - 5 * i, wash(C.ink, .05 * alpha));
  tr("缺氧", "Starved of|oxygen").split("|").forEach((word, i, all) =>
    say(c, word, x, y + (i - (all.length - 1) / 2) * 34, { size: Number(tr("50", "29")), weight: 700, color: C.paper, halo: false, alpha }));
}

/** The crowd from the rim: every cell on the way takes one. */
function crowdOf(c: Pen, t: number, arrivals: Map<Cell, number>, because: number) {
  const left: [number, number, number][] = [];
  const here = ease(t, because - .5, .4);
  if (here <= 0) return;
  for (const { cell, from, spin } of fares) {
    const met = arrivals.get(cell)!, u = clamp((t - because + .1) / (met - because + .1));
    if (t > met + .3) continue;
    const taken = ease(t, met, .28), p = wander(from, [lerp(cell.x, from[0], .035), cell.y], u, spin, 13);
    const spot: XY = [lerp(p[0], cell.x, taken), lerp(p[1], cell.y, taken)];
    left.push([spot[0], spot[1], here * (1 - .9 * ease(t, met + .1, .2))]);
  }
  pairs(c, t, left, 2.5);
}

/** One molecule tries for the middle on its own. */
function hero(c: Pen, t: number, sets: number, no: number, z: number) {
  const k = ease(t, sets - .1, .4);
  if (k <= 0 || t > no + .8) return;
  const taker = tissue.reduce((a, b) => Math.hypot(a.x + 88, a.y - 14) < Math.hypot(b.x + 88, b.y - 14) ? a : b);
  const u = clamp((t - sets - .35) / (no + .1 - sets - .35)), taken = ease(t, no + .1, .4);
  const p = wander([-FED - 12, -6], [taker.x - 5, taker.y], u, 5.2, 17);
  const reach = ease(t, no - .25, .3) * (1 - ease(t, no + .2, .4));
  if (reach > .02) reaching(c, taker, p, reach, mix(pale(), C.membrane, .5 * reach), z);
  faded(c, k * (1 - ease(t, no + .3, .4)), () => oxygenPair(c, lerp(p[0], taker.x, taken), lerp(p[1], taker.y, taken), 3.4 * (1 - .5 * taken), t * 1.7));
  say(c, tr("氧气", "Oxygen"), p[0], p[1] - 13, { size: 24 / z, weight: 650, alpha: k * (1 - ease(t, sets + 1.9, .4)) });
}

/** Vessels grow through the ball, and it becomes what a lens sees in one muscle of a body. */
function supply(c: Pen, t: number, m: Moments, z: number, close: number) {
  const vessel = m("vessel"), since = t - threading(m);
  const inside = m("vessel", "在你身上", "Wherever your body");
  const every = m("vessel", "几乎每个细胞", "almost every cell");
  const thread = m("vessel", "毛细血管", "tiny blood vessel");
  const mark = m("vessel", "都不超过", "a fifth of a millimeter"), dives = m("vessel", "也只是把氧气", "all it does");
  const beats = m("vessel", "心脏跳个不停", "Your heart never stops");
  const last = m("vessel", "最后这零点二", "That last fifth");
  const grown = (t: number) => through(t, [vessel, STARVED], [vessel + 1.4, STARVED], [inside + .5, LARGE]);
  supplied ??= slice(vessel, grown, m);
  gap ??= lastGap(last - 1.5, last + 1.1, m.end("vessel") + .1);
  const radius = grown(t), oxygen = between(supplied(t).s.c);
  const phase = (t - beats) / .96 + 20;
  const flow = 21 * (t - vessel) + 5 * (Math.floor(phase) + ease(phase % 1, 0, .4));

  const iris = ease(t, inside, 1.7), dive = close;
  const z0 = NEAR - .03, went = z > z0 && dive > 0 ? (1 - z0 / z) / (1 - z0 / CLOSE) : 0;
  const end: XY = [gap.beside.x + (W / 2 - 150) / CLOSE, gap.target.y + 2];
  const fx = lerp(lerp(0, LENS[0], iris), end[0], went), fy = lerp(lerp(0, LENS[1], iris), end[1], went);
  const X = lerp(lerp(480, 742, iris), 480, dive), Y = lerp(lerp(262, 320, iris), 270, dive);
  const q = lerp(radius * NEAR, 150, iris) * 4.6 ** dive;
  const at = (x: number, y: number): XY => [X + (x - fx) * z, Y + (y - fy) * z];

  if (iris < 1) {
    c.drawImage(ground("water"), 0, 0, W, H);
    c.save();
    c.translate(480, 262);
    pairs(c, t, adrift(t, (x, y) => Number(Math.hypot(x, y) > radius * NEAR + 6)), 7.5);
    c.restore();
  }
  if (iris > 0 && dive < 1) faded(c, ease(t, inside + .1, .9), () => {
    c.drawImage(ground(), 0, 0, W, H);
    // Ever so slowly nearer to the heart.
    const nearer = 1 + .006 * Math.max(0, t - inside), [hx, hy] = HEART;
    c.save();
    c.translate(hx, hy);
    c.scale(nearer, nearer);
    c.translate(-hx, -hy);
    person(c, clamp((t - inside - .3) / 2), phase);
    c.restore();
    const ax = hx + (MUSCLE[0] - hx) * nearer, ay = hy + (MUSCLE[1] - hy) * nearer;
    const away = Math.atan2(Y - ay, X - ax), k = iris;
    for (const s of [-1, 1]) {
      const a = away + s * Math.PI / 2;
      line(c, `M${ax + 11 * Math.cos(a)} ${ay + 11 * Math.sin(a)}L${X + q * Math.cos(a)} ${Y + q * Math.sin(a)}`, wash(C.ink, .7 * k), 1.6);
    }
    c.lineWidth = 2.6;
    c.strokeStyle = C.ink;
    c.beginPath();
    c.arc(ax, ay, 11, 0, 7);
    c.stroke();
  });

  c.save();
  if (iris > 0) {
    c.beginPath();
    c.arc(X, Y, q, 0, 7);
    c.clip();
  }
  c.translate(X, Y);
  c.scale(z, z);
  c.translate(-fx, -fy);
  section(c, { radius, oxygen, z, since, about: [fx + (480 - X) / z, fy], marked: close > .7 ? gap.target : undefined });
  // The first vessel comes in from outside. The others can only be where the ball has grown to.
  if (iris < 1) blooded(c, since, flow, z, radius, 1);
  c.save();
  c.beginPath();
  c.arc(0, 0, radius, 0, 7);
  c.clip();
  blooded(c, since, flow, z, radius);
  c.restore();
  const few = lerp(1, .5, iris * (1 - dive)), r = 6.2 / NEAR * (NEAR / z) ** .62;
  pairs(c, t, (function* () {
    for (const [x, y, alpha, id] of adrift(t, (x, y) => Math.hypot(x, y) < radius * NEAR ? oxygen(x / NEAR, y / NEAR) * few : 0)) yield [x / NEAR, y / NEAR, alpha, id];
  })(), r);
  if (close > .3) crossing(c, t, z, close);
  c.restore();

  if (iris > 0 && dive < 1) {
    c.lineWidth = 5;
    c.strokeStyle = wash(C.paper, iris);
    c.beginPath();
    c.arc(X, Y, q - 3, 0, 7);
    c.stroke();
    c.lineWidth = 3;
    c.strokeStyle = wash(C.ink, iris);
    c.beginPath();
    c.arc(X, Y, q, 0, 7);
    c.stroke();
  }

  // It stays to be read until the first vessel gets there.
  if (iris === 0) short(c, X, Y, 1 - ease(t, vessel + .8, .5));

  // From cell after cell, the short way to the nearest vessel.
  const leave = 1 - ease(t, beats - .1, .5);
  if (t > every && leave > 0) faded(c, leave, () => {
    const picked: Cell[] = [];
    for (const p of tissue) {
      if (p.reach < 26 || [p, p.vessel].some(q => Math.hypot(q.x - LENS[0], q.y - LENS[1]) > 176 || q.y > LENS[1] + 66)) continue;
      if (picked.every(q => Math.hypot(p.x - q.x, p.y - q.y) > 46)) picked.push(p);
    }
    picked.forEach((p, i) => {
      const k = ease(t, every + 1.7 * i / picked.length, .4);
      if (k <= 0) return;
      const [x, y] = at(p.x, p.y), [u, v] = at(p.vessel.x, p.vessel.y);
      line(c, `M${x} ${y}L${lerp(x, u, k)} ${lerp(y, v, k)}`, C.paper, 5);
      line(c, `M${x} ${y}L${lerp(x, u, k)} ${lerp(y, v, k)}`, C.ink, 2.2);
      dot(c, x, y, 5 * k, C.paper);
      dot(c, x, y, 3.6 * k, C.ink);
    });
  });
  // The distance stays through the heart's part, until the view dives in.
  faded(c, ease(t, mark - .05, .5) * (1 - ease(t, dives - .2, .4)), () => {
    const y = Y + 66, half = 100 * z * ease(t, mark - .05, .6), slip = new Path2D();
    line(c, `M${X - half} ${y}H${X + half}`, C.paper, 10);
    line(c, `M${X - half} ${y}H${X + half}M${X - half} ${y - 8}V${y + 8}M${X + half} ${y - 8}V${y + 8}`, C.ink, 3.4);
    slip.roundRect(X - 66, y + 13, 132, 42, 8);
    fill(c, slip, C.paper);
    line(c, slip, C.ink, 1.6);
    say(c, tr("0.2 毫米", "0.2 mm"), X, y + 35, { size: 30, weight: 700, halo: false });
  });
  faded(c, ease(t, thread, .4) * leave, () => {
    const off = (p: Vein) => Math.hypot(p.x - LENS[0] - 70, p.y - LENS[1] + 84);
    const v = bed().points.reduce((a, b) => off(a) < off(b) ? a : b), [x, y] = at(v.x, v.y);
    line(c, `M${x} ${y}L846 158`, wash(C.paper, .8), 5);
    line(c, `M${x} ${y}L846 158`, C.ink, 1.8);
    say(c, tr("毛细血管", "Capillary"), 852, 142, { size: 26, weight: 600, color: deepBlood() });
  });
  // The heart does its part, and no more.
  faded(c, during(t, beats, m("vessel", "也只是把氧气", "all it does") + .8, .4), () => ring(c, HEART[0], HEART[1], 62, 66, ease(t, beats, .6)));
}

/** The last stretch, in view: from a red cell in its vessel to one cell, with nothing to carry the oxygen. */
function crossing(c: Pen, t: number, z: number, close: number) {
  const { begin, target, across, line: y, walks } = gap;
  const seen = ease(close, .55, .4);
  for (const [n, walk] of walks.entries()) {
    const s = (t - begin) / STRIDE, stop = (walk.arrives - begin) / STRIDE, now = Math.min(s, stop);
    if (now <= 0) continue;
    // Where it has been in the last second or so.
    for (let k = 0; k < 16; k++) {
      const a = along(walk.path, Math.max(0, now - k * .5)), b = along(walk.path, Math.max(0, now - (k + 1) * .5));
      faded(c, seen * .85 * (1 - k / 16) * (n ? .6 : 1) * (1 - ease(s, stop + 1, 3)), () => line(c, `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, mix(red(), C.ink, .25), 2.6 / z));
    }
    // It is over, and used at once.
    const used = ease(s, stop, 1.5) * (1 - .6 * ease(s, stop + 2, 4));
    if (used) {
      fill(c, target.squeezed, wash(C.membrane, .45 * used));
      line(c, target.squeezed, C.ink, (3.4 + 1.6 * used) / z);
    }
    const taken = ease(s, stop, 2.5), p = along(walk.path, now);
    faded(c, seen * (1 - ease(s, stop + 1, 2)), () => oxygenPair(c, lerp(p[0], target.x, taken), lerp(p[1], target.y, taken), (n ? 1.3 : 1.8) * (1 - .4 * taken), n + t * 1.3));
  }
  faded(c, ease(t, begin + 1.5, .5), () => {
    const a = across.x + 6, b = target.x - 9;
    line(c, `M${a} ${y}H${b}`, C.paper, 9 / z);
    line(c, `M${a} ${y}H${b}M${a} ${y - 2}V${y + 2}M${b} ${y - 2}V${y + 2}`, C.ink, 3 / z);
    say(c, tr("不到 0.2 毫米", "Under 0.2 mm"), (a + b) / 2, y - 6, { size: 30 / z, weight: 650 });
  });
}
