// A separate, hypothetical sheet. The two halves of a pair share an attempted
// edge and a uniform draw even when one half would reject that attempt.
export const PAIRS = 64;
export const ROUNDS = 20;
export const STRIPED = 1, LESION = 2;
const RADIUS = 9;
const distance = (q: number, r: number) => Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
export const cells: { q: number; r: number; d: number }[] = [];
for (let r = -RADIUS; r <= RADIUS; r++) {
  for (let q = -RADIUS; q <= RADIUS; q++) {
    const d = distance(q, r);
    if (d <= RADIUS) cells.push({ q, r, d });
  }
}

export function indexAt(q: number, r: number) {
  return cells.findIndex(p => p.q === q && p.r === r);
}

const directions = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
const target = new Int16Array(cells.length * 6);
cells.forEach(({ q, r }, i) => {
  directions.forEach(([a, b], k) => target[6 * i + k] = indexAt(q + a, r + b));
});

export type Layout = "far" | "ring" | "gap";

/** The two hexagonal rings hold 12 + 18 cells, even when moved off centre. */
export function layout(mode: Layout) {
  const a = new Uint8Array(cells.length);
  cells.forEach(({ q, r, d }, i) => {
    const s = mode === "far" ? distance(q - 6, r) : d;
    a[i] = d < 2 ? LESION : s === 2 || s === 3 ? STRIPED : 0;
  });
  if (mode === "gap") {
    cells.forEach(({ q, r }, i) => {
      if (a[i] !== STRIPED || q <= 0 || Math.abs(r) > 1) return;
      a[i] = 0;
      a[cells.findIndex((p, j) => p.d === 8 && !a[j])] = STRIPED;
    });
  }
  return a;
}

/** Move a stripe from the outskirts, protecting earlier marks in this stroke. */
export function moveStripe(a: Uint8Array, to: number, stroke: Set<number>) {
  if (to < 0 || a[to]) return false;
  let from = -1;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== STRIPED || stroke.has(i)) continue;
    if (from < 0 || cells[i].d > cells[from].d) from = i;
  }
  if (from < 0) return false;
  a[from] = 0;
  a[to] = STRIPED;
  stroke.add(to);
  return true;
}

const far = layout("far");

export function batch() {
  return Array.from({ length: PAIRS }, () => ({
    far: far.slice(), near: far.slice(), seed: 0,
  }));
}

export type Batch = ReturnType<typeof batch>;

export function rewind(pairs: Batch, starting: Uint8Array, seed: number) {
  pairs.forEach((pair, i) => {
    pair.far.set(far);
    pair.near.set(starting);
    pair.seed = (seed + Math.imul(12389154, i)) >>> 0;
  });
}

// Weights are illustrative. Keeping the same ceiling with the advantage
// switched off makes ordinary and striped sources interchangeable, draw for draw.
export const PATCH_WEIGHT = 1.25, STRIPE_WEIGHT = 1.65;
function compete(a: Uint8Array, i: number, j: number, draw: number, fast: boolean) {
  const weight = a[i] === LESION ? PATCH_WEIGHT : a[i] === STRIPED && fast ? STRIPE_WEIGHT : 1;
  if (draw < weight) a[j] = a[i];
}

export function round(pairs: Batch, fast: boolean) {
  for (const pair of pairs) {
    let z = pair.seed;
    for (let k = 0; k < cells.length; k++) {
      z = (Math.imul(z, 1664525) + 1013904223) >>> 0;
      const edge = Math.floor(z * target.length / 4294967296);
      z = (Math.imul(z, 1664525) + 1013904223) >>> 0;
      const j = target[edge];
      if (j < 0) continue;
      const i = Math.floor(edge / 6), draw = z * STRIPE_WEIGHT / 4294967296;
      compete(pair.far, i, j, draw, fast);
      compete(pair.near, i, j, draw, fast);
    }
    pair.seed = z;
  }
}
