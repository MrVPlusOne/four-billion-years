// The free-rider soup and its bubbles: green helpers that give off gold sparks,
// red squares that only take, skins two lipids thick, and 240 molecules that can
// be stirred together, left to compete, and shut up in thirty small bubbles.
import { bloom, brushRandom, line, plate, type Pen } from "../../sims/illustration";
import { C, W, H, cached, clamp, ease, faded, lerp, mix } from "../kit";
import { copier } from "./swarm-art";

/** 1 = helper, 0 = free rider. */
export type Kind = 0 | 1;
export type Spot = [x: number, y: number];

export const between = ([a, b]: Spot, [x, y]: Spot, k: number): Spot => [lerp(a, x, k), lerp(b, y, k)];
/** A push that comes and goes again within `over` seconds. */
export const pulse = (t: number, at: number, over = .5) => Math.sin(Math.PI * clamp((t - at) / over));
/** Water never leaves a molecule alone. */
export const jostle = (t: number, seed: number, reach: number): Spot => [
  reach * (.6 * Math.sin(2.3 * t + seed * 1.7) + .4 * Math.sin(4.1 * t + seed * 5.3)),
  reach * (.6 * Math.cos(2.7 * t + seed * 2.9) + .4 * Math.sin(3.7 * t + seed * 4.1)),
];

// ---------- molecules ----------

/** The same copiers as in the first soup, with their ring of parts. */
const molecule = (kind: Kind) => plate(64, 64, c => copier(c, !!kind, 32, 32, 30, 0));

/** A square looks as large as a disc when it is a little narrower. */
export function token(c: Pen, kind: Kind, [x, y]: Spot, r: number) {
  if (r <= .1) return;
  if (!kind) r *= .9;
  c.drawImage(cached(`molecule-${kind}`, () => molecule(kind)), x - r, y - r, 2 * r, 2 * r);
}

/** One molecule of catalyst. */
export function spark(c: Pen, [x, y]: Spot, r: number, alpha = 1) {
  if (alpha <= .02) return;
  const art = cached("spark", () => plate(32, 32, c => {
    const star = new Path2D("M16 1.5Q18.5 13.5 30.5 16Q18.5 18.5 16 30.5Q13.5 18.5 1.5 16Q13.5 13.5 16 1.5Z");
    line(c, star, mix(C.energy, C.ink, .5), 2.6);
    c.fillStyle = mix(C.energy, "#ffd95e", .45);
    c.fill(star);
  }));
  faded(c, alpha, () => c.drawImage(art, x - r, y - r, 2 * r, 2 * r));
}

/** Catalyst wandering out from one helper. Inside a bubble the wall turns it back. */
export function sparks(c: Pen, t: number, from: Spot, seed: number, count: number, size: number, reach: number, alpha: number, wall?: { at: Spot; r: number }) {
  if (alpha <= .02) return;
  for (let j = 0; j < count; j++) {
    const exact = t / 2.6 + j / count + (seed * .618) % 1, trip = Math.floor(exact), u = exact - trip;
    const a = seed * 2.4 + j * 2.1 + trip * 1.9 + .9 * Math.sin(3 * u + seed);
    const d = size * 1.6 + reach * u;
    let x = from[0] + d * Math.cos(a), y = from[1] + d * Math.sin(a);
    if (wall) {
      const dx = x - wall.at[0], dy = y - wall.at[1], far = Math.hypot(dx, dy);
      const k = far > wall.r ? Math.max(0, 2 * wall.r - far) / far : 1;
      x = wall.at[0] + dx * k;
      y = wall.at[1] + dy * k;
    }
    spark(c, [x, y], size * (.85 + .15 * Math.sin(5 * t + seed + j)), alpha * Math.min(1, u * 7, (1 - u) * 4));
  }
}

// ---------- skins ----------

export interface Skin {
  at: Spot;
  /** Half its width and half its height, to the middle of the wall. Equal for a round bubble. */
  a: number;
  b: number;
  /** Radius of one lipid head. */
  head: number;
  /** How much of the wall has closed, from the top down both sides. */
  closed?: number;
  seed: number;
}

/** How deep the wall is, for lipids of this size. */
export const depth = (head: number) => 7.6 * head;

/** Walk `s` along the wall from the top. Gives the point and the direction outwards. */
function along(a: number, b: number, s: number): [number, number, number, number] {
  const r = Math.min(a, b), flat = a - r, tall = b - r, bend = Math.PI * r / 2;
  if (s < flat) return [s, -b, 0, -1];
  s -= flat;
  if (s < bend) return [flat + r * Math.sin(s / r), -tall - r * Math.cos(s / r), Math.sin(s / r), -Math.cos(s / r)];
  s -= bend;
  if (s < 2 * tall) return [a, s - tall, 1, 0];
  s -= 2 * tall;
  if (s < bend) return [flat + r * Math.cos(s / r), tall + r * Math.sin(s / r), Math.cos(s / r), Math.sin(s / r)];
  return [Math.max(0, flat - (s - bend)), b, 0, 1];
}

/** A two-layered wall: blue heads towards the water on both sides, gold tails hidden between. */
export function skin(c: Pen, t: number, { at: [x, y], a, b, head, closed = 1, seed }: Skin) {
  if (closed <= 0) return;
  const r = Math.min(a, b), half = 2 * (a - r) + 2 * (b - r) + Math.PI * r;
  const sway = Math.min(2.6, r * .022);
  const wave = (s: number, side: number) => sway * (Math.sin(7 * s / half * side + 1.3 * t + seed) + .6 * Math.sin(11 * s / half * side - 1.7 * t + 2 * seed));
  const steps = Math.max(24, Math.round(half / 5));
  const wall = new Path2D();
  for (let i = -steps; i <= steps; i++) {
    const s = Math.abs(i) / steps * half * closed, side = i < 0 ? -1 : 1;
    const [px, py, nx, ny] = along(a, b, s), w = wave(s, side) * Math.sin(Math.PI * s / half);
    wall.lineTo((px + nx * w) * side, py + ny * w);
  }
  if (closed === 1) wall.closePath();
  c.save();
  c.translate(x, y);
  // Inside is water too, kept a little apart in tone.
  c.save();
  c.globalAlpha *= ease(closed, .55, .45);
  c.clip(wall);
  c.drawImage(cached("inside", inside), -a, -b, 2 * a, 2 * b);
  c.restore();
  const deep = depth(head);
  c.lineCap = "butt";
  line(c, wall, mix(C.oil, C.paper, .66), deep - 2 * head);
  const lipids = layer(head);
  for (const face of [1, -1]) {
    const edge = face * (deep / 2 - head), inner = Math.max(r + edge, 1);
    // The inner layer is shorter, so its lipids stand further apart along the middle.
    const pitch = half / Math.round(half * inner / r / (2.2 * head));
    for (let s = pitch / 2; s <= half * closed; s += pitch) for (const side of [1, -1]) {
      const [px, py, nx, ny] = along(a, b, s), w = wave(s, side) * Math.sin(Math.PI * s / half);
      lipids.add([(px + nx * w) * side, py + ny * w], [nx * side, ny], face, side * Math.sin(s * 3 + t * 2 + face));
    }
  }
  lipids.paint(c);
  c.restore();
}

/** Lipids to be painted all at once: each stands on one face of a wall, its two tails towards the middle. */
function layer(head: number) {
  const tails = new Path2D(), heads = new Path2D(), deep = depth(head);
  return {
    add([x, y]: Spot, [nx, ny]: Spot, face: number, bend: number) {
      const edge = face * (deep / 2 - head), long = -face * (deep / 2 - head * 1.1);
      const hx = x + nx * edge, hy = y + ny * edge;
      for (const leg of [-1, 1]) {
        const foot = head * .45 * leg, tip = foot + bend * head * .35;
        tails.moveTo(hx - ny * foot, hy + nx * foot);
        tails.lineTo(hx + nx * long - ny * tip, hy + ny * long + nx * tip);
      }
      heads.moveTo(hx + head, hy);
      heads.arc(hx, hy, head, 0, 7);
    },
    paint(c: Pen) {
      line(c, tails, mix(C.oil, C.ink, .22), head * .34);
      c.fillStyle = mix(C.membrane, C.paper, .22);
      c.fill(heads);
      line(c, heads, mix(C.membrane, C.ink, .5), head * .3);
    },
  };
}

interface Round { at: Spot; r: number }

/** The one wall around two bubbles that have touched, from the first narrow neck until they are a single circle. */
export function joined(c: Pen, t: number, one: Round, two: Round, head: number, neck: number) {
  const k = one.r / (one.r + two.r), [ox, oy] = between(one.at, two.at, k);
  // How far outside both circles a point is, with the corner between them filled in.
  const outside = (x: number, y: number) => {
    const a = Math.hypot(x - one.at[0], y - one.at[1]) - one.r, b = Math.hypot(x - two.at[0], y - two.at[1]) - two.r;
    return Math.min(a, b) - (neck > 0 ? Math.max(neck - Math.abs(a - b), 0) ** 2 / neck / 4 : 0);
  };
  // Seen from where they touch, the wall is met once in every direction.
  const wall: Spot[] = Array.from({ length: 360 }, (_, i) => {
    const a = i / 180 * Math.PI, x = Math.cos(a), y = Math.sin(a);
    let near = 0, far = 2 * Math.max(one.r, two.r) + 40;
    for (let n = 0; n < 16; n++) {
      const mid = (near + far) / 2;
      if (outside(ox + x * mid, oy + y * mid) < 0) near = mid;
      else far = mid;
    }
    const d = near + .9 * Math.sin(7 * a + 1.3 * t) + .7 * Math.sin(11 * a - 1.7 * t);
    return [ox + x * d, oy + y * d];
  });
  const path = new Path2D();
  wall.forEach(([x, y]) => path.lineTo(x, y));
  path.closePath();
  const xs = wall.map(p => p[0]), ys = wall.map(p => p[1]), left = Math.min(...xs), top = Math.min(...ys);
  c.save();
  c.clip(path);
  c.drawImage(cached("inside", inside), left, top, Math.max(...xs) - left, Math.max(...ys) - top);
  c.restore();
  line(c, path, mix(C.oil, C.paper, .66), depth(head) - 2 * head);
  const sides = wall.map((p, i) => Math.hypot(wall[(i + 1) % 360][0] - p[0], wall[(i + 1) % 360][1] - p[1]));
  const round = sides.reduce((a, b) => a + b), lipids = layer(head);
  for (const face of [1, -1]) {
    const count = Math.round((round + face * 2 * Math.PI * (depth(head) / 2 - head)) / (2.2 * head));
    let i = 0, passed = 0;
    for (let n = 0; n < count; n++) {
      const s = (n + .5) / count * round;
      while (passed + sides[i] < s) passed += sides[i++];
      const p = wall[i], q = wall[(i + 1) % 360], along = (s - passed) / sides[i];
      lipids.add(between(p, q, along), [(q[1] - p[1]) / sides[i], (p[0] - q[0]) / sides[i]], face, Math.sin(n * 5 + t * 2 + face));
    }
  }
  lipids.paint(c);
}

const inside = () => plate(240, 240, c => {
  c.fillStyle = mix(C.water, C.paper, .55);
  c.fillRect(0, 0, 240, 240);
  const tint = mix(C.membrane, C.water, .72);
  for (let i = 0; i < 4; i++) bloom(c, 176 - 14 * i, 214 - 8 * i, 150 - 22 * i, 92 - 14 * i, tint, .2, 31 + 5 * i);
});

/** Where molecule `i` of `n` sits in a round bubble. Everyone makes room as `n` grows. */
export function seat([x, y]: Spot, r: number, i: number, n: number, turn = 0): Spot {
  const a = i * 2.39996 + turn, d = .67 * r * Math.sqrt((i + .5) / n);
  return [x + d * Math.cos(a), y + d * Math.sin(a)];
}

// ---------- the soup ----------

export interface Bag {
  at: Spot;
  /** Indices into the soup. */
  members: number[];
}

/** One molecule's place taken by a copy of another. */
interface Birth {
  when: number;
  from: number;
  kind: Kind;
}

/** The two that will be counted, and the handful seen close up. */
export const LEFT = 17, RIGHT = 18, CLOSE = 10;
/** The bubbles' size for each number of molecules inside. */
export const roomy = (n: number) => 19.5 * Math.sqrt(n);
export const SMALL = 9.8;

/** Around the helper in the close-up, and those of its neighbours that are still to be copied. */
const CAST: [dx: number, dy: number, kind: Kind][] = [
  [0, 4, 1], [-43, -8, 1], [44, -4, 0], [-31, -50, 0],
  [-64, 26, 1], [84, -14, 0], [58, 33, 0], [4, 45, 1],
];
export const HELPER = 0, FRIEND = 1, RIDER = 2, FRIEND_COPY = 4, RIDER_COPY = 5, RIDER_COPY_2 = 6, OWN_COPY = 7;

/** 240 molecules, half of them helpers, and thirty handfuls of them. */
export function stir() {
  const random = brushRandom(77);
  const bags: Bag[] = [], home: Spot[] = [], kind: Kind[] = [], pinned = new Set<number>();
  const sizes = shuffled([5, 5, 6, 6, 6, 7, 7, 7, 7, 7, 8, 8, 8, 8, 8, 8, 8, 9, 9, 9, 9, 10, 10, 10, 11, 11, 11], random);
  const chosen: Record<number, [Spot, number]> = { [LEFT]: [[350, 346], 7], [RIGHT]: [[484, 330], 7], [CLOSE]: [[418, 200], 8] };
  const rooms = [7, 8, 7, 8].flatMap((count, row) => Array.from({ length: count }, (_, i): [Spot, number] => chosen[[0, 7, 15, 22][row] + i] ??
    [[(count === 7 ? 96 : 32) + 128 * i + 40 * random() - 20, 67 + 135 * row + 30 * random() - 15], sizes.pop()!]));
  apart(rooms.map(([at]) => at), (i, j) => roomy(rooms[i][1]) + roomy(rooms[j][1]) + 13, i => i in chosen, -14);
  rooms.forEach(([at, n], b) => {
    bags.push({ at, members: Array.from({ length: n }, (_, j) => home.length + j) });
    for (let j = 0; j < n; j++) {
      if (b === CLOSE) pinned.add(home.length);
      home.push(b === CLOSE ? [at[0] + CAST[j][0], at[1] + CAST[j][1]] : seat(at, 1.5 * roomy(n), j, n));
    }
  });
  // Spread them evenly, so that nothing in the mixed soup gives the handfuls away.
  apart(home, () => 46, i => pinned.has(i), 6);
  // Everyone else gets a kind by lot, so that helpers are half of the whole.
  bags[LEFT].members.forEach((m, i) => kind[m] = i < 6 ? 1 : 0);
  bags[RIGHT].members.forEach((m, i) => kind[m] = i ? 0 : 1);
  bags[CLOSE].members.forEach((m, i) => kind[m] = CAST[i][2]);
  const rest = shuffled(home.map((_, i) => i).filter(i => kind[i] === undefined), random);
  const short = home.length / 2 - kind.reduce<number>((n, k) => n + (k ?? 0), 0);
  rest.forEach((m, i) => kind[m] = i < short ? 1 : 0);
  return { bags, home, kind, ...compete(home, kind, random) };
}

export function shuffled<T>(list: T[], random: () => number) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** Nudge neighbours until each pair keeps its distance and all are on the frame. */
export function apart(spots: Spot[], distance: (i: number, j: number) => number, fixed: (i: number) => boolean, margin: number) {
  for (let pass = 0; pass < 160; pass++) for (let i = 0; i < spots.length; i++) {
    const p = spots[i];
    for (let j = 0; j < i; j++) {
      const q = spots[j], dx = p[0] - q[0], dy = p[1] - q[1], d = Math.hypot(dx, dy) || .01;
      const push = .2 * (distance(i, j) - d) / d;
      if (push <= 0) continue;
      if (!fixed(i)) { p[0] += dx * push; p[1] += dy * push; }
      if (!fixed(j)) { q[0] -= dx * push; q[1] -= dy * push; }
    }
    if (fixed(i)) continue;
    p[0] = clamp(p[0], margin, W - margin);
    p[1] = clamp(p[1], margin, H - margin);
  }
}

/** Riders copy faster, everyone shares the catalyst: one copy after another until the last helper is gone. */
function compete(home: Spot[], start: Kind[], random: () => number) {
  const now = start.slice(), births: Birth[][] = home.map(() => []);
  const near = home.map(([x, y]) => home.map((_, j) => j).filter(j => Math.hypot(home[j][0] - x, home[j][1] - y) < 105 && home[j] !== undefined));
  let clock = 0, helpers = now.reduce<number>((n, k) => n + k, 0);
  while (helpers) {
    const i = Math.floor(random() * now.length);
    // More catalyst in the water means faster copying for all.
    clock += 1 / (1 + 3 * helpers / now.length);
    if (now[i] && random() > .72) continue;
    const j = near[i][Math.floor(random() * near[i].length)];
    if (now[j] === now[i]) continue;
    helpers += now[i] - now[j];
    now[j] = now[i];
    births[j].push({ when: clock, from: i, kind: now[i] });
  }
  for (const list of births) for (const b of list) b.when /= clock;
  return { births };
}

export type Soup = ReturnType<typeof stir>;

/** The water everything floats in: broad washes, with nothing in it to mistake for a molecule. */
export const water = () => cached("water", () => plate(W * 1.2, H * 1.7, c => {
  const random = brushRandom(19), w = W * 1.2, h = H * 1.7, deep = mix(mix(C.membrane, C.ok, .4), C.water, .72);
  c.fillStyle = mix(C.water, deep, .3);
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) {
    const pale = i % 3 === 0;
    bloom(c, w * random(), h * random(), 150 + 190 * random(), 70 + 90 * random(), pale ? mix(C.water, C.paper, .4) : deep, pale ? .4 : .2, 40 + i);
  }
}));

/** A soft edge around something that has just happened. */
export function halo(c: Pen, [x, y]: Spot, r: number, k: number, ink: string = C.energy) {
  if (k <= 0 || k >= 1) return;
  c.save();
  c.globalAlpha *= 1 - k;
  c.strokeStyle = ink;
  c.lineWidth = 3;
  c.beginPath();
  c.arc(x, y, r * (1 + .55 * k), 0, 7);
  c.stroke();
  c.restore();
}

const bands = { green: mix(C.ok, C.paper, .1), red: mix(C.selfish, C.paper, .14) };

/**
 * What share of a bubble helps, as a band around it: green for helpers, red for the rest. The green
 * part ends at the top while the share is `before`, and draws back from there as it becomes `now`.
 */
export function share(c: Pen, [x, y]: Spot, r: number, before: number, now: number, shown: number) {
  if (shown < .01) return;
  const wide = 19, top = -Math.PI / 2, begin = top - 2 * Math.PI * before, edge = begin + 2 * Math.PI * now, end = begin + 2 * Math.PI * shown;
  const arc = (from: number, to: number, at = r) => {
    const p = new Path2D();
    p.arc(x, y, at, from, to);
    return p;
  };
  c.save();
  c.lineCap = "butt";
  line(c, arc(begin, end), C.ink, wide + 4.4);
  if (end > edge) line(c, arc(edge, end), bands.red, wide);
  line(c, arc(begin, Math.min(edge, end)), bands.green, wide);
  // Where green meets red.
  for (const a of end > edge ? [begin, edge] : []) line(c, `M${x + (r - wide / 2) * Math.cos(a)} ${y + (r - wide / 2) * Math.sin(a)}L${x + (r + wide / 2) * Math.cos(a)} ${y + (r + wide / 2) * Math.sin(a)}`, C.ink, 2.4);
  c.restore();
}

/** Places in a row, one for each molecule. `fill` says who has taken place `i`, and how far it has settled. */
export function places(c: Pen, x: number, y: number, wide: number, tall: number, n: number, k: number, fill: (i: number) => [Kind, number]) {
  if (k <= 0) return;
  const box = new Path2D(), cuts = new Path2D(), one = wide / n;
  box.roundRect(x, y - tall / 2, wide * k, tall, 7);
  c.save();
  c.clip(box);
  c.fillStyle = C.paper;
  c.fillRect(x, y - tall / 2, wide, tall);
  for (let i = 0; i < n; i++) {
    const [kind, settled] = fill(i);
    c.fillStyle = mix(kind ? C.ok : C.selfish, C.paper, .5);
    faded(c, settled, () => c.fillRect(x + i * one, y - tall / 2, one + .5, tall));
    if (i) cuts.moveTo(x + i * one, y - tall / 2), cuts.lineTo(x + i * one, y + tall / 2);
  }
  line(c, cuts, mix(C.ink, C.paper, .55), 1.2);
  c.restore();
  line(c, box, C.ink, 2);
}
