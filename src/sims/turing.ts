// Turing patterns from local rules: a two-chemical reaction–diffusion system
// (the Gray–Scott model) on a grid. The pattern-maker makes more of itself by
// using up a fuel that spreads faster than it does, so each peak starves its
// surroundings: local self-enhancement with inhibition at a distance. Start
// from scattered random bumps; tap or drag to add more.

import { C, mix, animate, button, easeInOut, label, playButton, readout, row, segmented, stage } from "./lib";
import { tr } from "../i18n";

const COLS = 128;
const UPDATES = 30;
const STEPS_PER_UPDATE = 9;

interface Preset {
  f: number;
  k: number;
}
const SPOTS: Preset = { f: 0.0367, k: 0.0649 };
const STRIPES: Preset = { f: 0.029, k: 0.057 };
const HOLES: Preset = { f: 0.039, k: 0.058 };

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.6, 440, () => draw(), 1.0);
  const ctl = row(host);
  const play = playButton(ctl, true);
  ctl.style.columnGap = "8px";
  let preset = SPOTS;
  let fastFuel = true;
  segmented(ctl, "", [
    { label: tr("斑点", "spots"), value: SPOTS },
    { label: tr("条纹", "stripes"), value: STRIPES },
    { label: tr("反斑", "holes"), value: HOLES },
  ], preset, (v) => {
    preset = v;
    seed();
    draw();
  });
  const extra = row(host);
  extra.style.columnGap = "8px";
  button(extra, tr("↺ 重撒", "↺ Reseed"), () => { seed(); draw(); });
  button(extra, tr("加一点", "Add spot"), () => { bump(COLS / 2, Math.floor(rows / 2), 2); draw(); });
  segmented(extra, tr("抑制方扩散", "Inhibitor"), [
    { label: "2×", value: true },
    { label: "1×", value: false },
  ], fastFuel, (v) => {
    fastFuel = v;
    seed();
    draw();
  });

  const out = readout(host);

  const rows = Math.round(COLS * 0.6);
  const N = COLS * rows;
  let A = new Float32Array(N);
  let B = new Float32Array(N);
  let A2 = new Float32Array(N);
  let B2 = new Float32Array(N);
  let steps = 0;
  const off = document.createElement("canvas");
  // Interpolate concentration before applying the ink scale. This keeps
  // contours sharp without increasing the cost of the reaction model.
  const zoom = 2;
  off.width = COLS * zoom;
  off.height = rows * zoom;
  const octx = off.getContext("2d")!;
  const img = octx.createImageData(off.width, off.height);

  function bump(cx: number, cy: number, r: number) {
    for (let y = -r; y <= r; y++)
      for (let x = -r; x <= r; x++) {
        if (x * x + y * y > r * r) continue;
        const i = ((cy + y + rows) % rows) * COLS + ((cx + x + COLS) % COLS);
        B[i] = 1;
        A[i] = 0.5;
      }
  }
  function seed() {
    A.fill(1);
    B.fill(0);
    for (let k = 0; k < 40; k++) bump(Math.floor(Math.random() * COLS), Math.floor(Math.random() * rows), 2);
    steps = 0;
  }

  function step() {
    const { f, k } = preset;
    const dA = fastFuel ? 1 : 0.5;
    const dB = 0.5;
    for (let y = 0; y < rows; y++) {
      const ym = ((y + rows - 1) % rows) * COLS;
      const yp = ((y + 1) % rows) * COLS;
      const y0 = y * COLS;
      for (let x = 0; x < COLS; x++) {
        const xm = (x + COLS - 1) % COLS;
        const xp = (x + 1) % COLS;
        const i = y0 + x;
        const la = 0.2 * (A[y0 + xm] + A[y0 + xp] + A[ym + x] + A[yp + x]) + 0.05 * (A[ym + xm] + A[ym + xp] + A[yp + xm] + A[yp + xp]) - A[i];
        const lb = 0.2 * (B[y0 + xm] + B[y0 + xp] + B[ym + x] + B[yp + x]) + 0.05 * (B[ym + xm] + B[ym + xp] + B[yp + xm] + B[yp + xp]) - B[i];
        const abb = A[i] * B[i] * B[i];
        A2[i] = A[i] + dA * la - abb + f * (1 - A[i]);
        B2[i] = B[i] + dB * lb + abb - (k + f) * B[i];
      }
    }
    [A, A2] = [A2, A];
    [B, B2] = [B2, B];
    steps++;
  }

  // Two steep changes in tone bring out the contours of a dividing spot.
  // Keep the scale monotone and use this same table for the key and field.
  const colours = new Uint8Array(256 * 3);
  const key = s.ctx.createLinearGradient(0, 0, 72, 0);
  const light = mix(C.paper, C.water, 0.4);
  const mid = mix(C.membrane, C.water, 0.2);
  const dark = mix(C.ink, C.membrane, 0.33);
  for (let i = 0; i < 256; i++) {
    const v = i / 255;
    const t = v * 0.62 + 0.22 * easeInOut((v - 0.23) / 0.15) + 0.16 * easeInOut((v - 0.61) / 0.15);
    const ink = t < 0.5 ? mix(light, mid, 2 * t) : mix(mid, dark, 2 * t - 1);
    key.addColorStop(i / 255, ink);
    // Read back the same ink in the canvas's canonical hex form.
    s.ctx.fillStyle = ink;
    const hex = s.ctx.fillStyle;
    for (let c = 0; c < 3; c++) colours[3 * i + c] = parseInt(hex.slice(1 + 2 * c, 3 + 2 * c), 16);
  }
  let last = "";
  const scale = () => Math.max((s.w - 24) / COLS, (s.h - 54) / rows);
  function draw() {
    const { ctx, w, h } = s;
    const d = img.data;
    let peak = 0;
    function pigment(i: number, v: number) {
      const k = Math.round(Math.min(1, Math.max(0, (v - 0.048) * 3.65)) * 255) * 3;
      d[i] = colours[k];
      d[i + 1] = colours[k + 1];
      d[i + 2] = colours[k + 2];
      d[i + 3] = 255;
    }
    for (let i = 0; i < N; i++) {
      const x = i % COLS;
      const j = x === COLS - 1 ? i - x : i + 1;
      const a = B[i];
      const b = B[j];
      const c = B[(i + COLS) % N];
      const e = B[(j + COLS) % N];
      peak = Math.max(peak, a);
      const pos = (i * 4 - x * 2) * 4;
      pigment(pos, a);
      pigment(pos + 4, (a + b) * 0.5);
      pigment(pos + COLS * 8, (a + c) * 0.5);
      pigment(pos + COLS * 8 + 4, (a + b + c + e) * 0.25);
    }
    octx.putImageData(img, 0, 0);
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    label(ctx, tr("激活者浓度", "Activator"), 12, 21, { size: 14, weight: 600 });
    label(ctx, tr("低", "Low"), w - 129, 21, { align: "right" });
    ctx.save();
    ctx.translate(w - 123, 15);
    ctx.fillStyle = key;
    ctx.fillRect(0, 0, 72, 11);
    ctx.strokeStyle = C.inkSoft;
    ctx.lineWidth = 0.75;
    ctx.strokeRect(0, 0, 72, 11);
    for (let i = 0; i <= 5; i++) {
      ctx.fillStyle = C.inkSoft;
      ctx.fillRect(14.4 * i - 0.5, 11, 1, 3);
    }
    ctx.restore();
    label(ctx, tr("高", "High"), w - 12, 21, { align: "right" });
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(12, 42, w - 24, h - 54, 6);
    ctx.clip();
    const k = scale();
    ctx.drawImage(off, (w - COLS * k) / 2, (h + 30 - rows * k) / 2, COLS * k, rows * k);
    ctx.restore();
    ctx.strokeStyle = C.ink + "38";
    ctx.lineWidth = 1;
    ctx.stroke();
    const state = steps < 100 ? tr("零星的随机起伏", "Scattered random bumps")
      : peak < 0.01 ? tr("起伏消失了", "The bumps have faded")
      : !fastFuel ? tr("扩散一样快，起伏逐渐消失", "Equal diffusion rates let the bumps fade")
      : tr("每个格子只和周围八个格子打交道", "Each square interacts only with its eight neighbours");
    const count = Math.floor(steps / 100) * 100;
    const text = count ? tr(`约 ${count} 步 · ${state}`, `About ${count} steps · ${state}`) : state;
    if (text !== last) out.textContent = last = text;
  }

  function paint(e: PointerEvent) {
    const r = s.canvas.getBoundingClientRect();
    const k = scale();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    if (x < 12 || x > s.w - 12 || y < 42 || y > s.h - 12) return;
    bump(Math.floor((x - s.w / 2) / k + COLS / 2), Math.floor((y - (s.h + 30) / 2) / k + rows / 2), 2);
    if (!play.isPlaying()) draw();
  }
  s.canvas.style.touchAction = "none";
  s.canvas.addEventListener("pointerdown", (e) => {
    s.canvas.setPointerCapture(e.pointerId);
    paint(e);
  });
  s.canvas.addEventListener("pointermove", (e) => {
    if (s.canvas.hasPointerCapture(e.pointerId)) paint(e);
  });

  seed();
  let carry = 0;
  animate(host, (dt) => {
    if (!play.isPlaying()) return;
    carry += dt * UPDATES;
    if (carry < 1) return;
    const n = Math.floor(carry);
    carry -= n;
    for (let k = 0; k < STEPS_PER_UPDATE * n; k++) step();
    draw();
  });
  draw();
}
