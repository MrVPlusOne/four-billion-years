// The proposed ancient encounter is a separate storyboard. None of its
// events is triggered by distance, concentration or elapsed time in the pool.
import { tr } from "../i18n";
import { blobPath, lerp } from "./cell-kit";
import { C, easeInOut as ease, label, PEN, stepDots, type Stage } from "./lib";
import { chromosome, tendrils } from "./merger-art";
import { hostSurface, mito, nucleus } from "./symbiosis-art";
import { line, type Pen } from "./illustration";

const name = { align: "center", size: 14, weight: 600 } as const;
const spots = [[-0.52, -0.53, -0.5], [0.11, -0.61, 0.25], [0.54, -0.27, 1.04],
  [0.46, 0.29, -0.8], [0.03, 0.67, 0.14], [-0.73, 0.22, 1.35]];

export function historyScene(s: Stage, scene: number, progress: number) {
  const { ctx: c, w, h } = s;
  const x = w / 2, y = h * 0.52, r = Math.min(w * 0.216, (h - 92) * 0.32);
  const later = scene === 4 ? ease(progress * 3) : 0;
  label(c, tr("远古的一种合并猜想", "One ancient merger hypothesis"), x, 22, name);
  stepDots(c, scene + 1, 5, x, 46);
  if (later < 1) {
    c.save();
    c.globalAlpha = 1 - later;
    if (scene < 3) {
      encounter(c, x - 0.18 * r, y, r, scene, progress);
      const ly = y + 1.64 * r;
      label(c, tr("古菌", "Archaeon"), x - r, ly, name);
      label(c, scene === 2 ? tr("活下来的细菌", "Surviving guest") : tr("细菌", "Bacterium"), x + r, ly, name);
    } else {
      division(c, x, y, r, scene === 4 ? 1 : progress);
      label(c, tr("客人先分，宿主再分", "The guest divides first, then the host"), x, y + 1.43 * r, name);
    }
    c.restore();
  }
  // Break the visual continuity: the reader sees a distant descendant,
  // never the membrane of a nucleus forming in one of the two daughters.
  if (scene !== 4 || later < 1) return;
  label(c, tr("许多代以后", "Many generations later"), x, 76, { ...name, size: 16 });
  c.save();
  c.globalAlpha = ease((progress - 0.43) * 3);
  const radius = Math.min(w * 0.31, (h - 164) * 0.48);
  const cy = h / 2 + 20;
  blobPath(c, x, cy, radius);
  hostSurface(c, x, cy, radius);
  nucleus(c, x - 0.26 * radius, cy + 0.03 * radius, 0.33 * radius);
  for (const [u, v, a] of spots) mito(c, x + u * radius, cy + v * radius, radius * 0.44, radius * 0.22, a);
  for (const dir of [-1, 1]) {
    const lx = x + dir * radius;
    c.beginPath();
    c.moveTo(lx, h - 41);
    c.lineTo(x + dir * radius * 0.41, cy + radius * (dir < 0 ? 0.26 : 0.39));
    c.lineWidth = 1.3; c.strokeStyle = C.inkSoft; c.stroke();
    label(c, dir < 0 ? tr("细胞核", "Nucleus") : tr("线粒体", "Mitochondria"), lx, h - 24, name);
  }
  c.restore();
}

function encounter(c: Pen, x: number, y: number, r: number, scene: number, progress: number) {
  const reach = ease(scene - 1 + progress);
  const close = ease((scene - 2 + progress) * 1.35);
  const join = ease((scene - 2 + progress) * 6);
  const gx = lerp(1.66 - reach * 0.3, 0.36, close) * r;
  const tip = lerp(gx + 0.45 * r, r, close);
  const shoulder = lerp(0.86, 0.94, close) * r;
  const bend = lerp(gx + 0.48 * r, r, close);
  const height = lerp(0.41, 0.27, close) * r;
  c.save();
  c.translate(x, y);
  if (close < 0.99) tendrils(c, r, 0.60 * (1 - close));
  // The two growing arms become the outer contour as their tips join.
  // The bacterium never has to slide across a closed host membrane.
  if (join === 1) {
    c.beginPath();
    c.arc(0, 0, r, Math.PI / 5, 9 * Math.PI / 5);
    c.bezierCurveTo(shoulder, -0.59 * r, bend, -height, tip, 0);
    c.bezierCurveTo(bend, height, shoulder, 0.59 * r, r * Math.cos(Math.PI / 5), r * Math.sin(Math.PI / 5));
    c.closePath();
    hostSurface(c, 0, 0, Math.max(r, tip));
  } else {
    for (const side of [-1, 1]) {
      const arm = new Path2D();
      const sx = 0.80 * r, sy = side * 0.58 * r;
      arm.moveTo(sx, sy);
      arm.bezierCurveTo(lerp(sx, shoulder, reach), sy, lerp(sx, bend, reach),
        lerp(sy, side * height, reach), lerp(sx, tip, reach), lerp(sy, side * r * 0.09 * (1 - join), reach));
      line(c, arm, C.membrane, 8); line(c, arm, C.water, 4);
    }
    blobPath(c, 0, 0, r, 0.016);
    hostSurface(c, 0, 0, r);
  }
  chromosome(c, -0.34 * r, 0, 0.31 * r);
  mito(c, gx, 0, r * 0.65, r * 0.32, 0, 1);
  if (reach < 1) {
    c.globalAlpha *= 1 - reach;
    c.beginPath(); c.arc(gx, 0, r * 0.45, 0, Math.PI * 2);
    c.strokeStyle = C.inkSoft; c.lineWidth = PEN.contour; c.setLineDash([4, 4]); c.stroke();
  }
  c.restore();
}

function division(c: Pen, x: number, y: number, r: number, t: number) {
  const grow = ease(t / 0.26), split = ease((t - 0.23) / 0.25);
  const pinch = ease((t - 0.48) / 0.4), apart = ease((t - 0.86) / 0.14);
  const d = r * (0.72 * pinch + 0.22 * apart), ry = r * (1 - 0.28 * pinch);
  const neck = ry * (1 - pinch);
  c.save();
  c.translate(x - r * 0.18 * (1 - grow), y);
  if (pinch < 1) {
    c.beginPath();
    c.moveTo(0, -neck);
    for (const side of [1, -1]) {
      const dx = d * side, dy = ry * side;
      c.bezierCurveTo(dx * 0.5, -neck * side, dx * 0.48, -dy, dx, -dy);
      c.arc(dx, 0, ry, -side * Math.PI / 2, (2 - side) * Math.PI / 2);
      c.bezierCurveTo(dx * 0.48, dy, dx * 0.5, neck * side, 0, neck * side);
    }
    c.closePath();
    hostSurface(c, 0, 0, d + ry);
  } else {
    for (const side of [-1, 1]) {
      blobPath(c, d * side, 0, ry, 0.012);
      hostSurface(c, d * side, 0, ry);
    }
  }
  const spread = 0.36 * r * split + d * 0.64;
  for (const side of [-1, 1]) {
    if (side === 1 && split === 0) continue;
    chromosome(c, -0.34 * r * (1 - split) + side * spread, 0.22 * r * grow, r * (0.31 - 0.07 * split));
  }
  const gx = r * 0.36 * (1 - grow), gy = -r * 0.22 * grow;
  if (split === 0) {
    mito(c, gx, gy, r * (0.65 + grow * 0.45), r * 0.32, 0, 1);
  } else {
    for (const side of [-1, 1]) {
      const dx = r * (0.265 + 0.095 * split) + d * 0.64;
      mito(c, side * dx, gy, 0.55 * r, r * 0.29, side * split * 0.15, 1);
    }
  }
  c.restore();
}
