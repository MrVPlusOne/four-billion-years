// Many genes, each nudging height a little, make a bell curve. Each ball is a
// person: at every row of pegs one gene copy sends them a step taller or
// not. With one gene there are only three heights; with many, the familiar
// bell appears. The environment (food, illness) adds a little blur.

import { FONT, NARROW, animate, button, css, randn, readout, row, segmented, stage } from "./lib";
import { tr } from "../i18n";
import { wrap } from "./cell-kit";

const MAX_ROWS = 20;
const BALL = "#2f6db5";
/** Spread (standard deviation) of the genetic part of height, as a share of the board width. */
const SPREAD = 0.15;
const PEG = "#b9b4ad";

interface Ball {
  /** Tall copies so far, and copies passed so far. */
  tall: number;
  done: number;
  /** Rows fallen so far. */
  t: number;
  /** The environment's nudge for this person. */
  noise: number;
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.6, 460, () => draw(), 1.25);
  const ctl = row(host);
  let genes = 1;
  segmented(ctl, tr("影响身高的基因", "Genes that affect height"), [1, 2, 5, 50].map((n) => ({ label: String(n), value: n })), genes, (v) => {
    genes = v;
    reset();
  });
  let env = false;
  segmented(ctl, tr("环境", "Environment"), [
    { label: tr("不算", "off"), value: false },
    { label: tr("也算上", "on"), value: true },
  ], env, (v) => {
    env = v;
    reset();
  });
  const ctl2 = row(host);
  button(ctl2, tr("快进：再来 1000 人", "Fast-forward: 1,000 more people"), () => {
    for (let i = 0; i < 1000; i++) land(finalX(flips(copies()), randn()));
  });
  button(ctl2, tr("↺ 清空", "↺ Clear"), () => reset());
  const out = readout(host);

  let balls: Ball[] = [];
  let bins: number[] = [];
  let people = 0;
  let spawn = 0;
  const BINS = 101;

  const copies = () => genes * 2;
  const flips = (n: number) => {
    let k = 0;
    for (let i = 0; i < n; i++) if (Math.random() < 0.5) k++;
    return k;
  };
  /**
   * Where a share of tall copies sits across the board. Each copy's effect is
   * scaled so the spread of heights stays the same whatever the number of genes.
   */
  const D = (frac: number) => 0.5 + (frac - 0.5) * SPREAD * 2 * Math.sqrt(copies());
  /** Final position 0..1: the genes, plus the environment set to explain about 20% of the differences. */
  const finalX = (tall: number, noise: number) => {
    const x = D(tall / copies());
    return Math.max(0, Math.min(1, env ? x + noise * SPREAD * 0.5 : x));
  };
  const land = (x: number) => {
    bins[Math.round(x * (BINS - 1))]++;
    people++;
  };
  const reset = () => {
    balls = [];
    bins = new Array(BINS).fill(0);
    people = 0;
    draw();
  };

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.clearRect(0, 0, w, h);
    const n = copies();
    const rows = Math.min(n, MAX_ROWS);
    const perRow = n / rows;
    const x0 = 20;
    const x1 = w - 20;
    const top = narrow ? 44 : 30;
    const boardH = Math.min(h * 0.42, rows * 34 + 10);
    const rowH = boardH / rows;
    const X = (frac: number) => x0 + frac * (x1 - x0);
    // Pegs: at row j, the possible positions of a ball so far, centred.
    ctx.fillStyle = PEG;
    for (let j = 0; j < rows; j++) {
      const passed = Math.round(j * perRow);
      const y = top + (j + 0.5) * rowH;
      const step = passed ? 1 / n : 0;
      const count = passed + 1;
      for (let k = 0; k <= passed; k++) {
        const frac = D(0.5 - passed / (2 * n) + k * step);
        if (frac < 0 || frac > 1) continue;
        if (count > 30) ctx.fillRect(X(frac) - 1, y - 1, 2, 2);
        else {
          ctx.beginPath();
          ctx.arc(X(frac), y, Math.max(1.5, Math.min(4, rowH * 0.18)), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.font = `${narrow ? 11 : 12}px ${FONT}`;
    ctx.fillStyle = css("--muted");
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    const rowNote = perRow > 1 ? tr(`（每一排代表 ${perRow} 份拷贝）`, ` (each row stands for ${perRow} copies)`) : "";
    const head = wrap(ctx, tr(`每个人带着 ${n} 份拷贝：每一份随机是“高”版本或“矮”版本${rowNote}`, `Each person carries ${n} copies, each at random a "tall" or "short" version${rowNote}`), w - 16);
    head.forEach((ln, i) => ctx.fillText(ln, 8, 16 + i * 15));
    // Balls on their way down.
    ctx.fillStyle = BALL;
    for (const b of balls) {
      const frac = D((b.tall + (n - b.done) / 2) / n);
      const y = top + Math.min(rows, b.t) * rowH;
      ctx.beginPath();
      ctx.arc(X(frac), y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    // The histogram of heights so far.
    const hy = top + boardH + 20;
    const hh = h - hy - 24;
    // With the environment on, heights are continuous: pool neighbouring bins so the shape reads smoothly.
    const shown = env ? bins.map((_, i) => (i % 3 === 1 ? bins[i - 1] + bins[i] + (bins[i + 1] ?? 0) : 0)) : bins;
    const max = Math.max(1, ...shown);
    // Without the environment only a few heights are possible: draw those bars wider.
    const bw = env ? (3 * (x1 - x0)) / BINS : Math.min(40, (x1 - x0) * (SPREAD / Math.sqrt(n / 4)) * 0.7);
    ctx.fillStyle = BALL;
    shown.forEach((c, i) => {
      if (!c) return;
      const bh = (c / max) * hh;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(X(i / (BINS - 1)) - bw * 0.45, hy + hh - bh, bw * 0.9, bh);
    });
    ctx.globalAlpha = 1;
    ctx.strokeStyle = css("--muted");
    ctx.beginPath();
    ctx.moveTo(x0, hy + hh);
    ctx.lineTo(x1, hy + hh);
    ctx.stroke();
    ctx.fillStyle = css("--muted");
    ctx.textAlign = "left";
    ctx.fillText(tr("← 矮", "← shorter"), x0, hy + hh + 16);
    ctx.textAlign = "right";
    ctx.fillText(tr("高 →", "taller →"), x1, hy + hh + 16);
    out.innerHTML = tr(`已经长成的人：<b>${people}</b>`, `People grown so far: <b>${people}</b>`);
  }

  animate(host, (dt) => {
    const rows = Math.min(copies(), MAX_ROWS);
    const perRow = copies() / rows;
    spawn += dt;
    if (spawn > 0.16) {
      spawn = 0;
      balls.push({ tall: 0, done: 0, t: 0, noise: randn() });
    }
    for (const b of balls) {
      const before = Math.floor(b.t);
      b.t += dt * 9;
      for (let r = before; r < Math.min(rows, Math.floor(b.t)); r++) {
        const k = Math.round((r + 1) * perRow) - Math.round(r * perRow);
        b.tall += flips(k);
        b.done += k;
      }
      if (b.t >= rows + 0.6) land(finalX(b.tall, b.noise));
    }
    balls = balls.filter((b) => b.t < rows + 0.6);
    draw();
  });
  reset();
}
