// The specimens of the virus shot: the links of a strand, a virus shell that
// can be taken apart into its twelve pentagons, the RNA wound up inside it, a
// copying enzyme, a drug, and a dish of cells.
import { css } from "../../sims/lib";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, clamp, lerp, mix, wash } from "../kit";

export type P = [x: number, y: number];
export type V = [x: number, y: number, z: number];

/** A fixed number from 0 to 1 for thing `i`, so that neighbours differ. */
export const luck = (i: number, k = 0) => {
  const v = Math.sin(i * 127.1 + k * 311.7 + 74.7) * 43758.5453;
  return v - Math.floor(v);
};

// ---------- the links of a strand ----------

/** Four kinds, by shape as well as colour: G, U, A, C as the first shots draw them. */
const SHAPES = [
  "M0-17C10-17 17-9.5 17 0S9.5 17 0 17S-17 10-17 0S-9.5-17 0-17Z",
  "M-11-15.5H11Q15.5-15.5 15.5-11V11Q15.5 15.5 11 15.5H-11Q-15.5 15.5-15.5 11V-11Q-15.5-15.5-11-15.5Z",
  "M-3.6-17.5Q0-22 3.6-17.5L18.6 8.6Q20.6 14.6 14.6 15H-14.6Q-20.6 14.6-18.6 8.6Z",
  "M-8.5-16.5H8.5L17.8 0L8.5 16.5H-8.5L-17.8 0Z",
];
/** The next shot's twenty letters, GCUAAGCGUACCUGAUAGCU, as links. */
export const WORD = [..."GCUAAGCGUACCUGAUAGCU"].map(l => "GUAC".indexOf(l));
export const kindOf = (i: number) => i >= 0 && i < 20 ? WORD[i] : Math.floor(luck(i, 3) * 4);
/** The kind that pairs with it when one RNA is copied from another: G with C, A with U. */
export const partner = (kind: number) => 3 - kind;
/** The kind that gets in by mistake where link `i` should be. */
export const slip = (i: number, right = kindOf(i)) => (right + 1 + Math.floor(luck(i, 9) * 3)) % 4;

const linkPlate = (kind: number, wrong: boolean, w: number) => cached(`virus-link-${kind}-${wrong}-${w}`, () => plate(w, w, c => {
  c.scale(w / 48, w / 48);
  c.translate(24, 24);
  const body = new Path2D(SHAPES[kind]);
  const ink = wrong ? C.selfish : [mix(C.membrane, C.paper, .22), mix(C.energy, C.paper, .08), mix(C.ok, C.paper, .16), "#fbf3df"][kind];
  const pale = kind === 3 && !wrong;
  fill(c, body, ink);
  c.save();
  c.clip(body);
  bloom(c, 5, 8, 15, 11, mix(ink, C.ink, .4), pale ? .1 : .3, 3 + kind);
  bloom(c, -6, -7, 9, 7, C.paper, .3, 8 + kind);
  grain(c, body, pale ? .3 : .6);
  c.restore();
  line(c, body, mix(ink, C.ink, .74), 2 + 24 / w);
}));

/** One link, `size` times as large as the first shots draw it. */
export function link(c: Pen, kind: number, x: number, y: number, size: number, wrong = false, turn = 0) {
  const need = 48 * size, art = linkPlate(kind, wrong, need > 40 ? 96 : need > 18 ? 36 : 16);
  c.save();
  c.translate(x, y);
  if (turn) c.rotate(turn);
  c.drawImage(art, -need / 2, -need / 2, need, need);
  c.restore();
}

/** The bond between two neighbours, with the little knuckle in its middle. */
export function bond(c: Pen, [ax, ay]: P, [bx, by]: P, size: number) {
  line(c, new Path2D(`M${ax} ${ay}L${bx} ${by}`), C.inkSoft, 3.2 * size);
  if (size > .7) dot(c, (ax + bx) / 2, (ay + by) / 2, 3.4 * size, C.ink);
}

/** A mistake that turned out useful: warm light behind its link. */
export function shine(c: Pen, x: number, y: number, r: number, k: number, t: number) {
  if (k <= 0) return;
  c.save();
  c.translate(x, y);
  c.globalAlpha *= k;
  const breath = 1 + .05 * Math.sin(t * 3);
  c.scale(breath * lerp(.6, 1, k), breath * lerp(.6, 1, k));
  const light = c.createRadialGradient(0, 0, r * .3, 0, 0, r * 1.75);
  light.addColorStop(0, wash(C.energy, .85));
  light.addColorStop(.55, wash(C.energy, .4));
  light.addColorStop(1, wash(C.energy, 0));
  c.fillStyle = light;
  c.beginPath();
  c.arc(0, 0, r * 1.75, 0, 7);
  c.fill();
  c.rotate(t * .12);
  for (let i = 0; i < 16; i++) {
    c.rotate(Math.PI / 8);
    line(c, new Path2D(`M0 ${-r * 1.22}V${-r * (i % 2 ? 1.42 : 1.62)}`), mix(C.energy, C.ink, .3), r * .07);
  }
  c.restore();
}

// ---------- turning things in space ----------

/** Rows of a rotation: x to the right, y down, z towards the viewer. */
export type Turn = [V, V, V];
const dotp = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const scale = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const unit = (a: V) => scale(a, 1 / Math.hypot(...a));
export const turned = (m: Turn, p: V): V => [dotp(m[0], p), dotp(m[1], p), dotp(m[2], p)];
const times = (a: Turn, b: Turn): Turn => {
  const col = (j: number): V => [b[0][j], b[1][j], b[2][j]];
  return a.map(r => [dotp(r, col(0)), dotp(r, col(1)), dotp(r, col(2))]) as Turn;
};
const about = (axis: V, a: number): Turn => {
  const [x, y, z] = axis, c = Math.cos(a), s = Math.sin(a), d = 1 - c;
  return [[c + x * x * d, x * y * d - z * s, x * z * d + y * s], [y * x * d + z * s, c + y * y * d, y * z * d - x * s], [z * x * d - y * s, z * y * d + x * s, c + z * z * d]];
};

// ---------- the shell ----------

const PHI = (1 + Math.sqrt(5)) / 2;
/** The twelve five-fold corners. The first one is the window. */
const CORNERS: V[] = [];
for (const a of [1, -1]) for (const b of [1, -1]) CORNERS.push(unit([0, a, b * PHI]), unit([a, b * PHI, 0]), unit([b * PHI, 0, a]));
const EDGE = Math.min(...CORNERS.slice(1).map(v => Math.hypot(...add(v, CORNERS[0], -1))));
const near = (a: V, b: V) => Math.hypot(...add(a, b, -1)) < EDGE * 1.01;
const FACES: number[][] = [];
for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++)
  if (near(CORNERS[i], CORNERS[j]) && near(CORNERS[j], CORNERS[k]) && near(CORNERS[i], CORNERS[k])) FACES.push([i, j, k]);

interface Piece { of: "arm" | "blade" | "lobe"; at: V; x: V; y: V; n: V }
interface Kite { corner: number; points: V[]; n: V; /** The pentagons across its two outer edges. */ beside: [number, number]; pieces: Piece[] }

/** Sixty kites, five to a corner. Each carries one arm of the star and its share of the three-bladed mounds between. */
const KITES: Kite[] = FACES.flatMap(f => f.map((v, i) => {
  const a = CORNERS[v], others = [f[(i + 1) % 3], f[(i + 2) % 3]];
  const middle = unit(f.map(j => CORNERS[j]).reduce((s, p) => add(s, p), [0, 0, 0]));
  // Go round the same way on every face, so that all blades lean alike.
  if (dotp(cross(a, CORNERS[others[0]]), middle) < 0) others.reverse();
  const [e1, e2] = others.map(j => unit(add(a, CORNERS[j])));
  const toFace = unit(add(middle, a, -dotp(middle, a))), droop = .3;
  const armX = unit(add(scale(toFace, Math.cos(droop)), a, -Math.sin(droop))), armY = cross(a, toFace);
  const toCorner = unit(add(a, middle, -dotp(a, middle)));
  const faceY = cross(middle, toCorner);
  return {
    corner: v, n: unit(add(a, middle)), beside: [others[0], others[1]],
    points: [scale(a, .97), scale(e1, .94), scale(middle, .9), scale(e2, .94)],
    pieces: [
      { of: "blade", at: scale(middle, .985), x: toCorner, y: faceY, n: middle },
      { of: "lobe", at: scale(middle, .965), x: toCorner, y: faceY, n: middle },
      { of: "arm", at: scale(a, 1.065), x: armX, y: armY, n: cross(armX, armY) },
    ],
  } as Kite;
}));

const S = Math.sin(Math.PI / 5), K = Math.cos(Math.PI / 5);
const ARM = `M0 0L${.235 * K} ${-.235 * S}Q${.27 * K} ${-.3 * S} .29-.105Q.35-.1 .42-.035Q.45 0 .42.035Q.35.09 .29.105Q${.27 * K} ${.3 * S} ${.235 * K} ${.235 * S}Z`;
const BLADE = "M.035.045Q.05.02 .085.05L.16.115Q.24.16 .255.235Q.265.32 .2.35Q.13.37 .085.3Q.05.2 .03.12Q.01.08 .035.045Z";
const LOBE = "M.05-.03Q.09-.075 .16-.06Q.235-.04 .23.015Q.215.07 .15.065Q.07.06 .05.02Z";
const FORM = { arm: new Path2D(ARM), blade: new Path2D(BLADE), lobe: new Path2D(LOBE) };
const inks = () => ({ arm: mix(C.membrane, C.paper, .3), blade: mix(C.machine, C.paper, .42), lobe: mix(mix(C.machine, C.membrane, .3), C.paper, .62) });

const T = 300;
/** One protein's outer face, painted flat. The turning shell lays it down in perspective. */
const face = (of: Piece["of"], v: number) => cached(`virus-${of}-${v}`, () => plate(T, T, c => {
  c.translate(T / 2 - .2 * T, T / 2 - (of === "blade" ? .2 * T : 0));
  c.scale(T, T);
  const ink = inks()[of], shape = FORM[of];
  fill(c, shape, ink);
  c.save();
  c.clip(shape);
  bloom(c, .3, .06, .16, .1, mix(ink, C.ink, .35), .5, 3 + v);
  bloom(c, .1, .22, .14, .12, mix(ink, C.ink, .3), .4, 7 + v);
  bloom(c, .12, -.03, .12, .07, C.paper, .5, 12 + v);
  bloom(c, .19, .26, .07, .06, C.paper, .35, 15 + v);
  c.restore();
  c.save();
  c.scale(1 / T, 1 / T);
  const large = new Path2D();
  large.addPath(shape, new DOMMatrix().scale(T));
  grain(c, large, .55);
  const cuts = new Path2D();
  if (of === "arm") for (let i = 0; i < 9; i++) cuts.addPath(new Path2D(`M${.13 * T + i * 11} ${.1 * T}Q${.15 * T + i * 11} ${.06 * T} ${.17 * T + i * 10} ${.035 * T}`));
  if (of === "blade") for (let i = 0; i < 9; i++) cuts.addPath(new Path2D(`M${.17 * T + i * 4} ${(.12 + i * .026) * T}Q${.2 * T} ${(.15 + i * .026) * T} ${.27 * T} ${(.14 + i * .026) * T}`));
  hatch(c, large, cuts, wash(C.ink, .5));
  c.restore();
  line(c, shape, mix(ink, C.ink, .78), .0085);
}));

/** What has become of a pentagon: moved (in shell radii), tumbled about an axis, or gone. */
export interface Loose { move?: V; axis?: V; spin?: number; gone?: boolean; alpha?: number }
export interface Shell {
  x: number;
  y: number;
  r: number;
  turn: Turn;
  loose?: (corner: number, centre: V) => Loose | null;
  /** The RNA, already in picture units, painted after the back of the shell and before its front. */
  inside?: () => void;
}

/** A turn that brings the window to face `to`, then swings it by `angle` about the upright axis. */
export function facing(to: V, angle: number, roll = 0): Turn {
  const a = CORNERS[0], b = unit(to), axis = cross(a, b), s = Math.hypot(...axis);
  const base = s < 1e-6 ? about([1, 0, 0], 0) : about(scale(axis, 1 / s), Math.atan2(s, dotp(a, b)));
  return times(about([0, 1, 0], angle), times(about(b, roll), base));
}

/** The middle of the window, a little inside or outside the shell. */
export const window_ = (turn: Turn, out: number): V => turned(turn, scale(CORNERS[0], out));

export function shell(c: Pen, { x, y, r, turn, loose, inside }: Shell) {
  const states = CORNERS.map((v, i) => {
    const centre = turned(turn, scale(v, .93)), l = loose?.(i, centre) ?? null;
    const spin = l?.spin && l.axis ? about(unit(l.axis), l.spin) : null, whole = spin ? times(spin, turn) : turn;
    const moved = add(centre, l?.move ?? [0, 0, 0]);
    const home = spin ? add(moved, turned(whole, scale(v, .93)), -1) : (l?.move ?? [0, 0, 0]);
    return { gone: l?.gone || (l?.alpha ?? 1) <= .01, alpha: l?.alpha ?? 1, free: !!l, whole, home };
  });
  const dark = mix(C.machine, C.ink, .58), wall = mix(C.machine, C.paper, .3), rim = mix(C.machine, C.ink, .8);
  const all = KITES.flatMap(k => {
    const s = states[k.corner];
    if (s.gone) return [];
    const n = turned(s.whole, k.n), points = k.points.map(p => add(turned(s.whole, p), s.home));
    return [{ k, s, n, points, z: points.reduce((a, p) => a + p[2], 0) / 4 }];
  }).sort((a, b) => a.z - b.z);
  const opacity = c.globalAlpha;
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  c.lineJoin = c.lineCap = "round";
  const outline = (points: V[]) => {
    const p = new Path2D();
    for (const q of points) p.lineTo(q[0], q[1]);
    p.closePath();
    return p;
  };
  // The inside of the far wall.
  for (const { n, s, points } of all) {
    if (n[2] > 0) continue;
    c.globalAlpha = opacity * s.alpha;
    const p = outline(points), ink = mix(mix(C.machine, C.paper, .1), C.ink, clamp(.62 + .3 * n[2] + .12 * n[0], 0, .9));
    fill(c, p, ink);
    line(c, p, ink, .012);
    line(c, new Path2D(`M${points[1][0]} ${points[1][1]}L${points[2][0]} ${points[2][1]}L${points[3][0]} ${points[3][1]}`), wash(C.ink, .55), .008);
  }
  if (inside) {
    c.save();
    c.scale(1 / r, 1 / r);
    c.translate(-x, -y);
    c.globalAlpha = opacity;
    inside();
    c.restore();
  }
  for (const { k, s, n, points } of all) {
    c.globalAlpha = opacity * s.alpha;
    // The thickness of the wall shows wherever a neighbour is missing.
    for (const [i, a, b] of [[0, 1, 2], [1, 2, 3]] as const) {
      const other = states[k.beside[i]];
      if (!s.free && !other.free && !other.gone) continue;
      const [p, q] = [points[a], points[b]], [p2, q2] = [p, q].map(v => add(scale(add(v, s.home, -1), .84), s.home));
      const out = add(scale(add(p, q), .5), scale(add(points[0], points[2]), .5), -1), side = cross(add(q, p, -1), add(p2, p, -1));
      if (Math.sign(dotp(side, out)) * side[2] <= 0) continue;
      const w = outline([p, q, q2, p2]);
      fill(c, w, mix(wall, C.ink, clamp(.12 - .25 * out[1] / Math.hypot(...out), 0, .4)));
      line(c, w, rim, .009);
    }
    if (n[2] <= 0) continue;
    const base = outline(points);
    fill(c, base, dark);
    line(c, base, dark, .008);
    if (s.free) line(c, new Path2D(`M${points[1][0]} ${points[1][1]}L${points[2][0]} ${points[2][1]}L${points[3][0]} ${points[3][1]}`), rim, .012);
  }
  for (const { k, s, n } of all) {
    if (n[2] < -.12) continue;
    c.globalAlpha = opacity * s.alpha;
    k.pieces.forEach((piece, i) => {
      const m = turned(s.whole, piece.n);
      if (m[2] < .02) return;
      const px = turned(s.whole, piece.x), py = turned(s.whole, piece.y), o = add(turned(s.whole, piece.at), s.home);
      const lay = (deep: number, paint: () => void) => {
        c.save();
        c.transform(px[0], px[1], py[0], py[1], o[0] - m[0] * deep, o[1] - m[1] * deep);
        paint();
        c.restore();
      };
      const side = mix(inks()[piece.of], C.ink, .68), tall = piece.of === "arm" ? .1 : .055, form = FORM[piece.of];
      // Seen from the side its thickness is long: lay it down close enough to look solid.
      const steps = Math.ceil(3 + 26 * tall / .1 * Math.hypot(m[0], m[1]) ** 3);
      for (let j = steps; j > 0; j--) lay(tall * j / steps, () => { fill(c, form, side); if (j === steps) line(c, form, side, .008); });
      lay(0, () => {
        const v = (k.corner * 3 + i) % 3;
        c.drawImage(face(piece.of, v), -.3, piece.of === "blade" ? -.3 : -.5, 1, 1);
        // Pigment gathers on the side away from the window's light.
        const lit = -.45 * m[0] - .55 * m[1] + .7 * m[2];
        fill(c, form, wash(C.ink, clamp(.42 - .5 * lit, 0, .5)));
      });
    });
  }
  // A small pore at the tip of each star.
  for (let i = 0; i < 12; i++) {
    const s = states[i];
    if (s.gone) continue;
    const n = turned(s.whole, CORNERS[i]);
    if (n[2] < .15) continue;
    const o = add(turned(s.whole, scale(CORNERS[i], 1.066)), s.home), a = Math.atan2(n[1], n[0]);
    c.globalAlpha = opacity * s.alpha;
    c.beginPath();
    c.ellipse(o[0], o[1], .038 * n[2], .038, a, 0, 7);
    c.fillStyle = mix(C.membrane, C.ink, .72);
    c.fill();
  }
  c.restore();
}

// ---------- the RNA inside ----------

export const LINKS = 210;
/** A ball of yarn inside a unit shell, evenly spaced along its length. It ends at the window. */
const yarn = (count: number, winds: number): V[] => {
  const raw: V[] = [];
  const out = CORNERS[0];
  for (let i = 0; i <= 6000; i++) {
    const s = i / 6000, a = s * 2 * Math.PI * 7.3 * winds, b = s * 2 * Math.PI * 2.63 * winds + .6;
    const r = .7 * (.8 + .2 * Math.sin(s * 2 * Math.PI * 11.7 + 1)) * (.35 + .65 * Math.min(1, s * 4));
    let p: V = [r * Math.cos(a) * Math.cos(b) - r * .5 * Math.sin(a) * Math.sin(b), r * Math.sin(a) * .95, r * Math.cos(a) * Math.sin(b) + r * .5 * Math.sin(a) * Math.cos(b)];
    p = scale(p, Math.min(1, .74 / Math.hypot(...p)));
    const leave = clamp((s - .965) / .035);
    raw.push(leave ? add(scale(p, 1 - leave), scale(out, .8), leave) : p);
  }
  const long = [0];
  for (let i = 1; i < raw.length; i++) long.push(long[i - 1] + Math.hypot(...add(raw[i], raw[i - 1], -1)));
  const total = long[long.length - 1], even: V[] = [];
  for (let i = 0, j = 0; i <= count; i++) {
    const at = total * i / count;
    while (j < raw.length - 2 && long[j + 1] < at) j++;
    even.push(add(scale(raw[j], 1 - (at - long[j]) / (long[j + 1] - long[j])), scale(raw[j + 1], (at - long[j]) / (long[j + 1] - long[j]))));
  }
  return even;
};
const YARN = yarn(LINKS, 1);
/** Less of it, for a drop too small to show it all. */
export const SKEIN = yarn(64, .5);
/** The distance between neighbours in the coil, in shell radii. */
export const PITCH = Math.hypot(...add(YARN[101], YARN[100], -1));

/** Where the coil runs in the picture, from its inner end to the window. */
export const coil = (x: number, y: number, r: number, turn: Turn, thread = YARN): V[] => thread.map(p => {
  const q = turned(turn, p);
  return [x + r * q[0], y + r * q[1], r * q[2]];
});

export interface Strand {
  /** One place per link. Missing ones are not drawn. */
  at: (V | null)[];
  size: number;
  kind?: (i: number) => number;
  wrong?: (i: number) => boolean;
  /** Depth, in picture units, over which the far side of the coil sinks into shadow. */
  deep?: number;
}

/** Links joined into one strand, the far ones first. */
export function strand(c: Pen, { at, size, kind = kindOf, wrong, deep }: Strand) {
  const order = at.map((_, i) => i).filter(i => at[i]).sort((a, b) => at[a]![2] - at[b]![2]);
  for (const i of order) {
    const p = at[i]!, q = at[i + 1];
    c.save();
    if (deep) c.globalAlpha *= clamp(.68 + .45 * p[2] / deep, .3, 1);
    // Only the gap between two links shows a bond, whichever of them is nearer.
    const wide = q ? Math.hypot(q[0] - p[0], q[1] - p[1]) : 0, trim = 14 * size / wide;
    if (q && trim < .45) line(c, new Path2D(`M${lerp(p[0], q[0], trim)} ${lerp(p[1], q[1], trim)}L${lerp(q[0], p[0], trim)} ${lerp(q[1], p[1], trim)}`), deep ? mix(C.paper, C.ink, .15) : C.inkSoft, 7 * size);
    const bad = wrong?.(i);
    if (bad) dot(c, p[0], p[1], 27 * size, C.paper);
    link(c, bad ? slip(i, kind(i)) : kind(i), p[0], p[1], size * (bad ? 1.38 : 1), bad);
    c.restore();
  }
}

// ---------- the machine that copies, and the drug ----------

/** The same kind of machine as the proofreader of the next shot: dark folds above and below an open groove for the strands. */
export const enzyme = () => cached("virus-enzyme", () => plate(340, 320, c => {
  const body = new Path2D("M66 84C52 34 108 8 156 24C196 0 254 14 274 52C316 58 330 104 314 134C334 166 322 216 294 234C288 288 222 312 176 292C124 316 60 292 52 244C16 226 14 176 36 150C20 124 34 92 66 84Z");
  const edge = mix(C.machine, C.ink, .66);
  fill(c, body, mix(C.machine, C.paper, .42));
  c.save();
  c.clip(body);
  bloom(c, 100, 280, 170, 70, C.machine, .8, 7);
  bloom(c, 260, 70, 100, 80, C.machine, .7, 31);
  bloom(c, 90, 60, 80, 50, C.machine, .5, 13);
  bloom(c, 270, 280, 110, 60, edge, .3, 53);
  grain(c, body, .8);
  const folds = new Path2D();
  for (let i = 0; i < 9; i++) {
    folds.moveTo(206 + i * 11, 14 + i * 2);
    folds.quadraticCurveTo(236 + i * 9, 48, 232 + i * 10, 88);
    folds.moveTo(60 + i * 12, 304);
    folds.quadraticCurveTo(66 + i * 12, 272, 96 + i * 13, 246);
  }
  hatch(c, body, folds, wash(edge, .6));
  const groove = new Path2D("M0 100C60 88 280 88 340 100V232C280 244 60 244 0 232Z");
  fill(c, groove, mix(C.machine, C.paper, .74));
  grain(c, groove, .25);
  line(c, groove, edge, 2.6);
  c.restore();
  line(c, body, edge, 3);
}));

export const violet = () => mix(css("--act1"), C.ink, .12);
/** The drug is built like one letter of RNA: a small ring joined to a sugar. */
export const drug = () => cached("virus-drug", () => plate(64, 64, c => {
  c.translate(32, 32);
  const ring = (x: number, y: number, r: number, from: number) => {
    const p = new Path2D();
    for (let i = 0; i < 5; i++) p.lineTo(x + r * Math.cos(from + i * 1.2566), y + r * Math.sin(from + i * 1.2566));
    p.closePath();
    return p;
  };
  const ink = violet(), a = ring(-11, -9, 12, .7), b = ring(11, 10, 11, 3.84), sticks = "M-3 -2L3 3M-19 -18L-26 -25M20 16L28 21M10 21L8 30";
  line(c, sticks, C.paper, 9);
  for (const p of [a, b]) line(c, p, C.paper, 9);
  line(c, sticks, ink, 4.4);
  for (const [p, k] of [[a, .25], [b, .6]] as const) {
    fill(c, p, mix(ink, C.paper, k));
    grain(c, p, .6);
    line(c, p, mix(ink, C.ink, .45), 3);
  }
  for (const [x, y] of [[-26, -25], [28, 21], [8, 30]]) dot(c, x, y, 4, mix(ink, C.ink, .3));
}));

// ---------- cells in a dish ----------

export const DISH = { rx: 208, ry: 122, deep: 26 };
const CELLS: { x: number; y: number; k: number }[] = [];
for (let row = -14; row <= 14; row++) for (let col = -18; col <= 18; col++) {
  const i = row * 61 + col, x = (col + (row & 1) / 2 + .34 * (luck(i, 1) - .5)) * 11.6, y = (row + .3 * (luck(i, 2) - .5)) * 9;
  if (Math.hypot(x / (DISH.rx - 6), y / (DISH.ry - 5)) < 1) CELLS.push({ x, y, k: luck(i, 5) });
}

const cellPlate = (sick: boolean, v: number) => cached(`virus-cell-${sick}-${v}`, () => plate(18, 14, c => {
  c.translate(9, 7);
  const ink = sick ? C.selfish : mix(mix(C.ok, C.membrane, .12), C.paper, .58 + v * .09), body = new Path2D(["M-6-2Q-5-5 0-5T6-1Q6 4 1 5T-6 2Z", "M-6 0Q-6-5-1-5T6-2Q7 3 2 4.6T-6 0Z", "M-5.6-3Q0-6 5-4T5 3Q0 6-4 4T-5.6-3Z"][v]);
  fill(c, body, ink);
  grain(c, body, .5);
  line(c, body, mix(ink, C.ink, sick ? .5 : .36), .8);
  dot(c, .4, .2, 1.6, mix(ink, C.ink, .42));
}));

const dishPlate = () => cached("virus-dish", () => plate(440, 310, c => {
  c.translate(220, 140);
  const { rx, ry, deep } = DISH, top = new Path2D(), inner = new Path2D(), body = new Path2D();
  top.ellipse(0, 0, rx, ry, 0, 0, 7);
  inner.ellipse(0, 3, rx - 7, ry - 6, 0, 0, 7);
  body.ellipse(0, 0, rx, ry, 0, Math.PI, 0);
  body.lineTo(rx, deep);
  body.ellipse(0, deep, rx, ry, 0, 0, Math.PI);
  body.closePath();
  fill(c, body, mix(C.membrane, C.paper, .8));
  bloom(c, 60, ry + 6, 150, 34, C.membrane, .25, 5);
  line(c, body, C.ink, 2);
  fill(c, inner, mix(C.ok, C.paper, .86));
  c.save();
  c.clip(inner);
  bloom(c, 70, 50, 150, 80, C.ok, .16, 6);
  grain(c, inner, .3);
  c.restore();
  c.save();
  c.clip(inner);
  CELLS.forEach((p, i) => c.drawImage(cellPlate(false, i % 3), p.x - 9, p.y - 4, 18, 14));
  c.restore();
  line(c, inner, wash(C.ink, .55), 1.2);
  line(c, top, C.ink, 2.2);
}));

/** Eighteen places far enough apart to count, the first one alone near the middle. */
export const SPOTS: P[] = (() => {
  const random = brushRandom(4021), all: P[] = [[20, 10]];
  const gap = (a: P, b: P) => Math.hypot(a[0] - b[0], (a[1] - b[1]) * 1.3);
  while (all.length < 18) {
    // Of many places, take the one farthest from those already chosen.
    let best: P = [0, 0], far = 0;
    for (let i = 0; i < 400; i++) {
      const a = random() * 6.283, d = Math.sqrt(random()), p: P = [d * (DISH.rx - 32) * Math.cos(a), d * (DISH.ry - 26) * Math.sin(a)];
      const free = Math.min(...all.map(q => gap(p, q)));
      if (free > far) [best, far] = [p, free];
    }
    all.push(best);
  }
  return all;
})();

/** A dish of cells. `grown` says how far each infection has spread, from 0 to 1. */
export function dish(c: Pen, x: number, y: number, grown: number[]) {
  c.save();
  c.translate(x, y);
  c.drawImage(dishPlate(), -220, -140, 440, 310);
  const reach = grown.map(k => 15.5 * k);
  if (reach.some(r => r > 0)) CELLS.forEach((p, i) => {
    for (let j = 0; j < reach.length; j++) {
      const far = Math.hypot(p.x - SPOTS[j][0], (p.y - SPOTS[j][1]) * 1.3);
      if (reach[j] && far < Math.max(6, reach[j] + 2.5 * p.k)) return c.drawImage(cellPlate(true, i % 3), p.x - 9.6, p.y - 4.4, 19.2, 15);
    }
  });
  c.restore();
}

/** A drop of water, hanging or falling. Its middle is at the origin. */
export function drop(c: Pen, r: number, long: number) {
  const p = new Path2D(`M0 ${-r * (1.15 + .5 * long)}C${r * .34} ${-r * .9} ${r} ${-r * .42} ${r} ${r * .12}A${r} ${r} 0 0 1 ${-r} ${r * .12}C${-r} ${-r * .42} ${-r * .34} ${-r * .9} 0 ${-r * (1.15 + .5 * long)}Z`);
  fill(c, p, mix(C.membrane, C.paper, .72));
  c.save();
  c.clip(p);
  bloom(c, r * .3, r * .5, r * .8, r * .55, C.membrane, .3, 6);
  bloom(c, -r * .4, -r * .1, r * .3, r * .5, C.paper, .5, 9);
  c.restore();
  line(c, p, mix(C.membrane, C.ink, .55), 2.4);
}
