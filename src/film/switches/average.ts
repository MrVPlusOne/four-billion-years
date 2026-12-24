// Pull out of the very cell we just counted. The meter can see the
// whole drop at once, but it cannot say which cell gave off the light.
import { tr } from "../../i18n";
import { observed, predictions } from "../../sims/dnacopies-model";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { sample, type Reading } from "../../sims/two-colour-cells-model";
import type { Moments } from "../film";
import { C, cached, camera, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { depth, gather, strand, tube } from "../letters/bands-lab";
import { washed } from "../soup/dam-art";
import { blue, field, fluorescent, light, radiance, subject, suspended, yellow } from "./luck-art";
import { growing } from "./sleepers-colony";

const { cos, sin, PI } = Math;
const rx = 275, ry = 221;
const total = (r: Reading) => r.cyan + r.yellow;
// Keep the first microscope sample and add two more from the same model.
const readings = [5287, 5288, 5289].flatMap(seed => sample(seed).varied);
const mean = readings.reduce((n, r) => n + total(r), 0) / readings.length;
const rim = mix(C.water, light, .31);

interface Cell {
  x: number;
  y: number;
  angle: number;
  scale: number;
  ink: string;
  power: number;
}

// The outline consists of two round poles joined by a short body. Test
// discs along the axis, leaving room for a little motion between cells.
function overlaps(a: Cell, b: Cell) {
  const dx = a.x - b.x, dy = a.y - b.y;
  if (Math.abs(dx) > 34 || Math.abs(dy) > 34) return false;
  const ax = 114 * a.scale * cos(a.angle), ay = 114 * a.scale * sin(a.angle);
  const bx = 114 * b.scale * cos(b.angle), by = 114 * b.scale * sin(b.angle);
  const gap = 92 * (a.scale + b.scale) + 1.8;
  for (let i = -1; i <= 1; i += .5) {
    for (let j = -1; j <= 1; j += .5) {
      if ((dx + i * ax - j * bx) ** 2 + (dy + i * ay - j * by) ** 2 < gap * gap) return true;
    }
  }
  return false;
}

function crowd() {
  const random = brushRandom(4506);
  const cells: Cell[] = [];
  // Return to the blue cell, and the bright and dim green neighbours
  // (20 + 20 and 6 + 6) singled out under the previous objective.
  const marks = [subject, { cyan: 20, yellow: 20 }, { cyan: 6, yellow: 6 }];
  const selected = marks.map(r => readings.find(q => r.cyan === q.cyan && r.yellow === q.yellow)!);
  for (const r of [...selected, ...readings.filter(q => !selected.includes(q))]) {
    const balance = (r.yellow - r.cyan) / total(r);
    const ink = mix(light, balance < 0 ? blue : yellow, clamp(4.2 * Math.abs(balance)));
    const power = clamp((total(r) / 27) ** 1.5, .22, 1);
    const i = cells.length;
    if (i < 3) {
      const [x, y, angle] = [[0, 0, 0], [-31, -16, -.3], [31, 16, .34]][i];
      cells.push({ x, y, angle, scale: .081, ink, power });
      continue;
    }
    for (let tries = 0; ; tries++) {
      const theta = random() * 2 * PI, radius = Math.sqrt(random());
      const x = (rx - 19) * radius * cos(theta), y = (ry - 19) * radius * sin(theta);
      const scale = (.056 + .016 * random()) * (tries > 90 ? .83 : 1);
      const cell = { x, y, angle: random() * PI, scale, ink, power };
      if (cells.some(other => overlaps(other, cell))) continue;
      cells.push(cell);
      break;
    }
  }
  return cells;
}
const cells = crowd();

function edge() {
  const shape = new Path2D();
  for (let i = 0; i < 240; i++) {
    const a = i * PI / 120, k = 1 + .014 * sin(3 * a) + .011 * cos(7 * a + 1);
    shape.lineTo(rx * k * cos(a), ry * k * sin(a));
  }
  shape.closePath();
  return shape;
}
const outline = edge();

function drop(c: Pen, flat: number) {
  radiance(c, 0, 0, rx * 1.31, ry * 1.34, light, .23 + .6 * flat);
  c.drawImage(cached("drop", () => plate(600, 470, p => {
    p.translate(300, 235);
    p.save();
    p.clip(outline);
    p.drawImage(ground("night"), -300, -235, 600, 470);
    bloom(p, -153, -111, 187, 135, C.membrane, .25, 15);
    bloom(p, 143, 70, 225, 127, light, .11, 12);
    line(p, outline, wash(rim, .11), 37);
    grain(p, outline, .31);
    p.restore();
    line(p, outline, wash(C.membrane, .39), 9);
    line(p, outline, rim, 2);
  })), -300, -235, 600, 470);
}

// Two members of the drop enlarged just long enough to compare their light.
function lens(c: Pen, i: 1 | 2, k: number) {
  if (k <= .002) return;
  const { x, y, angle, scale, ink, power } = cells[i];
  const glass = new Path2D(), r = lerp(19, 96, k);
  glass.arc(0, 0, r, 0, 2 * PI);
  c.save();
  c.globalAlpha *= ease(k, 0, .14);
  c.translate(x * (1 + 2.32 * k), y * (1 + .85 * k));
  c.save();
  c.clip(glass);
  c.drawImage(ground("night"), -120, -120, 240, 240);
  c.rotate(angle);
  const z = lerp(scale, .377, k);
  c.scale(z, z);
  fluorescent(c, ink, power, i, 0);
  c.restore();
  line(c, glass, C.ink, 7);
  line(c, glass, C.water, 2.9);
  c.restore();
}

const uniform = () => cached("mean", () => plate(600, 470, c => {
  c.translate(300, 235);
  c.clip(outline);
  // Average the exposed colours here. The meter uses the raw counts.
  const brightness = cells.reduce((sum, cell) => sum + cell.power, 0) / cells.length;
  fill(c, outline, mix(C.ink, light, brightness));
  grain(c, outline, .37);
  line(c, outline, wash(C.ink, .12), 29);
  line(c, outline, rim, 5);
}));

function dial() {
  return cached("light-meter", () => plate(304, 300, c => {
    const casework = new Path2D(), face = new Path2D();
    casework.roundRect(6, 6, 292, 288, 37);
    face.roundRect(18, 18, 268, 264, 27);
    washed(c, casework, C.machine, [6, 6, 298, 294], 81, { edge: 3, pale: .28 });
    fill(c, face, C.paper);
    grain(c, face, .17);
    line(c, face, C.ink, 2.3);
    c.translate(152, 160);
    const arc = new Path2D();
    arc.arc(0, 0, 107, -PI / 2 - 1.02, -PI / 2 + 1.02);
    line(c, arc, C.ink, 2);
    for (let i = -15; i <= 15; i++) {
      c.save();
      c.rotate(i * .068);
      line(c, `M0 -107v${i % 5 ? -7 : -17}`, C.ink, i % 5 ? 1.6 : 3.1);
      c.restore();
    }
    for (const side of [-1, 1]) {
      dot(c, side * 99, -34, 8, mix(C.ink, light, side < 0 ? .1 : .94));
      c.strokeStyle = C.ink;
      c.stroke();
    }
  }));
}

function meter(c: Pen, k: number, read: number) {
  const x = 774, y = 258;
  c.drawImage(dial(), x - 152, y - 150, 304, 300);
  c.save();
  c.translate(x, y + 10);
  c.rotate(1.02 * (2 * mean * k / 60 - 1));
  fill(c, "M-4 3L-1-108H1L4 3Z", mix(C.selfish, C.ink, .2));
  dot(c, 0, 0, 9, C.ink);
  c.restore();
  const style = { weight: 650, halo: false };
  say(c, tr("平均亮度", "Mean brightness"), x, y + 46, { ...style, size: 23 });
  say(c, mean.toFixed(1), x, y + 93, { ...style, size: 53, alpha: read });
}

function sampleDrop(c: Pen, t: number, m: Moments) {
  const start = m("average"), shortcut = m("average", "要是图省事", "If you took a shortcut");
  const measure = m("average", "合在一起量", "at once");
  const bright = m("average", "亮的", "the bright ones"), dim = m("average", "暗的", "the dim ones");
  const cancel = m("average", "全都抵消了", "would cancel out");
  const one = m("average", "只剩一个", "and you'd get one");
  const four = m("average", "第四集里", "It was the same in episode four");
  const but = m("average", "可它一句话", "It just doesn't");
  const each = m("average", "每一个", "what each one");
  const out = .54 * ease(t, start + .19, shortcut - start + .53) + .46 * ease(t, shortcut - .84, measure - shortcut + .94);
  const see = ease(t, but, Math.min(3.1, each - but + .53));
  const pooled = ease(t, cancel, Math.min(1.15, one - cancel + .12));
  const flat = pooled * (1 - ease(t, Math.max(one + 1.97, four - .72), .63));
  const take = ease(t, measure - .17, .62) * (1 - ease(t, but, .74));
  const zoom = (4.85 * field[0].scale / cells[0].scale) ** (1 - out)
    * (3.62 * growing.size / (400 * cells[0].scale)) ** see;
  c.drawImage(ground("night"), 0, 0, 960, 540);
  suspended(c, t);
  c.save();
  const cx = 480 - 161 * out * (1 - see) + 3.62 * growing.x * see;
  const cy = 270 - 10 * out * (1 - see) + 3.62 * growing.y * see;
  c.translate(cx, cy);
  c.scale(zoom, zoom);
  faded(c, 1 - ease(zoom, 2.7, 1.8), () => drop(c, flat));
  if (flat < 1) cells.forEach((cell, i) => {
    const { x, y, angle, scale, ink, power } = cell;
    if (Math.abs(cx + x * zoom - 480) > 480 + 27 * zoom || Math.abs(cy + y * zoom - 270) > 270 + 27 * zoom) return;
    c.save();
    c.translate(x + (i ? .65 * sin(t + i) : 0), y + (i ? .64 * cos(t * .7 + i) : 0));
    c.rotate(i ? angle + .027 * sin(.71 * t + 71 * i) : growing.angle * see);
    c.scale(scale, scale);
    fluorescent(c, ink, power, i, 0);
    c.restore();
  });
  faded(c, 1 - pooled, () => {
    lens(c, 1, ease(t, bright - .1, .46));
    lens(c, 2, ease(t, dim - .1, .46));
  });
  faded(c, flat, () => c.drawImage(uniform(), -300, -235, 600, 470));
  c.restore();
  faded(c, take, () => meter(c, pooled, ease(t, one, .43)));
}

// The mean sits halfway between the two observed bands. Keep its mark
// outside the glass so it never looks like a third band.
function weighing(c: Pen, t: number, m: Moments) {
  const at = m("average", "称 DNA", "when they weighed");
  const average = m("average", "平均数是对的", "The average is correct");
  const round = predictions[1][2], x = 433;
  tube(c, x, t);
  const settled = ease(t, at, 1.34);
  for (const fraction of observed[2]) {
    const y = depth(fraction);
    gather(c, t, x, fraction, settled);
    const copy = round.copies.find(q => q.fraction === fraction)!;
    faded(c, ease(settled, .61, .39), () => {
      line(c, `M${x + 69} ${y}h61`, C.inkSoft, 1.7);
      for (const row of [0, 1]) strand(c, 718, y, 276, copy.pieces, row);
    });
  }
  faded(c, ease(t, average, .51), () => {
    const y = depth(round.mean);
    const [high, low] = observed[2].map(depth);
    line(c, `M${x - 107} ${high}h-14V${low}h14M${x - 144} ${y}h68`, C.inkSoft, 2.7);
    dot(c, x - 121, y, 5, C.ink);
    say(c, tr("平均数", "Average"), x - 160, y, { size: 32, align: "right", weight: 660 });
  });
}

/** Compare the single reading with its hidden variation, first in a drop and then in DNA. */
export function paint(c: Pen, t: number, m: Moments) {
  const four = m("average", "第四集里", "It was the same in episode four");
  const but = m("average", "可它一句话", "It just doesn't");
  const mark = m("average", "平均数是对的", "The average is correct");
  const lab = during(t, four + .39, Math.max(but + .94, mark + 2.66), .66);
  if (lab < 1) sampleDrop(c, t, m);
  faded(c, lab, () => {
    c.drawImage(ground(), 0, 0, 960, 540);
    const zoom = ease(t, four + .52, 1.71);
    camera(c, 433 + 62 * zoom, 276, 1 + .08 * zoom, () => weighing(c, t, m));
  });
}
