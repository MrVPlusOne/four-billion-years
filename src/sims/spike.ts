// A nerve impulse travelling along two equally thin fibres, one bare and one
// wrapped in myelin. Along the bare fibre each patch of membrane opens its
// sodium channels in turn, so the flip creeps along; along the wrapped one,
// ions can only cross at the gaps, and the signal jumps from gap to gap.
// Gold dots: sodium rushing in; purple squares: potassium flowing out. A trace
// underneath records the voltage at one point on each fibre.

import { C, animate, button, circle, label, legend, mix, playButton, readout, row, segmented, stage } from "./lib";
import { bloom, fill, grain, line, plate } from "./illustration";
import { tr } from "../i18n";

/** Seconds of animation for the bare fibre's signal to cross the whole width. */
const BARE_CROSS = 7;
/** Seconds of animation the signal spends at each gap of the wrapped fibre. */
const NODE_DELAY = 0.16;
const TRACE_S = 9;
/** Real seconds per second of the model above: slow enough to watch the gaps fire one by one. */
const SLOW = 2.5;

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
  let clock = -1;
  let last = "";
  const play = playButton(ctl, false, (on) => {
    if (on && (clock < 0 || clock >= TRACE_S * SLOW)) clock = 0;
  });
  button(ctl, tr("重新刺激", "Stimulate again"), () => { clock = 0; stepped = false; play.set(true); draw(); });
  // One press moves time on by one jump of the wrapped fibre, so the gaps can
  // be followed one at a time against the bare fibre's creep.
  let goal = -1, stepped = false;
  button(ctl, tr("走一跳", "One jump"), () => {
    play.set(false);
    if (clock < 0 || clock >= TRACE_S * SLOW) clock = 0;
    // Snap to whole jumps, so presses after Play still land on a gap.
    const d = NODE_DELAY * SLOW;
    goal = Math.min(TRACE_S * SLOW, (Math.floor(clock / d + 1e-6) + 1) * d);
    stepped = true;
    draw();
  });
  // Stimulating one fibre on its own lets the eye follow it.
  let lanes: "both" | "bare" | "wrapped" = "both";
  segmented(ctl, tr("刺激", "Stimulate"), [
    { label: tr("两根", "both"), value: "both" as const },
    { label: tr("只刺激裸露的", "bare only"), value: "bare" as const },
    { label: tr("只刺激包着的", "wrapped only"), value: "wrapped" as const },
  ], lanes, (v) => { lanes = v; clock = 0; stepped = false; goal = -1; play.set(true); draw(); });
  const fired = (wrapped: boolean) => lanes === "both" || lanes === (wrapped ? "wrapped" : "bare");
  const out = readout(host);
  // Print the folds once. The open space between successive wraps still
  // lines up with the channels in the membrane below them.
  const myelin = plate(84, 16, c => {
    const wrap = new Path2D("M2 8Q2 2 10 2Q45 1 75 2Q82 2 82 8Q82 14 75 14Q39 15 10 14Q2 14 2 8Z");
    fill(c, wrap, SHEATH);
    c.save();
    c.clip(wrap);
    bloom(c, 30, 4, 25, 9, C.paper, 0.69, 11);
    bloom(c, 74, 11, 30, 9, C.energy, 0.48, 2);
    grain(c, wrap, 0.32);
    c.restore();
    line(c, wrap, EDGE, 1.7);
    line(c, "M7 12Q2 5 12 5Q42 4 73 5Q84 8 74 11L12 11Q8 11 10 8L74 8", EDGE, 0.88);
  });
  const current = plate(38, 38, c => {
    bloom(c, 19, 19, 14, 13, C.energy, 0.32, 42);
    bloom(c, 19, 19, 6, 10, C.energy, 0.39, 7);
  });
  const ions = [
    { color: C.energy, label: tr("钠离子进入", "Sodium in") },
    { color: K, label: tr("钾离子流出", "Potassium out"), shape: "square" as const },
  ];

  function draw() {
    const { ctx, w, h } = s;
    const now = clock < 0 ? -1 : clock / SLOW;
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
      const t = fired(wrapped) ? now : -1;
      const y = wrapped ? top * 0.736 : top * 0.338;
      const color = wrapped ? C.membrane : C.proton;
      const at = wrapped ? WRAPPED : BARE;
      const title = wrapped ? tr("包着的", "Wrapped") : tr("裸露的", "Bare");
      label(ctx, title, x0, y - 34, { size: 14, weight: 600, halo: false });
      label(ctx, t < at ? tr("电极", "Probe") : tr(`${(at * SLOW).toFixed(1)} 秒`, `${(at * SLOW).toFixed(1)} s`), px, y - 34, { align: "center", weight: 600, halo: false });
      // The current spreads quickly under each wrap. Regeneration only takes
      // place at exposed nodes, which have their own delay.
      for (let x = x0; x < x1; x += 2) {
        const k = (x - x0) / gap;
        const arrival = wrapped ? (Math.floor(k) + (k % 1) * 0.15) * NODE_DELAY : k / INTERVALS * BARE_CROSS;
        ctx.fillStyle = VOLT[Math.round(volt(t - arrival) + 80)];
        ctx.fillRect(x, y - 9, 2.2, 18);
      }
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
          ctx.drawImage(myelin, a - 0.5, b - 8, gap - 9, 16);
        }
      }
      // Ions are tied to local elapsed time. No particle can cross a sheath.
      for (let i = 0; i <= count; i++) {
        const local = t - (wrapped ? i * NODE_DELAY : i / count * BARE_CROSS);
        if (local < 0 || local > 0.77) continue;
        const x = x0 + (x1 - x0) * i / count;
        if (local < 0.32) {
          ctx.save();
          ctx.globalAlpha = Math.sin(local / 0.32 * Math.PI);
          ctx.drawImage(current, x - 19, y - 19, 38, 38);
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
    ctx.fillStyle = C.machine;
    ctx.fillRect(left, Y(40), 1, bottom - Y(40));
    ctx.fillRect(left, bottom, x1 - left, 1);
    for (let i = 0; i <= TRACE_S; i++) ctx.fillRect(X(i), bottom, 1, 3);
    const t = now;
    for (const at of [BARE, WRAPPED]) {
      if (t < 0) break;
      const wrapped = at === WRAPPED;
      if (!fired(wrapped)) continue;
      ctx.strokeStyle = wrapped ? C.membrane : C.proton;
      ctx.lineWidth = 2.5;
      ctx.setLineDash(wrapped ? [5, 3] : []);
      ctx.beginPath();
      for (let j = 0; j <= t * 60; j++) ctx.lineTo(X(j / 60), Y(volt(j / 60 - at)));
      ctx.stroke();
      ctx.setLineDash([]);
      if (t >= at) {
        label(ctx, wrapped ? tr("包着的", "Wrapped") : tr("裸露的", "Bare"), X(at) + 10, Y(35), { weight: 600, size: 11 });
      }
      ctx.fillStyle = ctx.strokeStyle;
      circle(ctx, X(t), Y(volt(t - at)), 3);
      ctx.fill();
    }
    label(ctx, "0", left, h - 13, { size: 11 });
    label(ctx, tr(`动画时间 · ${TRACE_S * SLOW} 秒`, `Animation time · ${TRACE_S * SLOW} s`), x1, h - 13, { align: "right", size: 11 });
    const elapsed = (a: number) => t < a ? "…" : tr(`${(a * SLOW).toFixed(1)} 秒`, `${(a * SLOW).toFixed(1)} s`);
    const bare = tr(`裸露的 ${elapsed(BARE)}`, `bare ${elapsed(BARE)}`);
    const wrap = tr(`包着的 ${elapsed(WRAPPED)}`, `wrapped ${elapsed(WRAPPED)}`);
    const note = stepped ? tr("每按一次“走一跳”，时间往前走一小段，正好够包着的那根跳过一个缺口；同样的时间里，裸露的那根只往前挪一点点。", "Each press of “One jump” moves time on just enough for the wrapped fibre to jump one gap; in the same time the bare one creeps only a little way.") + " " : "";
    const text = note + (t < 0 ? tr("按播放，同时刺激两根神经纤维的左端；也可以只刺激一根，看清它怎么传。", "Press Play to stimulate both fibres at the left end, or stimulate one at a time to follow it.")
      : tr(`到达电极 · ${lanes === "both" ? `${bare}，${wrap}` : lanes === "bare" ? bare : wrap}（动画时间）。`,
        `At the probe · ${lanes === "both" ? `${bare} · ${wrap}` : lanes === "bare" ? bare : wrap} (animation time).`));
    if (text !== last) out.textContent = last = text;
  }

  animate(host, (dt) => {
    if (!play.isPlaying()) {
      if (clock >= goal) return;
      clock = Math.min(goal, clock + dt);
      draw();
      return;
    }
    stepped = false;
    goal = -1;
    clock = Math.min(TRACE_S * SLOW, clock + dt);
    if (clock === TRACE_S * SLOW) play.set(false);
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
