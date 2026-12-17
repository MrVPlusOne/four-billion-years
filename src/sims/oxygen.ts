// This is the area of a central slice, not the volume fraction of a sphere.
// Flattening preserves the slice area and the scale of its cells.
import { C, arrow, circle, css, label, legend, mix, readout, row, segmented, slider, stage } from "./lib";
import { sprite, wash } from "./molecular-art";
import { tr } from "../i18n";

const REACH_MM = 0.15;
const CELL_MM = 0.02;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.62, 394, draw, 1.04);
  const ctl = row(host);
  let radius = 0.15;
  let flat = false;
  const pink = css("--cell");
  const nucleus = mix(pink, C.ink, 0.5);
  const cell = sprite(64, (ctx) => {
    const light = ctx.createRadialGradient(-15, -20, 0, -5, -3, 51);
    light.addColorStop(0, mix(pink, C.paper, 0.6));
    light.addColorStop(0.65, pink);
    light.addColorStop(1, mix(pink, C.ink, 0.13));
    ctx.fillStyle = light;
    circle(ctx, 0, 0, 47);
    ctx.fill();
    ctx.fillStyle = nucleus;
    circle(ctx, -6, 3, 18);
    ctx.fill();
    ctx.fillStyle = wash(C.card, 0.61);
    circle(ctx, -10, -2, 6);
    ctx.fill();
    circle(ctx, 18, -21, 4);
    ctx.fill();
  });
  const core = mix(C.dead, C.ink, 0.22);
  // One repeating pair of staggered rows replaces thousands of cell draws
  // when the radius slider zooms out. Both tissues use the same spatial scale.
  function tissue(reached: boolean) {
    const tile = document.createElement("canvas");
    tile.width = 48;
    tile.height = 96;
    const ctx = tile.getContext("2d")!;
    ctx.fillStyle = reached ? mix(C.paper, pink, 0.32) : C.dead;
    ctx.fillRect(0, 0, 48, 96);
    ctx.fillStyle = core;
    for (const [x, y] of [[24, 24], [37, 72], [-11, 72]]) {
      if (reached) cell(ctx, x, y, 48);
      else ctx.fillRect(x - 18, y - 18, 36, 36);
    }
    return s.ctx.createPattern(tile, "repeat")!;
  }
  const outerTissue = tissue(true);
  const innerTissue = tissue(false);

  slider(ctl, {
    label: tr("球半径", "Ball radius"), min: 0.04, max: 0.8, step: 0.01, value: radius,
    fmt: (v) => `${v.toFixed(2)} ${tr("毫米", "mm")}`,
    onInput: (v) => { radius = v; draw(); },
  });
  segmented(ctl, "", [
    { label: tr("球", "Ball"), value: false },
    { label: tr("同样多的细胞压成薄片", "The same cells pressed into a sheet"), value: true },
  ], false, (v) => { flat = v; draw(); });
  const out = readout(host);

  function draw() {
    const { ctx, w, h } = s;
    ctx.fillStyle = C.water;
    ctx.fillRect(0, 0, w, h);
    legend(ctx, [
      { color: pink, label: tr("氧气够得到", "Within reach") },
      { color: core, label: tr("缺氧", "Beyond reach"), shape: "square" },
    ], 13, 18, w - 24);
    const cx = w / 2;
    const cy = h / 2 + 2;
    const px = Math.min(h - 124, w - 50) / (2 * Math.max(radius, 0.23));
    const thick = Math.min(2 * radius, 1.8 * REACH_MM);
    const len = (Math.PI * radius * radius) / thick;
    const cropped = flat && len * px > w - 38;
    const rx = flat ? Math.min(len * px / 2, cx - 20) : radius * px;
    const ry = (flat ? thick / 2 : radius) * px;
    const r = px * CELL_MM / 2;
    ctx.beginPath();
    if (flat) ctx.rect(cx - rx, cy - ry, rx * 2, ry * 2);
    else circle(ctx, cx, cy, rx);
    const scale = new DOMMatrix().translate(cx - r, cy - r).scale(r / 24);
    outerTissue.setTransform(scale);
    ctx.fillStyle = outerTissue;
    ctx.fill();
    ctx.save();
    ctx.clip();
    const inner = Math.max(0, radius - REACH_MM) * px;
    if (!flat && inner > 0) {
      circle(ctx, cx, cy, inner);
      innerTissue.setTransform(scale);
      ctx.fillStyle = innerTissue;
      ctx.fill();
    }
    // Show the fall in oxygen supply from the surface towards the centre.
    // The distinct square cells still mark the exact boundary in the model.
    const penetration = Math.min(ry, REACH_MM * px);
    const oxygen = flat
      ? ctx.createLinearGradient(cx, cy - ry, cx, cy + ry)
      : ctx.createRadialGradient(cx, cy, ry - penetration, cx, cy, ry);
    if (flat) {
      oxygen.addColorStop(0, wash(C.water, 0.38));
      oxygen.addColorStop(0.5, wash(C.water, 0.0));
    } else oxygen.addColorStop(0, wash(C.water, 0.0));
    oxygen.addColorStop(1, wash(C.water, 0.38));
    ctx.fillStyle = oxygen;
    ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
    ctx.restore();
    const depth = Math.min(ry - 6, REACH_MM * px);
    for (const dir of [-1, 1]) {
      const edge = cy + dir * ry;
      arrow(ctx, cx, edge + dir * 18, cx, edge - dir * depth, C.membrane, 2.5);
      if (flat && rx > 70) {
        for (const x of [cx - 0.62 * rx, cx + 0.62 * rx]) arrow(ctx, x, edge + dir * 18, x, edge - dir * depth, C.membrane);
      }
    }
    label(ctx, "O₂", cx + 10, cy - ry - 14, { color: C.membrane, size: 14, weight: 600, halo: false });
    if (cropped) {
      for (const dx of [-1, 1]) label(ctx, "…", cx + dx * (rx + 7), cy, { align: "center", halo: false });
    }
    ctx.fillStyle = C.inkSoft;
    ctx.fillRect(14, h - 16, 0.1 * px, 2);
    label(ctx, tr("0.1 毫米", "0.1 mm"), 14, h - 26, { size: 11, halo: false });
    label(ctx, cropped ? tr("薄片向两边延伸", "Sheet continues") : tr("切面", "Cross-section"), w - 13, h - 20, { align: "right", halo: false });
    const pct = flat ? 100 : Math.round(100 * (1 - (inner / rx) ** 2));
    const d = (flat ? thick : radius * 2).toFixed(2);
    out.innerHTML = tr(
      `${flat ? "薄片厚" : "球直径"} <b>${d} 毫米</b> · 氧气能到达切面的 <b>${pct}%</b>。`,
      `${flat ? "Sheet thickness" : "Ball diameter"} <b>${d} mm</b> · oxygen reaches <b>${pct}%</b> of this slice.`,
    );
  }
  draw();
}
