// The whole relay as one machine: food's electrons, oxygen, three pumps, the dam,
// the turbine and, under it, a muscle at work. It stands where the pump shot left it.
import { mix, wash, C, clamp, ease, faded, lerp, through } from "../kit";
import { easeInOut } from "../../sims/lib";
import {
  PUMP_PROTON, SYNTHASE_ENTRY, SYNTHASE_EXIT, adp, adpWithPhosphate, atp, crowd, electron, membrane, oxygen, phosphate, proton, pump, pumpGap, riding, synthase, synthaseGap, water,
} from "../membrane";
import { TURN, bloom, brushRandom, carve, dot, fill, flesh, hollow, keyline, line, nib, part, sheet, slate, tooth, type Pen } from "../membrane-art";
import { meal, reservoir, staircase } from "./pump-art";
import { DOCK, FOOD, MOUTH, PUMPS, RE, RP, SIZE, THICK, TURBINE, WHEEL, Y, along, lerp2, seat, stroke, type Spot } from "./pump-run";

/** What the machine waits for, in film seconds. */
export interface Cues { food: number; oxygen: number; pumps: number; turbine: number; pockets: number; pull: number }

/** The part of the machine's world that is painted: an ellipse this far out from its middle. */
export const WHOLE = { x: 560, y: 452, rx: 860, ry: 516 };

const STATIONS = [1, 2, 3] as const;
/** Seconds between one electron and the next. */
const BEAT = .7;
/** A stroke is under way like this when the pumps have loaded and wait. */
const LOADED = 1.3;

/** What everything is doing at second `t`. */
export function works(k: Cues) {
  const first = k.food + .2, caught = k.oxygen + .8, push = k.pumps + .05, hop = (caught - first) / 4;
  /** Every electron moves on together: the first has come this many places from the food. */
  const places = (t: number) => {
    if (t < push) return clamp(Math.floor((t - first) / hop), 0, 4) + (t < caught && t > first ? easeInOut(((t - first) / hop % 1) / .8) : 0);
    const x = (t - push) / BEAT;
    return 4 + Math.floor(x) + easeInOut((x % 1 - .25) / .48);
  };
  const landing = (e: number) => e ? push + BEAT * (e - .27) : caught;
  const stage = (i: number, t: number) => t < push ? LOADED * clamp((t - first - hop * (i + 1) + .3) / .9) : LOADED + 3 * (t - push) / BEAT;
  const leaves = (n: number) => push + BEAT * (3 * n + 1.91 - LOADED) / 3;

  // The turbine gathers speed, and faces the front pocket just as that lets go of its ATP.
  const gap = clamp((k.pull - k.pockets - .45) / 3, .5, .8), pace = 1 / 3 / gap, start = k.turbine - .05, over = .8;
  const spun = (t: number) => { const u = t - start; return u <= 0 ? 0 : pace * (u < over ? u * u / over / 2 : u - over / 2); };
  const when = (q: number) => start + (q < pace * over / 2 ? Math.sqrt(2 * q * over / pace) : q / pace + over / 2);
  const drop = (n: number) => k.pockets + .25 + n * gap, rest = 1 - spun(drop(0)) % 1;
  return { ...k, first, caught, push, places, landing, stage, leaves, gap, drop, turn: (t: number) => rest + spun(t), passes: (n: number) => when((n + 1 - rest * 8 % 1) / 8) };
}
export type Works = ReturnType<typeof works>;

const NEAR = crowd(5, 96, { x0: -330, y0: 18, x1: 1440, y1: Y - THICK / 2 - 20 });
const FAR = crowd(21, 130, { x0: -330, y0: -70, x1: 1440, y1: Y - THICK / 2 - 16 });
const INSIDE = crowd(9, 14, { x0: -60, y0: 402, x1: 620, y1: 520 });

export function machine(c: Pen, t: number, w: Works) {
  const level = through(t, [w.push, .1], [w.push + 1.9, .7], [w.turbine + 1.2, 1]);
  c.save();
  c.translate(-400, -80);
  c.scale(1960 / 1120, (Y + 80) / Y);
  c.translate(80, 0);
  reservoir(c, .25 + .75 * level);
  c.restore();
  c.fillStyle = wash(C.membrane, .1);
  c.fillRect(-400, Y, 1960, 900);

  const crowded = (list: Spot[], r: number, alpha: number) => list.forEach(([x, y], i) => faded(c, alpha * clamp(level * list.length - i), () => proton(c, x, y, r)));
  crowded(FAR(t * .8), 6, .5);
  crowded(NEAR(t), RP, 1);
  for (const [x, y] of INSIDE(t)) proton(c, x, y, RP);

  membrane(c, { x0: -420, x1: 1560, y: Y, thick: THICK, t, gaps: [...PUMPS.map(x => pumpGap(x, THICK)), synthaseGap(TURBINE, THICK)] });
  const turn = w.turn(t);
  synthase(c, TURBINE, Y, WHEEL, { turn, load: riding(turn), cut: ease(t, w.pockets - .7, .7) });
  through8(c, t, w);
  PUMPS.forEach((x, i) => {
    const s = w.stage(i, t), { inner, outer } = stroke(s);
    pump(c, x, Y, SIZE, { inner, outer, station: STATIONS[i] });
    for (let n = Math.max(0, Math.floor(s / 3) - 2); n <= s / 3; n++) passenger(c, t, w, i, n, s - 3 * n);
  });
  breaths(c, t, w);
  meal(c, t, 1);
  stairs(c, t, w);
  electrons(c, t, w);
  muscle(c, t, w);
  // Ours gets the first ATP. All of them pass in front of the thread, so that they can be read.
  rain(c, t, w, 0, 60);
}

// ---------- electrons and oxygen ----------

const TABLE: Spot = [FOOD[0] + 14, FOOD[1] - 26], ARM: Spot = [PUMPS[0] - .4 * SIZE, Y + .46 * SIZE];
/** Where an electron is that has come `p` places: in the food, on each of the pumps, and with oxygen at 4. */
function onWay(p: number): Spot {
  if (p < 1) return along([TABLE, ARM, seat(0)], p);
  const n = Math.min(3, Math.floor(p));
  return lerp2(seat(n - 1), n < 3 ? seat(n) : DOCK, p - n);
}
function electrons(c: Pen, t: number, w: Works) {
  const done = w.places(t);
  for (let e = Math.ceil(done - 4); e <= done + 1; e++) {
    const p = done - e;
    if (e < 0 || p >= 4 || p < 0 || !e && t > w.caught) continue;
    // The first one goes down alone, and the eye goes with it.
    const [x, y] = onWay(p), r = e ? RE : 14, k = e ? clamp(p * 5) : ease(t, w.first - .15, .3);
    faded(c, k, () => {
      dot(c, x, y, r + 2.8, wash(C.card, .92));
      electron(c, x, y, r);
    });
  }
}
/** The height of its energy, over the pumps, while the first one goes down. */
function stairs(c: Pen, t: number, w: Works) {
  const k = ease(t, w.first - .2, .4) * (1 - ease(t, w.push - .35, .4));
  if (k <= 0) return;
  // Each riser is taken before the electron moves on over the next tread.
  const p = w.places(t), n = Math.min(3, Math.floor(p)), ends = [30, ...PUMPS.map((_, i) => seat(i)[0]), 640];
  const x = n ? lerp(ends[n], ends[n + 1], clamp((p - n - .35) / .65)) : Math.max(30, onWay(p)[0]);
  staircase(c, k, { x: Math.min(x, 640), down: n ? clamp((p - n) / .35) : 0 });
}

const O2 = 14;
function breaths(c: Pen, t: number, w: Works) {
  for (let n = 0; n < 40; n++) {
    const comes = n ? w.landing(4 * n - 1) + .12 : -1e9, leaves = w.landing(4 * n + 3) + .12;
    if (t < comes) return;
    if (t < leaves) {
      const [x, y] = lerp2([600, 545], DOCK, n ? ease(t, comes, .55) : 1);
      let hit = 0;
      for (let e = 4 * n; e < 4 * n + 4; e++) if (t > w.landing(e)) hit += Math.exp(-6 * (t - w.landing(e)));
      const catching = n ? 0 : ease(t, w.oxygen - .1, .4) * (1 - ease(t, w.push, .5));
      oxygen(c, x, y + 3 * hit, O2 * (1 + .25 * hit + .35 * catching), { angle: .16 * Math.sin(t * 1.7) });
    } else if (t < leaves + 1.4) {
      const d = (t - leaves) / 1.4;
      faded(c, 1 - ease(d, .5, .5), () => {
        for (const s of [-1, 1]) water(c, DOCK[0] + s * (11 + 26 * d) - 30 * d, DOCK[1] + 90 * d ** 1.3, 9.5, { angle: s * d });
      });
    }
  }
}

// ---------- protons ----------

/** The proton of pump `i`'s stroke `n`, now at stage `s` of it: in from below, through, and off into the crowd. */
function passenger(c: Pen, t: number, w: Works, i: number, n: number, s: number) {
  const x = PUMPS[i], side = (n + i) % 2 ? 1 : -1;
  if (s < .52) {
    const k = easeInOut(s / .52);
    faded(c, clamp(s * 8), () => proton(c, lerp(x + 34 * side, x, k), lerp(Y + MOUTH + 60, Y + MOUTH, k), RP));
  } else if (s < 1.91) proton(c, x, Y + MOUTH * (1 - stroke(s).proton), PUMP_PROTON * SIZE);
  else {
    const d = (t - w.leaves(n)) / 1.5, k = 1 - (1 - clamp(d)) ** 2.4;
    if (d < 1) faded(c, clamp((1 - d) * 3), () => proton(c, x + side * (16 + 21 * ((n * 7 + i * 3) % 5)) * k, Y - MOUTH - (46 + 24 * ((n * 3 + i) % 4)) * k, RP));
  }
}

const place = ([x, y]: readonly [number, number]): Spot => [TURBINE + x * WHEEL, Y + y * WHEEL];
const IN: Spot[] = [[TURBINE - .22 * WHEEL, Y - .42 * WHEEL], ...SYNTHASE_ENTRY.map(place)], OUT = SYNTHASE_EXIT.map(place);
/** Eight go through the turbine in every turn. */
function through8(c: Pen, t: number, w: Works) {
  for (let n = 0; n < 160; n++) {
    const d = t - w.passes(n);
    if (d < -.5) return;
    if (d < 0) faded(c, clamp((d + .5) * 8), () => proton(c, ...along(IN, 1 + d / .5), RP * .86));
    else if (d < 1.2) {
      const p = d < .2 ? along(OUT, d / .2) : lerp2(OUT[2], [OUT[2][0] - 24 + 26 * Math.sin(n * 2.4), OUT[2][1] + 96], (d - .2) ** .8);
      faded(c, clamp((1.2 - d) * 2.4), () => proton(c, ...p, RP * .86));
    }
  }
}

// ---------- ATP ----------

/** The muscle's scale, the height of its thread, and where the head stands that we watch. */
const FINE = .62, THREAD_Y = 706, HERO = 905;
/** Where the front, left and right pocket let go, and how far out the ATP comes before it sinks. */
const DOORS: [Spot, Spot][] = [[[0, .64], [.05, .8]], [[-.17, .6], [-.4, .7]], [[.17, .6], [.38, .66]]];
/** Heads, counted from ours, that the first few are bound for. */
const BOUND = [0, -1, 1, 0, 1, -2, -1, 2];
function rain(c: Pen, t: number, w: Works, first: number, end: number) {
  for (let n = first; n < end; n++) {
    const d = t - w.drop(n);
    if (d < 0) return;
    const [from, to] = DOORS[n % 3].map(place), i = n ? BOUND[n % 8] : 0;
    const hx = HERO + (i * PITCH + (n ? 20 : BEHIND)) * FINE, sink = n ? 1.9 : Math.max(.8, w.pull - .75 - w.drop(0)), k = easeInOut(d / .5), fall = clamp((d - .4) / (sink - .4));
    if (fall >= 1) continue;
    const e = fall * fall * (3 - 2 * fall), [x, y] = lerp2(lerp2(from, to, k), [hx, THREAD_Y + 74 * FINE], e);
    faded(c, clamp(d * 8) * clamp((1 - fall) * 8), () => {
      c.save();
      c.translate(x + 9 * Math.sin(3 * t + n) * k * (1 - e), y);
      c.rotate(.2 * Math.sin(1.7 * t + 2 * n) * (1 - e));
      atp(c, 0, 0, lerp(6, 16.5, k) - 6.5 * e * e);
      c.restore();
    });
  }
}

// ---------- the muscle ----------
// One row of heads between a rod and a thread, in tenths of a nanometre, laid out as in the muscle shot.

const BEAD = 55, CROSS = BEAD * 7, PITCH = 430, ROD = 290;
const AHEAD = 65, BEHIND = -45, STROKE = AHEAD - BEHIND, ROUND = 3 * BEAD, HOLD = STROKE / ROUND;
const green = C.ok, strandY = (x: number, strand: number) => (strand ? -22 : 22) * Math.cos(Math.PI * x / CROSS);

/** The bead to grab near `x`: one that sits low, towards the rod. */
function bead(x: number): Spot {
  let best: Spot = [0, 0], score = Infinity;
  for (const s of [0, 1]) {
    const bx = BEAD * (Math.round(x / BEAD - s / 2) + s / 2), low = strandY(bx, s), far = Math.abs(bx - x) - 1.2 * low;
    if (far < score) [best, score] = [[bx, low], far];
  }
  return best;
}
interface Pose { dx: number; low: number; free: number; cargo: number }
/** A head whose hinge is at `x`, once the thread has gone `slid`. `cargo` runs from 0, an ATP, over 1, split, to 2, gone. */
function working(x: number, slid: number, early: number): Pose {
  const n = Math.floor((slid + early) / ROUND), u = (slid + early) / ROUND - n;
  const held = (n: number) => { const from = n * ROUND - early, [bx, low] = bead(x + AHEAD + from); return { from, bx, low }; };
  const now = held(n);
  if (u < HOLD) return { dx: now.bx - slid - x, low: now.low, free: 0, cargo: 1 + clamp(u * 3) };
  const next = held(n + 1), k = (u - HOLD) / (1 - HOLD), swing = ease(k, .12, .76);
  return { dx: lerp(now.bx - now.from - STROKE - x, next.bx - next.from - x, swing), low: lerp(now.low, next.low, swing), free: Math.min(ease(k, 0, .3), 1 - ease(k, .72, .28)), cargo: ease(k, .3, .5) };
}
/** Ours lets go when its ATP arrives, reaches forward, takes hold, and pulls on the word. */
function ours(t: number, pull: number): Pose {
  const a = bead(BEHIND), b = bead(AHEAD), swing = ease(t, pull - .62, .36);
  return {
    dx: lerp(a[0], b[0], swing), low: lerp(a[1], b[1], swing), free: Math.min(ease(t, pull - .75, .18), 1 - ease(t, pull - .28, .18)),
    cargo: t < pull - .8 ? 2 : ease(t, pull - .5, .3),
  };
}

function muscle(c: Pen, t: number, w: Works) {
  const u = Math.max(0, t - w.pull - .5), slid = STROKE * ease(t, w.pull, .55) + 170 * (u - .3 * (1 - Math.exp(-u / .3)));
  c.save();
  c.translate(HERO, THREAD_Y);
  c.scale(FINE, FINE);
  for (const flip of [1, -1]) {
    c.save();
    c.translate(0, flip < 0 ? 2 * ROD : 0);
    c.scale(1, flip);
    for (let i = -5; i < 4; i++) thread(c, i * 2 * CROSS - slid % (2 * CROSS), 0);
    for (let i = -5; i < 3; i++) {
      const x = i * PITCH - (flip < 0 ? PITCH / 2 : 0), hero = !i && flip > 0;
      const p = hero && t < w.pull ? ours(t, w.pull) : working(x, slid, hero ? 0 : 40 + ((i * 2 + 20 + flip) % 7) / 7 * ROUND);
      const sway = 1.6 * Math.sin(t * 5.3 + i * 2) + p.free * 4 * Math.sin(t * 7.1 + i);
      head(c, x, x + p.dx + .4 * sway, p.low + 66 + 27 * p.free, p.free, .2 * p.free + .008 * sway, flip > 0 ? p.cargo : 2);
    }
    c.restore();
  }
  for (let i = -3; i < 3; i++) rod(c, i * 2 * PITCH, ROD);
  c.restore();
}

function thread(c: Pen, x: number, y: number) {
  c.save();
  c.translate(x, y);
  sheet(c, "relay-thread", [0, -62, 2 * CROSS, 62], (p, pen) => {
    const rand = brushRandom(311), luck = Array.from({ length: 28 }, rand), beads: number[][] = [];
    for (let k = -1; k <= 15; k++) for (const s of [0, 1]) {
      const bx = BEAD * (k + s / 2);
      beads.push([bx, strandY(bx, s), Math.sin(Math.PI * bx / CROSS) * (s ? -1 : 1), luck[(k + 14) % 14 + 14 * s]]);
    }
    for (const [bx, by, depth, l] of beads.sort((a, b) => a[2] - b[2])) {
      const body = new Path2D();
      body.arc(bx, by, 30, 0, TURN);
      line(p, body, mix(green, C.ink, .66), 2 * pen(1.6));
      fill(p, body, mix(green, C.paper, .3 + .22 * depth + .08 * l));
      p.save();
      p.clip(body);
      bloom(p, bx + 9, by + 13, 26, 18, mix(green, C.ink, .45), .3, 3 + Math.round(40 * l));
      bloom(p, bx - 9, by - 11, 17, 12, C.paper, .32, 9 + Math.round(40 * l));
      tooth(p, body, .4, .55);
      p.restore();
    }
    // A dark knob at every crossing, for the eye to follow when it slides.
    for (const tx of [CROSS / 2, 1.5 * CROSS]) {
      const knob = new Path2D();
      knob.ellipse(tx, -6, 24, 13, -.5, 0, TURN);
      line(p, knob, mix(green, C.ink, .8), 2 * pen(1.4));
      fill(p, knob, mix(green, C.ink, .52));
    }
  });
  c.restore();
}

function rod(c: Pen, x: number, y: number) {
  c.save();
  c.translate(x, y);
  sheet(c, "relay-rod", [0, -84, 2 * PITCH, 84], (p, pen) => {
    const body = new Path2D(), wind = new Path2D();
    body.rect(-20, -75, 2 * PITCH + 40, 150);
    line(p, body, keyline, 2 * pen(1.9));
    const g = p.createLinearGradient(0, -75, 0, 75);
    for (const [at, ink] of [[0, mix(slate, C.paper, .46)], [.3, mix(slate, C.paper, .62)], [.7, mix(slate, C.paper, .2)], [1, mix(slate, C.ink, .22)]] as const) g.addColorStop(at, ink);
    p.fillStyle = g;
    p.fill(body);
    for (let k = -1; k < 9; k++) for (let u = 0; u <= 1.001; u += .04) wind[u ? "lineTo" : "moveTo"](PITCH * (k / 2 + 1.5 * u - .5), -76 * Math.cos(Math.PI * u));
    p.save();
    p.clip(body);
    line(p, wind, wash(keyline, .5), pen(1.3));
    for (let i = 0; i < 6; i++) bloom(p, 90 + i * 136, 34, 60, 24, C.membrane, .12, 21 + i);
    tooth(p, body, .5, .9);
    p.restore();
  });
  c.restore();
}

/** One head: a tail out of the rod at `x`, an arm that swings about it, and the head with two fingers for a bead and a pocket for ATP. */
function head(c: Pen, x: number, hx: number, hy: number, open: number, tilt: number, cargo: number) {
  const y = 204, tail = `M${x - 96} ${y + 34}Q${x - 40} ${y + 6} ${x} ${y}`;
  line(c, tail, keyline, 17 + 2 * nib(c, 1.6));
  line(c, tail, mix(slate, C.paper, .25), 17);
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(hy + 38 - y, hx - x));
  c.scale(Math.hypot(hx - x, hy + 38 - y) / 90, 1);
  sheet(c, "relay-arm", [-26, -28, 112, 28], (p, pen) => {
    part(p, pen, new Path2D("M-4-15C20-15 30-19 52-19S84-22 98-20Q106 0 98 20C84 22 74 19 52 19S20 15-4 15C-24 14-24-14-4-15Z"), [-20, -20, 104, 20], mix(slate, C.membrane, .35), 12);
    dot(p, 0, 0, 5, mix(slate, C.ink, .55));
  });
  c.restore();
  c.save();
  c.translate(hx, hy);
  c.rotate(tilt);
  sheet(c, "relay-head", [-84, -66, 84, 66], (p, pen) => {
    const pocket = new Path2D("M-24-12H38C48-12 52-2 52 8S48 28 38 28H-24C-35 28-39 18-39 8S-35-12-24-12Z");
    const shape = flesh(p, pen, new Path2D("M-68 6C-70-26-52-42-26-44C-10-34 10-34 26-44C54-42 72-24 69 8C66 38 34 53 2 53C-34 53-65 38-68 6Z"), [-72, -48, 72, 56], { grit: 7.5, seed: 5 });
    carve(p, pen, shape, pocket, 3);
    p.globalCompositeOperation = "destination-over";
    fill(p, pocket, mix(hollow, slate, .16));
  });
  for (const side of [-1, 1]) {
    c.save();
    c.translate(41 * side, -28);
    c.scale(-side, 1);
    c.rotate(-.62 * open);
    sheet(c, "relay-finger", [-34, -84, 34, 28], (p, pen) => part(p, pen, new Path2D("M-16 12C-25-12-21-44-5-63C4-74 21-75 22-66C22-59 14-54 11-40C9-30 12-20 16-8C18 8 0 20-16 12Z"), [-22, -72, 22, 16], mix(slate, C.membrane, .18), 8));
    c.restore();
  }
  const r = 14.5, gone = clamp(cargo - 1);
  c.translate(2, 8);
  if (cargo <= 0) atp(c, 0, 0, r);
  else if (cargo < 1) adpWithPhosphate(c, -3, 0, r, 1 - cargo);
  else if (gone < 1) {
    // The phosphate slips out first, then the ADP.
    faded(c, 1 - 2 * gone, () => phosphate(c, 28 + 120 * gone, 14 * gone, r * .74));
    faded(c, clamp(2 - 2 * gone), () => adp(c, -9 + 120 * Math.max(0, 2 * gone - 1) ** 2, 0, r));
  }
  c.restore();
}
