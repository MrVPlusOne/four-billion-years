// One meal, one scale. Leave the first response on the paper as a reference.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { glucose } from "../molecules";
import { rice } from "../shuffle/pots-art";

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("onemeal", zh, en);
  return {
    start: m("onemeal"), first: at("先让胰岛素", "First, the insulin"),
    rise: at("糖涨上去", "The sugar goes up"), turn: at("不到一个钟头", "turns around"),
    home: at("两个半小时", "two and a half hours"), back: at("回到原来的地方", "it's back where it began"),
    again: at("现在", "Now the same meal"), late: at("晚到半个小时", "half an hour late"),
    twice: at("力气加一倍", "twice as strong"), higher: at("糖先冲得更高", "The sugar climbs higher"),
    down: at("然后", "and then it plunges"), low: at("栽过了头", "much too far"),
    liver: at("肝脏赶紧放糖", "The liver rushes"), rebound: at("它又弹了起来", "and up it goes again"),
    only: at("只吃了一顿饭", "There was only one meal"),
    peaks: at("血糖却像", "but the sugar looks"), two: at("吃了两顿", "there had been two"),
  };
}
type Plan = ReturnType<typeof plan>;

// The healthy branch of the course's private mealTrace and advance in
// sims/glucose.ts. The delay is in sensing. Secretion and action each
// take time even when the pancreas responds to the current reading.
const dt = .5, duration = 204;
function mealTrace(gain: number, delay: number) {
  const sugar = [5];
  let g = 5, insulin = 1, active = 1;
  for (let t = 0; t < duration; t += dt) {
    const seen = sugar[Math.max(0, sugar.length - 1 - delay / dt)];
    insulin += (Math.max(0, 1 + gain * (seen - 5)) - insulin) / 5 * dt;
    active += (insulin - active) / 15 * dt;
    const meal = 13 * t / 25 ** 2 * Math.exp(-t / 25);
    const glucagon = 2.5 * Math.max(0, 5 - g);
    const liver = (.01 + .004) * 5 * clamp(1 + glucagon - .6 * (active - 1), 0, 5);
    const uptake = (.01 * active + .004) * g;
    g = Math.max(.5, g + (liver + meal - uptake) * dt);
    sugar.push(g);
  }
  return sugar;
}
const usual = mealTrace(1, 0), delayed = mealTrace(2, 30);
// Minutes after eating. Find the rebound on the far side of the trough.
const usualPeak = usual.indexOf(Math.max(...usual)) * dt;
const highPeak = delayed.indexOf(Math.max(...delayed)) * dt;
const trough = delayed.indexOf(Math.min(...delayed)) * dt;
const reboundPeak = delayed.indexOf(Math.max(...delayed.slice(trough / dt)), trough / dt) * dt;
const sugarInk = mix(mix(C.energy, C.proton, .36), C.ink, .45), green = mix(C.ok, C.ink, .34);
const blue = mix(C.membrane, C.ink, .38);

// Ease into the spoken landmarks without stopping the pen at every phrase.
function progress(t: number, a: number, b: number) {
  const u = clamp((t - a) / (b - a));
  return u - Math.sin(2 * Math.PI * u) / (2 * Math.PI) * .66;
}

function bowl(c: Pen, x: number, y: number, scale: number, t: number) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.drawImage(cached("rice-foot", () => plate(462, 70, p => {
    const r = brushRandom(27);
    bloom(p, 207, 33, 171, 21, C.energy, .11, 51);
    bloom(p, 254, 35, 139, 10, C.machine, .19, 38);
    for (let i = 0; i < 26; i++) {
      const a = r() * 300 + 12, b = 28 + 21 * r();
      line(p, `M${a} ${b}q48 2 ${r() * 128} 0`, wash(C.inkSoft, .17), .78);
    }
  })), -231, 120, 462, 70);
  c.translate(0, -267);
  rice(c, 0, t, true);
  c.restore();
}

function band(c: Pen, width: number, unit: number) {
  // The range used in the interactive figure is 3.9–7.8 mmol/L,
  // so the pre-meal line at 5 runs low in the band.
  const top = -2.8 * unit, height = 3.9 * unit;
  c.drawImage(cached("normal", () => plate(704, 210, p => {
    // Broken bristle ends, with two fine, level rules for the limits.
    const r = brushRandom(117);
    const strip = new Path2D();
    for (let y = 0; y <= 210; y++) strip.lineTo(14 - 3 * Math.sin(y * .09) - 11 * r(), y);
    for (let y = 210; y >= 0; y--) strip.lineTo(687 + 4 * Math.sin(y * .15) + 12 * r(), y);
    p.clip(strip);
    fill(p, strip, wash(C.ok, .1));
    bloom(p, 121, 133, 227, 154, C.ok, .13, 81);
    bloom(p, 410, 48, 247, 137, C.ok, .09, 82);
    bloom(p, 594, 151, 180, 91, C.ok, .11, 83);
    for (let j = 0; j < 44; j++) {
      const y = r() * 210;
      const right = y > 32 && y < 92 ? 25 : 21 + r() * 129;
      line(p, `M0 ${y}q77 -2 ${42 + r() * 125} 0M704 ${y}h-${right}`, wash(C.ok, .12), .77);
    }
    grain(p, strip, .17);
  })), -22, top, width + 44, height);
  for (const y of [top, top + height]) line(c, `M0 ${y}H${width}`, wash(C.ok, .67), 1.4);
  c.save();
  c.setLineDash([6, 6]);
  line(c, `M0 0H${width}`, wash(green, .56), 1.45);
  c.restore();
}

// Pigment pools along the actual glucose curve. The area is signed
// relative to the pre-meal level, so the trough hangs below the line.
function pigment(series: number[]) {
  return cached(series === usual ? "usual" : "delayed", () => plate(680, 403, p => {
    const r = brushRandom(631);
    p.translate(0, 267);
    const shape = new Path2D();
    series.forEach((g, j) => shape.lineTo(680 * j * dt / duration, (5 - g) * 50));
    shape.lineTo(680, 0);
    p.clip(shape);
    // Darken with distance from the starting level, even where the
    // descending and ascending strokes are too far apart to meet.
    const tint = p.createLinearGradient(0, -145, 0, 145);
    tint.addColorStop(0, mix(C.energy, C.paper, .14));
    tint.addColorStop(.5, mix(C.energy, C.paper, .62));
    tint.addColorStop(1, mix(C.proton, C.paper, .16));
    p.fillStyle = tint;
    p.fillRect(0, -267, 680, 403);
    for (let j = 0; j < series.length; j += 9) {
      const y = 50 * (5 - series[j]), x = 680 * j * dt / duration;
      const ink = y > 0 ? C.proton : C.energy;
      bloom(p, x, y, 36 + 24 * r(), 34 + 34 * r(), ink, .29, 24 + j);
      bloom(p, x, .62 * y, 27 + 17 * r(), 45, ink, .13, 49 + j);
    }
    for (let j = 0; j < 16; j++) bloom(p, 42 * j, 0, 64, 20 + r() * 16, C.paper, .16, 51 + j);
    grain(p, shape, .42);
  }));
}

function curve(series: number[], minute: number, step: number, unit: number) {
  const path = new Path2D();
  const j = minute / dt, a = Math.floor(j), b = Math.ceil(j);
  for (let i = 0; i <= a; i++) path.lineTo(step * i * dt, (5 - series[i]) * unit);
  const x = minute * step, y = (5 - lerp(series[a], series[b], j - a)) * unit;
  path.lineTo(x, y);
  return { path, x, y };
}

function trace(c: Pen, series: number[], minute: number, step: number, unit: number, active: number, ghost = 0) {
  const { path, x, y } = curve(series, minute, step, unit);
  c.save();
  c.beginPath(); c.rect(0, -6 * unit, x, 9 * unit); c.clip();
  c.drawImage(pigment(series), 0, -267 * unit / 50, duration * step, 403 * unit / 50);
  c.restore();
  faded(c, ghost, () => {
    c.setLineDash([7, 7]);
    line(c, curve(usual, duration, step, unit).path, wash(C.ink, .62), 2.6);
  });
  const weight = 4.2 + .06 * unit;
  line(c, path, wash(C.paper, .82), weight + 3);
  line(c, path, sugarInk, weight);
  line(c, path, C.energy, weight * .31);
  faded(c, active, () => {
    dot(c, x, y, 10, C.paper);
    dot(c, x, y, 8, sugarInk);
    dot(c, x, y, 5, C.energy);
  });
}

function timeMark(c: Pen, x: number, y: number, bottom: number, label: string, alpha: number, size: number) {
  faded(c, alpha, () => {
    c.save(); c.setLineDash([3, 5]);
    line(c, `M${x} ${y}V${bottom + 7}`, wash(C.inkSoft, .74), 1.5);
    c.restore();
    dot(c, x, y, 6.5, C.paper);
    dot(c, x, y, 4.6, sugarInk);
    say(c, label, x, bottom + 29, { size, weight: 660 });
  });
}

const left = 302, right = 894, unit = 42, bowlX = 151;
const step = (right - left) / duration;

function firstMeal(c: Pen, t: number, p: Plan) {
  const crest = p.turn + .37, home = lerp(p.home, p.back, .8);
  const minute = usualPeak * progress(t, p.rise, crest) + (150 - usualPeak) * progress(t, crest, home)
    + (duration - 150) * ease(t, p.again, .73);
  const pin = ease(t, crest, .45), back = ease(t, home - .24, .42);
  trace(c, usual, minute, step, unit, 1 - back);
  const peak = (5 - usual[usualPeak / dt]) * unit;
  timeMark(c, usualPeak * step, peak, 1.1 * unit, tr(`${usualPeak} 分钟`, `${usualPeak} min`), pin, 30);
  timeMark(c, 150 * step, (5 - usual[150 / dt]) * unit, 1.1 * unit, tr("2.5 小时", "2.5 h"), back, 30);
  say(c, tr("血糖", "Blood sugar"), usualPeak * step, peak - 46,
    { size: 32, color: sugarInk, alpha: ease(t, p.rise), weight: 690 });
}

function release(c: Pen, t: number, p: Plan) {
  const out = during(t, p.liver, p.only, .47);
  faded(c, out, () => {
    say(c, tr("肝脏放糖", "Liver releases sugar"), 364, 104, { size: 22, align: "left", weight: 640 });
    // Reach the line just behind its moving tip, however long this
    // phrase takes in either language.
    const u = (t - p.liver) / (p.rebound - p.liver);
    drawn(c, "M350 104 Q316 92 279 108", 85, ease(u, 0, .74), wash(sugarInk, .7), 1.6);
    for (let j = 0; j < 3; j++) {
      const k = clamp((u - .3 * j) / .8);
      glucose(c, lerp(350, 279, k), 104 + 4 * k + 6 * Math.sin(k * Math.PI),
        24, { t, alpha: during(k, 0, 1, .23) });
    }
  });
}

function secondMeal(c: Pen, t: number, p: Plan, ghost: number) {
  // Cross the pre-meal line on the plunge, then pass through the
  // bottom of the green band when the voice says "too far".
  const minute = highPeak * progress(t, p.higher, p.down) + (72 - highPeak) * progress(t, p.down, p.low)
    + (trough - 72) * progress(t, p.low, p.liver) + (128 - trough) * progress(t, p.liver, p.rebound)
    + (duration - 128) * progress(t, p.rebound, p.only);
  trace(c, delayed, minute, step, unit, 1 - ease(t, p.only, .45), ghost);
  release(c, t, p);
  for (const [i, at] of [p.peaks, p.two].entries()) {
    const peakMinute = i ? reboundPeak : highPeak;
    const x = peakMinute * step, y = (5 - delayed[peakMinute / dt]) * unit;
    const a = ease(t, at, .43);
    faded(c, a, () => {
      dot(c, x, y, 7, C.paper);
      dot(c, x, y, 5, sugarInk);
      say(c, String(i + 1), x, y - (i ? 51 : 41), { size: 42, weight: 730 });
    });
  }
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const again = ease(t, p.again, .74), last = ease(t, p.only, .6);
  c.drawImage(ground(), 0, 0, W, H);
  say(c, tr("计算机模拟", "Computer model"), 48, 55, { size: 30, weight: 660, align: "left" });
  bowl(c, bowlX, 233, .62, t - p.start);
  const settings = { size: 30, color: blue, weight: 660 };
  say(c, tr("胰岛素准时", "Insulin on time"), bowlX, 380,
    { ...settings, alpha: ease(t, p.first) * (1 - again) });
  say(c, tr("胰岛素晚 30 分钟", "Insulin 30 min late"), bowlX, 380,
    { ...settings, alpha: ease(t, p.late) * (1 - last) });
  say(c, tr("力度 × 2", "2× as strong"), bowlX, 425,
    { ...settings, alpha: ease(t, p.twice) * (1 - last) });
  say(c, tr("一顿饭", "One meal"), bowlX, 389, { size: 34, weight: 680, alpha: last });
  faded(c, ease(t, p.first, .8), () => {
    c.translate(left, 310);
    band(c, right - left, unit);
    say(c, tr("正常范围", "Normal range"), 330, -88, { size: 24, weight: 650, color: green, halo: false });
    faded(c, 1 - again, () => firstMeal(c, t, p));
    if (again) secondMeal(c, t, p, again);
  });
}
