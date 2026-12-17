// No foresight: a population climbing a fitness landscape by small random
// steps. It climbs whichever hill it starts on and cannot cross the valley.

import { FONT, NARROW, animate, css, randn, readout, row, segmented, stage, button } from "./lib";
import { tr } from "../i18n";

const POP = 60;

/** Two hills: a lower one on the left, a higher one on the right, and a deep valley between. */
function fitness(x: number): number {
  return 0.05 + 0.55 * Math.exp(-((x - 0.24) ** 2) / 0.007) + 0.95 * Math.exp(-((x - 0.74) ** 2) / 0.012);
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.46, 360, () => draw(), 0.75);
  const ctl = row(host);
  let stepSize = 0.012;
  segmented(ctl, tr("每次变异的步子", "Size of each change"), [
    { label: tr("小步", "small"), value: 0.012 },
    { label: tr("大步", "large"), value: 0.05 },
    { label: tr("乱跳", "wild jumps"), value: 0.25 },
  ], stepSize, (v) => (stepSize = v));
  button(ctl, tr("↺ 从左边重新开始", "↺ Start again on the left"), () => start(0.08));
  const out = readout(host);
  out.innerHTML = tr("点击曲线上任意位置，把种群放在那里。", "Click anywhere on the curve to drop the population there.");

  const pad = 24;
  let xs: number[] = [];
  let gen = 0;
  const start = (x: number) => {
    xs = Array.from({ length: POP }, () => Math.max(0, Math.min(1, x + randn() * 0.01)));
    gen = 0;
  };
  start(0.08);

  s.canvas.addEventListener("click", (e) => {
    const r = s.canvas.getBoundingClientRect();
    const x = (e.clientX - r.left - pad) / (s.w - 2 * pad);
    if (x >= 0 && x <= 1) start(x);
  });
  s.canvas.style.cursor = "crosshair";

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

  function draw() {
    const { ctx, w, h } = s;
    ctx.clearRect(0, 0, w, h);
    const X = (x: number) => pad + x * (w - 2 * pad);
    const Y = (f: number) => h - 28 - (f / 1.05) * (h - 60);
    ctx.beginPath();
    for (let i = 0; i <= 200; i++) {
      const x = i / 200;
      if (i === 0) ctx.moveTo(X(x), Y(fitness(x)));
      else ctx.lineTo(X(x), Y(fitness(x)));
    }
    ctx.lineTo(X(1), h - 28);
    ctx.lineTo(X(0), h - 28);
    ctx.closePath();
    ctx.fillStyle = css("--hill");
    ctx.fill();
    ctx.strokeStyle = css("--green");
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.font = `12px ${FONT}`;
    ctx.fillStyle = css("--muted");
    ctx.textAlign = "center";
    ctx.fillText(tr("眼前的小山", "the hill you are on"), X(0.24), Y(0.6) - 12);
    ctx.fillText(tr("远处更高的山", "a higher hill, far off"), X(0.74), Y(1.0) - 12);
    // On narrow screens the valley label goes on two lines so it fits between the hills.
    const [valley, worse] = [tr("山谷：", "valley:"), tr("中间状态都更差", "worse in between")];
    if (w < NARROW) {
      ctx.fillText(valley, X(0.47), Y(0.3) - 14);
      ctx.fillText(worse, X(0.47), Y(0.3));
    } else ctx.fillText(`${valley}${tr("", " ")}${worse}`, X(0.49), Y(0.3));
    ctx.textAlign = "left";
    ctx.fillText(tr("↑ 能留下多少后代", "↑ offspring left behind"), 4, 14);
    ctx.textAlign = "right";
    ctx.fillText(tr("各种可能的设计 →", "possible designs →"), w - 4, h - 8);
    ctx.fillStyle = css("--accent");
    for (const x of xs) {
      ctx.beginPath();
      ctx.arc(X(x), Y(fitness(x)) - 4, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    const right = xs.filter((x) => x > 0.5).length;
    if (gen > 0)
      out.innerHTML = tr(
        `第 <b>${gen}</b> 代 · 在左边小山上 <b>${POP - right}</b> 个，在右边高山上 <b>${right}</b> 个`,
        `Generation <b>${gen}</b> · <b>${POP - right}</b> on the left hill, <b>${right}</b> on the higher right hill`,
      );
  }

  let acc = 0;
  animate(host, (dt) => {
    acc += dt;
    while (acc > 0.06) {
      acc -= 0.06;
      generation();
    }
    draw();
  });
  draw();
}
