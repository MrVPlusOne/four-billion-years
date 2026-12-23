// The things the soup is painted with: the pool in its stony shore, the residents
// at two sizes, the catalyst's spark and its light. All of it is painted once.
import type { Pen } from "../../sims/illustration";
import { bloom, brushRandom, disc, dot, fill, grain, hatch, line, plate } from "../../sims/illustration";
import { C, cached, clamp, lerp, mix } from "../kit";

type Spot = [number, number];
/** Half the pool's width and height, before the shore's irregularity. */
export const AX = 328, AY = 216;
const shore = (a: number) => 1 + .035 * Math.sin(3 * a + 2.2) + .025 * Math.sin(5 * a + .4) + .012 * Math.sin(9 * a);
/** Whether a point lies in the water, `margin` of the way from the middle to the shore. */
export const wet = (x: number, y: number, margin = .975) => Math.hypot(x / AX, y / AY) < shore(Math.atan2(y / AY, x / AX)) * margin;

/** The waterline as a polygon, `k` times its size. */
export const waterline = (k = 1): Spot[] => Array.from({ length: 180 }, (_, i) => {
  const a = i * Math.PI / 90, r = shore(a) * k;
  return [Math.cos(a) * r * AX, Math.sin(a) * r * AY];
});
export function closed(points: Spot[]) {
  const p = new Path2D();
  for (const [x, y] of points) p.lineTo(x, y);
  p.closePath();
  return p;
}

const LAND = 1280, HIGH = 760;
/** Wet rock around the pool, and the pool's own water. Centred on the origin. */
export function pool(c: Pen) {
  c.drawImage(cached("soup-land", land), -LAND / 2, -HIGH / 2, LAND, HIGH);
}

function land() {
  return plate(LAND, HIGH, c => {
    const rand = brushRandom(83);
    const all = new Path2D();
    all.rect(0, 0, LAND, HIGH);
    fill(c, all, mix("#efe4cd", C.paper, .35));
    for (let i = 0; i < 12; i++) bloom(c, LAND * rand(), HIGH * rand(), 130 + 170 * rand(), 60 + 90 * rand(), mix(C.energy, C.ink, .45), .035, 21 + i);
    grain(c, all, .22);
    c.translate(LAND / 2, HIGH / 2);
    // The rock darkens where the water has just been.
    for (const [k, a] of [[1.12, .05], [1.075, .08], [1.04, .13]]) {
      c.globalAlpha = a;
      fill(c, closed(waterline(k)), mix(C.energy, C.ink, .62));
    }
    c.globalAlpha = 1;
    const water = closed(waterline());
    fill(c, water, "#dbecef");
    c.save();
    c.clip(water);
    for (let i = 0; i < 12; i++) {
      const a = i * .53 + rand();
      bloom(c, Math.cos(a) * AX * .8, Math.sin(a) * AY * .8, 120, 66, C.membrane, .06, 41 + i);
    }
    c.restore();
    grain(c, water, .16);
    line(c, water, mix(C.ink, C.energy, .15), 2);
    stones(c);
  });
}

/** Pebbles crowd some stretches of the shore and leave others bare. */
function stones(c: Pen) {
  const rand = brushRandom(311);
  const placed: [number, number, number][] = [];
  for (let n = 0; n < 900 && placed.length < 74; n++) {
    const a = rand() * 2 * Math.PI, out = 1.03 + rand() ** 2 * .42;
    const size = 7 + 19 * rand() ** 2;
    if (Math.sin(3 * a + .9) + .4 * Math.sin(7 * a) < -.15) continue;
    // The readings stand on the right-hand bank.
    if (Math.abs(a - Math.PI) > 2.45) continue;
    // Free riders come over the bank at the top.
    if (Math.abs(a - 1.5 * Math.PI) < .3) continue;
    const x = Math.cos(a) * AX * shore(a) * out, y = Math.sin(a) * AY * shore(a) * out;
    if (placed.some(([u, v, r]) => Math.hypot(u - x, (v - y) * 1.25) < (r + size) * .96)) continue;
    placed.push([x, y, size]);
  }
  placed.sort((a, b) => a[1] - b[1]);
  placed.forEach(([x, y, r], n) => {
    const rough = Array.from({ length: 9 }, () => .88 + .22 * rand());
    const p = new Path2D(), at = (i: number): Spot => {
      const a = i * 2 * Math.PI / 9, s = r * rough[(i + 9) % 9];
      return [x + Math.cos(a) * s, y + Math.sin(a) * s * .74];
    };
    for (let i = 0; i < 9; i++) {
      const [ax, ay] = at(i), [bx, by] = at(i + 1);
      if (!i) p.moveTo((ax + at(-1)[0]) / 2, (ay + at(-1)[1]) / 2);
      p.quadraticCurveTo(ax, ay, (ax + bx) / 2, (ay + by) / 2);
    }
    p.closePath();
    const tone = [mix(C.dead, C.paper, .35), mix(C.machine, C.paper, .6), mix(mix(C.energy, C.dead, .6), C.paper, .4)][n % 3];
    fill(c, p, tone);
    c.save();
    c.clip(p);
    bloom(c, x - r * .3, y + r * .45, r * .9, r * .5, mix(tone, C.ink, .6), .4, 5 + n);
    c.restore();
    grain(c, p, .5);
    const cuts = new Path2D();
    for (let i = 0; i < r / 3; i++) {
      cuts.moveTo(x - r + i * 3.2, y + r * .1 + i * 1.2);
      cuts.lineTo(x - r * .9 + i * 3.2, y + r);
    }
    if (r > 12) hatch(c, p, cuts, mix(tone, C.ink, .6));
    line(c, p, mix(tone, C.ink, .75), 1.3);
  });
}

/** Gold thinned with light rather than with water. */
const GOLD = mix(C.energy, "#fff2b0", .62);

/** The catalyst's light in the whole pool. */
export function poolLight() {
  return cached("soup-light", () => plate(700, 470, c => {
    c.translate(350, 235);
    const water = closed(waterline(.995));
    c.save();
    c.clip(water);
    c.globalAlpha = .8;
    fill(c, water, GOLD);
    c.globalAlpha = 1;
    const rand = brushRandom(59);
    for (let i = 0; i < 16; i++) bloom(c, (rand() - .5) * 560, (rand() - .5) * 350, 70 + 60 * rand(), 40 + 40 * rand(), C.energy, .11, 3 + i);
    c.restore();
    grain(c, water, .3);
  }));
}

/** One pool of light, for a spark seen close. Its radius is a little under 150 of its 400 units. */
export const glow = () => cached("soup-glow", () => plate(400, 400, c => {
  for (let i = 0; i < 9; i++) bloom(c, 200, 200, 156 - i * 15, 150 - i * 15, mix(C.energy, "#fff0a0", .66), .13, 3 + i * 2);
}));

/** What a resident is: an ordinary copier, a helper or a free rider. */
export type Kind = "plain" | "helper" | "rider";
export const INK: Record<Kind, string> = {
  plain: mix(mix(C.membrane, C.ok, .42), C.paper, .3),
  helper: C.ok,
  rider: C.selfish,
};

/** Seen from afar, in one of three batches of colour. */
export const mark = (kind: Kind, shade: number) => cached(`soup-mark-${kind}-${shade}`, () => {
  const ink = mix(INK[kind], shade ? C.paper : C.ink, [.06, .1, .22][shade]);
  if (kind !== "rider") return disc(ink);
  return plate(32, 32, c => {
    c.fillStyle = ink;
    c.fillRect(2.5, 2.5, 27, 27);
    c.lineWidth = 2;
    c.strokeStyle = mix(ink, C.ink, .55);
    c.strokeRect(2.5, 2.5, 27, 27);
  });
});

/** Seen close. The body's radius is 60 of the plate's 140 units. */
const flesh = (kind: Kind) => cached(`soup-flesh-${kind}`, () => plate(140, 140, c => {
  const ink = INK[kind], p = new Path2D();
  if (kind === "rider") p.roundRect(16, 16, 108, 108, 9);
  else for (let i = 0; i < 90; i++) {
    const a = i * Math.PI / 45, r = 60 + .9 * Math.sin(3 * a + 1) + .6 * Math.sin(5 * a);
    p.lineTo(70 + Math.cos(a) * r, 70 + Math.sin(a) * r);
    if (i === 89) p.closePath();
  }
  fill(c, p, mix(ink, C.paper, kind === "plain" ? .1 : .2));
  c.save();
  c.clip(p);
  bloom(c, 30, 100, 62, 34, mix(ink, C.ink, .4), .34, 17);
  bloom(c, 96, 118, 44, 20, mix(ink, C.ink, .45), .2, 23);
  bloom(c, 104, 50, 58, 60, C.paper, .16, 9);
  c.restore();
  grain(c, p, .55);
  line(c, p, mix(ink, C.ink, .62), 2.6);
}));

export const BEADS = 12;
/** Where bead `i` of a resident sits, `k` body radii out. A free rider's chain has corners. */
function bead(kind: Kind, i: number, k: number): Spot {
  const a = (i + .5) * 2 * Math.PI / BEADS - Math.PI / 2, x = Math.cos(a), y = Math.sin(a);
  const s = kind === "rider" ? k * .92 / Math.max(Math.abs(x), Math.abs(y)) ** .8 : k;
  return [x * s, y * s];
}

/** A resident seen close: its ring of parts, and as much of the copy as is lined up along it. */
export function resident(c: Pen, kind: Kind, x: number, y: number, r: number, copied: number, parts = 1) {
  const s = r / 60;
  c.drawImage(flesh(kind), x - 70 * s, y - 70 * s, 140 * s, 140 * s);
  if (parts <= .01) return;
  c.save();
  c.globalAlpha *= parts;
  c.translate(x, y);
  c.scale(r, r);
  const dark = mix(INK[kind], C.ink, .68);
  const chain = new Path2D();
  for (let i = 0; i < BEADS; i++) chain.lineTo(...bead(kind, i, .46));
  chain.closePath();
  line(c, chain, dark, .045);
  for (let i = 0; i < BEADS; i++) dot(c, ...bead(kind, i, .46), .088, dark);
  const n = clamp(copied) * BEADS;
  const copy = new Path2D();
  for (let i = 0; i < Math.floor(n + .001); i++) copy.lineTo(...bead(kind, i, .73));
  if (n >= BEADS - .001) copy.closePath();
  line(c, copy, mix(C.paper, dark, .15), .05);
  for (let i = 0; i < Math.min(BEADS, Math.ceil(n)); i++) {
    // A loose part comes in from the water and settles against its partner.
    const k = clamp(n - i);
    part(c, ...bead(kind, i, .73 + .5 * (1 - k) ** 2), .1 * Math.min(1, .4 + k));
  }
  c.restore();
}

/** One loose part of a chain. */
export function part(c: Pen, x: number, y: number, r: number) {
  dot(c, x, y, r, C.paper);
  c.lineWidth = r * .24;
  c.strokeStyle = C.inkSoft;
  c.stroke();
}

// ---------- rooms ----------

interface Dash { x: number; y: number; angle: number; when: number; luck: number }
export interface Room { x: number; y: number; wall: Path2D; dashes: Dash[] }

/** A honeycomb of rooms that fills the pool, each with a dashed wall of its own. */
export const rooms: Room[] = (() => {
  const rand = brushRandom(37), centres: Spot[] = [];
  for (let r = -4; r <= 4; r++) for (let q = -6; q <= 6; q++) {
    const x = (q + (r & 1) / 2) * 86 + 14 * (rand() - .5), y = r * 73 + 12 * (rand() - .5);
    if (wet(x, y, .88)) centres.push([x, y]);
  }
  return centres.map(([x, y]) => {
    // Everything nearer to this middle than to any other, a little inside the shared border.
    let shape = waterline(.985);
    for (const [u, v] of centres) {
      const d = Math.hypot(u - x, v - y);
      if (!d) continue;
      const side = ([px, py]: Spot) => ((px - x) * (u - x) + (py - y) * (v - y)) / d - d / 2 + 2.6;
      shape = shape.flatMap((p, i) => {
        const q = shape[(i + 1) % shape.length], a = side(p), b = side(q), kept = a <= 0 ? [p] : [];
        return a * b < 0 ? [...kept, [lerp(p[0], q[0], a / (a - b)), lerp(p[1], q[1], a / (a - b))] as Spot] : kept;
      });
    }
    const wall = rounded(shape);
    return { x, y, wall: closed(wall), dashes: dashed(wall, Math.hypot(x, y) / 420, rand) };
  });
})();

/** Cut the corners of a polygon a few times over. */
function rounded(shape: Spot[]) {
  // Even out the points first, so that long and short sides round alike.
  let p = stride(shape, 17).map(([x, y]): Spot => [x, y]);
  for (let n = 0; n < 3; n++) p = p.flatMap((a, i) => {
    const b = p[(i + 1) % p.length];
    return [[lerp(a[0], b[0], .25), lerp(a[1], b[1], .25)], [lerp(a[0], b[0], .75), lerp(a[1], b[1], .75)]] as Spot[];
  });
  return p;
}

/** Points about `step` apart along a closed line, with its direction there. */
function stride(shape: Spot[], step: number) {
  const legs = shape.map((a, i) => { const b = shape[(i + 1) % shape.length]; return { a, b, long: Math.hypot(b[0] - a[0], b[1] - a[1]) }; });
  const count = Math.round(legs.reduce((s, l) => s + l.long, 0) / step), even = legs.reduce((s, l) => s + l.long, 0) / count;
  const out: [number, number, number][] = [];
  let run = 0;
  for (const { a, b, long } of legs) {
    while (out.length < count && out.length * even < run + long) {
      const k = (out.length * even - run) / long;
      out.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k), Math.atan2(b[1] - a[1], b[0] - a[0])]);
    }
    run += long;
  }
  return out;
}

function dashed(wall: Spot[], late: number, rand: () => number): Dash[] {
  return stride(wall, 8.6).map(([x, y, angle], i, all) => ({ x, y, angle, when: late + .35 * i / all.length, luck: rand() }));
}

/** Walls going up as `shown` passes each dash's turn, and drifting apart as `loose` grows. */
export function drawDashes(c: Pen, dashes: Dash[], shown: number, loose: number, width: number, t: number) {
  c.lineWidth = width;
  c.strokeStyle = C.ink;
  for (const d of dashes) {
    const k = clamp((shown - d.when) * 7), gone = clamp(loose * 1.5 - d.luck * .5);
    if (!k || gone >= 1) continue;
    const far = gone * (14 + 16 * d.luck), way = d.luck * 40, angle = d.angle + gone * (d.luck - .5) * 5;
    const x = d.x + far * Math.cos(way) + gone * 2 * Math.sin(t + way), y = d.y + far * Math.sin(way), l = 2.6 * k;
    c.globalAlpha = 1 - gone;
    c.beginPath();
    c.moveTo(x - l * Math.cos(angle), y - l * Math.sin(angle));
    c.lineTo(x + l * Math.cos(angle), y + l * Math.sin(angle));
    c.stroke();
  }
  c.globalAlpha = 1;
}

// ---------- the catalyst ----------

/** The catalyst: a gold star, unlike anything that copies. */
export function spark(c: Pen, x: number, y: number, r: number, turn = 0, far = false) {
  const star = cached(`soup-spark-${far}`, () => plate(40, 40, pen => {
    const p = new Path2D();
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2, b = a + Math.PI / 4;
      if (!i) p.moveTo(20 + 18 * Math.cos(a), 20 + 18 * Math.sin(a));
      p.quadraticCurveTo(20 + 5 * Math.cos(b), 20 + 5 * Math.sin(b), 20 + 18 * Math.cos(a + Math.PI / 2), 20 + 18 * Math.sin(a + Math.PI / 2));
    }
    p.closePath();
    // Small and far away, it needs a paler heart and a firmer edge.
    line(pen, p, mix(C.energy, C.ink, far ? .5 : .55), far ? 5 : 1.7);
    fill(pen, p, mix(C.energy, "#ffef9a", far ? .75 : .35));
  }));
  c.save();
  c.translate(x, y);
  if (turn) c.rotate(turn);
  c.drawImage(star, -r, -r, 2 * r, 2 * r);
  c.restore();
}
