// Small engraved details shared by the narrated plates.
import { C, label, mix, wash } from "../../sims/lib";
import { bloom, fill, grain, hatch, line, type Pen } from "../../sims/illustration";

const dark = mix(C.ink, C.membrane, .25);

export function ellipse(x: number, y: number, w: number, h = w) {
  const path = new Path2D();
  path.ellipse(x, y, w, h, 0, 0, 2 * Math.PI);
  return path;
}
export function washShape(c: Pen, path: Path2D, ink: string, x: number, y: number, w: number, h: number) {
  c.save();
  c.clip(path);
  fill(c, path, mix(C.paper, ink, .36));
  bloom(c, x + w * .41, y + h * .52, w, h, ink, .73, 127);
  bloom(c, x - w * .36, y - h * .58, w, h * .58, C.paper, .64, 55);
  grain(c, path, .56);
  const strokes = new Path2D();
  for (let i = -w; i < w * 1.5; i += 4) {
    strokes.moveTo(x + i, y + h * 1.2);
    strokes.lineTo(x + i - h / 2, y + h * (.53 - .2 * i / w));
  }
  hatch(c, path, strokes, wash(dark, .43));
  c.restore();
  line(c, path, mix(dark, ink, .35), 1.65);
}
export function note(c: Pen, x: number, y: number, value: string, color = C.ink, size = 21) {
  label(c, value, x, y, { align: "center", size, weight: 600, color, halo: false });
}
