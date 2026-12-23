// The eyes that stand on the landscape: a section through each, looking up, with
// its nerve as a stem. Wiring as in the course's retinas (content/retina.ts).
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, lerp, mix, wash } from "../kit";

export interface Design {
  /** Half the width of the opening, in radians. */
  open: number;
  /** Size of the lens, 0 for none. */
  lens: number;
  /** Wires in front of the sensors, behind them, or caught halfway. */
  wires?: "front" | "back" | "halfway";
  /** How badly it sees, as a grey veil inside, up to 1. */
  dim?: number;
  /** Seconds, to send signals down the wires. */
  pulse?: number;
}

/** The eyeball's centre and radius, above the foot of the stem at 0, 0. The whole stands about 150 high. */
export const BALL = -92, R = 54;
/** Half the width of the gap where the wires leave, in radians. */
const GAP = .17;

const rust = mix(C.selfish, C.energy, .26), umber = mix(rust, C.ink, .64);
const wire = mix(C.membrane, C.ink, .08);
/** A point at `angle` from straight down and `r` from the centre. */
const on = (angle: number, r: number): [number, number] => [Math.sin(angle) * r, BALL + Math.cos(angle) * r];
const arc = (from: number, to: number, r: number) => {
  const p = new Path2D();
  p.arc(0, BALL, r, Math.PI / 2 - from, Math.PI / 2 - to, to > from);
  return p;
};

const body = new Path2D("M0 0C-1.1 3-2 4-1.7 7H1.7C2 4 1.1 3 0 0Z");
const tip = new Path2D("M-1.75 6.6H1.75L1.9 12.4Q1.6 14.6 0 14.6T-1.9 12.4Z");
const cuts = new Path2D("M-1.4 8.2L1.2 8M-1.5 9.7L1.3 9.5M-1.5 11.2L1.3 11");
/** One light sensor. Its dark, striped end catches the light and points along +y. */
function sensor(c: Pen, angle: number, r: number, turn: number) {
  c.save();
  c.translate(...on(angle, r));
  c.rotate(-angle + turn);
  c.translate(0, -7.3);
  fill(c, body, mix(rust, C.paper, .7));
  line(c, body, umber, .45);
  fill(c, tip, rust);
  line(c, tip, umber, .5);
  line(c, cuts, wash(C.paper, .75), .45);
  c.restore();
}

const flesh = () => cached("landscape-eyeball", () => plate(140, 140, c => {
  const all = new Path2D();
  all.arc(70, 70, R + 1, 0, 7);
  fill(c, all, mix(C.water, C.paper, .3));
  c.save();
  c.clip(all);
  bloom(c, 52, 92, 44, 30, C.membrane, .13, 21);
  bloom(c, 92, 54, 36, 40, mix(C.membrane, C.ok, .4), .1, 8);
  bloom(c, 58, 44, 30, 22, C.card, .6, 5);
  c.restore();
  grain(c, all, .2);
}));

/** A signal on its way: along a fibre's arc to where it turns, then down the stem. */
function signal(c: Pen, s: number, i: number, from: number, to: number, r: number, lane: number, t: number) {
  const round = (from - to) * r, whole = round + 62, at = (t * 34 + i * 47 + (s > 0 ? 23 : 0)) % (whole + 40);
  if (at > whole) return;
  const down = at - round;
  const [x, y] = down < 0 ? on(s * (from - at / r), r) : [lerp(on(s * to, r)[0], lane, Math.min(1, down / 12)), lerp(on(s * to, r)[1], 0, down / 62)];
  c.beginPath();
  c.arc(x, y, 1.4, 0, 7);
  c.fillStyle = mix(C.energy, C.paper, .35);
  c.fill();
}

export function eye(c: Pen, d: Design) {
  const side = Math.PI - d.open, kind = d.wires;
  c.save();
  c.lineCap = c.lineJoin = "round";

  // The nerve: a bundle that stands on the ground like a stem.
  const stem = (x: number, width: number) => {
    for (let i = 0; i < 5; i++) {
      const k = (i - 2) / 2;
      line(c, `M${x * .2 + k * width * 1.5} 1Q${x * .3 + k * width * .6} -14 ${x + k * width} ${BALL + R - 2}`, wire, 1.5);
    }
  };
  if (kind !== "halfway") stem(0, 3.4);

  c.drawImage(flesh(), -70, BALL - 70, 140, 140);
  if (d.dim) {
    c.save();
    c.globalAlpha *= .75 * d.dim;
    c.beginPath();
    c.arc(0, BALL, R, 0, 7);
    c.fillStyle = C.dead;
    c.fill();
    c.restore();
  }
  const wall = new Path2D();
  wall.addPath(arc(-side, -(kind === "back" ? .07 : kind ? GAP * .8 : .06), R + 1.5));
  wall.addPath(arc(kind === "back" ? .07 : kind ? GAP * .8 : .06, side, R + 1.5));
  line(c, wall, mix(umber, C.paper, .5), 4.6);
  line(c, wall, umber, 1.1);

  const n = 26, front = kind === "front" || !kind;
  const random = brushRandom(37);
  const first = kind === "front" ? GAP + .05 : .03;
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const a = s * lerp(first, side - .16, i / (n - 1));
    const lost = kind === "halfway" ? (s < 0 ? .5 : 2.6) + 2.2 * (random() - .5) : 0;
    if (kind === "halfway" && random() < .14) continue;
    sensor(c, a, kind === "back" ? R - 14 : R - 9, front ? 0 : kind === "back" ? Math.PI : lost);
  }

  c.save();
  c.globalAlpha *= .95;
  if (kind === "front") for (const s of [-1, 1]) for (let i = 0; i < 7; i++) {
    // Each fibre starts over its own sensors, runs inside the cup and dives through the gap.
    const from = lerp(.5, side - .2, i / 6), r = R - 20 - (i % 4) * 1.7;
    const p = new Path2D(arc(s * from, s * (GAP + .12), r));
    const [x, y] = on(s * (GAP + .12), r), lane = s * (1 + (i % 4) * 1.5);
    p.moveTo(x, y);
    p.quadraticCurveTo(lane, y + 2, lane, BALL + R + 5);
    line(c, p, wire, 1.25);
    if (d.pulse !== undefined) signal(c, s, i, from, GAP + .12, r, lane, d.pulse);
    for (let q = 0; q < 4; q++) {
      const [ax, ay] = on(s * (from - q * .1), r), [bx, by] = on(s * (from - q * .1), R - 17);
      if (from - q * .1 > GAP + .15) line(c, `M${ax} ${ay}L${bx} ${by}`, wire, .7);
    }
  }
  if (kind === "back") for (const s of [-1, 1]) for (let i = 0; i < 7; i++) {
    const from = lerp(.4, side - .2, i / 6), r = R - 5 + (i % 3) * 1.8;
    const p = new Path2D(arc(s * from, s * .1, r));
    const [x, y] = on(s * .1, r), lane = s * (1 + (i % 4) * 1.4);
    p.moveTo(x, y);
    p.quadraticCurveTo(lane, y, lane, BALL + R + 5);
    line(c, p, wire, 1.25);
    if (d.pulse !== undefined) signal(c, s, i, from, .1, r, lane, d.pulse);
  }
  if (kind === "halfway") {
    // Some fibres run in front, some behind, and they cross where they change sides.
    for (let i = 0; i < 13; i++) {
      const a = lerp(-side + .3, side - .3, (i + .5) / 13);
      let r = i % 2 ? R - 3 : R - 24, at = a;
      const p = new Path2D();
      p.moveTo(...on(at, r));
      for (let q = 0; q < 5; q++) {
        const next = at * (q < 3 ? .86 : .55) + .8 * (random() - .5), to = R - 3 - 27 * random();
        const [mx, my] = on((at + next) / 2 + .3 * (random() - .5), (r + to) / 2 + 9 * (random() - .5));
        p.quadraticCurveTo(mx, my, ...on(next, to));
        at = next;
        r = to;
      }
      p.quadraticCurveTo(14 * (random() - .5), BALL + R + 6, 16 * (random() - .5), BALL + R + 14 + 16 * random());
      line(c, p, wire, 1.2);
    }
    stem(5, 2.6);
  }
  c.restore();

  // The opening, its two lips and the lens.
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    c.translate(...on(side, R + 1));
    c.rotate(-side + Math.PI / 2);
    const lip = new Path2D("M-3 -3.5Q-9 -4-13 0Q-8 4.6-2 4Q3 1-3-3.5Z");
    c.scale(-1, 1);
    fill(c, lip, mix(C.machine, C.ink, .3));
    line(c, lip, C.ink, .7);
    c.restore();
  }
  const mouth = Math.sin(d.open) * R;
  if (d.lens > .02) {
    const w = mouth * .92, h = 11 * d.lens, y = BALL - Math.cos(d.open) * R + 6;
    const glass = new Path2D(`M${-w} ${y}Q0 ${y - 2 * h} ${w} ${y}Q0 ${y + 2 * h} ${-w} ${y}Z`);
    fill(c, glass, mix(C.water, C.membrane, .22));
    line(c, glass, mix(C.membrane, C.ink, .2), 1.1);
    line(c, `M${-w * .5} ${y - h * .3}Q${-w * .1} ${y - h * .8} ${w * .3} ${y - h * .5}`, wash(C.card, .85), 1.6);
    const cornea = new Path2D(`M${-mouth - 4} ${y - 6}Q0 ${y - 17 - 9 * d.lens} ${mouth + 4} ${y - 6}`);
    line(c, cornea, mix(C.membrane, C.ink, .35), 1);
  }
  c.restore();
}
