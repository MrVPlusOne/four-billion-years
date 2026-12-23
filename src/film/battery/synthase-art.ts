// The turbine's head cut across and tipped towards the viewer, so that the shaft can be
// followed from the ring down into the three pockets, and then looked along from above.
// Lengths are the turbine's own: hundredths of its height, from the centre of the ring.
import type { Pen } from "../../sims/illustration";
import { fill, line, plate } from "../../sims/illustration";
import { C, cached, camera, clamp, faded, lerp, mix, wash } from "../kit";
import { headFromBelow, synthase, type PocketState } from "../membrane";
import { mirrored } from "../membrane-art";

const TURN = 2 * Math.PI;
/** The head is cut across at this depth, through the middle of its pockets. */
export const CUT = 59;
/** The width of the cut face. */
export const FACE = 54;
/** The one warm thing in a grey machine, so that the shaft is known again from every side. */
const SHAFT = mix(C.selfish, C.proton, .42);

const HEAD = { x0: -28.5, x1: 28.5, y0: 31.8, y1: 88 };
const headPlate = () => cached("whole-head", () => plate((HEAD.x1 - HEAD.x0) * 9, (HEAD.y1 - HEAD.y0) * 9, p => {
  p.scale(9, 9);
  p.translate(-HEAD.x0, -HEAD.y0);
  // Without the arm, which stands apart from the head's round wall.
  p.beginPath();
  p.moveTo(-24, 31);
  for (const [x, y] of [[-29, 44], [-29.2, 62], [-25.5, 74], [-17, 83.5], [0, 84.5], [29, 84], [29, 31]]) p.lineTo(x, y);
  p.clip();
  synthase(p, 0, 0, 100, { turn: 0 });
}));

/** The radius of the head at a depth, down from the cut to its rounded foot. */
const girth = (y: number) => 27 * Math.sqrt(1 - (clamp((y - CUT) / 29) * .94) ** 4);

/** The head's front wall between two depths, edge-on or tipped. Each upright strip of it stands as near to us as a round wall would. */
function strips(c: Pen, from: number, to: number, tilt: number, half: number, taken: number, deep: number) {
  const tile = headPlate(), k = tile.width / (HEAD.x1 - HEAD.x0), n = 480, w = 2 * half / n;
  for (let i = 0; i < n; i++) {
    const x = -half + i * w, mid = (x + w / 2) / half, near = half * Math.sqrt(1 - mid * mid);
    c.drawImage(tile, (HEAD.x1 - taken + 2 * i * taken / n) * k, (from - HEAD.y0) * k, 2 * taken / n * k, (deep - from) * k,
      x, from * Math.cos(tilt) + near * Math.sin(tilt), w * 1.5, (to - from) * Math.cos(tilt));
  }
}

/** The lower half of the head, under the cut. */
function bowl(c: Pen, tilt: number) {
  if (tilt < .02) return strips(c, CUT, HEAD.y1, tilt, HEAD.x1, HEAD.x1, HEAD.y1);
  // As it tips, the strips come more from the middle of the painting, and the outline is drawn afresh.
  const tipped = clamp((tilt - .02) / .05), flat = Math.cos(tilt), sunk = Math.sin(tilt), foot = HEAD.y1 - 2;
  const outline = new Path2D();
  for (let i = 0; i <= 24; i++) {
    const y = lerp(CUT, foot, i / 24), r = girth(y);
    outline.moveTo(r, y * flat);
    outline.ellipse(0, y * flat, r, r * sunk, 0, 0, TURN);
    if (i) outline.rect(-r, lerp(CUT, foot, (i - 1) / 24) * flat, 2 * r, (foot - CUT) / 24 * flat);
  }
  // Nothing of it shows through the pockets, or behind them, or in the mouth of the one at the right.
  const hidden = [new Path2D(), new Path2D()];
  hidden[0].ellipse(0, CUT * flat, 24.6, 24.6 * sunk, 0, 0, TURN);
  hidden[1].moveTo(0, CUT * flat);
  hidden[1].ellipse(0, CUT * flat, 28.6, 28.6 * sunk, 0, Math.PI, TURN + .3);
  hidden[1].closePath();
  c.save();
  for (const part of hidden) {
    part.rect(-300, -300, 600, 600);
    c.clip(part, "evenodd");
  }
  // Not before the painting fills it: until then its bands would show as stripes at both sides.
  faded(c, tipped ** 4, () => line(c, outline, mix(C.machine, C.ink, .72), .55));
  c.clip(outline);
  faded(c, tipped ** 4, () => fill(c, outline, mix(C.machine, C.paper, .12)));
  strips(c, CUT - 5 * tipped, foot, tilt, 27.2, lerp(HEAD.x1, 19, tipped), lerp(HEAD.y1, 80, tipped));
  // The round wall turns away from the light at both sides.
  const shade = c.createLinearGradient(-27, 0, 27, 0);
  for (const [at, ink] of [[0, .34], [.25, 0], [.6, 0], [1, .5]] as const) shade.addColorStop(at, wash(mix(C.machine, C.ink, .6), ink * tipped));
  c.fillStyle = shade;
  c.fill(outline);
  c.restore();
}

/** Two strands wound round each other and bent off the axis, as in the turbine from the side, but seen from any height. */
function axle(c: Pen, top: number, end: number, turn: number, tilt: number) {
  const n = 90, a = turn * TURN, w = 5.2, edge = .42;
  const at = (k: number, i: number) => {
    const y = lerp(top, end, i / n), u = (y - 13) / 61;
    const bend = 4.6 * Math.sin(Math.PI * clamp((u - .12) / .88) * .8);
    const b = a + k * Math.PI + u * 6.4, r = 2.7 * (1 - .35 * u ** 4);
    // It meets the turbine's own shaft under the foot, which is drawn from the side.
    const near = (bend * Math.cos(a) + r * Math.cos(b)) * clamp((y - 26) / 12);
    return { x: -bend * Math.sin(a) - r * Math.sin(b), y: y * Math.cos(tilt) + near * Math.sin(tilt), z: Math.cos(b) };
  };
  const inks = [mix(SHAFT, C.ink, .1), mix(SHAFT, C.paper, .3)], edges = mix(SHAFT, C.ink, .72);
  c.save();
  // Cut off level with the face it stands in.
  c.beginPath();
  c.rect(-60, -60, 120, 60 + end * Math.cos(tilt) + 9.5 * Math.sin(tilt));
  c.clip();
  c.lineCap = "round";
  c.lineJoin = "round";
  for (const near of [false, true]) for (const k of [0, 1]) {
    const pieces = Array.from({ length: n }, (_, i) => [at(k, i), at(k, i + 1)]).filter(([p]) => p.z >= 0 === near);
    const d = pieces.map(([p, q]) => `M${p.x} ${p.y}L${q.x} ${q.y}`);
    line(c, d.join(""), edges, w + 2 * edge);
    pieces.forEach(([p], i) => line(c, d[i], mix(inks[k], C.ink, .32 * clamp(.5 - p.z * .8)), w));
    c.lineCap = "butt";
    pieces.forEach(([p], i) => line(c, d[i], wash(C.paper, .42 * clamp(p.z)), w * .24));
    c.lineCap = "round";
  }
  c.restore();
}

/** The cut face, looked at from `tilt` above the edge-on view. Pocket 0 is at the right and the others follow clockwise, the way the shaft turns. */
export function face(c: Pen, turn: number, tilt: number, pockets: readonly PocketState[]) {
  c.save();
  c.translate(0, CUT * Math.cos(tilt));
  c.scale(1, Math.max(.001, Math.sin(tilt)));
  // The shared drawing looks up from below. From above, everything is its mirror image.
  c.rotate(-Math.PI / 2);
  c.scale(1, -1);
  headFromBelow(c, 0, 0, FACE, { turn, pockets });
  c.scale(FACE / 100, FACE / 100);
  tinted(c, pockets);
  c.rotate(-turn * TURN);
  crook(c);
  c.restore();
}

/** The shaft looked along: the same two strands wound round each other, foreshortened, from the axis out to where they bulge (up). */
function crook(c: Pen) {
  const n = 40, bulge = new Path2D("M0-17.2C5.6-17 8.2-12 9.6-6C12 1 9 10.2 0 10.7C-9 10.2-12 1-9.6-6C-8.2-12-5.6-17 0-17.2Z");
  const edges = mix(SHAFT, C.ink, .72), inks = [mix(SHAFT, C.ink, .1), mix(SHAFT, C.paper, .3)];
  line(c, bulge, edges, 1.6);
  fill(c, bulge, mix(SHAFT, C.ink, .3));
  const at = (k: number, i: number) => { const b = k * Math.PI + .75 + i / n * 4.1; return { x: 4.6 * Math.sin(b), y: lerp(4.6, -11.2, i / n), z: Math.cos(b) }; };
  c.save();
  c.lineCap = c.lineJoin = "round";
  for (const near of [false, true]) for (const k of [0, 1]) {
    const pieces = Array.from({ length: n }, (_, i) => [at(k, i), at(k, i + 1)]).filter(([p]) => p.z >= 0 === near), d = pieces.map(([p, q]) => `M${p.x} ${p.y}L${q.x} ${q.y}`);
    line(c, d.join(""), edges, 10.4);
    pieces.forEach(([p], i) => line(c, d[i], mix(inks[k], C.ink, .32 * clamp(.5 - p.z * .8)), 8.8));
    c.lineCap = "butt";
    pieces.forEach(([p], i) => line(c, d[i], wash(C.paper, .42 * clamp(p.z)), 2));
    c.lineCap = "round";
  }
  // Which way the bulge points.
  for (const [ink, width] of [[edges, 4.2], [C.paper, 2.2]] as const) line(c, "M0 4V-12M-4.6-7L0-12L4.6-7", ink, width);
  c.restore();
}

/** The jaws of the three pockets in a green of their own, over the grey they share with the head. */
function tinted(c: Pen, pockets: readonly PocketState[]) {
  pockets.forEach(({ grip }, i) => {
    for (const side of [-1, 1] as const) {
      c.save();
      c.rotate(-i * TURN / 3);
      c.translate(side * (4 + 3 * (1 - grip)), -15);
      c.rotate(side * .46 * (1 - grip));
      const jaw = mirrored("M-3 2C6 5 15-3 16.5-13C18-25 10-34-3.5-34.5Z", side);
      jaw.addPath(mirrored("M-3.8-28A12 12 0 0 1-3.8-4Z", side));
      c.globalCompositeOperation = "color";
      c.fillStyle = wash(mix(C.ok, C.membrane, .25), .75);
      c.fill(jaw, "evenodd");
      c.restore();
    }
  });
}

/** Where something `r` from the axis lies on the cut face, in direction `b` (0 to the right, clockwise). */
export const onFace = (r: number, b: number, tilt = Math.PI / 2): [number, number] =>
  [r * Math.cos(b), CUT * Math.cos(tilt) + r * Math.sin(b) * Math.sin(tilt)];

export interface Opened {
  turn: number;
  /** Radians: 0 from the side, a quarter turn from straight above. */
  tilt: number;
  /** 0 the head is whole, 1 its upper half is gone. */
  open: number;
  pockets: readonly PocketState[];
  load: readonly (boolean | number)[];
}

/** How much of the ring and the membrane is still in view: they get out of the way as the eye rises past them. */
export const overhead = (tilt: number) => 1 - clamp((tilt - .71) / .15);

/** The turbine with the upper half of its head taken off. */
export function openedTurbine(c: Pen, { turn, tilt, open, pockets, load }: Opened) {
  const still = (clip: string) => faded(c, overhead(tilt), () => {
    c.save();
    c.scale(1, Math.cos(tilt));
    c.clip(new Path2D(clip));
    synthase(c, 0, 0, 100, { turn: turn - .25, load });
    c.restore();
  });
  still("M-60 0H-24V23L-29.5 40L-31.5 58L-28.5 72L-20 77L-15 83.5L14 84.5V92H-60Z");
  faded(c, 1 - clamp((tilt - 1.05) / .4), () => bowl(c, tilt));
  face(c, turn, tilt, pockets);
  // It goes together with the ring it hangs from, or it would look broken off.
  faded(c, 1 - clamp((tilt - .76) / .1), () => axle(c, 20, CUT, turn - .25, tilt));
  // The ring and its foot hide the shaft's upper end.
  still("M-60-40H60V26.5H-24V23H-60Z");
  // Its own shaft is grey. Ours goes over it, up to the foot.
  faded(c, overhead(tilt), () => {
    const flat = Math.cos(tilt), a = (turn - .25) * TURN, below = new Path2D();
    below.rect(-20, 19 * flat, 40, 9 * flat);
    below.ellipse(-5 * Math.sin(a), (18.4 + 1.2 * Math.cos(a)) * flat, 7.4, 4.9 * flat, 0, 0, TURN);
    const above = new Path2D();
    above.rect(-20, 19 * flat, 40, 9 * flat);
    c.save();
    c.clip(above);
    c.clip(below, "evenodd");
    axle(c, 20, CUT, turn - .25, tilt);
    c.restore();
  });
  faded(c, 1 - open, () => strips(c, HEAD.y0, CUT, tilt, HEAD.x1, HEAD.x1, CUT));
}

/** A dial that has filled as far as the shaft has turned. */
export function dial(c: Pen, x: number, y: number, r: number, turned: number) {
  camera(c, 480 - x, 270 - y, 1, () => {
    const pie = new Path2D(), rim = new Path2D(), ticks = new Path2D();
    pie.moveTo(0, 0);
    pie.arc(0, 0, r, 0, turned * TURN);
    pie.closePath();
    rim.arc(0, 0, r, 0, TURN);
    for (let i = 0; i < 3; i++) {
      ticks.moveTo(0, 0);
      ticks.lineTo(r * Math.cos(i * TURN / 3), r * Math.sin(i * TURN / 3));
    }
    fill(c, rim, C.paper);
    fill(c, pie, mix(SHAFT, C.paper, .2));
    line(c, ticks, wash(C.ink, .5), 1.5);
    line(c, rim, C.ink, 2.4);
  });
}
