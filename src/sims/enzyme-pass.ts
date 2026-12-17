import { tr } from "../i18n";
import { arrow, button, C, circle, label, mix, readout, row, slider, stage } from "./lib";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.44, 345, () => draw(), 0.84);
  let lower = 1.2;
  const control = slider(row(host), { label: tr("降低山口", "Lower by"), min: 0, max: 10, step: 0.1, value: lower,
    fmt: v => `${v.toFixed(1)} RT`, onInput: v => { lower = v; draw(); } });
  const steps = row(host);
  for (const v of [0, 2.3, 4.6]) button(steps, `${v} RT`, () => control.set(v));
  const out = readout(host);

  function draw() {
    const { ctx, w, h } = s;
    ctx.fillStyle = C.paper; ctx.fillRect(0, 0, w, h);
    const step = (h - 96) / 16;
    const left = 21, right = w - 21, middle = w / 2;
    const base = h - 39 - 2 * step, end = base + 2 * step;
    const high = base - step * 14, low = high + step * lower;
    label(ctx, tr("自由能 ↑", "Free energy ↑"), 14, 17);
    // Both paths have precisely the same endpoint energies.
    function path(cut: number) {
      const p = new Path2D();
      for (let i = 0; i <= 100; i++) {
        const fraction = i / 100;
        const a = (1 - Math.cos(Math.PI * 2 * fraction)) / 2;
        const energy = fraction <= 0.5 ? (14 - cut) * a : -2 + (16 - cut) * a;
        p.lineTo(left + fraction * (right - left), base - energy * step);
      }
      return p;
    }
    const reference = path(0), route = path(lower);
    // A copper wedge marks only the lowering of the pass. The endpoints of
    // the two profiles coincide even when the barrier changes by 10 RT.
    const wedge = new Path2D(reference);
    wedge.lineTo(right, end + 10); wedge.lineTo(left, end + 10);
    ctx.fillStyle = mix(C.energy, C.paper, 0.78); ctx.fill(wedge);
    ctx.save(); ctx.clip(wedge);
    ctx.strokeStyle = mix(C.energy, C.ink, 0.14); ctx.lineWidth = 0.55;
    ctx.beginPath();
    for (let x = 0; x < w; x += 4) {
      ctx.moveTo(x, high); ctx.lineTo(x - 60, end + 10);
    }
    ctx.stroke(); ctx.restore();
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.lineWidth = 1.8; ctx.setLineDash([4, 5]);
    ctx.strokeStyle = C.machine; ctx.stroke(reference); ctx.setLineDash([]);
    const hill = new Path2D(route);
    hill.lineTo(right, end + 10); hill.lineTo(left, end + 10);
    const wash = ctx.createLinearGradient(middle, low, middle, end + 10);
    wash.addColorStop(0, mix(C.membrane, C.water, 0.68));
    wash.addColorStop(0.72, C.water); wash.addColorStop(1, C.paper);
    ctx.fillStyle = wash; ctx.fill(hill);
    // Follow the slope with curved hatch marks, like the hachures of a
    // relief map. Only the solid and dashed profiles denote energy.
    ctx.save(); ctx.clip(hill); ctx.lineWidth = 0.65;
    ctx.strokeStyle = C.machine; ctx.globalAlpha = 0.7;
    for (let i = 0; i < 90; i++) {
      const t = i / 90, x = left + t * (right - left);
      const a = (1 - Math.cos(2 * Math.PI * t)) / 2;
      const y = (t < 0.5 ? base : end) * (1 - a) + low * a;
      const d = Math.sin(2 * Math.PI * t);
      const length = (end - y) * (0.24 + 0.62 * Math.abs(d) + 0.11 * Math.sin(i * 12));
      ctx.beginPath(); ctx.moveTo(x, y + 1);
      ctx.quadraticCurveTo(x - d * length * 0.32, y + length * 0.51, x - d * length * 0.72, y + length);
      ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = C.membrane; ctx.lineWidth = 3; ctx.stroke(route);
    for (const [x, y] of [[left, base], [right, end], [middle, low]]) {
      circle(ctx, x, y, 4.5); ctx.fillStyle = C.membrane; ctx.fill();
    }
    label(ctx, tr("无酶的山口", "Unassisted pass"), middle, high - 17, { align: "center" });
    if (low - high > 15) arrow(ctx, middle, high, middle, low - 5, C.inkSoft);
    if (low - high > 39) label(ctx, `−${lower.toFixed(1)} RT`, middle + 10, (high + low) / 2, { size: 12, weight: 600 });
    label(ctx, tr("有酶", "With enzyme"), middle, low + 34, { align: "center", color: C.ink, halo: C.water, weight: 600, size: 14 });
    label(ctx, tr("原料", "Reactants"), left - 6, base + 21, { halo: false });
    label(ctx, tr("产物", "Products"), right + 6, end + 21, { align: "right" });
    const ratio = Math.exp(lower).toLocaleString(undefined, { maximumFractionDigits: lower < 1 ? 2 : 1 });
    label(ctx, `×${ratio}`, middle, low + 56, { align: "center", weight: 600, size: 16, color: C.ink, halo: C.water });
    out.textContent = tr(`山口降低 ${lower.toFixed(1)} RT，反应速率约为原来的 ${ratio} 倍。`, `With the pass ${lower.toFixed(1)} RT lower, the rate is about ${ratio}× the original.`);
  }
  draw();
}
