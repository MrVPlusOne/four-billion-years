import { tr } from "../i18n";
import { arrow, button, C, circle, label, readout, row, slider, stage } from "./lib";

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
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.lineWidth = 1.8; ctx.setLineDash([4, 5]);
    ctx.strokeStyle = C.machine; ctx.stroke(reference); ctx.setLineDash([]);
    const hill = new Path2D(route);
    hill.lineTo(right, end + 10); hill.lineTo(left, end + 10);
    ctx.fillStyle = C.water; ctx.fill(hill);
    ctx.strokeStyle = C.membrane; ctx.lineWidth = 3; ctx.stroke(route);
    for (const [x, y] of [[left, base], [right, end], [middle, low]]) {
      circle(ctx, x, y, 4.5); ctx.fillStyle = C.membrane; ctx.fill();
    }
    label(ctx, tr("无酶的山口", "Unassisted pass"), middle, high - 17, { align: "center" });
    if (low - high > 15) arrow(ctx, middle, high, middle, low - 5, C.inkSoft);
    label(ctx, tr("有酶", "With enzyme"), middle, low + 34, { align: "center", color: C.ink, halo: C.water, weight: 600, size: 14 });
    label(ctx, tr("原料", "Reactants"), left - 6, base + 21, { halo: false });
    label(ctx, tr("产物", "Products"), right + 6, end + 21, { align: "right" });
    const ratio = Math.exp(lower).toLocaleString(undefined, { maximumFractionDigits: lower < 1 ? 2 : 1 });
    out.textContent = tr(`山口降低 ${lower.toFixed(1)} RT，反应速率约为原来的 ${ratio} 倍。`, `With the pass ${lower.toFixed(1)} RT lower, the rate is about ${ratio}× the original.`);
  }
  draw();
}
