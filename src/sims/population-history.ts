// The pond models need a short time axis at the start, then a rolling history.
import { C, Rect, circle, label, lineChart } from "./lib";
import { tr } from "../i18n";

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
  lineChart(ctx, r, [{ data, color, width: 2.5 }], {
    xmax: span, ymin: 0, ymax: top, yTicks: [0, top], yFmt: format,
  });
  const y = r.y + r.h * (1 - Math.min(1, value / top));
  const x = r.x + (n / span) * r.w;
  circle(ctx, x, y, 4);
  ctx.fillStyle = color;
  ctx.fill();
  label(ctx, String(generation - n), r.x, r.y + r.h + 15, { align: "center", size: 11, halo: false });
  label(ctx, tr(`${generation - n + span} 代`, `Gen ${generation - n + span}`), r.x + r.w, r.y + r.h + 15, { align: "right", size: 11, halo: false });
}
