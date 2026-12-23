// The painted things of the oxygen shot: the ball of cells from outside, the
// grain of sand, and the body with its heart and the arteries that branch from it.
import type { Pen } from "../../sims/illustration";
import { bloom, brushRandom, disc, dot, fill, grain, line, plate } from "../../sims/illustration";
import { C, cached, clamp, ease, faded, lerp, mix, wash } from "../kit";

export type XY = [number, number];
type XYZ = [number, number, number];

export const FLESH = "#ecc9ad", SHADE = "#a9654f";
export const blood = () => C.selfish, deepBlood = () => mix(C.selfish, C.ink, .42);

export const seeded = (seed: number) => {
  const random = brushRandom(seed);
  for (let i = 0; i < 9; i++) random();
  return random;
};

/** Oxygen is this red pair of atoms in the whole film. `r` is the size of one atom. */
export function oxygenPair(c: Pen, x: number, y: number, r: number, turn: number) {
  const pair = cached("oxygen-pair", () => plate(80, 48, c => {
    const atom = disc(mix(C.selfish, C.proton, .18));
    dot(c, 26, 24, 20, wash(C.paper, .75));
    dot(c, 54, 24, 20, wash(C.paper, .75));
    for (const x of [26, 54]) c.drawImage(atom, x - 17.5, 6.5, 35, 35);
  })), k = r / 17.5;
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.drawImage(pair, -40 * k, -24 * k, 80 * k, 48 * k);
  c.restore();
}

// ---------- the ball from outside ----------

/** Millionths of a metre between neighbouring cells. */
export const CELL = 20;
const FIRST = 52, STAGES = 170;
const BIGGEST = 232;
const crowd = (radius: number) => 4 * Math.PI * radius ** 2 / (CELL ** 2 * .87);

/** Cells dividing on the surface of a ball, each pushing its neighbours aside, from fifty to two thousand. */
function growing() {
  const random = seeded(61), stages: Float32Array[] = [], parents: number[] = [];
  let p: XYZ[] = [];
  for (let i = 0; i < FIRST; i++) {
    const z = 1 - 2 * (i + .5) / FIRST, a = i * 2.39996, r = Math.sqrt(1 - z * z);
    p.push([r * Math.cos(a), r * Math.sin(a), z]);
  }
  for (let k = 0; k < STAGES; k++) {
    const n = Math.round(FIRST * (crowd(BIGGEST) / FIRST) ** (k / (STAGES - 1)));
    while (p.length < n) {
      const i = Math.floor(random() * p.length), q = p[i];
      parents[p.length] = i;
      p.push([q[0] + (random() - .5) * .02, q[1] + (random() - .5) * .02, q[2] + (random() - .5) * .02]);
    }
    const near = Math.sqrt(4 * Math.PI / n / .87) * 1.04;
    for (let round = 0; round < 7; round++) {
      const push = p.map((): XYZ => [0, 0, 0]);
      for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) {
        const x = p[i][0] - p[j][0];
        if (x > near || x < -near) continue;
        const y = p[i][1] - p[j][1], z = p[i][2] - p[j][2], d = Math.hypot(x, y, z) || 1e-4;
        if (d > near) continue;
        const f = .32 * (near - d) / d;
        push[i][0] += x * f; push[i][1] += y * f; push[i][2] += z * f;
        push[j][0] -= x * f; push[j][1] -= y * f; push[j][2] -= z * f;
      }
      p = p.map(([x, y, z], i) => {
        x += push[i][0]; y += push[i][1]; z += push[i][2];
        const r = Math.hypot(x, y, z);
        return [x / r, y / r, z / r];
      });
    }
    stages.push(Float32Array.from(p.flat()));
  }
  return { stages, parents };
}
let growth: ReturnType<typeof growing>;

/** One cell seen from outside, in one of six lights. */
const skinCell = (light: number, kind: number) => cached(`skin-${light}-${kind}`, () => plate(44, 44, c => {
  const random = seeded(11 + kind), shape = new Path2D();
  for (let i = 0; i <= 40; i++) {
    const a = i * Math.PI / 20;
    const r = 19.6 + .9 * Math.sin(2 * a + kind) + .7 * Math.sin(3 * a + 2 * kind);
    shape.lineTo(22 + r * Math.cos(a), 22 + r * Math.sin(a));
  }
  shape.closePath();
  const base = mix(mix(SHADE, C.ink, .12), mix(FLESH, C.paper, .35), light / 5);
  fill(c, shape, base);
  c.save();
  c.clip(shape);
  bloom(c, 29, 31, 17, 13, SHADE, .34, 5 + kind);
  bloom(c, 14, 13, 11, 9, C.paper, .5, 9 + kind);
  c.restore();
  grain(c, shape, .5);
  dot(c, 21 + 3 * random(), 21 + 3 * random(), 5.6, wash(mix(SHADE, C.ink, .25), .55));
  line(c, shape, mix(SHADE, C.ink, .5), 1.5);
}));

/** The whole ball, `radius` millionths of a metre across from its centre, drawn `scale` units to each. */
export function outside(c: Pen, radius: number, scale: number, turn: number) {
  growth ??= growing();
  const { stages, parents } = growth;
  const exact = clamp(Math.log(crowd(radius) / FIRST) / Math.log(crowd(BIGGEST) / FIRST)) * (STAGES - 1);
  const k = Math.min(STAGES - 2, Math.floor(exact)), part = exact - k;
  const a = stages[k], b = stages[k + 1], old = a.length / 3;
  const cos = Math.cos(turn), sin = Math.sin(turn), rho = radius * scale;
  const cells: [z: number, x: number, y: number, size: number, i: number][] = [];
  for (let i = 0; i < b.length / 3; i++) {
    const from = i < old ? i : parents[i] < old ? parents[i] : 0;
    const x = lerp(a[3 * from], b[3 * i], part), y = lerp(a[3 * from + 1], b[3 * i + 1], part), z = lerp(a[3 * from + 2], b[3 * i + 2], part);
    const depth = z * cos - x * sin;
    if (depth > -.12) cells.push([depth, x * cos + z * sin, y, i < old ? 1 : .55 + .45 * part, i]);
  }
  cells.sort((p, q) => p[0] - q[0]);
  dot(c, 0, 0, rho * .985, mix(SHADE, C.ink, .45));
  const half = CELL * .565 * scale;
  c.save();
  c.imageSmoothingQuality = "high";
  const base = c.getTransform();
  for (const [z, x, y, size, i] of cells) {
    const bump = 1 + .025 * Math.sin(i * 7.3);
    const light = Math.round(5 * clamp(.5 + .55 * (-.55 * x - .6 * y + .5 * z)));
    const flat = Math.max(.42, Math.min(1, .3 + z)), around = Math.atan2(y, x);
    c.setTransform(base);
    c.translate(x * rho * bump, y * rho * bump);
    c.rotate(around);
    c.scale(flat, 1);
    c.rotate(i * 2.4 - around);
    const r = half * size * 1.12;
    c.drawImage(skinCell(light, i % 3), -r, -r, 2 * r, 2 * r);
  }
  c.restore();
}

// ---------- a grain of sand ----------

/** Quartz, worn at the corners, one unit in radius when drawn from -1.1 to 1.1. */
export const sand = () => cached("sand", () => plate(380, 380, c => {
  c.translate(190, 190);
  c.scale(165, 165);
  const around: XY[] = [[-.5, -.88], [.22, -1], [.86, -.62], [1.02, .1], [.66, .82], [-.02, 1], [-.72, .78], [-1, .06]];
  const inner: XY[] = [[-.34, -.42], [.42, -.3], [.3, .44], [-.5, .3]];
  const whole = new Path2D();
  around.forEach(([x, y], i) => {
    const [px, py] = around[(i + 7) % 8], [nx, ny] = around[(i + 1) % 8];
    whole[i ? "lineTo" : "moveTo"](lerp(x, px, .22), lerp(y, py, .22));
    whole.quadraticCurveTo(x, y, lerp(x, nx, .22), lerp(y, ny, .22));
  });
  whole.closePath();
  const gold = mix(C.energy, "#c98a4b", .4);
  c.save();
  c.clip(whole);
  c.fillStyle = mix(gold, C.paper, .5);
  c.fillRect(-1.2, -1.2, 2.4, 2.4);
  const face = (points: XY[], ink: string, seed: number) => {
    const p = new Path2D();
    for (const q of points) p.lineTo(...q);
    p.closePath();
    c.save();
    c.clip(p);
    fill(c, p, ink);
    const [x, y] = points.reduce(([a, b], [u, v]) => [a + u / points.length, b + v / points.length], [0, 0]);
    bloom(c, x + .1, y + .12, .3, .22, mix(gold, C.ink, .35), .3, seed);
    bloom(c, x - .1, y - .08, .3, .22, C.paper, .3, seed + 1);
    c.restore();
    line(c, p, wash(mix(gold, C.ink, .6), .55), .007);
  };
  const tone = [.7, .56, .3, .14, .02, .1, .34, .62];
  around.forEach((_, i) => {
    const at = (j: number) => inner[Math.floor((j % 8) / 2)];
    const next = around[(i + 1) % 8], a = at(i), b = at(i + 1);
    face(a === b ? [around[i], next, a] : [around[i], next, b, a], mix(gold, C.paper, tone[i]), 31 + i);
  });
  face(inner, mix(gold, C.paper, .58), 77);
  // Scars where chips broke away in curved flakes.
  const scars = new Path2D();
  for (const [x, y, r, from, to] of [[.62, -.3, .2, 1.9, 3.7], [.62, -.3, .27, 2, 3.5], [.62, -.3, .34, 2.2, 3.3], [-.56, .62, .16, -1.4, .5], [-.56, .62, .23, -1.2, .3], [-.05, 0, .2, .3, 1.8], [-.05, 0, .28, .5, 1.6]] as const) {
    scars.moveTo(x + r * Math.cos(from), y + r * Math.sin(from));
    scars.arc(x, y, r, from, to);
  }
  line(c, scars, wash(mix(gold, C.ink, .55), .5), .008);
  const random = seeded(19);
  for (let i = 0; i < 46; i++) dot(c, 2 * random() - 1, 2 * random() - 1, .006 + .012 * random(), wash(mix(gold, C.ink, .55), .4));
  c.restore();
  c.save();
  c.scale(1 / 165, 1 / 165);
  const big = new Path2D();
  big.addPath(whole, new DOMMatrix().scale(165));
  grain(c, big, .5);
  line(c, big, mix(gold, C.ink, .7), 2.4);
  c.restore();
}));

// ---------- the body ----------

/** Units to a centimetre, and where the top of the head is. */
const CM = 5.6, MIDDLE = 300, CROWN = 27;
const LIFT = -.42;
const body = ([x, y]: XY): XY => [MIDDLE + x * CM, CROWN + y * CM];
/** A place on the arm: centimetres along it from the shoulder, and across it. */
const arm = ([u, v]: XY): XY => [17 + u * Math.cos(LIFT) - v * Math.sin(LIFT), 35.5 + u * Math.sin(LIFT) + v * Math.cos(LIFT)];
const mirror = ([x, y]: XY): XY => [-x, y];
export const HEART: XY = body([2.2, 47]);
/** The muscle that the lens looks into. */
export const MUSCLE: XY = body(arm([15, -.5]));

/** A smooth closed outline through points. */
function smooth(points: XY[], closed = true) {
  const p = new Path2D(), n = points.length;
  const at = (i: number) => closed ? points[(i + n) % n] : points[clamp(i, 0, n - 1)];
  p.moveTo(...points[0]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, d, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    p.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, ...d);
  }
  if (closed) p.closePath();
  return p;
}

/** A finger, narrowing to a round tip. */
function finger([ax, ay]: XY, [bx, by]: XY, w: number, tip: number): XY[] {
  const l = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / l, uy = (by - ay) / l;
  const side = (k: number, w: number, s: number): XY => [lerp(ax, bx, k) - uy * w * s / 2, lerp(ay, by, k) + ux * w * s / 2];
  return [side(-.1, w, 1), side(.45, w, 1), side(.86, tip, 1), [bx + ux * tip * .12, by + uy * tip * .12], side(.86, tip, -1), side(.45, w, -1), side(-.1, w, -1)];
}
const FINGERS: [XY, XY, number, number][] = [
  [[60.2, -3.1], [68.4, -5], 2, 1.6], [[61, -1], [70.4, -1.4], 2, 1.6], [[60.8, 1.1], [69.2, 2], 1.95, 1.5], [[59.6, 3], [66, 5.1], 1.7, 1.3],
];

function silhouette() {
  const half: XY[] = [[5.5, 18], [5.4, 24], [7, 26.2], [11.4, 27.9], [16.4, 28], [21.4, 29.6], [21, 39], [17.2, 44.6], [16.7, 52], [15.4, 61], [14, 69], [14.7, 77], [17, 86], [18.2, 96], [18.4, 116]];
  const torso = [...half, ...half.map(mirror).reverse()].map(body);
  const face: XY[] = [[4.4, .8], [7.1, 4.4], [7.7, 9], [7.3, 14], [6.4, 18], [3.6, 22], [1.6, 23.2]];
  const head = [[0, 0] as XY, ...face, ...face.map(mirror).reverse()].map(body);
  const upper: XY[] = [[-4, -4.4], [3, -7], [9, -6.7], [15, -6], [21, -5.1], [26, -4.5], [31, -5.1], [37, -4.9], [44, -3.7], [51, -2.9], [55, -3.9], [58.5, -4.5], [61.5, -4.2]];
  const lower: XY[] = [[62.2, 0], [61, 4], [56, 4], [51, 3], [44, 4], [38, 5.1], [32, 5.2], [27, 4.7], [21, 5.8], [14, 6.9], [7, 7.6], [0, 9], [-5, 7]];
  const shapes: XY[][] = [torso, head];
  for (const flip of [(p: XY) => p, mirror]) {
    const to = (p: XY) => body(flip(arm(p)));
    shapes.push([...upper, ...lower].map(to));
    for (const [a, b, w, tip] of FINGERS) shapes.push(finger(a, b, w, tip).map(to));
    shapes.push(([[53, -2], [55.5, -5], [58, -7.4], [60.6, -9.1], [61.6, -8.8], [61.2, -7.6], [59.6, -5.8], [58.6, -3.4]] as XY[]).map(to));
    shapes.push(([[7.4, 9.4], [8.7, 9.2], [8.8, 11.4], [7.9, 14], [7, 14]] as XY[]).map(p => body(flip(p))));
  }
  return shapes.map(s => smooth(s));
}
let shapes: Path2D[];
const contour = () => shapes ??= silhouette();

const figure = () => cached("body", () => plate(960, 560, c => {
  const ink = mix(SHADE, C.ink, .55);
  for (const s of contour()) line(c, s, ink, 3);
  for (const s of contour()) fill(c, s, mix(FLESH, C.paper, .5));
  c.globalCompositeOperation = "source-atop";
  const pool = (x: number, y: number, rx: number, ry: number, colour: string, k: number, seed: number) => {
    for (const s of [1, -1]) bloom(c, ...body([x * s, y]), rx * CM, ry * CM, colour, k, seed + s);
  };
  pool(16, 66, 6, 17, SHADE, .16, 5);
  pool(9, 26, 6, 4, SHADE, .16, 12);
  pool(7, 12, 2.4, 9, SHADE, .15, 15);
  pool(9, 42, 8, 5, C.paper, .4, 21);
  pool(5, 70, 6, 14, C.paper, .35, 27);
  pool(0, 90, 9, 7, SHADE, .1, 41);
  for (const s of [1, -1]) for (const [u, v, r, colour, k] of [[8, 5, 9, SHADE, .16], [24, 4, 7, SHADE, .15], [36, 4, 9, SHADE, .15], [14, -2, 8, C.paper, .4], [36, -2, 7, C.paper, .4], [57, 1, 5, SHADE, .12]] as const) {
    const [x, y] = body(arm([u, v]));
    bloom(c, s > 0 ? x : 2 * MIDDLE - x, y, r * CM, 2.6 * CM, colour, k, 50 + u + s);
  }
  const all = new Path2D();
  all.rect(0, 0, 960, 560);
  grain(c, all, .24);
  c.globalCompositeOperation = "source-over";
  // The bones and muscles that show through, no stronger than a pencil.
  const soft = wash(ink, .5), marks: XY[][] = [
    [[1.6, 32.6], [6, 31.6], [11, 31.8], [16, 30.8]], [[5.2, 23], [3.2, 28], [1.4, 32.4]],
    [[2, 47.4], [8, 48.6], [13, 46.8], [15.8, 43]], [[15, 58], [11, 56.4], [6.6, 54.4]], [[14.6, 63.6], [10.6, 61.6], [6.4, 58.4], [2, 55.6]],
    [[8.6, 88], [6, 92], [3, 95.4]],
    [[1.9, 9.6], [3.3, 10.4], [4.9, 9.7]], [[1.6, 7.6], [3.4, 6.8], [5.3, 7.6]],
  ];
  for (const m of marks) for (const f of [(p: XY) => p, mirror]) line(c, smooth(m.map(p => body(f(p))), false), soft, 1.3);
  for (const m of [[[-.4, 9], [-.9, 13], [-1.3, 14.2], [0, 14.9], [1.3, 14.2]], [[-2.5, 17.9], [-.9, 17.5], [0, 17.8], [.9, 17.5], [2.5, 17.9]], [[-1.3, 19.3], [0, 19.6], [1.3, 19.3]], [[0, 34], [0, 48]], [[0, 58], [.2, 70]]] as XY[][]) line(c, smooth(m.map(body), false), soft, 1.3);
  for (const f of [(p: XY) => p, mirror]) for (const m of [[[4, 1], [11, 3.4], [18, 2.6], [23, .6]], [[28, 1], [34, 2.6], [42, 1.6]], [[54, -2.6], [57, 0], [58, 3.4]]] as XY[][]) line(c, smooth(m.map(p => body(f(arm(p)))), false), soft, 1.2);
}));

// ---------- the arteries ----------

interface Tree {
  /** The branches at each distance from the heart, by thickness. */
  rings: Map<number, Path2D>[];
  far: number;
}
const RING = 9, STEP = 2.7;

/** Large arteries where anatomy puts them. From those the finer ones grow towards every part not yet reached. */
function arteries(): Tree {
  const xs: number[] = [], ys: number[] = [], parent: number[] = [];
  const add = (x: number, y: number, p: number) => (xs.push(x), ys.push(y), parent.push(p), xs.length - 1);
  const root = add(...body([.4, 42.4]), -1);
  const nearest = (x: number, y: number) => {
    let best = 0, d = Infinity;
    for (let i = 0; i < xs.length; i++) {
      const e = (xs[i] - x) ** 2 + (ys[i] - y) ** 2;
      if (e < d) [best, d] = [i, e];
    }
    return best;
  };
  const trunk = (points: XY[]) => {
    const curve = (k: number): XY => {
      const i = Math.min(points.length - 2, Math.floor(k)), u = k - i;
      const [a, b, d, e] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]];
      const mixed = (j: 0 | 1) => .5 * (2 * b[j] + (d[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * u * u + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * u ** 3);
      return body([mixed(0), mixed(1)]);
    };
    let last = xs.length > 1 ? nearest(...body(points[0])) : root;
    for (let k = 0; k <= points.length - 1; k += .02) {
      const [x, y] = curve(k);
      if (Math.hypot(x - xs[last], y - ys[last]) > STEP) last = add(x, y, last);
    }
  };
  trunk([[.4, 42.4], [-.8, 38], [.6, 34.4], [3.2, 35.6], [3.4, 41], [1.8, 52], [.4, 63], [0, 78]]);
  for (const f of [(p: XY) => p, mirror]) {
    const limb = (p: XY[]) => p.map(q => f(arm(q)));
    trunk(([[0, 78], [4, 84], [8.4, 93], [9.6, 104], [9.4, 114]] as XY[]).map(f));
    trunk(([[1, 34.6], [2.6, 30], [3.1, 24], [3.8, 17], [5.2, 11], [4.6, 5]] as XY[]).map(f));
    trunk([[1, 34.8], f([6.4, 31.8]), f([12, 32.6]), ...limb([[1, 1.4], [9, 2.4], [18, 1.6], [26, .4]])]);
    trunk(([[4.4, 32.6], [3.8, 42], [4.6, 54], [5.4, 66]] as XY[]).map(f));
    trunk(([[12, 32.6], [14.6, 42], [13.8, 53], [12, 63]] as XY[]).map(f));
    trunk(([[.6, 58], [4.4, 59.4], [8.4, 58.4], [11, 60.4]] as XY[]).map(f));
    trunk(([[.3, 65], [4.6, 66.6], [8, 69.4], [10.6, 73]] as XY[]).map(f));
    trunk(([[7.4, 90.4], [10.6, 86], [12.6, 80]] as XY[]).map(f));
    trunk(limb([[26, .4], [31, -1.6], [40, -2.4], [51, -1.6], [57, -2.4], [61, -3.2], [67, -4.6]]));
    trunk(limb([[26, .4], [31, 2.2], [40, 2.6], [51, 1.4], [57, 1.6], [61, 1.2], [68, 1.8]]));
    trunk(limb([[56.5, 1.6], [59.6, 0], [62, -1.1], [69, -1.3]]));
    trunk(limb([[56.5, 1.6], [60, 3], [65, 4.7]]));
    trunk(limb([[52, -1.6], [55, -4], [60, -8]]));
  }

  const random = seeded(29), probe = document.createElement("canvas").getContext("2d")!;
  const large = xs.length;
  // Boughs first, then branches, then twigs: each round reaches for places closer together.
  for (const [places, reach, near] of [[260, 260, 20], [1000, 120, 11], [3000, 70, 6.6], [9500, 40, 3.3]]) {
    const px: number[] = [], py: number[] = [];
    while (px.length < places) {
      const x = -40 + 860 * random(), y = 10 + 560 * random();
      if (!contour().some(s => probe.isPointInPath(s, x, y))) continue;
      // The large arteries give off few twigs themselves.
      if (near < 10 && xs.slice(0, large).some((u, i) => Math.hypot(u - x, ys[i] - y) < 7)) continue;
      px.push(x);
      py.push(y);
    }
    const who = px.map((x, i) => nearest(x, py[i])), far = who.map((n, i) => Math.hypot(px[i] - xs[n], py[i] - ys[n]));
    const live = new Set(px.keys());
    for (let round = 0; round < 260 && live.size; round++) {
      const pull = new Map<number, [number, number]>();
      for (const i of live) {
        if (far[i] < near) { live.delete(i); continue; }
        if (far[i] > reach) continue;
        const n = who[i], p = pull.get(n) ?? [0, 0];
        pull.set(n, [p[0] + (px[i] - xs[n]) / far[i], p[1] + (py[i] - ys[n]) / far[i]]);
      }
      const before = xs.length;
      for (const [n, [x, y]] of pull) {
        const l = Math.hypot(x, y);
        if (l < .05) continue;
        // A branch keeps some of its parent's direction, so that it leaves in a curve.
        const q = Math.max(0, parent[n]), hx = xs[n] - xs[q], hy = ys[n] - ys[q], h = Math.hypot(hx, hy) || 1;
        const wander = .5 * (random() - .5), u = x / l + .9 * hx / h, v = y / l + .9 * hy / h, w = Math.hypot(u, v) || 1;
        add(xs[n] + STEP * (u - v * wander) / w, ys[n] + STEP * (v + u * wander) / w, n);
      }
      if (xs.length === before) break;
      for (const i of live) for (let n = before; n < xs.length; n++) {
        const d = Math.hypot(px[i] - xs[n], py[i] - ys[n]);
        if (d < far[i]) [who[i], far[i]] = [n, d];
      }
    }
  }

  const n = xs.length, leaves = new Float32Array(n), length = new Float32Array(n), heir = new Int32Array(n).fill(-1);
  const childless = new Uint8Array(n).fill(1);
  for (let i = 1; i < n; i++) childless[parent[i]] = 0;
  for (let i = n - 1; i > 0; i--) {
    leaves[i] += childless[i];
    leaves[parent[i]] += leaves[i];
    if (heir[parent[i]] < 0 || leaves[i] > leaves[heir[parent[i]]]) heir[parent[i]] = i;
  }
  for (let pass = 0; pass < 2; pass++) for (let i = 1; i < n; i++) if (heir[i] > 0) {
    xs[i] = (xs[parent[i]] + 2 * xs[i] + xs[heir[i]]) / 4;
    ys[i] = (ys[parent[i]] + 2 * ys[i] + ys[heir[i]]) / 4;
  }
  const rings: Map<number, Path2D>[] = [];
  let end = 0;
  for (let i = 1; i < n; i++) {
    const p = parent[i];
    length[i] = length[p] + Math.hypot(xs[i] - xs[p], ys[i] - ys[p]);
    end = Math.max(end, length[i]);
    // Murray's law: the cube of a vessel's width is the sum of its branches' cubes.
    const width = Math.round(4 * Math.min(8.5, .7 * leaves[i] ** (1 / 2.75))) / 4;
    const ring = rings[Math.floor(length[i] / RING)] ??= new Map();
    let path = ring.get(width);
    if (!path) ring.set(width, path = new Path2D());
    path.moveTo(xs[p], ys[p]);
    path.lineTo(xs[i], ys[i]);
  }
  return { rings, far: end };
}
let tree: Tree;

function branches(c: Pen, from: number, to: number, ink: (width: number) => string, wider = 0) {
  tree.rings.slice(Math.max(0, Math.floor(from / RING)), Math.ceil(to / RING)).forEach(ring => ring?.forEach((path, width) => line(c, path, ink(width), width + wider)));
}
const artery = (width: number) => mix(mix(C.selfish, C.paper, .14), mix(C.selfish, C.ink, .28), clamp(width / 5));

/** One beat of the heart: 1 when it is squeezed tightest. */
export const beat = (phase: number) => {
  const p = phase - Math.floor(phase);
  return Math.sin(Math.PI * clamp(p / .34)) ** 2;
};

/** The body, its arteries as far as `reach` of the way to the finest, and the pulse running out along them. */
export function person(c: Pen, reach: number, phase: number) {
  tree ??= arteries();
  c.drawImage(figure(), 0, 0, 960, 560);
  if (reach >= 1) c.drawImage(cached("arteries", () => plate(960, 560, p => branches(p, 0, tree.far + RING, artery))), 0, 0, 960, 560);
  else branches(c, 0, reach * (tree.far + RING), artery);
  const front = (phase - Math.floor(phase)) * 760;
  for (const [back, k] of [[70, .3], [46, .5], [22, .9]]) faded(c, k * ease(reach, .5, .5), () => {
    if (front > back) branches(c, front - back - 24, Math.min(front - back, reach * tree.far), () => mix("#f06a4a", C.paper, .12), .5);
  });
  const squeeze = 1 - .1 * beat(phase);
  c.save();
  c.translate(...HEART);
  c.scale(.74 * squeeze, .74 * (1.02 * squeeze));
  c.drawImage(heart(), -70, -90, 140, 170);
  c.restore();
}

const heart = () => cached("heart", () => plate(140, 170, c => {
  c.translate(70, 90);
  const ink = mix(C.selfish, C.ink, .68), red = mix(C.selfish, "#d8705a", .3), dusk = mix(C.selfish, C.machine, .5);
  const tube = (d: string, w: number, colour: string) => {
    line(c, d, ink, w + 3);
    line(c, d, mix(colour, C.paper, .12), w);
    c.save();
    c.translate(-w * .18, -w * .05);
    line(c, d, wash(C.paper, .28), w * .28);
    c.restore();
  };
  tube("M-33 -66C-34 -46 -33 -34 -32 -18", 12, dusk);
  tube("M4 -24C2 -44 12 -52 38 -54", 14, dusk);
  tube("M-6 -22C-16 -52 -6 -72 10 -72C26 -71 30 -58 31 -46", 15, red);
  const right = new Path2D("M-30 -28C-49 -20 -50 8 -36 20C-26 22 -20 4 -20 -22Z"), left = new Path2D("M20 -32C34 -42 46 -30 42 -14C36 -8 24 -14 20 -32Z");
  const main = new Path2D("M-28 -25C-42 -4 -39 18 -24 32C-8 46 12 58 31 61C43 50 47 24 42 -1C38 -19 26 -30 8 -31C-5 -34 -19 -34 -28 -25Z");
  for (const [p, colour] of [[right, mix(red, dusk, .4)], [left, mix(red, dusk, .25)], [main, red]] as const) {
    fill(c, p, colour);
    c.save();
    c.clip(p);
    bloom(c, -20, 30, 34, 26, mix(C.selfish, C.ink, .5), .5, 7);
    bloom(c, 30, 40, 17, 36, mix(C.selfish, C.ink, .4), .4, 9);
    bloom(c, -8, -10, 18, 14, C.paper, .4, 13);
    bloom(c, 16, 14, 9, 20, C.paper, .22, 17);
    c.restore();
    grain(c, p, .7);
    line(c, p, ink, 2);
  }
  // Fat and the heart's own arteries in the groove between its chambers.
  line(c, "M8 -29C20 -8 22 24 31 55", wash(C.energy, .45), 5);
  for (const [d, w] of [["M8 -29C20 -8 22 24 31 55", 2.4], ["M18 -4C26 4 34 6 40 14", 1.6], ["M21 14C28 22 34 26 41 32", 1.4], ["M17 0C6 8 0 14 -6 26", 1.5], ["M22 26C14 32 8 36 4 44", 1.3], ["M-24 -24C-14 -14 -34 6 -24 28", 1.8], ["M-29 4C-20 8 -16 14 -14 22", 1.2]] as const) line(c, d, mix(C.selfish, C.ink, .55), w);
}));
