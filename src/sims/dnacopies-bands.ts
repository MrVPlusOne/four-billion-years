import { tr } from "../i18n";
import { C, easeInOut, label, mix, wash } from "./lib";
import { brushRandom, fill, grain, line, plate, type Pen } from "./illustration";
import { observed, predictions } from "./dnacopies-model";
import type { molecularFigure } from "./molecular-drawing-kit";

const x = [65, 140, 215, 298];
const depth = (f: number) => 164 + 116 * f;
const rowY = (i: number, n: number) => 76 + 16 * (i - (n - 1) / 2);
const slotX = (slot: number) => (slot % 4 - 1.5) * 13;
const slotY = (slot: number) => slot < 4 ? -3.2 : 3.2;

function text(c: Pen, value: string, a: number, y: number, size = 13, bold = false, color = C.ink) {
  label(c, value, a, y, { size, align: "center", weight: bold ? 600 : 400, color, halo: false });
}

export function glass(c: Pen, a: number) {
  c.save();
  c.translate(a, 0);
  const tube = new Path2D("M-23 138V285C-23 316 23 316 23 285V138Z");
  const gradient = c.createLinearGradient(0, 138, 0, 310);
  gradient.addColorStop(0, C.card);
  gradient.addColorStop(1, mix(C.water, C.membrane, 0.18));
  c.fillStyle = gradient;
  c.fill(tube);
  grain(c, tube, 0.28);
  line(c, "M-19 144V284Q-19 295 -11 300", wash(C.card, 0.9), 3);
  line(c, "M19 143V284Q19 297 7 303", wash(C.machine, 0.32), 2.4);
  line(c, tube, C.inkSoft, 1.25);
  const rim = new Path2D();
  rim.ellipse(0, 138, 24, 3.1, 0, 0, 2 * Math.PI);
  fill(c, rim, C.paper);
  line(c, rim, C.inkSoft, 1.2);
  line(c, "M-22 147Q0 151 22 147", C.machine, 0.8);
  for (let k = 0; k <= 8; k++) {
    const y = depth(k / 8);
    line(c, `M-23 ${y}h${k % 4 ? 3 : 6}`, C.inkSoft, 0.8);
  }
  c.restore();
}

function piece(c: Pen, a: number, y: number, heavy: boolean, width: number) {
  c.fillStyle = heavy ? C.ink : C.electron;
  const h = heavy ? 4.8 : 2.4;
  c.fillRect(a - width / 2, y - h / 2, width, h);
  if (!heavy) return;
  c.fillStyle = wash(C.paper, 0.6);
  for (let i = 3; i < width; i += 4) c.fillRect(a - width / 2 + i, y - 1.5, 0.7, 3);
}

function family(c: Pen, model: number, round: number, t: number, trace: boolean) {
  const { copies } = predictions[model][round];
  const a = x[model];
  for (let i = 0; i < copies.length; i++) {
    const { pieces, fraction, from } = copies[i];
    const y = rowY(i, copies.length);
    const parentY = rowY(Math.floor(i / 2), copies.length / 2);
    const marked = trace && fraction === 0.5;
    c.globalAlpha = trace && !marked ? 0.35 : 1;
    if (marked) {
      c.strokeStyle = C.ink;
      c.lineWidth = 1.65;
      c.beginPath();
      c.roundRect(a - 30, y - 7.5, 60, 15, 4);
      c.stroke();
      line(c, `M${a + 30} ${y}h5V${depth(0.5)}h-12`, C.ink, 1.65);
    }
    c.fillStyle = C.machine;
    if (t === 1) for (let k = 0; k < 4; k++) c.fillRect(a + slotX(k) - 0.5, y - 3, 1, 6);
    for (let k = 0; k < pieces.length; k++) {
      const source = from[k];
      const dx = a + slotX(k), dy = y + slotY(k);
      if (t === 1) piece(c, dx, dy, pieces[k], 12.5);
      else if (source < 0) piece(c, dx, dy, false, 12.5 * t);
      else piece(c, dx + (slotX(source) - slotX(k)) * (1 - t),
        dy + (parentY + slotY(source) - dy) * (1 - t), pieces[k], 12.5);
    }
  }
  c.globalAlpha = 1;
}

// Relate the visible band to the whole population. Each dot represents a
// molecule from an equal sample, not one of the few strands drawn above.
function suspension() {
  const count = 96;
  const y = new Float32Array(3 * count), target = new Float32Array(y.length);
  const jitter = new Float32Array(y.length), density = new Float32Array(320);
  const kernel = Float32Array.from({ length: 17 }, (_, i) => Math.exp(-((i - 8) ** 2) / 12));
  let random = brushRandom(419), tick = 0;
  function start(round: number) {
    tick = 0;
    random = brushRandom(419);
    for (let k = 0; k < y.length; k++) {
      const { copies } = predictions[Math.floor(k / count)][round];
      target[k] = depth(copies[k % copies.length].fraction);
      jitter[k] = 40 * (random() - 0.5);
      y[k] = 152 + 136 * random();
    }
  }
  function settle(end: number) {
    while (tick < end) {
      // Restoring drift towards the layer of equal density plus diffusion.
      for (let k = 0; k < y.length; k++) {
        y[k] += 0.09 * (target[k] - y[k]) + 1.45 * (random() + random() - 1);
      }
      tick++;
    }
  }
  function draw(c: Pen, j: number) {
    density.fill(0);
    c.fillStyle = C.ink;
    c.globalAlpha = 0.65 - 0.5 * Math.min(1, tick / 50);
    for (let k = j * count; k < (j + 1) * count; k++) {
      c.fillRect(x[j] + jitter[k] - 1, y[k] - 1, 2, 2);
      const top = Math.round(y[k]) - 8;
      for (let u = 0; u < kernel.length; u++) density[top + u] += kernel[u];
    }
    for (let h = 148; h < 298; h++) {
      if (density[h] < 0.1) continue;
      c.globalAlpha = 1 - Math.exp(-2.9 * density[h] / count);
      c.fillRect(x[j] - 21.5, h, 43, 1.05);
    }
    c.globalAlpha = 1;
  }
  return { start, settle, draw };
}

export function bandStudy(f: ReturnType<typeof molecularFigure>) {
  const { ctx: c } = f;
  const tubes = suspension();
  const headings = [tr("整份留下", "Keep intact"), tr("两链分开", "Split"), tr("打散均分", "Mix evenly")];
  const rounds = [tr("起点", "Start"), tr("第一轮", "Round 1"), tr("第二轮", "Round 2")];
  const rack = plate(340, 344, pen => {
    text(pen, tr("三种预测", "Predictions"), 140, 15, 13, false, C.inkSoft);
    line(pen, "M38 15H91M189 15H242M255 7V335", C.line, 1);
    headings.forEach((name, j) => text(pen, name, x[j], 35, 13, true));
    text(pen, tr("1958 年", "1958"), x[3], 15, 13, false, C.inkSoft);
    text(pen, tr("实验记录", "Observed"), x[3], 35, 13, true);
    piece(pen, 64, 120, true, 18);
    text(pen, tr("重材料", "Heavy"), 100, 120);
    piece(pen, 190, 120, false, 18);
    text(pen, tr("轻材料", "Light"), 226, 120);
    [tr("轻", "Light"), tr("中", "Mid"), tr("重", "Heavy")].forEach((word, i) => {
      const y = depth(i / 2);
      text(pen, word, 21, y, 12.5);
      pen.setLineDash([3, 4]);
      line(pen, `M40 ${y}H321`, C.line, 1);
      pen.setLineDash([]);
    });
    x.forEach(a => glass(pen, a));
  });

  function draw(round: number, reveal: boolean, progress: number, trace: boolean) {
    c.drawImage(rack, 0, 0, 340, 344);
    const t = easeInOut(progress / 0.4);
    tubes.settle(Math.max(0, Math.floor((progress - 0.4) * 110)));
    for (let j = 0; j < 3; j++) {
      family(c, j, round, t, trace);
      tubes.draw(c, j);
      if (trace && predictions[j][round].copies.some(copy => copy.fraction === 0.5)) {
        c.save();
        c.translate(x[j], depth(0.5));
        line(c, "M20 -6L24 0L20 6M-20 -6L-24 0L-20 6", C.ink, 2);
        c.restore();
      }
      if (!round) continue;
      const { matches } = predictions[j][round];
      const verdict = matches ? tr("✓ 相符", "✓ Fits") : tr("× 不符", "× Out");
      text(c, reveal ? verdict : tr("预测", "Model"), x[j], 326, 14, reveal, reveal && matches ? C.ok : C.ink);
    }
    text(c, rounds[round], x[3], 76, 14, true);
    if (!reveal) {
      text(c, "?", x[3], depth(0.5), 25, true);
      text(c, tr("未揭开", "Hidden"), x[3], 326);
      return;
    }
    for (const fraction of observed[round]) {
      for (let i = -9; i <= 9; i++) {
        c.fillStyle = wash(C.ink, 0.88 * Math.exp(-i * i / 17));
        c.fillRect(x[3] - 21.5, depth(fraction) + i, 43, 1.05);
      }
    }
    text(c, tr("记录示意", "Sketch"), x[3], 326);
  }

  function middleBand(e: MouseEvent, round: number) {
    const { width, height } = c.canvas.getBoundingClientRect();
    const scale = Math.min(width / 340, height / 344);
    const a = (e.offsetX - width / 2) / scale + 170;
    if (Math.abs(e.offsetY / scale - depth(0.5)) > 23) return false;
    return x.some((centre, j) => Math.abs(a - centre) <= 26 &&
      (j === 3 || predictions[j][round].copies.some(copy => copy.fraction === 0.5)));
  }

  function averages(round: number) {
    text(c, tr("只看各管的平均值", "Averages alone"), 170, 21, 16, true);
    text(c, tr("每管的 DNA 里，重材料占多少？", "How much of the DNA in each tube is heavy?"), 170, 46, 14);
    for (let j = 0; j < 3; j++) {
      const a = 70 + 100 * j;
      const { mean } = predictions[j][round];
      text(c, headings[j], a, 84, 14, true);
      piece(c, a - 34 + 34 * mean, 112, true, 68 * mean);
      piece(c, a + 34 * mean, 112, false, 68 * (1 - mean));
      const y = depth(mean);
      line(c, `M${a} 164V280`, C.machine, 1);
      line(c, `M${a - 31} ${y}h62`, C.electron, 2);
      const diamond = `M${a} ${y - 6}l6 6 -6 6 -6 -6Z`;
      fill(c, diamond, C.paper);
      line(c, diamond, C.ink, 2);
      text(c, `1 / ${1 / mean}`, a, 317, 19, true);
    }
    text(c, "0", 21, depth(0));
    text(c, "½", 21, depth(0.5));
    text(c, "1", 21, depth(1));
  }

  return { draw, averages, middleBand, start: tubes.start };
}
