// Natural selection named, and its three ingredients. The pond has no
// judge and no prize, one red resident hands its speed down, and the line it leaves
// opens into three dishes that each keep one ingredient running.
import { circle } from "../../sims/lib";
import type { Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, W, clamp, ease, faded, ground, lerp, mix, say, through } from "../kit";
import { tr } from "../../i18n";
import { FASTEST, paint as ponds } from "./pond";
import { PALE, absent, bud, cells, dish, quirks, type Cell, type Waist } from "./three-art";

/** A resident of the left pond as that shot leaves it, and its size there. */
const RESIDENT = { x: 286.55, y: 302.1, r: 1.28 };
/** The fast line above, a slow one below for comparison. */
const R = 82, LEFT = 120, STEP = 180, FAST = 158, SLOW = 368;
const DISH = 272, COLUMNS = [184, 480, 776], TURNS = [0, 2.2, 4.1], ROW = 286;

export function paint(c: Pen, t: number, m: Moments) {
  const start = m("judge");
  const judge = m("judge", "没有裁判", "no judge"), prize = m("judge", "没有谁想赢", "nobody is trying");
  const fast = m("judge", "只是抄得快的", "The fast ones");
  const first = Math.max(m("judge", "把这份快", "pass on"), fast + 1.35);
  const named = m("judge", "自然选择", "natural selection");
  const needs = m("judge", "三样东西", "three things");
  const words = [m("judge", "会复制", "Copying"), m("judge", "会抄错", "Mistakes"), m("judge", "地方不够", "not enough room")];
  c.drawImage(ground(), 0, 0, W, 540);

  // Dive from the whole pond to one of its fast residents.
  const dive = ease(t, fast + .15, 1.4);
  if (dive < 1) {
    const zoom = (R / RESIDENT.r) ** dive;
    c.save();
    c.translate(lerp(RESIDENT.x, LEFT, dive), lerp(RESIDENT.y, FAST, dive));
    c.scale(zoom, zoom);
    c.translate(-RESIDENT.x, -RESIDENT.y);
    ponds(c, t, m);
    c.restore();
    const calm = .9 * ease(t, start, .35) * (1 - ease(t, fast + .2, .45));
    faded(c, Math.max(calm, clamp((dive - .62) / .3)), () => c.drawImage(ground(), 0, 0, W, 540));
  }
  // A whistle and a cup, each struck out as the voice says there is none.
  absent(c, "whistle", 262, 250, 380, t, start + .2, Math.max(judge + .25, start + .7), fast + .35);
  absent(c, "trophy", 706, 250, 380, t, prize - .4, prize + .15, fast + .35);

  // It copies itself, and every copy copies itself just as fast. A pale one below has barely made its first.
  const open = ease(t, needs - .1, .9);
  if (dive > .6 && open < 1) {
    const births = clamp(Math.round((named - first) / .75), 2, 4), beat = clamp((named - first) / births, .5, .8);
    const low = lerp(FAST, 326, ease(t, named - .4, .8)), kept = Math.floor((births - 2) / 2);
    const centred = (4 - births) * STEP / 2 * ease(t, named - .4, .8);
    const r = lerp(R * (R / RESIDENT.r) ** (dive - 1), DISH / 2, open);
    const spot = (n: number): [number, number] => [
      lerp(LEFT + n * STEP + centred, COLUMNS[clamp(n - kept, 0, 2)], open),
      lerp(low, ROW, open) + 3 * Math.sin(t * 1.7 - n * 1.1) * (1 - open)];
    const line: Cell[] = [{ x: spot(0)[0], y: spot(0)[1], r, colour: FASTEST }];
    const waists: Waist[] = [];
    for (let n = 1; n <= births; n++) {
      const born = ease(t, first + (n - 1) * beat, beat);
      if (born <= 0) break;
      const { child, waist } = bud(line[n - 1], ...spot(n), FASTEST, born);
      line.push(child);
      waists.push(waist);
    }
    const three = line.slice(kept, kept + 3);
    faded(c, ease(t, fast + .3, .4) * (1 - 3 * open), () => cells(c, line.filter(s => open === 0 || !three.includes(s)), waists));
    if (open > 0) {
      const wet = ease(t, needs, .75);
      if (wet < 1) cells(c, three.map(s => ({ ...s, r: s.r * (1 - .04 * open) })));
      // Clear water wells up inside each and pushes the pigment out to its rim.
      three.forEach((s, i) => dish(c, s.x, s.y, 2 * s.r * wet, TURNS[i]));
    }
    const here = ease(t, fast + 1.05, .4), birth = ease(t, first, births * beat + .3);
    if (here > 0) faded(c, 1 - ease(t, named - .5, .4), () => {
      const slow: Cell = { x: LEFT, y: SLOW + 2 * Math.sin(t * .9), r: R * here, colour: PALE() };
      const { child, waist } = bud(slow, LEFT + STEP, slow.y, PALE(), birth);
      cells(c, birth > 0 ? [slow, child] : [slow], [waist]);
    });
  }

  const lift = ease(t, needs - .25, .8);
  say(c, tr("自然选择", "Natural selection"), W / 2, lerp(136, 76, lift), { size: lerp(96, 66, lift), weight: 700, serif: true, halo: false, alpha: ease(t, named, .45) });

  if (open < 1) return;
  // When all three stand there, everything slows down and the picture comes a little nearer.
  const last = m.end("judge"), rest = Math.max(last, words[2] + 1.6), near = ease(t, last - .2, 2.6);
  const slowly = (since: number, at: number) => since - .72 * Math.max(0, t - at);
  const names = [tr("会复制", "Copying"), tr("会抄错", "Mistakes"), tr("地方不够", "Not enough room")];
  // With the third, they close up into one thing.
  const closed = 23 * ease(t, words[2] + .15, .4);
  for (const i of [2, 1, 0] as const) {
    const x = COLUMNS[i] + (1 - i) * closed;
    const since = t - words[i];
    const snap = 1 + .05 * through(since, [0, 0], [.16, 1], [.5, 0]);
    const grown = 1 + .055 * near;
    ingredient(c, i, W / 2 + (x - W / 2) * grown, ROW + 2 * near, DISH * snap * grown, slowly(since, rest), true);
    say(c, names[i], W / 2 + (x - W / 2) * grown, 456 + 9 * near, { size: 35, weight: 650, halo: false, alpha: ease(since, 0, .25) });
  }
}

/**
 * One of the three things natural selection needs, alive in a round dish `size`
 * across: 0 copying, 1 mistakes, 2 not enough room. `t` is the seconds since it was
 * named. Before 0 the dish is empty, and from then on it never stops. `once` lets
 * the copying dish stay full instead of beginning again.
 */
export function ingredient(c: Pen, which: 0 | 1 | 2, x: number, y: number, size: number, t: number, once = false) {
  dish(c, x, y, size, TURNS[which]);
  if (t <= 0) return;
  c.save();
  c.translate(x, y);
  c.scale(size / 200, size / 200);
  // Inside, the dish has a radius of 97.
  const inside = (paint: () => void) => {
    c.save();
    circle(c, 0, 0, 96);
    c.clip();
    paint();
    c.restore();
  };
  if (which === 0) inside(() => copying(c, t, once));
  if (which === 1) inside(() => mistakes(c, t));
  if (which === 2) crowded(c, t);
  c.restore();
}

/** One becomes two, four, eight, sixteen. Then the view closes in on one of them, and it is one again. */
function copying(c: Pen, t: number, once: boolean) {
  const EVERY = .85, ROUND = 4 * EVERY + 1.9;
  const u = once ? Math.min(t, 4 * EVERY + .5) : t % ROUND, split = (g: number) => ease(u, .2 + g * EVERY, .75);
  const back = ease(u, .2 + 4 * EVERY + .35, 1.2);
  const [a, b, d, e] = [0, 1, 2, 3].map(split);
  // Each split halves one side of the grid; earlier halves move apart to make room.
  const dx = [lerp(1.2 * a, 2.4, d), 1.2 * d], dy = [lerp(1.2 * b, 2.4, e), 1.2 * e];
  const all: Cell[] = [], waists: Waist[] = [];
  const grown = t < .3 ? ease(t, 0, .3) : 1;
  const zoom = lerp(through(u, [.2, 40], [.95, 34], [1.05, 34], [1.8, 29], [1.9, 29], [2.65, 19], [2.75, 19], [3.5, 14.6]), 40, back);
  const KEPT = 5, spot = (i: number): [number, number] => {
    const s = (bit: number) => i >> bit & 1 ? 1 : -1;
    const sway = .1 * e * (1 - (i === KEPT ? back : 0));
    return [s(0) * dx[0] + s(2) * dx[1] + sway * quirks[i] + sway * Math.sin(t * 1.3 + 9 * quirks[i]),
      s(1) * dy[0] + s(3) * dy[1] + sway * quirks[i + 20] + sway * Math.cos(t * 1.1 + 9 * quirks[i + 30])];
  };
  const [kx, ky] = spot(KEPT);
  // Which bit of a cell's number its latest split decides.
  const twins = a < 1 ? 1 : b < 1 ? 2 : d < 1 ? 4 : 8;
  const parting = [a, b, d, e][Math.log2(twins)];
  for (let i = 0; i < 16; i++) {
    const [px, py] = spot(i);
    all.push({ x: (px - kx * back) * zoom, y: (py - ky * back) * zoom, r: zoom * grown, colour: PALE() });
  }
  for (let i = 0; i < 16; i++) if (!(i & twins)) waists.push({ a: all[i], b: all[i | twins], part: parting });
  c.rotate(-.35);
  cells(c, all, waists);
}

/** One parent keeps copying itself. Every fourth copy comes out a different colour. */
function mistakes(c: Pen, t: number) {
  const EVERY = 1.15, r = 26;
  const parent: Cell = { x: 0, y: 0, r: r * ease(t, 0, .25), colour: PALE() };
  const all = [parent], waists: Waist[] = [];
  const latest = Math.floor((t - .2) / EVERY);
  for (let n = Math.max(0, latest - 9); n <= latest; n++) {
    const age = t - .2 - n * EVERY, angle = -.6 + n * 2.4;
    const far = 55 + 7 * Math.max(0, age - .8);
    if (far > 125) continue;
    const { child, waist } = bud(parent, far * Math.cos(angle), far * Math.sin(angle), n % 4 ? PALE() : C.proton, ease(age, 0, .8));
    all.unshift(child);
    waists.push(waist);
  }
  cells(c, all, waists);
}

/** A full dish. Every copy shoves a neighbour along, and someone at the edge goes over the rim. */
const SMALL = 19.4, NEAR = 2 * SMALL, FAR = 96 - SMALL;
const ORDER = [0, 3, 1, 4, 2, 5];
const TILT = -.95;
const inner = (k: number): [number, number] => [NEAR * Math.cos(TILT + k * Math.PI / 3), NEAR * Math.sin(TILT + k * Math.PI / 3)];
const outer = (k: number, d = FAR): [number, number] => [d * Math.cos(TILT + .26 + k * Math.PI / 6), d * Math.sin(TILT + .26 + k * Math.PI / 6)];

function crowded(c: Pen, t: number) {
  const EVERY = 1.05, OVER = .7;
  const near = Array<string>(6).fill(PALE()), rim = Array<string>(12).fill(PALE());
  const latest = Math.floor((t - .3) / EVERY);
  const all: Cell[] = [], waists: Waist[] = [];
  const gone: (() => void)[] = [];
  const shown = (i: number) => SMALL * ease(t, .012 * i, .22);
  const shake = (i: number) => .7 * Math.sin(t * 2.1 + 9 * quirks[i]);
  const middle: Cell = { x: shake(40), y: shake(41), r: shown(0), colour: C.proton };
  for (let n = Math.max(0, latest - 40); n <= latest; n++) {
    // Twice from the middle outwards, then once from the ring to its other neighbour.
    const k = ORDER[n % 6], side = Math.floor(n / 6) % 3 === 2;
    const seat = side ? (2 * k + 11) % 12 : 2 * k;
    const age = t - .3 - n * EVERY, push = ease(age, 0, OVER);
    const loser = rim[seat], shoved = near[k];
    rim[seat] = side ? near[k] : shoved;
    if (!side) near[k] = middle.colour;
    if (age < 2.2) {
      const out = ease(age, .12, .75) * 44 + 12 * Math.max(0, age - .6);
      // Whoever leaves at the bottom fades at the rim, clear of the dish's name.
      const [px, py] = outer(seat, FAR + out * (outer(seat)[1] > 50 ? .4 : 1));
      gone.push(() => faded(c, 1 - ease(age, .7, .7), () =>
        cells(c, [{ x: px, y: py, r: SMALL * (1 - .25 * ease(age, .7, 1)), colour: mix(loser, C.dead, ease(age, .3, .6)) }])));
    }
    if (push >= 1) continue;
    const from: Cell = side ? { x: inner(k)[0], y: inner(k)[1], r: SMALL, colour: near[k] } : middle;
    const made = bud(from, ...(side ? outer(seat) : inner(k)), from.colour, push);
    all.push(made.child);
    waists.push(made.waist);
    if (side) rim[seat] = "";
    else {
      const [ax, ay] = inner(k), [bx, by] = outer(seat);
      all.push({ x: lerp(ax, bx, push), y: lerp(ay, by, push), r: SMALL, colour: shoved });
      near[k] = rim[seat] = "";
    }
  }
  near.forEach((colour, k) => colour && all.push({ x: inner(k)[0] + shake(k), y: inner(k)[1] + shake(k + 10), r: shown(k + 1), colour }));
  rim.forEach((colour, k) => colour && all.push({ x: outer(k)[0] + shake(k + 20), y: outer(k)[1] + shake(k + 30), r: shown(k + 7), colour }));
  all.push(middle);
  cells(c, all, waists);
  for (const paint of gone) paint();
}
