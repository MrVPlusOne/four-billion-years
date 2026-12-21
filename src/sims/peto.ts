// Peto's paradox as a small multistage model. A cell line turns cancerous
// only after it breaks every one of its "locks" (genes that guard against
// uncontrolled growth); the chance grows with the number of cells and, very
// steeply, with lifespan. Calibrated so that a human with four locks has a
// lifetime cancer risk of about 25%. Change the number of locks the other
// animals have, with humans fixed at four as the reference, and compare with
// what has been measured once the elephant bet is answered.

import { C, NARROW, betAnswered, guide, label, mix, readout, row, segmented, stage } from "./lib";
import { bloom, fill, grain, hatch, line, plate } from "./illustration";
import { barInk, transition } from "./comparison-kit";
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
  ctl.classList.add("experiment-controls");
  const tween = transition(host);
  let locks = HUMAN_LOCKS;
  let manual = false;
  const choice = segmented(ctl, tr("别的动物每个细胞的防线", "Locks per cell, other animals"), [
    { label: "3", value: 3 },
    { label: tr("4（和人一样）", "4 (like ours)"), value: 4 },
    { label: "5", value: 5 },
    { label: "6", value: 6 },
    { label: "7", value: 7 },
  ], locks, (v) => {
    locks = v;
    update();
    manual = el.dataset.lectureStep === undefined;
    if (!manual) return;
    const before = shown.slice();
    tween((p) => {
      if (!manual) return;
      ANIMALS.forEach((a, i) => shown[i] = before[i] + (risk(a, lockCount(a)) - before[i]) * p);
      draw();
    });
  });
  const out = readout(host);
  // The measured strip is the elephant bet's answer.
  const measured = betAnswered("elephant", () => draw());
  const lockCount = (a: Animal) => a.en === "human" ? HUMAN_LOCKS : locks;

  /** Lifetime cancer risk under the model. */
  const risk = (a: Animal, k: number) => {
    // Hazard for a human with k locks, then scaled by cells and by lifespan to the power k.
    let hk = HUMAN_HAZARD;
    for (let j = HUMAN_LOCKS; j < k; j++) hk *= X / (j + 1);
    for (let j = HUMAN_LOCKS; j > k; j--) hk *= j / X;
    const lambda = a.cells * (a.years / 80) ** k * hk;
    return 1 - Math.exp(-lambda);
  };

  const shown = ANIMALS.map((a) => risk(a, lockCount(a)));
  // Portraits identify the rows. Only the bar length encodes risk.
  const portraits = [
    portrait("M10 23C10 13 20 9 29 14C26 6 38 5 37 15Q40 16 46 22Q40 26 28 25L31 27H25L23 25H16L18 27H11Q8 25 10 23Z",
      "M10 22C-1 26 1 13 5 11 M33 16C27 9 36 8 35 13 M16 23Q19 17 24 18 M39 18.5h.9 M42 21l5-1 M42 22l5 2"),
    portrait("M21 8C16-1 30-1 25 8L26 10Q31 10 31 14L34 23H31L27 15L28 23L29 33H25L23 22L21 33H17L18 21L19 15L15 23H12L15 13Q16 10 20 10Z",
      "M19 14L20 19M27 15L26 19M21 9Q23 12 25 9 M20 21h6"),
    portrait("M5 17Q5 4 18 5Q22 4 29 7Q40 3 42 14L43 25Q45 28 47 24Q46 33 40 29L37 18L33 20L34 31H28L27 21Q24 24 19 21L18 31H12L12 22L9 29H5L7 19Z",
      "M29 10C18 3 17 19 26 21Q32 19 29 10 M35 12h.8 M35 16q5 9 10 3 M14 14l-1 6 M7 11Q3 12 2 24"),
    portrait("M1 10Q6 9 10 14L17 12C28 8 40 3 46 15Q49 24 33 25L27 24L19 30L21 23L10 17Q5 24 1 23L5 16Z",
      "M28 22Q39 22 46 15 M33 19h.8 M28 18q-3 0-6 5 M17 14l-7 2"),
  ];
  const riskInk = barInk(s.ctx, C.selfish);
  function update() {
    const rates = ANIMALS.map((a) => tr(a.zh, a.en) + " " + fmtPct(risk(a, lockCount(a))));
    out.textContent = tr(`人 4 道防线，别的动物 ${locks} 道，一生得癌的风险：${rates.join("，")}。`, `Humans with 4 locks, the others with ${locks}: lifetime risk of getting cancer is ${rates.join(", ")}.`);
  }
  function draw() {
    const { ctx: c, w, h } = s;
    const narrow = w < NARROW;
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    label(c, tr("模型 · 一生得癌的风险", "Model · lifetime cancer risk"), 14, 23, { weight: 600, size: 14 });
    const open = measured();
    const rowH = (h - (open ? 105 : 55)) / 4;
    ANIMALS.forEach((a, i) => {
      const y = 40 + (i + 0.5) * rowH;
      c.drawImage(portraits[i], 10, y - 19, 54, 38);
      const nameW = label(c, tr(a.zh, a.en), 68, y - (narrow ? 23 : 11), { weight: 600, size: 14 });
      // Each row shows its own locks; the human row never changes.
      for (let k = 0; k < lockCount(a); k++) padlock(c, 68 + nameW + 14 + k * 13, y - (narrow ? 25 : 13));
      const facts = tr(`细胞数约为人的 ${fmtRatio(a.cells)} · 寿命 ${a.years} 年`, `${fmtRatio(a.cells)} human cell count · ${a.years} years`);
      label(c, facts, 68, y + (narrow ? -4 : 10), { color: C.inkSoft });
      const x = narrow ? 68 : 312;
      const span = w - x - 86;
      const barY = y + (narrow ? 16 : 0);
      c.fillStyle = C.line;
      c.fillRect(x, barY - 6, span, 12);
      c.fillStyle = riskInk;
      c.fillRect(x, barY - 6, span * shown[i], 12);
      c.fillStyle = C.paper;
      for (let q = 1; q < 4; q++) c.fillRect(x + q * span / 4 - 0.5, barY - 6, 1, 12);
      label(c, fmtPct(shown[i]), w - 14, barY, { size: 14, weight: 600, align: "right" });
    });
    if (!open) return;
    c.fillStyle = C.water;
    c.fillRect(0, h - 58, w, 58);
    label(c, tr("实测 · 死于癌症的比例", "Measured · deaths due to cancer"), 14, h - 40, { weight: 600, size: 13, halo: false });
    label(c, tr("人 11%–25%　·　大象约 5%", "Humans 11–25%   ·   Elephants about 5%"), 14, h - 18, { halo: false });
  }
  update();
  draw();
  guide(el, (part, tick, previous) => {
    if (previous < 0) choice.set(part);
    ANIMALS.forEach((a, i) => {
      const from = risk(a, a.en === "human" ? HUMAN_LOCKS : part - 1);
      shown[i] = from + (risk(a, lockCount(a)) - from) * tick / 100;
    });
    draw();
  });
}

function padlock(c: CanvasRenderingContext2D, x: number, y: number): void {
  c.lineWidth = 1.3;
  c.strokeStyle = C.inkSoft;
  c.beginPath();
  c.arc(x, y - 1, 3, Math.PI, 2 * Math.PI);
  c.stroke();
  c.fillStyle = C.machine;
  c.fillRect(x - 4.5, y - 1, 9, 7);
  c.fillStyle = C.paper;
  c.fillRect(x - 0.7, y + 1, 1.4, 3);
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

function portrait(outline: string, details: string) {
  return plate(49, 35, c => {
    const body = new Path2D(outline);
    fill(c, body, mix(C.machine, C.paper, 0.52));
    c.save();
    c.clip(body);
    bloom(c, 18, 22, 21, 9, C.machine, 0.68, 41);
    bloom(c, 32, 13, 13, 7, C.water, 0.36, 12);
    grain(c, body, 0.65);
    c.restore();
    const cuts = new Path2D();
    for (let x = 0; x < 46; x += 2.7) {
      cuts.moveTo(x, 16 + 4 * Math.cos(x / 6));
      cuts.quadraticCurveTo(x - 1, 23, x - 7, 28);
    }
    hatch(c, body, cuts);
    line(c, body, C.inkSoft, 1.15);
    line(c, details, C.ink, 1.05);
  });
}
