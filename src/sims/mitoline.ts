// Selfish mitochondria in a population of cells, with offspring taking their
// mitochondria from both parents or from one. Each cell shows its ten
// mitochondria (green: ordinary, red: selfish); a cell's colour fades as the
// selfish ones make it sick.

import { FONT, NARROW, animate, button, css, lineChart, playButton, readout, row, segmented, stage } from "./lib";
import { tr } from "../i18n";
import { CELLS, Mode, MitoWorld, PER_CELL, fitness, makeMitoWorld, meanFitness, mitoGeneration, totalSelfish } from "./mitoline-model";
import { COL, capsulePath } from "./cell-kit";

const GREEN = "#3d8b5a";
const RED = "#c2562b";
const COLS = 6;
const HIST = 120;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.56, 460, () => draw(), 1.3);
  const ctl = row(host);
  const play = playButton(ctl);
  let mode: Mode = "both";
  segmented(ctl, "", [
    { label: tr("从父母双方各得一半", "Half from each parent"), value: "both" as Mode },
    { label: tr("只从母亲那里得", "All from the mother"), value: "one" as Mode },
  ], mode, (v) => {
    mode = v;
    reset();
  });
  button(ctl, tr("↺ 重来", "↺ Restart"), () => reset());
  const out = readout(host);

  let w: MitoWorld = makeMitoWorld(mode);
  let selfishHist: number[] = [];
  let healthHist: number[] = [];
  /** Time since the last generation, for the fade-in of new cells. */
  let since = 9;
  const reset = () => {
    w = makeMitoWorld(mode);
    selfishHist = [totalSelfish(w)];
    healthHist = [meanFitness(w)];
    since = 9;
    draw();
  };

  function draw() {
    const { ctx, w: W, h: H } = s;
    const narrow = W < NARROW;
    ctx.clearRect(0, 0, W, H);
    const grid = narrow ? { x: 0, y: 0, w: W, h: W * 0.9 } : { x: 0, y: 0, w: H * 1.05, h: H };
    const cw = grid.w / COLS;
    const ch = grid.h / Math.ceil(CELLS / COLS);
    const rad = Math.min(cw, ch) * 0.4;
    const appear = Math.min(1, since / 0.35);
    w.cells.forEach((mitos, i) => {
      const cx = grid.x + (i % COLS) * cw + cw / 2;
      const cy = grid.y + Math.floor(i / COLS) * ch + ch / 2;
      const f = fitness(mitos);
      ctx.save();
      ctx.globalAlpha = 0.35 + 0.65 * appear;
      const r = rad * (0.85 + 0.15 * appear);
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = f > 0.7 ? COL.host : f > 0.4 ? "#ece4d6" : "#ddd8cf";
      ctx.fill();
      ctx.strokeStyle = f > 0.4 ? COL.hostEdge : css("--dead");
      ctx.lineWidth = 1.6;
      ctx.stroke();
      // Mitochondria round the inside; with two parents, the halves show where each came from.
      mitos.forEach((m, k) => {
        const a = (k / PER_CELL) * Math.PI * 2 - Math.PI / 2 + Math.PI / PER_CELL;
        const x = cx + Math.cos(a) * r * 0.62;
        const y = cy + Math.sin(a) * r * 0.62;
        capsulePath(ctx, x, y, r * 0.34, r * 0.17, a + Math.PI / 2);
        ctx.fillStyle = m ? RED : GREEN;
        ctx.fill();
      });
      if (w.mode === "both") {
        ctx.strokeStyle = css("--line");
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx, cy - r * 0.85);
        ctx.lineTo(cx, cy + r * 0.85);
        ctx.stroke();
      }
      ctx.restore();
    });

    const chart = narrow ? { x: 34, y: grid.h + 26, w: W - 48, h: H - grid.h - 52 } : { x: grid.w + 46, y: 30, w: W - grid.w - 60, h: H - 70 };
    lineChart(ctx, chart, [
      { data: selfishHist, color: RED },
      { data: healthHist, color: GREEN },
    ], {
      xmax: HIST, ymin: 0, ymax: 1, yTicks: [0, 0.5, 1], yFmt: (v) => `${v * 100}%`, xLabel: tr("代 →", "generations →"),
    });
    ctx.font = `${narrow ? 11 : 12}px ${FONT}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = RED;
    ctx.fillText(tr("自私线粒体占的比例", "share of selfish mitochondria"), chart.x + 4, chart.y - 6);
    ctx.fillStyle = GREEN;
    ctx.fillText(tr("细胞的平均健康", "average cell health"), chart.x + 4, chart.y + 12 + (narrow ? 2 : 4));

    out.innerHTML = tr(
      `第 <b>${w.generation}</b> 代 · 自私的线粒体占 <b>${Math.round(totalSelfish(w) * 100)}%</b> · 细胞的平均健康 <b>${Math.round(meanFitness(w) * 100)}%</b>`,
      `Generation <b>${w.generation}</b> · selfish mitochondria <b>${Math.round(totalSelfish(w) * 100)}%</b> · average cell health <b>${Math.round(meanFitness(w) * 100)}%</b>`,
    );
  }

  let acc = 0;
  animate(host, (dt) => {
    since += dt;
    if (play.isPlaying()) {
      acc += dt;
      if (acc > 0.55) {
        acc = 0;
        mitoGeneration(w);
        selfishHist.push(totalSelfish(w));
        healthHist.push(meanFitness(w));
        if (selfishHist.length > HIST) {
          selfishHist.shift();
          healthHist.shift();
        }
        since = 0;
      }
    }
    draw();
  });
  reset();
}
