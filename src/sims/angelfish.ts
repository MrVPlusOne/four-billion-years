// A growing angelfish, two ways. Top: the young fish's stripes treated as a
// drawing and scaled up with the body. Bottom: the stripes computed live by a
// one-dimensional activator–inhibitor model (Gierer–Meinhardt) on a body that
// grows by adding cells; when the gaps get too wide, new stripes appear in
// them, as Kondo and Asai saw in real fish.

import { FONT, NARROW, animate, button, css, playButton, readout, row, stage } from "./lib";
import { tr } from "../i18n";

const START = 32;
const END = 128;
const DU = 1;
const DV = 20;
const C = 1.5;
const SIGMA = 0.1;
const DT = 0.01;
const STEPS_PER_FRAME = 300;
/** Model time between added cells. */
const GROW_EVERY = 20;
const STRIPE = 1.4;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.62, 460, () => draw(), 1.05);
  const ctl = row(host);
  const play = playButton(ctl, false);
  button(ctl, tr("↺ 回到小鱼", "↺ Back to a small fish"), () => {
    reset();
    play.set(false);
    draw();
  });
  const out = readout(host);

  let u: number[] = [];
  let v: number[] = [];
  let young: number[] = [];
  let clock = 0;

  function relax(steps: number) {
    for (let k = 0; k < steps; k++) {
      const n = u.length;
      const un = new Array<number>(n);
      const vn = new Array<number>(n);
      for (let i = 0; i < n; i++) {
        const ul = u[i ? i - 1 : 1];
        const ur = u[i < n - 1 ? i + 1 : n - 2];
        const vl = v[i ? i - 1 : 1];
        const vr = v[i < n - 1 ? i + 1 : n - 2];
        un[i] = u[i] + DT * (DU * (ul + ur - 2 * u[i]) + (u[i] * u[i]) / v[i] - u[i] + SIGMA);
        vn[i] = v[i] + DT * (DV * (vl + vr - 2 * v[i]) + C * (u[i] * u[i] - v[i]));
      }
      u = un;
      v = vn;
    }
  }
  function reset() {
    // Settle a young fish with three stripes, trying fresh noise until it has exactly three.
    for (let tries = 0; tries < 20; tries++) {
      u = Array.from({ length: START }, () => 1 + 0.1 * (Math.random() - 0.5));
      v = Array.from({ length: START }, () => 1);
      relax(15000);
      if (stripes(u) === 3) break;
    }
    young = u.slice();
    clock = 0;
  }
  function grow() {
    relax(STEPS_PER_FRAME);
    clock += STEPS_PER_FRAME * DT;
    while (clock >= GROW_EVERY && u.length < END) {
      clock -= GROW_EVERY;
      const i = 1 + Math.floor(Math.random() * (u.length - 2));
      u.splice(i, 0, u[i]);
      v.splice(i, 0, v[i]);
    }
    if (u.length >= END) play.set(false);
  }

  function draw() {
    const { ctx, w, h } = s;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = css("--water");
    ctx.fillRect(0, 0, w, h);
    const narrow = w < NARROW;
    const half = h / 2;
    const maxL = Math.min(w * 0.74, (half - 34) / 0.62);
    const L = maxL * (u.length / END);
    const scaleNow = u.length / START;
    // The drawing, scaled: sample the young pattern at the current length.
    const stretched = Array.from({ length: u.length }, (_, i) => young[Math.min(START - 1, Math.floor((i / u.length) * START))]);
    fish(ctx, w / 2 + L * 0.08, half * 0.5 + 12, L, stretched);
    fish(ctx, w / 2 + L * 0.08, half * 1.5 + 6, L, u);
    ctx.font = `12px ${FONT}`;
    ctx.textAlign = "left";
    ctx.fillStyle = css("--ink-soft");
    ctx.fillText(narrow ? tr("花纹是画上去的：跟着放大", "Drawn on: scaled up") : tr("如果花纹是一张画：跟着身体放大", "If the stripes were a drawing: scaled up with the body"), 10, 18);
    ctx.fillText(narrow ? tr("图灵花纹：边长边算", "Turing stripes: computed as it grows") : tr("图灵花纹：身体一边长，两种分子一边算", "Turing stripes: two chemicals at work as the body grows"), 10, half + 12);
    ctx.strokeStyle = css("--line");
    ctx.beginPath();
    ctx.moveTo(0, half - 2);
    ctx.lineTo(w, half - 2);
    ctx.stroke();
    out.innerHTML = tr(
      `体长 <b>×${scaleNow.toFixed(1)}</b> · 放大的图案：<b>${stripes(stretched)}</b> 条，越来越宽 · 图灵花纹：<b>${stripes(u)}</b> 条，间距差不多不变`,
      `Body length <b>×${scaleNow.toFixed(1)}</b> · scaled drawing: <b>${stripes(stretched)}</b> stripes, ever wider · Turing stripes: <b>${stripes(u)}</b> stripes, about the same spacing`,
    );
  }

  /** An angelfish facing right with its body striped by `pattern` (one value per cell, tail to head). */
  function fish(ctx: CanvasRenderingContext2D, cx: number, cy: number, L: number, pattern: number[]) {
    const H = L * 0.62;
    const x0 = cx - L / 2;
    const body = new Path2D();
    body.moveTo(x0 + L, cy);
    body.bezierCurveTo(x0 + L * 0.9, cy - H * 0.55, x0 + L * 0.25, cy - H * 0.62, x0, cy - H * 0.16);
    body.lineTo(x0, cy + H * 0.16);
    body.bezierCurveTo(x0 + L * 0.25, cy + H * 0.62, x0 + L * 0.9, cy + H * 0.55, x0 + L, cy);
    const tail = new Path2D();
    tail.moveTo(x0 + 2, cy - H * 0.12);
    tail.lineTo(x0 - L * 0.2, cy - H * 0.34);
    tail.quadraticCurveTo(x0 - L * 0.13, cy, x0 - L * 0.2, cy + H * 0.34);
    tail.lineTo(x0 + 2, cy + H * 0.12);
    ctx.fillStyle = "#24416e";
    ctx.fill(tail);
    ctx.save();
    ctx.fill(body);
    ctx.clip(body);
    const n = pattern.length;
    const cw = L / n;
    for (let i = 0; i < n; i++) {
      const a = Math.max(0, Math.min(1, (pattern[i] - 1) / 1.6));
      if (a < 0.05) continue;
      ctx.fillStyle = `rgba(232,241,251,${a})`;
      ctx.fillRect(x0 + i * cw - 0.3, cy - H, cw + 0.6, 2 * H);
    }
    ctx.restore();
    ctx.strokeStyle = "#162a4a";
    ctx.lineWidth = 1.5;
    ctx.stroke(body);
    ctx.fillStyle = "#0e1c33";
    ctx.beginPath();
    ctx.arc(x0 + L * 0.86, cy - H * 0.1, Math.max(1.5, L * 0.025), 0, Math.PI * 2);
    ctx.fill();
  }

  reset();
  animate(host, () => {
    if (!play.isPlaying()) return;
    grow();
    draw();
  });
  draw();
}

/** Number of stripes: runs of cells above the stripe threshold. */
function stripes(p: number[]): number {
  let n = 0;
  let on = false;
  for (const x of p) {
    const now = x > STRIPE;
    if (now && !on) n++;
    on = now;
  }
  return n;
}
