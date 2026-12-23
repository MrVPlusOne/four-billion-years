// The stretch of membrane where the dam leaks: three pumps at the left, the turbine
// at the right, and between them the small oily molecules that carry protons home
// the short way. The model of the article's own figure (sims/respiration-model.ts)
// runs it: how deep the water is, and how fast pumps and turbine go.
import { line, type Pen } from "../../sims/illustration";
import { easeInOut } from "../../sims/lib";
import { Respiration, dt } from "../../sims/respiration-model";
import type { Moments } from "../film";
import { C, clamp, ease, faded, lerp, mix, through, wash } from "../kit";
import {
  ELECTRON_SEAT, SYNTHASE_ENTRY, SYNTHASE_EXIT, atp, crowd, electron, membrane, oxygen, proton, pump, pumpGap, pumpSize,
  riding, synthase, synthaseGap, synthaseSize, water,
} from "../membrane";
import { part, placed, sheet } from "../membrane-art";
import { deep } from "./leak-art";

export type Spot = [x: number, y: number];
const TURN = 2 * Math.PI;

/** The middle of the membrane, its machines, and where oxygen docks. */
export const Y = 290, THICK = 90, PUMPS = [0, 170, 340], TURBINE = 840;
/** The bare stretch between the last pump and the turbine. */
export const PATCH = 552;
const SIZE = pumpSize(THICK), WHEEL = synthaseSize(THICK), MOUTH = SIZE / 2 + 13;
export const RP = 9.6;
const RE = 9, O2 = 12.5;
export const DOCK: Spot = [PUMPS[2] - 54, Y + 118];
const seat = (i: number): Spot => [PUMPS[i] + ELECTRON_SEAT[0] * SIZE, Y + ELECTRON_SEAT[1] * SIZE];
const LEFT = -420, RIGHT = 1620;

/** Depth of the full reservoir. Its surface stands above the membrane in proportion to the model's gradient. */
const DEPTH = 225;
const FLOOR = Y - THICK / 2;
export const surface = (level: number) => FLOOR - DEPTH * level;

// ---------- the clock ----------

/** Strokes of one pump and turns of the turbine in a second, before anything leaks. */
const STROKES = .7, TURNS = .5;

export interface Leaking {
  /** How far the hole is open: the model's `bypass`. */
  hole(t: number): number;
  /** Depth of the water, 1 before the leak. */
  level(t: number): number;
  /** Strokes the first pump has made. */
  strokes(t: number): number;
  /** Full turns of the turbine. */
  turn(t: number): number;
  /** When the turbine reaches `turn`. */
  turned(turn: number): number;
}

let done: { key: string; run: Leaking } | undefined;
/** The whole leak, worked out once from the phrases of the script. */
export function leaking(m: Moments): Leaking {
  const carry = m("factory", "能带着质子", "can carry"), back = m("leakoxygen"), slow = m("leakoxygen", "不去推涡轮", "don't push");
  const more = m("bypass"), easier = m("bypass", "泵往外送质子", "so it's much easier"), end = m.end("bypass") + 3;
  const key = [carry, back, slow, more, easier, end].join();
  if (done?.key === key) return done.run;
  const hole = (t: number) => through(t, [carry + 1, 0], [back - .5, .15], [slow, .3], [slow + 1.4, 1.6], [more + .3, 1.6], [Math.min(more + 1.7, easier - .3), OPEN]);
  const begin = carry - 6, model = new Respiration(false), full = model.gradient;
  const level = [1], strokes = [0], turn = [0];
  for (let i = 0; begin + i * dt < end; i++) {
    model.bypass = hole(begin + i * dt);
    model.advance();
    level.push(model.gradient / full);
    strokes.push(strokes[i] + dt * STROKES * model.oxygen);
    // The harder it is pushed, the more surely it turns: what the leak takes from it shows at a glance.
    turn.push(turn[i] + dt * TURNS * model.atp ** 3.5);
  }
  const read = (table: number[]) => (t: number) => {
    const at = clamp((t - begin) / dt, 0, table.length - 1.001), i = Math.floor(at);
    return lerp(table[i], table[i + 1], at - i);
  };
  const run = {
    hole, level: read(level), strokes: read(strokes), turn: read(turn),
    turned: (v: number) => begin + dt * Math.max(0, turn.findIndex(x => x >= v)),
  };
  done = { key, run };
  return run;
}

/** The hole of the article's figure, and what it does to oxygen use and to ATP from the moment it opens. */
const OPEN = 5;
export const BEFORE = .7, AFTER = 1.9;
/** [seconds since the hole began to open, oxygen used, ATP made], both 1 at the start. */
export const history = (() => {
  const model = new Respiration(false), out: [number, number, number][] = [];
  for (let s = -BEFORE; s <= AFTER; s += dt) {
    model.bypass = OPEN * ease(s, 0, .9);
    out.push([s, model.oxygen, model.atp]);
    model.advance();
  }
  return out;
})();

// ---------- DNP ----------

export const teal = mix(mix(C.ok, C.membrane, .42), C.ink, .3);
/** Where a DNP of radius `r` holds its proton, below its own centre. */
export const grip = (r: number) => 1.62 * r;
/**
 * Dinitrophenol: a ring with two nitro groups, and opposite one of them the oxygen
 * that takes a proton along. (x, y) is the middle of the ring and `r` its radius.
 */
export function dnp(c: Pen, x: number, y: number, r: number, angle = 0, holds = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  const hold = grip(r);
  placed(c, 0, 0, 2 * r, () => sheet(c, "dnp", [-116, -122, 100, 100], (p, pen) => {
    const corner = (i: number, d: number): Spot => [d * Math.cos((90 + 60 * i) * Math.PI / 180), d * Math.sin((90 + 60 * i) * Math.PI / 180)];
    // A pale edge lifts it off the deep water.
    const halo = new Path2D("M-22 38C-40 44-53 60-49 84L-38 82C-36 60-20 48 0 48S36 60 38 82L49 84C53 60 40 44 22 38Z");
    for (const i of [1, 3]) {
      const [nx, ny] = corner(i, 80);
      halo.moveTo(nx + 24, ny);
      halo.arc(nx, ny, 24, 0, TURN);
    }
    halo.moveTo(48, 0);
    halo.arc(0, 0, 48, 0, TURN);
    line(p, halo, mix(teal, C.paper, .8), 17);
    // Nitro groups at the corner next to the oxygen and at the one opposite.
    for (const i of [1, 3]) {
      const [nx, ny] = corner(i, 74), a = (90 + 60 * i) * Math.PI / 180;
      line(p, `M0 0L${nx} ${ny}`, mix(teal, C.ink, .55), 15);
      const blob = new Path2D();
      for (const s of [-1, 1]) {
        const ox = nx + 19 * Math.cos(a + s * 1.05), oy = ny + 19 * Math.sin(a + s * 1.05);
        blob.moveTo(ox + 14, oy);
        blob.arc(ox, oy, 14, 0, TURN);
      }
      blob.moveTo(nx + 14, ny);
      blob.arc(nx, ny, 14, 0, TURN);
      part(p, pen, blob, [nx - 32, ny - 32, nx + 32, ny + 32], mix(teal, C.paper, .12), 6 + i);
    }
    // The oxygen: a cup the size of a proton.
    const cup = new Path2D("M-22 38C-40 44-53 60-49 84L-38 82C-36 60-20 48 0 48S36 60 38 82L49 84C53 60 40 44 22 38Z");
    part(p, pen, cup, [-52, 38, 52, 84], teal, 12);
    const ring = new Path2D();
    for (let i = 0; i < 6; i++) ring.lineTo(...corner(i, 50));
    ring.closePath();
    p.lineJoin = "round";
    part(p, pen, ring, [-44, -50, 44, 50], teal, 4);
    const inner = new Path2D();
    inner.arc(0, 0, 24, 0, TURN);
    line(p, inner, wash(C.paper, .75), 6);
  }));
  faded(c, holds, () => proton(c, 0, hold, RP));
  c.restore();
}

/** Just outside and just inside the membrane, where a carrier turns round. */
export const OUT = FLOOR - 26, IN = Y + THICK / 2 + 12;
export const RD = 13;

interface Carrier { x: number; phase: number; period: number; luck: number }
const CARRIERS: Carrier[] = (() => {
  // The bare stretch fills first, evenly, then the gaps between the machines.
  const xs = [470, 640, 555, 425, 685, 597, 512, 1010, 85, 255, 1085, 1160, -90, 1235, -165];
  return xs.map((x, i) => ({ x, phase: (i * .618 + .13) % 1, period: 2.5 + .7 * ((i * .37) % 1), luck: i * 2.4 }));
})();

/** The leak itself: each carrier takes a proton outside, slips through the oil, lets it go inside and returns for the next. */
function carriers(c: Pen, t: number, hole: number) {
  const many = CARRIERS.length * clamp(hole / OPEN) ** .62;
  CARRIERS.forEach(({ x, phase, period, luck }, i) => faded(c, clamp((many - i) * 1.2), () => {
    const k = ((t / period + phase) % 1 + 1) % 1, cx = x + 7 * Math.sin(t * .8 + luck) + 3 * Math.sin(t * 2.3 + luck);
    const y = through(k, [.17, OUT], [.42, IN], [.57, IN], [.82, OUT]) + 2 * Math.sin(t * 3.1 + luck), a = .22 * Math.sin(t * 1.3 + luck);
    const hold = grip(RD), px = cx - hold * Math.sin(a), py = y + hold * Math.cos(a);
    // The proton it is about to take comes to meet it.
    if (k < .15) faded(c, k / .06, () => proton(c, ...lerp2([cx + 34 * Math.sin(luck * 5), OUT - 30], [px, py], easeInOut(k / .15)), RP));
    if (k > .46 && k < .8) {
      const d = (k - .46) / .34;
      faded(c, clamp((1 - d) / .4), () => proton(c, px + 30 * d * Math.sin(luck * 3), py + 74 * d ** .8, RP));
    }
    dnp(c, cx, y, RD, a, k >= .15 && k <= .46 ? 1 : 0);
  }));
}

// ---------- the scene ----------

const WATER = crowd(5, 150, { x0: -220, y0: 0, x1: 1220, y1: 1 });
const INSIDE = crowd(9, 5, { x0: 566, y0: Y + 90, x1: 690, y1: Y + 190 });

/**
 * `pumps` shows electrons and oxygen, `heat` sets the membrane aglow, `free` is the share
 * of the carriers to draw, and `clear` a spot that the crowd outside makes room for.
 */
export interface Showing { pumps: number; heat: number; free?: number; clear?: [x: number, y: number, reach: number] }

export function scene(c: Pen, t: number, run: Leaking, { pumps, heat, free = 1, clear }: Showing) {
  const level = run.level(t), top = surface(level), phi = run.strokes(t);
  reservoir(c, t, top);
  c.fillStyle = wash(C.membrane, .1);
  c.fillRect(LEFT, Y, RIGHT - LEFT, 700);
  WATER(t * .8).forEach(([x, v], i) => {
    // They keep below the surface, and there are fewer of them as it falls.
    const y = lerp(top + RP + 9, FLOOR - RP - 6, v), at: Spot = [x, y];
    if (clear) {
      const [ox, oy, reach] = clear, dx = x - ox, dy = (y - oy) * 1.5, d = Math.hypot(dx, dy) || 1;
      // The nearer they were, the further they are pushed.
      if (d < 2 * reach) at[0] = ox + dx / d * (reach + d / 2);
      if (d < 2 * reach) at[1] = Math.min(FLOOR - RP - 6, oy + dy / d * (reach + d / 2) / 1.5);
    }
    faded(c, clamp(150 * level ** .8 - i), () => proton(c, ...at, RP));
  });
  for (const [x, y] of INSIDE(t)) proton(c, x, y, RP);

  const gaps = [...PUMPS.map(x => pumpGap(x, THICK)), synthaseGap(TURBINE, THICK)];
  membrane(c, { x0: LEFT + 180, x1: RIGHT, y: Y, thick: THICK, t, gaps });
  if (heat > 0) glow(c, t, heat);
  turbine(c, t, run);
  PUMPS.forEach((x, i) => {
    const s = phi - 1.35 * i, { inner, outer } = stroke(s);
    pump(c, x, Y, SIZE, { inner, outer, station: (i + 1) as 1 | 2 | 3 });
    for (const n of [Math.floor(s) - 1, Math.floor(s), Math.floor(s) + 1]) passenger(c, x, s - n, n);
  });
  carriers(c, t, run.hole(t) * free);
  faded(c, pumps, () => chain(c, t, phi));
}

function reservoir(c: Pen, t: number, top: number) {
  const body = new Path2D(), rim = new Path2D();
  for (let x = LEFT; x <= RIGHT; x += 14) {
    const y = top + 2.4 * Math.sin(x / 37 + 1.3 * t) + 1.4 * Math.sin(x / 17 - 1.9 * t);
    body.lineTo(x, y);
    rim.lineTo(x, y);
  }
  body.lineTo(RIGHT, Y);
  body.lineTo(LEFT, Y);
  body.closePath();
  c.fillStyle = wash(C.paper, .5);
  c.fillRect(LEFT, -500, RIGHT - LEFT, 500 + Y);
  c.save();
  c.clip(body);
  c.drawImage(deep(), LEFT, FLOOR - DEPTH - 20, RIGHT - LEFT, DEPTH + 80);
  c.restore();
  line(c, rim, C.paper, 5);
  line(c, rim, mix(C.membrane, C.ink, .45), 2);
}

/** One stroke of a pump, timed as in the article's figure (sims/electronsteps.ts) and the pump shot before this one. */
function stroke(strokes: number) {
  const s = (strokes - Math.floor(strokes)) * 3, on = (at: number, over: number) => easeInOut((s - at) / over);
  return { inner: 1 - on(1, .28) + on(2.55, .31), outer: on(1.3, .28) - on(2.24, .28), lift: on(.52, .39) + on(1.57, .34) };
}

/** The proton of one stroke. `u` counts strokes since its own began. */
function passenger(c: Pen, x: number, u: number, n: number) {
  const side = n % 2 ? 1 : -1, takes = .52 / 3, leaves = 1.91 / 3;
  if (u < takes - .5 || u > leaves + .4) return;
  if (u < takes) {
    const k = easeInOut((u - takes + .5) / .5);
    faded(c, clamp((u - takes + .5) / .15), () => proton(c, x + 40 * side * (1 - k), Y + MOUTH + 70 * (1 - k), RP));
  } else if (u < leaves) proton(c, x, Y + MOUTH * (1 - stroke(u).lift), RP);
  else {
    const d = (u - leaves) / .4;
    faded(c, clamp((1 - d) / .5), () => proton(c, x + 26 * side * d, Y - MOUTH - 26 * d, RP));
  }
}

const entry = SYNTHASE_ENTRY.map(([x, y]): Spot => [TURBINE + x * WHEEL, Y + y * WHEEL]);
const exit = SYNTHASE_EXIT.map(([x, y]): Spot => [TURBINE + x * WHEEL, Y + y * WHEEL]);
function turbine(c: Pen, t: number, run: Leaking) {
  const turn = run.turn(t), r = RP * .86;
  synthase(c, TURBINE, Y, WHEEL, { turn, load: riding(turn) });
  // Eight protons to a turn go in from outside, and eight come out inside.
  for (let e = Math.floor(turn * 8) - 2; e < turn * 8 + 1.6; e++) {
    const v = turn * 8 - e;
    if (v < 0) {
      const from: Spot = [entry[0][0] + 26 * Math.sin(e * 5), entry[0][1] - 44];
      faded(c, clamp((v + 1.6) / .4), () => proton(c, ...(v < -.7 ? lerp2(from, entry[0], easeInOut((v + 1.6) / .9)) : along(entry, (v + .7) / .7)), r));
    } else {
      const p = v < .7 ? along(exit, v / .7) : lerp2(exit[2], [exit[2][0] - 26 - 12 * Math.sin(e * 9), exit[2][1] + 70], (v - .7) / 1.6);
      faded(c, clamp((2.3 - v) / .8), () => proton(c, ...p, r));
    }
  }
  // Three ATP to a turn drop out of the head, and drift off.
  for (let j = Math.floor(turn * 3); j > turn * 3 - 7; j--) {
    const d = t - run.turned(j / 3), life = 2.3;
    if (d < 0 || d > life) continue;
    const k = 1 - (1 - clamp(d / life)) ** 2.4, x = TURBINE + lerp(66, 136, k) + 10 * Math.sin(j * 2.4), y = Y + lerp([172, 254, 212][(j % 3 + 3) % 3], [116, 278, 196][(j % 3 + 3) % 3], k);
    faded(c, clamp(d / .25) * clamp((life - d) / .7), () => atp(c, x, y + 3 * Math.sin(t * 2 + j), 14.5));
  }
}

// ---------- one pump against two levels ----------

const DEEP = 120, BIG = pumpSize(DEEP), AT = 288, CROWDS = [crowd(3, 46, { x0: 14, y0: 0, x1: 466, y1: 1 }), crowd(8, 11, { x0: 14, y0: 0, x1: 466, y1: 1 })];
/** The same pump twice, side by side: under a full reservoir and under a low one. The hard stroke takes from `from` to `to`. */
export function twoLevels(c: Pen, t: number, from: number, to: number) {
  for (const i of [0, 1]) {
    const top = i ? 164 : 34, roof = AT - DEEP / 2, x = 240, r = 13;
    c.save();
    c.translate(480 * i, 0);
    c.beginPath();
    c.rect(0, 0, 480, 540);
    c.clip();
    c.fillStyle = mix(C.membrane, C.paper, .8);
    c.fillRect(0, 0, 480, 540);
    c.fillStyle = mix(C.paper, C.water, .25);
    c.fillRect(0, 0, 480, roof);
    const lake = new Path2D(), rim = new Path2D();
    for (let u = 0; u <= 480; u += 12) {
      const y = top + 2.6 * Math.sin(u / 34 + 1.4 * t + i);
      lake.lineTo(u, y);
      rim.lineTo(u, y);
    }
    lake.lineTo(480, AT);
    lake.lineTo(0, AT);
    c.save();
    c.clip(lake);
    c.drawImage(deep(), 0, 0, 920, 152, 0, 0, 1840, 330);
    c.restore();
    line(c, rim, C.paper, 5);
    line(c, rim, mix(C.membrane, C.ink, .45), 2.4);
    CROWDS[i](t * .8).forEach(([u, v]) => proton(c, u, lerp(top + r + 8, roof - r - 26, v), r));
    membrane(c, { x0: -40, x1: 520, y: AT, thick: DEEP, t, gaps: [pumpGap(x, DEEP)] });

    // Under little water one proton after another slips out. Under much, one is pressed back twice before it is through.
    const v = clamp((t - from) / (to - from)), mouth = BIG / 2 + 16;
    const easy = stroke((t - from) / .95), hard = {
      inner: 1 - ease(v, .16, .1),
      outer: through(v, [.3, 0], [.42, .4], [.48, 0], [.58, .5], [.64, 0], [.8, 1]),
      lift: through(v, [0, 0], [.18, 1], [.3, 1], [.42, 1.42], [.48, .95], [.58, 1.5], [.64, .95], [.8, 1.35], [.96, 2.15]),
    };
    const { inner, outer, lift } = i ? easy : hard, strain = i ? 0 : ease(v, .28, .08) * (1 - ease(v, .86, .1));
    const px = x + 2.2 * strain * Math.sin(43 * t);
    pump(c, px, AT, BIG, { inner, outer });
    const s = (t - from) / .95 % 1;
    faded(c, i ? clamp(s / .08) * clamp((1 - s) / .2) : 1, () => proton(c, px + (i ? 52 * clamp((s - .66) / .34) : 0), AT + mouth * (1 - lift), r));
    c.restore();
  }
  c.fillStyle = C.paper;
  c.fillRect(476, 0, 8, 540);
}

// ---------- electrons and oxygen ----------

const LAG = 1.35, COMES = .5 / 3, GOES = 2.05 / 3, LANDS = 2 * LAG + GOES + .36;
/** Slots of the queue of oxygen, the first of them at the dock. */
const QUEUE: Spot[] = [DOCK, [DOCK[0] + 62, DOCK[1] + 34], [DOCK[0] + 122, DOCK[1] + 56], [DOCK[0] + 184, DOCK[1] + 68], [DOCK[0] + 250, DOCK[1] + 92]];
function chain(c: Pen, t: number, phi: number) {
  // Every fourth electron finishes an oxygen molecule, and the next one moves up.
  const fed = phi - LANDS, j = Math.floor((fed - 3) / 4) + 1, since = fed - (4 * j - 1), shift = easeInOut((since - .12) / .55);
  for (let q = 0; q < QUEUE.length; q++) {
    const from = QUEUE[Math.min(q + 1, QUEUE.length - 1)], to = QUEUE[q];
    const [x, y] = lerp2(from, to, shift), hit = q ? 0 : Math.max(0, 1 - (fed - Math.floor(fed)) * 3);
    faded(c, q === QUEUE.length - 1 ? shift : 1, () => oxygen(c, x, y + 2 * Math.sin(t * 2 + q), O2 * (1 + .14 * hit), { angle: .35 * Math.sin(t * 1.4 + (j + q) * 2) }));
  }
  if (since < 2.2) {
    const d = since / 2.2;
    faded(c, clamp((1 - d) / .45), () => {
      for (const s of [-1, 1]) water(c, DOCK[0] - 62 * d + s * (10 + 22 * d), DOCK[1] + 78 * d ** .8 + s * 8 * d, 8.8, { angle: s * d });
    });
  }
  for (let n = Math.floor(phi - LANDS); n < phi + 1; n++) {
    const u = phi - n;
    if (u >= LANDS || u < COMES - .8) continue;
    let p: Spot = [0, 0];
    if (u < COMES) p = lerp2([PUMPS[0] - 190, Y + 54], seat(0), easeInOut((u - COMES + .8) / .8));
    else for (const i of [0, 1, 2]) {
      const v = u - i * LAG;
      if (v < COMES) break;
      p = v < GOES ? seat(i) : i < 2 ? lerp2(seat(i), seat(i + 1), easeInOut((v - GOES) / (LAG + COMES - GOES))) : lerp2(seat(2), DOCK, easeInOut((v - GOES) / .36));
    }
    c.beginPath();
    c.arc(...p, RE + 2.6, 0, 7);
    c.fillStyle = wash(C.card, .9);
    c.fill();
    electron(c, ...p, RE);
  }
}

// ---------- heat ----------

export const ember = mix(C.proton, C.energy, .38);
/** The whole membrane in a red-gold shimmer, brightest where a carrier has just let go. */
function glow(c: Pen, t: number, k: number) {
  c.save();
  const band = c.createLinearGradient(0, Y - 150, 0, Y + 150);
  for (const [at, a] of [[0, 0], [.3, .34], [.5, .62], [.7, .34], [1, 0]]) band.addColorStop(at, wash(ember, a * k));
  c.fillStyle = band;
  c.fillRect(LEFT, Y - 150, RIGHT - LEFT, 300);
  for (let i = 0; i < 22; i++) {
    const x = -150 + i * 62 + 14 * Math.sin(t * .7 + i), beat = .5 + .5 * Math.sin(t * 3.4 + i * 2.4), r = 58 + 26 * beat;
    const g = c.createRadialGradient(x, Y, 4, x, Y, r);
    g.addColorStop(0, wash(mix(C.selfish, C.energy, .15 + .8 * beat), .75 * k * (.35 + .65 * beat)));
    g.addColorStop(1, wash(C.proton, 0));
    c.fillStyle = g;
    c.fillRect(x - r, Y - r, 2 * r, 2 * r);
    // A flash of gold travels along the oil.
    const core = c.createRadialGradient(x, Y, 2, x, Y, r * .7);
    core.addColorStop(0, wash(mix(C.energy, C.paper, .45), .7 * k * beat ** 2));
    core.addColorStop(1, wash(C.energy, 0));
    c.fillStyle = core;
    c.fillRect(x - r, Y - 40, 2 * r, 80);
  }
  c.restore();
  for (let i = 0; i < 17; i++) for (const side of [-1, 1]) {
    const u = (t * .42 + i * .618 + (side > 0 ? .5 : 0)) % 1;
    const at: Spot = [-130 + i * 76, Y + side * (62 + 110 * u)];
    faded(c, k * Math.sin(Math.PI * u) * .8, () => waft(c, ...at, 46, t + i, 5));
  }
}

/** One wavy stroke of warm air, `h` tall, standing on (x, y). */
export function waft(c: Pen, x: number, y: number, h: number, t: number, width = 3) {
  const d = new Path2D();
  for (let i = 0; i <= 14; i++) d.lineTo(x + h * .1 * Math.sin(i * .55 - t * 2.4), y - h * i / 14);
  line(c, d, mix(ember, C.selfish, .25), width);
}

export const lerp2 = (a: Spot, b: Spot, k: number): Spot => [lerp(a[0], b[0], clamp(k)), lerp(a[1], b[1], clamp(k))];
/** A point `k` of the way along a line of points, by length. */
function along(way: Spot[], k: number): Spot {
  const legs = way.slice(1).map((p, i) => Math.hypot(p[0] - way[i][0], p[1] - way[i][1]));
  let rest = clamp(k) * legs.reduce((a, b) => a + b, 0);
  for (const [i, leg] of legs.entries()) {
    if (rest <= leg) return lerp2(way[i], way[i + 1], rest / leg);
    rest -= leg;
  }
  return way[way.length - 1];
}
