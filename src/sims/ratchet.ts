// Muller's ratchet, side by side: an asexual pond and a sexual pond, same
// size, same mutation rate. Each dot is an individual, darker the more
// damage it carries. The chart tracks the least-damaged individual in each
// pond: in the asexual pond it can only ever get worse, one click at a time.

import { FONT, NARROW, animate, button, css, lineChart, playButton, readout, row, stage } from "./lib";
import { tr } from "../i18n";
import { POND, Pond, load, makePond, pondGeneration } from "./ratchet-model";

const ASEX = "#c2562b";
const SEX = "#2f6db5";
const HIST = 300;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.56, 460, () => draw(), 1.45);
  const ctl = row(host);
  const play = playButton(ctl);
  let fast = false;
  const fastBtn = button(ctl, tr("快进", "Fast"), () => {
    fast = !fast;
    fastBtn.classList.toggle("on", fast);
  });
  button(ctl, tr("↺ 重来", "↺ Restart"), () => reset());
  const out = readout(host);

  let ponds: Pond[] = [];
  let bestHist: number[][] = [];
  /** When the asexual pond last clicked, for a flash. */
  let clickAt = -9;
  let clock = 0;

  const reset = () => {
    ponds = [makePond(false), makePond(true)];
    bestHist = [[0], [0]];
    draw();
  };

  const step = () => {
    const before = ponds[0].clicks;
    for (const p of ponds) pondGeneration(p);
    if (ponds[0].clicks > before) clickAt = clock;
    ponds.forEach((p, i) => {
      bestHist[i].push(p.best);
      if (bestHist[i].length > HIST) bestHist[i].shift();
    });
  };

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.clearRect(0, 0, w, h);
    const fs = narrow ? 11.5 : 13;
    const pondH = narrow ? h * 0.3 : h * 0.5;
    const pondW = narrow ? w : w / 2;
    const titles = [tr("无性的池塘：孩子是一个亲本的复印件", "Asexual pond: each child copies one parent"), tr("有性的池塘：孩子的每一段来自两个亲本之一", "Sexual pond: each stretch from one of two parents")];
    const maxLoad = Math.max(8, ...ponds.flatMap((p) => p.genomes.map(load)));
    ponds.forEach((p, k) => {
      const ox = narrow ? 0 : k * pondW;
      const oy = narrow ? k * (pondH + 6) : 0;
      ctx.fillStyle = css("--water");
      ctx.beginPath();
      ctx.roundRect(ox + 4, oy + 4, pondW - 8, pondH - 8, 12);
      ctx.fill();
      ctx.font = `600 ${fs}px ${FONT}`;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = k ? SEX : ASEX;
      ctx.fillText(titles[k], ox + 14, oy + 12);
      // Individuals sorted from least to most damaged, so the cleanest sit top-left.
      const loads = p.genomes.map(load).sort((a, b) => a - b);
      const cols = 16;
      const cell = Math.min((pondW - 28) / cols, (pondH - 44) / Math.ceil(POND / cols));
      loads.forEach((l, i) => {
        const x = ox + 14 + (i % cols) * cell + cell / 2;
        const y = oy + 34 + Math.floor(i / cols) * cell + cell / 2;
        ctx.fillStyle = shade(l / maxLoad);
        ctx.beginPath();
        ctx.arc(x, y, cell * 0.38, 0, Math.PI * 2);
        ctx.fill();
        if (narrow ? cell > 15 : cell > 17) {
          ctx.fillStyle = l / maxLoad > 0.45 ? "#fff" : css("--ink-soft");
          ctx.font = `${Math.round(cell * 0.4)}px ${FONT}`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(String(l), x, y + 0.5);
        }
      });
      if (k === 0 && clock - clickAt < 0.8) {
        ctx.strokeStyle = `rgba(194,86,43,${1 - (clock - clickAt) / 0.8})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(ox + 4, oy + 4, pondW - 8, pondH - 8, 12);
        ctx.stroke();
      }
    });
    const chartTop = narrow ? 2 * pondH + 40 : pondH + 34;
    const chart = { x: 40, y: chartTop, w: w - 56, h: h - chartTop - 30 };
    const ymax = 2 * Math.ceil((Math.max(6, ...bestHist.flat()) + 1) / 2);
    lineChart(ctx, chart, [
      { data: bestHist[0], color: ASEX, width: 2.5 },
      { data: bestHist[1], color: SEX, width: 2.5 },
    ], { xmax: HIST, ymin: 0, ymax, yTicks: [0, ymax / 2, ymax], xLabel: tr("代 →", "generations →"), yLabel: tr("池里最干净的那个，带着几处损伤", "damage carried by the cleanest individual") });

    const [a, b] = ponds;
    out.innerHTML = tr(
      `第 <b>${a.generation}</b> 代 · 最干净的个体：无性池塘 <b style="color:${ASEX}">${a.best}</b> 处损伤，有性池塘 <b style="color:${SEX}">${b.best}</b> 处 · 棘轮已经咔哒了 <b>${a.clicks}</b> 下`,
      `Generation <b>${a.generation}</b> · cleanest individual: asexual pond <b style="color:${ASEX}">${a.best}</b> damaged sites, sexual pond <b style="color:${SEX}">${b.best}</b> · the ratchet has clicked <b>${a.clicks}</b> times`,
    );
  }

  let acc = 0;
  animate(host, (dt) => {
    clock += dt;
    if (play.isPlaying()) {
      acc += dt;
      const every = fast ? 0.03 : 0.25;
      while (acc > every) {
        acc -= every;
        step();
      }
    }
    draw();
  });
  reset();
}

/** From fresh green (no damage) through olive to dark brown (a lot). */
function shade(f: number): string {
  const stops = [[90, 170, 110], [190, 170, 70], [150, 80, 40], [70, 40, 30]];
  const x = Math.max(0, Math.min(1, f)) * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(x));
  const t = x - i;
  const c = stops[i].map((v, j) => Math.round(v + (stops[i + 1][j] - v) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}
