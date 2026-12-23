// The whole film in half a minute: one golden speck, one turbine and everything
// between them, knocked about by the same water. Three things shake both ways, each a little
// further one way than the other, until that way comes true. Then the reservoir over the turbine runs low, and someone breathes in.
import { fill, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, camera, clamp, ease, faded, ground, lerp, mix, through, wash } from "../kit";
import { tr } from "../../i18n";
import {
  SYNTHASE_ENTRY, SYNTHASE_EXIT, SYNTHASE_PROTON, PUMP_PROTON, crowd, membrane, proton, pump, pumpGap, pumpSize, riding, synthase, synthaseGap, synthaseSize,
} from "../membrane";
import { endCard } from "../replicators/finale";
import { molecules, water as darkWater } from "../replicators/finale-art";
import { speck } from "./brownian-art";
import { SITE, copier, track, walker } from "./swarm-art";
import { CHEST, air, breather, knocks, pushed, reservoir, stream, storm, strike, turned, way, type Spot } from "./finale-art";

// ---------- places, in the units of the wide view ----------

const SPECK: Spot = [392, 92], GRAIN = 27;
const BUBBLE: Spot = [154, 344], ROUND = 92;
const NEST: Spot = [406, 352];
const THICK = 50, LEVEL = 304, TURBINE = 745, SIZE = synthaseSize(THICK), PUMPS = [905, 1015];
/** The reservoir's height when it is full, above the membrane. */
const DEPTH = 142;

/** What the shot's phrases time. */
function clock(m: Moments) {
  const breath = m("finale", "你刚刚吸进去", "The breath you"), helping = m("finale", "正在帮忙", "is helping");
  return {
    start: m("finale"), turbine: m("finale", "到这台涡轮", "to this turbine"), just: m("finale", "只是有些结果", "It's just that"),
    wall: m("finale", "墙合上", "walls close"), helpers: m("finale", "帮手留下", "helpers survive"), machine: m("finale", "机器转起来", "machines turn"),
    dam: m("finale", "谁在给这座水坝", "who keeps filling"), breath, helping,
    dive: Math.max(m("finale", "下一集", "Next time") + .5, helping + 1.9), end: m("end"),
  };
}
type Clock = ReturnType<typeof clock>;

export function paint(c: Pen, t: number, m: Moments) {
  const k = clock(m);
  if (t >= k.end) {
    endCard(c, t, k.end, m.end("end"), tr("膜上的电池", "The Membrane Battery"), () => night(c, t), tr("谁在给这座水坝蓄水？", "Who keeps filling the dam?"));
    return;
  }
  const dive = ease(t, k.dive, 1.5), lens = ease(t, k.breath - .2, 1.4) * (1 - dive);
  if (t < k.breath - .2) world(c, t, k, view(t, k));
  else if (dive < 1) {
    inside(c, t, k);
    // The lens is the frame we were looking through. It draws back, and later takes us in again.
    const x = lerp(W / 2, 735, lens), y = lerp(H / 2, 258, lens), r = lerp(620, 192, lens);
    const rim = new Path2D();
    rim.arc(x, y, r, 0, 7);
    c.save();
    c.clip(rim);
    c.translate(x - W / 2, y - H / 2);
    world(c, t, k, [lerp(RESERVOIR[0], 812, lens), lerp(RESERVOIR[1], 272, lens) - 70 * dive, lerp(RESERVOIR[2], 1.12, lens)]);
    c.restore();
    line(c, rim, C.paper, 9);
    line(c, rim, C.ink, 2.6);
  }
  faded(c, ease(dive, .25, .75), () => {
    darkWater(c, t);
    molecules(c, t);
    night(c, t);
  });
}

// ---------- the camera ----------

type View = [x: number, y: number, zoom: number];
const RESERVOIR: View = [848, 266, 1.8];
function view(t: number, k: Clock): View {
  const stops: [number, View][] = [
    [k.start - .5, [SPECK[0], SPECK[1], 3.4]], [k.turbine - 1.2, [SPECK[0], SPECK[1], 3.6]], [k.turbine + 1.2, [TURBINE - 4, 366, 2]], [k.just - .3, [TURBINE - 4, 366, 2.08]],
    [k.just + 1.2, [W / 2, 292, 1.03]], [k.dam - .7, [W / 2, 296, 1.05]], [k.dam + .7, RESERVOIR],
  ];
  return [0, 1, 2].map(i => through(t, ...stops.map(([at, v]): [number, number] => [at, v[i]]))) as View;
}

// ---------- the soup ----------

function world(c: Pen, t: number, k: Clock, [x, y, zoom]: View) {
  const wide = ease(t, k.just - .2, 1.4);
  c.drawImage(ground("water"), -168 - (x - W / 2) * zoom * .15, -94 - (y - H / 2) * zoom * .15, W * 1.35, H * 1.35);
  camera(c, x, y, zoom, () => {
    // The storm never stops, but steps back while something else is pointed out.
    faded(c, lerp(.9, .34, wide), () => storm(c, t, x - W / 2 / zoom, y - H / 2 / zoom, x + W / 2 / zoom, y + H / 2 / zoom));
    machines(c, t, k);
    if (t > k.dam + 1.2) return;
    golden(c, t);
    if (wide <= 0) return;
    cargo(c, t, k);
    bubble(c, t, k);
    nest(c, t, k);
  });
}

function golden(c: Pen, t: number) {
  const list = knocks(1, t, 9), [dx, dy] = pushed(list, 5.5), x = SPECK[0] + dx, y = SPECK[1] + dy;
  for (const q of list) strike(c, q, x + Math.cos(q.a) * GRAIN, y + Math.sin(q.a) * GRAIN, q.a);
  speck(c, x, y, GRAIN, turned(knocks(2, t, 5), .12));
}

/** The motor with its bag, on its way along the track all the while. */
const ROAD = { x: -30, y: 190, sites: 16, size: .6 };
function cargo(c: Pen, t: number, k: Clock) {
  const list = knocks(7, t, 5), [dx, dy] = pushed(list, 1.4), done = 4.4 + 9 * clamp((t - k.just) / (k.dam + 1.2 - k.just)), bag: Spot = [ROAD.x + ROAD.size * (done + .5) * SITE + dx, ROAD.y - ROAD.size * 170 + dy];
  c.save();
  c.translate(ROAD.x, ROAD.y);
  c.scale(ROAD.size, ROAD.size);
  track(c, ROAD.sites);
  c.translate(dx, 0);
  walker(c, done, t);
  c.restore();
  for (const q of list) if (Math.sin(q.a) < .3) strike(c, q, bag[0] + 47 * Math.cos(q.a), bag[1] + 47 * Math.sin(q.a), q.a, 7);
}

// ---------- the odds ----------

/** Something shaken one way and the other from `from` on, but always a little further one way: up to 1, and only to −.45. It stops at `to`, once that way has come true. */
function tipping(t: number, id: number, from: number, to: number) {
  const v = Math.sin(5.1 * t + 2.1 * id) + .55 * Math.sin(8.3 * t + 4.7 * id), k = ease(t, from, .7) * (1 - ease(t, to - .3, .5));
  return k * (v > 0 ? v / 1.55 : .45 * v / 1.55);
}
/** All the while it creeps the likelier way, from 0 to 1. */
const creeping = (t: number, from: number, to: number) => clamp((t - from) / (to - from));

// ---------- what came of it ----------

/** The sheet's free edges find each other. */
function bubble(c: Pen, t: number, k: Clock) {
  const shut = ease(t, k.wall - .25, 1), part = lerp(.75 + .09 * tipping(t, 1, k.just + .7, k.wall) + .06 * creeping(t, k.just + .7, k.wall), 1, shut), long = 2 * Math.PI * ROUND, thick = 24, n = Math.round(long / thick / .185), length = n * thick * .185;
  const r = length / part / 2 / Math.PI, list = knocks(3, t), [dx, dy] = pushed(list, 3.4);
  const x = BUBBLE[0] + dx, y = BUBBLE[1] + dy + (r - ROUND) * .4;
  // The gap is at the top.
  const along = (s: number) => {
    const a = Math.PI / 2 + (s / length - .5) * 2 * Math.PI * part, nx = Math.cos(a), ny = Math.sin(a);
    const q = r + (1 - shut) * 7 * Math.sin(2 * a + 2.3 * t) + 1.8 * Math.sin(3 * a - 3.1 * t) * Math.sin(Math.PI * s / length);
    return { x: x + nx * q, y: y + ny * q, nx, ny };
  };
  const room = new Path2D();
  for (let i = 0; i <= 90; i++) {
    const p = along(length * i / 90);
    room.lineTo(p.x, p.y);
  }
  faded(c, .7 * ease(shut, .7, .3), () => fill(c, room, mix(C.water, C.paper, .5)));
  membrane(c, { x0: 0, x1: length, thick, t, along });
  for (const q of list) if (Math.abs(q.a - 1.5 * Math.PI) > .9) strike(c, q, x + Math.cos(q.a) * (r + thick / 2), y + Math.sin(q.a) * (r + thick / 2), q.a, 7);
}

const SEATS: Spot[] = [[-59, -54], [57, -60], [-55, 60], [61, 54]], HOLD = 49;
/** Two bubbles rich in helpers and two rich in riders. The first two divide, and the others are crowded out. */
function nest(c: Pen, t: number, k: Clock) {
  const bag = (seat: Spot, id: number, size: number, helpers: number, born: number) => {
    if (size <= .02) return;
    const list = knocks(id, t, 4), [dx, dy] = pushed(list, 2.4), x = NEST[0] + seat[0] + dx, y = NEST[1] + seat[1] + dy, r = HOLD * size, thick = 11 * size;
    const room = new Path2D();
    room.arc(x, y, r, 0, 7);
    fill(c, room, mix(C.water, C.paper, .6));
    membrane(c, { x0: 0, x1: 2 * Math.PI * r, thick, t, along: s => ({ x: x + r * Math.cos(s / r), y: y + r * Math.sin(s / r), nx: Math.cos(s / r), ny: Math.sin(s / r) }) });
    for (let i = 0; i < 5; i++) {
      const a = i * 2 * Math.PI / 4 + id, d = i === 4 ? 0 : 27 * size, [jx, jy] = pushed(knocks(id * 10 + i, t, 5), 1.6);
      copier(c, i >= 5 - helpers, x + d * Math.cos(a) + jx, y + d * Math.sin(a) + jy, 11.5 * size, (.2 * i + .25 * (t - k.start) + born) % 1);
    }
    for (const q of list) strike(c, q, x + Math.cos(q.a) * (r + thick / 2), y + Math.sin(q.a) * (r + thick / 2), q.a, 6);
  };
  // Before that, those rich in helpers swell a little more often than they shrink, and the others the other way round.
  const tip = (id: number) => .1 * tipping(t, id, k.just + .7, k.helpers), gain = .07 * creeping(t, k.just + .7, k.helpers);
  const out = ease(t, k.helpers - .5, .7), split = ease(t, k.helpers - .1, 1);
  for (const [i, id] of [[1, 41], [2, 42]]) faded(c, 1 - out ** 2, () => bag(SEATS[i], id, (1 - 1.4 * gain - tip(id)) * (1 - .55 * out), 1, .4));
  if (split > 0) for (const [from, to, id] of [[0, 1, 43], [3, 2, 44]]) {
    bag([lerp(SEATS[from][0], SEATS[to][0], split), lerp(SEATS[from][1], SEATS[to][1], split)], id, lerp(.72, 1, split), 4, .1);
  }
  for (const [i, id] of [[0, 45], [3, 46]]) bag(SEATS[i], id, (1 + gain * (1 - split) + tip(id)) * (1 - .12 * Math.sin(Math.PI * split)), 4, 0);
}

// ---------- the turbine and its reservoir ----------

const LEFT = 580, BEND = 70, UP = 260, FLAT = UP + BEND * Math.PI / 2;
/** The wall of a large cell: up from below the picture, round a corner and away to the right. The inside is under it. */
function cellWall(s: number) {
  if (s < UP) return { x: LEFT, y: LEVEL + BEND + UP - s, nx: -1, ny: 0 };
  if (s > FLAT) return { x: LEFT + BEND + s - FLAT, y: LEVEL, nx: 0, ny: -1 };
  const a = Math.PI + (s - UP) / BEND;
  return { x: LEFT + BEND + BEND * Math.cos(a), y: LEVEL + BEND + BEND * Math.sin(a), nx: Math.cos(a), ny: Math.sin(a) };
}
const onWall = ([a, b]: [number, number]): [number, number] => [a - LEFT - BEND + FLAT, b - LEFT - BEND + FLAT];
const GAPS = [onWall(synthaseGap(TURBINE, THICK)), ...PUMPS.map(x => onWall(pumpGap(x, THICK)))];

const CROWD = 92, UNITS = 100;
/** Places as fractions of the reservoir, in hundredths. */
const drifting = crowd(23, CROWD, { x0: 0, y0: 0, x1: 520, y1: UNITS });
const SPIN = .42;

function machines(c: Pen, t: number, k: Clock) {
  const list = knocks(5, t, 11), since = Math.max(0, t - k.machine + .15);
  // Pushed one way and the other, until protons take the pushes one way only.
  const run = SPIN * since ** 2 / (since + .5), turn = .028 * turned(list, 1) + .11 * tipping(t, 3, k.just + .7, k.machine) + .1 * creeping(t, k.just + .7, k.machine) + run;
  const level = through(t, [k.machine, 1], [k.dam + 1.1, .5], [k.helping, .4], [k.helping + 1.7, .86]);
  const top = LEVEL - THICK / 2 - 8, high = DEPTH * level;

  c.drawImage(reservoir(), 596, top - high - 14, 640, high + 26);
  const marked = ease(t, k.dam + .2, .5);
  faded(c, marked, () => {
    c.setLineDash([9, 8]);
    line(c, `M640 ${top - DEPTH - 6}H1200`, mix(C.proton, C.ink, .35), 2);
  });

  const r = SYNTHASE_PROTON * SIZE;
  drifting(t * 1.5).forEach(([x, y], i) => {
    const here = clamp(CROWD * level - i);
    if (here > 0) faded(c, here, () => proton(c, 654 + x, top - 4 - y / UNITS * (high - 6), r));
  });

  membrane(c, { x0: 0, x1: FLAT + 620, thick: THICK, t, along: cellWall, gaps: GAPS });
  synthase(c, TURBINE, LEVEL, SIZE, { turn, load: riding(turn) });
  // One comes in and one goes out for every slot that passes the two ways.
  const slot = turn * 8 + .5, p = slot - Math.floor(slot);
  if (run > .02) {
    const path = (way: readonly (readonly [number, number])[], u: number, alpha: number) => {
      const at = u * (way.length - 1), i = Math.min(way.length - 2, Math.floor(at)), [a, b] = [way[i], way[i + 1]];
      faded(c, alpha, () => proton(c, TURBINE + SIZE * lerp(a[0], b[0], at - i), LEVEL + SIZE * lerp(a[1], b[1], at - i), r));
    };
    path([[-.27, -.34], ...SYNTHASE_ENTRY], p, clamp(5 * p));
    path([...SYNTHASE_EXIT, [-.25, .36], [-.2, .5]], p, clamp(4 * (1 - p)));
  }
  PUMPS.forEach((x, i) => pumping(c, x, t, k, .5 * i));

  if (t < k.dam) for (const q of list) {
    // Every push on the ring turns it a little; those on the head and the wall are just as frequent.
    const lean = Math.cos(q.a);
    strike(c, q, TURBINE + 20 * lean, LEVEL - .165 * SIZE, -Math.PI / 2 + .8 * lean, 11);
  }
  if (t < k.dam) for (const q of knocks(6, t, 11)) strike(c, q, TURBINE + 52 * Math.cos(q.a), LEVEL + .59 * SIZE + 46 * Math.sin(q.a), q.a, 11);
}

/** A pump stands idle until the breath arrives, then lifts one proton after another. */
function pumping(c: Pen, x: number, t: number, k: Clock, late: number) {
  const size = pumpSize(THICK), beat = (t - k.helping + .1) * 1.25 - late, u = beat > 0 ? beat % 1 : 0;
  const inner = beat > 0 ? ease(u, 0, .16) * (1 - ease(u, .34, .14)) : 0, outer = beat > 0 ? ease(u, .5, .14) * (1 - ease(u, .84, .14)) : 0;
  pump(c, x, LEVEL, size, { inner, outer });
  if (beat <= 0) return;
  const y = through(u, [.08, .85], [.34, 0], [.56, 0], [.92, -.95]);
  faded(c, clamp(u * 9) * clamp((1 - u) * 9), () => proton(c, x, LEVEL + y * size, PUMP_PROTON * size));
}

// ---------- the breath ----------

function inside(c: Pen, t: number, k: Clock) {
  const front = clamp((t - k.breath - .45) / (k.helping - .2 - k.breath)), full = ease(t, k.breath + .3, k.helping + 1.2 - k.breath);
  c.drawImage(ground(), 0, 0, W, H);
  breather(c, full);
  // The lens looks at something inside the chest.
  const on = ease(t, k.breath + .5, .7);
  const [x, y] = CHEST, lx = 735, ly = 258, r = 192, away = Math.hypot(lx - x, ly - y), a = Math.atan2(ly - y, lx - x), b = Math.acos((r - 9) / away);
  const cone = new Path2D(), edges = new Path2D();
  for (const s of [-1, 1]) {
    const end: Spot = [lx - Math.cos(a - s * b) * r, ly - Math.sin(a - s * b) * r], from: Spot = [x - 9 * Math.cos(a - s * b), y - 9 * Math.sin(a - s * b)];
    edges.moveTo(...from);
    edges.lineTo(...end);
    if (s < 0) cone.moveTo(...from), cone.lineTo(...end);
    else cone.lineTo(...end), cone.lineTo(...from);
  }
  cone.closePath();
  air(c, t, front * 1.35);
  faded(c, on, () => {
    fill(c, cone, wash(C.membrane, .13));
    line(c, edges, wash(C.ink, .7), 1.8);
    c.beginPath();
    c.arc(x, y, 9, 0, 7);
    c.fillStyle = C.paper;
    c.fill();
    c.lineWidth = 2.4;
    c.strokeStyle = C.ink;
    c.stroke();
  });
  stream(c, t * .9, ONWARD, clamp((front - .74) / .26));
}
const ONWARD = way([CHEST[0] + 12, CHEST[1] - 4], [552, 318], 61, 3);

// ---------- the dark, before the next film ----------

const slow = crowd(5, 17, { x0: 20, y0: 176, x1: W - 20, y1: 384 });
/** The reservoir at rest: a few protons over a membrane in the dark. */
function night(c: Pen, t: number) {
  faded(c, .5, () => {
    membrane(c, { x0: -20, x1: W + 20, y: 511, thick: 46, t: t * .5 });
    fill(c, `M0 480H${W}V${H}H0Z`, wash(C.ink, .45));
  });
  slow(t * .32).forEach(([x, y], i) => faded(c, .5 + .3 * (i % 3) / 2, () => proton(c, x, y, 8 + 2.5 * (i % 3))));
}
