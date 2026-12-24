// The title, then one starred oxygen atom: out of the air, along the blood, into a
// mitochondrion and its last machine, and what it has become when it comes out.
import type { Pen } from "../../sims/illustration";
import { line } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, camera, clamp, drawn, during, ease, faded, lerp, mix, say, through } from "../kit";
import { tr } from "../../i18n";
import { carbonDioxide, electron, oxygen, proton, water } from "../membrane";
import { bead, word } from "../membrane-art";
import { titleCard } from "../replicators/origin";
import { BEAN_AT, DOOR, MACHINE, REST, along, body, bread, brush, drop, machine, nearest, pocket, rider, star, starTip, starred, type Spot } from "./oxygen-art";
import { morning } from "./oxygen-title";

export function paint(c: Pen, t: number, m: Moments) {
  const at = m("title"), tag = m("tag");
  if (t < tag + .35) {
    morning(c, t, ease(t, at - 2, tag - at + 4), ease(t, tag - 1.5, 2.2), [at - .1, at + 2.5], tag - 1.2);
    // The English title is a long one: a little smaller, it keeps clear of the edges.
    const fit = tr("zh", "en") === "zh" ? 1 : .9;
    c.save();
    c.translate(W / 2 * (1 - fit), 404 * (1 - fit));
    c.scale(fit, fit);
    titleCard(c, t, at, tag, tr("四十亿年", "Four Billion Years"), tr("第三集 · 膜上的电池", "Episode 3 · The Membrane Battery"));
    c.restore();
  }
  // The two sources of oxygen stay until the electrons are named, and only then do we go back in.
  const job = m("water", "接住电子", "It catches") - .5;
  let held: Held = [0, 0, 0, 0];
  if (t > tag - .35 && t < m("breathwater") + 1.4) faded(c, ease(t, tag - .35, .7), () => { held = journey(c, t, m); });
  if (t > m("breathwater") - .5 && t < job + .7) used(c, t, m, job, held);
  if (t > job) catching(c, t, m, job);
}

/** The molecule we ride with, on the frame: where, how large, how turned. */
type Held = [x: number, y: number, r: number, angle: number];
/** A stop on the way of a camera: second, centre, doublings of zoom. */
type View = [at: number, x: number, y: number, zoom: number];
const view = (t: number, ...stops: View[]) => [1, 2, 3].map(i => through(t, ...stops.map((s): [number, number] => [s[0], s[i]]))) as [number, number, number];

const START: Spot = [22, 0];
/** Centre and zoom of the view that holds the lung, the vessel and the muscle cell at once. */
const MAP = [860, 432, -.98] as const;

// ---------- in with the breath ----------

function journey(c: Pen, t: number, m: Moments): Held {
  const tag = m("tag"), painted = m("tag", "画上一颗星", "paint a star"), leave = m("tag", "它跟着血液", "It travels");
  const enter = m("tag", "进了一个细胞", "enters a cell"), slip = m("tag", "再钻进", "and slips"), named = m("tag", "线粒体", "a mitochondrion"), deep = m("breathwater");
  // One look at the whole way, held while the molecule makes it: the sac, the vessel, the muscle cell.
  const aboard = leave + .65, off = Math.max(enter - .05, aboard + 1.05), sink = Math.max(slip - .1, off + .75), DRIFT = 46;
  // The red cell that will carry it passes the sac just as it comes through the wall.
  const s0 = nearest(505, -46), s1 = nearest(1180, 455), ride = s1 - s0 - DRIFT * (off - aboard);
  const s = s0 + DRIFT * (t - aboard) + ride * ease(t, aboard - .1, off - aboard + .15);
  const cell = along(s);

  let x = START[0] + 5 * Math.sin(t * 1.1), y = START[1] + 6 * Math.sin(t * .8);
  const cross = ease(t, leave - .1, aboard - leave + .1);
  x = lerp(x, cell[0], cross);
  y = lerp(y, cell[1], cross);
  const out = ease(t, off, .8), inside: Spot = [1196 + 5 * Math.sin(t * 1.3), 640 + 4 * Math.sin(t * 1.7)];
  x = lerp(x, inside[0], out);
  y = lerp(y, inside[1], out);
  const settle = ease(t, sink, 1.4);
  x = lerp(x, REST[0], settle);
  y = lerp(y, REST[1], settle);

  const [cx, cy, z] = view(t, [leave - .3, 20, 0, .12], [leave + .9, ...MAP], [sink - .1, ...MAP], [sink + 1.6, BEAN_AT[0], BEAN_AT[1] + 24, .97], [deep - .2, BEAN_AT[0] - 4, BEAN_AT[1] + 22, 1], [deep + 1.3, REST[0] + 20, REST[1] - 20, 3.2]);
  const zoom = 2 ** z, spot = (u: number, v: number): Spot => [W / 2 + (u - cx) * zoom, H / 2 + (v - cy) * zoom];
  camera(c, cx, cy, zoom, () => body(c, t, s));

  // Other oxygen in the same breath.
  faded(c, 1 - ease(t, leave, .8), () => {
    for (const [u, v, a, k] of [[-300, -140, .4, .5], [250, -170, 2, .42], [-250, 170, 1.1, .46], [260, 165, -.5, .5]]) {
      const [px, py] = spot(u + 14 * Math.sin(t * .7 + a * 5), v + 12 * Math.cos(t * .6 + a * 3));
      faded(c, .62, () => oxygen(c, px, py, 70 * k, { angle: a + .3 * Math.sin(t * .5 + a) }));
    }
  });
  const [px, py] = spot(x, y);
  const r = through(t, [leave - .1, 74], [aboard, 27], [sink, 27], [sink + 1.5, 29], [deep + 1, 27]), angle = .12 * Math.sin(t * .9) + .5 * Math.sin(t * .7) * cross * (1 - settle);
  const k = clamp((t - painted) / .95);
  if (t < deep - .3) rider(c, px, py, r, angle, k);
  // A brush comes in, paints, and goes.
  const there = ease(t, painted - .5, .5) * (1 - ease(t, painted + .95, .45));
  if (there > 0) {
    const [u, v] = starTip(.68 * r * .9, Math.min(k, .999)), away = 1 - there;
    brush(c, px - .82 * r * Math.cos(angle) + u + 520 * away, py - .82 * r * Math.sin(angle) + v - 420 * away, .1 * Math.sin(t * 9) * there);
  }
  say(c, "O₂", px, py + 118, { size: 46, weight: 700, alpha: during(t, tag + .25, leave + .1) });
  for (const [text, u, v, from] of [[tr("肺", "Lung"), 110, 190, leave + .5], [tr("血液", "Blood"), 800, 352, leave + .5], [tr("肌肉细胞", "Muscle cell"), 1500, 622, enter]] as const) {
    say(c, text, ...spot(u, v), { size: 32, weight: 650, alpha: during(t, from, sink + .5) });
  }
  say(c, tr("线粒体", "Mitochondrion"), W / 2, 446, { size: 42, weight: 700, alpha: during(t, named - .1, deep + .25) });
  return [px, py, r, angle];
}

// ---------- used ----------

function used(c: Pen, t: number, m: Moments, job: number, held: Held) {
  const deep = m("breathwater"), shown = m("water"), question = m("water", "那二氧化碳", "Then where");
  // Coming out of the mitochondrion's own scale, and at the end into the machine.
  const [vx, vy, vz] = view(t, [deep - .5, 470, 330, -1.9], [deep + 1.2, 488, 232, .46], [shown - .2, 488, 232, .5], [shown + 1.3, 577, 385, 1], [question - .2, 577, 388, 1.02], [question + 1.2, 620, 560, .38]);
  const zoom = 2 ** vz, spot = (u: number, v: number): Spot => [W / 2 + (u - vx) * zoom, H / 2 + (v - vy) * zoom];
  const world = (sx: number, sy: number): Spot => [620 + (sx - W / 2) / 2 ** .38, 560 + (sy - H / 2) / 2 ** .38];
  const go = ease(t, deep + .75, 1), light = ease(t, deep + 1.5, .5) * (1 - ease(t, shown - .35, .6)) * (.86 + .14 * Math.sin(t * 2.6));

  const from: Spot = [430, 374 + 3 * Math.sin(t * 1.4)];
  faded(c, ease(t, deep + .2, .55), () => {
    camera(c, vx, vy, zoom, () => machine(c, t, light, () => {
      if (go > 0 && go < 1) {
        const x = through(go, [0, from[0]], [.5, 520], [1, DOOR[0]]), y = through(go, [0, from[1]], [.5, 348], [1, DOOR[1]]);
        rider(c, x, y, lerp(26, 11, ease(go, .45, .5)), .5 * go);
      }
      if (t < shown - .2) return;
      // Out they come: one oxygen atom each.
      const out = ease(t, shown - .15, .9), aside = ease(t, question - .1, 1.2), home = world(196, 190);
      const grow = ease(out, .1, .7), r = lerp(10, 26, grow);
      faded(c, (1 - ease(aside, 0, .35)) * .85, () => water(c, lerp(DOOR[0], 462, out), lerp(DOOR[1], 412, out) + 3 * Math.sin(t), r, { angle: -.3 + .2 * Math.sin(t * .8) }));
      const x = lerp(lerp(DOOR[0], 560, out), home[0], aside), y = lerp(lerp(DOOR[1], 402, out), home[1], aside) + 3 * Math.sin(t * 1.2);
      faded(c, 1 - ease(t, job - .2, .4), () => starred(c, x, y, lerp(r, 50 / 2 ** .38, aside), .12 * Math.sin(t * .9)));
    }));
  });
  // The molecule itself stays in full view while the world changes scale behind it.
  if (t > deep - .3 && go <= 0) {
    const k = ease(t, deep - .1, .85), [x, y] = spot(...from);
    rider(c, lerp(held[0], x, k), lerp(held[1], y, k), lerp(held[2], 26 * zoom, k), lerp(held[3], 0, k));
  }
  say(c, tr("线粒体膜上的机器", "A machine in the membrane"), ...spot(MACHINE[0] - 20, 398), { size: 28, weight: 650, alpha: during(t, deep + 1, shown - .1) });
  const [wx, wy] = spot(560, 402);
  say(c, tr("水", "Water"), wx, wy + 114, { size: 50, weight: 700, alpha: during(t, shown + .15, question + .1) });
  carbon(c, t, m, job, spot(728, 402));
}

/** Not carbon dioxide first. Then where that one's own oxygen came from. */
function carbon(c: Pen, t: number, m: Moments, job: number, [gx, gy]: Spot) {
  const no = m("water", "不是二氧化碳", "doesn't go straight"), question = m("water", "那二氧化碳", "Then where");
  const foods = m("water", "来自食物", "From your food"), wet = m("water", "和身体里的水", "and from water already");
  const here = ease(t, no - .1, .5), asked = ease(t, question - .1, 1.2), crossed = ease(t, no + .45, .4);
  faded(c, here * (1 - ease(t, job - .2, .4)), () => {
    const x = lerp(gx, 625, asked), y = lerp(gy, 168, asked) + 3 * Math.sin(t * 1.1), r = 50;
    faded(c, ease(asked, .75, .25), () => say(c, tr("水", "Water"), 196, 298, { size: 34, weight: 600 }));
    for (const [side, from, sx, label] of [[-1, foods, 478, tr("食物", "Food")], [1, wet, 772, tr("身体里的水", "Water in your body")]] as const) {
      const k = ease(t, from + .15, .6), from_: Spot = [x + side * 1.5 * r, y + r + 7], end: Spot = [sx, 314];
      const way = (u: number): Spot => [lerp(from_[0], end[0], u * u * (1.6 - .6 * u)), lerp(from_[1], end[1], u)];
      const p = new Path2D();
      for (let i = 0; i <= 30; i++) p.lineTo(...way(k * i / 30));
      if (k > .03) line(c, p, C.ink, 3);
      faded(c, ease(t, from - .15, .35), () => {
        (side < 0 ? bread : drop)(c, sx, 378, side < 0 ? 1.06 : .92);
        say(c, label, sx, 464, { size: 30, weight: 650 });
      });
      // Its oxygen came up this way.
      const up = (t - from - .6) / 1;
      if (up > 0 && up < 1) bead(c, ...way(1 - ease(up, 0, 1)), 15, C.selfish);
    }
    faded(c, lerp(.6, 1, asked), () => {
      carbonDioxide(c, x, y, r, { carbon: mix(C.proton, C.energy, .42) });
      for (const [d, s] of [[-1.5, "O"], [0, "C"], [1.5, "O"]] as const) { c.save(); c.translate(x + d * r, y); word(c, s, 0, r * .06, r * 1.1, C.card); c.restore(); }
    });
    say(c, "CO₂", x, y + lerp(114, -84, asked), { size: lerp(50, 40, asked), weight: 700, alpha: Math.abs(2 * asked - 1) });
    say(c, "?", x + 84, y - 86, { size: 58, weight: 700, color: C.selfish, alpha: asked * (1 - ease(t, foods - .2, .4)) });
    if (crossed > .02) faded(c, 1 - ease(t, question - .1, .4), () => {
      const p = `M${x - 104} ${y + 58}L${x + 104} ${y - 58}`;
      c.lineCap = "round";
      drawn(c, p, 240, crossed, C.paper, 13);
      drawn(c, p, 240, crossed, C.ink, 7);
    });
  });
}

// ---------- the job ----------

const R = 72, MIDDLE: Spot = [480, 216], APART = 178;
/** Seats round the molecule: two on each atom, where its hydrogens will be. */
const SEATS: Spot[] = [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([s, v]) => [s * (.82 + .72) * R, v * .95 * R]);

function catching(c: Pen, t: number, m: Moments, job: number) {
  const first = m("water", "接住电子", "It catches"), four = m("water", "四个电子", "four electrons"), adds = m("water", "再配上", "adds four"), pair = m("water", "就成了两个", "and becomes");
  const scale = lerp(.8, 1, ease(t, job, 1));
  const lands = [0, 1, 2, 3].map(i => lerp(first + .55, Math.max(four + .3, first + 2.4), i / 3));
  const meets = [0, 1, 2, 3].map(i => lerp(adds + .3, Math.max(adds + 1.3, pair + .05), i / 3));
  const part = Math.max(pair, meets[3] + .2), apart = ease(t, part, .7), hum = 2.5 * Math.sin(t * 1.3);
  faded(c, ease(t, job + .1, .6), () => {
    c.save();
    c.translate(...MIDDLE);
    c.scale(scale, scale);
    c.translate(-MIDDLE[0], -MIDDLE[1]);
    pocket(c);
    // Each atom with its own two seats turns upright as the two part.
    for (const side of [-1, 1]) {
      const ax = MIDDLE[0] + side * lerp(.82 * R, APART, apart), ay = MIDDLE[1] + hum, turn = -side * Math.PI / 2 * (1 - apart);
      const seat = (i: number): Spot => {
        // From the seat's place on an upright water to its place on the turned one.
        const h = (i % 2 ? 1 : -1) * side * -1, u = h * .95 * R, v = .72 * R;
        return [ax + u * Math.cos(turn) - v * Math.sin(turn), ay + u * Math.sin(turn) + v * Math.cos(turn)];
      };
      const seats = side < 0 ? [0, 1] : [2, 3];
      for (const i of seats) {
        const [x, y] = seat(i), arrive = lands[i], n = [2, 3, 0, 1][i], meet = meets[n];
        const joined = ease(t, meet - .05, .4), e = clamp((t - arrive + 1.1) / 1.1), p = clamp((t - meet + .95) / .95);
        if (joined > 0) bead(c, x, y, lerp(.34, .62, joined) * R, mix(C.membrane, C.paper, .84));
        if (joined < 1 && t > first - .6) faded(c, 1 - joined, () => {
          electron(c, ...fly([178 - 47 * i - 260 * (1 - ease(t, first - .6, .8)), 236 + 6 * Math.sin(t * 2 + i)], [x, y], e, (i % 2 ? 1 : -1) * (i < 2 ? 20 : 92)), 21);
          if (t > adds - .7) proton(c, ...fly([776 + 52 * n + 260 * (1 - ease(t, adds - .7, .7)), 236 + 6 * Math.sin(t * 1.8 + n * 2)], [x + 12 * side, y], p, (i % 2 ? 1 : -1) * (n < 2 ? 20 : 92)), 24);
        });
      }
      bead(c, ax, ay, R, C.selfish);
      if (side < 0) star(c, ax, ay, .68 * R);
      for (const i of seats) {
        const n = [2, 3, 0, 1][i], far: Spot = [MIDDLE[0] + SEATS[i][0] * 1.52, MIDDLE[1] + SEATS[i][1] * 1.66];
        say(c, String(i + 1), ...far, { size: 40, weight: 700, color: mix(C.electron, C.ink, .25), alpha: ease(t, lands[i] - .1, .25) * (1 - ease(t, adds, .35)) });
        say(c, String(n + 1), ...far, { size: 40, weight: 700, color: mix(C.proton, C.ink, .2), alpha: ease(t, meets[n] - .1, .25) * (1 - ease(t, part, .3)) });
      }
    }
    // One line at the foot of the pocket: first who the blue ones are, then the orange ones, last what the two have become.
    const known = part + .35;
    introduce(c, during(t, first - .2, adds - .1, .35), electron, tr("电子：带负电", "electrons: negative charge"), mix(C.electron, C.ink, .3));
    introduce(c, during(t, adds - .15, known, .35), proton, tr("质子：带正电的小粒子", "protons: tiny particles, positive charge"), mix(C.proton, C.ink, .3));
    for (const side of [-1, 1]) say(c, tr("水", "Water"), MIDDLE[0] + side * APART, 348, { size: 36, weight: 700, alpha: ease(t, part + .3, .35) });
    introduce(c, ease(t, known + .1, .35), hydrogen, tr("氢：质子加上电子", "hydrogen: a proton and an electron"), C.ink, 405);
    c.restore();
  });
}

/** On a curve from its place in the queue to its seat. */
function fly([a, b]: Spot, [x, y]: Spot, k: number, lift: number): Spot {
  const u = ease(k, 0, 1);
  return [lerp(a, x, u), lerp(b, y, u) + lift * Math.sin(Math.PI * u)];
}

const hydrogen: typeof electron = (c, x, y, r) => bead(c, x, y, r, mix(C.membrane, C.paper, .84));
/** One of the particles, and beside it what it is. */
function introduce(c: Pen, alpha: number, token: typeof electron, text: string, color: string, y = 390) {
  faded(c, alpha, () => {
    const size = tr("中", "en") === "中" ? 34 : 26, r = 17;
    const wide = say(c, text, MIDDLE[0] + r + 6, y, { size, weight: 650, color });
    token(c, MIDDLE[0] - wide / 2 - r, y, r);
  });
}
