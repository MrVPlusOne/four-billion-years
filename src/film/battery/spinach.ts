// The experiment in the dark. From a bunch of spinach down to one sac inside a
// chloroplast, whose dam sunlight fills. Then the light goes out. A drop of the green
// grains goes into acid, and at once into water that is not acidic: the dam is full
// without any light, and the turbine gives one burst of ATP. A membrane is a battery.
import { lang, tr } from "../../i18n";
import { fill, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, camera, clamp, ease, faded, ground, lerp, mix, ring, say, through, wash, type Words } from "../kit";
import {
  PUMP_PROTON, SYNTHASE_ENTRY, SYNTHASE_EXIT, atp, crowd, electron, membrane, proton, pump, pumpGap, pumpSize, riding, synthase, synthaseGap, synthaseSize,
} from "../membrane";
import {
  BASE, BEAKER, CLOUD, DESK, DISH, DISHES, LEAF_SPOT, PLAST, SAC_SCALE, SAC_SPOT, TARGET, battery, bunch, chloroplast, darken, deskLamp, lab, leafCells, medal, mitchell, scene, study,
} from "./spinach-art";

type Spot = [x: number, y: number];
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const TURN = 2 * Math.PI;

export function paint(c: Pen, t: number, m: Moments) {
  const lights = m("spinach", "一九六六年", "In nineteen sixty-six"), battery = m("burst", "只凭膜两边", "The difference across");
  const d = dunking(m);
  if (t < lights + .5) intoTheLeaf(c, t, m);
  if (t > lights - .45 && t < d.now + 1.2) laboratory(c, t, m, d);
  if (t > d.seen && t < battery + .5) inTheDark(c, t, m, d);
  if (t > battery - .25) scene(c, ease(t, battery - .25, .7), c => likeABattery(c, t, m));
}

/** The two steps, by what is being said. */
function dunking(m: Moments) {
  const click = m("spinach", "把灯关了", "turned off the lights") + .42, first = m("spinach", "他们先把", "First they"), into = m("spinach", "泡进", "soaked the");
  const swap = m("spinach", "再一下子", "Then, all at once"), moved = m("spinach", "换到不酸", "they moved them"), many = m("spinach", "酸，就是", "Acid just means");
  const over = into + .2, lift = Math.max(swap - .05, moved - .8), across = moved + .05;
  return {
    click, many,
    /** The sac is seen inside the drop. */
    seen: first - .15,
    acid: m("spinach", "酸水里", "in acid"), other: Math.max(moved + .1, m("spinach", "不酸的水里", "that wasn't acidic") - .4),
    /** The pipette is above the first dish, lets go, takes the grains up again and lets go above the second. */
    over, lift, across, hits: [over + .36, across + .34] as const,
    now: m("spinach", "这下", "Now there were") + .3, within: m("spinach", "膜的里面", "many protons on"), beyond: m("spinach", "外面质子少", "and few outside"),
  };
}
type Dunking = ReturnType<typeof dunking>;

/** English runs longer: a size or a place for each language. */
const by = (zh: number, en: number) => lang() === "zh" ? zh : en;
/** Words on the night. */
const pale = (c: Pen, text: string, x: number, y: number, o: Words = {}) => say(c, text, x, y, { color: "#e6eee9", halo: false, weight: 600, size: 26, ...o });
/** Words on a patch of paper. */
function tag(c: Pen, text: string, x: number, y: number, k: number, ink: string = C.ink, size = 26) {
  faded(c, k, () => {
    c.font = `600 ${size}px sans-serif`;
    const w = c.measureText(text).width + size * 1.3, h = size * 1.6;
    c.beginPath();
    c.roundRect(x - w / 2, y - h / 2, w, h, h * .32);
    c.fillStyle = wash(C.paper, .94);
    c.fill();
    say(c, text, x, y + 1, { size, weight: 600, color: ink, halo: false });
  });
}

// ---------- the sac ----------

// Its lower membrane lies along y = 0 and the turbine hangs from it, out of the sac. The crowded side is inside.
const THICK = 60, HALF = 285, HIGH = 190, ROUND = HIGH / 2, AROUND = 4 * HALF + TURN * ROUND;
const SIZE = synthaseSize(THICK), MILL = -150, PUMP = 130, R = .0265 * SIZE;

/** Once round the sac from the left end of its floor, anticlockwise. Its normal points out. */
function along(s: number) {
  const arc = Math.PI * ROUND, flat = 2 * HALF;
  s = (s % AROUND + AROUND) % AROUND;
  if (s < flat) return { x: s - HALF, y: 0, nx: 0, ny: 1 };
  if (s < flat + arc) { const a = (s - flat) / ROUND; return { x: HALF + ROUND * Math.sin(a), y: ROUND * Math.cos(a) - ROUND, nx: Math.sin(a), ny: Math.cos(a) }; }
  if (s < 2 * flat + arc) return { x: HALF - (s - flat - arc), y: -HIGH, nx: 0, ny: -1 };
  const a = (s - 2 * flat - arc) / ROUND;
  return { x: -HALF - ROUND * Math.sin(a), y: -ROUND - ROUND * Math.cos(a), nx: -Math.sin(a), ny: -Math.cos(a) };
}
const pill = () => {
  const p = new Path2D();
  p.roundRect(-HALF - ROUND, -HIGH, 2 * (HALF + ROUND), HIGH, ROUND);
  return p;
};

interface Sac {
  t: number;
  /** Paints behind the membrane and its machines. */
  behind?: () => void;
  /** How crowded the inside is, as a tint. */
  full: number;
  turn: number;
  /** The pump's two gates, and what it carries. */
  gates?: { inner: number; outer: number; holds: number; electron: number };
  dark: number;
}

function sac(c: Pen, { t, full, turn, gates, dark, behind }: Sac) {
  const body = pill();
  fill(c, body, mix(mix(C.water, C.membrane, .1), "#57707d", dark));
  if (!dark) fill(c, body, wash(C.proton, .3 * full));
  behind?.();
  membrane(c, { x0: 0, x1: AROUND, thick: THICK, t, along, gaps: [synthaseGap(MILL, THICK), pumpGap(PUMP, THICK)].map(([a, b]) => [a + HALF, b + HALF] as const) });
  // Chlorophyll sits in this membrane and stains it green. The machines cover their own places.
  c.save();
  c.globalCompositeOperation = "multiply";
  line(c, body, wash(mix(C.ok, C.energy, .22), .55), THICK * .98);
  c.restore();
  pump(c, PUMP, 0, pumpSize(THICK), { inner: gates?.inner ?? 0, outer: gates?.outer ?? 0, holds: gates?.holds, electron: gates?.electron });
  synthase(c, MILL, 0, SIZE, { turn, load: riding(turn) });
  darken(c, dark, "things");
  if (!dark) return;
  // In the dark the acid keeps a dull glow of its own.
  const room = new Path2D(), edge = THICK / 2;
  room.roundRect(-HALF - ROUND + edge, -HIGH + edge, 2 * (HALF + ROUND - edge), HIGH - 2 * edge, ROUND - edge);
  fill(c, room, wash(C.proton, .3 * full));
}

/** Everyone who can be inside, spread over the whole sac. */
const inside = crowd(12, 44, { x0: -318, y0: -HIGH + 42, x1: 318, y1: -42 });
const outside = crowd(31, 90, { x0: -640, y0: 52, x1: 700, y1: 420 });
/** Out there they keep clear of the turbine, so that it stays easy to see. */
function clear(x: number, y: number, k = 1): Spot {
  const cy = clamp(y, .1 * SIZE, .59 * SIZE), dx = x - MILL, dy = y - cy, far = Math.hypot(dx, dy) || 1, room = .31 * SIZE * k;
  return far < room ? [MILL + dx / far * room, cy + dy / far * room] : [x, y];
}
/** The few that are outside all along. */
const right = crowd(9, 3, { x0: -30, y0: 46, x1: 330, y1: 84 }), left = crowd(6, 1, { x0: -580, y0: 160, x1: -500, y1: 186 });
const strays = (t: number) => [...right(t), ...left(t)];

// ---------- from the bunch to the sac, in the light ----------

/** The middle of the chloroplast, in the sac's units. */
const HEART: Spot = [(PLAST.x - SAC_SPOT[0]) / SAC_SCALE, (PLAST.y - SAC_SPOT[1]) / SAC_SCALE - ROUND];
const CELL_SCALE = TARGET.w / (2 * PLAST.rx) * SAC_SCALE;
/** Camera zooms at which each picture is seen whole. */
const ZOOM = { cell: CELL_SCALE * 1.16, bunch: CELL_SCALE * 1.16 / 2 ** 4.6 };
const LIGHT: Spot = [0, 2];

function intoTheLeaf(c: Pen, t: number, m: Moments) {
  const start = m("spinach"), leaf = Math.max(m("spinach", "菠菜叶子里", "Inside its leaves") - .15, start + 1.25);
  const named = m("spinach", "叫叶绿体", "called chloroplasts"), mill = m("spinach", "膜上也装着", "and their membranes");
  const same = m("spinach", "涡轮", "have turbines"), sun = m("spinach", "平时", "Normally"), fills = m("spinach", "靠阳光", "sunlight pumps");
  const lights = m("spinach", "一九六六年", "In nineteen sixty-six");

  // Three pictures on one straight way in: the leaves, a cell, and through the chloroplast to one sac. The chloroplast's middle stays under the camera's eye.
  const doublings = Math.log2;
  const deep = Math.max(named + 1, mill - .2), there = Math.max(deep + 1.9, Math.min(deep + 2.5, same + .5));
  const z = through(t, [leaf, doublings(ZOOM.bunch)], [leaf + 1.6, doublings(ZOOM.cell)], [deep, doublings(ZOOM.cell)], [there, 0]);
  const spot = (i: 0 | 1) => {
    const stops = [[doublings(ZOOM.bunch), LEAF_SPOT[i]], [doublings(ZOOM.cell), [470, 402][i]], [doublings(SAC_SCALE), [480, 270][i]], [0, [480, 270][i] + HEART[i] - LIGHT[i]]];
    const n = Math.max(1, stops.findIndex(([at]) => at >= z - 1e-6)), [a, x] = stops[n - 1], [b, y] = stops[n], k = clamp((z - a) / (b - a));
    // From the chloroplast on, the sac moves straight to its place.
    return lerp(x, y, n === 3 ? (2 ** z - SAC_SCALE) / (1 - SAC_SCALE) : k);
  };
  const zoom = 2 ** z, px = spot(0), py = spot(1);
  const push = 1 + .025 * clamp((t - start) / (leaf - start));

  c.drawImage(ground(), 0, 0, W, H);
  /** Paint with the chloroplast's middle as the origin, `whole` being the zoom at which one unit fills one unit. */
  const at = (whole: number, paint: () => void) => {
    c.save();
    c.translate(px, py);
    c.scale(zoom / whole, zoom / whole);
    paint();
    c.restore();
  };
  if (zoom < ZOOM.cell) at(ZOOM.bunch / push, () => {
    c.translate(-LEAF_SPOT[0], -LEAF_SPOT[1]);
    bunch(c, t);
  });
  const near = z - doublings(ZOOM.cell), close = z - doublings(SAC_SCALE);
  if (near > -2.6 && zoom < SAC_SCALE * 1.2) faded(c, clamp((near + 2.6) / 1.3), () => {
    at(ZOOM.cell / 1.16, () => c.drawImage(leafCells(), -TARGET.x, -TARGET.y, W, H));
    // Close to one chloroplast, the rest of the cell is only a green haze.
    c.fillStyle = wash(mix(C.water, C.ok, .3), .86 * clamp((close + 1.7) / 1.5));
    c.fillRect(0, 0, W, H);
  });
  if (close > -2.4) faded(c, clamp((close + 2.4) / 1.2), () => at(SAC_SCALE, () => c.drawImage(chloroplast(), -PLAST.x, -PLAST.y, W, H)));

  const live = clamp((close - .35) / 1.1), lit = ease(t, sun - .1, .7);
  faded(c, live, () => {
    faded(c, clamp((close - 1.2) / 1), () => {
      c.drawImage(ground("water"), 0, 0, W, H);
      c.fillStyle = wash(mix(C.ok, C.energy, .3), .14);
      c.fillRect(0, 0, W, H);
    });
    sunshine(c, t, lit);
    c.save();
    c.translate(px - HEART[0] * zoom, py - HEART[1] * zoom);
    c.scale(zoom, zoom);
    const count = through(t, [fills - .5, 7], [lights - .65, 44]);
    const u = Math.max(0, t - fills + .6) * 1.7, k = u % 1;
    sac(c, { t, full: count / 44, turn: 0, dark: 0, gates: { inner: u ? Math.max(1 - ease(k, .22, .14), ease(k, .92, .08)) : 1, outer: ease(k, .4, .14) * (1 - ease(k, .8, .12)), holds: 0, electron: lit } });
    if (u) passenger(c, k, Math.floor(u), t);
    inside(t).forEach(([x, y], i) => faded(c, clamp(count - i), () => proton(c, x, y, R)));
    for (const [x, y] of strays(t)) proton(c, x, y, R);
    c.restore();
  });
  // Light lands on the pump and sets its electron going.
  if (lit > 0) rays(c, t, lit);

  const gone = 1 - ease(t, lights - .3, .35);
  const chosen = 1 - ease(t, deep, .3);
  faded(c, chosen, () => ring(c, 470, 402, 98, 58, ease(t, named - .1, .5)));
  tag(c, tr("叶绿体", "Chloroplast"), 470, 300, ease(t, named, .35) * chosen, mix(C.ok, C.ink, .35), 32);
  tag(c, tr("造 ATP 的涡轮", "Turbine that makes ATP"), 480 + MILL + SIZE * .27 + by(126, 204), 270 + SIZE * .6, ease(t, Math.max(same, there - .35), .35) * gone, mix(C.machine, C.ink, .5), 30);
}

/** A proton on its way up through the pump, `k` of the way through one stroke. */
function passenger(c: Pen, k: number, n: number, t: number) {
  const size = pumpSize(THICK), low = size / 2 + 12, side = Math.sin(n * 7.3 + 2);
  const r = Math.min(R, PUMP_PROTON * size);
  const next = ease(k, .3, .7);
  proton(c, PUMP + 120 * side * (1 - next) + 3 * Math.sin(t * 5 + n), lerp(190, low, next), R);
  if (k < .85) proton(c, PUMP, k < .4 ? lerp(low, 0, ease(k, .02, .22)) : lerp(0, -size / 2 - 12, ease(k, .54, .3)), r);
}

const SUN: Spot = [892, 40];
/** Morning comes in from the upper right. */
function sunshine(c: Pen, t: number, k: number) {
  if (k <= 0) return;
  c.save();
  c.globalAlpha *= k;
  const g = c.createRadialGradient(...SUN, 60, ...SUN, 560);
  g.addColorStop(0, wash(C.energy, .5));
  g.addColorStop(1, wash(C.energy, 0));
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.beginPath();
  c.arc(...SUN, 88 + 1.5 * Math.sin(t * 1.3), 0, TURN);
  c.fillStyle = mix(C.energy, C.paper, .25);
  c.fill();
  c.lineWidth = 2.4;
  c.strokeStyle = mix(C.energy, C.ink, .4);
  c.stroke();
  c.restore();
}
function rays(c: Pen, t: number, k: number) {
  const aim: Spot = [480 + PUMP - .24 * pumpSize(THICK) + 6, 270 - LIGHT[1]];
  c.save();
  c.globalAlpha *= k;
  for (const i of range(3)) {
    const from: Spot = [SUN[0] - 66 + i * 20, SUN[1] + 46 + i * 14], to: Spot = [aim[0] + (i - 1) * 9, aim[1] - 6];
    const p = (t * .75 + i / 3) % 1;
    c.lineWidth = 3;
    c.strokeStyle = wash(C.energy, .4);
    c.beginPath();
    c.moveTo(...from);
    c.lineTo(...to);
    c.stroke();
    // A packet of light runs down each ray.
    c.lineWidth = 6;
    c.strokeStyle = mix(C.energy, C.ink, .08);
    c.beginPath();
    for (let j = 0; j <= 12; j++) {
      const u = clamp(p + j / 12 * .16), x = lerp(from[0], to[0], u), y = lerp(from[1], to[1], u), w = 7 * Math.sin(j / 12 * TURN * 2);
      c.lineTo(x + w * .6, y + w * .8);
    }
    c.lineWidth = 3.6;
    c.stroke();
  }
  c.restore();
}

// ---------- the switch and the two dishes ----------

/** How the laboratory is seen while the light is on, and then close to the two dishes: the middle of the frame and the zoom. */
const LIT = { x: 512, y: 275, zoom: 1.24 }, CLOSE = { x: 522.6, y: 374, zoom: 1.9 };
function view(t: number, { click, over }: Dunking) {
  const k = ease(t, click + .3, over - click - .3), zoom = Math.exp(lerp(Math.log(LIT.zoom), Math.log(CLOSE.zoom), k));
  // The way there is straight on the frame.
  const u = (1 / LIT.zoom - 1 / zoom) / (1 / LIT.zoom - 1 / CLOSE.zoom), x = lerp(LIT.x, CLOSE.x, u), y = lerp(LIT.y, CLOSE.y, u);
  return { x, y, zoom, near: u, on: ([px, py]: Spot): Spot => [W / 2 + (px - x) * zoom, H / 2 + (py - y) * zoom] };
}

/** Where the drop of green grains is, in the laboratory, and what holds it. */
function travels(t: number, { click, over, lift, across, hits: [one, two] }: Dunking) {
  const way = over - click, sucks = click + .42 * way, above = DISH.rim - 9, [a, b] = DISHES;
  const tip: Spot = [
    through(t, [click + .58 * way, BEAKER.x], [over, a], [lift + .1, a], [across, b]),
    through(t, [click - .1, -40], [click + .36 * way, BASE - 34], [click + .54 * way, BASE - 34], [click + .74 * way, above - 26], [over, above], [one + .2, above], [one + .7, CLOUD + 4], [lift, CLOUD + 4], [lift + .35, above - 10], [across, above], [two + .15, above], [two + .9, -40]),
  ];
  const full = ease(t, sucks, .16 * way) * (1 - ease(t, over, .2)) + ease(t, lift - .42, .4) * (1 - ease(t, across, .2));
  const fall = [[over, one], [across, two]].findIndex(([from, to]) => t > from + .06 && t < to);
  const from = fall ? across : over, u = clamp((t - from - .06) / .3), falling: Spot | undefined = fall < 0 ? undefined : [tip[0], lerp(above + 8, DISH.surface + 6, u * u)];
  const clouds: [here: number, spread: number, sunk: number][] = [
    [ease(t, one - .02, .12) * (1 - ease(t, lift - .3, .3)), ease(t, one, .9) * (1 - ease(t, lift - .5, .45)), ease(t, one, .4)],
    [ease(t, two - .02, .12), ease(t, two, .9), ease(t, two, .4)],
  ];
  const held: Spot = [tip[0], tip[1] - 26], rests = (i: 0 | 1): Spot => [DISHES[i], CLOUD];
  const blend = (p: Spot, q: Spot, k: number): Spot => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];
  // Out of the tip, down with the drop, into the liquid, and up again.
  let at = held;
  if (t > over) at = blend(held, falling ?? rests(0), ease(t, over, .16));
  if (t > one) at = blend([a, DISH.surface + 6], rests(0), ease(t, one, .4));
  if (t > lift - .4) at = blend(rests(0), held, ease(t, lift - .4, .4));
  if (t > across) at = blend(held, falling ?? rests(1), ease(t, across, .16));
  if (t > two) at = blend([b, DISH.surface + 6], rests(1), ease(t, two, .4));
  return { tip, full, falling, clouds, at };
}

function laboratory(c: Pen, t: number, m: Moments, d: Dunking) {
  const lights = m("spinach", "一九六六年", "In nineteen sixty-six"), { click } = d;
  const { x, y, zoom, near } = view(t, d), { tip, full, falling, clouds } = travels(t, d);
  // From the sac to the bench in one plain dissolve.
  scene(c, ease(t, lights - .2, .6), c => camera(c, x, y, zoom, () => lab(c, t, {
    off: ease(t, click, .13), dark: ease(t, click + .1, .3),
    arm: ease(t, click - .95, .7) * (1 - ease(t, click + .75, .6)),
    near, tip, full, falling, clouds,
  })));
  const year = ease(t, lights + .55, .4) * (1 - ease(t, click - .15, .3));
  say(c, "1966", 484, 92, { size: 54, weight: 650, serif: true, alpha: year });
  const named = 1 - ease(t, d.now - .1, .4);
  tag(c, tr("酸", "Acid"), 133, 450, ease(t, d.acid, .35) * named, mix(C.proton, C.ink, .3), 28);
  tag(c, tr("不酸", "Not acidic"), 414, 450, ease(t, d.other, .35) * named, mix(C.membrane, C.ink, .3), 28);
}

// ---------- the dam filled by hand, and emptied ----------

/** Protons that cross in one run, five turns of the ring, and the ATP that makes. */
const CROSS = 40, MADE = 15;
interface Run {
  from: number;
  to: number;
}
/** How many protons have entered the ring by second `t`: a rush, then slower and slower as the crowd thins. */
const rush = (u: number) => u <= 0 ? 0 : u >= 1 ? 1 : (1 - (1 - u) ** 4.5) * (1 - .55 * Math.exp(-u * 14));
const flow = ({ from, to }: Run, t: number) => CROSS * rush((t - from) / (to - from));
/** The second at which the flow reaches `f`. */
function when({ from, to }: Run, f: number) {
  if (f <= 0) return from + f * .06;
  let a = 0, b = 1;
  for (let i = 0; i < 18; i++) { const u = (a + b) / 2; if (CROSS * rush(u) < f) a = u; else b = u; }
  return lerp(from, to, b);
}

/** Along a bent way, by the share `k` of its length. */
function route(points: Spot[], k: number): Spot {
  const legs = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
  let d = clamp(k) * legs.reduce((a, b) => a + b, 0);
  for (const [i, leg] of legs.entries()) {
    if (d <= leg || i === legs.length - 1) return [lerp(points[i][0], points[i + 1][0], d / leg), lerp(points[i][1], points[i + 1][1], d / leg)];
    d -= leg;
  }
  return points[0];
}
const way = (points: Spot[]) => points.map(([x, y]): Spot => [MILL + x * SIZE, y * SIZE]);
const IN = way(SYNTHASE_ENTRY), OUT = way(SYNTHASE_EXIT);
/** In which order those inside find the way in: the nearer ones mostly first, and the last four never do. */
const ORDER = inside(0).map(([x, y], i) => ({ i, far: Math.hypot(x - IN[0][0], y - IN[0][1]), d: i < 4 ? Infinity : Math.hypot(x - IN[0][0], y - IN[0][1]) * (.45 + .55 * (i * .618 % 1)) })).sort((a, b) => a.d - b.d);

/**
 * Everyone, `t` seconds in. The run may not have begun yet. `enters(i)` is how far each
 * has come through the membrane, out of the acid, and `r` how large they are drawn.
 */
function protons(c: Pen, t: number, run: Run, enters: (i: number) => number, slow: number, r: number) {
  const beyond = outside(t), homes = inside(t).map(([x, y], i): Spot => {
    // Through the roof or the floor, whichever has no machine there.
    const floor = i % 2 && Math.abs(x - MILL) > 95 && Math.abs(x - PUMP) > 70;
    return [x, lerp(floor ? 74 : -HIGH - 74, y, enters(i))];
  });
  ORDER.forEach(({ i, far }, j) => {
    const leaves = when(run, j + .5), begins = Math.max(run.from - .45, leaves - (.4 + far / 420) * slow);
    if (j < CROSS && t > leaves) return;
    const k = j < CROSS ? clamp((t - begins) / (leaves - begins)) : 0;
    const mouth = 1 - Math.min(.5, .13 * slow / (leaves - begins)), e = ease(k, 0, mouth);
    const [x, y] = k < mouth ? [lerp(homes[i][0], IN[0][0], e), lerp(homes[i][1], IN[0][1] - 5, e ** 1.6)] : route(IN, (k - mouth) / (1 - mouth));
    faded(c, 8 * enters(i), () => proton(c, x, y, lerp(r, .023 * SIZE, k)));
  });
  // Seven were already riding on the ring.
  for (let j = 0; j < CROSS; j++) {
    const left = when(run, j + .5), d = (t - left) / slow;
    if (d < 0 || j + .5 > CROSS) continue;
    const k = clamp(d / .15), e = 1 - (1 - clamp((d - .15) / 1.5)) ** 2.6;
    const [x, y] = k < 1 ? route(OUT, k) : clear(lerp(OUT[2][0], beyond[j][0], e), lerp(OUT[2][1], beyond[j][1], e), clamp(4 * e));
    proton(c, x, y, lerp(.023 * SIZE, R, e));
  }
}

/** Where the new ATP gathers, the farthest first: the dark water to the left of the turbine. */
const heap = (k: number, t: number): Spot => {
  const row = Math.floor(k / 4), col = 3 - k % 4;
  // Every one has a place of its own, wide enough that none covers another.
  return [-296 - 82 * col - 12 * (row % 2) + 2 * Math.sin(t * .9 + k * 2), 62 + 45 * row + 2 * Math.sin(t * 1.1 + k)];
};
/** Each new ATP drops from the head and floats away. */
function tokens(c: Pen, t: number, run: Run, slow: number) {
  for (const k of range(MADE)) {
    const d = (t - when(run, (k + 1) * CROSS / MADE - .01)) / slow;
    if (d < 0) continue;
    // One that stops close by gets there sooner, out of the way of the next.
    const [hx, hy] = heap(k, t), e = 1 - (1 - clamp(d / (.2 - hx / 900))) ** 2.6, x = lerp(MILL - .1 * SIZE, hx, e), y = lerp(.66 * SIZE, hy, e) + 26 * Math.sin(Math.PI * e);
    faded(c, ease(d, 0, .18), () => atp(c, x, y, 16 * (.55 + .45 * ease(d, 0, .3))));
  }
}

/** The round window in which we see what the drop goes through: its middle, its radius, and the sac's floor and size in it. */
const LENS = { x: 732, y: 240, r: 205, floor: [732, 260] as Spot, zoom: .46 };
/** Where the sac's floor lies once the window has opened to the whole frame. */
const FLOOR: Spot = [622, 272];
/** The acid as the window shows it, above the sac and below. */
const acid = [crowd(23, 105, { x0: -460, y0: -500, x1: 460, y1: -HIGH - 44 }), crowd(37, 150, { x0: -460, y0: 44, x1: 460, y1: 430 })];

/** The sac in the dark, on a frame of its own whose sac's floor lies at `floor`. */
function darkSac(c: Pen, t: number, d: Dunking, run: Run, floor: Spot, zoom: number, fat: number) {
  const [one, two] = d.hits, soaks = d.many - .3, soaked = d.lift - .15 - soaks;
  const wet = ease(t, one, .5), rinsed = ease(t, two, .85), thin = run.from < t ? flow(run, t) / CROSS : 0;
  const enters = (i: number) => ease(t, soaks + i / 44 * (soaked - .7), .7);
  const turn = flow(run, t) / 8, speed = (flow(run, t + .03) - flow(run, t - .03)) / .06;
  /** How far the new water has come, in the sac's units: it drives the acid off to the right. */
  const front = lerp(-620, 760, rinsed);

  c.drawImage(ground("water"), 0, 0, W, H);
  c.fillStyle = wash(mix(C.ok, C.energy, .3), .1);
  c.fillRect(0, 0, W, H);
  darken(c, 1, "ground");
  if (wet > 0 && rinsed < 1) {
    const at = (x: number) => floor[0] + x * zoom, g = c.createLinearGradient(at(front - 130), 0, at(front + 60), 0);
    g.addColorStop(0, wash(C.proton, 0));
    g.addColorStop(1, wash(C.proton, .3 * wet));
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
  }
  c.save();
  c.translate(...floor);
  c.scale(zoom, zoom);
  sac(c, { t, full: ease(t, soaks + .2, soaked) * (1 - thin), turn, dark: 1, behind: () => glow(c, clamp(speed / 16)) });
  if (wet > 0 && rinsed < 1) acid.forEach((side, j) => side(t).forEach(([x, y], i) => {
    const [px, py] = j ? clear(x, y) : [x, y], swept = clamp((front - px) / 150);
    if (Math.hypot(px, py + 44) > 490) return;
    // Those that the water reaches are carried along a little and gone.
    faded(c, clamp(wet * 2 - i % 9 / 9) * (1 - swept), () => proton(c, px + 70 * swept, py, R * fat));
  }));
  strays(t).forEach(([x, y]) => proton(c, x, y, R * fat));
  protons(c, t, run, enters, 1, R * fat);
  tokens(c, t, run, 1);
  c.restore();
}

function inTheDark(c: Pen, t: number, m: Moments, d: Dunking) {
  const ask = m("darkatp"), light = m("darkatp", "没有光", "No light"), food = m("darkatp", "也没有食物", "no food");
  const can = m("burst"), empty = m("burst", "水坝空了", "the dam was empty"), still = m("burst", "机器也就", "and the machine"), end = m("burst", "只凭膜两边", "The difference across");
  // One run from the first proton to the last: a rush, and then only stragglers while the voice says why it stopped.
  const run: Run = { from: can + .3, to: Math.max(empty + .15, still + .1) };

  // The window follows the drop from dish to dish, and then opens to the whole frame.
  const open = ease(t, d.now - .2, 1.25), born = ease(t, d.seen, .7);
  if (open >= 1) darkSac(c, t, d, run, FLOOR, 1, 1);
  else {
    const [ax, ay] = view(t, d).on(travels(t, d).at), x = lerp(lerp(ax, LENS.x, born), W / 2, open), y = lerp(lerp(ay, LENS.y, born), H / 2, open), r = lerp(LENS.r * born, 600, open), rim = new Path2D();
    rim.arc(x, y, r, 0, TURN);
    // The place it shows is marked, and tied to it.
    const far = Math.hypot(x - ax, y - ay), mark = 27, tie = clamp((far - r - mark) / 20) * (1 - ease(t, d.now - .3, .3)), chalk = "#e6eee9";
    faded(c, tie, () => {
      const [ux, uy] = [(x - ax) / far, (y - ay) / far];
      line(c, `M${ax + ux * mark} ${ay + uy * mark}L${x - ux * r} ${y - uy * r}`, chalk, 2.6);
      c.beginPath();
      c.arc(ax, ay, mark, 0, TURN);
      c.strokeStyle = chalk;
      c.lineWidth = 2.6;
      c.stroke();
    });
    c.save();
    c.clip(rim);
    darkSac(c, t, d, run, [lerp(x + LENS.floor[0] - LENS.x, FLOOR[0], open), lerp(y + LENS.floor[1] - LENS.y, FLOOR[1], open)], lerp(LENS.zoom, 1, open), lerp(1.5, 1, open));
    c.restore();
    line(c, rim, chalk, 4);
  }

  // What each side is like stands on that side.
  const told = 1 - ease(t, ask + .5, .4), orange = mix(C.proton, C.ink, .2), blue = mix(C.membrane, C.ink, .2);
  tag(c, tr("里面质子多", "Many inside"), 620, 175, ease(t, Math.max(d.within, d.now + .75), .35) * told, orange, by(34, 32));
  tag(c, tr("外面质子少", "Few outside"), by(172, 176), 390, ease(t, Math.max(d.beyond, d.now + 1.5), .35) * told, blue, by(34, 32));
  // Neither of the two things that usually keep it running.
  const without = 1 - ease(t, can - .3, .35);
  missing(c, 292, 338, ease(t, light, .4) * without, ease(t, light + .35, .35), "sun");
  missing(c, 292, 426, ease(t, food, .4) * without, ease(t, food + .35, .35), "apple");

  chart(c, t, run, ease(t, can + .1, .4) * (1 - ease(t, end - .3, .35)));
  // Under the choices the night gives way to a page that slides in and out with them.
  const asks = m("darkatp", "这样还能", "Can they still"), page = lerp(W, 640, ease(t, asks, .7) * (1 - ease(t, can - .1, .6)));
  if (page < W - 1) {
    const g = c.createLinearGradient(page, 0, Math.min(W, page + 95), 0);
    g.addColorStop(0, wash(C.paper, 0));
    g.addColorStop(1, C.paper);
    c.fillStyle = g;
    c.fillRect(page, 0, W - page, H);
  }
  tag(c, tr("空了", "Empty"), 480 - 142 + 340, 270 - 93, ease(t, empty + .35, .35) * (1 - ease(t, end - .3, .35)), C.ink, 32);
}

/** Fresh ATP lights the dark, the brighter the faster it comes. */
function glow(c: Pen, k: number) {
  if (k <= .01) return;
  const x = MILL, y = .6 * SIZE, g = c.createRadialGradient(x, y, 20, x, y, 330);
  g.addColorStop(0, wash(C.energy, .95 * k));
  g.addColorStop(.4, wash(C.energy, .42 * k));
  g.addColorStop(1, wash(C.energy, 0));
  c.fillStyle = g;
  c.fillRect(x - 340, y - 340, 680, 680);
}

/** The sun or an apple in chalk, struck out. */
function missing(c: Pen, x: number, y: number, k: number, struck: number, what: "sun" | "apple") {
  faded(c, k * .9, () => {
    c.save();
    c.translate(x, y);
    const chalk = "#d9e2dd";
    if (what === "sun") {
      c.beginPath();
      c.arc(0, 0, 13, 0, TURN);
      c.strokeStyle = chalk;
      c.lineWidth = 3;
      c.stroke();
      for (const i of range(8)) { const a = i * TURN / 8; line(c, `M${20 * Math.cos(a)} ${20 * Math.sin(a)}L${28 * Math.cos(a)} ${28 * Math.sin(a)}`, chalk, 3); }
    } else {
      line(c, "M0-11C-8-18-25-13-24 4C-23 20-10 28 0 22C10 28 23 20 24 4C25-13 8-18 0-11C0-18 2-24 7-28", chalk, 3);
    }
    if (struck > 0) line(c, `M-30 30L${lerp(-30, 30, struck)} ${lerp(30, -30, struck)}`, mix(C.selfish, C.paper, .3), 4.5);
    c.restore();
  });
}

/** ATP against time: it shoots up, then lies flat. */
function chart(c: Pen, t: number, run: Run, shown: number) {
  if (shown <= 0) return;
  const x0 = 672, x1 = 900, y0 = 440, y1 = 372, LONG = 1.75, chalk = "#d9e2dd";
  const at = (u: number): Spot => [lerp(x0, x1 - 8, clamp(u / LONG)), lerp(y0, y1 + 8, rush(u))];
  const bead = clamp((t - run.from) / (run.to - run.from), 0, LONG);
  faded(c, shown, () => {
    c.beginPath();
    c.roundRect(x0 - 26, y1 - 34, x1 - x0 + 40, y0 - y1 + 76, 14);
    c.fillStyle = "#1c2e37e6";
    c.fill();
    const curve = (to: number) => range(61).map(i => { const [x, y] = at(to * i / 60); return `${i ? "L" : "M"}${x} ${y}`; }).join("");
    line(c, `M${x0} ${y1 - 8}V${y0}H${x1}`, wash(chalk, .8), 2.4);
    line(c, curve(bead), mix(C.energy, C.paper, .12), 5);
    const [bx, by] = at(bead);
    c.beginPath();
    c.arc(bx, by, 7.5, 0, TURN);
    c.fillStyle = mix(C.energy, C.paper, .5);
    c.fill();
    pale(c, "ATP", x0 - 14, y1 - 13, { size: 30, align: "left", color: mix(C.energy, C.paper, .35) });
    pale(c, tr("时间", "Time"), x1, y0 + 21, { size: 26, align: "right", color: chalk });
  });
}

// ---------- a battery ----------

/** The piece of membrane, the battery beside it, and the lamp, along one desk. */
const PIECE = { x: 370, y: 236, w: 270, h: 330 }, CELL: Spot = [700, 236], LAMP: Spot = [1054, 164], MAN: Spot = [1318, 206], PRIZE: Spot = [1512, 440];
const above = crowd(3, 24, { x0: -118, y0: -150, x1: 118, y1: -56 }), below = crowd(17, 2, { x0: -80, y0: 80, x1: 80, y1: 130 });

function likeABattery(c: Pen, t: number, m: Moments) {
  const start = m("burst", "只凭膜两边", "The difference across"), is = m("burst", "这层薄薄的膜", "That thin membrane"), named = Math.max(is + .45, m("burst", "就是一节电池", "is a battery") - .7);
  const right = m("burst", "米切尔说对了", "Mitchell was right"), year = m("burst", "一九七八年", "In nineteen seventy-eight"), prize = m("burst", "他拿到了", "he won");
  const on = ease(t, right + .8, .22), pan = ease(t, right - .3, 1.2), eye = lerp(484, 1290, pan);
  const hole = { x: 480 + LAMP[0] - eye, y: LAMP[1], r: 2600 * ease(t, right + .8, .8) * (on > 0 ? 1 : 0) }, night = lerp(1, .2, ease(t, is - .1, .9)) * (1 - ease(t, right + 1.1, .4));
  const world = (paint: () => void) => { c.save(); c.translate(480 - eye, 0); paint(); c.restore(); };

  world(() => c.drawImage(study(), -60, 0, 1860, H));
  darken(c, night, "ground", hole);
  const beside = ease(t, named, .6);
  world(() => {
    // A wire from each end of the battery to the lamp.
    const wires = ease(t, named + .6, .6) * 640;
    c.save();
    c.setLineDash([wires, 2000]);
    if (wires > 1) for (const d of [`M${CELL[0]} ${CELL[1] - 184}C${CELL[0]} 14 ${CELL[0] + 150} 10 ${CELL[0] + 180} 120S${LAMP[0] - 130} 420 ${LAMP[0] - 30} 412`, `M${CELL[0]} ${CELL[1] + 178}C${CELL[0] + 10} 452 ${CELL[0] + 160} 448 ${LAMP[0] - 30} 420`]) {
      line(c, d, C.ink, 7);
      line(c, d, mix(C.selfish, C.ink, .2), 3.6);
    }
    c.restore();
    piece(c, t, ease(t, start, .5), night);
    faded(c, beside, () => c.drawImage(battery(), CELL[0] - 95 + 60 * (1 - beside), CELL[1] - 195, 190, 390));
    c.save();
    c.translate(...LAMP);
    deskLamp(c, on);
    c.restore();
  });
  darken(c, night, "things", hole);
  // Once the lamp has lit the room he is there, in full colour, and then his prize.
  world(() => {
    faded(c, ease(t, right + 1.2, .5), () => {
      c.save();
      c.beginPath();
      c.rect(1100, 0, 700, DESK);
      c.clip();
      c.translate(...MAN);
      c.scale(1.12, 1.12);
      c.drawImage(mitchell(), -165, -100 + 1.2 * Math.sin(t * 1.5), 330, 340);
      c.restore();
    });
    faded(c, ease(t, Math.max(prize - .1, right + 1.8), .5), () => c.drawImage(medal(), PRIZE[0] - 115, PRIZE[1] - 205, 230, 230));
  });
  world(() => {
    faded(c, ease(t, start, .5), () => {
      c.save();
      c.translate(PIECE.x, PIECE.y);
      const upper = new Path2D();
      upper.roundRect(-PIECE.w / 2, -PIECE.h / 2, PIECE.w, PIECE.h / 2 - 43, [26, 26, 0, 0]);
      fill(c, upper, wash(C.proton, .3));
      for (const [x, y] of above(t)) proton(c, x, y, 11);
      for (const [x, y] of below(t)) proton(c, x, y, 11);
      c.restore();
    });
    const edge = PIECE.x - PIECE.w / 2 - 14, words = 1 - ease(t, right - .2, .4);
    // On paper, because the room behind them grows light.
    tag(c, tr("质子多", "Many protons"), edge - by(65, 84), PIECE.y - 100, ease(t, start + .35, .4) * words, mix(C.proton, C.ink, .2), by(30, 22));
    tag(c, tr("质子少", "Few protons"), edge - by(65, 84), PIECE.y + 100, ease(t, start + .8, .4) * words, mix(C.membrane, C.ink, .2), by(30, 22));
    // The key word stands where the battery will be.
    const apart = ease(t, start + 1.1, .4) * (1 - ease(t, is, .35)), x0 = PIECE.x + PIECE.w / 2 + 34;
    faded(c, apart, () => {
      line(c, `M${x0} ${PIECE.y - 104}h14v208h-14M${x0 + 14} ${PIECE.y}h16`, "#e6eee9", 3);
      pale(c, tr("差别", "The difference"), x0 + 46, PIECE.y, { size: by(48, 36), align: "left" });
    });
    // The same two signs on both, at the same heights.
    const signs = ease(t, is + .05, .4) * words;
    if (signs > 0) for (const [y, charge] of [[PIECE.y - 98, proton], [PIECE.y + 118, electron]] as const) {
      const x = PIECE.x + PIECE.w / 2;
      faded(c, signs, () => {
        c.save();
        c.setLineDash([7, 8]);
        c.lineCap = "butt";
        if (beside > .02) line(c, `M${x + 27} ${y}H${lerp(x + 27, CELL[0] - 72, beside)}`, mix(C.ink, "#d9e2dd", night), 4.5);
        c.restore();
        charge(c, x, y, 25);
      });
    }
  });
  const lit = 1 - night;
  say(c, "1978", 890, 82, { size: 58, weight: 650, serif: true, align: "right", alpha: ease(t, Math.max(year, right + 1.8), .5) * Math.max(lit, .01) });
  say(c, tr("诺贝尔奖", "Nobel Prize"), 890, 136, { size: 30, weight: 600, align: "right", color: mix(C.energy, C.ink, .55), alpha: ease(t, prize + .2, .5) * lit });
}

/** A window cut out of the membrane, crowded above and nearly empty below. */
function piece(c: Pen, t: number, k: number, night: number) {
  faded(c, k, () => {
    const { x, y, w, h } = PIECE, frame = new Path2D();
    frame.roundRect(-w / 2, -h / 2, w, h, 26);
    c.save();
    c.translate(x, y);
    c.save();
    c.clip(frame);
    fill(c, frame, mix(mix(C.water, C.membrane, .16), "#5c7683", night));
    membrane(c, { x0: -w, x1: w, y: 0, thick: 86, t });
    c.restore();
    line(c, frame, C.ink, 3);
    c.restore();
  });
}
