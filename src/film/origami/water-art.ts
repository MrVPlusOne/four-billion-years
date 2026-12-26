// Down among the water molecules. The gold hatch and the open blue centre
// are the two bead faces in the lattice experiment, here seen much closer.
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, clamp, during, ease, faded, lerp, mix, say, through, wash } from "../kit";
import { crowd } from "../membrane";
import { water } from "../soup/swarm-art";
import type { Point } from "./water-fold";

const blue = mix(C.membrane, C.ink, .43), gold = mix(C.oil, C.ink, .64);
const tau = Math.PI * 2;

function circle(r: number) {
  const p = new Path2D();
  p.arc(0, 0, r, 0, tau);
  return p;
}

export function bead(c: Pen, x: number, y: number, r: number, oily: boolean) {
  const tile = cached(oily ? "oily" : "polar", () => plate(212, 212, b => {
    b.translate(106, 106);
    const colour = oily ? C.oil : C.membrane, ink = oily ? gold : blue;
    const edge = circle(100), face = circle(86);
    fill(b, edge, colour);
    fill(b, face, mix(colour, C.paper, .2));
    b.save();
    b.clip(edge);
    bloom(b, 22, 49, 89, 64, ink, .25, 41);
    bloom(b, -42, -29, 88, 51, C.paper, .41, 22);
    bloom(b, 18, -13, 80, 87, colour, .47, 13);
    bloom(b, -61, 56, 38, 54, colour, .34, 53);
    grain(b, edge, .9);
    b.clip(face);
    const cuts = new Path2D();
    for (let j = -15; j <= 15; j++) {
      const v = 10 * j;
      cuts.moveTo(-100, v + 65);
      cuts.quadraticCurveTo(0, v + 4, 100, v - 65);
    }
    line(b, cuts, wash(ink, .7), 1.65);
    b.restore();
    line(b, edge, ink, 5);
    line(b, face, ink, 2.6);
    if (!oily) {
      const hole = circle(48);
      fill(b, hole, C.paper);
      line(b, hole, ink, 3.6);
    }
  }));
  const s = 1.06 * r;
  c.drawImage(tile, x - s, y - s, 2 * s, 2 * s);
}

/** Two faces in contact, with a short dashed line across the wash. */
export function contact(c: Pen, [x, y]: Point, [u, v]: Point, r: number) {
  const tile = cached("contact", () => plate(120, 80, b => {
    bloom(b, 59, 40, 54, 23, C.oil, .54, 63);
    bloom(b, 65, 39, 46, 28, C.oil, .52, 17);
    bloom(b, 57, 33, 31, 11, C.paper, .3, 18);
    const area = new Path2D();
    area.ellipse(60, 40, 53, 25, 0, 0, tau);
    grain(b, area, .7);
  }));
  c.save();
  c.translate((x + u) / 2, (y + v) / 2);
  c.rotate(Math.atan2(v - y, u - x));
  c.scale(r / 40, r / 40);
  c.drawImage(tile, -60, -40, 120, 80);
  c.setLineDash([3, 7]);
  line(c, "M-31.5 0H32", gold, 4.5);
  c.restore();
}

export function thread(c: Pen, p: Path2D, width: number) {
  line(c, p, C.ink, width);
  line(c, p, mix(C.paper, C.machine, .2), width * .49);
  line(c, p, C.machine, width * .16);
}

// More distant water, beyond the plane of the chain.
const surface = crowd(79, 40, { x0: 0, x1: 960, y0: 0, y1: 540 });
export function bath(c: Pen, t: number, beads: Point[], r: number, amount: number) {
  surface(t * 1.24).forEach(([x, y], i) => {
    const near = Math.min(...beads.map(([u, v]) => Math.hypot(u - x, v - y))) - r;
    const alpha = ease(near, 12, 46) * (.26 + .26 * (i % 4) / 3);
    faded(c, amount * alpha, () => water(c, x, y, 18 + 3 * (i % 3), 2 * i + .8 * Math.sin(t * 2 + i)));
  });
}
const mist = crowd(128, 102, { x0: -65, x1: 1025, y0: -55, y1: 575 });
export function depths(c: Pen, t: number, near: number) {
  mist(t * .65).forEach(([x, y], i) => {
    const d = (i % 7) / 6, r = (9 + d * 15) * (1 + .84 * near);
    const margin = clamp(Math.hypot((x - 480) / 490, (y - 250) / 280) - .38);
    faded(c, (.045 + .15 * margin) * (.6 + d * .4), () => water(c, x, y, r, 2 * i + Math.sin(t + i * 5)));
  });
}

/** Short, temporary links. The gap in the middle is the clasp. */
export function hold(c: Pen, a: Point, b: Point, ink: number, width = 4.8) {
  faded(c, ink, () => {
    const p = new Path2D();
    p.moveTo(...a);
    p.lineTo(...b);
    line(c, p, wash(C.paper, .87), width * 2.1);
    line(c, p, blue, width);
    const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2;
    dot(c, x, y, width * .96, blue);
    dot(c, x, y, width * .48, C.water);
  });
}

/** A round, warm wash behind something that has been set free. */
function halo(c: Pen, x: number, y: number, r: number, k: number) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, wash(C.energy, k * (1 - i / 8) ** 1.5));
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}

const rad = Math.PI / 180;
const Y = 250;

export function oil(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("oil", zh, en);
  const like = at("有的喜欢水", "Some of them like water"), shy = at("有的像油", "Others are oily");
  const hands = at("水分子总想", "Water molecules"), block = at("中间夹一颗油珠", "an oily bead");
  const around = at("就得绕着它走", "gets in their way"), pair = at("贴到一起", "When two oily beads");
  const fewer = at("就有一些水", "some of the water"), free = at("不用再围着", "no longer has to");
  const again = at("又能自由拉手", "hold hands freely"), jostle = at("大家都在乱动", "Everything is jostling"), stay = at("更容易待在一起", "tend to stay together");
  const pan = through(t, [hands, -216], [block, 0], [around - .05, 0], [pair + .25, 216]);
  const radius = 102;
  const meet = ease(t, pair + .15, Math.max(1.35, fewer - pair)), span = lerp(216, radius, meet);
  const together = ease(meet, .86, .14);
  const centre = 480 + 216 - pan;
  const oilX = centre - span, polarX = 480 - 432 - pan;
  const holdHands = ease(t, hands, .75), stiff = ease(t, block, 1);
  const escape = Math.max(.86, (fewer - pair) * .63);
  const apart = ease(t, pair + .08, escape * .68);
  const released = ease(t, fewer - .25, free - fewer + 1), relax = ease(t, stay - .5, 1.8);

  // A short section of backbone, then just the side groups and their water.
  faded(c, 1 - ease(t, like - .4), () => {
    thread(c, new Path2D(`M-50 140 Q80 277 ${polarX} ${Y} C360 236 540 166 ${oilX} ${Y} Q900 345 1030 235`), 23);
  });

  const tops: Point[][] = [];
  const molecules: [Point, number, number, number][] = [];
  for (const side of [-1, 1, 0]) {
    const polar = side === 0, x = polar ? polarX : centre + side * span;
    if (x < -260 || x > 1220) continue;
    const pts: Point[] = [], turns: number[] = [];
    // The four waters on each facing arc give up their places as the
    // beads approach. Their neighbours close the two arcs into one.
    for (let i = 0; i < 12; i++) {
      const near = i < 2 || i >= 10, s = i < 6 ? 1 : -1;
      const phase = i * 3.6 + side * 17;
      const angle = (i * 30 + 15 - (near ? 0 : meet * (5.5 - i) * 3.5)) * rad;
      const swing = polar ? .86 : 1 - stiff + (near ? released : 0);
      const a = angle + (.016 + swing * .068) * Math.sin(phase + 2.1 * t);
      const drift = (1 - stiff) * (i % 2 ? 15 : 4) * (1 - (polar ? ease(t, like) : 0));
      const r = 157 + drift + (2 + 9 * swing) * Math.sin(phase * 2 + 2.7 * t);
      const dx = -(side || -1) * Math.cos(a), dy = Math.sin(a);
      let u = x + r * dx, v = Y + r * dy;
      if (!polar && near) {
        const middle = i === 0 || i === 11;
        const flight = ease(t, pair + (middle ? .21 : .08), escape);
        const far = middle ? 42 : 151;
        u = lerp(centre + side * (216 - 157 * Math.cos(a)), centre + side * far, flight);
        v = lerp(Y + r * dy, Y + s * 221, flight);
        if (!middle) u -= side * 42 * Math.sin(Math.PI * flight);
        // Drift out in pairs, close enough for short-lived handholds
        // with one another beyond the waters still lining the oil.
        const driftAngle = (middle ? 1.095 : .69) - .34 * relax + .035 * Math.sin(phase + 1.6 * t);
        const distance = 238 + 5 * Math.cos(phase + 2.1 * t);
        u = lerp(u, centre + side * (radius + distance * Math.cos(driftAngle)), released);
        v = lerp(v, Y + s * distance * Math.sin(driftAngle), released);
        // Free water is all over the place, and never twice the same.
        const wild = ease(t, again - .2, 1.6) * (.6 + .4 * ease(t, jostle, 1));
        u += wild * (30 * Math.sin(1.9 * t + 2.3 * i + side) + 17 * Math.sin(3.7 * t + 5 * i));
        v += wild * s * (15 * Math.sin(2.3 * t + 3.1 * i) + 13 * Math.cos(3.1 * t + i));
      }
      pts.push([u, v]);
      const turn = Math.atan2(dy, dx) + (polar ? -1 : .67) + swing * Math.sin(phase - t * 2.6) + (!polar && near ? 1.3 * Math.max(0, t - again) * (i % 3 - 1) : 0);
      turns.push(turn);
    }
    if (!polar) tops.push([pts[2], pts[9]]);
    for (let i = 0; i < 12; i++) {
      const next = (i + 1) % 12;
      const pulse = .5 + .5 * Math.sin(i * 13.7 + 3.6 * t + side);
      const link = polar ? 0 : lerp(pulse, .87 + .13 * pulse, stiff);
      const opens = i < 2 || i >= 9;
      const rejoin = !polar && (i === 0 || i === 10)
        ? ease(t, again, .46) * (.63 + .37 * Math.cos(2.2 * (t - again) + i + side)) : 0;
      hold(c, pts[i], pts[next], holdHands * link * (opens ? 1 - apart : 1) + rejoin);
      if (polar && i % 2 === 0) hold(c, pts[i], [x, Y], ease(t, like) * (.68 + .32 * pulse));
    }
    if (side === 1 && tops.length === 2) {
      for (const j of [0, 1]) hold(c, tops[0][j], tops[1][j], together);
    }
    pts.forEach(([u, v], i) => {
      const loose = !polar && (i < 2 || i >= 10);
      const r = 34 + (loose ? 4 * released : 0);
      const visible = i % 2 ? holdHands : .52 + .48 * ease(t, like - .3);
      molecules.push([[u, v], r, turns[i], visible * (.78 + .22 * holdHands)]);
    });
    bead(c, x, Y, radius, !polar);
  }
  for (const [[x, y], r, angle, opacity] of molecules) {
    // The ones that have been let go are lit.
    if (r > 34) halo(c, x, y, 58, .55 * (r - 34) / 4);
    faded(c, opacity, () => water(c, x, y, r, angle));
  }
  const text = { size: 28, weight: 680 };
  const bound = Math.round(lerp(24, 16, ease(t, pair + .3, 1))), tally = during(t, at("水得围着两颗", "need two rings"), m.end("oil") + 1, .5);
  say(c, tr(`围着油的水：${bound}`, `Around the oil: ${bound}`), 372, 512, { ...text, size: 25, alpha: tally });
  say(c, tr(`自由的水：${24 - bound}`, `Free: ${24 - bound}`), 596, 512, { ...text, size: 25, color: mix(C.energy, C.ink, .55), alpha: tally });
  say(c, tr("亲水", "Water-loving"), polarX, 458, { ...text, color: blue, alpha: during(t, like, hands, .38) });
  say(c, tr("怕水", "Oily"), oilX, 458, { ...text, color: gold, alpha: during(t, shy, hands + .24, .38) });
  say(c, tr("水分子", "Water molecules"), 480, 42, { ...text, color: blue, alpha: during(t, hands, around, .4) });
}
