// The twofold cost of sex. A thousand animals, half female; one female starts
// having daughters on her own, each of whom does the same. Every female has
// the same number of offspring, but a sexual mother's are half sons, while
// all of the clone's are daughters who can have offspring themselves.

import { FONT, NARROW, animate, button, css, lineChart, playButton, readout, row, stage } from "./lib";
import { tr } from "../i18n";

const N = 1000;
const CLONE = "#d9a520";
const FEMALE = "#2f6db5";
const MALE = "#9aa3ad";
const MAX_GEN = 20;

/** 0: sexual female, 1: male, 2: clone. */
type Kind = 0 | 1 | 2;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.5, 420, () => draw(), 1.35);
  const ctl = row(host);
  const play = playButton(ctl);
  button(ctl, tr("↺ 重来", "↺ Restart"), () => reset());
  const out = readout(host);

  let pop: Kind[] = [];
  let gen = 0;
  let hist: number[] = [];
  /** Per-dot time of the last change, for a short highlight. */
  let changed = new Float64Array(N);
  let clock = 0;

  const reset = () => {
    pop = Array.from({ length: N }, (_, i) => (i === 0 ? 2 : i % 2 ? 1 : 0) as Kind);
    gen = 0;
    hist = [1 / N];
    changed = new Float64Array(N).fill(-9);
    changed[0] = 0;
    clock = 0;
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
    for (let i = 0; i < N; i++) if (next[i] !== pop[i]) changed[i] = clock;
    pop = next;
    gen++;
    hist.push(share());
  };
  const share = () => pop.filter((k) => k === 2).length / N;

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.clearRect(0, 0, w, h);
    const cols = narrow ? 34 : 40;
    const rows = Math.ceil(N / cols);
    const area = narrow ? { x: 6, y: 24, w: w - 12, h: h * 0.62 - 24 } : { x: 6, y: 24, w: w * 0.6, h: h - 30 };
    const cell = Math.min(area.w / cols, area.h / rows);
    const ox = area.x + (area.w - cell * cols) / 2;
    for (let i = 0; i < N; i++) {
      const x = ox + (i % cols) * cell + cell / 2;
      const y = area.y + Math.floor(i / cols) * cell + cell / 2;
      const k = pop[i];
      const fresh = clock - changed[i] < 0.5;
      ctx.fillStyle = k === 2 ? CLONE : k === 0 ? FEMALE : MALE;
      ctx.beginPath();
      const r = cell * (fresh ? 0.46 : 0.38);
      if (k === 1) ctx.rect(x - r * 0.85, y - r * 0.85, r * 1.7, r * 1.7);
      else ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.font = `${narrow ? 11 : 12}px ${FONT}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    let lx = area.x + 2;
    const legend: [string, string, boolean][] = [
      [CLONE, narrow ? tr("她和克隆女儿", "her clones") : tr("她和她的克隆女儿", "her and her clone daughters"), true],
      [FEMALE, tr("普通雌性", "ordinary females"), true],
      [MALE, tr("雄性", "males"), false],
    ];
    for (const [c, label, round] of legend) {
      ctx.fillStyle = c;
      ctx.beginPath();
      if (round) ctx.arc(lx + 5, 11, 5, 0, Math.PI * 2);
      else ctx.rect(lx, 6, 10, 10);
      ctx.fill();
      ctx.fillStyle = css("--muted");
      ctx.fillText(label, lx + 14, 11);
      lx += 26 + ctx.measureText(label).width;
    }

    const chart = narrow ? { x: 40, y: h * 0.62 + 30, w: w - 56, h: h * 0.38 - 60 } : { x: w * 0.6 + 56, y: 40, w: w * 0.4 - 70, h: h - 90 };
    lineChart(ctx, chart, [{ data: hist, color: CLONE, width: 2.5 }], {
      xmax: MAX_GEN, ymin: 0, ymax: 1, yTicks: [0, 0.5, 1], yFmt: (v) => `${v * 100}%`,
      yLabel: tr("克隆占全体的比例", "clones, share of everyone"), xLabel: tr("代 →", "generations →"),
    });

    const pct = share() * 100;
    const lost = pct === 0;
    out.innerHTML = lost
      ? tr("这一次，她的后代碰巧一个也没留下来：小数目全看运气，就像第一集的漂变。点“重来”再试一次。", "This time, by bad luck, none of her line survived: small numbers are at the mercy of chance, like the drift of episode 1. Press Restart to try again.")
      : tr(
          `第 <b>${gen}</b> 代 · 她的克隆后代 <b>${Math.round(pct * N / 100)}</b> 只，占全体的 <b>${pct < 1 ? pct.toFixed(1) : Math.round(pct)}%</b>`,
          `Generation <b>${gen}</b> · her clone descendants: <b>${Math.round(pct * N / 100)}</b>, <b>${pct < 1 ? pct.toFixed(1) : Math.round(pct)}%</b> of everyone`,
        );
  }

  let acc = 0;
  animate(host, (dt) => {
    clock += dt;
    if (play.isPlaying() && gen < MAX_GEN && share() > 0) {
      acc += dt;
      if (acc > 0.9) {
        acc = 0;
        step();
      }
    }
    draw();
  });
  reset();
}
