// A change of one letter, then a treatment that leaves that letter alone.
import { tr } from "../../i18n";
import { line, plate, type Pen } from "../../sims/illustration";
import { redBloodCell } from "../cells";
import type { Moments } from "../film";
import { C, cached, clamp, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { cutter } from "./cas9";
import { dna } from "../molecules";
import { passage, squeeze } from "../origami/race-art";
import { fork, glide, globin } from "../origami/sickle-art";
import { blocker, collect, dissolve, edit, fetal, gene, nucleusWash, reader, wrongLetter } from "./therapy-art";

const { cos, sin, PI } = Math;
const green = mix(C.ok, C.ink, .49);

function plan(m: Moments) {
  const q = (zh: string, en: string) => m("firsttherapy", zh, en);
  const a = (zh: string, en: string) => m("wakeup", zh, en);
  return {
    name: q("造血红蛋白", "DNA for hemoglobin"),
    mistake: q("写错了一个字母", "one letter is wrong"), single: q("这样的血红蛋白", "The faulty hemoglobin"),
    stick: q("会粘成", "sticks together"), rods: q("一根根长棍", "long rods"),
    push: q("把红细胞", "and pushes"), bent: q("撑成镰刀", "the shape of a sickle"),
    jam: q("堵住血管", "They block"), pain: q("疼得要命", "the pain"),
    year: q("二〇二三年", "In twenty"), treatment: q("第一种", "the first treatment"),
    scissors: q("这把剪刀", "these scissors"),
    choices: q("治的就是它", "and it was for this disease"), ask: q("它剪的这一刀", "What is the cut for"),
    answer: m("wakeup"), before: a("你出生以前", "Before you were born"),
    other: a("用的是另一种", "you used a different"), recipe: a("它的做法", "The recipe"),
    birth: a("出生以后", "after birth"), protein: a("来了一种蛋白质", "a protein comes along"),
    stand: a("像个路障", "stands in front"), barred: a("就再也没有人", "so nobody reads"),
    out: a("医生取出", "Doctors take out"), cut: a("剪坏", "cut a switch"),
    switch: a("一个开关", "a switch"), less: a("让它们少造", "so that they make less"),
    home: a("再把细胞", "and put the cells back"), remove: a("路障少了", "With fewer roadblocks"),
    again: a("小时候的那一种", "the baby kind"), mixed: a("有它掺在中间", "And with that mixed in"),
    faulty: a("坏的那种", "the faulty kind"), next: m("evenly"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const take = ease(t, p.out, .46);
  const snip = ease(t, p.cut, .42), put = ease(t, p.home, .48), back = ease(t, p.remove, .45);
  const mixIn = ease(t, p.mixed, .63);
  if (t < p.scissors + .7) illness(c, t, p);
  if (t >= p.year && t < p.answer + 1.67) question(c, t, p);
  if (t >= p.answer + 1.67 && take < 1) expression(c, t, p, false);
  if (take && snip < 1) dissolve(c, take, q => collect(q, t, clamp((t - p.out - .28) / (p.cut - p.out - .74)), false));
  if (snip && put < 1) dissolve(c, snip, q => {
    // Give the intact switch a moment in the clear, even in the
    // shorter English clause. Its two edges part before the count falls.
    const meet = Math.max(p.cut + 1.18, lerp(p.cut, p.less, .61));
    const less = Math.max(p.less, meet + .31);
    edit(q, t, glide(t, p.cut + .73, meet), clamp((t - meet) / 1.07),
      clamp(t - less), ease(t, p.switch, .4));
  });
  if (put && back < 1) dissolve(c, put, q => collect(q, t, 1 - clamp((t - p.home - .29) / (p.remove - p.home - .38)), true));
  if (back && mixIn < 1) dissolve(c, back, q => expression(q, t, p, true));
  if (mixIn) dissolve(c, mixIn, q => flowing(q, t, p));
}

function illness(c: Pen, t: number, p: Plan) {
  const jam = glide(t, p.jam, p.pain + .49);
  const zoom = lerp(2.91, 1, jam);
  const inside = glide(t, p.single, p.stick + .19);
  const begin = glide(t, p.name, p.name + 1.04);
  const spelling = ease(t, p.mistake, .53);
  const bend = glide(t, p.bent, p.jam);
  const bundle = glide(t, p.rods, p.push + .32);
  // Match the leading crescent to its own outline at the fork.
  if (jam) {
    if (t >= p.year) c.drawImage(ground(), 0, 0, 960, 540);
    c.save();
    c.translate(480 - 38 * jam + 216 * glide(t, p.year, p.year + 1.57), 270 - 21 * jam);
    c.scale(zoom, zoom);
    c.translate(-224 - 218 * jam, -249 + 5 * sin(PI * jam));
    fork(c, t, jam, ease(t, p.pain, .81), false);
    // Wedge more crescents against the first one, then back the round
    // cells up against them. Once the plug forms nothing passes it.
    const packed = ease(t, p.pain, Math.max(.54, p.year - p.pain));
    const push = 2 * sin(3 * t) * packed;
    faded(c, ease(jam, .16, .8), () => {
      redBloodCell(c, 334 - 182 * (1 - jam) + push, 252, 192, { t, sickle: 1, angle: 1.34 });
      redBloodCell(c, 430 - 297 * (1 - jam), 267, 176, { t, sickle: 1, angle: 1.73 });
      redBloodCell(c, 242 - 206 * (1 - jam) + push, 264, 147, { t, angle: -.61 });
      redBloodCell(c, 117 - 206 * (1 - jam) + push, 193, 157, { t, angle: -.16 });
      redBloodCell(c, 122 - 237 * (1 - packed) + push, 331, 167, { t, angle: -.34 });
    });
    c.restore();
  }
  if (jam === 1) return;
  faded(c, 1 - ease(jam, 0, .19), () => {
    if (inside < 1) nucleusWash(c);
    faded(c, inside, () => c.drawImage(ground("water"), 0, 0, 960, 540));
    const pitch = 85 - 22 * begin;
    const y = 263 - 129 * begin + 2.4 * sin(t * 1.42);
    faded(c, 1 - glide(inside, 0, .57), () => {
      wrongLetter(c, 480, y, pitch, spelling, true);
      ring(c, 480, y - .61 * pitch, .53 * pitch, .71 * pitch, ease(t, p.mistake + .3, .55));
      say(c, tr("血红蛋白", "Hemoglobin"), 285, 361, { align: "right", weight: 640, size: 32, alpha: begin });
      faded(c, begin, () => line(c, "M304 361H346L402 339", C.inkSoft, 1.6));
    });
    c.save();
    c.translate(480 - 38 * jam, 270 + 88 * (1 - inside) - 21 * jam);
    c.rotate(-.29 + .09 * (1 - inside) * sin(t) - .91 * jam + .15 * sin(PI * jam));
    const scale = 194 * zoom / 400;
    c.scale(scale, scale);
    redBloodCell(c, 0, 0, 400, { t, sickle: bend, alpha: inside });
    // Grow outwards from the clump. The incoming units attach to the
    // ends before the membrane changes shape.
    const joined = glide(t, p.stick, p.rods);
    const grow = glide(t, p.rods, p.bent);
    const arch = (x: number) => bend * (.0027 * x * x - 92);
    // Follow the two changing rims of redBloodCell so even the longest
    // strands stop at the membrane while the bundle pushes it out.
    const stiff = bend ** 1.56;
    c.beginPath();
    c.moveTo(-200 - 48 * bend, 92 * bend);
    c.bezierCurveTo(-200 + 24 * bend, -200 - 48 * bend, 192, -204 - 32 * bend, 200 + 48 * bend, 80 * bend);
    c.bezierCurveTo(200 - 40 * stiff, 192 - 288 * stiff + 36 * bend,
      -196 + 44 * stiff, 212 - 320 * stiff + 36 * bend, -200 - 48 * bend, 92 * bend);
    c.clip();
    faded(c, begin * (1 - glide(bend, .12, .81)), () => {
      for (const i of [0, -1, 1, -2, 2, -3, 3]) {
        const n = Math.abs(i);
        const attach = n < 2 ? joined : glide(grow, (n - 2) * .4, (n - 1) * .47);
        const loose = 1 - attach;
        const x = i * (54 + 6 * bend + (n <= 1 ? 35 * loose : -14 * loose));
        const dy = n === 1 ? 57 : -74;
        const y = i ? loose * (dy + 8 * sin(t + i)) : -19 * loose;
        const size = lerp(139, 54, inside);
        faded(c, !i ? 1 : n === 1 ? inside : joined, () =>
          globin(c, x, y + arch(x), size, loose * (.59 * i + .05 * cos(t)),
            { release: inside, open: inside, spot: spelling }));
      }
    });
    faded(c, bundle, () => {
      // Each rod follows the same arch all the way through the bend.
      // The cell and its contents leave the close-up together.
      const half = 86 + 96 * grow + 37 * bend;
      const rise = arch(half) - arch(0);
      for (let i = -3; i <= 3; i++) {
        const y = 4.6 * i + arch(0);
        const rod = `M${-half} ${y + rise}Q0 ${y - rise} ${half} ${y + rise}`;
        line(c, rod, wash(C.machine, .84), 4.6);
        line(c, rod, wash(i % 2 ? C.ink : C.paper, .58), 1.15);
      }
    });
    c.restore();
  });
}

function helix(c: Pen, t: number, x: number, y: number, w: number, scale = 1) {
  c.save();
  c.translate(x, y);
  c.beginPath();
  c.rect(-w / 2, -54, w, 108);
  c.clip();
  c.scale(scale, scale);
  dna(c, [[-573, 0], [573, 0]], { seq: "GATCTGCAGATAGC".repeat(7), twist: 1, t });
  c.restore();
}

// The stage moves the entire picture left as the options open.
// Each possibility has the same allotment of space and none is singled out.
function question(c: Pen, t: number, p: Plan) {
  const page = ease(t, p.scissors, .7);
  if (page < 1) {
    const left = cached("margin", () => plate(636, 540, q => {
      q.drawImage(ground(), 0, 0, 960, 540);
      const fade = q.createLinearGradient(360, 0, 636, 0);
      fade.addColorStop(0, C.paper);
      fade.addColorStop(1, wash(C.paper, 0));
      q.globalCompositeOperation = "destination-in";
      q.fillStyle = fade;
      q.fillRect(0, 0, 636, 540);
    }));
    faded(c, glide(t, p.year, p.year + .61), () => c.drawImage(left, 0, 0, 636, 540));
  }
  faded(c, page, () => c.drawImage(ground(), 0, 0, 960, 540));
  const gather = glide(t, p.choices, p.ask);
  const age = t - p.answer;
  const leave = ease(age, .07, .62);
  const expand = glide(age, .17, 1.67);
  const front = 1 - gather;
  const wiggle = 4 * sin(t * 1.38);
  const x = 477 + 180 * front;
  say(c, "2023", 257, 212, { size: 86, weight: 700, alpha: ease(t, p.year) * front });
  say(c, tr("镰状细胞病", "Sickle cell disease"), 257, 305, {
    size: 32, weight: 630, color: mix(C.selfish, C.ink, .37), alpha: ease(t, p.treatment) * front,
  });
  faded(c, ease(t, p.scissors) * (1 - leave), () =>
    cutter(c, x, 156 + 91 * front + wiggle - 38 * leave, 303 + 54 * front));
  const y = 355;
  faded(c, gather * (1 - leave), () => {
    wrongLetter(c, 321, y, 24, 1, false);
    ring(c, 321, y - 16, 14, 18, 1);
    redBloodCell(c, 617, y + 14, 113, { t, sickle: 1, angle: -.38 + .043 * sin(t) });
  });
  faded(c, gather, () => {
    const cy = lerp(y, 256, expand), cx = lerp(469, 480, expand);
    helix(c, t, cx, cy, 140 + 1006 * expand, .56 + .44 * expand);
    gene(c, cx, cy, 108 + 379 * expand, ease(age, .48, .93));
    say(c, tr("基因", "Gene"), 480, 405, { size: 31, weight: 630, alpha: ease(age, .84, .72) });
  });
}

// Follow the entrance of the gene. The reader can run to the right
// and make a copy only while that entrance is clear.
function expression(c: Pen, t: number, p: Plan, returning: boolean) {
  const change = glide(t, p.answer + 1.67, p.before + 1.74);
  const rise = returning ? glide(t, p.remove + .44, p.again + .52) : 0;
  const fall = glide(t, p.protein, p.stand + .71);
  const covered = glide(fall, .76, 1) * (1 - rise);
  const active = 1 - covered;
  const x = 480 - 94 * change, y = 256 + 34 * change;
  c.drawImage(ground(), 0, 0, 960, 540);
  faded(c, change, () => nucleusWash(c));
  helix(c, t, 480, y, 1146);
  // The DNA recedes behind the proteins. They float free of it.
  faded(c, change * active, () => {
    const veil = cached("far-side", () => plate(470, 108, q => {
      q.translate(-490, -215);
      nucleusWash(q);
      const fade = q.createLinearGradient(490, 0, 609, 0);
      fade.addColorStop(0, wash(C.paper, 0));
      fade.addColorStop(1, C.paper);
      q.globalCompositeOperation = "destination-in";
      q.fillStyle = fade;
      q.fillRect(490, 215, 470, 108);
    }));
    c.drawImage(veil, 490, 215, 470, 108);
  });
  gene(c, x, y, 487 - 78 * change, active);
  say(c, tr("基因", "Gene"), x, 405 + 42 * change, { size: 31, weight: 630 });
  const before = during(t, p.before, p.birth, .6);
  const after = during(t, p.birth, p.out, .6);
  say(c, tr("出生前", "Before birth"), 480, 72, { size: 38, weight: 680, alpha: before });
  say(c, tr("出生后", "After birth"), 480, 72, { size: 38, weight: 680, alpha: after });
  const products = returning ? glide(t, lerp(p.again, p.mixed, .34), lerp(p.again, p.mixed, .9)) : glide(t, p.other, p.other + 1.18) * (1 - covered);
  for (const [i, [a, b, s]] of [[707, 280, 170], [846, 164, 106], [876, 330, 97]].entries()) {
    const u = clamp(1.24 * products - .12 * i);
    faded(c, u, () => fetal(c, a - (1 - u) * 75 + 6 * sin(t + i), b + 6 * cos(t - i),
      s * (.6 + .4 * u), .37 * i - .21 + .11 * sin(t + i)));
  }
  say(c, tr("胎儿型血红蛋白", "Fetal hemoglobin"), 756, 432, { size: 30, color: green, weight: 650, alpha: products });
  const read = returning ? glide(t, p.again, lerp(p.again, p.mixed, .75)) : glide(t, p.recipe, p.birth);
  // Keep the letters in reading order, clear of the reader and the barrier.
  const seq = "ATG GGT CAT TTC ACA GAG GAG";
  say(c, seq, x, 383 + 23 * change, { size: 24, weight: 660, alpha: change, color: mix(C.ink, green, active) });
  const trace = Math.min(1, sin(PI * read) * 3);
  const left = x - 169, right = x + 100;
  faded(c, trace, () => reader(c, lerp(left, right, read), y, 149, t, read));
  const reach = returning ? 0 : during(t, p.barred, p.out + .1, .72);
  faded(c, reach, () => reader(c, 58 + 48 * reach + 4 * sin(3 * t), y, 123, t, 0));
  const lock = fall * (1 - rise);
  faded(c, glide(lock, .01, .51), () => blocker(c, x - 153 + 80 * (1 - lock), y - 198 * (1 - lock), 169));
  faded(c, ease(t, p.stand + .14) * (1 - rise), () => {
    line(c, "M308 206L354 171H384", C.inkSoft, 1.8);
    say(c, tr("路障", "Roadblock"), 392, 168, {
      size: 30, weight: 660, color: mix(C.selfish, C.ink, .37), align: "left",
    });
  });
}

// Return to the molecular scale of the first cell, with the two kinds
// interspersed. The cell can still fold and recover its dimple downstream.
function flowing(c: Pen, t: number, p: Plan) {
  const travel = glide(t, p.faulty, p.next - 1.52);
  const x = -625 + 1250 * travel;
  const fold = squeeze(x);
  const zoom = 1.45 - .44 * sin(PI * travel);
  passage(c, t, q => {
    redBloodCell(q, 0, 0, 400, { t, squeeze: fold });
    const k = glide(t, p.mixed, p.faulty + .27);
    for (const [i, [a, b, slot]] of [[-115, 22, -2], [-47, -75, -1], [37, 77, 1], [118, -32, 2], [0, -4, 0]].entries()) {
      const x = lerp(a, slot * 91, fold);
      const offset = Math.abs(slot) === 2 ? 5 : 16;
      const y = lerp(b, Math.sign(b) * offset, fold) + 5 * sin(t + i);
      const s = lerp(77, 65, fold);
      const angle = i * .8 + .14 * sin(t);
      if (!slot) fetal(q, x + 4 * sin(t), y, s + 6, angle);
      else faded(q, k, () => globin(q, x + 4 * cos(t + i), y, s, angle, { release: 1, open: 1 }));
    }
  }, x, 425 + 110 * travel, zoom);
}
