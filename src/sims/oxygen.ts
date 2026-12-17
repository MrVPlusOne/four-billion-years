// How big can a lump of cells get on diffusion alone? Oxygen soaks in only a
// short way from the surface; cells deeper than that starve. Flattening the
// same amount of tissue into a sheet keeps every cell close to the surface.

import { FONT, css, readout, row, segmented, slider, stage } from "./lib";
import { tr } from "../i18n";

/** Rough oxygen reach into respiring tissue, in millimetres. */
const REACH_MM = 0.15;
const CELL_MM = 0.02;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.5, 380, () => draw(), 0.8);
  const ctl = row(host);
  let radius = 0.15;
  let flat = false;
  slider(ctl, {
    label: tr("这团细胞的半径", "Radius of the lump"),
    min: 0.04,
    max: 0.8,
    step: 0.01,
    value: radius,
    fmt: (v) => `${v.toFixed(2)} ${tr("毫米", "mm")}`,
    onInput: (v) => {
      radius = v;
      draw();
    },
  });
  segmented(ctl, tr("形状", "Shape"), [
    { label: tr("一个球", "a ball"), value: false },
    { label: tr("同样多的细胞压成薄片", "the same cells pressed into a sheet"), value: true },
  ], false, (v) => {
    flat = v;
    draw();
  });
  const out = readout(host);

  function draw() {
    const { ctx, w, h } = s;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = css("--water");
    ctx.fillRect(0, 0, w, h);
    // Scale: the largest ball (0.8 mm) fills about 90% of the height.
    const px = (h * 0.45) / 0.8;
    const cx = w / 2;
    const cy = h / 2;
    const area = Math.PI * radius * radius;
    // A sheet two oxygen reaches thick, as long as needed to hold the same area.
    const thick = Math.min(2 * radius, 2 * REACH_MM * 0.9);
    const len = area / thick;
    const step = CELL_MM;
    let alive = 0;
    let total = 0;
    const r = Math.max(1.2, (step * px) / 2 - 0.4);
    for (let gy = -1; gy <= 1; gy += step / 0.8) {
      for (let gx = -1.6; gx <= 1.6; gx += step / 0.8) {
        const x = gx * 0.8;
        const y = gy * 0.8;
        let depth: number;
        if (!flat) {
          const d = Math.hypot(x, y);
          if (d > radius) continue;
          depth = radius - d;
        } else {
          if (Math.abs(x) > len / 2 || Math.abs(y) > thick / 2) continue;
          depth = Math.min(thick / 2 - Math.abs(y), len / 2 - Math.abs(x));
        }
        total++;
        const ok = depth < REACH_MM;
        if (ok) alive++;
        const sx = cx + x * px;
        const sy = cy + y * px;
        if (sx < -r || sx > w + r) continue;
        ctx.fillStyle = ok ? css("--cell") : css("--dead");
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Scale bar: 0.2 mm.
    ctx.strokeStyle = css("--ink");
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(16, h - 16);
    ctx.lineTo(16 + 0.2 * px, h - 16);
    ctx.stroke();
    ctx.font = `11px ${FONT}`;
    ctx.fillStyle = css("--ink");
    ctx.textAlign = "left";
    ctx.fillText(tr("0.2 毫米", "0.2 mm"), 16, h - 22);
    const pct = total ? Math.round((alive / total) * 100) : 100;
    const d = (radius * 2).toFixed(2);
    out.innerHTML = tr(
      `直径 <b>${d} 毫米</b> · 氧气够得着的细胞 <b>${pct}%</b>` + (pct < 100 ? ` · 灰色的那些会慢慢饿死` : ""),
      `Diameter <b>${d} mm</b> · cells the oxygen reaches: <b>${pct}%</b>` + (pct < 100 ? ` · the grey ones slowly starve` : ""),
    );
  }
  draw();
}
