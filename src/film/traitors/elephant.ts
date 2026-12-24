// Body size, deaths from cancer, then the genes that may help protect the elephant.
import { crumbs, scout } from "./patrol-art";
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell } from "../cells";
import { oval } from "../cells-art";
import { walk } from "../development/elephant-art";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { dna } from "../molecules";
import { grass, savanna } from "../replicators/giraffe-scenes";
import { person } from "../shuffle/dice-art";

const { sin, cos } = Math;
const rust = mix(C.selfish, C.ink, .18), blue = mix(C.membrane, C.ink, .46);

function plan(m: Moments) {
  const q = (zh: string, en: string) => m("elephant", zh, en);
  const r = (zh: string, en: string) => m("twenty", zh, en);
  return {
    start: m("elephant"), cells: q("它身上的细胞", "It has dozens"), many: q("比你多几十倍", "dozens of times as many cells"),
    years: q("六七十岁", "sixty or seventy"), tries: q("撬锁的", "burglars trying"),
    guard: q("巡逻的", "Can the guards"), ask: q("死于癌症的比例", "Compared with us, is"),
    answer: m("twenty"),
    five: r("百分之五", "five percent"),
    low: r("百分之十一", "eleven and"),
    gene: r("造 p53 的基因", "In each set of your chromosomes"), set: r("在一套染色体上", "In each set of your chromosomes"),
    one: r("人有一份", "there's one gene"), name: r("p53 的基因", "making p53"),
    hers: r("除了这一份", "has that one"),
    copies: r("十九份副本", "nineteen extra copies"), help: r("其中一些", "some of them"),
    test: r("有人比过白细胞", "When the DNA"), damage: r("DNA 一坏", "is damaged"),
    die: r("比人的更容易", "than ours to give up"), big: r("想长得大", "If you're going to be big"),
    next: m("peto"),
  };
}
type Plan = ReturnType<typeof plan>;

// The earlier films' CC0 traces of Laurent Marx's Elephant in Africa and
// the observer in PxHere 312, turned to face her.
// The elephant's shoulder is 550 units high and her stride is 324.
export function cow(c: Pen, x: number, feet: number, h: number, seconds = 1.02) {
  c.save();
  c.translate(x, feet);
  c.scale(h / 550, h / 550);
  c.translate(-500, -702);
  walk(c, seconds);
  c.restore();
}

function plain(c: Pen, feet: number, x: number, zoom: number, follow = 0) {
  c.save();
  c.translate(0, feet - 530);
  savanna(c, 530, zoom, follow);
  c.restore();
  bloom(c, x, feet - 4, 252 * zoom, 11 * zoom, C.ink, .32, 158);
}

function foreground(c: Pen, t: number, feet: number, follow = 0) {
  c.save();
  c.translate(W / 2 - follow, 0);
  grass(c, t, feet + 4);
  c.restore();
}

// Pull back to compare the crowds. Then come in close again while the
// audience considers the question. The stage also pans left by 212.
function question(c: Pen, t: number, p: Plan) {
  const wide = ease(t, p.cells - .2, 1.65);
  const retreat = Math.max(p.tries + 2.21, p.ask - 1.95);
  const close = ease(t, retreat - .19, 1.78);
  const frame = ease(t, p.ask - 1.7, 1.7);
  const push = ease(t, p.ask + .6, p.answer - p.ask - .6);
  const step = -.94 * (1 - clamp((t - p.start) / 1.88)) ** 2;
  const h = lerp(lerp(438, 235, wide), 248 + 18 * push, close);
  const feet = lerp(lerp(467, 261, wide), 393 + 16 * push, close);
  // Project both sets of feet and the grass through the same camera.
  const anchor = lerp(lerp(390, 371, wide), 382 - 15 * push, frame);
  const x = anchor + step * h / 550 * 324 / 3.55;
  const observer = anchor + 1.025 * h;
  const field = 1 - ease(t, p.answer, .53);
  faded(c, field, () => {
    plain(c, feet, x, h / 430, 350 - anchor);
    bloom(c, observer, feet, h * .14, 5, C.ink, .34, 88);
  });
  cow(c, x, feet, h, 1.02 + step);
  person(c, observer, feet, h * .55, 5);
  faded(c, field, () => {
    c.save();
    c.translate(anchor, feet);
    c.scale(h / 235, h / 235);
    foreground(c, t, 0, 350);
    c.restore();
    // A deckle of paper below their feet, soft enough for the grass to enter.
    c.drawImage(cached("paper bank", () => plate(W, 310, q => {
      q.drawImage(ground(), 0, -230, W, H);
      q.globalCompositeOperation = "destination-out";
      for (let i = 0; i < 19; i++) bloom(q, i * 55, -4, 110, 53, C.paper, .88, i + 11);
    })), 0, feet - 32 + 128 * (1 - wide + close), W, 310);
  });
  faded(c, wide * (1 - ease(t, retreat, .56)), () => {
    crowd(c, t, p, feet);
    say(c, tr("60–70 岁", "60–70 years"), 648, 68,
      { size: 38, weight: 680, halo: false, alpha: ease(t, p.years) * (1 - ease(t, p.guard)) });
  });
}

function crowd(c: Pen, t: number, p: Plan, feet: number) {
  const cell = cached("sample", () => plate(52, 52, q => animalCell(q, 26, 26, 48, { cut: .85 })));
  const focus = ease(t, p.tries, .64);
  // The mass proxy in sims/peto.ts gives 5000 / 70 ≈ 71.
  let i = 0;
  for (const [row, n] of [13, 14, 15, 14, 15].entries()) {
    for (let col = 0; col < n; col++, i++) {
      const x = 303 + 36 * (col - (n - 1) / 2) + 1.2 * sin(i * 31 + t);
      const y = feet + 49 + 33 * row + 1.7 * cos(i * 7 + .8 * t);
      const d = Math.hypot(x - 329, y - feet);
      const show = ease(t, p.cells + .38 + d / 305, .52);
      faded(c, show, () => {
        const r = 20 * (.75 + .25 * show);
        c.globalAlpha *= 1 - .65 * focus;
        c.drawImage(cell, x - r, y - r, 2 * r, 2 * r);
      });
      breakIn(c, x, y, 38, t + .29 * i, focus);
    }
  }
  faded(c, ease(t, p.many, .62), () => {
    const x = 677, y = feet + 113, size = 37 + focus * 117;
    animalCell(c, x, y, size, { t, cut: .85 - .6 * focus });
    breakIn(c, x, y, size * .92, t, focus);
  });
}

function findings(c: Pen, t: number, p: Plan) {
  const cards = ease(t, Math.max(p.gene, p.low + 3.38), .57);
  faded(c, 1 - cards, () => {
    say(c, tr("死于癌症", "Deaths from cancer"), 480, 65, { size: 38, weight: 680 });
    cow(c, 263, 304, 181);
    person(c, 697, 304, 167, 5);
    const number = { size: 64, weight: 720, color: rust };
    say(c, tr("约 5%", "About 5%"), 263, 389, { ...number, alpha: ease(t, p.five, .32) });
    say(c, "11–25%", 697, 389, { ...number, alpha: ease(t, p.low, .32) });
  });
  faded(c, ease(cards, .29, .71), () => {
    cow(c, 136, 221, 132);
    person(c, 136, 428, 124, 5);
    say(c, tr("每套染色体", "Per set of chromosomes"), 704, 49,
      { size: 30, weight: 600, alpha: ease(t, p.set) });
    const number = { size: 49, weight: 690, color: blue };
    const extra = ease(t, p.copies, 1.25);
    for (const y of [155, 358]) {
      dna(c, u => [251 + u * 440, y + 14 * sin(7 * u + .42 * t)], {
        t: .53 * t, twist: 1, seq: "TGTCCAGACCGTCAGGTACCAGTAAGATGCTGCCTAAGTCGAGATCGACTAGAC", alpha: .82 * (1 - extra),
      });
    }
    faded(c, ease(t, p.name), () => fan(c, 470, 358, 0, 0));
    say(c, "1", 815, 358, { ...number, alpha: ease(t, p.one) });
    faded(c, ease(t, p.hers), () => {
      fan(c, lerp(470, 310, extra), 172, extra, ease(t, p.help));
      say(c, "1", 755, 172, number);
      say(c, "+ 19", 843, 172, { ...number, alpha: ease(t, p.copies, .33) });
    });
  });
}

function test(c: Pen, t: number, p: Plan, up: number) {
  cow(c, lerp(136, 261, up), lerp(221, 116, up), lerp(132, 92, up));
  person(c, lerp(136, 703, up), lerp(428, 116, up), lerp(124, 88, up), 5);
  const damage = ease(t, p.damage, .56), die = clamp((t - p.die) / 1.58);
  faded(c, ease(up, .71, .29), () => {
    whiteCell(c, 261, 300, t, damage, die);
    whiteCell(c, 703, 300, t, damage, 0);
  });
}

function big(c: Pen, t: number, p: Plan) {
  // A stationary view keeps both layers of grass fixed under the planted foot.
  const h = 431, distance = 270 * (t - p.big) / (p.next - p.big);
  const x = 338 + distance, stride = 324 * h / 550;
  plain(c, 461, x, 1);
  cow(c, x, 461, h, 1.02 + 3.55 * distance / stride);
  foreground(c, t, 461);
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.drawImage(ground(), 0, 0, W, H);
  const rows = ease(t, p.answer + .2, .72);
  const up = .5 - .5 * cos(Math.PI * clamp((t - p.test) / 1.36));
  const back = ease(t, Math.max(p.big, p.die + 2.58), .89);
  faded(c, 1 - rows, () => question(c, t, p));
  if (rows > 0 && up < 1) faded(c, ease(rows, .31, .69) * (1 - ease(up, 0, .44)), () => findings(c, t, p));
  if (up > 0 && back < 1) test(c, t, p, up);
  faded(c, back, () => big(c, t, p));
}

// In close-up the mask and the steel pick are separate. The red handle is
// long enough to see it turn in the keyhole.
function breakIn(c: Pen, x: number, y: number, size: number, t: number, k: number) {
  faded(c, k, () => {
    c.translate(x, y);
    c.scale(size / 100, size / 100);
    c.drawImage(cached("lock", () => plate(92, 76, q => {
      q.translate(46, 38);
      const arch = "M-30-3V-13C-30-31-5-31-5-13V-3";
      line(q, arch, C.ink, 7.6);
      line(q, arch, C.machine, 4.3);
      const body = new Path2D("M-37-6Q-37-9-34-9H0Q3-9 3-6V19Q3 22 0 22H-34Q-37 22-37 19Z");
      fill(q, body, blue);
      q.save();
      q.clip(body);
      bloom(q, -27, -6, 22, 18, C.machine, .74, 4);
      grain(q, body, .71);
      q.restore();
      line(q, body, C.ink, 1.4);
      line(q, "M-34-6H0M-34 18H-24M-32 15H-27", wash(C.paper, .58), .95);
      dot(q, -17, 4, 5.5, C.paper);
      fill(q, "M-19 5L-21 15H-13L-15 5Z", C.paper);
      const mask = new Path2D("M3-24Q16-29 23-23Q31-27 42-24C40-8 33-1 24-11C18-1 7-6 3-24Z");
      fill(q, mask, C.ink);
      fill(q, "M10-19Q15-20 20-14Q12-12 10-19M27-14Q32-20 37-19Q34-12 27-14", C.paper);
    })), -46, -38, 92, 76);
    c.translate(-17, 5);
    c.rotate(.16 + .23 * sin(4.8 * t) + .31 * (1 - k));
    line(c, "M1 0L5 3H33", C.ink, 3.3);
    line(c, "M5 3H32", C.paper, 1);
    line(c, "M31 3H53", rust, 10);
    line(c, "M31 3H53", C.selfish, 7);
    line(c, "M32 1H49", wash(C.paper, .54), 1.2);
  });
}

function card(copy: boolean, lit: boolean) {
  return cached("gene-" + copy + lit, () => plate(120, 152, q => {
    const body = new Path2D("M5 7Q5 3 11 3L114 4L115 146Q115 150 109 149L5 148Z");
    const ink = copy && !lit ? C.dead : C.membrane;
    fill(q, body, mix(C.paper, ink, .11));
    q.save();
    q.clip(body);
    bloom(q, 84, 137, 73, 84, ink, .33, 55);
    bloom(q, 34, 50, 86, 53, ink, .16, 64);
    line(q, "M110 4V145", mix(ink, C.ink, .17), 8);
    line(q, "M13 7V144H115", wash(ink, .75), 1.4);
    grain(q, body, .49);
    q.restore();
    line(q, body, mix(ink, C.ink, .54), 2);
    if (!copy) say(q, "p53", 59, 56, { color: blue, weight: 710, size: 39, halo: false });
  }));
}

// Keep the original on top. The fan is schematic. Bright edges indicate
// possible activity, without implying that every extra copy still works.
function fan(c: Pen, x: number, y: number, open: number, help: number) {
  for (let i = 19; i >= 0; i--) {
    const u = i / 19;
    if (i && !open) continue;
    c.save();
    c.translate(x + 333 * u * open, y - 17 * sin(u * Math.PI) * open);
    c.rotate(u * open * .26);
    faded(c, i ? .56 : 1, () => c.drawImage(card(i > 0, false), -60, -76, 120, 152));
    if (!i) dna(c, [[-40, 28], [39, 28]], { seq: "ACGATCAGTT", twist: 1 });
    if (i === 3 || i === 8 || i === 13 || i === 16)
      faded(c, help, () => c.drawImage(card(true, true), -60, -76, 120, 152));
    c.restore();
  }
}

// Clip the same turning molecule at the two sides of the break. Its two
// ends separate inside the nucleus before either cell can respond.
function cut(c: Pen, t: number, damage: number) {
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side * 12 * damage, side * 8 * damage);
    c.rotate(-.135 + side * .18 * damage);
    c.beginPath();
    c.rect(0, -50, side * 88, 100);
    c.clip();
    dna(c, [[-62, 0], [62, 0]], { seq: "TAGACCAGTCGTTA", twist: 1, t: t * .48 });
    c.restore();
  }
  faded(c, damage, () => {
    line(c, "M-5-26L3-12M4-29L7-16M-4 18L-8 28M3 18L5 27", rust, 3.6);
  });
}

function whiteCell(c: Pen, x: number, y: number, t: number, damage: number, die: number) {
  c.save();
  c.translate(x + 3 * sin(t), y + 4 * cos(.9 * t));
  const shrink = 1 - die * .54;
  c.scale(shrink, shrink);
  const fragments = ease(die, .22, .74);
  faded(c, 1 - fragments, () => scout(c, t, 0, 0, 247));
  faded(c, 1 - ease(die, .13, .45), () => {
    c.translate(-10, 8);
    c.clip(oval(0, 0, 85, 84));
    bloom(c, -2, 0, 85, 53, C.paper, .8, 180);
    bloom(c, 0, 3, 79, 46, C.paper, .86, 43);
    cut(c, t, damage);
  });
  crumbs(c, 0, 0, 329, ease(die, .23, .88));
  c.restore();
}
