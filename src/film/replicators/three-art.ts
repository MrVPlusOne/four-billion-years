// What the three ingredients are painted with: large replicators, the dish they
// live in, and the referee's whistle and trophy that are crossed out.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, clamp, drawn, ease, faded, lerp, mix, wash } from "../kit";

/** The pond's resident, before any mistake makes it faster. */
export const PALE = () => mix(mix(C.membrane, C.ok, .42), C.paper, .5);

const disk = (x: number, y: number, r: number) => {
  const p = new Path2D();
  p.arc(x, y, r, 0, 7);
  return p;
};

/** One replicator's flat body, seen large, and the pigment pooled along its edge as it dries. */
const body = (colour: string) => cached(`cell-${colour}`, () => plate(130, 130, c => {
  const round = disk(65, 65, 65);
  c.clip(round);
  fill(c, round, mix(colour, C.paper, .1));
  bloom(c, 50, 92, 60, 40, mix(colour, C.ink, .35), .16, 9);
  bloom(c, 88, 50, 52, 44, mix(colour, C.paper, .6), .2, 5);
  bloom(c, 40, 34, 30, 22, mix(colour, C.ink, .35), .05, 23);
  grain(c, round, .5);
}));
const edge = (colour: string) => cached(`edge-${colour}`, () => plate(130, 130, c => {
  const round = disk(65, 65, 65);
  c.clip(round);
  line(c, round, wash(mix(colour, C.ink, .4), .2), 20);
  line(c, round, wash(mix(colour, C.ink, .4), .22), 9);
}));

export interface Cell {
  x: number;
  y: number;
  r: number;
  colour: string;
  /** Mirror its stains, so that a child's match its parent's where they part. */
  flip?: boolean;
}

/** A child `b` still inside or joined to its parent `a`, `part` of the way to coming apart. */
export interface Waist { a: Cell; b: Cell; part: number }

/** Paint replicators with one ink rim around everything that is still joined. */
export function cells(c: Pen, all: Cell[], waists: Waist[] = []) {
  const rimOf = (r: number) => Math.max(1.1, Math.min(2.6, r * .06));
  const joined = waists.filter(w => w.part > 0 && w.part < 1);
  const children = new Set(joined.map(w => w.b));
  const necks = joined.flatMap(({ a, b, part }) => {
    const path = neck(a, b, clamp((part - .25) / .65));
    if (!path) return [];
    const blend = c.createLinearGradient(a.x, a.y, b.x, b.y);
    blend.addColorStop(.35, mix(a.colour, C.paper, .08));
    blend.addColorStop(.65, mix(b.colour, C.paper, .08));
    return [{ path, blend, colour: a.colour, rim: rimOf(a.r) }];
  });
  for (const n of necks) line(c, n.path, mix(n.colour, C.ink, .62), 2 * n.rim);
  for (const s of all) dot(c, s.x, s.y, s.r + rimOf(s.r), mix(s.colour, C.ink, .62));
  for (const n of necks) c.fillStyle = n.blend, c.fill(n.path);
  for (const s of [...children, ...all.filter(s => !children.has(s))]) {
    // The pigment has no edge where two of one colour are still a single body.
    let seam = 1;
    for (const { a, b } of joined) {
      if (a.colour !== b.colour || s !== a && s !== b) continue;
      const apart = Math.hypot(a.x - b.x, a.y - b.y) / (a.r + b.r);
      seam = Math.min(seam, Math.max(clamp((apart - .98) / .08), s === a ? 1 - apart / .15 : 0));
    }
    c.save();
    c.translate(s.x, s.y);
    if (s.flip) c.scale(-1, 1);
    c.drawImage(body(s.colour), -s.r, -s.r, 2 * s.r, 2 * s.r);
    c.restore();
    faded(c, seam, () => c.drawImage(edge(s.colour), s.x - s.r, s.y - s.r, 2 * s.r, 2 * s.r));
  }
}

function neck(a: Cell, b: Cell, k: number) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
  if (k <= .02 || k >= 1 || d < 1) return null;
  const ux = dx / d, uy = dy / d;
  // Leave each cell a little inside its rim, and pinch the middle as they part.
  const reach = .86 * (1 - .45 * k), low = Math.sqrt(1 - reach * reach);
  const p = (s: Cell, toward: number, side: number): [number, number] =>
    [s.x + s.r * (toward * low * ux - side * reach * uy), s.y + s.r * (toward * low * uy + side * reach * ux)];
  const waist = Math.min(a.r, b.r) * reach * (1 - k) ** .8 * 2 - Math.min(a.r, b.r) * reach;
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  const path = new Path2D();
  path.moveTo(...p(a, 1, 1));
  path.quadraticCurveTo(mx - uy * waist, my + ux * waist, ...p(b, -1, 1));
  path.lineTo(...p(b, -1, -1));
  path.quadraticCurveTo(mx + uy * waist, my - ux * waist, ...p(a, 1, -1));
  path.closePath();
  return path;
}

/** A child leaving its parent: `k` runs from hidden inside it to a neighbour in its own right. */
export function bud(parent: Cell, x: number, y: number, colour: string, k: number, r = parent.r): { child: Cell; waist: Waist } {
  const child = { x: lerp(parent.x, x, k), y: lerp(parent.y, y, k), r: r * lerp(.55, 1, clamp(k * 1.5)), colour, flip: !parent.flip };
  return { child, waist: { a: parent, b: child, part: k } };
}

/** A round dish of water with an ink rim, `size` across. `turn` keeps neighbours from sharing one stain. */
export function dish(c: Pen, x: number, y: number, size: number, turn = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.drawImage(cached("dish", () => plate(280, 280, c => {
    const round = disk(140, 140, 136);
    c.save();
    c.clip(round);
    fill(c, round, mix(C.membrane, C.paper, .88));
    bloom(c, 190, 196, 84, 90, C.membrane, .06, 4);
    bloom(c, 90, 190, 70, 60, C.membrane, .05, 8);
    bloom(c, 110, 90, 84, 70, C.paper, .4, 17);
    grain(c, round, .22);
    line(c, round, wash(C.membrane, .2), 16);
    c.restore();
    line(c, round, C.ink, 3);
  })), -size / 2, -size / 2, size, size);
  c.restore();
}

const ART = 300;
const WHISTLE = new Path2D("M34 104L52 66Q55 60 62 61L170 70L212 76A74 74 0 1 1 134 148L128 128Q126 122 120 121Z");
const SLOT = new Path2D("M122 66L118 96L146 99L160 70Z");
const CUP = new Path2D("M84 34H216Q218 92 200 128Q184 158 164 166V206H190Q198 206 198 214V226H102V214Q102 206 110 206H136V166Q116 158 100 128Q82 92 84 34Z");
const HANDLES = new Path2D("M86 56Q34 46 38 88Q44 132 106 138M214 56Q266 46 262 88Q256 132 194 138");

function whistle(c: Pen, pen: number, colour: number) {
  faded(c, colour, () => {
    c.save();
    c.clip(WHISTLE);
    fill(c, WHISTLE, mix(C.machine, C.paper, .62));
    bloom(c, 220, 190, 80, 46, C.machine, .5, 3);
    bloom(c, 90, 112, 80, 24, C.machine, .35, 12);
    bloom(c, 190, 110, 50, 30, C.paper, .5, 6);
    grain(c, WHISTLE, .6);
    c.restore();
    fill(c, SLOT, C.inkSoft);
    dot(c, 206, 149, 27, mix(C.paper, C.energy, .3));
  });
  drawn(c, WHISTLE, 720, pen, C.ink, 4);
  drawn(c, disk(206, 149, 27), 170, pen * 1.6 - .6, C.ink, 2.6);
  drawn(c, SLOT, 130, pen * 1.6 - .6, C.ink, 2.6);
  drawn(c, "M283 138Q300 134 298 152Q295 168 280 162", 70, pen * 2 - 1, C.ink, 4);
}

function trophy(c: Pen, pen: number, colour: number) {
  drawn(c, HANDLES, 190, pen * 1.4 - .4, C.ink, 12);
  faded(c, colour, () => line(c, HANDLES, mix(C.energy, C.paper, .3), 5.5));
  faded(c, colour, () => {
    c.save();
    c.clip(CUP);
    fill(c, CUP, mix(C.energy, C.paper, .42));
    bloom(c, 190, 110, 40, 90, C.energy, .6, 3);
    bloom(c, 150, 220, 80, 24, mix(C.energy, C.ink, .4), .35, 12);
    bloom(c, 116, 80, 22, 60, C.paper, .5, 6);
    grain(c, CUP, .6);
    c.restore();
  });
  drawn(c, CUP, 700, pen, C.ink, 4);
  drawn(c, "M92 50H208M137 166H163M137 206H163", 120, pen * 2 - 1, C.ink, 2.4);
}

const PAINTERS = { whistle, trophy };

/** Something there is none of: drawn from second `from`, struck out in two strokes from `cross` on, and gone by `gone`. */
export function absent(c: Pen, what: keyof typeof PAINTERS, x: number, y: number, size: number, t: number, from: number, cross: number, gone: number) {
  if (t < from) return;
  faded(c, 1 - ease(t, gone - .4, .4), () => {
    c.translate(x, y);
    c.scale(size / ART, size / ART);
    // Struck out, it loses its colour.
    faded(c, 1 - .62 * ease(t, cross + .1, .4), () => {
      c.translate(-ART / 2, -ART / 2);
      PAINTERS[what](c, clamp((t - from) / .4), ease(t, from + .2, .3));
    });
    ["M-128 -112Q-6 -4 122 122", "M126 -118Q2 2 -124 116"].forEach((stroke, i) => {
      const k = ease(t, cross + .2 * i, .18);
      drawn(c, stroke, 350, k, C.paper, 30);
      drawn(c, stroke, 350, k, C.selfish, 19);
    });
  });
}

/** A few fixed numbers from -1 to 1, so that neighbours don't tremble in step. */
export const quirks = (() => {
  const random = brushRandom(77);
  return Array.from({ length: 64 }, () => 2 * random() - 1);
})();
