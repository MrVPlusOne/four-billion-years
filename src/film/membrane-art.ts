// How the shared machines of the membrane are painted. Every piece is laid out in
// hundredths of its own size around its own centre, so one painting serves a
// distant view and a close-up. The machines themselves are in membrane.ts.
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../sims/illustration";
import { C, FONT } from "../sims/lib";
import { cached, clamp, mix, wash } from "./kit";

export const TURN = 2 * Math.PI;
export type Box = [left: number, top: number, right: number, bottom: number];

export const slate = C.machine;
export const keyline = mix(slate, C.ink, .72);
/** Water inside a machine: paler than the slate, so an open passage reads as open. */
export const hollow = mix(C.water, C.membrane, .17);

/** Paint in hundredths of `size`, with (x, y) as the origin. */
export function placed(c: Pen, x: number, y: number, size: number, paint: () => void) {
  c.save();
  c.translate(x, y);
  c.scale(size / 100, size / 100);
  paint();
  c.restore();
}

/** One unit of the 960 × 540 frame, measured in whatever `c` is scaled to now. */
export function unit(c: Pen) {
  const { a, b } = c.getTransform();
  return devicePixelRatio / Math.max(1e-6, Math.hypot(a, b));
}
/** A line's width: a little heavier on a large drawing, as an engraver would cut it. */
const weigh = (px: number, width: number) => width * px * clamp((1.5 * px) ** -.35, .45, 1.7);
/** The same width for lines drawn afresh on every frame. */
export const nib = (c: Pen, width: number) => weigh(unit(c), width);

/**
 * Something rich, painted once for each size it is seen at (in steps of √2, camera
 * included) and drawn in place. `paint` gets the box's own coordinates and `pen`,
 * which turns a line width in frame units into them.
 */
export function sheet(c: Pen, key: string, box: Box, paint: (p: Pen, pen: (width: number) => number) => void) {
  const [l, t, r, b] = box;
  const span = Math.max(r - l, b - t), seen = span / unit(c);
  const s = Math.min(1000, 12 * 2 ** (Math.ceil(2 * Math.log2(Math.max(1, seen / 12)) - .02) / 2)) / span;
  const tile = cached(`${key}@${s.toFixed(4)}`, () => plate((r - l) * s, (b - t) * s, p => {
    p.scale(s, s);
    p.translate(-l, -t);
    paint(p, width => weigh(1 / s, width));
  }));
  c.drawImage(tile, l, t, r - l, b - t);
}

/** Grain whose tooth belongs to the object: `size` times finer or coarser than the paper's. */
export function tooth(p: Pen, path: Path2D, strength: number, size: number) {
  const small = new Path2D();
  small.addPath(path, new DOMMatrix().scale(1 / size));
  p.save();
  p.scale(size, size);
  grain(p, small, strength);
  p.restore();
}

export function mirrored(d: string, side: number) {
  const path = new Path2D();
  path.addPath(new Path2D(d), new DOMMatrix().scale(side, 1));
  return path;
}

const probe = document.createElement("canvas").getContext("2d")!;

/**
 * A protein, as a heap of residues that fills the outline `guide`: a knobbly
 * silhouette in one keyline, light from the upper left, pigment pooled at the lower
 * right. Returns the silhouette, to clip to or to carve.
 */
export function flesh(p: Pen, pen: (width: number) => number, guide: Path2D, box: Box, o: { grit: number; seed: number; ink?: string; pale?: number }) {
  const { grit, seed, ink = mix(slate, C.membrane, .2), pale = 0 } = o;
  const [l, t, r, b] = box, w = r - l, h = b - t;
  const rand = brushRandom(seed * 131 + 7);
  for (let i = 0; i < 5; i++) rand();
  const edge = mix(ink, C.ink, .7);
  const beads: [x: number, y: number, r: number, luck: number][] = [];
  const shape = new Path2D();
  for (let row = 0, y = t; y <= b; y += grit * 1.12, row++) {
    for (let x = l + (row % 2) * grit * .65; x <= r; x += grit * 1.3) {
      const px = x + (rand() - .5) * grit * .5, py = y + (rand() - .5) * grit * .5, size = grit * (.92 + .26 * rand());
      if (!probe.isPointInPath(guide, px, py)) continue;
      beads.push([px, py, size, rand()]);
      shape.moveTo(px + size, py);
      shape.arc(px, py, size, 0, TURN);
    }
  }
  line(p, shape, edge, 2 * pen(1.9));
  fill(p, shape, mix(ink, C.paper, .5));
  p.save();
  p.clip(shape);
  beads.sort((a, b) => a[3] - b[3]);
  const light = mix(ink, C.paper, .7 + pale * .2), dark = mix(ink, C.ink, .04 - pale * .04);
  p.lineWidth = pen(.75);
  p.strokeStyle = wash(edge, .38);
  for (const [x, y, size, luck] of beads) {
    const shade = clamp(.08 + .52 * (x - l) / w + .34 * (y - t) / h + .24 * (luck - .5));
    p.beginPath();
    p.arc(x, y, size, 0, TURN);
    p.fillStyle = mix(light, dark, shade);
    p.fill();
    p.stroke();
  }
  bloom(p, l + w * .7, t + h * .74, w * .42, h * .3, edge, .13, seed + 3);
  bloom(p, l + w * .3, t + h * .4, w * .36, h * .32, C.membrane, .13, seed + 8);
  bloom(p, l + w * .26, t + h * .2, w * .3, h * .16, C.paper, .3, seed + 5);
  tooth(p, shape, .5, w / 190);
  p.restore();
  return shape;
}

/** Cut a clean opening through what is painted. The cut face shows as a pale rim inside one crisp line. */
export function carve(p: Pen, pen: (width: number) => number, shape: Path2D, hole: Path2D, rim: number, ink = slate) {
  p.save();
  p.clip(shape);
  line(p, hole, wash(mix(ink, C.ink, .7), .55), 2 * rim + pen(1.4));
  line(p, hole, mix(ink, C.paper, .74), 2 * rim);
  p.restore();
  p.save();
  p.globalCompositeOperation = "destination-out";
  fill(p, hole, "#000");
  p.restore();
  p.save();
  p.clip(shape);
  line(p, hole, mix(ink, C.ink, .75), pen(2));
  p.restore();
}

/** Let what is painted fade out towards the top and the bottom, from `solid` to `reach` away from the middle. */
export function feather(p: Pen, solid: number, reach: number) {
  const g = p.createLinearGradient(0, -reach, 0, reach), k = solid / reach / 2;
  for (const [at, ink] of [[0, "#0000"], [.5 - k, "#000"], [.5 + k, "#000"], [1, "#0000"]] as const) g.addColorStop(at, ink);
  p.save();
  p.globalCompositeOperation = "destination-in";
  p.fillStyle = g;
  p.fillRect(-100, -reach - 20, 200, 2 * reach + 40);
  p.restore();
}

/** A smooth solid part that moves and must be tracked: crisp edge, wash, a few cuts on its shaded side. */
export function part(p: Pen, pen: (width: number) => number, shape: Path2D, box: Box, ink: string, seed: number) {
  const [l, t, r, b] = box, w = r - l, h = b - t;
  line(p, shape, mix(ink, C.ink, .75), 2 * pen(1.9));
  fill(p, shape, mix(ink, C.paper, .3));
  p.save();
  p.clip(shape);
  bloom(p, l + w * .65, t + h * .7, w * .5, h * .42, ink, .75, seed);
  bloom(p, l + w * .85, t + h * .8, w * .4, h * .4, mix(ink, C.ink, .6), .35, seed + 4);
  bloom(p, l + w * .3, t + h * .22, w * .36, h * .24, C.paper, .13, seed + 9);
  tooth(p, shape, .5, w / 90);
  p.restore();
}

/** A round token of one colour: rim, wash, and a quiet centre for its sign. */
export function bead(c: Pen, x: number, y: number, r: number, ink: string, sign: "" | "+" | "-" | "P" | "C" | "H" = "", type: string = C.card) {
  placed(c, x, y, 2 * r, () => sheet(c, `bead-${ink}-${sign}-${type}`, [-54, -54, 54, 54], (p, pen) => {
    const body = new Path2D("M0-48C27-49 48-28 48 0Q48 20 35 34Q21 48 0 48C-27 48-48 28-48 0Q-48-20-34-34Q-20-48 0-48Z");
    line(p, body, mix(ink, C.ink, .62), 2 * pen(1.7));
    fill(p, body, mix(ink, C.paper, .06));
    p.save();
    p.clip(body);
    bloom(p, 20, 26, 40, 34, mix(ink, C.ink, .5), .22, 21);
    bloom(p, -20, -24, 34, 28, C.paper, .13, 34);
    tooth(p, body, .32, .7);
    p.restore();
    if (sign === "+" || sign === "-") line(p, sign === "+" ? "M-24 0H24M0-24V24" : "M-24 0H24", type, 13);
    else if (sign) word(p, sign, 0, 3, 58, type);
  }));
}

export function word(p: Pen, text: string, x: number, y: number, size: number, ink: string) {
  p.font = `700 ${size}px ${FONT}`;
  p.textAlign = "center";
  p.textBaseline = "middle";
  p.fillStyle = ink;
  p.fillText(text, x, y);
}

export { bloom, brushRandom, dot, fill, hatch, line, type Pen };
