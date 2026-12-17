// Wolpert's French flag. A source at the left end releases molecules that
// wander (diffusion) and are broken down after a while, so the level falls
// with distance. Each cell reads its own time-averaged level against two
// thresholds: blue above the upper one, white between, red below. Raising the
// dose moves the boundaries away from the source; stretching the embryo
// shows that a gradient only reaches a fixed distance.

import { C, NARROW, animate, button, circle, label, mix, playButton, randn, readout, row, slider, stage } from "./lib";
import { tr } from "../i18n";

/** Decay length of the gradient, in units of the normal embryo length. */
const LAMBDA = 0.25;
/** Breakdown rate per second of animation; a molecule lives 1/K seconds on average. */
const K = 0.5;
const D = LAMBDA * LAMBDA * K;
/** Molecules released per second at dose 1. */
const RATE = 750;
const CELLS_PER_UNIT = 24;
/** Seconds over which a cell averages what it sees. */
const AVERAGE = 1.5;
/** Thresholds (molecules per cell, time-averaged) that put the boundaries at 1/3 and 2/3 at dose 1. */
const C0 = RATE / (K * LAMBDA) / CELLS_PER_UNIT;
const HIGH = C0 * Math.exp(-1 / 3 / LAMBDA);
const LOW = C0 * Math.exp(-2 / 3 / LAMBDA);
const MAX_MOLECULES = 7000;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.5, 380, () => draw(), 0.94);
  const ctl = row(host);
  const play = playButton(ctl, true);
  button(ctl, tr("↺ 重来", "↺ Reset"), () => { reset(); draw(); });
  let dose = 1;
  let len = 1;
  const ranges = row(host);
  ranges.style.alignItems = "end";
  slider(ranges, {
    label: tr("源放出的量", "Amount released at the source"),
    min: 0.5,
    max: 4,
    step: 0.5,
    value: dose,
    fmt: (v) => `×${v}`,
    onInput: (v) => { dose = v; draw(); },
  });
  slider(ranges, {
    label: tr("胚胎长度", "Embryo length"),
    min: 1,
    max: 3,
    step: 0.5,
    value: len,
    fmt: (v) => `×${v}`,
    onInput: (v) => {
      len = v;
      resize();
      draw();
    },
  });
  // Keep the two related sliders side by side, with values above the tracks.
  for (const input of ranges.querySelectorAll("input")) {
    input.parentElement!.style.cssText = "display:grid;grid-template-columns:1fr auto;row-gap:0;flex:1;min-width:0";
    input.style.cssText = "grid-row:2;grid-column:1/-1;width:100%;min-width:0;margin:0";
    (input.nextElementSibling as HTMLElement).style.minWidth = "0";
  }
  const out = readout(host);

  const xs = new Float32Array(MAX_MOLECULES);
  const ys = new Float32Array(MAX_MOLECULES);
  let n = 0;
  let level = new Float32Array(CELLS_PER_UNIT);
  let counts = new Uint16Array(CELLS_PER_UNIT);
  let owed = 0;
  let time = 0;

  const cells = () => Math.round(CELLS_PER_UNIT * len);
  function resize() {
    const m = cells();
    const old = level;
    level = new Float32Array(m);
    level.set(old.subarray(0, Math.min(m, old.length)));
    counts = new Uint16Array(m);
    let j = 0;
    for (let i = 0; i < n; i++) {
      if (xs[i] > len) continue;
      xs[j] = xs[i];
      ys[j] = ys[i];
      j++;
    }
    n = j;
  }
  function reset() {
    n = 0;
    time = owed = 0;
    level.fill(0);
  }

  function tick(dt: number) {
    time += dt;
    owed += RATE * dose * dt;
    while (owed >= 1 && n < MAX_MOLECULES) {
      xs[n] = Math.random() * 0.01;
      ys[n] = 0.5 + (Math.random() - 0.5) * 0.6;
      n++;
      owed -= 1;
    }
    owed = Math.min(owed, 1);
    const step = Math.sqrt(2 * D * dt);
    const die = K * dt;
    for (let i = 0; i < n; i++) {
      if (Math.random() < die) {
        n--;
        xs[i] = xs[n];
        ys[i] = ys[n];
        i--;
        continue;
      }
      let x = xs[i] + step * randn();
      if (x < 0) x = -x;
      if (x > len) x = 2 * len - x;
      xs[i] = x;
      let y = ys[i] + 0.08 * randn();
      if (y < 0.05) y = 0.1 - y;
      if (y > 0.95) y = 1.9 - y;
      ys[i] = y;
    }
    counts.fill(0);
    const m = counts.length;
    for (let i = 0; i < n; i++) counts[Math.min(m - 1, Math.floor(xs[i] * CELLS_PER_UNIT))]++;
    const a = Math.min(1, dt / AVERAGE);
    for (let c = 0; c < m; c++) level[c] += (counts[c] - level[c]) * a;
  }

  const red = mix(C.selfish, C.paper, 0.08);
  const neutral = mix(C.paper, C.dead, 0.6);
  const surface = s.ctx.createLinearGradient(0, 0, 1, 0);
  surface.addColorStop(0, "rgba(31,35,40,.25)");
  surface.addColorStop(0.21, "rgba(255,255,255,.28)");
  surface.addColorStop(0.52, "rgba(255,255,255,.02)");
  surface.addColorStop(1, "rgba(31,35,40,.30)");
  const colour = (v: number) => v >= HIGH ? C.membrane : v >= LOW ? C.card : red;
  let last = "";
  function draw() {
    const { ctx, w, h } = s;
    const left = 18;
    const right = w - 18;
    const m = cells();
    const cw = (right - left) / m;
    const top = 38;
    const bottom = h * 0.53;
    const Y = (v: number) => bottom - Math.log1p(v) / Math.log1p(C0 * 4.6) * (bottom - top);
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    label(ctx, tr("细胞读到的浓度", "Local concentration"), left, 19, { weight: 600, size: 14 });
    label(ctx, tr("对数刻度", "Log scale"), right, 19, { align: "right" });
    const band = bottom + 17;
    const bh = Math.min(49, h * 0.145);
    let blue = 0;
    let white = 0;
    for (let i = 0; i < m; i++) {
      const x = left + i * cw;
      const v = level[i];
      const y = Math.max(top, Y(v));
      if (v >= HIGH) blue++;
      else if (v >= LOW) white++;
      const gap = Math.min(1.5, cw * 0.18);
      ctx.fillStyle = colour(v);
      ctx.fillRect(x + gap / 2, y, cw - gap, bottom - y);
      // The strip is a row of living cells, each under its own reading.
      ctx.save();
      ctx.translate(x + gap / 2, band);
      ctx.scale(cw - gap, bh);
      ctx.beginPath();
      ctx.roundRect(0, 0, 1, 1, { x: 0.44, y: 0.18 });
      ctx.fill();
      ctx.fillStyle = surface;
      ctx.fill();
      ctx.fillStyle = v >= LOW && v < HIGH ? C.machine : C.ink;
      ctx.globalAlpha = 0.43;
      ctx.beginPath();
      ctx.ellipse(0.5, 0.62 + 0.07 * Math.sin(i * 8.3), 0.28, 0.15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (v >= LOW && v < HIGH) {
        ctx.lineWidth = 1;
        ctx.strokeStyle = C.machine;
        ctx.strokeRect(x + gap / 2, y, cw - gap, bottom - y);
        ctx.beginPath();
        ctx.roundRect(x + gap / 2, band, cw - gap, bh, { x: 0.44 * (cw - gap), y: bh * 0.18 });
        ctx.stroke();
      }
    }
    // Label each band, so its meaning survives without colour.
    ctx.strokeStyle = C.inkSoft;
    ctx.lineWidth = 1.5;
    for (const v of [HIGH, LOW]) {
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(left, Y(v));
      ctx.lineTo(right, Y(v));
      ctx.stroke();
      ctx.setLineDash([]);
    }
    label(ctx, tr("蓝", "Blue"), right - 3, Y(HIGH) - 11, { align: "right" });
    label(ctx, tr("白", "White"), right - 3, (Y(HIGH) + Y(LOW)) / 2, { align: "right" });
    label(ctx, tr("红", "Red"), right - 3, Y(LOW) + 12, { align: "right" });
    // Sample the visible dots, never the concentration. Every molecule counts.
    const y0 = band + bh + 7;
    const height = h - y0 - 34;
    ctx.fillStyle = C.water;
    ctx.fillRect(left, y0, right - left, height);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = neutral;
    ctx.strokeRect(left, y0, right - left, height);
    ctx.fillStyle = C.inkSoft;
    ctx.beginPath();
    const max = w < NARROW ? 400 : 950;
    for (let i = 0; i < Math.min(max, n); i++) {
      const x = left + xs[i] * (right - left) / len;
      const y = y0 + ys[i] * height;
      ctx.moveTo(x + 1.3, y);
      ctx.arc(x, y, 1.3, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.fillStyle = C.energy;
    circle(ctx, left, y0 + height / 2, 6);
    ctx.fill();
    ctx.strokeStyle = C.inkSoft;
    ctx.stroke();
    label(ctx, tr("源", "Source"), left, h - 16, { weight: 600 });
    label(ctx, tr("胚胎另一端", "Far end"), right, h - 16, { align: "right" });
    const pct = (count: number) => Math.round(count / m * 100);
    const text = tr(`蓝 ${pct(blue)}% · 白 ${pct(white)}% · 红 ${pct(m - blue - white)}%`,
      `Blue ${pct(blue)}% · white ${pct(white)}% · red ${pct(m - blue - white)}%`) +
      (time < 3 ? tr(" · 分子正从左端散开。", " · Molecules spread from the left.")
      : len > 1 && time > 6 ? tr(" · 胚胎变长，分子扩散的特征距离不变。", " · A longer embryo, the same diffusion length.") : "");
    if (text !== last) out.textContent = last = text;
  }

  let carry = 0;
  animate(host, (dt) => {
    if (!play.isPlaying()) return;
    carry += dt;
    if (carry < 1 / 30) return;
    while (carry >= 1 / 30) {
      tick(1 / 30);
      carry -= 1 / 30;
    }
    draw();
  });
  draw();
}
