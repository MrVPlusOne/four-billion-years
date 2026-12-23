// The opening: through the skin of a hand into the crowd inside one cell, a storm
// of water on one protein, three things that get done in the chaos, and the first
// soup, whose helpers have nothing to build a wall with.
import type { Pen } from "../../sims/illustration";
import { bloom, fill, line, plate } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, during, ease, faded, ground, lerp, mix, ring, say, simulation, tenfold, through, wash } from "../kit";
import { tr } from "../../i18n";
import { BUILDS, SITE, chance, chosen, copier, hit, protein, sheet, star, surface, track, turbine, walker, water } from "./swarm-art";
import { INSIDE, dive } from "./swarm-dive";

type Spot = [number, number];

// ---------- places in the cell, twelve units to a nanometre ----------

const WALL = -850, NEXT = -1020, BETWEEN = (WALL + NEXT) / 2;
const PICKED: Spot = [-330, 0];
const MOTOR: Spot = [640, 10], BUBBLE: Spot = [1300, -10], ROTOR: Spot = [1940, -60];
/** The track rises a little to the right. Its left end is far away in the crowd. */
const TILT = -.1, TRACK = 120, TRACK_FROM = 200, TRACK_SITES = 28;
/** A compartment with a wall of its own, in which the rotor sits. */
const DOME = 560;
const RING = 105;
const STEP_PACE = 2.2;

/** What the shot's phrases time. */
function clock(m: Moments) {
  const cargo = m("hook", "货物送到了", "cargo gets"), built = m("hook", "墙砌好了", "walls get"), turns = m("hook", "机器也转了起来", "machines start");
  return {
    boil: m("hook", "沸腾", "boiling"), pick: m("hook", "随便挑一个", "Pick any"), second: m("hook", "一秒钟里", "In one second"),
    trillion: m("hook", "十万亿次", "ten trillion"), nobody: m("hook", "有谁在指挥", "Nobody is"), yet: m("hook", "可就在这样", "And yet"),
    cargo, built, turns, how: m("hook", "这怎么可能", "How is that"),
    last: m("wall"), mixed: m("wall", "还有过一锅汤", "there may have been"), copy: m("wall", "会照着自己", "with molecules that could"),
    good: m("wall", "有的肯花力气", "Some spent effort"), makes: m("wall", "做出一种好东西", "making something good"), faster: m("wall", "让大家都抄得更快", "which let everyone"),
    free: m("wall", "有的什么也不干", "Others did nothing"), basks: m("wall", "只占便宜", "took the benefit"), more: m("wall", "反而抄得更多", "ended up with more"),
    keep: m("wall", "要把好处留在", "To keep"), wall: m("wall", "先要有一堵墙", "you'd need"), who: m("wall", "墙是谁砌的", "So who"), answer: m("wall", "答案", "The answer"), end: m.end("wall"),
  };
}
type Clock = ReturnType<typeof clock>;

/** How far the bubble has closed: the part of a full circle its sheet bends through. */
const bend = (t: number, k: Clock) => lerp(.76, 1, ease(t, k.built - .15, .65));
const steps = (t: number, k: Clock) => Math.max(0, 11 + (t - k.cargo) * STEP_PACE);

// ---------- the crowd ----------

interface Crowd { x: Float32Array; y: Float32Array; a: Float32Array; u: Float32Array; v: Float32Array; w: Float32Array; kind: Uint8Array; n: number }
const LEFT = WALL + 42, RIGHT = 2840, HALF = 640;
const RATE = 30;
/** Pairs are looked up by squares of this size, a little more than two of the largest reach. */
const CELL = 74, COLS = Math.ceil((RIGHT - LEFT) / CELL) + 2, ROWS = Math.ceil(2 * HALF / CELL) + 2;

const gauss = (random: () => number) => (random() + random() + random() + random() - 2) * 1.73;

/** Every protein is knocked about at its own pace, small ones faster, and keeps out of the others' way. */
const crowd = (k: Clock) => simulation<Crowd>(0, RATE, 77, random => {
  const place: number[][] = [];
  const total = BUILDS.reduce((s, b) => s + b.share, 0);
  const kinds = Array.from({ length: 1500 }, () => {
    let r = random() * total;
    return BUILDS.findIndex(b => (r -= b.share) < 0);
  }).map(i => i < 0 ? 0 : i).sort((a, b) => BUILDS[b].reach - BUILDS[a].reach);
  // Small ones fill the gaps that the large ones leave.
  for (let i = 0; i < 1100; i++) kinds.push([3, 2, 12, 1, 0][Math.floor(i / 220)]);
  for (const kind of kinds) for (let n = 0; n < 60; n++) {
    const r = BUILDS[kind].reach, x = lerp(LEFT + r, RIGHT - r, random()), y = (2 * random() - 1) * HALF;
    if (obstacles(0, k, x, y, r) || place.some(p => Math.hypot(p[0] - x, p[1] - y) < p[2] + r - 5)) continue;
    place.push([x, y, r, kind]);
    break;
  }
  const n = place.length, column = (f: (p: number[]) => number) => Float32Array.from(place, f);
  return { n, x: column(p => p[0]), y: column(p => p[1]), a: column(() => 7 * random()), u: new Float32Array(n), v: new Float32Array(n), w: new Float32Array(n), kind: Uint8Array.from(place, p => p[3]) };
}, (s, step, random) => {
  const t = step / RATE, grid: number[][] = Array.from({ length: COLS * ROWS }, () => []);
  for (let i = 0; i < s.n; i++) {
    const r = BUILDS[s.kind[i]].reach, jolt = 2.7 * Math.sqrt(20 / r);
    s.u[i] = .45 * s.u[i] + jolt * gauss(random);
    s.v[i] = .45 * s.v[i] + jolt * gauss(random);
    s.w[i] = .5 * s.w[i] + .085 * (20 / r) * gauss(random);
    s.x[i] += s.u[i];
    s.y[i] += s.v[i];
    s.a[i] += s.w[i];
    const off = obstacles(t, k, s.x[i], s.y[i], r);
    if (off) {
      s.x[i] += off[0];
      s.y[i] += off[1];
    }
    s.x[i] = clamp(s.x[i], LEFT + r, RIGHT - r);
    s.y[i] = clamp(s.y[i], -HALF, HALF);
    grid[Math.floor((s.y[i] + HALF) / CELL) * COLS + Math.floor((s.x[i] - LEFT) / CELL)].push(i);
  }
  for (let g = 0; g < grid.length; g++) for (const i of grid[g]) for (const h of [g, g + 1, g + COLS - 1, g + COLS, g + COLS + 1, g + 2, g + 2 * COLS]) for (const j of grid[h] ?? []) {
    if (g === h && j <= i) continue;
    const p = BUILDS[s.kind[i]].reach, q = BUILDS[s.kind[j]].reach, dx = s.x[j] - s.x[i], dy = s.y[j] - s.y[i], d = Math.hypot(dx, dy) || 1, over = p + q - 3 - d;
    if (over <= 0) continue;
    const share = .55 * over / d / (p + q);
    s.x[i] -= dx * share * q;
    s.y[i] -= dy * share * q;
    s.x[j] += dx * share * p;
    s.y[j] += dy * share * p;
  }
});

/** How far a protein of reach `r` at (x, y) has to move to be clear of the things that are not part of the crowd. */
function obstacles(t: number, k: Clock, x: number, y: number, r: number): Spot | undefined {
  const away = (cx: number, cy: number, far: number): Spot | undefined => {
    const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1, over = far + r - d;
    return over > 0 ? [dx / d * over, dy / d * over] : undefined;
  };
  if (x < 40) return away(...PICKED, 40);
  if (x < 1250) {
    const along = (x - TRACK_FROM) * Math.cos(TILT) + (y - trackY(TRACK_FROM)) * Math.sin(TILT), up = -(x - TRACK_FROM) * Math.sin(TILT) + (y - trackY(TRACK_FROM)) * Math.cos(TILT);
    // Nothing gets between the bag and its track.
    const walked = TRACK_FROM + steps(t, k) * SITE;
    const bag = away(walked + 8, trackY(walked) - 172, 84);
    if (bag) return bag;
    if (along < TRACK_SITES * SITE + r && up < 54 + r && up > -r) return up > 27 ? [0, 54 + r - up] : [0, -r - up];
    if (Math.abs(x - walked) < 45 + r && up <= 0 && up > -110) return [Math.sign(x - walked) * (45 + r) - (x - walked), 0];
  }
  const round = RING / bend(t, k) + 30, bubble = away(...bubbleAt(t, k), round);
  if (bubble) return bubble;
  // Off the dome's wall, on whichever side it is, and off the turbine.
  if (Math.abs(x - ROTOR[0]) < 92 + r && y > ROTOR[1] - 60 - r && y < ROTOR[1] + 190 + r) return [Math.sign(x - ROTOR[0] || 1) * (92 + r) - (x - ROTOR[0]), 0];
  const dx = x - ROTOR[0], dy = y - ROTOR[1] - DOME, d = Math.hypot(dx, dy), gap = d - DOME, need = 32 + r;
  if (Math.abs(gap) < need) {
    const to = (gap > 0 ? need : -need) - gap;
    return [dx / d * to, dy / d * to];
  }
}
const trackY = (x: number) => MOTOR[1] + TRACK + (x - MOTOR[0]) * Math.tan(TILT);
/** The open sheet's circle is larger. Keep the middle of what is drawn in one place. */
const bubbleAt = (t: number, k: Clock): Spot => [BUBBLE[0] + 90 * (1 - bend(t, k)), BUBBLE[1]];

/** Restless places around a home, for things too many or too far to follow one by one. */
function restless(i: number, t: number, pace: number, far: number): Spot {
  const at = t * pace + chance(i), n = Math.floor(at), k = at - n;
  const spot = (n: number, s: number) => chance(i * 31 + n * 7919 + s) - .5;
  return [far * lerp(spot(n, 1), spot(n + 1, 1), k), far * lerp(spot(n, 2), spot(n + 1, 2), k)];
}

const total = BUILDS.reduce((s, b) => s + b.share, 0);
const anyKind = (i: number) => {
  let r = chance(i) * total;
  return Math.max(0, BUILDS.findIndex(b => (r -= b.share) < 0));
};
/** Behind the crowd: more of the same, paler, close together. */
const BEHIND = .72;
const behind = Array.from({ length: 4300 }, (_, i) => ({ x: lerp(-1500, 3300, chance(i + 9000)), y: lerp(-1000, 1000, chance(i + 19000)), kind: anyKind(i + 29000), turn: 7 * chance(i + 39000) }));
/** In front of it: a few so close that they are out of focus. None passes over what the voice points at. */
const BEFORE = 1.75;
const before = Array.from({ length: 170 }, (_, i) => ({ x: lerp(-760, 2500, chance(i + 49000)), y: lerp(-420, 420, chance(i + 59000)), kind: 3 + i % 8, turn: 7 * chance(i + 69000) }))
  .filter(p => [PICKED, MOTOR, BUBBLE, [ROTOR[0], ROTOR[1] + 66]].every(([x, y]) => Math.hypot((p.x - x) / 1.5, p.y - y) > 185));

function far(c: Pen, t: number, cx: number, cy: number, zoom: number) {
  camera(c, cx, cy, zoom * BEHIND, () => {
    const rx = W / 2 / zoom / BEHIND + 60, ry = H / 2 / zoom / BEHIND + 60;
    behind.forEach((p, i) => {
      if (Math.abs(p.x - cx) > rx || Math.abs(p.y - cy) > ry) return;
      const [dx, dy] = restless(i, t, 7, 9);
      put(c, p.x + dx, p.y + dy, p.turn + .3 * Math.sin(2 * t + i), () => protein(c, p.kind, "far"));
    });
  });
}
function close(c: Pen, t: number, cx: number, cy: number, zoom: number, alpha: number) {
  faded(c, alpha, () => camera(c, cx, cy, zoom * BEFORE, () => {
    before.forEach((p, i) => {
      if (Math.abs(p.x - cx) > W / 2 / zoom / BEFORE + 90 || Math.abs(p.y - cy) > H / 2 / zoom / BEFORE + 90) return;
      const [dx, dy] = restless(i + 777, t, 6, 7);
      put(c, p.x + dx, p.y + dy, p.turn + .3 * Math.sin(1.7 * t + i), () => protein(c, p.kind, "near"));
    });
  }));
}
function put(c: Pen, x: number, y: number, turn: number, paint: () => void) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  paint();
  c.restore();
}

/** The water between them all, as a storm of specks, or of whole molecules once they are large enough to see. */
function storm(c: Pen, t: number, cx: number, cy: number, zoom: number, alpha = 1) {
  const gap = zoom > .95 ? 9.5 : 9.5 / zoom ** .8, rx = W / 2 / zoom + gap, ry = H / 2 / zoom + gap;
  const specks = [new Path2D(), new Path2D()];
  faded(c, alpha, () => {
    for (let j = Math.floor((cy - ry) / gap); j <= (cy + ry) / gap; j++) for (let i = Math.floor((cx - rx) / gap); i <= (cx + rx) / gap; i++) {
      const id = i * 6151 + j * 40961, [dx, dy] = restless(id, t, 9, 26), x = (i + chance(id + 1)) * gap + dx, y = (j + chance(id + 2)) * gap + dy;
      if (zoom > 1.35) water(c, x, y, 2.9, 7 * chance(id + 3) + 5 * Math.sin(3 * t + id));
      else {
        const p = specks[id & 1], r = Math.max(1.5, 1.15 / zoom);
        p.moveTo(x + r, y);
        p.arc(x, y, r, 0, 7);
      }
    }
    fill(c, specks[0], wash(C.paper, .85));
    fill(c, specks[1], wash(mix(C.membrane, C.ink, .1), .55));
  });
}

function proteins(c: Pen, s: Crowd, cx: number, cy: number, zoom: number) {
  const rx = W / 2 / zoom + 90, ry = H / 2 / zoom + 90;
  for (let i = 0; i < s.n; i++) {
    // The cell next door, and what lies above and below, is this crowd seen in a mirror. It passes in a blink.
    for (const x of [s.x[i], 2 * BETWEEN - s.x[i]]) for (const y of ry > HALF ? [s.y[i], 2 * HALF - s.y[i], -2 * HALF - s.y[i]] : [s.y[i]]) {
      if (Math.abs(x - cx) > rx || Math.abs(y - cy) > ry) continue;
      put(c, x, y, s.a[i], () => protein(c, s.kind[i]));
    }
  }
}

// ---------- the storm on one protein ----------

const STRIKES = 300;
/** Water molecules fly in, strike the surface and fly off. `turn` is how the protein lies. */
function strikes(c: Pen, t: number, turn: number, strength: number) {
  for (let i = 0; i < STRIKES; i++) {
    if (chance(i + 500) > strength) continue;
    const life = .3 + .16 * chance(i + 900), at = t / life + chance(i + 1300), n = Math.floor(at), k = at - n, id = i * 977 + n * 13;
    const a = 2 * Math.PI * chance(id), r = surface(a - turn) + 2.5, x = Math.cos(a) * r, y = Math.sin(a) * r;
    const come = a + 1.5 * (chance(id + 3) - .5), leave = a + 2.2 * (chance(id + 5) - .5), d = 62 * (k - .5);
    const way = d < 0 ? come : leave;
    faded(c, clamp((.5 - Math.abs(k - .5)) * 7), () => water(c, x + Math.cos(way) * Math.abs(d), y + Math.sin(way) * Math.abs(d), 2.9, 7 * chance(id + 7) + 9 * k));
    // Marking only some of them leaves each burst readable.
    if (i % 3 === 0 && k > .5 && k < .8) hit(c, x, y, a, 7, (k - .5) / .3);
  }
}

/** A number whose digits keep their places while it runs. */
function digits(c: Pen, value: number, right: number, y: number, size: number, alpha: number) {
  const text = Math.floor(value).toLocaleString("en-US");
  let x = right;
  for (const ch of [...text].reverse()) {
    const w = size * (ch === "," ? .3 : .6);
    say(c, ch, x - w / 2, y, { size, weight: 700, alpha });
    x -= w;
  }
}
const TRILLIONS = 1e13;

// ---------- what gets done ----------

function rotorDome(c: Pen, t: number) {
  const n = 330;
  sheet(c, n, i => {
    const a = (i - n / 2) * 10 / DOME, x = Math.sin(a) * DOME;
    // The turbine takes the place of the lipids in the middle.
    return [x > -44 && x < 78 ? 1e5 : ROTOR[0] + x, ROTOR[1] + DOME - Math.cos(a) * DOME, Math.sin(a), -Math.cos(a)];
  }, t);
}
function bubble(c: Pen, t: number, k: Clock) {
  const n = 66, whole = bend(t, k), r = RING / whole, [x, y] = bubbleAt(t, k), wobble = 1.5 + 9 * (1 - whole) / .35;
  const at = (i: number): [number, number, number, number] => {
    const a = Math.PI + (i - (n - 1) / 2) / n * 2 * Math.PI * whole, d = r + wobble * Math.sin(2 * a + 3.1 * t) * .6 + wobble * .4 * Math.sin(3 * a - 4.3 * t);
    return [x + Math.cos(a) * d, y + Math.sin(a) * d, Math.cos(a), Math.sin(a)];
  };
  const inside = new Path2D();
  for (let i = 0; i < n; i++) inside.lineTo(at(i)[0], at(i)[1]);
  faded(c, .9 * ease(whole, .82, .18), () => fill(c, inside, mix(C.membrane, C.paper, .82)));
  sheet(c, n, at, t);
}
function motor(c: Pen, t: number, k: Clock) {
  c.save();
  c.translate(TRACK_FROM, trackY(TRACK_FROM));
  c.rotate(TILT);
  track(c, TRACK_SITES);
  walker(c, steps(t, k), t);
  c.restore();
}
/** It trembles on the spot until its moment, then turns. */
const spin = (t: number, k: Clock) => .13 * Math.sin(9 * t) + .1 * Math.sin(14.3 * t + 1) + 7.5 * Math.max(0, t - k.turns - .2) ** 2 / (.45 + Math.max(0, t - k.turns - .2));

// ---------- the first soup ----------

const SOUP: Spot = [1290, 0];
const BODY = 21, ROOM = 92, MOB = 128, SPARKS = 420;
interface Soup {
  x: Float32Array; y: Float32Array; u: Float32Array; v: Float32Array;
  helper: Uint8Array;
  /** How much of the next copy each has made, and the step at which it was itself made. */
  copy: Float32Array; born: Float32Array;
  /** The last step at which a spark reached it. */
  fed: Float32Array;
  /** Sparks: where, how fast, whose, and the steps each has left. */
  sx: Float32Array; sy: Float32Array; su: Float32Array; sv: Float32Array; from: Int16Array; left: Float32Array;
  next: number;
}
/** The helper that the voice follows stays in the middle. The next two end up behind the wall with it. */
const WORKER = 0, CORE = 3;
const APART: Spot[] = [[0, 0], [92, -66], [84, 74]], HOME: Spot[] = [[0, 0], [33, -43], [-33, 43]];
/** The free rider that the voice follows, and those that start out around the two of them. */
const RIDER = 3, IDLE: Spot = [-116, 14];
const NEARBY: [number, number, number][] = [[-104, -92, 1], [6, 116, 0], [24, -112, 0], [158, 4, 0], [-196, 112, 1], [180, -98, 1], [176, 108, 0]];
/** The worker throws out a ring of sparks every so many steps. */
const HEAVE = 15;
const soup = (k: Clock) => {
  const begin = k.last - 2.5;
  return simulation<Soup>(begin, RATE, 5, random => {
    const x: number[] = [], y: number[] = [], helper: number[] = [];
    for (const [u, v, h] of [...APART.map(([u, v]) => [u, v, 1]), [...IDLE, 0], ...NEARBY]) {
      x.push(u);
      y.push(v);
      helper.push(h);
    }
    for (let n = 0; n < 20000 && x.length < MOB; n++) {
      const u = (2 * random() - 1) * 660, v = (2 * random() - 1) * 400;
      if (Math.abs(u) < 215 && Math.abs(v) < 135 || x.some((q, i) => Math.hypot(q - u, y[i] - v) < 2 * BODY + 22)) continue;
      x.push(u);
      y.push(v);
      helper.push(random() < .5 ? 1 : 0);
    }
    const n = x.length, z = () => new Float32Array(n), q = () => new Float32Array(SPARKS), copy = z().map(() => .7 * random());
    copy[WORKER] = .1;
    copy[RIDER] = .4;
    return { x: Float32Array.from(x), y: Float32Array.from(y), u: z(), v: z(), helper: Uint8Array.from(helper), copy, born: z().fill(-99), fed: z().fill(-99), sx: q(), sy: q(), su: q(), sv: q(), from: new Int16Array(SPARKS), left: q(), next: 0 };
  }, (s, step, random) => {
    const t = begin + step / RATE, n = s.x.length, walled = t > k.wall + .35 && t < k.who + .15, gather = ease(t, k.keep - .2, 1.2);
    for (let i = 0; i < n; i++) {
      s.u[i] = .72 * s.u[i] + .5 * gauss(random);
      s.v[i] = .72 * s.v[i] + .5 * gauss(random);
      if (i < CORE || i === RIDER && t < k.keep) {
        // Whoever is named stays where the eye has found it, and the helpers draw together at the end.
        const [hx, hy] = i === RIDER ? IDLE : [lerp(APART[i][0], HOME[i][0], gather), lerp(APART[i][1], HOME[i][1], gather)];
        s.u[i] -= .05 * (s.x[i] - hx);
        s.v[i] -= .05 * (s.y[i] - hy);
      } else {
        // The place where a wall is wanted clears just before it is drawn.
        const d = Math.hypot(s.x[i], s.y[i]), over = ROOM + BODY + 9 - d;
        if (over > 0 && t > k.keep && t < k.who + .3) {
          s.x[i] += s.x[i] / d * over * .1;
          s.y[i] += s.y[i] / d * over * .1;
        }
      }
      s.x[i] = clamp(s.x[i] + s.u[i], -660, 660);
      s.y[i] = clamp(s.y[i] + s.v[i], -400, 400);
      for (let j = 0; j < i; j++) {
        const dx = s.x[i] - s.x[j], dy = s.y[i] - s.y[j], over = 2 * BODY + 7 - Math.hypot(dx, dy);
        if (over <= 0) continue;
        const d = 2 * BODY + 7 - over || 1, p = .36 * over / d;
        s.x[i] += dx * p;
        s.y[i] += dy * p;
        s.x[j] -= dx * p;
        s.y[j] -= dy * p;
      }
      // Whoever the catalyst has just reached copies faster. Making it costs a helper most of its own speed.
      // While the voice says that they copy themselves, time runs a little faster. The free rider waits for its turn.
      if (i !== RIDER || t > k.basks - .2) s.copy[i] += (step - s.fed[i] < 45 ? lerp(.3, clamp(2.3 / (k.keep - k.basks), .5, 1), during(t, k.basks, k.keep)) : .05) * (i === WORKER ? .15 : s.helper[i] ? .5 : 1) * (1 + 2.2 * during(t, k.copy - .4, k.good + .4)) / RATE;
      // Once the wall is the subject, nobody near it pushes in with a copy.
      if (s.copy[i] < 1 || i < CORE && t > k.free || t > k.keep && Math.hypot(s.x[i], s.y[i]) < 290) {
        s.copy[i] = Math.min(s.copy[i], 1);
        continue;
      }
      // The copy moves in beside it, and someone far from the middle drifts away.
      s.copy[i] = 0;
      let out = CORE;
      for (let j = RIDER + 1; j < n; j++) if (Math.hypot(s.x[j], 1.6 * s.y[j]) > Math.hypot(s.x[out], 1.6 * s.y[out])) out = j;
      const a = Math.atan2(s.y[i], s.x[i]) + 2.4 * (random() - .5);
      s.x[out] = s.x[i] + 14 * Math.cos(a);
      s.y[out] = s.y[i] + 14 * Math.sin(a);
      s.helper[out] = s.helper[i];
      s.copy[out] = 0;
      s.born[out] = step;
    }
    const throwing = (i: number) => {
      if (!s.helper[i] || t < k.makes) return 0;
      return i === WORKER ? step % HEAVE ? 0 : 8 : +(random() < .5 / RATE);
    };
    for (let i = 0; i < n; i++) for (let left = throwing(i), a = 7 * random(); left > 0; left--, a += Math.PI / 4) {
      const e = s.next = (s.next + 1) % SPARKS, fast = 3.4 + .8 * random();
      s.sx[e] = s.x[i] + Math.cos(a) * BODY;
      s.sy[e] = s.y[i] + Math.sin(a) * BODY;
      s.su[e] = fast * Math.cos(a);
      s.sv[e] = fast * Math.sin(a);
      s.from[e] = i;
      s.left[e] = 60 + 40 * random();
    }
    for (let e = 0; e < SPARKS; e++) {
      if (s.left[e]-- <= 0) continue;
      s.su[e] = .972 * s.su[e] + .3 * gauss(random);
      s.sv[e] = .972 * s.sv[e] + .3 * gauss(random);
      const was = Math.hypot(s.sx[e], s.sy[e]);
      s.sx[e] += s.su[e];
      s.sy[e] += s.sv[e];
      const now = Math.hypot(s.sx[e], s.sy[e]);
      // A wall turns the catalyst back.
      if (walled && (was < ROOM) !== (now < ROOM)) {
        s.sx[e] *= was / now;
        s.sy[e] *= was / now;
        s.su[e] *= -1;
        s.sv[e] *= -1;
      }
      // A catalyst is not used up. Now and then a spark goes no further.
      for (let i = 0; i < n; i++) if (i !== s.from[e] && s.left[e] > 0 && Math.hypot(s.x[i] - s.sx[e], s.y[i] - s.sy[e]) < BODY + 2) {
        s.fed[i] = step;
        if (random() < .05) s.left[e] = 0;
      }
    }
  });
};

/** The light of what the helper makes: as far as its sparks go, or as far as the wall. */
function glow(c: Pen, t: number, k: Clock) {
  const held = ease(t, k.wall + .2, .7) * (1 - ease(t, k.who, .9)), r = lerp(205, ROOM * 1.25, held);
  faded(c, ease(t, k.makes, 1.1) * (1 - ease(t, k.who + .3, 1.6)), () => {
    if (held > .5) {
      c.beginPath();
      c.arc(0, 0, ROOM, 0, 7);
      c.clip();
    }
    c.drawImage(cached("glow", () => plate(200, 200, c => {
      for (let i = 0; i < 9; i++) bloom(c, 100, 100, 92 - i * 8, 92 - i * 8, mix(C.energy, "#fff0a0", .72), .13, 3 + i * 2);
    })), -r, -r, 2 * r, 2 * r);
  });
}
/** The helper swells with each heave of its work. */
const effort = (now: number, t: number, k: Clock) => t < k.good ? 0 : Math.exp(-.24 * ((now + HEAVE / 5) % HEAVE)) * (1 - ease(t, k.who, .6));

/** A name on a slip of paper, over whatever moves behind it. */
function tag(c: Pen, text: string, x: number, y: number, color: string, alpha: number) {
  faded(c, alpha, () => {
    const look = { size: 28, weight: 700, color, halo: false }, wide = say(c, text, 0, 0, { ...look, alpha: 0 }) + 30, slip = new Path2D();
    slip.roundRect(x - wide / 2, y - 23, wide, 44, 9);
    fill(c, slip, C.paper);
    line(c, slip, color, 2);
    say(c, text, x, y, look);
  });
}

const tilt = (i: number, now: number) => .55 * Math.sin(1.7 * i + .011 * now) + .06 * Math.sin(.2 * now + i);
function mob(c: Pen, s: Soup, now: number, heave: number, picked: number) {
  // The two that the voice follows lie on top.
  for (let n = 1; n <= s.x.length; n++) {
    const i = (n + RIDER) % s.x.length;
    const fresh = clamp((now - s.born[i]) / 14), warm = 1 - clamp((now - s.fed[i]) / 26);
    if (warm > 0) faded(c, warm, () => {
      const p = new Path2D(), r = BODY + 5 + 5 * (1 - warm);
      if (s.helper[i]) p.arc(0, 0, r, 0, 7);
      else p.roundRect(-r, -r, 2 * r, 2 * r, 7);
      put(c, s.x[i], s.y[i], tilt(i, now), () => line(c, p, mix(C.energy, C.paper, .15), 3));
    });
    if (i === RIDER && picked > 0) faded(c, picked, () => put(c, s.x[i], s.y[i], tilt(i, now), () => {
      const p = new Path2D(), r = BODY + 1.5;
      p.roundRect(-r, -r, 2 * r, 2 * r, 5);
      line(c, p, C.ink, 4);
    }));
    put(c, s.x[i], s.y[i], tilt(i, now), () => copier(c, !!s.helper[i], 0, 0, BODY * (.55 + .45 * fresh) * (i === WORKER ? 1.08 + .13 * heave : 1), s.copy[i]));
  }
}
function sparks(c: Pen, s: Soup, now: number, part: number) {
  for (let e = 0; e < SPARKS; e++) if (s.left[e] > 0) {
    const x = s.sx[e] + s.su[e] * part, y = s.sy[e] + s.sv[e] * part;
    star(c, x, y, 7.5 * clamp(s.left[e] / 12), .05 * now + e, .5 * clamp(s.left[e] / 30));
  }
}

/** A dashed ring that sketches itself. When it is asked who built it, the pieces have nothing to hold them. */
function dashes(c: Pen, t: number, k: Clock) {
  const n = 24;
  for (let i = 0; i < n; i++) {
    const on = ease(t, k.wall + i * .035, .22), lost = Math.max(0, t - k.who - .12 - .35 * chance(i + 71));
    if (!on) continue;
    const a = -2 + i * 2 * Math.PI / n, [jx, jy] = restless(i + 88, t, 8, 2 + 30 * clamp(lost)), fly = 46 * (1 - Math.exp(-1.1 * lost)) * (.4 + chance(i + 40));
    const drift = a + 3 * (chance(i + 9) - .5);
    faded(c, 1 - ease(lost, .75, 1.3), () => {
      c.translate(Math.cos(a) * ROOM + Math.cos(drift) * fly + jx, Math.sin(a) * ROOM + Math.sin(drift) * fly + 9 * lost ** 2 + jy);
      c.rotate(a + 4.5 * (chance(i + 23) - .5) * lost);
      const long = .165 * on, p = new Path2D();
      p.arc(-ROOM, 0, ROOM, -long / 2, long / 2);
      line(c, p, wash(C.paper, .9), 7.5);
      line(c, p, C.ink, 3.6);
    });
  }
}

// ---------- down among the water ----------

const PACK = 5.2, PX = 118, PY = 67;
interface Jostle { x: Float32Array; y: Float32Array; u: Float32Array; v: Float32Array; a: Float32Array; hits: [number, number, number, number][] }
const jostle = (begin: number) => simulation<Jostle>(begin, 60, 12, random => {
  const x: number[] = [], y: number[] = [];
  for (let v = -PY; v < PY; v += PACK * .95) for (let u = -PX; u < PX; u += PACK * 1.12) {
    x.push(u + 2 * random());
    y.push(v + 2 * random());
  }
  const z = () => Float32Array.from(x, () => .5 * gauss(random));
  return { x: Float32Array.from(x), y: Float32Array.from(y), u: z(), v: z(), a: z().map(() => 7 * random()), hits: [] };
}, (s, step, random) => {
  const n = s.x.length;
  // Rows were laid from the top, so only near rows can touch.
  for (let i = 0; i < n; i++) {
    s.u[i] = .94 * s.u[i] + .1 * gauss(random);
    s.v[i] = .94 * s.v[i] + .1 * gauss(random);
    s.x[i] += s.u[i];
    s.y[i] += s.v[i];
    s.a[i] += .09 * gauss(random) + .06 * s.u[i];
    if (Math.abs(s.x[i]) > PX) s.u[i] = -Math.sign(s.x[i]) * Math.abs(s.u[i]);
    if (Math.abs(s.y[i]) > PY) s.v[i] = -Math.sign(s.y[i]) * Math.abs(s.v[i]);
    for (let j = 0; j < i; j++) {
      const dx = s.x[i] - s.x[j], dy = s.y[i] - s.y[j];
      if (Math.abs(dx) > PACK || Math.abs(dy) > PACK) continue;
      const d = Math.hypot(dx, dy) || 1;
      if (d > PACK) continue;
      const near = ((s.u[j] - s.u[i]) * dx + (s.v[j] - s.v[i]) * dy) / d, push = .12 * (PACK - d) / d;
      s.x[i] += dx * push;
      s.y[i] += dy * push;
      s.x[j] -= dx * push;
      s.y[j] -= dy * push;
      if (near <= 0) continue;
      // An even exchange, as between two billiard balls.
      s.u[i] += near * dx / d;
      s.v[i] += near * dy / d;
      s.u[j] -= near * dx / d;
      s.v[j] -= near * dy / d;
      if (near > .88) s.hits.push([(s.x[i] + s.x[j]) / 2, (s.y[i] + s.y[j]) / 2, Math.atan2(dx, -dy), step]);
    }
  }
  s.hits = s.hits.filter(h => step - h[3] < 12);
});

// ---------- the shot ----------

/** A value that passes through `stops` without pausing at them. */
function glide(t: number, ...stops: [number, number][]) {
  const n = stops.length;
  if (t <= stops[0][0]) return stops[0][1];
  if (t >= stops[n - 1][0]) return stops[n - 1][1];
  const i = stops.findIndex(([at]) => at > t) - 1;
  const slope = (j: number) => {
    if (j <= 0 || j >= n - 1) return 0;
    const a = (stops[j][1] - stops[j - 1][1]) / (stops[j][0] - stops[j - 1][0]), b = (stops[j + 1][1] - stops[j][1]) / (stops[j + 1][0] - stops[j][0]);
    return a * b <= 0 ? 0 : 2 * a * b / (a + b);
  };
  const [a, x] = stops[i], [b, y] = stops[i + 1], h = b - a, k = (t - a) / h;
  return x * (1 + 2 * k) * (1 - k) ** 2 + h * slope(i) * k * (1 - k) ** 2 + y * k * k * (3 - 2 * k) + h * slope(i + 1) * k * k * (k - 1);
}

let k: Clock | undefined, molecules: ReturnType<typeof crowd> | undefined, first: ReturnType<typeof soup> | undefined, rush: ReturnType<typeof jostle> | undefined;

export function paint(c: Pen, t: number, m: Moments) {
  k ??= clock(m);
  if (t < k.last + 1.2) hook(c, t, k);
  const over = ease(t, k.last - .1, 1.3);
  if (over > 0) faded(c, over, () => wall(c, t, k!));
}

function hook(c: Pen, t: number, k: Clock) {
  molecules ??= crowd(k);
  const fall = glide(t, [0, 0], [.26 * k.boil, .25], [.6 * k.boil, 5.7], [.78 * k.boil, 7.4], [k.boil, 10.2], [k.boil + .55, INSIDE + 2.2]);
  if (fall < 10.1) dive(c, fall, t);
  const enter = ease(fall, INSIDE - .5, .9);
  if (enter <= 0) return;

  const arrive = .95 * 2 ** Math.min(0, fall - INSIDE - 2.2) * (1 + .05 * clamp((t - k.boil) / 2));
  const zoom = fall < INSIDE + 2.2 || t < k.pick + .1 ? arrive : through(t, [k.pick + .1, .9975], [k.second - .1, 3.3], [k.nobody - .1, 3.3], [k.cargo - .75, 1.12], [k.cargo + .05, 1.55], [k.built - .6, 1.55], [k.built - .1, 1.6], [k.turns - .05, 1.6], [k.turns + .45, 1.5], [k.how - .3, 1.5], [k.how + .9, .57], [k.last + 1.4, .75]);
  const inward = clamp((fall - INSIDE) / 2.2);
  const cx = t < k.pick ? lerp(BETWEEN, PICKED[0], inward ** 1.5 * (3 - inward) / 2) : through(t, [k.nobody - .1, PICKED[0]], [k.yet + .1, PICKED[0] + 300], [k.cargo + .05, MOTOR[0] - 45], [k.built - .65, MOTOR[0] - 5], [k.built - .1, BUBBLE[0]], [k.turns - .05, BUBBLE[0] + 6], [k.turns + .5, ROTOR[0]], [k.how - .3, ROTOR[0]], [k.how + .9, 1290]);
  // The number needs room under the protein.
  const cy = through(t, [k.pick + .1, 0], [k.second - .1, 21], [k.nobody - .1, 21], [k.cargo - .75, 0], [k.cargo, 14], [k.turns - .05, 0], [k.turns + .5, ROTOR[1] + 66], [k.how - .3, ROTOR[1] + 66], [k.how + .9, 20]);
  const at = molecules(t), s = at.s, close1 = during(t, k.pick + .5, k.nobody + .7, .9);
  faded(c, enter, () => {
    c.drawImage(ground("deep"), 0, 0, W, H);
    faded(c, ease(zoom, .4, .3), () => far(c, t, cx, cy, zoom));
    camera(c, cx, cy, zoom, () => {
      storm(c, t, cx, cy, zoom);
      proteins(c, s, cx, cy, zoom);
      if (cx < -300 && zoom < 1.2) for (const x of [WALL, NEXT]) sheet(c, 290, i => [x + 5 * Math.sin(i * .11 + 2 * t), (i - 145) * 9.6, 1, 0], t);
    });
    // Whatever the voice points at stands out from a paler crowd.
    const calm = Math.max(.55 * close1, .48 * during(t, k.cargo - .5, k.how + .8, .6));
    faded(c, calm, () => c.drawImage(ground("water"), 0, 0, W, H));
    camera(c, cx, cy, zoom, () => {
      if (cx + W / 2 / zoom > 100) {
        rotorDome(c, t);
        put(c, ...ROTOR, 0, () => turbine(c, spin(t, k)));
        bubble(c, t, k);
        motor(c, t, k);
      }
      if (cx > 500) return;
      const [jx, jy] = restless(4, t, 9, 5), turn = .5 * Math.sin(.7 * t) + .16 * Math.sin(5.3 * t);
      c.translate(PICKED[0] + jx, PICKED[1] + jy);
      const seen = ease(t, k.second, 1.1) * (1 - ease(t, k.nobody, .6));
      if (seen > 0) strikes(c, t, turn, seen);
      c.rotate(turn);
      chosen(c);
    });
    close(c, t, cx, cy, zoom, ease(zoom, .6, .3) * (1 - close1));
  });
  // One word for each of the three things that get done.
  const names = 1 - ease(t, k.last - .4, .4), label = (text: string, x: number, y: number, dx: number, dy: number, at: number) =>
    tag(c, text, W / 2 + (x - cx) * zoom + dx, H / 2 + (y - cy) * zoom + dy, C.ink, ease(t, at, .3) * names);
  const walked = TRACK_FROM + steps(t, k) * SITE;
  label(tr("货", "Cargo"), walked - 76, trackY(walked) - 172, -62, 0, k.cargo - .3);
  label(tr("墙", "Wall"), BUBBLE[0] + 100, BUBBLE[1] - 100, 52, -14, k.built + .35);
  label(tr("机器", "Machine"), ROTOR[0] - 60, ROTOR[1] + 110, -78, 0, k.turns);
  const [px, py] = [W / 2 + (PICKED[0] - cx) * zoom, H / 2 + (PICKED[1] - cy) * zoom];
  faded(c, 1 - ease(t, k.second - .3, .5), () => ring(c, px, py, 52 * zoom, 49 * zoom, ease(t, k.pick + .15, .6), C.ink));

  // The whole number stands still from its last word until the next sentence.
  const count = during(t, k.second + .1, k.nobody + .15, .3);
  if (count > 0) {
    const size = 52, right = W / 2 + size * (14 * .6 + 4 * .3) / 2;
    say(c, tr("一秒钟里，撞上来的水分子", "Water molecules that hit it in one second"), W / 2, 380, { size: 30, weight: 700, alpha: count });
    digits(c, tenfold(1, TRILLIONS, (t - k.second - .2) / (k.trillion + .1 - k.second - .2)), right, 435, size, count);
  }
}

const CROWD_NAME: Spot = [410, 364];
function wall(c: Pen, t: number, k: Clock) {
  first ??= soup(k);
  rush ??= jostle(k.answer - 1);
  const zoom = through(t, [k.last - .1, .62], [k.mixed + .6, 1.2], [k.good - .5, 1.24], [k.good + .9, 2], [k.keep, 2], [k.wall + .4, 1.8], [k.answer - .2, 1.8]) * 2 ** (2.68 * ease(t, k.answer - .2, k.end - k.answer)) * (1 + .02 * Math.max(0, t - k.end));
  // The free rider comes to the middle for its part of the story.
  const cx = SOUP[0] - 74 * ease(t, k.free - .5, 1.3) * (1 - ease(t, k.keep - .2, 1.3)), cy = SOUP[1], at = first(t), now = at.step + at.part;
  const named = during(t, k.free, k.keep + .6);
  c.drawImage(ground("deep"), 0, 0, W, H);
  faded(c, .55, () => c.drawImage(ground("water"), 0, 0, W, H));
  const deep = ease(zoom, 3, 3.5);
  camera(c, cx, cy, zoom, () => {
    if (deep < 1) storm(c, t, cx, cy, zoom, 1 - deep);
    c.translate(...SOUP);
    faded(c, 1 - deep, () => {
      glow(c, t, k);
      sparks(c, at.s, now, at.part);
      mob(c, at.s, now, effort(now, t, k), named);
    });
    dashes(c, t, k);
    if (deep > 0) faded(c, deep, () => {
      const { s } = rush!(t);
      for (let i = 0; i < s.x.length; i++) water(c, s.x[i], s.y[i], 3.5, s.a[i]);
      const step = (t - k.answer + 1) * 60;
      for (const [x, y, a, born] of s.hits) hit(c, x, y, a, 2.1, clamp((step - born) / 12));
    });
  });
  // What all of them are, the round ones and the square ones alike.
  faded(c, during(t, k.copy - .1, k.good + .1), () => {
    for (const i of [WORKER, RIDER]) {
      const x = W / 2 + (SOUP[0] + at.s.x[i] - cx) * zoom, y = H / 2 + (at.s.y[i] + 1.15 * BODY) * zoom;
      line(c, `M${lerp(CROWD_NAME[0], x, .6)} ${CROWD_NAME[1]}L${x} ${y + 5}`, C.ink, 2.4);
    }
    tag(c, tr("会复制的分子", "Self-copying molecules"), ...CROWD_NAME, C.ink, 1);
  });
  const name = (i: number, text: string, color: string, alpha: number, up: number) => tag(c, text, W / 2 + (SOUP[0] + at.s.x[i] - cx) * zoom, H / 2 + at.s.y[i] * zoom + up * (BODY * zoom + 32), color, alpha);
  name(WORKER, tr("帮手", "Helper"), mix(C.ok, C.ink, .3), during(t, k.good + .3, k.wall + .3), -1);
  name(RIDER, tr("搭便车的", "Free rider"), mix(C.selfish, C.ink, .1), named, 1);
}
