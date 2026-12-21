// The pond models need a short time axis at the start, then a rolling history.
import { C, PEN, Rect, circle, label, lineChart, wash } from "./lib";
import { tr } from "../i18n";

/** Don't round a surviving minority out of existence, at either end of the scale. */
export function populationShare(share: number, size: number): string {
  const percent = Math.round(100 * share);
  if ((percent === 0 && share > 0) || (percent === 100 && share < 1)) return `${Math.round(share * size)} / ${size}`;
  return `${percent}%`;
}

export function populationHistory(
  ctx: CanvasRenderingContext2D,
  r: Rect,
  data: number[],
  generation: number,
  name: string,
  color: string,
  top = 1,
) {
  const n = data.length - 1;
  const span = Math.max(n, 20);
  const value = data[n];
  const share = top === 1;
  const format = (v: number) => share ? `${Math.round(100 * v)}%` : `${v}×`;
  label(ctx, name, r.x - 24, r.y - 19, { weight: 600, halo: false });
  if (n > 0) {
    ctx.fillStyle = wash(color, PEN.ground);
    ctx.beginPath();
    ctx.moveTo(r.x, r.y + r.h);
    for (let i = 0; i <= n; i++) ctx.lineTo(r.x + i * r.w / span, r.y + r.h * (1 - data[i] / top));
    ctx.lineTo(r.x + n * r.w / span, r.y + r.h);
    ctx.fill();
  }
  lineChart(ctx, r, [{ data, color, width: PEN.emphasis }], {
    xmax: span, ymin: 0, ymax: top, yTicks: [0, top], yFmt: format,
  });
  const y = r.y + r.h * (1 - Math.min(1, value / top));
  const x = r.x + (n / span) * r.w;
  circle(ctx, x, y, 4);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = C.paper;
  ctx.lineWidth = 1;
  ctx.stroke();
  label(ctx, String(generation - n), r.x, r.y + r.h + 15, { align: "center", size: 11, halo: false });
  label(ctx, tr(`${generation - n + span} 代`, `Gen ${generation - n + span}`), r.x + r.w, r.y + r.h + 15, { align: "right", size: 11, halo: false });
}
