// Brownian motion: a large grain jiggling because invisible water molecules
// keep hitting it. Toggle the water to see the cause.

import { C, guide, animate, button, label, mix, playButton, readout, row, segmented, stage } from "./lib";
import { bead, sprite } from "./molecular-art";
import { bloom, brushRandom, dot, fill, grain, hatch, line } from "./illustration";
import { pondWater } from "./pond-art";
import { tr } from "../i18n";

const SMALL = 400;
const MASS = 60;

// The textured grain is a particle shed by pollen, not an entire pollen grain.
function grainImage() {
  return sprite(186, (ctx) => {
    const ochre = mix(C.energy, C.ink, 0.37);
    const seed = brushRandom(437);
    const skin = new Path2D();
    skin.arc(0, 0, 48, 0, Math.PI * 2);
    fill(ctx, skin, mix(C.energy, C.paper, 0.36));
    ctx.save();
    ctx.clip(skin);
    bloom(ctx, 8, -5, 41, 33, C.energy, 0.72, 28);
    bloom(ctx, -26, 22, 45, 21, ochre, 0.56, 147);
    grain(ctx, skin, 0.78);
    const cuts = new Path2D();
    for (let r = 34; r < 49; r += 4) {
      cuts.moveTo(-r, 0);
      cuts.arc(0, 0, r, Math.PI, Math.PI * (0.34 + seed() * 0.35), true);
    }
    hatch(ctx, skin, cuts, C.inkSoft);
    for (let i = 0; i < 49; i++) {
      const a = i * 2.39996;
      const d = 43 * Math.sqrt(i / 49);
      dot(ctx, d * Math.cos(a), d * Math.sin(a), 0.8 + 2 * seed(), i % 5 ? ochre : C.paper);
    }
    ctx.restore();
    line(ctx, skin, mix(ochre, C.ink, 0.52), 3.1);
  });
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.56, 440, resize, 0.9);
  const ctl = row(host);
  // The jiggling is the point of the opening's first screen, even before the whole figure is in view.
  const play = playButton(ctl, "at once");
  button(ctl, tr("擦掉轨迹", "Clear the trail"), () => { trail = []; draw(); });
  let showWater = false;
  const view = segmented(ctl, "", [
    { label: tr("显微镜里看到的", "What the microscope shows"), value: false },
    { label: tr("如果能看见水分子", "If you could see the water molecules"), value: true },
  ], false, (v) => { showWater = v; draw(); });
  const out = readout(host);

  // Coordinates in a 0..1 × 0..aspect box; velocities per second. The grain starts
  // in the upper part, so on a phone it is in view while the figure is still coming up.
  const bx = { x: 0.5, y: ((s.h - 36) / s.w) * 0.35, vx: 0, vy: 0, r: 0.045 };
  const xs = new Float64Array(SMALL);
  const ys = new Float64Array(SMALL);
  const vxs = new Float64Array(SMALL);
  const vys = new Float64Array(SMALL);
  let trail: [number, number][] = [];
  // Keep the collision chamber independent of the viewer’s aspect ratio.
  const H = () => el.dataset.lectureStep ? .58 : (s.h - 36) / s.w;
  let hit = 0;
  let hitAngle = 0;
  const granule = grainImage();
  const field = pondWater();
  const water = bead(C.membrane);
  let oldH = H();

  function resize() {
    const h = H();
    const toY = (y: number) => bx.r + (y - bx.r) * (h - 2 * bx.r) / (oldH - 2 * bx.r);
    bx.y = toY(bx.y);
    for (const point of trail) point[1] = toY(point[1]);
    for (let i = 0; i < SMALL; i++) ys[i] *= h / oldH;
    oldH = h;
    draw();
  }

  function scatter(random: () => number) {
    for (let i = 0; i < SMALL; i++) {
      xs[i] = random();
      ys[i] = random() * H();
      const a = random() * Math.PI * 2;
      const v = 0.25 + random() * 0.25;
      vxs[i] = Math.cos(a) * v;
      vys[i] = Math.sin(a) * v;
    }
  }
  scatter(Math.random);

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
    ctx.drawImage(field, 0, 0, w, h);
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.save();
    const scale = Math.min(w, (h - 36) / H());
    ctx.translate((w - scale) / 2, 36 + (h - 36 - H() * scale) / 2);
    ctx.scale(scale / w, scale / w);
    if (trail.length > 1) {
      ctx.strokeStyle = C.selfish;
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      trail.forEach(([x, y], i) => (i ? ctx.lineTo(x * w, y * w) : ctx.moveTo(x * w, y * w)));
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (el.dataset.gesture === "distance" && trail.length) {
      const [startX, startY] = trail[0];
      ctx.beginPath();
      ctx.moveTo(startX * w, startY * w);
      ctx.lineTo(bx.x * w, bx.y * w);
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.setLineDash([]);
      dot(ctx, startX * w, startY * w, 4, C.ink);
      label(ctx, tr("起点", "Start"), startX * w, startY * w - 13, { align: "center" });
    }
    if (showWater) {
      ctx.globalAlpha = 0.7;
      for (let i = 0; i < SMALL; i++) water(ctx, xs[i] * w, ys[i] * w, 4.5);
      ctx.globalAlpha = 1;
    }
    const x = bx.x * w;
    const y = bx.y * w;
    const r = bx.r * w;
    granule(ctx, x, y, 2.04 * r);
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
      : tr("颗粒直径约为一毫米的千分之一", "About a thousandth of a millimetre across");
    label(ctx, text, 14, 17, { weight: 600, halo: false });
    if (previous === text) return;
    previous = text;
    out.innerHTML = showWater
      ? tr("水分子从四面撞来，颗粒就这样被撞得乱颤。", "Water molecules strike from every side and jostle the grain.")
      : tr("没有水流推它，颗粒还是一刻不停地乱颤。", "No current pushes the grain, yet it keeps jittering.");
  }

  let previous = "";
  let elapsed = 0;
  function advance(dt: number) {
    hit -= dt;
    for (let k = 0; k < 4; k++) physics(dt / 4);
    elapsed += dt;
    if (elapsed >= 0.05) {
      elapsed -= 0.05;
      trail.push([bx.x, bx.y]);
      if (!el.dataset.lectureStep && trail.length > 400) trail.shift();
    }
  }
  animate(host, dt => {
    if (!play.isPlaying()) return;
    advance(dt);
    draw();
  });
  draw();
  guide(el, (_, tick, previous, random) => {
    if (previous < 0) {
      play.set(false);
      oldH = H();
      Object.assign(bx, { x: .5, y: .35 * oldH, vx: 0, vy: 0 });
      hit = elapsed = 0;
      trail = [];
      scatter(random);
    }
    const reveal = tick >= 370 && tick < 1000;
    if (showWater !== reveal) view.set(reveal);
    for (let i = Math.max(previous, 0); i < tick; i++) advance(1 / 30);
    draw();
  });
  el.addEventListener("lecture-step", () => { if (!el.dataset.lectureStep) resize(); });
}
