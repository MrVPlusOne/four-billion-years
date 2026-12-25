// A painted mammoth on jointed legs. Its gait is a walking elephant's, read off the 24 photographs
// of one stride in Eadweard Muybridge, Animal Locomotion (1887), plate 733, public domain:
// https://commons.wikimedia.org/wiki/File:Elephant_walking_(rbm-QP301M8-1887-733).jpg
// How its body tips, its head nods and its trunk swings was measured on a bull walking past a camera:
// https://commons.wikimedia.org/wiki/File:Elephant_marching_along.webm
// The legs turn only at their joints, and a foot on the ground stays where it was put down.
import { brushRandom, line, type Pen } from "../../sims/illustration";
import { C, clamp, ease, lerp, mix, wash } from "../kit";
import type { Point } from "../molecules-art";
import { body, haunch, head, legs, shoulder, trunk, tusk } from "./plates";

const { sin, cos, PI, hypot, atan2 } = Math;

/** Seconds from one step of a foot to its next, and the share of them it stands. */
export const STRIDE = 3.5, STAND = .72;
/** How far the body travels over a standing foot, in the painting's own units. */
const REACH = 318;
/** Units of the painting the animal covers in a second. */
export const PACE = REACH / STAND / STRIDE;
/** Where the soles touch the ground in the painting. */
export const GROUND = 1026;

interface Leg {
  art: readonly HTMLImageElement[];
  shank: readonly number[];
  foot: readonly number[];
  /** The joints as painted: elbow or knee, then wrist or ankle. */
  top: Point;
  end: Point;
  /** Shoulder or hip, under the coat. */
  root: Point;
  upper: number;
  /** From the wrist or ankle to the front and the back edge of the sole. */
  toe: Point;
  heel: Point;
  fore: boolean;
  /** Its place in the stride. Each hind foot lands, then the forefoot of the same side. */
  phase: number;
}
const far: Leg[] = [
  { art: legs.farHind, shank: [1172, 600, 251, 405], foot: [1172, 871, 251, 177], top: [1325, 700], end: [1295, 945], root: [1452, 505], upper: 222, toe: [-88, 80], heel: [62, 80], fore: false, phase: .5 },
  { art: legs.farFore, shank: [592, 560, 286, 435], foot: [592, 867, 286, 181], top: [765, 690], end: [700, 935], root: [872, 512], upper: 222, toe: [-74, 88], heel: [66, 88], fore: true, phase: .31 },
];
const near: Leg[] = [
  { art: legs.nearHind, shank: [1382, 560, 351, 445], foot: [1382, 867, 351, 181], top: [1500, 700], end: [1625, 945], root: [1510, 505], upper: 222, toe: [-68, 80], heel: [80, 80], fore: false, phase: 0 },
  { art: legs.nearFore, shank: [842, 560, 226, 435], foot: [842, 853, 226, 195], top: [950, 690], end: [955, 935], root: [932, 512], upper: 222, toe: [-72, 90], heel: [82, 90], fore: true, phase: .81 },
];

// One swing of a forefoot and a hind foot in nine steps: how far forward, how much higher, and the foot's tilt in degrees.
const swing = {
  fore: { on: [0, .2, .39, .56, .71, .82, .9, .96, 1], up: [0, 12, 26, 38, 52, 66, 66, 38, 0], tilt: [-44, -56, -57, -53, -46, -37, -25, -8, 12] },
  hind: { on: [0, .2, .39, .57, .72, .85, .94, .98, 1], up: [0, 8, 18, 27, 31, 28, 20, 9, 0], tilt: [-48, -53, -45, -33, -22, -11, -2, 7, 12] },
};
/** A smooth curve through evenly spaced values. */
function through(values: number[], u: number) {
  const x = clamp(u) * (values.length - 1), i = Math.min(values.length - 2, Math.floor(x)), k = x - i;
  const [a, b, c, d] = [-1, 0, 1, 2].map(j => values[clamp(i + j, 0, values.length - 1)]);
  return b + .5 * k * (c - a + k * (2 * a - 5 * b + 4 * c - d + k * (3 * (b - c) + d - a)));
}
const turned = ([x, y]: Point, a: number): Point => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)];

/** Wrist or ankle, and the foot's tilt, at a point of the stride. The body is held still. At `rest` 1 a standing foot is flat. */
function step(leg: Leg, stride: number, rest: number): { at: Point; tilt: number } {
  const p = ((stride - leg.phase) % 1 + 1) % 1, middle = leg.root[0] + (leg.fore ? 4 : 26);
  const standing = (q: number) => {
    const under = middle + REACH * (q / STAND - .5);
    const tilt = PI / 180 * (12 * (1 - ease(q, 0, .06)) - (1 - rest) * (leg.fore ? 44 : 48) * ease(q, STAND * .7, STAND * .3));
    // Landing on the heel, leaving from the toe: that edge of the sole does not move.
    const edge = tilt > 0 ? leg.heel : leg.toe, [dx, dy] = turned(edge, tilt);
    return { at: [under + edge[0] - dx, GROUND - dy] as Point, tilt };
  };
  if (p <= STAND) return standing(p);
  const u = (p - STAND) / (1 - STAND), k = leg.fore ? swing.fore : swing.hind, a = standing(STAND).at, b = standing(0).at;
  const on = through(k.on, u);
  return { at: [lerp(a[0], b[0], on), lerp(a[1], b[1], on) - through(k.up, u)], tilt: PI / 180 * through(k.tilt, u) };
}

/** The body sinks as each pair of legs takes the weight, and rises over it. */
const heave = (stride: number) => 13 * cos(4 * PI * stride + .5);
/** The front end drops as a forefoot takes the weight, more on the near side, and comes up again. */
const tip = (stride: number) => -.018 * cos(4 * PI * (stride - .85)) - .011 * cos(2 * PI * (stride - .85));
/** The mass goes ahead over the standing foot before the next one comes down, and is held back as it does. */
const surge = (stride: number) => -13 * cos(4 * PI * (stride - .77));
/** The head keeps steadier than the body. It nods once a stride, a third of a stride after the near forefoot lands. */
const nod = (stride: number) => -.034 * cos(2 * PI * (stride - 1.16)) - .008 * cos(4 * PI * (stride - .9));

/** Shoulder or hip, elbow or knee, wrist or ankle, and the tilt of the foot. */
function pose(leg: Leg, stride: number, rest = 0) {
  const { at, tilt } = step(leg, stride, rest), lower = hypot(leg.end[0] - leg.top[0], leg.end[1] - leg.top[1]);
  const [rx, ry0] = leg.root, ry = ry0 + heave(stride), dx = at[0] - rx, dy = at[1] - ry, d = Math.min(hypot(dx, dy), leg.upper + lower - .5);
  // The elbow bends backwards, the knee forwards.
  const open = Math.acos(clamp((leg.upper ** 2 + d ** 2 - lower ** 2) / (2 * leg.upper * d), -1, 1));
  const a = atan2(dy, dx) + (leg.fore ? -open : open);
  return { root: [rx, ry] as Point, joint: [rx + leg.upper * cos(a), ry + leg.upper * sin(a)] as Point, at, tilt };
}
function limb(c: Pen, leg: Leg, stride: number, rest: number) {
  const { root: [rx, ry], joint, at, tilt } = pose(leg, stride, rest);
  const turn = atan2(at[1] - joint[1], at[0] - joint[0]) - atan2(leg.end[1] - leg.top[1], leg.end[0] - leg.top[0]);
  line(c, `M${rx} ${ry + 60}L${joint[0]} ${joint[1]}`, mix(C.ink, "#453d35", leg.phase === .5 || leg.phase === .31 ? .3 : .62), 128);
  const piece = (i: 0 | 1, angle: number) => {
    const box = i ? leg.foot : leg.shank;
    c.save();
    c.translate(at[0], at[1]);
    c.rotate(angle);
    c.drawImage(leg.art[i], box[0] - leg.end[0], box[1] - leg.end[1], box[2], box[3]);
    c.restore();
  };
  piece(1, tilt);
  piece(0, turn);
}

/** The coat over a near shoulder or haunch goes with the bone below it, and is pushed up while the leg carries. */
function over(c: Pen, leg: Leg, stride: number, art: HTMLImageElement, [x, y, w, h]: readonly number[], [px, py]: Point, give: number) {
  const { at } = step(leg, stride, 0), p = ((stride - leg.phase) % 1 + 1) % 1;
  c.save();
  c.translate(px, py - (p < STAND ? 19 * sin(PI * p / STAND) : -8 * sin(PI * (p - STAND) / (1 - STAND))));
  c.rotate(give * (leg.root[0] - at[0]) / (at[1] - leg.root[1]));
  c.drawImage(art, x - px, y - py, w, h);
  c.restore();
}

/** The trunk hangs and swings: each hand's breadth turns a little further than the one above, and later. */
function hanging(c: Pen, stride: number, clock: number, lift: number) {
  const n = 54, tall = 540 / n, k = trunk.naturalHeight / 540;
  c.save();
  c.translate(508, 420);
  for (let i = 0; i < n; i++) {
    const s = Math.max(0, i / n - .05), turn = s ** 1.15 * (.27 * (1 - .5 * lift) * cos(2 * PI * (stride - 1.12) - 1.5 * s) + .11 * sin(.83 * clock - 1.6 * s + 1) + .12 * lift) + .1 * s ** 5 * sin(1.7 * clock);
    c.save();
    c.rotate(turn);
    // Each slice reaches a little under the next.
    c.drawImage(trunk, 0, i * tall * k, trunk.naturalWidth, Math.min(tall + 2.5, 540 - i * tall) * k, 380 - 508, 0, 300, Math.min(tall + 2.5, 540 - i * tall));
    c.restore();
    c.translate(-tall * sin(turn), tall * cos(turn));
  }
  c.restore();
}

// Locks of the long coat along its lower edge. They hang over the tops of the legs and swing with wind and step.
const locks = (() => {
  const random = brushRandom(733), hem: Point[] = [[640, 520], [700, 610], [770, 700], [850, 742], [1010, 742], [1090, 742], [1200, 782], [1330, 772], [1440, 792], [1540, 782], [1625, 726]];
  return Array.from({ length: 430 }, () => {
    const u = random() * (hem.length - 1), i = Math.floor(u), [a, b] = [hem[i], hem[i + 1]];
    return {
      x: lerp(a[0], b[0], u - i) + 14 * (random() - .5), y: lerp(a[1], b[1], u - i) - 74 * random() ** 1.5,
      long: 38 + 74 * random() ** 2, bend: random() - .5, own: 7 * random(), wide: 1.8 + 2.6 * random(),
      ink: mix(mix("#4f463c", "#23211f", random()), "#6f6250", .4 * random()),
    };
  });
})();
function coat(c: Pen, t: number, stride: number) {
  for (const h of locks) {
    const sway = 9 + 7 * sin(1.9 * t + h.own + h.x * .008) + 11 * sin(4 * PI * stride + h.x * .01) * (.4 + h.long / 110);
    const d = `M${h.x} ${h.y}q${4 * h.bend} ${.5 * h.long} ${8 * h.bend + sway * h.long / 90} ${h.long}`;
    line(c, d, "#211d1a", h.wide + 1.4);
    line(c, d, h.ink, h.wide);
  }
}

// Snow caught in the fur of its back and brow.
const rime = (() => {
  const random = brushRandom(41), back: Point[] = [[470, 200], [560, 96], [690, 76], [790, 122], [900, 116], [1060, 160], [1230, 262], [1410, 304], [1560, 392], [1630, 520]];
  return Array.from({ length: 260 }, () => {
    const u = random() * (back.length - 1), i = Math.floor(u), [a, b] = [back[i], back[i + 1]], down = random() ** 2;
    return { x: lerp(a[0], b[0], u - i) + 16 * (random() - .5), y: lerp(a[1], b[1], u - i) + 10 + 74 * down, long: 8 + 26 * random(), fade: 1 - .7 * down, own: random() };
  });
})();

/** Where the animal stands at second `t`, if its trunk side passes `x` at second 0: painting units to the left of there. */
export const walked = (t: number) => PACE * t;

/** Paint the walking animal in the painting's own units (1920 × 1080). It moves left by `walked(t)`.
 * Its coat hangs in the wind by `clock`, which goes on when the walk halts, and `lift` from 0 to 1 raises its head. */
export function mammoth(c: Pen, t: number, { clock = t, lift = 0 } = {}) {
  const stride = t / STRIDE;
  c.save();
  c.translate(-walked(t), 0);
  for (const leg of [...far, ...near]) limb(c, leg, stride, lift);
  // The body rises over each standing pair and tips a little from end to end. The legs reach up under the coat.
  // Standing, it leans back a little, and forward again before the first foot lifts.
  c.translate(1200 + surge(stride) * (1 - lift) + 20 * lift, 620);
  c.rotate(tip(stride));
  c.translate(-1200, -620 + heave(stride) - 5 * lift * sin(1.7 * clock));
  c.drawImage(body, 90, 50, 1640, 910);
  over(c, near[0], stride, haunch, [1320, 350, 350, 500], [1490, 380], .19);
  over(c, near[1], stride, shoulder, [800, 290, 320, 520], [960, 330], .24);
  c.save();
  c.translate(790, 350);
  const bow = nod(stride) - tip(stride) + .1 * lift;
  c.rotate(bow);
  c.translate(-790, -350);
  c.drawImage(head, 90, 50, 770, 910);
  c.save();
  // It hangs straight down, whatever the head does.
  c.translate(508, 440);
  c.rotate(-.6 * bow);
  c.translate(-508, -440);
  hanging(c, stride, clock, lift);
  c.restore();
  c.drawImage(tusk, 400, 390, 260, 400);
  c.restore();
  for (const { x, y, long, fade, own } of rime) line(c, `M${x} ${y}q${.5 * long} ${.12 * long} ${long} ${.62 * long}`, wash("#dfe5ea", .62 * fade), 2 + 3.4 * own);
  coat(c, clock, stride);
  c.restore();
}

// Once on its way it halts with all four feet on the ground, looks up, and walks on.
const slow = 4.6, halt = 5.3, away = 8.2, off = 9.4, late = off - (halt + .6);
/** The walk's clock at second `t` of a walk with a halt in it. */
export function halting(t: number) {
  if (t < slow) return t;
  if (t < slow + 1.4) return t - (t - slow) ** 2 / 2.8;
  if (t < away) return halt;
  return t < off ? halt + (t - away) ** 2 / 2.4 : t - late;
}
/** The second at which that walk's clock shows `w`. */
export function reached(w: number) {
  if (w < slow) return w;
  if (w < halt) return slow + 1.4 * (1 - Math.sqrt(1 - (w - slow) / .7));
  return w < halt + .6 ? away + Math.sqrt(2.4 * (w - halt)) : w + late;
}
/** How far its head is raised during the halt, from 0 to 1. */
export const looking = (t: number) => ease(t, slow + .5, 1.3) * (1 - ease(t, away - .6, 1.3));

/** Footprints left on the snow by second `t`, newest last: place in painting units and second. */
export function prints(from: number, t: number) {
  const found: { x: number; at: number; near: boolean }[] = [];
  for (const leg of [...far, ...near]) {
    for (let n = Math.floor(from / STRIDE - leg.phase); ; n++) {
      const at = (n + leg.phase) * STRIDE;
      if (at > t) break;
      if (at >= from) found.push({ x: leg.root[0] + (leg.fore ? 4 : 26) - REACH / 2 - walked(at), at, near: near.includes(leg) });
    }
  }
  return found.sort((a, b) => a.at - b.at);
}
