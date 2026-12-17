import { tr } from "../i18n";
import { css, FONT, readout, row, slider, stage } from "./lib";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.39, 285, () => draw(), 0.7);
  const controls = row(host);
  let lower = 4;
  const out = readout(host);
  slider(controls, { label: tr("降低山口", "Lower the pass"), min: 0, max: 10, step: 0.1, value: lower,
    fmt: v => `${v.toFixed(1)} RT`, onInput: v => { lower = v; draw(); } });

  function draw() {
    const { ctx, w, h } = s;
    const blue = css("--blue"), guide = css("--muted"), ink = css("--ink");
    ctx.fillStyle = css("--paper"); ctx.fillRect(0, 0, w, h);
    ctx.font = `13px ${FONT}`; ctx.textBaseline = "middle"; ctx.textAlign = "left";
    ctx.fillStyle = ink; ctx.fillText(tr("自由能 ↑", "Free energy ↑"), 10, 17);
    const base = h - 46, step = (h - 92) / 15;
    const left = 18, right = w - 18;
    const path = (cut: number, colour: string, dashed: boolean) => {
      ctx.setLineDash(dashed ? [4, 5] : []);
      ctx.strokeStyle = colour; ctx.lineWidth = dashed ? 2 : 3.5; ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const f = i / 100;
        // Smooth approaches to fixed endpoint energies and the adjustable saddle.
        const a = (1 - Math.cos(Math.PI * Math.min(f, 1 - f) * 2)) / 2;
        const energy = f <= 0.5 ? (14 - cut) * a : -2 + (16 - cut) * a;
        const x = left + f * (right - left), y = base - energy * step;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke(); ctx.setLineDash([]);
    };
    path(0, guide, true); path(lower, blue, false);
    ctx.fillStyle = ink; ctx.textAlign = "center";
    ctx.fillText(tr("无酶的山口", "Unassisted pass"), w / 2, base - 14 * step - 13);
    ctx.textAlign = "left"; ctx.fillText(tr("原料", "Reactants"), left, base + 14);
    ctx.textAlign = "right"; ctx.fillText(tr("产物", "Products"), right, base + 2 * step + 14);
    const ratio = Math.exp(lower).toLocaleString(undefined, { maximumFractionDigits: lower < 1 ? 2 : 1 });
    out.textContent = tr(`实线：有酶的路径 · 越过山口的速率约为原来的 ${ratio} 倍`, `Solid line: enzyme route · crossing rate × ${ratio}`);
  }
  draw();
}
