// Brownian motion: a large grain jiggling because invisible water molecules
// keep hitting it. Toggle the water to see the cause.

import { FONT, animate, button, css, readout, row, segmented, stage } from "./lib";
import { tr } from "../i18n";

const SMALL = 420;
const MASS = 60;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.56, 440, () => draw(), 0.9);
  const ctl = row(host);
  let showWater = false;
  segmented(ctl, "", [
    { label: tr("显微镜里看到的", "What the microscope shows"), value: false },
    { label: tr("如果能看见水分子", "If you could see the water molecules"), value: true },
  ], false, (v) => (showWater = v));
  button(ctl, tr("擦掉轨迹", "Clear the trail"), () => (trail = []));
  const out = readout(host);
  out.innerHTML = tr("这粒东西没有任何动力，也没有被风吹，却一刻不停地乱颤。", "Nothing powers this grain and no current pushes it, yet it never stops jittering.");

  // Coordinates in a 0..1 × 0..aspect box; velocities per second.
  const bx = { x: 0.5, y: 0.28, vx: 0, vy: 0, r: 0.045 };
  const xs = new Float64Array(SMALL);
  const ys = new Float64Array(SMALL);
  const vxs = new Float64Array(SMALL);
  const vys = new Float64Array(SMALL);
  let trail: [number, number][] = [];
  const H = () => s.h / s.w;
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
    // A gentle pull back to the middle keeps the grain in view.
    bx.vx += (0.5 - bx.x) * 0.02 * dt;
    bx.vy += (h / 2 - bx.y) * 0.02 * dt;
    if (bx.x < bx.r || bx.x > 1 - bx.r) bx.vx = -bx.vx;
    if (bx.y < bx.r || bx.y > h - bx.r) bx.vy = -bx.vy;
    bx.x = Math.min(1 - bx.r, Math.max(bx.r, bx.x));
    bx.y = Math.min(h - bx.r, Math.max(bx.r, bx.y));
  };

  function draw() {
    const { ctx, w, h } = s;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = css("--water");
    ctx.fillRect(0, 0, w, h);
    if (trail.length > 1) {
      ctx.strokeStyle = css("--accent");
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      trail.forEach(([x, y], i) => (i ? ctx.lineTo(x * w, y * w) : ctx.moveTo(x * w, y * w)));
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (showWater) {
      ctx.fillStyle = css("--blue");
      for (let i = 0; i < SMALL; i++) {
        ctx.beginPath();
        ctx.arc(xs[i] * w, ys[i] * w, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = css("--gold");
    ctx.strokeStyle = "#7a5a12";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(bx.x * w, bx.y * w, bx.r * w, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.font = `11px ${FONT}`;
    ctx.fillStyle = css("--muted");
    ctx.textAlign = "right";
    ctx.fillText(
      showWater
        ? tr("水分子画大了上千倍，数量少了无数倍", "water molecules drawn far too big and far too few")
        : tr("一粒约一微米的小颗粒", "a grain about one micrometre across"),
      w - 8,
      h - 8,
    );
  }

  let tick = 0;
  animate(host, (dt) => {
    for (let k = 0; k < 4; k++) physics(dt / 4);
    if (++tick % 3 === 0) {
      trail.push([bx.x, bx.y]);
      if (trail.length > 400) trail.shift();
    }
    draw();
  });
  draw();
}
