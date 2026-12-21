// Diffusion. "walk": a cloud of random walkers spreads like √t while a
// marcher at constant speed moves like t. "scale": how long diffusion takes
// over distances from a protein to a person.

import { C, guide, animate, button, circle, fmtDuration, fmtLength, label, legend, playButton, randn, readout, row, segmented, slider, stage } from "./lib";
import { Landmark, ruler } from "./landmark-ruler";
import { disc } from "./illustration";
import { pondWater } from "./pond-art";
import { tr } from "../i18n";

export function mount(el: HTMLElement, opts: DOMStringMap): void {
  if (opts.mode === "scale") mountScale(el);
  else mountWalk(el);
}

const WALKERS = 400;

function mountWalk(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.53, 400, draw, 0.9);
  const ctl = row(host);
  const water = pondWater();
  const walker = disc(C.membrane);
  const orange = "#db7618";
  const marcher = disc(orange);
  const xs = new Float64Array(WALKERS);
  const ys = new Float64Array(WALKERS);
  const D = 30;
  // Choose the marcher's speed so the two distances are equal at t = 2.
  const speed = Math.sqrt(2 * D);
  let t = 0;
  let last = -1;
  const play = playButton(ctl, true, (on) => {
    if (on && t >= 40) reset();
  });
  function reset() {
    xs.fill(0);
    ys.fill(0);
    t = 0;
    draw();
  }
  button(ctl, tr("↺ 重新放出", "↺ Release again"), reset);
  const out = readout(host);
  const key = [
    { color: C.membrane, stamp: walker, label: tr("乱走的分子", "Random walk") },
    { color: orange, stamp: marcher, label: tr("匀速直走", "Steady march") },
  ];

  function draw() {
    const { ctx, w, h } = s;
    const rms = Math.sqrt(4 * D * t);
    const straight = speed * t;
    const cx = w * 0.32;
    const cy = h / 2;
    // Pull back continuously so both measurements stay visible on the same scale.
    const u = Math.min((cx - 16) / Math.max(20, rms), (cy - 40) / Math.max(20, rms), (w - cx - 18) / Math.hypot(38, straight));
    ctx.drawImage(water, 0, 0, w, h);
    ctx.lineCap = "round";
    ctx.save();
    ctx.beginPath();
    ctx.rect(10, 34, w - 20, h - 70);
    ctx.clip();
    ctx.globalAlpha = 0.7;
    for (let i = 0; i < WALKERS; i++) ctx.drawImage(walker, cx + xs[i] * u - 2.3, cy + ys[i] * u - 2.3, 4.6, 4.6);
    ctx.restore();
    circle(ctx, cx, cy, rms * u);
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = C.membrane;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = C.paper;
    ctx.fillRect(cx, cy - 2.3, straight * u, 4.6);
    ctx.fillStyle = orange;
    ctx.fillRect(cx, cy - 1.25, straight * u, 2.5);
    circle(ctx, cx + straight * u, cy, 7);
    ctx.fillStyle = C.card;
    ctx.fill();
    ctx.drawImage(marcher, cx + straight * u - 6.5, cy - 6.5, 13, 13);
    circle(ctx, cx, cy, 3);
    ctx.fillStyle = C.ink;
    ctx.fill();
    legend(ctx, key, 14, 18, w - 26);
    const tick = u > 3 ? 10 : u > 1.5 ? 20 : 50;
    ctx.fillRect(14, h - 19, tick * u, 2);
    label(ctx, String(tick), 20 + tick * u, h - 18, { halo: false });
    label(ctx, tr("尺子随画面缩放", "Changing scale"), w - 12, h - 18, { align: "right", halo: false });
    if (Math.round(t * 10) === last) return;
    last = Math.round(t * 10);
    const ratio = t > 2.5 ? (straight / rms).toFixed(1) : "";
    out.innerHTML = tr(
      `时间 <b>${t.toFixed(1)}</b> · 乱走约 <b>${rms.toFixed(0)}</b> · 直走 <b>${straight.toFixed(0)}</b>${ratio ? `，是乱走的 <b>${ratio} 倍</b>` : ""}`,
      `Time <b>${t.toFixed(1)}</b> · typical spread <b>${rms.toFixed(0)}</b> · straight line <b>${straight.toFixed(0)}</b>${ratio ? ` (<b>${ratio}×</b> as far)` : ""}`,
    );
  }

  function advance(dt: number, random = Math.random) {
    dt = Math.min(dt, 40 - t);
    t += dt;
    const k = Math.sqrt(2 * D * dt);
    for (let i = 0; i < WALKERS; i++) {
      xs[i] += k * randn(random);
      ys[i] += k * randn(random);
    }
  }
  animate(host, dt => {
    if (!play.isPlaying()) return;
    advance(dt);
    draw();
    if (t >= 40) play.set(false);
  });
  draw();
  guide(el, (_, tick, previous, random) => {
    if (previous < 0) { play.set(false); reset(); }
    for (let i = Math.max(previous, 0); i < tick; i++) advance(1 / 30, random);
    draw();
  });
}

const LANDMARKS: Landmark[] = [
  [1e-8, "蛋白质", "protein", "protein"],
  [1e-6, "细菌", "bacterium", "bacterium"],
  [2e-5, "人体细胞", "body cell", "cell"],
  [1e-3, "沙粒", "sand grain", "sand"],
  [1e-2, "手指宽度", "finger width", "finger"],
  [1, "人的身高", "your height", "person"],
];

function mountScale(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.34, 210, draw, 0.64);
  const ctl = row(host);
  // Diffusion coefficients in m²/s: oxygen in water, an average protein in cytoplasm.
  let D = 2e-9;
  let logL = -6;
  const material = segmented(ctl, "", [
    { label: tr("氧气在水里", "oxygen in water"), value: 2e-9 },
    { label: tr("蛋白质在细胞里", "a protein in a cell"), value: 1e-11 },
  ], D, (v) => {
    D = v;
    draw();
  });
  const distance = slider(ctl, {
    label: tr("走多远", "Distance"),
    min: -8,
    max: 0,
    step: 0.05,
    value: logL,
    fmt: (v) => fmtLength(10 ** v),
    onInput: (v) => {
      logL = v;
      draw();
    },
  });
  const out = readout(host, "readout big");

  function draw() {
    ruler(s, LANDMARKS, -8, 0, logL, C.membrane);
    const L = 10 ** logL;
    // Three-dimensional typical time t ≈ L² / 6D.
    const t = (L * L) / (6 * D);
    out.innerHTML = tr(`走 <b>${fmtLength(L)}</b>，大约要 <b class="hot">${fmtDuration(t)}</b>`, `<b>${fmtLength(L)}</b> takes about <b class="hot">${fmtDuration(t)}</b>`);
  }
  draw();
  guide(el, (kind, tick, previous) => {
    if (previous < 0) material.set(kind ? 1e-11 : 2e-9);
    distance.set(tick / 20 - 8);
  });
}
