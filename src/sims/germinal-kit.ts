// The germinal-centre model behind the "germinal" figure, kept free of
// drawing so it can be tested on its own. An antibody tip and the patch of the
// invader it grabs are each a row of bumps; a position fits when the two
// heights add up to FULL. Each round every cell divides in two, each daughter
// may mutate its tip, and only CAP of them win a place, drawn with weights
// that grow by a factor of GRIP per fitting position.

export const LEN = 10;
export const FULL = 3;
/** How much tighter the grip gets with each extra fitting position. */
export const GRIP = Math.E;

export interface Cell {
  tip: number[];
  /** Which founder the cell descends from (its colour). */
  line: number;
  fits: number;
}

export function randomLock(): number[] {
  return Array.from({ length: LEN }, () => Math.floor(Math.random() * (FULL + 1)));
}

export function countFits(tip: number[], lock: number[]): number {
  let n = 0;
  for (let i = 0; i < LEN; i++) if (tip[i] + lock[i] === FULL) n++;
  return n;
}

/** Founders that barely grip: exactly `fits` positions fit. */
export function founders(lock: number[], lines: number, copies: number, fits = 3): Cell[] {
  const cells: Cell[] = [];
  for (let l = 0; l < lines; l++) {
    const order = shuffle([...Array(LEN).keys()]);
    const tip = lock.map((a) => FULL - a);
    for (const i of order.slice(fits)) tip[i] = wrong(lock[i]);
    for (let c = 0; c < copies; c++) cells.push({ tip: [...tip], line: l, fits });
  }
  return cells;
}

/**
 * One round: every cell divides into two daughters that each mutate each
 * position with probability `mu`; then `cap` daughters win, sampled without
 * replacement with weight GRIP^fits. Returns all daughters with a flag for
 * whether each won, and whether each mutated.
 */
export function round(cells: Cell[], lock: number[], mu: number, cap: number) {
  const kids: { cell: Cell; parent: number; mutated: boolean; won: boolean }[] = [];
  cells.forEach((p, pi) => {
    for (let k = 0; k < 2; k++) {
      const tip = [...p.tip];
      let mutated = false;
      for (let i = 0; i < LEN; i++) {
        if (Math.random() < mu) {
          tip[i] = other(tip[i]);
          mutated = true;
        }
      }
      kids.push({ cell: { tip, line: p.line, fits: countFits(tip, lock) }, parent: pi, mutated, won: false });
    }
  });
  // Weighted sampling without replacement (Efraimidis–Spirakis keys).
  const keyed = kids.map((k, i) => ({ i, key: Math.log(Math.random()) / GRIP ** k.cell.fits }));
  keyed.sort((a, b) => b.key - a.key);
  for (const { i } of keyed.slice(0, cap)) kids[i].won = true;
  return kids;
}

export function meanGrip(cells: Cell[]): number {
  return cells.reduce((s, c) => s + GRIP ** c.fits, 0) / Math.max(1, cells.length);
}

function wrong(a: number): number {
  const options = [0, 1, 2, 3].filter((b) => b + a !== FULL);
  return options[Math.floor(Math.random() * options.length)];
}

function other(b: number): number {
  const options = [0, 1, 2, 3].filter((x) => x !== b);
  return options[Math.floor(Math.random() * options.length)];
}

function shuffle<T>(a: T[]): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
