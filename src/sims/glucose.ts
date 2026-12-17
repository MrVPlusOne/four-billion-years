// A blood-sugar control loop. A meal pours glucose into the blood; the
// pancreas senses the level (after an adjustable delay) and releases insulin
// in proportion to how high it is; insulin, acting with a lag, makes liver and
// muscle take glucose up and stops the liver releasing it; below the set point
// the liver releases glucose (glucagon's job). Strong and late responses
// overshoot and swing.

import { FONT, NARROW, animate, button, css, readout, row, segmented, slider, stage } from "./lib";
import { tr } from "../i18n";

/** Model minutes per second of animation. */
const SPEED = 15;
const WINDOW = 360;
const DT = 0.5;
const KU = 0.01;
const KN = 0.004;
const P0 = (KU + KN) * 5;
/** A can of cola: 35 g of glucose spread through about 15 L of body water ≈ 13 mmol/L if none were removed. */
const MEAL = 13;
const MEAL_TAU = 25;
const T_SECRETE = 5;
const T_ACT = 15;
const YMAX = 20;

type Body = "healthy" | "type1" | "type2";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.5, 380, () => draw(), 0.95);
  const ctl = row(host);
  let gain = 1;
  let delay = 0;
  let body: Body = "healthy";
  button(ctl, tr("吃一顿饭（一罐可乐的糖）", "Have a meal (a can of cola's sugar)"), () => meals.push(t), "btn-primary");
  segmented(ctl, "", [
    { label: tr("健康", "healthy"), value: "healthy" as Body },
    { label: tr("1 型糖尿病", "type 1 diabetes"), value: "type1" as Body },
    { label: tr("2 型糖尿病", "type 2 diabetes"), value: "type2" as Body },
  ], body, (v) => (body = v));
  slider(ctl, {
    label: tr("胰岛素反应的力度", "Strength of the insulin response"),
    min: 0.3,
    max: 3,
    step: 0.1,
    value: gain,
    fmt: (v) => `×${v.toFixed(1)}`,
    onInput: (v) => (gain = v),
  });
  slider(ctl, {
    label: tr("反应的延迟", "Delay before responding"),
    min: 0,
    max: 40,
    step: 5,
    value: delay,
    fmt: (v) => tr(`${v} 分钟`, `${v} min`),
    onInput: (v) => (delay = v),
  });
  const out = readout(host);

  let t = 0;
  let G = 5;
  let I = 1;
  let Ie = 1;
  const meals: number[] = [WINDOW + 20];
  /** Glucose and active insulin, one sample per DT minutes. */
  const gHist: number[] = [];
  const iHist: number[] = [];
  let carry = 0;

  function step() {
    gHist.push(G);
    iHist.push(Ie);
    const lagG = gHist[Math.max(0, gHist.length - 1 - Math.round(delay / DT))];
    const sens = body === "type2" ? 0.3 : 1;
    const secrete = body === "type1" ? 0.05 : Math.max(0, 1 + gain * (lagG - 5));
    I += ((secrete - I) / T_SECRETE) * DT;
    Ie += ((I - Ie) / T_ACT) * DT;
    let meal = 0;
    for (const m of meals) {
      const a = t - m;
      if (a > 0 && a < 300) meal += ((MEAL * a) / (MEAL_TAU * MEAL_TAU)) * Math.exp(-a / MEAL_TAU);
    }
    const glucagon = G < 5 ? 2.5 * (5 - G) : 0;
    const liver = P0 * Math.max(0, Math.min(5, 1 + glucagon - 0.6 * (Ie * sens - 1)));
    const uptake = (KU * Ie * sens + KN) * G;
    G = Math.max(0.5, G + (liver + meal - uptake) * DT);
    t += DT;
  }

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.clearRect(0, 0, w, h);
    const r = { x: narrow ? 30 : 44, y: 24, w: w - (narrow ? 40 : 60), h: h - 52 };
    const n = WINDOW / DT;
    const start = Math.max(0, gHist.length - n);
    const X = (i: number) => r.x + ((i - start) / n) * r.w;
    const Y = (v: number) => r.y + r.h - (Math.min(YMAX, v) / YMAX) * r.h;
    // Normal range.
    ctx.fillStyle = "rgba(61,139,90,0.12)";
    ctx.fillRect(r.x, Y(7.8), r.w, Y(3.9) - Y(7.8));
    ctx.font = `11px ${FONT}`;
    ctx.fillStyle = css("--green");
    ctx.textAlign = "left";
    ctx.fillText(tr("正常范围", "normal range"), r.x + 6, Y(7.8) + 13);
    // Axes and ticks.
    ctx.strokeStyle = css("--line");
    ctx.lineWidth = 1;
    ctx.fillStyle = css("--muted");
    ctx.textAlign = "right";
    for (const v of [0, 5, 10, 15, 20]) {
      ctx.beginPath();
      ctx.moveTo(r.x, Y(v));
      ctx.lineTo(r.x + r.w, Y(v));
      ctx.stroke();
      ctx.fillText(String(v), r.x - 5, Y(v) + 4);
    }
    ctx.textAlign = "left";
    ctx.fillText(tr("血糖（毫摩尔/升）", "Blood sugar (mmol/L)"), r.x, 14);
    ctx.textAlign = "right";
    ctx.fillText(tr("过去 6 小时 →  现在", "last 6 hours →  now"), r.x + r.w, r.y + r.h + 16);
    // Meals.
    ctx.fillStyle = css("--accent");
    ctx.textAlign = "center";
    for (const m of meals) {
      const i = m / DT;
      if (i < start) continue;
      ctx.fillText("▲", X(i), r.y + r.h - 3);
    }
    // Active insulin, scaled to the same height for its shape only.
    ctx.strokeStyle = css("--gold");
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    for (let i = start; i < iHist.length; i++) {
      const y = r.y + r.h - Math.min(1, iHist[i] / 8) * r.h;
      if (i === start) ctx.moveTo(X(i), y);
      else ctx.lineTo(X(i), y);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
    // Glucose.
    ctx.strokeStyle = css("--accent");
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = start; i < gHist.length; i++) {
      if (i === start) ctx.moveTo(X(i), Y(gHist[i]));
      else ctx.lineTo(X(i), Y(gHist[i]));
    }
    ctx.stroke();
    ctx.textAlign = "right";
    ctx.fillStyle = "#8a6a10";
    ctx.fillText(tr("黄线：起作用的胰岛素", "gold: insulin at work"), r.x + r.w, 14);
    const low = G < 3.9;
    const high = G > 7.8;
    out.innerHTML =
      tr(`此刻血糖 <b>${G.toFixed(1)}</b> 毫摩尔/升`, `Blood sugar now <b>${G.toFixed(1)}</b> mmol/L`) +
      (low ? tr(" · <b>太低了</b>：头晕、出汗，再低会昏迷", " · <b>too low</b>: dizzy, sweaty; lower still means passing out") : high ? tr(" · 偏高", " · high") : "") +
      (body === "type1" ? tr(" · 没有胰岛素，糖收不进去", " · with no insulin, the sugar can't be stored away") : "") +
      (body === "type2" ? tr(" · 身体对胰岛素“听不见”，只有平时的三成", " · the body hears insulin at only a third of the usual strength") : "");
  }

  // Six quiet hours before the page opens, so the chart starts full.
  while (t < WINDOW) step();
  animate(host, (dt) => {
    carry += dt * SPEED;
    while (carry >= DT) {
      step();
      carry -= DT;
    }
    draw();
  });
  draw();
}
