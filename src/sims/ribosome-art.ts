// Shared molecular shapes at the two magnifications used in episode 4.
import { C, label, mix } from "./lib";
import type { molecularFigure } from "./molecular-drawing-kit";
import { sphere } from "./protein-surface";

export const original = "AUGGCUUAUGGAUAA";
export const complement: Record<string, string> = { A: "U", U: "A", C: "G", G: "C" };
type Figure = ReturnType<typeof molecularFigure>;

// Two paired stems meet at the elbow of the carrier. Keep the three
// anticodon positions directly over the three bases they recognise.
const elbow = new Path2D("M10 17 L-16 30 Q-23 34 -15 39 L-2 45 Q2 47 1 60");
const loop = new Path2D("M-10 27 C-20 11 -33 34 -18 35 M-10 42 C-19 49 -12 58 -3 53");
export function foldedCarrier(ctx: CanvasRenderingContext2D, footX: number, footY: number, tipX: number, tipY: number, width: number) {
  // Anchor the two ends independently: the top pivots while the three
  // letters at the bottom stay paired to the same codon. A negative width
  // turns the elbow the other way in the cutaway.
  ctx.save();
  ctx.translate(footX, footY);
  ctx.transform(width, 0, (10 * width + footX - tipX) / 43, (footY - tipY) / 43, 0, 0);
  ctx.translate(0, -60);
  ctx.lineCap = ctx.lineJoin = "round";
  if (Math.abs(width) > 1) {
    ctx.save();
    ctx.translate(width > 0 ? 2 : -2, 3);
    ctx.strokeStyle = C.ink + "35";
    ctx.lineWidth = 13; ctx.stroke(elbow);
    ctx.lineWidth = 5; ctx.stroke(loop);
    ctx.restore();
    ctx.lineWidth = 12; ctx.strokeStyle = C.inkSoft; ctx.stroke(elbow);
  }
  ctx.lineWidth = 4; ctx.strokeStyle = C.membrane; ctx.stroke(loop);
  ctx.lineWidth = 11; ctx.stroke(elbow);
  ctx.lineWidth = 6.2; ctx.strokeStyle = C.water; ctx.stroke(elbow);
  ctx.lineCap = "butt"; ctx.setLineDash([1.6, 3.1]);
  ctx.lineWidth = 5; ctx.strokeStyle = C.membrane; ctx.stroke(elbow);
  ctx.restore();
}

const amino = sphere(C.ok);
const aminoLight = mix(C.ok, C.paper, 0.83);
export function aminoAcid(f: Figure, x: number, y: number, name: string, fullName = false) {
  // The close-up magnifies the whole chamber by 1.75, leaving room for
  // the full name at the same screen text size as the short labels.
  const half = fullName ? 25 : 18;
  f.ctx.drawImage(amino, x - half, y - 11.5, 2 * half, 23);
  f.box(x - half + 3.5, y - 8, 2 * half - 7, 16, aminoLight, 8);
  label(f.ctx, name, x, y, { size: fullName ? 7.5 : 12, align: "center", weight: 600, halo: false });
}

export function bond(f: Figure, x: number, y: number, bx: number, by: number) {
  f.line([[x, y], [bx, by]], C.paper, 7);
  f.line([[x, y], [bx, by]], f.green, 4);
  f.ctx.beginPath();
  f.ctx.arc((x + bx) / 2, (y + by) / 2, 8, 0, 2 * Math.PI);
  f.ctx.strokeStyle = C.paper; f.ctx.lineWidth = 4; f.ctx.stroke();
  f.ctx.strokeStyle = f.accent; f.ctx.lineWidth = 2; f.ctx.stroke();
}
