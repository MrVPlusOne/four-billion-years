// A nerve impulse travelling along two equally thin fibres, one bare and one
// wrapped in myelin. Along the bare fibre each patch of membrane opens its
// sodium channels in turn, so the flip creeps along; along the wrapped one,
// ions can only cross at the gaps, and the signal jumps from gap to gap.
// Gold dots: sodium rushing in; purple squares: potassium flowing out. A trace
// underneath records the voltage at one point on each fibre.

import { C, animate, button, circle, label, legend, mix, playButton, readout, row, stage } from "./lib";
import { tr } from "../i18n";

/** Seconds of animation for the bare fibre's signal to cross the whole width. */
const BARE_CROSS = 7;
/** Seconds of animation the signal spends at each gap of the wrapped fibre. */
const NODE_DELAY = 0.16;
const TRACE_S = 9;

// Six identical internodes at every width. Record at the fifth gap in both
// lanes. Pixel dimensions must never change conduction time.
const INTERVALS = 6;
const PROBE = 5;
const BARE = BARE_CROSS * PROBE / INTERVALS;
const WRAPPED = NODE_DELAY * PROBE;
const K = mix(C.membrane, C.proton, 0.48);
const SHEATH = mix(C.energy, C.paper, 0.31);
const EDGE = mix(C.energy, C.ink, 0.44);
const VOLT = Array.from({ length: 121 }, (_, i) => mix(C.water, C.proton, i / 120));

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.69, 500, () => draw(), 1.28);
  const ctl = row(host);
  let t = -1;
  let last = "";
  const play = playButton(ctl, false, (on) => {
    if (on && (t < 0 || t >= TRACE_S)) t = 0;
  });
  button(ctl, tr("重新刺激", "Stimulate again"), () => { t = 0; play.set(true); draw(); });
  const out = readout(host);
  const myelin = s.ctx.createLinearGradient(0, -6, 0, 6);
  myelin.addColorStop(0, EDGE);
  myelin.addColorStop(0.16, SHEATH);
  myelin.addColorStop(0.38, C.paper);
  myelin.addColorStop(0.56, SHEATH);
  myelin.addColorStop(1, EDGE);
  const interior = s.ctx.createLinearGradient(0, -9, 0, 9);
  interior.addColorStop(0, C.membrane + "4d");
  interior.addColorStop(0.26, "rgba(255,255,255,.28)");
  interior.addColorStop(0.52, "rgba(255,255,255,.07)");
  interior.addColorStop(1, "rgba(31,35,40,.32)");
  const current = s.ctx.createRadialGradient(0, 0, 1, 0, 0, 19);
  current.addColorStop(0, C.paper);
  current.addColorStop(0.3, C.energy + "ad");
  current.addColorStop(1, C.energy + "00");
  const ions = [
    { color: C.energy, label: tr("钠离子进入", "Sodium in") },
    { color: K, label: tr("钾离子流出", "Potassium out"), shape: "square" as const },
  ];

  function draw() {
    const { ctx, w, h } = s;
    const x0 = 16;
    const x1 = w - 16;
    const gap = (x1 - x0) / INTERVALS;
    const px = x0 + PROBE * gap;
    const top = Math.min(255, h * 0.63);
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.fillStyle = C.water;
    ctx.fillRect(0, 0, w, top - 12);
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, top - 12, w, h - top + 12);
    legend(ctx, ions, 14, 17, w - 28);
    for (const wrapped of [false, true]) {
      const y = wrapped ? top * 0.736 : top * 0.338;
      const color = wrapped ? C.membrane : C.proton;
      const at = wrapped ? WRAPPED : BARE;
      const title = wrapped ? tr("有髓鞘", "Myelinated") : tr("无髓鞘", "Bare");
      label(ctx, title, x0, y - 34, { size: 14, weight: 600, halo: false });
      label(ctx, t < at ? tr("电极", "Probe") : tr(`${at.toFixed(1)} 秒`, `${at.toFixed(1)} s`), px, y - 34, { align: "center", weight: 600, halo: false });
      // The current spreads quickly under each wrap. Regeneration only takes
      // place at exposed nodes, which have their own delay.
      for (let x = x0; x < x1; x += 2) {
        const k = (x - x0) / gap;
        const arrival = wrapped ? (Math.floor(k) + (k % 1) * 0.15) * NODE_DELAY : k / INTERVALS * BARE_CROSS;
        ctx.fillStyle = VOLT[Math.round(volt(t - arrival) + 80)];
        ctx.fillRect(x, y - 9, 2.2, 18);
      }
      ctx.save();
      ctx.translate(0, y);
      ctx.fillStyle = interior;
      ctx.fillRect(x0, -9, x1 - x0, 18);
      ctx.restore();
      const count = wrapped ? INTERVALS : Math.floor((x1 - x0) / 8);
      for (const side of [-1, 1]) {
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = C.membrane;
        ctx.beginPath();
        ctx.moveTo(x0, y + side * 9);
        ctx.lineTo(x1, y + side * 9);
        ctx.stroke();
        // The same membrane runs under the sheath. Channel openings
        // interrupt it only where it is exposed to extracellular fluid.
        ctx.lineWidth = 1;
        ctx.strokeStyle = C.water;
        ctx.stroke();
        ctx.fillStyle = C.machine;
        for (let j = 0; j <= count; j++) {
          const x = x0 + (x1 - x0) * j / count;
          const local = t - (wrapped ? j * NODE_DELAY : j / count * BARE_CROSS);
          const d = local > 0 && local < 0.62 ? 2.4 : 1.1;
          const py = y + side * 9 - 3;
          ctx.fillRect(x - d - 0.9, py, 1.8, 6);
          ctx.fillRect(x + d - 0.9, py, 1.8, 6);
        }
        if (!wrapped) continue;
        for (let i = 0; i < INTERVALS; i++) {
          const a = x0 + i * gap + 5;
          const b = y + side * 13;
          ctx.save();
          ctx.translate(a, b);
          ctx.fillStyle = myelin;
          ctx.strokeStyle = EDGE;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(0, -6, gap - 10, 12, 5);
          ctx.fill();
          ctx.stroke();
          ctx.clip();
          ctx.lineWidth = 0.7;
          ctx.strokeStyle = EDGE;
          ctx.globalAlpha = 0.65;
          for (const inset of [2, 4]) {
            ctx.beginPath();
            ctx.roundRect(inset, -6 + inset, gap - 10 - 2 * inset, 12 - inset * 2, 5);
            ctx.stroke();
          }
          ctx.restore();
        }
      }
      // Ions are tied to local elapsed time. No particle can cross a sheath.
      for (let i = 0; i <= count; i++) {
        const local = t - (wrapped ? i * NODE_DELAY : i / count * BARE_CROSS);
        if (local < 0 || local > 0.77) continue;
        const x = x0 + (x1 - x0) * i / count;
        if (local < 0.32) {
          ctx.save();
          ctx.translate(x, y);
          ctx.fillStyle = current;
          ctx.globalAlpha = Math.sin(local / 0.32 * Math.PI);
          ctx.fillRect(-19, -19, 38, 38);
          ctx.restore();
        }
        for (const side of [-1, 1]) {
          const q = local - (side === 1 ? 0.045 : 0);
          if (q < 0) continue;
          if (q < 0.32) {
            ctx.fillStyle = C.energy;
            circle(ctx, x, y + side * (24 - q / 0.32 * 21), 2.8);
            ctx.fill();
            ctx.lineWidth = 0.9;
            ctx.strokeStyle = EDGE;
            ctx.stroke();
          }
          if (q >= 0.29 && q < 0.71) {
            ctx.fillStyle = K;
            ctx.fillRect(x - 2.5, y + side * (3 + (q - 0.29) / 0.42 * 21) - 2.5, 5, 5);
          }
        }
      }
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(px, y - 24);
      ctx.lineTo(px, y);
      ctx.stroke();
      circle(ctx, px, y, 3.5);
      ctx.fillStyle = t >= at ? color : C.ink;
      ctx.fill();
      if (wrapped) {
        label(ctx, tr("髓鞘", "Myelin"), x0 + gap * 1.5, y + 34, { align: "center", halo: false });
        label(ctx, tr("缺口", "Gap"), x0 + gap * 3, y + 34, { align: "center", halo: false });
      }
    }
    const left = 40;
    const bottom = h - 30;
    const X = (sec: number) => left + (x1 - left) * (sec / TRACE_S);
    const Y = (v: number) => bottom - (v + 90) / 140 * (bottom - top - 36);
    label(ctx, tr("电极处的电压（毫伏）", "Voltage at the probe (mV)"), 14, top + 10, { weight: 600 });
    for (const v of [-70, 0, 40]) {
      const y = Y(v);
      ctx.fillStyle = C.line;
      ctx.fillRect(left, y, x1 - left, 1);
      label(ctx, String(v), left - 5, y, { size: 11, align: "right" });
    }
    for (const at of [BARE, WRAPPED]) {
      if (t < 0) break;
      const wrapped = at === WRAPPED;
      ctx.strokeStyle = wrapped ? C.membrane : C.proton;
      ctx.lineWidth = 2.5;
      ctx.setLineDash(wrapped ? [5, 3] : []);
      ctx.beginPath();
      for (let j = 0; j <= t * 60; j++) ctx.lineTo(X(j / 60), Y(volt(j / 60 - at)));
      ctx.stroke();
      ctx.setLineDash([]);
      if (t >= at) {
        label(ctx, wrapped ? tr("有髓鞘", "Wrapped") : tr("无髓鞘", "Bare"), X(at) + 10, Y(35), { weight: 600, size: 11 });
      }
      ctx.fillStyle = ctx.strokeStyle;
      circle(ctx, X(t), Y(volt(t - at)), 3);
      ctx.fill();
    }
    label(ctx, "0", left, h - 13, { size: 11 });
    label(ctx, tr("动画时间 · 9 秒", "Animation time · 9 s"), x1, h - 13, { align: "right", size: 11 });
    const elapsed = (a: number) => t < a ? "…" : tr(`${a.toFixed(1)} 秒`, `${a.toFixed(1)} s`);
    const text = t < 0 ? tr("按播放，同时刺激两根神经纤维的左端。", "Press Play to stimulate both fibres at the left end.")
      : tr(`到达电极 · 无髓鞘 ${elapsed(BARE)}，有髓鞘 ${elapsed(WRAPPED)}（动画时间）。`,
        `At the probe · bare ${elapsed(BARE)} · wrapped ${elapsed(WRAPPED)} (animation time).`);
    if (text !== last) out.textContent = last = text;
  }

  animate(host, (dt) => {
    if (!play.isPlaying()) return;
    t = Math.min(TRACE_S, t + dt);
    if (t === TRACE_S) play.set(false);
    draw();
  });
  draw();
}

/** The shape of one impulse at a fixed spot, in mV, against seconds of animation since it arrived. */
function volt(tau: number): number {
  if (tau < 0) return -70;
  if (tau < 0.12) return -70 + 110 * smooth(tau / 0.12);
  if (tau < 0.45) return 40 - 120 * smooth((tau - 0.12) / 0.33);
  if (tau < 1.4) return -80 + 10 * smooth((tau - 0.45) / 0.95);
  return -70;
}

function smooth(x: number): number {
  return x * x * (3 - 2 * x);
}
