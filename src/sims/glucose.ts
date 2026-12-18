// A blood-sugar control loop. A meal pours glucose into the blood; the
// pancreas senses the level (after an adjustable delay) and releases insulin
// in proportion to how high it is; insulin, acting with a lag, makes liver and
// muscle take glucose up and stops the liver releasing it; below the set point
// the liver releases glucose (glucagon's job). Strong and late responses
// overshoot and swing.

import { C, animate, button, circle, label, mix, playButton, readout, row, segmented, slider, stage } from "./lib";
import { bloom, grain, plate } from "./illustration";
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
const SAMPLES = WINDOW / DT;

type Body = "healthy" | "type1" | "type2";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.59, 432, () => draw(), 1.08);
  const ctl = row(host);
  ctl.style.columnGap = "6px";
  const play = playButton(ctl, true);
  let gain = 1;
  let delay = 0;
  let body: Body = "healthy";
  const modes = segmented(ctl, "", [
    { label: tr("健康", "Healthy"), value: "healthy" as Body },
    { label: tr("1 型", "Type 1"), value: "type1" as Body },
    { label: tr("2 型", "Type 2"), value: "type2" as Body },
  ], body, (v) => { body = v; draw(); });
  modes.buttons[0].parentElement!.style.flex = "1 1 180px";
  const ranges = row(host);
  ranges.style.alignItems = "end";
  ranges.style.columnGap = "10px";
  button(ranges, tr("加餐", "Eat"), () => {
    meals.push(t);
    play.set(true);
    draw();
  }, "btn-primary");
  slider(ranges, {
    label: tr("力度", "Strength"),
    min: 0.3,
    max: 3,
    step: 0.1,
    value: gain,
    fmt: (v) => `×${v.toFixed(1)}`,
    onInput: (v) => (gain = v),
  });
  slider(ranges, {
    label: tr("延迟", "Delay"),
    min: 0,
    max: 40,
    step: 5,
    value: delay,
    fmt: (v) => tr(`${v} 分钟`, `${v} min`),
    onInput: (v) => (delay = v),
  });
  // Keep the two related sliders side by side, with values above the tracks.
  for (const input of ranges.querySelectorAll("input")) {
    input.parentElement!.style.cssText = "display:grid;grid-template-columns:1fr auto;row-gap:0;flex:1;min-width:0";
    input.style.cssText = "grid-row:2;grid-column:1/-1;width:100%;min-width:0;margin:0";
    (input.nextElementSibling as HTMLElement).style.minWidth = "0";
  }
  const out = readout(host);

  let t = 0;
  let G = 5;
  let I = 1;
  let Ie = 1;
  const meals: number[] = [];
  /** Glucose and active insulin, one sample per DT minutes. */
  const gHist: number[] = new Array(SAMPLES).fill(5);
  const iHist: number[] = new Array(SAMPLES).fill(1);
  let carry = 0;

  function step() {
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
    gHist.push(G);
    iHist.push(Ie);
    gHist.shift();
    iHist.shift();
    while (meals.length && meals[0] < t - WINDOW) meals.shift();
  }

  const sugar = mix(C.energy, C.ink, 0.3);
  const normal = plate(480, 46, c => {
    const band = new Path2D();
    band.rect(0, 0, 480, 46);
    c.fillStyle = mix(C.ok, C.paper, 0.86);
    c.fill(band);
    bloom(c, 135, 33, 210, 30, C.ok, 0.16, 8);
    bloom(c, 385, 17, 104, 21, C.ok, 0.15, 9);
    grain(c, band, 0.29);
  });
  // This gradient encodes distance above and below baseline.

  const excursion = s.ctx.createLinearGradient(0, -1, 0, 1);
  excursion.addColorStop(0, C.energy + "8f");
  excursion.addColorStop(0.5, C.energy + "0f");
  excursion.addColorStop(1, C.proton + "78");
  let last = "";
  function draw() {
    const { ctx, w, h } = s;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    const left = 36;
    const right = w - 15;
    const width = right - left;
    const top = 41;
    const bottom = h * 0.59;
    const maxG = Math.max(15, Math.ceil(Math.max(...gHist) / 5) * 5);
    const Y = (v: number) => bottom - v / maxG * (bottom - top);
    label(ctx, tr("血糖", "Blood sugar"), 13, 19, { size: 14, weight: 600 });
    label(ctx, `${G.toFixed(1)} mmol/L`, right, 19, { size: 15, weight: 600, align: "right" });
    ctx.drawImage(normal, left, Y(7.8), width, Y(3.9) - Y(7.8));
    ctx.fillStyle = C.ok;
    ctx.fillRect(left, Y(7.8), width, 0.75);
    ctx.fillRect(left, Y(3.9), width, 0.75);
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 1;
    for (let v = 0; v <= maxG; v += maxG > 20 ? 10 : 5) {
      ctx.beginPath();
      ctx.moveTo(left, Y(v));
      ctx.lineTo(right, Y(v));
      ctx.stroke();
      label(ctx, String(v), left - 7, Y(v), { size: 11, align: "right" });
    }
    const lower = h - 33;
    const insTop = bottom + 43;
    label(ctx, tr("起作用的胰岛素 · 相对量", "Active insulin · relative"), 13, bottom + 24, { weight: 600 });
    label(ctx, `${Ie.toFixed(1)}×`, right, bottom + 24, { weight: 600, align: "right" });
    // Name the changing scale as well as the latest value. A strong
    // response can exceed five times the initial insulin activity.
    const maxI = Math.max(5, Math.ceil(Math.max(...iHist) / 5) * 5);
    for (const v of [0, maxI]) {
      const y = v ? insTop : lower;
      ctx.fillStyle = C.line;
      ctx.fillRect(left, y, width, 1);
      label(ctx, v + "×", left - 7, y, { size: 11, align: "right" });
    }
    // Show the direction and extent of the excursion from the model's
    // baseline, even while the peak scrolls away from the current value.
    ctx.save();
    ctx.translate(left, Y(5));
    ctx.scale(width / (SAMPLES - 1), (bottom - top) * 5 / maxG);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let i = 0; i < SAMPLES; i++) ctx.lineTo(i, 1 - gHist[i] / 5);
    ctx.lineTo(SAMPLES - 1, 0);
    ctx.closePath();
    ctx.fillStyle = excursion;
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = C.machine;
    ctx.setLineDash([3, 4]);
    for (const m of meals) {
      const x = right - (t - m) / WINDOW * width;
      ctx.beginPath();
      ctx.moveTo(x, top + 6);
      ctx.lineTo(x, bottom);
      ctx.moveTo(x, insTop);
      ctx.lineTo(x, lower);
      ctx.stroke();
      ctx.fillStyle = C.inkSoft;
      ctx.beginPath();
      ctx.moveTo(x, top + 6);
      ctx.lineTo(x - 4, top - 2);
      ctx.lineTo(x + 4, top - 2);
      ctx.fill();
    }
    ctx.setLineDash([]);
    ctx.lineCap = ctx.lineJoin = "round";
    function trace(series: number[], max: number, y0: number, y1: number, color: string) {
      let y = y0;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i < SAMPLES; i++) {
        y = y1 - (series[i] / max) * (y1 - y0);
        ctx.lineTo(left + i / (SAMPLES - 1) * width, y);
      }
      ctx.stroke();
      circle(ctx, right, y, 4.8);
      ctx.strokeStyle = C.paper;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.fill();
      circle(ctx, right, y, 1.6);
      ctx.fillStyle = C.paper;
      ctx.fill();
    }
    trace(gHist, maxG, top, bottom, sugar);
    trace(iHist, maxI, insTop, lower, C.membrane);
    for (let i = 1; i < 6; i++) {
      ctx.fillStyle = C.machine;
      ctx.fillRect(left + i * width / 6, lower + 4, 1, 4);
    }
    label(ctx, tr("6 小时前", "6 h ago"), left, h - 14, { size: 11 });
    label(ctx, tr("现在", "Now"), right, h - 14, { align: "right", size: 11 });
    const state = G < 3.9 ? tr("低于绿带", "below the band") : G > 7.8 ? tr("高于绿带", "above the band") : tr("在绿带内", "in the band");
    const action = body === "type1" ? tr("胰岛素分泌极少", "Very little insulin is released")
      : body === "type2" ? tr("胰岛素敏感度只有平时的三成", "Insulin sensitivity is 30% of normal")
      : t - meals[meals.length - 1] < 8 ? tr("糖开始进入血液", "Sugar starts entering the blood")
      : G > 5.1 ? tr("胰岛素促进糖的储存", "Insulin helps store sugar") : G < 4.9 ? tr("肝脏释放糖", "The liver releases sugar") : tr("加餐，观察两条曲线", "Try a meal and watch both curves");
    const text = `${G.toFixed(1)} mmol/L · ${state} · ${action}`;
    if (text !== last) out.textContent = last = text;
  }

  animate(host, (dt) => {
    if (!play.isPlaying()) return;
    carry += dt * SPEED;
    if (carry < DT) return;
    while (carry >= DT) {
      step();
      carry -= DT;
    }
    draw();
  });
  draw();
}
