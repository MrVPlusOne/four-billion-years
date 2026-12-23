// What is copied: from a family portrait into one hand, down to a stretch of DNA
// that outlives everyone who carries it. Then the pieces that copy only
// themselves, and how much of the whole genome they have left behind.
import { brushRandom, fill, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, drawn, during, ease, faded, ground, lerp, mix, say, tenfold } from "../kit";
import { lang, tr } from "../../i18n";
import { CHILDREN, GRANDPARENTS, PALM, PARENTS, PIECE, REACH, RISE, TURN, YOU, backbones, band, bead, cell, forebear, jitter, nucleus, pavement, raised, shade, stand, stretch, thread, type Person, type Place } from "./genes-art";

export function paint(c: Pen, t: number, m: Moments) {
  const passing = m("genes", "人一代换一代", "People come and go");
  const landed = passing + .7, page = m("genome");
  c.drawImage(ground(), 0, 0, W, H);
  if (t < landed) {
    const dive = m.end("who") - .3;
    const zoom = tenfold(1, DEEPEST, ease(t, dive, landed - dive));
    if (zoom < 60) family(c, t, m, zoom);
    if (zoom > 5) inside(c, t, zoom);
    return;
  }
  if (t < m("jump") + 2) generations(c, t, m);
  if (t < page + 2.9) ribbon(c, t, m);
  if (t > page) genome(c, t, m);
  words(c, t, m);
}

// ———— The family ————

const VANISH = 62;
interface Row { depth: number; mist: number; people: { p: Person; name: string; x: number; y: number; scale: number }[] }
const rowOf = (depth: number, mist: number, y: number, scale: number, xs: number[], who: (i: number) => Person, name: string): Row =>
  ({ depth, mist, people: xs.map((x, i) => ({ p: who(i), name: name + i, x, y: y + 5 * Math.sin(i * 2.6), scale })) });
const spread = (n: number, from: number, to: number) => Array.from({ length: n }, (_, i) => lerp(from, to, i / (n - 1)));
const ROWS: Row[] = [
  rowOf(4.6, .6, 46, .32, spread(17, -10, 970), i => forebear(i + 9), "far"),
  rowOf(3.2, .38, 84, .5, spread(9, 20, 940), forebear, "great"),
  rowOf(2.2, .16, 138, .74, [112, 366, 602, 850], i => GRANDPARENTS[i], "grand"),
  rowOf(1.5, 0, 208, 1, [262, 716], i => PARENTS[i], "parent"),
];
const WAVING: Person = { ...YOU, waving: true };
const YOU_AT = { x: 482, y: 292, scale: 1.3 };
const HAND: [number, number] = [YOU_AT.x + PALM[0] * YOU_AT.scale, YOU_AT.y + PALM[1] * YOU_AT.scale];

/** Generation upon generation, seen while backing away from the oldest to you. Everyone stops when the question comes. */
function family(c: Pen, t: number, m: Moments, zoom: number) {
  const parents = m("who", "你跟你的父母", "you aren't a copy"), children = m("who", "你的孩子", "your children"), what = m("who", "到底是什么", "what exactly");
  const near = lerp(1.95, 0, ease(t, m("who") - .4, parents - m("who") + .6));
  const still = 1 - ease(t, what, .8);
  const q = ease(Math.log(zoom), 0, 2.2);
  const [px, py] = HAND, sx = lerp(px, W / 2, q), sy = lerp(py, H / 2, q);
  camera(c, px - (sx - W / 2) / zoom, py - (sy - H / 2) / zoom, zoom, () => {
    const veil = (k: number) => faded(c, k, () => { c.fillStyle = C.paper; c.fillRect(-200, -100, W + 400, H + 200); });
    const sway = (i: number) => still * 1.6 * Math.sin(t * 1.3 + i * 1.9);
    ROWS.forEach((row, r) => {
      const away = row.depth - near;
      if (away > .3) {
        const k = row.depth / away;
        faded(c, clamp((away - .3) / .35), () => row.people.forEach(({ p, name, x, y, scale }, i) =>
          stand(c, p, name, W / 2 + (x - W / 2) * k, VANISH + (y - VANISH) * k + sway(i + r) * k, scale * k, row.mist, scale)));
      }
      if (r < 3) veil(r === 2 ? .34 * ease(t, parents, .7) : .1);
      if (r === 3) veil(.62 * ease(t, children, .8) + .2 * ease(t, what, .8));
    });
    if (near < .75) {
      const k = 1 / (1 - near), y = VANISH + (YOU_AT.y - VANISH) * k + sway(3) * .7;
      const x = W / 2 + (YOU_AT.x - W / 2) * k, scale = YOU_AT.scale * k;
      faded(c, clamp((.75 - near) / .35), () => {
        raised(c, x, y, scale);
        stand(c, WAVING, "you", x, y, scale, 0, YOU_AT.scale);
      });
    }
    CHILDREN.forEach((p, i) => {
      const up = ease(t, children + i * .3, 1);
      const x = [312, 792][i], y = [402, 428][i] + 240 * (1 - up) + sway(i * 2 + 5), scale = [1.02, .88][i];
      if (!up) return;
      stand(c, p, `child${i}`, x, y, scale);
      faded(c, .8 * ease(t, what, .8), () => shade(c, p, `child${i}`, C.paper, x, y, scale));
    });
  });
}

// ———— Down through the hand ————

/** How many times larger the DNA is than the family, once the camera has arrived. */
const DEEPEST = 40200;
/** Magnification at which each thing on the way fills the frame. */
const SKINFUL = 14, CELL = 140, NUCLEUS = 378, FIBRE = 1890;

/** Skin, a cell, its nucleus, a chromosome's thread unwinding from its beads, and the helix, each inside the last. */
function inside(c: Pen, t: number, zoom: number) {
  const at = (scale: number, paint: () => void) => camera(c, 0, 0, scale, paint);
  const tile = (img: HTMLCanvasElement, w: number, h: number) => c.drawImage(img, -w / 2, -h / 2, w, h);
  if (zoom < NUCLEUS * 5) {
    faded(c, clamp(Math.log(zoom / 5) / 1.1), () => {
      if (zoom < CELL * 4) at(zoom / SKINFUL, () => tile(pavement(), 1500, 960));
      faded(c, clamp(Math.log(zoom / 13) / .9), () => {
        at(zoom / CELL, () => tile(cell(), 640, 640));
        at(zoom / NUCLEUS, () => tile(nucleus(), 660, 660));
      });
    });
  }
  const seen = clamp(Math.log(zoom / FIBRE / .34) / .5);
  if (!seen) return;
  faded(c, seen, () => {
    const scale = zoom / FIBRE, deep = 1 - ease(Math.log(scale), .3, 2.3);
    c.drawImage(ground(), 0, 0, W, H);
    faded(c, deep, () => {
      c.fillStyle = mix(C.machine, C.water, .74);
      c.fillRect(0, 0, W, H);
      // More of the same thread, further back.
      camera(c, 0, 0, scale ** .8, () => {
        for (let i = 0; i < 12; i++) {
          const x = 900 * jitter(i * 3 + 1), y = (i & 1 ? 1 : -1) * (70 + 60 * i), lean = 260 * jitter(i + 8);
          thread(c, new Path2D(`M${x - 900} ${y - lean}C${x - 400} ${y + 160} ${x + 300} ${y - 190} ${x + 900} ${y + lean}`), mix(C.machine, C.water, .42 + .035 * i), 46 - 1.5 * i);
        }
      });
    });
    const apart = 62 + 90 * ease(Math.log(scale), -1, 2.6);
    camera(c, 0, 0, scale * 5 / 21.3, () => helix(c, -20, 20 + SPAN, { zoom: scale * 5 / 21.3, open: 0, gold: 1, t }));
    at(scale, () => {
      const many = Math.ceil(W / 2 / scale / apart) + 1;
      for (let i = -many; i < many; i++) {
        const x = (i + .5) * apart, y = (i & 1 ? 1 : -1) * 13;
        c.drawImage(bead(), x - 38, y - 38, 76, 76);
      }
    });
  });
}

// ———— DNA ————

const GENE = "GATTACCGTGCATTCA", SPAN = GENE.length;
const PARTNER: Record<string, string> = { A: "T", T: "A", G: "C", C: "G" };
const letter = (i: number) => i >= 0 && i < SPAN ? GENE[i] : "ACGT"[Math.floor((jitter(i * 1.7 + 4) + .5) * 4)];

interface Look {
  zoom: number;
  /** How far the gene is untwisted, so that its letters lie flat. */
  open: number;
  /** How strongly the gene is marked. */
  gold: number;
  t: number;
}

/** A straight stretch seen close up. Letter 0 of the gene starts at −SPAN/2 letters from the origin. */
function helix(c: Pen, from: number, to: number, look: Look) {
  const half = SPAN / 2, mid = half;
  const reach = Math.ceil(W / 2 / look.zoom / RISE) + 2;
  from = Math.max(mid - reach, -260);
  to = Math.min(mid + reach, 260 + SPAN);
  const place: Place = i => [(i - mid) * RISE, 0, 0];
  const soft = (d: number) => d < half ? d : half + (d - half);
  const turn = (i: number) => {
    const d = Math.abs(i - mid), side = Math.sign(i - mid);
    const flat = clamp(d - half + 1.5, 0, 3) ** 2 / 6 + Math.max(0, d - half - 1.5);
    return TURN * side * lerp(soft(d), flat, look.open) + .05 * Math.sin(look.t * 1.1) + (1 - look.open) * .5;
  };
  const near = clamp((look.zoom - .8) / 1.4);
  const bone = mix(C.ink, C.paper, .14), core = mix(C.membrane, C.paper, .72), pale = mix(C.ink, C.paper, .5);
  const wide = lerp(3.4, 2.3, near);
  backbones(c, from, to, place, turn, pale, C.paper, wide * .85, false, look.zoom > 2 ? .2 : .5);
  if (near < 1) faded(c, 1 - near, () => band(c, from, to, place, turn, mix(C.membrane, C.paper, .8)));
  if (look.gold) faded(c, look.gold, () => band(c, 0, SPAN, place, turn, mix(C.energy, C.paper, .52)));
  if (near < 1) faded(c, (1 - near) * clamp(look.zoom * 2), () => {
    const rungs = new Path2D();
    for (let i = Math.ceil(from) + .5; i < to; i++) {
      const y = REACH * Math.cos(turn(i));
      rungs.moveTo((i - mid) * RISE, y);
      rungs.lineTo((i - mid) * RISE, -y);
    }
    line(c, rungs, mix(C.ink, C.paper, .45), 1.1);
  });
  if (near) faded(c, near, () => { for (let i = Math.ceil(from); i < to; i++) pair(c, i, (i + .5 - mid) * RISE, turn(i + .5), look); });
  backbones(c, from, to, place, turn, bone, core, wide, true, look.zoom > 2 ? .2 : .5);
  if (look.gold) faded(c, look.gold, () => {
    for (const front of [false, true]) backbones(c, 0, SPAN, place, turn, mix(C.energy, C.ink, .45), C.energy, wide * (front ? 1.25 : .8), front, .2);
  });
}

/** Two letters that fit each other, joined in the middle. A and G are the longer ones. */
function pair(c: Pen, i: number, x: number, angle: number, look: Look) {
  const face = Math.cos(angle), inGene = i >= 0 && i < SPAN;
  const top = letter(i);
  for (const side of [-1, 1]) {
    const it = side < 0 ? top : PARTNER[top], long = it === "A" || it === "G";
    const end = side * REACH * face * .97, seam = (top === "A" || top === "G" ? 1 : -1) * REACH * .13 * face;
    const inner = seam - Math.sign(end) * -.35, y0 = Math.min(inner, end), h = Math.abs(end - inner);
    if (h < .5) continue;
    const tint = long ? mix(C.energy, C.paper, inGene ? .55 : .86) : mix(C.membrane, C.paper, inGene ? .8 : .84);
    c.fillStyle = inGene && look.gold > .5 ? mix(C.energy, C.paper, long ? .5 : .68) : tint;
    c.strokeStyle = mix(C.ink, C.paper, .3);
    c.lineWidth = .24;
    c.beginPath();
    c.roundRect(x - RISE * .42, y0, RISE * .84, h, .9);
    c.fill();
    c.stroke();
    const show = clamp((Math.abs(face) - .4) / .3);
    if (!show) continue;
    c.save();
    c.translate(x, (inner + end) / 2);
    c.scale(1, Math.abs(face));
    say(c, it, 0, .2, { size: 5.4, weight: 650, halo: false, alpha: show });
    c.restore();
  }
}

const LINE: [Person, string][] = [[forebear(0), "great0"], [GRANDPARENTS[1], "grand1"], [GRANDPARENTS[2], "grand2"], [PARENTS[0], "parent0"], [YOU, "you"], [CHILDREN[0], "child0"]];

/** People come and go behind it. The marked stretch stays as it is, letter for letter. */
function generations(c: Pen, t: number, m: Moments) {
  const from = m("genes", "人一代换一代", "People come and go"), to = m("genes", "一个基因", "called a gene");
  const each = (to - from) / (LINE.length - .4);
  LINE.forEach(([p, name], i) => {
    const at = from + .3 + i * each * .94, k = during(t, at, at + each * 1.6, each * .62);
    const x = lerp(150, 810, i / (LINE.length - 1)) + 26 * (t - at) / each;
    faded(c, k, () => stand(c, p, `${name}`, x, p.child ? 112 : 98, p.child ? 1.4 : 1.45, .46));
  });
}

// ———— The long ribbon ————

/** The DNA runs back and forth. Its turns on the left are in view, those on the right are far away. */
const CLOSE = 1.3, PITCH = 125, BEND = Math.PI * PITCH / 2, LEFT = -168, UNIT = PITCH / 10.5, LANE = 414 * UNIT, PERIOD = LANE + BEND;
const GENE_X = 62, ORIGIN = GENE_X - LEFT;
function lanes(s: number): [number, number, number] {
  const n = Math.floor(s / PERIOD), u = s - n * PERIOD, back = n & 1, y = n * PITCH;
  if (u <= LANE) return back ? [LEFT + LANE - u, y, Math.PI] : [LEFT + u, y, 0];
  const a = (u - LANE) / (PITCH / 2), out = Math.sin(a) * PITCH / 2;
  return [back ? LEFT - out : LEFT + LANE + out, y + (1 - Math.cos(a)) * PITCH / 2, back ? Math.PI - a : a];
}
/** The letter at a spot of the picture, before anything has moved in. */
const spot = (lane: number, x: number) =>
  ((lane & 1 ? lane * PERIOD + LANE - (x - LEFT) : lane * PERIOD + x - LEFT) - ORIGIN) / RISE + SPAN / 2;

const FLIGHT = 1;
interface Slot {
  /** The letter it sits in front of. */
  b: number;
  /** When the ribbon starts to open for it, and to close again behind it. Absent if it was always there. */
  opens?: number;
  leaves?: number;
}
interface Flight {
  from: Slot;
  to: Slot;
  /** When it lifts off, and when it sets out for its new place. */
  lift: number;
  go: number;
  copy: boolean;
  /** 1 when it flies over the ribbon, −1 when it passes underneath. */
  side: number;
}

/** Two pieces that were always there. One leaves a copy, one moves itself. Then the first moves too. */
let plan: { slots: Slot[]; flights: Flight[] } | undefined;
function jumps(m: Moments) {
  if (plan) return plan;
  const copy = m("jump", "有的给自己多抄", "Some make"), cut = m("jump", "有的把自己整段", "Others cut"), land = m("jump", "插到别处", "which lands"), name = m("jump", "这叫跳跃基因", "They're called");
  const first: Slot = { b: spot(0, -5) }, second: Slot = { b: spot(-1, -40), leaves: cut + 1 };
  const slots = [first, second], flights: Flight[] = [];
  const jump = (from: Slot, lane: number, x: number, lift: number, go: number, copied = true) => {
    const to: Slot = { b: spot(lane, x), opens: go + FLIGHT - .75 };
    slots.push(to);
    flights.push({ from, to, lift, go, copy: copied, side: lift > name - 1 && lane > 0 ? -1 : 1 });
    return to;
  };
  jump(first, 1, 320, copy + .1, land);
  jump(second, 0, 150, cut + .3, land + .25, false);
  // One hop more, so that three are in view when the question comes: any more would give its answer away.
  first.leaves = name + .5;
  jump(first, -1, 110, name - .1, name + .4, false);
  slots.sort((p, q) => p.b - q.b);
  return plan = { slots, flights };
}
const opening = (s: Slot, t: number) => (s.opens === undefined ? 1 : ease(t, s.opens, .5)) * (s.leaves === undefined ? 1 : 1 - ease(t, s.leaves, .6));

/** Left edge of the whole page once it has come to rest, clear of the choices beside it. */
const REST = 252;

/** Where the camera is over the ribbon and, once it has pulled back, over the page it is part of. */
function view(t: number, m: Moments): [x: number, y: number, zoom: number] {
  const back = m("jump") + .1, far = m("genome");
  if (t < far) {
    const k = ease(t, back, 2.1), zoom = tenfold(5, CLOSE, k), part = (1 / zoom - .2) / (1 / CLOSE - .2);
    return [GENE_X * (1 - part), 0, zoom];
  }
  const zoom = tenfold(CLOSE, 1 / UNIT, ease(t, far, 2.7)), part = (1 / zoom - 1 / CLOSE) / (UNIT - 1 / CLOSE);
  return [(LEFT + (W / 2 - REST) * UNIT) * part, -5.25 * UNIT * part, zoom];
}

function ribbon(c: Pen, t: number, m: Moments) {
  const [x, y, zoom] = view(t, m), rest = 1 - clamp(Math.log(.5 / zoom) / .8);
  const jump = m("jump"), body = m("jump", "对身体没有", "does nothing"), red = ease(t, m("jump", "真有这样", "such pieces"), .5) * (1 - ease(t, m("genome"), .8));
  const marked = ease(t, m("genes", "人一代换一代", "People come and go") + .1, .6), flat = marked * (1 - ease(t, jump, 1.1));
  faded(c, rest, () => camera(c, x, y, zoom, () => {
    if (zoom > 2.4) {
      const look = { zoom, open: flat, gold: marked, t };
      c.save();
      c.translate(GENE_X, 0);
      helix(c, 0, SPAN, look);
      c.restore();
      if (zoom > 4.99) return;
    }
    faded(c, clamp((3.4 - zoom) / 1), () => {
      stand(c, YOU, "you-small", -296, 58, .8);
      const spoken = ease(t, body, .5) * (1 - ease(t, m("genome"), .4));
      say(c, tr("身体", "The body"), -292, -38, { size: 19, weight: 650, alpha: spoken });
      say(c, tr("什么也没得到", "gets nothing"), -292, -14, { size: 19, alpha: spoken });
      strands(c, t, m, x, zoom, red);
    });
  }));
}

function strands(c: Pen, t: number, m: Moments, cx: number, zoom: number, red: number) {
  const { slots, flights } = jumps(m), mid = SPAN / 2, wide = PIECE * RISE;
  const sway = .05 * Math.sin(t * 1.1) + .5;
  const piece = (from: number, to: number, place: Place, turn: (i: number) => number, ink?: string, k = 1) => stretch(c, from, to, place, turn, ink, k);
  // Whatever moves in pushes its neighbours away from the gene, which stays put.
  const seen = 480 / zoom + cx - LEFT + 30, windows = [-4, -2, 0, 2, 4].map(n => [n * PERIOD - BEND - seen, n * PERIOD + seen]);
  const run = (b0: number, b1: number, shift: number) => {
    const s0 = ORIGIN + (b0 - mid) * RISE + shift;
    for (const [lo, hi] of windows) {
      const from = Math.max(b0, b0 + (lo - s0) / RISE), to = Math.min(b1, b0 + (hi - s0) / RISE);
      if (from < to) piece(from, to, i => lanes(s0 + (i - b0) * RISE), i => TURN * (i - mid) + sway, undefined);
    }
  };
  const starts = new Map<Slot, number>();
  let shift = 0, b = 0;
  for (const s of slots.filter(s => s.b > 0)) {
    run(b, s.b, shift);
    starts.set(s, ORIGIN + (s.b - mid) * RISE + shift);
    shift += wide * opening(s, t);
    b = s.b;
  }
  run(b, b + 9000, shift);
  shift = 0, b = 0;
  for (const s of slots.filter(s => s.b < 0).reverse()) {
    run(s.b, b, shift);
    shift -= wide * opening(s, t);
    starts.set(s, ORIGIN + (s.b - mid) * RISE + shift);
    b = s.b;
  }
  run(b - 9000, b, shift);
  // The gene from before, still one of many.
  piece(0, SPAN, i => lanes(ORIGIN + (i - mid) * RISE), i => TURN * (i - mid) + sway, mix(C.energy, C.paper, .4), 1 - ease(t, m("genome"), .8));

  const seat = (s: Slot): Place => i => lanes(starts.get(s)! + i * RISE);
  const middle = (s: Slot) => lanes(starts.get(s)! + wide * opening(s, t) / 2);
  const arrival = new Map(flights.map(f => [f.to, f.go + FLIGHT]));
  const departure = new Map(flights.filter(f => !f.copy).map(f => [f.from, f.lift]));
  for (const s of slots) if (t >= (arrival.get(s) ?? 0) && t < (departure.get(s) ?? Infinity)) {
    piece(0, PIECE, seat(s), i => TURN * (s.b + i - mid) + sway, red > 0 ? C.selfish : undefined, red);
  }
  could(c, t, m);
  for (const f of flights) {
    if (t < f.lift || t >= f.go + FLIGHT) continue;
    const up = ease(t, f.lift, .75), k = ease(t, f.go, FLIGHT), [ax, ay] = middle(f.from), [bx, by] = middle(f.to);
    const bob = 2.5 * Math.sin((t - f.lift) * 3) * up * (1 - k);
    const px = lerp(ax, bx, k), py = lerp(ay - 50 * up * f.side, by, k) + bob - Math.sin(Math.PI * k) * 34 * f.side, tilt = Math.sin(2 * Math.PI * k) * .16 * Math.sign(bx - ax);
    // A copy is written out letter by letter. A piece that cuts itself out leaves whole.
    const until = f.copy ? PIECE * clamp((t - f.lift) / .8) : PIECE;
    const place: Place = i => { const d = (i - PIECE / 2) * RISE; return [px + Math.cos(tilt) * d, py + Math.sin(tilt) * d, tilt]; };
    const twist = (i: number) => TURN * (f.from.b + i - mid) + sway;
    // A thin pale edge lifts it off the ribbon it passes over.
    for (const front of [false, true]) backbones(c, 0, until, place, twist, C.paper, C.paper, 7, front);
    piece(0, until, place, twist, C.selfish);
  }
  // Two snips, one at either end.
  for (const f of flights) if (!f.copy) {
    const k = during(t, f.lift - .3, f.lift + .45, .2), [x, y] = middle(f.from);
    for (const side of [-1, 1]) drawn(c, `M${x + side * wide / 2 + 5} ${y - 31}L${x + side * wide / 2 - 5} ${y + 31}`, 64, k, C.ink, 3);
  }
}

/** Only a thought so far: the places where more copies of a stretch could be, in outline. */
function could(c: Pen, t: number, m: Moments) {
  const more = m("jump", "只要能多留", "If it can"), spread = m("jump", "它也可能越来越多", "it can spread"), gone = m("jump", "真有这样", "And such pieces");
  const places: [number, number][] = [[0, 215], [-1, -70], [1, 40], [-1, 75], [1, 185], [0, -95], [-1, 220], [1, -105], [1, 325]];
  places.forEach(([lane, x], i) => {
    const at = i < 2 ? more + .5 + i * .5 : spread + (i - 2) * .16;
    const k = ease(t, at, .45) * (1 - ease(t, gone - .1, .45));
    if (!k) return;
    const w = SPAN * RISE * lerp(.8, 1, k), box = new Path2D();
    box.roundRect(x - w / 2, lane * PITCH - 22, w, 44, 10);
    faded(c, k, () => {
      faded(c, .45, () => fill(c, box, mix(C.energy, C.paper, .4)));
      c.save();
      c.setLineDash([7, 6]);
      line(c, box, mix(C.energy, C.ink, .3), 2.2);
      c.restore();
    });
  });
}

// ———— The whole genome as a page ————

const ROWS_OF_PAGE = 40, COLS = 360, CELLS = ROWS_OF_PAGE * COLS, TICK = 1.15, LEADING = 10.5, BAND = 8;
const PAGE_W = COLS * TICK, PAGE_H = ROWS_OF_PAGE * LEADING;
/** Exactly 45% and 1.5% of the page: thirty rows of the bar against one. */
const JUMPED = CELLS * .45, CODING = CELLS * .015, BAR = 216;
/** Where the bar stands, clear of the page, and how wide one letter is in it. */
const BESIDE = 548, BIT = 1.5;

interface Mark { row: number; col: number; len: number; luck: number; first: number }
function survey() {
  const rand = brushRandom(2024), taken = new Uint8Array(CELLS), coding: Mark[] = [], jumped: Mark[] = [];
  while (coding.length < CODING) {
    const i = Math.floor(rand() * CELLS);
    if (taken[i]) continue;
    taken[i] = 2;
    coding.push({ row: Math.floor(i / COLS), col: i % COLS, len: 1, luck: rand(), first: 0 });
  }
  let left = JUMPED;
  while (left > 0) {
    // Stretches long enough to be seen as pieces. Single specks would make the page shimmer.
    const i = Math.floor(rand() * CELLS), col = i % COLS, want = Math.min(left, 3 + Math.floor(rand() ** 2 * 26));
    let len = 0;
    while (len < want && col + len < COLS && !taken[i + len]) taken[i + len++] = 1;
    if (!len) continue;
    left -= len;
    jumped.push({ row: Math.floor(i / COLS), col, len, luck: rand(), first: 0 });
  }
  for (const marks of [coding, jumped]) {
    marks.sort((a, b) => a.row - b.row || a.col - b.col);
    let n = 0;
    for (const k of marks) { k.first = n; n += k.len; }
  }
  return { coding, jumped };
}
let marks: ReturnType<typeof survey> | undefined;

const sheet = () => cached("genome-page", () => plate(PAGE_W + 24, PAGE_H + 4, c => {
  c.translate(12, 2);
  const rand = brushRandom(77), faint = (k: number) => mix(mix(C.ink, C.membrane, .45), C.paper, k);
  // Forty dark lines on white vibrate before the eye. These are close in tone to the page between them.
  c.fillStyle = faint(.92);
  c.fillRect(0, 1.5, PAGE_W, PAGE_H - LEADING + BAND);
  c.fillStyle = faint(.8);
  for (let r = 0; r < ROWS_OF_PAGE; r++) {
    c.fillRect(0, r * LEADING + 1.5, PAGE_W, BAND);
    if (r === ROWS_OF_PAGE - 1) break;
    const x = r & 1 ? 0 : PAGE_W, y = r * LEADING + 1.5 + BAND / 2;
    line(c, `M${x} ${y}A${LEADING / 2} ${LEADING / 2} 0 0 ${r & 1 ? 0 : 1} ${x} ${y + LEADING}`, faint(.7), 1.6);
  }
  const inks = [.62, .68, .73, .77].map(faint);
  for (let r = 0; r < ROWS_OF_PAGE; r++) for (let i = 0; i < COLS; i++) {
    c.fillStyle = inks[Math.floor(rand() * 4)];
    c.fillRect(i * TICK + .2, r * LEADING + 1.5 + BAND * .14, TICK * (.4 + .3 * rand()), BAND * .72);
  }
}));

/** Everything at once. Then what the jumping pieces left lights up, and is gathered beside the part that spells proteins. */
function genome(c: Pen, t: number, m: Moments) {
  const [x, y, zoom] = view(t, m), here = clamp(Math.log(zoom / .62) / Math.log(.28 / .62));
  const told = m("bar"), aside = ease(t, told, .5);
  if (t < told) {
    const slow = 1 + .01 * clamp((t - m("genome") - 2.7) / 6);
    faded(c, here, () => camera(c, x, y, zoom * slow, () => c.drawImage(sheet(), LEFT - 12 * UNIT, (-20.5 * LEADING - 2) * UNIT, (PAGE_W + 24) * UNIT, (PAGE_H + 4) * UNIT)));
    return;
  }
  marks ??= survey();
  const slow = 1 + .01 * clamp((told - m("genome") - 2.7) / 6) * (1 - aside);
  const px = lerp(REST, 48, aside), py = H / 2 - PAGE_H / 2 - 9 * aside;
  const protein = m("bar", "怎么造蛋白质", "how to build proteins"), number = m("bar", "百分之一点五", "one and a half percent"), dead = m("bar", "绝大多数", "Almost all") - .1;
  camera(c, W / 2, H / 2, slow, () => {
    c.save();
    c.translate(px, py);
    c.drawImage(sheet(), -12, -2, PAGE_W + 24, PAGE_H + 4);
    flood(c, t, told, dead);
    c.restore();
  });
  // The first bar has the page to itself before the second thing is shown.
  gather(c, t, told + .4, dead, px, py);
  slivers(c, t, protein + .1, number - .2, px, py);
  const big = { size: 44, weight: 650, align: "left" as const, serif: true }, small = { size: lang() === "zh" ? 27 : 23, weight: 600, align: "left" as const };
  // On a slip of paper, from the first word of it.
  faded(c, ease(t, dead, .35), () => {
    const text = tr("绝大多数早就跳不动了", "almost all stopped long ago"), look = { size: lang() === "zh" ? 34 : 27, weight: 650, halo: false }, x = BESIDE + BAR * BIT / 2;
    const slip = new Path2D(), wide = say(c, text, x, 232, { ...look, alpha: 0 }) + 28;
    slip.roundRect(x - wide / 2, 200, wide, 64, 8);
    fill(c, slip, C.paper);
    line(c, slip, mix(C.ink, C.paper, .45), 1.4);
    say(c, text, x, 233, look);
  });
  const caption = (number: string, name: string, y: number, ink: string, alpha: number) => {
    const w = say(c, number, BESIDE, y, { ...big, color: ink, alpha });
    say(c, name, BESIDE + w + 14, y + 4, { ...small, alpha });
  };
  caption(tr("约 45%", "~45%"), tr("跳跃基因的痕迹", "left by jumping genes"), 66, mix(C.selfish, C.ink, .1), ease(t, told + .15, .5));
  caption(tr("约 1.5%", "~1.5%"), tr("怎么造蛋白质", "spells out proteins"), 420, C.membrane, ease(t, number, .5));
  // A clear sheet before the ear of corn comes in.
  faded(c, ease(t, m("corn") - .4, .38), () => c.drawImage(ground(), 0, 0, W, H));
}

const fossil = () => mix(mix(C.selfish, C.dead, .72), C.paper, .3);
/** The few that can still jump, by their place in the list. */
const ALIVE = [120, 330, 540];

function flood(c: Pen, t: number, told: number, dead: number) {
  const shades = Array.from({ length: 13 }, () => new Path2D()), pale = Array.from({ length: 9 }, () => new Path2D());
  marks!.jumped.forEach((k, i) => {
    const lit = Math.round(12 * ease(t, told + k.row / 40 * .45 + k.luck * .3, .3));
    const gone = ALIVE.includes(i) ? 0 : Math.round(8 * ease(t, dead + k.luck * 1, .7));
    if (lit) (gone ? pale[gone] : shades[lit]).rect(k.col * TICK, k.row * LEADING + 1.5, k.len * TICK, BAND);
  });
  // Once they have been counted beside the page, the ones on it step back.
  const ink = mix(C.selfish, C.paper, .42 * ease(t, told + 2.3, 1));
  shades.forEach((p, i) => { c.fillStyle = ink; c.save(); c.globalAlpha *= i / 12; c.fill(p); c.restore(); });
  pale.forEach((p, i) => fill(c, p, mix(ink, fossil(), i / 8)));
  const lone = ease(t, dead + .9, .6);
  if (lone) for (const i of ALIVE) {
    const k = marks!.jumped[i], x = (k.col + k.len / 2) * TICK, y = k.row * LEADING + 5.2, beat = 1 + .12 * Math.sin(t * 5 + i);
    c.save();
    c.translate(x, y);
    c.scale(lerp(1, 1.5 * beat, lone), lerp(1, 1.5 * beat, lone));
    c.fillStyle = C.selfish;
    c.fillRect(-4, -BAND / 2, 8, BAND);
    c.restore();
  }
}

/** A copy of every marked bit flies over, in order, into thirty rows. */
function gather(c: Pen, t: number, at: number, dead: number, px: number, py: number) {
  if (t < at) return;
  const rows = Array.from({ length: 30 }, () => new Path2D());
  for (const k of marks!.jumped) for (let j = 0; j < k.len; j++) {
    const n = k.first + j, go = ease(t, at + n / JUMPED * .8 + k.luck * .3, .8);
    if (!go) continue;
    const row = Math.floor(n / BAR);
    const x = lerp(px + (k.col + j) * TICK, BESIDE + (n % BAR) * BIT, go), y = lerp(py + k.row * LEADING + 1.5, 112 + row * BAND, go) + 40 * Math.sin(Math.PI * go);
    rows[row].rect(x, y, lerp(TICK, BIT, go) + (go === 1 ? .1 : 0), BAND + (go === 1 ? .1 : 0));
  }
  rows.forEach((p, i) => fill(c, p, mix(C.selfish, fossil(), ease(t, dead + i / 30 * .4, .5))));
}

function slivers(c: Pen, t: number, lit: number, at: number, px: number, py: number) {
  const p = new Path2D();
  for (const k of marks!.coding) {
    const on = ease(t, lit + k.luck * .9, .35);
    if (!on) continue;
    const grow = 1 + 2.2 * Math.sin(Math.PI * clamp((t - lit - k.luck * .9) / .8)), w = TICK * 1.3 * grow, h = LEADING * on * (1 + .2 * (grow - 1));
    p.rect(px + (k.col + .5) * TICK - w / 2, py + k.row * LEADING + 5.25 - h / 2, w, h);
    const go = ease(t, at + k.first / CODING * .4 + k.luck * .3, .8);
    if (!go) continue;
    p.rect(lerp(px + k.col * TICK, BESIDE + k.first * BIT, go), lerp(py + k.row * LEADING + 1.5, 376, go), lerp(TICK, BIT, go) + .1, BAND);
  }
  fill(c, p, C.membrane);
}

// ———— Names ————

function words(c: Pen, t: number, m: Moments) {
  const named = m("genes", "一个基因", "called a gene"), jump = m("jump"), call = m("jump", "这叫跳跃基因", "They're called"), page = m("genome");
  const k = ease(t, named, .5) * (1 - ease(t, jump, .5));
  faded(c, k, () => {
    const half = SPAN * RISE * 5 / 2;
    drawn(c, `M${480 - half} 376Q${480 - half} 388 ${492 - half} 388H${468 + half}Q${480 + half} 388 ${480 + half} 376`, 640, ease(t, named - .1, .6), mix(C.energy, C.ink, .3), 2.6);
    say(c, tr("基因", "gene"), 480, 432, { size: 54, weight: 650, serif: true });
  });
  say(c, tr("只画出一小段", "only a short piece is shown"), 480, 464, { size: 22, color: C.inkSoft, alpha: ease(t, m("genes", "人一代换一代", "People come and go") + .9, .5) * (1 - ease(t, named - .5, .4)) });
  say(c, tr("跳跃基因", "jumping genes"), 590, 350, { size: 34, weight: 650, serif: true, color: mix(C.selfish, C.ink, .12), alpha: ease(t, call, .5) * (1 - ease(t, page, .5)) });
}
