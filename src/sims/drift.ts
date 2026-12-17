// Drift versus selection: the same starting pond replayed ten times.
// Blue may carry a small copying advantage; the pond may be small or large.

import { binomial, css, lineChart, readout, row, segmented, stage, button, animate } from "./lib";
import { tr } from "../i18n";

const RUNS = 10;
const GENS = 200;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.5, 380, () => draw(), 0.75);
  const ctl = row(host);
  let N = 20;
  let adv = 0;
  segmented(ctl, tr("池子里有", "Pond size"), [
    { label: tr("20 个", "20"), value: 20 },
    { label: tr("200 个", "200"), value: 200 },
    { label: tr("2000 个", "2,000"), value: 2000 },
    { label: tr("20000 个", "20,000"), value: 20000 },
  ], 20, (v) => {
    N = v;
    replay();
  });
  segmented(ctl, tr("蓝色的优势", "Blue's advantage"), [
    { label: tr("没有", "none"), value: 0 },
    { label: "+2%", value: 0.02 },
    { label: "+10%", value: 0.1 },
  ], 0, (v) => {
    adv = v;
    replay();
  });
  button(ctl, tr("↻ 再重播 10 次", "↻ Replay 10 times"), () => replay(), "btn-primary");
  const out = readout(host);

  let runs: number[][] = [];
  let shown = 0;
  const replay = () => {
    runs = [];
    for (let r = 0; r < RUNS; r++) {
      const f = [0.5];
      let p = 0.5;
      for (let g = 0; g < GENS; g++) {
        const q = (p * (1 + adv)) / (p * (1 + adv) + (1 - p));
        p = binomial(N, q) / N;
        f.push(p);
      }
      runs.push(f);
    }
    shown = 0;
  };

  function draw() {
    const { ctx, w, h } = s;
    ctx.clearRect(0, 0, w, h);
    const r = { x: 44, y: 22, w: w - 60, h: h - 50 };
    const k = Math.floor(shown);
    const blue = css("--blue");
    lineChart(ctx, r, runs.map((f) => ({ data: f.slice(0, k + 1), color: blue, width: 1.6, alpha: 0.75 })), {
      xmax: GENS,
      ymin: 0,
      ymax: 1,
      yTicks: [0, 0.5, 1],
      yFmt: (v) => `${Math.round(v * 100)}%`,
      xLabel: tr(`${GENS} 代 →`, `${GENS} generations →`),
      yLabel: tr("蓝色占的比例", "share of blue"),
    });
    if (k >= GENS) {
      const ahead = runs.filter((f) => f[GENS] > 0.5).length;
      const won = runs.filter((f) => f[GENS] === 1).length;
      const lost = runs.filter((f) => f[GENS] === 0).length;
      out.innerHTML = tr(
        `10 次重播里，蓝色最后占上风 <b>${ahead}</b> 次（其中占满整个池子 <b>${won}</b> 次），彻底消失 <b>${lost}</b> 次`,
        `Out of 10 replays, blue ended ahead <b>${ahead}</b> times (taking over the whole pond <b>${won}</b> times) and died out <b>${lost}</b> times`,
      );
    } else out.innerHTML = tr("重播中……", "Replaying…");
  }

  animate(host, (dt) => {
    if (shown < GENS) shown = Math.min(GENS, shown + dt * 220);
    draw();
  });
  replay();
  draw();
}
