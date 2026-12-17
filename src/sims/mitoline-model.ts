// A population of cells, each holding a handful of mitochondria. A selfish
// mitochondrial variant copies itself faster than its neighbours inside a
// cell but makes the cell worse at living. When offspring take mitochondria
// from both parents, the variant keeps hopping into fresh lineages and
// spreads; when they take them from one parent only, a cell's mitochondria
// stay a family, and lineages that the variant takes over die out.

export const CELLS = 36;
/** Mitochondria per cell. */
export const PER_CELL = 10;
/** Extra copying speed of the selfish variant inside a cell. */
export const SELFISH_EDGE = 0.6;
/** How much a cell full of selfish mitochondria loses. */
export const HARM = 0.9;
/** Chance a newly copied mitochondrion turns selfish. */
export const MUTATE = 0.004;

export type Mode = "both" | "one";

export interface MitoWorld {
  mode: Mode;
  /** Each cell's mitochondria: true for the selfish variant. */
  cells: boolean[][];
  /** For each cell, which cells of the last generation it came from (one or two). */
  parents: number[][];
  generation: number;
}

export function makeMitoWorld(mode: Mode): MitoWorld {
  const cells = Array.from({ length: CELLS }, () => Array.from({ length: PER_CELL }, () => false));
  // A few cells start with one selfish copy each.
  for (let i = 0; i < 6; i++) cells[i * 6 + (i % 6)][0] = true;
  return { mode, cells, parents: cells.map(() => []), generation: 0 };
}

export function selfishShare(mitos: boolean[]): number {
  return mitos.filter(Boolean).length / mitos.length;
}

export function fitness(mitos: boolean[]): number {
  return 1 - HARM * selfishShare(mitos);
}

/** Advance one generation and return the source slots of the first child's copies for the close-up. */
export function mitoGeneration(w: MitoWorld, random = Math.random): number[] {
  const slots: number[] = [];
  const fit = w.cells.map(fitness);
  const total = fit.reduce((a, b) => a + b, 0);
  const pick = () => {
    let r = random() * total;
    for (let i = 0; i < fit.length; i++) {
      r -= fit[i];
      if (r <= 0) return i;
    }
    return fit.length - 1;
  };
  const next: boolean[][] = [];
  const parents: number[][] = [];
  for (let c = 0; c < CELLS; c++) {
    const mom = pick();
    const pair = [mom];
    if (w.mode === "both") {
      let dad = pick();
      if (dad === mom) dad = pick();
      pair.push(dad);
    }
    parents.push(pair);
    next.push(pair.flatMap(i => copies(w.cells[i], PER_CELL / pair.length, random, c === 0 ? slots : undefined)));
  }
  w.cells = next;
  w.parents = parents;
  w.generation++;
  return slots;
}

export function totalSelfish(w: MitoWorld): number {
  return w.cells.reduce((n, c) => n + selfishShare(c), 0) / CELLS;
}

export function meanFitness(w: MitoWorld): number {
  return w.cells.reduce((n, c) => n + fitness(c), 0) / CELLS;
}

/** `n` new mitochondria copied from a cell's own, the selfish ones copying faster. */
function copies(mitos: boolean[], n: number, random: () => number, slots?: number[]): boolean[] {
  const weight = mitos.map((m) => (m ? 1 + SELFISH_EDGE : 1));
  const total = weight.reduce((a, b) => a + b, 0);
  return Array.from({ length: n }, () => {
    let r = random() * total;
    let i = 0;
    for (; i < mitos.length - 1; i++) {
      r -= weight[i];
      if (r <= 0) break;
    }
    slots?.push(i);
    return mitos[i] || random() < MUTATE;
  });
}
