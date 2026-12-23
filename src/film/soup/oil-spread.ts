// Two things that the same jostling water does: it scatters a drop of ink, and it
// gathers drops of oil. Seen from above, as in two shallow dishes side by side.
import type { Pen } from "../../sims/illustration";
import { bloom, brushRandom, grain, line, plate } from "../../sims/illustration";
import type { Moments } from "../film";
import { easeInOut } from "../../sims/lib";
import { C, H, W, cached, camera, clamp, ease, faded, ground, lerp, mix, simulation, wash } from "../kit";

/** One jostled water molecule in these two dishes, as large as it is drawn. */
export const SPECK = 3.1;
const PANE = 480;

const noise = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Water as a field of dots that never stop trembling. */
function specks(c: Pen, t: number, w: number, seed: number, alpha: number) {
  const gap = 17.5, dots = new Path2D();
  for (let row = -1; row * gap * .87 < H + gap; row++) for (let q = -1; q * gap < w + gap; q++) {
    const i = row * 211 + q + seed * 977;
    let x = (q + (row & 1) / 2 + noise(i, 1) * .5) * gap, y = (row + noise(i, 2) * .5) * gap * .87;
    for (let k = 3; k < 6; k++) {
      const beat = 3 + 11 * noise(i, k), turn = 7 * noise(i, k + 9);
      x += 1.9 * Math.sin(t * beat + turn);
      y += 1.9 * Math.cos(t * (beat + 1.3) + 2 * turn);
    }
    dots.moveTo(x + SPECK, y);
    dots.arc(x, y, SPECK, 0, 7);
  }
  c.fillStyle = wash(C.paper, .8 * alpha);
  c.fill(dots);
  line(c, dots, wash(C.membrane, .55 * alpha), .9);
}

// ---- The start of a wall, knocked apart ----

const COURSES = [[150, 27], [182, 32]] as const;
const bricks = COURSES.flatMap(([r, n], course) => Array.from({ length: n }, (_, i) => {
  const a = (i + course / 2) / n * 2 * Math.PI;
  return { x: 480 + r * Math.cos(a), y: 256 + r * Math.sin(a), a: a + Math.PI / 2, w: 2 * Math.PI * r / n - 3 };
}));
const scatter = (begin: number) => simulation(begin, 60, 31,
  () => bricks.map(b => ({ x: b.x, y: b.y, a: b.a, vx: 0, vy: 0, va: 0 })),
  (s, step, random) => {
    for (const b of s) {
      // Knocks from every side. Nothing pushes outwards: there is just more room there.
      const hit = 34 * Math.min(1, step / 25);
      b.vx = b.vx * .965 + hit * (random() + random() - 1) * 1.9;
      b.vy = b.vy * .965 + hit * (random() + random() - 1) * 1.9;
      b.va = b.va * .96 + (random() - .5) * .9 * hit / 34;
      b.x += b.vx / 60;
      b.y += b.vy / 60;
      b.a += b.va / 60;
    }
  });

function brick(k: number, w: number) {
  return cached(`brick-${k}-${Math.round(w)}`, () => plate(w + 4, 32, c => {
    const body = new Path2D();
    body.roundRect(2, 2, w, 28, 5);
    c.fillStyle = mix(C.machine, C.paper, .3 + .12 * k);
    c.fill(body);
    c.save();
    c.clip(body);
    bloom(c, w * .3, 22, w * .5, 12, C.ink, .22, 5 + k);
    c.restore();
    grain(c, body, .5);
    line(c, body, C.ink, 1.6);
  }));
}

// ---- Ink: grains of pigment carried by slow eddies and knocked about by the water ----

const CELL = 12, NX = 101, NY = 64, LEFT = (W - (NX - 1) * CELL) / 2, TOP = (H - (NY - 1) * CELL) / 2;
const GRAINS = 60000, STIR = 30;
interface Ink {
  /** The eddies: size, turning and strength of each wave of the flow. */
  waves: [kx: number, ky: number, turn: number, beat: number, high: number][];
  /** Water runs along the level lines of `flow`; `u` and `v` say how fast. */
  flow: Float32Array;
  u: Float32Array;
  v: Float32Array;
  x: Float32Array;
  y: Float32Array;
}
const at = (f: Float32Array, x: number, y: number) => {
  x = clamp((x - LEFT) / CELL, 0, NX - 1.001);
  y = clamp((y - TOP) / CELL, 0, NY - 1.001);
  const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, k = i + j * NX;
  return (f[k] * (1 - a) + f[k + 1] * a) * (1 - b) + (f[k + NX] * (1 - a) + f[k + NX + 1] * a) * b;
};
const ink = (begin: number) => simulation<Ink>(begin, STIR, 23, random => {
  const s: Ink = { waves: [], flow: new Float32Array(NX * NY), u: new Float32Array(NX * NY), v: new Float32Array(NX * NY), x: new Float32Array(GRAINS), y: new Float32Array(GRAINS) };
  for (const [size, speed, n] of [[300, 26, 7], [170, 44, 10], [100, 44, 11], [62, 24, 9]]) for (let i = 0; i < n; i++) {
    const a = (i + random()) / n * 2 * Math.PI, k = 2 * Math.PI / (size * (.8 + .4 * random()));
    s.waves.push([k * Math.cos(a), k * Math.sin(a), 7 * random(), (random() - .5) * 1.6, speed * 1.2 / k]);
  }
  for (let i = 0; i < GRAINS; i++) {
    const r = 30 * Math.sqrt(random()), a = 2 * Math.PI * random();
    s.x[i] = W / 2 + r * Math.cos(a);
    s.y[i] = H / 2 + r * Math.sin(a);
  }
  return s;
}, (s, step, random) => {
  const age = step / STIR, dt = 1 / STIR, { flow, u, v, x, y } = s;
  // The current that would carry the whole stain away is left out: what matters is how it comes apart.
  let cu = 0, cv = 0;
  for (const [kx, ky, turn, beat, high] of s.waves) {
    const g = -high * Math.sin(kx * W / 2 + ky * H / 2 + turn + beat * age);
    cu += g * ky;
    cv -= g * kx;
  }
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const px = LEFT + i * CELL, py = TOP + j * CELL;
    const dx = px - W / 2, dy = py - H / 2;
    let g = (cv * dx - cu * dy) * Math.exp(-(dx * dx + dy * dy) / 9000);
    for (const [kx, ky, turn, beat, high] of s.waves) g += high * Math.cos(kx * px + ky * py + turn + beat * age);
    // Water runs along the walls of the dish and never through them.
    flow[i + j * NX] = g * easeInOut((PANE / 2 - Math.abs(dx)) / 70) * easeInOut((H / 2 - Math.abs(dy)) / 70);
  }
  for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) {
    const k = i + j * NX;
    u[k] = (flow[k + NX] - flow[k - NX]) / 2 / CELL;
    v[k] = (flow[k - 1] - flow[k + 1]) / 2 / CELL;
  }
  // The drop spreads as it lands. Then eddies draw it out, while jostling blurs what they draw.
  const burst = 900 * Math.exp(-age / .8), eddy = .1 + .4 * clamp((age - .3) / 3), jolt = 7.5 + 6 * clamp((age - .4) / 3.5);
  for (let i = 0; i < GRAINS; i++) {
    const a = x[i], b = y[i], loose = i % 3 ? jolt : jolt + 2.4, rx = a - W / 2, ry = b - H / 2, out = burst / (rx * rx + ry * ry + 1500);
    x[i] = a + (eddy * at(u, a, b) + rx * out) * dt + loose * (random() + random() - 1);
    y[i] = b + (eddy * at(v, a, b) + ry * out) * dt + loose * (random() + random() - 1);
    // The walls of the dish.
    x[i] = clamp(x[i], 480 - x[i], 1440 - x[i]);
    y[i] = clamp(y[i], -y[i], 2 * H - y[i]);
  }
});

const FINE = 2.5, FX = W / FINE, FY = H / FINE;
const depth = new Float32Array(FX * FY), spare = new Float32Array(FX * FY);
let film: HTMLCanvasElement | undefined;
/** The grains as a stain: thick where they crowd, a tint where they are few. */
function stain(c: Pen, s: Ink, age: number) {
  depth.fill(0);
  for (let i = 0; i < GRAINS; i++) {
    const x = s.x[i] / FINE, y = s.y[i] / FINE;
    if (x < 1 || y < 1 || x > FX - 2 || y > FY - 2) continue;
    const a = Math.floor(x), b = Math.floor(y), p = x - a, q = y - b, k = a + b * FX;
    depth[k] += (1 - p) * (1 - q);
    depth[k + 1] += p * (1 - q);
    depth[k + FX] += (1 - p) * q;
    depth[k + FX + 1] += p * q;
  }
  const passes = 4 + Math.round(16 * clamp((age - .4) / 5));
  for (let n = 0; n < passes; n++) for (const step of [1, FX]) {
    spare.set(depth);
    for (let k = FX; k < depth.length - FX; k++) depth[k] = (spare[k - step] + 2 * spare[k] + spare[k + step]) / 4;
  }
  film ??= Object.assign(document.createElement("canvas"), { width: FX, height: FY });
  const f = film.getContext("2d")!, img = f.createImageData(FX, FY);
  const deep = [24, 34, 66], pale = [58, 96, 150];
  for (let k = 0; k < depth.length; k++) {
    const d = depth[k], a = 1 - Math.exp(-.24 * d), h = clamp(a * 1.25);
    for (let n = 0; n < 3; n++) img.data[4 * k + n] = lerp(pale[n], deep[n], h);
    img.data[4 * k + 3] = 255 * a * .96;
  }
  f.putImageData(img, 0, 0);
  c.imageSmoothingQuality = "high";
  c.drawImage(film, 0, 0, W, H);
}

/** Rings that run out from where something fell in. */
function ripples(c: Pen, x: number, y: number, r: number, age: number) {
  if (age < 0 || age > 1.6) return;
  for (let k = 0; k < 3; k++) {
    const g = clamp((age - k * .16) / 1.2);
    if (g <= 0 || g >= 1) continue;
    c.beginPath();
    c.arc(x, y, r * (1 + 2.6 * g), 0, 7);
    c.lineWidth = 2.4 * (1 - g) + .5;
    c.strokeStyle = wash(k % 2 ? C.paper : C.membrane, .55 * (1 - g));
    c.stroke();
  }
}

// ---- Oil: drops that drift, touch and drain into one another ----

const DROPS = [[112, 128, 41], [318, 96, 47], [402, 262, 38], [92, 318, 46], [250, 238, 34], [352, 424, 48], [186, 446, 37]] as const;
interface Drop { x: number; y: number; r: number; vx: number; vy: number }
const oil = (begin: number) => simulation<Drop[]>(begin, 60, 47,
  () => DROPS.map(([x, y, r]) => ({ x, y, r, vx: 0, vy: 0 })),
  (s, step, random) => {
    const bold = clamp(step / 40);
    for (const d of s) {
      if (!d.r) continue;
      for (const e of s) {
        if (e === d || !e.r) continue;
        const dx = e.x - d.x, dy = e.y - d.y, l = Math.sqrt(dx * dx + dy * dy) || 1, gap = l - d.r - e.r;
        // Neighbours close in a little faster the nearer they are. Once they touch, the skin pulls them together.
        const pull = bold * (gap > 0 ? 105 * e.r / (gap + 50) : 5.5 * e.r) / 60;
        d.vx += dx / l * pull;
        d.vy += dy / l * pull;
        if (gap < 0 && (d.r > e.r || d.r === e.r && s.indexOf(d) < s.indexOf(e))) {
          const flow = Math.min(e.r * e.r, 1 + (e.r * e.r) * .032 * clamp(-gap / e.r * 1.6));
          const whole = d.r * d.r + flow;
          d.x += dx * flow / whole;
          d.y += dy * flow / whole;
          d.r = Math.sqrt(whole);
          e.r = Math.sqrt(e.r * e.r - flow);
          if (e.r < 5) e.r = 0;
        }
      }
      d.vx = d.vx * .95 + 5 * (random() + random() - 1);
      d.vy = d.vy * .95 + 5 * (random() + random() - 1);
      d.x += d.vx / 60;
      d.y += d.vy / 60;
    }
  });

/** The line where `f` is zero, as a path, found on a grid and joined within its squares. */
function outline(f: (x: number, y: number) => number, w: number, h: number, step: number) {
  const path = new Path2D(), nx = Math.ceil(w / step), ny = Math.ceil(h / step);
  const v = Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => f(i * step, j * step)));
  const next = new Map<string, [string, number, number]>();
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const q = [v[j][i], v[j][i + 1], v[j + 1][i + 1], v[j + 1][i]];
    const spot = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
    const edges = [`h${i},${j}`, `v${i + 1},${j}`, `h${i},${j + 1}`, `v${i},${j}`];
    const cross = (k: number): [string, number, number] => {
      const a = spot[k], b = spot[(k + 1) % 4], g = q[k] / (q[k] - q[(k + 1) % 4]);
      return [edges[k], lerp(a[0], b[0], g) * step, lerp(a[1], b[1], g) * step];
    };
    // Walk with the inside on one side, so that every piece finds the next.
    const outs = [0, 1, 2, 3].filter(k => q[k] < 0 && q[(k + 1) % 4] >= 0), ins = [0, 1, 2, 3].filter(k => q[k] >= 0 && q[(k + 1) % 4] < 0);
    for (const k of outs) {
      const back = ins.find(n => n === (k + 3) % 4) ?? ins[0];
      next.set(cross(k)[0], cross(back));
      if (ins.length > 1) ins.splice(ins.indexOf(back), 1);
    }
  }
  while (next.size) {
    const start = next.keys().next().value!;
    let key = start, first = true;
    while (next.has(key)) {
      const [to, x, y] = next.get(key)!;
      next.delete(key);
      if (first) path.moveTo(x, y);
      else path.lineTo(x, y);
      first = false;
      key = to;
    }
    path.closePath();
  }
  return path;
}

const goldLeaf = () => cached("gold", () => plate(PANE, H, c => {
  c.fillStyle = mix(C.oil, C.paper, .2);
  c.fillRect(0, 0, PANE, H);
  const rand = brushRandom(77);
  for (let i = 0; i < 16; i++) bloom(c, PANE * rand(), H * rand(), 60 + 70 * rand(), 40 + 60 * rand(), i % 3 ? C.oil : mix(C.oil, C.ink, .45), i % 3 ? .4 : .13, 3 + i);
  for (let i = 0; i < 6; i++) bloom(c, PANE * rand(), H * rand(), 50 + 40 * rand(), 30 + 30 * rand(), C.paper, .3, 40 + i);
  const all = new Path2D();
  all.rect(0, 0, PANE, H);
  grain(c, all, .5);
}));

function drops(c: Pen, s: Drop[], t: number, fell: number) {
  const live = s.map((d, i) => ({ ...d, r: d.r * lerp(.001, 1, ease(t, fell + i * .17, .3)), i })).filter(d => d.r > 1);
  if (!live.length) return;
  const field = (x: number, y: number) => {
    let sum = 0;
    for (const d of live) {
      const dx = x - d.x, dy = y - d.y, a = Math.atan2(dy, dx);
      const r = d.r * (1 + .014 * Math.sin(3 * a + 2.1 * t + d.i) + .009 * Math.sin(5 * a - 3.2 * t + 2 * d.i));
      sum += Math.exp(-(Math.sqrt(dx * dx + dy * dy) - r) / 8);
    }
    return -8 * Math.log(sum + 1e-9);
  };
  const edge = outline(field, PANE, H, 5), inner = outline((x, y) => field(x, y) + 7, PANE, H, 5);
  c.save();
  c.clip(edge);
  c.drawImage(goldLeaf(), 0, 0, PANE, H);
  line(c, edge, wash(mix(C.oil, C.ink, .5), .3), 18);
  line(c, inner, wash(C.paper, .55), 1.6);
  c.restore();
  line(c, edge, mix(C.oil, C.ink, .72), 2.6);
}

let wall: ReturnType<typeof scatter> | undefined, dye: ReturnType<typeof ink> | undefined, gold: ReturnType<typeof oil> | undefined;

/** The whole of “oil”, seen through a camera that ends up `dive` times closer to the water beside the oil. */
export function spread(c: Pen, t: number, m: Moments, dive: number) {
  const apart = m("oil", "到现在", "So far");
  const fall = m("oil", "一滴墨水", "A drop of ink");
  const strange = m("oil", "奇怪的是", "But put some oil");
  const pour = m("oil", "往水里滴", "put some oil");
  const gather = m("oil", "它们自己", "It gathers");
  wall ??= scatter(apart);
  dye ??= ink(fall + .3);
  gold ??= oil(gather);
  const k = ease(t, strange, 1.1), seam = W - PANE * k;
  const paint = () => {
    c.save();
    c.beginPath();
    c.rect(0, 0, seam, H);
    c.clip();
    c.translate(-240 * k, 0);
    c.drawImage(ground("water"), 0, 0, W, H);
    const wet = t > fall + .3;
    if (!wet) specks(c, t, W, 1, 1);
    faded(c, 1 - ease(t, fall - .5, 1.3), () => wall!(t).s.forEach((b, i) => {
      const w = bricks[i].w, shake = t < apart ? 1 : 0;
      c.save();
      c.translate(b.x + shake * 1.1 * Math.sin(t * 13 + i * 2.1), b.y + shake * 1.1 * Math.cos(t * 11 + i * 1.7));
      c.rotate(b.a + shake * .025 * Math.sin(t * 9 + i));
      c.drawImage(brick(i % 3, w), -w / 2 - 2, -16, w + 4, 32);
      c.restore();
    }));
    if (wet) {
      const a = dye!(t);
      stain(c, a.s, t - fall - .3);
      specks(c, t, W, 1, .8);
    } else if (t > fall) {
      // Falling away from us, on to the water.
      const g = (t - fall) / .3;
      c.fillStyle = "#182242";
      c.beginPath();
      c.arc(480, lerp(200, 270, g * g), lerp(74, 27, g), 0, 7);
      c.fill();
    }
    ripples(c, 480, 270, 34, t - fall - .3);
    c.restore();
    if (!k) return;
    c.save();
    c.translate(seam, 0);
    c.beginPath();
    c.rect(0, 0, PANE, H);
    c.clip();
    c.drawImage(ground("water"), 0, 0, W, H);
    specks(c, t, PANE, 2, 1);
    DROPS.forEach(([x, y, r], i) => ripples(c, x, y, r, t - pour - i * .17 - .1));
    drops(c, gold!(t).s, t, pour);
    c.restore();
    // The rims of the two dishes.
    c.fillStyle = C.paper;
    c.fillRect(seam - 5, 0, 10, H);
    line(c, `M${seam - 5} 0V${H}M${seam + 5} 0V${H}`, C.ink, 1.6);
  };
  if (dive === 1) paint();
  else {
    const g = (dive - 1) / dive * 1.02;
    camera(c, lerp(W / 2, 618, clamp(g)), lerp(H / 2, 452, clamp(g)), dive, paint);
  }
}
