// Wolpert's French flag. A source at the left end releases molecules that
// wander (diffusion) and are broken down after a while, so the level falls
// with distance. Each cell reads its own time-averaged level against two
// thresholds: blue above the upper one, white between, red below. Raising the
// dose moves the boundaries away from the source; stretching the embryo
// shows that a gradient only reaches a fixed distance.

import { C, NARROW, animate, betAnswered, button, circle, label, mix, playButton, randn, readout, row, slider, stage } from "./lib";
import { bloom, dot, fill, grain, line, plate } from "./illustration";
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
  const play = playButton(ctl);
  const unlocked = betAnswered("dose", () => {
    source.input.disabled = false;
    draw();
  });
  button(ctl, tr("下一步", "Next step"), () => {
    play.set(false);
    if (time >= 9) reset();
    const stop = time < 1 ? 1 : time < 3 ? 3 : 9;
    while (time < stop) tick(1 / 30);
    draw();
  });
  button(ctl, tr("↺ 重来", "↺ Reset"), () => { play.set(false); reset(); draw(); });
  let dose = 1;
  let len = 1;
  const ranges = row(host);
  ranges.style.alignItems = "end";
  const source = slider(ranges, {
    label: tr("源放出的量", "Source output"),
    min: 0.5,
    max: 4,
    step: 0.5,
    value: dose,
    fmt: (v) => `×${v}`,
    onInput: (v) => { if (!unlocked()) return; dose = v; play.set(true); draw(); },
  });
  source.input.disabled = !unlocked();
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
      play.set(true);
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
  const colours = [C.membrane, C.card, red];
  const cellsInSection = colours.map(colour => plate(16, 50, c => {
    const body = new Path2D("M8 1Q15 1 15 11L15 40Q15 49 8 49C3 49 1 46 1 40L1 9Q1 1 8 1Z");
    const ink = mix(colour, C.ink, 0.64);
    fill(c, body, colour);
    c.save();
    c.clip(body);
    bloom(c, 5, 14, 12, 15, C.paper, 0.29, 7);
    bloom(c, 10, 41, 10, 12, ink, 0.18, 3);
    grain(c, body, 0.33);
    c.restore();
    line(c, body, ink, 1.2);
    line(c, "M3 34Q2 46 8 47M5 39Q5 43 8 44", ink, 0.8);
    dot(c, 8.5, 30, 4.5, ink);
  }));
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
      const index = v >= HIGH ? 0 : v >= LOW ? 1 : 2;
      ctx.fillStyle = colours[index];
      ctx.fillRect(x + gap / 2, y, cw - gap, bottom - y);
      if (index === 1) {
        ctx.lineWidth = 1;
        ctx.strokeStyle = C.machine;
        ctx.strokeRect(x + gap / 2, y, cw - gap, bottom - y);
      }
      // One cell under each exact reading, even in the longest embryo.
      ctx.drawImage(cellsInSection[index], x, band, cw, bh);
    }
    // Follow the sixth cell, then mark the original one-third boundary.
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(left + 5 * cw, band - 3, cw, bh + 6);
    if (dose !== 1) {
      const boundary = left + 8 * cw;
      ctx.fillStyle = C.ink;
      ctx.fillRect(boundary - 1, band - 8, 2, bh + 16);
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
    const text = time === 0 ? tr("按下一步。左端的源一打开，分子会往哪儿去？", "Press Next step. Where will the molecules go when the source opens?")
      : time < 2 ? tr("分子从左端散开，一路上不断分解，越往右柱子就越矮。",
        "The bars fall off to the right as molecules spread from the left and break down along the way.")
      : time < 5 ? tr("看框里的细胞，柱子低于两条线是红色，超过下边的变白，再超过上边的变蓝。",
        "The boxed cell is red below both lines, white above the lower line and blue above the upper one.")
      : tr(`蓝 ${pct(blue)}% · 白 ${pct(white)}% · 红 ${pct(m - blue - white)}%`,
        `Blue ${pct(blue)}% · white ${pct(white)}% · red ${pct(m - blue - white)}%`) +
        (dose !== 1 ? tr(" · 黑线是原来蓝色的大致边界。", " · The black mark is the old blue boundary.")
        : len > 1 ? tr(" · 胚胎变长，扩散的距离没变。", " · A longer embryo, the same diffusion length.")
        : unlocked() ? "" : tr(" · 押完下一题就能调源放出的量。", " · Try the next bet to unlock the source."));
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
