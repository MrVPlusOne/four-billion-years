// Optical cues shared by the two close-ups of a membrane changing shape.
// Paint in unit coordinates so the same lighting follows a moving object.
import { C, circle } from "./lib";

export function volume(c: CanvasRenderingContext2D, core: string, rim: string): CanvasGradient {
  const fill = c.createRadialGradient(-0.32, -0.38, 0.08, -0.06, -0.08, 1.12);
  fill.addColorStop(0, core);
  fill.addColorStop(0.45, core);
  fill.addColorStop(1, rim);
  return fill;
}

/** Trace the current contour. The narrow light seam keeps the two edges
 * visible even where the membrane folds around a particle. */
export function membrane(c: CanvasRenderingContext2D, scale = 1) {
  c.save();
  c.lineWidth = 6 / scale;
  c.strokeStyle = C.membrane;
  c.stroke();
  c.lineWidth = 2.7 / scale;
  c.strokeStyle = C.water;
  c.stroke();
  c.lineCap = "butt";
  c.lineWidth = 3 / scale;
  c.strokeStyle = C.membrane;
  c.setLineDash([0.9 / scale, 3.6 / scale]);
  c.stroke();
  c.restore();
}

export function vesicle(c: CanvasRenderingContext2D, x: number, y: number, r: number, fill: CanvasGradient) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  circle(c, 0, 0, 1);
  c.fillStyle = fill;
  c.fill();
  c.strokeStyle = C.membrane;
  c.lineWidth = 1.6 / r;
  c.stroke();
  c.beginPath();
  c.arc(0, 0, 0.84, 3.55, 4.6);
  c.strokeStyle = C.card;
  c.globalAlpha *= 0.87;
  c.lineWidth = 0.085;
  c.lineCap = "round";
  c.stroke();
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
