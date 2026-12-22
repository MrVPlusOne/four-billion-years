// Wolpert's French flag. A source at the left end releases molecules that
// wander (diffusion) and are broken down after a while, so the level falls
// with distance. Each cell reads its own time-averaged level against two
// thresholds: blue above the upper one, white between, red below. Raising the
// dose moves the boundaries away from the source; stretching the embryo
// shows that a gradient only reaches a fixed distance.

import { stepPlayer } from "./step-player";
import { C, NARROW, betAnswered, button, circle, guide, label, markRestart, mix, readout, reducedMotion, row, slider, stage, stepText } from "./lib";
import { bloom, dot, fill, grain, line, plate } from "./illustration";
import { mountReadings } from "./flag-memory";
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
  if (el.dataset.mode === "readings") {
    const open = () => mountReadings(el, cellsInSection);
    if (betAnswered("dose", open)()) open();
    return;
  }
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.5, 380, () => draw(), 0.94);
  const shares = row(host, "readout experiment-result");
  shares.hidden = true;
  const ctl = row(host);
  let target = 0;
  const play = stepPlayer(ctl, false, () => { target = 0; });
  const unlocked = betAnswered("dose", () => {
    ranges.prepend(sourceLabel);
    draw();
  });
  const next = button(ctl, tr("下一步", "Next step"), () => {
    play.set(false);
    if (ticks >= 270) {
      reset();
      draw();
      return;
    }
    target = ticks < 30 ? 30 : ticks < 90 ? 90 : 270;
  }, "btn-primary");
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
    onInput: (v) => { if (!unlocked()) return; dose = v; adjust(); },
  });
  const sourceLabel = source.input.parentElement!;
  const length = slider(ranges, {
    label: tr("胚胎长度", "Embryo length"),
    min: 1,
    max: 3,
    step: 0.5,
    value: len,
    fmt: (v) => `×${v}`,
    onInput: (v) => {
      len = v;
      resize();
      adjust();
    },
  });
  next.dataset.action = "advance";
  sourceLabel.dataset.action = "source";
  length.input.parentElement!.dataset.action = "length";
  // Keep the two related sliders side by side, with values above the tracks.
  for (const input of ranges.querySelectorAll("input")) {
    input.parentElement!.style.cssText = "display:grid;grid-template-columns:1fr auto;row-gap:0;flex:1;min-width:0";
    input.style.cssText = "height:40px;grid-row:2;grid-column:1/-1;width:100%;min-width:0;margin:0";
    (input.nextElementSibling as HTMLElement).style.minWidth = "0";
  }
  if (!unlocked()) sourceLabel.remove();
  for (const b of ctl.querySelectorAll("button")) b.style.minHeight = "40px";
  const out = readout(host);
  const still = reducedMotion();
  function adjust() {
    if (el.dataset.lectureStep !== undefined) return;
    play.set(!still);
    if (still) target = ticks + 270;
    draw();
  }

  const xs = new Float32Array(MAX_MOLECULES);
  const ys = new Float32Array(MAX_MOLECULES);
  let n = 0;
  let level = new Float32Array(CELLS_PER_UNIT);
  let counts = new Uint16Array(CELLS_PER_UNIT);
  let owed = 0;
  let ticks = 0, carry = 0;
  let seed = 73;
  // Keep a replay independent of redraws and the page's other animations.
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return (seed + 0.5) / 4294967296;
  }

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
    ticks = carry = owed = 0;
    seed = 73;
    level.fill(0);
  }

  function tick(dt: number) {
    ticks++;
    owed += RATE * dose * dt;
    while (owed >= 1 && n < MAX_MOLECULES) {
      xs[n] = random() * 0.01;
      ys[n] = 0.5 + (random() - 0.5) * 0.6;
      n++;
      owed -= 1;
    }
    owed = Math.min(owed, 1);
    const step = Math.sqrt(2 * D * dt);
    const die = K * dt;
    for (let i = 0; i < n; i++) {
      if (random() < die) {
        n--;
        xs[i] = xs[n];
        ys[i] = ys[n];
        i--;
        continue;
      }
      const r = Math.sqrt(-2 * Math.log(random()));
      const a = 2 * Math.PI * random();
      let x = xs[i] + step * r * Math.cos(a);
      if (x < 0) x = -x;
      if (x > len) x = 2 * len - x;
      xs[i] = x;
      let y = ys[i] + 0.08 * r * Math.sin(a);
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

  let last = "", atEnd = false;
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
    const step = ticks === 0 ? 1 : ticks <= 30 ? 2 : ticks <= 90 ? 3 : 4;
    const result = step === 4 ? tr(`蓝 ${pct(blue)}% · 白 ${pct(white)}% · 红 ${pct(m - blue - white)}%`,
      `Blue ${pct(blue)}% · white ${pct(white)}% · red ${pct(m - blue - white)}%`) : "";
    if (shares.textContent !== result) {
      shares.textContent = result;
      shares.hidden = !result;
    }
    const note = step === 1
      ? tr("按下一步，看看分子从左端的源放出来后会往哪儿走。", "Press Next step to release molecules at the left end.")
      : step === 2 ? tr("分子一边扩散一边分解，离源越远，留下的就越少。", "Molecules spread and break down, so fewer reach the far end.")
      : step === 3 ? tr("看框里的细胞，柱子越过下面的门槛就从红变白，再过上面那道就变蓝。", "Watch the boxed cell turn from red to white past the lower line and blue past the upper one.")
      : dose !== 1 ? tr("黑线是原来蓝色的大致边界。", "The black mark is the old blue boundary.")
      : len > 1 ? tr("胚胎变长，扩散的距离没变。", "A longer embryo, the same diffusion length.")
      : el.closest('[data-clip="stretch"]') ? tr("保持源不变，把胚胎长度拖到三倍。", "Leave the source alone and drag Embryo length to three.")
      : unlocked() ? tr("试试调大源放出的量。", "Try turning up the source.")
      : tr("押完下一题就能调源放出的量。", "Try the next bet to unlock the source.");
    const text = stepText(step, 4) + " · " + note;
    const restart = ticks >= 270;
    if (atEnd !== restart) {
      atEnd = restart;
      markRestart(next, restart);
      next.textContent = restart ? tr("↺ 从头看", "↺ Start over") : tr("下一步", "Next step");
    }
    if (text !== last) out.textContent = last = text;
  }

  play.animate(host, (dt) => {
    if (!target && !play.isPlaying()) return;
    if (target) {
      // Jump to stops in small slices, including on reduced-motion phones.
      const deadline = performance.now() + 5;
      do tick(1 / 30); while (ticks < target && performance.now() < deadline);
      if (ticks < target) return;
      target = 0;
    } else {
      carry += dt;
      if (carry < 1 / 30) return;
      while (carry >= 1 / 30) {
        tick(1 / 30);
        carry -= 1 / 30;
      }
    }
    draw();
  }, () => target > 0);
  draw();
  // Replay half-detents too. More molecules enter on every tick of
  // the source change. Stretching only the row must keep that rate fixed.
  guide(el, (stretch, at, previous) => {
    if (previous < 0) {
      play.set(false);
      source.set(1);
      length.set(1);
      reset();
    }
    while (ticks < at) {
      if (stretch) {
        if (ticks >= 270 && ticks < 310 && ticks % 10 === 0) length.set(len + .5);
      } else {
        if (ticks === 270 || ticks === 560) source.set(1.5);
        if (ticks === 280) source.set(2);
        if (ticks === 570) source.set(1);
      }
      tick(1 / 30);
    }
    draw();
  });
}
