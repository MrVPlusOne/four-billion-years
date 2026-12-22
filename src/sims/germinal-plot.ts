// A column is a paired repeat. Width of a band measures ancestry, while
// the chart below it measures fit. Neither encodes the other.
import { tr } from "../i18n";
import { C, circle, label, mix, type Stage } from "./lib";
import { dot, fill, line, plate, type Pen } from "./illustration";
import { Centre, PAIRS, ROUNDS, SIZE, type RecordPoint } from "./germinal-kit";
import { COLOURS, lockAndKey } from "./germinal-art";

export const names = () => [tr("竞争", "Contest"), tr("抽签", "Lottery")];
export const family = (i: number) => tr("甲乙丙丁"[i], "ABCD"[i]);
const strong = { weight: 600, halo: false } as const;
const middle = { ...strong, align: "center" } as const;
const right = { ...strong, align: "right" } as const;
const tint = COLOURS.map(c => mix(c, C.paper, 0.38));
const rim = COLOURS.map(c => mix(c, C.ink, 0.49));
const marks = [
  new Path2D("M2 8a6 6 0 1 0 12 0a6 6 0 1 0 -12 0"),
  new Path2D("M2.6 2.6H13.4V13.4H2.6Z"),
  new Path2D("M8 1L15 13H1Z"),
  new Path2D("M8 1L15 8L8 15L1 8Z"),
].map((shape, f) => plate(16, 16, c => {
  fill(c, shape, COLOURS[f]);
  line(c, shape, rim[f], 1.5);
}));

// Equal-area sites, sorted for counting. Positions are not tissue anatomy.
const sites = Array.from({ length: SIZE }, (_, i) => {
  const a = i * 2.4, radius = 0.847 * Math.sqrt((i + 0.4) / SIZE);
  return [Math.cos(a) * radius, Math.sin(a) * radius];
}).sort((a, b) => a[0] - b[0]);

function dish(c: Pen, point: RecordPoint, x: number, y: number, r: number, selected: boolean) {
  dot(c, x, y, r, C.card);
  c.strokeStyle = selected ? C.ink : C.dead;
  c.lineWidth = selected ? 1.8 : 1;
  c.stroke();
  let i = 0;
  const d = r * 0.294;
  for (let f = 0; f < 4; f++) {
    for (let j = 0; j < point.counts[f]; j++) {
      const [dx, dy] = sites[i++];
      c.drawImage(marks[f], x + dx * r - d / 2, y + dy * r - d / 2, d, d);
    }
  }
}

export function mean(p: RecordPoint, f: number) {
  return f < 0 ? p.mean : p.sums[f] / p.counts[f];
}

export function score(p: RecordPoint, f: number) {
  return f >= 0 && !p.counts[f] ? "–" : mean(p, f).toFixed(1);
}

export interface View {
  round: number;
  pair: number;
  row: number;
  focus: number;
  single: boolean;
  show: boolean;
}

// The same bounds place the keyboard targets and hit-test the history.
export function layout(s: Stage) {
  const { w, h } = s;
  const left = w >= 290 ? 73 : 64, right = w - 14, top = Math.max(161, h * 0.382);
  const band = Math.max(40, (h - top) * 0.175);
  const dx = (w - 12) / PAIRS;
  return { left, right, top, band, dx, step: (right - left) / ROUNDS, legend: (w - left - 6) / 4 };
}

export function pickBand(s: Stage, pair: Centre[], round: number, x: number, y: number) {
  const { left, top, band, step } = layout(s);
  const k = Math.floor((y - top - 40) / band);
  if (k < 0 || k > 1 || x < left || x > left + step * round + 4) return -1;
  const p = pair[k].history[Math.min(round, Math.round((x - left) / step))];
  let slot = (y - top - 43 - k * band) / (band - 6) * SIZE;
  if (slot < 0) return -1;
  return p.counts.findIndex(n => (slot -= n) < 0);
}

function ribbon(c: Pen, hist: RecordPoint[], left: number, y: number, step: number, height: number, focus: number) {
  const boundary = (j: number, end: number) => {
    let count = 0;
    for (let i = 0; i < end; i++) count += hist[j].counts[i];
    return y + height * count / SIZE;
  };
  const last = hist.length - 1;
  c.fillStyle = C.water;
  c.fillRect(left, y, step * ROUNDS, height);
  for (let f = 0; f < 4; f++) {
    const shape = new Path2D(), cuts = new Path2D();
    for (let j = 0; j <= last; j++) {
      const x = left + step * j, a = boundary(j, f), b = boundary(j, f + 1);
      shape.lineTo(x, a);
      if (j % 2 === 1 && b - a > 5) {
        cuts.moveTo(x - 1.2, a + 1.8);
        cuts.lineTo(x + 1.2, b - 1.8);
      }
    }
    for (let j = last; j >= 0; j--) shape.lineTo(left + step * j, boundary(j, f + 1));
    shape.closePath();
    c.globalAlpha = focus < 0 || f === focus ? 1 : 0.28;
    fill(c, shape, tint[f]);
    line(c, shape, rim[f], focus === f ? 1.6 : 0.75);
    line(c, cuts, rim[f], 0.55);
    // Stamp the family where there's room, including bands that later vanish.
    for (let j = 4; j < last - 2; j += 12) {
      const a = boundary(j, f), b = boundary(j, f + 1);
      if (b - a >= 10) c.drawImage(marks[f], left + step * j - 5, (a + b) / 2 - 5, 10, 10);
    }
    const a = boundary(last, f), b = boundary(last, f + 1);
    if (b - a >= 7) c.drawImage(marks[f], left + step * last - 5, (a + b) / 2 - 5, 10, 10);
    c.globalAlpha = 1;
  }
}

function chart(s: Stage, v: View, pair: Centre[], previous: RecordPoint[] | undefined, y: number) {
  const { ctx: c, w, h } = s;
  const { left, right: end, step } = layout(s);
  const bottom = h - 26;
  const Y = (n: number) => bottom - (bottom - y - 23) * n / 10;
  const header = v.focus < 0 ? tr("平均吻合", "Mean fit") : tr(`${family(v.focus)}家平均`, `${family(v.focus)} mean`);
  const keys = v.single ? [tr("平均", "Mean"), tr("最合", "Best")] : names();
  if (!v.show) {
    label(c, tr("哪盘的钥匙更合？", "Which keys fit better?"), w / 2, (bottom + y) / 2, { ...middle, size: 16 });
    label(c, tr("挑一列，再揭开吻合数。", "Pick a pair, then show the scores."), w / 2, (bottom + y) / 2 + 25, middle);
    return;
  }
  label(c, v.single ? tr("吻合处数", "Fits") : header, 9, y, strong);
  const ghost = v.single && previous && previous.length > 1;
  const inks = [C.ink, C.machine, C.dead];
  if (ghost) keys.push(tr("上次", "Prior"));
  keys.forEach((name, i) => {
    const x = w - (keys.length - i) * (v.single ? 65 : 83);
    c.setLineDash(i === 1 ? [4, 3] : []);
    line(c, `M${x} ${y}h15`, inks[i], 2.3);
    c.setLineDash([]);
    label(c, name, x + 20, y, strong);
  });
  for (const n of [0, 3, 10]) {
    label(c, String(n), left - 9, Y(n), right);
    line(c, `M${left} ${Y(n)}H${end}`, n === 3 ? C.dead : C.line, 0.9);
  }
  for (let i = 0; i <= ROUNDS; i += 12) {
    label(c, String(i), left + step * i, bottom + 13, middle);
  }
  label(c, tr("轮", "Round"), 9, bottom + 13, strong);
  function series(hist: RecordPoint[], k: number) {
    const path = new Path2D();
    let j = 0, py = 0;
    for (; j < hist.length; j++) {
      const p = hist[j];
      if (v.focus >= 0 && !p.counts[v.focus]) break;
      py = Y(v.single && k === 1 ? p.best : mean(p, v.focus));
      path.lineTo(left + step * j, py);
    }
    c.setLineDash(k === 1 ? [4, 3] : []);
    line(c, path, inks[k], k === 0 ? 2.6 : 2);
    c.setLineDash([]);
    if (k !== 2 && j === hist.length) {
      const x = left + step * (j - 1);
      dot(c, x, py, k ? 2.6 : 3.8, inks[k]);
      if (k) dot(c, x, py, 1.2, C.paper);
    }
  }
  if (ghost) series(previous, 2);
  series(pair[v.single ? v.row : 0].history, 0);
  series(pair[v.single ? v.row : 1].history, 1);
}

export function drawResults(s: Stage, v: View, groups: Centre[][], previous?: RecordPoint[]) {
  const { ctx: c, w } = s;
  const { left, right: end, step, top, band, dx, legend } = layout(s);
  const pair = groups[v.pair], labels = names();
  // The lecture fits the entire plate in a short viewport. Keep the family
  // legend (the question asks about A), but use its competing hint for the
  // selected pair and give the scores, shapes and counts more room.
  const onBoard = !!s.canvas.closest(".classroom");
  const large = onBoard && w >= 290;
  const caption = large ? { ...strong, size: 14 } : strong;
  const round = tr(`第 ${v.round} / ${ROUNDS} 轮`, `Round ${v.round} / ${ROUNDS}`);
  const group = tr(`第 ${v.pair + 1} 组`, `Pair ${v.pair + 1}`);
  label(c, round, w - 9, 14, { ...caption, align: "right" });
  if (v.single) {
    const m = pair[v.row], p = m.history[v.round];
    label(c, group + " · " + labels[v.row], 10, 14, caption);
    dish(c, p, w * 0.24, top * 0.57, Math.min(w * 0.2, top * 0.37), true);
    const x = w * 0.715;
    label(c, tr("最合的钥匙", "Best key"), x, top * 0.27, middle);
    lockAndKey(c, w * 0.49, top * 0.44, w * 0.45, m.lock, m.best);
    label(c, tr(`最合 ${p.best} · 平均 ${p.mean.toFixed(1)}`, `Best ${p.best} · mean ${p.mean.toFixed(1)}`), x, top - 20, { ...caption, align: "center" });
    for (let k = 0; k < 2; k++) {
      const x = w * (0.25 + k * 0.5);
      label(c, labels[k], x, top + 17, middle);
      line(c, `M${x - 34} ${top + 31}h68`, k === v.row ? C.ink : C.line, k === v.row ? 2.4 : 1);
    }
    p.counts.forEach((count, f) => {
      const x = w / 4 * (f + 0.5);
      c.drawImage(marks[f], x - 22, top + 53, 13, 13);
      label(c, `${family(f)} ${count}`, x - 6, top + 60, strong);
    });
    label(c, tr("家族", "Family"), 9, top + 80 + band / 2, strong);
    ribbon(c, m.history, left, top + 83, step, band - 6, -1);
    chart(s, v, pair, previous, top + 94 + band);
    return;
  }

  for (let k = 0; k < 2; k++) {
    const y = k * top / 2, cy = y + top / 4 + 2;
    const radius = Math.min(dx * 0.414, top * 0.125);
    label(c, k ? labels[k] : labels[k] + tr(" · 平均吻合处数", " · mean fit"), 9, y + 14, caption);
    if (k) label(c, onBoard ? group : tr("点一列看两盘", "Tap a pair"), w - 9, y + 14, { ...caption, align: "right" });
    for (let j = 0; j < PAIRS; j++) {
      const p = groups[j][k].history[v.round], x = 6 + (j + 0.5) * dx;
      if (j === v.pair) {
        circle(c, x, cy, radius + 3);
        c.fillStyle = C.water;
        c.fill();
      }
      dish(c, p, x, cy, radius, j === v.pair);
      label(c, v.show ? score(p, -1) : "?", x, y + top / 2 - (large ? 9 : 7), { ...middle, size: large ? 17 : 13 });
    }
    const p = pair[k].history[v.round], leftY = top + 40 + band * (k + 0.5);
    label(c, labels[k], large ? 4 : 9, leftY - 8, caption);
    const count = p.counts.filter(n => n > 0).length;
    const total = tr(`${count} 家`, `${count} ${count === 1 ? "family" : "families"}`);
    label(c, v.focus < 0 ? total : `${family(v.focus)} ${p.counts[v.focus]}/32`, large ? 4 : 9, leftY + 9, { size: large ? 13 : 11, halo: false });
    ribbon(c, pair[k].history, left, top + 43 + band * k, step, band - 6, v.focus);
  }
  line(c, `M10 ${top + 4}H${end}`, C.line, 1);
  label(c, onBoard ? tr("家族", "Family") : group, 9, top + 22, caption);
  for (let f = 0; f < 4; f++) {
    const x = left + legend * (f + 0.5);
    c.drawImage(marks[f], x - 16, top + 15, 14, 14);
    label(c, family(f), x + 2, top + 22, caption);
    if (v.focus === f) line(c, `M${x - 17} ${top + 34}h34`, rim[f], 2);
  }
  chart(s, v, pair, undefined, top + 55 + 2 * band);
}
