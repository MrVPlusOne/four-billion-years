// The inside of a cell as a crowd of rigid molecules in real Brownian motion.
// They push each other when they touch and nothing else. Two of them, the seeker
// and its partner, fit together, and the run is worked out in both directions from
// the moment they do: thermal motion looks and behaves the same with time reversed,
// so playing "they come apart" backwards is an honest way to see "they meet", and
// it puts that meeting on the exact word. Only + - * / and sqrt move the crowd, so
// every browser gets the same run.

export type Point = [x: number, y: number];
/** The solid parts of a molecule, in its own frame. */
export type Lobe = [x: number, y: number, r: number];

export interface Species {
  lobes: Lobe[];
  /** The painted edge. */
  outline: Point[];
  /** A round opening right through it, as the ring has. */
  hole?: Lobe;
  area: number;
  /** Radius of the disc that would drift as fast. */
  size: number;
  /** Nothing of it lies further from its middle than this. */
  reach: number;
}

/** The box repeats in both directions, so the crowd has no edge. */
export const BOX: Point = [1500, 1040];
/** Frames kept for each second. */
export const FRAMES = 60;
const SUBSTEPS = 8, DT = 1 / FRAMES / SUBSTEPS;
/** How far a molecule of size 50 spreads, in units² per second, and how long it keeps a direction. */
const SPREAD = 2300, KEEPS = .17;
const STIFF = 4, STIFF_RIM = 1.1;

// ---------- arithmetic that is the same everywhere ----------

const PI = 3.141592653589793;
export function sine(a: number) {
  a -= 2 * PI * Math.floor(a / (2 * PI) + .5);
  if (a > PI / 2) a = PI - a;
  if (a < -PI / 2) a = -PI - a;
  const q = a * a;
  return a * (1 - q / 6 * (1 - q / 20 * (1 - q / 42 * (1 - q / 72 * (1 - q / 110 * (1 - q / 156))))));
}
export const cosine = (a: number) => sine(a + PI / 2);

function dice(seed: number) {
  let s = seed * 7919 % 2147483647;
  const next = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 9; i++) next();
  return next;
}
/** Close enough to a bell curve, spread 1. */
const kick = (r: () => number) => (r() + r() + r() + r() - 2) * 1.7320508;

/** The shortest way round the repeating box. */
export const wrap = (d: number, size: number) => d - size * Math.round(d / size);

// ---------- the molecules ----------

const areaOf = (p: Point[]) => {
  let a = 0;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += p[j][0] * p[i][1] - p[i][0] * p[j][1];
  return a / 2;
};

/** One skin around all lobes, with the creases between them filled in, seen from the point it spreads out from. */
function skin(lobes: Lobe[]): Point[] {
  const soft = 5, far = 400;
  return Array.from({ length: 180 }, (_, i) => {
    const ux = cosine(i * PI / 90), uy = sine(i * PI / 90);
    // Walk in from outside until the nearest surface is reached.
    let d = far;
    for (let n = 0; n < 200; n++) {
      let gap = 1e9;
      for (const [x, y, r] of lobes) {
        const px = ux * d - x, py = uy * d - y, g = Math.sqrt(px * px + py * py) - r;
        const h = Math.max(soft - Math.abs(gap - g), 0) / soft;
        gap = Math.min(gap, g) - h * h * soft / 4;
      }
      if (gap < .05 || d <= 0) break;
      d -= gap * .9;
    }
    return [ux * d, uy * d];
  });
}

function measure(lobes: Lobe[], outline: Point[], hole?: Lobe): Species {
  const area = areaOf(outline) - (hole ? PI * hole[2] * hole[2] : 0);
  let reach = 0;
  for (const [x, y, r] of lobes) reach = Math.max(reach, Math.sqrt(x * x + y * y) + r);
  return { lobes, outline, hole, area, reach, size: (Math.sqrt(area / PI) + reach) / 2 };
}
/** A few large lobes, each with two or three smaller folds standing out of it. */
const lumps = (large: Lobe[], hole?: Lobe) => {
  const random = dice(large.length * 31 + Math.round(large[0][2] * 7 + large[0][0]));
  const lobes = large.flatMap(([x, y, r]): Lobe[] => {
    const turn = 2 * PI * random();
    return [[x, y, r * .97], ...r < 14 ? [] : around(r > 20 ? 3 : 2, r * .72, r * .43, turn).map(([p, q, w]): Lobe => [x + p, y + q, w * (.85 + .3 * random())])];
  }).filter(([x, y, r]) => !hole || (x - hole[0]) ** 2 + (y - hole[1]) ** 2 > (r + hole[2] - 2) ** 2);
  return measure(lobes, skin(lobes), hole);
};
const around = (n: number, d: number, r: number, turn = 0): Lobe[] =>
  Array.from({ length: n }, (_, i) => [d * cosine(turn + 2 * PI * i / n), d * sine(turn + 2 * PI * i / n), r]);

/** Round the corners off a drawn outline. */
function smooth(p: Point[], times: number): Point[] {
  for (; times > 0; times--) p = p.flatMap(([x, y], i) => {
    const [u, v] = p[(i + 1) % p.length];
    return [[.75 * x + .25 * u, .75 * y + .25 * v], [.25 * x + .75 * u, .25 * y + .75 * v]] as Point[];
  });
  return p;
}

/** Solid all along a drawn edge, with a little slack so that a knob can move in its notch. */
function rimmed(outline: Point[]): Species {
  const r = 4, slack = .8, lobes: Lobe[] = [];
  let left = 0;
  for (let i = 0; i < outline.length; i++) {
    const [x, y] = outline[i], [u, v] = outline[(i + 1) % outline.length];
    const l = Math.sqrt((u - x) ** 2 + (v - y) ** 2);
    if (l < 1e-6) continue;
    const nx = -(v - y) / l, ny = (u - x) / l;
    for (; left < l; left += 5) lobes.push([x + (u - x) * left / l + nx * (r + slack), y + (v - y) * left / l + ny * (r + slack), r]);
    left -= l;
  }
  return measure(lobes, outline);
}

/** Where the two of them touch, in the seeker's frame, from top to bottom: a slot above the middle, one side steeper. */
const SEAM: Point[] = [[45, -39], [49, -31], [45, -27], [21, -26], [12, -22], [10, -4], [17, 2], [43, 6], [49, 10], [50, 20], [45, 33]];
/** The partner's middle when it is home, in the seeker's frame. */
const HOME: Point = [88, -2];
const back: Point[] = [[38, 46], [32, 58], [12, 65], [-8, 56], [-28, 53], [-47, 38], [-51, 18], [-43, 1], [-54, -17], [-49, -40], [-28, -48], [-14, -63], [10, -67], [32, -58], [40, -46]];
const front: Point[] = [[50, 42], [58, 54], [80, 60], [101, 53], [109, 37], [128, 25], [134, 4], [122, -13], [116, -30], [113, -49], [92, -62], [68, -58], [52, -45]];
export const SEEKER = 0, PARTNER = 1;

const seeker = rimmed(smooth([...SEAM, ...back], 2));
const partner = rimmed(smooth([...SEAM, ...front].reverse().map(([x, y]) => [x - HOME[0], y - HOME[1]] as Point), 2));

export const KINDS: Species[] = [
  seeker,
  partner,
  // Two halves side by side.
  lumps([[-21, -5, 24], [19, 6, 27], [4, -14, 17], [-6, 18, 15]]),
  // Four in a clump, no two alike.
  lumps([[-20, -15, 23], [17, -22, 19], [-13, 23, 19], [22, 14, 25], [0, 0, 16]]),
  // Three around a corner.
  lumps([[23, 5, 21], [-17, 18, 24], [-9, -22, 18], [0, 0, 16]]),
  // A small round one.
  lumps([[-4, 2, 20], [8, -6, 16], [6, 9, 15]]),
  // A knob too wide for the slot.
  lumps([[-14, 0, 29], [-20, 18, 20], [4, -10, 20], [30, 1, 14], [42, 3, 17]]),
  // A thin finger.
  lumps([[-19, 6, 25], [-14, -16, 21], [6, 5, 17], [21, 3, 10], [32, 1, 8.5], [42, -3, 8]]),
  // Bent like an elbow.
  lumps([[0, 0, 15], [17, -3, 12], [32, -3, 13], [46, -6, 13.5], [-3, 18, 13], [-2, 34, 12], [-6, 48, 14]]),
  // A ring of seven.
  lumps(around(7, 39, 19.5), [0, 0, 17]),
  // Two weights on a bar.
  lumps([[-35, 2, 20], [-26, 12, 16], [-12, 2, 9.5], [0, 0, 9], [12, -2, 9.5], [31, 2, 21], [38, -11, 15]]),
  // A great barrel.
  lumps([-60, -20, 20, 60].flatMap((y, i) => [-31, 0, 31].map(x => [x * (i % 3 ? 1.08 : .92), y, 23.5] as Lobe))),
  // A pair of jaws.
  lumps([[-18, 2, 26], [-4, -23, 18], [14, -31, 14], [30, -28, 11], [-6, 24, 20], [15, 30, 15], [27, 27, 12]]),
];
/** How many of each are in the box. */
const CAST = [1, 1, 15, 10, 12, 20, 9, 9, 9, 5, 9, 2, 9];
export const CAST_KINDS = CAST.flatMap((n, kind) => Array<number>(n).fill(kind));
export const COUNT = CAST_KINDS.length;
/** The share of the space that is taken. In a thin slice, the share of the area is the share of the volume. */
export const FULLNESS = CAST_KINDS.reduce((sum, k) => sum + KINDS[k].area, 0) / BOX[0] / BOX[1];

// ---------- the run ----------

/** One that touches the seeker, and where, in the seeker's frame. */
export interface Touch { frame: number; who: number; x: number; y: number }

export interface Run {
  /** x, y and turn of each molecule in each frame. */
  poses: Float32Array;
  /** The frame in which the two click together. */
  click: number;
  frames: number;
  touches: Touch[];
}

interface Bodies {
  n: number;
  lobes: Lobe[][];
  reach: number[];
  size: number[];
  x: Float64Array; y: Float64Array; a: Float64Array;
  u: Float64Array; v: Float64Array; w: Float64Array;
}

const placed = (lobes: Lobe[], x: number, y: number, a: number): Lobe[] => {
  const s = sine(a), k = cosine(a);
  return lobes.map(([p, q, r]) => [x + k * p - s * q, y + s * p + k * q, r]);
};
/** The two as one body, about a middle between them. */
const MIDDLE: Point = [HOME[0] / 2, HOME[1] / 2];
const both: Lobe[] = [...seeker.lobes.map(([x, y, r]) => [x - MIDDLE[0], y - MIDDLE[1], r] as Lobe), ...partner.lobes.map(([x, y, r]) => [x + MIDDLE[0], y + MIDDLE[1], r] as Lobe)];
const joined = measure(both, seeker.outline);
const JOINED = 72;

/** Everybody somewhere, nobody inside another, the two already together. Body 0 is the pair; the rest follow in order from PARTNER + 1. */
function scatter(random: () => number): Bodies {
  const kinds = CAST_KINDS.slice(2), n = kinds.length + 1;
  const b: Bodies = {
    n, lobes: [both, ...kinds.map(k => KINDS[k].lobes)], reach: [joined.reach, ...kinds.map(k => KINDS[k].reach)], size: [JOINED, ...kinds.map(k => KINDS[k].size)],
    x: new Float64Array(n), y: new Float64Array(n), a: new Float64Array(n), u: new Float64Array(n), v: new Float64Array(n), w: new Float64Array(n),
  };
  const done: { i: number; at: Lobe[] }[] = [];
  const order = [0, ...Array.from({ length: n - 1 }, (_, i) => i + 1).sort((i, j) => b.reach[j] - b.reach[i] || i - j)];
  for (const i of order) for (let tries = 0; ; tries++) {
    if (tries > 20000) throw new Error("the box is too full");
    const x = i ? random() * BOX[0] : 0, y = i ? random() * BOX[1] : 0, a = random() * 2 * PI;
    const at = placed(b.lobes[i], x, y, a);
    const free = done.every(o => {
      const dx = wrap(b.x[o.i] - x, BOX[0]), dy = wrap(b.y[o.i] - y, BOX[1]), far = b.reach[i] + b.reach[o.i];
      if (dx * dx + dy * dy > far * far) return true;
      return at.every(([p, q, r]) => o.at.every(([g, h, s]) => {
        const ex = wrap(g - p, BOX[0]), ey = wrap(h - q, BOX[1]);
        return ex * ex + ey * ey > (r + s + 1) ** 2;
      }));
    });
    if (!free) continue;
    [b.x[i], b.y[i], b.a[i]] = [x, y, a];
    done.push({ i, at });
    break;
  }
  for (let i = 0; i < n; i++) {
    const still = Math.sqrt(SPREAD * 50 / b.size[i] / KEEPS);
    b.u[i] = still * kick(random);
    b.v[i] = still * kick(random);
    b.w[i] = still * .87 / b.size[i] * kick(random);
  }
  return b;
}

/** Give each body its lobes as flat numbers, once. */
const flat = (lobes: Lobe[][]) => lobes.map(l => Float64Array.from(l.flat()));

/** Move everybody on. `touching` hears of each contact with body 0. */
function mover(b: Bodies, random: () => number, touching?: (who: number, x: number, y: number) => void) {
  const { n, x, y, a, u, v, w } = b, own = flat(b.lobes), now = own.map(l => l.slice());
  const fx = new Float64Array(n), fy = new Float64Array(n), spin = new Float64Array(n);
  const lag = 1 - DT / KEEPS;
  // Energy is counted in units of the heat that shakes them.
  const mass = b.size.map(r => KEEPS * r / 50 / SPREAD), heavy = b.size.map((r, i) => mass[i] * r * r / .75);
  const jolt = mass.map(k => Math.sqrt((1 - lag * lag) / k)), twist = heavy.map(k => Math.sqrt((1 - lag * lag) / k));
  const thin = b.lobes.map(l => l.length > 30);
  let pairs: number[] = [], age = 0;
  return () => {
    if (age-- <= 0) {
      age = 11;
      pairs = [];
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const dx = wrap(x[j] - x[i], BOX[0]), dy = wrap(y[j] - y[i], BOX[1]), far = b.reach[i] + b.reach[j] + 22;
        if (dx * dx + dy * dy < far * far) pairs.push(i, j);
      }
    }
    for (let i = 0; i < n; i++) {
      const s = sine(a[i]), k = cosine(a[i]), from = own[i], to = now[i];
      for (let q = 0; q < from.length; q += 3) {
        to[q] = k * from[q] - s * from[q + 1];
        to[q + 1] = s * from[q] + k * from[q + 1];
      }
      fx[i] = fy[i] = spin[i] = 0;
    }
    for (let p = 0; p < pairs.length; p += 2) {
      const i = pairs[p], j = pairs[p + 1];
      const dx = wrap(x[j] - x[i], BOX[0]), dy = wrap(y[j] - y[i], BOX[1]), far = b.reach[i] + b.reach[j];
      if (dx * dx + dy * dy > far * far) continue;
      const li = now[i], lj = now[j], hard = thin[i] || thin[j] ? STIFF_RIM : STIFF;
      const ri = b.reach[i];
      let mx = 0, my = 0, hits = 0;
      for (let h = 0; h < lj.length; h += 3) {
        const gx = dx + lj[h], gy = dy + lj[h + 1], gr = lj[h + 2];
        if (gx * gx + gy * gy > (ri + gr) ** 2) continue;
        for (let g = 0; g < li.length; g += 3) {
          const ex = gx - li[g], ey = gy - li[g + 1], r = gr + li[g + 2], d2 = ex * ex + ey * ey;
          if (d2 >= r * r) continue;
          const d = Math.sqrt(d2) || 1e-9, push = hard * (r - d) / d, px = push * ex, py = push * ey;
          const cx = li[g] + ex * li[g + 2] / r, cy = li[g + 1] + ey * li[g + 2] / r;
          fx[i] -= px; fy[i] -= py; spin[i] -= cx * py - cy * px;
          fx[j] += px; fy[j] += py; spin[j] += (cx - dx) * py - (cy - dy) * px;
          mx += cx; my += cy; hits++;
        }
      }
      if (hits && i === 0) touching?.(j, mx / hits, my / hits);
    }
    for (let i = 0; i < n; i++) {
      u[i] = u[i] * lag + fx[i] / mass[i] * DT + jolt[i] * kick(random);
      v[i] = v[i] * lag + fy[i] / mass[i] * DT + jolt[i] * kick(random);
      w[i] = w[i] * lag + spin[i] / heavy[i] * DT + twist[i] * kick(random);
      x[i] += u[i] * DT;
      y[i] += v[i] * DT;
      a[i] += w[i] * DT;
    }
  };
}

/** The pair let go: the same crowd, with the two as bodies of their own. */
function apart(b: Bodies): Bodies {
  const s = sine(b.a[0]), k = cosine(b.a[0]);
  const part = (sign: number) => {
    const ox = sign * (k * MIDDLE[0] - s * MIDDLE[1]), oy = sign * (s * MIDDLE[0] + k * MIDDLE[1]);
    return [b.x[0] + ox, b.y[0] + oy, b.a[0], b.u[0] - b.w[0] * oy, b.v[0] + b.w[0] * ox, b.w[0]];
  };
  const two = [part(-1), part(1)];
  const list = (q: number, all: Float64Array) => Float64Array.from([two[0][q], two[1][q], ...all.slice(1)]);
  return {
    n: b.n + 1, lobes: [seeker.lobes, partner.lobes, ...b.lobes.slice(1)], reach: [seeker.reach, partner.reach, ...b.reach.slice(1)], size: [seeker.size, partner.size, ...b.size.slice(1)],
    x: list(0, b.x), y: list(1, b.y), a: list(2, b.a), u: list(3, b.u), v: list(4, b.v), w: list(5, b.w),
  };
}

/** `seed` picks the crowd and how the two come to meet, `onward` what happens after. `before` and `after` are the seconds on each side of the click. */
export function crowdRun(seed: number, onward: number, before: number, after: number): Run {
  const random = dice(seed), click = Math.round(before * FRAMES), frames = click + Math.round(after * FRAMES) + 1;
  const poses = new Float32Array(frames * COUNT * 3), touches: Touch[] = [];
  const run: Run = { poses, click, frames, touches };
  const b = scatter(random), settle = mover(b, random);
  for (let i = 0; i < 1.5 / DT; i++) settle();

  const past = apart(b);
  for (const speed of [past.u, past.v, past.w]) for (let i = 0; i < past.n; i++) speed[i] = -speed[i];
  const keep = (f: number, s: Bodies) => {
    for (let i = 0; i < COUNT; i++) {
      const o = 3 * (f * COUNT + i);
      [poses[o], poses[o + 1], poses[o + 2]] = [s.x[i], s.y[i], s.a[i]];
    }
  };
  let frame = click, heard = new Set<number>();
  const undo = mover(past, dice(seed + 500000), (who, x, y) => {
    if (heard.has(who)) return;
    heard.add(who);
    const s = sine(past.a[0]), k = cosine(past.a[0]);
    touches.push({ frame, who, x: k * x + s * y, y: k * y - s * x });
  });
  keep(click, past);
  for (frame = click - 1; frame >= 0; frame--) {
    heard = new Set();
    for (let i = 0; i < SUBSTEPS; i++) undo();
    keep(frame, past);
  }
  const carry = mover(b, dice(onward));
  for (let f = click + 1; f < frames; f++) {
    for (let i = 0; i < SUBSTEPS; i++) carry();
    keep(f, apart(b));
  }
  touches.sort((p, q) => p.frame - q.frame);
  return run;
}
