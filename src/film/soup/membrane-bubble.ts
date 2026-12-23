// A floating disc of membrane that curls up into a bubble, in three dimensions.
// Two sheets of 6,000 lipids lie on sunflower spirals. A cap cut from a sphere keeps
// its area as it closes, so the same spiral stays evenly packed from the flat disc
// to the shut bubble, and every lipid only ever slides a little past its neighbours.
import type { Pen } from "../../sims/illustration";
import { brushRandom, disc, dot, plate } from "../../sims/illustration";
import { C, H, W, cached, clamp, lerp, mix } from "../kit";

/** The disc's radius in lipid widths. The shut bubble has half of it. */
export const DISC = 44;
/** From the middle of the membrane to the heads, and from the bubble's centre to the outside of its wall. */
const HALF = 3.2;
export const OUTSIDE = DISC / 2 + HALF;
const N = Math.round(Math.PI * DISC * DISC), GOLDEN = Math.PI * (3 - Math.sqrt(5));
const FAR = 170;

export type Point = [x: number, y: number, z: number];

/** How the membrane is bent and where it is seen from. Lengths are in lipid widths, y points up, z towards the viewer. */
export interface View {
  /** Pixels to a lipid width. */
  unit: number;
  /** How far the eye has risen above the sheet, in radians. */
  pitch: number;
  /** Which point sits at the middle of the frame. */
  look: Point;
  spin: number;
  /** 0 is flat, 1 is shut. */
  bend: number;
  /** Everything nearer than this is cut away. */
  cut: number;
  /** 0 to 1: how brightly the tails on the rim show. */
  glow: number;
  /** A hole in the shut bubble: its direction from the centre, and its size. */
  hole?: { to: Point; radius: number };
  /** Seconds since the bubble shut, while it still quivers. */
  shut?: number;
}

/** Where a point lands on the frame, how near it is and how much larger that makes it. */
export function project(v: View, [x, y, z]: Point): [x: number, y: number, near: number, scale: number] {
  const cos = Math.cos(v.pitch), sin = Math.sin(v.pitch);
  const [lx, ly, lz] = v.look;
  const near = (z - lz) * cos + (y - ly) * sin, k = FAR / (FAR - near) * v.unit;
  return [W / 2 + (x - lx) * k, H / 2 - 8 - ((y - ly) * cos - (z - lz) * sin) * k, near, k];
}

const SHADES = 14;
const headInk = (k: number) => k < .5 ? mix(mix(C.membrane, C.ink, .5), C.membrane, k * 2) : mix(C.membrane, mix(C.membrane, C.paper, .68), k * 2 - 1);
const heads = () => Array.from({ length: SHADES }, (_, i) => cached(`head-${i}`, () => plate(32, 32, c => {
  const ink = headInk(i / (SHADES - 1));
  c.drawImage(disc(ink), 0, 0, 32, 32);
  dot(c, 14.6, 14, 9.4, mix(ink, C.paper, .17));
})));

/** Pigment pooled in the sheet. It belongs to the lipids, so it bends and turns with them. */
const pigment = (() => {
  const p = new Float32Array(N), rand = brushRandom(97);
  const waves = Array.from({ length: 9 }, () => [(rand() - .5) * .42, (rand() - .5) * .42, rand() * 7]);
  for (let i = 0; i < N; i++) {
    const r = DISC * Math.sqrt((i + .5) / N), a = i * GOLDEN, x = r * Math.cos(a), y = r * Math.sin(a);
    p[i] = waves.reduce((s, [u, v, w]) => s + Math.sin(u * x + v * y + w), 0) / 26 + (rand() - .5) * .13;
  }
  return p;
})();

/** The sheet is never still. These slow swells travel through it, largest where it is free to move. */
const swell = (x: number, y: number, t: number) =>
  .62 * Math.sin(.09 * x + .05 * y + 1.3 * t) + .5 * Math.sin(-.07 * x + .12 * y + 1.9 * t + 1) + .3 * Math.sin(.21 * x - .13 * y + 2.7 * t + 2);

const order = new Float64Array(4 * N);
const px = new Float32Array(2 * N), py = new Float32Array(2 * N), size = new Float32Array(2 * N), shade = new Float32Array(2 * N);
const tx = new Float32Array(2 * N), ty = new Float32Array(2 * N);
/** How much of a lipid's tails can be seen: 0 hidden, more than 1 touching water at a rim. */
const bare = new Float32Array(2 * N);

export function membrane(c: Pen, t: number, v: View) {
  const psi = v.bend * Math.PI / 2, sin = Math.sin(psi);
  const middle = DISC * sin / 2;
  const free = 1 - .8 * v.bend;
  const quiver = v.shut === undefined ? 0 : 1.5 * Math.exp(-v.shut * 1.7) * Math.sin(v.shut * 9);
  const q = v.hole ? 1 - Math.cos(v.hole.radius / (DISC / 2)) : 0;
  // As the last of the mouth closes, the tails round it dim, and the heads close over them.
  const mouth = q || v.bend >= 1 ? 1 : clamp((DISC * Math.cos(psi) - 1.2) / 9);
  let shown = 0;
  for (let i = 0; i < 2 * N; i++) {
    const own = i % N, up = i < N ? 1 : -1;
    const rho = DISC * Math.sqrt((own + .5) / N), a = own * GOLDEN + v.spin + (up > 0 ? 0 : 1.1);
    const shiver = .13 * Math.sin(t * (5 + own % 7) + own * 2.4);
    const half = Math.asin(Math.min(1, rho / DISC * sin));
    const cosA = Math.cos(a), sinA = Math.sin(a);
    const lift = free * swell(rho * cosA, rho * sinA, t) * (.45 + .75 * (rho / DISC) ** 2);
    const flat = Math.cos(2 * half), steep = Math.sin(2 * half);
    let r = rho * Math.cos(half) - steep * lift + shiver, y = rho * Math.sin(half) - middle + flat * lift + quiver * Math.cos(half) ** 2 * -Math.cos(2 * half);
    let nx = -steep * cosA, ny = flat, nz = -steep * sinA;
    let x = r * cosA, z = r * sinA;
    let rim = DISC - rho;
    // Which way the rim looks. Where it looks away from us, the wall hides its tails.
    let open = Math.cos(v.pitch) * flat * sinA + Math.sin(v.pitch) * steep;
    if (q && v.hole) {
      // Opening a hole pushes every lipid outwards along the wall. None is lost.
      const [hx, hy, hz] = v.hole.to, R = Math.hypot(x, y, z);
      const along = (x * hx + y * hy + z * hz) / R, wide = 1 - along;
      const moved = 1 - (q + wide * (2 - q) / 2), out = Math.sqrt(1 - moved * moved), was = Math.sqrt(1 - along * along) || 1;
      const slide = (p: number, h: number) => moved * h + out * (p / R - along * h) / was;
      const ux = slide(x, hx), uy = slide(y, hy), uz = slide(z, hz);
      x = R * ux; y = R * uy; z = R * uz;
      nx = -ux; ny = -uy; nz = -uz;
      rim = (Math.acos(moved) - Math.acos(1 - q)) * R;
      open = (hz - moved * uz) * Math.cos(v.pitch) + (hy - moved * uy) * Math.sin(v.pitch);
    } else if (v.bend >= 1) rim = 99;
    if (z > v.cut) continue;
    const hx = x + up * HALF * nx, hy = y + up * HALF * ny, hz = z + up * HALF * nz;
    const [sx, sy, near, k] = project(v, [hx, hy, hz]);
    if (sx < -30 || sx > W + 30 || sy < -30 || sy > H + 30) continue;
    // The shut bubble's far side cannot be seen from outside.
    const faces = up * (nz * Math.cos(v.pitch) + ny * Math.sin(v.pitch));
    if (v.bend >= 1 && v.cut > 90 && !q && (faces < -.25 || up > 0)) continue;
    const edge = rim < 1.5 && open > .03 ? 1.2 : 0, section = v.cut < 90 && z > v.cut - 1.5 ? 1 : 0;
    bare[i] = Math.max(edge, section);
    if (bare[i]) {
      const curl = edge * .55 * Math.sin(t * 6 + own * 1.7);
      [tx[i], ty[i]] = project(v, [x - up * .3 * nx + curl * sinA, y - up * .3 * ny, z - up * .3 * nz + curl * cosA]);
    }
    px[i] = sx;
    py[i] = sy;
    // The outside of a small bubble has more room to fill than the inside.
    size[i] = k * .62 * (1 + (up > 0 ? -.05 : .16) * v.bend);
    const light = up * (.5 * ny - .4 * nx + .42 * nz);
    const deep = up > 0 ? .2 * v.bend * (1 - hy / 30) : 0;
    shade[i] = clamp(.46 + .4 * light - deep + pigment[own] + .004 * near + .08 * lift * free * up);
    order[shown++] = Math.round((near + 200) * 1000 - (bare[i] ? up * 300 : 0)) * 32768 + i;
  }
  const stamps = heads(), whole = c.globalAlpha;
  const list = order.subarray(0, shown).sort();
  for (const key of list) {
    const i = key % 32768, r = size[i];
    if (bare[i]) {
      c.globalAlpha = bare[i] > 1 ? whole * mouth : whole;
      tails(c, px[i], py[i], tx[i], ty[i], r, bare[i] > 1 ? v.glow * mouth : 0);
      c.globalAlpha = whole;
    }
    c.drawImage(stamps[Math.round(shade[i] * (SHADES - 1))], px[i] - r, py[i] - r, 2 * r, 2 * r);
  }
}

/** A lipid's two tails, from its head to their ends. */
export function tails(c: Pen, x: number, y: number, ex: number, ey: number, r: number, glow = 0) {
  const len = Math.hypot(ex - x, ey - y) || 1, ox = -(ey - y) / len * r * .46, oy = (ex - x) / len * r * .46;
  c.beginPath();
  for (const s of [-1, 1]) {
    c.moveTo(x + s * ox, y + s * oy);
    c.lineTo(ex + s * ox, ey + s * oy);
  }
  c.lineWidth = r * lerp(.74, .95, glow);
  c.strokeStyle = mix(C.oil, C.ink, lerp(.5, .32, glow));
  c.stroke();
  c.lineWidth = r * lerp(.46, .72, glow);
  c.strokeStyle = mix(C.oil, C.paper, .3 * glow);
  c.stroke();
}

/** One neat row of lipids where the knife went through: across the flat sheet, or all round the bubble. */
export function section(c: Pen, t: number, v: View) {
  const stamps = heads();
  const row = (count: number, place: (i: number) => [head: Point, tail: Point]) => {
    for (let i = 0; i < count; i++) {
      const [head, tail] = place(i);
      const [x, y, , k] = project(v, head), [ex, ey] = project(v, tail), r = k * .56;
      tails(c, x, y, ex, ey, r);
      c.drawImage(stamps[9 + (i * 7 % 3)], x - r, y - r, 2 * r, 2 * r);
    }
  };
  for (const up of [1, -1]) {
    const wag = (i: number, w: number) => .16 * Math.sin(t * w + i * 2.1 + up);
    if (v.bend < .5) {
      row(Math.floor(2 * DISC / 1.04), i => {
        const x = i * 1.04 - DISC + .3, lift = swell(x, 0, t) * (.45 + .75 * (x / DISC) ** 2) + wag(i, 5);
        return [[x + wag(i, 4), lift + up * HALF, 0], [x + 2 * wag(i, 3), lift - up * .2, 0]];
      });
    } else {
      const R = DISC / 2, count = Math.round(2 * Math.PI * (R - up * HALF) / 1.06);
      row(count, i => {
        const a = i / count * 2 * Math.PI + v.spin * .3, h = R - up * HALF + wag(i, 5), e = R + up * .2;
        return [[h * Math.cos(a), h * Math.sin(a), 0], [e * Math.cos(a + .02 * wag(i, 3)), e * Math.sin(a), 0]];
      });
    }
  }
}
