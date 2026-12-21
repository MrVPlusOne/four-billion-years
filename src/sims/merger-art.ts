// The water is a measurement of the live field. Dots sample concentration,
// arrows sample its negative gradient. Neither drives the simulation.
import { tr } from "../i18n";
import { blobPath, capsulePath } from "./cell-kit";
import { bloom, brushRandom, dot, grain, line, plate, type Pen } from "./illustration";
import { arrow, C, label, mix, NARROW, PEN, wash, type Stage } from "./lib";
import { ARCHAEON_X, HEIGHT, index, MID_Y, ROW, WIDTH, type Pool } from "./merger-model";
import { hostSurface } from "./symbiosis-art";

const ink = wash(C.ink, 0.78);
const gold = wash(C.energy, 0.19);
const centre = { align: "center", weight: 600 } as const;

const fork = new Path2D("M0 0 C10 -5 11 4 19 2 S25 -3 31 1 M13 1 C21 0 16 -8 25 -9");
const branch = new Path2D(fork);
branch.moveTo(19, 2); branch.quadraticCurveTo(24, 3, 24, 8);

export function tendrils(c: Pen, r: number, scale: number) {
  c.save();
  c.scale(r / 34, r / 34);
  for (let i = 0; i < 12; i++) {
    c.save();
    c.rotate(0.62 + 0.453 * i);
    c.translate(30, 0);
    c.scale(scale * (0.85 + 0.15 * Math.cos(i * 5)), i % 2 ? -1 : 1);
    const arms = i % 3 === 0 ? branch : fork;
    line(c, arms, C.membrane, 3.5);
    line(c, arms, C.water, 1.1);
    c.restore();
  }
  c.restore();
}

const coil = new Path2D("M-14 -2 C-6 -8 2 22 9 6 S-7 -18 -6 -6 S12 9 13 -3 S1 -9 -3 0 S-18 9 -14 -2");
export function chromosome(c: Pen, x: number, y: number, r: number) {
  c.save();
  c.translate(x, y); c.scale(r / 14, r / 14);
  line(c, coil, ink, 1.15);
  c.restore();
}

const archaeon = plate(136, 136, c => {
  c.translate(68, 68);
  tendrils(c, 34, 1);
  blobPath(c, 0, 0, 34);
  hostSurface(c, 0, 0, 34);
  chromosome(c, 0, 0, 17);
});

const partner = plate(72, 56, c => {
  c.translate(36, 28); c.rotate(-0.23);
  capsulePath(c, 0, 0, 60, 39, 0);
  c.fillStyle = mix(C.paper, C.ok, 0.14); c.fill();
  c.save();
  c.clip();
  bloom(c, 15, 12, 28, 24, C.ok, 0.29, 41);
  bloom(c, -16, -8, 25, 13, C.card, 0.86, 8);
  const body = new Path2D();
  body.rect(-31, -22, 62, 44);
  grain(c, body, 0.38);
  for (let i = 0; i < 9; i++) {
    c.beginPath(); c.arc(10, 0, 17 - 1.35 * i, i * 0.09 - 0.32, 1.87);
    c.strokeStyle = wash(C.ink, 0.28); c.lineWidth = PEN.hairline; c.stroke();
  }
  c.restore();
  capsulePath(c, 0, 0, 60, 39, 0);
  c.strokeStyle = C.ok; c.lineWidth = 3.5; c.stroke();
  c.strokeStyle = C.paper; c.lineWidth = 1; c.stroke();
  chromosome(c, -3, 0, 13);
});

// Cache a few orientations: no per-molecule canvas transforms while dragging.
const pairs = Array.from({ length: 8 }, (_, k) => plate(14, 14, c => {
  c.translate(7, 7); c.rotate(k * Math.PI / 8); c.translate(-7, -7);
  for (const x of [4.5, 9.5]) {
    dot(c, x, 7, 3, C.ink);
    dot(c, x, 7, 1.85, C.card);
  }
}));
const seed = brushRandom(359);
const grains = Array.from({ length: 120 }, (_, i) => {
  const x = (i % 15 + 0.23 + 0.54 * seed()) * WIDTH / 15;
  const y = (Math.floor(i / 15) + 0.23 + 0.54 * seed()) * HEIGHT / 8;
  return { x, y, i: index(Math.floor(x), Math.floor(y)), threshold: seed(), stamp: pairs[Math.floor(seed() * pairs.length)] };
});

export function poolRect(s: Stage) {
  const margin = s.w < NARROW ? 182 : 226;
  const w = Math.min(s.w - 20, (s.h - margin) * WIDTH / HEIGHT);
  const unit = w / WIDTH;
  return { left: (s.w - w) / 2, top: 36, w, h: unit * HEIGHT, unit };
}

export function waterPainter() {
  const tile = document.createElement("canvas");
  tile.width = WIDTH; tile.height = HEIGHT;
  const g = tile.getContext("2d")!;
  const pixels = g.createImageData(WIDTH, HEIGHT);
  const pigment = parseInt(C.membrane.slice(1), 16);
  const a = pixels.data;
  for (let i = 0; i < a.length; i += 4) {
    a[i] = pigment >> 16; a[i + 1] = (pigment >> 8) & 255; a[i + 2] = pigment & 255;
  }
  return (s: Stage, pool: Pool, step: number, time: number) => {
    const { ctx: c, w } = s;
    const { left, top, w: width, h, unit } = poolRect(s);
    const u = pool.water;
    const x1 = (ARCHAEON_X + 0.5) * unit, x2 = (pool.partnerX + 0.5) * unit;
    const cy = (MID_Y + 0.5) * unit;
    const free = step === 3, solo = step === 1;
    const size = w < NARROW ? 13 : 15;
    c.save();
    c.translate(left, top);
    if (!solo) label(c, tr("古菌", "Archaeon"), x1, -18, { ...centre, size, halo: false });
    if (step > 0) label(c, tr("吃氢的伙伴", "H₂ consumer"), Math.max(x2, Math.min(157, width - 48)), -18, { ...centre, size, halo: false });
    c.save();
    c.beginPath(); c.roundRect(0, 0, width, h, 9); c.clip();
    c.fillStyle = C.water; c.fillRect(0, 0, width, h);
    for (let y = 0, j = 3; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++, j += 4) {
      a[j] = 118 * u[index(x, y)];
    }
    g.putImageData(pixels, 0, 0);
    c.drawImage(tile, 0, 0, width, h);
    const d = Math.min(13, unit * 2.05);
    for (const grain of grains) {
      const opacity = Math.min(1, 0.5 + 5 * (u[grain.i] - grain.threshold));
      if (opacity <= 0) continue;
      const px = grain.x * unit + Math.sin(time + grain.i);
      const py = grain.y * unit + Math.cos(time + grain.i);
      c.globalAlpha = opacity * 0.74;
      c.drawImage(grain.stamp, px - d / 2, py - d / 2, d, d);
    }
    // Keep the two status labels and drag handle clear of flow arrows.
    for (let y = 4; y < HEIGHT - 5; y += 6) for (let x = 4; x < WIDTH - 1; x += 7) {
      if (free && Math.abs(x - pool.partnerX) < 5 && Math.abs(y - MID_Y) <= 6) continue;
      const i = index(x, y);
      const dx = u[i - 1] - u[i + 1], dy = u[i - ROW] - u[i + ROW], slope = Math.hypot(dx, dy);
      if (slope < 0.012) continue;
      const px = (x + 0.5) * unit, py = (y + 0.5) * unit;
      const k = Math.min(2.9 * unit, 9 + 100 * slope) / (2 * slope);
      c.globalAlpha = Math.min(1, 0.25 + 12 * slope);
      arrow(c, px - k * dx, py - k * dy, px + k * dx, py + k * dy, C.ink, 1.3);
    }
    c.globalAlpha = 1;
    if (!solo) c.drawImage(archaeon, x1 - 11 * unit, cy - 11 * unit, 22 * unit, 22 * unit);
    if (step > 0) {
      c.globalAlpha = pool.consuming ? 1 : 0.69;
      c.drawImage(partner, x2 - 5.4 * unit, cy - 4.2 * unit, 10.8 * unit, 8.4 * unit);
      c.globalAlpha = 1;
    }
    if (free) {
      c.beginPath(); c.ellipse(x2, cy, 6.2 * unit, 5.4 * unit, -0.2, 0, Math.PI * 2);
      c.setLineDash([4, 3]); c.strokeStyle = C.ink; c.lineWidth = 1.5; c.stroke(); c.setLineDash([]);
      label(c, tr("↔", "↔"), x2, cy - 8 * unit, { ...centre, size: 22 });
    }
    if (!solo) label(c, tr("有食物", "Food left"), x1, h - 14, centre);
    if (step > 0) label(c, !pool.consuming ? tr("停吃", "Off") : solo ? tr("没有补给", "No fresh H₂") : tr("吃氢", "Uptake"), x2, h - 14, centre);
    c.restore();
    c.restore();
    const y = top + h + 19;
    c.drawImage(pairs[0], left, y - 8, 16, 16);
    const key = label(c, tr("氢分子 H₂ ≠ 质子 H⁺", "H₂ molecule ≠ H⁺ proton"), left + 19, y, { size: w < 315 ? 11 : 12, halo: false });
    const text = label(c, tr("越深越多", "Darker = more"), w - left, y, { align: "right", size: w < 315 ? 11 : 12, halo: false });
    const end = w - left - 7 - text;
    if (end - 44 > left + 24 + key) {
      c.fillStyle = C.water; c.fillRect(end - 42, y - 5, 42, 10);
      c.fillStyle = C.membrane;
      for (let i = 0; i < 7; i++) {
        c.globalAlpha = i / 13; c.fillRect(end - 42 + 6 * i, y - 5, 6, 10);
      }
      c.globalAlpha = 1;
    }
    c.fillStyle = C.line;
    c.fillRect(left, y + 20, w / 2 - 56 - left, 1);
    c.fillRect(w / 2 + 56, y + 20, w / 2 - 56 - left, 1);
    arrow(c, w / 2 - 44, y + 20, w / 2 - 27, y + 20);
    label(c, tr("水中净流向", "Net H₂ flow"), w / 2 - 21, y + 20, { size: 11, halo: false });
  };
}

export function chart(s: Stage, solo: boolean, history: Float64Array, samples: number, rate: number) {
  const { ctx: c, w, h } = s;
  const { top, h: waterH, left } = poolRect(s);
  const title = top + waterH + 59, base = h - 25;
  const x0 = left + 21, x1 = w - left - 5, unit = (base - title - 23) / 50;
  const small = w < 330;
  label(c, solo ? tr("伙伴吃氢的速度", "H₂ uptake") : tr("古菌分解食物的速度", "Food breakdown"), left, title, { halo: false, weight: 600, size: small ? 12 : 14 });
  label(c, rate.toFixed(1) + tr("  相对单位", "  rel. units"), w - left, title, { align: "right", halo: false, weight: 600, size: small ? 13 : 15 });
  for (const tick of [0, 25, 50]) {
    const ty = base - tick * unit;
    label(c, String(tick), x0 - 7, ty, { size: 11, align: "right", color: C.inkSoft, halo: false });
    c.fillStyle = C.line; c.fillRect(x0, ty, x1 - x0, 1);
  }
  const dx = (x1 - x0) / history.length;
  const x = x1, y = base - rate * unit, start = x1 - samples * dx;
  c.beginPath();
  for (let i = 0; i < samples; i++) c.lineTo(start + dx * i, base - history[i] * unit);
  c.lineTo(x, y); c.strokeStyle = C.ink; c.lineWidth = 2; c.stroke();
  c.lineTo(x, base); c.lineTo(start, base); c.closePath(); c.fillStyle = gold; c.fill();
  dot(c, x, y, 4.5, C.ink); dot(c, x, y, 2.8, C.energy);
  label(c, tr("先前", "Earlier"), x0, h - 12);
  label(c, tr("现在", "Now"), x1, h - 12, { align: "right" });
}
