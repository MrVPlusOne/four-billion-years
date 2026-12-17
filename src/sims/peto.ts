// Peto's paradox as a small multistage model. A cell line turns cancerous
// only after it breaks every one of its "locks" (genes that guard against
// uncontrolled growth); the chance grows with the number of cells and, very
// steeply, with lifespan. Calibrated so that a human with five locks has a
// lifetime cancer risk of about 25%. Change the number of locks and compare
// mouse, human, elephant and bowhead whale with what has been measured.

import { FONT, NARROW, animate, css, readout, row, segmented, stage } from "./lib";
import { tr } from "../i18n";

const HUMAN_LOCKS = 5;
/** Chance per lifetime that one cell line breaks one lock, for a human. Sets how much one extra lock helps. */
const X = 0.06;
/** Lifetime hazard for a human with five locks: 1 - exp(-0.29) ≈ 25%. */
const HUMAN_HAZARD = 0.29;

interface Animal {
  zh: string;
  en: string;
  /** Cells relative to a human (by body mass). */
  cells: number;
  years: number;
  measured?: [string, string];
}

const ANIMALS: Animal[] = [
  { zh: "小鼠", en: "mouse", cells: 0.025 / 70, years: 3 },
  { zh: "人", en: "human", cells: 1, years: 80, measured: ["实测：死于癌症约 11% 到 25%", "measured: 11–25% die of cancer"] },
  { zh: "大象", en: "elephant", cells: 5000 / 70, years: 65, measured: ["实测：约 5%", "measured: about 5%"] },
  { zh: "弓头鲸", en: "bowhead whale", cells: 80000 / 70, years: 200 },
];

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.42, 340, () => draw(), 0.95);
  const ctl = row(host);
  let locks = HUMAN_LOCKS;
  segmented(ctl, tr("每个细胞要突破几道防线", "Locks per cell"), [
    { label: tr("比人少一道", "one fewer"), value: 4 },
    { label: tr("和人一样", "as many as us"), value: 5 },
    { label: tr("多一道", "one more"), value: 6 },
    { label: tr("多两道", "two more"), value: 7 },
    { label: tr("多三道", "three more"), value: 8 },
  ], locks, (v) => (locks = v));
  const out = readout(host);
  const shown = ANIMALS.map(() => 0);

  /** Lifetime cancer risk under the model. */
  const risk = (a: Animal, k: number) => {
    // Hazard for a human with k locks, then scaled by cells and by lifespan to the power k.
    let hk = HUMAN_HAZARD;
    for (let j = HUMAN_LOCKS; j < k; j++) hk *= X / (j + 1);
    for (let j = HUMAN_LOCKS; j > k; j--) hk *= j / X;
    const lambda = a.cells * (a.years / 80) ** k * hk;
    return 1 - Math.exp(-lambda);
  };

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.clearRect(0, 0, w, h);
    const labelW = narrow ? 0 : 170;
    const x0 = 12 + labelW;
    const x1 = w - (narrow ? 60 : 70);
    const rowH = (h - 20) / ANIMALS.length;
    ctx.font = `12px ${FONT}`;
    ANIMALS.forEach((a, i) => {
      const y = 10 + i * rowH;
      const barY = narrow ? y + 22 : y + rowH / 2 - 9;
      const barH = 18;
      ctx.fillStyle = css("--ink");
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      const name = tr(a.zh, a.en);
      const facts = tr(
        `细胞约为人的 ${fmtRatio(a.cells)} · 活 ${a.years} 年`,
        `${fmtRatio(a.cells)} our cells · lives ${a.years} years`,
      );
      if (narrow) {
        ctx.fillText(name, 12, y + 10);
        ctx.fillStyle = css("--muted");
        ctx.font = `11px ${FONT}`;
        ctx.fillText(facts, 12 + ctx.measureText(name).width + 24, y + 10);
        ctx.font = `12px ${FONT}`;
      } else {
        ctx.fillText(name, 12, barY + 2);
        ctx.fillStyle = css("--muted");
        ctx.font = `11px ${FONT}`;
        ctx.fillText(facts, 12, barY + 18);
        ctx.font = `12px ${FONT}`;
      }
      ctx.fillStyle = css("--line");
      ctx.fillRect(narrow ? 12 : x0, barY, x1 - (narrow ? 12 : x0), barH);
      const p = shown[i];
      const bx = narrow ? 12 : x0;
      ctx.fillStyle = p > 0.5 ? css("--accent") : "#e0a07f";
      ctx.fillRect(bx, barY, (x1 - bx) * p, barH);
      ctx.fillStyle = css("--ink");
      ctx.textAlign = "left";
      ctx.fillText(fmtPct(p), x1 + 6, barY + barH / 2);
      if (a.measured) {
        ctx.fillStyle = css("--muted");
        ctx.font = `11px ${FONT}`;
        ctx.fillText(tr(a.measured[0], a.measured[1]), bx, barY + barH + 10);
        ctx.font = `12px ${FONT}`;
      }
    });
    ctx.textBaseline = "alphabetic";
    const e = risk(ANIMALS[2], locks);
    out.innerHTML = tr(
      `模型给出的一生中得癌的风险。每个细胞要突破 <b>${locks}</b> 道防线；按这个算法，大象是 <b>${fmtPct(e)}</b>`,
      `The model's lifetime cancer risk, with <b>${locks}</b> locks per cell; for the elephant that gives <b>${fmtPct(e)}</b>`,
    );
  }

  animate(host, (dt) => {
    ANIMALS.forEach((a, i) => {
      shown[i] += (risk(a, locks) - shown[i]) * Math.min(1, dt * 6);
    });
    draw();
  });
  draw();
}

function fmtPct(p: number): string {
  if (p > 0.995) return "≈100%";
  if (p < 0.001) return "<0.1%";
  return p < 0.1 ? `${(p * 100).toFixed(1)}%` : `${Math.round(p * 100)}%`;
}

function fmtRatio(r: number): string {
  if (r >= 1) return tr(`${r >= 100 ? Math.round(r / 100) * 100 : Math.round(r)} 倍`, `${r >= 100 ? Math.round(r / 100) * 100 : Math.round(r)}×`);
  return `1/${Math.round(1 / r / 100) * 100}`;
}
