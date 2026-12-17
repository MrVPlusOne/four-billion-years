// A germinal centre evolving better antibodies, round by round. Each dot is a
// B cell, coloured by the founder it descends from. Every round the cells
// divide, the daughters' antibody tips may mutate (a white ring), and only
// those that grip the invader's patch well enough win a place (the rest fade
// out). Beside it: the invader's patch as a lock, the best tip so far as a
// key, and how much tighter the average grip has become.

import { FONT, NARROW, animate, button, css, lineChart, playButton, readout, row, segmented, stage } from "./lib";
import { FULL, GRIP, LEN, founders, meanGrip, randomLock, round } from "./germinal-kit";
import type { Cell } from "./germinal-kit";
import { tr } from "../i18n";

const LINES = 10;
const CAP = 50;
const ROUND_S = 1.5;
const MAX_ROUNDS = 60;
const COLORS = ["#d1495b", "#edae49", "#00798c", "#30638e", "#66a182", "#8d6a9f", "#e07a5f", "#3d405b", "#81b29a", "#b5838d"];

interface Dot {
  cell: Cell;
  x: number;
  y: number;
  tx: number;
  ty: number;
  mutated: boolean;
  won: boolean;
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.52, 420, () => draw(), 1.5);
  const ctl = row(host);
  const play = playButton(ctl, false);
  let mu = 0.04;
  segmented(ctl, tr("出错率", "Mutation rate"), [
    { label: tr("关掉", "off"), value: 0 },
    { label: tr("正常", "normal"), value: 0.04 },
    { label: tr("太高", "too high"), value: 0.3 },
  ], mu, (v) => {
    mu = v;
    reset();
  });
  button(ctl, tr("↺ 重来", "↺ Restart"), () => reset());
  const out = readout(host);

  let lock = randomLock();
  let dots: Dot[] = [];
  let rounds = 0;
  let t = 0;
  let g0 = 1;
  let mean: number[] = [];
  let best: number[] = [];

  const placeIn = (): [number, number] => {
    const a = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random()) * 0.92;
    return [Math.cos(a) * r, Math.sin(a) * r];
  };

  function reset() {
    lock = randomLock();
    const cells = founders(lock, LINES, CAP / LINES);
    dots = cells.map((cell) => {
      const [x, y] = placeIn();
      return { cell, x, y, tx: x, ty: y, mutated: false, won: true };
    });
    rounds = 0;
    t = 0;
    g0 = meanGrip(cells);
    mean = [1];
    best = [GRIP ** Math.max(...cells.map((c) => c.fits)) / g0];
  }

  function step() {
    const parents = dots.filter((d) => d.won);
    const kids = round(parents.map((d) => d.cell), lock, mu, CAP);
    dots = kids.map((k) => {
      const p = parents[k.parent];
      // Daughters settle near their mother, staying inside the circle.
      let tx = p.x + (Math.random() - 0.5) * 0.3;
      let ty = p.y + (Math.random() - 0.5) * 0.3;
      const d = Math.hypot(tx, ty);
      if (d > 0.92) {
        tx *= 0.92 / d;
        ty *= 0.92 / d;
      }
      return { cell: k.cell, x: p.x, y: p.y, tx, ty, mutated: k.mutated, won: k.won };
    });
    rounds++;
    const winners = dots.filter((d) => d.won).map((d) => d.cell);
    mean.push(meanGrip(winners) / g0);
    best.push(GRIP ** Math.max(...winners.map((c) => c.fits)) / g0);
  }

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.clearRect(0, 0, w, h);
    const phase = t / ROUND_S;
    // ---- the germinal centre ----
    const R = narrow ? Math.min(w * 0.36, h * 0.2) : Math.min(h * 0.4, w * 0.24);
    const cx = narrow ? w / 2 : R + 18;
    const cy = narrow ? R + 26 : h / 2 + 6;
    ctx.fillStyle = "rgba(233,167,160,0.16)";
    ctx.strokeStyle = css("--cell");
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, R + 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Cells in the middle holding up pieces of the invader.
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + 0.4;
      const px = cx + Math.cos(a) * R * 0.28;
      const py = cy + Math.sin(a) * R * 0.28;
      ctx.strokeStyle = "rgba(122,127,135,0.5)";
      ctx.lineWidth = 2;
      for (let j = 0; j < 6; j++) {
        const b = (j / 6) * Math.PI * 2 + k;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + Math.cos(b) * 13, py + Math.sin(b) * 13);
        ctx.stroke();
      }
      ctx.fillStyle = css("--dead");
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    const split = clamp(phase / 0.3);
    const judge = clamp((phase - 0.35) / 0.35);
    const dotR = narrow ? 4 : 4.5;
    for (const d of dots) {
      const k = ease(split);
      const x = cx + (d.x + (d.tx - d.x) * k) * R;
      const y = cy + (d.y + (d.ty - d.y) * k) * R;
      const fade = d.won ? 1 : 1 - judge;
      if (fade <= 0) continue;
      ctx.globalAlpha = fade;
      ctx.fillStyle = d.won || judge < 0.2 ? COLORS[d.cell.line] : css("--dead");
      ctx.beginPath();
      ctx.arc(x, y, dotR * (d.won ? 1 : 0.6 + 0.4 * fade), 0, Math.PI * 2);
      ctx.fill();
      if (d.mutated && phase < 0.6 && rounds > 0) {
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    ctx.font = `12px ${FONT}`;
    ctx.fillStyle = css("--muted");
    ctx.textAlign = "center";
    ctx.fillText(tr("生发中心（淋巴结里）", "a germinal centre (in a lymph node)"), cx, cy - R - 14);
    // ---- the lock and the best key ----
    const winners = dots.filter((d) => d.won);
    const top = winners.reduce((a, b) => (b.cell.fits > a.cell.fits ? b : a), winners[0]);
    const px0 = narrow ? 14 : cx + R + 40;
    const pw = (narrow ? w - 28 : w - px0 - 14);
    const ly = narrow ? cy + R + 30 : 26;
    const unitW = Math.min(22, pw / (LEN + 6));
    const kx = px0 + 4;
    lockAndKey(ctx, kx, ly, unitW, lock, top.cell.tip, COLORS[top.cell.line]);
    ctx.textAlign = "left";
    ctx.fillStyle = css("--muted");
    ctx.font = `12px ${FONT}`;
    const tx = kx + unitW * LEN + 12;
    const label1 = tr("入侵者表面", "invader");
    const label2 = tr(`最牢的抗体：${top.cell.fits}/${LEN} 处咬合`, `best antibody: ${top.cell.fits}/${LEN} fit`);
    ctx.fillText(label1, tx, ly + 14);
    if (narrow) {
      ctx.fillText(tr(`最牢的抗体`, `best antibody`), tx, ly + 3 * unitW * 0.5 + 24);
      ctx.fillText(`${top.cell.fits}/${LEN}`, tx, ly + 3 * unitW * 0.5 + 40);
    } else ctx.fillText(label2, tx, ly + 3 * unitW * 0.5 + 30);
    // ---- the chart ----
    const chartTop = ly + unitW * 3 + 70;
    const r = { x: px0 + 34, y: chartTop, w: pw - 40, h: h - chartTop - 26 };
    const log = (a: number[]) => a.map((v) => Math.log10(Math.max(1, v)));
    lineChart(ctx, r, [
      { data: log(best), color: css("--muted"), width: 1.2, alpha: 0.8 },
      { data: log(mean), color: css("--accent"), width: 2.2 },
    ], {
      xmax: MAX_ROUNDS,
      ymin: 0,
      ymax: 3.6,
      yTicks: [0, 1, 2, 3],
      yFmt: (v) => `${10 ** v}×`,
      xLabel: tr(`${MAX_ROUNDS} 轮（约一个月）→`, `${MAX_ROUNDS} rounds (about a month) →`),
      yLabel: tr("平均抓得多牢（灰：最牢的）", "average grip (grey: the best)"),
    });
    const g = mean[mean.length - 1];
    const lines = new Set(winners.map((d) => d.cell.line)).size;
    out.innerHTML = tr(
      `第 <b>${rounds}</b> 轮（每轮约半天）· 平均抓得比第一天牢 <b>${fmt(g)}</b> 倍 · 还剩 <b>${lines}</b> 种颜色`,
      `Round <b>${rounds}</b> (about half a day each) · average grip <b>${fmt(g)}</b>× day one · <b>${lines}</b> colours left`,
    );
  }

  reset();
  animate(host, (dt) => {
    if (play.isPlaying() && rounds < MAX_ROUNDS) {
      t += dt;
      if (t >= ROUND_S) {
        t = 0;
        // Settle the last round: losers are gone, survivors keep their places.
        for (const d of dots) {
          d.x = d.tx;
          d.y = d.ty;
        }
        dots = dots.filter((d) => d.won);
        step();
      }
    }
    draw();
  });
  draw();
}

/**
 * The invader's patch as a lock (bumps hanging down) above the antibody tip
 * (bumps standing up), placed where a perfect key would sit flush. A fitting
 * position closes exactly (green mark); a tooth that is too short leaves a
 * gap; one that is too tall would clash (red).
 */
function lockAndKey(ctx: CanvasRenderingContext2D, x: number, y: number, u: number, lock: number[], tip: number[], color: string): void {
  const step = u * 0.5;
  const lockBase = y + 14;
  const keyBase = lockBase + FULL * step;
  ctx.fillStyle = css("--dead");
  ctx.fillRect(x, y, u * LEN, 14);
  for (let i = 0; i < LEN; i++) ctx.fillRect(x + i * u, lockBase, u, lock[i] * step);
  ctx.fillStyle = color;
  ctx.fillRect(x, keyBase, u * LEN, 14);
  for (let i = 0; i < LEN; i++) {
    const top = keyBase - tip[i] * step;
    const lockBottom = lockBase + lock[i] * step;
    ctx.fillStyle = color;
    ctx.fillRect(x + i * u + 1, Math.max(top, lockBottom), u - 2, keyBase - Math.max(top, lockBottom));
    if (top < lockBottom) {
      ctx.fillStyle = "rgba(220,40,40,0.75)";
      ctx.fillRect(x + i * u + 1, top, u - 2, lockBottom - top);
    }
    if (tip[i] + lock[i] === FULL) {
      ctx.fillStyle = css("--green");
      ctx.fillRect(x + i * u + 3, keyBase + 16, u - 6, 4);
    }
  }
}

function fmt(g: number): string {
  if (g >= 100) return String(Math.round(g / 10) * 10);
  return g >= 10 ? g.toFixed(0) : g.toFixed(1);
}

function clamp(x: number): number {
  return Math.max(0, Math.min(1, x));
}

function ease(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
}

