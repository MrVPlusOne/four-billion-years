// How a turning shaft makes ATP. Down the shaft from the ring to a head that keeps still,
// then straight along it: one pocket takes in ADP and phosphate, clamps shut, is prised open.
import type { Pen } from "../../sims/illustration";
import { line, plate } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, W, cached, camera, clamp, drawn, during, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import {
  SYNTHASE_ENTRY, SYNTHASE_EXIT, SYNTHASE_PROTON, adp, adpWithPhosphate, atp, crowd, membrane, phosphate, pocketAt,
  proton, riding, synthaseGap, type PocketState,
} from "../membrane";
import { tr } from "../../i18n";
import { FACE, dial, onFace, openedTurbine, overhead } from "./synthase-art";

const TURN = 2 * Math.PI;
type Point = [number, number];
const outside = crowd(5, 150, { x0: -118, y0: -78, x1: 118, y1: -16.5 });
/** Few inside, and out of the way of the names at the right. */
const inside = [crowd(8, 6, { x0: -105, y0: 18, x1: -42, y1: 80 }), crowd(3, 3, { x0: 72, y0: 18, x1: 110, y1: 80 })];

function moments(m: Moments) {
  const s = (zh: string, en: string) => m("shaft", zh, en), p = (zh: string, en: string) => m("pockets", zh, en);
  return {
    start: m("shaft"),
    atp: s("怎么就造出了", "make ATP"),
    rotor: s("膜里的上半截", "its top half"),
    down: s("顺着它往下看", "Follow the shaft down"),
    shaft: s("中间这根轴", "the shaft in the middle"),
    still: s("是不动的", "doesn't move"),
    three: s("里面有三个口袋", "and it has three pockets"),
    lopsided: s("轴是歪的", "The shaft is lopsided"),
    shaftEnd: m.end("shaft"),
    ours: m("pockets"),
    first: p("轴转三分之一圈", "The shaft makes a third"),
    take: p("它接住了", "the pocket picks up"),
    left: p("都是 ATP", "the two pieces"),
    spent: p("花掉以后", "a spent ATP"),
    adp: p("叫 ADP", "called ADP"),
    phosphate: p("小的一块", "The small one"),
    second: p("再转三分之一圈", "Another third"),
    shut: p("口袋合紧", "the pocket closes"),
    join: p("原料又拼成", "they become one"),
    third: p("最后三分之一圈", "The last third"),
    pry: p("轴把口袋撬开", "the shaft pries"),
    drop: p("ATP 才掉", "the ATP drops"),
    hard: p("最费力气的", "The hard part"),
    letGo: p("是放手", "It's letting go"),
    full: p("转完一整圈", "In one full turn"),
    end: m.end("pockets"),
    next: m("muscle"),
  };
}
type When = ReturnType<typeof moments>;

/** Seconds the shaft takes to come to rest, facing our pocket, before it is watched step by step. */
const REST = 1.5;
/** Full turns of the shaft, 0 when it first rests. The way there is steady, and timed so that an ATP leaves the head as ATP is named. */
function turned(t: number, w: When) {
  const rest = Math.min(w.ours + 1.4, w.first), mean = rest - REST / 2;
  const release = w.atp + .5, rate = Math.round(.23 * (mean - release)) / (mean - release);
  if (t < rest - REST) return rate * (t - mean);
  if (t < rest) return -rate * (rest - t) ** 2 / (2 * REST);
  // The last third sticks: the shaft leans on a pocket that will not let go.
  const stuck = 2.6, strain = ease(t, w.third + 1, .5) * (1 - ease(t, w.pry + .4, .3));
  const thirds = through(t,
    [w.first + .1, 0], [w.take + .8, 1],
    [w.second, 1], [w.shut + .8, 2],
    [w.third, 2], [Math.min(w.pry, w.third + 1.6), stuck], [w.pry + .4, stuck + .05], [w.pry + 1.2, 3]);
  // The whole turn at the end runs evenly, so that each third can be counted, and is over in time to read the last count.
  const u = clamp((t - w.full - .3) / (counted(w) - w.full - .3)), round = 3 * (.75 * u + .25 * ease(u, 0, 1));
  return (thirds + round + strain * .02 * Math.sin(t * 31)) / 3;
}

/** When the third ATP of the last turn is out. */
const counted = (w: When) => w.end - 1;

export function paint(c: Pen, t: number, m: Moments) {
  const w = moments(m), turn = turned(t, w);
  c.drawImage(ground("water"), 0, 0, W, 540);
  const above = w.shaftEnd;
  const tilt = through(t, [w.three - .2, 0], [w.three + 1.5, .7], [above, .7], [above + 1.6, TURN / 4]);
  const open = ease(t, w.three + .1, .5);
  // Whole machine, ring, down the shaft to the head, over its rim, then close on one pocket, and back for all three.
  const zoom = through(t, [w.rotor - .3, 5], [w.rotor + 1.3, 8.2], [w.down - .2, 8.2], [w.down + 2.2, 7.6],
    [w.three - .2, 7.6], [w.three + 1.5, 8.6], [above, 8.6], [above + 1.6, 9.4], [w.take + .8, 9.4], [Math.max(w.take + 2, w.left + .2), 13.4], [w.full, 13.4], [w.full + 1.5, 8.2]);
  const x = through(t, [w.rotor - .3, 0], [w.rotor + 1.3, -3], [w.down - .2, -3], [w.down + 2.2, 0], [above, 0], [above + 1.6, 6], [w.take + .8, 6], [Math.max(w.take + 2, w.left + .2), 18], [w.full, 18], [w.full + 1.5, 0]);
  const y = through(t, [w.rotor - .3, 27], [w.rotor + 1.3, 4], [w.down - .2, 4], [w.down + 2.2, 51], [w.three - .2, 51], [w.three + 1.5, 39],
    [above, 39], [above + 1.6, 1.2], [w.full, 1.2], [w.full + 1.5, 3]);
  const spot = ([px, py]: Point): Point => [480 + (px - x) * zoom, 270 + (py - y) * zoom];

  camera(c, x, y, zoom, () => {
    if (tilt < 1.2) machine(c, t, w, turn, tilt, open);
    else openedTurbine(c, { turn, tilt, open, pockets: grips(t, w, turn), load: riding(turn - .25) });
    faded(c, ease(t, above + .9, .6), () => cargo(c, t, w, turn, tilt));
    // Two pockets wait in a haze while we follow ours. They come back to be counted.
    faded(c, during(t, w.ours + .5, w.full + .6, .8), () => c.drawImage(othersHazed(), HAZE.x, HAZE.y, HAZE.w, HAZE.h));
    faded(c, 1 - ease(t, w.rotor - .5, .4), () => journey(c, ease(t, w.start + .1, 1.9)));
  });
  names(c, t, w, tilt, spot);
  if (t > above + 1) steps(c, t, w, turn, spot);
}

/** The way of a proton: in from above, round with the ring, and out below. `k` of it is drawn. */
function journey(c: Pen, k: number) {
  const way = "M-27-25V-9Q-27-5-23-5H-15C-13-26 15-26 16-3C15 9-6 9-12.5 5.5H-17.5Q-21.5 5.5-21.5 9.5V23", length = 142;
  drawn(c, way, length, k, C.paper, 3.4);
  drawn(c, way, length, k, C.proton, 1.8);
  faded(c, ease(k, .92, .08), () => {
    line(c, "M-25.3 20L-21.5 25L-17.7 20", C.paper, 3.4);
    line(c, "M-25.3 20L-21.5 25L-17.7 20", C.proton, 1.8);
  });
}

/** The one empty slot is only ever seen edge-on from here, as a white slit like an eye. It is left to look like the others. */
const FULL = Array.from({ length: 8 }, () => true);

/** Everything seen from the side: the membrane, protons on their way through it, and the ATP that leaves the head. */
function machine(c: Pen, t: number, w: When, turn: number, tilt: number, open: number) {
  const steady = turn - .25, load = FULL, r = SYNTHASE_PROTON * 100, flat = Math.cos(tilt);
  faded(c, overhead(tilt), () => {
    c.save();
    c.scale(1, Math.cos(tilt));
    membrane(c, { x0: -125, x1: 125, y: 0, thick: 25, t, gaps: [synthaseGap(0, 25)] });
    c.restore();
    for (const [px, py] of [outside, ...inside].flatMap(some => some(t * .8))) proton(c, px, py * flat, r);
  });
  for (const p of releases(t, w)) faded(c, p.alpha, () => atp(c, p.x, p.y, 3.6));
  openedTurbine(c, { turn, tilt, open, pockets: grips(t, w, turn), load });

  // One proton comes in and one goes out for each slot that passes the fixed part.
  const beat = steady * 8 - .5, n = Math.floor(beat), part = beat - n;
  faded(c, overhead(tilt), () => {
    for (const ahead of [0, 1, 2]) {
      const [x, y] = along(WAY_IN, (part + 2 - ahead) / 3), [ex, ey] = along(WAY_OUT, (part + ahead) / 3);
      proton(c, x, y * flat, r);
      faded(c, clamp((3 - part - ahead) * 1.6), () => proton(c, ex, ey * flat, r));
    }
  });
}

const hundreds = (way: Point[]) => way.map(([a, b]): Point => [a * 100, b * 100]);
const WAY_IN: Point[] = [[-27, -36], ...hundreds(SYNTHASE_ENTRY), [-13, -1]];
const WAY_OUT: Point[] = [[-12.6, 0], ...hundreds(SYNTHASE_EXIT), [-22, 38]];

/** A point `u` of the way along a bent path. */
function along(path: Point[], u: number): Point {
  const lengths = path.slice(1).map(([x, y], i) => Math.hypot(x - path[i][0], y - path[i][1]));
  let left = clamp(u) * lengths.reduce((a, b) => a + b, 0), i = 0;
  while (i < lengths.length - 1 && left > lengths[i]) left -= lengths[i++];
  const k = clamp(left / lengths[i]);
  return [lerp(path[i][0], path[i + 1][0], k), lerp(path[i][1], path[i + 1][1], k)];
}

/** The ATP that has just left the closed head. A pocket lets one go each time the shaft faces it. */
function releases(t: number, w: When) {
  const out: { x: number; y: number; alpha: number }[] = [];
  const now = Math.floor(turned(t, w) * 3);
  for (let n = now; n > now - 4; n--) {
    // The shaft runs steadily here, so its angle gives the age.
    const pace = (turned(t, w) - turned(t - .1, w)) / .1, age = (turned(t, w) * 3 - n) / 3 / pace;
    if (t - age < w.atp || t - age > w.rotor || age > 5) continue;
    const b = ((n % 3 + 3) % 3) * TURN / 3, far = 17 + 26 * ease(age, 0, 1.6) + 5 * age;
    out.push({
      x: Math.cos(b) * far * (Math.cos(b) < 0 ? 1.7 : 1), y: 59 + Math.sin(b) * far * .16 + 1.2 * Math.sin(age * 1.7),
      alpha: clamp(5 - age) * (1 - ease(t, w.rotor + .4, .8)),
    });
  }
  return out;
}

/** How tightly each pocket holds. When ours is prised open, it gives only once the shaft is right up against it. */
function grips(t: number, w: When, turn: number): PocketState[] {
  const own = t > w.third && t < w.full, yielding = clamp((turn * 3 - 2.56) / .36);
  return [0, 1, 2].map(i => ({ grip: own && !i ? 1 - yielding * (2 - yielding) : pocketAt(turn, i).grip }));
}

/** A haze over the head seen from above, in its own units, with soft openings for our pocket and the shaft. */
const HAZE = { x: -70, y: -50, w: 140, h: 100 };
const othersHazed = () => cached("others-hazed", () => plate(HAZE.w * 4, HAZE.h * 4, p => {
  p.scale(4, 4);
  p.translate(-HAZE.x, -HAZE.y);
  p.fillStyle = wash("#dcebef", .84);
  p.fillRect(HAZE.x, HAZE.y, HAZE.w, HAZE.h);
  p.globalCompositeOperation = "destination-out";
  const opening = (x: number, r: number, soft: number) => {
    const g = p.createRadialGradient(x, 0, r - soft, x, 0, r);
    g.addColorStop(0, "#000");
    g.addColorStop(1, "#0000");
    p.fillStyle = g;
    p.fillRect(HAZE.x, HAZE.y, HAZE.w, HAZE.h);
  };
  opening(0, 11.6, 2);
  opening(SEAT + .5, 14.5, 3);
  // Whatever comes and goes at the right is ours too.
  const out = p.createLinearGradient(26, 0, 31, 0);
  out.addColorStop(0, "#0000");
  out.addColorStop(1, "#000");
  p.fillStyle = out;
  p.fillRect(26, HAZE.y, 60, HAZE.h);
}));

const SEAT = .31 * FACE, OUT = .64 * FACE, SIZE = .054 * FACE;

/** How far round the head newcomers to each pocket keep, out of the way of the ATP that is leaving. */
const SIDESTEP = [0, -.5, .5];

/** ADP, phosphate and ATP in the pockets, upright whatever way their pocket faces. */
function cargo(c: Pen, t: number, w: When, turn: number, tilt: number) {
  // A light burns in the pocket we follow.
  faded(c, ease(t, w.ours + .3, .7) * (1 - ease(t, w.full - .4, .6)), () => {
    const light = c.createRadialGradient(SEAT, 0, 2, SEAT, 0, 9.4);
    for (const [at, a] of [[0, .95], [.55, .8], [1, 0]]) light.addColorStop(at, wash(mix(C.energy, C.paper, .62), a));
    c.fillStyle = light;
    c.fillRect(SEAT - 10, -10, 20, 20);
  });
  const thirds = turn * 3, tremble = (k: number): Point => [.12 * Math.sin(5.1 * t + k * 2), .12 * Math.sin(6.3 * t + k)];
  for (const i of [0, 1, 2]) {
    const b = i * TURN / 3, state = pocketAt(turn, i), p = ((thirds - i) % 3 + 3) % 3;
    const [dx, dy] = tremble(i);
    const ours = i === 0 && t < w.full;
    let away = state.away ?? 0, joined = state.joined ?? 0, alpha = state.alpha ?? 1, kind = state.cargo;
    if (ours) {
      kind = t < w.drop - .1 ? "adp" : undefined;
      away = 1 - ease(t, w.take - .3, 1.3);
      alpha = ease(t, w.take - .4, .5);
      joined = ease(t, w.join, .8);
    } else if (kind === "atp" && (away > 0 || p < .15)) continue;
    if (!kind || alpha <= 0) continue;
    const [px, py] = onFace(lerp(SEAT, OUT * 1.25, away), b + SIDESTEP[i] * away, tilt);
    faded(c, alpha, () => kind === "atp" ? atp(c, px + dx, py + dy, SIZE) : joining(c, px + dx, py + dy, SIZE, joined));
  }
  // What has been let go. The nth leaves its pocket as the shaft comes to face it.
  for (const n of [1, 2, 3, 4, 5, 6]) {
    const since = thirds - n, b = n * TURN / 3;
    const out = n === 3 ? ease(t, w.drop - .1, 1) : clamp((since + .47) / .46);
    if (n === 3 ? t < w.drop - .1 : since < -.47) continue;
    // Ours makes way before the last turn brings the next ADP.
    const on = n === 3 ? clamp((t - w.full) / 1) : clamp(since / .75);
    const [px, py] = onFace(lerp(SEAT, n < 3 ? OUT * 1.35 : OUT, ease(out, 0, 1)), b);
    const [qx, qy] = n > 3 ? PARKED[n % 3] : onFace(OUT * 1.6, b + .4);
    const k = ease(on, 0, 1), [dx, dy] = tremble(n);
    faded(c, n > 3 ? 1 : 1 - k, () => atp(c, lerp(px, qx, k) + dx, lerp(py, qy, k) + dy, SIZE));
  }
}
/** ADP and phosphate that close up until they touch, and in that instant are one ATP: the two words never lie over each other. */
function joining(c: Pen, x: number, y: number, r: number, joined: number) {
  if (joined < .7) return adpWithPhosphate(c, x, y, r, joined);
  atp(c, x, y, r * (1 + .14 * Math.sin(Math.PI * clamp((joined - .7) / .3))));
}
/** Where the three ATP of the last turn wait to be counted, by pocket. */
const PARKED: Point[] = [[OUT, 0], [-37, 21], [-37, -21]];

/** Names from the side view, each beside its thing as it is spoken. */
function names(c: Pen, t: number, w: When, tilt: number, spot: (p: Point) => Point) {
  const tag = (text: string, at: Point, to: Point, alpha: number, size = 30) => faded(c, alpha, () => {
    const [x, y] = spot(at), [u, v] = spot(to);
    line(c, `M${x - 8} ${y}L${u} ${v}`, C.ink, 2);
    say(c, text, x, y, { size, weight: 600, align: "left" });
  });
  const flat = Math.cos(tilt);
  tag(tr("轴", "Shaft"), [19, 27], [4, 27], during(t, w.shaft + .2, w.three - .1));
  tag(tr("不动", "Doesn't move"), [29, 62 * flat + 13 * Math.sin(tilt)], [25, 62 * flat + 11 * Math.sin(tilt)], during(t, w.still, w.three + 1.6), 28);
  // Three pockets, pointed out one by one.
  for (const i of [0, 1, 2]) {
    const [px, py] = spot(onFace(SEAT, i * TURN / 3, tilt));
    const k = ease(t, w.three + 1 + .3 * i, .4), gone = 1 - ease(t, w.lopsided + .3, .5);
    faded(c, gone, () => ring(c, px, py, 72, 72 * Math.sin(tilt) + 4, k));
  }
  tag(tr("口袋", "Pocket"), [33, 59 * flat - 8], [19, 59 * flat - 1.5], during(t, w.three + 1.1, w.shaftEnd + .3));
}

/** The words, dial and small aside that go with the view along the shaft. */
function steps(c: Pen, t: number, w: When, turn: number, spot: (p: Point) => Point) {
  const [px, py] = spot([SEAT, 0]), [, , close] = [0, 0, spot([1, 0])[0] - spot([0, 0])[0]];
  faded(c, 1 - ease(t, w.take + .5, .6), () => ring(c, px, py, 9.6 * close, 9.6 * close, ease(t, w.ours + .7, .6)));

  // The thing in the middle is the shaft, now seen end on.
  faded(c, during(t, w.first - .3, w.take + .9), () => {
    const [ax, ay] = spot([-4, 0]);
    for (const [ink, width] of [[C.paper, 6], [C.ink, 2]] as const) line(c, `M104 ${ay}H${ax}`, ink, width);
    say(c, tr("轴", "Shaft"), 98, ay, { size: 30, weight: 600, align: "right" });
  });

  const gauge = during(t, w.first, w.full + .1);
  faded(c, gauge, () => {
    const turns = clamp(turn, 0, 1);
    dial(c, 735, 420, 38, turns);
    // The sum is written once the shaft has got there.
    const [n, at] = t < w.second + .5 ? ["⅓", w.take + .7] : t < w.third + .5 ? ["⅔", w.shut + .6] : ["1", w.pry + 1.1];
    const off = n === "1" ? 0 : ease(t, (n === "⅓" ? w.second : w.third) + .1, .4);
    say(c, tr(`${n} 圈`, `${n} turn`), 790, 421, { size: 36, weight: 700, align: "left", alpha: ease(t, at, .3) - off });
  });

  // Where the two ingredients come from: an ATP that has been spent.
  faded(c, during(t, w.left - .1, w.second + .2), () => {
    const apart = ease(t, w.spent, .7), r = 38;
    if (apart <= 0) atp(c, 720, 120, r);
    else {
      adp(c, 720 - 14 * apart, 120, r * (1 + .12 * during(t, w.adp, w.adp + 1)));
      phosphate(c, 720 + r * 1.32 + 60 * apart, 120, r * .74 * (1 + .16 * during(t, w.phosphate, w.phosphate + 1)));
    }
    say(c, tr("用过的 ATP", "A spent ATP"), 760, 56, { size: 28, weight: 600, alpha: ease(t, w.spent, .4) });
    say(c, tr("磷酸", "Phosphate"), 832, 176, { size: 28, weight: 600, alpha: ease(t, w.phosphate, .4) });
  });

  // What it costs: the shaft against a pocket that is shut tight, then the two sides it has forced apart.
  faded(c, during(t, w.third + .9, w.pry + .9), () => {
    const b = (turn - 1) * TURN, [ax, ay] = spot([10.5 * Math.cos(b), 10.5 * Math.sin(b)]);
    for (const side of [-1, 1]) for (const k of [.75, 1.25]) {
      const q = b + side * k, [x0, y0] = [Math.cos(q), Math.sin(q)], far = 58 + 7 * Math.sin(t * 19 + k * 9 + side);
      const d = `M${ax + 24 * x0} ${ay + 24 * y0}L${ax + far * x0} ${ay + far * y0}`;
      line(c, d, C.paper, 8);
      line(c, d, C.ink, 4);
    }
  });
  const forced = during(t, w.hard, w.full + .5);
  for (const side of [-1, 1]) {
    const reach = 9 + 3.4 * ease(t, w.hard, .7) + .3 * Math.sin(t * 3), [ax, ay] = spot([SEAT + 1, side * 4]), [bx, by] = spot([SEAT + 1, side * reach]);
    faded(c, forced, () => {
      for (const [ink, width] of [[C.paper, 11], [C.ink, 5]] as const) line(c, `M${ax} ${ay}V${by}m-13 ${-side * 14}L${bx} ${by}l13 ${-side * 14}`, ink, width);
    });
  }
  say(c, tr("放手", "Letting go"), 752 + 48 * ease(t, w.full, 1.3), 150, { size: 54, weight: 700, alpha: during(t, w.letGo - .1, w.full + .75) });

  for (const n of [4, 5, 6]) {
    // Each is counted when it has come to rest beside the head.
    const [qx, qy] = spot(PARKED[n % 3]), side = n === 6 ? 1 : -1;
    say(c, String(n - 3), qx + side * 84, qy + 2, { size: 56, weight: 700, alpha: n === 6 ? ease(t, counted(w) - .1, .3) : clamp((turn * 3 - n - .6) * 5) });
  }
}
