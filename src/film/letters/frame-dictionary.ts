// Read each small square as one word above its bead. At a distance the type
// drops away, leaving a distinctive mosaic with three square full stops.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { hostSurface } from "../../sims/symbiosis-art";
import type { Moments } from "../film";
import { C, W, H, cached, drawn, ease, faded, lerp, mix, say, wash } from "../kit";
import { aminoAcid } from "../molecules";
import { life } from "./frame-life";

// Standard genetic code (NCBI table 1), UCAG at each position, last fastest.
const acids = "FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG";
const bases = "UCAG";
const words = [...acids].map((acid, i) => ({
  acid, word: bases[i >> 4] + bases[(i >> 2) % 4] + bases[i % 4], row: i >> 3, col: i % 8,
}));
const dark = mix(C.membrane, C.ink, .48), red = mix(C.selfish, C.ink, .16);
const negative = mix(C.selfish, C.machine, .22), positive = mix(C.membrane, C.machine, .24);
const shade = (a: string) => {
  if ("DE".includes(a)) return negative;
  if ("KR".includes(a)) return positive;
  if ("AVILMFW".includes(a)) return C.oil;
  if (a === "*") return C.ink;
  return "STNQY".includes(a) ? C.membrane : C.machine;
};

function bead(c: Pen, a: string, x: number, y: number, r: number) {
  if (a === "*") {
    c.fillStyle = C.ink; c.fillRect(x - r * .85, y - r * .85, r * 1.7, r * 1.7);
    return;
  }
  aminoAcid(c, x, y, r * (a === "G" ? .72 : 1), { kind: a });
}

const chartX = 72, chartY = 38, dx = 62, dy = 54;
function table(c: Pen, t: number, start: number, done: number, gaa: number, ggc: number, stop: number) {
  for (const { word, row, col, acid } of words) {
    const x = chartX + (col + .5) * dx, y = chartY + (row + .5) * dy;
    const fillAt = lerp(start, done - .5, (row + col * .52) / 10.64);
    const active = word === "GAA" ? gaa : word === "GGC" ? ggc : acid === "*" ? stop : 0;
    const ink = acid === "*" ? red : dark;
    const p = new Path2D();
    p.roundRect(x - dx / 2 + 1.5, y - dy / 2 + 1.5, dx - 3, dy - 3, 6);
    const k = ease(t, fillAt, .47);
    fill(c, p, mix(mix(C.paper, shade(acid), k * .17), ink, active));
    line(c, p, mix(C.line, ink, .14 + .84 * active), 1.1 + active);
    faded(c, k, () => {
      say(c, word, x, y - 9, { size: 22, weight: 650, halo: false, color: mix(C.ink, C.card, active) });
      if (active) dot(c, x, y + 12, 10.2, wash(C.paper, active));
      bead(c, acid, x, y + 12, 9);
    });
  }
}

function mosaic(c: Pen, x: number, y: number, side: number, lit = 0, changed = 0) {
  const small = cached("code", () => plate(128, 128, p => {
    const page = new Path2D();
    page.roundRect(2, 2, 124, 124, 10);
    fill(p, page, C.paper);
    line(p, page, dark, 3);
    for (const { row, col, acid } of words) {
      const x = 13.5 + col * 14.4, y = 13.5 + row * 14.4;
      if (acid === "*") {
        p.fillStyle = C.ink;
        p.fillRect(x - 6, y - 6, 12, 12);
      } else dot(p, x, y, acid === "G" ? 3.6 : 5.4, shade(acid));
    }
  }));
  faded(c, lit, () => {
    const p = new Path2D();
    p.roundRect(x - side * .54, y - side * .54, side * 1.08, side * 1.08, side * .1);
    line(c, p, C.energy, side * .042);
  });
  c.drawImage(small, x - side / 2, y - side / 2, side, side);
  // GAA occupies the third square of the last row, even at this scale.
  faded(c, changed, () => dot(c, x - side * .17, y + side * .393, side * .055, positive));
}

function entry(c: Pen, word: string, y: number, k: number, reveal: number) {
  const a = words.find(entry => entry.word === word)!.acid;
  const ink = a === "*" ? red : dark;
  faded(c, k, () => {
    say(c, word, 673, y, { size: 45, weight: 700, halo: false, color: ink });
    drawn(c, `M742 ${y}h60m-12 -9l12 9l-12 9`, 96, reveal, ink, 2.8);
    faded(c, reveal, () => bead(c, a, 861, y, a === "*" ? 23 : 48));
  });
}

function lookup(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("dictionary", zh, en);
  const sixty = at("六十四个词", "all sixty-four words"), one = at("GAA", "G A A"), two = at("GGC", "G G C");
  const stop = at("还有三个词", "And three of the words"), name = at("这就是生命", "This is life's dictionary");
  const tiny = at("是那一颗", "calls for that");
  const clear = Math.max(stop + .25, tiny + .42 + 1.5);
  const mark = ease(t, clear + .35, .4);
  const first = ease(t, one, .45), next = ease(t, two, .45), stops = ease(t, stop, .53), named = ease(t, name, .55);
  table(c, t, m("dictionary") + .18, one - .22, first * (1 - stops), next * (1 - stops), stops * (1 - named));
  const count = (1 - ease(t, one - .18, .28)) * ease(t, sixty, .42);
  const label = tr("生命的字典", "Life’s dictionary");
  faded(c, count + named, () => {
    c.drawImage(cached("count", () => plate(345, 310, p => {
      bloom(p, 170, 144, 128, 103, C.energy, .18, 17);
      bloom(p, 129, 189, 114, 75, C.energy, .12, 4);
    })), 584, 97, 345, 310);
    if (named) say(c, label, 752, 129, { size: 31, weight: 650, halo: false });
    say(c, "64", 752, 229, { size: 100, weight: 700, color: dark, halo: false });
    say(c, tr("个词", "words"), 752, 315, { size: 41, weight: 600, halo: false });
  });
  faded(c, 1 - ease(t, clear, .34), () => {
    entry(c, "GAA", 186, first, ease(t, at("是这一颗珠子", "calls for this"), .42));
    entry(c, "GGC", 321, next, ease(t, tiny, .42));
  });
  faded(c, mark * (1 - ease(t, name - .23, .29)), () => {
    for (const [i, w] of ["UAA", "UAG", "UGA"].entries()) entry(c, w, 127 + 91 * i, 1, ease(t, stop + .35 + .17 * i, .53));
    say(c, tr("停", "Stop"), 757, 404, { size: 43, color: red, weight: 650, alpha: ease(t, at("读到这里", "Get there"), .46) });
  });
}

const tips = [138, 366, 594, 822];

function readers(c: Pen, t: number, m: Moments) {
  const start = m("dictionary", "从细菌", "From bacteria"), all = m("dictionary", "用的几乎", "it's almost");
  const tobacco = m("dictionary", "烟草才读得懂", "a tobacco plant"), fly = m("dictionary", "萤火虫", "a firefly");
  const pulse = ease(t, all, .68), blink = .5 + .5 * Math.cos(3 * t);
  const recall = ease(t, tobacco, .63) * (1 - ease(t, m("ancestor"), .74));
  // Pull the type away from the chart, then take its pattern of beads
  // down to the first reader. The other copies meet it on the same line.
  const small = ease(t, start - .22, 1.08);
  faded(c, ease(t, start - .32, .39), () => {
    mosaic(c, lerp(320, tips[0], small), lerp(254, 334, small), lerp(442, 106, small), pulse * (.7 + .3 * blink));
  });
  for (const [i, x] of tips.entries()) {
    const k = ease(t, lerp(start, all - .28, i / 3), .66);
    const glowing = i === 2 ? ease(t, fly) : 0;
    faded(c, k, () => {
      const y = 153 + 16 * (1 - k);
      const focus = i === 1 || i === 2 ? 1 : 1 - .59 * recall;
      faded(c, focus, () => life(c, t, i, x, y, .99, blink * glowing, recall));
      if (i) mosaic(c, x, 334, 106, pulse * (.7 + .3 * blink));
    });
  }
  say(c, tr("生命的字典", "Life’s dictionary"), 480, 438, { size: 30, weight: 650, alpha: pulse });
}

// Same site in different newly made chains. The charge flips first, then
// the folds fail together. One chain without that word keeps its shape.
function protein(c: Pen, t: number, n: number, changed: number, bent: number) {
  const unaffected = n === 3;
  const turn = [-.28, -.29, .09, .37, 1.24, -.52, .01, .41, .49][n] + Math.sin(t * .84 + n) * .075;
  c.rotate(turn);
  const random = brushRandom(72 * n + 71);
  const path = new Path2D();
  const count = 15, k = unaffected ? 0 : bent;
  // Keep successive beads about a bond apart in both poses: wind inwards
  // at a constant arc length, then open into three loose bends.
  let angle = 1.53 * n;
  const chain = Array.from({ length: count }, (_, i) => {
    const r = 54 - i * 2.65;
    angle += 21 / (r + 1.3);
    const dx = (i - 7) * 9.6, dy = [0, -19, -38, -19, 0, 19, 38, 19][i % 8];
    const x = lerp(Math.cos(angle) * r, dx, k), y = lerp(Math.sin(angle) * r, dy, k);
    path.lineTo(x, y);
    return { x, y, a: "LAMNGFSTQ"[Math.floor(random() * 9)] };
  });
  line(c, path, C.ink, 5);
  for (const [i, b] of chain.entries()) {
    if (i !== 4 || unaffected) bead(c, b.a, b.x, b.y, 9.8);
  }
  if (unaffected) return;
  const { x, y } = chain[4];
  c.translate(x, y);
  c.rotate(-turn);
  dot(c, 0, 0, 16, C.water);
  bead(c, "E", 0, 0, 15.5);
  faded(c, changed, () => bead(c, "K", 0, 0, 15.5));
}

const positions = [[167, 180], [328, 114], [510, 111], [698, 133], [823, 246], [678, 370], [489, 406], [284, 374], [127, 314]];
function cell(c: Pen, t: number, m: Moments) {
  const idea = m("ancestor", "要是把一个", "imagine giving"), swap = m("ancestor", "换个意思", "a new meaning");
  const all = m("ancestor", "全都跟着变", "would change along"), fail = m("ancestor", "会一起出毛病", "would go wrong");
  const restore = m("ancestor", "它很难改", "it's very hard");
  const change = ease(t, swap, .53), returned = ease(t, restore, .67), bent = ease(t, fail, .71) * (1 - returned);
  c.drawImage(cached("inside", () => plate(W, H, p => {
    p.save(); p.translate(480, 261); p.scale(1.87, 1); p.beginPath(); p.arc(0, 0, 249, 0, 7); hostSurface(p, 0, 0, 249); p.restore();
  })), 0, 0, W, H);
  for (const [i, [x, y]] of positions.entries()) {
    c.save();
    c.translate(x + 3 * Math.sin(t + i), y + 3 * Math.cos(1.1 * t + i));
    protein(c, t, i, ease(t, all, .53) * (1 - returned), bent);
    c.restore();
  }
  const detail = ease(t, idea, .68);
  mosaic(c, lerp(480, 364, detail), 259, lerp(156, 108, detail), 0, change * (1 - returned));
  faded(c, detail, () => {
    const p = new Path2D();
    p.roundRect(438, 213, 201, 92, 13);
    fill(c, p, C.paper);
    line(c, p, dark, 2.3);
    say(c, "GAA", 493, 260, { size: 37, weight: 700, halo: false });
    line(c, "M544 259h19l-7 -6m7 6l-7 6", C.ink, 2.6);
    faded(c, 1 - change * (1 - returned), () => bead(c, "E", 600, 259, 32));
    faded(c, change * (1 - returned), () => bead(c, "K", 600, 259, 32));
  });
}

type Point = [x: number, y: number];

// Each branch begins where the parent forks, at the second it forks. The
// last two readers (both animals) share more of the journey than the others.
const root: Point = [480, 422], first: Point = [478, 348], plant: Point = [530, 302], animals: Point = [683, 260];
const limbs = [
  branch(root, [495, 397], [469, 374], first, 0, .18, 30),
  branch(first, [486, 323], [509, 313], plant, .18, .36, 22),
  branch(plant, [587, 279], [604, 299], animals, .36, .59, 16),
  branch(first, [432, 287], [224, 402], [tips[0], 193], .18, 1, 15),
  branch(plant, [474, 284], [428, 312], [tips[1], 193], .36, 1, 11),
  branch(animals, [650, 262], [615, 242], [tips[2], 193], .59, 1, 9),
  branch(animals, [743, 248], [800, 275], [tips[3], 193], .59, 1, 9),
];

function branch(a: Point, b: Point, c: Point, d: Point, from: number, to: number, width: number) {
  const at = (t: number): Point => {
    const v = 1 - t;
    const value = (i: number) => v * v * v * a[i] + 3 * v * v * t * b[i] + 3 * v * t * t * c[i] + t * t * t * d[i];
    return [value(0), value(1)];
  };
  const path = new Path2D();
  path.moveTo(...a);
  path.bezierCurveTo(...b, ...c, ...d);
  return { at, path, from, to, width };
}

const crown = () => cached("crown", () => plate(W, H, p => {
  const rand = brushRandom(184), bark = mix(dark, C.ok, .4);
  for (const [i, x] of tips.entries()) {
    const branch = limbs[i + 3];
    bloom(p, x, 239, 105, 98, C.ok, .12, 7 * i + 17);
    bloom(p, x + 27, 270, 84, 59, C.energy, .09, 3 * i + 5);
    for (let j = 0; j < 11; j++) {
      const [u, v] = branch.at(.35 + .055 * j);
      const tx = x + (j % 2 ? 1 : -1) * (31 + rand() * 74), ty = 155 + rand() * 107;
      const twig = new Path2D();
      twig.moveTo(u, v);
      twig.bezierCurveTo(lerp(u, tx, .7), v - 10, tx, ty + 32, tx, ty);
      line(p, twig, wash(bark, .31), 1.1 + 2.4 * rand());
      dot(p, tx, ty, 2 + 3 * rand(), wash(C.ok, .47));
      line(p, `M${tx} ${ty + 5}l${(rand() - .5) * 31} -14`, wash(bark, .28), 1.3);
    }
  }
  const foot = new Path2D("M367 551Q459 495 463 403L494 402Q485 490 610 551Z");
  fill(p, foot, bark);
  bloom(p, 460, 531, 98, 37, bark, .22, 38);
  grain(p, foot, .83);
  for (let j = 0; j < 23; j++) {
    const x = 409 + rand() * 153;
    line(p, `M${x} 544Q${lerp(x, 480, .8)} 501 ${471 + rand() * 16} 435`, wash(C.ink, .43), 1.5);
  }
  for (const { path, width } of limbs) line(p, path, bark, width);
  for (const { path, width } of limbs) line(p, path, mix(bark, C.paper, .27), width * .68);
}));

function tree(c: Pen, t: number, m: Moments) {
  const pass = m("ancestor", "只能差不多", "and it gets handed"), alike = m("ancestor", "大家的字典", "Our dictionaries");
  const common = m("ancestor", "所有生命共同的祖先", "common ancestor");
  const climb = Math.max(0, Math.min(1, (t - pass - .48) / Math.max(2.38, alike - pass)));
  const glow = ease(t, common, .45);
  c.drawImage(crown(), 0, 0, W, H);
  for (const [i, x] of tips.entries()) life(c, t, i, x, 88, .54, .43);
  for (const { at, from, to, width } of limbs) {
    if (climb < from) continue;
    const k = Math.min(1, (climb - from) / (to - from)), ink = new Path2D();
    ink.moveTo(...at(0));
    for (let j = 1; j <= 32; j++) ink.lineTo(...at(k * j / 32));
    line(c, ink, C.energy, width * .37);
  }
  const landed = ease(climb, .84, .16);
  for (const { at, from, to } of limbs) {
    if (climb < from || (to < 1 && climb >= to)) continue;
    const [x, y] = at((climb - from) / (to - from));
    mosaic(c, x, y, lerp(39, 75, landed), .6 + .3 * landed);
  }
  mosaic(c, ...root, 96, .7 + .28 * Math.sin(t * 2));
  faded(c, glow, () => {
    line(c, "M417 424H376", C.inkSoft, 2.5);
    say(c, tr("共同的祖先", "Common ancestor"), 362, 425, { size: 29, weight: 650, align: "right" });
  });
}

export function dictionary(c: Pen, t: number, m: Moments) {
  const all = ease(t, m("dictionary", "从细菌", "From bacteria") - .52, .43);
  const inside = ease(t, m("ancestor", "你想", "Well, imagine"), .81);
  const inherit = ease(t, m("ancestor", "只能差不多", "and it gets handed"), .93);
  faded(c, 1 - all, () => lookup(c, t, m));
  faded(c, 1 - inside, () => readers(c, t, m));
  faded(c, inside * (1 - inherit), () => cell(c, t, m));
  faded(c, inherit, () => tree(c, t, m));
}
