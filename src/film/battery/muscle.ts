// Where ATP is spent: into the thigh of a leg about to climb a stair, down to one
// myosin head at work, and back out through ever more of them until the leg rises.
import { line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, W, clamp, during, ease, faded, ground, lerp, mix, say } from "../kit";
import { adp, adpWithPhosphate, atp, phosphate } from "../membrane";
import { tr } from "../../i18n";
import {
  BEAD, BELLY, CROSS, LEG, PITCH, POCKET_AT, REACH, ROD, ROW, SARCOMERE, THREAD,
  bundles, fibrils, head, joints, limb, rodPiece, staircase, strandY, thighMuscle, threadTurn, type Leg, type Point,
} from "./muscle-art";

/** Visits its stops without ever pausing at one or overshooting: for a zoom through many scales, or a swinging foot. */
function glide(t: number, ...stops: [number, number][]) {
  const n = stops.length;
  if (t <= stops[0][0]) return stops[0][1];
  if (t >= stops[n - 1][0]) return stops[n - 1][1];
  const rise = (i: number) => (stops[i + 1][1] - stops[i][1]) / (stops[i + 1][0] - stops[i][0]);
  const slope = (i: number) => i === 0 || i === n - 1 || rise(i - 1) * rise(i) <= 0 ? 0 : 2 / (1 / rise(i - 1) + 1 / rise(i));
  const i = stops.findIndex(([at]) => at > t) - 1, d = stops[i + 1][0] - stops[i][0], u = (t - stops[i][0]) / d;
  return stops[i][1] * (1 + 2 * u) * (1 - u) ** 2 + slope(i) * d * u * (1 - u) ** 2 + stops[i + 1][1] * u * u * (3 - 2 * u) + slope(i + 1) * d * u * u * (u - 1);
}
/** 0 while `v` is at `from`, 1 at `to`, whichever is larger. */
const between = (v: number, from: number, to: number) => from < to ? ease(v, from, to - from) : 1 - ease(v, to, from - to);

// ---------- heads ----------

// The thread runs above the rod and is pulled to the left, towards the middle of the
// rods. A head takes hold AHEAD of its hinge and lets go BEHIND it, two beads on.
const AHEAD = 65, BEHIND = -45, STROKE = AHEAD - BEHIND;
/** The thread moves this far while a head goes once through its work, and the head holds on for this part of it. */
const ROUND = 3 * BEAD, HOLD = STROKE / ROUND;
const HINGE = 54, LIFT = 27, ROD_Y = REACH / 2 - 5, THREAD_Y = ROD_Y - REACH;
const HERO = 45;

/** The bead to grab near `x` on the thread: one that sits low, towards the rod. */
function bead(x: number, flip: number): Point {
  let best: Point = [0, 0], score = Infinity;
  for (const strand of [0, 1]) {
    const bx = BEAD * (Math.round(x / BEAD - strand / 2) + strand / 2), low = flip * strandY(bx, strand);
    const s = Math.abs(bx - x) - 1.2 * low;
    if (s < score) [best, score] = [[bx, low], s];
  }
  return best;
}

interface Pose { dx: number; low: number; free: number; cargo: Cargo; shake?: number }
/** What is in the pocket: an ATP, one that has split by `split`, or what is left of it, on its way out. */
interface Cargo { atp: number; split: number; p: number; adp: number }
const EMPTY: Cargo = { atp: 0, split: 0, p: 0, adp: 0 };

/** A head whose hinge is at `x`, once the thread has gone `slid`. Holding, it moves with its bead. */
function working(x: number, slid: number, early: number, flip: number): Pose {
  const n = Math.floor((slid + early) / ROUND), u = (slid + early) / ROUND - n;
  const held = (n: number) => { const from = n * ROUND - early, [bx, low] = bead(x + AHEAD + from, flip); return { from, bx, low }; };
  const now = held(n);
  if (u < HOLD) return { dx: now.bx - slid - x, low: now.low, free: 0, cargo: { ...EMPTY, p: clamp(1 - u * 7), adp: clamp(4 - u * 8) } };
  const next = held(n + 1), k = (u - HOLD) / (1 - HOLD), swing = ease(k, .16, .72);
  return {
    dx: lerp(now.bx - now.from - STROKE - x, next.bx - next.from - x, swing), low: lerp(now.low, next.low, swing),
    // The next ATP comes only once the pull is over, and it is what makes the head let go.
    free: Math.min(ease(k, .06, .28), 1 - ease(k, .72, .28)), cargo: { ...EMPTY, atp: ease(k, 0, .1), split: ease(k, .3, .5) },
  };
}

function cargo(c: Pen, { atp: whole, split, p, adp: spent }: Cargo) {
  const r = 14.5;
  if (whole) faded(c, whole, () => split ? adpWithPhosphate(c, -3, 0, r, 1 - split) : atp(c, 0, 0, r));
  // The phosphate slips out first, then the ADP.
  if (p) faded(c, p * 1.6, () => phosphate(c, 28 + 90 * (1 - p), 8 * (1 - p), r * .74));
  if (spent) faded(c, spent * 1.4, () => adp(c, -9 + 120 * (1 - spent) ** 2, 26 * (1 - spent) ** 2, r));
}

/** The middle of the rods, which stays where it is, from the head we follow. */
const MIDDLE = HERO - 9 * PITCH;

interface Works { hero: Pose; slid: number; slide: number; strength: number; zoom: number; t: number }
/** Half a sarcomere, painted through a camera that sees `reach` units each way from (cx, cy). */
function half(c: Pen, w: Works, cx: number, cy: number, reach: number, right: boolean) {
  const fine = w.zoom > .3, bold = w.zoom > .12;
  const seen = (x: number, room: number) => Math.abs(x - cx) < reach + room;
  const rows: number[] = [];
  for (let j = -10; j < 11; j++) if (Math.abs(j * ROW - cy) < reach * .6 + ROW) rows.push(j);
  const slid = w.slid + w.slide;
  for (const j of rows) for (let x = MIDDLE + ROD - THREAD + 330; x < MIDDLE + SARCOMERE / 2 - 1; x += 2 * CROSS) {
    // Turns of the thread are counted from the bead that the head we follow holds first.
    const at = Math.ceil((x + 1) / (2 * CROSS)) * 2 * CROSS - slid;
    if (seen(at + CROSS, 2 * CROSS)) threadTurn(c, at, THREAD_Y + j * ROW);
  }
  for (const j of rows) {
    const y = ROD_Y + j * ROW;
    c.save();
    c.beginPath();
    c.roundRect(MIDDLE - 600, y - 90, ROD + 600, 180, [0, 90, 90, 0]);
    if (Math.abs(MIDDLE + ROD - cx) < reach) c.clip();
    for (let x = MIDDLE; x < MIDDLE + ROD; x += 2 * PITCH) if (seen(x + PITCH, PITCH)) rodPiece(c, x, y);
    c.restore();
    for (const side of [1, -1]) for (let i = -7; i < 10; i++) {
      const x = HERO + PITCH * (i + (side < 0 ? .5 : 0)), hero = right && !i && !j && side > 0;
      if (!seen(x, 160) || x > MIDDLE + ROD - 60) continue;
      const pose = hero ? w.hero : working(x, w.slid, ((i * 2 + (side < 0 ? 1 : 0) + j * 5 + 90) % 7) / 7 * ROUND + 40, side);
      c.save();
      c.translate(0, y);
      c.scale(1, side);
      c.translate(0, -ROD_Y);
      const sway = 1.6 * Math.sin(w.t * 5.3 + i * 2 + j) + pose.free * 4 * Math.sin(w.t * 7.1 + i);
      const h = {
        x, y: HINGE, hx: x + pose.dx + .4 * sway, hy: THREAD_Y + pose.low + 66 + LIFT * pose.free + pose.free * sway * .7,
        open: pose.free, held: hero ? 1 - pose.free : 0, tilt: .2 * pose.free + .008 * sway - (pose.shake ?? 0), strength: hero ? 1 : w.strength,
      };
      // Those that reach down from the rod above would only be in the way of the one at work.
      faded(c, side < 0 && j === -1 ? between(w.zoom, .85, .5) : 1, () => head(c, h, bold, fine && side > 0 ? () => cargo(c, pose.cargo) : undefined));
      c.restore();
    }
  }
}

// ---------- the shot ----------

const upright = (hip: Point, ankle: Point, tip = 0): Leg => ({ hip, ankle, tip });

export function paint(c: Pen, t: number, m: Moments) {
  const lift = m("muscle", "抬一下脚", "Lift your foot"), inside = m("muscle", "你的肌肉里", "In your muscles");
  const heads = m("muscle", "数不清的小脑袋", "countless little heads"), grip = m("muscle", "抓着", "gripping");
  const bump = m("muscle", "撞进来", "An ATP bumps in"), free = m("muscle", "它才松开", "only then");
  const forward = m("muscle", "往前探", "It reaches forward"), grab = m("muscle", "重新抓住", "grabs hold again");
  const pull = m("muscle", "再往回一拉", "pulls back"), all = m("muscle", "无数个小脑袋一起", "Countless little heads pull");
  const up = m("muscle", "你就迈上", "up you go"), stair = m("muscle", "一级台阶", "one stair");

  // How far out the camera is, as the logarithm of its zoom: NEAR at one head, FAR at the leg.
  const NEAR = .38, FAR = Math.log(.93 / LEG), on = up - all;
  const deep = t < bump
    ? glide(t, [inside - .3, FAR], [inside + .2, FAR + 1.1], [lerp(inside, heads, .62), -5.2], [heads + .15, -2.2], [grip - .1, -.2], [grip + .5, NEAR])
    : glide(t, [Math.min(pull + 1.2, all + .2 * on - .3), NEAR], [all + .2 * on, -.65], [all + .58 * on, -2.85], [all + .82 * on, -4.9], [up + .1, -7.6], [stair + .35, FAR]);
  const zoom = Math.exp(deep);

  // ---- the leg ----
  const lead = upright(
    [glide(t, [lift, 330], [lift + .5, 346], [lift + 1.2, 385], [up + .1, 385], [stair + .55, 504]), glide(t, [lift, 40], [lift + 1.2, 51], [up + .1, 51], [stair + .55, -40]) + .8 * Math.sin(t * 1.9)],
    [glide(t, [lift, 330], [lift + .38, 339], [lift + 1.05, 520]), glide(t, [lift, 432], [lift + .38, 340], [lift + .6, 316], [lift + 1.05, 352])],
    -.16 * during(t, lift + .1, lift + 1.1, .45),
  );
  const land = stair + .65, step = (k: number) => lerp(up + .25, land, k);
  const trail = upright(
    [lead.hip[0] - 5, lead.hip[1] + 1],
    [glide(t, [lift + .5, 312], [lift + 1.2, 317], [up + .25, 317], [step(.5), 350], [land, 486]), glide(t, [lift + .5, 432], [lift + 1.2, 423.5], [up + .25, 423.5], [step(.5), 322], [step(.75), 306], [land, 352])],
    glide(t, [lift + .5, 0], [lift + 1.2, .1], [up + .25, .1], [step(.28), .6], [step(.65), .15], [land, 0]),
  );
  const { thigh } = joints(lead), slack = 1 - .13 * ease(t, up, stair + .5 - up);
  const work = 1 - .13 * ease(t, all + .1 * on, .9 * on);
  // The camera's own place beside the leg, and the spot in the thigh that it dives into.
  const eye: Point = [glide(t, [lift, 455], [inside, 480], [up, 480], [stair + .6, 535]), glide(t, [lift, 255], [up, 255], [stair + .6, 214])];
  const sunk = BELLY.top + (BELLY.middle - BELLY.top) * slack;
  const spot: Point = [lead.hip[0] + sunk * Math.sin(thigh) + BELLY.front * Math.cos(thigh), lead.hip[1] + sunk * Math.cos(thigh) - BELLY.front * Math.sin(thigh)];
  const near = between(deep, FAR, FAR + 2.4), k = zoom * LEG;
  const px = lerp(W / 2 + (spot[0] - eye[0]) * k, W / 2, near), py = lerp(270 + (spot[1] - eye[1]) * k, 270, near);
  // On the leg the fibres run down the thigh. Deeper in, the camera has turned to lay them level.
  const level = between(deep, FAR + .6, -4.5), slant = (Math.PI / 2 - thigh) * (1 - level);
  const within = (paint: () => void) => {
    c.save();
    c.translate(px, py);
    c.rotate(slant);
    c.scale(zoom, zoom);
    paint();
    c.restore();
  };
  const reach = 620 / zoom;

  if (deep < -8) {
    c.save();
    c.translate(px, py);
    c.rotate(slant - Math.PI / 2 + thigh);
    c.scale(k, k);
    c.translate(-spot[0], -spot[1]);
    staircase(c);
    limb(c, trail, 1);
    const shown = ease(t, inside - .5, .5);
    limb(c, lead, 0, shown ? () => faded(c, shown, () => thighMuscle(c, slack)) : undefined);
    c.restore();
  }
  if (deep > -9 && deep < -5.4) faded(c, between(deep, -9, -8.1), () => within(() => bundles(c, reach, work)));
  if (deep > -6.3 && deep < -2.5) faded(c, between(deep, -6.3, -5.5), () => within(() => fibrils(c, reach, work, 1 - between(deep, -5, -3.4))));

  // ---- one head at work ----
  const start = Math.max(pull + 1.2, all + .3), slow = Math.max(0, t - start);
  const slid = STROKE * ease(t, pull, .6) + 150 * (slow - .3 * (1 - Math.exp(-slow / .3)));
  const settled = Math.min(1, between(t, inside, heads)) * (1 - between(deep, -.5, -1.6));
  if (deep > -3.4) {
    const docked = Math.min(free - .4, bump + .95), jolt = Math.max(0, t - docked);
    const again = bead(HERO + AHEAD, 1), first = bead(HERO + BEHIND, 1);
    const swing = ease(t, forward - .05, .85), loose = Math.min(ease(t, free, .45), 1 - ease(t, grab, .4));
    const hero: Pose = t > pull + .6 ? working(HERO, slid, 0, 1) : {
      dx: lerp(first[0], again[0], swing) - HERO - STROKE * ease(t, pull, .6), low: lerp(first[1], again[1], swing), free: loose, shake: jolt ? .13 * Math.exp(-5 * jolt) * Math.sin(24 * jolt) : 0,
      cargo: { atp: t >= docked && t < grab + .42 ? 1 : 0, split: ease(t, forward + .15, .6), p: t >= grab + .42 ? 1 - ease(t, grab + .42, .8) : 0, adp: t >= grab + .42 ? 1 - ease(t, pull + .15, .6) : 0 },
    };
    const cx = lerp(HERO + 12, MIDDLE, between(deep, -.4, -2.9)), cy = lerp(-60, THREAD_Y, between(deep, -.4, -2.9));
    faded(c, between(deep, -3.4, -2.7), () => {
      c.drawImage(ground("water"), 0, 0, W, 540);
      within(() => {
        c.translate(-cx, -cy);
        const works = { hero, slid, slide: (1 - work) * SARCOMERE / 2, strength: 1 - settled, zoom, t };
        half(c, works, cx, cy, reach, true);
        if (cx - reach < MIDDLE + 900) {
          c.translate(2 * MIDDLE, 0);
          c.scale(-1, 1);
          half(c, works, 2 * MIDDLE - cx, cy, reach, false);
          c.scale(-1, 1);
          c.translate(-2 * MIDDLE, 0);
        }
        // The ATP that comes in through the water between rod and thread.
        if (t > bump - .5 && t < docked) {
          const go = clamp((t - bump + .5) / (docked - bump + .5)), hx = HERO + BEHIND + POCKET_AT[0], hy = THREAD_Y + 22 + 66 + POCKET_AT[1];
          const left = (1 - go) ** 1.25;
          atp(c, hx + 560 * left, hy + 4 * go + 26 * Math.sin(go * 9) * left - 12 * left, lerp(19, 14.5, ease(go, .6, .4)));
        }
      });
    });
  }

  // ---- words, and ATP on its way in ----
  const seen = (from: number, to: number) => during(t, from, to, .35);
  const named = seen(heads + 1, bump - .1), thin = during(t, grip - .1, Math.max(bump + .4, grip + 2), .25);
  say(c, tr("小脑袋", "Head"), 540, 262, { size: 28, weight: 600, align: "left", alpha: named });
  say(c, tr("细丝", "Thread"), 226, 252, { size: 28, weight: 600, alpha: thin });
  faded(c, thin, () => line(c, "M226 230V194", C.ink, 1.8));
  // Each stage of its work, in one word, written down as it happens.
  const leaves = 1 - ease(t, Math.max(pull + 1.1, all + .1), .35);
  const stages: [at: number, word: string][] = [
    [bump + .4, tr("抓住", "Grip")], [free, tr("松开", "Let go")], [forward, tr("往前", "Reach")], [grab, tr("抓住", "Grip")], [pull, tr("拉", "Pull")],
  ];
  stages.forEach(([at, word], i) => {
    const past = i < 4 ? ease(t, stages[i + 1][0], .3) : 0;
    say(c, word, 150, 236 + 44 * i, { size: lerp(38, 28, past), weight: past > .5 ? 500 : 700, color: mix(i === 4 ? C.selfish : C.ink, C.membrane, .5 * past), alpha: ease(t, at, .25) * leaves });
  });
  const drag = ease(t, pull, .6), shown = ease(t, pull, .3) * leaves;
  faded(c, shown, () => {
    c.translate(190, 206);
    const x = 620 - 150 * drag;
    c.lineCap = c.lineJoin = "round";
    c.strokeStyle = C.selfish;
    c.lineWidth = 5;
    c.stroke(new Path2D(`M640 46H${x}M${x + 16} 32L${x} 46L${x + 16} 60`));
  });
  for (let i = 0; i < 3; i++) {
    const go = ease(t, lift - .35 + i * .2, 1.05), from: Point = [[196, 118], [118, 236], [226, 338]][i] as Point;
    if (go >= 1) continue;
    const drift = 1 - go, x = lerp(from[0] + 7 * Math.sin(t * .9 + i * 2), px, go), y = lerp(from[1] + 9 * Math.sin(t * 1.1 + i * 1.7), py, go) - 60 * Math.sin(Math.PI * go);
    faded(c, clamp(drift * 5), () => { c.save(); c.translate(x, y); c.rotate(.18 * Math.sin(t * .7 + i * 2.2)); atp(c, 0, 0, lerp(7, 33, drift)); c.restore(); });
  }
}
