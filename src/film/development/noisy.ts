// The dots above and below the rule all belong to the same cell.
import { tr } from "../../i18n";
import { BLUE, CELLS, FlagBatch } from "../../sims/flag-model";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell } from "../cells";
import { lobes, oval } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { protein } from "../molecules";
import { watch } from "../origami/poses-art";
import { pooling } from "./noisy-egg";

const blue = mix(C.membrane, C.ink, .34);
const rim = mix(C.machine, C.ink, .55);
const pitch = 38, edge = 24 + pitch * 8;
const slope = (x: number) => 377 - 348 * Math.exp((24 - x) / (pitch * 6));

// The first run of flag-memory. The narrator picks up at reading four.
const batch = new FlagBatch(97);
for (let i = 1; i < 6; i++) batch.advance(1);
const counts = Array.from({ length: 6 }, (_, i) => batch.past(8, 5 - i));
const mean = batch.average(6)[8];

function plan(m: Moments) {
  const n = (zh: string, en: string) => m("noisy", zh, en);
  return {
    grains: n("它是一颗一颗", "It's made of molecules"), bump: n("乱撞出来的", "bumping around"),
    cell: n("站在线旁边", "A cell standing"), first: n("十七个", "seventeen of them"),
    second: n("二十四", "twenty-four"),
    third: n("三十五", "thirty-five"),
    over: n("过线了", "and it's over"), one: n("只看一眼", "only took one look"),
    more: n("多数几回", "Count a few more"), mean: n("取个平均", "take the average"),
    wait: n("可也不能", "But it can't"), end: m("pooling"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.drawImage(ground(), 0, 0, W, H);
  const egg = ease(t, p.end, .72);
  faded(c, 1 - egg, () => {
    const near = ease(t, p.cell - .64, Math.min(2.6, p.first - p.cell + .55));
    opening(c, t, p, near);
    read(c, t, p, near);
    faded(c, ease(near, .6, .4), () => plot(c, t, p));
  });
  faded(c, egg, () => pooling(c, t, m));
}

function hill() {
  return plate(W, H, c => {
    const shape = new Path2D();
    for (let x = 0; x <= W; x += 3) shape.lineTo(x, slope(x));
    line(c, shape, blue, 3.6);
    shape.lineTo(W, 395);
    shape.lineTo(0, 395);
    shape.closePath();
    fill(c, shape, wash(C.membrane, .15));
    c.clip(shape);
    bloom(c, 31, 168, 210, 206, C.membrane, .52, 17);
    bloom(c, 186, 340, 370, 131, C.membrane, .32, 68);
    bloom(c, 380, 403, 454, 45, C.paper, .67, 13);
    grain(c, shape, .37);
  });
}

function opening(c: Pen, t: number, p: Plan, near: number) {
  const loose = ease(t, p.grains, 1.28);
  faded(c, 1 - loose, () => c.drawImage(cached("slope", hill), 0, 0, W, H));
  const level = slope(edge);
  faded(c, 1 - near, () => {
    const rng = brushRandom(738);
    const pigment = wash(blue, .38 + .57 * loose);
    for (let i = 0; i < 420; i++) {
      const x = -227 * Math.log(rng()), y = lerp(slope(x), 382, rng());
      const r = 2.3 + rng() * 2.7;
      const w = t * (.8 + 1.3 * rng()), a = 4 + loose * 19;
      const u = x + a * Math.sin(w + i) + 3 * Math.sin(5 * w + x);
      const v = lerp(y, 44 + 333 * rng(), loose) + a * Math.cos(w * 1.3 + x) + 3 * Math.cos(4 * w + i);
      dot(c, u, v, r * (1 + loose * .45), pigment);
    }
    line(c, `M38 ${level}H922`, C.paper, 5);
    line(c, `M38 ${level}H922`, blue, 2);
    line(c, `M${edge} ${level}V457`, C.ink, 2);
    dot(c, edge, level, 6, C.ink);
    for (let i = 0; i < CELLS; i++) {
      if (i !== 8) cell(c, 24 + (i + .5) * pitch, 436, 36, i < 8 ? 1 : 0, i >= 16);
    }
  });
}

// Keep the film's cell contour and put the flag pigment on the outside.
// The same contour surrounds the count when the colour switches.
function cell(c: Pen, x: number, y: number, size: number, dark: number, red = false) {
  const body = (colour: string) => cached("cell" + colour, () => plate(430, 410, q => {
    animalCell(q, 215, 205, 414, { cut: 0 });
    q.globalCompositeOperation = "source-atop";
    fill(q, "M0 0H430V410H0Z", wash(colour, .78));
    bloom(q, 89, 81, 172, 132, C.card, .29, 45);
    bloom(q, 288, 354, 178, 99, rim, .17, 66);
    grain(q, oval(215, 205, 218), .15);
    q.save();
    q.translate(215, 205);
    q.scale(4.14, 4.14);
    const skin = lobes(50, 45, 0, 0, 3.2, true);
    line(q, skin, wash(rim, .13), 6.7);
    line(q, skin, rim, 1.45);
    q.restore();
    line(q, "M43 293Q83 366 196 379M59 302Q99 360 180 372M294 364Q367 344 392 288", wash(rim, .55), 1.7);
  }));
  const draw = (ink: string) => c.drawImage(body(ink), x - size * .52, y - size * .495, size * 1.04, size * .99);
  if (dark < 1) draw(red ? C.selfish : C.card);
  faded(c, dark, () => draw(C.membrane));
}

function read(c: Pen, t: number, p: Plan, near: number) {
  const x = lerp(edge + pitch / 2, 244, near), y = lerp(436, 258, near);
  const size = lerp(36, 408, near);
  const average = ease(t, p.mean, .85);
  const dark = ease(t, p.over, .55) * (1 - average);
  cell(c, x, y, size, dark);
  faded(c, ease(near, .13, .8), () => {
    c.translate(x, y);
    c.scale(size / 408, size / 408);
    molecules(c, t, p, dark);
  });
  const style = { size: 63, weight: 700, halo: false };
  const visible = [
    during(t, p.first, p.second - .22, .32),
    during(t, p.second + .08, p.third - .22, .32),
    during(t, p.third + .08, p.mean + .31, .32),
  ];
  const ink = mix(C.ink, C.card, dark);
  visible.forEach((alpha, i) =>
    say(c, String(counts[i + 3]), x, y, { ...style, color: ink, alpha }));
  const result = ease(t, p.mean + .37, .46);
  say(c, tr("6 次平均", "Mean of 6"), x, y - 32, { size: 21, alpha: result, weight: 630 });
  say(c, mean.toFixed(1), x, y + 13, { ...style, size: 54, alpha: result });
}

function molecules(c: Pen, t: number, p: Plan, dark: number) {
  const stamp = cached("molecule", () => plate(28, 28, q => protein(q, 14, 14, 24)));
  const pale = cached("reverse", () => plate(28, 28, q => {
    q.drawImage(stamp, 0, 0, 28, 28);
    q.globalCompositeOperation = "source-atop";
    fill(q, "M0 0H28V28H0Z", wash(C.paper, .68));
  }));
  // Interleave two spirals so even the first sample fills the field.
  for (let i = 0; i < counts[5]; i++) {
    const at = i < counts[3] ? p.bump : (i < counts[4] ? p.second : p.third) - .25;
    const k = ease(t, at + (i % 4) * .04, .38);
    if (!k) continue;
    const j = i * 2 % counts[5], a = j * 2.39996;
    const r = Math.sqrt(6800 + 680 * j) + 96 * (1 - k);
    const u = r * Math.cos(a) + 4 * Math.sin(t * 3.2 + i) + 1.6 * Math.cos(t * 7 + 13 * i);
    const v = r * .865 * Math.sin(a) + 4 * Math.cos(t * 2.7 + i * 12) + 1.6 * Math.sin(t * 8.1 + j);
    faded(c, k, () => {
      c.translate(u, v);
      c.rotate(a + .55 * Math.sin(t * 2.8 + 19 * i));
      c.drawImage(stamp, -14, -14, 28, 28);
      faded(c, dark, () => c.drawImage(pale, -14, -14, 28, 28));
    });
  }
}

function plot(c: Pen, t: number, p: Plan) {
  const x = (i: number) => 502 + i * 76;
  const y = (v: number) => 218 + (BLUE - v) * 12;
  const average = ease(t, p.mean, .85);
  const starts = [p.more, p.more + .17, p.more + .34, p.first, p.second, p.third];
  line(c, "M475 218H911", C.membrane, 2.8);
  say(c, tr("蓝色门槛", "Blue cutoff"), 484, 151,
    { size: 21, align: "left", color: blue, weight: 650 });
  say(c, tr("平均 ", "average ") + BLUE.toFixed(1), 484, 187,
    { size: 31, align: "left", color: blue, weight: 650 });
  for (let i = counts.length - 1; i >= 0; i--) {
    const k = ease(t, starts[i], .42), v = counts[i], cy = y(v);
    faded(c, k, () => {
      c.setLineDash([2, 6]);
      line(c, `M${x(i)} ${cy + 9}V365`, wash(rim, .48), 1.5);
    });
    faded(c, k, () => {
      if (i) {
        const prev = y(counts[i - 1]);
        const gap = 8 / Math.hypot(76, cy - prev);
        const path = `M${x(i - 1 + gap)} ${lerp(prev, cy, gap)}L${x(i)} ${cy}`;
        drawn(c, path, 166, Math.min(k, ease(t, starts[i - 1], .42)), wash(rim, 1 - .7 * average), 3);
      }
      faded(c, 1 - .84 * average, () => {
        dot(c, x(i), cy, 8.5, v > BLUE ? C.membrane : C.card);
        line(c, oval(x(i), cy, 8.5), C.ink, 2.6);
      });
      say(c, String(v), x(i), 397, {
        size: 34, weight: 660, color: v > BLUE ? blue : C.ink,
      });
    });
  }
  const alone = during(t, p.one, p.more + .25);
  faded(c, alone, () => ring(c, x(5), 397, 36, 30, alone));
  faded(c, average, () => {
    const trace = new Path2D();
    counts.forEach((v, i) => trace.lineTo(x(i), y(lerp(v, mean, average))));
    line(c, trace, C.paper, 8);
    line(c, trace, C.ink, 4);
    counts.forEach((v, i) => dot(c, x(i), y(lerp(v, mean, average)), 6, C.ink));
  });
  faded(c, ease(t, p.wait), () => watch(c, 574, 74, .31, clamp((t - p.wait) / (p.end - p.wait))));
}
