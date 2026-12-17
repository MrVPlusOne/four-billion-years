// On a moving contour the watercolour has to travel with the cell. One pattern
// covers the unit circle, with a little room for the membrane to flex.
import { C, PEN, circle, mix } from "./lib";
import { bloom, grain, plate } from "./illustration";

export function volume(c: CanvasRenderingContext2D, core: string, rim: string) {
  const tile = plate(160, 160, ctx => {
    ctx.fillStyle = mix(core, rim, 0.45);
    ctx.fillRect(0, 0, 160, 160);
    bloom(ctx, 39, 113, 81, 42, rim, 0.64, 19);
    bloom(ctx, 125, 41, 42, 63, rim, 0.54, 22);
    bloom(ctx, 78, 76, 60, 45, core, 0.5, 47);
    const area = new Path2D();
    area.rect(0, 0, 160, 160);
    grain(ctx, area, 0.18);
  });
  const pigment = c.createPattern(tile, "no-repeat")!;
  pigment.setTransform(new DOMMatrix().translate(-1.12, -1.12).scale(2.24 / tile.width));
  return pigment;
}

/** Trace the current contour. The narrow light seam keeps the two edges
 * visible even where the membrane folds around a particle. */
export function membrane(c: CanvasRenderingContext2D, scale = 1) {
  c.save();
  c.lineWidth = (PEN.membrane + 1) / scale;
  c.strokeStyle = C.membrane;
  c.stroke();
  c.lineWidth = 2.25 / scale;
  c.strokeStyle = C.water;
  c.stroke();
  c.lineCap = "butt";
  c.lineWidth = 2.3 / scale;
  c.strokeStyle = C.membrane;
  c.setLineDash([PEN.hairline / scale, PEN.hatchGap / scale]);
  c.stroke();
  c.restore();
}

export function vesicle(c: CanvasRenderingContext2D, x: number, y: number, r: number, fill: CanvasPattern) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  circle(c, 0, 0, 1);
  c.fillStyle = fill;
  c.fill();
  c.strokeStyle = C.membrane;
  c.lineWidth = PEN.contour / r;
  c.stroke();
  // Keep the centre free for the message, chromosome or binding site.
  if (r >= 12) {
    c.lineWidth = PEN.hairline / r;
    c.beginPath();
    for (let i = 0; i < Math.min(4, r / 10); i++) {
      const radius = 1 - (2.3 + 1.9 * i) / r;
      const angle = 0.2 + i * 0.21;
      c.moveTo(radius * Math.cos(angle), radius * Math.sin(angle));
      c.arc(0, 0, radius, angle, 2.45 - i * 0.31);
    }
    c.stroke();
  }
  c.restore();
}

/** Two backbones alternate at each half turn. */
export function helix(c: CanvasRenderingContext2D, x: number, y: number, span: number, height: number, color: string) {
  const turns = Math.max(1, Math.round(span / (height * 5)));
  const step = span / (turns * 2);
  c.save();
  c.translate(x, y);
  c.strokeStyle = color;
  c.lineCap = "round";
  for (let i = 0; i < turns * 2; i++) {
    const up = i % 2 ? -height : height;
    c.lineWidth = 1;
    c.beginPath();
    for (let k = 1; k < 4; k++) {
      const d = 4 * height * k / 4 * (1 - k / 4);
      c.moveTo(k * step / 4, d);
      c.lineTo(k * step / 4, -d);
    }
    c.stroke();
    for (const side of [1, -1]) {
      c.lineWidth = side > 0 ? 2.4 : 1.3;
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(step / 3, side * up * 1.33, step * 2 / 3, side * up * 1.33, step, 0);
      c.stroke();
    }
    c.translate(step, 0);
  }
  c.restore();
}
