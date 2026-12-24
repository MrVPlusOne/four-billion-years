// First weigh whole animals, then take equal samples, then go back to
// whole animals. A flame in a sample always means heat per unit mass.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { arrow } from "../../sims/lib";
import { animalCell } from "../cells";
import { oval } from "../cells-art";
import { oxygen } from "../membrane";
import { flame } from "../battery/peanut-art";
import { mouse } from "../development/address-art";
import type { Moments } from "../film";
import { C, H, W, cached, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { elephant } from "./heat-elephant";
import { kleiber } from "./heat-kleiber";
import { branch, bridge, driftingBlood, river, tissue, vessel } from "./sprout-art";

// The reference masses and resting expenditure from sims/scaling.ts.
// Use the narrator's rounded per-kilo factor for both displayed ratios.
const mass = 4000 / .02;
const daily = mass ** .75;
const perKg = daily / mass, factor = Number((1 / perKg).toPrecision(1));
const brass = mix(C.energy, C.ink, .36), iron = mix(C.machine, C.ink, .58);
const russet = mix(C.proton, C.ink, .32), flesh = mix(C.proton, C.paper, .69);

function plan(m: Moments) {
  const f = (zh: string, en: string) => m("furnace", zh, en);
  return {
    oxygen: m("elephantburn", "细胞有了氧气", "With oxygen"),
    burn: m("elephantburn", "一刻不停地烧", "never stop burning"),
    heat: m("elephantburn", "烧出来的热", "and the heat"),
    out: m("elephantburn", "也得送出去", "has to get out"),
    animal: m("elephantburn", "这头大象", "This elephant"),
    one: m("elephantburn", "一只老鼠的", "one mouse"),
    pile: m("elephantburn", "二十万只老鼠", "two hundred thousand mice"),
    ask: m("elephantburn", "它一天烧掉的能量", "Compared with one mouse"),
    total: m("furnace"), kilo: f("同样是一公斤肉", "A kilo of elephant"),
    left: f("烧掉的能量", "burns only"), right: f("长在老鼠身上", "a kilo of mouse"),
    ratio: f("二十分之一", "a twentieth"),
    try: f("像老鼠那样烧", "burned like a mouse"), cube: f("又是那笔账", "It's the same arithmetic"),
    double: f("长宽高变成两倍", "Twice the size"), flesh: f("烧火的肉", "eight times"),
    eight: f("八倍，散热", "eight times"),
    skin: f("散热的皮", "four times as much skin"), four: f("只有四倍", "four times as much skin"),
    build: f("热堆在里面", "The heat would build up"), cook: f("把自己煮熟", "would cook itself"),
    rest: f("所以，越大", "So the bigger"), low: f("火开得越小", "the lower the flame"),
    next: m("kleiber", "不只是大象", "doesn't only go for elephants"),
  };
}
type Plan = ReturnType<typeof plan>;

// Return to the newly perfused cell, keeping the same vessel below it.
function burning(c: Pen, t: number, p: Plan, pull: number) {
  c.save();
  c.translate(lerp(480, 281, pull), 218);
  const scale = lerp(1.19, .028, pull);
  c.scale(scale, scale);
  c.translate(-480, -191);
  const window = oval(480, 191, lerp(538, 220, ease(t, p.out, .81)));
  c.clip(window);
  tissue(c);
  for (const side of [false, true]) vessel(c, side);
  branch(c, t, bridge, 1, true);
  for (const side of [false, true]) river(c, t, side, true);
  driftingBlood(c, 1.26 * t);
  const clock = .8 * t;
  animalCell(c, 480, 191, 289, { t: clock });
  for (let i = 0; i < 4; i++) {
    const u = ease(t, p.oxygen + i * .21, .86);
    const x = 398 + i * 55 + 7 * Math.sin(t * 6 + i);
    faded(c, Math.sin(Math.PI * u), () => oxygen(c, x, lerp(342, 257, u), 9, { angle: t + i }));
  }
  // Follow the ring of mitochondria in animalCell as it moves.
  const lit = ease(t, p.burn, .69);
  faded(c, lit, () => {
    for (const side of [-1, 1]) for (let i = 0; i < 7; i++) {
      const a = (i - 3) * .439 + .066 * Math.sin(clock * .57 + i * 7 + side);
      const x = 480 + side * 2.89 * (32 + 3.4 * Math.sin(i * 8 + side * 13)) * Math.cos(a);
      const y = 191 + 2.89 * (32 + 3.1 * Math.cos(i * 3 + side + .37 * clock)) * Math.sin(a);
      const pulse = .55 + .2 * Math.cos(5 * t + i);
      bloom(c, x, y, 31, 25, C.proton, pulse, 6 + i);
      bloom(c, x, y, 15, 14, C.energy, pulse, 33 + i);
    }
  });
  faded(c, ease(t, p.heat, .4), () => {
    for (let i = 0; i < 5; i++) {
      const v = ((t - p.heat) * .93 + i * .2) % 1;
      const x = 401 + 40 * i, y = 258 + v * 113;
      const wave = `M${x} ${y - 28}q-13 7 0 15t0 15`;
      const alpha = Math.sin(Math.PI * v);
      bloom(c, x, y - 15, 17, 23, C.energy, .59 * alpha, 66 + i);
      line(c, wave, wash(C.paper, alpha), 6);
      line(c, wave, wash(C.proton, alpha), 3.5);
    }
  });
  line(c, window, wash(brass, ease(t, p.out, .81)), 5 / scale);
  c.restore();
}

function balance(c: Pen, tilt: number) {
  const frame = "M425 446Q452 441 456 427L471 367L480 348L489 367L504 427Q508 441 535 446L550 451V463H410V451Z";
  fill(c, frame, iron); line(c, frame, C.ink, 2.1);
  line(c, "M419 459L465 459M500 459L540 459", C.machine, 1.4);
  for (let i = 0; i < 7; i++) {
    line(c, `M${495 - i * 2} ${431 - i * 6}l-9 6`, wash(C.ink, .55), 1);
  }
  fill(c, "M425 445L456 433L475 368H480L472 434L458 445Z", C.machine);
  line(c, "M415 454H545M455 437H505", C.energy, 3.4);
  c.save(); c.translate(0, 30);
  const arc = "M445 259Q480 239 515 259L508 274Q480 260 452 274Z";
  fill(c, arc, mix(C.energy, C.paper, .7)); line(c, arc, brass, 1.65);
  for (let i = -6; i <= 6; i++) {
    const x = 480 + 5 * i, y = 251 + .23 * i * i;
    line(c, `M${x} ${y}l${-.45 * i} ${i % 3 ? 6 : 12}`, i ? iron : russet, i ? 1 : 2.7);
  }
  c.restore();
  const dy = 21 * tilt;
  c.save();
  c.translate(480, 366); c.rotate(-Math.atan(dy / 132));
  const beam = "M-133 -7L-14 -14L0 -25L14 -14L133 -7V7L0 11L-133 7Z";
  fill(c, beam, brass); line(c, beam, iron, 2);
  line(c, "M-130 -2L0 -6L130 -2", mix(brass, C.paper, .52), 3);
  fill(c, "M-5 0L0 -84L5 0Z", iron);
  dot(c, 0, 0, 17, iron); dot(c, 0, 0, 11, C.energy); dot(c, 0, 0, 6, brass);
  c.restore();
  for (const sign of [-1, 1]) {
    c.save();
    c.translate(480 + 132 * sign, 311 - dy * sign);
    const top = "M-120 0L-101 -11H101L120 0Z";
    fill(c, top, mix(brass, C.paper, .62)); line(c, top, brass, 1.5);
    const pan = "M-120 0Q-119 16 -84 17L-20 26L-8 40V55H8V40L20 26L84 17Q119 16 120 0Z";
    fill(c, pan, mix(C.energy, C.ink, .21));
    fill(c, "M-97 8Q-46 11 108 6L23 25H-22L-70 18Z", wash(iron, .58));
    c.save(); c.clip(new Path2D(pan));
    for (let i = 0; i < 31; i++) {
      line(c, `M${i * 5 - 63} 6l-12 18`, wash(iron, .46), .83);
    }
    c.restore();
    line(c, pan, iron, 2);
    line(c, "M-118 5H118M-15 28H15", mix(C.energy, C.paper, .68), 2);
    dot(c, 0, 55, 12, iron); dot(c, 0, 55, 6, C.energy);
    c.restore();
  }
}

// A bank of mice seen over one another's shoulders. Bring the one
// on the summit forward when the unit changes to a single mouse.
function mice(c: Pen, t: number, x: number, y: number) {
  const r = brushRandom(431);
  // The next rank shows through the little gaps between the front paws.
  for (let i = 0; i < 6; i++) {
    const gap = 81 - i * 12;
    line(c, `M${x - gap} ${y - 14 - 21 * i}h${gap * 2}`, mix(C.ink, C.proton, .38), 22);
  }
  for (let row = 5; row >= 0; row--) {
    const n = [4, 4, 3, 3, 2, 2][row];
    for (let j = 0; j < n; j++) {
      const s = .169 + r() * .036;
      const u = x + (j - (n - 1) / 2) * (49 - row * 1.3) + r() * 9 - 4;
      const v = y - 17 - 20.6 * row + r() * 4;
      const turn = row % 3 === 2 ? -1 : 1;
      c.save(); c.translate(u, v); c.scale(turn, 1); c.rotate(.28 * r() - .14);
      mouse(c, t, 0, 0, s, 0);
      flame(c, t + j + row, 6, 6, 13, 17);
      c.restore();
    }
  }
}

// Keep both animals on the page while the choices slide away. The top
// mouse leaves the pile as the balance gives way to a true-scale comparison.
function scales(c: Pen, t: number, p: Plan) {
  const settle = ease(t, p.ask - 1.54, 1.54);
  const level = ease(t, p.pile, Math.min(1, p.ask - p.pile));
  const tilt = through(level, [0, 1], [.68, -.18], [1, 0]) + .038 * Math.sin(2.2 * t);
  const one = ease(t, p.one, .84);
  const zoom = 1.28 - .36 * settle;
  const cx = 462 + 34 * settle, cy = 271;
  // Defer the stage's return until the choices have almost vanished.
  // The animals then move in parallel, preserving the space between them.
  const slide = 212 * ease(t, p.total - .1, .6);
  const lift = ease(t, p.total + .25, .85);
  const y = 311 - tilt * 21;
  c.save();
  c.translate(480, 270); c.scale(zoom, zoom); c.translate(-cx, -cy);
  faded(c, 1 - ease(t, p.total - .23, .47), () => {
    balance(c, tilt);
    faded(c, level * (1 - .36 * one), () => mice(c, t, 612, y));
  });
  faded(c, level * (1 - ease(t, p.total - .4, .34)), () => {
    const height = 109 - 26 * settle;
    say(c, tr(`${mass / 10000} 万只`, mass.toLocaleString("en")), 612, height, { size: 36, weight: 710 });
    say(c, tr("1 头", "1"), 345, height, { size: 36, weight: 710 });
  });
  c.restore();
  const k = ease(t, p.kilo, 1.08);
  const test = ease(t, p.cube - .44, .94);
  const x = lerp(480 + (345 - cx) * zoom - slide, 253, lift) + 11 * test;
  const feet = lerp(270 + (309 + tilt * 21 - cy) * zoom, 327, lift) - 60 * k;
  const w = lerp(218 * zoom, 386, lift) - 121 * k;
  elephant(c, t, x, lerp(feet, 414, test), lerp(w, 456, test), 154 * lift * (1 - k) + 218 * test);
  say(c, "?", x - 32, feet - 92, { size: 45, weight: 780, alpha: ease(t, p.ask) * (1 - ease(t, p.total - .31, .3)) });
  faded(c, level * (1 - test), () => {
    const u = lerp(480 + (612 - cx) * zoom - slide, 695, lift);
    const v = lerp(270 + (y - 148 - 9 * one - cy) * zoom, feet - 7, lift);
    // A 9 cm mouse (360 drawing units nose to rump) beside a 3 m elephant.
    const size = w * (550 / 800) * (.09 / 3) / 360;
    const s = lerp((.299 + .123 * one) * zoom, size, lift);
    mouse(c, t, u, v, s, 0);
    flame(c, t, u + 44 * s, v + 39 * s, 72 * s * (1 - lift), 98 * s * (1 - lift));
    faded(c, ease(lift, .35, .65), () => {
      // Keep the life-size comparison separate from the detail in the lens.
      const lens = v - 90 - 49 * k;
      line(c, `M${u} ${v - 7 - 42 * k}V${lens + 52}`, C.ink, 1.7);
      fill(c, oval(u, lens, 52), C.card);
      line(c, oval(u, lens, 52), iron, 2);
      mouse(c, t, u, lens, .208, 0);
      const words = { size: 24, weight: 620, align: "left" } as const;
      say(c, tr("老鼠", "Mouse"), u + 66, lens, { ...words, alpha: 1 - ease(k, 0, .44) });
      // A kilo of mouse tissue cannot be taken from one 20 g mouse.
      faded(c, k, () => {
        say(c, tr("老鼠", "Mice"), u + 66, lens, { ...words, alpha: ease(k, .46, .54) });
        for (let i = 1; i < 50; i++) {
          const col = i % 10, row = Math.floor(i / 10);
          mouse(c, t, u + 13 * (col > 4 ? col - 10 : col), v - 10 * row, size, 0);
        }
      });
    });
  });
}

function sample(c: Pen, x: number, y: number, size: number) {
  c.drawImage(cached("flesh", () => plate(114, 108, q => {
    const d = new Path2D("M3 24L33 3H111V81L81 102H3Z");
    fill(q, d, flesh);
    q.save(); q.clip(d);
    bloom(q, 44, 94, 62, 57, C.proton, .16, 36);
    bloom(q, 28, 23, 51, 29, C.paper, .62, 15);
    fill(q, "M3 24L33 3H111L81 24Z", wash(C.paper, .44));
    fill(q, "M81 24L111 3V81L81 102Z", wash(russet, .27));
    grain(q, d, .62); q.restore();
    line(q, d, russet, 1.7);
    line(q, "M3 24H81V102M81 24L111 3", russet, 1.35);
  })), x - size * 42 / 78, y - size * 102 / 78, size * 114 / 78, size * 108 / 78);
}

function compare(c: Pen, t: number, p: Plan) {
  const move = Math.max(p.kilo, p.total + 1.72);
  const show = ease(t, p.ratio, .44), tryIt = ease(t, p.try, .73);
  const test = ease(t, p.cube - .44, .94);
  faded(c, ease(t, p.total + .32, .38) * (1 - ease(t, move, .39)), () => {
    const s = { size: 48, weight: 700, color: russet };
    const gain = mass / factor;
    say(c, tr(`≈ ${gain / 10000} 万倍`, `≈ ${gain.toLocaleString("en")}×`), 253, 396, s);
    say(c, "1", 695, 396, s);
    say(c, tr("每天", "Per day"), 476, 396, { size: 24, weight: 600 });
  });
  const out = ease(t, move + .17, .68);
  faded(c, out * (1 - ease(test, 0, .44)), () => {
    say(c, tr("同样一公斤", "One kilo of each"), 480, 51, { size: 34, weight: 680 });
    for (const x of [253, 695]) {
      const big = x > 480;
      const fire = big ? 1 : lerp(Math.sqrt(perKg), 1, tryIt);
      const open = ease(t, (big ? p.right : p.left) - .36, .62);
      const offset = x - 60 * open;
      const draw = ease(t, move + .26, 1.17);
      sample(c, lerp(big ? 695 : 208, offset - 15, draw), lerp(big ? 241 : 206, 402, draw), 96 * draw);
      say(c, tr("1 公斤", "1 kg"), offset, 442, { size: 30, weight: 620, alpha: draw });
      faded(c, ease(t, big ? p.right : p.left, .63), () => {
        flame(c, t, x + 80, 392, 102 * fire, 140 * fire);
      });
      const ratio = big ? "1" : "1/" + factor;
      say(c, ratio, x + 80, 438, { size: 36, color: russet, weight: 730,
        alpha: show * open * (1 - ease(t, p.try, .42)) });
    }
  });
}

function steam(c: Pen, t: number, x: number, y: number, s: number) {
  for (let i = -1.5; i <= 1.5; i++) {
    const u = (t * .59 + i * .43 + 4) % 1, a = .62 * Math.sin(Math.PI * u);
    const v = (6 * Math.sin(t * 4.5 + i * 3) + 13) * s;
    line(c, `M${x + s * i * 41} ${y - s * 39 * u}c${-v} ${-s * 24} ${v} ${-s * 32} 0 ${-s * 63}`, wash(C.proton, a), 4 * s);
  }
}

function cube(c: Pen, t: number, p: Plan) {
  // Separate the two layers in depth so all eight sources can be counted.
  // Close them up to show that just four squares meet the air on each face.
  const grow = ease(t, p.double, .79);
  const close = Math.max(p.skin, p.flesh + 1.96), skin = ease(t, close + .24, .42);
  const fire = ease(t, p.flesh, .46), split = fire * (1 - ease(t, close, .51));
  const s = 76, x = 682 - 29 * grow - 78 * split, y = 353 + 16 * grow;
  // Paint the back layer before the front, and each lower cube before
  // the one that covers its upper face. Light just the four near squares.
  for (let index = 0; index < 8; index++) {
    const back = index < 4, i = index % 2, j = Math.floor(index / 2) % 2;
    const u = x + i * s + (back ? s * 30 / 78 + 166 * split : 0);
    const v = y - j * s - (back ? s * 21 / 78 + 37 * split : 0);
    faded(c, back || i || j ? grow : 1, () => {
      sample(c, u, v, s);
      faded(c, back ? split : fire * (1 - skin), () => flame(c, t + .4 * index, u, v - 11, 40, 56));
      if (back || skin <= 0) return;
      const face = new Path2D(); face.rect(u - s / 2, v - s, s, s);
      fill(c, face, wash(mix(C.energy, C.paper, .56), .92 * skin));
      line(c, face, wash(brass, skin), 2.1);
    });
  }
  faded(c, skin, () => {
    for (const i of [0, 1]) for (const j of [0, 1]) {
      const u = x + i * s, v = y - (j + .5) * s;
      const reach = 40 + 7 * Math.sin(t * 4);
      arrow(c, u, v, u - reach, v + reach * .7, russet, 4.1);
      dot(c, u, v, 4.5, russet);
    }
  });
  const style = { size: 31, weight: 700 };
  say(c, tr("肉 ×8", "Flesh ×8"), 609, 432, { ...style, color: russet, alpha: ease(t, p.eight, .47) });
  say(c, tr("皮 ×4", "Skin ×4"), 819, 432, { ...style, alpha: ease(t, p.four, .48) });
}

function furnace(c: Pen, t: number, p: Plan) {
  const clear = Math.max(p.build, p.four + 2.04);
  const close = ease(t, clear, 1.61);
  const hot = ease(t, p.build, 1.5) * (1 - ease(t, p.low, .96));
  const low = ease(t, p.low, .86);
  const x = 264 + close * 216, w = 456 + 159 * close, y = 414 + 73 * close;
  if (t >= p.cube + .5) elephant(c, t, x, y, w, 218 - 150 * low, hot);
  faded(c, (1 - ease(t, clear, .46)) * ease(t, p.cube), () => cube(c, t, p));
  faded(c, ease(t, p.cook, .59) * (1 - ease(t, p.rest, .85)), () => steam(c, t, x - w * .17, y - .637 * w, 1.14));
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.drawImage(ground(), 0, 0, W, H);
  const herd = ease(t, p.next, .94);
  const pull = ease(t, p.out + .48, Math.max(1.61, p.animal - p.out + .39));
  if (t < p.cube + .5) {
    faded(c, ease(t, p.out + .19, .66), () => {
      c.translate(lerp(480, 281, pull), 218);
      c.scale(3.25 - 2.25 * pull, 3.25 - 2.25 * pull);
      c.translate(-281, -218);
      scales(c, t, p);
    });
    faded(c, 1 - ease(pull, .95, .05), () => burning(c, t, p, pull));
    compare(c, t, p);
  }
  if (t >= p.cube) faded(c, 1 - herd, () => furnace(c, t, p));
  faded(c, herd, () => kleiber(c, t, m));
}
