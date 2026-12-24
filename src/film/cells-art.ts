// The same light, suspended pigment and engraved edges on cells large and small.
// Coordinates here are hundredths of the specimen's size. Cache only the dry
// layers. Wobbling contours, stains chosen by a shot and moving parts stay live.
import { C, clamp, faded, mix, wash } from "./kit";
import {
  TURN, bloom, brushRandom, dot, fill, keyline, line, nib, placed, sheet, tooth, unit, word, type Pen,
} from "./membrane-art";

export interface Pose {
  /** Seconds since the shot's chosen origin. */
  t?: number;
  /** Clockwise radians about the anchor. */
  angle?: number;
  /** Opacity, from 0 to 1. */
  alpha?: number;
}

export function specimen(c: Pen, x: number, y: number, size: number, o: Pose, paint: (t: number, seen: number) => void) {
  if (size <= 0 || (o.alpha ?? 1) <= 0) return;
  placed(c, x, y, size, () => {
    c.globalAlpha *= clamp(o.alpha ?? 1);
    c.rotate(o.angle ?? 0);
    c.lineJoin = c.lineCap = "round";
    paint(o.t ?? 0, 100 / unit(c));
  });
}

export function oval(x: number, y: number, rx: number, ry = rx, angle = 0) {
  const path = new Path2D();
  path.ellipse(x, y, rx, ry, angle, 0, TURN);
  return path;
}

export const edge = (colour: string) => mix(colour, C.ink, .57);
export const blue = edge(C.membrane);
export const pale = (colour: string, paper = .65) => mix(colour, C.paper, paper);
export const pen = (c: Pen, w: number, limit = 3) => Math.min(limit, nib(c, w));

/** Pools and fine debris on a square that can be stretched and clipped to a moving cell. */
export function stain(c: Pen, rx: number, ry: number, specks = true) {
  c.save();
  c.scale(rx / 50, ry / 50);
  sheet(c, specks ? "cell-granules" : "cell-wash", [-50, -50, 50, 50], p => {
    bloom(p, 20, 34, 48, 35, C.ink, .13, 6);
    bloom(p, 40, 13, 22, 37, C.machine, .19, 19);
    bloom(p, -36, 27, 25, 21, C.membrane, .13, 23);
    bloom(p, -19, -16, 38, 31, C.paper, .43, 75);
    bloom(p, -30, -28, 29, 12, C.card, .28, 57);
    const rng = brushRandom(9513);
    if (specks) for (let i = 0; i < 650; i++) {
      const x = 100 * rng() - 50, y = 100 * rng() - 50;
      const r = i % 41 ? .16 + .43 * rng() ** 2 : 1 + rng();
      dot(p, x, y, r, wash(i % 3 ? C.ink : C.card, .12 + .21 * rng()));
      if (r > 1) line(p, oval(x, y, r * .72), wash(keyline, .45), .21);
    }
    tooth(p, new Path2D("M-50-50H50V50H-50Z"), .45, .42);
  });
  c.restore();
}

/** Like the host in symbiosis-art, with a pale cut between two dark membrane faces. */
export function surface(c: Pen, path: Path2D, rx: number, ry: number, colour: string, specks = true) {
  fill(c, path, colour);
  if (rx / unit(c) < 5) return;
  c.save();
  c.clip(path);
  stain(c, rx, ry, specks);
  line(c, path, wash(keyline, .085), Math.min(rx, ry) * .22);
  c.restore();
}

export function rim(c: Pen, path: Path2D, colour = C.membrane, width = 2) {
  const w = pen(c, width, width * 1.5);
  line(c, path, edge(colour), w);
  line(c, path, pale(colour, .52), w * .33);
}

// Start at the waist and follow both poles. Tangents at the waist turn
// from horizontal to vertical, closing both daughters before they part.
export function lobes(a: number, h: number, constriction: number, gap: number, bend: number, soft = false) {
  const p = new Path2D(), neck = h * (1 - constriction), shoulder = (a + gap) / 2;
  const b = Math.min(shoulder - gap, h), round = soft ? 1 - constriction : 0;
  const top = -.5 * bend;
  for (const s of [1, -1]) {
    if (s === 1 || gap > 0) p.moveTo(s * gap, top - s * neck);
    for (const side of [-s, s]) {
      const y = side * h * (1 - round * (.13 + .055 * s * side)) + .25 * bend;
      const end = side * h * (1 - round * (.26 + .085 * s * side)) + .58 * bend;
      const knuckle = y + side * round * h * .093;
      const pole = bend + side * (h - b * .45 - h * round * (.32 + .13 * s));
      const lip = gap + (1 - constriction) * shoulder * .46;
      const tangent = top + side * (neck + constriction * h * .55);
      if (side === -s) {
        p.bezierCurveTo(s * lip, tangent, s * (shoulder - b * .55), knuckle, s * shoulder, y);
        p.bezierCurveTo(s * (a - b * .44), end, s * a, pole, s * a, bend);
      } else {
        p.bezierCurveTo(s * a, pole, s * (a - b * .44), end, s * shoulder, y);
        p.bezierCurveTo(s * (shoulder - b * .55), knuckle, s * lip, tangent, s * gap, top + s * neck);
      }
    }
    if (gap > 0) p.closePath();
  }
  p.closePath();
  return p;
}

export function fission(progress: number) {
  const k = clamp(progress);
  return { k, neck: clamp((k - .22) / .66), gap: 5 * clamp((k - .88) / .12), copy: clamp(k / .35) };
}

// A continuous, loosely supercoiled loop. Shorter and quieter in a small matrix.
export function loop(c: Pen, x: number, y: number, rx: number, ry: number, t: number, simple = false, axis?: (x: number) => number) {
  const path = new Path2D(), n = simple ? 64 : 240;
  for (let i = 0; i < n; i++) {
    const a = i * TURN / n, stir = Math.sin(3 * a + t * 1.2);
    const r = 1 + .046 * Math.sin(3 * a) + .047 * stir;
    const u = simple ? r * Math.cos(a) : .8 * Math.cos(a)
      + .13 * Math.cos(6 * a + .45 * stir) + .09 * Math.sin(11 * a);
    const v = simple ? r * Math.sin(a) : .61 * Math.sin(a)
      + .28 * Math.sin(7 * a + .72 * Math.cos(a * 2)) + .28 * Math.cos(11 * a + .61 * stir);
    const px = x + rx * u;
    path.lineTo(px, y + ry * v + (axis?.(px) ?? 0));
  }
  path.closePath();
  const w = pen(c, simple ? 1.3 : 1.08, simple ? 1.22 : .9);
  line(c, path, wash(C.paper, .87), 2.4 * w);
  line(c, path, C.ink, w);
}

// ---------- Interphase nucleus and the book metaphor ----------

export function envelope(c: Pen, t: number, seen: number) {
  const at = (a: number, r: number): [number, number] => {
    const q = r * (1 + .027 * Math.sin(3 * a + .4 * t) + .013 * Math.sin(5 * a - .5 * t));
    return [q * Math.cos(a), q * Math.sin(a)];
  };
  const boundary = (r: number) => {
    const p = new Path2D();
    for (let i = 0; i < 112; i++) p.lineTo(...at(TURN * i / 112, r));
    p.closePath();
    return p;
  };
  const outer = boundary(48.5), inner = boundary(43.5);
  fill(c, outer, pale(C.membrane, .55));
  surface(c, inner, 48, 48, pale(C.machine, .53));
  line(c, outer, blue, pen(c, 1.6));
  line(c, inner, keyline, pen(c, 1.3));
  if (seen > 14) {
    c.save();
    c.clip(inner);
    c.rotate(.07 * Math.sin(.7 * t));
    sheet(c, "cell-chromatin", [-47, -47, 47, 47], (p, w) => {
      for (let j = 0; j < 4; j++) {
        const strand = new Path2D();
        for (let i = 0; i < 190; i++) {
          const a = i * .036 + j;
          const r = 22 + j * 3 + 7 * Math.sin(a * 4.3 + j * 2) + 4.7 * Math.cos(a * 11 + j);
          const twist = .18 * Math.sin(a * 8 + j * 1.18);
          strand.lineTo(r * Math.cos(a + twist), r * Math.sin(a - .51 * twist));
        }
        line(p, strand, wash(C.water, .42), Math.min(3, w(2.6)));
        line(p, strand, wash(C.ink, .38 + j * .11), Math.min(1.55, w(1)));
      }
    });
    c.restore();
  }
  const x = -6 + 1.4 * Math.cos(t), y = 5 + Math.sin(.7 * t);
  c.save();
  c.translate(x, y);
  const centre = oval(0, 0, 11.4, 12, .43);
  surface(c, centre, 13, 13, keyline);
  line(c, centre, C.inkSoft, pen(c, .85));
  line(c, "M-7 4Q-3 12 6 7M-6 2Q-2 9 5 5", wash(C.ink, .53), .58);
  c.restore();
  faded(c, clamp((seen - 28) / 32), () => {
    for (let i = 0; i < 14; i++) {
      const a = TURN * i / 14 + .055 * Math.sin(i * 8);
      const [u,v] = at(a, 46);
      const pore = oval(u, v, 4.1, 3.35, a);
      fill(c, pore, pale(C.machine));
      line(c, pore, keyline, pen(c, 1.1));
      line(c, oval(u, v, 3.45, 1.16, a), keyline, pen(c, .8));
    }
  });
}

export function book(c: Pen, t: number) {
  // The page curves carry the type. Reflect the paper but keep the letters upright.
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    const cover = "M0-20Q20-32 49-23L51 29Q18 23 0 32Z";
    fill(c, cover, blue);
    line(c, cover, C.ink, pen(c, 1.2));
    for (let i = 4; i >= 0; i--) {
      c.save();
      c.translate(i * .64, i * 1.24);
      const page = new Path2D("M0-22Q19-35 45-27L46 21Q22 15 0 24Z");
      fill(c, page, i ? C.line : C.paper);
      line(c, page, i ? C.muted : C.ink, pen(c, i ? .65 : 1, .7));
      if (!i) {
        c.clip(page);
        bloom(c, 1, 4, 9, 32, keyline, .24, 15);
        bloom(c, 31, 19, 32, 15, C.energy, .1, 41);
        tooth(c, page, .25, .25);
      }
      c.restore();
    }
    c.restore();
    const rand = brushRandom(2179 + s);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 8; i++) {
      const u = .14 + .105 * i;
      const y = -17 + 6 * j + (20 * u - 24) * u + .19 * u * Math.sin(t + j);
      c.save();
      c.translate(s * 45 * u, y);
      c.rotate(s * Math.atan((40 * u - 24) / 45));
      word(c, "ATGC"[Math.floor(rand() * 4)], 0, 0, 4.8, C.ink);
      c.restore();
    }
  }
  line(c, "M0-22V25", C.ink, pen(c, 1.2));
}
