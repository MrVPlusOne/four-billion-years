import { tr } from "../i18n";
import { C, label, mix, wash, type Stage } from "./lib";
import { bloom, dot, fill, grain, line, plate, type Pen } from "./illustration";
import { BLUE, CELLS, HISTORY, ROWS, WHITE, blueCounts, type FlagBatch } from "./flag-model";

const centre = { align: "center", halo: false } as const;
const key = { ...centre, weight: 600, size: 14 } as const;
const right = { align: "right", halo: false } as const;
const faint = mix(C.machine, C.paper, 0.75);
const blueRim = mix(C.membrane, C.ink, 0.58);
const band = wash(C.membrane, 0.12);
const earlier = wash(C.dead, 0.3);

function stroke(c: Pen, x: number, y: number, x2: number, y2: number, ink: string, width = 1) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x2, y2);
  c.strokeStyle = ink;
  c.lineWidth = width;
  c.stroke();
}

function ground({ ctx: c, w, h }: Stage, dose: number, since = -1) {
  c.fillStyle = C.paper;
  c.fillRect(0, 0, w, h);
  c.lineCap = c.lineJoin = "round";
  label(c, tr("第 9 格 · 分子数", w < 305 && since >= 0 ? "Cell 9" : "Cell 9 · Molecules"), 12, 17, { size: 14, weight: 600, halo: false });
  const age = since < 0 ? "" : tr(` · 已过 ${since} 步`, ` · ${since} steps`);
  label(c, tr(`源 ×${dose}`, `Source ×${dose}`) + age, w - 12, 17, right);
}

// Keep the centre clear so each molecule can be counted. The two engravings
// use the same contour, regardless of the colour assigned by the reading.
function closeUp(colour: string) {
  return plate(144, 112, c => {
    const cell = new Path2D("M5 53C7 19 42 4 70 5C109 3 139 25 139 57Q135 107 72 107C32 109 3 85 5 53Z");
    const rim = mix(colour, C.ink, 0.72);
    fill(c, cell, colour);
    c.save();
    c.clip(cell);
    bloom(c, 27, 19, 56, 24, C.paper, 0.36, 51);
    bloom(c, 100, 103, 61, 18, rim, 0.22, 63);
    grain(c, cell, 0.26);
    c.restore();
    line(c, cell, rim, 1.7);
    line(c, "M9 60Q15 100 68 103M13 65Q20 96 62 100M23 82Q31 92 48 96M89 101Q120 96 130 76", rim, 0.85);
  });
}

let magnified: HTMLCanvasElement[];
export function drawExample(s: Stage, batch: FlagBatch, cells: HTMLCanvasElement[], mean: number) {
  const { ctx: c, w, h } = s;
  ground(s, 1);
  if (!magnified) magnified = [closeUp(C.membrane), closeUp(C.card)];
  const width = (w - 26) / CELLS;
  const count = batch.counts[8], n = batch.step + 1;
  const rowHeight = Math.min(42, h * 0.1);
  for (let i = 0; i < CELLS; i++) {
    const v = batch.counts[i];
    c.drawImage(cells[v >= BLUE ? 0 : v >= WHITE ? 1 : 2], 13 + width * i, 34, width, rowHeight);
  }
  c.strokeStyle = C.ink;
  c.lineWidth = 2;
  c.strokeRect(12 + 8 * width, 31, width + 2, rowHeight + 6);

  // Six successive observations of the boxed cell, on a common vertical scale.
  const x = (i: number) => 23 + (w - 119) * i / 5;
  const base = h * 0.54;
  const y = (v: number) => base - (base - rowHeight - 62) * v / 40;
  stroke(c, 13, base, w - 84, base, C.line);
  stroke(c, 13, y(BLUE), w - 84, y(BLUE), C.membrane, 1.4);
  label(c, tr("蓝色门槛", "Blue cutoff"), w - 11, y(BLUE) - 8, right);
  label(c, "≈ " + BLUE.toFixed(1), w - 11, y(BLUE) + 10, { ...right, weight: 600, size: 14 });
  for (let i = 0; i < 6; i++) {
    dot(c, x(i), base, 2, C.machine);
    if (i >= n) continue;
    const v = batch.past(8, n - i - 1);
    stroke(c, x(i), base, x(i), y(v), faint, 3);
    if (i > 0) stroke(c, x(i - 1), y(batch.past(8, n - i)), x(i), y(v), C.machine, 1.5);
    dot(c, x(i), y(v), 4, v >= BLUE ? C.membrane : C.card);
    c.strokeStyle = C.ink;
    c.lineWidth = 1.5;
    c.stroke();
    label(c, String(v), x(i), y(v) - 15, { ...key, halo: C.paper });
  }

  function decision(cx: number, v: number, latest: boolean) {
    const blue = v >= BLUE;
    const cy = h * 0.771, r = Math.min(w * 0.22, h * 0.165);
    const ink = blue ? C.card : C.ink;
    const title = latest ? tr("只看这一次", "Latest count") : tr(`取 ${n} 次平均`, `Mean of ${n}`);
    label(c, title, cx, h * 0.605, key);
    c.drawImage(magnified[blue ? 0 : 1], cx - r, cy - r * 7 / 9, r * 2, r * 14 / 9);
    if (latest) {
      for (let i = 0; i < v; i++) {
        const a = i * 2.39996, radius = r * 0.74 * Math.sqrt((i + 0.5) / 35);
        dot(c, cx + radius * Math.cos(a), cy + radius * 0.76 * Math.sin(a), r * 0.048, ink);
      }
    } else {
      label(c, v.toFixed(1), cx, cy, { ...key, color: ink, size: 23 });
    }
    const name = blue ? tr("蓝", "Blue") : tr("白", "White");
    label(c, `${latest ? v : v.toFixed(1)} · ${name}`, cx, h - 20, { ...key, size: 16 });
  }
  decision(n === 1 ? w / 2 : w / 4, count, true);
  if (n > 1) decision(3 * w / 4, mean, false);
}

export function drawRows(s: Stage, batch: FlagBatch, avg: Float64Array, window: number, dose: number, since: number, target: number, showCounts: boolean) {
  const { ctx: c, w, h } = s;
  ground(s, dose, since);
  const end = w - 115, bottom = h * 0.296;
  const x = (age: number) => end - (end - 13) * age / HISTORY;
  // Keep the scale fixed while scrubbing. Open it up only for unusually high counts.
  let peak = 60;
  for (let age = 0; age < HISTORY; age++) peak = Math.max(peak, batch.past(8, age) + 3);
  const y = (value: number) => bottom - value * (bottom - 32) / peak;
  const old = since < 0 ? 0 : Math.max(0, window - since);
  // A strip over the raw counts shows exactly which samples contribute to the mean.
  const recent = x(window - old);
  c.fillStyle = band;
  c.fillRect(recent, 32, end - recent, bottom - 32);
  if (old) {
    c.fillStyle = earlier;
    c.fillRect(x(window), 32, recent - x(window), bottom - 32);
  }
  stroke(c, 13, y(BLUE), end, y(BLUE), C.membrane);
  c.beginPath();
  for (let age = HISTORY - 1; age >= 0; age--) c.lineTo(x(age), y(batch.past(8, age)));
  c.strokeStyle = C.machine;
  c.lineWidth = 1.25;
  c.stroke();
  stroke(c, x(window), y(avg[8]), end, y(avg[8]), C.ink, 2.6);
  dot(c, end, y(batch.counts[8]), 3, C.ink);
  stroke(c, 13, bottom, end, bottom, C.line);
  stroke(c, x(window), bottom, end, bottom, blueRim, 2);
  if (old) {
    stroke(c, x(window), bottom, x(since), bottom, C.dead, 3);
    stroke(c, x(since), 33, x(since), bottom + 2, C.inkSoft);
  }
  const middle = (32 + bottom) / 2;
  const legend = (cy: number, text: string, ink: string, thickness: number) => {
    stroke(c, end + 10, cy, end + 21, cy, ink, thickness);
    label(c, text, w - 10, cy, right);
  };
  legend(middle - 21, tr(`这次 ${batch.counts[8]}`, `Now ${batch.counts[8]}`), C.machine, 1.25);
  legend(middle, tr(`平均 ${avg[8].toFixed(2)}`, `Mean ${avg[8].toFixed(2)}`), C.ink, 2.6);
  legend(middle + 21, tr(`门槛 ${BLUE.toFixed(1)}`, `Cutoff ${BLUE.toFixed(1)}`), C.membrane, 1);
  const mixText = since < 0 ? tr("源没变", "Steady source") : tr(`改变前 ${old} 次，改变后 ${window - old} 次`, `${old} before the switch, ${window - old} after`);
  label(c, tr(`最近 ${window} 次 · ${mixText}`, `Last ${window} · ${mixText}`), w / 2, bottom + 16, centre);

  const top = bottom + 88, height = h - top - 61;
  label(c, tr(`虚线 · 浓度稳定后的蓝边，每排 ${target} 格`, `Dashes · ${target} blue per row at steady state`),
    w / 2, bottom + 42, { ...centre, weight: 600 });
  function panel(cx: number, title: string, data: ArrayLike<number>) {
    label(c, title, cx, top - 20, key);
    const width = w / 2 - 22, left = cx - width / 2;
    const dx = width / CELLS, dy = height / ROWS;
    c.fillStyle = C.water;
    c.fillRect(left, top, width, height);
    c.fillStyle = C.membrane;
    for (let row = 0; row < ROWS; row++) {
      for (let i = 0; i < CELLS; i++) {
        if (data[row * CELLS + i] < BLUE) continue;
        c.fillRect(left + i * dx, top + row * dy, dx, dy);
      }
    }
    c.beginPath();
    for (let i = 0; i <= CELLS; i++) {
      c.moveTo(left + dx * i, top);
      c.lineTo(left + dx * i, top + height);
    }
    for (let i = 0; i <= ROWS; i++) {
      c.moveTo(left, top + dy * i);
      c.lineTo(left + width, top + dy * i);
    }
    c.lineWidth = 0.48;
    c.strokeStyle = faint;
    c.stroke();
    const edge = left + dx * target;
    stroke(c, edge, top, edge, top + height, C.paper, 2.8);
    c.setLineDash([3, 3]);
    stroke(c, edge, top, edge, top + height, C.ink, 1.6);
    c.setLineDash([]);
    stroke(c, edge - 4, top - 7, edge, top - 2, C.ink, 1.7);
    stroke(c, edge + 4, top - 7, edge, top - 2, C.ink, 1.7);
    if (!showCounts) return;
    const { min, max, mean } = blueCounts(data);
    const span = min === max ? String(min) : `${min}–${max}`;
    label(c, tr(`每排 ${span} 个蓝格`, `${span} blue per row`), cx, h - 42, centre);
    const gap = Math.abs(mean - target).toFixed(2);
    const error = mean === target ? tr("平均正好", "On target")
      : mean < target ? tr(`平均少 ${gap} 格`, `${gap} short on avg.`)
      : tr(`平均多 ${gap} 格`, `${gap} over on avg.`);
    label(c, error, cx, h - 19, key);
  }
  panel(w / 4, tr("只看这一次", "Latest count"), batch.counts);
  panel(3 * w / 4, tr(`取 ${window} 次平均`, `Mean of ${window}`), avg);
}
