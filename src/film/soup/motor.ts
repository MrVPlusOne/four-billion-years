// A walking protein in a nerve fibre. It carries cargo along a track, stops dead at
// every step until an ATP happens to bump into its front foot, and is saved each
// time by the same bumping it was built to beat.
import { brushRandom, dot, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, W, clamp, during, ease, faded, ground, lerp, mix, ring, say, simulation, through, wash } from "../kit";
import { tr } from "../../i18n";
import { DEEP, NECK, POCKET, RIDE, along, crowd, fibre, haze, legCard, loose, motor, project, token, track, type Eye, type Fuel, type Pose, type Shown, type Spot, type Track } from "./motor-art";
import { oxygenPair } from "./oxygen-art";

/** Eight nanometres from one foothold to the next. */
const SITE = 8;
/** The scenery repeats after this many nanometres. */
const REPEAT = 960;

// ---------- when each step is taken ----------

/** A step with its ATP: the second it docks. The foot swings right after. */
interface Hit { at: number; site: number }
interface Plan {
  begin: number;
  /** The long flight, in seconds, and the steps taken before and during it. */
  fly: [number, number];
  before: number;
  flown: number;
  hits: Hit[];
  /** The step the whole shot turns on, and the last one. */
  lucky: Hit;
  last: Hit;
  dim: number;
}

const STRIDE = .9, SWING = .62, DOCK = .16;

function plan(m: Moments): Plan {
  const begin = m("motor"), end = m("lump");
  const fly: [number, number] = [m("motor", "几百年的路", "A trip that") - .5, m("fuel") + .3];
  const before = Math.round((fly[0] - begin) * 1.25), flown = 18;
  const stop = m("fuel", "看它停下来", "Now watch the moment"), bump = m("fuel", "碰巧撞到它的脚上", "happen to bump into");
  const irony = m("irony"), dim = m("irony", "可马达自己要用的", "And yet the motor's");
  const lucky = bump + .85, last = Math.min(m("irony", "还是靠乱撞送来的", "by bumping around") + .9, end - 1.35);
  const times: number[] = [];
  for (let t = m("fuel", "一个小分子", "one small molecule") + .3; t < stop - .5; t += 1.15) times.push(t);
  times.push(Math.max(stop + .15, times[times.length - 1] + 1.05), lucky);
  if (irony > lucky + 1.6) times.push(Math.max(lucky + 1.7, irony - .35));
  for (let t = Math.max(irony + .7, times[times.length - 1] + 1); t < dim - .5; t += .95) times.push(t);
  times.push(last);
  const hits = times.map((at, i) => ({ at, site: before + flown + i }));
  return { begin, fly, before, flown, hits, lucky: hits.find(h => h.at === lucky)!, last: hits[hits.length - 1], dim };
}

/** How many steps it has taken. The first part of each new one is the swing, the rest is the pause. */
function steps(p: Plan, t: number) {
  if (t < p.fly[0]) return p.before * Math.max(0, t - p.begin) / (p.fly[0] - p.begin);
  const u = clamp((t - p.fly[0]) / (p.fly[1] - p.fly[0])), r = .3;
  // Speeds up, cruises and slows down.
  const run = u < r ? u * u / (2 * r) : u > 1 - r ? 1 - r - (1 - u) ** 2 / (2 * r) : u - r / 2;
  let s = p.before + p.flown * run / (1 - r);
  for (const h of p.hits) s += clamp((t - h.at - DOCK) / STRIDE);
  return s;
}
const speed = (p: Plan, t: number) => (steps(p, t + .03) - steps(p, t - .03)) / .06;

/** Steady trembling: smooth noise with no memory. */
const tremble = (t: number, k: number) => (Math.sin(t * 31 + k * 9.1) + Math.sin(t * 47.3 + k * 4.7) + Math.sin(t * 19.7 + k * 2.3)) / 3;
const drift = (t: number, k: number) => (Math.sin(t * 1.9 + k * 5.1) + Math.sin(t * 3.1 + k * 2.9)) / 2;

function feetAt(s: number): { feet: [Spot, Spot]; heel: [number, number]; front: number; swing: number } {
  const n = Math.floor(s + 1e-6), swing = clamp((s - n) / SWING), go = ease(swing, 0, 1), up = Math.sin(Math.PI * go);
  const rear = n & 1, front = 1 - rear;
  const feet: Spot[] = [], heel = [0, 0];
  // The back foot goes round the far side of the front one, so that the ATP it holds stays in view.
  feet[rear] = [(n + 2 * go) * SITE, 4 + 6.5 * up, -6 * up];
  feet[front] = [(n + 1) * SITE, 4, 0];
  heel[rear] = .55 * Math.sin(2 * Math.PI * Math.min(1, go * .98)) * up;
  return { feet: feet as [Spot, Spot], heel: heel as [number, number], front, swing: s - n < 1e-5 ? 0 : swing };
}

/** The motor on its track, `s(t)` steps along. */
function pose(s: (t: number) => number, t: number, from: Spot, seed: number, hold: Pose["hold"] = [undefined, undefined], waiting = 0): Pose {
  const hinge = (t: number) => {
    const { feet } = feetAt(s(t));
    return (feet[0][0] + feet[1][0]) / 2;
  };
  const now = feetAt(s(t)), neck = hinge(t);
  // The bag hangs on an elastic stalk, so it follows half a step late.
  let late = 0;
  for (let i = 0; i < 9; i++) late += hinge(t - .05 - i * .07) / 9;
  const lag = 17 * Math.tanh((late - neck) / 17), put = (p: Spot): Spot => [p[0] + from[0], p[1] + from[1], p[2] + from[2]];
  const shake = .22 + .3 * waiting;
  const rear = 1 - now.front;
  now.feet[rear] = now.feet[rear].map((v, i) => v + (i === 1 ? .6 : 1) * shake * tremble(t, 3 + i + seed)) as Spot;
  const bagX = neck + lag * 1.1 + 2.2 * drift(t, seed) + .5 * tremble(t, 8 + seed);
  return {
    feet: [put(now.feet[0]), put(now.feet[1])], heel: now.heel, hold,
    neck: put([neck + 1, NECK + .8 * Math.sin(Math.PI * now.swing) + .3 * shake * tremble(t, 11 + seed), 0]),
    bag: put([bagX, NECK + RIDE - lag * lag / 60 + 1.2 * drift(t * 1.3, seed + 2), 3 * drift(t * .8, seed + 4)]),
    tilt: .012 * (bagX - neck) + .03 * drift(t, seed + 6),
  };
}

// ---------- the scenery ----------

const TRACKS: Track[] = [
  { y: 20, z: -300 }, { y: 210, z: -290 }, { y: -70, z: -235 }, { y: 120, z: -215 }, { y: 300, z: -150 },
  { y: -120, z: -120 }, { y: -20, z: -120 }, { y: 235, z: 90 }, { y: -110, z: 75 },
];
/** Other motors: their track, how far ahead of ours they are when the flight ends, and their pace in steps a second. */
const OTHERS: [track: number, x: number, pace: number][] = [
  [6, 150, 1.2], [6, 640, 1.2], [3, 60, 1.3], [3, 470, 1.1], [5, 330, 1.4], [5, 800, 1.3], [1, 200, 1.4], [1, 690, 1.1], [0, 330, 1.2], [2, 520, 1.3], [4, 290, 1.2], [7, 430, 1.3],
];

interface Drifter { p: Spot; size: number; kind: number; turn: number }
const clear = (y: number, z: number, r: number) => TRACKS.every(k => Math.hypot(y - k.y + DEEP, z - k.z) > 15 + r) && Math.hypot(y + DEEP, z) > 15 + r;
/** The crowd in the fibre: every one wanders at random, the small ones faster. */
const crowdOf = (begin: number) => simulation<Drifter[]>(begin, 12, 311,
  random => Array.from({ length: 330 }, () => {
    for (;;) {
      const a = random() * 7, r = 315 * Math.sqrt(random()), y = 105 + r * Math.cos(a), z = -80 + r * Math.sin(a), size = 2.4 + 4 * random() ** 2;
      if (clear(y, z, size) && Math.abs(z - 40) > 75) return { p: [random() * REPEAT, y, z], size, kind: Math.floor(random() * 3), turn: random() * 7 };
    }
  }),
  (all, _, random) => {
    for (const d of all) {
      const k = 6 / Math.sqrt(d.size), next = d.p.map(v => v + k * (random() + random() - 1)) as Spot;
      d.turn += .5 * (random() - .5);
      if (clear(next[1], next[2], d.size) && Math.hypot(next[1] - 105, next[2] + 80) < 318 && Math.abs(next[2] - 40) > 72) d.p = next;
    }
  });

// ---------- ATP ----------

/** A random walk takes this many turns a second. */
const TURNS = 13;
/** Positions at equal intervals, counted backwards from a hit. */
type Walk = Spot[];
/** How far an ATP gets along each axis in one turn. */
const HOP = 1.9;

const step = (p: Spot, random: () => number, hop = HOP) => p.map(v => v + hop * (random() + random() + random() - 1.5) * 2) as Spot;
/** Anywhere an ATP can be, near a motor whose front foot stands at the origin. */
const open = ([x, y, z]: Spot) => Math.hypot(y + DEEP, z) > 17 && Math.hypot(x, y - 4, z) > 7.5 && Math.hypot(x + 8, y - 4, z) > 7.5
  && !(Math.abs(x + 3) < 6 && Math.abs(z) < 6 && y > 0) && Math.hypot(x + 3, y - NECK - RIDE, z) > 46;

/**
 * An ATP that hits. A random walk looks the same run backwards, so walk away from
 * the pocket at random and play it in reverse. The luck is all in the seed.
 */
function walkTo(turns: number, seed: number): Walk {
  const random = brushRandom(seed);
  for (let i = 0; i < 5; i++) random();
  const w: Walk = [POCKET];
  while (w.length < turns) {
    const p = step(w[w.length - 1], random);
    if (w.length < 3 ? p[2] > POCKET[2] && p[1] > POCKET[1] : open(p) && p[1] < 70 && p[2] < 11 && p[2] > -60) w.push(p);
  }
  return w;
}
/** This one comes within a few nanometres of the foot, wanders off again, and only then hits. */
const LUCKY = 17923;
/** This one covers enough ground in its last three seconds that its path can be followed by eye. */
const LAST = 7302;
const on = (w: Walk, ago: number): Spot => {
  const u = Math.max(0, ago * TURNS), i = Math.min(w.length - 2, Math.floor(u)), k = Math.min(1, u - i);
  return w[i].map((v, j) => lerp(v, w[i + 1][j], k)) as Spot;
};
const size3 = ([x, y, z]: Spot) => Math.hypot(x, y, z);

/** ATP that never hits the foot in this shot: free walkers around the motor. */
const swarm = (begin: number) => simulation<Spot[]>(begin, TURNS, 733,
  random => Array.from({ length: 150 }, () => {
    for (;;) {
      const p: Spot = [-150 + 320 * random(), -45 + 190 * random(), -150 + 225 * random()];
      if (open(p)) return p;
    }
  }),
  (all, _, random) => {
    all.forEach((p, i) => {
      const q = step(p, random);
      if (open(q) && Math.abs(q[2] + 38) < 118 && Math.abs(q[1] - 50) < 98 && Math.abs(q[0] - 10) < 165) all[i] = q;
    });
  });

/** Proteins nearby that spend ATP too: where they stand from the motor's home, and how big they are. */
const WORKERS: [Spot, number][] = [
  [[34, 27, -34], 6], [[-27, 31, -30], 6.5], [[58, 42, -58], 7], [[-52, 12, -52], 7], [[27, 50, -44], 6], [[-16, 56, -62], 8], [[74, 14, -40], 6], [[-34, 60, -48], 6],
];
const PAY = 1.7;

interface World { p: Plan; crowd: ReturnType<typeof crowdOf>; gold: ReturnType<typeof swarm>; walks: Walk[]; home: number }
let world: World | undefined;
function build(m: Moments): World {
  const p = plan(m);
  const walks = p.hits.map((h, i) => {
    if (h === p.lucky || h === p.last) return walkTo(70, h === p.last ? LAST : LUCKY);
    // The others only have to come from the viewer's side, and from some way off.
    for (let seed = 101 + 29 * i; ; seed += 17) {
      const w = walkTo(70, seed);
      if (size3(w[24]) > 16 && w.slice(0, 26).every(q => q[2] > 0)) return w;
    }
  });
  return { p, crowd: crowdOf(p.begin - 2), gold: swarm(m("fuel") - 2), walks, home: (p.before + p.flown) * SITE };
}

/** What each foot carries at a moment. */
function holding(p: Plan, t: number): Pose["hold"] {
  const hold: [Fuel | undefined, Fuel | undefined] = [undefined, undefined];
  for (const h of p.hits) {
    if (t < h.at) break;
    const next = p.hits[p.hits.indexOf(h) + 1];
    // The front foot at the moment of the hit. It pays with the ATP while its twin swings past, and drops what is left once it has landed in front.
    if (next && t > next.at + DOCK + STRIDE * SWING + .1) continue;
    hold[1 - (h.site & 1)] = t < h.at + DOCK + STRIDE * SWING + .1 ? "atp" : "spent";
  }
  return hold;
}

function eyeAt(m: Moments, p: Plan, t: number, x: number): Eye {
  const named = m("motor", "轨道上，还有", "And on those tracks"), feet = m("motor", "两只脚", "Two feet"), bag = m("motor", "头上顶着", "with a huge bag");
  const day = m("motor", "快的，一天", "The fast ones"), fuel = m("fuel"), irony = m("irony");
  // Down the empty tunnel, to the feet, up to the bag, along for the ride, down to the feet, back, and in for the last hit.
  const by = (...v: number[]) => through(t, [named - .15, v[0]], [Math.min(named + 2.5, feet - .7), v[1]], [feet - .5, v[1]], [feet + .7, v[2]], [Math.max(bag - .2, feet + .9), v[2]], [Math.max(bag + 1.1, feet + 2.1), v[3]], [day - .1, v[3]], [day + 1.6, v[4]],
    [fuel - .2, v[4]], [fuel + 2.2, v[5]], [irony - .3, v[5]], [irony + 2.2, v[6]], [p.dim - .2, v[6]], [p.dim + 2.6, v[7]], [p.last.at - .3, v[7]], [p.last.at + 1.2, v[8]]);
  const D = Math.PI / 180, creep = 50 * (1 - ease(t, p.begin - 1.5, named - p.begin + 1.5));
  return {
    at: [x - creep + by(165, 4, 4, 8, 12, 2, 24, 3, 2), by(80, 27, 14, 50, 50, 9, 50, 17, 12), by(52, 0, 0, 0, 0, 0, 0, 0, 0)],
    far: by(100, 122, 56, 186, 205, 40, 212, 60, 40),
    yaw: by(6, 46, 55, 41, 36, 66, 36, 60, 62) * D,
    pitch: by(4, 9, 10, 6, 7, 11, 8, 11, 11) * D,
    sx: by(480, 420, 470, 440, 545, 470, 380, 480, 480),
    sy: by(270, 285, 300, 262, 262, 315, 262, 300, 310),
  };
}

export function paint(c: Pen, t: number, m: Moments) {
  const w = world ??= build(m), { p } = w;
  const s = (t: number) => steps(p, t), x = s(t) * SITE + SITE / 2;
  // The camera walks more evenly than the motor does.
  let even = 0;
  for (let i = -5; i <= 5; i++) even += (s(t + i * .09) * SITE + SITE / 2) / 11;
  const quick = speed(p, t), follow = quick > 3 ? lerp(even, x, clamp((quick - 3) / 6)) : even;
  const e = eyeAt(m, p, t, follow);
  const smear = clamp((quick - 7) / 9);

  fibre(c, e);
  const laid = m("motor", "铺了轨道", "They lay down"), named = m("motor", "轨道上，还有", "And on those tracks");
  const dark = ease(t, p.dim, 1.1);

  // Everything far away, the farthest first.
  const far: { away: number; draw: () => void }[] = [];
  const near: typeof far = [];
  const here = project(e, [follow, 5, 0])?.away ?? e.far;
  const add = (away: number, z: number, draw: () => void) => (z > 8 && away < here + 60 || away < here - 8 ? near : far).push({ away, draw });
  const tip = (k: number) => k < 1 ? follow + 230 / (1.01 - k) : Infinity;
  TRACKS.forEach((k, i) => {
    const grown = clamp((t - laid + .1 - .05 * ((i * 5) % 9)) / 1.05);
    if (!grown) return;
    // Tracks grow bead by bead at their far end, towards the vanishing point.
    const end = tip(grown);
    far.push({ away: 5000 - i, draw: () => track(c, e, k, end, smear * .8) });
  });
  const arrive = ease(t, named + .2, 1.2);
  if (arrive) for (const [i, at, pace] of OTHERS) {
    const own = (t: number) => 60 + pace * (t - p.fly[1]) + i * .37;
    const start = w.home + at - 60 * SITE, base = start + Math.floor((follow - 260 - start - own(t) * SITE) / REPEAT + 1) * REPEAT;
    for (const turn of [0, 1]) {
      const from: Spot = [base + turn * REPEAT, TRACKS[i].y, TRACKS[i].z];
      const q = project(e, [from[0] + own(t) * SITE, from[1] + 40, from[2]]);
      if (!q || q.k < .12 || q.x < -90 * q.k || q.x > W + 90 * q.k) continue;
      far.push({ away: 4000 - i + (1 - turn) * .5, draw: () => faded(c, arrive, () => motor(c, e, pose(own, t, from, i + at % 7))) });
    }
  }
  const drifters = w.crowd(t);
  for (const d of drifters.s) {
    const at = d.p[0] + Math.floor((follow - 260 - d.p[0]) / REPEAT + 1) * REPEAT;
    for (const px of [at, at + REPEAT]) {
      const q = project(e, [px, d.p[1], d.p[2]]);
      if (!q || q.away < here * .8 || q.x < -30 * q.k || q.x > W + 30 * q.k || d.size * q.k < .7) continue;
      if (q.away < here - 8 && Math.abs(q.x - e.sx) < 200) continue;
      add(q.away, d.p[2], () => crowd(c, q, d.size, d.kind, d.turn, haze(e, q.away)));
    }
  }

  // ATP: those that will hit, those that only wander, and what is left of the spent ones.
  const gold: typeof far = [], front: typeof far = [];
  const rich = ease(t, m("fuel") + .3, 1.2);
  const waiting = 1 - clamp(quick * 3), me = pose(s, t, [0, 0, 0], 0, holding(p, t), waiting);
  // In the dark the swarm is drawn over the dimmed motor, so leave out what the motor hides.
  const bag = project(e, me.bag), neck = project(e, me.neck), heels = me.feet.map(f => project(e, f));
  const hidden = (q: Shown) => q.away > here && [[bag, 47], [neck, 2.5], [heels[0], 5], [heels[1], 5]].some(([o, r]) => o && Math.hypot(q.x - (o as Shown).x, q.y - (o as Shown).y) < (r as number) * (o as Shown).k)
    || !!bag && !!neck && q.away > here && q.y > bag.y && q.y < neck.y && Math.abs(q.x - lerp(neck.x, bag.x, (neck.y - q.y) / (neck.y - bag.y))) < 3 * neck.k;
  const put = (at: Spot, state: Fuel, turn: number, alpha: number, size = 1.7) => {
    const q = project(e, at);
    if (!q || q.away < here * .55 || dark && hidden(q)) return;
    const fade = alpha * clamp((q.away / here - .74) / .12) * (1 - .55 * haze(e, q.away) * (1 - dark));
    (q.away > here - 2 ? gold : front).push({ away: q.away, draw: () => token(c, q.x, q.y, size * (1 + .2 * dark) * q.k, state, turn, fade) });
  };
  const pocket = (h: Hit): Spot => [(h.site + 1) * SITE, 4, 0];
  if (rich) {
    const g = w.gold(t), before = w.home;
    // At the end the space before the foot is left to the one that finds it.
    const [fx, fy] = pocket(p.last);
    g.s.forEach((q, i) => {
      const at: Spot = [before + 12 + q[0], q[1], q[2]], alone = q[2] > -22 && Math.hypot(at[0] - fx - 16, at[1] - fy - 14) < 36;
      put(at, "atp", drift(t * .9, i) * 3 + i, rich * (alone ? 1 - dark : 1));
    });
  }
  // All around, other proteins pay with it as well.
  const spree = m("fuel", "细胞里到处", "It's spent all over"), stop = m("fuel", "看它停下来", "Now watch the moment");
  if (rich) WORKERS.forEach(([at, size], i) => {
    const o: Spot = [w.home + at[0] + 8, at[1], at[2]], q = project(e, o);
    if (!q || q.away < here * .6) return;
    const clock = (t - spree + .9 - .23 * ((i * 3) % 8)) / PAY, n = Math.floor(clock), since = (clock - n) * PAY - 1, hit = t - since, busy = hit > spree - .1 && hit < stop;
    const bump = busy && since > 0 ? Math.exp(-since * 7) : 0;
    far.push({ away: q.away, draw: () => {
      crowd(c, q, size * (1 + .16 * bump), i % 3, i + .3 * drift(t, i) + .5 * bump, haze(e, q.away) * .8, rich);
      if (bump > .02) {
        c.save();
        c.globalAlpha *= bump;
        c.strokeStyle = C.energy;
        c.lineWidth = 3.4;
        c.beginPath();
        c.arc(q.x, q.y, (size + 5 * (1 - bump)) * q.k, 0, 7);
        c.stroke();
        c.restore();
      }
    } });
    if (!busy) return;
    const walk = w.walks[(n * 3 + i) % w.walks.length], r = on(walk, Math.abs(since));
    put([o[0] + r[0], o[1] + r[1], o[2] + 5 + Math.abs(r[2])], since < 0 ? "atp" : "spent", drift(t, i) * 3, since < 0 ? ease(since, -1, .3) : 1 - ease(since, .1, .55), 1.8);
  });
  p.hits.forEach((h, i) => {
    const o = pocket(h), ago = h.at - t;
    if (rich && ago > 0) {
      const q = on(w.walks[i], ago), known = clamp((68 / TURNS - ago) / .6);
      put([o[0] + q[0], o[1] + q[1], o[2] + q[2]], "atp", lerp(-.35, drift(t * .9, i) * 3, clamp(ago * 3)), rich * known);
    }
    // The spent one leaves from the foot it came to, once that has landed in front.
    const next = p.hits[i + 1];
    if (!next) return;
    const since = t - next.at - DOCK - STRIDE * SWING - .1;
    if (since > 0 && since < 2.6) {
      const q = on(w.walks[(i * 3 + 1) % w.walks.length], since);
      put([o[0] + 2 * SITE + q[0], o[1] + q[1], o[2] + q[2]], "spent", drift(t, i) * 2, 1 - ease(since, 1.4, 1.1));
    }
  });

  const order = (list: typeof far) => list.sort((a, b) => b.away - a.away).forEach(d => d.draw());
  order(far);
  if (dark < 1) faded(c, 1 - dark, () => order(gold));
  const grown = clamp((t - laid + .25) / 1.05);
  if (grown) track(c, e, { y: 0, z: 0 }, tip(grown), smear);

  // Before there are tracks, a bag is knocked about in the middle of the tunnel and gets nowhere. The motor takes this same bag.
  const caught = ease(t, named + .8, 1);
  if (caught < 1) {
    const free: Spot = [follow + 235 + 9 * drift(t * 1.7, 3), 92 + 13 * drift(t * 2.3, 8) + 1.6 * tremble(t, 5), -34 + 26 * drift(t * 1.6, 1) + 1.6 * tremble(t, 9)];
    loose(c, e, free.map((v, i) => lerp(v, me.bag[i], caught)) as Spot, lerp(.5 * drift(t * 1.4, 6), me.tilt, caught));
  }

  // Night falls on the machinery, not on the fuel.
  const night = (k: number) => faded(c, k * dark, () => c.drawImage(ground("night"), 0, 0, W, 540));
  night(.74);
  if (t > named - .4) motor(c, e, me, caught < 1 ? "feet" : undefined);
  if (dark) {
    night(.7);
    faded(c, dark, () => order(gold));
    const last = p.last, trail = dark * during(t, last.at - 3.4, last.at + 1.6, .8);
    if (trail) wake(c, e, w.walks[w.walks.length - 1], pocket(last), last.at - t, trail);
    faded(c, dark, () => motor(c, e, me, "feet"));
  }
  order(near);
  order(front);
  marks(c, e, t, m, p, me);
  map(c, t, m);
  // The next line is about oxygen, which has no motor: a few come bumping in.
  const next = m.end("irony") - .7;
  if (t > next) for (let i = 0; i < 9; i++) {
    const come = 1 - ease(t, next + .09 * i, 1.5), side = i % 3 ? 1 : -1;
    const x = 480 + side * (170 + 71 * (i * 2.7 % 4) + 420 * come), y = 90 + 47 * (i * 3.6 % 8) + 60 * come * Math.sin(i * 2);
    oxygenPair(c, x + 20 * drift(t * 1.6, i) + 3 * tremble(t * .5, i), y + 20 * drift(t * 1.4, i + 9) + 3 * tremble(t * .5, i + 4), 11, i * 2.4 + drift(t, i));
  }
}

/** The path an ATP has stumbled along so far. */
function wake(c: Pen, e: Eye, walk: Walk, o: Spot, ago: number, alpha: number) {
  c.save();
  c.lineJoin = "round";
  c.strokeStyle = C.energy;
  c.lineWidth = 1.8;
  const start = 3.3;
  for (let u = start; u > Math.max(0, ago); u -= 1 / TURNS) {
    const a = on(walk, u), b = on(walk, Math.max(0, ago, u - 1 / TURNS));
    const p = project(e, [o[0] + a[0], o[1] + a[1], o[2] + a[2]]), q = project(e, [o[0] + b[0], o[1] + b[1], o[2] + b[2]]);
    if (!p || !q) continue;
    c.globalAlpha = alpha * .8;
    c.beginPath();
    c.moveTo(p.x, p.y);
    c.lineTo(q.x, q.y);
    c.stroke();
  }
  c.restore();
}

function leader(c: Pen, x1: number, y1: number, x2: number, y2: number, alpha: number) {
  faded(c, alpha, () => {
    for (const [ink, width] of [[wash(C.paper, .8), 4.5], [C.ink, 1.6]] as const) {
      c.strokeStyle = ink;
      c.lineWidth = width;
      c.beginPath();
      c.moveTo(x1, y1);
      c.lineTo(x2, y2);
      c.stroke();
    }
    dot(c, x2, y2, 3, C.ink);
  });
}

function marks(c: Pen, e: Eye, t: number, m: Moments, p: Plan, me: Pose) {
  const laid = m("motor", "铺了轨道", "They lay down"), named = m("motor", "轨道上，还有", "And on those tracks");
  say(c, tr("神经细胞的长纤维里", "Inside a nerve fiber"), 480, 60, { size: 28, weight: 600, alpha: during(t, m("motor") + .5, named - .3, .5) });
  const way = project(e, [me.neck[0] + 235, 0, 0]);
  if (way) {
    const a = during(t, laid + .3, named + .8, .35);
    say(c, tr("轨道", "Track"), way.x + 84, way.y + 34, { size: 28, weight: 700, align: "left", alpha: a });
    leader(c, way.x + 76, way.y + 30, way.x + 12, way.y + 4, a);
  }
  const neck = project(e, me.neck), called = m("motor", "叫马达蛋白", "They're called motor");
  const feet = m("motor", "两只脚", "Two feet"), bag = m("motor", "头上顶着", "with a huge bag"), day = m("motor", "快的，一天", "The fast ones");
  if (neck) {
    const a = during(t, called, feet + .1, .4);
    say(c, tr("马达蛋白", "Motor protein"), neck.x + 88, neck.y - 26, { size: 28, weight: 700, align: "left", alpha: a });
    leader(c, neck.x + 80, neck.y - 22, neck.x + 14, neck.y - 4, a);
  }
  const both = me.feet.map(f => project(e, f)!);
  const b = during(t, feet + .1, bag + .2, .35);
  if (b > 0) {
    const x = both[0].x - 190, y = Math.min(both[0].y, both[1].y) - 96;
    say(c, tr("两只脚", "Two feet"), x, y, { size: 28, weight: 700, alpha: b });
    for (const f of both) leader(c, x + Number(tr("50", "64")), y + 10, f.x - 10, f.y - 8, b);
  }
  const hung = project(e, me.bag);
  if (hung) {
    const a = during(t, bag + .55, day + .7, .4), r = 44 * hung.k;
    say(c, tr("货物", "Cargo"), hung.x + r + 62, hung.y - 60, { size: 28, weight: 700, align: "left", alpha: a });
    leader(c, hung.x + r + 54, hung.y - 58, hung.x + r * .8, hung.y - 30, a);
  }
  const spot = (h: Hit) => project(e, [(h.site + 1) * SITE + POCKET[0], 4 + POCKET[1], POCKET[2]]);
  // The empty pocket it waits with, and the ATP that fills it.
  const lucky = spot(p.lucky);
  if (lucky) {
    const wait = m("fuel", "它在等。", "It's waiting");
    ring(c, lucky.x, lucky.y, 40, 38, ease(t, wait, .5) * Number(t < p.lucky.at + .1));
  }
  for (const h of p.hits) {
    const since = t - h.at, q = spot(h);
    if (since <= 0 || since > .7 || !q) continue;
    faded(c, 1 - ease(since, .2, .5), () => {
      c.beginPath();
      c.arc(q.x, q.y, (2 + 5 * ease(since, 0, .7)) * q.k, 0, 7);
      c.lineWidth = 3;
      c.strokeStyle = C.energy;
      c.stroke();
    });
  }
}

/** The leg, and how far along its nerve a fast motor has come. */
function map(c: Pen, t: number, m: Moments) {
  const day = m("motor", "快的，一天", "The fast ones"), fast = m("motor", "几十厘米", "tens of centimeters"), trip = m("motor", "几百年的路", "A trip that"), over = m("motor", "几天就到了", "can be over in");
  const show = ease(t, day + .1, .6) * (1 - ease(t, m("fuel") - .3, .5));
  if (!show) return;
  c.save();
  c.globalAlpha *= show;
  c.translate(48 - 40 * (1 - show), 30);
  c.drawImage(legCard(), 0, 0, 236, 448);
  c.translate(24, 22);
  const gone = through(t, [day + .3, 0], [fast, .05], [fast + 1, .25], [trip + .2, .25], [over + .7, 1]);
  c.beginPath();
  for (let i = 0; i <= 80; i++) c.lineTo(...along(gone * i / 80));
  c.strokeStyle = mix(C.membrane, C.ink, .5);
  c.lineWidth = 6;
  c.stroke();
  // A tick for each day.
  for (let d = 1; d <= 4; d++) {
    if (gone < d / 4 - .004) continue;
    const [x, y] = along(d / 4), low = d === 4;
    dot(c, x, y, 5, C.paper);
    c.lineWidth = 2;
    c.strokeStyle = C.ink;
    c.stroke();
    say(c, tr(`第 ${d} 天`, `Day ${d}`), low ? x + 2 : d === 3 ? x - 46 : x + 62, low ? y - 28 : y, { size: 21, weight: 600 });
  }
  const [x, y] = along(gone);
  dot(c, x, y, 9, C.paper);
  dot(c, x, y, 7, C.machine);
  c.lineWidth = 2;
  c.strokeStyle = C.ink;
  c.stroke();
  c.restore();
  // The same trip by bumping around, and by walking.
  const way = (name: string, time: string, y: number, at: number) => faded(c, ease(t, at, .5) * show, () => {
    const slip = new Path2D();
    slip.roundRect(668, y, 244, 84, 9);
    c.fillStyle = C.paper;
    c.fill(slip);
    c.lineWidth = 1.6;
    c.strokeStyle = C.ink;
    c.stroke(slip);
    say(c, name, 684, y + 23, { size: 22, weight: 600, align: "left", halo: false });
    say(c, time, 684, y + 57, { size: 36, weight: 700, align: "left", halo: false });
  });
  way(tr("单个蛋白质乱撞", "One protein, drifting"), tr("几百年", "centuries"), 30, trip);
  way(tr("马达带着走", "Carried by a motor"), tr("几天", "days"), 124, over);
}
