// The way in: the back of a hand, the furrows of its skin, the living cells
// underneath, each a plate that the camera falls through into the next.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, cached, clamp, ease, faded, lerp, mix, wash } from "../kit";

type Spot = [number, number];
const SKIN = "#d9a77e", DARK = "#8a5237", LIGHT = "#f6dcc0";

/** Doublings between the hand and the scale at which each deeper plate is seen whole. */
const FURROWS = 3.2, CELLS = 5.9;
/** The doublings at which the cells have come close enough to be a wall between two crowds. */
export const INSIDE = 9.2;

/** Fall from the hand towards the wall of one cell, `z` doublings closer than at the start. */
export function dive(c: Pen, z: number, t: number) {
  const plates: [HTMLCanvasElement | null, number, Spot, number][] = [
    [z < 4.4 ? hand() : null, 0, [300, 322], 1],
    [z > 2 && z < 7.2 ? furrows() : null, FURROWS, [W / 2, H / 2], 2],
    [z > 4.7 ? cells() : null, CELLS, [W / 2, H / 2], 2],
  ];
  // A slow breath lifts the hand.
  const breath = Math.sin(1.5 * t - .4);
  for (const [tile, from, [x, y], size] of plates) {
    if (!tile) continue;
    const k = 2 ** (z - from), near = from ? 0 : 1 - ease(z, 0, 1);
    faded(c, from ? ease(z, from - 1.05, .95) : 1, () => {
      c.translate(lerp(W / 2, x, from ? 0 : 1 - clamp(z / 1.6)), lerp(H / 2, y, from ? 0 : 1 - clamp(z / 1.6)) - 5 * near * breath);
      c.scale(k * (1 + .008 * near * breath), k * (1 + .008 * near * breath));
      c.drawImage(tile, -x * size, -y * size, W * size, H * size);
    });
  }
}

/** A finger as a tube along a line, wide at its root. */
interface Finger { path: Spot[]; r: [number, number]; joints: number[]; nail?: boolean }
const FINGERS: Finger[] = [
  { path: [[60, 210], [250, 92], [420, 26], [560, -8]], r: [74, 34], joints: [.62], nail: false },
  { path: [[430, 158], [600, 110], [745, 82], [850, 72]], r: [50, 31], joints: [.42, .74], nail: true },
  { path: [[470, 246], [660, 222], [830, 206], [942, 203]], r: [51, 32], joints: [.42, .75], nail: true },
  { path: [[450, 332], [630, 336], [790, 341], [896, 350]], r: [48, 30], joints: [.42, .75], nail: true },
  { path: [[390, 408], [540, 440], [660, 464], [738, 486]], r: [42, 26], joints: [.44, .76], nail: true },
];

function along({ path: [a, b, d, e], r }: Finger, k: number) {
  const q = 1 - k, x = q ** 3 * a[0] + 3 * q * q * k * b[0] + 3 * q * k * k * d[0] + k ** 3 * e[0], y = q ** 3 * a[1] + 3 * q * q * k * b[1] + 3 * q * k * k * d[1] + k ** 3 * e[1];
  const dx = q * q * (b[0] - a[0]) + 2 * q * k * (d[0] - b[0]) + k * k * (e[0] - d[0]), dy = q * q * (b[1] - a[1]) + 2 * q * k * (d[1] - b[1]) + k * k * (e[1] - d[1]), n = Math.hypot(dx, dy);
  return { x, y, dx: dx / n, dy: dy / n, r: lerp(r[0], r[1], k ** .8) };
}

function tube(f: Finger) {
  const p = new Path2D(), near: Spot[] = [], far: Spot[] = [];
  // The joints are a little wider than the bones between them.
  const wide = (k: number) => f.joints.reduce((s, j) => s + .07 * Math.exp(-(((k - j) / .07) ** 2)), 1);
  for (let i = 0; i <= 40; i++) {
    const { x, y, dx, dy, r } = along(f, i / 40), s = r * wide(i / 40);
    near.push([x + dy * s, y - dx * s]);
    far.unshift([x - dy * s, y + dx * s]);
  }
  const tip = along(f, 1), cap: Spot[] = [], a = Math.atan2(-tip.dx, tip.dy);
  for (let i = 1; i < 14; i++) {
    const b = a + i * Math.PI / 14, long = 1 + .22 * Math.sin(i * Math.PI / 14);
    cap.push([tip.x + Math.cos(b) * tip.r * long, tip.y + Math.sin(b) * tip.r * long]);
  }
  for (const [x, y] of [...near, ...cap, ...far]) p.lineTo(x, y);
  p.closePath();
  return p;
}

const hand = () => cached("hand", () => plate(W, H, c => {
  const rand = brushRandom(23), all = new Path2D();
  all.rect(0, 0, W, H);
  linen(c, all);
  const back = new Path2D("M-40 152C60 150 120 132 220 112S400 96 470 112Q540 150 545 240T524 350Q500 430 420 452C330 474 240 452 140 446S20 440 -40 436Z");
  const parts = [back, ...FINGERS.map(tube)];
  const webs = [[.62, .27], [.32, .27], [.3, .27], [.29, .33]].map(([k, l], i) => web(FINGERS[i], k, FINGERS[i + 1], l));
  // The hand darkens the cloth it rests on.
  c.save();
  c.translate(5, 15);
  const under = new Path2D();
  for (const p of parts) under.addPath(p);
  fill(c, under, wash("#2c4152", .36));
  c.restore();
  const edge = mix(DARK, C.ink, .45);
  for (const p of [...parts, ...webs]) line(c, p, edge, 3.6);
  for (const p of [...parts, ...webs]) fill(c, p, SKIN);
  const skin = new Path2D();
  for (const p of [...parts, ...webs]) skin.addPath(p);

  FINGERS.forEach((f, n) => {
    const shape = parts[n + 1];
    c.save();
    c.clip(shape);
    // Shade gathers along the lower side, light along the upper.
    for (let i = 0; i <= 13; i++) {
      // It comes in slowly from the back of the hand, where a finger has no edge.
      const { x, y, dx, dy, r } = along(f, .34 + i / 19.5), k = Math.min(1, (i + 1) / 5);
      bloom(c, x - dy * r * .78, y + dx * r * .78, 34, r * .46, DARK, .2 * k, 3 + i);
      bloom(c, x + dy * r * .4, y - dx * r * .4, 34, r * .36, LIGHT, .24 * k, 20 + i);
    }
    f.joints.forEach((j, which) => {
      const { x, y, dx, dy, r } = along(f, j);
      bloom(c, x, y, 26, r * .62, "#b8694a", .26, 7 + n + which);
      c.save();
      c.translate(x, y);
      c.rotate(Math.atan2(dy, dx));
      for (let i = 0; i < (which ? 4 : 7); i++) {
        const u = (i - (which ? 1.5 : 3)) * (which ? 4.5 : 5.6) + 1.5 * (rand() - .5), s = r * (.5 + .3 * rand()), bow = (i < 3 ? -1 : 1) * (3 + 5 * rand());
        line(c, `M${u} ${-s}Q${u + bow} ${-s * .1} ${u + 2 * (rand() - .5)} ${s * .9}`, wash(DARK, .75), 1.1 + .7 * rand());
      }
      c.restore();
    });
    if (f.nail) nail(c, f, edge);
    c.restore();
  });

  c.save();
  c.clip(skin);
  bloom(c, 210, 456, 300, 46, DARK, .34, 5);
  bloom(c, 60, 440, 170, 70, DARK, .24, 8);
  bloom(c, 250, 190, 260, 60, LIGHT, .3, 9);
  bloom(c, 150, 260, 190, 60, LIGHT, .16, 12);
  // Four cords fan out from the wrist to the knuckles.
  const knuckles: Spot[] = [[440, 160], [478, 246], [458, 332], [398, 402]];
  knuckles.forEach(([x, y], i) => {
    const cord = `M-30 ${262 + 20 * i}Q${200} ${lerp(262 + 20 * i, y, .42)} ${x - 40} ${y}`;
    for (const [dy, w, ink] of [[8, 17, wash(DARK, .1)], [6, 8, wash(DARK, .11)], [-2, 13, wash(LIGHT, .2)], [-3, 6, wash(LIGHT, .2)]] as const) {
      c.save();
      c.translate(0, dy);
      line(c, cord, ink, w);
      c.restore();
    }
    for (let j = 0; j < 4; j++) bloom(c, x + 14, y + 24, 66 - 13 * j, 32 - 6 * j, DARK, .085, 31 + i + 9 * j);
    bloom(c, x - 2, y - 8, 36, 23, LIGHT, .44, 41 + i);
    bloom(c, x + 4, y + 2, 24, 18, "#c4714e", .2, 51 + i);
    for (let j = 0; j < 6; j++) {
      const u = x - 15 + j * 6.5, s = 12 + 9 * rand();
      line(c, `M${u} ${y - s}Q${u + 7 - 2 * j} ${y} ${u + 3 * (rand() - .5)} ${y + s}`, wash(DARK, .42), 1);
    }
  });
  // Veins run under the skin, so they have a colour and no edge.
  for (const v of ["M-30 214C80 220 120 190 210 206S330 250 402 292", "M210 206C250 184 290 186 330 170", "M-30 368C70 350 130 372 214 352S330 372 380 366", "M214 352C250 336 300 344 350 318"]) {
    fill(c, tapered(v, 7), wash("#4c7884", .1));
    fill(c, tapered(v, 4), wash("#4c7884", .15));
  }
  c.restore();

  // The fine net of furrows that the camera is about to fall into.
  c.save();
  c.clip(skin);
  const net = new Path2D();
  for (let i = 0; i < 15000; i++) {
    const x = W * rand(), y = H * rand(), a = (rand() < .5 ? .85 : 2.2) + .5 * (rand() - .5), s = 2.5 + 3.5 * rand();
    net.moveTo(x, y);
    net.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s);
  }
  line(c, net, wash(DARK, .2), .6);
  for (let i = 0; i < 90; i++) {
    const x = 20 + 390 * rand(), y = 150 + 270 * rand(), s = 9 + 9 * rand();
    line(c, `M${x} ${y}q${s * .6} ${s * .1} ${s} ${s * .55}`, wash("#4a2d20", .34), .7);
  }
  c.restore();
  grain(c, skin, .34);
}));

/** The curved fold of skin between two fingers, reaching `k` and `l` of the way along them. */
function web(a: Finger, k: number, b: Finger, l: number) {
  const p = along(a, k), q = along(b, l), from: Spot = [p.x - p.dy * p.r * .98, p.y + p.dx * p.r * .98], to: Spot = [q.x + q.dy * q.r * .98, q.y - q.dx * q.r * .98];
  const [mx, my] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2], u = along(a, k / 2), v = along(b, 0);
  return new Path2D(`M${p.x} ${p.y}L${from}Q${mx - 34} ${my} ${to}L${q.x} ${q.y}L${v.x} ${v.y}L${u.x} ${u.y}Z`);
}

/** A line that thins away towards its end. */
function tapered(d: string, r: number) {
  const guide = document.createElementNS("http://www.w3.org/2000/svg", "path"), p = new Path2D();
  guide.setAttribute("d", d);
  const long = guide.getTotalLength();
  for (let s = 0; s < long; s += 1.5) {
    const { x, y } = guide.getPointAtLength(s), w = r * Math.sqrt(1 - s / long);
    p.moveTo(x + w, y);
    p.arc(x, y, w, 0, 7);
  }
  return p;
}

function nail(c: Pen, f: Finger, edge: string) {
  const { x, y, dx, dy, r } = along(f, .955);
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(dy, dx));
  const w = r * .68, p = new Path2D(`M${-r * .72} ${-w * .75}Q${-r * 1.02} 0 ${-r * .72} ${w * .75}Q${r * .2} ${w * 1.12} ${r * 1.02} ${w * .8}Q${r * 1.3} 0 ${r * 1.02} ${-w * .8}Q${r * .2} ${-w * 1.12} ${-r * .72} ${-w * .75}Z`);
  fill(c, p, "#efc3ac");
  c.save();
  c.clip(p);
  bloom(c, 0, w * .7, r, w * .5, "#c67f68", .4, 6);
  bloom(c, r * .1, -w * .4, r * .7, w * .24, "#fff3e6", .75, 9);
  dot(c, -r * .98, 0, w * .62, wash("#fbeade", .8));
  line(c, `M${r * .98} ${-w}Q${r * 1.2} 0 ${r * .98} ${w}`, "#fbeade", r * .16);
  c.restore();
  line(c, p, wash(edge, .8), 1.4);
  c.restore();
}

/** Blue linen under the hand, thrown into a few folds. */
function linen(c: Pen, all: Path2D) {
  const blue = mix(C.machine, C.paper, .34);
  fill(c, all, blue);
  for (let i = 0; i < 9; i++) {
    const y = 40 + 62 * i;
    bloom(c, 700 + 90 * Math.sin(i), y, 420, 26, i % 2 ? C.machine : C.paper, i % 2 ? .5 : .3, 5 + i);
    bloom(c, 160, y + 20, 340, 24, i % 2 ? C.paper : C.machine, .3, 25 + i);
  }
  for (const [y0, y1, k] of [[70, -20, 1], [168, 146, .7], [292, 262, .7], [402, 392, .7], [520, 466, 1], [498, 560, 1]]) {
    const fold = `M${y0 > 480 ? -40 : 430} ${y0 + 20}C620 ${y0} 800 ${y1 + 26} 1000 ${y1}`;
    line(c, fold, wash("#33495b", .16 * k), 20);
    line(c, fold, wash("#33495b", .3 * k), 5);
  }
  const weave = new Path2D();
  for (let i = -H; i < W + H; i += 3.4) {
    weave.moveTo(i, 0);
    weave.lineTo(i + 60, H);
  }
  for (let y = 0; y < H; y += 3.4) {
    weave.moveTo(0, y + 14);
    weave.quadraticCurveTo(W / 2, y - 8, W, y);
  }
  line(c, weave, wash(C.ink, .1), .7);
  line(c, weave, wash(C.paper, .12), .5);
  grain(c, all, .5);
}

// ---------- furrows and cells ----------

/** Everything nearer to one point than to any other, for each point, drawn in by `gap`. */
function rooms(points: Spot[], gap: number, reach: number) {
  return points.map(([x, y]) => {
    let shape: Spot[] = [[x - reach, y - reach], [x + reach, y - reach], [x + reach, y + reach], [x - reach, y + reach]];
    for (const [u, v] of points) {
      const d = Math.hypot(u - x, v - y);
      if (!d || d > 2 * reach) continue;
      const side = ([px, py]: Spot) => ((px - x) * (u - x) + (py - y) * (v - y)) / d - d / 2 + gap;
      shape = shape.flatMap((p, i) => {
        const q = shape[(i + 1) % shape.length], a = side(p), b = side(q), kept = a <= 0 ? [p] : [];
        return a * b < 0 ? [...kept, [lerp(p[0], q[0], a / (a - b)), lerp(p[1], q[1], a / (a - b))] as Spot] : kept;
      });
    }
    return shape;
  });
}
function rounded(shape: Spot[], bend: number) {
  const p = new Path2D(), n = shape.length;
  for (let i = 0; i < n; i++) {
    const a = shape[(i + n - 1) % n], b = shape[i], d = shape[(i + 1) % n];
    const near = (q: Spot): Spot => { const k = Math.min(.5, bend / Math.hypot(q[0] - b[0], q[1] - b[1])); return [lerp(b[0], q[0], k), lerp(b[1], q[1], k)]; };
    p.lineTo(...near(a));
    p.quadraticCurveTo(...b, ...near(d));
  }
  p.closePath();
  return p;
}

/** Twice the frame each way, so that it covers the frame while the hand still shows behind it. */
const wide = (name: string, paint: (c: Pen) => void) => cached(name, () => plate(W, H, c => {
  c.translate(W / 2, H / 2);
  c.scale(.5, .5);
  paint(c);
}));

const furrows = () => wide("furrows", c => {
  const rand = brushRandom(67), points: Spot[] = [], all = new Path2D();
  all.rect(-W, -H, 2 * W, 2 * H);
  fill(c, all, mix(DARK, SKIN, .3));
  for (let j = -9; j <= 9; j++) for (let i = -14; i <= 14; i++) points.push([(i + (j & 1) / 2) * 76 + 44 * (rand() - .5), j * 66 + 40 * (rand() - .5)]);
  rooms(points, 3.4, 90).forEach((shape, n) => {
    const [x, y] = points[n], p = rounded(shape, 9);
    fill(c, p, mix(SKIN, n % 3 ? LIGHT : "#c98a62", .3 * rand()));
    c.save();
    c.clip(p);
    bloom(c, x + 10, y + 24, 38, 20, DARK, .3, 3 + n % 50);
    bloom(c, x - 8, y - 14, 28, 18, LIGHT, .5, 9 + n % 40);
    const fine = new Path2D(), a = Math.PI * rand();
    for (let i = -5; i < 6; i++) {
      const u = i * 9 + 4 * rand();
      fine.moveTo(x - Math.sin(a) * u - Math.cos(a) * 50, y + Math.cos(a) * u - Math.sin(a) * 50);
      fine.quadraticCurveTo(x - Math.sin(a) * u + 6, y + Math.cos(a) * u + 6, x - Math.sin(a) * u + Math.cos(a) * 50, y + Math.cos(a) * u + Math.sin(a) * 50);
    }
    line(c, fine, wash(DARK, .3), 1);
    c.restore();
    line(c, p, wash(DARK, .55), 1.6);
  });
  for (const [x, y, u, v] of [[-300, -170, 150, 110], [260, 120, 190, 80], [420, -260, 170, 120], [-560, 210, 160, 90]]) {
    dot(c, x, y, 13, wash(DARK, .6));
    line(c, `M${x} ${y}Q${x + u * .7} ${y + v * .1} ${x + u} ${y + v}`, "#4a2d20", 7);
    line(c, `M${x} ${y}Q${x + u * .7} ${y + v * .1} ${x + u} ${y + v}`, "#7b5139", 2.5);
  }
  grain(c, all, .6);
});

const cells = () => wide("cells", c => {
  const rand = brushRandom(41), points: Spot[] = [[-150, 0], [150, 0]], all = new Path2D();
  all.rect(-W, -H, 2 * W, 2 * H);
  fill(c, all, mix(SKIN, C.paper, .3));
  for (let j = -4; j <= 4; j++) for (let i = -6; i <= 6; i++) {
    const x = (i + (j & 1) / 2 + .5) * 290 + 90 * (rand() - .5), y = j * 236 + 70 * (rand() - .5);
    if (points.slice(0, 2).every(([u, v]) => Math.hypot(u - x, v - y) > 205)) points.push([x, y]);
  }
  rooms(points, 2.2, 330).forEach((shape, n) => {
    const [x, y] = points[n], p = rounded(shape, 34);
    fill(c, p, "#c9dfe4");
    c.save();
    c.clip(p);
    for (let i = 0; i < 5; i++) bloom(c, x + 170 * (rand() - .5), y + 150 * (rand() - .5), 90, 60, i % 2 ? C.membrane : C.paper, i % 2 ? .1 : .3, 3 + i + n);
    line(c, p, wash(C.membrane, .22), 26);
    // A nucleus, and the working parts scattered round it.
    const nx = x + 24 * (rand() - .5) + (n < 2 ? 40 * (n ? 1 : -1) : 0), ny = y + 20 * (rand() - .5), core = new Path2D();
    for (let i = 0; i < 60; i++) {
      const a = i * Math.PI / 30, r = 1 + .05 * Math.sin(3 * a + n) + .03 * Math.sin(5 * a);
      core.lineTo(nx + Math.cos(a) * 62 * r, ny + Math.sin(a) * 52 * r);
    }
    core.closePath();
    const plum = mix("#7a5f86", C.machine, .35);
    for (let i = 0; i < 70; i++) {
      const a = 7 * rand(), d = 78 + 80 * rand(), u = nx + Math.cos(a) * d * 1.1, v = ny + Math.sin(a) * d;
      c.save();
      c.translate(u, v);
      c.rotate(7 * rand());
      if (i % 5 === 0) {
        const bean = new Path2D();
        bean.roundRect(-15, -6.5, 30, 13, 6.5);
        fill(c, bean, mix(C.energy, C.paper, .35));
        line(c, "M-9 -5L-6 4M-3 5L0 -4M4 -5L7 4", mix(C.energy, C.ink, .45), 1.3);
        line(c, bean, mix(C.energy, C.ink, .5), 1.7);
      } else dot(c, 0, 0, 2 + 3.5 * rand(), mix(i % 2 ? C.machine : C.ok, C.paper, .3));
      c.restore();
    }
    fill(c, core, mix(plum, C.paper, .4));
    c.save();
    c.clip(core);
    bloom(c, nx + 14, ny + 26, 50, 28, plum, .7, 7);
    for (let i = 0; i < 26; i++) dot(c, nx + 100 * (rand() - .5), ny + 80 * (rand() - .5), 2 + 4 * rand(), wash(plum, .5));
    dot(c, nx - 12, ny - 8, 13, mix(plum, C.ink, .3));
    c.restore();
    line(c, core, mix(plum, C.ink, .5), 2.6);
    c.restore();
    line(c, p, mix(C.membrane, C.ink, .35), 3);
  });
  grain(c, all, .42);
});
