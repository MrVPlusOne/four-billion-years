// Shared molecular shapes at the two magnifications used in episode 4.
import { C, label, mix } from "./lib";
import type { molecularFigure } from "./molecular-drawing-kit";
import { fill, hatch, line, plate } from "./illustration";

export const original = "AUGGCUUAUGGAUAA";
export const complement: Record<string, string> = { A: "U", U: "A", C: "G", G: "C" };
type Figure = ReturnType<typeof molecularFigure>;

// A small type block. Keep its centre clear at both magnifications, with a
// fine ink border and a second rule below the letter.
export function letterPlate(pigment: string, edge: string) {
  return plate(24, 28, c => {
    const border = new Path2D();
    border.roundRect(0.7, 0.7, 22.6, 26.6, 4);
    fill(c, border, pigment);
    line(c, border, edge, 1.15);
    line(c, "M4 24.5H20", edge, 0.68);
  });
}

export const readingPlate = letterPlate(C.membrane, mix(C.membrane, C.ink, 0.47));
export const restingPlate = letterPlate(mix(C.line, C.paper, 0.33), mix(C.line, C.inkSoft, 0.27));
export const carrierPlate = letterPlate(C.water, mix(C.membrane, C.paper, 0.31));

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
  line(ctx, loop, C.inkSoft, 4);
  line(ctx, loop, C.membrane, 2.6);
  line(ctx, elbow, C.inkSoft, 11.5);
  line(ctx, elbow, C.membrane, 9.8);
  line(ctx, elbow, C.water, 6.1);
  ctx.lineCap = "butt";
  ctx.setLineDash([1.22, 3.25]);
  line(ctx, elbow, C.membrane, 5.6);
  ctx.restore();
}

const amino = plate(50, 23, c => {
  const oval = new Path2D("M11 1Q20 0 39 1C52 1 52 22 39 22Q25 23 11 22C-3 22-3 1 11 1Z");
  fill(c, oval, mix(C.ok, C.paper, 0.86));
  const edge = mix(C.ok, C.ink, 0.33);
  const cuts = new Path2D();
  for (let i = 0; i < 20; i++) {
    cuts.moveTo(i * 2.7, 23); cuts.lineTo(i * 2.7 + 4, 19.8);
  }
  hatch(c, oval, cuts, C.ok);
  line(c, oval, edge, 1.7);
});

export function aminoAcid(f: Figure, x: number, y: number, name: string, fullName = false) {
  // The close-up magnifies the whole chamber by 1.75, leaving room for
  // the full name at the same screen text size as the short labels.
  const half = fullName ? 25 : 18;
  f.ctx.drawImage(amino, x - half, y - 11.5, 2 * half, 23);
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
