import { tr } from "../i18n";
import { C, PEN, arrow, circle, easeInOut, label, mix, wash, type Stage } from "./lib";
import { bloom, brushRandom, dot, grain, line, plate, type Pen } from "./illustration";
import { cellStamp } from "./cell-stamp";
import { H, W, cellRadius, threshold, type Bed, type Point, type Vessel } from "./vessels-model";

const wall = mix(C.proton, C.ink, 0.57), blood = mix(C.selfish, C.ink, 0.18);
const lumen = mix(C.proton, C.paper, 0.76);
const good = mix(C.ok, C.paper, 0.52), signal = mix(C.machine, C.ink, 0.32);
const centre = { align: "center", weight: 600 } as const;
const right = { align: "right", weight: 600 } as const;
const full = Math.PI * 2;
const jaws = new Path2D("M-0.8 -2.6L-0.8 2.5Q0 3.1 0.8 2.5L0.8 -2.6");

export interface View {
  step: number;
  elapsed: number;
  time: number;
  wide: boolean;
  zoom: number;
  buds: Vessel[];
  growth: number;
  probe: number;
  selection: Vessel | Point | undefined;
}

/** Draw both scales through one camera. Model coordinates are grid intervals. */
export function vesselArt(s: Stage) {
  const { ctx } = s;
  const low = cellStamp(mix(C.dead, C.paper, 0.55)), fed = cellStamp(good);
  const ground = plate(400, 300, p => {
    p.fillStyle = C.paper;
    p.fillRect(0, 0, 400, 300);
    bloom(p, 80, 70, 160, 90, C.proton, 0.064, 7);
    bloom(p, 284, 203, 152, 106, C.machine, 0.073, 12);
    const box = new Path2D();
    box.rect(0, 0, 400, 300);
    grain(p, box, 0.16);
  });
  const oxygen = document.createElement("canvas");
  oxygen.width = W; oxygen.height = H;
  const ink = oxygen.getContext("2d")!;
  const field = ink.createImageData(W, H);
  ink.fillStyle = C.membrane;
  ink.fillRect(0, 0, 1, 1);
  const blue = ink.getImageData(0, 0, 1, 1).data;
  for (let k = 0; k < field.data.length; k += 4) field.data.set(blue, k);
  const rng = brushRandom(16);
  const dots = Array.from({ length: 60 }, () => {
    const a = rng() * full, r = 4 + 20 * rng() ** 2;
    return { x: r * Math.cos(a), y: r * Math.sin(a) * 0.53 };
  });
  const tissue = plate(480, 360, () => {});
  const layer = tissue.getContext("2d")!;
  layer.scale(6, 6);
  const states: boolean[] = [];
  const walls = plate(400, 300, () => {});
  const vessels = walls.getContext("2d")!;
  vessels.scale(5, 5);
  let drawnEdges = -1, previous: Bed | undefined;
  let scale = 1, middleY = 30, lastTime = -1;
  const x = (u: number) => s.w / 2 + (u - 40) * scale;
  const y = (v: number) => s.h / 2 + (v - middleY) * scale;
  const point = (u: number, v: number) => ({ x: (u - s.w / 2) / scale + 40, y: (v - s.h / 2) / scale + middleY });

  function draw(m: Bed, v: View) {
    const far = v.wide, i = v.step, t = v.elapsed;
    const a = easeInOut(v.zoom);
    const unit = Math.min((s.w - 16) / 80, (s.h - 84) / 60);
    const width = unit * 80, height = unit * 60;
    middleY = 30 + 2.8 * (1 - a);
    scale = unit * (1.32 - 0.32 * a);
    const ox = m.oxygen.c;
    const enough = ox[m.sample[0]] >= threshold;
    const left = (s.w - width) / 2, top = (s.h - height) / 2;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, s.w, s.h);
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(left, top, width, height, 10);
    ctx.clip();
    ctx.translate(s.w / 2, s.h / 2);
    ctx.scale(scale, scale);
    ctx.translate(-40, -middleY);
    ctx.drawImage(ground, 0, 0, 80, 60);
    if (lastTime !== v.time) {
      for (let j = 0; j < ox.length; j++) field.data[4 * j + 3] = Math.min(166, ox[j] * 230);
      ink.putImageData(field, 0, 0);
      lastTime = v.time;
    }
    ctx.drawImage(oxygen, -0.5, -0.5, W, H);

    let count = enough ? 1 : 0, changed = false;
    for (let j = 1; j < m.cells.length; j++) {
      const ok = ox[m.sample[j]] >= threshold;
      if (ok) count++;
      if (states[j] !== ok) changed = true;
      states[j] = ok;
    }
    // Clearing a square around one cell can erase the rim of its neighbour.
    // Rebuild the layer only when a cell crosses the oxygen threshold.
    if (changed) {
      layer.clearRect(0, 0, 80, 60);
      for (let j = 1; j < m.cells.length; j++) cell(layer, m.cells[j], cellRadius, states[j]);
    }
    ctx.globalAlpha = 0.22 + 0.78 * a;
    ctx.drawImage(tissue, 0, 0, 80, 60);
    ctx.globalAlpha = 1;
    if (m.demand >= 0) {
      const p = m.cells[m.demand];
      circle(ctx, p.x, p.y, 8);
      ctx.fillStyle = wash(C.proton, 0.09); ctx.fill();
      ctx.setLineDash([1.2, 0.7]);
      ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 0.38; ctx.stroke(); ctx.setLineDash([]);
    }
    if (!far && !enough) {
      for (const p of dots) dot(ctx, 40 + p.x, 26 + p.y, 0.29, signal);
      if (i === 1) receptors(ctx, easeInOut(t / 0.45));
    }

    // Show the same signal up close and around the tips that are growing.
    for (const e of v.buds) {
      const p = m.nodes[e.b];
      for (let j = 0; j < 15; j++) {
        const u = p.x + dots[j].x * 0.4, w = p.y + dots[j].y * 0.6;
        if (u < 0 || w < 0 || u >= W - 1 || w >= H - 1) continue;
        const strength = m.signal[Math.round(u) + W * Math.round(w)];
        if (strength > 0.12) dot(ctx, u, w, Math.min(0.36, 0.18 + strength * 0.16), signal);
      }
    }

    // Paint every wall first, then join the lumens. A growing tip has no
    // moving blood until both ends have joined the solved network.
    // Only growth changes the walls in the overview. Draw the two possible
    // bypasses and the movable clips separately, so touching a vessel never
    // repaints the network texture.
    if (far) {
      if (previous !== m || drawnEdges !== m.edges.length) {
        vessels.clearRect(0, 0, 80, 60);
        for (const rim of [true, false]) {
          for (const e of m.edges) if (e !== m.upper && e !== m.lower) tube(vessels, e, rim);
        }
        drawnEdges = m.edges.length;
        previous = m;
      }
      ctx.drawImage(walls, 0, 0, 80, 60);
    }
    const tip = i === 1 ? 0.14 * easeInOut((t - 0.3) / 0.5)
      : i === 2 ? 0.14 + 0.86 * easeInOut(t / 0.95) : 0;
    for (const rim of [true, false]) {
      if (!far) {
        for (const e of m.edges) if (e.open) tube(ctx, e, rim);
      } else if (m.upper.open || m.lower.open) tube(ctx, m.upper.open ? m.upper : m.lower, rim);
      if (tip && !m.middle[0].open) {
        let span = tip * 44;
        for (const e of m.middle) {
          if (span > 0) tube(ctx, e, rim, Math.min(1, span / e.length));
          span -= e.length;
        }
      }
      if (i === 4 && !m.join.open) tube(ctx, m.join, rim, easeInOut(t / 0.6));
      if (!far && i === 7 && !m.upper.open) tube(ctx, m.upper, rim, easeInOut(t / 0.75));
      for (const e of v.buds) tube(ctx, e, rim, easeInOut(v.growth));
    }
    ctx.beginPath();
    for (const e of m.edges) if (e.q) redCells(ctx, e, v.time);
    ctx.fillStyle = blood;
    ctx.fill("evenodd");
    for (const e of m.edges) if (e.open && e.clipped) clamp(ctx, e);
    cell(ctx, m.cells[0], 2.25 - a * 0.6, enough);
    ring(ctx, m.cells[0], 3.1 - a * 0.5);
    if (far && v.probe >= 0) ring(ctx, m.cells[v.probe], 3.2, blood);
    if (v.selection) {
      const o = v.selection;
      const p = "path" in o ? o.path[Math.floor(o.path.length / 2)] : o;
      ctx.setLineDash([1.2, 0.65]); ring(ctx, p, 3.7); ctx.setLineDash([]);
    }
    ctx.restore();
    if (far) {
      legend(ctx, left, top - 20, width, fed, low);
      label(ctx, tr("氧气够用的细胞", "Cells with enough O₂"), left + 4, s.h - 21, { weight: 600 });
      label(ctx, count + " / " + m.cells.length, s.w - left - 4, s.h - 21, { ...right, size: 16 });
    } else {
      const high = i === 3 ? 1 - easeInOut(t / 0.5) : i === 5 ? easeInOut(t / 0.5) : i === 4 ? 0 : 1;
      column(ctx, left + 14, top - 7, high);
      column(ctx, s.w - left - 14, top - 7, 0);
      label(ctx, tr("左端", "Left"), left + 31, top - 20, { weight: 600 });
      label(ctx, tr("右端", "Right"), s.w - left - 31, top - 20, right);
      label(ctx, high === 0 ? tr("两端等压", "Equal pressure") : tr("左端压力高", "Higher on the left"), s.w / 2, top - 20, { ...centre, size: 14 });
      if (!enough) label(ctx, tr("信号 · VEGF", "VEGF signal"), x(40), y(17.6), centre);
      if (i === 1) label(ctx, tr("受体", "Receptors"), x(20.5), y(21.2), centre);
      if (i === 2 || i === 3) label(ctx, tr("还没接上", "Gap"), x(58), y(35.5), centre);
      if (i === 4 && m.join.open) label(ctx, tr("接通", "Joined"), x(60), y(35.5), centre);
      if (i >= 6) label(ctx, tr("夹住", "Clipped"), x(21), y(36.3), centre);
      if (i === 7) label(ctx, tr("旁路", "Bypass"), x(25.5), y(21.4), centre);
      if (m.middle[1].q) arrow(ctx, x(33), y(34.8), x(39), y(33.6), wall, 2);
      gauge(ctx, left, s.h - 21, width, ox[m.sample[0]]);
    }
    return count;
  }

  function cell(c: Pen, p: Point, r: number, ok: boolean) {
    c.drawImage(ok ? fed : low, p.x - r, p.y - r, r * 2, r * 2);
    if (ok) dot(c, p.x + r * 0.08, p.y + r * 0.08, r * 0.44, C.ok);
    else {
      circle(c, p.x, p.y, r * 0.52);
      c.fillStyle = C.paper;
      c.fill();
      c.lineWidth = 0.15;
      c.strokeStyle = C.muted;
      c.stroke();
    }
  }
  return { draw, point, get scale() { return scale; }, invalidate() { lastTime = -1; } };
}

function tube(c: Pen, e: Vessel, rim: boolean, fraction = 1) {
  if (!fraction) return;
  const k = Math.round((e.path.length - 1) * fraction);
  c.beginPath();
  for (let j = 0; j <= k; j++) c.lineTo(e.path[j].x, e.path[j].y);
  c.strokeStyle = rim ? wall : lumen;
  c.lineWidth = e.r * 2 + (rim ? 0.56 : 0);
  c.stroke();
}

// These moving red discs show direction only, not speed or cell counts.
function redCells(c: Pen, e: Vessel, time: number) {
  const gap = e.length / Math.max(1, Math.round(e.length / 4.8));
  const n = e.path.length - 1;
  for (let at = (time * 13 + gap * 0.4) % gap; at < e.length; at += gap) {
    const k = (e.q > 0 ? at : e.length - at) / e.length * n, j = Math.min(n - 1, Math.floor(k));
    const a = e.path[j], b = e.path[j + 1], dx = b.x - a.x, dy = b.y - a.y;
    const x = a.x + (k - j) * dx, y = a.y + (k - j) * dy;
    const angle = Math.atan2(dy, dx);
    c.moveTo(x + 1.03 * Math.cos(angle), y + 1.03 * Math.sin(angle));
    c.ellipse(x, y, 1.03, 0.56, angle, 0, full);
    c.moveTo(x + 0.23, y); c.arc(x, y, 0.23, 0, full);
  }
}

function ring(c: Pen, p: Point, r: number, colour = C.ink) {
  circle(c, p.x, p.y, r);
  c.strokeStyle = C.paper; c.lineWidth = 0.95; c.stroke();
  c.strokeStyle = colour; c.lineWidth = 0.42; c.stroke();
}

function clamp(c: Pen, e: Vessel) {
  const i = Math.floor(e.path.length / 2), p = e.path[i], q = e.path[i + 1];
  c.save();
  c.translate(p.x, p.y);
  c.rotate(Math.atan2(q.y - p.y, q.x - p.x));
  line(c, jaws, C.paper, 1.7); line(c, jaws, C.ink, 0.85);
  dot(c, 0, 2.6, 0.7, C.ink); dot(c, 0, 2.6, 0.3, C.paper);
  c.restore();
}

function receptors(c: Pen, active: number) {
  for (let j = 0; j < 4; j++) {
    for (const side of [-1, 1]) {
      const x = 14.9 + side * 2.2 + j * 0.1, y = 23.8 + j * 1.55;
      c.beginPath();
      c.arc(x, y, 0.65, side > 0 ? 1.57 : -1.57, side > 0 ? 4.71 : 1.57);
      c.strokeStyle = C.inkSoft; c.lineWidth = 0.27; c.stroke();
      if (active && side > 0) dot(c, x + 1.4 * (1 - active), y, 0.38, signal);
    }
  }
}

function column(c: Pen, x: number, bottom: number, high: number) {
  const h = 9 + high * 14;
  c.fillStyle = lumen; c.fillRect(x - 6, bottom - h, 12, h);
  c.fillStyle = blood; c.fillRect(x - 6, bottom - h, 12, 1.8);
  c.beginPath(); c.moveTo(x - 7, bottom - 26); c.lineTo(x - 7, bottom);
  c.lineTo(x + 7, bottom); c.lineTo(x + 7, bottom - 26);
  c.strokeStyle = C.inkSoft; c.lineWidth = PEN.contour; c.stroke();
}

function gauge(c: Pen, left: number, y: number, w: number, value: number) {
  const ok = value >= threshold, length = w * 0.41;
  const x = left + (w - length) / 2;
  label(c, tr("圈内氧量", "Cell O₂"), left + 5, y, { weight: 600 });
  c.fillStyle = C.line; c.fillRect(x, y - 4, length, 8);
  c.fillStyle = C.membrane; c.fillRect(x, y - 4, length * value, 8);
  c.fillStyle = C.ink; c.fillRect(x + threshold * length, y - 8, 1.5, 16);
  label(c, ok ? tr("够用了", "Enough") : tr("缺氧", "Low O₂"), left + w - 5, y, { ...right, size: 14 });
}

function legend(c: Pen, x: number, y: number, w: number, fed: HTMLCanvasElement, low: HTMLCanvasElement) {
  c.drawImage(fed, x + 2, y - 7, 14, 14);
  dot(c, x + 9, y, 3.2, C.ok);
  label(c, tr("够氧", "Enough"), x + 20, y);
  const a = x + w * 0.31;
  c.drawImage(low, a, y - 7, 14, 14); dot(c, a + 7, y, 3.5, C.paper);
  label(c, tr("缺氧", "Low O₂"), a + 18, y);
  const b = x + w * 0.61;
  c.fillStyle = C.membrane; c.fillRect(b, y - 4, 13, 8);
  label(c, tr("氧气", "O₂"), b + 18, y);
  c.fillStyle = blood; c.fillRect(x + w * 0.81, y - 3, 14, 6);
  label(c, tr("血流", "Flow"), x + w * 0.81 + 18, y);
}
