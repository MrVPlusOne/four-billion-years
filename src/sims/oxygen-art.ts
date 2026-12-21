import { C, arrow, circle, label, mix, wash, type Stage } from "./lib";
import { bloom, brushRandom, dot, grain, line, plate } from "./illustration";
import { pondWater } from "./pond-art";
import { tr } from "../i18n";

export type Point = [number, number];
export const LOW = 0.1;
export const R = 42; // game radius in hundredths of a millimetre
export const N = 97;
const MID = (N - 1) / 2;
export const index = (x: number, y: number) => MID + Math.round(x) + N * (MID + Math.round(y));

/** All views use the same ruler until the ball outgrows the field of view. */
export function framing(s: Stage, radius: number) {
  const px = Math.min(s.w - 58, s.h - 104) / (2 * Math.max(0.42, radius));
  return { cx: s.w / 2, cy: s.h / 2 + 2, px };
}

// A small repeating patch of adjoining cells. Leave the centres open so
// the oxygen wash and the square marks stay legible at low magnification.
function tissue() {
  return plate(96, 84, c => {
    const rng = brushRandom(389);
    const edges = new Path2D(), cuts = new Path2D();
    for (let j = -1; j <= 9; j++) for (let i = -1; i <= 8; i++) {
      const x = 12 * (i + (j & 1) * 0.5), y = j * 10.5;
      edges.moveTo(x - 6, y - 3.5);
      edges.quadraticCurveTo(x - 3, y - 6.5 + rng() * 2, x, y - 7);
      edges.lineTo(x + 6, y - 3.5);
      edges.quadraticCurveTo(x + 7 - 2 * rng(), y, x + 6, y + 3.5);
      cuts.moveTo(x - 4.5, y + 2);
      cuts.quadraticCurveTo(x - 1.5, y + 5, x + 1, y + 4.6);
      dot(c, x + rng() - 0.5, y + rng() - 0.5, 1.7 + 0.55 * rng(), wash(C.ink, 0.27));
      dot(c, x - 0.6, y - 0.8, 0.7, wash(C.paper, 0.55));
    }
    line(c, edges, wash(C.ink, 0.35), 0.8);
    line(c, cuts, wash(C.paper, 0.55), 0.75);
    const box = new Path2D();
    box.rect(0, 0, 96, 84);
    bloom(c, 32, 38, 35, 32, C.paper, 0.16, 57);
    grain(c, box, 0.65);
  });
}

function pigments() {
  const tile = document.createElement("canvas");
  tile.width = 256;
  tile.height = 1;
  const c = tile.getContext("2d")!;
  for (let i = 0; i < 256; i++) {
    const v = i / 255;
    c.fillStyle = v < LOW ? mix(C.dead, C.paper, v * 6) : mix(C.paper, C.membrane, 0.19 + 0.62 * (v - LOW));
    c.fillRect(i, 0, 1, 1);
  }
  return new Uint32Array(c.getImageData(0, 0, 256, 1).data.buffer);
}

/** Paint a central section from a radial profile, a sheet profile or the actual game grid. */
export function oxygenArt(s: Stage) {
  const { ctx } = s;
  const water = pondWater(), cells = ctx.createPattern(tissue(), "repeat")!;
  const paint = document.createElement("canvas");
  paint.width = paint.height = N;
  const brush = paint.getContext("2d")!, image = brush.createImageData(N, N);
  const pixels = new Uint32Array(image.data.buffer), colours = pigments();
  const radial = new Uint8Array(N * N), vertical = new Uint8Array(N * N);
  const grey = mix(C.ink, C.dead, 0.19);
  const blues = Array.from({ length: 5 }, (_, i) => mix(C.paper, C.membrane, 0.2 + i * 0.16));
  let cellGap = 0;
  for (let y = -MID; y <= MID; y++) for (let x = -MID; x <= MID; x++) {
    radial[index(x, y)] = Math.min(64, Math.round(Math.hypot(x, y) / R * 64));
    vertical[index(x, y)] = Math.min(64, Math.round(Math.abs(y) / R * 64));
  }

  function draw(c: Float32Array | Float64Array, radius: number, thickness: number, route?: Point[], markLow = true) {
    const { w, h } = s;
    const { cx, cy, px } = framing(s, radius);
    const area = thickness ? 4 * Math.PI * radius ** 3 / (3 * thickness) : 0;
    const side = Math.sqrt(area) * px;
    const rx = thickness ? Math.min(side / 2, cx - 15) : radius * px;
    const ry = thickness ? thickness * px / 2 : rx;
    const dx = rx / R, dy = ry / R;
    const lookup = thickness ? vertical : radial;
    const sample = (i: number) => c[route ? i : lookup[i]];
    for (let i = 0; i < pixels.length; i++) pixels[i] = colours[Math.round(255 * sample(i))];
    brush.putImageData(image, 0, 0);

    ctx.drawImage(water, 0, 0, w, h);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.lineJoin = ctx.lineCap = "round";
    const cut = new Path2D();
    if (thickness) {
      cut.rect(-rx, -ry, 2 * rx, 2 * ry);
      circle(ctx, 0, 0, radius * px);
      ctx.setLineDash([3, 5]);
      ctx.strokeStyle = wash(C.inkSoft, 0.5);
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.setLineDash([]);
    } else cut.arc(0, 0, rx, 0, 2 * Math.PI);

    ctx.save();
    ctx.clip(cut);
    ctx.drawImage(paint, -N * dx / 2, -N * dy / 2, N * dx, N * dy);
    const gap = Math.max(6, 0.036 * px);
    if (gap !== cellGap) {
      cellGap = gap;
      cells.setTransform(new DOMMatrix().scale(gap / 24));
    }
    ctx.fillStyle = cells;
    ctx.fill(cut);
    ctx.beginPath();
    const mark = gap * 0.42;
    const rows = Math.floor(ry / (gap * 0.875)), cols = Math.ceil(rx / gap);
    for (let j = -rows; j <= rows; j++) for (let k = -cols; k <= cols; k++) {
      const x = (k + (j & 1) / 2) * gap, y = j * gap * 0.875;
      if (Math.abs(x) > rx || (!thickness && x * x + y * y >= rx * rx)) continue;
      if (markLow && sample(index(x / dx, y / dy)) < LOW) ctx.rect(x - mark / 2, y - mark / 2, mark, mark);
    }
    ctx.fillStyle = grey;
    ctx.fill();
    ctx.restore();

    if (thickness && side > 2 * rx) {
      const edges = new Path2D();
      for (const d of [-1, 1]) {
        edges.moveTo(-rx, d * ry);
        edges.lineTo(rx, d * ry);
        label(ctx, "…", d * (rx + 7), 0, { align: "center", halo: false });
      }
      line(ctx, edges, C.inkSoft);
    } else line(ctx, cut, C.inkSoft);
    if (route) vessel(route, dx);
    else {
      for (const d of [-1, 1]) {
        for (const x of thickness ? [-rx * 0.56, rx * 0.56] : [0]) {
          arrow(ctx, x, d * (ry + 17), x, d * (ry + 2), C.membrane, 2);
        }
      }
      if (thickness) {
        label(ctx, tr("虚线是原来的球", "Original ball (dashed)"), 0, -ry - 37, { align: "center" });
        label(ctx, tr(`铺开 ${area.toFixed(2)} 平方毫米`, `Sheet area ${area.toFixed(2)} mm²`), 0, ry + 37, { align: "center" });
      }
      // The probe stays fixed on the most distant layer as the shape changes.
      dot(ctx, 0, 0, 7, C.paper);
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      dot(ctx, 0, 0, 5, mix(C.paper, C.membrane, c[0]));
      if (markLow && c[0] < LOW) {
        ctx.fillStyle = grey;
        ctx.fillRect(-2.5, -2.5, 5, 5);
      }
    }
    ctx.restore();

    const name = route ? tr("二维组织切面", "2D tissue slice")
      : thickness ? tr("薄片中央", "Through the sheet") : tr("球的正中切面", "Through the ball");
    label(ctx, name, 13, 18, { size: 14, weight: 600, halo: false });
    const mm = (route ? 2 * radius : thickness ? thickness / 2 : radius).toFixed(thickness ? 3 : 2).replace(/(\.\d\d)0$/, "$1");
    label(ctx, route ? tr(`直径 ${mm} 毫米`, `Diameter ${mm} mm`) : tr(`中心离水 ${mm} 毫米`, `${mm} mm to water`),
      w - 13, 18, { align: "right", halo: false });
    const x = 13, y = h - 22, bar = 0.1 * px;
    ctx.fillStyle = C.inkSoft;
    ctx.fillRect(x, y, bar, 1.6);
    for (const end of [x, x + bar]) ctx.fillRect(end, y - 3, 1.4, 7);
    label(ctx, tr("0.1 毫米", "0.1 mm"), x, y + 11, { size: 11, halo: false });
    const key = w - 13;
    const lowWidth = markLow ? label(ctx, tr("■ 缺氧", "■ Low oxygen"), key, y, { align: "right", halo: false }) : 0;
    const moreWidth = label(ctx, tr("氧多", "More O₂"), key - lowWidth - 15, y, { align: "right", halo: false });
    const left = key - lowWidth - moreWidth - 55;
    for (let i = 0; i < blues.length; i++) dot(ctx, left + i * 8, y, 3.5, blues[i]);
  }

  function vessel(route: Point[], dx: number) {
    const path = new Path2D();
    for (const [x, y] of route) path.lineTo(x * dx, y * dx);
    line(ctx, path, C.paper, 8);
    line(ctx, path, C.membrane, 5.5);
    line(ctx, path, C.water, 1.45);
    const [x, y] = route[route.length - 1];
    if (route.length > 1) {
      dot(ctx, x * dx, y * dx, 4.5, C.paper);
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    } else label(ctx, tr("起点", "Start"), -dx * R, -22, { align: "center", weight: 600 });
    dot(ctx, -dx * R, 0, 10, C.paper);
    ctx.strokeStyle = C.membrane;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    dot(ctx, -dx * R, 0, 4.5, C.membrane);
  }

  return draw;
}
