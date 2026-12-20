// Drawing pieces shared by the cell figures of episode 7: a wobbly cell
// outline, a rod-shaped bacterium with its two membranes, a mitochondrion
// with folded inner membrane, a small DNA ring, and the colours they use.

import { C, PEN, mix } from "./lib";

export const COL = {
  host: C.paper,
  hostEdge: C.membrane,
  bact: mix(C.paper, C.energy, PEN.tint),
  bactEdge: mix(C.proton, C.ink, 0.2),
  battery: C.proton,
  ring: C.membrane,
  nucleus: mix(C.paper, C.machine, PEN.tint),
  nucleusEdge: C.machine,
  chloro: C.ok,
  chloroFill: mix(C.paper, C.ok, PEN.tint),
  food: C.energy,
  dead: C.dead,
};

/** A closed, gently wobbling outline around (cx, cy); `phase` animates the wobble. */
export function blobPath(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, wobble = 0.04, phase = 0): void {
  ctx.beginPath();
  const n = 48;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + wobble * (Math.sin(3 * a + phase) + 0.6 * Math.sin(5 * a - 1.3 * phase));
    const x = cx + Math.cos(a) * r * k;
    const y = cy + Math.sin(a) * r * k;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

/** A rounded rod (capsule) path centred on (x, y), `len` long and `wid` wide, turned by `ang`. */
export function capsulePath(ctx: CanvasRenderingContext2D, x: number, y: number, len: number, wid: number, ang: number): void {
  const r = wid / 2;
  const h = Math.max(0, len / 2 - r);
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  const P = (u: number, v: number): [number, number] => [x + u * c - v * s, y + u * s + v * c];
  ctx.beginPath();
  ctx.moveTo(...P(-h, -r));
  ctx.lineTo(...P(h, -r));
  ctx.arc(P(h, 0)[0], P(h, 0)[1], r, ang - Math.PI / 2, ang + Math.PI / 2);
  ctx.lineTo(...P(-h, r));
  ctx.arc(P(-h, 0)[0], P(-h, 0)[1], r, ang + Math.PI / 2, ang + (3 * Math.PI) / 2);
  ctx.closePath();
}

/** A free-living bacterium: a rod with two membranes and a DNA ring inside. */
export function bacterium(ctx: CanvasRenderingContext2D, x: number, y: number, len: number, wid: number, ang: number, alpha = 1): void {
  ctx.save();
  ctx.globalAlpha *= alpha;
  capsulePath(ctx, x, y, len, wid, ang);
  ctx.fillStyle = COL.bact;
  ctx.fill();
  ctx.strokeStyle = COL.bactEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  capsulePath(ctx, x, y, len - 6, wid - 6, ang);
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = COL.battery;
  ctx.stroke();
  ring(ctx, x, y, Math.min(wid * 0.22, 6));
  ctx.restore();
}

/**
 * A mitochondrion: the same rod, its inner membrane folded into ridges where
 * the battery sits. `bacterial` (0 to 1) blends from bacterium look to mitochondrion look.
 */
export function mito(ctx: CanvasRenderingContext2D, x: number, y: number, len: number, wid: number, ang: number, bacterial = 0, withRing = true): void {
  ctx.save();
  capsulePath(ctx, x, y, len, wid, ang);
  ctx.fillStyle = COL.bact;
  ctx.fill();
  ctx.strokeStyle = COL.bactEdge;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  const folds = 1 - bacterial;
  if (folds > 0.02) {
    // Ridges of folded inner membrane, from alternate sides.
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    const n = Math.max(2, Math.round(len / 7));
    const h = len / 2 - wid / 2;
    ctx.strokeStyle = COL.battery;
    ctx.lineWidth = 1.3;
    ctx.globalAlpha *= folds;
    for (let i = 0; i < n; i++) {
      const u = -h + ((i + 0.5) / n) * 2 * h;
      const side = i % 2 ? 1 : -1;
      const v0 = side * (wid / 2 - 2);
      const v1 = side * (wid / 2 - 2) * -0.25;
      ctx.beginPath();
      ctx.moveTo(x + u * c - v0 * s, y + u * s + v0 * c);
      ctx.lineTo(x + u * c - v1 * s, y + u * s + v1 * c);
      ctx.stroke();
    }
  }
  ctx.restore();
  if (withRing) ring(ctx, x, y, Math.min(wid * 0.16, 3.5));
}

/** A small circular chromosome. */
export function ring(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color = COL.ring): void {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

/** Text with a pale halo so it stays readable over drawings. */
export function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string, halo = C.paper): void {
  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineWidth = 4;
  ctx.strokeStyle = halo;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** Splits text into lines no wider than `maxW` (characters for Chinese, words for English). */
export function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  // Chinese breaks between any characters; English after a space, which stays with the word before it.
  const parts = /[一-鿿]/.test(text) ? [...text] : (text.match(/[^ ]+ ?| /g) ?? []);
  const lines: string[] = [];
  let cur = "";
  for (const p of parts) {
    // Never start a line with closing punctuation.
    if (cur && !/^[，。、；：？！）」]/.test(p) && ctx.measureText(cur + p).width > maxW) {
      lines.push(cur.trimEnd());
      cur = p.trimStart();
    } else cur += p;
  }
  if (cur) lines.push(cur.trimEnd());
  return lines;
}

export function ease(t: number): number {
  const u = Math.max(0, Math.min(1, t));
  return u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
