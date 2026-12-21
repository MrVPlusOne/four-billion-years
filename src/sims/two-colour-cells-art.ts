import { tr } from "../i18n";
import { bloom, dot, grain, hatch, line, plate, type Pen } from "./illustration";
import { C, circle, label, legend, mix, NARROW, wash, type Stage } from "./lib";
import { type Reading } from "./two-colour-cells-model";

const centre = { align: "center", halo: false } as const;
const number = { ...centre, weight: 700, size: 16 } as const;
const cyan = C.reporterA, yellow = C.reporterB;
const inks = [cyan, yellow].map(c => mix(c, C.ink, 0.23));
const wall = new Path2D("M-26 -22Q0 -23 26 -22C56 -22 56 22 26 22Q0 23 -26 22C-56 22 -56 -22 -26 -22Z");
const cuts = new Path2D();
for (let x = -48; x < 46; x += 3.4) {
  cuts.moveTo(x, 23);
  cuts.lineTo(x + 4, 17 - 0.004 * x * x);
}

function specimen(c: Pen, x: number, y: number, width: number, a: number, b: number) {
  c.save();
  c.translate(x, y);
  c.scale(width / 100, width / 100);
  c.clip(wall);
  for (let k = 0; k < 2; k++) {
    const hue = k ? yellow : cyan, n = k ? b : a;
    c.fillStyle = n < 17 ? mix(C.ink, hue, 0.19 + n * 0.047) : mix(hue, C.paper, Math.min(0.65, (n - 17) / 22));
    c.fillRect(k ? 0 : -50, -24, 50, 48);
  }
  if (width > 50) {
    bloom(c, -21, -10, 29, 17, cyan, 0.26, 67);
    bloom(c, 25, -7, 25, 15, yellow, 0.26, 35);
    grain(c, wall, 0.36);
    hatch(c, wall, cuts, wash(C.ink, 0.7));
    line(c, "M-45 0Q-44 18 -25 18H25Q44 18 45 0", C.inkSoft, 1);
  }
  line(c, wall, C.ink, width > 50 ? 3 : 160 / width);
  c.restore();
}

function ring(c: Pen, x: number, y: number, width: number, dashed: boolean) {
  c.save();
  c.beginPath();
  c.roundRect(x - width / 2 - 2, y - width * 0.22 - 2, width + 4, width * 0.44 + 4, width);
  c.lineWidth = 3.5;
  c.strokeStyle = C.paper;
  c.stroke();
  if (dashed) c.setLineDash([2, 2]);
  c.lineWidth = 1.5;
  c.strokeStyle = C.ink;
  c.stroke();
  c.restore();
}

/** The field and both histograms depend only on the actual measurements.
 * Keep them on the same layer throughout every permutation. */
export function drawing(s: Stage, group: Reading[], limit: number, single: boolean, varied: boolean) {
  const { ctx: c, w, h } = s;
  const phone = w < NARROW;
  const field = phone ? w : w * 0.48;
  const side = Math.min((phone ? w : w - field) - 87, h - 88);
  const left = (phone ? 0 : field) + ((phone ? w : w - field) - side) / 2;
  const bottom = phone ? h - 40 : (h + side) / 2;
  const top = bottom - side;
  const unit = side / limit;
  const X = (a: number) => left + a * unit;
  const Y = (b: number) => bottom - b * unit;
  const fieldH = phone ? top - 40 : Math.max(189, field * 0.73);
  const y0 = phone ? 0 : (h - fieldH) / 2;
  const dx = (field - 18) / 12, dy = (fieldH - 78) / 8;
  const cx = (i: number) => 9 + (i % 12 + 0.5) * dx;
  const cy = (i: number) => y0 + 26 + (Math.floor(i / 12) + 0.5) * dy;
  const width = (i: number) => Math.min(dx - 4, (dy - 3) * 2.2) * (0.62 + 0.215 * group[i].size);
  const a = new Uint8Array(limit + 1), b = new Uint8Array(limit + 1);
  let totalA = 0, totalB = 0;
  const base = plate(w, h, p => {
    p.fillStyle = C.paper;
    p.fillRect(0, 0, w, h);
    legend(p, [
      { color: cyan, label: tr("左 · 青光", field < 300 ? "L · cyan" : "Left · cyan") },
      { color: yellow, label: tr("右 · 黄光", field < 300 ? "R · yellow" : "Right · yellow") },
    ], 12, y0 + 15, field - 12);
    const state = single ? tr("同一只", "One cell") : varied ? tr("有大有小", "Sizes vary") : tr("一样大", "Same size");
    label(p, state, field - 12, y0 + 15, { align: "right", weight: 600, halo: false });
    const y = y0 + fieldH / 2 - 12;
    bloom(p, field * 0.34, y, field * 0.277, fieldH * 0.31, C.membrane, 0.065, 28);
    bloom(p, field * 0.66, y, field * 0.28, fieldH * 0.3, C.machine, 0.05, 57);
    if (!single) {
      group.forEach(({ cyan, yellow }, i) => {
        a[cyan]++; b[yellow]++;
        totalA += cyan; totalB += yellow;
        specimen(p, cx(i), cy(i), width(i), cyan, yellow);
      });
      const bar = 29 / Math.max(...a, ...b);
      for (let j = 0; j <= limit; j++) {
        p.fillStyle = cyan;
        p.fillRect(X(j) - unit * 0.37, top - 6, unit * 0.74, -bar * a[j]);
        p.fillStyle = yellow;
        p.fillRect(left + side + 6, Y(j) - unit * 0.37, bar * b[j], unit * 0.74);
      }
      p.fillStyle = C.line;
      p.fillRect(12, y0 + fieldH - 48, field - 24, 1);
      p.fillRect(field / 2, y0 + fieldH - 43, 1, 38);
    }

    const grid = new Path2D();
    for (let j = 0; j <= limit; j += limit <= 6 ? 1 : 5) {
      if (j) {
        grid.moveTo(X(j), bottom); grid.lineTo(X(j), top);
        grid.moveTo(left, Y(j)); grid.lineTo(left + side, Y(j));
        label(p, String(j), left - 6, Y(j), { align: "right", size: 11, halo: false });
      }
      label(p, String(j), X(j), bottom + 11, { ...centre, size: 11 });
    }
    line(p, grid, C.line, 0.7);
    line(p, `M${left} ${top}V${bottom}h${side}`, C.inkSoft);
    label(p, tr("青光 →", "Cyan →"), left + side / 2, bottom + 28, { ...centre, weight: 600 });
    p.save();
    p.translate(left - 31, top + side / 2);
    p.rotate(-Math.PI / 2);
    label(p, tr("黄光 →", "Yellow →"), 0, 0, { ...centre, weight: 600 });
    p.restore();
  });

  let specimenStamp: HTMLCanvasElement, lastCount = -1;
  function one(trail: Pick<Reading, "cyan" | "yellow">[], progress: number) {
    const i = Math.floor(progress), j = Math.ceil(progress), t = progress - i;
    const { cyan: u, yellow: v } = trail[i];
    const x = X(u + t * (trail[j].cyan - u)), y = Y(v + t * (trail[j].yellow - v));
    const mid = y0 + fieldH / 2 - 3;
    if (i !== lastCount) {
      lastCount = i;
      specimenStamp = plate(120, 60, p => specimen(p, 60, 30, 108, u, v));
    }
    c.drawImage(specimenStamp, field * 0.02, mid - field * 0.085, field * 0.34, field * 0.17);
    for (let k = 0; k < 2; k++) {
      const count = k ? v : u, py = mid + (k ? 23 : -23);
      const x0 = field * 0.4, step = (field * 0.48 - 12) / 17;
      label(c, k ? tr("黄光", "Yellow") : tr("青光", "Cyan"), x0, py - 16, { halo: false, weight: 600 });
      c.fillStyle = C.line;
      c.fillRect(x0 - 3, py, field * 0.48, 1);
      c.fillStyle = inks[k];
      for (let n = 0; n < count; n++) c.fillRect(x0 + step * (n + Math.floor(n / 5) * 0.75), py - 7, 2.5, 15);
      label(c, String(count), field - 20, py, number);
    }
    label(c, tr("每造一份，记一笔", "One tick per unit made"), field / 2, y0 + fieldH - 17, centre);
    c.setLineDash([3, 4]);
    c.lineWidth = 1.2;
    c.strokeStyle = C.muted;
    c.beginPath(); c.moveTo(left, y); c.lineTo(x, y); c.lineTo(x, bottom); c.stroke();
    c.setLineDash([]);
    for (let n = 1; n <= j; n++) {
      const prev = trail[n - 1], cur = trail[n];
      c.strokeStyle = inks[Number(cur.yellow !== prev.yellow)];
      c.lineWidth = 3;
      c.beginPath(); c.moveTo(X(prev.cyan), Y(prev.yellow));
      c.lineTo(n === j ? x : X(cur.cyan), n === j ? y : Y(cur.yellow)); c.stroke();
    }
    focus(x, y);
  }

  function focus(x: number, y: number) {
    circle(c, x, y, 7);
    c.strokeStyle = C.paper; c.lineWidth = 4; c.stroke();
    c.strokeStyle = C.ink; c.lineWidth = 1.8; c.stroke();
    dot(c, x, y, 3, C.ink);
  }

  function pair(i: number, donor: number) {
    ring(c, cx(i), cy(i), width(i), false);
    if (donor !== i) ring(c, cx(donor), cy(donor), width(donor), true);
    const y = y0 + fieldH - 32;
    for (let k = 0; k < 2; k++) {
      const id = (k ? donor : i) + 1, x = field * (k ? 0.75 : 0.25);
      const name = k ? tr(`${id} 号黄光`, `Yellow #${id}`) : tr(`${id} 号青光`, `Cyan #${id}`);
      const total = k ? totalB : totalA;
      const size = field < 270 ? 13 : 15;
      label(c, name, x + 21, y, { align: "right", size, weight: 600, halo: false });
      label(c, String(k ? group[donor].yellow : group[i].cyan), x + 39, y, { ...number, size: 18 });
      label(c, tr(`合计 ${total}`, `Total ${total}`), x, y + 19, { ...centre, size: 14 });
    }
  }

  function background() {
    c.lineCap = c.lineJoin = "round";
    c.drawImage(base, 0, 0, w, h);
  }

  return { X, Y, cx, cy, background, one, focus, pair, totalA, totalB };
}
