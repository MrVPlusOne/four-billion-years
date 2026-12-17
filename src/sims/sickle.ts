// An illustrative heterozygote advantage in regions with malaria. Each
// child carries two copies of the haemoglobin gene: ordinary (round red
// cell) or sickle (crescent). Malaria kills some children with two ordinary
// copies; sickle-cell disease kills most with two sickle copies; one of each
// has the highest survival in the model. Survivors become the next generation's parents.

import { C, NARROW, animate, button, circle, label, lineChart, mix, playButton, readout, row, slider, stage } from "./lib";
import { tr } from "../i18n";

const N = 200;
/** Illustrative mortality for two sickle copies in this model. */
const SICKLE_DEATH = 0.8;
const HIST = 80;
// Each cohort reuses just two miniature illustrations. The dimple catches
// light at the centre of the normal disc, the sickle tapers to two tips.
function specimen(curved: boolean) {
  const image = document.createElement("canvas");
  image.width = image.height = 48;
  const ctx = image.getContext("2d")!;
  ctx.translate(24, 24);
  const color = curved ? C.inkSoft : C.selfish;
  const g = ctx.createRadialGradient(-3, -3, 0, 0, 0, 21);
  g.addColorStop(0, mix(color, C.paper, 0.82));
  g.addColorStop(0.31, mix(color, C.paper, 0.55));
  g.addColorStop(0.66, color); g.addColorStop(1, mix(color, C.ink, 0.5));
  if (curved) {
    ctx.beginPath(); ctx.moveTo(18, -17);
    ctx.bezierCurveTo(-30, -36, -42, 30, 19, 17);
    ctx.bezierCurveTo(-6, 9, -4, -6, 18, -17);
  } else circle(ctx, 0, 0, 20);
  ctx.fillStyle = g; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, 16, 3.42, 4.45);
  ctx.strokeStyle = C.paper; ctx.lineWidth = 1.4; ctx.stroke();
  return image;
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
      ctx.fillStyle = kids[i] === 1 ? C.paper : C.card;
      ctx.beginPath(); ctx.roundRect(x - cell * 0.45, y - cell * 0.45, cell * 0.9, cell * 0.9, 3); ctx.fill();
      if (kids[i] === 1) { ctx.lineWidth = 1; ctx.strokeStyle = C.machine; ctx.stroke(); }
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
