// Selection with nobody choosing: a pond with room for a fixed number of
// replicators. Faster copiers leave more copies; copies are sometimes wrong.

import { C, guide, animate, arrow, circle, label, mix, playButton, randn, readout, row, segmented, stage, button } from "./lib";
import { populationHistory } from "./population-history";
import { disc } from "./illustration";
import { pondWater } from "./pond-art";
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
  ctl.style.columnGap = "9px";
  let trace: { parent: number; copy: number; sourceRate: number } | null = null;
  const play = playButton(ctl, true, (on) => { if (on) trace = null; });
  button(ctl, tr("抄一次", "Copy one"), () => {
    play.set(false);
    event(true);
    draw();
  });
  button(ctl, tr("重来", "Restart"), () => reset());
  let speed = 4;
  segmented(ctl, "", [
    { label: "1×", value: 1 },
    { label: "4×", value: 4 },
    { label: "16×", value: 16 },
  ], 4, (v) => (speed = v));
  let mutate = true;
  const errors = segmented(ctl, "", [
    { label: tr("偶尔抄错", "can err"), value: true },
    { label: tr("永不出错", "never wrong"), value: false },
  ], true, (v) => {
    if (v === mutate) return;
    mutate = v;
    // Compare both rules from the same starting speeds.
    reset();
  });
  const out = readout(host);

  const rates = new Float64Array(N);
  // Only the print palette is quantized. The simulation keeps continuous rates.
  const swatches = Array.from({ length: 49 }, (_, i) => disc(color(i < 8 ? 0.2 + i / 10 : MAX_RATE ** ((i - 8) / 40))));
  const legendInks = [1, 4, 30].map(v => ({ v, stamp: disc(color(v)) }));
  const water = pondWater();
  const inks = new Uint8Array(N);
  let carry = 0;
  let lastGen = -1;
  const born = new Float64Array(N);
  let history: number[] = [];
  let events = 0;
  let clock = 0;
  const reset = () => {
    rates.fill(1);
    inks.fill(8);
    trace = null;
    born.fill(-9);
    lastGen = -1;
    carry = 0;
    history = [1];
    events = 0;
    draw();
  };

  const event = (showCopy = false, random = Math.random) => {
    // Fitness-proportional parent by rejection sampling, random death.
    let max = 0;
    for (let i = 0; i < N; i++) if (rates[i] > max) max = rates[i];
    let p = 0;
    do p = Math.floor(random() * N);
    while (random() * max > rates[p]);
    const dead = Math.floor(random() * N);
    let r = rates[p];
    if (showCopy) trace = { parent: p, copy: dead, sourceRate: r };
    if (mutate && random() < 0.05) r *= Math.exp(-0.03 + 0.08 * randn(random));
    rates[dead] = Math.max(0.2, Math.min(MAX_RATE, r));
    r = rates[dead];
    inks[dead] = Math.round(r < 1 ? (r - 0.2) * 10 : 8 + 40 * Math.log(r) / Math.log(MAX_RATE));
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
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(water, 0, 0, w, gy + cell * ROWS + 8);
    label(ctx, tr("复制速度", "Copy speed"), 12, 17, { weight: 600, halo: false });
    for (const [i, { v, stamp }] of legendInks.entries()) {
      const x = w - 163 + i * 54;
      ctx.drawImage(stamp, x - 5.5, 11.5, 11, 11);
      if (v >= 4) {
        ctx.fillStyle = C.card;
        circle(ctx, x, 17, 1.6);
        ctx.fill();
      }
      label(ctx, `${v}×`, x + 9, 17, { halo: false });
    }
    let best = 0;
    for (let i = 0; i < N; i++) {
      const cx = gx + ((i % COLS) + 0.5) * cell;
      const cy = gy + (Math.floor(i / COLS) + 0.5) * cell;
      const age = clock - born[i];
      const radius = cell * 0.39 * (1 - 0.25 * Math.max(0, 1 - age / 0.15));
      ctx.drawImage(swatches[inks[i]], cx - 1.06 * radius, cy - 1.06 * radius, 2.12 * radius, 2.12 * radius);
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
    if (trace) {
      const { parent, copy, sourceRate } = trace;
      const x1 = gx + (parent % COLS + 0.5) * cell;
      const y1 = gy + (Math.floor(parent / COLS) + 0.5) * cell;
      const x2 = gx + (copy % COLS + 0.5) * cell;
      const y2 = gy + (Math.floor(copy / COLS) + 0.5) * cell;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const d = Math.hypot(dx, dy);
      if (d > 1.5 * cell) {
        const gap = cell * 0.52 / d;
        ctx.lineWidth = 5;
        ctx.strokeStyle = C.card;
        ctx.beginPath();
        ctx.moveTo(x1 + dx * gap, y1 + dy * gap);
        ctx.lineTo(x2 - dx * gap, y2 - dy * gap);
        ctx.stroke();
        arrow(ctx, x1 + dx * gap, y1 + dy * gap, x2 - dx * gap, y2 - dy * gap, C.ink, 2);
      }
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 2;
      circle(ctx, x2, y2, cell * 0.47);
      ctx.stroke();
      lastGen = -1;
      out.innerHTML = tr(
        `原来 <b>${sourceRate.toFixed(2)} 倍</b> → 圈出的新拷贝 <b>${rates[copy].toFixed(2)} 倍</b>。`,
        `Parent <b>${sourceRate.toFixed(2)}×</b> → circled copy <b>${rates[copy].toFixed(2)}×</b>`,
      );
      return;
    }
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
  guide(el, (step, tick, previous, random) => {
    if (previous < 0) {
      play.set(false);
      errors.set(step === 0);
      reset();
      clock = 0;
    }
    const target = tick * (N / 4);
    while (events < target) {
      clock = events / (8 * N);
      event(false, random);
    }
    draw();
  });
}
