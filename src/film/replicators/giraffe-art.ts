// The animal of the giraffe shot. One set of landmarks, placed four times: on our fishlike
// ancestor (0), an early land animal (1), a short-necked mammal (2) and a giraffe (3).
// Everything in between is the same body on its way, so its nerve can be followed throughout.
// One unit is one centimetre of the giraffe.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, clamp, ease, faded, lerp, mix, wash } from "../kit";

export type P = [number, number];
/** How far each part of the body has come, 0 to 3. Parts may change at different times. */
export interface Pose { body: number; limb: number; head: number; tail: number; }
export const pose = (g: number): Pose => ({ body: g, limb: g, head: g, tail: g });

const pairs = (s: string): P[] => s.trim().split(/\s+/).map(p => p.split(",").map(Number) as P);
const between = (keys: number[][][], g: number) => {
  const i = Math.min(2, Math.floor(clamp(g, 0, 3))), k = clamp(g, 0, 3) - i;
  return keys[i].map((p, n) => p.map((x, j) => lerp(x, keys[i + 1][n][j], k)));
};
const value = (keys: number[], g: number) => between(keys.map(k => [[k]]), g)[0][0];

// The back and the belly, from the root of the tail to the head, station by station.
const BACK = [
  "-122,-296 -102,-301 -76,-311 -48,-320 -20,-325 2,-327 22,-327 40,-325 56,-322 70,-317",
  "-116,-284 -96,-296 -72,-305 -46,-311 -18,-314 6,-314 26,-312 44,-310 60,-308 74,-306",
  "-120,-256 -109,-280 -84,-296 -50,-304 -16,-316 14,-324 40,-330 65,-348 86,-368 104,-388",
  "-117,-240 -106,-262 -82,-280 -50,-295 -14,-315 14,-326 42,-332 80,-386 108,-438 135,-490",
].map(pairs);
const BELLY = [
  "-122,-274 -102,-268 -78,-258 -50,-250 -24,-245 -2,-243 20,-241 40,-240 58,-243 74,-250",
  "-114,-258 -98,-247 -76,-240 -48,-233 -16,-228 13,-226 37,-232 53,-246 64,-257 74,-264",
  "-117,-228 -100,-204 -62,-194 -18,-190 48,-198 80,-240 88,-284 102,-313 113,-338 124,-361",
  "-114,-216 -98,-200 -62,-192 -18,-186 50,-200 84,-246 96,-297 115,-366 135,-421 156,-472",
].map(pairs);
/** Where the head joins, and how far it hangs. */
const JOINT = [[80, -285, 0], [84, -286, .07], [116, -384, .42], [146, -490, .52]];
// The head in its own direction, from the nape over the nose and back along the jaw.
const HEAD = [
  "-22,-35 -4,-32.5 11,-30 23,-27 33,-22.5 43,-17 53,-11 62,-5 69,1 70,6 66,9.5 61,14.5 51,20 39,25 27,29 15,32 2,33 -20,30",
  "-22,-20 -4,-21 10,-22 20,-21.5 31,-19 41,-14 51,-9 60,-4 67,1 68.5,5 64,8 60,12 50,16 38,18.5 26,20 14,20.5 2,20.5 -20,18",
  "-12,3 -6,-10 4,-14.5 15,-15 26,-12 36,-7.5 46,-3.5 55,-1.5 61.5,3 63,8.5 59,11.5 57.5,15 50,16.5 39,14.5 28,15.5 17,19 7,20 -5,19",
  "-12,3 -6,-9 4,-14 15,-17 26,-13 37,-7 48,-3.5 58,-1.5 65,3 66.5,8.5 62,11.5 60.5,15.5 53,17 41,13.5 29,14 18,18 8,20 -4,18",
].map(pairs);
// Shoulder to foot, with the thickness at each joint.
const FORE = [
  "48,-256,20 42,-246,16 36,-238,12 30,-231,8 25,-226,4",
  "38,-262,27 30,-238,19 46,-224,14 52,-211,12 64,-206,9",
  "28,-226,52 31,-174,28 38,-124,15 35,-78,10 39,-62,14",
  "30,-228,50 33,-168,27 39,-95,14.5 36,-22,9 40,-3,13",
].map(pairs);
const HIND = [
  "-72,-264,18 -78,-255,14 -84,-247,11 -90,-241,7 -95,-236,4",
  "-82,-264,30 -70,-238,20 -92,-222,14 -88,-210,12 -74,-206,9",
  "-82,-238,62 -74,-182,36 -99,-130,15 -92,-78,10 -87,-62,14",
  "-80,-234,56 -73,-172,35 -98,-102,14 -91,-22,9 -86,-3,13",
].map(pairs);
const TAIL = [
  "-116,-285,23 -128,-285,18 -139,-285,13 -150,-285,8 -160,-285,2",
  "-110,-271,28 -145,-263,19 -178,-251,12 -208,-240,7 -236,-233,2",
  "-114,-262,12 -130,-238,6 -137,-210,4.5 -135,-184,3.4 -133,-164,3",
  "-111,-244,12 -129,-214,5.5 -136,-180,3.8 -133,-150,3 -131,-126,2.6",
].map(pairs);
/** The level its feet reach. A fish has none, so this is only somewhere below it. */
const GROUND = [-150, -204, -60, 0];
// The big vessel, from the top of the heart over the arch and back along the spine.
const VESSEL = [
  "59,-259 73,-265 79,-278 70,-291 50,-298 10,-300 -60,-297",
  "47,-258 61,-269 66,-282 56,-293 38,-298 0,-299 -60,-294",
  "47,-236 61,-255 62,-275 47,-287 21,-285 -20,-276 -80,-268",
  "47,-236 62,-256 63,-276 47,-288 20,-284 -20,-268 -80,-252",
].map(pairs);
const HEART = [[53, -254, 16], [44, -254, 17], [44, -226, 41], [44, -225, 45]];
const HOOK = ["79.6,-282.8 75.4,-280.4 72.2,-276.4 72.6,-271.8 76.4,-269", "55,-285 52.8,-281.6 52,-277.6 54,-274.4 58,-273", "37.4,-271.5 36.9,-265.8 40.7,-261.6 46.4,-261.4 50.6,-265.2", "37.4,-271.5 36.9,-265.8 40.7,-261.6 46.4,-261.4 50.6,-265.2"].map(pairs);
// Before there is a neck: the nerve on its way to the vessel, and from the gill back to it.
const PASSING = [["90.2,-293.4 88.2,-290.4 86,-287.2 83.8,-284", "83.6,-263.8 83.2,-264.8 82.6,-266.2 81.6,-268.2"], ["86,-293 78,-292 70,-290 62,-289", "81,-271 76,-270.5 71,-270.5 65,-271"]].map(k => k.map(pairs));
/** Brain and voice box (the last gill, in a fish) in head coordinates, then the eye with its size. */
const BRAIN = [[16, -14, 19], [14, -10, 18], [10, -4.5, 21], [10, -5, 21]];
const VOICE = [[4, 22, 7], [2, 14, 7], [8, 27, 10], [8, 28, 10]];
const EYE = [[44, -7, 6.3], [36, -10, 5], [28, -4, 4.4], [28, -4.8, 4.2]];

const curve = (pts: number[][], n = 9): number[][] => {
  const out: number[][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
    for (let j = 0; j < n; j++) {
      const k = j / n;
      out.push(b.map((_, q) => .5 * (2 * b[q] + (c[q] - a[q]) * k + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * k * k + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * k ** 3)));
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
};
/** The same through points at uneven distances: it bends evenly where they crowd, with no kink. */
const supple = (pts: number[][], n = 12): number[][] => {
  const gap = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]) || .01), last = pts.length - 1;
  const lean = pts.map((p, i) => p.map((_, q) => {
    const a = i && (p[q] - pts[i - 1][q]) / gap[i - 1], b = i < last ? (pts[i + 1][q] - p[q]) / gap[i] : 0;
    return !i ? b : i === last ? a : (a * gap[i] + b * gap[i - 1]) / (gap[i - 1] + gap[i]);
  }));
  const out = pts.slice(1).flatMap((b, i) => Array.from({ length: n }, (_, j) => {
    const k = j / n, a = pts[i];
    return b.map((_, q) => a[q] * (1 + 2 * k) * (1 - k) ** 2 + b[q] * k * k * (3 - 2 * k) + gap[i] * (lean[i][q] * k * (1 - k) ** 2 + lean[i + 1][q] * k * k * (k - 1)));
  }));
  return [...out, pts[last]];
};
/** A closed shape. All of them turn the same way, so that overlapping ones join. */
const shape = (pts: number[][]) => {
  let area = 0;
  pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
  const path = new Path2D();
  for (const p of area < 0 ? pts.slice().reverse() : pts) path.lineTo(p[0], p[1]);
  path.closePath();
  return path;
};
export const open = (pts: number[][]) => {
  const path = new Path2D();
  for (const p of pts) path.lineTo(p[0], p[1]);
  return path;
};

/** A line that can be followed by distance: `at(0)` to `at(1)`. */
export function route(pts: number[][]) {
  const sum = [0];
  for (let i = 1; i < pts.length; i++) sum.push(sum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const length = sum[sum.length - 1];
  const at = (u: number): P => {
    const d = clamp(u) * length, i = Math.max(1, sum.findIndex(x => x >= d)), k = (d - sum[i - 1]) / (sum[i] - sum[i - 1] || 1);
    return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)];
  };
  const part = (from: number, to: number) => {
    return open([at(from), ...pts.filter((_, i) => sum[i] > from * length && sum[i] < to * length), at(to)]);
  };
  return { length, at, part, pts };
}
export type Route = ReturnType<typeof route>;

interface Limb { path: Path2D; left: number[][]; right: number[][]; pts: number[][]; at(a: number, b: number): P; }
function limb(joints: number[][]): Limb {
  const pts = curve(joints, 8), left: number[][] = [], right: number[][] = [];
  pts.forEach(([x, y, w], i) => {
    const [a, b] = [pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)]];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d * w / 2, ny = (b[0] - a[0]) / d * w / 2;
    left.push([x - nx, y - ny]);
    right.push([x + nx, y + ny]);
  });
  const at = (a: number, b: number): P => {
    const i = Math.min(pts.length - 1, Math.round(a * 8));
    return [lerp(left[i][0], right[i][0], (b + 1) / 2), lerp(left[i][1], right[i][1], (b + 1) / 2)];
  };
  return { path: shape([...left, ...right.slice().reverse()]), left, right, pts, at };
}

/** One step of a walk: the foot rests while the body passes over it, then lifts and swings on. */
function stride(joints: number[][], phase: number, size: number, foot: number) {
  const p = phase - Math.floor(phase);
  const swing = p > .6 ? (p - .6) / .4 : 0;
  const x = size * (swing ? -1 + 2 * ease(swing, 0, 1) : 1 - 2 * p / .6), up = Math.sin(swing * Math.PI) * size * .55 * foot;
  const reach = [0, .3, .62, .92, 1], lift = [0, .12, .62, .9, .8];
  return joints.map(([a, b, w], i) => [a + x * reach[i] + (i === 2 ? up * .5 : 0), b - up * lift[i], w]);
}

export interface Creature {
  g: Pose; t: number;
  /** A point of the body: `s` runs 0 to 9 from tail to head, `v` from the back to the belly. */
  at(s: number, v: number): P;
  head(u: number, v: number): P;
  body: Path2D; skull: Path2D; near: Limb[]; far: Limb[]; tail: Limb;
  nerve: Route; vessel: Route; heart: number[]; brain: P; voice: P; eye: P; ground: number; chew: number;
}

export function creature(g: Pose, t: number, walk = 0, chewing = 0, pace = 1): Creature {
  const back = curve(between(BACK, g.body)), belly = curve(between(BELLY, g.body));
  const at = (s: number, v: number): P => {
    const i = clamp(s, 0, 9) * 9, a = Math.min(80, Math.floor(i)), k = i - a;
    const side = (e: number[][], q: number) => lerp(e[a][q], e[a + 1][q], k);
    return [lerp(side(back, 0), side(belly, 0), v), lerp(side(back, 1), side(belly, 1), v)];
  };
  const [hx, hy, tilt] = between(JOINT.map(j => [j]), (g.head + g.body) / 2)[0];
  const turn = tilt + .02 * Math.sin(t * .9), cos = Math.cos(turn), sin = Math.sin(turn);
  // The head is carried by the neck, whatever stage each has reached.
  const head = (u: number, v: number): P => [hx + u * cos - v * sin, hy + u * sin + v * cos];
  const chew = chewing * Math.sin(t * 5.2);
  const jaw = between(HEAD, g.head).map(([u, v], i) => i > 9 && i < 15 ? head(u + chewing * 1.1 * Math.cos(t * 5.2), v + .9 * chew + .9 * chewing) : head(u, v));
  const ring = curve([...jaw, jaw[0]], 6);
  const fore = between(FORE, g.limb), hind = between(HIND, g.limb), feet = clamp(g.limb);
  const step = walk * value([5, 15, 26, 34], g.limb), beat = t * pace;
  const leg = (joints: number[][], phase: number, far: number) =>
    limb(stride(joints, beat + phase, step, feet).map(([x, y, w], i) => [x + far * lerp(6, 15 * Math.min(1, .15 + i * .45), feet), y - far * lerp(6, 3, feet), w * (1 - far * (.28 - .06 * i))]));
  const sway = Math.sin(t * 1.7);
  const tail = limb(between(TAIL, g.tail).map(([x, y, w], i) => [x + sway * i * i * .32 * clamp(g.tail - .4), y + (1 - clamp(g.tail - 1)) * i * i * .22 * Math.sin(t * 3.4 - i * .5), w]));
  const spot = (keys: number[][]) => between(keys.map(k => [k]), g.head)[0];
  const [b, v] = [spot(BRAIN), spot(VOICE)];
  const brain = head(b[0], b[1]), voice = head(v[0], v[1]);
  // The nerve comes down beside the spine, turns under the vessel and climbs in front of it.
  const hook = between(HOOK, g.body), short = clamp(g.body - 1), start = head(b[0] - 4, b[1] + 3);
  const [down, up] = [0, 1].map(side => (side ? [8.25, 7.8, 7, 6.2] : [8.75, 8, 7, 6.2]).map((s, i) => {
    const early = [0, 1].map(q => lerp(PASSING[0][side][i][q], PASSING[1][side][i][q], clamp(g.body)));
    return at(s, side ? .63 : .45).map((x, q) => lerp(early[q], x, short));
  }));
  const nerve = route(supple([start, ...down, ...hook, ...up.reverse(), voice]));
  return {
    g, t, at, head, chew,
    body: shape([...back, ...belly.slice().reverse()]), skull: shape(ring), tail,
    near: [leg(hind, 0, 0), leg(fore, .22, 0)], far: [leg(hind, .5, 1), leg(fore, .72, 1)],
    nerve, vessel: route(curve(between(VESSEL, g.body), 12)), heart: between(HEART.map(k => [k]), g.body)[0], brain, voice,
    eye: head(...(spot(EYE).slice(0, 2) as P)), ground: value(GROUND, g.limb),
  };
}

// ---------- the coat ----------

const brown = () => mix(mix(C.energy, C.selfish, .42), C.ink, .42);
/** Patches of a giraffe, worked out once on the finished animal and kept in body coordinates. */
let coat: number[][][] | undefined;
function patches() {
  if (coat) return coat;
  const rand = brushRandom(4127), a = creature(pose(3), 0);
  const size = (s: number) => s < 5 ? 20 : lerp(18, 9.5, (s - 5) / 4);
  const seeds: number[][] = [];
  for (let n = 0; n < 9000; n++) {
    const s = -.2 + 9.3 * rand(), v = -.08 + 1.16 * rand(), [x, y] = a.at(s, v), r = size(s);
    if (seeds.every(q => Math.hypot(q[0] - x, q[1] - y) > (q[2] + r) / 2)) seeds.push([x, y, r]);
  }
  const lines = Array.from({ length: 226 }, (_, i) => { const s = i / 25; return [s, ...a.at(s, 0), ...a.at(s, 1)]; });
  const onBody = (x: number, y: number) => {
    let best = [0, 0], miss = 1e9;
    for (const [s, x0, y0, x1, y1] of lines) {
      const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), off = Math.abs((x - x0) * dy - (y - y0) * dx) / l;
      const v = ((x - x0) * dx + (y - y0) * dy) / l / l;
      if (off < miss && v > -.4 && v < 1.4) { miss = off; best = [s, v]; }
    }
    return best;
  };
  coat = seeds.map(([x, y, r]) => {
    // Each patch is what is nearer to its own seed than to any other, less a pale seam.
    let cell: number[][] = Array.from({ length: 16 }, (_, i) => [x + r * 1.05 * Math.cos(i * Math.PI / 8), y + r * 1.05 * Math.sin(i * Math.PI / 8)]);
    for (const [u, w] of seeds) {
      const d = Math.hypot(u - x, w - y);
      if (!d || d > 2.4 * r) continue;
      const nx = (u - x) / d, ny = (w - y) / d, edge = d / 2 - lerp(.9, 1.7, clamp((r - 9) / 10));
      const side = (p: number[]) => (p[0] - x) * nx + (p[1] - y) * ny - edge;
      cell = cell.flatMap((p, i) => {
        const q = cell[(i + 1) % cell.length], a = side(p), b = side(q);
        const cut = [lerp(p[0], q[0], a / (a - b)), lerp(p[1], q[1], a / (a - b))];
        return a <= 0 ? b <= 0 ? [p] : [p, cut] : b <= 0 ? [cut] : [];
      });
    }
    // Soften the corners, as a wet brush would.
    const soft = cell.flatMap((p, i) => {
      const q = cell[(i + 1) % cell.length], j = () => (rand() - .5) * r * .07;
      return [[lerp(p[0], q[0], .22) + j(), lerp(p[1], q[1], .22) + j()], [lerp(p[0], q[0], .78) + j(), lerp(p[1], q[1], .78) + j()]];
    });
    return soft.map(p => onBody(p[0], p[1]));
  });
  return coat;
}

const coatInks = () => {
  const fish = mix(C.membrane, C.ok, .3), newt = mix(C.ok, C.energy, .5), dun = mix(C.energy, C.selfish, .36);
  return { base: [mix(fish, C.paper, .62), mix(newt, C.paper, .5), mix(dun, C.paper, .5), mix(C.energy, C.paper, .72)],
    dark: [mix(fish, C.ink, .42), mix(newt, C.ink, .5), mix(dun, C.ink, .4), brown()] };
};
const tone = (keys: string[], g: number) => { const i = Math.min(2, Math.floor(g)); return mix(keys[i], keys[i + 1], g - i); };

/**
 * Paint the animal. `zoom` keeps the pen the same width on screen. `clear` turns the
 * skin to pale glass, 0 to 1, for the organs that are painted over it.
 */
export function skin(c: Pen, a: Creature, zoom: number, clear = 0) {
  const { g, t } = a, px = (n: number) => n / zoom;
  const inks = coatInks(), base = mix(tone(inks.base, g.body), C.paper, .8 * clear), dark = tone(inks.dark, g.body);
  const edge = mix(dark, C.ink, .55), shade = 1 - .72 * clear;
  const fishy = clamp(1 - g.tail), finny = clamp(1 - g.limb), mammal = clamp(g.head - 1), tall = clamp(g.body - 2);
  const legInk = mix(base, dark, .16 * shade);
  c.save();
  c.lineCap = c.lineJoin = "round";

  // Fins behind the body.
  const fin = (pts: number[][], from: P, alpha: number) => faded(c, alpha, () => {
    const path = shape(curve([...pts, pts[0]], 5));
    fill(c, path, mix(base, dark, .2 * shade));
    c.save();
    c.clip(path);
    const rays = new Path2D();
    for (let i = 0; i <= 26; i++) {
      const p = pts[0].map((_, q) => { const f = i / 26 * (pts.length - 1), n = Math.min(pts.length - 2, Math.floor(f)); return lerp(pts[n][q], pts[n + 1][q], f - n); });
      rays.moveTo(...from);
      rays.lineTo(lerp(from[0], p[0], 1.1), lerp(from[1], p[1], 1.1));
    }
    line(c, rays, wash(edge, .5), px(.8));
    c.restore();
    line(c, path, edge, px(1.6));
  });
  const beat = Math.cos(t * 3.4);
  if (fishy > .01) {
    const tx = (x: number) => -126 + (x + 126) * (.88 + .12 * beat) * lerp(.55, 1, fishy), ty = (y: number) => a.tail.pts[20][1] + (y + 285) * lerp(.35, 1, fishy);
    fin([[-124, -296], [-150, -318], [-187, -335], [-180, -307], [-191, -285], [-180, -263], [-187, -235], [-150, -252], [-124, -274]].map(([x, y]) => [tx(x), ty(y)]), [-104, -285], clamp(fishy * 2));
    for (const [s, v, dir] of [[2.5, 0, 1], [.95, 0, 1], [1, 1, -1]]) {
      const p = a.at(s + .55, v), q = a.at(s - .45, v), h = (30 - 6 * (s < 2 ? 1 : 0)) * fishy * dir, lean = 24 + 3 * beat;
      fin([[p[0], p[1] + 3 * dir], [p[0] - lean * .8, p[1] - h * .85], [p[0] - lean * 1.35, p[1] - h], [q[0] - 9, q[1] - h * .35], [q[0], q[1] + 3 * dir]], [p[0], p[1] + 14 * dir], clamp(fishy * 2));
    }
  }

  const paddle = (l: Limb, far: boolean) => faded(c, clamp(finny * 1.6), () => {
    const o = l.at(1, 0), e = l.pts[l.pts.length - 1], len = 46, dir = Math.atan2(e[1] - o[1], e[0] - o[0]) + .13 * Math.sin(t * 2.6 + (far ? 1 : 0));
    fin([[-.5, .3], [-.5, .62], [-.42, .95], [-.2, 1.2], [.02, 1.22], [.24, 1.0], [.42, .68], [.5, .3]].map(([f, r]) =>
      [o[0] + Math.cos(dir + f) * r * len * finny, o[1] + Math.sin(dir + f) * r * len * finny]), o, 1);
  });
  const foot = (l: Limb, ink: string) => {
    const n = l.pts.length - 1, [x, y, w] = l.pts[n], hoof = clamp(g.limb - 1), toes = clamp(g.limb) * (1 - hoof);
    if (toes > .02) faded(c, toes, () => {
      const p = new Path2D();
      for (let i = 0; i < 5; i++) { p.moveTo(x - 7, y - 1); p.lineTo(x + 7 + 3 * Math.sin(i * 1.3), y - 5 + i * 2.2); }
      line(c, p, edge, px(1.4) + 4.4);
      line(c, p, ink, 4);
    });
    if (hoof > .02) faded(c, hoof, () => {
      const p = shape([[x - w * .46, y - 5], [x + w * .36, y - 5], [x + w * .66, y + 3], [x - w * .5, y + 3]]);
      fill(c, p, mix(edge, C.ink, .35));
      line(c, open([[x + w * .06, y - 5], [x + w * .16, y + 3]]), wash(C.paper, .5), px(1));
    });
  };
  const farInk = mix(legInk, dark, .3 * shade);
  for (const l of a.far) {
    paddle(l, true);
    line(c, l.path, edge, px(3));
    fill(c, l.path, farInk);
    legCoat(c, l, dark, tall * .55 * shade);
    foot(l, farInk);
  }
  // Tail: a tuft on a mammal.
  const tuft = clamp(g.tail - 1), end = a.tail.pts[a.tail.pts.length - 1];
  if (tuft > .02) {
    const hair = new Path2D(), sway = Math.sin(t * 1.7 - .6) * 5;
    for (let i = 0; i < 11; i++) {
      hair.moveTo(end[0] - 1.4 + i * .28, end[1] - 6);
      hair.quadraticCurveTo(end[0] - 5 + i, end[1] + 10 * tuft, end[0] - 4 + i * .8 + sway, end[1] + (20 + 5 * Math.sin(i * 2.3)) * tuft);
    }
    line(c, hair, wash(mix(edge, C.ink, .5), 1 - .6 * clear), 1.1);
  }

  const near = a.near;
  const whole = new Path2D();
  whole.addPath(a.body);
  whole.addPath(a.tail.path);
  for (const l of near) if (g.limb > .02) whole.addPath(l.path);
  whole.addPath(a.skull);
  ears(c, a, edge, legInk, px, shade, true);
  line(c, whole, edge, px(3.4));
  fill(c, whole, base);
  c.save();
  c.clip(whole);
  const pool = (s: number, v: number, rx: number, ry: number, ink: string, alpha: number, seed: number) => bloom(c, ...a.at(s, v), rx, ry, ink, alpha * shade, seed);
  for (const [s, v, rx, ry, k] of [[.6, .1, 40, 26, .3], [2.4, .02, 52, 26, .3], [4.4, .05, 48, 30, .28], [6.5, .05, 34, 30, .26], [8, .1, 26, 22, .22], [1.2, .7, 34, 30, .16], [4.7, .75, 34, 40, .16]])
    pool(s, v, rx, ry, dark, k, 13 + s * 7);
  pool(3, .55, 50, 26, C.paper, .3, 5);
  pool(2.8, 1, 74, 22, mix(C.ink, C.membrane, .4), .2, 21);
  if (tall > .01) {
    // Lighter and darker patches, so the coat reads as painted by hand.
    const tones = [new Path2D(), new Path2D(), new Path2D()];
    patches().forEach((cell, i) => {
      const p = tones[i * 7 % 3];
      cell.forEach(([s, v], j) => { const q = a.at(s, v); if (j) p.lineTo(...q); else p.moveTo(...q); });
      p.closePath();
    });
    faded(c, tall * (1 - .87 * clear), () => tones.forEach((p, i) => fill(c, p, mix(dark, [C.energy, C.selfish, C.ink][i], [.1, .07, .1][i]))));
  }
  for (const l of near) legCoat(c, l, dark, tall * (1 - .87 * clear));
  if (g.body < 1) {
    const scales = new Path2D();
    for (let i = 0; i < 74; i++) for (let j = 1; j < 11; j++) {
      const s = i * .118 + (j % 2) * .059, p = a.at(s, j / 11 - .04), q = a.at(s, j / 11 + .05), m = a.at(Math.max(0, s - .075), j / 11);
      scales.moveTo(...p);
      scales.quadraticCurveTo(...m, ...q);
    }
    line(c, scales, wash(edge, .5 * (1 - g.body) * shade), px(.9));
  }
  const newt = 1 - Math.min(1, Math.abs(g.body - 1));
  if (newt > .02) for (let i = 0, r = brushRandom(31); i < 46; i++) dot(c, ...a.at(r() * 9, .06 + r() * .5), 1.6 + r() * 4.2, wash(dark, .34 * newt * shade));
  // Pools on the head, and the face darkening towards the muzzle.
  bloom(c, ...a.head(20, -14), 26, 12, dark, .26 * shade, 40);
  bloom(c, ...a.head(58, 6), 15, 13, dark, .34 * shade * (.4 + .6 * mammal), 41);
  bloom(c, ...a.head(24, 6), 16, 9, C.paper, .4 * shade, 42);
  // Strokes gathered on the shaded side of the form.
  const cuts = new Path2D();
  for (let s = .1; s < 8.9; s += .052) {
    cuts.moveTo(...a.at(s, 1.02));
    cuts.lineTo(...a.at(s + .1, .9 - .05 * Math.sin(s * 5)));
  }
  line(c, cuts, wash(edge, .5 * (1 - .5 * clear)), px(.75));
  c.scale(.45, .45);
  const all = new Path2D();
  all.rect(-900, -1400, 1700, 1500);
  // Seen from very near, its own dots would show.
  grain(c, all, (.5 - .25 * clear) * (1 - ease(zoom, 6, 10)));
  c.restore();

  for (const l of near) if (g.limb > .02) {
    // The front of the thigh and shoulder show against the belly.
    const from = g.limb > 1.5 ? 6 : 3;
    faded(c, clamp(g.limb) * (1 - .5 * clear), () => { line(c, open(l.left.slice(from)), edge, px(1.6)); line(c, open(l.right.slice(from)), edge, px(1.6)); });
    foot(l, legInk);
  }
  for (const l of near) paddle(l, false);
  if (mammal > .01) {
    // Mane.
    const hair = new Path2D();
    for (let i = 0; i < 520; i++) {
      const s = 5.1 + i / 520 * 3.95, p = a.at(s, .015), q = a.at(Math.min(9, s + .12), 0), n = a.at(s, -.12 - .02 * Math.sin(i * 1.9)), w = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1;
      const h = (3.1 + 1.1 * Math.sin(i * 2.4) * Math.sin(i * .37)) * Math.min(1, (s - 5.05) * 1.2, (9.1 - s) * 1.6);
      hair.moveTo(...p);
      hair.lineTo(lerp(p[0], q[0], .6) + (n[0] - p[0]) / w * h, lerp(p[1], q[1], .6) + (n[1] - p[1]) / w * h);
    }
    line(c, hair, wash(mix(dark, C.ink, .2), mammal * (1 - .6 * clear)), .62);
  }
  face(c, a, edge, base, px, clear);
  ears(c, a, edge, legInk, px, shade, false);
  c.restore();
}

/** Patches down the legs, smaller and paler towards the hoof. */
function legCoat(c: Pen, l: Limb, ink: string, alpha: number) {
  if (alpha < .01) return;
  const rand = brushRandom(77 + Math.round(Math.abs(l.pts[0][0])));
  faded(c, alpha, () => {
    c.save();
    c.clip(l.path);
    for (let a = .1, row = 0; a < 2.6; row++) {
      const da = lerp(.3, .13, clamp(a / 2.6)), across = a < 1 ? 3 : 2;
      for (let j = 0; j < across; j++) {
        const b0 = -1 + 2 * j / across + (row % 2 ? .22 : -.1), b1 = b0 + 2 / across - .16, w = () => (rand() - .5) * .1;
        const q = [[a + .02, b0 + .1], [a + w() * da, (b0 + b1) / 2], [a + .03, b1 - .08], [a + da * .5, b1 + w()], [a + da * .84, b1 - .12], [a + da * .9, (b0 + b1) / 2], [a + da * .82, b0 + .12], [a + da * .45, b0 + w()]];
        fill(c, shape(q.map(([x, y]) => l.at(clamp(x, 0, 4), y))), wash(ink, lerp(.95, .4, clamp(a / 2.6))));
      }
      a += da;
    }
    c.restore();
  });
}

function ears(c: Pen, a: Creature, edge: string, ink: string, px: (n: number) => number, shade: number, far: boolean) {
  const mammal = clamp(a.g.head - 1), horn = clamp(a.g.head - 1.6) / 1.4;
  if (mammal < .02) return;
  // An ear flicks now and then.
  const f = a.t % 4.3, flick = far ? 0 : Math.exp(-((f - 2.1) ** 2) * 60) * .6 - Math.exp(-((f - 2.35) ** 2) * 60) * .45;
  const root = a.head(far ? 4 : -1, far ? -12 : -8), dir = (far ? -1.95 : -2.75) + flick, L = 23 * mammal;
  if (horn > .01) {
    const foot = a.head(far ? 19 : 12, far ? -14 : -13), top: P = [foot[0] - 3 + (far ? 3 : 0), foot[1] - 23 * horn];
    const stem = shape([[foot[0] - 3.6, foot[1] + 3], [top[0] - 2.3, top[1]], [top[0] + 2.3, top[1]], [foot[0] + 4, foot[1] + 3]]);
    fill(c, stem, far ? mix(ink, edge, .25) : ink);
    line(c, open([[foot[0] - 3.6, foot[1] + 3], [top[0] - 2.3, top[1]]]), edge, px(1.6));
    line(c, open([[top[0] + 2.3, top[1]], [foot[0] + 4, foot[1] + 3]]), edge, px(1.6));
    c.beginPath();
    c.ellipse(top[0], top[1] - .5, 3.7, 3.3, 0, 0, 7);
    c.fillStyle = mix(edge, C.ink, .4);
    c.fill();
    const tuft = new Path2D();
    for (let i = -3; i < 4; i++) { tuft.moveTo(top[0] + i, top[1]); tuft.lineTo(top[0] + i * 1.35, top[1] - 5.4 + Math.abs(i) * .5); }
    line(c, tuft, mix(edge, C.ink, .4), .9);
  }
  c.save();
  c.translate(...root);
  c.rotate(dir);
  c.scale(L / 23, L / 23);
  const leaf = new Path2D("M0 -3C6 -9 17 -7.5 24 0C16 5 6 6 0 3Z");
  fill(c, leaf, far ? mix(ink, edge, .25) : ink);
  fill(c, "M4 -1.4C9 -5 16 -4 21 0C14 2 8 2.6 4 1Z", wash(edge, .42 * shade));
  line(c, leaf, edge, px(1.6) * 23 / L);
  c.restore();
}

function face(c: Pen, a: Creature, edge: string, base: string, px: (n: number) => number, clear: number) {
  const { g, t } = a, r = value(EYE.map(e => e[2]), g.head), mammal = clamp(g.head - 1), fish = clamp(1 - g.head);
  // A fish has no eyelids, so it never blinks.
  const f = (t + 1.2) % 3.7, blink = Math.exp(-((f - 1.5) ** 2) * 260) * (1 - fish);
  c.save();
  c.translate(...a.eye);
  c.beginPath();
  c.ellipse(0, 0, r * 1.18, r, .2, 0, 7);
  fill(c, shape(Array.from({ length: 72 }, (_, i) => [r * 1.4 * Math.cos(i * .0873), r * 1.2 * Math.sin(i * .0873)])), mix(base, edge, .35));
  c.fillStyle = mix(C.energy, mix(C.selfish, C.ink, .5), .2 + .75 * clamp(g.head * 1.3 - .2));
  c.fill();
  c.lineWidth = px(1.5);
  c.strokeStyle = edge;
  c.stroke();
  dot(c, 0, 0, r * lerp(.52, .68, mammal), C.ink);
  dot(c, r * .3, -r * .32, r * .2, C.card);
  if (blink > .03) {
    c.save();
    c.beginPath();
    c.ellipse(0, 0, r * 1.22, r * 1.05, .2, 0, 7);
    c.clip();
    c.fillStyle = mix(base, edge, .3);
    c.fillRect(-9, -9, 18, 9 - r + 2 * r * blink);
    c.restore();
  }
  if (mammal > .02) faded(c, mammal, () => {
    const lash = new Path2D("M-" + r * 1.3 + " -1Q0 " + -r * 1.5 + " " + r * 1.35 + " -.4");
    line(c, lash, edge, px(2.6));
    const hairs = new Path2D(), drop = blink * r * 1.5;
    for (let i = 0; i < 9; i++) { const k = -1 + i / 4, y = -r * (1.05 - .62 * k * k) + drop; const w = Math.max(.24, px(.7)); hairs.moveTo(k * r * 1.2 - w, y); hairs.quadraticCurveTo(k * r * 1.5, y - 1.4, k * r * 1.9 + 1, y - 2.6 + Math.abs(k)); hairs.quadraticCurveTo(k * r * 1.5 + w, y - .8, k * r * 1.2 + w, y); }
    fill(c, hairs, mix(edge, C.ink, .6));
  });
  c.restore();
  const w = (u: number, v: number) => a.head(u, v);
  const nose = between(["63,1", "61,1", "57,2.6", "60.5,3"].map(pairs), g.head)[0], lip = between([[[66, 9.5]], [[64, 8]], [[59, 11.5]], [[62, 11.5]]], g.head)[0];
  c.save();
  c.translate(...w(nose[0], nose[1]));
  c.rotate(.5 + .5 * mammal);
  c.beginPath();
  c.ellipse(0, 0, 1.6 + 1.1 * mammal, 1 + .1 * mammal, 0, 0, 7);
  c.fillStyle = edge;
  c.fill();
  c.restore();
  const mouth = new Path2D(), back = lerp(22, 17, mammal);
  mouth.moveTo(...w(lip[0] + 1, lip[1]));
  mouth.quadraticCurveTo(...w(lip[0] - back * .5, lip[1] + .6 + a.chew * .8), ...w(lip[0] - back, lip[1] - 2.4 + 2 * fish));
  line(c, mouth, edge, px(1.6));
  // The gill cover of a fish.
  if (fish > .02) faded(c, fish * (1 - clear), () => {
    const cover = new Path2D();
    cover.moveTo(...w(12, -21));
    cover.bezierCurveTo(...w(-8, -14), ...w(-10, 14), ...w(10, 27));
    line(c, cover, edge, px(2));
    const small = new Path2D();
    small.moveTo(...w(22, -10));
    small.bezierCurveTo(...w(12, -4), ...w(13, 10), ...w(24, 16));
    line(c, small, wash(edge, .5), px(1.1));
  });
}

// ---------- the inside ----------

const flesh = () => mix(C.selfish, C.ink, .12);

/** The vessel, growing thinner on its way along the spine. */
function tube(c: Pen, way: Route, width: number, zoom: number) {
  const n = 60, w = (i: number) => width * (1 - .8 * clamp((i / n - .45) / .55));
  for (const [ink, k, rim] of [[mix(C.selfish, C.ink, .5), 1, 2.6 / zoom], [flesh(), 1, 0], [mix(C.selfish, C.paper, .32), .34, 0]] as const)
    for (let i = 0; i < n; i++) line(c, open([way.at(i / n), way.at((i + 1) / n)]), ink, w(i) * k + rim);
}

/** Heartbeat: a quick squeeze and an echo. */
export const heartbeat = (t: number) => { const p = t * 1.05 % 1; return Math.exp(-((p - .12) ** 2) * 320) + .55 * Math.exp(-((p - .34) ** 2) * 320); };

export function heart(c: Pen, x: number, y: number, size: number, t: number) {
  const k = size * (1 + .075 * heartbeat(t)) / 50;
  const image = cached("giraffe-heart", () => plate(336, 276, c => {
    c.scale(6, 6);
    const path = new Path2D("M28 8C19 2 9 7 5 15C-1 28 20 40 36 40Q43 39 48 25C55 7 42 3 35 8Q32 5 28 8Z");
    fill(c, path, mix(C.selfish, C.paper, .3));
    c.save();
    c.clip(path);
    bloom(c, 24, 16, 35, 21, C.selfish, .8, 32);
    bloom(c, 37, 34, 24, 16, C.ink, .36, 13);
    bloom(c, 17, 13, 11, 7, C.paper, .4, 8);
    grain(c, path, .55);
    const cuts = new Path2D();
    for (let i = 0; i < 13; i++) { cuts.moveTo(1 + i * 2.5, 12); cuts.quadraticCurveTo(6 + i * 2.3, 27, 24 + i * 1.7, 37); }
    line(c, cuts, wash(C.paper, .4), .4);
    line(c, "M30 9C27 18 31 29 40 36M30 17Q23 20 20 28M33 25Q39 23 43 17", wash(mix(C.selfish, C.ink, .6), .75), .8);
    c.restore();
    line(c, path, mix(C.selfish, C.ink, .55), 1.1);
  }));
  c.drawImage(image, x - 27 * k, y - 22 * k, 56 * k, 46 * k);
}

export function brain(c: Pen, x: number, y: number, size: number, tilt: number, lit: number, zoom: number, alpha = 1) {
  faded(c, alpha, () => {
    c.save();
    c.translate(x, y);
    c.rotate(tilt);
    c.scale(size / 47, size / 47);
    c.translate(-154, -63);
    const path = new Path2D("M139 68C128 60 140 49 149 53C154 42 172 52 171 58C185 66 167 76 158 70Q144 79 139 68Z");
    fill(c, path, mix(mix(C.selfish, C.paper, .72), mix(C.membrane, C.paper, .3), lit));
    line(c, "M147 53Q152 56 148 61T152 70M158 52Q155 60 161 59T168 69M138 60Q143 57 144 65M165 55Q162 60 171 63", wash(C.ink, .6), 1.1);
    line(c, path, mix(C.ink, C.membrane, .35 * lit), 1.8 / zoom * 47 / size);
    c.restore();
  });
}

export function voicebox(c: Pen, x: number, y: number, size: number, tilt: number, lit: number, dark: number, zoom: number, alpha = 1) {
  faded(c, alpha, () => {
    c.save();
    c.translate(x, y);
    c.rotate(tilt);
    c.scale(size / 20, size / 20);
    const path = new Path2D("M-9 -10Q0 -6 9 -11L7.5 2Q7 10 5 11H-5Q-7 10 -7.5 2Z");
    fill(c, path, mix(mix(mix(C.machine, C.paper, .55), mix(C.membrane, C.paper, .15), lit), mix(C.dead, C.ink, .35), dark));
    line(c, "M-7 0Q0 3.4 7 0M-6.4 5Q0 8 6.4 5M0 -7.6V1.5", wash(C.ink, .65), 1.2);
    line(c, path, mix(C.ink, C.membrane, .35 * lit), 1.8 / zoom * 20 / size);
    c.restore();
  });
}

export interface Inside {
  /** How much of the nerve is drawn, from the brain, and how strongly the rest is hinted at. */
  nerve?: number; hint?: number;
  /** Bright signals on it, at these fractions of its length. */
  signals?: number[];
  brain?: number; voice?: number; dark?: number;
  /** Draw brain and voice box this much larger, when the whole animal is small on screen. */
  large?: number;
}

/** Bones, windpipe, heart and vessels, then the nerve, which passes behind the vessel and comes back in front. */
export function inside(c: Pen, a: Creature, zoom: number, clear: number, o: Inside = {}) {
  const px = (n: number) => n / zoom, { g, t } = a, neck = clamp(g.body - 1), fish = clamp(1 - g.body);
  const bone = mix(C.paper, C.energy, .12), boneEdge = mix(C.ink, C.energy, .3);
  faded(c, clear, () => {
    // Ribs fade into the wash.
    const ribs = new Path2D();
    for (let s = 1.6; s < 5; s += .34) { ribs.moveTo(...a.at(s, .13)); ribs.bezierCurveTo(...a.at(s - .28, .4), ...a.at(s - .16, .66), ...a.at(s + .16, .82)); }
    line(c, ribs, wash(boneEdge, .22), px(1.2) + 1.6);
    line(c, ribs, wash(bone, .9), 1.6);
    const spine = (s0: number, s1: number, top: number, low: number, process: number) => {
      const m = (s1 - s0) * .07, p = new Path2D(), q = (s: number, v: number) => a.at(s0 + (s1 - s0) * s, v);
      const e = m / (s1 - s0);
      p.moveTo(...q(e, top + .02));
      p.quadraticCurveTo(...q(.28, top), ...q(.36, top - process));
      p.quadraticCurveTo(...q(.5, top - process - .02), ...q(.62, top - process * .5));
      p.quadraticCurveTo(...q(.8, top), ...q(1 - e, top - .01));
      p.quadraticCurveTo(...q(1 + e * .4, (top + low) / 2), ...q(1 - e, low));
      p.quadraticCurveTo(...q(.5, low - .055), ...q(e, low + .015));
      p.quadraticCurveTo(...q(e * 1.8, (top + low) / 2), ...q(e, top + .02));
      p.closePath();
      fill(c, p, bone);
      const cut = new Path2D();
      for (let i = 0; i < 6; i++) { cut.moveTo(...q(.14 + i * .05, low - .015)); cut.lineTo(...q(.2 + i * .05, lerp(top, low, .55))); }
      line(c, cut, wash(boneEdge, .55), px(.8));
      line(c, p, boneEdge, px(1.5));
    };
    for (let i = 0; i < 15; i++) { const s = .35 + i * .33; spine(s, s + .33, lerp(.09, .05, neck), lerp(.19, .15, neck), .035); }
    for (let i = 0; i < 7; i++) { const s = 5.3 + i * .52, k = neck * clamp((s - 5) / 1.4); spine(s, s + .52, lerp(.09, .13, k), lerp(.19, .33, k), lerp(.035, .075, k)); }
    // Windpipe, with its rings.
    faded(c, neck, () => {
      // It opens into the lung, pale so that the heart and the nerve stand out before it.
      const lung = shape(curve([[5.75, .7], [5.5, .5], [4.9, .36], [4, .3], [3.1, .32], [2.7, .42], [3.2, .62], [4, .78], [4.8, .86], [5.4, .84], [5.75, .7]].map(([s, v]) => a.at(s, v)), 8)), rose = mix(C.selfish, C.energy, .3);
      fill(c, lung, wash(mix(rose, C.paper, .66), .85));
      c.save();
      c.clip(lung);
      bloom(c, ...a.at(3.6, .7), 46, 20, rose, .22, 23);
      bloom(c, ...a.at(5, .45), 26, 16, C.paper, .4, 27);
      c.restore();
      line(c, lung, wash(mix(rose, C.ink, .35), .6), px(1.6));
      for (const v of [.48, .64]) {
        const branch = curve([a.at(5.62, .72), a.at(5.4, lerp(.7, v, .5)), a.at(5.05, v), a.at(4.7, v)], 6);
        for (const [ink, grow] of [[mix(C.machine, C.ink, .3), px(2)], [mix(C.machine, C.paper, .62), 0]] as const)
          for (let i = 0; i < branch.length - 1; i++) line(c, open([branch[i], branch[i + 1]]), ink, lerp(5, 1.4, i / branch.length) + grow);
      }
      const pipe = open(Array.from({ length: 50 }, (_, i) => a.at(5.5 + i / 49 * 3.1, lerp(.7, .82, clamp(i / 9)))));
      const w = lerp(5, 8, neck);
      line(c, pipe, mix(C.machine, C.ink, .4), w + px(2.6));
      line(c, pipe, mix(C.machine, C.paper, .62), w);
      const rings = new Path2D();
      for (let i = 0; i < 62; i++) { const s = 5.55 + i * .049, v = lerp(.7, .82, clamp((s - 5.5) / .55)), h = w * .44 / Math.hypot(a.at(s, 1)[0] - a.at(s, 0)[0], a.at(s, 1)[1] - a.at(s, 0)[1]); rings.moveTo(...a.at(s, v - h)); rings.quadraticCurveTo(...a.at(s + .03, v), ...a.at(s, v + h)); }
      line(c, rings, wash(mix(C.machine, C.ink, .4), .7), Math.max(.5, px(1)));
      // The artery to the head swells as each beat passes up it.
      const steps = 70, way = route(curve([a.vessel.at(.33), a.vessel.at(.27).map((x, q) => lerp(x, a.at(6.4, .4)[q], .45)), ...[6.6, 7.2, 7.8, 8.4, 8.9].map(s => a.at(s, .385))])), vein = Array.from({ length: steps + 1 }, (_, i) => way.at(i / steps));
      for (const [ink, grow] of [[mix(C.selfish, C.ink, .5), px(2.4)], [flesh(), 0]] as const) for (let i = 0; i < steps; i++) {
        const wave = (t * 1.05 * 1.15 - i / steps * 1.15) % 1, w = 3 * (1 + .5 * Math.exp(-(((wave + 1) % 1 - .3) ** 2) * 60));
        line(c, open([vein[i], vein[i + 1]]), ink, w + grow);
      }
    });
    // Gills hang in the throat of a fish, each on its own small vessel.
    if (fish > .02) faded(c, fish, () => {
      for (let i = 0; i < 4; i++) {
        const p = new Path2D(), u = 7 + i * 4.6;
        p.moveTo(...a.head(u + 3, -9));
        p.bezierCurveTo(...a.head(u - 6, -1), ...a.head(u - 5, 14), ...a.head(u + 3, 22));
        line(c, p, mix(C.selfish, C.paper, .58), 4.2);
        line(c, p, flesh(), 1.1);
      }
    });
    const w = value([5.4, 6, 9, 10], g.body), trunk = a.vessel;
    if (o.nerve || o.hint) wire(c, a, zoom, o);
    tube(c, trunk, w * (1 + .08 * heartbeat(t - .1)), zoom);
    heart(c, a.heart[0], a.heart[1], a.heart[2], t);
    if (o.nerve || o.hint) wire(c, a, zoom, o, turning(a));
  });
  const tilt = value(JOINT.map(j => j[2]), g.head), b = value(BRAIN.map(k => k[2]), g.head), v = value(VOICE.map(k => k[2]), g.head);
  const large = o.large ?? 1, spoken = clamp(g.head * 2 - .6);
  brain(c, ...a.brain, b * large, tilt - .1, o.brain ?? 0, zoom, Math.max(clear, o.brain ?? 0));
  voicebox(c, ...a.voice, v * 1.25 * large, lerp(.2, .45, clamp(g.head - 1)), o.voice ?? 0, o.dark ?? 0, zoom, Math.max(clear, o.voice ?? 0) * spoken);
  if (spoken < 1) faded(c, (1 - spoken) * clear, () => dot(c, ...a.voice, 1.5, mix(C.membrane, C.ink, .15)));
  for (const u of o.signals ?? []) if (u > 0 && u < 1) spark(c, a.nerve, u, zoom);
}

/** Where along the nerve it turns under the vessel. */
export function turning(a: Creature) {
  const i = 7 * 12, all = route(a.nerve.pts.slice(0, i + 1));
  return all.length / a.nerve.length;
}

function wire(c: Pen, a: Creature, zoom: number, o: Inside, from = 0) {
  const w = 3.4 / zoom ** .55, casing = w + 3 / zoom;
  const run = (u0: number, u1: number, ink: string) => {
    if (u1 <= u0) return;
    const p = a.nerve.part(u0, u1);
    c.lineCap = "butt";
    line(c, p, wash(C.card, .92), casing);
    c.lineCap = "round";
    line(c, p, ink, w);
  };
  if (o.hint) faded(c, o.hint, () => run(from, 1, mix(C.membrane, C.paper, .5)));
  run(from, o.nerve ?? 0, C.membrane);
}

/** A signal on its way: a bright bead with a short tail. */
export function spark(c: Pen, way: Route, u: number, zoom: number) {
  const tail = Math.min(u, 34 / zoom ** .8 / way.length * 2.2);
  c.save();
  c.lineCap = "round";
  for (let i = 1; i <= 5; i++) line(c, way.part(u - tail * i / 5, u), wash(mix(C.membrane, C.reporterA, .5), .2), (2.5 + (5 - i) * 1.5) / zoom ** .7 * 1.5);
  const [x, y] = way.at(u);
  dot(c, x, y, 7 / zoom ** .75, C.membrane);
  dot(c, x, y, 4.4 / zoom ** .75, C.card);
  c.restore();
}
