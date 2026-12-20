// Turing patterns from local rules: a two-chemical reaction–diffusion system
// (the Gray–Scott model) on a grid. The pattern-maker makes more of itself by
// using up a fuel that spreads faster than it does, so each peak starves its
// surroundings: local self-enhancement with inhibition at a distance. Start
// from scattered random bumps; tap or drag to add more.

import { C, mix, animate, button, easeInOut, label, playButton, readout, row, segmented, stage } from "./lib";
import { example } from "./worked-example";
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

export function mount(el: HTMLElement): void {
  example(el, 240, [
    tr("蓝线是这一排格子里激活者的浓度，有几个地方碰巧高一点。",
      "The blue line shows the activator along one row, with a few bumps just by chance."),
    tr("激活者用原料造出更多的自己，越多造得越快，左边先冒出一个峰。",
      "The activator uses up material to make more of itself, so a small lead on the left grows into a peak."),
    tr("原料扩散得更快，从两旁涌来补缺，两旁的原料也跟着少了。",
      "The supply diffuses faster, draining both flanks as it rushes in to feed the peak."),
    tr("原料不够，激活者造得赶不上消耗，蓝峰旁边的两个小包就瘪了。",
      "With too little material to replace lost activator, the two bumps beside the peak fade."),
    tr("远一点原料还够，第二个峰隔着一段空隙长了起来。",
      "Farther away there’s still enough for a second peak, leaving a gap between the two."),
    tr("现在让两者扩散得一样快，补给跟不上，连最先冒头的峰也撑不住。",
      "At equal diffusion rates in this model, the supply can’t keep up and even the first peak dies away."),
  ], rowOfCells, { label: tr("铺成一片 · 2×", "Grow a pattern · 2×"), mount: field });
}

// A schematic cross-section. The broad dip in available substrate is the
// inhibition in this model. It is not a second, secreted inhibitor.
function rowOfCells(ctx: CanvasRenderingContext2D, t: number) {
  const centre = { align: "center", weight: 600 } as const;
  const onset = easeInOut(t), drain = easeInOut(t - 1), fade = easeInOut(t - 2);
  const far = easeInOut(t - 3), equal = easeInOut(t - 4);
  const bump = (x: number, at: number, width: number) => Math.exp(-(((x - at) / width) ** 2));
  const blue = C.membrane, gold = mix(C.energy, C.ink, 0.32);
  label(ctx, tr("激活者", "Activator"), 17, 21, { color: blue, weight: 600 });
  label(ctx, t > 4 ? tr("原料扩散 1×", "Supply spreads at 1×") : tr("原料扩散 2×", "Supply spreads at 2×"), 322, 21, { align: "right", weight: 600 });
  label(ctx, tr("还剩多少原料？", "Material left"), 17, 152, { color: gold, weight: 600 });
  function level(x: number) {
    const edges = bump(x, 62, 9) + bump(x, 145, 10);
    const a = 0.035 + (0.13 + 0.81 * onset) * bump(x, 103, 14)
      + 0.12 * edges * (1 - fade) + (0.1 + 0.8 * far) * bump(x, 241, 14);
    const used = onset * 0.82 * bump(x, 103, 16 + 52 * drain) + far * 0.76 * bump(x, 241, 47);
    return [a * (1 - equal), 1 - used * (1 - equal)];
  }
  for (const i of [0, 1]) {
    const y = i ? 220 : 113, ink = i ? gold : blue;
    ctx.fillStyle = C.line; ctx.fillRect(16, y, 308, 1);
    ctx.beginPath();
    for (let x = 16; x <= 324; x++) ctx.lineTo(x, y - (i ? 48 : 70) * level(x)[i]);
    ctx.strokeStyle = ink; ctx.lineWidth = 2.3; ctx.stroke();
    ctx.lineTo(324, y); ctx.lineTo(16, y); ctx.closePath();
    ctx.fillStyle = mix(C.paper, ink, 0.17); ctx.fill();
  }
  for (let j = 0; j < 22; j++) {
    const x = 23 + j * 14;
    ctx.fillStyle = mix(C.water, blue, level(x)[0]);
    ctx.beginPath(); ctx.roundRect(x - 6, 116, 12, 16, 4); ctx.fill();
    ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 0.7; ctx.stroke();
  }
  if (t >= 2 && t <= 3) {
    label(ctx, "→", 59, 193, centre);
    label(ctx, "←", 148, 193, centre);
  }
  if (t === 4) label(ctx, tr("← 间距 →", "← gap →"), 172, 75, centre);
}

function field(el: HTMLElement) {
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
  ], preset, (v) => {
    preset = v;
    speed.set(true);
  });
  const extra = row(host);
  extra.style.columnGap = "8px";
  button(extra, tr("↺ 重撒", "↺ Reseed"), () => { seed(); draw(); });
  button(extra, tr("加一点", "Add spot"), () => { bump(COLS / 2, Math.floor(rows / 2), 2); draw(); });
  const speed = segmented(extra, tr("原料扩散", "Supply"), [
    { label: "2×", value: true },
    { label: "1×", value: false },
  ], fastFuel, (v) => {
    fastFuel = v;
    play.set(true);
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
      : peak < 0.01 ? tr("起伏消失了，按 2× 再试一次。", "The bumps have faded. Try 2× again.")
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
  s.canvas.style.touchAction = "pan-y pinch-zoom";
  s.canvas.addEventListener("pointerup", e => { if (e.pointerType === "touch") paint(e); });
  s.canvas.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch") return;
    s.canvas.setPointerCapture(e.pointerId);
    paint(e);
  });
  s.canvas.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "touch" && s.canvas.hasPointerCapture(e.pointerId)) paint(e);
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
  return host;
}
