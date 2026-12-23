// The young Earth's sea by night, the water under it, and the coloured links
// that chains of molecules are made of. Rich parts are painted once and moved.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, cached, clamp, faded, lerp, mix, wash } from "../kit";

const NIGHT = "#13212a";
/** Where the sea meets the sky. */
const HORIZON = 300;
const VENT: [number, number] = [236, 206];
const BOLT = 505;

const box = (x: number, y: number, w: number, h: number) => {
  const p = new Path2D();
  p.rect(x, y, w, h);
  return p;
};

function shade(c: Pen, y0: number, y1: number, stops: [number, string][]) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  for (const [k, ink] of stops) g.addColorStop(k, ink);
  return g;
}

/** A heap of cloud: dark below, catching the moon along its top. */
function cloud(c: Pen, x: number, y: number, w: number, h: number, dark: string, light: string, seed: number, strength = .8) {
  const rand = brushRandom(seed);
  for (let i = 0; i < w * h / 620; i++) {
    const u = 2 * rand() - 1, v = rand();
    const top = h * Math.sqrt(1 - u * u) * (.72 + .28 * Math.sin(u * 9 + seed));
    const r = 8 + 19 * rand() * (1.1 - v * .5);
    bloom(c, x + u * w / 2, y - v * top, r * 1.7, r * .8, mix(dark, light, clamp(v * 1.15 - .2)), strength, 1 + i % 37);
  }
}

const sky = () => cached("origin-sky", () => plate(1060, 400, c => {
  const all = box(0, 0, 1060, 400);
  c.fillStyle = shade(c, 0, 350, [[0, "#101c25"], [.4, "#203945"], [.75, "#4a6b72"], [1, "#93a39a"]]);
  c.fill(all);
  const [mx, my, r] = [752, 164, 90];
  const halo = c.createRadialGradient(mx, my, r, mx, my, r * 2.5);
  halo.addColorStop(0, wash("#b4c7c3", .62));
  halo.addColorStop(.3, wash("#8fabac", .3));
  halo.addColorStop(1, wash("#6f9196", 0));
  c.fillStyle = halo;
  c.fill(all);
  cloud(c, 210, 120, 640, 110, "#15252e", "#39545d", 51);
  cloud(c, 560, 60, 520, 60, "#14242d", "#36525c", 88);
  const moon = new Path2D();
  moon.arc(mx, my, r, 0, 7);
  fill(c, moon, "#ebe5d2");
  c.save();
  c.clip(moon);
  const rand = brushRandom(77);
  bloom(c, mx - 26, my + 20, 60, 50, "#b9b9ab", .3, 5);
  bloom(c, mx + 34, my - 26, 44, 36, "#c5c2b2", .3, 9);
  // Young, and still being hit: craters, and none of today's dark seas.
  for (let i = 0; i < 58; i++) {
    const a = 7 * rand(), d = r * Math.sqrt(rand()), s = 2 + 11 * rand() ** 3;
    const flat = Math.sqrt(1 - .8 * (d / r) ** 2);
    c.save();
    c.translate(mx + Math.cos(a) * d, my + Math.sin(a) * d);
    c.rotate(a);
    c.scale(flat, 1);
    dot(c, 0, 0, s, wash("#8f978f", .28));
    c.rotate(-a);
    c.beginPath();
    c.arc(0, 0, s, 2.2, 5.2);
    c.strokeStyle = wash("#6d7a78", .55);
    c.lineWidth = .9;
    c.stroke();
    c.beginPath();
    c.arc(0, 0, s, -.9, 2);
    c.strokeStyle = wash("#fffaea", .8);
    c.stroke();
    c.restore();
  }
  const dusk = c.createRadialGradient(mx - 34, my - 26, r * .7, mx - 34, my - 26, r * 1.5);
  dusk.addColorStop(0, wash("#4d646c", 0));
  dusk.addColorStop(1, wash("#4d646c", .85));
  c.fillStyle = dusk;
  c.fill(moon);
  grain(c, moon, .3);
  c.restore();
  line(c, moon, wash("#fff8e4", .55), 1.2);
  cloud(c, 760, 262, 560, 78, "#2b454f", "#9db1ac", 14);
  cloud(c, 470, 300, 520, 96, "#1c3039", "#5c777c", 33);
  cloud(c, 60, 300, 380, 60, "#253d47", "#5f7b80", 5);
  cloud(c, 1000, 210, 260, 90, "#1a2d37", "#59747a", 65);
  for (let i = 0; i < 12; i++) bloom(c, 90 * i, 352, 110, 13, "#a8b3a5", .22, i + 2);
  grain(c, all, .42);
}));

const volcano = () => cached("origin-volcano", () => plate(460, 130, c => {
  // The summit is at (196, 22), the waterline at 120.
  const peak = new Path2D("M4 121Q70 112 112 84T176 25L184 21L191 25L200 22L209 24Q236 62 268 80T350 101Q398 108 452 121Z");
  c.save();
  c.clip(peak);
  c.fillStyle = shade(c, 20, 122, [[0, "#1d2c33"], [.6, "#2b4149"], [1, "#6d8583"]]);
  c.fill(peak);
  bloom(c, 262, 96, 78, 60, "#5f7a7c", .4, 7);
  bloom(c, 140, 96, 62, 60, "#101c22", .5, 12);
  const rand = brushRandom(19);
  for (let i = 0; i < 62; i++) {
    const u = (i - 31) / 31, x = 192 + 13 * u;
    line(c, `M${x} ${26 + 10 * rand()}Q${x + 40 * u} ${70 + 12 * rand()} ${x + 190 * u} ${106 + 16 * rand()}`, wash(i > 33 ? "#9fb2ab" : "#0d171c", .34), .8);
  }
  grain(c, peak, .8);
  const lava = "M197 23Q199 34 205 41T209 58Q217 66 219 76T236 94Q240 104 238 121";
  line(c, lava, wash(C.proton, .55), 5);
  line(c, lava, "#f0a24a", 2.2);
  line(c, "M205 41Q196 52 191 60", "#e58b3c", 1.4);
  c.restore();
  line(c, "M178 24L184 21L191 25L200 22L209 24", "#f3b45e", 2);
}));

/** Soft lumps for smoke and steam, in one ink. */
const puff = (ink: string, i: number) => cached(`origin-puff-${ink}-${i}`, () => plate(100, 100, c => {
  const rand = brushRandom(61 + 17 * i);
  for (let n = 0; n < 7; n++) bloom(c, 50 + 40 * (rand() - .5), 50 + 40 * (rand() - .5), 16 + 11 * rand(), 15 + 10 * rand(), n % 3 ? ink : mix(ink, C.paper, .12), .5, n + 4 * i + 1);
}));

/** Lumps born at a spot that rise, lean with the wind, swell and thin out. */
function rising(c: Pen, t: number, x: number, y: number, o: { n: number; life: number; up: number; lean: number; size: [number, number]; inks: string[]; alpha: number }) {
  const age = (i: number) => (((t / o.life + i * .618) % 1) + 1) % 1;
  const order = Array.from({ length: o.n }, (_, i) => i).sort((a, b) => age(b) - age(a));
  for (const i of order) {
    const k = age(i), side = Math.sin(i * 12.9);
    const s = lerp(o.size[0], o.size[1], k ** .8);
    const px = x + o.lean * k ** 1.55 + side * s * .3, py = y - o.up * k ** .72 + Math.cos(i * 7.7) * s * .2;
    faded(c, o.alpha * clamp(k * 9) * (1 - k) ** .8, () => {
      c.translate(px, py);
      c.rotate(i * 2.4 + .5 * k * side);
      c.drawImage(puff(o.inks[Math.min(o.inks.length - 1, Math.floor(k * o.inks.length * 1.6))], i % 4), -s, -s, 2 * s, 2 * s);
    });
  }
}

const flash = () => cached("origin-flash", () => plate(400, 260, c => {
  for (let i = 0; i < 9; i++) bloom(c, 200, 130, 190 - 18 * i, 120 - 11 * i, i > 5 ? "#fff6dc" : "#b9d3d6", .12, i + 5);
}));

const bolt = () => cached("origin-bolt", () => plate(140, 130, c => {
  const rand = brushRandom(9);
  const fork = (x: number, y: number, to: number, lean: number, width: number) => {
    const p = new Path2D();
    p.moveTo(x, y);
    while (y < to) {
      y += 4 + 7 * rand();
      x += lean + 13 * (rand() - .5);
      p.lineTo(x, y);
      if (width > 1.6 && rand() < .3) fork(x, y, Math.min(to, y + 18 + 24 * rand()), rand() < .5 ? -5 : 5, .8);
    }
    line(c, p, wash("#cfe3e6", .35), width * 3.4);
    line(c, p, "#fffbea", width);
  };
  fork(70, 2, 126, 0, 1.9);
}));

/** How bright the lightning is: two far strikes, each a jump and a slow dying away. */
const strike = (t: number, at: number) => Math.max(0, ...[[at + 1.25, .8], [at + 1.5, 1], [at + 3.95, .75]].map(([s, k]) => t < s ? 0 : k * Math.min(1, (t - s) / .05) * Math.exp(-(t - s) / .2)));

const BANDS = 9, LONG = 1300;
const bandY = (b: number) => HORIZON + 3 + 205 * (b / (BANDS - 1)) ** 2.1;
/** One ridge of swell. Each nearer one is taller, longer and darker. */
const band = (b: number) => cached(`origin-swell-${b}`, () => plate(LONG, 300, c => {
  const near = b / (BANDS - 1), tall = 1.2 + 34 * near ** 1.6, long = 40 + 400 * near ** 1.3;
  const crest = (x: number) => {
    const u = 6.283 * x / long, sharp = (a: number) => (.5 + .5 * Math.sin(a)) ** 1.9;
    return 40 - tall * (.72 * sharp(u + Math.sin(u * .31 + b)) + .33 * sharp(u * 1.73 + 2 * b) + .1 * Math.sin(u * 5.1));
  };
  const edge = new Path2D();
  for (let x = 0; x <= LONG; x += 2) edge.lineTo(x, crest(x));
  const body = new Path2D(edge);
  body.lineTo(LONG, 300);
  body.lineTo(0, 300);
  body.closePath();
  const face = mix("#5f8083", "#12232c", near ** .6);
  c.fillStyle = shade(c, 40 - tall, 40 + 16 + 100 * near, [[0, mix(face, "#86aba9", .62)], [.3, mix(face, "#4f7c82", .25)], [.6, face], [1, mix(face, NIGHT, .8)]]);
  c.fill(body);
  c.save();
  c.clip(body);
  const rand = brushRandom(31 + b);
  // Lines follow the swell down its face, as an engraver would cut them.
  for (let i = 0; i < 150 + 22 * b; i++) {
    const x0 = LONG * rand(), depth = rand() ** 1.6 * (7 + 100 * near), w = (12 + 46 * rand()) * (.5 + 1.6 * near);
    const p = new Path2D();
    for (let x = x0; x < x0 + w; x += 3) p.lineTo(x, crest(x) + 1.5 + depth + depth * .12 * Math.sin(x / long * 6));
    line(c, p, wash(rand() < .56 ? "#a9c7c4" : "#0a151b", .16 + .16 * rand()), .7 + .8 * near);
  }
  for (let i = 0; i < 26; i++) bloom(c, LONG * rand(), 46 + 70 * rand(), 60 + 60 * near, 9 + 12 * near, rand() < .5 ? "#3f6a72" : "#0f1d25", .4, i + 1);
  grain(c, body, .5);
  c.restore();
  // Foam where the crest is highest.
  for (let x = 0; x < LONG; x += 1.5) {
    const k = (40 - crest(x)) / tall;
    if (k > .62) dot(c, x, crest(x) + .4, (.5 + 1.5 * near) * (k - .45) * (.7 + rand()), wash("#dfe9e2", .75));
    if (k > .8 && near > .3 && rand() < .5) dot(c, x + 6 * rand(), crest(x) + 2 + 9 * near * rand(), .5 + near * rand(), wash("#dfe9e2", .5));
  }
  line(c, edge, wash("#c6dad4", .22), .7 + .7 * near);
}));

/** The whole view above water. `push` moves the camera slowly in. */
export function nightSea(c: Pen, t: number, at: number, push: number) {
  const age = t - at, light = strike(t, at);
  c.save();
  c.translate(W / 2, HORIZON);
  c.scale(1 + .07 * push, 1 + .07 * push);
  c.translate(-W / 2, -HORIZON);
  c.drawImage(sky(), -50 - 6 * push, -50, 1060, 400);
  faded(c, light * .85, () => c.drawImage(flash(), BOLT - 210, 96, 400, 230));
  faded(c, light, () => c.drawImage(bolt(), BOLT - 70, HORIZON - 124, 140, 130));
  const [x, y] = VENT;
  rising(c, t, x, y - 2, { n: 54, life: 17, up: 176, lean: 250, size: [6, 62], inks: ["#9a6448", "#46464a", "#36444b", "#40535a", "#52676d"], alpha: .8 });
  const ember = .75 + .25 * Math.sin(age * 5.3) * Math.sin(age * 3.1);
  faded(c, ember * .8, () => { for (let i = 0; i < 4; i++) bloom(c, x + 3, y - 8, 30 - 6 * i, 20 - 4 * i, i > 1 ? "#ffd28a" : C.proton, .22, i + 6); });
  c.drawImage(volcano(), x - 196, HORIZON - 116, 460, 130);
  // Lava meets the sea.
  rising(c, t, x + 42, HORIZON + 3, { n: 26, life: 7, up: 74, lean: 60, size: [5, 30], inks: ["#e6e2d2", "#c3cdc6"], alpha: .5 });
  for (let b = 0; b < BANDS; b++) {
    const near = b / (BANDS - 1);
    c.drawImage(band(b), -150 + (b % 2 ? 1 : -1) * (3 + 12 * near) * age + 40 * Math.sin(b * 5), bandY(b) - 40 + (1 + 5 * near) * Math.sin(age * (1.7 - .7 * near) + b * 1.9), LONG, 300);
    glitter(c, age, bandY(b), b < BANDS - 1 ? bandY(b + 1) : 560, near, light);
    if (b === 3) for (const [sx, s] of [[610, 1], [884, .8], [60, .9]]) rising(c, t + sx, sx, bandY(3) + 4, { n: 14, life: 8, up: 64 * s, lean: 34, size: [6, 26], inks: ["#d5ded8", "#b4c5c2"], alpha: .3 });
  }
  c.restore();
}

/** The moon's road on the water, and the lightning's. */
function glitter(c: Pen, age: number, from: number, to: number, near: number, light: number) {
  const rand = brushRandom(400 + Math.round(from));
  faded(c, .5 * (1 - .8 * near), () => c.drawImage(flash(), 702 - 130, from - 8, 260, (to - from) + 26));
  for (let i = 0; i < 46; i++) {
    const y = lerp(from + 1, to, rand()), u = rand() + rand() - 1, phase = 7 * rand();
    const w = (5 + 15 * rand()) * (.6 + 1.9 * near);
    const a = clamp(.5 + .6 * Math.sin(age * (1.3 + rand()) + phase)) * (1 - .6 * near) * (1 - Math.abs(u));
    line(c, `M${702 + u * (58 + 90 * near) - w / 2} ${y}q${w / 2} ${-1 - near} ${w} 0`, wash("#f8f1da", .95 * a), 1.1 + 1.5 * near);
    if (light > .02 && near < .6) line(c, `M${BOLT + u * 60 - w / 2} ${y}h${w}`, wash("#f1f6ee", .7 * light * (1 - Math.abs(u))), 1);
  }
}

const DEEP = 1080;
const column = () => cached("origin-column", () => plate(W, DEEP, c => {
  const all = box(0, 0, W, DEEP);
  c.fillStyle = shade(c, 0, DEEP, [[0, "#a9cfca"], [.1, "#6fa5a8"], [.36, "#3c7480"], [.7, "#285767"], [1, "#1d4353"]]);
  c.fill(all);
  const rand = brushRandom(93);
  for (let i = 0; i < 46; i++) {
    const y = 90 + (DEEP - 90) * rand();
    bloom(c, W * rand(), y, 110 + 120 * rand(), 50 + 60 * rand(), rand() < .5 ? "#6ba3a6" : "#17394a", .1, i + 1);
  }
  // The surface seen from below: a bright, wrinkled ceiling.
  for (let i = 0; i < 260; i++) {
    const k = rand() ** 1.7, y = 6 + 105 * k, w = (18 + 60 * rand()) * (1.3 - k);
    line(c, `M${W * rand() - 30} ${y}q${w * .3} ${3 + 5 * (1 - k)} ${w * .55} 0t${w * .5} 1`, wash(rand() < .7 ? "#f2f6e6" : "#3b7681", .5 * (1 - k)), 1 + 2 * (1 - k));
  }
  grain(c, all, .5);
}));

const ray = () => cached("origin-ray", () => plate(120, 620, c => {
  for (let i = 0; i < 7; i++) {
    const s = 7 * i;
    c.fillStyle = shade(c, 0, 620, [[0, wash("#eef6e2", .1)], [.45, wash("#d9eede", .055)], [1, wash("#d9eede", 0)]]);
    c.beginPath();
    c.moveTo(42 + s * .3, 0);
    c.lineTo(78 - s * .3, 0);
    c.lineTo(119 - s, 620);
    c.lineTo(1 + s, 620);
    c.fill();
  }
}));

const wave = (x: number, t: number) => 9 * Math.sin(x / 97 + 1.7 * t) + 5 * Math.sin(x / 41 - 2.3 * t) + 2 * Math.sin(x / 17 + 3 * t);

/** Everything under water, with the surface at height `top` of the frame. */
export function underwater(c: Pen, t: number, top: number) {
  if (top > H + 30) return;
  const lid = new Path2D();
  for (let x = -10; x <= W + 10; x += 6) lid.lineTo(x, top + wave(x, t));
  const body = new Path2D(lid);
  body.lineTo(W + 10, H + 10);
  body.lineTo(-10, H + 10);
  body.closePath();
  c.save();
  c.clip(body);
  c.drawImage(column(), 0, Math.max(H - DEEP, top - 14), W, DEEP);
  for (let i = 0; i < 9; i++) {
    const a = .5 + .5 * Math.sin(t * (.35 + .07 * (i % 4)) + i * 2.1);
    faded(c, .35 + .65 * a, () => {
      c.translate(-60 + 135 * i + 12 * Math.sin(t * .3 + i), Math.max(-430, top - 10));
      c.rotate(-.2 - .02 * Math.sin(i * 3 + t * .2));
      c.drawImage(ray(), -60, 0, 80 + 26 * (i % 3), 980);
    });
  }
  c.restore();
  if (top < -30) return;
  c.save();
  c.translate(0, 4);
  line(c, lid, wash("#dff0e6", .75), 6);
  c.restore();
  line(c, lid, "#17303a", 2.4);
}

/** Air carried down with us, hurrying back up. */
export function bubbles(c: Pen, t: number, top: number, alpha: number) {
  if (alpha <= 0) return;
  const rand = brushRandom(58);
  for (let i = 0; i < 46; i++) {
    const x0 = W * rand(), r = 1.6 + 9 * rand() ** 3, speed = 46 + 6 * r, phase = rand() * 700;
    const y = 640 - (t * speed + phase) % 700, x = x0 + (2 + r) * Math.sin(t * 3 + 7 * phase);
    if (y < top + 16) continue;
    dot(c, x, y, r, wash("#e8f4ee", .22 * alpha));
    c.lineWidth = 1 + r * .1;
    c.strokeStyle = wash("#f2f8ef", .85 * alpha);
    c.stroke();
    if (r > 3) {
      c.beginPath();
      c.arc(x, y, r * .62, 3.4, 4.7);
      c.stroke();
    }
  }
}

// ---------- the parts of a chain ----------

/** Distance between neighbouring links of a chain. */
export const STEP = 44;
/** The four kinds of link differ in shape as well as colour. */
const SHAPES = [
  "M0 -17C10 -17 17 -9.5 17 0S9.5 17 0 17S-17 10 -17 0S-9.5 -17 0 -17Z",
  "M-11 -15.5H11Q15.5 -15.5 15.5 -11V11Q15.5 15.5 11 15.5H-11Q-15.5 15.5 -15.5 11V-11Q-15.5 -15.5 -11 -15.5Z",
  "M-3.6 -17.5Q0 -22 3.6 -17.5L18.6 8.6Q20.6 14.6 14.6 15H-14.6Q-20.6 14.6 -18.6 8.6Z",
  "M-8.5 -16.5H8.5L17.8 0L8.5 16.5H-8.5L-17.8 0Z",
];
export const inks = () => [mix(C.membrane, C.paper, .22), mix(C.energy, C.paper, .08), mix(C.ok, C.paper, .16), "#fbf3df"];

/** One link's body, 48 units square. A `dim` one has half sunk into the water. */
export const link = (kind: number, dim = false) => cached(`origin-link-${kind}-${dim}`, () => plate(48, 48, c => {
  c.translate(24, 24);
  const water = "#b9d5de", body = new Path2D(SHAPES[kind]), ink = dim ? mix(inks()[kind], water, .52) : inks()[kind];
  fill(c, body, ink);
  c.save();
  c.clip(body);
  bloom(c, 5, 8, 15, 11, mix(ink, C.ink, .4), (kind === 3 ? .1 : .3) * (dim ? .5 : 1), 3 + kind);
  bloom(c, -6, -7, 9, 7, C.paper, dim ? .15 : .3, 8 + kind);
  grain(c, body, kind === 3 ? .3 : .6);
  c.restore();
  line(c, body, mix(ink, C.ink, dim ? .42 : .74), 2);
}));

/** The other small molecules of the soup: [atoms, bonds], each atom [x, y, radius, ink]. */
const SMALL: [[number, number, number, number][], [number, number][]][] = [
  [[[0, 0, 10, 0], [-19, 4, 9, 3], [19, -4, 9, 3]], [[0, 1], [0, 2]]],
  [[[0, 0, 10, 3], [-13, 11, 6, 1], [13, 11, 6, 1]], [[0, 1], [0, 2]]],
  [[[0, 0, 10, 0], [0, -18, 6, 1], [-16, 9, 6, 1], [16, 9, 6, 1]], [[0, 1], [0, 2], [0, 3]]],
  [[[-9, 0, 10, 0], [10, -4, 9, 2], [-20, 14, 6, 1], [-19, -14, 6, 1], [22, 9, 6, 1]], [[0, 1], [0, 2], [0, 3], [1, 4]]],
  [[[-15, 9, 8, 0], [-15, -9, 8, 2], [0, -17, 8, 0], [15, -9, 8, 2], [15, 9, 8, 0], [0, 17, 8, 0]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]]],
  [[[-9, 0, 9, 2], [9, 0, 9, 2]], [[0, 1]]],
];
export const small = (i: number) => cached(`origin-small-${i}`, () => plate(64, 64, c => {
  c.translate(32, 32);
  const [atoms, bonds] = SMALL[i], paints = ["#56636b", "#f4efe2", mix(C.membrane, "#8fb0b8", .5), mix(C.selfish, "#c9b9a6", .45)];
  for (const [ink, width] of [["#c4d6d6", 6.5], [C.inkSoft, 3.6]] as const) for (const [a, b] of bonds) line(c, `M${atoms[a][0]} ${atoms[a][1]}L${atoms[b][0]} ${atoms[b][1]}`, ink, width);
  for (const [x, y, r, k] of atoms) {
    const body = new Path2D();
    body.arc(x, y, r, 0, 7);
    fill(c, body, paints[k]);
    grain(c, body, .7);
    line(c, body, mix(paints[k], C.ink, .62), 1.5);
  }
}));
