// Source colours and the two bell silhouettes follow the lecture's Hebb figure.
import { tr } from "../../i18n";
import { name } from "../../sims/hebb-art";
import { CEILING, START, THRESHOLD, type Bell, type Weights } from "../../sims/hebb-model";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { junction } from "./synapse";
import { neuron } from "../cells";
import { oval } from "../cells-art";
import { C, cached, clamp, drawn, ease, faded, lerp, mix, say, wash } from "../kit";

const blue = mix(C.membrane, C.ink, .35), green = mix(C.ok, C.ink, .38);
const brass = mix(C.proton, C.energy, .65), bronze = mix(brass, C.ink, .62);

function casting(c: Pen, square: boolean) {
  const base = square ? C.machine : brass, dark = square ? blue : bronze;
  const lip = square ? "M-34 26L-21 21L34 21L35 28L20 34L-34 33Z" : "M-42 25C-42 13 42 13 42 25C42 38 -42 38 -42 25Z";
  line(c, "M-4 -29C-23 -56 25 -58 6 -29", dark, 7);
  line(c, "M-4 -29C-23 -56 25 -58 6 -29", mix(base, C.paper, .55), 3);
  const hull = new Path2D(square ? "M-34 28L-29 -29L-19 -35L30 -34L35 27L21 33L-34 32Z"
    : "M-42 25Q-42 22 -39 19C-24 5 -32 -25 -8 -30L-7 -34Q0 -37 7 -34L8 -30C31 -26 24 5 39 19Q42 21 42 25Z");
  fill(c, hull, mix(base, C.paper, .43));
  c.save();
  c.clip(hull);
  bloom(c, 24, -5, 18, 42, base, .73, 16);
  bloom(c, -21, -6, 13, 37, base, .59, 52);
  fill(c, square ? "M19 -29L34 -37L39 25L20 32Z" : "M5 -28Q20 -18 18 17L34 22Q23 13 23 -8Z", wash(dark, .62));
  fill(c, square ? "M-23 -27L-13 -26L-20 18L-27 21Z" : "M-19 -10Q-14 -24 -4 -25L-11 -11L-14 7L-26 11Z", wash(C.card, .74));
  line(c, square ? "M-29 -29H19L30 -34M20 -29L21 32M-33 16L21 17L32 12" : "M-24 -15Q-1 -23 24 -15M-31 12Q-1 4 31 12M-32 16Q0 8 32 16", dark, 1.7);
  for (let j = 0; j < 5; j++) line(c, square ? `M${-16 + j * 7} 15l6 -16` : `M${12 + j * 2.3} 6l-3 -14`, wash(dark, .55), .8);
  grain(c, hull, .4);
  c.restore();
  line(c, hull, dark, 2);
  fill(c, lip, dark);
  line(c, lip, dark, 1.65);
  line(c, square ? "M-31 27H15" : "M-39 24Q-31 17 10 18", C.paper, 1.75);
}

export function bell(c: Pen, x: number, y: number, i: Bell, swing: number, ring: number, size = 1) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  faded(c, ring, () => {
    for (const s of [-1, 1]) {
      c.save();
      c.scale(s, 1);
      for (const d of [50, 60]) line(c, `M${d} -22q13 19 0 41`, i ? blue : bronze, 3.4);
      c.restore();
    }
  });
  c.translate(0, -47);
  c.rotate(swing);
  c.translate(0, 47);
  c.drawImage(cached(`bell-${i}`, () => plate(100, 100, p => {
    p.translate(50, 56);
    casting(p, !!i);
  })), -50, -56, 100, 100);
  const u = swing * -46;
  line(c, `M0 25L${u} 35`, C.ink, 4.8);
  dot(c, u, 36, 7.6, C.ink);
  dot(c, u, 36, 6, i ? C.machine : brass);
  line(c, `M${u - 4} 36q.5 -3 3 -3`, C.paper, 1.25);
  c.restore();
}

function dish(c: Pen, full: boolean) {
  const well = oval(0, -6, 48, 13);
  fill(c, well, full ? green : mix(C.ok, C.paper, .56));
  line(c, well, green, 2.2);
  const rng = brushRandom(7);
  for (let j = 0; j < (full ? 4 : 0); j++) for (let i = 0; i <= 2 + j * 2; i++) {
    const x = 10 * (i - j - 1), y = j * 7 - 26 - rng() * 4;
    const piece = oval(x, y, 6 + rng() * 2, 6.3, rng() * 3);
    fill(c, piece, mix(brass, bronze, rng()));
    line(c, piece, bronze, 1.3);
    line(c, `M${x - 4} ${y}q0 -4 5 -4`, wash(C.paper, .6), 1.4);
  }
  const exterior = new Path2D("M-48 -6C-47 10 48 10 48 -6Q44 19 24 27L20 32Q0 36 -21 32L-25 27Q-44 20 -48 -6Z");
  fill(c, exterior, mix(C.ok, C.paper, .29));
  c.save();
  c.clip(exterior);
  bloom(c, 28, 13, 24, 27, green, .76, 32);
  bloom(c, -22, 9, 15, 21, C.paper, .42, 41);
  line(c, "M-48 0Q-3 21 48 0M-25 26Q0 31 25 26", C.paper, 2.6);
  grain(c, exterior, .6);
  c.restore();
  line(c, exterior, green, 2.25);
}

export function bowl(c: Pen, x: number, y: number, size: number, food = 1) {
  const paint = (full: boolean) => c.drawImage(cached(full ? "kibble" : "empty", () =>
    plate(106, 82, p => { p.translate(53, 41); dish(p, full); })), x - 53 * size, y - 41 * size, 106 * size, 82 * size);
  if (food < 1) paint(false);
  faded(c, food, () => paint(true));
}

export function drop(c: Pen, x: number, y: number, size: number) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  const d = "M0 -21C-3 -11 -12 -5 -12 3A12 12 0 0 0 12 3C12 -5 3 -11 0 -21Z";
  line(c, d, C.paper, 4.5);
  fill(c, d, mix(C.membrane, C.reporterA, .53));
  line(c, d, blue, 1.8);
  fill(c, "M-6 8Q-11 -1 -2 -9Q-5 -2 -3 5Q-2 9 -6 8", C.water);
  line(c, "M2 11Q7 10 8 5", mix(C.water, C.reporterA, .46), 1.5);
  c.restore();
}

// The dendrites and soma come from the same painter as the previous shot.
// Let the schematic line take over at the start of the axon.
function cell(c: Pen, x: number, y: number, active: number, output = false) {
  const diam = output ? 34 : 26;
  c.save();
  if (!output) {
    c.beginPath();
    c.rect(x - 62, y - 62, 115, 124);
    c.rect(x + 15, y - 7, 39, 14);
    c.clip("evenodd");
  }
  neuron(c, x, y, diam, { length: output ? 72 : 79, cut: 0 });
  c.restore();
  faded(c, active, () => {
    dot(c, x, y, diam * .52, C.energy);
    line(c, oval(x, y, diam * .52), bronze, 1.7);
    dot(c, x - 2, y - 1, diam * .24, mix(C.energy, C.card, .69));
    for (let j = 0; j < 6; j++) {
      const a = (j + .5) * Math.PI / 3, u = Math.cos(a), v = Math.sin(a);
      line(c, `M${x + u * diam * .69} ${y + v * diam * .69}l${u * 11} ${v * 11}`, brass, 3);
    }
  });
}

export interface Input {
  on: number;
  sound: number;
  swing: number;
  signal: number;
}

export interface Wiring {
  weights: Weights;
  sources: Input[];
  fires: number;
  two: number;
  meal: number;
  inside: number;
  focus: number;
}

function wire(c: Pen, y: number, to: number, weight: number, input: Input, food: boolean, focus: number) {
  const d = `M247 ${y}C318 ${y} 338 ${to} 409 ${to}`;
  const ink = food ? green : blue, body = food ? C.ok : C.membrane;
  const growth = clamp((weight - START[0]) / (CEILING - START[0]));
  const w = food ? 6 : lerp(3.2, 16, growth);
  line(c, d, ink, w + 1.6);
  line(c, d, mix(body, C.paper, .23), w - 1);
  const transfer = ease(input.signal, .68, .32) * input.on;
  junction(c, 405, to, growth, transfer, food ? .78 : 1.02);
  faded(c, focus, () => line(c, oval(405, to, 22, 28), C.proton, 2.35));
  // A small, weak input still reaches the receiving cell. Only that
  // cell's own response depends on the summed voltage.
  const a = input.signal, b = 1 - a;
  const x = b ** 3 * 247 + 3 * a * b * (318 * b + 338 * a) + a ** 3 * 409;
  const cy = lerp(y, to, a * a * (3 - 2 * a));
  faded(c, Math.min(1, 9 * a, 7 * b), () => {
    dot(c, x, cy, 5 + w * .38, bronze);
    dot(c, x, cy, 3.5 + w * .38, C.energy);
    dot(c, x, cy, 1.6 + w * .15, C.paper);
  });
}

export function paths(c: Pen, f: Wiring) {
  const { sources, weights, inside, two, meal, fires } = f;
  const bellY = lerp(134 - 57 * two, 144, inside);
  const lowY = lerp(193, 312, inside);
  const foodY = 316 + 8 * two;
  const pass = 1 - ease(inside, 0, .38);
  faded(c, pass, () => {
    cell(c, 439, 199, fires, true);
    say(c, tr("口水", "Drool"), 449, 287, { size: 23, weight: 640 });
    for (const i of [0, 1, 2]) {
      const food = i === 2, y = [bellY, lowY, foodY][i];
      faded(c, [1, two, meal][i], () => {
        cell(c, 230, y, sources[i].on);
        wire(c, y, [166, 201, 236][i], food ? CEILING : weights[i as Bell], sources[i], food, i ? 0 : f.focus);
      });
    }
  });
  faded(c, meal * pass, () => {
    const active = sources[2].on;
    bowl(c, 102, foodY, .84 + .12 * active, active);
    say(c, tr("食物", "Food"), 102, foodY + 52, { size: 22, weight: 600, color: green, alpha: 1 - two });
  });
  return [bellY, lowY];
}

export function circuit(c: Pen, f: Wiring, exit: number) {
  const { two, sources } = f;
  const positions = paths(c, f);
  for (const i of [0, 1] as const) {
    const y = positions[i];
    faded(c, i ? two * (1 - exit) : 1, () => {
      bell(c, 102, y, i, sources[i].swing, sources[i].sound, 1 - .27 * two);
      const label = { size: 22, weight: 630, color: i ? blue : bronze };
      if (!i) say(c, tr("铃声", "Bell"), 102, y + 65, { ...label, alpha: 1 - ease(two, 0, .44) });
      say(c, name(i), 102, y + 52, { ...label, alpha: ease(two, .48, .52) * (1 - exit) });
    });
  }
}

export function measure(c: Pen, weights: Weights, growth: number, threshold: number) {
  const start = 181, end = 476;
  // Use the same logarithmic scale for both bells, their starting marks and the threshold.
  const x = (w: number) => lerp(start, end, Math.log1p(w) / Math.log1p(THRESHOLD));
  for (const i of [0, 1] as const) {
    const v = lerp(START[i], weights[i], growth), y = i ? 312 : 144;
    line(c, `M${start} ${y}H${end}`, C.line, 3);
    c.save();
    c.lineCap = "butt";
    line(c, `M${start} ${y}H${x(v)}`, blue, 27);
    line(c, `M${start} ${y}H${x(v)}`, C.membrane, 23);
    c.restore();
    line(c, `M${x(START[i])} ${y - 19}v38`, C.ink, 2);
    say(c, tr("起初", "Start"), x(START[i]), y + 43, { size: 22, color: C.inkSoft, weight: 580 });
  }
  drawn(c, `M${end} 100V385`, 286, threshold, C.ink, 4);
  say(c, tr("流口水要到这里", "Enough to drool"), end + 13, 79,
    { align: "right", size: 25, weight: 650, alpha: threshold });
}
