// Selection with nobody choosing: a pond with room for a fixed number of
// replicators. Faster copiers leave more copies; copies are sometimes wrong.

import { C, animate, circle, label, mix, playButton, randn, readout, row, segmented, stage, button } from "./lib";
import { populationHistory } from "./population-history";
import { tr } from "../i18n";

const COLS = 24;
const ROWS = 12;
const N = COLS * ROWS;
const MAX_RATE = 30;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.72, 560, draw, 0.99);
  const ctl = row(host);
  const play = playButton(ctl);
  button(ctl, "↺", () => reset()).setAttribute("aria-label", tr("重来", "Restart"));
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
  const out = readout(host);

  const rates = new Float64Array(N);
  const inks = new Array<string>(N);
  let carry = 0;
  let lastGen = -1;
  const born = new Float64Array(N);
  let history: number[] = [];
  let events = 0;
  let clock = 0;
  const reset = () => {
    rates.fill(1);
    inks.fill(color(1));
    born.fill(-9);
    lastGen = -1;
    carry = 0;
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
    inks[dead] = rates[dead] === rates[p] && p !== dead ? inks[p] : color(rates[dead]);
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
    if (r <= 1) return mix(C.dead, C.machine, 1 - r);
    const t = Math.log(r) / Math.log(MAX_RATE);
    return t < 0.42 ? mix(C.dead, C.energy, t / 0.42) : mix(C.energy, C.selfish, (t - 0.42) / 0.58);
  }

  function draw() {
    const { ctx, w, h } = s;
    const cell = Math.min((w - 22) / COLS, (h - 164) / ROWS);
    const gx = (w - cell * COLS) / 2;
    const gy = 36;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = C.water;
    ctx.fillRect(0, 0, w, gy + cell * ROWS + 8);
    label(ctx, tr("复制速度", "Copy speed"), 12, 17, { weight: 600, halo: false });
    for (const [i, v] of [1, 4, 30].entries()) {
      const x = w - 163 + i * 54;
      circle(ctx, x, 17, 5);
      ctx.fillStyle = color(v);
      ctx.fill();
      label(ctx, `${v}×`, x + 9, 17, { halo: false });
    }
    let best = 0;
    for (let i = 0; i < N; i++) {
      const cx = gx + ((i % COLS) + 0.5) * cell;
      const cy = gy + (Math.floor(i / COLS) + 0.5) * cell;
      const age = clock - born[i];
      const radius = cell * 0.39 * (1 - 0.25 * Math.max(0, 1 - age / 0.15));
      circle(ctx, cx, cy, radius);
      ctx.fillStyle = inks[i];
      ctx.fill();
      // A second mark for the fastest copies, readable without the hue.
      if (rates[i] >= 4) {
        ctx.fillStyle = C.card;
        circle(ctx, cx, cy, radius * 0.32);
        ctx.fill();
      }
      best = Math.max(best, rates[i]);
    }
    const gen = Math.floor(events / N);
    const ymax = Math.max(2, Math.ceil(Math.max(...history)));
    populationHistory(ctx, { x: 42, y: h - 90, w: w - 60, h: 62 }, history, gen, tr("平均复制速度", "Average copying speed"), C.selfish, ymax);
    if (gen === lastGen) return;
    lastGen = gen;
    const mean = history[history.length - 1].toFixed(2);
    out.innerHTML = tr(
      `第 <b>${gen}</b> 代 · 平均速度是起初的 <b>${mean} 倍</b>，最快 <b>${best.toFixed(1)} 倍</b>。`,
      `Generation <b>${gen}</b> · average <b>${mean}×</b> the starting speed · fastest <b>${best.toFixed(1)}×</b>`,
    );
  }

  animate(host, (dt) => {
    if (!play.isPlaying()) return;
    clock += dt;
    carry += 2 * N * dt * speed;
    while (carry >= 1) {
      event();
      carry--;
    }
    draw();
  });
  reset();
}
