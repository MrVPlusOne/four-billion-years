// Delicate washes and etched rims, clipped to the moving outline of the host.
import { C, PEN, circle, mix, wash } from "./lib";
import { blobPath, capsulePath } from "./cell-kit";
import { bloom, grain, plate, type Pen as Brush } from "./illustration";

function paintCytosol(ctx: Brush) {
  ctx.translate(176, 176);
  ctx.fillStyle = C.water;
  ctx.fillRect(-176, -176, 352, 352);
  bloom(ctx, -79, 95, 152, 91, C.membrane, PEN.ground, 31);
  bloom(ctx, 134, -68, 80, 112, C.machine, PEN.tint, 19);
  bloom(ctx, -22, -27, 165, 113, C.paper, 0.76, 75);
  const body = new Path2D();
  body.arc(0, 0, 175, 0, 2 * Math.PI);
  grain(ctx, body, 0.24);
  // Fine suspended granules, quieter in the middle where the guest moves.
  for (let i = 0; i < 670; i++) {
    const a = i * 2.4, r = 169 * Math.sqrt((i + 1) / 670);
    const x = Math.cos(a) * r + 4 * Math.cos(i * 6.1);
    const y = Math.sin(a) * r + 4 * Math.sin(i * 3.9);
    const size = i % 27 ? 0.55 + Math.sin(i * 9.1) ** 4 * 1.7 : 3 + i % 5;
    circle(ctx, x, y, size);
    ctx.globalAlpha = 0.12 + r / 1050;
    ctx.fillStyle = i % 3 ? C.machine : C.card; ctx.fill();
    if (size > 3) {
      ctx.strokeStyle = C.membrane; ctx.lineWidth = 1.3; ctx.stroke();
      circle(ctx, x, y, size * 0.66); ctx.stroke();
    }
  }
  // Engraved strokes follow the curvature on the shaded side of the cell.
  ctx.strokeStyle = C.inkSoft;
  ctx.lineWidth = 0.75;
  for (let i = 0; i < 34; i++) {
    ctx.globalAlpha = 0.08 + i / 230;
    ctx.beginPath(); ctx.arc(0, 0, 80 + i * 2.25, 0.8 - i * 0.034, 1.34 + i * 0.022); ctx.stroke();
  }
}
let cytosol: HTMLCanvasElement;

/** Use the caller's current outline, including its breathing or asymmetry. */
export function hostSurface(ctx: Brush, x: number, y: number, r: number, edge: string = C.membrane) {
  ctx.save();
  ctx.clip();
  const d = r * 1.16;
  cytosol ??= plate(352, 352, paintCytosol);
  ctx.drawImage(cytosol, x - d, y - d, 2 * d, 2 * d);
  ctx.strokeStyle = edge; ctx.lineWidth = 10; ctx.globalAlpha *= 0.17; ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = edge; ctx.lineWidth = PEN.membrane; ctx.stroke();
  ctx.strokeStyle = C.card; ctx.lineWidth = 1; ctx.globalAlpha *= 0.72; ctx.stroke();
  ctx.restore();
}

const nuclearTexture = plate(110, 110, ctx => {
  ctx.translate(55, 55);
  ctx.fillStyle = mix(C.machine, C.water, 0.82);
  ctx.fillRect(-55, -55, 110, 110);
  bloom(ctx, 11, -15, 57, 43, C.paper, 0.68, 14);
  ctx.strokeStyle = C.machine;
  for (let j = 0; j < 4; j++) {
    ctx.beginPath();
    for (let i = 0; i < 135; i++) {
      const a = i * 0.05 + j;
      const r = 25 + j * 2 + 8 * Math.sin(a * 4.3 + j * 2) + 4 * Math.cos(a * 11 + j);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.globalAlpha = 0.28; ctx.lineWidth = 1.7; ctx.stroke();
  }
  ctx.globalAlpha = 0.7;
  circle(ctx, -6, 5, 13); ctx.fillStyle = C.machine; ctx.fill();
  circle(ctx, -6, 5, 9); ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 1; ctx.stroke();
});

export function nucleus(ctx: Brush, x: number, y: number, r: number) {
  blobPath(ctx, x, y, r, 0.045);
  ctx.save(); ctx.clip();
  ctx.drawImage(nuclearTexture, x - r * 1.1, y - r * 1.1, r * 2.2, r * 2.2);
  ctx.restore();
  ctx.strokeStyle = C.machine; ctx.lineWidth = 2.2; ctx.stroke();
  if (r > 20) {
    blobPath(ctx, x, y, r - 3, 0.045);
    ctx.lineWidth = 1.1; ctx.stroke();
  }
}

// The inner membrane turns back on itself along each crista. The blue loop
// sits in the matrix, in an opening between folds.
function guest(folded: boolean, ring: boolean) {
  return plate(100, 50, ctx => {
    ctx.translate(50, 25);
    capsulePath(ctx, 0, 0, 96, 46, 0);
    ctx.fillStyle = mix(C.paper, C.energy, PEN.tint); ctx.fill();
    ctx.save();
    ctx.clip();
    bloom(ctx, -14, 12, 55, 11, C.proton, 0.32, 18);
    ctx.restore();
    ctx.lineWidth = 3.6; ctx.strokeStyle = mix(C.proton, C.ink, 0.2); ctx.stroke();
    ctx.beginPath();
    for (const dir of [1, -1]) {
      ctx.arc(-dir * 25, 0, 17, dir > 0 ? Math.PI / 2 : -Math.PI / 2, dir > 0 ? 1.5 * Math.PI : Math.PI / 2);
      if (folded) for (const i of [-2, -1, 0, 1, 2]) {
        if (!i && ring) continue;
        const x = dir * (i * 10 + 2.5);
        const end = dir * (i % 2 ? 6 : 2);
        ctx.lineTo(x - 3 * dir, -17 * dir);
        ctx.bezierCurveTo(x - 2 * dir, -12 * dir, x - 7 * dir, end, x - 3 * dir, end);
        ctx.bezierCurveTo(x + 2 * dir, end, x - dir, -16 * dir, x + 3 * dir, -17 * dir);
      }
    }
    ctx.closePath();
    ctx.strokeStyle = C.proton; ctx.lineWidth = 2.8; ctx.stroke();
    if (ring) {
      ctx.beginPath(); ctx.ellipse(0, 0, folded ? 6 : 13, 8, -0.42, 0, Math.PI * 2);
      ctx.strokeStyle = C.membrane; ctx.lineWidth = 3.5; ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-27, -20); ctx.lineTo(13, -20);
    ctx.strokeStyle = wash(C.inkSoft, 0.52); ctx.lineWidth = PEN.hairline; ctx.stroke();
  });
}
const bacteriumPlate = guest(false, true);
const mitochondrionPlate = guest(true, true);
const foldsPlate = guest(true, false);

export function mito(ctx: Brush, x: number, y: number, len: number, wid: number, ang: number, bacterial = 0, withRing = true) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(ang);
  if (bacterial > 0) ctx.drawImage(bacteriumPlate, -len / 2, -wid / 2, len, wid);
  if (bacterial < 1) {
    ctx.globalAlpha *= 1 - bacterial;
    ctx.drawImage(withRing ? mitochondrionPlate : foldsPlate, -len / 2, -wid / 2, len, wid);
  }
  ctx.restore();
}
