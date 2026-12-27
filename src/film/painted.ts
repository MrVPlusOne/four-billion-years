// Helpers for painted plates, shared by the films that have them.
import type { Pen } from "../sims/illustration";
import { H, W, camera, clamp, wash } from "./kit";

/** Every browser waits for a plate once, before its first frame. */
export const load = async (src: string) => {
  const picture = Object.assign(new Image(), { src });
  await picture.decode();
  return picture;
};

export const full = (c: Pen, picture: HTMLImageElement) => c.drawImage(picture, 0, 0, W, H);
/** From one pose to the next: `k` from 0 to 1 runs from `from` through the in-between drawings of `strip` to `to`.
 * The strip holds `cols` drawings a row, each covering the part of the plate at `x`, `y` (in its 2560 pixels). */
export function pose(c: Pen, from: HTMLImageElement, to: HTMLImageElement, strip: HTMLImageElement, cols: number, rows: number, x: number, y: number, k: number) {
  const n = cols * rows, i = Math.round(clamp(k) * (n + 1));
  full(c, k < .5 ? from : to);
  if (i < 1 || i > n) return;
  const w = strip.width / cols, h = strip.height / rows, s = W / from.width;
  c.drawImage(strip, (i - 1) % cols * w, Math.floor((i - 1) / cols) * h, w, h, x * s, y * s, w * s, h * s);
}
/** The bare paper comes through: pictures change over it, and a quiet end is a page left empty. */
export function shade(c: Pen, k: number, ink = "#f6efdf") {
  if (k <= 0) return;
  c.fillStyle = wash(ink, clamp(k));
  c.fillRect(-W, -H, 3 * W, 3 * H);
}
/** Light on paper is a thin, warm wash that darkens nothing. */
export function light(c: Pen, x: number, y: number, r: number, k: number, ink = "#ffdc86") {
  if (k <= 0 || r <= 0) return;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, wash(ink, Math.min(1, 1.5 * k) * (1 - i / 10) ** 1.6));
  c.save();
  c.globalCompositeOperation = "multiply";
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
  c.restore();
}
/** A camera over a painted plate that never looks past its edges. */
export function view(c: Pen, x: number, y: number, zoom: number, paint: () => void) {
  const z = Math.max(1.004, zoom), w = W / 2 / z + .6, h = H / 2 / z + .6;
  camera(c, clamp((x - w) / (W - 2 * w)) * (W - 2 * w) + w, clamp((y - h) / (H - 2 * h)) * (H - 2 * h) + h, z, paint);
}
