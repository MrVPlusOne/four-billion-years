// A view from above, as in persisters.ts. Here we can follow the two
// daughters from the last instant of the pinch, even under magnification.
import { brushRandom } from "../../sims/illustration";
import { clamp, ease, lerp } from "../kit";

export const LENGTH = 88, WIDTH = 38;
export interface Rod {
  x: number;
  y: number;
  angle: number;
  size: number;
}

export const founders: Rod[] = [
  { x: -66, y: -77, angle: .12, size: LENGTH },
  { x: 61, y: -58, angle: .53, size: LENGTH },
  { x: -6, y: 62, angle: -.21, size: LENGTH },
];
export const growing = { x: -4, y: -1, angle: -.055, size: LENGTH };

// At full pinch the two poles are .77 lengths out, the two inner ends .05.
// Keep the daughters' lengths and widths constant across that instant.
export const dividing = (k: number) => LENGTH * lerp(1, 1 / .72, k);
export const diameter = (k: number) => WIDTH / (1 - .12 * k);
export function daughters(p: Rod) {
  return [-1, 1].map(s => ({
    x: p.x + s * .41 * dividing(1) * Math.cos(p.angle),
    y: p.y + s * .41 * dividing(1) * Math.sin(p.angle),
    angle: p.angle, size: LENGTH,
  }));
}

// Lay discs down each centre line. Two rods push apart where they touch.
function contact(a: Rod, b: Rod, gap: number) {
  if (Math.abs(a.x - b.x) > (a.size + b.size) / 2 + gap || Math.abs(a.y - b.y) > (a.size + b.size) / 2 + gap) return;
  const dx = a.x - b.x, dy = a.y - b.y;
  const da = (a.size - WIDTH) / 2, db = (b.size - WIDTH) / 2;
  const ax = da * Math.cos(a.angle), ay = da * Math.sin(a.angle);
  const bx = db * Math.cos(b.angle), by = db * Math.sin(b.angle);
  let best = (WIDTH + gap) ** 2, x = 0, y = 0;
  for (let i = -1; i <= 1; i += .25) {
    for (let j = -1; j <= 1; j += .25) {
      const u = dx + i * ax - j * bx, v = dy + i * ay - j * by, d = u * u + v * v;
      if (d < best) { best = d; x = u; y = v; }
    }
  }
  if (!x && !y) return;
  const k = (WIDTH + gap) / Math.sqrt(best) - 1;
  return { x: k * x, y: k * y };
}

/** Reserve enough room for some of the neighbours to divide in the replay. */
function field() {
  const random = brushRandom(568), pairs: Rod[] = [], singles: Rod[] = [];
  const occupied = [...founders, { ...growing, size: 140 }];
  for (let i = 0; i < 5000; i++) {
    const pair = pairs.length < 15, x = (random() - .5) * 1060, y = (random() - .5) * 620;
    const angle = .55 * Math.sin(y / 70 + x / 110) + (random() - .5) * 2.3;
    const p = { x, y, angle, size: pair ? 1.54 * dividing(1) : 78 + random() * 25 };
    if (occupied.some(q => contact(q, p, 6))) continue;
    occupied.push(p);
    (pair ? pairs : singles).push(p);
  }
  return { singles, pairs };
}

export const neighbours = field();

interface Cell extends Rod {
  pinch: number;
  asleep?: "early" | "late" | "new";
}

function separate(cells: Cell[]) {
  for (const [i, a] of cells.entries()) for (let j = 0; j < i; j++) {
    const b = cells[j], d = contact(a, b, 4);
    if (!d) continue;
    const k = a.asleep || b.asleep ? 1 : .5;
    if (!a.asleep) { a.x += k * d.x; a.y += k * d.y; }
    if (!b.asleep) { b.x -= k * d.x; b.y -= k * d.y; }
  }
}

const steps = 24;
const newborn = (p: Rod): Cell => ({ ...p, pinch: 0, asleep: undefined });

/** Positions within one generation, indexed by the fraction of its time elapsed. */
function generation(parents: Cell[], random: () => number) {
  const growth = parents.map(() => ({ delay: .24 * random(), turn: random() - .5 }));
  const frames = [parents];
  for (let step = 1; step <= steps; step++) {
    const cells = frames[step - 1].map((p, i) => {
      if (p.asleep) return p;
      const { delay, turn } = growth[i], age = step / steps;
      const pinch = ease(age, delay, .74);
      return { ...p, pinch, size: dividing(pinch) * (1 + .54 * pinch), angle: parents[i].angle + turn * ease(age, 0, .68) };
    });
    for (let n = 0; n < 5; n++) separate(cells);
    frames.push(cells);
  }
  const children = frames[steps].flatMap(p => p.asleep ? [p] : daughters(p).map(newborn));
  function at(age: number) {
    if (age >= 1) return children;
    const k = clamp(age) * steps, i = Math.floor(k);
    return frames[i].map((a, j) => {
      const b = frames[i + 1][j];
      return { ...a, x: lerp(a.x, b.x, k - i), y: lerp(a.y, b.y, k - i),
        angle: lerp(a.angle, b.angle, k - i), pinch: lerp(a.pinch, b.pinch, k - i) };
    });
  }
  return { at, children };
}

// A second set of sleepers, among the descendants. Follow the stationary
// ones as the growing ones jostle for space. They wake at different times.
export function family() {
  const random = brushRandom(34915);
  const first = generation(founders.map(newborn), random);
  const second = generation(first.children, random);
  const third = generation(second.children, random);
  const doze = third.children.map((p, i): Cell => {
    if (i === 12) return { ...p, asleep: "late" };
    if (i === 6 || i === 17) return { ...p, asleep: "early" };
    return p;
  });
  const spread = generation(doze, random);
  const full = generation(spread.children, random);
  const few = full.children.filter(p => p.asleep);
  const again = generation(few.map(p => p.asleep === "late" ? p : newborn(p)), random);
  const next = generation(again.children.map((p, i) => i === 1 ? { ...p, asleep: "new" } : newborn(p)), random);
  return { growth: [first, second, third, spread, full], again, next };
}
