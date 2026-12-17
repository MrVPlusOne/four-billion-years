import { tr } from "../i18n";
import { animate, button, C, circle, easeInOut, label, mix, readout, reducedMotion, row, stage } from "./lib";

// Waddington's landscape. A horizontal section dips at both stable states.
// The centre ridge emerges as the two valley floors separate.
export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.5, 375, landscape, 0.93);
  const ctl = row(host);
  const out = readout(host);
  const terrain = document.createElement("canvas");
  let side = -1, depth = 1, destination = 1, bump = 0, queued = 0;
  let lastMessage = "";
  let message = tr("细胞已定型。试试右边的信号。", "The cell has specialised. Try the right cue.");
  const atFork = tr("已回到岔口。给一个信号。", "Back at the fork. Choose a cue.");
  button(ctl, tr("回到岔口", "Back to fork"), () => {
    destination = bump = queued = 0;
    if (reducedMotion()) depth = 0;
    message = depth ? tr("沿途退回更早的状态。", "Returning to an earlier state.") : atFork;
    draw();
  });
  function choose(v: number) {
    if (depth === 0) {
      side = v;
      destination = 1;
      queued = 0;
      if (reducedMotion()) depth = 1;
      message = tr("岔口的小差别决定了接下来走哪条沟。", "A small push at the fork chooses the valley.");
    } else if (!destination) {
      queued = v;
      message = v < 0 ? tr("到岔口后向左。", "Left cue waiting at the fork.") : tr("到岔口后向右。", "Right cue waiting at the fork.");
    } else if (v === side) {
      bump = 0;
      message = tr("信号和现在的方向一致，仍在这条沟里。", "This cue favours the same valley.");
    } else {
      bump = reducedMotion() ? 0 : 1;
      message = tr("推不出这条沟，细胞又滑了回来。", "The nudge can’t clear the ridge. The cell rolls back.");
    }
    draw();
  }
  button(ctl, tr("左信号", "Left cue"), () => choose(-1));
  button(ctl, tr("右信号", "Right cue"), () => choose(1));
  const spread = (d: number) => 0.265 * (1 - Math.cos(Math.PI * d)) / 2;
  const floor = (d: number) => 48 + d * (s.h - 113);
  function landscape() {
    const { w, h, canvas } = s;
    terrain.width = canvas.width;
    terrain.height = canvas.height;
    const ctx = terrain.getContext("2d")!;
    ctx.scale(canvas.width / w, canvas.height / h);
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    const n = 24;
    for (let j = 0; j <= n; j++) {
      const d = j / n, half = w * (0.32 + d * 0.15);
      ctx.beginPath();
      for (let i = -90; i <= 90; i++) {
        const x = i * half / 90;
        const distance = Math.abs(x / w) - spread(d);
        const hollow = Math.exp(-((distance / (0.08 + 0.045 * d)) ** 2));
        const dy = (10 + d * 34) * (1 - hollow);
        ctx.lineTo(w / 2 + x, floor(d) - dy);
      }
      ctx.strokeStyle = mix(C.water, C.machine, 0.21 + d * 0.22);
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.lineTo(w / 2 + half, h - 46); ctx.lineTo(w / 2 - half, h - 46);
      ctx.fillStyle = mix(C.water, C.machine, 0.03 + d * 0.17);
      ctx.fill();
    }
    ctx.lineCap = "round";
    for (const dir of [-1, 1]) {
      const color = dir < 0 ? C.membrane : C.selfish;
      const x = w * (0.5 + dir * spread(1));
      ctx.beginPath();
      for (let j = 0; j <= 90; j++) ctx.lineTo(w * (0.5 + dir * spread(j / 90)), floor(j / 90));
      ctx.strokeStyle = C.paper; ctx.lineWidth = 9; ctx.stroke();
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
      label(ctx, dir < 0 ? tr("结缔组织细胞", "Connective tissue cell") : tr("神经细胞", "Nerve cell"), x, h - 32,
        { align: "center", weight: 600 });
      label(ctx, dir < 0 ? tr("像“A 多”", "like high A") : tr("像“B 多”", "like high B"), x, h - 15, { align: "center" });
    }
    label(ctx, tr("多种可能", "Many fates still open"), w / 2, 17, { align: "center", weight: 600, size: 14 });
    draw();
  }
  function draw() {
    const { ctx, w, h } = s;
    ctx.drawImage(terrain, 0, 0, w, h);
    const d = easeInOut(depth);
    const sway = Math.sin(Math.PI * easeInOut(bump)) * d;
    const x = w * (0.5 + side * (spread(d) - sway * 0.08)), y = floor(d) - sway * 18;
    circle(ctx, x, y, 11);
    ctx.fillStyle = C.energy; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = C.ink; ctx.stroke();
    circle(ctx, x - 3, y - 3, 3);
    ctx.fillStyle = C.paper; ctx.fill();
    const state = d === 0 ? "" : side < 0 ? tr("左沟 · ", "Left valley · ") : tr("右沟 · ", "Right valley · ");
    if (lastMessage !== state + message) out.textContent = lastMessage = state + message;
  }
  landscape();
  animate(host, dt => {
    if (depth === destination && !bump) return;
    depth += Math.sign(destination - depth) * Math.min(Math.abs(destination - depth), dt / 0.8);
    bump = Math.max(0, bump - dt / 0.7);
    if (depth === 0) {
      if (queued) return choose(queued);
      message = atFork;
    }
    draw();
  });
}
