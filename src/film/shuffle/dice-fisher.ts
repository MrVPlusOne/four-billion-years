// The rule does not change. Two draws give four routes, then the same
// draw repeated at many places gives us much finer steps.
import { tr } from "../../i18n";
import { dot, line, type Pen } from "../../sims/illustration";
import { bread } from "../battery/oxygen-art";
import { thermometer } from "../battery/peanut-art";
import type { Moments } from "../film";
import { C, clamp, drawn, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { blue, brass, brown, person } from "./dice-art";
import { pigment } from "./dice-board";
import { calculator, desk, pen } from "./dice-desk";
import { pea } from "./peas-pod";

const people = [3, 0, 1, 7, 6, 4, 5, 2, 9, 1, 8, 6, 0];

function row(c: Pen, k: number, scale: number, t: number) {
  const y = 451;
  people.forEach((who, i) => {
    const shown = ease(k, .62 * i / (people.length - 1), .38);
    const h = (168 + i * 5) * scale;
    const x = 84 + i * 66;
    faded(c, shown, () => {
      c.translate(x, y);
      c.transform(1, 0, .004 * Math.sin(t * 1.02 + 2 * i), 1, 0, 0);
      person(c, 0, 0, h, who);
    });
  });
  faded(c, ease(k, 0, .42), () => line(c, "M47 452H913", C.inkSoft, 1.8));
}

function debate(c: Pen, t: number, m: Moments) {
  const f = (zh: string, en: string) => m("fisher", zh, en);
  const peas = f("孟德尔的豆子", "Mendel's peas"), kinds = f("不是圆就是皱", "either round or wrinkled");
  const separation = f("没有中间的", "with nothing in between");
  const heights = f("可人的个子", "But people come"), full = f("连成一片", "without a gap");
  const both = ease(t, heights, 1.24);
  const part = ease(t, separation, 1.04);
  const many = ease(t, kinds, .88);
  const first = ease(t, m("fisher"), peas - m("fisher") + .6);
  // The pair seen at the start of the shot. Their neighbours fall
  // squarely on one side or the other, leaving the middle empty.
  for (const sign of [-1, 1]) {
    const radius = lerp(159, 63, many) - 11 * both;
    const y = 269 - 151 * both;
    for (let j = -1; j <= 1; j++) {
      const x = 480 + sign * (221 + part * 31 + j * 140);
      faded(c, j ? ease(t, kinds + .58, .53) : 1, () => {
        pea(c, x, y, radius, sign > 0 ? 1 : 0, .14 * sign * first + j * .75 * many);
      });
    }
  }
  const k = clamp((t - heights - .41) / (full - heights + .23));
  row(c, k, .99, t);
  const brush = ease(t, full, 1.23);
  drawn(c, "M61 264L903 201", 850, brush, blue, 2.4);
}

// All 2^n sequences of draws have equal weight. Add the two ways of
// getting to each new bin instead of enumerating the sequences.
const sigma = 123.5;
const pitch = (n: number) => 2 * sigma / Math.sqrt(n);

function steps(n: number) {
  const p = [1];
  for (let i = 0; i < n; i++) {
    p.push(0);
    for (let j = i + 1; j >= 0; j--) p[j] = .5 * (p[j] + (p[j - 1] || 0));
  }
  return (x: number) => (p[Math.round(x / pitch(n)) + n / 2] || 0) / p[n / 2];
}

const one = steps(2), five = steps(10), many = steps(100);
// Each step spreads out into a small bell. As in the article,
// environmental variation has half the genetic standard deviation.
const width = pitch(100), noise = sigma / 2;
function contribution(x: number, bin: number, sd: number) {
  const dx = x - bin * width;
  return many(bin * width) * Math.exp(-.5 * (dx / sd) ** 2) * width / (Math.sqrt(2 * Math.PI) * sd);
}

const profile = Array.from({ length: 835 }, (_, i) => {
  const x = i - 417;
  let smooth = 0;
  for (let j = -50; j <= 50; j++) smooth += contribution(x, j, noise);
  return { x, a: one(x), b: five(x), c: many(x), smooth };
});

function swell(c: Pen, t: number, m: Moments) {
  const f = (zh: string, en: string) => m("fisher", zh, en);
  const start = f("每一个基因", "Every single gene"), second = f("一份一份地传", "one whole copy");
  const enough = f("只要基因够多", "With enough genes"), food = f("吃得好不好", "food and illness");
  const illness = f("生没生过病", "illness do"), flat = f("阶梯就磨平了", "the steps wear away");
  const end = f("成了一条光滑的曲线", "one smooth curve");
  const k = ease(t, enough, .88), fine = ease(t, enough + .87, 1.01);
  const spread = .4 * ease(t, food, 1.17) + .6 * ease(t, illness, .84);
  const blur = ease(t, flat, Math.min(1.18, end - flat + .35));
  const tree = 1 - ease(t, enough, .65);
  const base = 305, peak = lerp(116, 217, k);
  const enter = ease(t, second + .17, .72);
  const curve = new Path2D();
  const soften = lerp(.56 * spread * fine, 1, blur);
  for (const { x, a, b, c, smooth } of profile) {
    const h = lerp(lerp(lerp(a, b, k), c, fine), smooth, soften);
    curve.lineTo(480 + x, base - peak * h * enter);
  }
  const area = new Path2D(curve); area.lineTo(897, base); area.lineTo(63, base);
  pigment(c, area);
  line(c, curve, blue, 2.6);
  line(c, "M60 305H900", C.ink, 1.7);
  faded(c, tree, () => {
    dot(c, 480, 62, 11, C.ink);
    for (const s of [-1, 1]) {
      const x = 480 + 87.3 * s;
      const a = ease(t, start + .24, .96), b = ease(t, second, .75);
      drawn(c, `M480 62L${x} 117`, 105, a, brown, 2.5);
      dot(c, x, 117, 9.6, C.ink);
      faded(c, a * (1 - b), () => dot(c, lerp(480, x, a), lerp(62, 99, a), 9, brass));
      for (const u of [-1, 1]) {
        const dx = x + u * 87.3;
        const y = s === u ? 234 : 175;
        drawn(c, `M${x} 117L${dx} 170V${y}`, 168, b, brown, 2.6);
        if (b) dot(c, lerp(x, dx + (s !== u ? 9 * s : 0), b), lerp(117, y + 2, b), 8, brass);
      }
    }
  });
  // Follow groups of three neighbouring steps into the sum. Each retains
  // its area even as its contribution spreads to either side.
  faded(c, fine * ease(spread, 0, .38) * (1 - blur), () => {
    c.clip(area);
    const sd = lerp(width * .56, noise, spread);
    for (let j = -12; j <= 12; j += 3) {
      const ink = new Path2D();
      for (let x = -417; x <= 417; x += 2) {
        const y = contribution(x, j - 1, sd) + contribution(x, j, sd) + contribution(x, j + 1, sd);
        ink.lineTo(480 + x, base - peak * y);
      }
      line(c, ink, wash(C.paper, .85), 2);
    }
  });
  say(c, tr("1 个基因", "1 gene"), 81, 71, { size: 29, weight: 630, color: blue, align: "left", alpha: tree });
  faded(c, during(t, food, flat + .92), () => bread(c, 162, 106, .83));
  faded(c, during(t, illness, flat + .92), () => {
    c.translate(748, 159); c.rotate(.79); c.scale(.52, .52);
    thermometer(c, 0, 0, 1 + .64 * ease(t, illness, .86));
  });
  row(c, 1, .58, t);
}

export function fisher(c: Pen, t: number, m: Moments) {
  const year = m("fisher", "一九一八年", "In nineteen eighteen");
  const name = m("fisher", "费希尔", "Ronald Fisher");
  const result = m("fisher", "用不着两套规矩", "you don't need two sets");
  const gene = m("fisher", "每一个基因", "Every single gene");
  const history = ease(t, year, .74), open = ease(t, result, gene - result + .12);
  faded(c, 1 - history, () => debate(c, t, m));
  faded(c, history, () => {
    if (open < 1) {
      desk(c);
      c.save(); c.translate(562 * (1 - open), -83 * (1 - open)); c.rotate(.084 * (1 - open));
      const page = new Path2D(); page.rect(0, 0, 980, 737);
      line(c, page, mix(C.ink, brown, .67), 2);
      c.drawImage(ground(), 0, 0, 960, lerp(737, 540, open));
      c.restore();
      c.save(); c.translate(-562 * open, 0);
      calculator(c, .5 - .5 * Math.cos(Math.PI * clamp((t - name) / 2.05)));
      faded(c, 1 - ease(open, 0, .54), () => {
        pen(c);
        say(c, "1918", 749, 153, { size: 64, weight: 630, serif: true, color: blue, halo: false });
        line(c, "M604 209Q728 207 871 210", brass, 2.5);
        say(c, tr("费希尔", "Ronald Fisher"), 749, 264, { size: 37, weight: 600, serif: true, halo: false, alpha: ease(t, name) });
      });
      c.restore();
    }
    faded(c, ease(open, .59, .41), () => swell(c, t, m));
  });
}
