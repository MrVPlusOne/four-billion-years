import { tr } from "../../i18n";
import { brushRandom, disc, dot, fill, line, plate, type Pen } from "../../sims/illustration";
import { blobPath } from "../../sims/cell-kit";
import { hostSurface, mito, nucleus } from "../../sims/symbiosis-art";
import type { Moments } from "../film";
import { C, W, H, cached, clamp, drawn, ease, faded, ground, lerp, mix, say, simulation, wash, during } from "../kit";
import { rod, ROD } from "../replicators/doubling-art";
import { clock, figure, gold, sand, soma, tile, tree } from "./diffusion-art";
import { VIEW, crowdedView } from "./diffusion-crowd";
import { oxygenPair } from "./oxygen-art";

const blue = mix(C.membrane, C.ink, 0.25);
const red = mix(C.selfish, C.proton, 0.18);

const oxygen = (c: Pen, x: number, y: number, t: number, r: number) =>
  oxygenPair(c, x + 2 * Math.sin(17 * t), y + 2 * Math.sin(11 * t), r, 0.35 * Math.cos(7 * t) - 0.4);

// One seeded walk that crosses the rod from right to left.
function crossing(k: number) {
  const rand = brushRandom(1703),
    path = new Path2D();
  let x = 141,
    y = 0;
  path.moveTo(x, y);
  for (let i = 0; i < 40 * k; i++) {
    const a = 2 * Math.PI * rand(),
      d = 21 * Math.min(1, 40 * k - i);
    x -= d * Math.cos(a);
    y += d * Math.sin(a);
    path.lineTo(x, y);
  }
  return { x, y, path };
}

function microscope(c: Pen, t: number, m: Moments, home: number) {
  const show = m("meter", "氧气", "oxygen");
  const flash = m("meter", "穿过一只细菌", "cross a bacterium");
  const quick = m("meter", "千分之一秒", "less than a thousandth");
  const away = m("meter", "要是让它", "If it just");
  const field = ease(t, show),
    go = ease(t, away, 1.55);
  const shrink = ease(t, flash, 0.44);
  const { x, y, path } = crossing(clamp((t - flash - 0.38) / 0.85));
  faded(c, field * (1 - go), () => {
    const glass = new Path2D();
    glass.arc(697, 253, 201, 0, 2 * Math.PI);
    c.save();
    c.clip(glass);
    c.drawImage(ground("water"), 0, 0, W, H);
    c.translate(697, 253);
    faded(c, shrink, () => {
      c.rotate(-0.14);
      c.drawImage(rod(), -ROD.w * 0.28, -ROD.h * 0.28, ROD.w * 0.56, ROD.h * 0.56);
    });
    line(c, path, C.paper, 5);
    line(c, path, red, 2);
    c.restore();
    line(c, glass, blue, 1.5);
    say(c, tr("氧气", "Oxygen"), 697, 137, { size: 26, weight: 600 });
    say(c, tr("细菌", "Bacterium"), 697, 351, { size: 24, alpha: shrink });
    say(c, tr("不到 1 毫秒", "< 1 millisecond"), 697, 394, { size: 26, weight: 650, alpha: ease(t, quick) });
  });
  faded(c, field, () => oxygen(c, lerp(697 + shrink * x, home, go), lerp(253 + y, 208, go), t, lerp(lerp(33, 11, shrink), 13, go)));
}

function metre(c: Pen, t: number, m: Moments) {
  const spine = m("meter", "从脊髓", "from your spine");
  const measure = m("meter", "差不多", "about a meter");
  const away = m("meter", "要是让它", "If it just");
  const right = ease(t, away, 1.5),
    back = ease(t, spine, 1.45);
  const close = back * (1 - ease(t, measure + 0.76, 1.6));
  const zoom = 1 + 0.46 * close,
    x = 272 + 142 * close + 136 * right,
    y = 20 - 204 * close;
  const bar = x + 131 * zoom,
    top = y + 188 * zoom;
  c.save();
  c.translate(x - 120 * zoom, y);
  c.scale(zoom, zoom);
  figure(c, t, ease(t, spine + 0.35, measure - spine - 0.35));
  c.restore();
  faded(c, 1 - back, () => {
    c.save();
    c.translate(lerp(600, x, back), lerp(232, top, back));
    c.scale(1 - back, 1 - back);
    const tail = "M10 10C112 142 231 21 275 203Q302 278 470 242";
    line(c, tail, C.energy, 17);
    line(c, tail, blue, 11);
    c.setLineDash([16, 560]);
    c.lineDashOffset = -((t * 92) % 576);
    line(c, tail, C.paper, 4);
    c.setLineDash([]);
    const enlarged = cached("soma", () => plate(500, 480, soma));
    c.drawImage(enlarged, -250, -240, 500, 480);
    c.restore();
    say(c, tr("神经细胞", "Nerve cell"), 838, 89, { size: 28, weight: 650, alpha: during(t, m("meter") + 0.4, spine + 0.5, 0.35) });
  });
  const measured = ease(t, measure, 0.72);
  faded(c, measured, () => {
    c.setLineDash([2, 4]);
    line(c, `M${x + 10 * zoom} ${top}H${bar - 18}M${x + 78 * zoom} ${top + 260 * zoom}H${bar - 18}`, C.inkSoft, 1);
  });
  drawn(c, `M${bar - 18} ${top}h18v${260 * zoom}h-18`, 36 + 260 * zoom, measured, C.ink, 2);
  say(c, tr("约 1 米", "≈ 1 m"), bar, top + 130 * zoom, { size: 32, weight: 650, alpha: measured });
  microscope(c, t, m, bar);
}

/** The answer comes once the choices have gone, and outlasts the change of scene. */
function answer(c: Pen, t: number, m: Moments) {
  const from = m("race") + 0.5;
  faded(c, during(t, from, Math.max(from + 3.1, m("race", "从同一个点出发", "all starting") + 0.7), 0.3), () => {
    say(c, tr("乱撞 1 米", "1 meter by bumping"), 745, 206, { size: 26, weight: 600 });
    say(c, tr("两三年", "2–3 years"), 745, 264, { size: 64, weight: 700 });
  });
}

// As in the course's diffusion figure, choose units so the straight
// traveller and the cloud's rms radius are both 1 at time 1. While
// pulling back we can take larger steps: independent Gaussians add.
const N = 20000;
function timeAt(i: number) {
  if (i <= 20) return i / 20; // Equal distances.
  if (i <= 80) return 1 + (i - 20) / 4; // Four times as far by going straight.
  if (i <= 104) return 16 + 2 * (i - 80); // Twice that cloud radius.
  return 64 + 32 * (i - 104); // Ten times at step 152.
}
const watched = [0, 5];
const walk = simulation(
  0,
  1,
  841,
  () => ({
    at: new Float32Array(2 * N),
    next: new Float32Array(2 * N),
    paths: watched.map(() => [] as [number, number][]),
  }),
  (s, i, rand) => {
    [s.at, s.next] = [s.next, s.at];
    const dt = timeAt(i + 1) - timeAt(i);
    for (let j = 0; j < 2 * N; j += 2) {
      // Box–Muller pair, each axis with variance dt/2.
      const d = Math.sqrt(-dt * Math.log(rand())),
        theta = 2 * Math.PI * rand();
      s.next[j] = s.at[j] + d * Math.cos(theta);
      s.next[j + 1] = s.at[j + 1] + d * Math.sin(theta);
    }
    watched.forEach((j, k) => s.paths[k].push([s.at[2 * j], s.at[2 * j + 1]]));
  }
);

/** The rim measures typical distance from the start, not the furthest walker. */
function cloud(c: Pen, n: number, unit: number, trace: number) {
  // Keep both ends of the current step so the tracks move continuously.
  const { s, part } = walk(n + 1);
  const r = Math.sqrt(timeAt(n)) * unit;
  const at = (j: number) => unit * lerp(s.at[j], s.next[j], part);
  const size = Math.max(0.72, r / 140);
  c.fillStyle = wash(C.membrane, 0.69);
  for (let i = 0; i < 2 * N; i += 2) {
    c.beginPath();
    c.arc(at(i), at(i + 1), size, 0, 2 * Math.PI);
    c.fill();
  }
  const rim = new Path2D();
  rim.arc(0, 0, r, 0, 2 * Math.PI);
  c.save();
  c.setLineDash([8, 6]);
  line(c, rim, C.paper, 6.5);
  line(c, rim, blue, 3);
  c.restore();
  faded(c, trace, () => {
    watched.forEach((j, k) => {
      const trail = new Path2D();
      for (const [x, y] of s.paths[k].slice(-22)) trail.lineTo(unit * x, unit * y);
      const x = at(2 * j),
        y = at(2 * j + 1);
      trail.lineTo(x, y);
      line(c, trail, C.paper, 5);
      line(c, trail, C.ink, 2.2);
      dot(c, x, y, 9, C.paper);
      dot(c, x, y, 7, blue);
    });
  });
  dot(c, 0, 0, 6, C.paper);
  dot(c, 0, 0, 4, C.ink);
}

const orange = mix(C.proton, C.energy, 0.36);
function race(c: Pen, t: number, m: Moments) {
  const start = m("race", "从同一个点出发", "all starting");
  const march = m("race", "再看", "Now find");
  const close = m("race", "一开始", "At first");
  const longer = m("race", "可时间越长", "But the longer");
  const undo = m("race", "老是在走回头路", "undoing");
  const rule = m("square");
  const n =
    20 * clamp((t - start) / (close - start)) +
    4 * clamp((t - close) / (longer - close)) +
    42 * clamp((t - longer) / (undo - longer)) ** 1.42 +
    14 * clamp((t - undo) / (rule - undo));
  const time = timeAt(n);
  // Pull away from the walkers first, then from the one moving straight.
  const unit = 1 / Math.hypot(1 / 231, Math.sqrt(time) / 219, time / 682);
  const compare = ease(t, rule - 0.45, 0.45);
  const x = 286,
    y = 251;
  c.save();
  c.translate(x, y);
  const trails = ease(t, start + 0.45) * (1 - ease(t, march)) + ease(t, undo - 0.15) * (1 - ease(t, rule - 0.45, 0.45));
  if (t >= start) cloud(c, n, unit, trails);
  if (t < start) {
    // Gather the whole crowd at the starting point before release.
    const rand = brushRandom(41),
      spread = 86 * (1 - ease(t, start - 0.68, 0.68));
    c.fillStyle = wash(C.membrane, 0.7);
    for (let i = 0; i < N; i++) {
      const a = i * 2.4 + 0.09 * Math.sin(i + t * 3.5);
      const r = spread * Math.sqrt(-Math.log(rand()));
      c.beginPath();
      c.arc(r * Math.cos(a), r * Math.sin(a), 1.18, 0, 2 * Math.PI);
      c.fill();
    }
  }
  faded(c, ease(t, march) * (1 - compare), () => {
    const d = time * unit;
    line(c, `M0 0H${d}`, C.paper, 7);
    line(c, `M0 0H${d}`, orange, 3.5);
    dot(c, d, 0, 16, C.paper);
    const traveller = cached("orange", () => disc(orange));
    c.drawImage(traveller, d - 14, -14, 28, 28);
    dot(c, 0, 0, 5, C.ink);
    say(c, tr("直走", "Straight"), d, -43, { size: 24, weight: 650 });
  });
  say(c, tr("扩散", "Diffusion"), 0, 202, { size: 24, weight: 600, alpha: ease(t, start) * (1 - compare) });
  c.restore();
}

/** Build outwards a row and a column at a time. The same length
 * measures the cloud radius and each side of the square of clocks. */
function square(c: Pen, t: number, m: Moments) {
  const begin = m("square");
  const twice = m("square", "要走到两倍远", "To spread twice");
  const four = m("square", "四倍", "four times");
  const ten = m("square", "到十倍", "Ten times");
  const hundred = m("square", "一百倍", "a hundred");
  const near = m("square", "近的地方", "fast up close");
  const far = m("square", "远的地方", "hopeless");
  const open = ease(t, begin, 0.65);
  const double = ease(t, twice, Math.min(0.93, four - twice)),
    long = ease(t, ten, Math.min(1, hundred - ten));
  const goal = 1 + double + 8 * long,
    side = (133 + 23 * double + 58 * long) / goal;
  const first = ease(t, four - 0.35, 0.7);
  const last = clamp((t - hundred + 0.4) / 1.76);
  const n = 80 + 24 * first + 48 * last ** 1.6;
  const elapsed = timeAt(n) / 16;
  const x = lerp(286, 246, open),
    y = lerp(251, 210, open);
  const close = during(t, near, far + 0.55, 0.53);
  c.save();
  c.translate(x, y);
  cloud(c, n, side / 4, 0);
  faded(c, close, () => {
    const small = new Path2D();
    small.arc(0, 0, side, 0, 2 * Math.PI);
    line(c, small, C.paper, 6);
    line(c, small, gold, 3.5);
  });
  c.restore();
  faded(c, open, () => {
    // Keep the single unit marked when the voice comes back to "up close".
    const rule = (left: number, top: number) => {
      const p = new Path2D();
      p.moveTo(left, top);
      p.lineTo(left + goal * side, top);
      for (let j = 0; j <= goal; j++) {
        p.moveTo(left + j * side, top - 8);
        p.lineTo(left + j * side, top + 8);
      }
      line(c, p, C.paper, 6);
      line(c, p, blue, 3);
      faded(c, close, () => line(c, `M${left} ${top}h${side}`, gold, 7));
    };
    rule(x, y);
    const left = 707 - (goal * side) / 2,
      bottom = y + (goal * side) / 2;
    const box = new Path2D();
    box.rect(left, bottom - goal * side, goal * side, goal * side);
    fill(c, box, wash(C.paper, 0.74));
    line(c, box, C.inkSoft, 1.6);
    const face = cached("tile", tile);
    const turns = (t - begin) * 0.055 + Math.sqrt(elapsed) * 0.12;
    for (let i = 0; i < elapsed; i++) {
      // Between n² and (n+1)², go up the right side and across the new top row.
      const row = Math.floor(Math.sqrt(i)), offset = i - row * row;
      const u = left + Math.min(row, 2 * row - offset) * side;
      const v = bottom - (1 + Math.min(row, offset)) * side;
      faded(c, clamp(elapsed - i) * (i ? 1 - 0.78 * close : 1), () => {
        c.drawImage(face, u, v, side, side);
        clock(c, u + side / 2, v + side / 2, 0.386 * side, turns);
      });
    }
    rule(left, bottom + 16);
    // The words stand on paper, clear of the crowd.
    for (const at of [x, 707]) {
      const slip = new Path2D();
      slip.roundRect(at - 118, 380, 236, 96, 9);
      fill(c, slip, C.paper);
      line(c, slip, C.ink, 1.5);
    }
    // Each number stands there as it is said. The first pair steps aside for the second and stays.
    const factor = (at: number, value: number, alpha: number, aside = 0) => {
      say(c, `× ${value}`, at - 84 * aside, 446, { size: lerp(value < 10 ? 44 : 52, 28, aside), weight: 650, halo: false, alpha, color: mix(C.ink, C.paper, 0.35 * aside) });
    };
    say(c, tr("扩散距离", "Typical distance"), x, 402, { size: 22, weight: 600, halo: false });
    say(c, tr("时间", "Time"), 707, 402, { size: 22, weight: 600, halo: false });
    const start = 1 - ease(t, twice - 0.1, 0.2), past = ease(t, ten - 0.1, 0.5);
    factor(x, 1, start);
    factor(707, 1, start);
    factor(x, 2, ease(t, twice + 0.1, 0.25), past);
    factor(707, 4, ease(t, four - 0.25, 0.25), past);
    factor(x + 34, 10, ease(t, ten + 0.2, 0.3));
    factor(707 + 36, 100, ease(t, hundred - 0.25, 0.25));
  });
}

function cell(c: Pen, t: number) {
  blobPath(c, 0, 0, 88, 0.045, 0.65 * t);
  hostSurface(c, 0, 0, 88);
  nucleus(c, -14, 4, 34);
  for (const [x, y, a] of [
    [35, 43, 0.5],
    [41, -36, 0.9],
    [-44, 49, 1.2],
    [-30, -46, -0.6],
    [-58, 3, 0.3],
    [54, 9, 1.8],
  ]) {
    mito(c, x + Math.sin(1.7 * t + a), y + Math.cos(t + y), 27, 13, a);
  }
}

// The same log scale and 3D diffusion times as in the article. Oxygen
// in water (D = 2e-9 m²/s) takes L²/(6D), a large protein in a cell
// (D ≈ 1e-11 m²/s) takes about 200 times as long.
function ruler(c: Pen, t: number, m: Moments) {
  const air = m("ruler", "氧气", "oxygen");
  const short = m("ruler", "几十毫秒", "a few hundredths");
  const grain = m("ruler", "走一毫米", "One millimeter");
  const minutes = m("ruler", "一两分钟", "a minute or two");
  const metre = m("ruler", "走一米", "One meter");
  const years = m("ruler", "两三年", "two or three years");
  const big = m("ruler", "换成", "And if");
  const crowd = m("ruler", "又挤在细胞里", "squeezing through");
  const centuries = m("ruler", "几百年", "Centuries");
  const mm = ease(t, grain, 1.3),
    one = ease(t, metre, 0.86);
  const change = ease(t, big, 1.1),
    swap = ease(t, big, 0.64);
  const name = m("ruler", "蛋白质", "a protein");
  const pan = 192 * (1 - mm) - 182 * change;
  const x = (length: number) => 790 + pan + 134 * Math.log10(length);
  const tick = 265,
    focus = lerp(lerp(x(2e-5), x(1e-3), mm), x(1), one);

  c.save();
  c.beginPath();
  c.rect(0, tick, W, H - tick);
  c.clip();
  c.drawImage(ground("water"), 0, 0, W, H);
  c.restore();
  line(c, `M0 ${tick}H960`, C.ink, 2.4);
  const cuts = new Path2D();
  for (let p = -9; p <= 3; p++) {
    for (let i = 1; i < 10; i++) {
      const pos = x(i * 10 ** p);
      cuts.moveTo(pos, tick);
      cuts.lineTo(pos, tick + (i === 1 ? 21 : i === 5 ? 12 : 6));
    }
  }
  line(c, cuts, C.inkSoft, 1.4);
  line(c, `M0 ${tick}H${focus}`, blue, 4);

  const stamps: [number, string, string, number, number][] = [
    [2e-5, tr("20 微米", "20 µm"), tr("几十毫秒", "≈ 0.03 s"), m("ruler") - 0.75, short],
    [1e-3, tr("1 毫米", "1 mm"), tr("一两分钟", "1–2 min"), grain, minutes],
    [1, tr("1 米", "1 m"), tr("两三年", "2–3 years"), metre, years],
  ];
  // Where the times stand once there are two of them, from the middle of the 1 m mark.
  const column = Number(tr("56", "78"));
  stamps.forEach(([length, label, time, at, when], i) => {
    const pos = x(length);
    const show = ease(t, at, 0.55) * (i === 2 ? 1 : 1 - swap);
    const age = ease(t, when - 0.2, 0.3);
    faded(c, show, () => {
      c.save();
      c.translate(pos, tick - 26);
      if (i === 0) {
        c.translate(0, -101);
        cell(c, t);
      } else if (i === 1) {
        c.scale(mm, mm);
        const crystal = cached("sand", () => plate(180, 164, sand));
        c.drawImage(crystal, -90, -162, 180, 164);
      } else {
        c.scale(0.46, 0.46);
        c.translate(-120, -450);
        figure(c, t, 1);
      }
      c.restore();
      dot(c, pos, tick, 6, blue);
      say(c, label, pos, 310, { size: 27, weight: 600 });
      if (i === 1) say(c, tr("粗沙粒", "coarse sand"), pos, 62, { size: 22, weight: 600 });
      faded(c, age, () => {
        faded(c, 1 - swap, () => clock(c, pos, 375, 32, age * (0.06 + i * 0.32)));
        // Oxygen's metre stays, to be compared with the protein's.
        const row = i === 2 ? swap : 0;
        say(c, time, pos + row * column, lerp(442, 372, row), { size: 33, weight: 650 });
      });
    });
  });
  faded(c, ease(t, air, 0.45) * (1 - swap), () => {
    const at = 636;
    const mark = `M${at} 220V243L${focus} ${tick}`;
    line(c, mark, red, 1.3);
    say(c, tr("水中的氧气", "Oxygen in water"), at, 198, { size: 23, weight: 600 });
    oxygen(c, focus, tick, t, 12);
  });
  if (change > 0) {
    // First its size beside the oxygen, then the crowd it has to get through.
    const packed = ease(t, crowd, 0.6), beside = during(t, big + 0.5, Math.max(crowd + 0.4, big + 1.3), 0.35);
    const u = lerp(focus, VIEW.x, change), v = lerp(tick, VIEW.y, change);
    crowdedView(c, t, big, u, v, change, packed);
    faded(c, beside, () => {
      oxygen(c, u - 118, v - 64, t, 3.4);
      say(c, tr("氧气", "Oxygen"), u - 116, v - 90, { size: 22, weight: 600 });
    });
    faded(c, Math.max(packed, ease(t, Math.max(big + 0.7, name), 0.4)), () => {
      const wide = Number(tr("212", "214")), slip = new Path2D();
      slip.roundRect(VIEW.x - wide / 2, 426, wide, 46, 9);
      fill(c, slip, C.paper);
      line(c, slip, C.ink, 1.5);
      say(c, tr("细胞里的蛋白质", "Protein in a cell"), VIEW.x, 450, { size: 25, weight: 600, halo: false });
    });
  }
  const age = clamp((t - centuries) / Math.min(m("motor") - centuries, 1.78));
  const name1 = { size: 24, weight: 600, align: "right" } as const, split = x(1) + Number(tr("-10", "-8"));
  say(c, tr("氧气", "Oxygen"), split, 372, { ...name1, alpha: ease(t, big + 0.5, 0.4) });
  faded(c, ease(t, centuries - 0.2, 0.3), () => {
    say(c, tr("蛋白质", "Protein"), split, 432, name1);
    say(c, tr("几百年", "Centuries"), split + 16, 432, { size: 44, weight: 700, align: "left" });
    say(c, tr("一棵大树的一生", "One big tree's lifetime"), x(1) + 178, tick + 26, { size: 22, weight: 600 });
    c.translate(x(1) + 178, tick - 5);
    tree(c, ease(age, 0, 0.5), clamp((age - 0.3) / 0.66));
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const enter = ease(t, m("race", "看这一大群", "Here's a huge"), 0.9);
  // The cell is there when the voice crosses it.
  const measure = ease(t, m("ruler") - 0.7, 0.6);
  c.drawImage(ground(), 0, 0, W, H);
  if (enter < 1) metre(c, t, m);
  if (measure < 1) {
    faded(c, enter, () => c.drawImage(ground("water"), 0, 0, W, H));
    if (t < m("square")) faded(c, enter, () => race(c, t, m));
    else square(c, t, m);
  }
  answer(c, t, m);
  faded(c, measure, () => {
    c.drawImage(ground(), 0, 0, W, H);
    ruler(c, t, m);
  });
}
