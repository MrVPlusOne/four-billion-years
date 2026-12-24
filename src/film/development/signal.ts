// One message, two listeners. First see the outcomes at tissue scale.
// Keep the two sites registered for a closer look at what was there already.
import { tr } from "../../i18n";
import { cellStamp } from "../../sims/cell-stamp";
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, mitochondrion, nucleus } from "../cells";
import { edge, lobes, oval, rim, stain, surface } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { dna, machine } from "../molecules";
import { messenger } from "./organizer";

const { sin, cos } = Math;
const web = mix(C.paper, C.proton, .29);
const seaInk = edge(C.membrane);
const relay = mix(C.dead, C.paper, .69);

function moments(m: Moments) {
  const s = (zh: string, en: string) => m("samesignal", zh, en);
  return {
    start: m("samesignal"),
    seen: s("你见过它", "You've met it before"),
    newt: s("就是蝾螈胚胎身上", "It's the one in the newt embryo"),
    first: s("说长成皮肤", "saying become skin"),
    second: s("长成皮肤的那一个", "become skin."),
    same: s("同样一句话", "The very same words"),
    there: s("在那边", "and over there"),
    skin: s("是让你长成皮肤", "turn into skin"),
    here: s("在这边", "and over here"),
    go: s("是让你退场", "time to go"),
    already: s("心里早就装着", "and already have"),
    body: s("身体里会说的话", "A body doesn't really"),
    repeat: s("可同一句话", "But say the same thing"),
    listeners: s("说给不同的人听", "to different listeners"),
    meaning: s("就有了不同的意思", "and it means different things"),
    end: m("worm"),
  };
}
type Timing = ReturnType<typeof moments>;

// The open cup from the organizer, here large enough to see its two sides
// come together across the membrane. The green protein stays on the outside.
function receive(c: Pen, x: number, top: number, r: number, dock: number) {
  const arm = cached("receptor", () => plate(50, 80, p => {
    p.translate(2, 49);
    const shape = new Path2D("M1 -7C14 -10 26 -21 29 -34Q28 -46 37 -45C47 -46 45 -31 38 -20Q32 -8 15 0L15 8Q24 14 16 24Q14 29 7 26Q0 24 2 14L3 3Q0 -1 1 -7Z");
    surface(p, shape, 46, 46, mix(C.machine, C.paper, .32), false);
    line(p, shape, C.ink, 2.2);
    line(p, "M5 -5Q28 -14 33 -36M5 17Q8 10 12 12", C.water, 2.1);
    line(p, "M16 -4Q32 -11 39 -32M24 -11Q34 -19 36 -32M6 21Q13 27 16 17", edge(C.machine), 1);
  }));
  c.save();
  c.translate(x, top);
  c.scale(r / 34, r / 34);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    c.drawImage(arm, 9 * (1 - dock) - 2, -49, 50, 80);
    c.restore();
  }
  c.restore();
}

function drift(c: Pen, t: number, x: number, y: number, r: number, top: number, dock: number) {
  const u = lerp(x + 10 * sin(t * 1.24), 0, dock);
  const v = lerp(y + 5 * cos(t * 1.6), top - r * 1.1, dock);
  messenger(c, u, v, r);
}

// The soft, second rank of cells leaves the top of the field clear
// for the two copies of the signal.
function tissue(c: Pen, left: boolean) {
  const tile = cached(left ? "ectoderm" : "web", () => plate(960, 540, p => {
    const random = brushRandom(left ? 334 : 939);
    const pigment = left ? C.machine : C.proton;
    const stamp = cellStamp(left ? mix(C.machine, C.paper, .48) : web);
    bloom(p, 395, 421, 537, 213, pigment, .13, 32);
    bloom(p, 660, 321, 203, 233, pigment, .09, 63);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 16; i++) {
      const x = i * 72 + 36 * (j % 2), y = 424 + j * 60 - .00055 * (x - 480) ** 2;
      const r = 34 + 8 * random();
      p.save();
      p.translate(x, y + 12 * random());
      p.rotate(6.28 * random());
      p.globalAlpha = .26 + .2 * random();
      p.drawImage(stamp, -r, -r, r * 2, r * 2);
      p.restore();
    }
    bloom(p, 480, 454, 230, 55, C.paper, .87, 52);
    grain(p, new Path2D("M0 0H960V540H0Z"), .13);
  }));
  c.drawImage(tile, -480, 0, 960, 540);
}

function fate(c: Pen, left: boolean, y: number, show: number) {
  say(c, left ? tr("长成皮肤", "Become skin") : tr("退场", "Time to go"), 0, y,
    { size: 34, weight: 680, alpha: show, color: left ? edge(C.ok) : C.ink });
}

// Let the surface cells settle into a continuous, flatter layer as in
// the organizer. Keep their bases on the same gently bowed line.
function epidermis(c: Pen, t: number, x: number, skin: number, flank: boolean) {
  const phase = t + 2.4 * Math.sign(x);
  const a = flank ? 77 : 119 + 26 * skin;
  const b = (flank ? 118 - 37 * skin : 131 - 48 * skin) + 1.9 * sin(phase);
  const hue = mix(C.machine, C.ok, skin);
  const y = 413 - b + (flank ? 9 : 0);
  c.save();
  c.translate(x, y);
  c.scale(a / 100, b / 100);
  const body = new Path2D("M0 -100C86 -103 99 -84 98 -32Q96 -4 101 49Q106 101 48 99C-20 100 -98 115 -100 65L-99 -42C-101 -91 -87 -100 0 -100Z");
  surface(c, body, 106, 106, mix(hue, C.paper, flank ? .65 : .52 - .15 * skin));
  rim(c, body, hue, 3);
  for (let i = 0; i < 6; i++) {
    const x = 89 - i * 3.7;
    line(c, `M${x} ${-64 + 8 * i} C${x - 2} 10 ${x + 13} ${89 - 4 * i} ${x - 12} ${87 - 4 * i}`, wash(edge(hue), .39), .7);
  }
  if (flank) c.translate(-18 * Math.sign(x), 2);
  else {
    for (let i = 0; i < 4; i++) {
      line(c, `M${-48 - i * 6} -28q-23 39 ${4 + i} ${73 + i * 4}`, wash(edge(hue), .37), 1);
    }
    for (const [x, y, angle] of [[-66, -48, .71], [55, -26, 1.91], [42, 57, -.42]]) {
      mitochondrion(c, x, y + 3 * sin(t + x), 30, { t, angle: angle + .21 * sin(t + y), alpha: .6 });
    }
  }
  c.scale(.94, (flank ? .73 : .92) - .19 * skin);
  nucleus(c, -4, 7, 100, { t: phase });
  c.restore();
  return y - b;
}

function embryo(c: Pen, t: number, p: Timing) {
  tissue(c, true);
  const dock = ease(t, p.there, clamp(p.skin - p.there, .54, .89));
  const skin = ease(t, p.skin, 1.02);
  for (const side of [-1, 1]) {
    const at = side < 0 ? p.first : p.second;
    const settled = ease(t, at + .35, .76);
    const x = side * (194 + 26 * skin), u = side * (167 + 26 * skin);
    const top = epidermis(c, t, x, settled, true);
    const catchIt = ease(t, at, .55);
    receive(c, u, top + 4, 19, catchIt);
    messenger(c, u + (1 - catchIt) * 13 * sin(t + side), lerp(101 + 9 * sin(t + side), top - 17, catchIt), 19);
  }
  const top = epidermis(c, t, 0, skin, false);
  receive(c, 0, top, 34, dock);
  drift(c, t, 29 * (1 - ease(t, p.same)), 57, 34, top, dock);
}

function chromatin(c: Pen, x: number, y: number, r: number, angle: number) {
  if (r < 1) return;
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(r / 12, r / 12);
  const piece = new Path2D("M-12 3Q-13 -7 -5 -9C3 -13 12 -7 12 -2Q16 5 6 8Q-10 13 -12 3Z");
  surface(c, piece, 14, 13, mix(C.machine, C.ink, .46), false);
  line(c, piece, C.inkSoft, 1);
  line(c, "M-8 4Q-4 9 5 5M-7 1Q-3 5 1 4", wash(C.ink, .58), .75);
  c.restore();
}

// Three blebs bud off around the condensing nucleus. Ink the edge of
// their union, so there is no line across an open neck.
function fold(c: Pen, t: number, progress: number) {
  const shrink = ease(progress, 0, .74);
  const a = lerp(146, 50, shrink), b = lerp(132, 46, shrink);
  const body = lobes(a, b, 0, 0, 3 * sin(t), true);
  const buds = [[-1.23, 39], [.77, 33], [3.51, 41]].map(([angle, size], i) => {
    const k = .5 - .5 * cos(Math.PI * clamp((progress - .18 - .045 * i) / .61));
    const pull = ease(progress, .57 + .04 * i, .23);
    const r = size * k, d = b + r - size * .72 * (1 - k) + pull * (14 + 2 * sin(t + i));
    const x = d * cos(angle), y = d * sin(angle);
    if (r > 0) body.addPath(oval(x, y, r));
    return { x, y, r, angle, k };
  });
  const hue = mix(web, C.dead, shrink);
  line(c, body, seaInk, 7);
  line(c, body, C.paper, 3.4);
  fill(c, body, hue);
  c.save();
  c.clip(body);
  stain(c, 158, 155);
  for (let i = 0; i < 8; i++) {
    const arc = new Path2D();
    arc.ellipse(0, 0, a - 5 - 3 * i, b - 2 - 3 * i, 0, -.07 + .1 * i, 2.91 - .18 * i);
    line(c, arc, wash(seaInk, .32 - .022 * i), .83);
  }
  // Three mitochondria follow the membrane out into the buds.
  const angles = [...buds.map(bud => bud.angle), -2.29, -.57, .15, 1.44, 2.27];
  for (const [i, angle] of angles.entries()) {
    const u = angle + .05 * sin(t + 3 * i);
    const d = .72 + .09 * sin(7 * i + .23 * t);
    const bud = buds[i];
    let x = a * d * cos(u), y = b * d * sin(u);
    if (bud) {
      const moved = ease(bud.k, .11, .61);
      x = lerp(x, bud.x - .38 * bud.r, moved);
      y = lerp(y, bud.y + .3 * bud.r, moved);
      chromatin(c, bud.x + .16 * bud.r, bud.y - .08 * bud.r, .32 * bud.r, angle);
    }
    mitochondrion(c, x, y, 32 - (bud ? 9 : 16) * shrink + 4 * sin(i * 4),
      { t: t + i, angle: angle + 1 + .5 * cos(i + t), alpha: .74 });
  }
  const condense = ease(progress, .26, .48);
  nucleus(c, -6, 6, 116 - 76 * shrink, { t, alpha: 1 - condense });
  faded(c, condense, () => {
    chromatin(c, -9, 4, 16, .39);
    chromatin(c, 12, -10, 10, .97);
  });
  c.restore();
  return -b - 1.5 * sin(t);
}

function fingers(c: Pen, t: number, p: Timing, pair: number) {
  tissue(c, false);
  const dock = ease(t, p.here, clamp(p.go - p.here, .6, .9));
  const gone = clamp((t - p.go) / 1.42);
  for (const side of [-1, 1]) {
    animalCell(c, side * 281, 303 + 27 * side + 4 * cos(t + side), 270, { t: t + side, alpha: .6, cut: .2 });
    animalCell(c, side * 179, 520 - 20 * side, 219, { t, alpha: .47, cut: .1 });
  }
  c.save();
  c.translate(0, 283 + 3 * sin(t * 1.17) - gone * 4);
  const top = fold(c, t, gone);
  faded(c, 1 - ease(gone, .01, .4), () => {
    receive(c, 0, top, 34, dock);
    const appear = ease(t, p.seen, .73);
    faded(c, appear, () => drift(c, t, -38 * (1 - ease(t, p.same)), lerp(-302, -212 - 14 * pair, appear), 34, top, dock));
  });
  c.restore();
}

function compare(c: Pen, t: number, p: Timing, change: number) {
  const open = Math.max(1.53, p.first - p.newt);
  const pair = ease(t, p.newt, open);
  const seam = 480 * pair;
  if (pair > 0) {
    c.save();
    c.beginPath(); c.rect(0, 0, seam, 540); c.clip();
    c.translate(240, 0);
    faded(c, ease(pair, .06, .57), () => embryo(c, t, p));
    c.restore();
  }
  c.save();
  c.beginPath(); c.rect(seam, 0, 960 - seam, 540); c.clip();
  const alone = 1 - pair;
  const zoom = 1 + alone * (.38 + .10 * ease(t, p.start, p.seen - p.start));
  c.save();
  c.translate(480 + seam / 2, 283 + 122 * alone);
  c.scale(zoom, zoom);
  c.translate(0, -283);
  fingers(c, t, p, pair);
  c.restore();
  faded(c, .34 * during(t, p.newt, p.same + .51, .61), () => {
    c.drawImage(ground("water"), 0, 0, 960, 540);
  });
  c.restore();
  if (seam > 0) line(c, `M${seam} 0V540`, C.paper, 5 * pair);
  const label = { size: 26, weight: 620, alpha: ease(t, p.newt + open - .46, .46) };
  say(c, tr("蝾螈胚胎", "Newt embryo"), 240, 452, label);
  say(c, tr("指缝", "Between fingers"), 720, 452, label);
  for (const left of [true, false]) {
    c.save();
    c.translate(left ? 240 : 720, 0);
    fate(c, left, 64, during(t, left ? p.skin : p.go, change + .09, .55));
    c.restore();
  }
}

// The relay meets a different partner on the DNA in each nucleus, as in
// the lecture's receptor drawing. The stretches of DNA stand for switches.
function inside(c: Pen, t: number, p: Timing, left: boolean) {
  const s = left ? -1 : 1;
  const dock = ease(t, p.repeat, clamp(p.listeners - p.repeat, .59, .96));
  const inward = ease(t, p.listeners, p.meaning - p.listeners + .16);
  const result = ease(t, p.meaning, .49);
  const top = 142 + 2 * sin(t * 1.3);
  const pigment = left ? C.machine : C.proton;
  const colour = left ? C.membrane : mix(C.proton, C.energy, .22);
  c.save();
  c.beginPath(); c.rect(480 + (left ? -480 : 0), 0, 480, 540); c.clip();
  c.translate(480 + 240 * s, 0);
  const near = ease(t, p.already - .4, p.body - p.already + .43);
  const zoom = .81 + .19 * near;
  c.translate(0, 250 * (1 - zoom));
  c.scale(zoom, zoom);
  c.save();
  c.translate(0, top);
  const body = new Path2D("M-342 540C-316 86 -206 0 0 0Q310 0 323 540Z");
  surface(c, body, 348, 544, mix(pigment, C.paper, .7));
  rim(c, body, C.membrane, 3.6);
  c.restore();
  const size = 1.22;
  c.save();
  c.translate(0, 320);
  c.scale(size, size);
  c.save();
  c.scale(1, .59);
  nucleus(c, 0, 0, 302, { t });
  c.restore();
  c.drawImage(cached("nuclear wash", () => plate(274, 156, p => {
    const lens = oval(137, 78, 127, 72);
    p.clip(lens);
    for (let i = 0; i < 8; i++) fill(p, oval(137, 78, 127 - 2 * i, 72 - i), wash(C.water, .3));
    bloom(p, 149, 74, 120, 48, C.paper, .91, 5);
    bloom(p, 24, 118, 90, 33, C.membrane, .18, 145);
    bloom(p, 225, 32, 79, 33, C.machine, .2, 152);
    grain(p, lens, .36);
  })), -137, -78, 274, 156);
  for (const sign of [-1, 1]) {
    const active = s === sign;
    const ink = active ? colour : C.dead;
    const mark = `M${sign * 52 - 33} 24h66`;
    line(c, mark, wash(ink, active ? .42 + .25 * near : .29), 28);
    if (active) line(c, mark, wash(ink, result * .84), 40);
  }
  dna(c, [[-109, 24], [109, 24]], {
    seq: left ? "AGGTCAACACTGTGTCAGGAACACCTTAGT" : "GCTTAGAGCACTGTGTCGTAACACCTGATA", twist: 1, t: t * .36,
  });
  machine(c, 70 * s, -7, 64, { t, shape: left ? "claw" : "round", ink: colour, open: left ? .46 : 0 });
  const start = (top - 320 + 45) / size;
  const x = 15 * s * inward, y = lerp(start, -5, inward);
  machine(c, x, y, 58, { t, shape: "double", ink: C.ink });
  machine(c, x, y, 48, { t, shape: "double", ink: relay });
  c.restore();
  receive(c, 0, top, 35, dock);
  drift(c, t, (1 - ease(t, p.body, p.repeat - p.body)) * 119 * s, 55, 35, top, dock);
  fate(c, left, 452, result * (1 - ease(t, p.end - .5, .52)));
  c.restore();
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = moments(m);
  const change = Math.max(p.go + 2.87, p.already - .84);
  const close = ease(t, change, .76);
  c.drawImage(ground("water"), 0, 0, 960, 540);
  if (close < 1) compare(c, t, p, change);
  faded(c, close, () => {
    c.drawImage(ground("water"), 0, 0, 960, 540);
    inside(c, t, p, true);
    inside(c, t, p, false);
    line(c, "M480 0V540", C.paper, 5);
  });
}
