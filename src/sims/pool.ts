// Selection with nobody choosing: a pond with room for a fixed number of
// replicators. Faster copiers leave more copies; copies are sometimes wrong.

import { FONT, animate, css, lineChart, mix, playButton, randn, readout, row, segmented, stage, button } from "./lib";
import { tr } from "../i18n";

const COLS = 24;
const ROWS = 12;
const N = COLS * ROWS;
const MAX_RATE = 30;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.66, 620, () => draw(), 1.15);
  const ctl = row(host);
  const play = playButton(ctl);
  let speed = 4;
  segmented(ctl, "", [
    { label: "1×", value: 1 },
    { label: "4×", value: 4 },
    { label: "16×", value: 16 },
  ], 4, (v) => (speed = v));
  let mutate = true;
  segmented(ctl, tr("抄写", "Copying"), [
    { label: tr("偶尔抄错", "makes mistakes"), value: true },
    { label: tr("永不出错", "never wrong"), value: false },
  ], true, (v) => (mutate = v));
  button(ctl, tr("↺ 重来", "↺ Restart"), () => reset());
  const out = readout(host);

  let rates = new Float64Array(N);
  let born = new Float64Array(N);
  let history: number[] = [];
  let events = 0;
  let clock = 0;
  const reset = () => {
    rates = new Float64Array(N).fill(1);
    born = new Float64Array(N).fill(-9);
    history = [1];
    events = 0;
    draw();
  };

  const event = () => {
    // Fitness-proportional parent by rejection sampling, random death.
    let max = 0;
    for (let i = 0; i < N; i++) if (rates[i] > max) max = rates[i];
    let p = 0;
    do p = Math.floor(Math.random() * N);
    while (Math.random() * max > rates[p]);
    const dead = Math.floor(Math.random() * N);
    let r = rates[p];
    if (mutate && Math.random() < 0.05) r *= Math.exp(-0.03 + 0.08 * randn());
    rates[dead] = Math.max(0.2, Math.min(MAX_RATE, r));
    born[dead] = clock;
    events++;
    if (events % N === 0) {
      let m = 0;
      for (let i = 0; i < N; i++) m += rates[i];
      history.push(m / N);
      if (history.length > 400) history.shift();
    }
  };

  function color(r: number): string {
    const t = Math.log(r) / Math.log(MAX_RATE);
    if (t <= 0) return mix("#b9c2cc", "#8a97a6", Math.min(1, -t * 2));
    return t < 0.5 ? mix("#b9c2cc", "#e8a317", t * 2) : mix("#e8a317", "#c2410c", (t - 0.5) * 2);
  }

  function draw() {
    const { ctx, w, h } = s;
    ctx.clearRect(0, 0, w, h);
    const chartH = 120;
    const cell = Math.min(w / COLS, (h - chartH - 24) / ROWS);
    const gx = (w - cell * COLS) / 2;
    for (let i = 0; i < N; i++) {
      const cx = gx + (i % COLS) * cell + cell / 2;
      const cy = Math.floor(i / COLS) * cell + cell / 2;
      const age = clock - born[i];
      const rad = cell * 0.36 * (age < 0.25 ? 0.6 + age * 1.6 : 1);
      ctx.fillStyle = color(rates[i]);
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();
      if (age < 0.4) {
        ctx.strokeStyle = `rgba(194,65,12,${0.8 * (1 - age / 0.4)})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    const top = ROWS * cell + 24;
    const ymax = Math.max(2, Math.ceil(Math.max(...history)));
    lineChart(ctx, { x: 40, y: top, w: w - 56, h: chartH - 22 }, [{ data: history, color: css("--accent") }], {
      xmax: 400,
      ymin: 0,
      ymax,
      yTicks: [1, ymax],
      yFmt: (v) => `${v}×`,
      xLabel: tr("代 →", "generations →"),
      yLabel: tr("平均复制速度", "average copying speed"),
    });
    ctx.font = `11px ${FONT}`;
    ctx.fillStyle = css("--muted");
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    let best = 0;
    for (let i = 0; i < N; i++) best = Math.max(best, rates[i]);
    const gen = Math.floor(events / N);
    const mean = history[history.length - 1].toFixed(2);
    out.innerHTML = tr(
      `第 <b>${gen}</b> 代 · 平均复制速度是开始时的 <b>${mean}</b> 倍 · 最快的一个 <b>${best.toFixed(1)}</b> 倍`,
      `Generation <b>${gen}</b> · average copying speed <b>${mean}×</b> the start · fastest <b>${best.toFixed(1)}×</b>`,
    );
  }

  animate(host, (dt) => {
    clock += dt;
    if (play.isPlaying()) {
      const n = Math.round((N / 30) * speed);
      for (let k = 0; k < n; k++) event();
    }
    draw();
  });
  reset();
}
