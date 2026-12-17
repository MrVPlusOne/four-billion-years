// Microscope illustrations for episode 7. Rasterise the fine detail at twice
// display size once, then clip it to each living outline as the host moves.
import { C, circle, mix } from "./lib";
import { COL, blobPath, capsulePath } from "./cell-kit";

type Brush = CanvasRenderingContext2D;

function plate(w: number, h: number, paint: (ctx: Brush) => void) {
  const image = document.createElement("canvas");
  image.width = w * 2;
  image.height = h * 2;
  const ctx = image.getContext("2d")!;
  ctx.scale(2, 2);
  ctx.translate(w / 2, h / 2);
  ctx.lineCap = ctx.lineJoin = "round";
  paint(ctx);
  return image;
}

const cytosol = plate(352, 352, ctx => {
  const g = ctx.createRadialGradient(-48, -72, 9, 0, 0, 165);
  g.addColorStop(0, C.card);
  g.addColorStop(0.55, COL.host);
  g.addColorStop(0.87, mix(C.water, C.machine, 0.23));
  g.addColorStop(1, mix(C.membrane, C.water, 0.5));
  ctx.fillStyle = g;
  ctx.fillRect(-176, -176, 352, 352);
  // Fine suspended granules and refracting inclusions, with a quiet centre.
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
      circle(ctx, x - size * 0.3, y - size * 0.3, size * 0.4);
      ctx.globalAlpha = 0.84; ctx.fillStyle = C.card; ctx.fill();
    }
  }
  // Engraved strokes follow the curvature on the shaded side of the cell.
  ctx.strokeStyle = C.inkSoft;
  ctx.lineWidth = 0.75;
  for (let i = 0; i < 34; i++) {
    ctx.globalAlpha = 0.08 + i / 230;
    ctx.beginPath(); ctx.arc(0, 0, 80 + i * 2.25, 0.8 - i * 0.034, 1.34 + i * 0.022); ctx.stroke();
  }
  ctx.globalAlpha = 0.57;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.arc(0, 0, 134 + i * 2, 3.54 + 0.05 * i, 4.64 - 0.12 * i);
    ctx.strokeStyle = C.card; ctx.lineWidth = 2; ctx.stroke();
  }
});

/** Use the caller's current outline, including its breathing or asymmetry. */
export function hostSurface(ctx: Brush, x: number, y: number, r: number, edge: string = C.membrane) {
  ctx.save();
  ctx.clip();
  const d = r * 1.16;
  ctx.drawImage(cytosol, x - d, y - d, 2 * d, 2 * d);
  ctx.strokeStyle = edge; ctx.lineWidth = 13; ctx.globalAlpha *= 0.25; ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = edge; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = C.card; ctx.lineWidth = 1; ctx.globalAlpha *= 0.72; ctx.stroke();
  ctx.restore();
}

const nuclearTexture = plate(110, 110, ctx => {
  const g = ctx.createRadialGradient(-19, -20, 3, 0, 0, 55);
  g.addColorStop(0, C.card);
  g.addColorStop(0.65, COL.nucleus);
  g.addColorStop(1, mix(COL.nucleusEdge, COL.nucleus, 0.28));
  ctx.fillStyle = g; ctx.fillRect(-55, -55, 110, 110);
  ctx.strokeStyle = COL.nucleusEdge;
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
  circle(ctx, -6, 5, 13); ctx.fillStyle = COL.nucleusEdge; ctx.fill();
  circle(ctx, -10, 0, 5); ctx.fillStyle = COL.nucleus; ctx.fill();
});

export function nucleus(ctx: Brush, x: number, y: number, r: number) {
  blobPath(ctx, x, y, r, 0.045);
  ctx.save(); ctx.clip();
  ctx.drawImage(nuclearTexture, x - r * 1.1, y - r * 1.1, r * 2.2, r * 2.2);
  ctx.restore();
  ctx.strokeStyle = COL.nucleusEdge; ctx.lineWidth = 2.2; ctx.stroke();
  if (r > 20) {
    blobPath(ctx, x, y, r - 3, 0.045);
    ctx.lineWidth = 1.1; ctx.stroke();
  }
}

// The inner membrane turns back on itself along each crista. The blue loop
// sits in the matrix, in an opening between folds.
function guest(folded: boolean, ring: boolean) {
  return plate(100, 50, ctx => {
    const g = ctx.createLinearGradient(0, -24, 0, 24);
    g.addColorStop(0, COL.bactEdge);
    g.addColorStop(0.18, C.paper);
    g.addColorStop(0.55, COL.bact);
    g.addColorStop(1, mix(COL.bact, COL.battery, 0.58));
    capsulePath(ctx, 0, 0, 96, 46, 0);
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 3.6; ctx.strokeStyle = COL.bactEdge; ctx.stroke();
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
    ctx.strokeStyle = COL.battery; ctx.lineWidth = 2.8; ctx.stroke();
    if (ring) {
      ctx.beginPath(); ctx.ellipse(0, 0, folded ? 6 : 13, 8, -0.42, 0, Math.PI * 2);
      ctx.strokeStyle = C.membrane; ctx.lineWidth = 3.5; ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-27, -20); ctx.lineTo(13, -20);
    ctx.strokeStyle = C.card; ctx.lineWidth = 1.8; ctx.stroke();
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
