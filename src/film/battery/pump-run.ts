// The clockwork of the pump shot: when each electron reaches each pump, what each
// pump is doing, and which protons are outside. Everything follows from the
// phrases of the script, and is worked out once for the whole shot.
import { brushRandom } from "../../sims/illustration";
import { easeInOut } from "../../sims/lib";
import type { Moments } from "../film";
import { clamp, lerp, through } from "../kit";
import { ELECTRON_SEAT, SYNTHASE_ENTRY, crowd, pumpSize, synthaseSize } from "../membrane";

export type Spot = [x: number, y: number];

/** The scene that later shots return to: the middle of the membrane, its machines and where oxygen docks. */
export const Y = 290, THICK = 90, PUMPS = [170, 380, 590], TURBINE = 800;
export const SIZE = pumpSize(THICK), WHEEL = synthaseSize(THICK);
/** Radius of a proton and of an electron. */
export const RP = 9.6, RE = 9;
export const DOCK: Spot = [536, 408];
export const FOOD: Spot = [80, 428], BREATH: Spot = [622, 432];
export const seat = (i: number): Spot => [PUMPS[i] + ELECTRON_SEAT[0] * SIZE, Y + ELECTRON_SEAT[1] * SIZE];
/** The far end of the first pump's arm, where electrons from food come aboard. */
const ARM: Spot = [PUMPS[0] - .4 * SIZE, Y + .46 * SIZE];
const LANDING = .42;

/**
 * One stroke, over stages 0 to 3, timed as in the article's figure (sims/electronsteps.ts):
 * an electron settles, a proton comes in, the inner gate shuts, only then does the
 * outer one open, the proton leaves, the electron leaves and the pump turns inward again.
 */
export function stroke(stage: number) {
  const s = (stage % 3 + 3) % 3, on = (at: number, over: number) => easeInOut((s - at) / over);
  return {
    inner: 1 - on(1, .28) + on(2.55, .31),
    outer: on(1.3, .28) - on(2.24, .28),
    /** 0 below the pump, 1 in its pocket, 2 above it. */
    proton: on(.52, .39) + on(1.57, .34),
  };
}

export interface Electron {
  /** Where it is at second `t`, or nothing before it comes or once oxygen has it. */
  at(t: number): Spot | undefined;
  /** When it can go no further. */
  stuck?: number;
}

interface Bead { place: number; from: Spot; born: number; over: number; leaves: number; gone: number; turbine: boolean }

/** Whom the reservoir holds: places for the protons, drifting. */
const PLACES = 112, FULL = 94;
const places = crowd(5, PLACES, { x0: -20, y0: 24, x1: 980, y1: Y - THICK / 2 - RP - 7 });
export const MOUTH = SIZE / 2 + 13;
const entry = SYNTHASE_ENTRY.map(([x, y]): Spot => [TURBINE + x * WHEEL, Y + y * WHEEL]);

/** The step of the staircase at the first pump, in the membrane: how high an electron walks above it, and where it steps down to its seat. */
const WALK = 255.5, LEDGE = 114, FALL = .36;

export type Run = ReturnType<typeof work>;
let done: { key: string; run: Run } | undefined;
export function running(m: Moments): Run {
  const key = [m("pump"), m("dam"), m("block"), m.end("block")].join();
  if (done?.key !== key) done = { key, run: work(m) };
  return done.run;
}

function work(m: Moments) {
  const walks = m("pump", "电子走过来", "As an electron"), works = m("pump", "就带动一座泵", "it works a pump");
  const enters = m("pump", "进来一个质子", "and in comes a proton");
  const shuts = m("pump", "这扇门关上", "That gate shuts"), outer = m("pump", "朝外的门才打开", "and only then");
  const out = m("pump", "质子就被送到", "and the proton is out"), both = m("pump", "两扇门", "The two gates"), leak = m("pump", "要不然", "If they did");
  const back = m("pump", "往外送质子的泵", "Along the whole staircase");
  const dam = m("dam"), breath = m("dam", "和你吸的气", "and the air you breathe");
  const bottom = m("block", "最底下的电子", "Nobody takes"), above = m("block", "上面的走不下来", "The ones above");
  const stepwise = m("block", "一级一级", "Step by step"), jam = m("block", "全堵住了", "the whole staircase"), stop = m("block", "泵也就停了", "and the pumps stop");
  const dry = m("block", "水坝很快就空了", "the dam soon");

  // ---------- the pumps ----------

  /** For each pump, the seconds at which it reaches some stages. In between it moves evenly. */
  const keys: [number, number][][] = [[], [], []];
  const key = (i: number, ...more: [number, number][]) => {
    for (const [at, s] of more) keys[i].push([Math.max(at, (keys[i][keys[i].length - 1]?.[0] ?? -1e9) + .001), s]);
  };
  const next = (i: number) => (keys[i][keys[i].length - 1]?.[1] ?? 0);
  const when = (i: number, stage: number) => {
    const k = keys[i], n = Math.max(1, k.findIndex(([, s]) => s >= stage));
    const [a, x] = k[n - 1], [b, y] = k[n];
    return y === x ? b : lerp(a, b, clamp((stage - x) / (y - x)));
  };
  const electrons: Electron[] = [], landings: number[] = [];
  /**
   * `visits` are the strokes it drives, in turn. One that gets stuck stays in the last; one that goes `onward` leaves
   * for pumps out of sight. Without a `from` it walks in on the staircase and steps down to its seat, at `comes`.
   */
  const electron = (visits: [pump: number, base: number][], o: { from?: () => Spot; comes?: number; stuck?: number; lead?: number; onward?: boolean }) => {
    const stops = visits.map(([i, base]) => ({ i, come: when(i, base + .5), go: when(i, base + 2.05) }));
    if (o.comes !== undefined) stops[0].come = o.comes;
    const { stuck, lead = .95, from } = o, first = stops[0], end = stops[stops.length - 1];
    if (stuck === undefined && !o.onward) landings.push(end.go + LANDING);
    electrons.push({
      stuck,
      at(t) {
        if (t < first.come - lead) return;
        if (t < first.come) {
          if (from) return along([from(), ARM, seat(0)], easeInOut(1 - (first.come - t) / lead));
          const left = first.come - t, down = clamp(1 - left / FALL);
          if (!down) return [lerp(-84, LEDGE, 1 - ((left - FALL) / (lead - FALL)) ** 1.4), WALK];
          return [lerp(LEDGE, seat(0)[0], down), lerp(WALK, seat(0)[1], down ** 2)];
        }
        for (const [n, s] of stops.entries()) {
          if (t < s.go || s === end && stuck !== undefined) return seat(s.i);
          const after = stops[n + 1];
          if (after && t < after.come) return lerp2(seat(s.i), seat(after.i), easeInOut((t - s.go) / (after.come - s.go)));
        }
        if (o.onward) return t < end.go + 1 ? lerp2(seat(0), seat(1), easeInOut(t - end.go)) : undefined;
        const k = (t - end.go) / LANDING;
        return k < 1 ? lerp2(seat(2), DOCK, easeInOut(k)) : undefined;
      },
    });
  };

  // From close by: an electron steps down, and the first pump goes through one stroke in step with the voice.
  const lands = works + .3;
  key(0, [lands, 2.53], [lands + .5, 3], [enters - .3, 3.05], [enters + .15, 3.52], [enters + 1.05, 3.93],
    [shuts, 4], [shuts + .55, 4.29], [outer, 4.3], [outer + .6, 4.59], [out - .1, 4.59], [out + .75, 4.95],
    // Then one at its own pace.
    [both - .1, 5.12], [both + .3, 5.54], [both + .75, 6], [leak - .15, 9]);
  electron([[0, 3]], { comes: lands, lead: lands - walks + .25, onward: true });
  electron([[0, 6]], { comes: both + .3, lead: 1.4, onward: true });
  // As the view opens, one electron goes down the whole row.
  const arrives = back + .75, pace = (dam - arrives) / 3.3;
  key(0, [arrives, 9], [arrives + 1.05 * pace, 11.5], [arrives + 1.35 * pace, 12]);
  for (const i of [1, 2]) key(i, [arrives + i * pace, 0], [arrives + (i + 1.05) * pace, 2.5], [arrives + (i + 1.35) * pace, 3]);
  electron([[0, 9], [1, 0], [2, 0]], { comes: arrives, lead: 1 });
  const lead = electrons[2];

  // Now the stream. An oxygen from the breath docks as the breath is named and takes the last four electrons.
  const T = clamp((bottom - breath - .4) / 3.2, .78, 1.05), lag = 1.35;
  const land = (n: number, zero: number) => zero + (n + 2 * lag + .683) * T + LANDING;
  const reach = breath + .75 - land(0, 0), first = Math.floor((reach - dam + .1) / T), zero = reach - first * T;
  const last = first + 3;
  const bases: (number | undefined)[][] = [];
  // The first of them follows as soon as the first pump is free.
  let head = -4;
  while (zero + head * T < keys[0][keys[0].length - 1][0]) head++;
  for (let n = head; n <= last + 3; n++) {
    const base = [0, 1, 2].map(i => {
      // The third pump jams first, on the electron after the last that oxygen takes, then the second, then the first.
      const held = n - last - 1 === 2 - i, late = n - last - 1 > 2 - i;
      const natural = zero + (n + i * lag) * T;
      if (late) return;
      const slow = [0, above - 1.3, stepwise - .2][Math.max(0, n - last - 1)];
      const from = held ? Math.max(natural, [stepwise + .3, above + .15, 0][i]) : Math.max(natural, i ? 0 : slow);
      const b = next(i);
      key(i, [from, b]);
      if (held) key(i, [from + .55 * T, b + [.82, 1.42, 1.2][i]], [1e9, b + [.82, 1.42, 1.2][i]]);
      else key(i, [from + T, b + 3]);
      return b;
    });
    bases.push(base);
  }
  const eaten = m("dam", "就是你吃的饭", "the food you eat");
  const table = () => [FOOD[0] + 14, FOOD[1] - 26] as Spot;
  bases.forEach((base, j) => {
    const visits = base.flatMap((b, i): [number, number][] => b === undefined ? [] : [[i, b]]);
    const jammed = head + j - last - 1, i = 2 - jammed;
    const starts = when(visits[0][0], visits[0][1] + .5);
    electron(visits, { lead: jammed > 0 ? 1.1 : .72, from: () => starts > eaten + .7 ? table() : [10, 470], stuck: jammed >= 0 ? when(i, base[i]! + .5) : undefined });
  });
  // The next ones wait on the arm and beyond it.
  const queue: Spot[] = [[ARM[0] + 8, ARM[1] - 30], [ARM[0] - 5, ARM[1] + 1], [ARM[0] - 25, ARM[1] + 28], [ARM[0] - 46, ARM[1] + 51], [ARM[0] - 67, ARM[1] + 74], [ARM[0] - 88, ARM[1] + 97]];
  queue.forEach((_, j) => {
    const come = stepwise + .1 + .3 * j;
    electrons.push({ stuck: come, at: t => t < come - .8 ? undefined : along([[-30, 520], ...queue.slice(j).reverse()], easeInOut(1 - Math.max(0, come - t) / .8)) });
  });
  const stage = (i: number, t: number) => {
    const k = keys[i], n = k.findIndex(([at]) => at > t);
    if (n === 0) return k[0][1];
    if (n < 0) return k[k.length - 1][1];
    const [a, x] = k[n - 1], [b, y] = k[n];
    return lerp(x, y, (t - a) / (b - a));
  };
  const strokes = keys.flatMap((k, i) => Array.from({ length: Math.ceil(k[k.length - 1][1] / 3) }, (_, n) => {
    const lifts = k[k.length - 1][1] > 3 * n + 1.91;
    return { i, base: 3 * n, takes: when(i, 3 * n + .52), leaves: lifts ? when(i, 3 * n + 1.91) : Infinity };
    // Nothing came through before the first electron did.
  }).filter(s => s.base >= Math.floor(k[0][1] / 3) * 3 + (k[0][1] % 3 > .5 ? 3 : 0)));

  // ---------- the reservoir ----------

  const STEP = 1 / 60, FEW = 9;
  const piles = m("dam", "外面的质子", "Outside"), likened = m("dam", "像不像", "Doesn't it look"), named = m("dam", "膜上真有一台涡轮", "this one really has"), flow = m("dam", "质子从这里", "Protons flow back"), makes = m("dam", "它就造出", "it makes ATP");
  /** How much of the space outside they fill, from the membrane up. */
  const rise = (t: number) => through(t, [piles, .38], [likened + .25, 1]);
  const wanted = (t: number) => through(t, [dam, 15], [piles, 24], [likened, 78], [m("dam", "一直在给水坝", "What keeps"), FULL],
    [stop + .1, FULL], [dry + 1.5, 5]);
  const beads: Bead[] = Array.from({ length: FEW }, (_, place) => ({ place, from: [0, 0], born: -1e9, over: 1, leaves: Infinity, gone: Infinity, turbine: false }));
  const free = new Set(Array.from({ length: PLACES - FEW }, (_, i) => i + FEW));
  const rand = brushRandom(77);
  const settle = (born: number, from: Spot, pick: (p: Spot) => number, speed: number) => {
    const now = places(stir(born + 1));
    const place = [...free].reduce((a, b) => pick(now[b]) < pick(now[a]) ? b : a);
    free.delete(place);
    beads.push({ place, from, born, over: Math.max(1, Math.hypot(now[place][0] - from[0], now[place][1] - from[1]) / speed), leaves: Infinity, gone: Infinity, turbine: false });
  };
  function stir(t: number) {
    // Everything drifts more and more slowly once the pumps have stopped.
    return t < dry ? t : dry + 5 * (1 - Math.exp(-(t - dry) / 5));
  }
  const pumped = strokes.filter(s => s.leaves < Infinity).sort((a, b) => a.leaves - b.leaves);
  const turns = [0], drops: number[] = [], made: number[] = [];
  let turned = 0, slots = 0, due = Infinity;
  const begin = dam - .3, finish = m.end("block") + 3;
  const lift = (upTo: number) => {
    while (pumped.length && pumped[0].leaves <= upTo) {
      const { i, leaves } = pumped.shift()!, from: Spot = [PUMPS[i], Y - MOUTH];
      settle(leaves, from, ([x, y]) => Math.hypot(x - from[0], (y - from[1]) * .8), 150);
    }
  };
  lift(begin);
  for (let t = begin; t < finish; t += STEP) {
    lift(t);
    const here = beads.filter(b => b.gone > t);
    const draining = t > stop + .1, full = clamp((here.length - 5) / (FULL - 5));
    // It is seen to start as the protons are said to flow through it.
    turned += STEP * (draining ? 1.1 * Math.sqrt(full) : .85 * full * clamp((t - flow + .1) / 1.2));
    turns.push(turned);
    if (due === Infinity && t >= makes) due = turned;
    if (turned >= due) {
      made.push(t);
      due++;
    }
    const now = places(stir(t));
    const leave = (score: (p: Spot) => number, turbine: boolean) => {
      const longest = draining ? 1.5 : .9, able = here.filter(b => b.leaves === Infinity && b.born + b.over < t - longest);
      if (!able.length) return;
      const b = able.reduce((a, z) => score(now[z.place]) < score(now[a.place]) ? z : a);
      b.turbine = turbine;
      b.gone = turbine ? t : t + .9;
      b.leaves = turbine ? t - clamp(Math.hypot(now[b.place][0] - entry[0][0], now[b.place][1] - entry[0][1]) / (draining ? 330 : 190), .3, longest) : t;
      free.add(b.place);
    };
    // Eight slots to a turn: each brings one proton through.
    if (Math.floor(turned * 8) > slots) {
      slots++;
      drops.push(t);
      leave(([x, y]) => Math.hypot(x - entry[0][0], y - entry[0][1]), true);
    }
    // The membrane goes on beyond the frame. More arrive from pumps on the left and more leave for turbines on the right.
    const staying = here.filter(b => b.leaves === Infinity).length, want = wanted(t);
    if (staying < want - 1 && free.size && t < jam) {
      const y = 40 + 180 * rand(), x = 940 * rand() ** 1.3;
      // While the voice fills the dam, from both sides alike.
      if (t < breath && rand() < .5) settle(t, [990, y], p => Math.hypot(p[0] - (940 - x), p[1] - y), 420);
      else settle(t, [-30, y], p => Math.hypot(p[0] - x, p[1] - y), 420);
    } else if (staying > want + 1 && t < named) {
      leave(([x]) => -x, false);
    } else if (staying > want + 1 && draining) {
      // With nothing coming in, all that is left runs out through the turbine, which stops when it is gone.
      drops.push(t);
      leave(([x, y]) => Math.hypot(x - entry[0][0], y - entry[0][1]), true);
    }
  }

  const level = (t: number) => {
    let n = 0;
    for (const b of beads) n += easeInOut((t - b.born) / .9) - easeInOut((t - b.gone + .3) / .6);
    return clamp((n - 5) / (FULL - 5));
  };
  const turn = (t: number) => turns[clamp(Math.round((t - begin) / STEP), 0, turns.length - 1)];
  const outside = (t: number): Spot[] => {
    const now = places(stir(t));
    return beads.flatMap(({ place, from, born, over, leaves, gone, turbine }) => {
      if (t < born || t > gone + (turbine ? .2 : 0)) return [];
      if (t > gone) return [along(entry, (t - gone) / .2)];
      const k = clamp((t - born) / over), p = lerp2(from, [now[place][0], piled(now[place][1], rise(t))], born < -1e8 ? 1 : 1 - (1 - k) ** 2.2);
      if (t < leaves) return [p];
      const go = clamp((t - leaves) / (gone - leaves)) ** 1.6;
      return [lerp2(p, turbine ? entry[0] : [1000, p[1]], go)];
    });
  };

  // Oxygen docks before the first of its four electrons and leaves as water after the last.
  const touchdown = landings[0], stream = landings.sort((a, b) => a - b), final = stream.length - 4;
  const oxygens: { comes: number; lands: number[]; leaves: number; breathed: boolean }[] = [];
  for (let n = final; n > -4; n -= 4) {
    const lands = stream.slice(Math.max(0, n), n + 4), before = stream[n - 1];
    oxygens.push({ comes: n > 0 ? before + .3 : -1e9, lands, leaves: lands[lands.length - 1] + .12, breathed: n === final });
  }
  return { stage, strokes, electrons, lead, outside, few: FEW, level, rise, turn, drops, made, oxygens, stir, landings: stream, touchdown, lastLanding: stream[stream.length - 1] };
}

/** The height of a proton or of the water, `y` when the space outside is full, while only the lowest part of it is. */
export const piled = (y: number, rise: number) => lerp(Y - THICK / 2 - 15, y, rise);
export const lerp2 = (a: Spot, b: Spot, k: number): Spot => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
/** A point `k` of the way along a line of points, by length. */
export function along(way: Spot[], k: number): Spot {
  const legs = way.slice(1).map((p, i) => Math.hypot(p[0] - way[i][0], p[1] - way[i][1]));
  let rest = clamp(k) * legs.reduce((a, b) => a + b, 0);
  for (const [i, leg] of legs.entries()) {
    if (rest <= leg) return lerp2(way[i], way[i + 1], leg ? rest / leg : 1);
    rest -= leg;
  }
  return way[way.length - 1];
}
