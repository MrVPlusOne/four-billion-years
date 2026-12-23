// A fitness landscape as a real place. The ground is a height field washed with
// pigment once, then seen in perspective by walking out along every column of the
// frame. Contours, fall lines and skylines are inked over it as true lines.
import { brushRandom, type Pen } from "../../sims/illustration";
import { C, W, clamp, lerp, mix, wash } from "../kit";

export interface Point { x: number; z: number }
/** The near, lower summit and the far, higher one. */
export const NEAR: Point = { x: -1.1, z: 6 }, PEAK: Point = { x: 2.2, z: 8.8 };

/** Where the ground lies: `x` across, `z` away from us. */
const X0 = -4.7, Z0 = 2.2, SIZE = 10.4;

const smooth = (a: number, b: number, x: number) => {
  const k = clamp((x - a) / (b - a));
  return k * k * (3 - 2 * k);
};

/** Repeating noise in 0..1, prepared once and read between its points. */
const NOISE = 512;
function clouds(seed: number, cells: number[], weights: number[]) {
  const random = brushRandom(seed), out = new Float32Array(NOISE * NOISE);
  cells.forEach((n, o) => {
    const a = Float32Array.from({ length: n * n }, () => random());
    for (let j = 0; j < NOISE; j++) for (let i = 0; i < NOISE; i++) {
      const u = i * n / NOISE, v = j * n / NOISE, p = Math.floor(u), q = Math.floor(v);
      const fu = smooth(0, 1, u - p), fv = smooth(0, 1, v - q);
      const at = (p: number, q: number) => a[(p % n) + (q % n) * n];
      out[i + j * NOISE] += weights[o] * lerp(lerp(at(p, q), at(p + 1, q), fu), lerp(at(p, q + 1), at(p + 1, q + 1), fu), fv);
    }
  });
  return out;
}
const read = (a: Float32Array, u: number, v: number) => {
  u = u * NOISE + 65536; v = v * NOISE + 65536;
  const p = u | 0, q = v | 0, fu = u - p, fv = v - q, m = NOISE - 1;
  const i = p & m, i1 = p + 1 & m, j = (q & m) * NOISE, j1 = (q + 1 & m) * NOISE;
  return (a[i + j] * (1 - fu) + a[i1 + j] * fu) * (1 - fv) + (a[i + j1] * (1 - fu) + a[i1 + j1] * fu) * fv;
};
const pools = clouds(411, [4, 9, 21, 47], [.42, .28, .18, .12]);
const tooth = clouds(77, [61, 128, 256], [.4, .35, .25]);

/** One hill. Spurs only stretch its distances, so the summit stays its single top. */
function hill(dx: number, dz: number, height: number, width: number, turn: number, sharp: number, rough: number) {
  const r = Math.hypot(dx, dz), a = Math.atan2(dz, dx) + turn, k = smooth(0, 1.1 * width, r);
  const s = r / width / (1 + k * rough * (.13 * Math.sin(3 * a) + .1 * Math.sin(5 * a + 1.3) + .06 * Math.sin(9 * a + 2.1 + 1.5 * r)));
  return height * Math.exp(-(1 + sharp) / 2 * (Math.hypot(s, sharp) - sharp) ** (2 - sharp));
}

/** How many offspring a design leaves, which is how high the ground stands there. */
export const height = (x: number, z: number) =>
  .05 + .05 * read(pools, x * .11, z * .11)
  + hill(x - NEAR.x, z - NEAR.z, 1.2, .78, .5, 0, 1)
  + hill(x - PEAK.x, z - PEAK.z, 2.8, 1.02, 2.2, .14, 1.55);

const GRID = 640;
let field: Float32Array;
const sample = (x: number, z: number) => {
  const u = clamp((x - X0) / SIZE) * (GRID - 1.001), v = clamp((z - Z0) / SIZE) * (GRID - 1.001);
  const i = u | 0, j = v | 0, fu = u - i, fv = v - j, o = i + j * GRID;
  return (field[o] * (1 - fu) + field[o + 1] * fu) * (1 - fv) + (field[o + GRID] * (1 - fu) + field[o + GRID + 1] * fu) * fv;
};

type RGB = [number, number, number];
/** The parts of a colour that `mix` has made. */
const rgb = (ink: string) => (mix(ink, ink, 0).match(/\d+/g) as string[]).map(Number) as RGB;

/** The painted ground, looked straight down on, with a noise value in its fourth channel. */
const PAINT = 2048;
let paint: Uint8ClampedArray;
let shadows: Float32Array;
function prepare() {
  field = new Float32Array(GRID * GRID);
  for (let j = 0; j < GRID; j++) for (let i = 0; i < GRID; i++)
    field[i + j * GRID] = height(X0 + SIZE * i / (GRID - 1), Z0 + SIZE * j / (GRID - 1));

  // Light falls from the upper left, a little from in front.
  shadows = new Float32Array(GRID * GRID);
  const e = 2 * SIZE / (GRID - 1);
  for (let j = 1; j < GRID - 1; j++) for (let i = 1; i < GRID - 1; i++) {
    const o = i + j * GRID, dx = (field[o + 1] - field[o - 1]) / e, dz = (field[o + GRID] - field[o - GRID]) / e;
    const facing = (.7 * dx + .45 * dz + .6) / Math.hypot(dx, dz, 1) / 1.03;
    shadows[o] = .4 + .75 * (.58 - facing);
  }

  const sage = rgb(mix(mix(C.ok, C.energy, .3), C.paper, .4)), meadow = rgb(mix(mix(C.ok, C.energy, .16), C.paper, .1));
  const ochre = rgb(mix(mix(C.energy, C.proton, .3), C.paper, .3)), umber = rgb(mix(mix(C.energy, C.proton, .4), C.ink, .5));
  const forest = rgb(mix(C.ok, C.ink, .5)), deep = rgb(mix(mix(C.ok, C.membrane, .3), C.ink, .66)), bare = rgb(C.paper);
  paint = new Uint8ClampedArray(4 * PAINT * PAINT);
  const p: RGB = [0, 0, 0];
  const lay = (ink: RGB, a: number) => { for (let q = 0; q < 3; q++) p[q] += (ink[q] - p[q]) * a; };
  for (let j = 0; j < PAINT; j++) for (let i = 0; i < PAINT; i++) {
    const x = X0 + SIZE * i / PAINT, z = Z0 + SIZE * j / PAINT, h = sample(x, z);
    const gx = Math.min(GRID - 2, Math.max(1, i * GRID / PAINT | 0)), gz = Math.min(GRID - 2, Math.max(1, j * GRID / PAINT | 0));
    const n = read(pools, x * .23, z * .23), n2 = read(pools, x * .61 + .3, z * .61), n3 = read(tooth, x * .2, z * .2);
    const shade = shadows[gx + gz * GRID] + .3 * (n - .5) + .16 * (n2 - .5);
    const high = h + .5 * (n2 - .5) + .25 * (n - .5);
    p[0] = bare[0]; p[1] = bare[1]; p[2] = bare[2];
    lay(sage, .85);
    lay(meadow, .9 * smooth(.1, .6, high) * (.5 + n));
    lay(ochre, .8 * smooth(.62, 1.5, high));
    lay(umber, .62 * smooth(1.05, 2.3, high));
    // Shadow in three transparent passes, each drying with a darker rim.
    for (const [edge, ink, a] of [[.47, forest, .36], [.62, forest, .42], [.76, deep, .5]] as const) {
      const over = shade - edge;
      lay(ink, a * smooth(0, .07, over) + .2 * a * Math.exp(-(((over - .03) / .025) ** 2)));
    }
    // Bare paper on the side that faces the light.
    lay(bare, .42 * smooth(.38, .12, shade));
    lay(forest, .3 * smooth(.62, .8, n3) * smooth(.3, .6, shade));
    const o = 4 * (i + j * PAINT);
    paint[o] = p[0]; paint[o + 1] = p[1]; paint[o + 2] = p[2]; paint[o + 3] = 255 * n;
  }
}

/** Lines on the ground, each a run of x, z and height. */
type Lines = Float32Array[];
const contours: Lines[] = [[], []];
const falls: Lines = [], squares: Lines = [];
function engrave() {
  // Contours by marching squares. Every fourth is an index line.
  const n = 260, step = SIZE / n, gap = .115;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = X0 + i * step, z = Z0 + j * step;
    const q = [sample(x, z), sample(x + step, z), sample(x + step, z + step), sample(x, z + step)];
    const lo = Math.ceil(Math.min(...q) / gap), hi = Math.floor(Math.max(...q) / gap);
    for (let level = Math.max(2, lo); level <= hi; level++) {
      const at = level * gap, ends: number[] = [];
      for (let s = 0; s < 4; s++) {
        const a = q[s], b = q[(s + 1) % 4];
        if (a < at === b < at) continue;
        const k = (at - a) / (b - a), [ux, uz] = [[k, 0], [1, k], [1 - k, 1], [0, 1 - k]][s];
        ends.push(x + ux * step, z + uz * step, at);
      }
      if (ends.length === 6) contours[level % 4 ? 0 : 1].push(Float32Array.from(ends));
    }
  }
  // Pen strokes that run the way water would, gathered on the shaded slopes.
  const random = brushRandom(903);
  for (let tries = 0; tries < 9000; tries++) {
    let x = X0 + SIZE * random(), z = Z0 + SIZE * random();
    const i = (x - X0) / SIZE * GRID | 0, j = (z - Z0) / SIZE * GRID | 0;
    const luck = random(), long = 4 + 9 * random();
    if (shadows[i + j * GRID] < .5 + .3 * luck || sample(x, z) < .22) continue;
    const run: number[] = [];
    for (let k = 0; k < long; k++) {
      run.push(x, z, sample(x, z));
      const dx = sample(x + .02, z) - sample(x - .02, z), dz = sample(x, z + .02) - sample(x, z - .02), g = Math.hypot(dx, dz);
      if (g < .008) break;
      x -= .042 * dx / g;
      z -= .042 * dz / g;
    }
    if (run.length > 8) falls.push(Float32Array.from(run));
  }
  for (let i = 0; i <= 20; i++) for (const across of [true, false]) {
    const run: number[] = [];
    for (let k = 0; k <= 100; k++) {
      const x = X0 + SIZE * (across ? k / 100 : i / 20), z = Z0 + SIZE * (across ? i / 20 : k / 100);
      run.push(x, z, sample(x, z));
    }
    squares.push(Float32Array.from(run));
  }
}

/** Where we stand and what we look at. Upright things stay upright, as in a view camera. */
export interface Eye {
  x: number; y: number; z: number;
  /** Radians to the right. */
  yaw: number;
  /** Where the horizon would lie on the frame. */
  horizon: number;
}

export interface Weather {
  /** How far the flat sheet has risen into hills, and how much pigment has soaked in. */
  rise: number;
  soak: number;
  /** How much of the sheet and its grid has been drawn. */
  sheet: number;
  grid: number;
  /** Mist that lies in low places. */
  mist: number;
  /** Fog everywhere but around one spot, up to a height where it thins out. */
  fog: number;
  spot: Point;
  clear: number;
  top: number;
  /** For drifting mist. */
  t: number;
}

const FOCAL = 1030;
/** The wash is painted at 1.5 pixels to a unit. It is soft. Every line over it is sharp. */
const RES = 1.5, COLS = W * RES, ROWS = 540 * RES;
let sheet: HTMLCanvasElement, pixels: ImageData, depth: Float32Array, open: Float32Array;

const FOG = () => mix(C.paper, mix(C.membrane, C.ok, .4), .13);

/** The ground as seen from `eye`, painted onto `c`. Ask the result where things stand and whether they can be seen. */
export function land(c: Pen, eye: Eye, w: Weather) {
  if (!field) {
    prepare();
    engrave();
    sheet = document.createElement("canvas");
    sheet.width = COLS;
    sheet.height = ROWS;
    pixels = new ImageData(COLS, ROWS);
    depth = new Float32Array(COLS * ROWS);
    open = new Float32Array(COLS * ROWS);
  }
  const out = pixels.data, sin = Math.sin(eye.yaw), cos = Math.cos(eye.yaw), f = FOCAL * RES, hor = eye.horizon * RES;
  out.fill(0);
  depth.fill(1e9);
  open.fill(0);
  const fogInk = rgb(FOG()), fogPale = rgb(mix(C.paper, C.card, .3)), blank = rgb(mix(C.paper, C.card, .72));
  const drift = w.t * .006, low = .3;
  const above = Math.exp(-eye.y / low);

  const shade = (px: number, x: number, z: number, d: number, h: number) => {
    const u = clamp((x - X0) / SIZE) * (PAINT - 1.001), v = clamp((z - Z0) / SIZE) * (PAINT - 1.001);
    const i = u | 0, j = v | 0, fu = u - i, fv = v - j, a = 4 * (i + j * PAINT), b = a + 4 * PAINT;
    const w0 = (1 - fu) * (1 - fv), w1 = fu * (1 - fv), w2 = (1 - fu) * fv, w3 = fu * fv;
    let r = paint[a] * w0 + paint[a + 4] * w1 + paint[b] * w2 + paint[b + 4] * w3;
    let g = paint[a + 1] * w0 + paint[a + 5] * w1 + paint[b + 1] * w2 + paint[b + 5] * w3;
    let bl = paint[a + 2] * w0 + paint[a + 6] * w1 + paint[b + 2] * w2 + paint[b + 6] * w3;
    const n = paint[a + 3] / 255;
    if (w.soak < 1) {
      const k = smooth(0, .3, w.soak * 1.5 - n);
      r = blank[0] + (r - blank[0]) * k; g = blank[1] + (g - blank[1]) * k; bl = blank[2] + (bl - blank[2]) * k;
    }
    // Paper tooth, as fine as the distance allows, and fixed to the ground.
    const fine = 2 ** Math.round(Math.log2(d) - 1.6);
    const speck = 1 + (read(tooth, x / fine * .55, z / fine * .55) - .5) * .3 * (.25 + .75 * w.soak);
    r *= speck; g *= speck; bl *= speck;

    const cloud = read(pools, x * .13 + drift, z * .13 - drift * .4);
    const drop = eye.y - h;
    const lying = d * low * (Math.exp(-h / low) - above) / (Math.abs(drop) < .02 ? drop < 0 ? -.02 : .02 : drop);
    let veil = 1 - Math.exp(-w.mist * Math.max(0, lying) * .5 * smooth(.2, .75, cloud) - w.mist * .05 * Math.max(0, d - 6.5));
    if (w.fog) {
      const away = Math.hypot(x - w.spot.x, z - w.spot.z) + (cloud - .5) * w.clear * 1.4;
      const thick = w.fog * smooth(.72 * w.clear, 1.45 * w.clear, away) * (1 - smooth(w.top - .3, w.top + .45, h + (cloud - .5) * 1.1));
      veil = 1 - (1 - veil) * (1 - thick);
    }
    r += (fogInk[0] + (fogPale[0] - fogInk[0]) * cloud - r) * veil;
    g += (fogInk[1] + (fogPale[1] - fogInk[1]) * cloud - g) * veil;
    bl += (fogInk[2] + (fogPale[2] - fogInk[2]) * cloud - bl) * veil;

    // The painting stops before the paper does, with a ragged wet edge.
    const edge = Math.min(x - X0, X0 + SIZE - x, Z0 + SIZE - z) + 1.5 * (n - .5);
    const bound = 1 - w.soak * (1 - smooth(.1, 1.2, edge));
    const o = 4 * px;
    out[o] = r; out[o + 1] = g; out[o + 2] = bl; out[o + 3] = 255 * bound * w.sheet;
    depth[px] = d;
    open[px] = (1 - veil) * bound;
  };

  const skyline: { y: number; d: number; drop: number }[][] = [];
  for (let col = 0; col < COLS; col++) {
    const s = (col + .5 - COLS / 2) / f, vx = sin + s * cos, vz = cos - s * sin;
    let min = ROWS, py = NaN, pd = 0, last = 0, hidden = false;
    const tops: { y: number; d: number; drop: number }[] = [];
    for (let d = .3; d < 22; d *= 1.0042) {
      const x = eye.x + d * vx, z = eye.z + d * vz;
      if (x < X0 || z < Z0 || x > X0 + SIZE || z > Z0 + SIZE) {
        if (!Number.isNaN(py)) break;
        continue;
      }
      const h = sample(x, z) * w.rise, y = hor + (eye.y - h) * f / d;
      if (Number.isNaN(py)) min = Math.min(min, y);
      else if (y < min) {
        if (hidden && last && d - last > .02) tops.push({ y: min / RES, d: last, drop: d - last });
        for (let row = Math.ceil(min - .5) - 1; row >= 0 && row + .5 >= y; row--) {
          const k = clamp((py - row - .5) / (py - y)), dd = pd + (d - pd) * k;
          shade(col + row * COLS, eye.x + dd * vx, eye.z + dd * vz, dd, h);
        }
        min = y;
        last = d;
      }
      hidden = y > min;
      py = y;
      pd = d;
      if (min < 0) break;
    }
    if (last && min > 0) tops.push({ y: min / RES, d: last, drop: 9 });
    // Where the ground only just hides itself, one edge is found several times over.
    skyline.push(tops.filter((p, i) => !tops.some((q, j) => Math.abs(q.y - p.y) < 5 && (q.drop > p.drop || q.drop === p.drop && j < i))));
  }
  const brush = sheet.getContext("2d")!;
  brush.putImageData(pixels, 0, 0);

  if (w.fog) {
    const y = eye.horizon + (eye.y - w.top - .3) * FOCAL / 11;
    const bank = c.createLinearGradient(0, y - 70, 0, y + 50);
    bank.addColorStop(0, wash(mix(FOG(), C.paper, .4), 0));
    bank.addColorStop(1, mix(FOG(), C.paper, .4));
    c.save();
    c.globalAlpha *= w.fog;
    c.fillStyle = bank;
    c.fillRect(0, 0, W, 540);
    c.restore();
  }
  c.drawImage(sheet, 0, 0, W, 540);

  /** A spot on the ground, or `up` above it: where it is on the frame, and how large a unit is there. */
  const place = (x: number, z: number, up = 0, h = sample(x, z)) => {
    const dx = x - eye.x, dz = z - eye.z, d = dx * sin + dz * cos, k = FOCAL / Math.max(.05, d);
    return { x: W / 2 + (dx * cos - dz * sin) * k, y: eye.horizon + (eye.y - h * w.rise - up) * k, k, d };
  };
  /** 1 in plain sight, 0 behind a hill or lost in the mist. */
  const seen = (p: { x: number; y: number; d: number }) => {
    if (p.d < .3 || p.x < -40 || p.x > W + 40 || p.y < -40 || p.y > 600) return 0;
    const o = Math.min(COLS - 1, Math.max(0, p.x * RES | 0)) + Math.min(ROWS - 1, Math.max(0, p.y * RES | 0)) * COLS;
    return depth[o] < 1e8 && p.d > depth[o] * 1.006 + .008 ? 0 : depth[o] > 1e8 ? 0 : open[o];
  };

  /** Ink lines lying on the ground, thinner far away, gone where the ground can't be seen. */
  function ink(lines: Lines, colour: string, weight: number, alpha: number, part = 1) {
    if (alpha <= .01) return;
    const pens = Array.from({ length: 20 }, () => new Path2D());
    const used = new Set<number>();
    for (const run of lines) {
      let a = place(run[0], run[1], 0, run[2]), sa = seen(a);
      for (let i = 3; i < run.length * part; i += 3) {
        const b = place(run[i], run[i + 1], 0, run[i + 2]), sb = seen(b);
        if (sa > .08 && sb > .08) {
          const tone = Math.min(4, (sa + sb) * 2.5 | 0), wide = b.d < 1.8 ? 3 : b.d < 4 ? 2 : b.d < 7.5 ? 1 : 0;
          const pen = pens[tone + 5 * wide];
          pen.moveTo(a.x, a.y);
          pen.lineTo(b.x, b.y);
          used.add(tone + 5 * wide);
        }
        a = b;
        sa = sb;
      }
    }
    c.save();
    c.lineCap = "round";
    c.strokeStyle = colour;
    for (const i of used) {
      c.globalAlpha = alpha * (i % 5 + 1) / 5;
      c.lineWidth = weight * [.72, 1, 1.35, 1.8][i / 5 | 0];
      c.stroke(pens[i]);
    }
    c.restore();
  }
  const forest = mix(C.ok, C.ink, .66);
  ink(squares, mix(C.membrane, C.ink, .3), .9, .5 * w.sheet * (1 - .85 * w.soak), w.grid);
  ink(contours[0], forest, .8, .5 * w.soak);
  ink(contours[1], forest, 1.25, .72 * w.soak);
  ink(falls, mix(forest, C.ink, .3), .75, .5 * w.soak);

  // Where one slope passes in front of another, or the sky, the pen follows it.
  if (w.soak > .01 || w.sheet > .01) {
    const pens = Array.from({ length: 8 }, () => new Path2D());
    for (let i = 3; i < COLS; i += 3) for (const b of skyline[i]) {
      const a = skyline[i - 3].reduce<typeof b | undefined>((n, p) => n && Math.abs(n.y - b.y) < Math.abs(p.y - b.y) ? n : p, undefined);
      if (!a || Math.abs(a.y - b.y) > 11 || Math.abs(a.d - b.d) > 1.2) continue;
      b.drop = lerp(a.drop, b.drop, .12);
      const x = i / RES, at = Math.max(0, Math.min(ROWS - 1, (b.y + 2) * RES | 0)) * COLS + i;
      // The deeper the drop behind an edge, the firmer its line.
      const tone = open[at] * smooth(0, .4, b.drop) * smooth(13, 11, b.d + eye.z) * 7.9 | 0;
      if (!tone) continue;
      pens[tone].moveTo(x - 3 / RES, a.y);
      pens[tone].lineTo(x, b.y);
    }
    c.save();
    c.lineCap = "round";
    c.strokeStyle = forest;
    c.lineWidth = 1.9;
    pens.forEach((pen, i) => {
      c.globalAlpha = i / 7 * w.sheet;
      c.stroke(pen);
    });
    c.restore();
  }
  return { place, seen };
}
export type Land = ReturnType<typeof land>;
