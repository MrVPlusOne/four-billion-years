// Peto's paradox as a small multistage model. A cell line turns cancerous
// only after it breaks every one of its "locks" (genes that guard against
// uncontrolled growth); the chance grows with the number of cells and, very
// steeply, with lifespan. Calibrated so that a human with four locks has a
// lifetime cancer risk of about 25%. Change the number of locks and compare
// mouse, human, elephant and bowhead whale with what has been measured.

import { C, NARROW, label, readout, row, segmented, stage } from "./lib";
import { transition } from "./comparison-kit";
import { tr } from "../i18n";

const HUMAN_LOCKS = 4;
/** Chance per lifetime that one cell line breaks one lock, for a human. Sets how much one extra lock helps. */
const X = 0.06;
/** Lifetime hazard for a human with four locks: 1 - exp(-0.29) ≈ 25%. */
const HUMAN_HAZARD = 0.29;

interface Animal {
  zh: string;
  en: string;
  /** Cells relative to a human (by body mass). */
  cells: number;
  years: number;
}

const ANIMALS: Animal[] = [
  { zh: "小鼠", en: "mouse", cells: 0.025 / 70, years: 3 },
  { zh: "人", en: "human", cells: 1, years: 80 },
  { zh: "大象", en: "elephant", cells: 5000 / 70, years: 65 },
  { zh: "弓头鲸", en: "bowhead whale", cells: 80000 / 70, years: 200 },
];

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.56, 390, () => draw(), 1.22);
  const ctl = row(host);
  const tween = transition(host);
  let locks = HUMAN_LOCKS;
  segmented(ctl, tr("每个细胞的防线", "Locks per cell"), [
    { label: "3", value: 3 },
    { label: tr("4（人）", "4 (us)"), value: 4 },
    { label: "5", value: 5 },
    { label: "6", value: 6 },
    { label: "7", value: 7 },
  ], locks, (v) => {
    const before = shown.slice();
    locks = v;
    update();
    tween((p) => {
      ANIMALS.forEach((a, i) => shown[i] = before[i] + (risk(a, locks) - before[i]) * p);
      draw();
    });
  });
  const out = readout(host);

  /** Lifetime cancer risk under the model. */
  const risk = (a: Animal, k: number) => {
    // Hazard for a human with k locks, then scaled by cells and by lifespan to the power k.
    let hk = HUMAN_HAZARD;
    for (let j = HUMAN_LOCKS; j < k; j++) hk *= X / (j + 1);
    for (let j = HUMAN_LOCKS; j > k; j--) hk *= j / X;
    const lambda = a.cells * (a.years / 80) ** k * hk;
    return 1 - Math.exp(-lambda);
  };

  const shown = ANIMALS.map((a) => risk(a, locks));
  // Pictograms are identifiers only. Bar length carries the quantitative scale.
  const animals = [
    new Path2D("M9 23Q0 24 3 14Q2 22 10 20C12 9 23 9 30 14C28 5 40 6 37 16L45 22Q34 26 25 25L18 27L18 25Q12 25 9 23"),
    new Path2D("M21 8a4 4 0 1 1 4 0L27 9Q30 9 31 12L34 21H31L27 14L28 23L29 33H25L23 22L21 33H17L18 21L19 14L15 21H12L15 11Q16 9 21 8"),
    new Path2D("M4 27L6 14Q8 4 21 6L32 7Q41 6 42 15L43 25Q45 28 47 24Q46 33 40 29L38 19L34 21L33 31H28L27 22L24 23L20 22L19 31H14L13 21L10 30H6L8 16Z"),
    new Path2D("M1 10Q6 9 10 14L17 12C30 4 45 8 47 17Q47 24 33 25L27 24L19 30L21 23L10 17Q5 24 1 23L5 16Z"),
  ];
  const details = [
    new Path2D("M32 15a2.8 2.8 0 1 1 3-3 M38 18h.4 M17 22q3-5 7-4"),
    new Path2D("M23 11v8 M20 22h6"),
    new Path2D("M29 12C19 5 18 20 26 21Q31 19 29 12 M35 13h.4 M39 18q-1 5 5 5 M14 12l-1 6"),
    new Path2D("M25 22Q40 23 46 17 M39 15h.5 M28 18q-3 0-6 5"),
  ];
  const ink = s.ctx.createLinearGradient(0, 4, 0, 30);
  ink.addColorStop(0, C.machine);
  ink.addColorStop(0.7, C.inkSoft);
  ink.addColorStop(1, C.ink);
  function update() {
    const rates = ANIMALS.map((a) => tr(a.zh, a.en) + " " + fmtPct(risk(a, locks)));
    out.textContent = tr(`${locks} 道防线下，一生得癌的风险：${rates.join("，")}。`, `With ${locks} locks, lifetime risk of getting cancer is ${rates.join(", ")}.`);
  }
  function draw() {
    const { ctx: c, w, h } = s;
    const narrow = w < NARROW;
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    label(c, tr("模型 · 一生得癌的风险", "Model · lifetime cancer risk"), 14, 23, { weight: 600, size: 14 });
    for (let k = 0; k < locks; k++) {
      const x = w - 20 - k * 15;
      c.lineWidth = 1.5;
      c.strokeStyle = C.inkSoft;
      c.beginPath();
      c.arc(x, 21, 3.5, Math.PI, 2 * Math.PI);
      c.stroke();
      c.fillStyle = C.machine;
      c.fillRect(x - 5, 21, 10, 8);
    }
    const rowH = (h - 105) / 4;
    ANIMALS.forEach((a, i) => {
      const y = 40 + (i + 0.5) * rowH;
      c.save();
      c.translate(10, y - 19);
      c.scale(1.11, 1.11);
      c.fillStyle = ink;
      c.fill(animals[i]);
      c.strokeStyle = C.paper;
      c.lineWidth = 1.1;
      c.lineCap = "round";
      c.stroke(details[i]);
      c.restore();
      label(c, tr(a.zh, a.en), 68, y - (narrow ? 23 : 11), { weight: 600, size: 14 });
      const facts = tr(`细胞数约为人的 ${fmtRatio(a.cells)} · 寿命 ${a.years} 年`, `${fmtRatio(a.cells)} human cell count · ${a.years} years`);
      label(c, facts, 68, y + (narrow ? -4 : 10), { color: C.inkSoft });
      const x = narrow ? 68 : 312;
      const span = w - x - 86;
      const barY = y + (narrow ? 16 : 0);
      c.fillStyle = C.line;
      c.fillRect(x, barY - 6, span, 12);
      c.fillStyle = C.selfish;
      c.fillRect(x, barY - 6, span * shown[i], 12);
      c.fillStyle = C.paper;
      for (let q = 1; q < 4; q++) c.fillRect(x + q * span / 4 - 0.5, barY - 6, 1, 12);
      label(c, fmtPct(shown[i]), w - 14, barY, { size: 14, weight: 600, align: "right" });
    });
    c.fillStyle = C.water;
    c.fillRect(0, h - 58, w, 58);
    label(c, tr("实测 · 死于癌症的比例", "Measured · deaths due to cancer"), 14, h - 40, { weight: 600, size: 13, halo: false });
    label(c, tr("人 11%–25%　·　大象约 5%", "Humans 11–25%   ·   Elephants about 5%"), 14, h - 18, { halo: false });
  }
  update();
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
