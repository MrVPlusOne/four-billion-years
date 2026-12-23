// Water as dancers with three hands: the two-dimensional “Mercedes-Benz” model of
// water (Ben-Naim; Silverstein, Haymet & Dill 1998), run as Langevin dynamics.
// Lengths are in hydrogen bonds, energies in hydrogen-bond strengths. An oil
// molecule takes up room and has no hands. It is faintly sticky to other oil, at
// one kT, as any two molecules are. Left alone at this size, seven gather by themselves.

/** The box, which wraps around. The frame shows its middle 24 × 13.5. */
export const BOX = [26, 15.5] as const;
/** Distance at which oil and water sit against each other, and oil and oil. */
export const TOUCH = 1.35;
const DT = .018, HEAT = .16, DRAG = 1.1, SPIN = .07;
const BOND = .085, CORE = .7, STICK = .1, SLICK = .2, OILY = 1.75;

export interface Dance {
  /** Oil molecules come first in every list, then the waters. */
  oils: number;
  n: number;
  x: Float64Array;
  y: Float64Array;
  /** Which way a water's first arm points. */
  a: Float64Array;
  vx: Float64Array;
  vy: Float64Array;
  va: Float64Array;
  fx: Float64Array;
  fy: Float64Array;
  fa: Float64Array;
  /** Unit vectors along each water's three arms. */
  arms: Float64Array;
  /** How much of its full size each oil has: 0 before it lands. */
  size: Float64Array;
  /** Pairs near enough to matter, renewed when anybody has moved far. */
  near: Int32Array;
  pairs: number;
  /** Where everybody was when `near` was made. */
  ox: Float64Array;
  oy: Float64Array;
}

// Browsers disagree about the last digit of Math.exp and Math.cos, and after a few
// seconds of collisions that digit decides where everybody is. These don't.
/** e to the power -x, near enough, from plain multiplication. */
function decay(x: number) {
  let k = Math.max(0, 1 - x / 1024);
  for (let i = 0; i < 10; i++) k *= k;
  return k;
}
/** Sine of an angle between a quarter turn back and a quarter turn on. */
const arc = (x: number) => {
  const q = x * x;
  return x * (1 - q / 6 * (1 - q / 20 * (1 - q / 42 * (1 - q / 72 * (1 - q / 110)))));
};
const sine = (x: number) => {
  const half = Math.floor(x / Math.PI + .5), rest = arc(x - half * Math.PI);
  return half % 2 ? -rest : rest;
};

const len = (x: number, y: number) => Math.sqrt(x * x + y * y);
const wrap = (d: number, l: number) => d > l / 2 ? d - l : d < -l / 2 ? d + l : d;
/** The way from i to j, the short way round. */
export const apart = (s: Dance, i: number, j: number): [number, number] =>
  [wrap(s.x[j] - s.x[i], BOX[0]), wrap(s.y[j] - s.y[i], BOX[1])];

/** `waters` molecules and the oils among them, jostled until they have forgotten the grid they started on. */
export function dance(oils: [number, number][], waters: number, size: number, random: () => number, settle = 3000): Dance {
  const n = oils.length + waters, list = () => new Float64Array(n);
  const s: Dance = { oils: oils.length, n, x: list(), y: list(), a: list(), vx: list(), vy: list(), va: list(), fx: list(), fy: list(), fa: list(), arms: new Float64Array(6 * n),
    size: new Float64Array(oils.length).fill(size), near: new Int32Array(n * 40), pairs: 0, ox: list().fill(99), oy: list() };
  oils.forEach(([x, y], i) => { s.x[i] = x; s.y[i] = y; });
  const spots: [number, number][] = [];
  const cols = Math.ceil(Math.sqrt(waters * 1.12 * BOX[0] / BOX[1])), rows = Math.ceil(waters * 1.12 / cols);
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) spots.push([(q + (r % 2) / 2 + .25) / cols * BOX[0] - BOX[0] / 2, (r + .5) / rows * BOX[1] - BOX[1] / 2]);
  // Leave out the places nearest to oil.
  const clear = ([x, y]: [number, number]) => size ? Math.min(...oils.map(([u, v]) => len(wrap(x - u, BOX[0]), wrap(y - v, BOX[1])))) : random();
  spots.map(p => [clear(p) + .001 * random(), p] as const).sort((p, q) => q[0] - p[0]).slice(0, waters).forEach(([, [x, y]], k) => {
    s.x[oils.length + k] = x;
    s.y[oils.length + k] = y;
    s.a[oils.length + k] = random() * 7;
  });
  for (let i = 0; i < settle; i++) jostle(s, random, i => [0, 0, i < s.oils]);
  return s;
}

/** What an outside hand does to a molecule: a push, and whether an oil is held still. */
export type Hold = (i: number) => readonly [fx: number, fy: number, held: boolean];
const none = [0, 0, false] as const, free: Hold = () => none;

/** One short step of everybody's jostling. */
export function jostle(s: Dance, random: () => number, hold: Hold = free) {
  const { n, x, y, a, vx, vy, va, fx, fy, fa } = s;
  const keep = decay(DRAG * DT), kick = Math.sqrt(HEAT * (1 - keep * keep) * 3);
  for (let i = 0; i < n; i++) {
    const heavy = i < s.oils ? 3 : 1;
    const held = i < s.oils && hold(i)[2];
    if (held) { vx[i] = vy[i] = 0; continue; }
    vx[i] += fx[i] * DT / 2 / heavy;
    vy[i] += fy[i] * DT / 2 / heavy;
    vx[i] = vx[i] * keep + kick / Math.sqrt(heavy) * (2 * random() - 1);
    vy[i] = vy[i] * keep + kick / Math.sqrt(heavy) * (2 * random() - 1);
    const v = len(vx[i], vy[i]);
    if (v > 6) { vx[i] *= 6 / v; vy[i] *= 6 / v; }
    x[i] = wrap(x[i] + vx[i] * DT, BOX[0]);
    y[i] = wrap(y[i] + vy[i] * DT, BOX[1]);
    if (i < s.oils) continue;
    va[i] += fa[i] * DT / 2 / SPIN;
    va[i] = va[i] * keep + kick / Math.sqrt(SPIN) * (2 * random() - 1);
    a[i] += va[i] * DT;
  }
  forces(s);
  for (let i = 0; i < n; i++) {
    const heavy = i < s.oils ? 3 : 1;
    const [px, py] = hold(i);
    fx[i] += px;
    fy[i] += py;
    vx[i] += fx[i] * DT / 2 / heavy;
    vy[i] += fy[i] * DT / 2 / heavy;
    va[i] += fa[i] * DT / 2 / SPIN;
  }
}

const SKIN = .5;
function neighbours(s: Dance) {
  const { n, x, y, ox, oy } = s;
  let stale = false;
  for (let i = 0; i < n && !stale; i++) stale = len(wrap(x[i] - ox[i], BOX[0]), wrap(y[i] - oy[i], BOX[1])) > SKIN / 2;
  if (!stale) return;
  ox.set(x);
  oy.set(y);
  s.pairs = 0;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const dx = wrap(x[j] - x[i], BOX[0]), dy = wrap(y[j] - y[i], BOX[1]);
    const reach = (j < s.oils ? 3.2 : i < s.oils ? 2.6 : 1.75) + SKIN;
    if (dx * dx + dy * dy < reach * reach) {
      s.near[2 * s.pairs] = i;
      s.near[2 * s.pairs++ + 1] = j;
    }
  }
}

function forces(s: Dance) {
  neighbours(s);
  const { x, y, a, fx, fy, fa, near } = s;
  fx.fill(0);
  fy.fill(0);
  fa.fill(0);
  const w = 1 / (BOND * BOND), arms = s.arms;
  for (let i = s.oils; i < s.n; i++) {
    const p = sine(a[i] + Math.PI / 2), q = sine(a[i]), h = Math.sqrt(3) / 2;
    arms[6 * i] = p;
    arms[6 * i + 1] = q;
    arms[6 * i + 2] = -p / 2 - h * q;
    arms[6 * i + 3] = h * p - q / 2;
    arms[6 * i + 4] = -p / 2 + h * q;
    arms[6 * i + 5] = -h * p - q / 2;
  }
  for (let k = 0; k < s.pairs; k++) {
    const i = near[2 * k], j = near[2 * k + 1];
    const dx = wrap(x[j] - x[i], BOX[0]), dy = wrap(y[j] - y[i], BOX[1]);
    const square = dx * dx + dy * dy;
    if (i >= s.oils && square > 3.07) continue;
    const r = Math.max(.25, Math.sqrt(square)), ux = dx / r, uy = dy / r;
    let sigma = CORE;
    if (i < s.oils) sigma = j < s.oils ? OILY * Math.max(s.size[i], s.size[j]) : (CORE + OILY) / 2 * s.size[i];
    let push = 0, side = 0;
    // Oil and water only bump. Everything else is also a little sticky.
    if (r < (i < s.oils && j >= s.oils ? 1.1225 : 2.5) * sigma) {
      const q = Math.max(r / sigma, .8), q3 = 1 / (q * q * q), q6 = q3 * q3;
      push = 24 * (j < s.oils ? SLICK : STICK) * (2 * q6 * q6 - q6) / (q * sigma);
    }
    if (i >= s.oils && r > .66 && r < 1.34) {
      // Cosine and sine of the angle by which the best arm of each misses the other.
      let ci = -1, si = 0, cj = -1, sj = 0;
      for (let arm = 0; arm < 3; arm++) {
        const pi = arms[6 * i + 2 * arm], qi = arms[6 * i + 2 * arm + 1], pj = arms[6 * j + 2 * arm], qj = arms[6 * j + 2 * arm + 1];
        const di = pi * ux + qi * uy, dj = -pj * ux - qj * uy;
        if (di > ci) { ci = di; si = qi * ux - pi * uy; }
        if (dj > cj) { cj = dj; sj = pj * uy - qj * ux; }
      }
      ci--;
      cj--;
      const e = ((r - 1) * (r - 1) + ci * ci + cj * cj) * w / 2;
      if (e < 12) {
        // The bond's energy is -g. Pull towards its length and turn both arms onto the line.
        const g = decay(e), ti = g * ci * w * si, tj = g * cj * w * sj;
        push -= g * (r - 1) * w;
        fa[i] += ti;
        fa[j] += tj;
        side = -(ti + tj) / r;
      }
    }
    const gx = push * ux - side * uy, gy = push * uy + side * ux;
    fx[j] += gx;
    fy[j] += gy;
    fx[i] -= gx;
    fy[i] -= gy;
  }
}

/** The waters touching any oil. */
export function touching(s: Dance, within = TOUCH * 1.15) {
  const out: number[] = [];
  for (let j = s.oils; j < s.n; j++) for (let i = 0; i < s.oils; i++) {
    const [dx, dy] = apart(s, i, j);
    if (len(dx, dy) < within) { out.push(j); break; }
  }
  return out;
}

/** One lump of seven, each oil in the place nearest to where this shot scatters it. */
export const LUMP: [number, number][] = [[0, 0], [-1.83, -0.57], [-1.41, 1.3], [-0.43, -1.87], [0.43, 1.87], [1.41, -1.3], [1.83, 0.57]];

/** Lumps that seven oils had gathered into, in long runs from many starts, each left alone for half a million steps first. */
export const LUMPS: [number, number][][] = [
  [[-.1, -1.2], [.6, 1.0], [2.8, .9], [1.6, -.7], [-1.1, .4], [-2.5, -.7], [-2.8, 1.2]],
  [[1.7, -1.2], [-1.8, 3.1], [-1.3, -1.1], [.4, .1], [-.2, -2.5], [1.8, -3.1], [-1.3, 1.1]],
  [[2.6, -1.0], [.7, -.1], [2.2, 1.1], [.6, 2.1], [.6, -2.1], [-2.6, 1.5], [-.9, .7]],
  [[-2.0, -2.6], [-.6, .8], [-2.4, -.1], [1.0, -.1], [-.6, -1.1], [2.4, 2.6], [.8, 1.8]],
  [[2.6, 1.4], [2.9, -.4], [-2.9, 1.9], [-1.3, .8], [.5, .9], [.6, -.9], [2.2, -1.9]],
  [[.2, .9], [-.1, -1.5], [-1.7, 1.2], [-1.7, -.6], [1.7, -.2], [-.6, 2.8], [-1.4, -2.8]],
  [[-.8, 1.2], [-1.1, -.7], [1.0, -.5], [2.8, .5], [2.6, -1.5], [-2.8, -1.1], [1.1, 1.5]],
];
