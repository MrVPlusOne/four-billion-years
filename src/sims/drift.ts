// The same pond replayed ten times. Keep the ten end states separate even
// when several histories meet the same boundary.
import { C, guide, PEN, animate, binomial, button, circle, label, lineChart, mix, readout, reducedMotion, row, segmented, stage, stagePoint, wash } from "./lib";
import { hatch, plate } from "./illustration";
import { tr } from "../i18n";

const RUNS = 10;
const GENS = 200;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.49, 380, draw, 0.88);
  const grey = plate(36, 36, c => {
    const pond = new Path2D(), cuts = new Path2D();
    pond.arc(18, 18, 18, 0, 2 * Math.PI);
    c.fillStyle = mix(C.dead, C.paper, 0.27);
    c.fill(pond);
    for (let y = -20; y < 42; y += PEN.hatchGap) {
      cuts.moveTo(0, y + 20);
      cuts.lineTo(36, y);
    }
    hatch(c, pond, cuts, wash(C.inkSoft, 0.56));
  });
  const ctl = row(host);
  let N = 20;
  let adv = 0;
  const runs = Array.from({ length: RUNS }, () => new Float64Array(GENS + 1));
  let focus = -1;
  let shown = 0;
  let previous = "";
  button(ctl, tr("↻ 重播", "↻ Replay"), () => replay(), "btn-primary");
  const size = segmented(ctl, "", [
    { label: "20", value: 20 }, { label: "200", value: 200 },
    { label: "2,000", value: 2000 }, { label: "20,000", value: 20000 },
  ], N, (v) => { N = v; if (!el.hasAttribute("data-lecture-step")) replay(); });
  const advantage = segmented(ctl, tr("蓝色的优势", "Blue advantage"), [
    { label: tr("没有", "none"), value: 0 },
    { label: "+2%", value: 0.02 },
    { label: "+10%", value: 0.1 },
  ], adv, (v) => { adv = v; if (!el.hasAttribute("data-lecture-step")) replay(); });
  const out = readout(host);

  const pondRadius = () => Math.min(17, (s.w - 32) / 25);
  s.canvas.tabIndex = 0;
  s.canvas.style.cursor = "pointer";
  s.canvas.addEventListener("click", (e) => {
    const [x] = stagePoint(s, e);
    const i = Math.round((x - s.w / 2) / (pondRadius() * 2.45) + 4.5);
    focus = i === focus || i < 0 || i >= RUNS ? -1 : i;
    draw();
  });
  s.canvas.addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight", "Escape"].includes(e.key)) return;
    e.preventDefault();
    if (e.key === "Escape") focus = -1;
    else if (e.key === "ArrowRight") focus = (focus + 1) % RUNS;
    else focus = focus < 1 ? RUNS - 1 : focus - 1;
    draw();
  });

  function replay(random = Math.random) {
    for (const f of runs) {
      f[0] = 0.5;
      let p = 0.5;
      for (let g = 0; g < GENS; g++) {
        const q = (p * (1 + adv)) / (1 + p * adv);
        p = binomial(N, q, random) / N;
        f[g + 1] = p;
      }
    }
    shown = reducedMotion() ? GENS : 0;
    draw();
  }

  function draw() {
    const { ctx, w, h } = s;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    const r = { x: 48, y: 41, w: w - 65, h: h - 124 };
    const k = Math.floor(shown);
    label(ctx, tr(`蓝色占比 · 每池 ${N} 个`, `Blue share · ${N} per pond`), 12, 17, { weight: 600, halo: false });
    label(ctx, tr(`第 ${k} 代`, `Generation ${k}`), w - 14, 17, { align: "right", weight: 600, halo: false });
    ctx.fillStyle = C.water;
    ctx.fillRect(r.x, r.y, r.w, r.h / 2);

    const lines = runs.map((f) => ({ data: f.subarray(0, k + 1), color: C.membrane, width: 1.6, alpha: focus < 0 ? 0.6 : 0.18 }));
    if (focus >= 0) lines.push({ data: lines[focus].data, color: C.membrane, width: 3, alpha: 1 });
    lineChart(ctx, r, lines, {
      xmax: GENS, ymin: 0, ymax: 1, yTicks: [0, 0.5, 1], yFmt: (v) => `${Math.round(v * 100)}%`,
    });
    for (let i = 0; i <= 4; i++) label(ctx, String(i * 50), r.x + r.w * i / 4, h - 68, { size: 11, align: "center", halo: false });
    const radius = pondRadius();
    const gap = radius * 2.45;
    let ahead = 0;
    let won = 0;
    let lost = 0;
    runs.forEach((f, i) => {
      const p = f[k];
      if (p > 0.5) ahead++;
      if (p === 1) won++;
      if (p === 0) lost++;
      ctx.globalAlpha = focus < 0 || focus === i ? 1 : 0.34;
      circle(ctx, r.x + (k / GENS) * r.w, r.y + (1 - p) * r.h, focus === i ? 5 : 3);
      ctx.fillStyle = C.membrane;
      ctx.fill();
      const x = w / 2 + (i - 4.5) * gap;
      const y = h - 30;
      ctx.drawImage(grey, x - radius, y - radius, 2 * radius, 2 * radius);
      if (p > 0) {
        ctx.fillStyle = C.membrane;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.arc(x, y, radius, -Math.PI / 2, Math.PI * (2 * p - 0.5));
        ctx.fill();
      }
      circle(ctx, x, y, radius);
      ctx.strokeStyle = C.inkSoft;
      ctx.lineWidth = 1;
      ctx.stroke();
      if (focus === i) {
        circle(ctx, x, y, radius + 2.1);
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    });
    const summary = focus >= 0
      ? tr(`第 <b>${focus + 1}</b> 个池子，第 ${k} 代蓝色占 <b>${Math.round(runs[focus][k] * 100)}%</b>。再点一次，看全部池子。`,
        `Pond <b>${focus + 1}</b> · <b>${Math.round(runs[focus][k] * 100)}%</b> blue at generation ${k}. Tap again to see all ten.`)
      : k === 0 ? tr("十个池子都从一半蓝、一半灰开始。", "All ten ponds start half blue and half grey.") : tr(
      `十个池子里，蓝色在 <b>${ahead}</b> 个占上风，其中 <b>${won}</b> 个只剩蓝色。另有 <b>${lost}</b> 个没了蓝色。`,
      `Blue leads in <b>${ahead}</b> of 10 ponds. It has taken over <b>${won}</b> and vanished from <b>${lost}</b>.`,
    );
    if (summary !== previous) out.innerHTML = previous = summary;
  }

  animate(host, (dt) => {
    if (shown >= GENS) return;
    const before = Math.floor(shown);
    shown = Math.min(GENS, shown + dt * 55);
    if (before !== Math.floor(shown)) draw();
  });
  replay();
  guide(el, (step, tick, previous, random) => {
    if (previous < 0) {
      focus = -1;
      size.set(step === 2 ? 2000 : 20);
      advantage.set(step ? 0.02 : 0);
      replay(random);
    }
    shown = tick;
    draw();
  });
}
