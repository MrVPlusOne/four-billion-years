// How fast the number of turns grows, and the startlingly short time
// the real chain spends finding its fold.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, W, H, cached, clamp, during, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import { chain, protein } from "../molecules";
import { asleep, eye, full, view } from "./plates";
import { watch } from "./poses-art";
import { glide } from "./sickle-art";

type Point = [number, number];
const blue = mix(C.membrane, C.ink, .3);
const red = mix(C.selfish, C.ink, .1);
const rad = Math.PI / 180;
const bold = { size: 40, weight: 700, halo: false };
const model = "SYFASTAQFSVA";
const cage = "NLYIQWLKDGGPSSGRPPPS";

// Each angle sets the direction of one link. A link never shortens,
// even when a whole run turns back on itself.
function links(angles: number[], pitch: number, x = 0, y = 0) {
  const points: Point[] = [[x, y]];
  for (const a of angles) {
    x += pitch * Math.cos(a);
    y += pitch * Math.sin(a);
    points.push([x, y]);
  }
  return points;
}

function centred(points: Point[], x: number, y: number) {
  const mid = (v: number[]) => (Math.min(...v) + Math.max(...v)) / 2;
  const dx = x - mid(points.map(p => p[0])), dy = y - mid(points.map(p => p[1]));
  return points.map(([u, v]): Point => [u + dx, v + dy]);
}

function hinge(c: Pen, t: number, m: Moments, choices: number) {
  const name = m("joints", "蛋白质", "protein"), bead = m("joints", "氨基酸", "amino acids");
  const joint = m("joints", "珠子和珠子之间", "Between the beads"), turn = m("joints", "能转的", "it can turn");
  const close = ease(t, joint, 1.85), room = ease(t, choices - 1.68, 1.68);
  const pitch = lerp(108, 131, close) - 51 * room;
  const x = lerp(541, 400, close) + 65 * room, y = lerp(183, 256, close);
  const start = through(t, [turn, 0], [turn + 1.05, .69], [choices, -56 * rad], [choices + .52, 0]);
  const arm = (angle: number) => {
    const at = (i: number) => (1 - close) * .88 * Math.sin((i + .3) * .8) + .05 * Math.sin(1.3 * t + i);
    const left = links([0, 1, 2, 3, 4, 5].map(i => Math.PI + at(-i - 1)), pitch, x, y);
    const right = links([0, 1, 2].map(i => at(i) + angle), pitch, x, y);
    return left.reverse().concat(right.slice(1));
  };
  const r = pitch * .43, pts = arm(start);
  const fan = ease(t, choices, .52);
  if (fan > 0) {
    for (const sign of [-1, 1]) {
      const ghost = arm(lerp(start, sign * 56 * rad, fan));
      chain(c, ghost.slice(6), r, { seq: model.slice(6), alpha: .64 * fan });
    }
  }
  chain(c, pts, r, { seq: model });
  say(c, tr("蛋白质", "Protein"), 481, 422, { ...bold, alpha: during(t, name, turn) });
  faded(c, during(t, bead, turn), () => {
    const [u, v] = pts[6];
    line(c, `M${u} ${v - r - 4}v-37l29 -16`, blue, 1.9);
    say(c, tr("氨基酸", "Amino acid"), u + 42, v - r - 60, { ...bold, color: blue, size: 29, align: "left" });
  });
  faded(c, during(t, turn - .27, turn + 2.6), () => ring(c, x, y, r + 11, r + 11, ease(t, joint, .63)));
  faded(c, ease(t, turn, .49), () => {
    const a = new Path2D();
    a.arc(x, y, pitch * 1.51, -56 * rad, 56 * rad);
    c.setLineDash([5, 8]);
    line(c, a, red, 3.4);
  });
  say(c, tr("3 种转法", "3 ways"), 257, 79, { ...bold, alpha: ease(t, m("joints", "三种转法", "three ways"), .38) });
}

// The first joint chooses a row, the second a group and the third a
// neighbour in that group. Keep all twenty-seven outlines separate.
function fan(c: Pen, k: number) {
  for (let i = 0; i < 27; i++) {
    const [a, b, d] = [9, 3, 1].map(n => Math.floor(i / n) % 3 - 1);
    const pose = links([0, a, a + b, a + b + d].map(j => j * 56 * rad), 17.2 * k);
    const x = lerp(610, 480 + b * 289 + d * 88, k), y = 286 + a * 124;
    chain(c, centred(pose, x, y), 8.35 * k, { seq: model, alpha: k });
  }
}

// Sample ten or a hundred turns from the same three settings. Skip a
// collision, or begin again if the free end has boxed itself in.
function pose(rand: () => number, joints: number) {
  const path: Point[] = [[0, 0], [1, 0]];
  let a = 0;
  while (path.length < joints + 2) {
    const [x, y] = path[path.length - 1];
    const turns = [-1, 0, 1].map(i => a + i * 56 * rad).filter(b =>
      path.every(([u, v]) => Math.hypot(x + Math.cos(b) - u, y + Math.sin(b) - v) > .96));
    if (!turns.length) {
      path.length = 2;
      a = 0;
      continue;
    }
    a = turns[Math.floor(rand() * turns.length)];
    path.push([x + Math.cos(a), y + Math.sin(a)]);
  }
  return path;
}

function poses(long: boolean) {
  return cached(long ? "hundred" : "ten", () => plate(W, H, p => {
    const rand = brushRandom(9197);
    const [dx, dy, top] = long ? [154, 115, 200] : [80, 47, 145];
    for (let y = top, j = 0; y < H + dy / 2; y += dy, j++) for (let x = j % 2 * dx / 2; x <= W + dx / 2; x += dx) {
      const path = centred(pose(rand, long ? 100 : 10), 0, 0);
      const reach = (axis: number) => Math.max(...path.map(pt => Math.abs(pt[axis]))) + .5;
      const pitch = Math.min(long ? 6 : 6.4, .47 * dx / reach(0), .46 * dy / reach(1));
      chain(p, path.map(([u, v]): Point => [x + u * pitch, y + v * pitch]), pitch * .52, { seq: model.repeat(9) });
    }
  }));
}

function wall(c: Pen, t: number, alpha: number, long = false) {
  faded(c, alpha, () => c.drawImage(poses(long), 0, 2 * Math.sin(t), W, H));
}

function count(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("joints", zh, en);
  const choices = at("只有三种转法", "can only turn");
  // Spoken pauses are short. Finish reading a result before its successor
  // takes the same space on the page.
  const three = Math.max(at("三个关节", "Three joints"), choices + 2.02);
  const first = at("二十七", "twenty-seven"), ten = Math.max(at("十个关节", "Ten joints"), first + 1.86);
  const many = at("将近六万", "nearly sixty"), hundred = Math.max(at("一百个呢", "A hundred joints?"), many + 1.86);
  const five = at("五后面", "five with"), zeros = at("四十七", "forty-seven");
  const trials = at("就算一秒钟", "Try a trillion"), birth = at("从宇宙", "from the birth");
  const today = at("今天", "today"), tiny = at("也只试完", "barely started");
  const sample = ease(t, ten, .8), age = ease(t, trials, .9);
  faded(c, 1 - ease(t, three, .42), () => hinge(c, t, m, choices));
  if (t > three) faded(c, 1 - sample, () => fan(c, ease(t, three, .69)));
  const long = ease(t, hundred, .71);
  wall(c, t, sample * .89 * (1 - long));
  wall(c, t, long * (.87 - .8 * age), true);
  for (const [n, from, to] of [[3, three, ten], [10, ten, hundred]]) {
    say(c, tr(`${n} 个关节`, `${n} joints`), 238, 68, { ...bold, size: 34, alpha: during(t, from + .12, to + .31, .32) });
  }
  say(c, "3 × 3 × 3 = 27", 623, 68, { ...bold, size: 48, color: blue, alpha: during(t, first, ten + .31, .32) });
  say(c, "3 × 3 × … × 3 = 59,049", 623, 68, { ...bold, size: 42, color: blue, alpha: during(t, many, hundred + .31, .32) });
  say(c, tr("100 个关节", "100 joints"), 480, 51, { ...bold, size: 32, alpha: ease(t, hundred + .29, .34) });

  // Draw back as the zeros arrive. Three to the hundredth is about 5.154 × 10⁴⁷.
  if (t < five) return;
  const digits = "5" + "0".repeat(47);
  const groups = (n: number) => "≈ " + digits.slice(0, n).replace(/(\d{3})(?=\d)/g, "$1 ");
  const wide = say(c, groups(48), 480, 100, { ...bold, size: 25, alpha: 0 });
  const k = clamp((t - zeros) / 1.08);
  const size = lerp(44, 25 * 842 / wide, k);
  say(c, groups(1 + Math.floor(47 * k)), 59, 104, { ...bold, color: blue, align: "left", size, alpha: ease(t, five) });
  if (age <= 0) return;
  faded(c, age, () => {
    const elapsed = ease(t, birth, today - birth + .37);
    watch(c, 236, 282, .85, elapsed);
    faded(c, ease(t, birth, .47), () => watch(c, 236, 282, .85, elapsed, true));
    say(c, tr("每秒试 1 万亿种", "1 trillion poses per second"), 649, 223, { ...bold, size: 30 });
    const bar = new Path2D();
    bar.roundRect(428, 273, 445, 25, 4);
    c.fillStyle = wash(C.machine, .13);
    c.fill(bar);
    line(c, bar, C.inkSoft, 2);
    // Even after 13.8 billion years the fraction is far below a pixel.
    // Mark the starting edge with the finest visible stroke.
    line(c, `M428 274v${23 * elapsed}`, red, 3);
    faded(c, ease(t, tiny), () => {
      line(c, "M428 307v29l33 20", red, 2);
      say(c, tr("试过的", "Tried"), 473, 359, { ...bold, color: red, size: 28, align: "left" });
    });
  });
}

const trial = pose(brushRandom(7), 100);

// All the time there has been, under the whole sky, and how little of it is enough to try.
function ages(c: Pen, t: number, m: Moments, year: number) {
  const today = m("joints", "今天", "today"), tiny = m("joints", "也只试完", "barely started");
  const age = t - year;
  c.drawImage(ground("night"), 0, 0, W, H);
  const stars = cached("milky-way", () => plate(1130, 690, p => {
    p.translate(613, 355);
    p.rotate(-.63);
    bloom(p, 90, 0, 620, 158, C.membrane, .49, 17);
    bloom(p, -173, 57, 427, 102, C.machine, .62, 63);
    bloom(p, -50, 25, 451, 39, C.paper, .24, 16);
    bloom(p, -96, 62, 253, 24, C.energy, .19, 21);
    bloom(p, 27, 13, 386, 18, C.ink, .56, 51);
    bloom(p, -147, -25, 118, 45, C.membrane, .38, 36);
    bloom(p, 53, 44, 78, 39, C.ink, .48, 21);
    const sky = new Path2D();
    sky.rect(-800, -800, 1600, 1600);
    grain(p, sky, .34);
    const rand = brushRandom(172);
    for (let i = 0; i < 2600; i++) {
      const x = 1390 * (rand() - .5), y = (rand() - .5) * (i % 2 ? 1420 : 234 * rand());
      dot(p, x, y, .42 + 1.84 * rand() ** 7, wash(i % 6 ? C.card : C.energy, .28 + rand() * .7));
    }
  }));
  const drift = clamp(age / (m("stopwatch") - year));
  c.drawImage(stars, -154 + drift * 145, -12 - drift * 119, 1130, 690);
  const line_ = 470, along = ease(t, year + .3, Math.max(.8, today - year));
  line(c, `M86 ${line_}H${lerp(86, 874, along)}`, wash(C.paper, .7), 3);
  say(c, tr("宇宙诞生", "The universe begins"), 86, line_ - 30, { ...bold, size: 24, color: C.paper, align: "left", alpha: ease(t, year + .2) });
  say(c, tr("今天", "Today"), 874, line_ - 30, { ...bold, size: 24, color: C.paper, align: "right", alpha: ease(t, today) });
  faded(c, ease(t, tiny), () => {
    dot(c, 86, line_, 15, wash(C.energy, .3));
    dot(c, 86, line_, 4.5, C.energy);
    say(c, tr("试过的", "Tried"), 86, line_ + 32, { ...bold, size: 24, color: C.energy, align: "left" });
  });

  // A member of the hundred-joint family above. These turns at successive
  // hinges leave room for the moving end through the whole swing.
  const path = trial.slice();
  const turns = [[59, -1], [62, 1], [66, -1], [69, 1], [36, 1], [42, -1], [29, -1], [73, -1]];
  for (const [j, [pivot, step]] of turns.entries()) {
    const side = pivot < 50 ? -1 : 1;
    const angle = side * step * 56 * rad * ease(drift * turns.length, j, .84);
    const [x, y] = path[pivot];
    for (let i = pivot + side; i >= 0 && i < path.length; i += side) {
      const dx = path[i][0] - x, dy = path[i][1] - y;
      path[i] = [x + dx * Math.cos(angle) - dy * Math.sin(angle), y + dy * Math.cos(angle) + dx * Math.sin(angle)];
    }
  }
  const points = centred(path.map(([x, y]) => [x * 17, y * 17]), 500, 214);
  const cord = new Path2D();
  for (const point of points) cord.lineTo(...point);
  line(c, cord, mix(C.machine, C.paper, .74), 8.4);
  chain(c, points, 9.8, { seq: model.repeat(9) });
}

// A flat schematic of Trp-cage, with the sixth bead (tryptophan) in the core.
function short(c: Pen, x: number, y: number, pitch: number, fold: number, t: number, still = 0) {
  const stops = [0,0,0,1,3,3,3,3,1,0,0,0,0,2,3,3,3,1,0];
  const angles = stops.map((a, i) => lerp(.48 * Math.cos(i * .6 + t * .45) * (1 - still), a * Math.PI / 3 + .034 * Math.sin(i * 5), fold)
    - .68 * Math.sin(Math.PI * fold) - .26 * fold);
  chain(c, centred(links(angles, pitch), x, y), pitch * .51, { seq: cage });
}

// Same pocket and sequence as protein() in molecules.ts. Keep a continuous
// bearing around the outside so bonds on either side of π turn together.
const pocket: Point[] = [
  [-39,-8], [-43,-20], [-37,-31], [-25,-33], [-15,-26], [-14,-13], [-11,0], [0,6],
  [12,0], [15,-13], [15,-26], [25,-34], [37,-30], [42,-18], [39,-5], [43,6],
  [39,18], [28,24], [18,32], [5,35], [-8,32], [-21,35], [-32,28], [-40,18],
  [-43,5], [-31,0], [-30,-13], [-26,-23], [-23,-9], [-19,6], [-28,15], [-16,20],
  [-4,22], [8,19], [20,16], [29,6], [26,-6], [28,-19],
];
const sequence = "SRGETFADYSNCKTGQNDPKSTCHRLIMAVFWLIVMFA";

function folding(c: Pen, x: number, y: number, size: number, k: number, t: number) {
  const points: Point[] = [[0, 0]];
  let angle = 0;
  const tuck = 4 * k * (1 - k);
  for (let i = 0; i < pocket.length - 1; i++) {
    const dx = pocket[i + 1][0] - pocket[i][0], dy = pocket[i + 1][1] - pocket[i][1];
    const turn = Math.atan2(dy, dx) - angle;
    angle += Math.atan2(Math.sin(turn), Math.cos(turn));
    // The inner arm curls in before the outside closes around it.
    const lead = i < 26 ? 0 : i < 30 ? 1.2 : .9;
    const loose = .5 * Math.cos(.55 * (i + 1) - t) * (1 - ease(k, 0, .4));
    const a = loose + k * angle + tuck * (lead - 1);
    const d = Math.hypot(dx, dy) * size / 100;
    points.push([points[i][0] + d * Math.cos(a), points[i][1] + d * Math.sin(a)]);
  }
  const row = centred(points, x, y), r = .0715 * size;
  c.save();
  c.translate(x, y); c.rotate(.019 * Math.sin(t * 1.32)); c.translate(-x, -y);
  chain(c, row.slice(0, 26), r, { seq: sequence });
  chain(c, row.slice(25), r, { seq: sequence.slice(25) });
  c.restore();
}

function stopwatch(c: Pen, t: number, m: Moments, reveal: number, compare: number) {
  const begin = m("stopwatch"), little = m("stopwatch", "有人拿", "Researchers took");
  const twenty = m("stopwatch", "二十颗", "twenty beads"), timed = m("stopwatch", "给它掐了表", "timed it");
  const take = ease(t, little, .72), focus = ease(t, timed, .89), done = ease(t, reveal, .57);
  const start = glide(t, begin, Math.max(begin + 1.1, little - .43));
  faded(c, 1 - take, () => {
    const size = lerp(179, 384, start ** 2.6);
    folding(c, 480, 266, size, start, t);
    protein(c, 480, 266, size, { t, alpha: .08 * ease(start, .75, .25) });
  });
  const moving = ease(t, compare, .75);
  faded(c, focus * (1 - moving), () => {
    const x = lerp(480, 256, done), y = lerp(211, 259, done);
    const scale = lerp(.96, 1.18, done);
    watch(c, x, y, scale, 0);
    say(c, "0", x, y + 50, { ...bold, size: 48, alpha: 1 - ease(done, 0, .6) });
    say(c, "0.000004 s", x, y + 52, { ...bold, size: 36, color: red, alpha: ease(done, .6, .4) });
  });
  say(c, tr("20 颗", "20 beads"), 480, 392, { ...bold, size: 34, alpha: during(t, twenty, timed + .2) });
  faded(c, take, () => {
    const pitch = lerp(lerp(44, 20.5, focus), lerp(54, 43, moving), done ** 4);
    // Stay under the dial until the ends are tucked in and clear of its rim.
    const y = lerp(lerp(246, 417, focus), lerp(259, 223, moving), done ** 4);
    short(c, lerp(480, lerp(683, 719, moving), done), y, pitch, done, t, focus);
  });
}

function blink(c: Pen, t: number, m: Moments) {
  const cue = (zh: string, en: string) => m("blink", zh, en);
  const reveal = cue("百万分之四", "four millionths");
  const compare = Math.max(reveal + 2.07, cue("你眨一下眼", "In the time"));
  const longer = cue("长一些", "Longer chains"), seconds = cue("有的要几秒", "can take seconds");
  const more = cue("有的更久", "some of them more"), contrast = cue("一种一种试过去", "next to trying");
  const reject = cue("它肯定没有", "So it can't"), ask = cue("那它靠的", "What is it doing");
  const open = compare + .75, end = Math.max(open + 1.8, longer - .55);
  if (t < open) stopwatch(c, t, m, reveal, compare);
  const leave = end + 1.5;
  // Behind the eye comes the next thought, on paper again.
  const eyeOn = during(t, compare + .1, leave + .65, .65);
  if (t < longer) return lid(c, t, clamp((t - open) / (end - open)), eyeOn);
  const next = ease(t, contrast, .88), no = ease(t, reject, .84);
  wall(c, t, next * (.86 - no * .71));
  faded(c, (1 - next) * ease(t, leave, .52), () => {
    watch(c, 228, 252, 1, Math.max(0, t - seconds) / 60);
    say(c, tr("几秒", "Seconds"), 228, 292, { ...bold, size: 29, alpha: ease(t, seconds, .38) });
    say(c, tr("甚至更久", "or longer"), 228, 327, { ...bold, size: 24, alpha: ease(t, more, .43) });
  });
  const k = glide(t, leave + .05, contrast + .29);
  if (next > 0) faded(c, next, () => {
    c.drawImage(cached("quiet", () => plate(W, H, p => {
      bloom(p, 480, 268, 272, 214, C.paper, 1, 9);
      bloom(p, 488, 257, 228, 216, C.paper, 1, 24);
    })), 0, 0, W, H);
  });
  faded(c, ease(t, leave, .56), () => {
    const width = lerp(99, 331, k ** 4) + 66 * no;
    folding(c, lerp(654, 480, next), lerp(258, 282, next), width, k, t);
  });
  say(c, "?", 480, 62, { ...bold, size: 62, color: blue, alpha: ease(t, ask) });
  lid(c, t, 1, eyeOn);
}

/** One blink, a fifth of a second long, slowed down. At four microseconds a fold, all the folds are counted on the same clock. */
function lid(c: Pen, t: number, u: number, k: number) {
  if (k <= 0) return;
  const shut = through(u, [0, 0], [.36, 1], [.5, 1], [.92, 0]);
  faded(c, k, () => view(c, 480, 270, 1.02 + .03 * u, () => {
    full(c, eye);
    if (shut <= 0) return;
    // The upper lid slides down over the eye with its edge and its lashes in front.
    const low = lerp(118, 372, shut), at = (u: number): Point => [44 + 392 * u, (1 - u) ** 2 * 309 + 2 * u * (1 - u) * low + u * u * 262];
    faded(c, ease(shut, .02, .1), () => {
      const above = new Path2D("M-10 -10H700V262H436"), edge = new Path2D();
      for (let i = 40; i >= 0; i--) above.lineTo(...at(i / 40));
      for (let i = 0; i <= 40; i++) edge.lineTo(...at(i / 40));
      above.lineTo(-10, 309);
      c.save();
      c.clip(above);
      full(c, asleep);
      c.restore();
      faded(c, 1 - ease(shut, .9, .1), () => {
        line(c, edge, "#4a3324", 3.4);
        for (let i = 3; i < 46; i++) {
          const u = i / 48, [x, y] = at(u), long = 17 + 9 * Math.sin(Math.PI * u) + 3 * Math.sin(9 * i);
          line(c, `M${x} ${y}q${16 * (u - .4)} ${.55 * long} ${46 * (u - .42)} ${long * (.55 + .5 * shut)}`, wash("#2f241d", .85), 1.3);
        }
      });
      faded(c, ease(shut, .9, .1), () => full(c, asleep));
    });
  }));
  faded(c, k * ease(u, 0, .04), () => {
    const beat = .5 + .5 * Math.cos(u * 6 * Math.PI);
    short(c, 705, 218, 17 + 26 * beat ** 4, beat, t);
    const n = Math.round(50000 * u).toLocaleString("en-US");
    say(c, tr(`${n} 次`, `${n} folds`), 705, 396, { ...bold, size: 50, color: red });
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  c.drawImage(ground(), 0, 0, W, H);
  c.lineJoin = c.lineCap = "round";
  const start = m("stopwatch"), k = ease(t, start, .68);
  const year = m("joints", "从宇宙", "from the birth");
  const night = ease(t, year, .83);
  if (night < 1) count(c, t, m);
  if (k < 1) faded(c, night, () => ages(c, t, m, year));
  if (k < 1) faded(c, k, () => c.drawImage(ground(), 0, 0, W, H));
  faded(c, k, () => blink(c, t, m));
}
