// An illustrative heterozygote advantage in regions with malaria. Each
// child carries two copies of the haemoglobin gene: ordinary (round red
// cell) or sickle (crescent). Malaria kills some children with two ordinary
// copies; sickle-cell disease kills most with two sickle copies; one of each
// has the highest survival in the model. Survivors become the next generation's parents.

import { C, NARROW, animate, button, circle, label, lineChart, mix, playButton, readout, row, slider, stage } from "./lib";
import { bloom, fill, grain, line, plate } from "./illustration";
import { tr } from "../i18n";

const N = 200;
/** Illustrative mortality for two sickle copies in this model. */
const SICKLE_DEATH = 0.8;
const HIST = 80;
// The outlines need to work at both legend size and six pixels across in
// the cohort. A flat pale dimple leaves an unmistakable ring at either size.
function specimen(curved: boolean) {
  return plate(24, 24, c => {
    const ink = curved ? C.ink : mix(C.selfish, C.ink, 0.44);
    const body = new Path2D(curved
      ? "M21 3C-2 -4 -6 28 21 21C9 17 9 9 21 3Z"
      : "M12 2C25 2 25 22 12 22C-1 22 -1 2 12 2Z");
    fill(c, body, curved ? C.inkSoft : mix(C.selfish, C.paper, 0.21));
    c.save(); c.clip(body);
    bloom(c, 14, 17, 15, 9, curved ? C.ink : C.selfish, 0.69, 7);
    grain(c, body, 0.34); c.restore();
    line(c, body, ink, 1.4);
    if (curved) {
      line(c, "M13 4Q3 8 7 16Q8 19 14 20", C.paper, 0.85);
    } else {
      const centre = new Path2D();
      centre.ellipse(12, 12, 4.8, 4.3, -0.24, 0, Math.PI * 2);
      fill(c, centre, mix(C.paper, C.selfish, 0.13));
      line(c, centre, ink, 0.95);
    }
  });
}
const disc = specimen(false), crescent = specimen(true);

/** Number of sickle copies a child carries: 0, 1 or 2. */
type Kids = Uint8Array;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.6, 440, draw, 1.48);
  const ctl = row(host);
  const play = playButton(ctl);
  button(ctl, tr("下一步", "Step"), () => {
    play.set(false);
    if (phase < 0.45) { deaths(); phase = 0.45; }
    else { nextGeneration(); phase = 0; }
    draw();
  });
  button(ctl, tr("↺ 重来", "↺ Restart"), () => reset());
  let malaria = 0.15;
  slider(ctl, {
    label: tr("疟疾", "Malaria"),
    min: 0,
    max: 0.3,
    step: 0.01,
    value: malaria,
    fmt: (v) => `${Math.round(v * 100)}%`,
    onInput: (v) => { malaria = v; draw(); },
  });
  const out = readout(host);

  let kids: Kids = new Uint8Array(N);
  let dead = new Uint8Array(N);
  let hist: number[] = [];
  let gen = 0;
  /** Seconds into the current generation: births, then deaths, then the next. */
  let phase = 0;

  const reset = () => {
    kids = births(0.03);
    dead = new Uint8Array(N);
    hist = [share(kids)];
    gen = 0;
    phase = 0;
    draw();
  };
  const share = (k: Kids) => k.reduce((a, b) => a + b, 0) / (2 * N);

  /** N children of random parents, when a share q of the parents' copies are sickle. */
  function births(q: number): Kids {
    const k = new Uint8Array(N);
    for (let i = 0; i < N; i++) k[i] = (Math.random() < q ? 1 : 0) + (Math.random() < q ? 1 : 0);
    return k;
  }
  function deaths() {
    for (let i = 0; i < N; i++) dead[i] = Math.random() < (kids[i] === 0 ? malaria : kids[i] === 2 ? SICKLE_DEATH : 0) ? 1 : 0;
  }
  function nextGeneration() {
    let copies = 0;
    let sickle = 0;
    for (let i = 0; i < N; i++)
      if (!dead[i]) {
        copies += 2;
        sickle += kids[i];
      }
    kids = births(copies ? sickle / copies : 0);
    dead = new Uint8Array(N);
    gen++;
    hist.push(share(kids));
    if (hist.length > HIST) hist.shift();
  }

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.fillStyle = C.paper; ctx.fillRect(0, 0, w, h);
    const cols = 16, rowsN = Math.ceil(N / cols);
    const grid = narrow ? { w, h: h * 0.63 } : { w: w * 0.58, h };
    const cell = Math.min((grid.w - 20) / cols, (grid.h - 55) / rowsN);
    const x0 = (grid.w - cell * cols) / 2;
    const showDeaths = phase >= 0.45;
    const deadN = dead.reduce((sum, d) => sum + d, 0);
    bloodCell(ctx, 21, 21, 9, false);
    label(ctx, tr("普通", "Ordinary"), 31, 21, { halo: false });
    bloodCell(ctx, grid.w * 0.37, 21, 9, true);
    label(ctx, tr("镰状", "Sickle"), grid.w * 0.37 + 11, 21, { halo: false });
    label(ctx, showDeaths ? tr(`存活 ${N - deadN}`, `${N - deadN} survive`) : tr(`出生 ${N}`, `${N} born`),
      grid.w - 13, 21, { align: "right", weight: 600, halo: false });
    for (let i = 0; i < N; i++) {
      const x = x0 + (i % cols + 0.5) * cell;
      const y = 40 + (Math.floor(i / cols) + 0.5) * cell;
      const gone = showDeaths && dead[i];
      ctx.fillStyle = kids[i] === 1 ? C.water : C.card;
      ctx.beginPath(); ctx.roundRect(x - cell * 0.45, y - cell * 0.45, cell * 0.9, cell * 0.9, 3); ctx.fill();
      if (kids[i] === 1) { ctx.lineWidth = 1.2; ctx.strokeStyle = C.inkSoft; ctx.stroke(); }
      ctx.globalAlpha = gone ? 0.18 : 1;
      const r = cell * 0.18;
      bloodCell(ctx, x - r * 1.1, y, r, kids[i] >= 1);
      bloodCell(ctx, x + r * 1.1, y, r, kids[i] >= 2);
      ctx.globalAlpha = 1;
      if (gone) {
        ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x - r * 1.6, y + r * 1.4);
        ctx.lineTo(x + r * 1.6, y - r * 1.4);
        ctx.stroke();
      }
    }
    const chart = narrow ? { x: 42, y: grid.h + 38, w: w - 60, h: h - grid.h - 74 }
      : { x: grid.w + 46, y: 58, w: w - grid.w - 62, h: h - 106 };
    const eq = malaria / (malaria + SICKLE_DEATH);
    const yMax = Math.max(0.3, Math.ceil(10 * Math.max(...hist)) / 10);
    const xmax = Math.max(20, hist.length - 1);
    lineChart(ctx, chart, [{ data: hist, color: C.membrane, width: 2.5 }], {
      xmax, ymin: 0, ymax: yMax, yTicks: [0, yMax / 2, yMax], yFmt: v => `${Math.round(v * 100)}%`, xLabel: tr("代 →", "generations →"),
    });
    const ey = chart.y + chart.h * (1 - eq / yMax);
    ctx.strokeStyle = C.machine; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.moveTo(chart.x, ey); ctx.lineTo(chart.x + chart.w, ey); ctx.stroke(); ctx.setLineDash([]);
    label(ctx, tr("镰状拷贝占比", "Sickle share"), chart.x, chart.y - 21, { size: 14, weight: 600, halo: false });
    label(ctx, tr(`平衡点 ${Math.round(eq * 100)}%`, `Balance ${Math.round(eq * 100)}%`), chart.x + chart.w, chart.y - 21, { align: "right", halo: false });
    const q = share(kids);
    circle(ctx, chart.x + chart.w * (hist.length - 1) / xmax, chart.y + chart.h * (1 - q / yMax), 4);
    ctx.fillStyle = C.membrane; ctx.fill();
    const carriers = kids.filter((k) => k === 1).length / N;
    out.innerHTML = (showDeaths ? tr(`${deadN} 人死亡 · `, `${deadN} deaths · `) : tr("出生 · ", "Births · ")) + tr(
      `第 <b>${gen}</b> 代 · 镰状拷贝占 <b>${Math.round(q * 100)}%</b> · 带一份拷贝的孩子 <b>${Math.round(carriers * 100)}%</b>`,
      `Generation <b>${gen}</b> · sickle copies <b>${Math.round(q * 100)}%</b> · children with one copy: <b>${Math.round(carriers * 100)}%</b>`,
    );
  }

  animate(host, (dt) => {
    if (!play.isPlaying()) return;
    const before = phase;
    phase += dt / 1.2;
    if (before < 0.45 && phase >= 0.45) deaths();
    else if (phase >= 1) {
      nextGeneration();
      phase -= 1;
    } else return;
    draw();
  });
  reset();
}

function bloodCell(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, sickle: boolean) {
  const size = 1.2 * r;
  ctx.drawImage(sickle ? crescent : disc, x - size, y - size, 2 * size, 2 * size);
}
