// The tissue model behind the "tissue" figure, kept free of drawing so it can
// be tested on its own. A sheet of cells on a grid; each division puts a
// daughter in place of a random neighbour, so the total stays fixed. Fitter
// cells divide more often. A division may add one "hit" (a mutation in a
// gene that controls growth); a working checkpoint catches most new hits and
// makes that daughter kill itself instead. A cell with HITS hits is cancer.

export const HITS = 4;
/** How much more often a cell divides for each hit it carries; cancer cells divide far more. */
export const FITNESS = [1, 1.12, 1.3, 1.55, 4];
/** Divisions per cell per year of the reader's life. */
export const DIVISIONS_PER_YEAR = 1.2;

export interface Tissue {
  seed: number;
  cols: number;
  rows: number;
  hits: Uint8Array;
  /** Seconds left on a little flash where something just happened: >0 a new hit, <0 a caught one. */
  flash: Float32Array;
  years: number;
  caught: number;
  /** Age at which the first cancer cell appeared, or -1. */
  cancerAt: number;
}

export function makeTissue(cols: number, rows: number, seed = Math.floor(Math.random() * 4294967296)): Tissue {
  const n = cols * rows;
  return { seed, cols, rows, hits: new Uint8Array(n), flash: new Float32Array(n), years: 0, caught: 0, cancerAt: -1 };
}

/**
 * Advance by `years`. `mu`: chance a division adds a hit; `check`: chance a
 * checkpoint catches a new hit (the daughter dies instead of taking its place).
 */
export function advance(t: Tissue, years: number, mu: number, check: number): void {
  const n = t.cols * t.rows;
  const events = Math.round(n * DIVISIONS_PER_YEAR * years);
  // Rejection sampling by fitness: pick a cell, keep it with probability f / fmax.
  const fmax = FITNESS[HITS];
  // Mulberry32, with a separate starting point for each division.
  let z = 0;
  function draw() {
    z = (z + 0x6d2b79f5) | 0;
    let x = Math.imul(z ^ (z >>> 15), z | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  }
  for (let e = 0; e < events; e++) {
    // A fresh stream per division keeps the direction, mutation and checkpoint
    // draws aligned on replay, even if fitter cells need fewer retries.
    t.seed = (Math.imul(t.seed, 1664525) + 1013904223) >>> 0;
    z = t.seed;
    const direction = Math.floor(draw() * 4), hit = draw(), caught = draw();
    let i = 0;
    for (;;) {
      i = Math.floor(draw() * n);
      if (draw() * fmax < FITNESS[t.hits[i]]) break;
    }
    const j = neighbour(t, i, direction);
    let h = t.hits[i];
    if (h < HITS && hit < mu) {
      if (caught < check) {
        t.caught++;
        t.flash[j] = -0.8;
        continue;
      }
      h++;
      t.flash[j] = 0.8;
    } else {
      // A new occupant does not inherit the previous cell's white rim.
      t.flash[j] = 0;
    }
    t.hits[j] = h;
    if (h === HITS && t.cancerAt < 0) t.cancerAt = t.years + (years * e) / events;
  }
  t.years += years;
}

/** Share of cells carrying at least one hit. */
export function mutantShare(t: Tissue): number {
  let k = 0;
  for (const h of t.hits) if (h > 0) k++;
  return k / t.hits.length;
}

function neighbour(t: Tissue, i: number, d: number): number {
  const x = i % t.cols;
  const y = Math.floor(i / t.cols);
  const nx = (x + (d === 0 ? 1 : d === 1 ? -1 : 0) + t.cols) % t.cols;
  const ny = (y + (d === 2 ? 1 : d === 3 ? -1 : 0) + t.rows) % t.rows;
  return ny * t.cols + nx;
}
