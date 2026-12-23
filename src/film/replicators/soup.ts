// Helpers and free riders in one pool: a helper lights up its neighbourhood, a few
// free riders take the whole pool down with them, and walls nobody can build yet.
import type { Pen } from "../../sims/illustration";
import { brushRandom, fill, line } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, camera, clamp, drawn, during, ease, faded, ground, lerp, mix, say, simulation, through } from "../kit";
import { lang, tr } from "../../i18n";
import { AX, AY, closed, drawDashes, glow, mark, part, pool, poolLight, resident, rooms, spark, waterline, wet, type Kind, type Room } from "./soup-art";
import { opening } from "./soup-opening";

type Spot = [number, number];
const GAP = 9, BODY = GAP * .34, COLS = 78, ROWS = 62;
/** What the catalyst adds when everyone helps, and what helping costs, in the speed of copying. The cost is the lecture figure's. */
const BENEFIT = 11, COST = .15;

// ---------- the pool and who lives in it ----------

const index = new Int32Array(COLS * ROWS).fill(-1);
const sites: Spot[] = [];
for (let row = 0; row < ROWS; row++) for (let col = 0; col < COLS; col++) {
  const x = (col - COLS / 2 + row % 2 / 2) * GAP, y = (row - ROWS / 2) * GAP * .866;
  if (!wet(x, y)) continue;
  index[row * COLS + col] = sites.length;
  sites.push([x, y]);
}
const N = sites.length;
function near(x: number, y: number) {
  const row = Math.round(y / GAP / .866) + ROWS / 2, col = Math.round(x / GAP - row % 2 / 2) + COLS / 2;
  return row < 0 || col < 0 || row >= ROWS || col >= COLS ? -1 : index[row * COLS + col];
}
const SIX: Spot[] = [[1, 0], [.5, -.866], [-.5, -.866], [-1, 0], [-.5, .866], [.5, .866]];
const beside = (i: number, side: number) => near(sites[i][0] + SIX[side][0] * GAP, sites[i][1] + SIX[side][1] * GAP);
const luck = (seed: number) => { const r = brushRandom(seed); r(); return Float32Array.from(sites, r); };
const h1 = luck(97), h2 = luck(2311), h3 = luck(5077);

/** The three places where free riders slip in. */
const INTRUDERS = [near(-66, -92), near(4, -62), near(72, -98)];

interface Soup {
  helper: Uint8Array;
  helpers: number;
  /** Copies each resident has made so far, on average. */
  copies: number;
}
const STEPS = 60;
/** Copies per resident per second on screen when everyone helps. */
const BUSY = .5;
/** Average copying speed for a share of helpers, as a part of what it was when all helped. */
const speed = (f: number) => (1 + BENEFIT * f) * (1 - COST * f) / ((1 + BENEFIT) * (1 - COST));

/** Everyone breathes the same catalyst, so it favours nobody. Copies drift a few places away. `pace` is generations per second. */
const takeover = (begin: number, pace: (t: number) => number) => simulation<Soup>(begin, STEPS, 1,
  () => {
    const helper = new Uint8Array(N).fill(1);
    for (const i of INTRUDERS) helper[i] = 0;
    return { helper, helpers: N - 3, copies: 0 };
  },
  (s, step, random) => {
    const tries = N * pace(begin + step / STEPS) / STEPS;
    for (let n = 0; n < tries; n++) {
      const i = Math.floor(random() * N);
      if (s.helper[i] && random() < COST) continue;
      const a = random() * 2 * Math.PI, d = 1.8 * GAP * Math.sqrt(-2 * Math.log(1 - random()));
      const j = near(sites[i][0] + d * Math.cos(a), sites[i][1] + d * Math.sin(a));
      if (j < 0 || s.helper[j] === s.helper[i]) continue;
      s.helpers += s.helper[i] - s.helper[j];
      s.helper[j] = s.helper[i];
    }
    s.copies += BUSY * speed(s.helpers / N) / STEPS;
  });

/** The takeover as the picture shows it. */
interface Course {
  /** The step at which each place turns from helper to free rider. */
  turn: Float32Array;
  /** Helpers left, and copies made by each resident so far, after every step. */
  helpers: number[];
  copies: number[];
}
/**
 * In the model a place may change hands many times before the end, and a whole pool
 * doing that flickers. The picture keeps the model's count at every step and the way
 * it spreads, but lets each place turn once: first those that free riders held longest, give or take
 * a little luck.
 */
function calmly(soup: ReturnType<typeof takeover>, begin: number, end: number): Course {
  const held = new Float32Array(N), helpers: number[] = [], copies: number[] = [];
  for (let step = 0; step < (end - begin) * STEPS; step++) {
    const { s } = soup(begin + (step + .5) / STEPS);
    s.helper.forEach((h, i) => held[i] += 1 - h);
    helpers.push(Math.min(s.helpers, helpers[step - 1] ?? N));
    copies.push(s.copies);
  }
  const turn = new Float32Array(N).fill(Infinity), order = sites.map((_, i) => i).sort((a, b) => held[b] * (.82 + .36 * h1[b]) - held[a] * (.82 + .36 * h1[a]));
  let step = 0;
  order.forEach((i, rank) => {
    while (step < helpers.length && N - helpers[step] <= rank) step++;
    if (step < helpers.length) turn[i] = step;
  });
  for (const i of INTRUDERS) turn[i] = -999;
  return { turn, helpers, copies };
}
const reading = (of: number[], now: number) => {
  const i = clamp(Math.floor(now), 0, of.length - 1);
  return lerp(of[i], of[Math.min(i + 1, of.length - 1)], clamp(now - i));
};

/** Slow stirring that carries neighbours along together, and each one's own tremble. */
function adrift(i: number, t: number): Spot {
  const [x, y] = sites[i], calm = 1 - Math.min(1, Math.hypot(x / AX, y / AY)) ** 6;
  // Nobody lines up in rows, though the first helper has a little room around it.
  const a = 6.3 * h3[i], off = GAP * .17 * Math.min(1, Math.hypot(x, y) / 25);
  return [
    x + off * Math.cos(a) + calm * (3 * Math.sin(.42 * t + y * .023) + 1.6 * Math.sin(.71 * t + x * .031 + 2)) + .35 * Math.sin(1.7 * t + 6.3 * h1[i]),
    y + off * Math.sin(a) + calm * (2.2 * Math.sin(.5 * t + x * .019 + 1) + 1.4 * Math.sin(.63 * t + y * .037)) + .35 * Math.sin(1.4 * t + 6.3 * h2[i]),
  ];
}

/** The room each place falls in. */
const home = Int16Array.from(sites, ([x, y]) => rooms.reduce((best, r, k) => Math.hypot(r.x - x, r.y - y) < Math.hypot(rooms[best].x - x, rooms[best].y - y) ? k : best, 0));

// ---------- when things happen ----------

const moments = (m: Moments) => ({
  start: m("helpers"), everyone: m("helpers", "可要是大家", "But what if"), dive: m("helpers", "回到最早", "Go back to that"), suppose: m("helpers", "假如有一种", "Imagine a replicator"),
  helps: m("helpers", "肯帮忙", "that helps"), make: m("helpers", "造出", "It makes"), named: m("helpers", "催化剂", "catalyst"),
  boost: m("helpers", "让汤里", "that speeds up"), effort: m("helpers", "可是干活", "But that takes"), told: m.end("helpers"),
  free: m("freerider"), slip: m("freerider", "混进来", "a few free riders"), take: m("freerider", "好处照拿", "They take"), asked: m("freerider", "几十代以后", "After a few"),
  commons: m("commons"), gone: m("commons", "催化剂也没了", "there's no catalyst"),
  step: m("commons", "可是在每一步", "But at every"), rooms: m("rooms"), walls: m("rooms", "隔成一间", "divided the soup"),
  win: m("rooms", "帮手多的", "Would the room"), trouble: m("rooms", "可那个时候", "The trouble is"), who: m("rooms", "第一堵墙", "So who built"), end: m.end("rooms"),
});
type Times = ReturnType<typeof moments>;

/** Fly from view to view as one lens would: along the line that keeps a single point of the scene still. */
function fly(t: number, views: [at: number, x: number, y: number, zoom: number][]): [number, number, number] {
  const i = views.findIndex(v => v[0] > t);
  if (i <= 0) return views[i < 0 ? views.length - 1 : 0].slice(1) as [number, number, number];
  const [a, ax, ay, az] = views[i - 1], [b, bx, by, bz] = views[i];
  const x = clamp((t - a) / (b - a)), k = x * x * (3 - 2 * x), zoom = az * (bz / az) ** k;
  const s = Math.abs(bz / az - 1) < .01 ? k : (1 / zoom - 1 / az) / (1 / bz - 1 / az);
  return [lerp(ax, bx, s), lerp(ay, by, s), zoom];
}

// ---------- the first helper and its neighbours ----------

const FIRST = near(0, 0), RIVAL = beside(FIRST, 0);
interface Role { came: number; from: number; births: number[]; lit: number }

/** Everyone near the first helper: who is there, whose place is still open, and who will fill it when. */
function neighbourhood(T: Times) {
  const cast = new Map<number, Role>(), open: number[] = [];
  const kept = [beside(FIRST, 4), beside(RIVAL, 5), beside(RIVAL, 1), beside(FIRST, 1)];
  const settled = [FIRST, RIVAL, beside(FIRST, 2), beside(FIRST, 3), beside(FIRST, 5)];
  sites.forEach(([x, y], i) => {
    const d = Math.hypot(x, y);
    if (d > 48) return;
    if (kept.includes(i) || h3[i] < .4 && !settled.includes(i)) open.push(i);
    else cast.set(i, { came: -Infinity, from: -1, births: [], lit: T.boost - .1 + d / 34 });
  });
  const parents = [...cast.keys()].filter(i => i !== FIRST && i !== RIVAL);
  const place = (i: number, from: number, at: number) => {
    cast.get(from)!.births.push(at);
    cast.set(i, { came: at, from, births: [], lit: -Infinity });
  };
  const [mine, theirs, early] = kept;
  place(mine, FIRST, raced(T));
  place(theirs, RIVAL, lerp(T.effort + .1, raced(T), 1 - COST));
  cast.get(RIVAL)!.births.unshift(T.boost + 1.15);
  cast.set(early, { came: T.boost + 1.15, from: RIVAL, births: [], lit: -Infinity });
  for (const i of open) {
    if (cast.has(i)) continue;
    const [x, y] = sites[i];
    const by = parents.filter(p => Math.hypot(sites[p][0] - x, sites[p][1] - y) < GAP * 1.2).sort((a, b) => cast.get(a)!.births.length - cast.get(b)!.births.length || h1[a] - h1[b])[0];
    if (by === undefined) cast.set(i, { came: -Infinity, from: -1, births: [], lit: T.boost - .1 + Math.hypot(x, y) / 34 });
    else place(i, by, cast.get(by)!.lit + .85 + .8 * h2[i] + 1.1 * cast.get(by)!.births.length);
  }
  return cast;
}

/** One copy each, side by side, as `u` runs from 0 to 1. The helper stops to make a catalyst. */
const race = (u: number) => ({ rider: clamp(u / (1 - COST)), helper: clamp((Math.min(u, .4) + Math.max(0, u - .4 - COST)) / (1 - COST)), making: clamp((u - .4) / COST) });

/** When the first helper has finished the copy it makes beside its neighbour, early enough to be seen, and how far through that race they are. */
const raced = (T: Times) => T.told - 1.6;
const lap = (T: Times, t: number) => (t - T.effort - .1) / (raced(T) - T.effort - .1);

let told: { cast: ReturnType<typeof neighbourhood>; soup: Course; begin: number; back: number; pair: number; share: number[]; green: number; between: Spot } | undefined;

/** Everything that depends on the recording but not on the second. */
function prepare(T: Times) {
  const begin = T.commons - 1, pace = 106 / (T.gone + .5 - begin);
  const run = takeover(begin, t => through(t, [begin, pace], [T.gone + .8, pace], [T.gone + 2, pace * .25]));
  const soup = calmly(run, begin, T.step), back = soup.helpers.findIndex(n => 2 * n < N) + .5, helps = (i: number) => soup.turn[i] > back;
  const pair = sites.map((_, i) => i).filter(i => helps(i) && beside(i, 0) >= 0 && !helps(beside(i, 0)))
    .sort((a, b) => Math.hypot(...sites[a]) - Math.hypot(...sites[b]))[0];
  const share = rooms.map((_, k) => { let n = 0, g = 0; home.forEach((r, i) => { if (r === k) { n++; g += Number(helps(i)); } }); return g / n; });
  // Two neighbouring rooms that differ a great deal, well away from the shore.
  let green = 0, best = -1, between: Spot = [0, 0];
  rooms.forEach((a, i) => rooms.forEach((b, j) => {
    if (Math.hypot(a.x - b.x, a.y - b.y) > 105 || !wet(a.x, a.y, .7) || !wet(b.x, b.y, .7)) return;
    const worth = share[i] - share[j] - Math.hypot(a.x, a.y) / 700;
    if (worth < best) return;
    best = worth;
    green = i;
    between = [(a.x + b.x) / 2, (a.y + b.y) / 2];
  }));
  return { cast: neighbourhood(T), soup, begin, back, pair, share, green, between };
}

export function paint(c: Pen, t: number, m: Moments) {
  const T = moments(m);
  if (t < T.dive) {
    c.drawImage(ground(), 0, 0, W, H);
    return opening(c, t, T);
  }
  const { cast, soup, begin, back, pair, share, green, between } = told ??= prepare(T);

  // The pool runs back to a moment when both kinds were still there, to look at them side by side.
  const now = lerp((Math.min(t, T.step) - begin) * STEPS, back, ease(t, T.step, 1.4)), f = reading(soup.helpers, now) / N;
  const first = sites[FIRST], [px, py] = sites[pair], here = rooms[green];
  const [cx, cy, zoom] = fly(t, [
    [T.dive, 0, 0, 1.14], [T.dive + 1.3, 0, 0, 1.2], [Math.min(T.suppose + .9, T.helps - .3), first[0], first[1], 18], [T.effort - .5, first[0], first[1], 18.6], [T.effort + .8, first[0] + GAP / 2, first[1], 23], [T.told, first[0] + GAP / 2, first[1], 23],
    [T.free + 2, 12, 0, .87], [T.commons - .2, 12, 0, .88], [T.commons + .9, 106, 0, 1], [T.step + .1, 106, 0, 1],
    [T.step + 1.6, px + GAP / 2, py + .4, 30], [T.rooms - .1, px + GAP / 2, py + .4, 30.5], [T.walls + .4, 0, 0, 1.13], [T.win, 0, 0, 1.13],
    [T.win + 1.5, between[0], between[1] + 24, 2.3], [T.trouble + .6, between[0], between[1] + 24, 2.35], [T.who + 1.2, here.x, here.y, 4.3], [T.end + 2, here.x, here.y, 4.5],
  ]);
  const close = ease(Math.log(zoom), Math.log(3.6), .9);
  // Ride along with the current, so that whoever is being watched stays put.
  const eye = t < T.free + 2 ? FIRST : pair, ride = adrift(eye, t);
  const vx = cx + close * (ride[0] - sites[eye][0]), vy = cy + close * (ride[1] - sites[eye][1]);
  const screen = ([x, y]: Spot): Spot => [W / 2 + (x - vx) * zoom, H / 2 + (y - vy) * zoom];

  const walls = ease(t, T.walls + .1, 1.3), loose = ease(t, T.trouble, 3), split = ease(t, T.walls + 1, .8) * (1 - ease(t, T.trouble + .2, 1.4));
  const arc = clamp((t - T.who - .2) / (T.end - T.who - .1));
  const early = t < T.free + 2;

  c.drawImage(ground("earth"), 0, 0, W, H);
  camera(c, vx, vy, zoom, () => pool(c));
  faded(c, close, () => c.drawImage(ground("water"), 0, 0, W, H));
  camera(c, vx, vy, zoom, () => {
    const lit = t < T.told ? 0 : f * ease(t, T.told - .2, 1.6);
    faded(c, (1 - split) * lit * .95, () => c.drawImage(poolLight(), -350, -235, 700, 470));
    faded(c, (1 - split) * (1 - close) * (1 - f) ** 1.6 * .62, () => { c.fillStyle = C.dead; c.fill(closed(waterline(.995))); });
    if (split > 0) rooms.forEach(({ wall }, k) => faded(c, split, () => {
      c.save();
      c.clip(wall);
      faded(c, share[k] ** 1.3 * 1.25, () => c.drawImage(poolLight(), -350, -235, 700, 470));
      faded(c, (1 - share[k]) ** 1.5 * .75, () => { c.fillStyle = C.dead; c.fill(wall); });
      c.restore();
    }));
    const halo = (x: number, y: number, r: number, a: number) => faded(c, a * close, () => c.drawImage(glow(), x - r * 1.33, y - r * 1.33, r * 2.66, r * 2.66));
    if (early) halo(...ride, lerp(5, 34, ease(t, T.boost - .3, 1.6)), ease(t, T.make + .2, .9));
    else halo(ride[0] + GAP / 2, ride[1], 21, .85);
    if (early && close > 0) loosePart(c, vx, vy, t, close);
  });

  camera(c, vx, vy, zoom, () => {
    if (early) crowd(c, T, cast, t, vx, vy, zoom, close);
    else {
      const aside = (x: number, y: number): Spot => {
        const k = ease(t, T.who + .2, 1.2);
        const u = x - here.x, v = y - here.y, d = Math.hypot(u, v), gap = 4.5 * k * Math.exp(-(((d - ARC) / 9) ** 2)) * clamp(1.3 + 1.6 * Math.cos(Math.atan2(v, u) - ARC_AT));
        return [x + (d < ARC ? -1 : 1) * gap * u / d, y + (d < ARC ? -1 : 1) * gap * v / d];
      };
      const rate = (i: number) => BUSY * lerp(speed(f), speed(share[home[i]]), split);
      const turns = (i: number) => reading(soup.copies, now) + h1[i] + BUSY * (t - T.rooms) * Number(t > T.rooms) * lerp(speed(f), speed(share[home[i]]), ease(t, T.walls + 1, .8));
      const quiet = close * during(t, T.step + .3, T.rooms + .4, .5);
      soupOf(c, soup.turn, now, t, { vx, vy, zoom, quiet, walls: walls * (1 - loose), opening: aside, rate, turns, skip: t > T.step + .6 && t < T.rooms + .15 ? [pair, beside(pair, 0)] : [], hush: t < T.commons - .6, soft: lerp(18, .5, ease(t, T.step + .4, 1)) });
      if (walls > 0 && loose < 1) for (const r of rooms) drawDashes(c, r.dashes, walls * 1.5, loose, 1.9 / Math.sqrt(zoom) + .2, t);
      if (arc > 0) firstWall(c, here, arc, t);
    }
    if (t < T.commons + 2) intruders(c, T, t);
  });

  // With its light gone the pool falls into shade.
  faded(c, early ? 0 : (1 - f) ** 2 * (1 - close) * (1 - split) * .3, () => camera(c, vx, vy, zoom, () => { c.fillStyle = C.machine; c.fill(closed(waterline(.997))); }));

  if (early) closeWords(c, T, t, screen, zoom);
  if (t > T.told && t < T.commons + 1) {
    // Who is who, on the bank over the pool, for as long as the question stands.
    const [x, y] = screen([lang() === "zh" ? -14 : 10, -AY - 34]), gone = 1 - ease(t, T.commons - .3, .4);
    const wide = (kind: "helper" | "rider") => 62 + say(c, NAMES[kind](), 0, 0, { ...NAMED, alpha: 0 });
    faded(c, ease(t, T.free + .2, .5) * gone, () => {
      const card = new Path2D();
      card.roundRect(x - wide("helper"), y - 22, wide("helper") + wide("rider"), 44, 5);
      fill(c, card, C.paper);
      line(c, card, C.inkSoft, 1.3);
    });
    key(c, "helper", x - 14, y, 1, ease(t, T.free + .2, .5) * gone);
    key(c, "rider", x + 14, y, 0, ease(t, T.slip + .1, .4) * gone);
  }
  if (t > T.commons - .2 && t < T.step + 1) readings(c, during(t, T.commons + .4, T.step + .2, .4), f, ease(t, T.gone + .6, .45));
  if (t > T.step && t < T.rooms + 2) sideBySide(c, T, t, screen(adrift(pair, t)), zoom);
  if (t < T.dive + 1.7) {
    faded(c, 1 - ease(t, T.dive + .25, .9), () => c.drawImage(ground(), 0, 0, W, H));
    opening(c, t, T);
  }
}

/** Loose parts drifting between the residents, for whoever looks closely. */
function loosePart(c: Pen, vx: number, vy: number, t: number, close: number) {
  const wrap = (x: number, n: number) => ((x % n) + 1.5 * n) % n - n / 2;
  faded(c, close * .9, () => {
    for (let i = 0; i < 46; i++) {
      const x = wrap(h1[i] * 70 + t * (.5 + h3[i]) + 1.2 * Math.sin(t * .8 + i) - vx, 70), y = wrap(h2[i] * 44 + t * (h3[i] - .5) * 1.4 + Math.sin(t * .9 + 2 * i) - vy, 44);
      part(c, vx + x, vy + y, BODY * .1);
    }
  });
}

/** The pool before free riders: plain copiers, then all helpers, with the first one's neighbourhood played out in detail. */
function crowd(c: Pen, T: Times, cast: Map<number, Role>, t: number, vx: number, vy: number, zoom: number, close: number) {
  const slow = t < T.suppose + .4, full = t > T.effort;
  const racing = during(t, T.effort - .3, T.told + .5, .6), u = lap(T, t);
  const reachX = W / 2 / zoom + GAP, reachY = H / 2 / zoom + GAP;
  const movers: (() => void)[] = [], settled: (() => void)[] = [];
  sites.forEach(([x, y], i) => {
    if (Math.abs(x - vx) > reachX + 4 || Math.abs(y - vy) > reachY + 4) return;
    const role = cast.get(i);
    if (role ? t < role.came : !full && h3[i] < .4) return;
    let [px, py] = adrift(i, t);
    const k = role ? ease(t, role.came, .8) : 1;
    if (role && k < 1) {
      const [fx, fy] = adrift(role.from, t);
      px = lerp(fx, px, k);
      py = lerp(fy, py, k);
    }
    // “Imagine a kind that helps”: this one first, then all the rest.
    const green = ease(t, T.helps - .5 + (i === FIRST ? 0 : .35 + Math.min(1, Math.hypot(x, y) / 40) * .5), .5);
    const watched = i === FIRST || i === RIVAL;
    const draw = () => {
      if (close < 1) for (const [kind, a] of [["plain", 1 - green], ["helper", green]] as [Kind, number][]) faded(c, a, () => stamp(c, kind, i, px, py, 1));
      if (close > 0) faded(c, close * (watched ? 1 : 1 - .62 * racing), () => {
        const n = i === FIRST ? race(u).helper % 1 : i === RIVAL && t > T.effort ? race(u).rider % 1 : copied(role, i, t, T);
        if (green < 1) resident(c, "plain", px, py, BODY, n, 1);
        faded(c, green, () => resident(c, "helper", px, py, BODY, n, 1));
        if (i === FIRST) faded(c, green, () => badge(c, px, py));
      });
    };
    (k < 1 ? movers : settled).push(draw);
    if (close < 1 && !(role && t < T.told)) settled.push(() => faded(c, 1 - close, () => bud(c, i, t, (slow ? .1 : BUSY) * (t - T.start) + h1[i], slow ? .1 : BUSY, zoom, j => slow ? h3[j] >= .4 && !cast.has(j) : true, slow ? "plain" : "helper")));
  });
  for (const draw of [...movers, ...settled]) draw();
  if (close > 0) faded(c, close, () => sparks(c, T, t, u));
  if (t > T.told) faded(c, (1 - close) * ease(t, T.told + .3, .9), () => sites.forEach((_, i) => glint(c, i, t, 1)));
}

/** What tells the first helper from its neighbours, who are as green: a golden rim, and the catalyst's star at its heart. */
function badge(c: Pen, x: number, y: number) {
  c.beginPath();
  c.arc(x, y, BODY * 1.02, 0, 7);
  c.lineWidth = BODY * .11;
  c.strokeStyle = C.energy;
  c.stroke();
  spark(c, x, y, BODY * .36);
}

/** How much of its copy a neighbour has lined up: slow in the dark, fast once the light reaches it. */
function copied(role: Role | undefined, i: number, t: number, T: Times) {
  if (!role) return h2[i] * .6;
  const next = role.births.find(b => b > t), last = Math.max(role.came, ...role.births.filter(b => b <= t));
  const crawl = .05 + .3 * h2[i] + .022 * (t - T.start);
  if (next === undefined) return clamp((t - Math.max(last, role.lit)) * .16 + (last > 0 ? 0 : crawl), 0, .93);
  if (last > 0) return clamp((t - last) / (next - last));
  if (t < role.lit) return Math.min(crawl, .6);
  return lerp(Math.min(.6, .05 + .3 * h2[i] + .022 * (role.lit - T.start)), 1, clamp((t - role.lit) / (next - role.lit - .05)));
}

/** The first helper's catalyst: made at its rim, let go, and at work beside a neighbour. */
function sparks(c: Pen, T: Times, t: number, u: number) {
  const [x, y] = adrift(FIRST, t);
  const grown = T.boost + .1;
  for (let n = 0; n < 9; n++) {
    const made = n ? grown + .1 + n * .2 : T.make, off = n ? made + .25 : grown;
    if (t < made) continue;
    const a = n * 2.4 - .95, far = n < 4 ? 5.6 : 9 + 9 * h1[n * 7], k = ease(t, off, 1.2);
    const d = lerp(BODY * 1.12, far, k);
    spark(c, x + d * Math.cos(a) + k * .5 * Math.sin(1.1 * t + n), y + d * Math.sin(a) + k * .5 * Math.sin(1.4 * t + 2 * n), 1.15 * ease(t, made, n ? .3 : .8), .25 * Math.sin(t * .9 + n));
  }
  // This is what holds it up while its neighbour goes on copying.
  if (u > 0) {
    const { making } = race(u), k = ease(u, .4 + COST, .2);
    spark(c, x + lerp(BODY * 1.1, GAP * .5, k) , y - lerp(0, 2.4, k), 1.25 * making, .3 * Math.sin(t));
  }
}

const stamp = (c: Pen, kind: Kind, i: number, x: number, y: number, k: number) => {
  const r = BODY * k * (kind === "rider" ? .98 : 1);
  c.drawImage(mark(kind, Math.floor(h2[i] * 3)), x - r, y - r, 2 * r, 2 * r);
};

/**
 * From afar, a resident's copy slipping into the place beside it. `turns` counts its
 * copies, `rate` how many it makes a second. The whole pool copying at once would be
 * nothing but shimmer, so only a few dozen of those in view are shown at it.
 */
function bud(c: Pen, i: number, t: number, turns: number, rate: number, zoom: number, takes: (j: number) => boolean, kind: Kind) {
  const k = (turns - Math.floor(turns)) / (.8 * rate);
  if (k >= 1 || (h2[i] * 977 + Math.floor(turns) * .618) % 1 > .05 * zoom * zoom) return;
  const j = beside(i, Math.floor(h2[i] * 6 + Math.floor(turns) * 5) % 6);
  if (j < 0 || !takes(j)) return;
  const [ax, ay] = adrift(i, t), [bx, by] = adrift(j, t), e = ease(k, 0, 1);
  stamp(c, kind, j, lerp(ax, bx, e), lerp(ay, by, e), .75 + .5 * Math.sin(Math.PI * k));
}

/** A helper in five keeps a visible spark beside it. */
function glint(c: Pen, i: number, t: number, a: number, close = 0) {
  if (h3[i] > .22 || a <= 0) return;
  const [x, y] = adrift(i, t);
  spark(c, x + GAP * .5 + Math.sin(1.3 * t + 9 * h1[i]), y - GAP * .3 + Math.sin(1.1 * t + 9 * h2[i]), lerp(4.6, .75, close) * a * (.92 + .08 * Math.sin(1.3 * t + 40 * h1[i])), 0, close < .5);
}

interface View {
  /** Steps a place takes to turn before and after its moment. None once the run stands still. */
  soft: number;
  vx: number; vy: number; zoom: number;
  /** How far everyone but the watched pair steps back. */
  quiet: number;
  walls: number;
  opening: (x: number, y: number) => Spot;
  rate: (i: number) => number;
  turns: (i: number) => number;
  skip: number[];
  /** Free riders have only just arrived, and are drawn on their way in. */
  hush: boolean;
}

/** The pool as the model has it. */
function soupOf(c: Pen, turn: Float32Array, now: number, t: number, v: View) {
  const reachX = W / 2 / v.zoom + 2 * GAP, reachY = H / 2 / v.zoom + 2 * GAP;
  const seen: number[] = [];
  const spot = new Map<number, Spot>();
  sites.forEach(([x, y], i) => {
    if (Math.abs(x - v.vx) > reachX || Math.abs(y - v.vy) > reachY || v.skip.includes(i)) return;
    let [px, py] = adrift(i, t);
    const r = rooms[home[i]], in_ = .15 * v.walls;
    [px, py] = v.opening(lerp(px, r.x, in_), lerp(py, r.y, in_));
    seen.push(i);
    spot.set(i, [px, py]);
  });
  const big = ease(Math.log(v.zoom), Math.log(3.6), .9), helps = (i: number) => turn[i] > now;
  faded(c, 1 - .72 * v.quiet, () => {
    for (const i of seen) {
      if (v.hush && turn[i] < 0) continue;
      const [px, py] = spot.get(i)!, turned = ease(now, turn[i] - v.soft, 2 * v.soft), kind = helps(i) ? "helper" : "rider";
      if (big < 1 && turned < 1) stamp(c, "helper", i, px, py, 1);
      if (big < 1 && turned > 0) faded(c, turned, () => stamp(c, "rider", i, px, py, 1));
      if (big > 0) faded(c, big, () => resident(c, kind, px, py, BODY, h2[i] * .8, v.quiet > .5 ? 0 : 1));
    }
    if (big < 1) for (const i of seen) bud(c, i, t, v.turns(i), v.rate(i), v.zoom, j => spot.has(j) && helps(i) === helps(j), helps(i) ? "helper" : "rider");
    // The catalyst outlives its maker by a moment.
    for (const i of seen) glint(c, i, t, 1 - clamp((now - turn[i]) / 40), big);
  });
}

/** Three strangers come over the bank and settle among the sparks. */
function intruders(c: Pen, T: Times, t: number) {
  const k = 1 - ease(t, T.commons - .9, 1.5);
  if (t < T.slip - .3 || k <= 0) return;
  INTRUDERS.forEach((i, n) => {
    const [x, y] = adrift(i, t), way = ease(t, T.slip - .2 + n * .25, 1.7);
    const px = lerp(x * .45, x, way) + 16 * Math.sin(Math.PI * way) * (n - 1), py = lerp(-AY - 16, y, way), r = lerp(BODY, 13.5, k);
    faded(c, clamp(way * 8), () => {
      c.drawImage(glow(), px - 38 * k, py - 38 * k, 76 * k, 76 * k);
      c.drawImage(mark("rider", 0), px - r, py - r, 2 * r, 2 * r);
      // What others made comes to them. They make none.
      for (let j = 0; j < 4; j++) {
        const come = ease(t, T.take - .1 + j * .16 + n * .07, .8), a = j * 1.57 + n + .7, d = lerp(60, 22, come);
        faded(c, come * k, () => spark(c, px + d * Math.cos(a) + Math.sin(1.2 * t + j), py + d * Math.sin(a) + Math.sin(t + 2 * j), 8, 0, true));
      }
    });
  });
}

function closeWords(c: Pen, T: Times, t: number, screen: (p: Spot) => Spot, zoom: number) {
  const [x, y] = screen(adrift(FIRST, t));
  const pointer = during(t, T.helps, T.effort - .2), tx = x - GAP * .52 * zoom, ty = y + GAP * .7 * zoom;
  faded(c, pointer, () => drawn(c, `M${tx + 14} ${ty - 20}L${x - BODY * .66 * zoom} ${y + BODY * .84 * zoom}`, 60, 1, C.ink, 1.5));
  say(c, tr("帮手", "Helper"), tx, ty, { size: 28, weight: 650, color: mix(C.ok, C.ink, .3), alpha: pointer });
  say(c, tr("（也是复制者）", "(also a replicator)"), tx - 6, ty + 31, { size: 22, color: mix(C.ok, C.ink, .3), alpha: pointer });
  abreast(c, T, t, screen(adrift(FIRST, t)), zoom);
  say(c, tr("催化剂", "Catalyst"), x + GAP * .47 * zoom, y - GAP * .74 * zoom, { size: 26, weight: 650, color: mix(C.energy, C.ink, .45), alpha: during(t, T.named, T.boost + 1.2) });
}

/** How far each of the two is with its copy: the one that stops to help is done later. */
function abreast(c: Pen, T: Times, t: number, [x, y]: Spot, zoom: number) {
  const seen = during(t, T.effort + .1, T.told + .5, .4), { rider, helper } = race(lap(T, t)), far = GAP * zoom, wide = 186, top = y - BODY * zoom - 162;
  faded(c, seen, () => {
    const card = new Path2D();
    card.roundRect(x - wide / 2 - 18, top, far + wide + 36, 138, 6);
    fill(c, card, C.paper);
    line(c, card, C.inkSoft, 1.3);
    ([[helper, tr("帮手", "Helper")], [rider, tr("邻居", "Neighbor")]] as const).forEach(([k, name], i) => {
      const at = x + i * far;
      say(c, name, at, top + 25, { size: 28, weight: 650, color: mix(C.ok, C.ink, .3), halo: false });
      c.fillStyle = mix(C.ok, C.paper, .8);
      c.fillRect(at - wide / 2, top + 49, wide, 28);
      c.fillStyle = C.ok;
      c.fillRect(at - wide / 2, top + 49, wide * k, 28);
      c.lineWidth = 1.5;
      c.strokeStyle = C.ink;
      c.strokeRect(at - wide / 2, top + 49, wide, 28);
      say(c, i ? tr("先抄完", "done first") : tr("慢一点", "a bit later"), at, top + 108, { size: 32, weight: 650, halo: false, alpha: ease(k, .97, .03) });
    });
  });
}

const NAMES: Record<"helper" | "rider", () => string> = { helper: () => tr("帮手", "helpers"), rider: () => tr("搭便车的", "free riders") };
const inkOf = (kind: "helper" | "rider") => kind === "rider" ? C.selfish : mix(C.ok, C.ink, .25);
const NAMED = { size: 26, weight: 650 };
/** What a kind looks like, and its name. `ends` is 1 when the name ends at `x`, and 0 when the mark starts there. */
function key(c: Pen, kind: "helper" | "rider", x: number, y: number, ends: 0 | 1, alpha: number) {
  faded(c, alpha, () => {
    const r = 13, w = say(c, NAMES[kind](), ends ? x : x + 2 * r + 10, y, { ...NAMED, align: ends ? "right" : "left", color: inkOf(kind) });
    c.drawImage(mark(kind, 0), ends ? x - w - 10 - 2 * r : x, y - r, 2 * r, 2 * r);
  });
}

/** What becomes of the pool: two bars that fall together, and their numbers once they have come to rest. */
function readings(c: Pen, a: number, f: number, rest: number) {
  const x = 736, w = 172;
  key(c, "rider", x, 92, 0, a);
  faded(c, a, () => ([[1, f, C.ok], [0, speed(f), C.energy]] as const).forEach(([helpers, k, ink], n) => {
    const y = 178 + n * 154;
    if (helpers) key(c, "helper", x, y, 0, 1);
    else say(c, tr("抄写速度", "copying speed"), x, y, { size: 26, weight: 650, align: "left", color: mix(C.energy, C.ink, .5) });
    c.fillStyle = C.paper;
    c.fillRect(x, y + 24, w, 16);
    c.fillStyle = ink;
    c.fillRect(x, y + 24, w * k, 16);
    c.lineWidth = 1.5;
    c.strokeStyle = C.ink;
    c.strokeRect(x, y + 24, w, 16);
    say(c, `${Math.round(100 * k)}%`, x, y + 76, { size: 58, weight: 700, align: "left", color: mix(ink, C.ink, n ? .42 : .2), alpha: rest });
  }));
}

/** The same light on both. Round after round, the one that skips the work is done first. */
function sideBySide(c: Pen, T: Times, t: number, [x, y]: Spot, zoom: number) {
  const seen = during(t, T.step + .3, T.rooms + .45, .3), r = BODY * zoom, far = GAP * zoom;
  const from = T.step + .8, last = T.rooms - .15, rounds = Math.max(3, Math.round((last - from) / 1.7)), long = (last - from) / rounds;
  const n = clamp(Math.floor((t - from) / long), 0, rounds - 1), u = (t - from - n * long) / (long * .9);
  const { rider, helper, making } = race(u);
  faded(c, seen, () => {
    // A finished copy leaves with the current.
    const leave = (kind: Kind, done: number, bx: number, way: number) => {
      for (let k = 0; k < rounds; k++) {
        const e = (t - from - (k + done * .9) * long) / 1.1;
        if (e <= 0 || e >= 1) continue;
        faded(c, 1 - ease(e, .45, .55), () => resident(c, kind, bx + way * e * r * 1.5, y - r * 3.2 * ease(e, 0, 1.15), r, 1));
      }
    };
    leave("helper", 1, x, -1);
    leave("rider", 1 - COST, x + far, 1);
    resident(c, "helper", x, y, r, helper % 1);
    resident(c, "rider", x + far, y, r, rider % 1);
    const away = ease(u, .4 + COST, .3);
    if (u > .4) faded(c, 1 - ease(u, .92, .14), () => spark(c, lerp(x + r * 1.1, x + far / 2, away), y - away * 26, .36 * r * making, .2 * Math.sin(t)));
    for (const [k, a, d] of [[0, .6, 1.5], [1, 2.4, 1.6], [2, 3.9, 1.5], [3, 5.4, 1.55]]) spark(c, x + far * (k % 2) + r * d * Math.cos(a + .1 * Math.sin(t + k)), y + r * d * Math.sin(a + .1 * Math.sin(t + k)), r * .2, .2 * Math.sin(t + k));
  });
  const words = during(t, T.step + 1.1, T.rooms + .1, .3);
  say(c, tr("帮手", "Helper"), x, y + r + 30, { size: 24, weight: 650, color: mix(C.ok, C.ink, .3), alpha: words });
  say(c, tr("搭便车的", "Free rider"), x + far, y + r + 30, { size: 24, weight: 650, color: C.selfish, alpha: words });
  faded(c, words, () => {
    const wins = Array.from({ length: rounds }, (_, k) => ease(t, from + (k + (1 - COST) * .9) * long, .25)), tx = x + far, ty = y + r + 66;
    if (wins[0]) say(c, tr("先抄完", "First"), tx - 8, ty, { size: 20, weight: 600, align: "right", alpha: wins[0] });
    wins.forEach((k, i) => {
      if (!k) return;
      c.strokeStyle = C.ink;
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(tx + 8 + i * 11, ty - 10);
      c.lineTo(tx + 6 + i * 11, ty - 10 + 20 * k);
      c.stroke();
    });
  });
}

const ARC = 31, ARC_AT = -2.35;
/** A wall that gets halfway and stops: there is nothing to finish it with. */
function firstWall(c: Pen, { x, y }: Room, k: number, t: number) {
  const n = 26, laid = k * 15;
  c.lineWidth = 1.05;
  c.strokeStyle = C.ink;
  for (let i = 0; i < laid; i++) {
    const a = ARC_AT - Math.PI * 14 / n + i * 2 * Math.PI / n + .01 * Math.sin(t + i), px = x + ARC * Math.cos(a), py = y + ARC * Math.sin(a), l = 2.3 * clamp(laid - i);
    c.beginPath();
    c.moveTo(px + l * Math.sin(a), py - l * Math.cos(a));
    c.lineTo(px - l * Math.sin(a), py + l * Math.cos(a));
    c.stroke();
  }
}
