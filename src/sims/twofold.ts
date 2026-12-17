// The twofold cost of sex. A thousand animals, half female; one female starts
// having daughters on her own, each of whom does the same. Every female has
// the same number of offspring, but a sexual mother's are half sons, while
// all of the clone's are daughters who can have offspring themselves.

import { C, NARROW, animate, arrow, button, circle, label, legend, lineChart, mix, playButton, readout, row, stage } from "./lib";
import { tr } from "../i18n";

const N = 1000;
const CLONE = C.energy;
const FEMALE = C.membrane;
const MALE = C.dead;
const MAX_GEN = 20;

/** 0: sexual female, 1: male, 2: clone. */
type Kind = 0 | 1 | 2;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.62, 450, () => draw(), 1.59);
  const ctl = row(host);
  const play = playButton(ctl, false, playing => {
    if (playing && done()) reset();
  });
  button(ctl, tr("下一代", "Next"), () => {
    play.set(false);
    if (done()) reset();
    else step();
  });
  button(ctl, tr("↺ 重来", "↺ Restart"), () => reset());
  const out = readout(host);

  let pop: Kind[] = [];
  let gen = 0;
  let hist: number[] = [];
  let acc = 0;
  const done = () => gen === MAX_GEN || !hist[gen];
  const reset = () => {
    pop = Array.from({ length: N }, (_, i) => (i === 0 ? 2 : i >= N / 2 ? 1 : 0) as Kind);
    gen = 0;
    hist = [1 / N];
    acc = 0;
    draw();
  };

  /** Each newborn has a random female as its mother; clones have clone daughters, the rest half sons. */
  const step = () => {
    const mothers = pop.flatMap((k, i) => (k === 1 ? [] : [i]));
    const males = pop.some((k) => k === 1);
    const next: Kind[] = [];
    while (next.length < N) {
      const m = pop[mothers[Math.floor(Math.random() * mothers.length)]];
      if (m === 2) next.push(2);
      else if (males) next.push(Math.random() < 0.5 ? 0 : 1);
    }
    // Sort so the clones fill the grid from the top: the block that grows is easy to see.
    next.sort((a, b) => (b === 2 ? 1 : 0) - (a === 2 ? 1 : 0) || a - b);
    pop = next;
    gen++;
    hist.push(next.filter(k => k === 2).length / N);
    acc = 0;
    if (done()) play.set(false);
    draw();
  };
  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.fillStyle = C.paper; ctx.fillRect(0, 0, w, h);
    const clones = Math.round(hist[gen] * N), females = pop.filter(k => k === 0).length;
    const width = narrow ? w : w * 0.6;
    // The grid shows the draw. Above it show the expectation for two births,
    // so the reader can see where the doubling advantage comes from.
    label(ctx, tr("每生两个孩子，平均来看", "On average, per two births"), width / 2, 17,
      { size: 13, weight: 600, align: "center", halo: false });
    for (const [x, color] of [[width * 0.25, CLONE], [width * 0.75, FEMALE]] as const) {
      const dot = (px: number, r: number) => {
        circle(ctx, px, 44, r);
        ctx.fillStyle = color; ctx.fill();
        ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 1; ctx.stroke();
      };
      dot(x - 41, 9);
      arrow(ctx, x - 24, 44, x + 5, 44);
      dot(x + 20, 7);
      if (color === CLONE) dot(x + 41, 7);
      else {
        ctx.fillStyle = MALE; ctx.fillRect(x + 35, 38, 12, 12);
        ctx.strokeStyle = C.inkSoft; ctx.strokeRect(x + 35, 38, 12, 12);
      }
    }
    ctx.strokeStyle = C.line;
    ctx.beginPath(); ctx.moveTo(14, 65); ctx.lineTo(width - 14, 65); ctx.stroke();
    const legendH = legend(ctx, [
      { color: CLONE, label: tr(`克隆 ${clones}`, `Clones ${clones}`) },
      { color: FEMALE, label: tr(`普通雌性 ${females}`, `Females ${females}`) },
      { color: MALE, label: tr(`雄性 ${N - clones - females}`, `Males ${N - clones - females}`), shape: "square" },
    ], 13, 83, w - 26);
    const cols = 40, rows = N / cols;
    const y0 = 86 + legendH;
    const cell = Math.min((width - 28) / cols, ((narrow ? h * 0.66 : h) - y0 - 12) / rows);
    const ox = (width - cell * cols) / 2, oy = narrow ? y0 : (h + y0 - cell * rows) / 2;
    // One filled path per group. These are 1,000 fixed places, redrawn only on a birth cohort.
    for (const kind of [2, 0, 1]) {
      ctx.fillStyle = kind === 2 ? CLONE : kind === 0 ? FEMALE : MALE;
      ctx.beginPath();
      for (let i = 0; i < N; i++) {
        if (pop[i] !== kind) continue;
        const x = ox + (i % cols + 0.5) * cell;
        const y = oy + (Math.floor(i / cols) + 0.5) * cell;
        const r = cell * 0.37;
        if (kind === 1) ctx.rect(x - r * 0.85, y - r * 0.85, r * 1.7, r * 1.7);
        else { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2); }
      }
      ctx.fill();
    }
    if (clones && clones < cols / 2) {
      ctx.beginPath(); ctx.roundRect(ox - 3, oy - 3, cell * clones + 6, cell + 6, 6);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.stroke();
    }
    const chart = narrow ? { x: 46, y: h * 0.66 + 28, w: w - 66, h: h * 0.34 - 64 }
      : { x: width + 46, y: 74, w: w - width - 66, h: h - 124 };
    const x = (i: number) => chart.x + chart.w * i / MAX_GEN;
    const y = (i: number) => chart.y + chart.h * (1 - hist[i]);
    ctx.beginPath();
    ctx.moveTo(x(0), chart.y + chart.h);
    hist.forEach((_, i) => ctx.lineTo(x(i), y(i)));
    ctx.lineTo(x(gen), chart.y + chart.h);
    ctx.fillStyle = mix(C.water, CLONE, 0.2); ctx.fill();
    lineChart(ctx, chart, [{ data: hist, color: CLONE, width: 2.5 }], {
      xmax: MAX_GEN, ymin: 0, ymax: 1, yTicks: [0, 0.5, 1], yFmt: v => `${v * 100}%`,
      xLabel: tr("代 →", "generations →"),
    });
    label(ctx, tr("克隆占比", "Clone share"), chart.x, chart.y - 18, { weight: 600, size: 14, halo: false });
    // Keep the generation in the question visible after the run has ended.
    ctx.setLineDash([3, 4]); ctx.strokeStyle = C.machine; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x(10), chart.y); ctx.lineTo(x(10), chart.y + chart.h); ctx.stroke();
    ctx.setLineDash([]);
    label(ctx, gen < 10 ? tr("第 10 代", "Gen 10") : tr(`第 10 代 · ${(hist[10] * 100).toFixed(1)}%`, `Gen 10 · ${(hist[10] * 100).toFixed(1)}%`),
      chart.x + chart.w, chart.y - (chart.w < 195 ? 40 : 18), { align: "right", weight: 600, size: 12, halo: false });
    if (gen > 10) {
      circle(ctx, x(10), y(10), 4);
      ctx.fillStyle = C.paper; ctx.fill(); ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 1.5; ctx.stroke();
    }
    circle(ctx, x(gen), y(gen), 4);
    ctx.fillStyle = CLONE; ctx.fill();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.stroke();
    const pct = hist[gen] * 100;
    const lost = pct === 0;
    out.innerHTML = lost
      ? tr("这一次，她的后代碰巧一个也没留下来：小数目全看运气，就像第一集的漂变。点“重来”再试一次。", "This time, by bad luck, none of her line survived: small numbers are at the mercy of chance, like the drift of episode 1. Press Restart to try again.")
      : tr(
          `第 <b>${gen}</b> 代 · 她这一支 <b>${Math.round(pct * N / 100)}</b> 只，占全体的 <b>${pct < 1 || (pct > 99 && pct < 100) ? pct.toFixed(1) : Math.round(pct)}%</b>`,
          `Generation <b>${gen}</b> · in the clone line: <b>${Math.round(pct * N / 100)}</b>, <b>${pct < 1 || (pct > 99 && pct < 100) ? pct.toFixed(1) : Math.round(pct)}%</b> of everyone`,
        );
  }

  animate(host, dt => {
    if (!play.isPlaying()) return;
    acc += dt;
    if (acc >= 0.9) step();
  });
  reset();
}
