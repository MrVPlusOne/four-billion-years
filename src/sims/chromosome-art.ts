import { C, mix } from "./lib";

// The same two textures identify the two inherited copies in the shuffle
// and the ratchet. The egg's separate ancestry is left uncoloured.
export function chromosomePaint(ctx: CanvasRenderingContext2D) {
  const paints = [C.membrane, C.energy, C.machine].map(color => {
    const wash = ctx.createLinearGradient(0, -7, 0, 7);
    wash.addColorStop(0, mix(color, C.ink, 0.17));
    wash.addColorStop(0.22, mix(color, C.card, 0.36));
    wash.addColorStop(0.48, color);
    wash.addColorStop(1, mix(color, C.ink, 0.33));
    return { wash, rim: mix(color, C.ink, 0.28) };
  });

  /** A whole chromosome or a segment with a flat end at the exchange point. */
  return (x: number, y: number, width: number, copy: number, part: "left" | "right" | "whole" = "whole") => {
    const { wash, rim } = paints[copy];
    ctx.save();
    ctx.translate(x, y);
    const a = part === "right" ? 0 : 7, b = part === "left" ? 0 : 7;
    ctx.beginPath(); ctx.roundRect(0, -7, width, 14, [a, b, b, a]);
    ctx.fillStyle = wash; ctx.fill();
    ctx.lineWidth = 1; ctx.strokeStyle = rim; ctx.stroke();
    ctx.clip();
    ctx.strokeStyle = C.card; ctx.lineWidth = 1.6;
    ctx.globalAlpha *= 0.64;
    ctx.beginPath();
    for (let i = 5; i < width - 2; i += 9) {
      if (copy === 0) { ctx.moveTo(i, -4); ctx.lineTo(i, 4); }
      if (copy === 1) { ctx.moveTo(i + 2, -4); ctx.lineTo(i - 2, 4); }
      if (copy === 2) { ctx.moveTo(i - 2, 0); ctx.lineTo(i + 2, 0); }
    }
    ctx.stroke();
    ctx.restore();
  };
}
