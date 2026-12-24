// Two local rules on one line of skin, then the same competition all over a sheet.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { arrow } from "../../sims/lib";
import { amplitude, Field } from "../../sims/turing-model";
import type { Moments } from "../film";
import { C, W, H, cached, camera, clamp, drawn, during, ease, faded, ground, lerp, mix, say, simulation, through, wash } from "../kit";
import { drape, grazing } from "./zebra-art";

function moments(m: Moments) {
  const z = (zh: string, en: string) => m("zebra", zh, en);
  const s = (zh: string, en: string) => m("stripes", zh, en);
  const b = (zh: string, en: string) => m("needsboth", zh, en);
  return {
    who: z("满身的条纹", "Who painted"), year: z("一九五二年", "In nineteen fifty-two"),
    name: z("图灵", "Alan Turing"), possible: z("斑马用的是不是它", "Whether zebras"),
    two: z("只要两样东西", "You only need two things"),
    more: z("会让自己", "makes more"), eat: z("可它得吃", "but it has to eat"),
    spread: z("两样都会往外散", "They both spread"), faster: z("第二样，散得", "and the second spreads"),
    look: z("看，这里", "Look, here"), pop: z("这里碰巧", "here a little"), grows: z("越长越旺", "It grows"),
    flow: z("连旁边的第二样", "and the second flows"), eaten: z("被它吃掉了", "and gets eaten"),
    hungry: z("旁边没得吃", "There's nothing left"), fail: z("就长不起来", "so nothing can grow"),
    gap: z("要隔开一段", "You have to go"), next: z("才会再冒出", "before another"),
    blur: m("stripes"), one: s("到一道", "to one stripe"), another: s("一道，又一道", "and another,"),
    third: s("又一道", "and another."), apart: s("中间大约隔多远", "How far apart"),
    temperament: s("由这两样东西", "depends on how"),
    drop: b("一滴墨水", "A drop of ink"),
    pale: b("越散越淡", "spreads, and fades"), here: b("可在这里", "But here"),
    fast: b("偏偏是散得快", "it's the one that spreads"), watch: b("你看", "Watch."),
    slow: b("把第二样放慢", "Slow the second"), same: b("让两样散得", "so both spread"),
    hint: b("刚冒出来", "Every little hint"), flat: b("全都平了", "flattens out"),
    grey: b("变回灰蒙蒙", "and we're back"), again: b("再让它快起来", "Speed it up again"),
    return: b("条纹又回来了", "and the stripes return"), makes: b("一个让自己变多", "One makes more"),
    outruns: b("一个跑得比它远", "and the other outruns"), both: b("缺了哪个", "You need them both"),
    end: m("spots"),
  };
}
type Times = ReturnType<typeof moments>;
const dark = () => mix(C.ink, C.membrane, .24);
const amber = () => mix(C.energy, C.ink, .39);
const turn = 2 * Math.PI;

export function paint(c: Pen, t: number, m: Moments) {
  const w = moments(m);
  c.drawImage(ground(), 0, 0, W, H);
  if (t < w.two + .85) {
    const wide = ease(t, w.who, w.year - w.who + .28) * (1 - ease(t, w.possible, Math.min(3.6, w.two - w.possible)));
    faded(c, 1 - ease(t, w.two, .85), () => animal(c, t, wide));
    say(c, "1952", 801, 65, { size: 45, weight: 650, alpha: during(t, w.year, w.possible + .4) });
    say(c, tr("图灵", "Alan Turing"), 801, 109, { size: 31, weight: 600, alpha: during(t, w.name, w.possible + .4) });
  }
  const rows = ease(t, w.spread, 1.15), section = ease(t, w.look, .72);
  faded(c, ease(t, w.two + .33) * (1 - section), () => ingredients(c, t, w, rows));
  faded(c, 1 - ease(t, w.blur, .5), () => {
    faded(c, section, () => profile(c, t, w));
    const heading = { size: lerp(32, 24, rows), weight: 600 };
    const x = 109 + 27 * section;
    say(c, tr("第一样", "First"), lerp(316, x, rows), lerp(369, 153 + 40 * section, rows),
      { ...heading, alpha: ease(t, w.two + .42) });
    say(c, tr("第二样", "Second"), lerp(650, x, rows), lerp(369, 355 + 26 * section, rows),
      { ...heading, alpha: ease(t, w.two + .42) * (1 - ease(t, w.eat, .55)) + ease(rows, .54, .46) });
  });
  const water = ease(t, w.drop, .66);
  if (t >= w.blur) faded(c, 1 - water, () => stripes(c, t, w));
  faded(c, water * (1 - ease(t, w.here, .75)), () => ink(c, t, w));
  if (t >= w.here) comparison(c, t, w);
  faded(c, during(t, w.blur, w.temperament + .52, .52) + ease(t, w.here, .75), () => modelCaption(c));
}

export function modelCaption(c: Pen) {
  const label = tr("计算机模拟", "Computer model");
  c.drawImage(cached("caption wash", () => plate(316, 88, q => {
    bloom(q, 154, 44, 105, 24, C.paper, .86, 54);
    bloom(q, 151, 44, 93, 21, C.paper, .8, 24);
  })), -6, -1, 316, 88);
  say(c, label, 66, 43, { size: 21, weight: 600, align: "left" });
}

function animal(c: Pen, t: number, wide: number, pattern?: HTMLCanvasElement) {
  camera(c, lerp(222, 324, wide), lerp(166, 234, wide), 4.18 * (1.25 / 4.18) ** wide, () => {
    grazing(c, t);
    if (pattern) drape(c, pattern, 1 - clamp(wide / .85));
  });
}

function mark(c: Pen, x: number, y: number, r: number, food = false) {
  if (r < .1) return;
  c.save();
  c.translate(x, y);
  c.scale(r / 24, r / 24);
  const d = food ? "M0 -27 Q4 -27 27 0 Q27 4 0 27 Q-4 27 -27 0 Q-27 -4 0 -27Z"
    : "M24 0 C24 13 14 24 0 24 C-14 24 -24 14 -24 0 C-24 -14 -12 -24 0 -24 C12 -24 24 -14 24 0Z";
  const stamp = cached(food ? "diamond" : "disc", () => plate(180, 180, p => {
    p.translate(90, 90);
    p.scale(3, 3);
    const shape = new Path2D(d);
    p.save(); p.clip(shape);
    fill(p, shape, food ? mix(C.energy, C.paper, .43) : dark());
    bloom(p, -10, -8, 19, 16, food ? C.paper : C.membrane, .4, 23);
    bloom(p, 6, 14, 20, 13, food ? C.energy : C.ink, .54, 34);
    grain(p, shape, .51);
    p.restore();
    if (!food) line(p, shape, C.ink, 1.3);
  }));
  c.drawImage(stamp, -30, -30, 60, 60);
  if (food) line(c, d, mix(C.energy, C.ink, .58), clamp(55 / r, 1.2, 4.2));
  c.restore();
}

function ingredients(c: Pen, t: number, w: Times, rows: number) {
  const feed = ease(t, w.eat, (w.spread - w.eat) * .4);
  const swallow = ease(t, lerp(w.eat, w.spread, .45), (w.spread - w.eat) * .2);
  const split = ease(t, lerp(w.eat, w.spread, .65), Math.max(.56, .34 * (w.spread - w.eat)));
  const slow = ease(t, w.spread + .26, w.look - w.spread - .27);
  const fast = ease(t, w.faster, w.look - w.faster);
  const ax = lerp(316, 505, rows), ay = lerp(218, 153, rows);
  const dy = 3.2 * Math.sin(t * 3);
  const size = lerp(86 + 9 * ease(t, w.more) - 32 * split, 28, rows);
  const distance = lerp(69 * split, 35 + 78 * slow, rows);
  mark(c, ax - distance, ay + dy, size);
  // Let the diamond cross the rim, sink inside and disappear before division.
  mark(c, lerp(650, ax, feed), ay - dy - 31 * Math.sin(Math.PI * feed),
    (69 - 23 * feed) * (1 - swallow), true);
  mark(c, ax + distance, ay - dy, size * split);
  for (let i = 0; i < 4; i++) {
    const a = i - 1.5;
    const x = lerp(650 + 91 * a, 505 + a * (59 + 34 * slow + 115 * fast), rows);
    mark(c, x + dy, lerp(218, 355, rows) + 5 * Math.cos(t * 3 + i), 23 * rows, true);
  }
  for (const side of [-1, 1]) {
    faded(c, ease(t, w.spread + .4), () => {
      arrow(c, 505 + side * 55, 220, 505 + side * (98 + 56 * slow), 220, dark(), 3.6);
      arrow(c, 505 + side * 55, 423, 505 + side * (98 + 56 * slow + 185 * fast), 423, amber(), 3.6);
    });
  }
}

// A schematic section. A narrow peak drains a much wider neighbourhood.
// Keep both concentrations on the same horizontal scale, with a shared gap.
function profile(c: Pen, t: number, w: Times) {
  const x = 321, next = 650;
  const peak = .24 * ease(t, w.pop) + .76 * ease(t, w.grows, w.eaten - w.grows);
  const dip = .26 * ease(t, w.grows, 1) + .74 * ease(t, w.flow, w.eaten - w.flow + .39);
  const second = ease(t, w.next, clamp(w.blur - w.next - 1.5, .45, .82));
  const bump = (x: number, width: number) => Math.exp(-((x / width) ** 2));
  const blocked = during(t, w.hungry + .36, w.gap - .24, .49) * (1 - ease(t, w.fail + .17, .48));
  const darkY = (a: number) => 232 - 150 * (peak * bump(a - x, 58) + second * bump(a - next, 58)) - 48 * blocked * bump(a - 435, 22);
  const foodY = (a: number) => 310 + 124 * (dip * bump(a - x, 134) + second * bump(a - next, 134));
  for (const food of [false, true]) {
    const y = food ? foodY : darkY, colour = food ? C.energy : dark(), base = food ? 463 : 262;
    const curve = new Path2D();
    for (let i = 0; i <= W; i += 3) curve.lineTo(i, y(i));
    line(c, curve, food ? amber() : C.ink, 3.1);
    curve.lineTo(W, base); curve.lineTo(0, base); curve.closePath();
    fill(c, curve, wash(colour, food ? .27 : .74));
    c.save();
    c.clip(curve);
    const texture = cached(food ? "food" : "activator", () => plate(W, H, p => {
      const all = new Path2D(); all.rect(0, 0, W, H);
      for (let i = 0; i < 9; i++) bloom(p, 132 * i, base - 35, 118, 121, colour, .19, 38 + i);
      grain(p, all, .23);
    }));
    c.drawImage(texture, 0, 0, W, H);
    c.restore();
    mark(c, 68, food ? 381 : 193, 14, food);
  }
  const arrows = during(t, w.flow, w.hungry);
  for (const side of [-1, 1]) {
    // Follow the supply downhill. The marks end at the trough.
    for (const centre of [x, next]) {
      const flow = centre === x ? ease(t, w.flow, .55) : second;
      if (!flow) continue;
      for (let i = 0; i < 4; i++) {
        const u = (i / 4 + (t - w.flow) * .4) % 1;
        const a = centre + side * (118 * (1 - u) + 4);
        const r = flow * 12 * Math.sin(Math.PI * u);
        mark(c, a, foodY(a) + 19, r, true);
      }
    }
    faded(c, arrows, () => {
      const a = x + side * 122, b = x + side * 54;
      arrow(c, a, foodY(a) - 27, b, foodY(b) - 31, amber(), 3.2);
    });
  }
  faded(c, during(t, w.eaten - .45, w.hungry + .5), () => {
    const u = ease(t, w.eaten - .3, w.hungry - w.eaten + .45);
    const y = lerp(foodY(x), 184, u);
    const r = 17 * Math.sin(Math.PI * u);
    dot(c, x, y, 1.22 * r, C.paper);
    mark(c, x, y, r, y >= 271);
  });
  faded(c, during(t, w.hungry, w.gap + .2), () => {
    line(c, `M435 ${darkY(435)}V${foodY(435)}`, wash(C.ink, .67), 2);
    dot(c, 435, foodY(435), 6, amber());
    dot(c, 435, darkY(435), 9, C.paper);
    dot(c, 435, darkY(435), 6, dark());
  });
  gap(c, x, next, 52, ease(t, w.gap, w.next - w.gap));
}

function gap(c: Pen, a: number, b: number, y: number, u: number) {
  const path = `M${a} ${y + 13}v-13H${b}v13`;
  for (const [colour, width] of [[C.paper, 8], [C.ink, 3]] as const) drawn(c, path, b - a + 26, u, colour, width);
}

// Independent fluctuations throughout the sheet. Let equal diffusion
// erase the ridges before fresh fluctuations can grow in their place.
const speed = (step: number) => 1 + 15 * (clamp((2800 - step) / 600) + clamp((step - 7800) / 20));
const run = simulation(0, 1, 448, random => {
  const f = new Field(60, 19);
  f.start(() => 2 * random() - 1);
  return f;
}, (field, step) => {
  if (step === 7800) {
    const random = brushRandom(439);
    for (let i = 0; i < field.u.length; i++) field.u[i] += amplitude * (2 * random() - 1);
  }
  field.advance(speed(step));
});

// Map departures from the sheet's mean to ink. The mean itself oscillates
// when the dial turns. We want to see only the contrasts between neighbours.
function pattern(tick: number) {
  const { s: f } = run(tick), { u, width, height } = f;
  const sheet = cached("stripes", () => plate(180, 96, () => {}));
  const p = sheet.getContext("2d")!;
  const image = p.createImageData(sheet.width, sheet.height);
  const mean = u.reduce((sum, v) => sum + v) / u.length;
  const pigment = parseInt(C.ink.slice(1), 16), paper = parseInt(C.paper.slice(1), 16);
  // Magnify just the initial irregularities for the close look at the noise.
  const gain = 5.5 + 176 * Math.exp(-tick / 682) * (1 - ease(tick, 2220, 176));
  for (let j = 0; j < sheet.height; j++) {
    const y = j * height / sheet.height, row = Math.floor(y);
    const offset = row * width, below = ((row + 1) % height) * width;
    for (let i = 0; i < sheet.width; i++) {
      const x = i * width / sheet.width, l = Math.floor(x), r = (l + 1) % width;
      const a = lerp(u[offset + l], u[offset + r], x - l), b = lerp(u[below + l], u[below + r], x - l);
      const value = (lerp(a, b, y - row) - mean) * gain;
      const tone = .5 + .5 * Math.tanh(4.1 * value * Math.abs(value));
      const k = (j * sheet.width + i) * 4;
      for (let channel = 0; channel < 3; channel++) {
        const shift = (2 - channel) * 8;
        image.data[k + channel] = lerp((paper >> shift) & 255, (pigment >> shift) & 255, tone);
      }
      image.data[k + 3] = 255;
    }
  }
  p.putImageData(image, 0, 0);
  return sheet;
}

function sheet(c: Pen, pattern: HTMLCanvasElement, x: number, y: number, width: number, height: number) {
  c.drawImage(pattern, x, y, width, height);
  const paper = cached("pattern-grain", () => plate(828, 425, p => {
    const all = new Path2D();
    all.rect(0, 0, 828, 425);
    grain(p, all, .18);
  }));
  c.drawImage(paper, x, y, width, height);
  c.strokeStyle = C.inkSoft;
  c.lineWidth = 1.4;
  c.strokeRect(x, y, width, height);
}

function stripes(c: Pen, t: number, w: Times) {
  const tick = through(t, [w.blur, 0], [lerp(w.blur, w.one, .67), 8], [w.one, 1320],
    [w.another, 1770], [w.third, 1990], [w.apart, 2120], [w.temperament, 2200]);
  const open = ease(t, w.blur, .77);
  const u = clamp((t - w.temperament - .35) / 3.23);
  const wide = u * u * (3 - 2 * u);
  const field = wide < .85 ? pattern(tick) : undefined;
  faded(c, ease(t, w.temperament, .78), () => animal(c, t, wide, field));
  if (!field) return;
  faded(c, open * (1 - ease(t, w.temperament, .78)), () => {
    const h = lerp(72, 402, open);
    sheet(c, field, 74, 269 - h / 2, 812, h);
    const at = (col: number) => 74 + 812 * col / 60;
    // Pick out three successive ridges in this run, then measure centre to centre.
    for (const [col, start] of [[8, w.one], [20, w.another], [32, w.third]]) {
      faded(c, during(t, start + .16, w.apart + .25), () => {
        dot(c, at(col), 139, 10, C.paper);
        dot(c, at(col), 139, 6, C.ink);
      });
    }
    gap(c, at(8), at(20), 139, ease(t, w.apart));
  });
}

// One drop of ink seen from above. Diffusion broadens a patch as the square
// root of time. The same ink is now spread over a larger area.
function ink(c: Pen, t: number, w: Times) {
  c.drawImage(ground("water"), 0, 0, W, H);
  const elapsed = t - w.drop;
  const fall = ease(elapsed, 0, .48);
  const u = clamp((t - w.pale) / (w.here - w.pale));
  const diffusion = u * u * (2 - u);
  faded(c, ease(elapsed, 0, .32), () => {
    const pigment = cached("drop", () => plate(290, 290, p => {
      const rand = brushRandom(603);
      for (let i = 0; i < 75; i++) {
        const a = turn * rand(), d = 82 * rand();
        bloom(p, 145 + d * Math.cos(a), 145 + d * Math.sin(a), 22 + rand() * 31, 18 + rand() * 27, dark(), .11 + .31 * (1 - d / 82), i + 1);
      }
      bloom(p, 145, 145, 47, 46, C.ink, .86, 27);
    }));
    const radius = (64 + fall * 110) * Math.sqrt(1 + 4.8 * diffusion);
    // As the last fine eddies disperse the concentration approaches a Gaussian.
    faded(c, (1 - diffusion) / (1 + 4.8 * diffusion), () => c.drawImage(pigment, 480 - radius, 260 - radius, radius * 2, radius * 2));
    const spread = c.createRadialGradient(480, 260, 0, 480, 260, radius);
    for (let i = 0; i <= 12; i++) spread.addColorStop(i / 12, wash(dark(), Math.exp(-5 * (i / 12) ** 2)));
    faded(c, diffusion / (1 + 4.8 * diffusion), () => {
      c.fillStyle = spread;
      c.fillRect(0, 0, W, H);
    });
  });
  for (const lag of [0, .37]) {
    const a = clamp((elapsed - .24 - lag) / 1.7);
    const ripple = new Path2D();
    ripple.arc(480, 260, 43 + 302 * a, 0, turn);
    line(c, ripple, wash(C.membrane, .47 * Math.sin(Math.PI * a)), 2.2);
  }
}

function dial(c: Pen, rate: number) {
  c.save();
  c.translate(796, 284);
  const arc = new Path2D();
  arc.arc(0, 0, 96, Math.PI, turn);
  line(c, arc, C.ink, 2);
  for (let j = 0; j <= 15; j++) {
    const angle = Math.PI * (1 + j / 15), dx = Math.cos(angle), dy = Math.sin(angle);
    const length = j % 5 ? 89 : 82;
    line(c, `M${dx * 96} ${dy * 96}L${dx * length} ${dy * length}`, C.ink, 2);
  }
  const angle = Math.PI * (1 + (rate - 1) / 15);
  line(c, `M0 0L${74 * Math.cos(angle)} ${74 * Math.sin(angle)}`, amber(), 6);
  mark(c, 0, 0, 13, true);
  say(c, tr("第二样的扩散速度", "Speed of the second"), 0, -142, { size: 22, weight: 600 });
  say(c, "1×", -94, 28, { size: 24, weight: 600 });
  say(c, "16×", 86, 28, { size: 24, weight: 600 });
  say(c, Math.round(rate) + "×", 0, 75, { size: 44, weight: 700 });
  c.restore();
}

/** Carry the last stripes into the clock shot while the model resets. */
export function lastStripes(c: Pen, shift: number) {
  sheet(c, pattern(10600), lerp(74, 248, shift), lerp(68, 64, shift),
    lerp(812, 672, shift), lerp(402, 392, shift));
}

function comparison(c: Pen, t: number, w: Times) {
  const tick = through(t, [w.here, 1990], [w.watch, 2200], [w.slow, 2200], [w.same, 2800],
    // At 1× only the last weak contrasts remain. Cut from the first
    // uniform frame to equilibrium, past the damped oscillations.
    [w.hint, 2811], [w.flat, 2850], [w.grey, 4100], [w.again, 7800], [w.return, 7820],
    [w.makes, 10200], [w.outruns, 10400], [w.both, 10600]);
  const fade = ease(t, w.here, .75), clear = w.both + .48;
  const final = ease(t, clear, w.end - clear);
  faded(c, fade, () => {
    const field = pattern(t >= w.flat && t < w.grey ? 4100 : tick);
    sheet(c, field, lerp(51, 74, final), lerp(73, 68, final), lerp(597, 812, final), lerp(376, 402, final));
    faded(c, ease(t, w.fast) * (1 - ease(t, w.both, .48)), () => {
      dial(c, speed(tick));
      faded(c, ease(t, w.makes, .5), () => {
        const copy = ease(t, w.makes + .26, .88);
        mark(c, 796 - 21 * copy, 421, 16);
        mark(c, 796 + 21 * copy, 421, 16 * copy);
        const spread = ease(t, w.outruns, 1);
        for (const side of [-1, 1]) {
          mark(c, 796 + side * (42 + 58 * spread), 421, spread * 15, true);
        }
      });
    });
  });
}
