// Through the skin of a hand into the crowd inside one cell, a storm of water on
// one protein, and three things that get done in the chaos.
import type { Pen } from "../../sims/illustration";
import { fill, line } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, camera, clamp, during, ease, faded, ground, lerp, mix, ring, say, simulation, tenfold, through, wash } from "../kit";
import { tr } from "../../i18n";
import { BUILDS, SITE, chance, chosen, hit, protein, sheet, surface, track, turbine, walker, water } from "./swarm-art";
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
    last: m("unseen"),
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
function storm(c: Pen, t: number, cx: number, cy: number, zoom: number) {
  const gap = zoom > .95 ? 9.5 : 9.5 / zoom ** .8, rx = W / 2 / zoom + gap, ry = H / 2 / zoom + gap;
  const specks = [new Path2D(), new Path2D()];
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

let k: Clock | undefined, molecules: ReturnType<typeof crowd> | undefined;

export function paint(c: Pen, t: number, m: Moments) {
  // The shot keeps its own time, from its first word.
  const zero = m("hook");
  k ??= Object.fromEntries(Object.entries(clock(m)).map(([name, at]) => [name, at - zero])) as unknown as Clock;
  hook(c, t - zero, k);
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
