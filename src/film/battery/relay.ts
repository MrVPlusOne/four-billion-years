// The whole episode in one breath: a foot lifts from the scale, and inside that leg each
// machine sets off the next until the foot lands on a stair. Then ten kilos are climbed
// away and breathed out, the trees and the sea breathe back, and the turbine shows its parts and its plan.
import { tr } from "../../i18n";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, during, ease, faded, ground, lerp, mix, say, through } from "../kit";
import { SYNTHASE_ENTRY, crowd, membrane, proton, riding, synthaseGap } from "../membrane";
import { nib } from "../membrane-art";
import { endCard } from "../replicators/finale";
import { molecules, water } from "../replicators/finale-art";
import { tag } from "./pump-art";
import { DOCK, PUMPS, TURBINE, Y, seat } from "./pump-run";
import { angleOf, floor, line, needle, plate, scaleBody, shade, step, sunlight, type Pen } from "./scale-bathroom";
import { NOSE } from "./scale-body";
import { TOP, exhale, flight, given, onBody, outlook, pose, puffs, sky, walker, type Spot } from "./relay-climb";
import { WHOLE, machine, works, type Works } from "./relay-machine";
import { four, pieces, ribbon, river } from "./relay-turbine";

function clock(m: Moments) {
  const r = (zh: string, en: string) => m("relay", zh, en), f = (zh: string, en: string) => m("finale", zh, en);
  return {
    start: m("relay"), lift: r("抬起一只脚", "and lift one foot"), food: r("食物交出电子", "Food gives up"), oxygen: r("氧在最底下", "and oxygen catches"),
    pumps: r("三座泵", "Three pumps"), turbine: r("涡轮转起来", "the turbine turns"), pockets: r("三个口袋", "and three pockets"), pull: r("肌肉一拉", "Your muscle pulls"),
    climb: r("你迈上", "and you climb"), ten: r("那十公斤", "And those ten"), spend: r("电子，走下了", "Their electrons"), breathe: r("被你一口一口", "and you breathed"), over: m.end("relay"),
    inhale: m("finale"), waste: f("是别的生命", "is something other"), look: f("再看一眼", "take one more look"),
    parts: f("几十个零件", "Dozens of parts"), fit: f("装得严丝合缝", "fitted together"), plan: f("可造它的", "But the instructions"), long: f("只是一串串", "are just long"),
    kinds: f("字母一共", "and only four"), how: f("细胞", "How does a cell"), next: f("下一集", "Next time"), named: f("四个字母", "Four Letters"), end: m("end"), out: m.end("end"),
  };
}
type Clock = ReturnType<typeof clock>;

export function paint(c: Pen, t: number, m: Moments) {
  const k = clock(m);
  if (t >= k.end) return endCard(c, t, k.end, k.out, tr("四个字母", "Four Letters"), () => {
    river(c, t, 1, lerp(.4, .8, ease(t, k.end, 1.8)), ease(t, k.end, 1.4));
    four(c, W / 2, 285, 110, 150, () => 1 - ease(t, k.end, 1.1), C.paper, false);
    say(c, tr("四种字母，怎么写出一台机器？", "How do four letters spell a machine?"), W / 2, 184, { size: 30, color: C.paper, halo: false, alpha: ease(t, k.end + 1.4, .9) });
  });
  // The breath is left to itself until the voice turns to the turbine.
  const dive = ease(t, k.look - .1, .85);
  if (t < k.pull + .5) within(c, t, k);
  else if (dive < 1) outside(c, t, k);
  if (dive > 0) {
    // Down with the breath, into the chest.
    const rim = new Path2D(), r = 620 * dive ** 1.7;
    rim.arc(lerp(190, W / 2, dive), lerp(440, H / 2, dive), r, 0, 7);
    c.save();
    c.clip(rim);
    plans(c, t, k, dive);
    c.restore();
    if (dive < 1) lens(c, rim, 1);
  }
}

function lens(c: Pen, rim: Path2D, k: number) {
  faded(c, k, () => {
    line(c, rim, C.paper, nib(c, 9));
    line(c, rim, C.ink, nib(c, 2.8));
  });
}

// ---------- one foot lifts, and everything behind it ----------

/** The leg whose foot is in the air, on the frame. */
const SHIN: Spot = [812, 430];
function within(c: Pen, t: number, k: Clock) {
  const w = works(k), into = ease(t, k.food - .2, .9), up = ease(t, k.lift - .3, .6);
  if (into < 1) {
    const zoom = lerp(1, 1.12, ease(t, k.start, k.food - k.start)) * 3.4 ** into;
    c.save();
    c.translate(lerp(W / 2, SHIN[0], ease(into, 0, .5)), lerp(H / 2, SHIN[1], ease(into, 0, .5)));
    c.scale(zoom, zoom);
    c.translate(-lerp(W / 2, SHIN[0], ease(into, 0, .5)), -lerp(290, SHIN[1], ease(into, 0, .5)));
    floor(c);
    sunlight(c, 720, -160, mix(C.energy, C.paper, .5));
    scaleBody(c);
    needle(c, angleOf(73) + .012 * Math.sin(t * 9) * during(t, k.lift, k.lift + 1.3, .3), angleOf(83), 1);
    const hem = mix(C.ok, C.paper, .3);
    step(c, -1, 0, hem);
    lifted(c, t, up, hem);
    c.restore();
  }
  if (into > 0) {
    const rim = new Path2D();
    // At once large enough to see what is in it.
    rim.arc(lerp(SHIN[0], W / 2, into), lerp(SHIN[1], H / 2, into), lerp(120, 640, into ** 1.3), 0, 7);
    c.save();
    c.globalAlpha *= ease(t, k.food - .2, .15);
    c.clip(rim);
    works_(c, t, k, w);
    c.restore();
    if (into < 1) lens(c, rim, ease(t, k.food - .2, .15));
  }
}
/** The right foot, off the scale: it comes up towards us and hangs beside it, over its shadow on the tiles. */
function lifted(c: Pen, t: number, up: number, hem: string) {
  faded(c, .5 * up, () => c.drawImage(cached("relay-foot-shade", () => plate(260, 480, p => {
    const under = new Path2D();
    under.ellipse(130, 120, 50, 88, .1, 0, 7);
    under.roundRect(84, 120, 84, 420, 30);
    shade(p, under, .7, 16);
  })), 480 + 230 * up, 240 + 24 * up, 260, 480));
  // step() slides its foot down and out as it lifts. Here it hangs in one place instead.
  const u = .4 * up;
  c.save();
  c.translate(560 + 232 * up, 382 - (44 + 5 * Math.sin(2.6 * t)) * up);
  c.rotate(-.06 * up);
  c.scale(1 + .16 * up, 1 + .16 * up);
  c.translate(-560 - 26 * u, -382 - 470 * u);
  step(c, 1, u, hem);
  c.restore();
}

const sea = (c: Pen) => c.drawImage(ground("water"), WHOLE.x - 1160, WHOLE.y - 700, 2320, 1400);

type View = [x: number, y: number, zoom: number];
/** One long glide: along the membrane, down the turbine, and on with the first ATP to the muscle. */
function glide(t: number, k: Clock, w: Works): View {
  const stops: [number, View][] = [
    [k.food - .2, [380, 330, .95]], [k.food + .7, [414, 279, 1.12]], [k.oxygen + 1, [428, 279, 1.12]], [k.pumps + .5, [486, 270, 1]], [k.turbine - .35, [500, 272, 1]],
    [k.turbine + .9, [716, 330, 1.18]], [k.pockets + .2, [800, 470, 1.42]], [w.drop(1), [806, 500, 1.42]], [k.pull - .3, [880, 720, 1.24]], [k.pull + .5, [872, 724, 1.24]],
  ];
  return [0, 1, 2].map(i => through(t, ...stops.map(([at, v]): [number, number] => [at, v[i]]))) as View;
}

function works_(c: Pen, t: number, k: Clock, w: Works) {
  const [x, y, zoom] = glide(t, k, w);
  c.drawImage(ground("water"), 0, 0, W, H);
  camera(c, x, y, zoom, () => {
    // By the time we draw back, the water belongs to the machine.
    faded(c, ease(t, k.pull - .4, .85), () => sea(c));
    machine(c, t, w);
  });
  const on = (px: number, py: number): Spot => [W / 2 + (px - x) * zoom, H / 2 + (py - y) * zoom];
  const first = on(...seat(0)), dock = on(...DOCK), middle = on(PUMPS[1], Y), wheel = on(TURBINE, Y), en = !!tr("", "en");
  // Each part is named as the voice comes to it, and only that one.
  name(c, tr("电子", "Electrons"), Math.max(en ? 164 : 0, first[0] - 80), first[1] - 104, during(t, k.food + .3, k.oxygen + .05, .3), mix(C.electron, C.ink, .25));
  name(c, tr("氧", "Oxygen"), dock[0] - (en ? 132 : 84), dock[1] + 6, during(t, k.oxygen, k.pumps + .05, .3), C.selfish);
  name(c, tr("泵", "Pumps"), middle[0], middle[1] + 118, during(t, k.pumps, k.turbine + .05, .3));
  name(c, tr("涡轮", "Turbine"), Math.min(828, wheel[0] + (en ? 210 : 180)), wheel[1] + 112, during(t, k.turbine, w.drop(0) + .1, .3));
  name(c, "ATP", 748, 176, during(t, w.drop(0), k.pull - .1, .3), mix(C.energy, C.ink, .62));
  muscled(c, t, k, w);
}
const name = (c: Pen, text: string, x: number, y: number, k: number, ink: string = C.ink) => tag(c, text, x, y, k, { size: 36, ink });
/** The muscle keeps its name while we draw back from it. */
function muscled(c: Pen, t: number, k: Clock, w: Works) {
  const s = seatAt(t, k, w), zoom = s.scale * FINE;
  name(c, tr("肌肉", "Muscle"), s.seen[0] + (1136 - WHOLE.x) * zoom, s.seen[1] + (624 - WHOLE.y) * zoom, during(t, k.pull - .15, k.climb + .1, .3), mix(C.ok, C.ink, .5));
}

// ---------- out through the thigh, and up the steps ----------

/** The machine's window in the thigh: its middle, down from the hip, and its scale there. */
const DOWN = 122, FINE = 104 / WHOLE.rx;

/** How many steps have been climbed. */
function steps(t: number, k: Clock) {
  const landed = k.climb + .85, done = k.over + .1;
  if (t < landed) return .4 + .6 * clamp((t - k.pull - .4) / (landed - k.pull - .4));
  const pace = (TOP) / (done - landed);
  return 1 + Math.min(TOP, pace * (t - landed));
}

/** Where the walker's own units lie on the frame: a point of theirs, where it is seen, how large, and how far turned. */
interface Seat { at: Spot; seen: Spot; scale: number; turn: number }
function seatAt(t: number, k: Clock, w: Works): Seat & { out: number } {
  const p = pose(steps(t, k)), a = p.near.thigh;
  const middle: Spot = [p.hip[0] + DOWN * Math.sin(a), p.hip[1] + DOWN * Math.cos(a)];
  // The view of the steps, once the machine has gone back into the leg. Then it closes in on the face.
  const near = ease(t, k.over - .6, k.inhale + .6 - k.over + .6), wide = ease(t, k.ten - .2, k.over - k.ten);
  const far = lerp(.42, .325, ease(t, k.climb + .5, k.spend - k.climb)), scale = far * (1.3 / far) ** near;
  const nose = onBody(p.hip, NOSE.x, NOSE.y), cx = lerp(430, 1010, wide), cy = lerp(-600, -1190, wide);
  const face: Spot = [lerp(W / 2 + (nose[0] - cx) * far, 300, near), lerp(H / 2 + (nose[1] - cy) * far, 250, near)];
  const seen: Spot = [face[0] + (middle[0] - nose[0]) * scale, face[1] + (middle[1] - nose[1]) * scale];
  // First back until the whole machine is in view, everything in it running, and then until the leg is.
  const [gx, gy, gz] = glide(t, k, w), back = ease(t, k.pull + .5, k.climb - k.pull - .45), out = ease(t, k.climb + .1, 1.15);
  const whole = .545, big = gz / FINE * (whole / gz) ** back * (scale * FINE / whole) ** out;
  const from: Spot = [W / 2 + (WHOLE.x - gx) * gz * (1 - back), H / 2 + (WHOLE.y - gy) * gz * (1 - back) - 14 * back];
  return { at: middle, seen: [lerp(from[0], seen[0], out), lerp(from[1], seen[1], out)], scale: big, turn: (a - Math.PI / 2) * (1 - out), out };
}

/** Below this size the machine is painted here first and then shrunk: its pieces were not made to be tiny. */
const SMALL = .3;
function small(t: number, w: Works) {
  const sheet = cached("relay-small", () => plate(2 * WHOLE.rx * SMALL, 2 * WHOLE.ry * SMALL, () => {})), p = sheet.getContext("2d")!;
  p.save();
  p.scale(SMALL, SMALL);
  p.translate(WHOLE.rx - WHOLE.x, WHOLE.ry - WHOLE.y);
  p.clearRect(-900, -200, 3000, 2000);
  machine(p, t, w);
  p.restore();
  return sheet;
}

function outside(c: Pen, t: number, k: Clock) {
  const w = works(k), u = steps(t, k), p = pose(u), s = seatAt(t, k, w), at = (t: number) => pose(steps(t, k)).hip;
  const shut = ease(t, k.ten - .55, .5), warm = ease(t, k.over - .4, 2);
  const engine = () => {
    const all = new Path2D();
    // Its edge comes into view only once there is more than the muscle to see.
    const wide = 1 + .5 * (1 - ease(t, k.pull + .5, .8 * (k.climb - k.pull - .45)));
    all.ellipse(WHOLE.x, WHOLE.y, WHOLE.rx * wide, WHOLE.ry * wide, 0, 0, 7);
    c.save();
    c.translate(0, DOWN);
    c.rotate(Math.PI / 2);
    // It closes like an eye, before the figure is small.
    c.scale(FINE * (1 - shut), FINE * (1 - shut));
    c.translate(-WHOLE.x, -WHOLE.y);
    c.save();
    c.clip(all);
    sea(c);
    if (s.scale * FINE > SMALL) machine(c, t, w);
    else c.drawImage(small(t, w), WHOLE.x - WHOLE.rx, WHOLE.y - WHOLE.ry, 2 * WHOLE.rx, 2 * WHOLE.ry);
    c.restore();
    lens(c, all, 1);
    c.restore();
  };
  sky(c, warm);
  c.save();
  c.translate(...s.seen);
  c.rotate(s.turn);
  c.scale(s.scale, s.scale);
  c.translate(-s.at[0], -s.at[1]);
  // While the machine still fills the frame there is nothing else to see.
  if (s.scale > 5.2) {
    c.translate(...p.hip);
    c.rotate(-p.near.thigh);
    engine();
    c.restore();
    muscled(c, t, k, w);
    return;
  }
  flight(c);
  const breaths = breathing(k), left = 1 - clamp((t - k.ten - .5) / (k.over - k.ten - .4));
  outlook(c, t, s.scale);
  const chest = breaths.reduce((a, b) => a - 1.2 * during(t, b - .1, b + .9, .45), 1);
  // What has been breathed out stays where it was while they walk on past it.
  puffs(c, t, breaths, at, C.card);
  walker(c, p, s.scale, chest, shut < 1 ? engine : undefined, { t, left, seen: ease(t, k.ten - .7, .5) * (1 - ease(t, k.over + .1, .6)) });
  exhale(c, t, breaths, at, clamp(.42 / s.scale));
  const [nx, ny] = onBody(p.hip, NOSE.x + 2, NOSE.y + 1);
  given(c, t, k.inhale - 1.1, nx, ny);
  c.restore();
  const label = ease(t, k.ten - .3, .4) * (1 - ease(t, k.breathe - .3, .4));
  const on = ([x, y]: Spot): Spot => [s.seen[0] + (x - s.at[0]) * s.scale, s.seen[1] + (y - s.at[1]) * s.scale];
  const [bx, by] = on(onBody(p.hip, 372, 430)), [mx, my] = on([nx, ny]);
  faded(c, label, () => line(c, `M${bx - 60} ${by}H${bx}`, C.ink, 2.4));
  tag(c, tr("10 公斤脂肪", "10 kg of fat"), bx - 158, by, label, { size: 30 });
  tag(c, "CO₂", mx + 120, my + 92, ease(t, breaths[0] + .2, .3) * (1 - ease(t, k.inhale - .1, .5)), { size: 34 });
  tag(c, tr("氧气", "Oxygen"), 650, 70, ease(t, k.waste, .4), { size: 34, ink: C.selfish });
  muscled(c, t, k, w);
}
/** Three breaths while the voice says so, the last one as we come close. */
const breathing = (k: Clock) => [0, 1, 2].map(i => k.breathe + .1 + i * (k.over + .1 - k.breathe) / 2.4);

// ---------- the turbine and its plan ----------

/** Under the turbine, which hangs above it. */
const RIBBON = 412;
/** The turbine's height before it comes apart, and where its ring is. */
const TALL = 438, RING: Spot = [496, 114];
const ABOVE = crowd(31, 26, { x0: -20, y0: 8, x1: 980, y1: 42 });
/** A place in the gene (between its letters) where all four kinds stand close together. */
const RICH = 60.6;

function plans(c: Pen, t: number, k: Clock, arrive: number) {
  // First the turbine leaves, and then the line rises into its place.
  const gone = ease(t, k.kinds - 1.3, .9), sink = ease(t, k.kinds - .75, 1), dark = ease(t, k.next - .5, 1.3), key = 1 - ease(t, k.next - .3, .5);
  const first = k.kinds + .3, step = (k.how - first - .1) / 4, lit = [0, 1, 2, 3].map(i => during(t, first + i * step, first + (i + 1) * step + .06, .1));
  c.drawImage(ground("water"), 0, 0, W, H);
  if (sink < 1) {
    // Whole, in parts, and whole again. It turns until it comes apart, and once more when it is back.
    const from = k.parts - .4, back = k.fit + .2, apart = ease(t, from, 1.05) * (1 - ease(t, back, 1.05)), smaller = ease(t, k.plan - .1, 1);
    const still = Math.ceil((k.parts - k.look) * .3 + .3), turn = t < from ? still - .3 * (from - t) : still + .3 * Math.max(0, t - back - 1.05);
    // At first it is where we know it from, in its membrane, with the protons that drive it.
    faded(c, 1 - ease(t, from - .3, .6), () => {
      const [x, y] = RING, thick = TALL * .25;
      membrane(c, { x0: -40, x1: W + 40, y, thick, t, gaps: [synthaseGap(x, thick)] });
      for (const [px, py] of ABOVE(t)) if (Math.abs(px - x) > 60) proton(c, px, py, 9.5);
      const run = (turn * 8 % 1 + 1) % 1, [ex, ey] = SYNTHASE_ENTRY[0], [, my] = SYNTHASE_ENTRY[1];
      proton(c, x + ex * TALL, y + lerp(ey - .06, my, run) * TALL, 9.5);
    });
    ribbon(c, lerp(RIBBON, 206, sink), lerp(78, 124, sink), slid(t, k), ease(t, k.plan + .1, k.long + .5 - k.plan), lit, 0);
    const high = lerp(TALL, 288, apart) * lerp(.86, 1, arrive) * lerp(1, .6, smaller);
    pieces(c, t, lerp(RING[0], W / 2, apart), lerp(RING[1], 116, apart) - 640 * gone ** 1.6 - 10 * smaller, high, apart, turn, riding(turn));
  }
  four(c, W / 2, 396, 84, 150, i => ease(t, first + i * step, .3) * key, mix(C.electron, C.ink, .3), false);
  faded(c, dark, () => {
    water(c, t);
    molecules(c, t, .55);
    river(c, t, ease(t, k.next - .3, 1.8), 1 - .6 * ease(t, k.named - .4, .7));
  });
  // The line itself goes down into the dark, and only its letters are still seen.
  const deep = ease(t, k.next - .4, k.named - k.next + .2);
  if (sink >= 1) faded(c, 1 - ease(t, k.named - .45, .45), () => ribbon(c, lerp(206, 285, deep), lerp(124 * (1 + .12 * ease(t, k.how, k.next - k.how)), 96, deep), slid(t, k), 1, lit, dark));
  four(c, W / 2, 285, 110, 150, i => ease(t, k.named - .15 + .14 * i, .4), C.paper, false);
}
/** The line runs past, and slows down where it is looked at closely. */
const slid = (t: number, k: Clock) => RICH - 1.15 * Math.max(0, k.kinds - t) + .16 * Math.max(0, t - k.kinds);
