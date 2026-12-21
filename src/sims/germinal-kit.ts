// The ten teeth are a toy matching problem, not a scale of binding affinities.
// A lineage label never enters the match or the draw.
export const LEN = 10;
export const FULL = 3;
export const SIZE = 32;
export const PAIRS = 6;
export const ROUNDS = 48;
export const NORMAL = 0.04;

export interface Cell {
  tip: Uint8Array;
  line: number;
  fits: number;
}

export interface RecordPoint {
  counts: number[];
  sums: number[];
  mean: number;
  best: number;
}

// Independent streams for the six pairs. Within a pair, both runs consume
// exactly one draw per tooth and one per daughter, even at zero mutation.
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return (((x ^ (x >>> 14)) >>> 0) + 0.5) / 4294967296;
  };
}

function emptyCell(): Cell {
  return { tip: new Uint8Array(LEN), line: 0, fits: 0 };
}

function copy(to: Cell, from: Cell) {
  to.tip.set(from.tip);
  to.line = from.line;
  to.fits = from.fits;
}

// This relative amount is both what the close-up shows and the weight
// used to draw the next place, before any winner has been chosen.
export const amount = (fits: number) => Math.exp(0.4 * fits);

export class Centre {
  readonly cells = Array.from({ length: SIZE }, emptyCell);
  readonly daughters = Array.from({ length: SIZE * 2 }, () => ({
    ...emptyCell(), key: 0, won: false,
  }));
  readonly history: RecordPoint[] = [];
  private order = this.daughters.slice();
  private draw: () => number;
  best = this.cells[0];

  constructor(readonly lock: Uint8Array, founders: Cell[], seed: number, private competition: boolean) {
    this.draw = random(seed);
    this.cells.forEach((cell, i) => copy(cell, founders[Math.floor(i / 8)]));
    this.record();
  }

  advance(rate: number) {
    this.daughters.forEach((child, i) => {
      const parent = this.cells[i >> 1];
      child.line = parent.line;
      child.fits = 0;
      child.won = false;
      for (let j = 0; j < LEN; j++) {
        // Integer part chooses one of the three other shapes. Fractional
        // part decides whether to change, with the same proposal at any rate.
        const u = this.draw() * FULL;
        const delta = u % 1 < rate ? 1 + Math.floor(u) : 0;
        child.tip[j] = (parent.tip[j] + delta) % (FULL + 1);
        if (child.tip[j] + this.lock[j] === FULL) child.fits++;
      }
      // Exponential race: each remaining cell's chance of the next place
      // is its share of the remaining weight. No cell can win twice.
      const weight = this.competition ? amount(child.fits) : 1;
      child.key = -Math.log(this.draw()) / weight;
    });
    this.order.sort((a, b) => a.key - b.key);
    this.cells.forEach((cell, i) => {
      this.order[i].won = true;
      copy(cell, this.order[i]);
    });
    this.record();
  }

  private record() {
    const counts = [0, 0, 0, 0], sums = [0, 0, 0, 0];
    this.best = this.cells[0];
    for (const cell of this.cells) {
      counts[cell.line]++;
      sums[cell.line] += cell.fits;
      if (cell.fits > this.best.fits) this.best = cell;
    }
    this.history.push({ counts, sums, mean: sums.reduce((a, b) => a + b) / SIZE, best: this.best.fits });
  }
}

/** Same lock and four founders for all six repeats. After the twins diverge,
 * draws stay paired by daughter slot, not necessarily by family. */
export function batch(seed: number) {
  const rng = random(seed);
  const lock = Uint8Array.from({ length: LEN }, () => Math.floor(rng() * (FULL + 1)));
  const founders = Array.from({ length: 4 }, (_, line) => {
    const tip = lock.map(h => FULL - h);
    const indices = Array.from(tip.keys());
    while (indices.length > 3) {
      const i = indices.splice(Math.floor(rng() * indices.length), 1)[0];
      tip[i] = (tip[i] + 1 + Math.floor(rng() * FULL)) % (FULL + 1);
    }
    return { tip, line, fits: 3 };
  });
  return Array.from({ length: PAIRS }, () => {
    const stream = Math.floor(rng() * 4294967296);
    return [new Centre(lock, founders, stream, true), new Centre(lock, founders, stream, false)];
  });
}
