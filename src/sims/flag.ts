// Wolpert's French flag. A source at the left end releases molecules that
// wander (diffusion) and are broken down after a while, so the level falls
// with distance. Each cell reads its own time-averaged level against two
// thresholds: blue above the upper one, white between, red below. Raising the
// dose moves the boundaries away from the source; stretching the embryo
// shows that a gradient only reaches a fixed distance.

import { FONT, NARROW, animate, button, css, randn, readout, row, slider, stage } from "./lib";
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
  const s = stage(host, 0.48, 380, () => draw(), 0.85);
  const ctl = row(host);
  let dose = 1;
  let len = 1;
  slider(ctl, {
    label: tr("源放出的量", "Amount released at the source"),
    min: 0.5,
    max: 4,
    step: 0.5,
    value: dose,
    fmt: (v) => `×${v}`,
    onInput: (v) => (dose = v),
  });
  slider(ctl, {
    label: tr("胚胎长度", "Embryo length"),
    min: 1,
    max: 3,
    step: 0.5,
    value: len,
    fmt: (v) => `×${v}`,
    onInput: (v) => {
      len = v;
      resize();
    },
  });
  button(ctl, tr("↺ 关掉源，重来", "↺ Switch off and restart"), () => reset());
  const out = readout(host);

  let xs = new Float32Array(MAX_MOLECULES);
  let ys = new Float32Array(MAX_MOLECULES);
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
    time = 0;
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

  function colour(v: number): string {
    return v >= HIGH ? css("--blue") : v >= LOW ? "#f7f4ec" : "#d9534f";
  }

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.clearRect(0, 0, w, h);
    const m = cells();
    const left = narrow ? 14 : 34;
    const right = w - (narrow ? 14 : 34);
    const cw = (right - left) / m;
    // Chart of each cell's averaged level, on a log scale so both thresholds show.
    const chartTop = 26;
    const chartBottom = h * 0.5;
    const logMax = Math.log10(C0 * 4.4);
    const Y = (v: number) => chartBottom - (Math.log10(Math.max(1, v)) / logMax) * (chartBottom - chartTop);
    ctx.font = `12px ${FONT}`;
    ctx.fillStyle = css("--muted");
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(tr("每个细胞身边的平均浓度", "Average level next to each cell"), left, 16);
    for (let c = 0; c < m; c++) {
      ctx.fillStyle = colour(level[c]);
      const y = Y(level[c]);
      ctx.fillRect(left + c * cw + 0.5, y, Math.max(1, cw - 1), chartBottom - y);
    }
    ctx.strokeStyle = css("--line");
    ctx.lineWidth = 1;
    ctx.strokeRect(left - 0.5, chartTop, right - left + 1, chartBottom - chartTop);
    for (const [v, label] of [
      [HIGH, tr("高过这条：蓝", "above this: blue")],
      [LOW, tr("高过这条：白", "above this: white")],
    ] as const) {
      ctx.strokeStyle = css("--ink-soft");
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(left, Y(v));
      ctx.lineTo(right, Y(v));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = css("--ink-soft");
      ctx.textAlign = "right";
      ctx.fillText(label, right - 4, Y(v) - 4);
    }
    // The embryo: a capsule of cells with the molecules drifting through it.
    const bandTop = chartBottom + (narrow ? 34 : 40);
    const bandH = Math.min(80, h - bandTop - 34);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(left - 6, bandTop, right - left + 12, bandH, bandH / 2);
    ctx.fillStyle = css("--water");
    ctx.fill();
    ctx.clip();
    for (let c = 0; c < m; c++) {
      ctx.fillStyle = colour(level[c]);
      ctx.fillRect(left + c * cw + 0.6, bandTop, Math.max(1, cw - 1.2), bandH);
    }
    ctx.fillStyle = "rgba(122,90,10,0.55)";
    const sx = (right - left) / len;
    for (let i = 0; i < n; i++) ctx.fillRect(left + xs[i] * sx - 0.9, bandTop + ys[i] * bandH - 0.9, 1.8, 1.8);
    ctx.restore();
    ctx.strokeStyle = css("--ink-soft");
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(left - 6, bandTop, right - left + 12, bandH, bandH / 2);
    ctx.stroke();
    // The source.
    const pulse = 0.5 + 0.5 * Math.sin(time * 5);
    ctx.fillStyle = css("--gold");
    ctx.globalAlpha = 0.6 + 0.4 * pulse;
    ctx.beginPath();
    ctx.arc(left, bandTop + bandH / 2, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = css("--ink-soft");
    ctx.font = `12px ${FONT}`;
    ctx.textAlign = "left";
    ctx.fillText(tr("源", "source"), left - 6, bandTop - 8);
    ctx.textAlign = "right";
    ctx.fillText(tr("胚胎的另一头", "far end of the embryo"), right + 6, bandTop + bandH + 18);
    // Readout: the share of the embryo in each colour.
    const share = [0, 0, 0];
    for (let c = 0; c < m; c++) share[level[c] >= HIGH ? 0 : level[c] >= LOW ? 1 : 2]++;
    const pct = share.map((k) => Math.round((k / m) * 100));
    out.innerHTML =
      tr(`蓝 <b>${pct[0]}%</b> · 白 <b>${pct[1]}%</b> · 红 <b>${pct[2]}%</b>`, `Blue <b>${pct[0]}%</b> · white <b>${pct[1]}%</b> · red <b>${pct[2]}%</b>`) +
      (time < 3 ? tr(" · 源刚打开，分子还在往外散", " · the source has just opened; molecules are still spreading") : "") +
      (len > 1 && time > 6 ? tr(" · 坡的长度没变，国旗只画在了前面", " · the slope is no longer than before, so the flag only covers the front") : "");
  }

  animate(host, (dt) => {
    tick(dt);
    draw();
  });
  draw();
}
