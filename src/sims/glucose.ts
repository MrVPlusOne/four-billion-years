// A blood-sugar control loop. A meal pours glucose into the blood; the
// pancreas senses the level (after an adjustable delay) and releases insulin
// in proportion to how high it is; insulin, acting with a lag, makes liver and
// muscle take glucose up and stops the liver releasing it; below the set point
// the liver releases glucose (glucagon's job). Strong and late responses
// overshoot and swing.

import { example } from "./worked-example";
import { C, animate, button, circle, guide, label, mix, playButton, readout, row, segmented, slider, stage } from "./lib";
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
  const normal = mealTrace(1, 0), late = mealTrace(2, 30);
  const stops = [15, 45, 150, 45, 93, 240];
  const lesson = example(el, 280, [
    tr("刚吃完饭，糖从小肠进了血，金线开始往上走。",
      "The gold line rises as sugar from the meal enters the blood through the small intestine."),
    tr("血糖一高，胰腺就多放胰岛素，等它起了作用（蓝线），肌肉多收糖，血糖就回落了。",
      "In response the pancreas releases more insulin, whose delayed action (blue) helps muscles take up sugar."),
    tr("血糖回到饭前的水平，胰腺也收了手，蓝线跟着落下来。",
      "As sugar returns to its starting level the pancreas eases off, and the blue line falls too."),
    tr("同一顿饭，反应晚半小时，力度加倍，血糖比上次（虚线）冲得更高。",
      "With the same meal but a response twice as strong and 30 minutes late, sugar peaks higher than before (dashes)."),
    tr("血糖已经跌到饭前水平以下，胰岛素还在使劲，肌肉还在收糖。",
      "Insulin keeps muscles taking up sugar even after the level falls below where it began."),
    tr("胰高血糖素催肝脏放糖，血糖又回升，每次纠正都慢半拍，曲线就来回晃。",
      "Glucagon prompts the liver to release sugar again, and the curve swings as each correction comes late."),
  ], (ctx, time) => {
    const i = Math.floor(time), compare = time > 2;
    const start = i === 2 && compare ? 0 : stops[i];
    const minute = start + (stops[Math.ceil(time)] - start) * (time - i);
    const end = Math.round(minute / DT);
    const x = (j: number) => 29 + j * DT * 1.23;
    const sugar = mix(C.energy, C.ink, 0.3);
    label(ctx, compare ? tr("晚 30 分钟 · 两倍力度", "30 min late · 2×") : tr("正常反应", "Usual response"), 13, 17, { weight: 600 });
    label(ctx, tr(`饭后 ${Math.round(minute)} 分钟`, `${Math.round(minute)} min after eating`), 326, 17, { align: "right" });
    for (const k of [0, 1]) {
      const bottom = k ? 249 : 132;
      const y = (v: number) => bottom - v * 7.2;
      const color = k ? C.membrane : sugar;
      label(ctx, k ? tr("胰岛素作用 · 相对值", "Insulin activity · relative") : tr("血糖 · 毫摩尔/升", "Blood sugar · mmol/L"),
        12, bottom - 94, { weight: 600, color });
      if (!k) {
        ctx.fillStyle = mix(C.ok, C.paper, 0.83);
        ctx.fillRect(x(0), y(7.8), x(480) - x(0), y(3.9) - y(7.8));
      }
      for (const v of [0, 5, 10]) {
        ctx.fillStyle = C.line; ctx.fillRect(x(0), y(v), x(480) - x(0), 1);
        label(ctx, String(v), 21, y(v), { align: "right", size: 11 });
      }
      const trace = (values: number[], n: number, ghost: boolean) => {
        ctx.strokeStyle = ghost ? C.machine : color; ctx.lineWidth = ghost ? 1.5 : 2.5;
        ctx.setLineDash(ghost ? [4, 4] : []);
        ctx.beginPath();
        for (let j = 0; j <= n; j++) ctx.lineTo(x(j), y(values[j]));
        ctx.stroke(); ctx.setLineDash([]);
      };
      if (compare) trace(normal[k], normal[k].length - 1, true);
      const series = (compare ? late : normal)[k];
      trace(series, end, false);
      const v = series[end];
      circle(ctx, x(end), y(v), 4);
      ctx.fillStyle = color; ctx.fill();
      label(ctx, v.toFixed(1) + (k ? "×" : ""), 322, bottom - 94, { align: "right", weight: 600, color });
    }
    ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x(end), 51); ctx.lineTo(x(end), 250); ctx.stroke();
    for (let h = 0; h <= 4; h++) label(ctx, tr(`${h} 小时`, `${h} h`), x(h * 120), 266, { align: "center", size: 11 });
  }, { label: tr("自己调一调", "Try the controls"), mount: experiment });

  guide(el, (trial, tick, previous) => {
    if (!trial) lesson.seek(tick / 100);
    else if (previous < 0) lesson.seek(null);
  });
}

function mealTrace(gain: number, delay: number) {
  const glucose = [5], insulin = [1];
  let G = 5, I = 1, Ie = 1;
  for (let t = 0; t < 240; t += DT) {
    const lag = glucose[Math.max(0, glucose.length - 1 - delay / DT)];
    [G, I, Ie] = advance(G, I, Ie, lag, t, gain, "healthy");
    glucose.push(G); insulin.push(Ie);
  }
  return [glucose, insulin];
}

function advance(G: number, I: number, Ie: number, lagG: number, t: number, gain: number, body: Body) {
  const sens = body === "type2" ? 0.3 : 1;
  const secrete = body === "type1" ? 0.05 : Math.max(0, 1 + gain * (lagG - 5));
  I += ((secrete - I) / T_SECRETE) * DT;
  Ie += ((I - Ie) / T_ACT) * DT;
  const meal = t < 300 ? MEAL * t / MEAL_TAU ** 2 * Math.exp(-t / MEAL_TAU) : 0;
  const glucagon = G < 5 ? 2.5 * (5 - G) : 0;
  const liver = P0 * Math.max(0, Math.min(5, 1 + glucagon - 0.6 * (Ie * sens - 1)));
  const uptake = (KU * Ie * sens + KN) * G;
  G = Math.max(0.5, G + (liver + meal - uptake) * DT);
  return [G, I, Ie];
}

function experiment(el: HTMLElement) {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.59, 432, () => draw(), 1.08);
  const ctl = row(host);
  ctl.style.columnGap = "6px";
  const play = playButton(ctl);
  let gain = 1;
  let delay = 0;
  let body: Body = "healthy";
  const modes = segmented(ctl, "", [
    { label: tr("健康", "Healthy"), value: "healthy" as Body },
    { label: tr("1 型", "Type 1"), value: "type1" as Body },
    { label: tr("2 型", "Type 2"), value: "type2" as Body },
  ], body, (v) => {
    body = v;
    ranges.style.display = body === "type1" ? "none" : "";
    reset();
  });
  modes.element.style.flex = "1 1 180px";
  const ranges = row(host);
  ranges.style.alignItems = "end";
  ranges.style.columnGap = "10px";
  button(ctl, tr("吃一顿饭", "Eat a meal"), reset, "btn-primary").dataset.action = "experiment";
  const strength = slider(ranges, {
    label: tr("力度", "Strength"),
    min: 0.3,
    max: 3,
    step: 0.1,
    value: gain,
    fmt: (v) => `×${v.toFixed(1)}`,
    onInput: (v) => (gain = v),
  });
  const lag = slider(ranges, {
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
  /** Glucose and active insulin, one sample per DT minutes. */
  const gHist: number[] = new Array(SAMPLES).fill(5);
  const iHist: number[] = new Array(SAMPLES).fill(1);
  let carry = 0;

  function reset() {
    t = carry = 0;
    G = 5; I = Ie = 1;
    gHist.fill(G); iHist.fill(Ie);
    draw();
    play.set(true);
  }

  function step() {
    const lagG = gHist[Math.max(0, gHist.length - 1 - Math.round(delay / DT))];
    [G, I, Ie] = advance(G, I, Ie, lagG, t, gain, body);
    t += DT;
    gHist.push(G);
    iHist.push(Ie);
    gHist.shift();
    iHist.shift();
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
    ctx.lineCap = ctx.lineJoin = "round";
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
    if (t <= WINDOW) {
      const x = right - t / WINDOW * width;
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
    if (t <= WINDOW) {
      const minutes = Math.round(t);
      label(ctx, tr(`饭后 ${minutes} 分钟`, `${minutes} min after eating`), (left + right) / 2, h - 14,
        { size: 12, align: "center", weight: 600 });
    }
    const state = G < 3.9 ? tr("低于绿带", "below the band") : G > 7.8 ? tr("高于绿带", "above the band") : tr("在绿带内", "in the band");
    const action = body === "type1" ? tr("胰岛素分泌极少", "Very little insulin is released")
      : body === "type2" ? tr("胰岛素敏感度只有平时的三成", "Insulin sensitivity is 30% of normal")
      : t < 8 ? tr("糖开始进入血液", "Sugar starts entering the blood")
      : G > 5.1 ? tr("胰岛素促进糖的储存", "Insulin helps store sugar") : G < 4.9 ? tr("肝脏释放糖", "The liver releases sugar") : tr("看两条曲线怎样变化", "Watch how the curves change");
    const text = t === 0 ? tr("每次换身体或按“吃一顿饭”，都从同一顿饭重新开始。", "Changing body or pressing Eat a meal restarts the same meal.")
      : `${G.toFixed(1)} mmol/L · ${state} · ${action}`;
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
  reset();

  // One trial per meal. Ticks after the reading move only the controls
  // for the next trial, leaving the old curves on screen until the press.
  guide(el, (trial, tick, previous) => {
    if (!trial) return;
    if (previous < 0) {
      strength.set(trial === 3 ? 2 : 1);
      lag.set(trial === 2 || trial === 3 ? 30 : 0);
      modes.set(trial === 4 ? "type1" : trial === 5 ? "type2" : "healthy");
      play.set(false);
    }
    const stop = (trial === 3 ? 93 : 90) / DT;
    for (let i = Math.max(0, previous); i < Math.min(tick, stop); i++) step();
    const n = tick - stop;
    if (n > 0) {
      if (trial === 1) lag.set(5 * n);
      if (trial === 2) strength.set(1 + n / 10);
      if (trial === 3) {
        strength.set(2 - Math.min(n, 10) / 10);
        lag.set(30 - Math.max(n - 10, 0) * 5);
      }
    }
    draw();
  });
  return host;
}
