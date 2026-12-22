// An illustrative heterozygote advantage in regions with malaria. Each
// child carries two copies of the haemoglobin gene: ordinary (round red
// cell) or sickle (crescent). Malaria kills some children with two ordinary
// copies; sickle-cell disease kills most with two sickle copies; one of each
// has the highest survival in the model. Survivors become the next generation's parents.

import { stepPlayer } from "./step-player";
import { C, NARROW, button, circle, guide, label, lineChart, mix, readout, row, slider, stage } from "./lib";
import { bloom, fill, grain, line, plate } from "./illustration";
import { example } from "./worked-example";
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
  const children = example(el, 211, [
    tr("圆的是普通拷贝，弯的是镰状拷贝，蓝框里的孩子两种各有一份。",
      "The boxed child has one ordinary copy (disc) and one sickle copy (crescent)."),
    tr("这回左边的孩子躲过了疟疾，右边的死于镰状细胞病，蓝框里那位既不容易得镰状细胞病，也不容易得重症疟疾。",
      "Here the first escapes malaria and the third dies of sickle-cell disease, while the carrier has little risk of that disease and a lower risk of severe malaria."),
    tr("下一代从两个存活者的四份拷贝里抽，只有一份是镰状的。",
      "Of the four copies the two survivors can pass on, just one is sickle."),
  ], (ctx, t) => {
    const centre = { align: "center", weight: 600 } as const;
    const titles = [tr("两份普通", "Two ordinary"), tr("各一份", "One of each"), tr("两份镰状", "Two sickle")];
    for (let i = 0; i < 3; i++) {
      const x = 60 + i * 110;
      label(ctx, titles[i], x, 24, centre);
      if (i === 1) {
        ctx.beginPath(); ctx.roundRect(x - 46, 43, 92, 53, 8);
        ctx.fillStyle = C.water; ctx.fill(); ctx.strokeStyle = C.membrane; ctx.lineWidth = 2; ctx.stroke();
      }
      for (let j = 0; j < 2; j++) {
        bloodCell(ctx, x - 20 + j * 40, 69, 16, i > j);
        if (i === 2 || t <= 1) continue;
        const k = t - 1;
        bloodCell(ctx, x - 20 + j * 40 + (82 - i * 28) * k, 69 + 93 * k, 16 - k * 2, i > j);
      }
      if (i === 2 && t) {
        ctx.globalAlpha = Math.min(1, t);
        line(ctx, "M241 96L319 42", C.inkSoft, 2.5);
        ctx.globalAlpha = 1;
      }
    }
    if (t >= 1) label(ctx, tr("活下来", "Survive"), 115, 117, centre);
    if (t === 2) label(ctx, tr("镰状拷贝占 1/4", "1 in 4 copies is sickle"), 170, 195, centre);
  }, { label: tr("看 200 个孩子", "Try 200 children"), mount: cohort });
  guide(el, (part, tick, previous) => {
    if (part === 0) children.seek(tick / 100);
    else if (previous < 0) children.seek(null);
  });
}

function cohort(el: HTMLElement) {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.6, 440, draw, 1.17);
  const ctl = row(host, "controls experiment-controls");
  const play = stepPlayer(ctl);
  const next = button(ctl, tr("下一步", "Step"), () => {
    play.set(false);
    if (phase < 0.45) { deaths(); phase = 0.45; }
    else { nextGeneration(); phase = 0; }
    draw();
  });
  const restart = button(ctl, tr("↺ 重来", "↺ Restart"), () => reset());
  next.dataset.action = "advance";
  restart.dataset.action = "restart";
  ctl.querySelector<HTMLButtonElement>(".btn-play")!.dataset.action = "run";
  let malaria = 0.15;
  const risk = slider(ctl, {
    label: tr("两份普通 · 疟疾死亡率", "Malaria deaths · two ordinary"),
    min: 0,
    max: 0.3,
    step: 0.01,
    value: malaria,
    fmt: (v) => `${Math.round(v * 100)}%`,
    onInput: (v) => { malaria = v; draw(); },
  });
  risk.input.parentElement!.style.cssText = "display:grid;grid-template-columns:1fr auto;row-gap:0;flex:1 1 100%";
  risk.input.style.cssText = "grid-row:2;grid-column:1/-1;width:100%;margin:0";
  const out = readout(host);
  const tally = document.createElement("div");
  tally.className = "readout experiment-result";
  s.canvas.after(tally);

  let kids: Kids = new Uint8Array(N);
  let dead = new Uint8Array(N);
  let hist: number[] = [];
  let gen = 0;
  /** Seconds into the current generation: births, then deaths, then the next. */
  let phase = 0;

  const reset = (random = Math.random) => {
    play.set(false);
    kids = births(0.03, random);
    dead = new Uint8Array(N);
    hist = [share(kids)];
    gen = 0;
    phase = 0;
    draw();
  };
  const share = (k: Kids) => k.reduce((a, b) => a + b, 0) / (2 * N);

  /** N children of random parents, when a share q of the parents' copies are sickle. */
  function births(q: number, random: () => number): Kids {
    const k = new Uint8Array(N);
    for (let i = 0; i < N; i++) k[i] = (random() < q ? 1 : 0) + (random() < q ? 1 : 0);
    return k;
  }
  function deaths(random = Math.random) {
    for (let i = 0; i < N; i++) dead[i] = random() < (kids[i] === 0 ? malaria : kids[i] === 2 ? SICKLE_DEATH : 0) ? 1 : 0;
  }
  function nextGeneration(random = Math.random) {
    let copies = 0;
    let sickle = 0;
    for (let i = 0; i < N; i++)
      if (!dead[i]) {
        copies += 2;
        sickle += kids[i];
      }
    kids = births(copies ? sickle / copies : 0, random);
    dead = new Uint8Array(N);
    gen++;
    hist.push(share(kids));
    if (hist.length > HIST) hist.shift();
  }

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.fillStyle = C.paper; ctx.fillRect(0, 0, w, h);
    const cols = narrow ? 9 : 16, shown = narrow ? 45 : N, rowsN = Math.ceil(shown / cols);
    const grid = narrow ? { w, h: h * 0.56 } : { w: w * 0.58, h };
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
    if (narrow) label(ctx, tr("只画出其中 45 人", "45 of 200 shown"), grid.w / 2, grid.h - 4, { align: "center" });
    for (let i = 0; i < shown; i++) {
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
    label(ctx, tr("实线 · 这一群", "Solid · sample"), chart.x, chart.y - 21, { size: 12, weight: 600, halo: false });
    // The first cohort is still counting survivors. Introduce the figure
    // for equilibrium with the comparison across generations.
    const balance = el.dataset.lectureStep === "1" && !gen ? tr("虚线 · 平衡", "Balance")
      : tr(`虚线 · 平衡 ${Math.round(eq * 100)}%`, `Balance ${Math.round(eq * 100)}%`);
    label(ctx, balance, chart.x + chart.w, chart.y - 21, { align: "right", halo: false });
    const q = share(kids);
    circle(ctx, chart.x + chart.w * (hist.length - 1) / xmax, chart.y + chart.h * (1 - q / yMax), 4);
    ctx.fillStyle = C.membrane; ctx.fill();
    const passed = kids.reduce((sum, k, i) => sum + (dead[i] ? 0 : k), 0);
    out.hidden = gen > 0 || showDeaths;
    tally.hidden = !out.hidden;
    if (!gen && !showDeaths) {
      out.textContent = tr("另抽 200 个孩子，从约 3% 的镰状拷贝开始。按播放，再拖滑块。实线是这一群，虚线是大群体的理论平衡点。",
        "A fresh group of 200 starts with about 3% sickle copies. Press Play, then drag. The solid line tracks this sample. Dashes give the large-population balance.");
      return;
    }
    const shareAtBirth = Math.round(q * 100);
    const amongSurvivors = `${passed}/${(N - deadN) * 2}`;
    tally.textContent = tr(`第 ${gen} 代 · 镰状拷贝 ${shareAtBirth}%`, `Gen ${gen} · Sickle copies ${shareAtBirth}%`)
      + (showDeaths ? ` → ${amongSurvivors}` : tr("（出生时）", " at birth"));
    tally.setAttribute("aria-label", tr(`第 ${gen} 代，出生时镰状拷贝占 ${shareAtBirth}%`,
      `Generation ${gen}, ${shareAtBirth}% sickle copies at birth`)
      + (showDeaths ? tr(`，存活者中 ${amongSurvivors}`, `, among survivors ${amongSurvivors}`) : ""));
  }

  play.animate(host, (dt) => {
    if (!play.isPlaying()) return;
    const before = phase;
    phase += dt / (gen < 2 ? 3.5 : 1.2);
    if (before < 0.45 && phase >= 0.45) deaths();
    else if (phase >= 1) {
      nextGeneration();
      phase -= 1;
    } else return;
    draw();
  });
  if (el.dataset.lectureStep === undefined) reset();
  guide(el, (part, tick, previous, random) => {
    if (!part) return;
    // Replay the same cohort and the same draws at each mortality rate.
    // The first 30 ticks move the control before any children are lost.
    if (previous < 0) reset(random);
    const change = Math.min(30, tick);
    const percent = part === 1 ? 15 : part === 2 ? 15 + Math.round(change / 2) : 30 - change;
    if (malaria !== percent / 100) risk.set(percent / 100);
    for (let k = Math.max(30, previous); k < tick; k++) {
      if (k % 2 === 0) { deaths(random); phase = 0.45; }
      else { nextGeneration(random); phase = 0; }
    }
    play.set(tick > 32 && tick < 110);
    draw();
  }, Array(4).fill(1537));
  return host;
}

function bloodCell(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, sickle: boolean) {
  const size = 1.2 * r;
  ctx.drawImage(sickle ? crescent : disc, x - size, y - size, 2 * size, 2 * size);
}
