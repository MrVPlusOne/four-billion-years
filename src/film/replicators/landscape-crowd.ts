// Who lives on the fitness landscape. Selection acts through the height of the
// ground alone, and everything the film shows of a family is counted from here.
import { brushRandom } from "../../sims/illustration";
import type { Moments } from "../film";
import { lerp, through } from "../kit";
import { NEAR, PEAK, height, type Point } from "./landscape-terrain";

/** A child differs from its parent by about this much. */
const STEP = .11;
/** Where the crowd starts, and its first child. */
export const FOOT: Point = { x: NEAR.x - .92, z: NEAR.z - .8 }, CHILD: Point = { x: FOOT.x + .12, z: FOOT.z + .1 };
/** Where the octopus's line starts: at the far hill, on the side away from ours. */
export const ELSEWHERE: Point = { x: PEAK.x + .85, z: PEAK.z - 1.55 };

const SPAN = Math.hypot(PEAK.x - NEAR.x, PEAK.z - NEAR.z);
const ACROSS = { x: (PEAK.x - NEAR.x) / SPAN, z: (PEAK.z - NEAR.z) / SPAN };
/** A place on the straight way over, `k` from the near summit to the far one. */
export const way = (k: number): Point => ({ x: NEAR.x + ACROSS.x * SPAN * k, z: NEAR.z + ACROSS.z * SPAN * k });
export const BOTTOM = Array.from({ length: 101 }, (_, i) => i / 100).reduce((a, b) => height(way(a).x, way(a).z) < height(way(b).x, way(b).z) ? a : b);
/** How far somebody is towards the peak, and how far to our side of the straight way there. */
export const progress = (p: Point) => (p.x - NEAR.x) * ACROSS.x + (p.z - NEAR.z) * ACROSS.z;
const aside = (p: Point) => (p.x - NEAR.x) * ACROSS.z - (p.z - NEAR.z) * ACROSS.x;

export interface Life extends Point {
  parent: number;
  born: number;
  gone: number;
  /** Offspring it leaves, on average, compared with others: the height of the ground. */
  high: number;
}

const born = (x: number, z: number, parent = -1, at = -1e9): Life => ({ x, z, parent, born: at, gone: 1e9, high: height(x, z) });

interface World {
  size: number;
  begin: number;
  end: number;
  /** No ground here is higher. */
  top: number;
  /** Children each one has in a second while there is room, and generations in a second once it is full. */
  growth: number;
  generations: (t: number) => number;
}

/**
 * Everyone who ever lived, after the `first` ones. The higher somebody stands, the more often it leaves a
 * child, one small random step away. Then somebody at random makes room.
 */
function population(seed: number, first: Life[], w: World) {
  const random = brushRandom(seed);
  for (let i = 0; i < 9; i++) random();
  const bell = () => Math.sqrt(-2 * Math.log(random())) * Math.cos(2 * Math.PI * random());
  const lives = first.map(l => ({ ...l })), alive = [...lives.keys()];
  for (let t = w.begin; t < w.end;) {
    t += alive.length < w.size ? 1 / (w.growth * alive.length) : 1 / (w.size * w.generations(t));
    let p: number;
    do p = alive[Math.floor(random() * alive.length)]; while (random() * w.top > lives[p].high);
    const child = lives.push(born(lives[p].x + STEP * bell(), lives[p].z + STEP * bell(), p, t)) - 1;
    if (alive.length < w.size) {
      alive.push(child);
      continue;
    }
    const v = Math.floor(random() * w.size);
    lives[alive[v]].gone = t;
    alive[v] = child;
  }
  return lives;
}

/** How often the two families are counted while we choose them. */
const COUNTS = 36;

/**
 * Two families that are equally many at second `at`: one on the summit that grows
 * until `until`, and one on the way down towards the peak whose last member dies as
 * the voice says so, after `over`. Their founders are number `first` or later.
 */
function rivals(lives: Life[], at: number, over: number, until: number, first: number) {
  const times = Array.from({ length: COUNTS }, (_, i) => lerp(at, until, i / (COUNTS - 1)));
  const clans = lives.map(l => {
    const there = +(l.born <= at && l.gone > at);
    return {
      n: there, x: there * l.x, z: there * l.z, square: there * (l.x * l.x + l.z * l.z), end: l.gone, reach: progress(l), hidden: l.gone > at ? -aside(l) : -9,
      counts: times.map(t => +(l.born <= t && l.gone > t)),
    };
  });
  const above: { score: number; founder: number }[] = [], below: typeof above = [];
  for (let i = lives.length - 1; i >= first; i--) {
    const a = clans[i], b = clans[lives[i].parent];
    if (b) {
      b.n += a.n; b.x += a.x; b.z += a.z; b.square += a.square;
      b.end = Math.max(a.end, b.end); b.reach = Math.max(a.reach, b.reach); b.hidden = Math.max(a.hidden, b.hidden);
      a.counts.forEach((n, q) => b.counts[q] += n);
    }
    if (a.n < 4 || a.n > 7) continue;
    const middle = { x: a.x / a.n, z: a.z / a.n }, spread = Math.sqrt(Math.max(0, a.square / a.n - middle.x ** 2 - middle.z ** 2));
    const last = a.counts[COUNTS - 1], most = Math.max(...a.counts), least = Math.min(...a.counts);
    // Numbers that keep going back and forth are hard to follow.
    const wobble = a.counts.reduce((sum, n, q) => sum + Math.abs(n - a.counts[Math.max(0, q - 1)]), 0) - Math.abs(last - a.n);
    const rank = (list: typeof above, score: number) => { if (!list[a.n] || score > list[a.n].score) list[a.n] = { score, founder: i }; };
    if (Math.hypot(middle.x - NEAR.x, middle.z - NEAR.z) < .3 && last >= a.n + 3 && most <= 14 && least >= a.n - 1) rank(above, .03 * last - spread - .06 * (most - last) - .025 * wobble);
    if (a.end > over && a.end < over + .75 && most <= a.n + 1) rank(below, a.reach - 1.2 * Math.abs(progress(middle) - .7) - Math.max(0, spread - .18) - 4 * Math.max(0, a.hidden) - .04 * wobble);
  }
  let best = { score: -9, above: -1, below: -1 };
  above.forEach((a, n) => {
    const b = below[n];
    if (b && a.score + b.score > best.score) best = { score: a.score + b.score, above: a.founder, below: b.founder };
  });
  return best;
}

export interface Family {
  members: Set<number>;
  /** The founder's descendants alive at a second. */
  count(t: number): number;
  /** When that number last changed. */
  changed(t: number): number;
  end: number;
}
function family(lives: Life[], founder: number): Family {
  const members = new Set([founder]);
  lives.forEach((l, i) => members.has(l.parent) && members.add(i));
  const all = [...members].map(i => lives[i]);
  return {
    members,
    count: t => all.filter(l => l.born <= t && l.gone > t).length,
    changed: t => Math.max(...all.flatMap(l => [l.born, l.gone]).filter(at => at <= t)),
    end: Math.max(...all.map(l => l.gone)),
  };
}

export interface Story {
  /** The crowd on the near hill, and the octopus's line on the far one. */
  lives: Life[];
  others: Life[];
  above: Family;
  below: Family;
  /** One dot that stays put in the fog, and steps it could take. */
  self: number;
  steps: Point[];
}

/** Run the crowd until chance has given us what the voice tells, at the seconds it tells it. */
export function live(m: Moments): Story {
  const crowd = m("landscape"), some = m("valley", "不是没有小点", "Some of them do"), broken = m("valley", "这一家就断了", "The line dies out");
  const feel = m("valley", "选择只看得见", "Selection only feels"), stuck = m("stuck"), end = m("giraffe") + 2;
  // A time-lapse for the climb, and close to a standstill while one of them feels its way.
  const generations = (t: number) => through(t, [crowd + 3.8, 8], [crowd + 5, 1], [some - 1, 1], [some, .36], [feel, .36], [feel + 1, .03], [stuck - .6, .03], [stuck + .6, .6]);
  const near = { size: 200, top: 1.25, growth: 3.4, generations }, fork = some - 5;
  const past = population(131, [born(FOOT.x, FOOT.z), born(CHILD.x, CHILD.z, 0)], { ...near, begin: crowd - .4, end: fork });
  // From one crowd at `fork`, many futures.
  const heirs = [...past.keys()].filter(i => past[i].gone === 1e9), now = heirs.map(i => ({ ...past[i], parent: -1 }));
  let best = { score: -9, above: -1, below: -1 }, seed = 0;
  for (let n = 1; n <= 1200; n++) {
    const f = rivals(population(n * 131, now, { ...near, begin: fork, end: feel + .5 }), some + .3, broken, feel, heirs.length);
    if (f.score > best.score) [best, seed] = [f, n * 131];
  }
  const future = population(seed, now, { ...near, begin: fork, end });
  const place = (i: number) => i < heirs.length ? heirs[i] : past.length + i - heirs.length;
  heirs.forEach((i, q) => past[i].gone = future[q].gone);
  const lives = [...past, ...future.slice(heirs.length).map(l => ({ ...l, parent: place(l.parent) }))];
  const spot = { x: NEAR.x + .5, z: NEAR.z - .55 };
  let self = -1, close = 9;
  lives.forEach((l, i) => {
    const d = Math.hypot(l.x - spot.x, l.z - spot.z);
    if (l.born < feel && l.gone > stuck && d < close) [self, close] = [i, d];
  });
  const steps = Array.from({ length: 7 }, (_, i) => ({ x: lives[self].x + .17 * Math.cos(i * .9 + .3), z: lives[self].z + .17 * Math.sin(i * .9 + .3) }));

  const apart = m("stuck", "另外进化出来", "evolved separately"), arrive = m("stuck", "线本来就在背后", "with the wires already in back");
  const others = population(77, [born(ELSEWHERE.x, ELSEWHERE.z)], {
    size: 110, begin: apart + .6, end, top: 2.95, growth: 5,
    generations: t => through(t, [arrive, 46 / (arrive - apart)], [arrive + 1.4, 1]),
  });
  return { lives, others, above: family(lives, place(best.above)), below: family(lives, place(best.below)), self, steps };
}
