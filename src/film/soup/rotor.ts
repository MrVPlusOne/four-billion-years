// Random jitter turned into rotation. The turbine's ring is looked down on: an
// empty slot keeps it from turning, one proton is followed round, two dozen rings
// show what makes the difference, and the ATP it makes goes to the motor that waited.
import { crowd, atp, membrane, proton, riding, slotAt, synthase, synthaseGap, synthaseSize, SYNTHASE_ENTRY, SYNTHASE_EXIT, SYNTHASE_PROTON } from "../membrane";
import { attempt } from "../../sims/turbine-model";
import { brushRandom, dot, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, camera, clamp, during, ease, faded, ground, lerp, mix, say, through } from "../kit";
import { lang, tr } from "../../i18n";
import { ANKLE, ENTRY, HUB, POCKET, SIDE, STRIDE, TURN, along, arc, heads, overTheTop, pool, stranger, track, walker, water, ways, type Point } from "./rotor-art";
import { COVER, UMBER, WELL, at, bump, dusk, oilEdge, section, shrink, type Eye } from "./rotor-depth";
import { FIRST, table, type Trial } from "./rotor-trials";

export function paint(c: Pen, t: number, m: Moments) {
  if (t < m("equal")) return above(c, t, m);
  if (t < m("atp")) return trials(c, t, m);
  const k = ease(t, m("atp"), .7);
  if (k < 1) trials(c, t, m);
  dissolve(c, k, c => synthesis(c, t, m));
}

let sheet: HTMLCanvasElement | undefined;
/** Fade in a finished picture, so that nothing in it shows through anything else in it. */
function dissolve(c: Pen, alpha: number, paint: (c: Pen) => void) {
  if (alpha <= .002) return;
  if (alpha >= 1) return paint(c);
  sheet ??= document.createElement("canvas");
  sheet.width = c.canvas.width;
  sheet.height = c.canvas.height;
  const layer = sheet.getContext("2d")!;
  layer.setTransform(c.getTransform());
  layer.lineCap = layer.lineJoin = "round";
  paint(layer);
  c.save();
  c.resetTransform();
  c.globalAlpha *= alpha;
  c.drawImage(sheet, 0, 0);
  c.restore();
}

/** A size, a place or a list that differs between the two languages. */
const per = <T>(zh: T, en: T) => lang() === "zh" ? zh : en;
const mod8 = (i: number) => (i % 8 + 8) % 8;
/** Luck that belongs to one numbered thing. */
const chance = (n: number) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};

// ---------- the storm ----------

const HITS = 9;
/** Hit number `i`: when it lands, which way it pushes, and where on the ring. */
const strike = (i: number) => ({ at: (i + .8 * chance(i)) / HITS, push: chance(i + .3) < .5 ? -1 : 1, where: chance(i + .6) * TURN, far: .2 + .05 * chance(i + .9) });
/** How far the last few hits have knocked the ring, in eighths of a turn. */
function jitter(t: number) {
  let sum = 0;
  for (let i = Math.floor(t * HITS) - 16; i <= t * HITS; i++) {
    const { at, push } = strike(i), age = t - at;
    if (age > 0) sum += push * .085 * Math.exp(-age / .34) * (1 - Math.exp(-age / .035));
  }
  return .3 * Math.tanh(sum / .3);
}
/** Each molecule comes in the way it will push, and springs back. */
function storm(c: Pen, t: number, alpha: number, side: boolean) {
  for (let i = Math.floor((t - .5) * HITS) - 1; i <= (t + .5) * HITS; i++) {
    const { at, push, where, far } = strike(i), age = t - at;
    if (Math.abs(age) > .45) continue;
    const x = side ? (chance(i + .2) - .5) * .24 * SIDE : HUB.size * far * Math.cos(where), y = side ? (chance(i + .7) - .5) * .22 * SIDE : HUB.size * far * Math.sin(where);
    const way = side ? Math.PI * Number(push > 0) + chance(i + .4) - .5 : where + push * TURN / 4;
    const off = age < 0 ? way : way + push * (2.4 + .9 * chance(i + .5)), speed = side ? 330 : 200, go = speed * (age < 0 ? age : .7 * age);
    const px = HUB.x + x + go * Math.cos(off), py = HUB.y + y + go * Math.sin(off);
    faded(c, alpha * clamp((.45 - Math.abs(age)) * 5), () => water(c, px, py, 17, 5 * chance(i + .1) + 4 * age));
  }
}

// ---------- the ring's one path ----------
// Whole numbers are stops, as in the model: 3n both slots at the openings are
// empty, 3n + 1 the outer one has a proton, 3n + 2 the ring has turned an eighth,
// 3n + 3 the proton at the inner opening has gone.

/** Exchanges completed by one real run of the model with seven of eight protons outside. Protons that only look in are left out. */
const exchanges = (() => {
  const random = brushRandom(39), list: number[] = [];
  for (let i = 0; i < 9; i++) random();
  for (let stop = 0, at = 0; list.length < 60;) {
    stop = attempt(stop, 7, Math.floor(random() * 8));
    if (stop % 3 || stop === at) continue;
    list.push((stop - at) / 3);
    at = stop;
  }
  return list;
})();

const RIDE = 21;
/** At rest slots 3 and 4 stand at the two openings, half an eighth to either side of the far left. */
const REST = .5;
function plan(m: Moments) {
  const land = m("ratchet", "落进槽里", "happens to land") + .3;
  const cancel = Math.max(land + .5, m("ratchet", "正负抵消", "The charges cancel"));
  const turn = Math.max(cancel + .8, m("ratchet", "就能转进油里了", "can turn into the oil"));
  const ride = Math.max(turn + 1.1, m("ratchet", "质子只好坐在", "The proton rides"));
  const leave = Math.max(ride + 2.6, m("ratchet", "掉到里面", "other opening, on") - .2);
  const empty = m("ratchet", "槽一空", "The empty slot");
  const back = m("ratchet", "就很难再退回油里", "easily slip back");
  const more = m("ratchet", "里面也会撞进", "Protons land from");
  return { approach: m("ratchet") - .5, land, cancel, turn, ride, leave, empty, back, more, run: more + .9 };
}
type Plan = ReturnType<typeof plan>;

/** Which stop the ring is at, between stops while something moves, and how many eighths it has turned. */
function motion(t: number, p: Plan): { stop: number; turned: number } {
  const jerky = (stop: number) => ({ stop, turned: Math.floor(stop / 3) + clamp(stop - 3 * Math.floor(stop / 3) - 1) });
  if (t < p.turn) return jerky(Number(t >= p.land));
  if (t < p.ride) return jerky(through(t, [p.turn, 1], [lerp(p.turn, p.ride, .85), 2], [p.ride, 3]));
  const last = p.leave - .1;
  if (t < last) {
    // The first proton's long ride is one even turn, so that the eye can stay with it.
    const k = (t - p.ride) / (last - p.ride), turned = 1 + 6 * lerp(k, k * k * (3 - 2 * k), .6), n = Math.floor(turned), f = turned - n;
    return { stop: Math.min(20, 3 * n + (f < .25 ? 4 * f : f < .75 ? 2 * f + .5 : 4 * f - 1)), turned };
  }
  if (t < p.run) return { stop: through(t, [last, 20], [p.leave + .15, RIDE]), turned: 7 };
  // A time-lapse: from one exchange a second to three.
  const x = t - p.run, over = 5, a = 1.15, b = 3.1, done = x < over ? a * x + (b - a) * x * x / (2 * over) : (a + b) / 2 * over + b * (x - over);
  const n = Math.floor(done);
  let stop = RIDE;
  for (let i = 0; i < n; i++) stop += 3 * exchanges[i];
  return jerky(stop + (exchanges[n] > 0 ? exchange(done - n) : exchange(1 - done + n) - 3));
}
/** From one stop with both slots empty to the next: a proton lands, the ring turns, another leaves. */
function exchange(k: number) {
  const n = Math.floor(k), f = k - n;
  return 3 * n + through(f, [0, 0], [.36, 1], [.42, 1], [.76, 2], [1, 3]);
}

/** Swings that the voice points at, in eighths of a turn. They end where the empty slot meets the oil. */
function swings(t: number, m: Moments, p: Plan) {
  const oil = m("rotor", "进不了油", "so it can't enter"), way = m("rotor", "以环晃过来", "ring jitters one way"), other = m("rotor", "又晃回去", "then the other");
  const list: [at: number, to: number][] = [[oil + .35, .44], [oil + 1.2, .42], [way + .55, .44], [other + .5, -.44], [p.back + .35, -.44], [p.back + 1.2, -.42]];
  const bumps: [side: -1 | 1, k: number][] = [];
  let push = 0, first = 0, second = 0;
  for (const [at, to] of list) {
    const k = through(t, [at - .28, 0], [at, 1], [at + .1, 1], [at + .5, 0]);
    push += to * k;
    bumps.push([to > 0 ? -1 : 1, (t - at + .04) / .55]);
    const touch = clamp((k - .75) / .2);
    if (to > 0) first = Math.max(first, touch);
    else second = Math.max(second, touch);
  }
  return { push, first, second, bumps, held: clamp((Math.abs(push)) * 4) };
}

// ---------- looking down on the ring ----------

/** Six at home in the outer basin, far enough apart never to cover each other, and one down the well. */
const HOMES: Point[] = [[248, 146], [296, 138], [345, 145], [262, 194], [312, 199], [360, 193]];
/** Like charges keep apart: they move over for a guest who comes through. */
function milling(t: number, guests: Point[]) {
  const spots = HOMES.map(([hx, hy], i): Point => {
    const x = hx + 5 * Math.sin((1.3 + .5 * chance(i)) * t + i * 2) + 2 * Math.sin(5.3 * t + i), y = hy + 4 * Math.cos((1.6 - .5 * chance(i + .4)) * t + i * 3) + 2 * Math.sin(6.1 * t + 2 * i);
    return [x, y];
  });
  for (let pass = 0; pass < 10; pass++) spots.forEach((a, i) => {
    for (let j = 0; j < i; j++) {
      const [ax, ay] = a, b = spots[j];
      [a[0], a[1]] = apart(a, b, .5);
      [b[0], b[1]] = apart(b, [ax, ay], .5);
    }
    for (const guest of guests) [a[0], a[1]] = apart(a, guest, 1, 44);
    // The basin is round at its far end.
    a[1] = clamp(a[1], 134, 201);
    a[0] = clamp(a[0], 238 + .6 * Math.max(0, Math.abs(a[1] - 167) - 8), 400);
  });
  return spots;
}
/** The first, moved so that the two don't touch: all the way, or its `share` of it. */
function apart([x, y]: Point, [ox, oy]: Point, share: number, room = 39.5): Point {
  const away = Math.hypot(x - ox, y - oy) || 1, push = share * Math.max(0, room - away) / away;
  return [x + (x - ox) * push, y + (y - oy) * push];
}
const inside = crowd(8, 1, { x0: WELL.x - 50, y0: WELL.y - 12, x1: WELL.x - 30, y1: WELL.y + 14 });
/** Proton radius where it isn't in a slot, the depth of those in the basin, and of the one that is down the well. */
const R = 18.5, SWIM = 12, DOWN = 118;
/** From an opening to where the oil begins, in eighths of a turn. */
const SHORE = COVER / TURN * 8 - .5 + .12;
const WHOLE: Eye = { x: W / 2, y: H / 2, zoom: 1 };

const loaded = (stop: number) => {
  const n = Math.floor(stop / 3), phase = stop - 3 * n;
  return Array.from({ length: 8 }, (_, i) => i === mod8(4 - n) ? Number(phase >= 1) : i === mod8(3 - n) ? 0 : i === mod8(2 - n) ? Number(phase <= 2) : 1);
};
const turnOf = (t: number, m: Moments, p: Plan) => {
  const swing = swings(t, m, p), calm = during(t, p.land, p.leave, .4);
  return (REST + motion(t, p).turned + jitter(t) * (1 - swing.held) * (1 - .7 * calm) + swing.push) / 8;
};

/** Everything about the ring cut across and seen from above. `cut` is how far the membrane's top has gone. */
function scene(c: Pen, t: number, m: Moments, p: Plan, eye: Eye = WHOLE, cut = 1) {
  const { stop } = motion(t, p), swing = swings(t, m, p), turn = turnOf(t, m, p), load = loaded(stop);
  // The first proton lands beside the minus, and then the two become one.
  const met = ease(t, p.cancel + .1, .5);
  if (t < p.turn) load[4] = Number(met >= 1);
  // While one proton is followed, the others keep back.
  const solo = during(t, p.approach + .2, p.empty, .6);
  const { trail, mark } = follow(t, p, stop);
  // In the time-lapse a minus makes way for the proton that comes or goes over it.
  const n = Math.floor(stop / 3), phase = stop - 3 * n, sealed = Array<number>(8).fill(0);
  if (t >= p.run) {
    sealed[mod8(4 - n)] = clamp((phase - .25) / .2);
    sealed[mod8(2 - n)] = 1 - clamp((phase - 2.75) / .2);
  } else sealed[4] = t < p.turn ? met : t < p.leave - .1 ? 0 : 1 - ease(t, p.leave + .1, .35);
  // Where those who come in cross the basin, as the eye sees it.
  const seen = ([x, y]: Point, k: number): Point => {
    const s = shrink(eye, height("in", k)) / shrink(eye, SWIM);
    return [eye.x + (x - eye.x) * s, eye.y + (y - eye.y) * s];
  };
  const guests = t < p.turn ? [seen(marked(t, p, turn), met || nearing(t, p))] : t < p.run ? [] : [-1, 0, 1].map(i => stop - 3 * (n + i)).filter(u => u > -1.2 && u < 1)
    .map(u => u < 0 ? (u + 2) / 4 : lerp(.5, 1, u)).map(k => seen(along(ways.in, k), k));
  section(c, t, {
    eye, cut,
    wheel: { turn, load, charge: load.map((_, i) => i === 4 && t < p.empty ? Math.max(1 - ease(t, p.cancel + .45, .7), t > p.ride ? ease(t, p.leave - .5, .4) : 0) : 1 - cut), veil: load.map((_, i) => i === 4 ? 0 : .42 * solo), sealed },
    press: [{ ...oilEdge(-1), k: swing.first }, { ...oilEdge(1), k: swing.second }],
    // Down through the outer heads.
    sheet: () => faded(c, 1 - clamp((cut - .25) / .65), () => {
      const s = 1 + 2.4 * cut;
      c.translate(HUB.x * (1 - s), HUB.y * (1 - s));
      c.scale(s, s);
      heads(c, t, Math.PI / 2, H);
    }),
    outside: () => {
      if (trail > 0) faded(c, trail, () => arc(c, HUB.x, HUB.y, .522 * HUB.size, ENTRY + SHORE, Math.max(ENTRY + SHORE, Math.min(ENTRY + 7 - SHORE, ENTRY + turn * 8 - REST)), C.proton, 7, false));
      at(c, eye, SWIM, () => milling(t, guests).forEach(([x, y]) => faded(c, 1 - .6 * solo, () => proton(c, x, y, R))));
    },
    inside: () => {
      at(c, eye, DOWN, () => inside(t).forEach(([x, y]) => proton(c, x, y, R)));
      traffic(c, t, m, p, eye, stop, met, 1 - solo, true);
    },
  });
  if (cut > .5) traffic(c, t, m, p, eye, stop, met, 1 - solo, false);
  for (const [side, k] of swing.bumps) bump(c, side, k);
  const bare = clamp((t - m("ratchet", "又带了负电", "negative again")) / .8);
  if (bare > 0 && bare < 1) faded(c, 1 - bare, () => circle(c, ...slotAt(HUB.x, HUB.y, HUB.size, 4, turn), 33 + 26 * bare, C.paper, 5));
  if (mark > 0) {
    const [x, y] = marked(t, p, turn), flash = clamp((t - p.cancel - .35) / .7);
    faded(c, mark, () => circle(c, x, y, 31, C.paper, 4));
    if (flash > 0 && flash < 1) faded(c, 1 - flash, () => circle(c, x, y, 31 + 40 * flash, C.paper, 5));
  }
  faded(c, cut, () => dusk(c, eye));
}

function circle(c: Pen, x: number, y: number, r: number, ink: string, width: number) {
  c.beginPath();
  c.arc(x, y, r, 0, TURN);
  c.strokeStyle = ink;
  c.lineWidth = width;
  c.stroke();
}

/** The ring round the proton that is followed, and the way it has come. */
function follow(t: number, p: Plan, stop: number) {
  return { mark: during(t, p.land - .9, p.leave + .1, .4), trail: stop > 1 ? ease(t, p.turn + .2, .4) * (1 - ease(t, p.leave + .1, .7)) : 0 };
}
/** How far the first proton has fallen on its way in, from its slot. */
const leaving = (t: number, p: Plan) => .5 * ease(t, p.leave - .1, .5) + .5 * ease(t, p.leave + .3, .9);
function marked(t: number, p: Plan, turn: number): Point {
  const slot = slotAt(HUB.x, HUB.y, HUB.size, 4, turn), met = ease(t, p.cancel + .1, .5);
  if (met < 1) return arriving(t, p).map((v, i) => lerp(v, slot[i], met)) as Point;
  return t > p.leave - .1 ? along(ways.out, leaving(t, p)) : slot;
}
/** Where the first proton touches the slot's edge, before their charges cancel. */
const BESIDE = .74;
function arriving(t: number, p: Plan): Point {
  const k = clamp((t - p.approach) / (p.land - p.approach)), stir = 1 - k;
  const [x, y] = along(ways.in, lerp(k < .5 ? .3 * k / .5 : lerp(.3, BESIDE, ((k - .5) / .5) ** 1.3), 1, ease(t, p.cancel + .1, .5)));
  return [x + stir * (17 * Math.sin(5.2 * t) + 9 * Math.sin(9.1 * t + 1)), y + stir * (11 * Math.sin(6.3 * t + 2) + 5 * Math.sin(11 * t))];
}

/** One on its way, `k` of the way there: near us while it is still outside, far down once it is inside. */
function passing(c: Pen, eye: Eye, way: "in" | "out", k: number, place = along(ways[way], k)) {
  at(c, eye, height(way, k), () => proton(c, ...place, lerp(R, 21.5, way === "in" ? clamp((k - .5) * 2) : clamp(1 - k * 2))));
}
const height = (way: "in" | "out", k: number) => way === "in" ? -190 * (1 - clamp(k / .42)) ** 1.4 : DOWN * clamp((k - .6) / .4) ** 1.2;
/** How far down the first one has come. */
const nearing = (t: number, p: Plan) => .6 * (t - p.approach) / (p.land - p.approach);
/** `sunk` is what has dropped below the edge of the well. */
function traffic(c: Pen, t: number, m: Moments, p: Plan, eye: Eye, stop: number, met: number, others: number, sunk: boolean) {
  if (t < p.turn) {
    if (!sunk) faded(c, ease(t, p.approach, .5) * Number(met < 1), () => passing(c, eye, "in", met || nearing(t, p), marked(t, p, turnOf(t, m, p))));
    return;
  }
  for (let n = Math.floor(stop / 3) - 2; n <= Math.floor(stop / 3) + 1; n++) {
    const u = stop - 3 * n;
    if (u > -2 && u < 1 && n > 0 && !sunk) faded(c, clamp((u + 2) * 2.5) * others, () => passing(c, eye, "in", u < 0 ? lerp(0, .5, (u + 2) / 2) : lerp(.5, 1, u)));
    if (u > 2 && u < 5) {
      const k = n === 6 ? Math.max(leaving(t, p), t < p.run ? 0 : lerp(.5, 1, (u - 3) / 2)) : u < 3 ? lerp(0, .5, u - 2) : lerp(.5, 1, (u - 3) / 2);
      if (k > .85 === sunk) faded(c, clamp((4.6 - u) * 2.5) * (n === 6 ? 1 : others), () => passing(c, eye, "out", k));
    }
  }
}

// ---------- where the eye goes ----------

type Look = [x: number, y: number, zoom: number];
/** From view to view: each begins at its second and takes its time, whatever the one before is still doing. */
function fly(t: number, first: Look, ...moves: [at: number, over: number, to: Look][]): Eye {
  const [x, y, z] = moves.reduce(([x, y, z], [at, over, to]) => {
    const k = ease(t, at, over);
    return [lerp(x, to[0], k), lerp(y, to[1], k), lerp(z, Math.log(to[2]), k)];
  }, [first[0], first[1], Math.log(first[2])]);
  return { x, y, zoom: Math.exp(z) };
}

function above(c: Pen, t: number, m: Moments) {
  const p = plan(m), start = m("rotor");
  const bed = m("rotor", "这个环埋在膜里", "The ring sits"), around = m("rotor", "周围大半圈都是油", "with oil around");
  const two = m("rotor", "边有两个口", "it are two openings"), out = m("rotor", "一个通外面", "one to the outside"), into = m("rotor", "一个通里面", "one to the inside");
  const slots = m("rotor", "上有一圈槽", "the ring are slots") - .4, minus = m("rotor", "空着的槽带负电", "An empty slot has"), way = m("rotor", "以环晃过来", "ring jitters one way");
  // The voice rests before some of these sentences: a phrase from inside them starts after the rest.
  // The eye climbs from the membrane's side until it looks straight down, and is there before the oil is named.
  const climb = clamp(around - bed + .4, 1.5, 3), tilt = clamp((t - bed + .7) / climb), over = tilt * tilt * (3 - 2 * tilt);
  if (tilt <= 0) {
    // The turbine we know, then in on its ring.
    const k = ease(t, start + .3, bed - start - 1.4);
    return beside(c, t, lerp(440, HUB.x, k), lerp(200, HUB.y, k), 560 * (SIDE / 560) ** k);
  }
  if (tilt < 1) {
    overTheTop(c, t, over, (REST + jitter(t)) / 8, loaded(0));
    return storm(c, t, Math.abs(2 * over - 1), over < .5);
  }
  const top = bed - .7 + climb, turn = turnOf(t, m, p), [sx, sy] = slotAt(HUB.x, HUB.y, HUB.size, 4, turn);
  const eye = fly(t, [W / 2, H / 2, 1],
    // Along the oil on the ring's far side.
    [top + .1, 1.5, [800, 200, 1.55]], [around + .7, 2.2, [806, 320, 1.55]],
    // To the two openings, and to each.
    [two - .35, 1.4, [340, 250, 1.3]], [out - .3, 1.2, [336, 222, 1.52]], [into - .3, 1.2, [336, 308, 1.52]],
    // All the slots, one of them at the edge of the oil, then the ring between its two limits.
    [slots - .7, 1.5, [600, 265, 1.1]], [minus - .2, 1.5, [490, 158, 2.35]], [way - .6, 1.2, [560, 265, 1.38]],
    // With one proton: in, round, and out.
    [p.approach - .1, 1.6, [350, 180, 1.9]], [p.land - .3, 1, [452, 196, 2.5]], [p.turn + .15, 1.6, [lerp(HUB.x, sx, .55), lerp(HUB.y, sy, .55), 1.5]],
    [p.leave - .7, 1.3, [385, 335, 1.95]], [p.empty - .3, 1.1, [486, 362, 2.35]], [p.more - .5, 1.9, [W / 2, H / 2, 1]]);
  const cut = ease(t, top, 1.1);
  camera(c, eye.x, eye.y, eye.zoom, () => {
    scene(c, t, m, p, eye, cut);
    storm(c, t, .9 * Math.max(during(t, way - .3, p.approach + .8, .6), ease(t, p.more, .8)), false);
    const gone = 1 - ease(t, m("equal") - .5, .4), told = ease(t, p.more + .9, .5) * gone;
    big(c, tr("油", "oil"), 946, 262, 48, during(t, Math.max(around, top + .8), two + .2, .4));
    name(c, tr("外面", "outside"), 172, eye.zoom, Math.max(during(t, out, slots - .2, .35), told));
    name(c, tr("里面", "inside"), 358, eye.zoom, Math.max(during(t, into, slots - .2, .35), told));
    const run = ease(t, m("ratchet", "变成了朝一个方向转", "becomes rotation") - .1, .8);
    if (run) faded(c, 5 * run - .3, () => arc(c, HUB.x, HUB.y, 47, 3.4, 3.4 + 6.4 * run, C.ink, 8));
    // Every slot in turn, as they are named.
    const lap = (t - slots) / 1.1 * 8;
    for (let i = 0; i < 8; i++) {
      const [x, y] = slotAt(HUB.x, HUB.y, HUB.size, i + 5, turn), k = clamp(1 - Math.abs(lap - i - 1) / 1.6);
      if (k > 0) faded(c, k, () => circle(c, x, y, 32, C.paper, 5));
    }
  });
}

/** A word in the oil itself. */
function big(c: Pen, text: string, x: number, y: number, size: number, alpha: number) {
  if (alpha <= 0) return;
  faded(c, alpha, () => {
    c.save();
    c.font = `700 ${size}px sans-serif`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineJoin = "round";
    c.lineWidth = size * .5;
    c.strokeStyle = mix(UMBER, C.ink, .35);
    c.strokeText(text, x, y);
    c.restore();
    say(c, text, x, y, { size, weight: 700, color: C.paper, halo: false });
  });
}
/** What an opening leads to, on a slip of paper beside the fixed part. */
function name(c: Pen, text: string, y: number, zoom: number, alpha: number) {
  if (alpha <= 0) return;
  const size = per(29, 26) / zoom ** .55, x = 122;
  faded(c, alpha, () => {
    c.font = `650 ${size}px sans-serif`;
    const w = c.measureText(text).width + size * .9, h = size * 1.6, to = 226;
    line(c, `M${x + w / 2} ${y}H${to}`, C.paper, 6);
    line(c, `M${x + w / 2} ${y}H${to}`, C.ink, 2.4);
    dot(c, to, y, 6, C.paper);
    dot(c, to, y, 4.2, C.ink);
    c.beginPath();
    c.roundRect(x - w / 2, y - h / 2, w, h, 8);
    c.fillStyle = C.paper;
    c.fill();
    say(c, text, x, y + 1, { size, weight: 650, halo: false });
  });
}

/** The turbine in its membrane from the side, its ring's middle at (x, y). */
const crowdOut = crowd(3, 15, { x0: -520, y0: -165, x1: 440, y1: -78 });
function beside(c: Pen, t: number, x: number, y: number, size: number) {
  const s = size / 400;
  c.drawImage(pool("out"), 0, 0, W, H);
  c.save();
  c.beginPath();
  c.rect(0, y, W, H);
  c.clip();
  c.drawImage(pool("in"), 0, 0, W, H);
  c.restore();
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  membrane(c, { x0: -700, x1: 700, thick: 100, t, gaps: [synthaseGap(0, 100)] });
  for (const [px, py] of crowdOut(t)) proton(c, px, py, 9.2);
  synthase(c, 0, 0, 400, { turn: (REST + jitter(t)) / 8, load: [1, 1, 1, 0, 0, 1, 1, 1] });
  c.scale(400 / SIDE, 400 / SIDE);
  c.translate(-HUB.x, -HUB.y);
  storm(c, t, 1, true);
  c.restore();
}

// ---------- two dozen of them ----------

function trials(c: Pen, t: number, m: Moments) {
  const p = plan(m), begin = m("equal", "先让两边一样多", "make both sides"), more = m("equal", "让外面多一些", "Put more protons outside"), less = m("equal", "让里面多一些", "Put more inside");
  const runs: Trial[] = [
    { outside: 4, from: begin + .5, to: m("equal", "平均下来", "and on average they go nowhere") + .4 },
    { outside: 7, from: more + .7, to: less - 1.2 },
    { outside: 1, from: less + .7, to: m.end("equal") - .6 },
  ];
  // Back from the one ring until it is one of many.
  const back = m("equal", "用电脑模拟一下", "Let's try it"), k = ease(t, back, 1.6), far = HUB.size / FIRST.size, zoom = far ** (1 - k);
  const [fx, fy] = FIRST.at, cx = fx - (lerp(HUB.x, fx, k) - W / 2) / zoom, cy = fy - (lerp(HUB.y, fy, k) - H / 2) / zoom;
  // The view closes to a round window on the ring, which then draws away.
  const iris = through(t, [back - .35, 720], [back + .3, 262], [back + .75, .49 * HUB.size]);
  c.drawImage(ground(), 0, 0, W, H);
  const alone = 1 - clamp((k - .45) / .2);
  if (k > .02) camera(c, cx, cy, zoom, () => table(c, t, runs, ease(k, .75, .25)));
  if (alone > 0) dissolve(c, alone, c => camera(c, cx, cy, zoom, () => {
    c.save();
    c.translate(fx, fy);
    c.scale(1 / far, 1 / far);
    c.translate(-HUB.x, -HUB.y);
    c.beginPath();
    c.arc(HUB.x, HUB.y, iris, 0, TURN);
    c.clip();
    scene(c, t, m, p);
    arc(c, HUB.x, HUB.y, 47, 3.4, 9.8, C.ink, 8);
    c.restore();
  }));
}

// ---------- three ATP a turn, and where one of them goes ----------

const S = synthaseSize(95), TRACK = 440, HIND = 700;
const crowdLeft = crowd(21, 9, { x0: -560, y0: -170, x1: -128, y1: -72 }), crowdRight = crowd(23, 6, { x0: 200, y0: -170, x1: 620, y1: -72 }), few = crowd(25, 2, { x0: -420, y0: 90, x1: -190, y1: 260 });

function synthesis(c: Pen, t: number, m: Moments) {
  const start = m("atp"), yes = m("atp", "没错", "Yes"), made = Math.max(m("atp", "能造出三个", "makes three") + .5, yes - .75), away = yes + .35;
  const dock = m("atp", "一直在等的", "was waiting for") + .6;
  const from = start + .35;
  // One turn while the voice says so, then on at a slower pace.
  const turn = t < made ? Math.max(0, t - from) / (made - from) : 1 + .1 * (t - made);
  const step = ease(t, dock + .35, .75);

  // Begins where the dial was, and follows one ATP to the foot that waits.
  const there = ease(t, away, (dock - away) * .74);
  const zoom = through(t, [start + .2, 1.12], [from + .9, .98], [away, .98], [away + 1.6, 1.25], [dock, 1.25], [dock + 2.6, 1.36]);
  const x = lerp(lerp(-196, 40, ease(t, start + .2, 1)), 812 + STRIDE * .5 * step, there);
  const y = lerp(lerp(18, 150, ease(t, start + .2, 1)), 306, there);
  c.drawImage(pool("in"), 0, 0, W, H);
  camera(c, x, y, zoom, () => {
    c.save();
    c.beginPath();
    c.rect(-1200, -900, 3000, 900);
    c.clip();
    c.drawImage(pool("out"), -700, -540, W * 1.8, H);
    c.restore();
    membrane(c, { x0: -800, x1: 1500, thick: 95, t, gaps: [synthaseGap(0, 95)] });
    haunt(c, t, x);
    track(c, -500, 1500, TRACK);
    walker(c, HIND, TRACK, step, t);
    for (const [px, py] of [...crowdLeft(t), ...crowdRight(t), ...few(t)]) proton(c, px, py, SYNTHASE_PROTON * S);
    // Tokens slip out from behind the head, the third of each turn towards us.
    const thirds = turn * 3;
    for (let i = 1; i <= Math.floor(thirds + .35); i++) token(i);
    synthase(c, 0, 0, S, { turn, load: riding(turn) });
    const u = turn * 8 - .5, f = u - Math.floor(u);
    if (u > -.5) for (const way of [SYNTHASE_ENTRY, SYNTHASE_EXIT]) {
      const [px, py] = along(way.map(([a, b]): Point => [a * S, b * S]), f);
      faded(c, clamp((way === SYNTHASE_ENTRY ? f : 1 - f) * 5), () => proton(c, px, py, SYNTHASE_PROTON * S));
    }
    const one = clamp(turn) * (1 - there);
    if (one > 0) faded(c, Math.min(1, 5 * one) * (1 - ease(t, away + .2, .5)), () => {
      c.save();
      c.translate(0, -88);
      c.scale(1, .27);
      arc(c, 0, 0, 74, 2, 2 + 8 * clamp(turn), C.ink, 9, false);
      c.restore();
      const a = TURN / 4 + TURN * clamp(turn), hx = 74 * Math.cos(a), hy = -88 + 20 * Math.sin(a);
      dot(c, hx, hy, 8, C.paper);
      dot(c, hx, hy, 6, C.ink);
      say(c, tr("一圈", "one turn"), 128, -90, { size: 21, weight: 650 });
    });

    function token(i: number) {
      const born = i <= 3 ? from + (made - from) * i / 3 : made + (i / 3 - 1) / .1, age = t - born, k = ease(age, -.12 * (made - from), .75);
      const [ax, ay, bx, by] = [[60, 215, 172, 262], [-60, 215, -172, 262], [8, 262, 52, 350]][i > 3 ? i % 2 : i % 3];
      const wander = clamp(age), px = lerp(ax, bx, k) + wander * 5 * Math.sin(2.1 * t + i), py = lerp(ay, by, k) + wander * 5 * Math.sin(1.7 * t + 2 * i);
      if (i === 3) return courier(px, py);
      faded(c, 1 - ease(t, i > 3 ? born + 2.4 : away + 1.6, .6), () => atp(c, px, py, 18));
      if (i < 3) say(c, String(i), px + (i === 1 ? -58 : 58), py, { size: 34, weight: 700, color: mix(C.energy, C.ink, .5), alpha: ease(age, 0, .3) * (1 - there) });
    }
    /** The third one wanders off and finds the foot. */
    function courier(px: number, py: number) {
      const k = clamp((t - away) / (dock - away)), [qx, qy] = [HIND + STRIDE + POCKET[0], TRACK - ANKLE + POCKET[1]];
      const go = k * k * (3 - 2 * k), stir = Math.sin(Math.PI * k) ** .7;
      const gx = lerp(px, qx, go) + stir * (24 * Math.sin(4.7 * t) + 13 * Math.sin(9.7 * t + 1)), gy = lerp(py, qy, go) - 70 * Math.sin(Math.PI * go) + stir * (20 * Math.sin(5.9 * t + 2) + 11 * Math.sin(11.3 * t));
      c.save();
      c.translate(gx, gy);
      c.rotate(stir * .5 * Math.sin(2.7 * t) - .3 * ease(k, .85, .15));
      atp(c, 0, 0, 18);
      c.restore();
      const age = t - made;
      say(c, "3", px + 58, py, { size: 34, weight: 700, color: mix(C.energy, C.ink, .5), alpha: ease(age, 0, .3) * (1 - ease(t, away + .3, .4)) });
    }
  });
}

/** Other proteins of the cell, pale with distance. They pass more slowly than what is near. */
function haunt(c: Pen, t: number, eye: number) {
  for (let i = 0; i < 13; i++) {
    const depth = .35 + .3 * chance(i + .15), x = -620 + 150 * i + 60 * chance(i + .35) + (eye - 300) * depth + 9 * Math.sin(.6 * t + i * 2), y = 90 + 330 * chance(i * 3 + .55) + 8 * Math.sin(.5 * t + i);
    if (y < 95) continue;
    c.save();
    c.translate(x, y);
    c.rotate(i + .12 * Math.sin(.4 * t + i));
    c.scale(1.4 - depth, 1.4 - depth);
    c.globalAlpha *= .34;
    stranger(c, i % 3);
    c.restore();
  }
}
