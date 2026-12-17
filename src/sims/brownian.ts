// Brownian motion: a large grain jiggling because invisible water molecules
// keep hitting it. Toggle the water to see the cause.

import { C, animate, button, circle, label, mix, playButton, readout, row, segmented, stage } from "./lib";
import { tr } from "../i18n";

const SMALL = 400;
const MASS = 60;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.56, 440, () => draw(), 0.9);
  const ctl = row(host);
  const play = playButton(ctl, true);
  button(ctl, tr("擦掉轨迹", "Clear the trail"), () => { trail = []; draw(); });
  let showWater = false;
  segmented(ctl, "", [
    { label: tr("显微镜里看到的", "What the microscope shows"), value: false },
    { label: tr("如果能看见水分子", "If you could see the water molecules"), value: true },
  ], false, (v) => { showWater = v; draw(); });
  const out = readout(host);


  // Coordinates in a 0..1 × 0..aspect box; velocities per second.
  const bx = { x: 0.5, y: (s.h - 36) / s.w / 2, vx: 0, vy: 0, r: 0.045 };
  const xs = new Float64Array(SMALL);
  const ys = new Float64Array(SMALL);
  const vxs = new Float64Array(SMALL);
  const vys = new Float64Array(SMALL);
  let trail: [number, number][] = [];
  const H = () => (s.h - 36) / s.w;
  let hit = 0;
  let hitAngle = 0;
  const ochre = mix(C.energy, C.ink, 0.35);
  const speck = mix(C.energy, C.card, 0.38);
  for (let i = 0; i < SMALL; i++) {
    xs[i] = Math.random();
    ys[i] = Math.random() * H();
    const a = Math.random() * Math.PI * 2;
    const v = 0.25 + Math.random() * 0.25;
    vxs[i] = Math.cos(a) * v;
    vys[i] = Math.sin(a) * v;
  }

  const physics = (dt: number) => {
    const h = H();
    for (let i = 0; i < SMALL; i++) {
      xs[i] += vxs[i] * dt;
      ys[i] += vys[i] * dt;
      if (xs[i] < 0 || xs[i] > 1) vxs[i] = -vxs[i];
      if (ys[i] < 0 || ys[i] > h) vys[i] = -vys[i];
      xs[i] = Math.min(1, Math.max(0, xs[i]));
      ys[i] = Math.min(h, Math.max(0, ys[i]));
      const dx = xs[i] - bx.x;
      const dy = ys[i] - bx.y;
      const d = Math.hypot(dx, dy);
      if (d < bx.r && d > 0) {
        // Elastic collision between a light molecule (mass 1) and the grain.
        const nx = dx / d;
        const ny = dy / d;
        const rel = (vxs[i] - bx.vx) * nx + (vys[i] - bx.vy) * ny;
        if (rel < 0) {
          hit = 0.12;
          hitAngle = Math.atan2(ny, nx);
          const j = (2 * rel) / (1 + 1 / MASS);
          vxs[i] -= j * nx;
          vys[i] -= j * ny;
          bx.vx += (j * nx) / MASS;
          bx.vy += (j * ny) / MASS;
        }
        xs[i] = bx.x + nx * bx.r * 1.001;
        ys[i] = bx.y + ny * bx.r * 1.001;
      }
    }
    bx.x += bx.vx * dt;
    bx.y += bx.vy * dt;
    if (bx.x < bx.r || bx.x > 1 - bx.r) bx.vx = -bx.vx;
    if (bx.y < bx.r || bx.y > h - bx.r) bx.vy = -bx.vy;
    bx.x = Math.min(1 - bx.r, Math.max(bx.r, bx.x));
    bx.y = Math.min(h - bx.r, Math.max(bx.r, bx.y));
  };

  function draw() {
    const { ctx, w, h } = s;
    ctx.fillStyle = C.water;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(0, 36);
    if (trail.length > 1) {
      ctx.strokeStyle = C.selfish;
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      trail.forEach(([x, y], i) => (i ? ctx.lineTo(x * w, y * w) : ctx.moveTo(x * w, y * w)));
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (showWater) {
      ctx.fillStyle = C.membrane;
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      for (let i = 0; i < SMALL; i++) {
        ctx.moveTo(xs[i] * w + 2, ys[i] * w);
        ctx.arc(xs[i] * w, ys[i] * w, 2, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    const x = bx.x * w;
    const y = bx.y * w;
    const r = bx.r * w;
    ctx.fillStyle = speck;
    ctx.strokeStyle = ochre;
    ctx.lineWidth = 1.5;
    circle(ctx, x, y, r);
    ctx.fill();
    ctx.stroke();
    for (let i = 0; i < 18; i++) {
      const a = i * 2.39996;
      const d = r * 0.8 * Math.sqrt(i / 18);
      circle(ctx, x + d * Math.cos(a), y + d * Math.sin(a), r * (0.055 + (i % 3) * 0.025));
      ctx.fillStyle = i % 3 ? C.energy : ochre;
      ctx.fill();
    }
    if (showWater && hit > 0) {
      ctx.strokeStyle = C.membrane;
      ctx.lineWidth = 3;
      ctx.globalAlpha = hit / 0.12;
      ctx.beginPath();
      ctx.arc(x, y, r + 2, hitAngle - 0.45, hitAngle + 0.45);
      ctx.stroke();
    }
    ctx.restore();
    const text = showWater
      ? tr("蓝弧标出水分子撞到的地方", "Blue arc marks a collision")
      : tr("颗粒直径约 1 微米", "Grain diameter ≈ 1 µm");
    label(ctx, text, 14, 17, { weight: 600, halo: false });
    if (previous === text) return;
    previous = text;
    out.innerHTML = showWater
      ? tr("水分子从四面撞来，颗粒就这样被撞得乱颤。", "Water molecules strike from every side and jostle the grain.")
      : tr("没有水流推它，颗粒还是一刻不停地乱颤。", "No current pushes the grain, yet it keeps jittering.");
  }

  let previous = "";
  let elapsed = 0;
  animate(host, (dt) => {
    if (!play.isPlaying()) return;
    hit -= dt;
    for (let k = 0; k < 4; k++) physics(dt / 4);
    elapsed += dt;
    if (elapsed >= 0.05) {
      elapsed -= 0.05;
      trail.push([bx.x, bx.y]);
      if (trail.length > 400) trail.shift();
    }
    draw();
  });
  draw();
}
