import { tr } from "../i18n";
import { animate, button, C, circle, easeInOut, label, mix, readout, reducedMotion, row, stage } from "./lib";

// Waddington's landscape. A horizontal section dips at both stable states.
// The centre ridge emerges as the two valley floors separate.
export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.59, 440, landscape, 1.13);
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
  const floor = (d: number) => 56 + d * (s.h - 173);
  const ball = s.ctx.createRadialGradient(-4, -5, 0, 0, 0, 12);
  ball.addColorStop(0, C.card); ball.addColorStop(0.32, mix(C.energy, C.paper, 0.48));
  ball.addColorStop(0.64, C.energy); ball.addColorStop(1, mix(C.energy, C.ink, 0.48));
  const shadow = s.ctx.createRadialGradient(0, 0, 0, 0, 0, 19);
  shadow.addColorStop(0, C.inkSoft); shadow.addColorStop(1, C.inkSoft + "00");
  function landscape() {
    const { w, h, canvas } = s;
    terrain.width = canvas.width;
    terrain.height = canvas.height;
    const ctx = terrain.getContext("2d")!;
    ctx.scale(canvas.width / w, canvas.height / h);
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    // Project a surface with two troughs. The local slope controls how much
    // light a flank receives. Cache the entire relief, including contour lines.
    const n = 84;
    for (let j = 0; j <= n; j++) {
      const d = j / n, half = w * (0.29 + d * 0.17);
      const fill = ctx.createLinearGradient(w / 2 - half, 0, w / 2 + half, 0);
      const span = 0.088 + d * 0.03;
      ctx.beginPath();
      for (let i = -60; i <= 60; i++) {
        const x = i * half / 60;
        const offset = (Math.abs(x / w) - spread(d)) / span;
        const hollow = Math.exp(-offset * offset);
        const rise = (13 + d * 51) * (1 - hollow);
        const slope = Math.sign(x) * offset * hollow;
        const shade = Math.min(1, Math.max(0, 0.14 + 0.42 * hollow - 0.78 * slope));
        fill.addColorStop((i + 60) / 120, mix(C.paper, C.machine, shade * (0.54 + 0.46 * d)));
        ctx.lineTo(w / 2 + x, floor(d) - rise);
      }
      if (j % 6 === 0) {
        ctx.strokeStyle = mix(C.machine, C.water, 0.46);
        ctx.lineWidth = 1.8; ctx.stroke();
      }
      ctx.lineTo(w / 2 + half, h - 101); ctx.lineTo(w / 2 - half, h - 101);
      if (j === n) {
        const lip = ctx.createLinearGradient(0, h - 174, 0, h - 101);
        lip.addColorStop(0, mix(C.water, C.machine, 0.42));
        lip.addColorStop(1, mix(C.machine, C.ink, 0.12));
        ctx.fillStyle = lip;
      } else ctx.fillStyle = fill;
      ctx.fill();
    }
    ctx.lineCap = "round";
    for (const dir of [-1, 1]) {
      const color = dir < 0 ? C.membrane : C.selfish;
      const x = w * (0.5 + dir * spread(1));
      ctx.beginPath();
      for (let j = 0; j <= 90; j++) ctx.lineTo(w * (0.5 + dir * spread(j / 90)), floor(j / 90));
      ctx.strokeStyle = C.paper; ctx.lineWidth = 6; ctx.stroke();
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
      // The same starting cell can end with a spindle body or branching processes.
      ctx.save();
      ctx.translate(x, h - 72);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.7;
      ctx.fillStyle = mix(C.paper, color, 0.27);
      ctx.beginPath();
      if (dir < 0) {
        ctx.moveTo(-48, 11);
        ctx.bezierCurveTo(-12, 5, -23, -12, 13, -9);
        ctx.quadraticCurveTo(33, -8, 48, -15);
        ctx.bezierCurveTo(14, 0, 18, 13, -8, 8);
        ctx.quadraticCurveTo(-28, 6, -48, 11);
      } else {
        for (let i = 0; i < 7; i++) {
          const a = i * Math.PI * 2 / 7;
          ctx.save(); ctx.scale(1.65, 0.85); ctx.rotate(a);
          ctx.moveTo(0, 0); ctx.quadraticCurveTo(12, -4, 23, 1);
          ctx.lineTo(29, -2); ctx.moveTo(18, -1); ctx.lineTo(23, 6); ctx.lineTo(27, 7);
          ctx.restore();
        }
        ctx.stroke();
        circle(ctx, 0, 0, 10);
      }
      ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 0, dir < 0 ? 10 : 5, 4.5, -0.18, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();
      ctx.restore();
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
    ctx.save();
    ctx.translate(x, y - 6);
    ctx.save(); ctx.translate(3, 11); ctx.scale(1, 0.34);
    ctx.fillStyle = shadow; ctx.fillRect(-19, -19, 38, 38); ctx.restore();
    circle(ctx, 0, 0, 12);
    ctx.fillStyle = ball; ctx.fill();
    ctx.lineWidth = 1.3; ctx.strokeStyle = C.inkSoft; ctx.stroke();
    ctx.restore();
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
