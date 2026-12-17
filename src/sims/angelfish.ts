// A growing angelfish, two ways. Top: the young fish's stripes treated as a
// drawing and scaled up with the body. Bottom: the stripes computed live by a
// one-dimensional activator–inhibitor model (Gierer–Meinhardt) on a body that
// grows by adding cells; when the gaps get too wide, new stripes appear in
// them, as Kondo and Asai saw in real fish.

import { C, animate, button, circle, label, mix, playButton, readout, row, stage } from "./lib";
import { tr } from "../i18n";

const START = 32;
const END = 128;
const DU = 1;
const DV = 20;
const DECAY = 1.5;
const SIGMA = 0.1;
const DT = 0.01;
const STEPS_PER_SECOND = 16000;
/** Model time between added cells. */
const GROW_EVERY = 20;
const STRIPE = 1.4;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.69, 490, () => draw(), 1.12);
  const ctl = row(host);
  const play = playButton(ctl, false, (running) => { if (running && u.length === END) reset(); });
  button(ctl, tr("↺ 回到小鱼", "↺ Small fish"), () => {
    reset();
    play.set(false);
    draw();
  });
  const out = readout(host);

  let u: number[] = [];
  let v: number[] = [];
  let young: number[] = [];
  let clock = 0;
  let carry = 0;
  let un: number[] = [];
  let vn: number[] = [];
  let last = "";

  function relax(steps: number) {
    for (let k = 0; k < steps; k++) {
      const n = u.length;

      for (let i = 0; i < n; i++) {
        const ul = u[i ? i - 1 : 1];
        const ur = u[i < n - 1 ? i + 1 : n - 2];
        const vl = v[i ? i - 1 : 1];
        const vr = v[i < n - 1 ? i + 1 : n - 2];
        un[i] = u[i] + DT * (DU * (ul + ur - 2 * u[i]) + (u[i] * u[i]) / v[i] - u[i] + SIGMA);
        vn[i] = v[i] + DT * (DV * (vl + vr - 2 * v[i]) + DECAY * (u[i] * u[i] - v[i]));
      }
      [u, un] = [un, u];
      [v, vn] = [vn, v];
    }
  }
  function reset() {
    // Excite three interior peaks so both fish start with three visible
    // stripes. New cells still enter at random positions as the fish grows.
    u = Array.from({ length: START }, (_, i) => 1 - 0.06 * Math.cos(6 * Math.PI * i / (START - 1)));
    v = Array.from({ length: START }, () => 1);
    un.length = vn.length = START;
    relax(12000);
    young = u.slice();
    clock = carry = 0;
  }
  const body = new Path2D("M 0 -6 C 20 -18 34 -28 60 -24 Q 84 -21 96 -6 L 101 -2 L 99 0 L 101 2 C 82 25 53 34 24 17 L 0 6 Z");
  const fin = new Path2D("M 5 -8 Q 8 -21 3 -29 C 32 -27 54 -36 77 -19 L 39 -7 Z");
  const tail = new Path2D("M 3 -5 Q -5 -8 -19 -18 Q -24 0 -19 18 Q -5 8 3 5 Z");
  const back = s.ctx.createLinearGradient(0, -26, 0, 26);
  back.addColorStop(0, C.ink);
  back.addColorStop(0.22, mix(C.ink, C.membrane, 0.75));
  back.addColorStop(0.5, C.membrane);
  back.addColorStop(0.77, mix(C.membrane, C.ink, 0.35));
  back.addColorStop(1, mix(C.membrane, C.water, 0.53));
  const rays = s.ctx.createLinearGradient(0, -30, 0, -8);
  rays.addColorStop(0, C.energy);
  rays.addColorStop(0.13, C.membrane);
  rays.addColorStop(1, C.ink);
  const scales = new Path2D();
  for (let j = -5; j <= 5; j++) {
    for (let i = 0; i < 15; i++) {
      const x = i * 5.2 + (j % 2) * 2.6;
      scales.moveTo(x + 2, j * 4 - 2);
      scales.quadraticCurveTo(x - 1, j * 4, x + 2, j * 4 + 2);
    }
  }
  const sheen = s.ctx.createRadialGradient(42, -12, 1, 49, 0, 37);
  sheen.addColorStop(0, "rgba(255,255,255,.26)");
  sheen.addColorStop(0.65, "rgba(255,255,255,.03)");
  sheen.addColorStop(1, "rgba(31,35,40,.10)");
  const pectoral = new Path2D("M 71 2 Q 64 15 48 13 Q 54 4 69 0 Z");
  const pale = mix(C.water, C.membrane, 0.13);
  function draw() {
    const { ctx, w, h } = s;
    ctx.fillStyle = C.water;
    ctx.fillRect(0, 0, w, h);
    const half = h / 2;
    const length = Math.min(END, u.length + clock / GROW_EVERY);
    const L = Math.min(w * 0.73, (half - 43) / 0.63) * length / END;
    const youngCount = stripes(young);
    const liveCount = stripes(u);
    for (const lane of [0, 1]) {
      const y = lane * half;
      label(ctx, lane ? tr("边长边形成", "New pattern as it grows") : tr("原图放大", "Scaled drawing"), 14, y + 20, { weight: 600, size: 14, halo: false });
      const count = lane ? liveCount : youngCount;
      label(ctx, tr(`${count} 条`, `${count} stripes`), w - 14, y + 20, { align: "right", weight: 600, size: 14, halo: false });
      fish(ctx, w / 2 - L * 0.39, y + half / 2 + 14, L, lane ? u : young);
    }
    ctx.fillStyle = C.machine;
    ctx.fillRect(14, half, w - 28, 1);
    const scale = (length / START).toFixed(1);
    const text = tr(`体长 ×${scale} · 原图 ${youngCount} 条，实时形成的花纹 ${liveCount} 条。`, `Length ×${scale} · Drawing ${youngCount} stripes · Growing pattern ${liveCount}.`);
    if (text !== last) out.textContent = last = text;
  }

  function fish(ctx: CanvasRenderingContext2D, x: number, y: number, L: number, pattern: number[]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(L / 100, L / 100);
    ctx.lineJoin = "round";
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.min(1.1, 135 / L);
    ctx.save();
    // The tail folds towards and away from the viewer as the body grows.
    const phase = (u.length - START + clock / GROW_EVERY) * 1.1;
    ctx.scale(0.91 + 0.09 * Math.cos(phase), 1);
    ctx.fillStyle = C.membrane;
    ctx.fill(tail);
    ctx.stroke(tail);
    ctx.strokeStyle = pale;
    ctx.lineWidth = 0.55;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * 1.2);
      ctx.lineTo(-19, i * 4.8);
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = rays;
    for (const side of [1, -1]) {
      ctx.save();
      ctx.scale(1, side);
      ctx.fill(fin);
      ctx.strokeStyle = C.ink;
      ctx.stroke(fin);
      ctx.strokeStyle = pale;
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        ctx.moveTo(8 + i * 5, -27);
        ctx.lineTo(19 + i * 4.7, -12);
      }
      ctx.clip(fin);
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = back;
    ctx.fill(body);
    ctx.save();
    ctx.clip(body);
    // Map a whole above-threshold run to one ribbon. The two lanes use the
    // same map, including fractional crossings between neighbouring samples.
    ctx.fillStyle = pale;
    let from = 0;
    for (let i = 0; i <= pattern.length; i++) {
      const prev = i > 0 && pattern[i - 1] > STRIPE;
      const next = i < pattern.length && pattern[i] > STRIPE;
      if (prev === next) continue;
      const k = i === 0 || i === pattern.length ? i : i - 0.5 + (STRIPE - pattern[i - 1]) / (pattern[i] - pattern[i - 1]);
      // End the pattern at the gill. Even a new stripe at the rightmost
      // cell must be visible instead of vanishing into the eye or mouth.
      const at = 2 + 71 * k / pattern.length;
      if (next) { from = at; continue; }
      ctx.beginPath();
      ctx.moveTo(from, -26);
      ctx.quadraticCurveTo(from + 4, 0, from, 26);
      ctx.lineTo(at, 26);
      ctx.quadraticCurveTo(at + 4, 0, at, -26);
      ctx.fill();
    }
    ctx.lineWidth = 0.44;
    ctx.strokeStyle = "rgba(255,255,255,.30)";
    ctx.stroke(scales);
    ctx.fillStyle = sheen;
    ctx.fill(body);
    ctx.lineWidth = 0.5;
    ctx.fillStyle = "rgba(238,245,248,.28)";
    ctx.strokeStyle = "rgba(238,245,248,.62)";
    ctx.fill(pectoral);
    ctx.stroke(pectoral);
    ctx.strokeStyle = C.energy;
    ctx.lineWidth = 2;
    ctx.stroke(body);
    ctx.restore();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.min(1, 145 / L);
    ctx.stroke(body);
    ctx.beginPath();
    ctx.moveTo(78, -10);
    ctx.quadraticCurveTo(71, 3, 81, 9);
    ctx.strokeStyle = pale;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(95, 1);
    ctx.lineTo(100, 0);
    ctx.strokeStyle = C.ink;
    ctx.stroke();
    ctx.fillStyle = C.energy;
    circle(ctx, 88, -5, 4);
    ctx.fill();
    ctx.fillStyle = C.ink;
    circle(ctx, 88, -5, 2.8);
    ctx.fill();
    ctx.fillStyle = C.card;
    circle(ctx, 89, -6, 0.95);
    ctx.fill();
    ctx.restore();
  }

  reset();
  animate(host, (dt) => {
    if (!play.isPlaying()) return;
    carry += dt * STEPS_PER_SECOND;
    const steps = Math.floor(carry);
    carry -= steps;
    relax(steps);
    clock += steps * DT;
    if (clock >= GROW_EVERY) {
      clock -= GROW_EVERY;
      const i = 1 + Math.floor(Math.random() * (u.length - 2));
      u.splice(i, 0, u[i]);
      v.splice(i, 0, v[i]);
      if (u.length >= END) play.set(false);
    }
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
