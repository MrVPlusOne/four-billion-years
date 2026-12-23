// Sunlight throws an electron up from water in two leaps, high enough for sugar. Then
// the leaf's climb and your stairs stand side by side, and turn out to be one wheel.
import { tr } from "../../i18n";
import { dot, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, camera, clamp, drawn, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { carbonDioxide, electron, oxygen, proton } from "../membrane";
import { bead } from "../membrane-art";
import { track } from "./scale-body";
import {
  CELL, FLOORS, LEDGE, POND, SLOTS, STEP_A, STEP_B, air, beam, block, burst, chlorophyll, given, lakeAt, leaf, person, photon, pond, sugar, valley,
  type Point,
} from "./light-art";

const between = (a: Point, b: Point, k: number): Point => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

// ---------- leaps ----------

/** Under gravity from `a` to `b`, `rise` above the higher of the two. */
function toss(a: Point, b: Point, rise: number, u: number): Point {
  const top = Math.min(a[1], b[1]) - rise, up = Math.sqrt(a[1] - top), down = Math.sqrt(b[1] - top), peak = up / (up + down);
  const h = u < peak ? (a[1] - top) * (1 - u / peak) ** 2 : (b[1] - top) * ((u - peak) / (1 - peak)) ** 2;
  return [lerp(a[0], b[0], u), top + h];
}

interface Leap { at: number; over: number; to: Point; rise: number }
/** Where something is that rests at `from` and makes each leap in turn, how flat it is squashed, and how fast it goes. */
function leaping(t: number, from: Point, leaps: Leap[]) {
  let p = from, squash = 0;
  for (const { at, over, to, rise } of leaps) {
    if (t < at) break;
    const u = (t - at) / over;
    if (u < 1) return { p: toss(p, to, rise, u), squash: -.1, flying: true };
    p = to;
    const since = t - at - over;
    squash = .2 * Math.exp(-9 * since) * Math.cos(22 * since);
  }
  return { p, squash, flying: false };
}

function rider(c: Pen, [x, y]: Point, r: number, squash = 0) {
  c.save();
  c.translate(x, y + r * squash);
  c.scale(1 + squash * .8, 1 - squash);
  dot(c, 0, 0, r * 1.2, wash(C.paper, .85));
  electron(c, 0, 0, r);
  c.restore();
}

/** A seat struck at second 0: it gives, throws, and trembles. */
const spring = (d: number) => d < -.16 ? 0 : d < 0 ? 1 + d / .16 : Math.exp(-5 * d) * Math.cos(20 * d);

/** The streak behind something thrown. */
function streak(c: Pen, t: number, at: (t: number) => Point, r: number) {
  for (let i = 9; i > 0; i--) {
    const [x, y] = at(t - i * .022);
    dot(c, x, y, r * (1 - i * .075), wash(C.electron, .15 - i * .012));
  }
}

/** Water with its two hydrogens as strong as `h`, and the electrons it holds. */
function waterOf(c: Pen, x: number, y: number, r: number, h: number, held: readonly number[]) {
  faded(c, h, () => { for (const s of [-1, 1]) bead(c, x + s * .95 * r, y + .72 * r, .62 * r, mix(C.membrane, C.paper, .84)); });
  bead(c, x, y, r, C.selfish);
  held.forEach((k, i) => faded(c, k, () => rider(c, onWater([x, y], r, i), r / 1.45)));
}
const onWater = ([x, y]: Point, r: number, i: number): Point => [x + (i ? .72 : -.72) * r, y - 1.12 * r];

// ---------- the climb out of the valley ----------

/** Where feet stand in the valley, and in the leaf. */
const VALLEY = { water: [165, 447], first: [281, 414], ledge: [374, LEDGE], a: [480, STEP_A], b: [580, STEP_B], second: [693, 303], sugar: [852, 80] } satisfies Record<string, Point>;
const LEAF: typeof VALLEY = { water: [101, 399], first: [172, 404], ledge: [190, 212], a: [218, 240], b: [246, 268], second: [281, 296], sugar: [301, 108] };
const R = 15, BIG = 45;

/** The little dam under the stairs. Each step down lifts one proton over the wall, and the lake rises. */
function reservoir(c: Pen, t: number, strokes: number[]) {
  const full = .3 + strokes.reduce((sum, at) => sum + .26 * ease(t, at + .75, .5), 0);
  pond(c, t, full);
  const deep = (i: number): Point => [POND.left + 24 + 38 * i, (lakeAt(full) + POND.floor) / 2 + 4 * Math.sin(1.7 * t + 2 * i)];
  proton(c, ...deep(0), 11);
  strokes.forEach((at, i) => {
    const from: Point = [POND.wall + 58, POND.floor - 13];
    faded(c, ease(t, at - .2, .3), () => proton(c, ...toss(from, deep(i + 1), POND.floor - POND.crest - 50, ease(t, at + .1, .85)), 11));
  });
}

/** The seats and the sugar stay when the valley goes, so once `leaving` they are left to the next picture. */
function climb(c: Pen, t: number, m: Moments, camera: number, leaving: boolean) {
  const start = m("light"), who = m("light", "谁来把它", "Who's going"), sun = m("light", "阳光", "Sunlight");
  const caught = m("light", "叶子接住", "A leaf catches"), up = m("light", "把电子抛", "and throws an electron");
  const walk = m("light", "它往下走", "It walks"), again = m("light", "再接住", "Then the leaf"), higher = m("light", "又把它抛", "and throws it higher");
  const made = Math.max(m("light", "就高得", "to make sugar"), higher + 1.25);
  const step = clamp((again - walk - .2) / 3, .55, 1.15), on = Math.max(sun + .3, caught - .55), hop = Math.min(.5, step * .7);
  const feet = VALLEY, seat = (p: Point): Point => [p[0], p[1] - R];
  const slot: Point = [feet.sugar[0] + SLOTS[3][0] * BIG, feet.sugar[1] + SLOTS[3][1] * BIG];
  const strikes = [up, higher], landed = [walk + hop, walk + step + hop];

  c.drawImage(ground(), 0, 0, 960, 540);
  valley(c);
  faded(c, (1 - clamp((camera - 1.1) / .3)) * (1 - ease(t, walk - .5, .5)), () => {
    line(c, "M90 368V290M90 226V120L79 139M90 120L101 139", C.inkSoft, 2.6);
    say(c, tr("能量", "Energy"), 90, 258, { weight: 600, size: 24 });
  });
  faded(c, ease(t, walk - .45, .7), () => {
    reservoir(c, t, landed);
    say(c, tr("水坝", "Dam"), POND.left - 14, (POND.crest + POND.floor) / 2, { size: 28, weight: 700, align: "right", alpha: ease(t, landed[0]) });
  });
  landed.forEach((at, i) => given(c, i ? feet.b[0] : feet.a[0], i ? feet.b[1] : feet.a[1], 22, (t - at) / .8));

  beam(c, feet.first[0], feet.first[1], 34, ease(t, sun, .9) * (1 - .45 * ease(t, walk, 1)));
  beam(c, feet.second[0], feet.second[1], 34, ease(t, again - .1, .7));
  strikes.forEach((at, i) => {
    const p = i ? feet.second : feet.first, land = i ? walk + 2 * step + hop : on + .5;
    const press = spring(t - at) + (t < at - .2 ? .35 * spring(t - land - .12) : 0);
    if (!leaving) chlorophyll(c, p[0], p[1], 82, press, clamp(1.2 - Math.abs(t - at - .1) / .5));
    photon(c, p[0], p[1], 30, (t - (i ? again + .05 : caught + .05)) / Math.max(.4, at - (i ? again : caught) - .05));
    burst(c, p[0], p[1], 48, (t - at) / .5);
  });

  const w = feet.water, mine = onWater(w, 22, 1), bob = (i: number) => 1.6 * Math.sin(t * 1.8 + i);
  waterOf(c, w[0], w[1] + bob(0), 22, 1, [1]);
  // The ring that will be sugar waits high up, one electron short.
  const ringIn = ease(t, higher + .05, .5), closed = ease(t, made, .5);
  if (!leaving) faded(c, ringIn, () => sugar(c, feet.sugar[0], feet.sugar[1], BIG * (1 + .12 * Math.sin(Math.PI * clamp((t - made - .1) / .5))), [1, 1, 1], closed));

  const leaps: Leap[] = [
    { at: on, over: .5, to: seat(feet.first), rise: 22 }, { at: up, over: 1.15, to: seat(feet.ledge), rise: 66 },
    ...[feet.a, feet.b, feet.second].map((to, i) => ({ at: walk + i * step, over: hop, to: seat(to), rise: 16 })),
    { at: higher, over: 1.2, to: slot, rise: 36 },
  ];
  // Its own jumps get it nowhere.
  const tries = [[who + .1, 26], [who + .75, 44]].reduce((y, [at, h]) => { const u = (t - at) / .55; return y + (u > 0 && u < 1 ? 4 * h * u * (1 - u) : 0); }, 0);
  const here = (t: number) => leaping(t, [mine[0], mine[1]], leaps);
  const now = here(t), seated = strikes.reduce((y, at) => y + (t < at ? 8 * spring(t - at) : 0), 0);
  for (const at of strikes) {
    const last = at === up ? leaps[1] : leaps[5], arc = new Path2D();
    const span = Math.min((t - at) / last.over, at === up ? 1 : .84);
    if (span <= 0) continue;
    for (let i = 0; i <= 60; i++) arc.lineTo(...toss(seat(at === up ? feet.first : feet.second), last.to, last.rise, span * i / 60));
    c.save();
    c.setLineDash([3, 11]);
    line(c, arc, wash(C.electron, .75), 3);
    c.restore();
  }
  if (now.flying) streak(c, t, s => here(s).p, R);
  if (!leaving) rider(c, [now.p[0], now.p[1] - tries + seated + (t < on ? bob(0) : 0)], closed > .5 ? BIG * .33 : R, now.squash);

  const type = (size: number) => size / camera ** .65;
  say(c, tr("水", "Water"), 130, 416, { size: type(24), weight: 600, align: "right", alpha: ease(t, start + .25), color: mix(C.electron, C.ink, .45) });
  say(c, tr("电子", "Electron"), mine[0] + 2, mine[1] - 34, { size: type(24), weight: 600, alpha: ease(t, start + .6) * (1 - ease(t, who - .35, .35)) });
  say(c, tr("叶绿素", "Chlorophyll"), 276, 468, { size: type(22), weight: 600, alpha: ease(t, caught) * (1 - ease(t, walk - .5, .5)), color: mix(C.ok, C.ink, .5) });
  say(c, tr("糖", "Sugar"), 856, 190, { size: 38, weight: 700, alpha: ease(t, made + .1), color: mix(C.energy, C.ink, .45) });
}

// ---------- the wheel ----------

const CLOSE = 2.05;
/** The leaf and the person as the last picture has them, or close, each filling its half of the frame. */
const nearLeaf = ([x, y]: Point): Point => [(x - 195) * 1.35 + 240, (y - 265) * 1.35 + 270];
const nearYou = ([x, y]: Point): Point => [(x - CELL.x) * CLOSE + 720, (y - CELL.y) * CLOSE + 270];

const WAIT = { sugar: [748, 272], oxygen: [827, 398] } satisfies Record<string, Point>;
const HELD: Point[] = [[-1.15, -.85], [1.15, -.85], [-1.15, .75], [1.15, .75]];
const ROUTES = {
  sugar: ["M382 58C430 60 470 152 560 142C620 134 660 104 691 85", "M301 108C330 62 420 42 510 52C600 64 652 130 696 158C726 155 752 158 770 178C790 200 797 214 799 246C799 262 770 258 748 272"],
  oxygen: ["M113 414C230 384 330 404 480 408S770 404 853 344", "M101 372C180 330 300 376 400 348C520 312 620 200 696 163C730 158 758 160 770 186C780 214 780 236 784 258C792 300 826 330 827 398"],
  water: ["M853 344C840 462 700 462 480 462S200 470 113 451", "M827 398C822 452 780 470 690 470C590 474 380 476 270 454C200 440 150 432 101 399"],
} as const;
type Cargo = keyof typeof ROUTES;
let routes: Record<Cargo, { near: ReturnType<typeof track>; far: ReturnType<typeof track>; mouth: number }> | undefined;
const route = (what: Cargo) => (routes ??= Object.fromEntries(Object.entries(ROUTES).map(([key, [near, far]]) => {
  const path = track(far);
  let mouth = 0;
  while (mouth < 1 && path(mouth)[0] < 694) mouth += .005;
  return [key, { near: track(near), far: path, mouth: key === "water" ? 9 : mouth }];
})) as NonNullable<typeof routes>)[what];

/** The shortest crossing of `least` seconds or more that leaves at `from` and arrives in step with `to`. */
const crossing = (from: number, to: number, period: number, least: number) => least + (((to - from - least) % period) + period) % period;

/** The whole way of an electron in the last picture, closed. */
function wheel() {
  const up = (p: Point): Point => [p[0], p[1] - 8], pts: Point[] = [];
  const legs: [Point, Point, number][] = [
    [LEAF.water, LEAF.first, 12], [LEAF.first, LEAF.ledge, 26], [LEAF.ledge, LEAF.a, 6], [LEAF.a, LEAF.b, 6], [LEAF.b, LEAF.second, 6], [LEAF.second, [301, 116], 14],
  ];
  for (const [a, b, rise] of legs) for (let i = 0; i <= 24; i++) pts.push(toss(up(a), up(b), rise, i / 24));
  for (let i = 0; i <= 100; i++) pts.push(route("sugar").far(i / 100));
  const down: Point[] = [WAIT.sugar, ...treads.map(up), WAIT.oxygen];
  for (let j = 1; j < down.length; j++) for (let i = 0; i <= 16; i++) pts.push(toss(down[j - 1], down[j], 5, i / 16));
  for (let i = 0; i <= 100; i++) pts.push(route("water").far(i / 100));
  pts.push(pts[0]);
  const path = new Path2D(), run = [0];
  pts.forEach((p, i) => { path.lineTo(...p); if (i) run.push(run[i - 1] + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1])); });
  const length = run[run.length - 1];
  // How far along the sugar is half-way across, and the oxygen is reached.
  return { path, length, crest: run[150 + 35] / length, foot: run[run.length - 102] / length };
}
const treads: Point[] = [[712, FLOORS[0]], [753, FLOORS[1]], [788, FLOORS[2]]];
/** What you breathe out goes back to the leaf. */
const EXHALED = "M688 147C640 146 590 158 530 178C460 200 396 208 338 196";
let exhaled: ReturnType<typeof track> | undefined;
let circle: ReturnType<typeof wheel> | undefined;

/** `before` paints what is still fading from the last picture, behind everything that moves. */
function together(c: Pen, now: number, m: Moments, before: () => void) {
  const start = m("loop"), light = m("loop", "叶子用阳光", "a leaf uses"), lift = m("loop", "把电子从水里", "to lift"), leaves = m("loop", "剩下了氧气", "and lets");
  const down = m("loop", "你让电子", "you let"), hand = m("loop", "最后交给氧", "and hand"), again = m("loop", "又变回了水", "and it's water");
  const one = m("loop", "一个往上", "One goes"), closes = m("loop", "正好接成了一圈", "and together");
  // Once the circle is closed all of it comes to rest, so that it can be looked at.
  const settled = again + 1.5, first = Math.max(one, settled), second = Math.max(m("loop", "一个往下", "the other comes"), first + .7), last = Math.max(closes, second + .8), whole = last + .8;
  const t = Math.min(now, whole) + .4 * (1 - Math.exp(-Math.max(0, now - whole) / .4));
  const join = ease(t, start, 1.5), k = ease(t, again + .1, 1.5);

  // Four electrons at a time: two waters give them, one oxygen takes them.
  // One side at a time: the leaf is done before you begin, and what it made sets off only once you are done.
  const period = Math.max(4.6, again + 1.2 - lift), gapUp = clamp((leaves - lift) / 3.2, .3, .42), gapDown = clamp((again - hand - .05) / 3, .25, .42);
  const pace = clamp(3.57 / (down - .1 - lift - 3 * gapUp), 1, 1.7), fall = clamp(hand - down, 1.7, 3.6), top = 3.57 / pace;
  const sugarGoes = Math.max(again + .2, lift + 3 * gapUp + top + .55), oxygenGoes = Math.max(again + .05, lift + 3 * gapUp + 1.25), waterGoes = down + fall + 3 * gapDown + 1.1;
  const sugarTakes = crossing(sugarGoes, down - .5, period, 3), oxygenTakes = crossing(oxygenGoes, down + fall - .75, period, 3), waterTakes = crossing(waterGoes, lift - .3, period, 5);

  const slide = 480 * (1 - join), r = lerp(lerp(R, 13, join), 8, k), ring = r * 2.65, drop = r * 1.45;
  const inLeaf = (p: Point, from: Point): Point => between(from, between(nearLeaf(p), p, k), join);
  const inYou = (p: Point): Point => { const [x, y] = between(nearYou(p), p, k); return [x + slide, y]; };
  const node = Object.fromEntries(Object.entries(LEAF).map(([key, p]) => [key, inLeaf(p as Point, VALLEY[key as keyof typeof VALLEY])])) as typeof LEAF;
  const cross = (what: Cargo, u: number): Point => between(route(what).near(clamp(u)), route(what).far(clamp(u)), k);
  const pinch = (what: Cargo, u: number) => 1 - .66 * k * Math.exp(-(((u - route(what).mouth) / .07) ** 2));
  const seat = (p: Point): Point => [p[0], p[1] - r];

  // ---- the two sides
  air(c);
  const edge = 480 + slide;
  const half = (left: boolean, open: number, paint: () => void) => {
    c.save();
    c.beginPath();
    if (left) c.rect(0, 0, lerp(edge, 960, open), 540);
    else c.rect(lerp(edge, 0, open), 0, 960, 540);
    c.clip();
    paint();
    c.restore();
  };
  for (const left of [true, false]) half(left, 0, () => faded(c, 1 - ease(k, 0, .7), () => {
    c.fillStyle = left ? mix(mix(C.ok, C.energy, .16), C.paper, .66) : mix(mix(C.selfish, C.energy, .5), C.paper, .82);
    c.fillRect(0, 0, 960, 540);
  }));
  const sips = (k0: number, takes: number) => { const u = ((t - k0 - takes) % period + period) % period; return Math.max(1 - u / .5, (u - period + .6) / .6, 0); };
  half(true, k, () => {
    // The valley was inside the leaf all along.
    const z = lerp(3.3, lerp(1.35, 1, k), join), [x0, y0] = between([533 - 235 * 3.3, 262 - 262 * 3.3], between(nearLeaf([0, 0]), [0, 0], k), join);
    c.translate(x0, y0);
    c.scale(z, z);
    leaf(c);
  });
  half(false, k, () => {
    const z = lerp(CLOSE, 1, k), [x0, y0] = inYou([0, 0]);
    c.translate(x0, y0);
    c.scale(z, z);
    person(c, .5 - .5 * Math.cos(t * 1.25), k * Math.max(sips(sugarGoes, sugarTakes * route("sugar").mouth), sips(oxygenGoes, oxygenTakes * route("oxygen").mouth)), z);
  });
  faded(c, 1 - ease(k, 0, .3), () => { c.fillStyle = C.paper; c.fillRect(476 + slide, 0, 8, 540); });

  circle ??= wheel();
  // It is drawn as it is said: one way up, the other down, and the water that joins them.
  const { path, length, crest, foot } = circle;
  const said = crest * ease(t, first, second - first) + (foot - crest) * ease(t, second, last - second) + (1 - foot) * ease(t, last, .8);
  if (t > settled) {
    faded(c, .8, () => drawn(c, ROUTES.oxygen[1], 1000, ease(t, second, 1.6), mix(C.selfish, C.paper, .4), 3.5));
    drawn(c, path, length, said, wash(C.paper, .8), 13);
    drawn(c, path, length, said, mix(C.electron, C.paper, .3), 6);
  }

  // ---- in the leaf
  before();
  const batches = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const launches = batches.flatMap(j => [0, 1, 2, 3].map(i => ({ j, i, at: lift + j * period + i * gapUp })));
  const shining = ease(t, light, .8);
  beam(c, ...node.first, 21 * lerp(1, .7, k), shining);
  beam(c, ...node.second, 21 * lerp(1, .7, k), shining);
  faded(c, ease(t, start + .85, .7), () => block(c, [node.ledge, node.a, node.b, [node.second[0], node.second[1] + r * .7]], node.first[1] + r * .7, r * 1.6));
  for (const [p, struck, sent] of [[node.first, .62, .08], [node.second, 2.72, 2.15]] as const) {
    const hit = struck / pace, from = sent / pace;
    let press = 0, lit = 0;
    for (const { at } of launches) if (Math.abs(t - at - hit) < 1.5) press += spring(t - at - hit), lit = Math.max(lit, 1.2 - Math.abs(t - at - hit - .08) / .3);
    chlorophyll(c, ...p, lerp(82, lerp(62, 42, k), join), clamp(press, -1, 1), clamp(lit));
    for (const { at } of launches) {
      photon(c, ...p, lerp(23, 15, k), (t - at - from) / (hit - from));
      burst(c, ...p, lerp(34, 23, k), (t - at - hit) / .4);
    }
  }
  const pools: Point[] = [-1, 1].map(s => [node.water[0] + s * drop * 1.85, node.water[1]]);
  const meet = between(node.water, inLeaf([101, 372], VALLEY.water), 1);
  for (const j of batches) {
    const at = lift + j * period, whole = ease(t, at + 3 * gapUp + .3, .6), gone = oxygenGoes + j * period;
    const come = at - .3 - waterTakes, brought = come >= waterGoes - .01;
    const here = brought ? Number(t >= at - .3) : ease(t, j ? at - .5 : start + .7, .5);
    if (!here || t > gone) continue;
    faded(c, here, () => pools.forEach((p, w) => {
      const [x, y] = between(p, [meet[0] + (w ? .82 : -.82) * drop, meet[1]], whole);
      waterOf(c, x, y + (1 - whole) * 1.4 * Math.sin(t * 1.8 + w), drop, 1 - whole, [0, 1].map(e => Number(t < at + (2 * w + e) * gapUp)));
    }));
  }
  const tip = node.sugar;
  for (const { i, at } of launches) {
    const s = (t - at) * pace;
    if (s < 0 || s > 3.57) continue;
    const slot: Point = [tip[0] + SLOTS[i][0] * ring, tip[1] + SLOTS[i][1] * ring], g = r / 13;
    const here = (s: number) => leaping(s, onWater(pools[i >> 1], drop, i % 2), [
      { at: 0, over: .48, to: seat(node.first), rise: 20 * g }, { at: .62, over: .82, to: seat(node.ledge), rise: 30 * g },
      { at: 1.5, over: .3, to: seat(node.a), rise: 9 * g }, { at: 1.84, over: .3, to: seat(node.b), rise: 9 * g }, { at: 2.18, over: .34, to: seat(node.second), rise: 9 * g },
      { at: 2.72, over: .85, to: slot, rise: 12 * g },
    ]);
    const { p, squash, flying } = here(s);
    if (flying) streak(c, s, v => here(v).p, r);
    rider(c, p, r, squash);
  }

  // ---- in you, and what passes between
  for (const j of batches) {
    const begin = down + j * period, arrive = begin - .5, leave = arrive - sugarTakes, source = Math.round((leave - sugarGoes) / period);
    const wait = inYou(WAIT.sugar), left = [0, 1, 2, 3].map(i => Number(t < begin + i * gapDown));
    const spent = ease(t, begin + 3 * gapDown, .5);
    if (spent >= 1) continue;
    if (leave < sugarGoes - .01) {
      // The first is the sugar the leaf has just made.
      const p = j ? wait : between(VALLEY.sugar, wait, ease(t, start + .1, 1.7));
      faded(c, (j ? ease(t, arrive - .5, .5) : 1) * (1 - spent), () => sugar(c, ...p, j ? ring : lerp(BIG, ring, join), left));
      continue;
    }
    const u = (t - leave) / sugarTakes, first = lift + source * period + top;
    if (u < 0) {
      const held = [0, 1, 2, 3].map(i => Number(t >= first + i * gapUp));
      faded(c, ease(t, first - .45, .4), () => sugar(c, ...tip, ring, held, ease(t, first + 3 * gapUp, .4)));
    } else faded(c, 1 - spent, () => sugar(c, ...(u < 1 ? cross("sugar", ease(u, 0, 1) * .2 + u * .8) : wait), ring * pinch("sugar", u), left));
  }
  for (const j of batches) {
    const begin = down + j * period, full = begin + fall + 3 * gapDown, arrive = begin + fall - .75, leave = arrive - oxygenTakes, away = waterGoes + j * period;
    const place = inYou(WAIT.oxygen), taken = [0, 1, 2, 3].map(i => Number(t >= begin + i * gapDown + fall)), apart = ease(t, full + .15, .6);
    const sourced = leave >= oxygenGoes - .01, u = sourced ? (t - leave) / oxygenTakes : 1;
    const size = drop * 1.04;
    if (t < full + .15) {
      if (u < 0) continue;
      const flown = u * .8 + ease(u, 0, 1) * .2, p = u < 1 ? cross("oxygen", flown) : place;
      faded(c, sourced ? 1 : ease(t, j ? arrive - .4 : start + .3, .5), () => {
        oxygen(c, p[0], p[1] + (u < 1 ? 0 : 1.4 * Math.sin(t * 1.7)), size * pinch("oxygen", u), { angle: u < 1 ? .5 * Math.sin(t * 1.3 + j) : 0 });
        taken.forEach((k, i) => { if (k) rider(c, [p[0] + HELD[i][0] * size, p[1] + HELD[i][1] * size], r); });
      });
    } else for (const w of [0, 1]) {
      const go = away + w * .38, v = (t - go) / waterTakes, s = w ? 1 : -1;
      if (v >= 1 + (w ? 0 : .38) / waterTakes) continue;
      const rest: Point = [place[0] + s * lerp(.82, 1.5, apart) * size, place[1] + 2 * apart], off = 1 - ease(v, 0, .16), into = ease(v, .86, .14);
      const [x, y] = cross("water", v), end = pools[w];
      const p: Point = v <= 0 ? rest : [x + off * (rest[0] - place[0]) + into * (end[0] - node.water[0]), y + off * (rest[1] - place[1])];
      const slots = [0, 1].map((e): Point => {
        const [hx, hy] = HELD[2 * e + w], q = onWater(p, drop, e);
        return between([place[0] + hx * size, place[1] + hy * size], q, apart);
      });
      waterOf(c, p[0], p[1], drop, apart, []);
      for (const q of slots) rider(c, q, r);
    }
    for (let i = 0; i < 4; i++) {
      const s = t - begin - i * gapDown;
      if (s < 0 || s > fall) continue;
      const tread = (fall - .42) / 3, from = inYou(WAIT.sugar), g = r / 13;
      const slot: Point = [from[0] + SLOTS[i][0] * ring, from[1] + SLOTS[i][1] * ring], feet = treads.map(inYou);
      feet.forEach(([x, y], n) => given(c, x, y, r, (s - n * tread - .4) / .5));
      const { p, squash } = leaping(s, slot, [
        ...feet.map((f, n) => ({ at: n * tread, over: .4, to: seat(f), rise: 9 * g })),
        { at: 3 * tread, over: .42, to: [place[0] + HELD[i][0] * size, place[1] + HELD[i][1] * size] as Point, rise: 9 * g },
      ]);
      rider(c, p, r, squash);
    }
  }

  // The carbon of the sugar: the breath of the film's beginning, on its way back.
  faded(c, ease(k, .8, .2), () => {
    const grey = mix(C.ink, C.dead, .35);
    exhaled ??= track(EXHALED);
    c.save();
    c.setLineDash([3, 8]);
    line(c, EXHALED, wash(grey, .75), 2.6);
    c.restore();
    line(c, "M351 189L337 196L349 206", grey, 2.6);
    for (const i of [0, 1, 2]) {
      const u = (t * .15 + i / 3) % 1, [x, y] = exhaled(u);
      faded(c, Math.min(1, u * 9, (1 - u) * 9), () => carbonDioxide(c, x, y, 9, { angle: .4 * Math.sin(t * 1.3 + 2 * i) }));
    }
  });

  // ---- names
  const split = 1 - ease(k, 0, .35), open = ease(k, .8, .2);
  const green = mix(C.ok, C.ink, .5), warm = mix(C.selfish, C.ink, .35), blue = mix(C.electron, C.ink, .35), gold = mix(C.energy, C.ink, .45);
  // Whose is which, from the first look to the last.
  say(c, tr("叶子", "A leaf"), 48, 62, { size: 42, weight: 700, align: "left", color: green, alpha: ease(t, start + 1) * split });
  say(c, tr("你", "You"), 512, 62, { size: 42, weight: 700, align: "left", color: warm, alpha: ease(t, start + 1) * split });
  say(c, tr("细胞", "Cell"), 650, 448, { size: 34, weight: 700, color: mix(C.membrane, C.ink, .5), alpha: ease(t, start + 1.4) * split });
  say(c, tr("细胞", "Cell"), 654, 272, { size: 28, weight: 700, color: mix(C.membrane, C.ink, .5), alpha: open });
  say(c, "CO₂", 556, 208, { size: 28, weight: 700, color: mix(C.ink, C.dead, .2), alpha: open });
  say(c, tr("氧气", "Oxygen"), meet[0], meet[1] - 42, { size: 24, weight: 600, color: warm, alpha: ease(t, leaves + .2) * (1 - ease(t, oxygenGoes + .7, .5)) * split });
  say(c, tr("水", "Water"), inYou(WAIT.oxygen)[0] - 4, inYou(WAIT.oxygen)[1] - 58, { size: 24, weight: 600, color: blue, alpha: ease(t, again + .25) * split });
  say(c, tr("阳光", "Sunlight"), 140, 52, { size: 40, weight: 700, color: gold, alpha: open });
  say(c, tr("糖", "Sugar"), 512, 106, { size: 40, weight: 700, color: gold, alpha: open });
  say(c, tr("氧气", "Oxygen"), 440, 274, { size: 40, weight: 700, color: warm, alpha: open });
  say(c, tr("水", "Water"), 486, 416, { size: 40, weight: 700, color: blue, alpha: open });
}

export function paint(c: Pen, t: number, m: Moments) {
  const loop = m("loop"), up = m("light", "把电子抛", "and throws an electron"), who = m("light", "谁来把它", "Who's going");
  const zoom = through(t, [m("light", "已经在楼梯", "already at"), 1], [who - .1, 1.75], [up - .5, 1.75], [up + 1.1, 1]);
  const [hx, hy] = [480 / zoom, 270 / zoom];
  const ascent = () => camera(c, clamp(215, hx, 960 - hx), clamp(440, hy, 540 - hy), zoom, () => climb(c, t, m, zoom, t >= loop));
  if (t < loop) return ascent();
  together(c, t, m, () => faded(c, 1 - ease(t, loop, .8), () => {
    const k = ease(t, loop, 1.5);
    c.translate(480 - 240 * k, 270);
    c.scale(1 - .4 * k, 1 - .4 * k);
    c.translate(-480, -270);
    ascent();
  }));
}
