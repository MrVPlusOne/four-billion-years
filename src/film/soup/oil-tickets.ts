// The barrel of tickets: every way that everybody could be standing is a slip of
// paper with a small drawing on it, and nearly every slip has the oil in one clump.
import type { Pen } from "../../sims/illustration";
import { bloom, brushRandom, fill, grain, hatch, line, plate } from "../../sims/illustration";
import { C, W, cached, clamp, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { tr } from "../../i18n";
import { LUMP, LUMPS, TOUCH } from "./oil-model";

export const golden = () => cached("oil", () => plate(120, 120, c => {
  const disc = new Path2D();
  disc.arc(60, 60, 56, 0, 7);
  c.fillStyle = mix(C.oil, C.paper, .16);
  c.fill(disc);
  c.save();
  c.clip(disc);
  bloom(c, 72, 86, 52, 36, mix(C.oil, C.ink, .4), .3, 4);
  bloom(c, 40, 34, 34, 26, C.paper, .5, 8);
  bloom(c, 60, 60, 44, 40, C.oil, .4, 12);
  c.restore();
  grain(c, disc, .8);
  const cuts = new Path2D();
  for (let r = 0; r < 9; r++) {
    const one = new Path2D();
    one.arc(60, 60, 52 - r * 3.6, .1 + r * .08, 1.7 - r * .1);
    cuts.addPath(one);
  }
  hatch(c, disc, cuts, wash(mix(C.oil, C.ink, .7), .55));
  line(c, disc, mix(C.oil, C.ink, .72), 3);
}));

/** A water molecule, pale, or dark where it touches oil. */
export const body = (k: number, dark: boolean) => cached(`water-${k}-${dark}`, () => plate(40, 40, c => {
  const disc = new Path2D();
  disc.arc(20, 20, 17.5, 0, 7);
  c.fillStyle = dark ? mix(C.membrane, C.ink, .12) : mix(C.membrane, "#ffffff", .9);
  c.fill(disc);
  c.save();
  c.clip(disc);
  for (let i = 0; i < 4; i++) bloom(c, 25 + 2 * i, 27 + 3 * i - 2 * k, 17 - 2 * i, 13 - 2 * i, dark ? C.ink : C.membrane, dark ? .13 : .07, 5 + k + 3 * i);
  c.restore();
  grain(c, disc, dark ? .4 : .16);
  line(c, disc, mix(C.membrane, C.ink, .55), 2.2);
}));

/** How many poses are left to a water beside oil, out of the twelve that make a full fan. */
export const FEW = 4;
/** Where those poses begin when oil lies towards `to`: turned so that no hand is wasted on it. */
export const away = (to: number) => to + Math.PI / 3 - Math.PI / 12;
/** Every pose a dancer can take, in steps of ten degrees, as faint arms around it. */
export function fan(c: Pen, x: number, y: number, first: number, poses: number, k: number, dark: boolean, bold = 1) {
  const shown = k * poses, ink = dark ? mix(C.membrane, C.ink, .12) : C.membrane;
  c.save();
  c.translate(x, y);
  for (let i = 0; i < poses; i++) {
    const near = clamp(shown - i);
    if (!near) continue;
    const arms = new Path2D(), hands = new Path2D();
    for (let arm = 0; arm < 3; arm++) {
      const a = first + i * Math.PI / 18 + arm * 2 * Math.PI / 3, l = lerp(.4, .72, near);
      arms.moveTo(.3 * Math.cos(a), .3 * Math.sin(a));
      arms.lineTo(l * Math.cos(a), l * Math.sin(a));
      hands.moveTo(l * Math.cos(a) + .055, l * Math.sin(a));
      hands.arc(l * Math.cos(a), l * Math.sin(a), .055, 0, 7);
    }
    line(c, arms, wash(ink, .62 * near), .05 * bold);
    c.fillStyle = wash(ink, .8 * near);
    c.fill(hands);
  }
  c.restore();
}

// ---- Tickets ----

/** Which way of standing a ticket shows. Those below zero have the oil scattered. */
export type Way = number;
const APART: [number, number][][] = [
  [[-5.9, -2.3], [-1.9, -2.5], [2.1, -2.2], [6, -2.4], [-4.1, 2.4], [.2, 2.2], [4.3, 2.4]],
  [[-4.2, -2.4], [-.1, -2.3], [4, -2.5], [-6, 2.3], [-2, 2.4], [2.2, 2.2], [6, 2.4]],
];
/** Where on the ticket the clump lies. The first is in the middle, as in the water that the last ticket opens into. */
const LIES: [number, number][] = [[0, 0], [-3, -1.4], [3.7, 0], [2.4, .9], [-3.4, .4], [-1.8, -.7], [3.4, -.2], [-3.2, 1.1]];
const WAYS = LIES.length;
const oils = (way: Way, aside: number): [number, number][] => {
  if (way < 0) return APART[-way - 1];
  const [x, y] = LIES[way % WAYS];
  return (way % WAYS ? LUMPS[way % WAYS - 1] : LUMP).map(([u, v]) => [u + x * aside, v + y * aside]);
};

/** A ticket's natural size, and the drawing on it: its middle, size, and units to one of the dance's. */
export const TICKET = { w: 300, h: 214 }, DRAWING = { y: 94 - TICKET.h / 2, w: 272, h: 158, unit: 17 };

/** Every ticket has the same waters on it. How many of them touch oil is what the dance itself comes to on average. */
const WATERS = 45, HELD = { apart: 35, lump: 10 };
/** The waters around the oils. The third number, for those that touch oil, is the direction in which it lies. */
function waters(all: [number, number][], way: Way) {
  const random = brushRandom(31 + 17 * (way + 3)), out: [x: number, y: number, held?: number][] = [];
  const oily = (x: number, y: number) => Math.min(...all.map(o => Math.hypot(x - o[0], y - o[1])));
  const room = (x: number, y: number) => Math.min(9, ...out.map(p => Math.hypot(x - p[0], y - p[1]) - (p[2] === undefined ? 0 : .1)));
  if (way < 0) all.forEach(([x, y]) => {
    for (let k = 0, turn = 7 * random(); k < HELD.apart / all.length; k++) {
      const a = turn + (k + .25 * (random() - .5)) * 2 * Math.PI / 5;
      out.push([x + TOUCH * Math.cos(a), y + TOUCH * Math.sin(a), a + Math.PI]);
    }
  });
  else {
    const rim = all.flatMap(([x, y]) => Array.from({ length: 40 }, (_, k): [number, number, number] => {
      const a = k * Math.PI / 20;
      return [x + TOUCH * Math.cos(a), y + TOUCH * Math.sin(a), a + Math.PI];
    })).filter(([x, y]) => oily(x, y) > TOUCH - .01 && Math.abs(x) < 7.4 && Math.abs(y) < 4.1);
    while (out.length < HELD.lump) out.push(rim.reduce((a, b) => room(b[0], b[1]) > room(a[0], a[1]) ? b : a));
  }
  // The others spread through what is left, each in the emptiest place of many.
  while (out.length < WATERS) {
    let best: [number, number] = [0, 0], most = -9;
    for (let n = 0; n < 700; n++) {
      const x = 15 * (random() - .5), y = 8.2 * (random() - .5), free = Math.min(room(x, y), oily(x, y) - .75);
      if (free > most) [best, most] = [[x, y], free];
    }
    out.push(best);
  }
  return out;
}

const slip = (way: Way, word: boolean) => cached(`ticket-${way}-${word}`, () => plate(TICKET.w, TICKET.h, c => {
  const { w, h } = TICKET, edge = new Path2D(`M12 3H${w - 12}Q${w - 3} 3 ${w - 3} 12V${h / 2 - 11}A11 11 0 0 0 ${w - 3} ${h / 2 + 11}V${h - 12}Q${w - 3} ${h - 3} ${w - 12} ${h - 3}H12Q3 ${h - 3} 3 ${h - 12}V${h / 2 + 11}A11 11 0 0 0 3 ${h / 2 - 11}V12Q3 3 12 3Z`);
  fill(c, edge, C.paper);
  grain(c, edge, .3);
  const long = word ? DRAWING.h : h - 30, inside = new Path2D();
  inside.roundRect(w / 2 - DRAWING.w / 2, 15, DRAWING.w, long, 5);
  c.save();
  c.clip(inside);
  c.drawImage(ground("water"), 0, 0, 480, 270);
  c.translate(w / 2, 15 + long / 2);
  // Without its word a ticket is one of a heap, half covered: its clump is drawn larger and nearer to the middle.
  const larger = word || way < 0 ? 1 : 1.3;
  c.scale(DRAWING.unit * larger, DRAWING.unit * larger);
  const all = oils(way, word ? 1 : .2);
  waters(all, way).forEach(([x, y, held], i) => {
    fan(c, x, y, held === undefined ? i * .4 : away(held), held === undefined ? 12 : FEW, 1, held !== undefined, 1.5);
    c.drawImage(body(i % 3, held !== undefined), x - .37, y - .37, .74, .74);
  });
  for (const [x, y] of all) c.drawImage(golden(), x - .96, y - .96, 1.92, 1.92);
  c.restore();
  line(c, inside, wash(C.ink, .7), 1.4);
  line(c, edge, C.ink, 2.6);
  if (word) say(c, way < 0 ? tr("散开", "Scattered") : tr("聚成一团", "Clump"), w / 2, 192, { size: 29, weight: 700, halo: false, color: way < 0 ? mix(C.membrane, C.ink, .3) : mix(C.oil, C.ink, .62) });
}));

/** A ticket `w` wide around (x, y). `word` is how much of what it says is shown rather than a larger drawing. */
export function ticket(c: Pen, way: Way, x: number, y: number, w: number, turn = 0, word = 1) {
  const h = w * TICKET.h / TICKET.w;
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  if (word < 1) c.drawImage(slip(way, false), -w / 2, -h / 2, w, h);
  faded(c, word, () => c.drawImage(slip(way, true), -w / 2, -h / 2, w, h));
  c.restore();
}

// ---- The barrel ----

/** Its mouth, and how far down it goes. */
export const MOUTH = { x: W / 2, y: 352, rx: 350, ry: 60 }, DEEP = 330;
/** Half its width at a depth: staves bulge, and the foot is narrower. */
const half = (y: number) => MOUTH.rx + 34 * Math.sin(Math.PI * y / DEEP) - 34 * y / DEEP;
/** The near side of a level ring at depth `y`, from left to right or back. */
const rim = (p: Path2D, y: number, back = false) => {
  for (let i = 0; i <= 40; i++) {
    const a = Math.PI * (back ? i : 40 - i) / 40;
    p.lineTo(half(y) * Math.cos(a), y + MOUTH.ry * Math.sin(a));
  }
};
const WOOD = "#b98a56";
const PAD = 420;

const front = () => cached("barrel", () => plate(2 * PAD, DEEP + 90, c => {
  c.translate(PAD, 10);
  const wall = new Path2D(), dark = mix(WOOD, C.ink, .62);
  rim(wall, 0);
  for (let y = 0; y <= DEEP; y += 10) wall.lineTo(half(y), y);
  rim(wall, DEEP, true);
  for (let y = DEEP; y >= 0; y -= 10) wall.lineTo(-half(y), y);
  wall.closePath();
  fill(c, wall, mix(WOOD, C.paper, .22));
  c.save();
  c.clip(wall);
  const random = brushRandom(14), n = 15;
  for (let i = 0; i < n; i++) {
    // Each stave takes the light a little differently.
    const a = Math.PI * (1 - i / n), b = Math.PI * (1 - (i + 1) / n), stave = new Path2D();
    for (let y = 0; y <= DEEP; y += 10) stave.lineTo(half(y) * Math.cos(a), y + MOUTH.ry * Math.sin(a));
    for (let y = DEEP; y >= 0; y -= 10) stave.lineTo(half(y) * Math.cos(b), y + MOUTH.ry * Math.sin(b));
    fill(c, stave, wash(i % 2 ? dark : C.paper, .06 + .1 * random()));
    line(c, stave, wash(dark, .75), 1.6);
    for (let q = 0; q < 3; q++) {
      const u = lerp(a, b, .2 + .6 * random()), from = DEEP * random(), long = 40 + 90 * random(), vein = new Path2D();
      for (let y = from; y < from + long; y += 8) vein.lineTo(half(y) * Math.cos(u) + 1.5 * Math.sin(y * .1), y + MOUTH.ry * Math.sin(u));
      line(c, vein, wash(dark, .3), 1);
    }
  }
  bloom(c, 250, 200, 150, 230, dark, .4, 6);
  bloom(c, -300, 220, 90, 230, dark, .26, 9);
  bloom(c, -90, 150, 130, 150, C.paper, .3, 12);
  grain(c, wall, .6);
  for (const [y, h] of [[52, 30], [238, 30]]) {
    const hoop = new Path2D();
    rim(hoop, y);
    rim(hoop, y + h, true);
    hoop.closePath();
    fill(c, hoop, mix(C.machine, C.ink, .3));
    c.save();
    c.clip(hoop);
    bloom(c, -120, y + 60, 170, 40, C.paper, .4, 5);
    c.restore();
    grain(c, hoop, .5);
    line(c, hoop, C.ink, 2);
  }
  c.restore();
  line(c, wall, C.ink, 3);
  const lip = new Path2D();
  rim(lip, 0);
  rim(lip, 13, true);
  lip.closePath();
  fill(c, lip, mix(WOOD, C.paper, .5));
  line(c, lip, C.ink, 2.2);
}));

const WIDE = 128;
/** Where each ticket lies in the heap, from the back to the front. One of them, far from the middle, is a rare one. */
export const HEAP = (() => {
  const random = brushRandom(77), all: { x: number; y: number; turn: number; way: Way }[] = [];
  for (const [y, wide, n] of [[196, 190, 4], [243, 262, 6], [292, 296, 7], [343, 292, 7]]) for (let i = 0; i < n; i++)
    all.push({ x: W / 2 + lerp(-wide, wide, (i + .5 + .3 * (random() - .5)) / n), y: y + 20 * (random() - .5), turn: .6 * (random() - .5), way: (all.length * 5 + 1) % WAYS });
  all[14].way = -2;
  return all;
})();

/** The barrel in its own place on the frame, heaped with tickets that jump when it is knocked. `there` says how much of ticket i has arrived. */
export function barrel(c: Pen, t: number, jolt: number, there: (i: number) => number) {
  const shake = 7 * jolt * Math.sin(38 * t);
  c.save();
  c.translate(shake, 0);
  const mouth = new Path2D();
  mouth.ellipse(MOUTH.x, MOUTH.y, MOUTH.rx, MOUTH.ry, 0, 0, 7);
  fill(c, mouth, mix(WOOD, C.ink, .66));
  line(c, mouth, C.ink, 3);
  line(c, mouth, mix(WOOD, C.paper, .35), 1.2);
  HEAP.forEach((p, i) => faded(c, there(i), () => ticket(c, p.way, p.x, p.y - 9 * jolt * Math.abs(Math.sin(21 * t + 2 * i)) + .7 * Math.sin(1.7 * t + i), WIDE, p.turn + .05 * jolt * Math.sin(27 * t + i), 0)));
  c.drawImage(front(), MOUTH.x - PAD, MOUTH.y - 10, 2 * PAD, DEEP + 90);
  c.restore();
}
/** How hard a knock still shakes, some seconds after it. */
export const settling = (since: number) => since < 0 ? 0 : Math.exp(-4.5 * since) * ease(since, 0, .05);
export const HEAP_WIDE = WIDE;
