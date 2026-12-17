// Why a gene that kills in two copies stays common where malaria is. Each
// child carries two copies of the haemoglobin gene: ordinary (round red
// cell) or sickle (crescent). Malaria kills some children with two ordinary
// copies; sickle-cell disease kills most with two sickle copies; one of each
// is protected from both. Survivors are the next generation's parents.

import { FONT, NARROW, animate, button, css, lineChart, playButton, readout, row, slider, stage } from "./lib";
import { tr } from "../i18n";

const N = 200;
/** Share of children with two sickle copies who die young without modern treatment. */
const SICKLE_DEATH = 0.8;
const HIST = 80;
const RED = "#c94a3a";
const PALE = "#e9a7a0";

/** Number of sickle copies a child carries: 0, 1 or 2. */
type Kids = Uint8Array;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.56, 440, () => draw(), 1.4);
  const ctl = row(host);
  const play = playButton(ctl);
  let malaria = 0.15;
  slider(ctl, {
    label: tr("疟疾杀死多少没有镰状拷贝的孩子", "Children with no sickle copy killed by malaria"),
    min: 0,
    max: 0.3,
    step: 0.01,
    value: malaria,
    fmt: (v) => `${Math.round(v * 100)}%`,
    onInput: (v) => (malaria = v),
  });
  button(ctl, tr("↺ 重来", "↺ Restart"), () => reset());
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
    ctx.clearRect(0, 0, w, h);
    const cols = narrow ? 14 : 20;
    const rowsN = Math.ceil(N / cols);
    const grid = narrow ? { x: 4, y: 26, w: w - 8, h: h * 0.62 - 26 } : { x: 4, y: 26, w: w * 0.58, h: h - 30 };
    const cell = Math.min(grid.w / cols, grid.h / rowsN);
    const showDeaths = phase > 0.45;
    for (let i = 0; i < N; i++) {
      const x = grid.x + (i % cols) * cell + cell / 2;
      const y = grid.y + Math.floor(i / cols) * cell + cell / 2;
      const gone = showDeaths && dead[i];
      ctx.globalAlpha = gone ? 0.18 : 1;
      const r = cell * 0.22;
      bloodCell(ctx, x - r * 1.05, y, r, kids[i] >= 1);
      bloodCell(ctx, x + r * 1.05, y, r, kids[i] >= 2);
      ctx.globalAlpha = 1;
      if (gone) {
        ctx.strokeStyle = css("--muted");
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x - r * 1.6, y + r * 1.4);
        ctx.lineTo(x + r * 1.6, y - r * 1.4);
        ctx.stroke();
      }
    }
    ctx.font = `${narrow ? 11 : 12}px ${FONT}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = css("--muted");
    let lx = grid.x + 4;
    const item = (sickle: boolean, txt: string) => {
      bloodCell(ctx, lx + 6, 12, 6, sickle);
      ctx.fillStyle = css("--muted");
      ctx.fillText(txt, lx + 16, 12);
      lx += 28 + ctx.measureText(txt).width;
    };
    item(false, tr("普通拷贝", "ordinary copy"));
    item(true, tr("镰状拷贝", "sickle copy"));
    ctx.fillText(tr("每人两份", "two per child"), lx, 12);

    const chart = narrow ? { x: 40, y: h * 0.62 + 34, w: w - 56, h: h * 0.38 - 64 } : { x: w * 0.58 + 54, y: 44, w: w * 0.42 - 66, h: h - 96 };
    const eq = malaria > 0 ? malaria / (malaria + SICKLE_DEATH) : 0;
    const eqLine = Array.from({ length: HIST + 1 }, () => eq);
    lineChart(ctx, chart, [
      { data: eqLine, color: css("--muted"), width: 1, alpha: 0.7 },
      { data: hist, color: "#7b5ea7", width: 2.5 },
    ], { xmax: HIST, ymin: 0, ymax: 0.3, yTicks: [0, 0.1, 0.2, 0.3], yFmt: (v) => `${Math.round(v * 100)}%`, yLabel: tr("镰状拷贝占所有拷贝的比例", "sickle copies, share of all copies"), xLabel: tr("代 →", "generations →") });
    ctx.font = `${narrow ? 10.5 : 11.5}px ${FONT}`;
    ctx.fillStyle = css("--muted");
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    const ey = chart.y + chart.h - (Math.min(eq, 0.3) / 0.3) * chart.h;
    ctx.fillText(tr(`算出来的平衡点 ${Math.round(eq * 100)}%`, `balance point ${Math.round(eq * 100)}%`), chart.x + chart.w, ey - 3);

    const q = share(kids);
    const carriers = kids.filter((k) => k === 1).length / N;
    out.innerHTML = tr(
      `第 <b>${gen}</b> 代 · 镰状拷贝占 <b>${Math.round(q * 100)}%</b> · 带一份、受保护的孩子 <b>${Math.round(carriers * 100)}%</b>`,
      `Generation <b>${gen}</b> · sickle copies <b>${Math.round(q * 100)}%</b> · children with one copy, protected: <b>${Math.round(carriers * 100)}%</b>`,
    );
  }

  animate(host, (dt) => {
    if (play.isPlaying()) {
      const before = phase;
      phase += dt / 0.9;
      if (before < 0.45 && phase >= 0.45) deaths();
      if (phase >= 1) {
        nextGeneration();
        phase = 0;
      }
    }
    draw();
  });
  reset();
}

/** A red blood cell seen from the side: a round dimpled disc, or a sickle. */
function bloodCell(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, sickle: boolean): void {
  ctx.fillStyle = RED;
  ctx.beginPath();
  if (sickle) {
    ctx.arc(x, y, r * 1.1, Math.PI * 0.15, Math.PI * 1.85);
    ctx.arc(x + r * 0.55, y, r * 0.85, Math.PI * 1.7, Math.PI * 0.3, true);
    ctx.closePath();
    ctx.fillStyle = "#8e3a7a";
    ctx.fill();
    return;
  }
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALE;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
}
