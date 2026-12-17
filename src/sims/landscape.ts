// No foresight: a population climbing a fitness landscape by small random
// steps. It climbs whichever hill it starts on and cannot cross the valley.

import { C, animate, circle, label, mix, playButton, randn, readout, row, segmented, stage, button } from "./lib";
import { tr } from "../i18n";

const POP = 60;

/** Two hills: a lower one on the left, a higher one on the right, and a deep valley between. */
function fitness(x: number): number {
  return 0.05 + 0.55 * Math.exp(-((x - 0.24) ** 2) / 0.007) + 0.95 * Math.exp(-((x - 0.74) ** 2) / 0.012);
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.51, 390, draw, 0.88);
  const ctl = row(host);
  const play = playButton(ctl, true);
  button(ctl, tr("↺ 从左边开始", "↺ Start on left"), () => start(0.08));
  let stepSize = 0.012;
  segmented(ctl, tr("步子", "Changes"), [
    { label: tr("小步", "small"), value: 0.012 },
    { label: tr("大步", "large"), value: 0.05 },
    { label: tr("乱跳", "wild jumps"), value: 0.25 },
  ], stepSize, (v) => (stepSize = v));
  const out = readout(host);
  out.innerHTML = tr("点击曲线上任意位置，把种群放在那里。", "Click anywhere on the curve to drop the population there.");

  const pad = 18;
  let cursor = 0.08;
  let xs: number[] = [];
  let gen = 0;
  const start = (x: number) => {
    xs = Array.from({ length: POP }, () => Math.max(0, Math.min(1, x + randn() * 0.01)));
    gen = 0;
    cursor = x;
    draw();
  };

  s.canvas.addEventListener("click", (e) => {
    const r = s.canvas.getBoundingClientRect();
    const x = (e.clientX - r.left - pad) / (s.w - 2 * pad);
    if (x >= 0 && x <= 1) start(x);
  });
  s.canvas.style.cursor = "crosshair";
  s.canvas.tabIndex = 0;
  s.canvas.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    start(Math.max(0, Math.min(1, cursor + (e.key === "ArrowRight" ? 0.05 : -0.05))));
  });

  const generation = () => {
    // Tournament selection of two, then a small random change.
    const next: number[] = [];
    for (let i = 0; i < POP; i++) {
      const a = xs[Math.floor(Math.random() * POP)];
      const b = xs[Math.floor(Math.random() * POP)];
      const p = fitness(a) >= fitness(b) ? a : b;
      next.push(Math.max(0, Math.min(1, p + randn() * stepSize)));
    }
    xs = next;
    gen++;
  };

  const shades = [0.25, 0.21, 0.16, 0.11, 0.06].map((v) => mix(C.card, C.ok, v));
  const curve = Array.from({ length: 201 }, (_, i) => fitness(i / 200));
  function draw() {
    const { ctx, w, h } = s;
    ctx.clearRect(0, 0, w, h);
    const X = (x: number) => pad + x * (w - 2 * pad);
    const Y = (f: number) => h - 36 - f * (h - 110);
    const base = Y(0);
    ctx.lineJoin = "round";
    shades.forEach((fill, j) => {
      ctx.beginPath();
      for (let i = 0; i < curve.length; i++) {
        const y = Y(curve[i] * (1 - j * 0.18));
        if (!i) ctx.moveTo(X(0), y);
        else ctx.lineTo(X(i / 200), y);
      }
      ctx.strokeStyle = j ? C.card : C.ok;
      ctx.lineWidth = j ? 1.5 : 2.5;
      ctx.stroke();
      ctx.lineTo(X(1), base);
      ctx.lineTo(X(0), base);
      ctx.fillStyle = fill;
      ctx.fill();
    });
    let right = 0;
    for (let i = 0; i < POP; i++) {
      const x = xs[i];
      if (x > 0.5) right++;
      // Stagger the markers vertically without moving their trait on the x-axis.
      circle(ctx, X(x), Y(fitness(x)) - 4 - (i % 5) * 3.5, 3);
      ctx.fillStyle = C.selfish;
      ctx.fill();
      ctx.strokeStyle = C.card;
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
    label(ctx, tr("↑ 后代数量", "↑ Offspring"), 12, 17, { halo: false });
    label(ctx, tr("各种可能的设计 →", "Possible designs →"), w - 12, h - 17, { align: "right", halo: false });
    const centre = { align: "center", weight: 600, size: 14, halo: false } as const;
    label(ctx, tr(`低山 · ${POP - right}`, `Lower · ${POP - right}`), X(0.24), Y(0.6) - 38, centre);
    label(ctx, tr(`高山 · ${right}`, `Higher · ${right}`), X(0.74), Y(1) - 38, centre);
    label(ctx, tr("山谷", "Valley"), X(0.47), Y(0.24), { align: "center", halo: C.card });
    out.innerHTML = tr(
      `第 <b>${gen}</b> 代 · 左边低山 <b>${POP - right}</b> 个，右边高山 <b>${right}</b> 个。`,
      `Generation <b>${gen}</b> · <b>${POP - right}</b> on the left hill and <b>${right}</b> on the higher right hill.`,
    );
  }

  let acc = 0;
  animate(host, (dt) => {
    if (!play.isPlaying()) return;
    acc += dt;
    if (acc < 0.15) return;
    acc -= 0.15;
    generation();
    draw();
  });
  start(0.08);
}
