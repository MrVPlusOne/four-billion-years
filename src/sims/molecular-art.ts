// Small, reusable illustrations for the animated molecular views. Paint once
// at high resolution in a 100-unit square centred on the object, then move
// the same bitmap. Even a whole membrane needs no gradients on a live frame.
import { C, PEN, circle, mix, wash } from "./lib";
import { disc } from "./illustration";
import { proteinSurface } from "./protein-surface";

type Context = CanvasRenderingContext2D;

export { wash } from "./lib";

function centred(tile: HTMLCanvasElement) {
  return (dest: Context, x: number, y: number, w: number, h = w) =>
    dest.drawImage(tile, x - w / 2, y - h / 2, w, h);
}

export function sprite(size: number, paint: (ctx: Context) => void) {
  const tile = document.createElement("canvas");
  tile.width = tile.height = size;
  const ctx = tile.getContext("2d")!;
  ctx.translate(size / 2, size / 2);
  ctx.scale(size / 100, size / 100);
  ctx.lineCap = ctx.lineJoin = "round";
  paint(ctx);
  return centred(tile);
}

/** A centred drawing function for the same disc used by the molecular close-ups. */
export function bead(ink: string, face: "plain" | "open" | "hatched" = "plain") {
  return centred(disc(ink, face));
}

/** Translucent double rim, so the interior can show either cargo or catalyst. */
export function vesicleRim() {
  return sprite(208, ctx => {
    circle(ctx, 0, 0, 49);
    ctx.fillStyle = wash(C.water, PEN.ground);
    ctx.fill();
    ctx.strokeStyle = mix(C.membrane, C.ink, 0.25);
    ctx.lineWidth = PEN.contour;
    ctx.stroke();
    circle(ctx, 0, 0, 44);
    ctx.strokeStyle = C.membrane;
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 70; i++) {
      ctx.rotate(Math.PI / 35);
      ctx.moveTo(0, -48);
      ctx.lineTo(0.6, -45);
    }
    ctx.lineWidth = PEN.hairline;
    ctx.stroke();
  });
}

/** The motor's two feet use the same folded surface as the larger machines. */
export function protein(ink: string) {
  const tile = proteinSurface(64, 64, [
    [31, 34, 26, 26], [15, 26, 11, 15], [35, 15, 15, 11],
    [49, 29, 12, 16], [43, 45, 13, 12], [22, 45, 14, 11],
  ], ink);
  return centred(tile);
}
