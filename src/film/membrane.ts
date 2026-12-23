// The membrane and everything that sits in it, for every shot that needs them.
// Everything is ink and watercolour, sharp at any size and under any camera.
// The outside of the membrane is up and the inside is down. A `size` is in the units
// `c` is scaled to, and each function says what it measures.
//
//   membrane(c, { x0: 0, x1: 960, y: 250, thick: 90, t, gaps: [pumpGap(300, 90), synthaseGap(640, 90)] });
//   pump(c, 300, 250, pumpSize(90), { inner: 1, outer: 0, holds: true });
//   synthase(c, 640, 250, synthaseSize(90), { turn: t / 4 });
import { C, easeInOut } from "../sims/lib";
import { clamp, lerp, mix, wash } from "./kit";
import {
  TURN, bead, bloom, brushRandom, carve, dot, feather, fill, flesh, hatch, hollow, keyline, line, mirrored, nib,
  part, placed, sheet, slate, tooth, word, type Box, type Pen,
} from "./membrane-art";

type Point = [x: number, y: number];
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
/** Something held (1), absent (0) or fading in between. */
const amount = (v: boolean | number | undefined) => clamp(Number(v ?? 0));
function ghost(c: Pen, alpha: number, paint: () => void) {
  if (alpha <= .004) return;
  c.save();
  c.globalAlpha *= Math.min(1, alpha);
  paint();
  c.restore();
}

// ---------- the membrane ----------

export interface Membrane {
  /** Where it begins and ends: x positions, or distances along the curve `along`. */
  x0: number;
  x1: number;
  /** The height of its middle. A curve has its own, so `along` ignores this. */
  y?: number;
  /** From the outer edge of the outer heads to the outer edge of the inner heads. */
  thick: number;
  /** Seconds. The sheet ripples and its tails stir. */
  t: number;
  /** A curve to follow: from a distance in units to the point there and the unit normal that points outside. A curve that ends where it began closes without a seam. */
  along?: (s: number) => { x: number; y: number; nx: number; ny: number };
  /** Stretches [from, to] without lipids, where machines sit. */
  gaps?: readonly (readonly [number, number])[];
}

/** Two layers of lipids: blue heads towards the water, gold tails towards each other. Parts outside the frame cost nothing. */
export function membrane(c: Pen, { x0, x1, y = 0, thick, t, along, gaps = [] }: Membrane) {
  const way = along ?? (s => ({ x: s, y, nx: 0, ny: -1 }));
  const a = way(x0), z = way(x1), length = x1 - x0;
  const closed = !!along && Math.hypot(a.x - z.x, a.y - z.y) < thick * .1;
  const pitch = closed ? length / Math.max(3, Math.round(length / (thick * .185))) : thick * .185;
  const wave = (reach: number) => closed ? TURN / length * Math.max(1, Math.round(length / reach / thick)) : TURN / reach / thick;
  const k1 = wave(5.3), k2 = wave(2.9);
  // A point `v` above the middle, carried by the ripple.
  const at = (s: number, v: number): Point => {
    const { x, y, nx, ny } = way(s);
    const lift = v + thick * (.026 * Math.sin(k1 * (s - x0) - .9 * t) + .013 * Math.sin(k2 * (s - x0) + 1.3 * t));
    return [x + nx * lift, y + ny * lift];
  };
  const view = c.getTransform(), margin = thick * Math.hypot(view.a, view.b);
  const seen = ([x, y]: Point) => {
    const px = view.a * x + view.c * y + view.e, py = view.b * x + view.d * y + view.f;
    return px > -margin && py > -margin && px < c.canvas.width + margin && py < c.canvas.height + margin;
  };

  const r = thick * .088, rail = thick / 2 - r;
  // Lipids stand at fixed places, so a membrane that grows does not shuffle them.
  const first = closed ? 0 : Math.ceil((x0 + pitch / 2) / pitch), last = closed ? Math.round(length / pitch) - 1 : Math.floor((x1 - pitch / 2) / pitch);
  const stretches: Point[] = [];
  let from = x0;
  for (const [g0, g1] of [...gaps].sort((a, b) => a[0] - b[0])) {
    if (g0 > from) stretches.push([from, Math.min(g0, x1)]);
    from = Math.max(from, g1);
  }
  if (from < x1) stretches.push([from, x1]);

  c.save();
  c.lineCap = c.lineJoin = "round";
  const oil = new Path2D();
  for (const [s0, s1] of stretches) {
    const n = Math.max(2, Math.ceil((s1 - s0) / pitch / 1.5));
    const s = (i: number) => lerp(s0, s1, i / n);
    for (let i = 0; i <= n; i++) oil[i ? "lineTo" : "moveTo"](...at(s(i), rail));
    for (let i = n; i >= 0; i--) oil.lineTo(...at(s(i), -rail));
    oil.closePath();
  }
  fill(c, oil, mix(C.oil, C.paper, .7));
  tooth(c, oil, .3, clamp(thick / 90, .3, 3));

  const row = (back: boolean) => {
    const tails = new Path2D(), heads: [Point, number][] = [];
    for (let i = first; i <= last; i++) {
      const s = (closed ? x0 : 0) + (i + (back ? .5 : 0)) * pitch;
      if (gaps.some(([g0, g1]) => s > g0 - r * .4 && s < g1 + r * .4)) continue;
      for (const side of [-1, 1]) {
        const luck = Math.sin(i * 12.9 + side * 4.1 + (back ? 2 : 0)), beat = t * (1.1 + .3 * luck) + luck * 9;
        const sway = pitch * .07 * Math.sin(beat), v = side * (rail + r * .16 * Math.sin(beat * .8 + 1));
        const head = at(s + sway, v);
        if (!seen(head)) continue;
        heads.push([head, Math.abs(Math.round(luck * 40)) % 3]);
        for (const leg of [-1, 1]) {
          const reach = rail * (.93 + .06 * Math.sin(luck * 30 + leg)), n = 5;
          for (let j = 0; j <= n; j++) {
            const u = j / n, bend = Math.sin(u * 7.5 + luck * 5 + leg + beat * .9) * pitch * .1 * u;
            const p = at(s + sway * (1 - u) + leg * pitch * (.13 + .1 * Math.min(1, u * 3)) + bend, side * lerp(rail, rail - reach, u));
            tails[j ? "lineTo" : "moveTo"](...p);
          }
        }
      }
    }
    const pale = back ? .55 : 0, width = pitch * (back ? .13 : .17);
    line(c, tails, mix(mix(C.oil, C.ink, .55), C.paper, pale), width + 2 * Math.min(nib(c, .7), pitch * .05));
    line(c, tails, mix(mix(C.oil, C.paper, .12), C.paper, pale), width);
    for (const [[x, y], kind] of heads) lipidHead(c, x, y, back ? r * .86 : r, back ? 3 : kind);
  };
  row(true);
  row(false);
  c.restore();
}

function lipidHead(c: Pen, x: number, y: number, r: number, kind: number) {
  placed(c, x, y, 2 * r, () => sheet(c, `head-${kind}`, [-56, -56, 56, 56], (p, pen) => {
    const back = kind === 3;
    const ink = back ? mix(C.membrane, C.paper, .5) : mix(C.membrane, [C.paper, C.ink, C.paper][kind], [.16, .06, .05][kind]);
    const body = new Path2D("M1-48C29-49 49-26 48 2Q47 24 32 37Q18 49-2 48C-29 47-49 26-48-2Q-47-22-33-35Q-19-48 1-48Z");
    line(p, body, mix(ink, C.ink, back ? .25 : .6), 2 * pen(1.4));
    fill(p, body, mix(ink, C.paper, .16));
    p.save();
    p.clip(body);
    bloom(p, 18, 22, 42, 36, mix(ink, C.ink, .3), back ? .16 : .36, 5 + kind);
    bloom(p, -14, -16, 38, 32, C.paper, .2, 9 + kind);
    tooth(p, body, .5, .6);
    p.restore();
  }));
}

// ---------- the pump ----------

/** The pump whose body suits a membrane this thick, and the gap to leave for it at `x`. */
export const pumpSize = (thick: number) => thick / .64;
export const pumpGap = (x: number, thick: number): [number, number] => [x - .24 * pumpSize(thick), x + .24 * pumpSize(thick)];

export interface Pump {
  /** Each gate from 0 shut to 1 open. `inner` is the lower one. */
  inner: number;
  outer: number;
  /** A proton in the pocket at (x, y). A fraction fades it. */
  holds?: boolean | number;
  /** Which of the three stations of the staircase it is. Only the outline differs. */
  station?: 1 | 2 | 3;
  /** An electron on its seat, at `ELECTRON_SEAT`. A fraction fades it. */
  electron?: boolean | number;
  /** Let both gates stand open together, which a working pump never does. Otherwise the wider one only opens as far as the other has shut. */
  broken?: boolean;
}

/** Where an electron stops in a pump, from the pump's centre, as a fraction of its size. */
export const ELECTRON_SEAT: Point = [-.238, .02];
/** Radius of a proton that fits a pump's passage, as a fraction of the pump's size. */
export const PUMP_PROTON = .068;

const PUMP_BOX: Box = [-62, -72, 62, 78];
// One half each, drawn as if on the right. The passage is cut afterwards.
const HALF = "M2-41C10-49 23-51 29-43C36-34 27-12 28 0C29 12 36 34 29 43C23 50 10 48 2 41Z";
const LONG = "M2-41C10-49 23-51 29-43C36-34 27-10 28 4C29 16 39 24 38 40C37 54 29 60 21 57C14 55 8 53 2 50Z";
const OUTLINES: Record<1 | 2 | 3, [left: string, right: string]> = {
  1: ["M2-41C10-49 23-51 29-43C36-34 28-10 30 1C32 14 47 19 50 36C53 54 41 63 29 60C18 57 9 54 2 50Z", HALF],
  2: [LONG, LONG],
  3: [HALF, "M2-41C9-47 19-60 31-56C44-51 36-28 30-12C27 4 36 34 29 43C23 50 10 48 2 41Z"],
};
const PASSAGE = "M-20-80C-20-56-19-47-15.5-40C-12.5-35-11.5-33-11.5-27C-11.5-20-15.5-14-15.5 0C-15.5 14-11.5 20-11.5 27C-11.5 33-12.5 35-15.5 40C-19 47-20 56-20 80H20C20 56 19 47 15.5 40C12.5 35 11.5 33 11.5 27C11.5 20 15.5 14 15.5 0C15.5-14 11.5-20 11.5-27C11.5-33 12.5-35 15.5-40C19-47 20-56 20-80Z";
const FLAP = "M4-5.6C-3-7-9-5.4-13.8-4.6Q-14.4 0-13.8 4.6C-9 5.4-3 7 4 5.6Q7.6 0 4-5.6Z";

/**
 * A pump cut open down the middle. (x, y) is its pocket, half-way through the
 * membrane, and `size` the length of the passage from mouth to mouth: a proton
 * travels straight up from (x, y + size / 2) through (x, y) to (x, y − size / 2).
 */
export function pump(c: Pen, x: number, y: number, size: number, { inner, outer, holds, station = 1, electron: seated, broken }: Pump) {
  const both = broken ? 0 : Math.min(clamp(inner), clamp(outer));
  const low = clamp(inner) - both, high = clamp(outer) - both;
  placed(c, x, y, size, () => {
    // The wall behind the passage, so that nothing of the membrane shows through it.
    sheet(c, "pump-wall", PUMP_BOX, p => {
      const wall = new Path2D("M-21-44H21V44H-21Z");
      fill(p, wall, hollow);
      p.save();
      p.clip(wall);
      bloom(p, 0, 0, 22, 28, slate, .16, 12);
      for (const s of [-1, 1]) bloom(p, s * 17, 0, 9, 46, slate, .3, 17);
      tooth(p, wall, .3, .4);
      p.restore();
      feather(p, 26, 44);
    });
    for (const side of [-1, 1] as const) {
      c.save();
      // The whole half leans a little towards the gate that is shut.
      c.rotate(side * .055 * (high - low));
      sheet(c, `pump-${station}-${side}`, PUMP_BOX, (p, pen) => {
        const guide = mirrored(OUTLINES[station][side < 0 ? 0 : 1], side);
        const shape = flesh(p, pen, guide, side < 0 ? [-50, -46, 0, 64] : [0, -58, 40, 60], { grit: 4.1, seed: 20 + station * 7 + side });
        carve(p, pen, shape, new Path2D(PASSAGE), 1.7);
        if (side < 0) {
          const [ex, ey] = ELECTRON_SEAT.map(v => v * 100);
          dot(p, ex, ey, 6.2, keyline);
          dot(p, ex, ey, 6.2 - pen(1.6), hollow);
        }
      });
      for (const [end, open] of [[-1, high], [1, low]] as const) {
        c.save();
        c.translate(side * 14, end * 27);
        c.rotate(-side * end * open * 1.76);
        c.scale(side, 1);
        sheet(c, "pump-flap", [-18, -10, 11, 10], (p, pen) => part(p, pen, new Path2D(FLAP), [-14, -7, 8, 7], mix(slate, C.ink, .42), 31));
        c.restore();
      }
      if (side < 0) ghost(c, amount(seated), () => electron(c, ELECTRON_SEAT[0] * 100, ELECTRON_SEAT[1] * 100, 4.7));
      c.restore();
    }
    ghost(c, amount(holds), () => proton(c, 0, 0, PUMP_PROTON * 100));
  });
}

// ---------- a gate that leaks ----------

export const leakSize = (thick: number) => thick / .74;
export const leakGap = (x: number, thick: number): [number, number] => [x - .2 * leakSize(thick), x + .2 * leakSize(thick)];

/**
 * A small channel, cut open. (x, y) is its middle and `size` its height. At `open` 0
 * its two lips meet; at 1 a proton of radius .07 × size passes straight down x.
 */
export function leakGate(c: Pen, x: number, y: number, size: number, open: number) {
  const k = clamp(open);
  placed(c, x, y, size, () => {
    sheet(c, "leak-wall", [-40, -56, 40, 56], p => {
      const wall = new Path2D("M-20-42H20V42H-20Z");
      fill(p, wall, hollow);
      p.save();
      p.clip(wall);
      bloom(p, 0, 0, 20, 34, slate, .24, 12);
      p.restore();
      feather(p, 24, 42);
    });
    for (const side of [-1, 1] as const) {
      c.save();
      c.translate(side * 9.2 * k, 0);
      sheet(c, `leak-${side}`, [-40, -56, 40, 56], (p, pen) => {
        const guide = mirrored("M0-40C6-49 18-50 23-41C28-31 21-12 22 0C23 12 28 31 23 41C18 50 6 49 0 40Z", side);
        const shape = flesh(p, pen, guide, side < 0 ? [-26, -48, 0, 48] : [0, -48, 26, 48], { grit: 4, seed: 71 + side });
        // Its face: a funnel from either side, down to a narrow waist.
        carve(p, pen, shape, mirrored("M-60-70H14C14-54 13-45 10-37C6-28 2.4-26 2.4-16V16C2.4 26 6 28 10 37C13 45 14 54 14 70H-60Z", side), 1.6);
        const lip = mirrored("M.2-12Q.2-14.4 3-14.6Q11-15 11.6-6V6Q11 15 3 14.6Q.2 14.4 .2 12Z", side);
        part(p, pen, lip, side < 0 ? [-12, -14, 0, 14] : [0, -14, 12, 14], mix(slate, C.ink, .42), 13);
      });
      c.restore();
    }
  });
}

// ---------- the turbine from the side ----------

/** The turbine whose ring suits a membrane this thick, and the gap to leave for it at `x`. */
export const synthaseSize = (thick: number) => thick / .25;
export const synthaseGap = (x: number, thick: number): [number, number] => [x - .3 * synthaseSize(thick), x + .11 * synthaseSize(thick)];

/**
 * The ways of a proton through the turbine's fixed part, from the centre of the ring,
 * as fractions of its size: in from the outside to the ring, and from the ring to the inside.
 */
export const SYNTHASE_ENTRY: Point[] = [[-.27, -.2], [-.27, -.05], [-.13, -.05]];
export const SYNTHASE_EXIT: Point[] = [[-.13, .055], [-.215, .055], [-.215, .2]];
/** Radius of a proton that fits those ways. */
export const SYNTHASE_PROTON = .023;

export interface Synthase {
  /** Full turns, positive the way that makes ATP: clockwise seen from outside, so the near side of the ring moves left. */
  turn: number;
  /** For each of the ring's eight slots, whether it carries a proton (see `riding`). Left out, the slots are not drawn. */
  load?: readonly (boolean | number)[];
  /** 0 the head is whole, 1 its front is lifted off to show the shaft and two of its three pockets. */
  cut?: number;
}

const SYNTHASE_BOX: Box = [-44, -24, 36, 92];

/**
 * ATP synthase from the side. (x, y) is the centre of its ring, in the middle of the
 * membrane, and `size` the whole height: the ring reaches .16 above y, and the head,
 * .5 wide and centred on (x, y + .59 size), ends .82 below it. The fixed part stands
 * at the left. Ring and shaft turn, everything else keeps still.
 */
export function synthase(c: Pen, x: number, y: number, size: number, { turn, load, cut = 0 }: Synthase) {
  const a = turn * TURN;
  placed(c, x, y, size, () => {
    sheet(c, "synthase-stator", SYNTHASE_BOX, stator);
    sheet(c, "synthase-inside", SYNTHASE_BOX, headInside);
    shaft(c, a);
    ghost(c, 1 - clamp(cut), () => sheet(c, "synthase-head", SYNTHASE_BOX, headFront));
    ring(c, a, load);
  });
}

function stator(p: Pen, pen: (w: number) => number) {
  // The long arm that holds the head still.
  const arm = new Path2D("M-29 8C-31 26-37 36-35 54C-34 70-28 80-15 83");
  for (const [ink, w] of [[keyline, 6.4], [mix(slate, C.paper, .28), 6.4 - 2 * pen(1.7)]] as const) line(p, arm, ink, w);
  line(p, "M-27.6 10C-29.6 27-35.6 37-33.6 54C-32.6 69-27 78.6-15 81.6", wash(C.paper, .5), 1.1);
  line(p, "M-30.4 14C-32.4 28-38 38-36.3 54C-35.3 70-29 81-16 84.6", wash(keyline, .6), pen(.8));
  flesh(p, pen, new Path2D("M-17 79Q-6 77 5 80Q7 86-3 87Q-15 88-17 79Z"), [-18, 77, 7, 88], { grit: 2.7, seed: 8, ink: mix(slate, C.ink, .12) });
  const body = flesh(p, pen, new Path2D("M-34-13C-30-17-15-16-11-12V12C-15 16-30 17-34 13C-37 6-37-6-34-13Z"), [-37, -16, -11, 16], { grit: 2.7, seed: 16, ink: mix(slate, C.ink, .1) });
  for (const way of [SYNTHASE_ENTRY, SYNTHASE_EXIT]) {
    const d = way.map(([x, y], i) => `${i ? "L" : "M"}${x * 100} ${y * 100}`).join("");
    p.save();
    p.clip(body);
    line(p, d, keyline, 6 + 2 * pen(1.6));
    line(p, d, mix(slate, C.paper, .74), 6);
    line(p, d, hollow, 5);
    p.restore();
  }
}

const third = (side: number) => side
  ? mirrored("M9 37C20 37 26 47 25 59C24 71 19 80 9 81C14 70 15 48 9 37Z", side)
  : new Path2D("M-9 36Q0 34 9 36C15 48 14 70 9 82Q0 84-9 82C-14 70-15 48-9 36Z");

function headFront(p: Pen, pen: (w: number) => number) {
  for (const side of [-1, 1, 0]) {
    const ink = side ? mix(slate, C.ink, .06) : mix(slate, C.membrane, .3);
    flesh(p, pen, third(side), side ? side < 0 ? [-26, 37, -8, 82] : [8, 37, 26, 82] : [-14, 35, 14, 84], { grit: 3.1, seed: 40 + side, ink, pale: side ? 0 : .5 });
  }
}

/** Behind the front of the head: the rim round the shaft, then two pockets in section. */
function headInside(p: Pen, pen: (w: number) => number) {
  const whole = new Path2D("M-18 42Q-9 36 0 36.5Q9 36 18 42C24.5 50 24.5 68 18 76Q9 82 0 82Q-9 82-18 76C-24.5 68-24.5 50-18 42Z");
  const shape = flesh(p, pen, whole, [-27, 34, 27, 85], { grit: 3.1, seed: 64 });
  p.save();
  p.clip(shape);
  const room = new Path2D("M-8 30C-9 42-10.5 50-10 60C-9.5 70-6 77 0 77C6 77 9.5 70 10 60C10.5 50 9 42 8 30Z");
  line(p, room, keyline, 2 * pen(1.6) + 2.4);
  line(p, room, mix(slate, C.paper, .74), 2.4);
  fill(p, room, hollow);
  bloom(p, 0, 52, 9, 26, slate, .22, 5);
  for (const s of [-1, 1]) {
    const pocket = mirrored("M13.6 55C15 50.5 19.5 50.5 21 54.5Q22 59.5 21 64C19.5 68.5 15 68.5 13.6 64Q12.6 59.5 13.6 55Z", s);
    line(p, pocket, keyline, 2 * pen(1.6) + 2);
    line(p, pocket, mix(slate, C.paper, .74), 2);
    fill(p, pocket, hollow);
  }
  p.restore();
}

/** Two strands wound round each other and bent off the axis, with a foot that swings round under the ring. */
function shaft(c: Pen, a: number) {
  const n = 96, top = 13, end = 74, w = 5.2, edge = nib(c, 1.7);
  const strand = (k: number, i: number) => {
    const u = i / n, bend = 4.6 * Math.sin(Math.PI * clamp((u - .12) / .88) * .8);
    const b = a + k * Math.PI + u * 6.4, taper = 1 - .35 * u ** 4;
    return { x: -bend * Math.sin(a) - 2.7 * taper * Math.sin(b), y: lerp(top, end, u), z: Math.cos(b) };
  };
  const inks = [mix(slate, C.ink, .16), mix(slate, C.paper, .34)];
  const shade = (k: number, z: number) => mix(inks[k], C.ink, .32 * clamp(.5 - z * .8));
  c.save();
  c.lineCap = "butt";
  c.lineJoin = "round";
  // The strand that is behind at each height goes down first.
  for (const near of [false, true]) for (const k of [0, 1]) {
    const turns = range(n).map(i => [strand(k, i), strand(k, i + 1), strand(k, Math.min(n, i + 1.6))]).filter(([s]) => s.z >= 0 === near);
    const run = (to: 1 | 2) => turns.map(s => `M${s[0].x} ${s[0].y}L${s[to].x} ${s[to].y}`);
    const tip = strand(k, n), tipped = tip.z >= 0 === near;
    if (tipped) dot(c, tip.x, tip.y, w / 2 + edge, keyline);
    line(c, run(2).join(""), keyline, w + 2 * edge);
    if (tipped) dot(c, tip.x, tip.y, w / 2, shade(k, tip.z));
    run(2).forEach((d, i) => line(c, d, shade(k, turns[i][0].z), w));
    run(1).forEach((d, i) => line(c, d, wash(C.paper, .42 * clamp(turns[i][0].z)), w * .24));
  }
  c.restore();
}

function ring(c: Pen, a: number, load?: Synthase["load"]) {
  // The foot joins the shaft to the ring and is as lopsided as the rest of it.
  const foot = (near: boolean) => {
    if (Math.cos(a) >= 0 !== near) return;
    placed(c, -5 * Math.sin(a), 18.4 + 1.2 * Math.cos(a), 100, () => sheet(c, "synthase-foot", [-9, -6, 9, 6], (p, pen) =>
      flesh(p, pen, new Path2D("M-5-2Q0-4 5-2Q7 1 4 3Q0 4-4 3Q-7 1-5-2Z"), [-7, -4, 7, 4], { grit: 2.1, seed: 5, ink: mix(slate, C.ink, .15) })));
  };
  foot(false);
  foot(true);
  const rods = range(8).map(i => {
    // Numbered as in `ringFromAbove`, whose right is our right: slot 2 is nearest at rest.
    const b = (i - 2) * TURN / 8 + a;
    return { i, b, x: -10.6 * Math.sin(b), z: Math.cos(b) };
  }).sort((p, q) => p.z - q.z);
  let plugged = false;
  for (const { i, b, x, z } of rods) {
    if (z > -.01 && !plugged) {
      plugged = true;
      c.beginPath();
      c.ellipse(0, -13.4, 7.6, 2.6, 0, 0, TURN);
      c.fillStyle = mix(C.oil, C.paper, .5);
      c.fill();
    }
    c.save();
    c.translate(x, 2.5 * z);
    sheet(c, "synthase-rod", ROD_BOX, (p, pen) => rod(p, pen, mix(slate, C.membrane, .18)));
    ghost(c, .85 * clamp((.9 - z) / 1.5), () => sheet(c, "synthase-rod-far", ROD_BOX, (p, pen) => rod(p, pen, mix(slate, C.ink, .4))));
    // A slot shows on the outer face of its rod, edge-on at the sides.
    if (load && z > .02) {
      c.translate(-3 * Math.sin(b), 0);
      c.scale(clamp(z * 1.25, .12), 1);
      slot(c, 0, 0, 2.9, amount(load[i]));
    }
    c.restore();
  }
}

const ROD_BOX: Box = [-7, -18, 7, 18];
function rod(p: Pen, pen: (w: number) => number, ink: string) {
  const body = new Path2D("M-4.7-11Q-4.7-15.4 0-15.4T4.7-11V11Q4.7 15.4 0 15.4T-4.7 11Z");
  part(p, pen, body, [-5, -15, 5, 15], ink, 23);
  const wind = new Path2D();
  for (let y = -17; y < 19; y += 2.6) wind.addPath(new Path2D(`M-6 ${y + 1.7}Q0 ${y + 1.9} 6 ${y - 1}`));
  hatch(p, body, wind, wash(mix(ink, C.ink, .7), .34));
}

/**
 * Which of the ring's eight slots carry a proton while the turbine runs steadily:
 * all but the ones on the short way from the exit back to the entry, on the left.
 * For `load` of `synthase` and `slots` of `ringFromAbove`, at the same `turn`.
 */
export const riding = (turn: number) => range(8).map(i => {
  // Eighths of a turn since this slot was at the far left, where both ways meet the ring.
  const past = (((i - 4) / 8 + turn) % 1 + 1) % 1 * 8;
  return past > .5 && past < 7.5;
});

function slot(c: Pen, x: number, y: number, r: number, full: number) {
  dot(c, x, y, r + nib(c, 1.5), keyline);
  dot(c, x, y, r, C.card);
  if (full < 1) ghost(c, 1 - full, () => line(c, `M${x - r * .48} ${y}h${r * .96}`, C.ink, r * .27));
  ghost(c, full, () => proton(c, x, y, r * .93));
}

// ---------- the turbine from above and below ----------

const SLOT = .385;
/** The centre of slot `i` of a ring seen from above. At `turn` 0 slot 0 is at the right, and the others follow clockwise. */
export function slotAt(x: number, y: number, size: number, i: number, turn: number): Point {
  const b = (turn + i / 8) * TURN;
  return [x + SLOT * size * Math.cos(b), y + SLOT * size * Math.sin(b)];
}

export interface RingFromAbove {
  /** Full turns, clockwise: the way that makes ATP. */
  turn: number;
  /** For each of the eight slots, true with a proton, false empty and so negative. A fraction fades from one to the other. */
  slots: readonly (boolean | number)[];
  /** A slot to follow, circled in ink. */
  mark?: number;
}

/**
 * The rotor seen from outside the membrane, looking down the shaft. (x, y) is its axis
 * and `size` its diameter. A proton in a slot has radius .055 × size.
 */
export function ringFromAbove(c: Pen, x: number, y: number, size: number, { turn, slots, mark }: RingFromAbove) {
  placed(c, x, y, size, () => {
    c.save();
    c.rotate(turn * TURN);
    sheet(c, "ring-above", [-54, -54, 54, 54], (p, pen) => {
      const seam = (r0: number, r1: number) => range(8).map(i => {
        const b = (i + .5) * TURN / 8, m = b + .1;
        const at = (r: number, b: number) => `${r * Math.cos(b)} ${r * Math.sin(b)}`;
        return `M${at(r0, b - .05)}Q${at((r0 + r1) / 2, m)} ${at(r1, b)}`;
      }).join("");
      const guide = new Path2D();
      for (let i = 0; i <= 160; i++) {
        const b = i * TURN / 160, r = 42.4 + 3.6 * Math.abs(Math.cos(4 * b)) ** .8;
        guide.lineTo(r * Math.cos(b), r * Math.sin(b));
      }
      guide.closePath();
      const shape = flesh(p, pen, guide, [-47, -47, 47, 47], { grit: 3, seed: 3, ink: mix(slate, C.membrane, .18) });
      p.save();
      p.clip(shape);
      line(p, seam(15, 52), keyline, pen(3.2));
      line(p, seam(15, 52), mix(slate, C.paper, .6), pen(1));
      p.restore();
      // The middle of a real ring is filled with lipid.
      const hole = new Path2D();
      hole.arc(0, 0, 17, 0, TURN);
      carve(p, pen, shape, hole, 1.5);
      fill(p, hole, mix(C.oil, C.paper, .62));
      p.save();
      p.clip(hole);
      bloom(p, 4, 6, 15, 12, C.oil, .3, 6);
      tooth(p, hole, .4, .4);
      p.restore();
      line(p, hole, keyline, pen(2));
    });
    c.restore();
    for (const i of range(8)) {
      const [sx, sy] = slotAt(0, 0, 100, i, turn);
      slot(c, sx, sy, 6, amount(slots[i]));
      if (i !== mark) continue;
      c.beginPath();
      c.arc(sx, sy, 8.6, 0, TURN);
      c.strokeStyle = C.paper;
      c.lineWidth = nib(c, 5.5);
      c.stroke();
      c.strokeStyle = C.ink;
      c.lineWidth = nib(c, 2.8);
      c.stroke();
    }
  });
}

/** A pocket of the head at one moment. */
export interface PocketState {
  /** From 0, prised wide open, to 1, closed tight. */
  grip: number;
  cargo?: "adp" | "atp";
  /** How far the cargo is from its place, from 0 in the pocket to 1 just outside the head. */
  away?: number;
  /** How far ADP and phosphate have joined, for cargo "adp". */
  joined?: number;
  /** The cargo's opacity. */
  alpha?: number;
}
/** Wide open and bare; holding ADP and phosphate; closed on a finished ATP; or bare and at rest. */
export type Pocket = "open" | "adp" | "atp" | "empty" | PocketState;

const POCKETS: Record<Extract<Pocket, string>, PocketState> = {
  open: { grip: 0 }, adp: { grip: .5, cargo: "adp" }, atp: { grip: 1, cargo: "atp" }, empty: { grip: .72 },
};

/**
 * What pocket `i` is doing after `turn` full turns from rest. Each third of a turn
 * after the shaft has faced it: it takes in ADP and phosphate, closes and joins them,
 * then is prised open and the ATP drops out. Pocket 0 begins, 1 and 2 follow by a third each.
 */
export function pocketAt(turn: number, i = 0): PocketState {
  const thirds = turn * 3 - i, p = (thirds % 3 + 3) % 3;
  const closing = easeInOut((p - 1.15) / .6), opening = easeInOut((p - 2.22) / .53);
  const grip = .5 * easeInOut(p) + .5 * closing - opening;
  if (p < .15) return turn * 3 < 1 ? { grip } : { grip, cargo: "atp", away: 1, alpha: 1 - p / .15 };
  if (p < 1.75) return { grip, cargo: "adp", away: 1 - easeInOut((p - .15) / .78), joined: closing, alpha: clamp((p - .15) / .2) };
  return { grip, cargo: "atp", away: easeInOut((p - 2.53) / .46) };
}

export interface HeadFromBelow {
  /** Full turns of the shaft: the same way as the ring, which from below is anticlockwise. At 0 it points up, at pocket 0. */
  turn: number;
  /** Pocket 0 at the top, then 1 at the lower left and 2 at the lower right. Left out, they do what `pocketAt` says for this turn. */
  pockets?: readonly Pocket[];
}

/** Where a pocket's cargo sits, or how far out it is at `away`. */
export function pocketPlace(x: number, y: number, size: number, i: number, away = 0): Point {
  const b = -TURN / 4 - i * TURN / 3, r = size * (.31 + .32 * away);
  return [x + r * Math.cos(b), y + r * Math.sin(b)];
}

const HEAD_BOX: Box = [-54, -54, 54, 54];
/** One of the three hollows its jaws sit in, open to the shaft and to the outside. */
const NOTCH = "M-7-12L-13-19C-19-26-19-36-14.5-42L-14-60H14L14.5-42C19-36 19-26 13-19L7-12Z";

/**
 * The head cut across and seen from inside the cell, looking up the shaft. (x, y) is
 * the axis and `size` the diameter. The slate head and its three pockets keep still;
 * the lopsided shaft turns and forces open the pocket it faces. Cargo is
 * `atp(…, .052 × size)`, so its letters need a `size` of 280 or more.
 */
export function headFromBelow(c: Pen, x: number, y: number, size: number, { turn, pockets }: HeadFromBelow) {
  const states = range(3).map(i => {
    const p = pockets?.[i] ?? pocketAt(turn, i);
    return typeof p === "string" ? POCKETS[p] : p;
  });
  placed(c, x, y, size, () => {
    sheet(c, "head-below", HEAD_BOX, headSection);
    states.forEach(({ grip }, i) => {
      c.save();
      c.rotate(-i * TURN / 3);
      for (const side of [-1, 1] as const) {
        c.save();
        c.translate(side * (4 + 3 * (1 - grip)), -15);
        c.rotate(side * .46 * (1 - grip));
        sheet(c, `head-jaw-${side}`, [-26, -42, 26, 10], (p, pen) => {
          // Half a clam, hinged by the shaft. Its hollow is a circle about the cargo.
          const guide = mirrored("M-3 2C6 5 15-3 16.5-13C18-25 10-34-3.5-34.5Z", side);
          const shape = flesh(p, pen, guide, side < 0 ? [-17, -35, 4, 4] : [-4, -35, 17, 4], { grit: 2.6, seed: 52 + side, ink: mix(slate, C.membrane, .5), pale: .4 });
          const hole = mirrored("M-40-60H-3.8V-28A12 12 0 0 1-3.8-4V20H-40Z", side);
          carve(p, pen, shape, hole, 1.2, mix(slate, C.membrane, .5));
        });
        c.restore();
      }
      c.restore();
    });
    c.save();
    c.rotate(-turn * TURN);
    sheet(c, "head-shaft", [-24, -28, 24, 20], (p, pen) => {
      const guide = new Path2D("M0-16.5C5-16.5 7.5-12 9-6C11.5 1 8.5 9.5 0 10C-8.5 9.5-11.5 1-9-6C-7.5-12-5-16.5 0-16.5Z");
      const shape = flesh(p, pen, guide, [-11, -19, 11, 10], { grit: 2.6, seed: 90, ink: mix(slate, C.ink, .45) });
      // Which way the bulge points.
      p.save();
      p.clip(shape);
      line(p, "M0 3V-13M-4.6-8L0-13L4.6-8", C.paper, 1.9);
      p.restore();
    });
    c.restore();
    states.forEach(({ cargo, away = 0, joined = 0, alpha = 1 }, i) => {
      if (!cargo) return;
      const [px, py] = pocketPlace(0, 0, 100, i, away);
      ghost(c, alpha, () => cargo === "atp" ? atp(c, px, py, 5.2) : adpWithPhosphate(c, px, py, 5.2, joined));
    });
  });
}

function headSection(p: Pen, pen: (w: number) => number) {
  const disc = new Path2D();
  disc.arc(0, 0, 46.5, 0, TURN);
  const shape = flesh(p, pen, disc, [-48, -48, 48, 48], { grit: 3, seed: 77 });
  const notches = range(3).map(i => {
    const path = new Path2D();
    path.addPath(new Path2D(NOTCH), new DOMMatrix().rotate(-120 * i));
    return path;
  });
  const middle = new Path2D();
  middle.arc(0, 0, 15.5, 0, TURN);
  p.save();
  p.clip(shape);
  for (const cut of [...notches, middle]) line(p, cut, keyline, 2.6 + 2 * pen(1.7));
  for (const cut of [...notches, middle]) line(p, cut, mix(slate, C.paper, .72), 2.6);
  p.restore();
  // Erased right through the rim, so that a pocket is open to the outside when its jaws are.
  const holes = new Path2D();
  for (const cut of [...notches, middle]) holes.addPath(cut);
  p.save();
  p.globalCompositeOperation = "destination-out";
  fill(p, holes, "#000");
  p.restore();
  const depth = p.createRadialGradient(0, 0, 0, 0, 0, 47);
  for (const [at, ink] of [[0, mix(hollow, C.paper, .3)], [.3, hollow], [.5, mix(hollow, slate, .3)], [.8, mix(hollow, slate, .22)], [1, wash(hollow, 0)]] as const) depth.addColorStop(at, ink);
  p.save();
  p.clip(holes);
  p.fillStyle = depth;
  p.fillRect(-48, -48, 96, 96);
  p.restore();
}

// ---------- tokens ----------

/** A proton of radius `r`: burnt orange, plus. */
export const proton = (c: Pen, x: number, y: number, r: number) => bead(c, x, y, r, C.proton, "+");
/** An electron of radius `r`: blue, minus. Draw it a little smaller than a proton beside it. */
export const electron = (c: Pen, x: number, y: number, r: number) => bead(c, x, y, r, C.electron, "-");
/** A phosphate of radius `r`, lettered P. It fits the bite in an ADP whose `r` is 1.35 times as large. */
export const phosphate = (c: Pen, x: number, y: number, r: number) => bead(c, x, y, r, C.energy, "P", C.ink);

// A token is 2r high and 4.2r long. In the ADP the round end has been bitten off, and a phosphate fits there.
const PILL = "M-155-100H105C163-100 210-56 210 0S163 100 105 100H-155C-190 100-210 72-210 0S-190-100-155-100Z";
const BITTEN = "M-155-100H88Q56-60 56 0T88 100H-155C-190 100-210 72-210 0S-190-100-155-100Z";
const BITE = 1.32;
function pill(c: Pen, x: number, y: number, r: number, text: "ATP" | "ADP") {
  placed(c, x, y, r, () => sheet(c, `pill-${text}`, [-228, -118, 228, 118], (p, pen) => {
    const whole = text === "ATP", body = new Path2D(whole ? PILL : BITTEN);
    const ink = whole ? C.energy : mix(C.energy, C.paper, .62), edge = mix(C.energy, C.ink, .72);
    line(p, body, edge, 2 * pen(1.7));
    fill(p, body, mix(ink, C.paper, .12));
    p.save();
    p.clip(body);
    bloom(p, 60, 60, 170, 60, C.energy, whole ? .5 : .2, 15);
    bloom(p, -90, -60, 120, 50, C.paper, .3, 27);
    tooth(p, body, .3, 1.8);
    if (whole) {
      // The third phosphate is still a separate thing: it is what comes off when ATP is spent.
      const end = new Path2D();
      end.arc(BITE * 100, 0, 76, 0, TURN);
      line(p, end, edge, pen(1.5));
      fill(p, end, wash(mix(C.energy, C.proton, .42), .55));
    }
    p.restore();
    word(p, text, whole ? -72 : -74, 7, 112, C.ink);
  }));
}
/** ATP, centred on (x, y): a gold pill 2r high and 4.2r long. The letters read from `r` 14 up. */
export const atp = (c: Pen, x: number, y: number, r: number) => pill(c, x, y, r, "ATP");
/** ADP: the same pill, spent and pale, without its last phosphate at the right. */
export const adp = (c: Pen, x: number, y: number, r: number) => pill(c, x, y, r, "ADP");
/** ADP with a phosphate that closes in from the right, `joined` from 0 apart to 1, when they are one ATP. */
export function adpWithPhosphate(c: Pen, x: number, y: number, r: number, joined: number) {
  const k = clamp(joined), near = easeInOut(k / .7), made = easeInOut((k - .7) / .3);
  if (made < 1) {
    const back = .45 * r * (1 - near);
    adp(c, x - back, y, r);
    phosphate(c, x - back + r * lerp(2.15, BITE, near), y - r * .5 * (1 - near), r * .74);
  }
  ghost(c, made, () => atp(c, x, y, r));
}

const red = C.selfish, pale = mix(C.membrane, C.paper, .84);
function atoms(c: Pen, x: number, y: number, angle: number, list: [x: number, y: number, r: number, ink: string][], star?: number) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  for (const [ax, ay, r, ink] of list) bead(c, ax, ay, r, ink);
  if (star !== undefined) {
    const [ax, ay, r] = list[star];
    c.translate(ax, ay);
    c.rotate(-angle);
    const d = range(10).map(i => {
      const b = i * Math.PI / 5 - Math.PI / 2, q = r * (i % 2 ? .27 : .64);
      return `${i ? "L" : "M"}${q * Math.cos(b)} ${q * Math.sin(b)}`;
    }).join("") + "Z";
    fill(c, d, C.card);
  }
  c.restore();
}
export interface Molecule {
  /** Radians, clockwise. */
  angle?: number;
  /** Paint a white star on one of its oxygen atoms, to follow it. It stays upright. */
  star?: boolean;
}
/** Oxygen gas: two red atoms of radius `r` that overlap, centred on (x, y). The star is on the left one. */
export const oxygen = (c: Pen, x: number, y: number, r: number, { angle = 0, star }: Molecule = {}) =>
  atoms(c, x, y, angle, [[.82 * r, 0, r, red], [-.82 * r, 0, r, red]], star ? 1 : undefined);
/** Water: a red oxygen of radius `r` at (x, y) with two small pale hydrogens below it. */
export const water = (c: Pen, x: number, y: number, r: number, { angle = 0, star }: Molecule = {}) =>
  atoms(c, x, y, angle, [[-.95 * r, .72 * r, .62 * r, pale], [.95 * r, .72 * r, .62 * r, pale], [0, 0, r, red]], star ? 2 : undefined);
/** Carbon dioxide: a carbon at (x, y) between two red oxygens of radius `r`, in a row. The star is on the left one. */
export const carbonDioxide = (c: Pen, x: number, y: number, r: number, { angle = 0, star, carbon = mix(C.ink, C.dead, .35) }: Molecule & { carbon?: string } = {}) =>
  atoms(c, x, y, angle, [[-1.5 * r, 0, r, red], [1.5 * r, 0, r, red], [0, 0, .94 * r, carbon]], star ? 0 : undefined);

// ---------- crowds ----------

/**
 * `n` particles that drift about in a box. Ask the result for a second and get their
 * positions. Any first few of them are spread over the whole box, so a reservoir can
 * fill or empty by drawing more or fewer. They stay inside; leave their radius out of the box.
 */
export function crowd(seed: number, n: number, box: { x0: number; y0: number; x1: number; y1: number }) {
  const { x0, y0, x1, y1 } = box, w = x1 - x0, h = y1 - y0;
  const rand = brushRandom(seed * 7919 + 13);
  for (let i = 0; i < 5; i++) rand();
  const reach = .42 * Math.sqrt(w * h / n);
  const homes: Point[] = [];
  const drifts = range(n).map(i => {
    // The roomiest of a few places, as each new one arrives.
    let best: Point = [0, 0], room = -1;
    for (let k = 0; k < 12; k++) {
      const p: Point = [rand() * w, rand() * h];
      const near = homes.reduce((d, q) => Math.min(d, Math.hypot(p[0] - q[0], p[1] - q[1])), Infinity);
      if (near > room) [best, room] = [p, near];
    }
    homes.push(best);
    return { home: homes[i], f: range(6).map(() => .25 + rand() * (1.1)), o: range(6).map(() => rand() * TURN) };
  });
  // Folded back at the walls.
  const fold = (v: number, size: number) => {
    const m = (v % (2 * size) + 2 * size) % (2 * size);
    return m > size ? 2 * size - m : m;
  };
  return (t: number): Point[] => drifts.map(({ home, f, o }) => {
    const stir = (j: number) => .6 * Math.sin(f[j] * t + o[j]) + .3 * Math.sin(2.3 * f[j + 1] * t + o[j + 1]) + .12 * Math.sin(6.1 * f[j + 2] * t + o[j + 2]);
    return [x0 + fold(home[0] + reach * stir(0), w), y0 + fold(home[1] + reach * stir(3), h)];
  });
}
