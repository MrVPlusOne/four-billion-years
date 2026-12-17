// Turing patterns from local rules: a two-chemical reaction–diffusion system
// (the Gray–Scott model) on a grid. The pattern-maker makes more of itself by
// using up a fuel that spreads faster than it does, so each peak starves its
// surroundings: local self-enhancement with inhibition at a distance. Start
// from scattered random bumps; tap or drag to add more.

import { FONT, NARROW, animate, button, css, readout, row, segmented, stage } from "./lib";
import { tr } from "../i18n";

const COLS = 128;
const STEPS_PER_FRAME = 20;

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
  let preset = SPOTS;
  let fastFuel = true;
  segmented(ctl, tr("花纹", "Pattern"), [
    { label: tr("斑点", "spots"), value: SPOTS },
    { label: tr("条纹", "stripes"), value: STRIPES },
    { label: tr("反过来的斑点", "inverted spots"), value: HOLES },
  ], preset, (v) => {
    preset = v;
    seed();
  });
  segmented(ctl, tr("抑制的那一方散得", "The inhibiting side spreads"), [
    { label: tr("快一倍", "twice as fast"), value: true },
    { label: tr("一样快", "equally fast"), value: false },
  ], fastFuel, (v) => {
    fastFuel = v;
    seed();
  });
  button(ctl, tr("↺ 重新撒点", "↺ New random bumps"), () => seed());
  const out = readout(host);

  const rows = Math.round(COLS * 0.6);
  const N = COLS * rows;
  let A = new Float32Array(N);
  let B = new Float32Array(N);
  let A2 = new Float32Array(N);
  let B2 = new Float32Array(N);
  let steps = 0;
  const off = document.createElement("canvas");
  off.width = COLS;
  off.height = rows;
  const octx = off.getContext("2d")!;
  const img = octx.createImageData(COLS, rows);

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

  const light = "#f4ead6";
  const dark = "#5a3418";
  function draw() {
    const { ctx, w, h } = s;
    const d = img.data;
    const lo = parseInt(light.slice(1), 16);
    const hi = parseInt(dark.slice(1), 16);
    for (let i = 0; i < N; i++) {
      const t = Math.min(1, B[i] * 3.2);
      d[i * 4] = ((lo >> 16) & 255) * (1 - t) + ((hi >> 16) & 255) * t;
      d[i * 4 + 1] = ((lo >> 8) & 255) * (1 - t) + ((hi >> 8) & 255) * t;
      d[i * 4 + 2] = (lo & 255) * (1 - t) + (hi & 255) * t;
      d[i * 4 + 3] = 255;
    }
    octx.putImageData(img, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = true;
    // Fill the stage, cropping the grid rather than stretching it.
    const scale = Math.max(w / COLS, h / rows);
    ctx.drawImage(off, (w - COLS * scale) / 2, (h - rows * scale) / 2, COLS * scale, rows * scale);
    ctx.font = `12px ${FONT}`;
    ctx.textAlign = "left";
    if (w >= NARROW || steps < 600) {
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      const label = steps < 600 ? tr("开始：几乎均匀，只有零星的随机凸起", "Start: almost uniform, with a few random bumps") : tr("深色：激活者多的地方", "Dark: where the pattern-maker is high");
      const tw = ctx.measureText(label).width;
      ctx.fillRect(6, 6, tw + 12, 22);
      ctx.fillStyle = css("--ink-soft");
      ctx.fillText(label, 12, 21);
    }
    out.innerHTML = fastFuel
      ? tr(`已经算了 <b>${steps}</b> 步 · 每一步，每个格子只看自己和身边八个格子`, `<b>${steps}</b> steps so far · at each step, every square looks only at itself and its eight neighbours`)
      : tr(`已经算了 <b>${steps}</b> 步 · 两种分子散得一样快时，凸起会慢慢消失，花纹长不出来`, `<b>${steps}</b> steps so far · when both spread equally fast, the bumps fade away and no pattern forms`);
  }

  // Tap or drag to add the pattern-maker.
  let down = false;
  const paint = (e: PointerEvent) => {
    const r = s.canvas.getBoundingClientRect();
    const scale = Math.max(s.w / COLS, s.h / rows);
    const gx = Math.floor((e.clientX - r.left - (s.w - COLS * scale) / 2) / scale);
    const gy = Math.floor((e.clientY - r.top - (s.h - rows * scale) / 2) / scale);
    if (gx >= 0 && gx < COLS && gy >= 0 && gy < rows) bump(gx, gy, 2);
  };
  s.canvas.addEventListener("pointerdown", (e) => {
    down = true;
    paint(e);
  });
  s.canvas.addEventListener("pointermove", (e) => down && paint(e));
  window.addEventListener("pointerup", () => (down = false));

  seed();
  animate(host, () => {
    for (let k = 0; k < STEPS_PER_FRAME; k++) step();
    draw();
  });
  draw();
}
