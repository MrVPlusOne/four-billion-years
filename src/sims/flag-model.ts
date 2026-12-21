// A separate experiment on a settled gradient. One time step is one reading.
// Each of the independent rows is a reflecting walk with Poisson immigration.
export const CELLS = 24;
export const ROWS = 24;
export const HISTORY = 160;
const HOP = 0.23;
const LOSS = 0.0064;
const SOURCE = 3.8;
const SIZE = CELLS * ROWS;

// Solve hop * (m[i-1] - 2m[i] + m[i+1]) = loss * m[i] at cell centres.
// Reflection at the far wall gives a cosh, the input at the near wall sets its scale.
const slope = Math.acosh(1 + LOSS / (2 * HOP));
const scale = SOURCE / (2 * HOP * Math.sinh(slope * CELLS) * Math.sinh(slope / 2));
const steady = (x: number) => scale * Math.cosh(slope * (CELLS - x));
export const BLUE = steady(CELLS / 3);
export const WHITE = steady(2 * CELLS / 3);

export function blueEdge(dose: number): number {
  let i = 0;
  while (i < CELLS && dose * steady(i + 0.5) >= BLUE) i++;
  return i;
}

/** A batch can be replayed exactly. Neither drawing nor changing the window consumes randomness. */
export class FlagBatch {
  counts = new Uint16Array(SIZE);
  step = 0;
  private next = new Uint16Array(SIZE);
  private history = new Uint16Array(HISTORY * SIZE);
  private means = new Float64Array(SIZE);

  constructor(private seed: number) {
    // Independent Poisson counts are stationary under splitting, loss and immigration.
    for (let i = 0; i < SIZE; i++) this.counts[i] = this.poisson(steady(i % CELLS + 0.5));
    this.history.set(this.counts);
  }

  advance(dose: number) {
    const { counts, next } = this;
    next.fill(0);
    for (let i = 0; i < SIZE; i++) {
      const x = i % CELLS;
      let left = 0, right = 0, stay = 0;
      for (let j = counts[i]; j > 0; j--) {
        const p = this.random();
        if (p < HOP) left++;
        else if (p < 2 * HOP) right++;
        else if (p < 1 - LOSS) stay++;
      }
      next[x === 0 ? i : i - 1] += left;
      next[x === CELLS - 1 ? i : i + 1] += right;
      next[i] += stay;
      if (x === 0) next[i] += this.poisson(SOURCE * dose);
    }
    this.next = counts;
    this.counts = next;
    this.step++;
    this.history.set(next, (this.step % HISTORY) * SIZE);
  }

  past(cell: number, age: number) {
    return this.history[((this.step - age) % HISTORY) * SIZE + cell];
  }

  /** Read both panels from one ring. The returned buffer is reused on the next call. */
  average(window: number) {
    const n = Math.min(window, this.step + 1);
    this.means.fill(0);
    for (let age = 0; age < n; age++) {
      const offset = ((this.step - age) % HISTORY) * SIZE;
      for (let i = 0; i < SIZE; i++) this.means[i] += this.history[offset + i];
    }
    for (let i = 0; i < SIZE; i++) this.means[i] /= n;
    return this.means;
  }

  private random() {
    this.seed ^= this.seed << 13;
    this.seed ^= this.seed >>> 17;
    this.seed ^= this.seed << 5;
    return (this.seed >>> 0) / 4294967296;
  }

  private poisson(mean: number) {
    const limit = Math.exp(-mean);
    let n = 0, product = this.random();
    while (product > limit) {
      n++;
      product *= this.random();
    }
    return n;
  }
}

// Count blue cells even when a row has holes. Its range across rows and its
// signed mean error answer different questions: how even, and how far behind?
export function blueCounts(values: ArrayLike<number>) {
  let min = CELLS, max = 0, total = 0;
  for (let row = 0; row < ROWS; row++) {
    let n = 0;
    for (let x = 0; x < CELLS; x++) if (values[row * CELLS + x] >= BLUE) n++;
    min = Math.min(min, n);
    max = Math.max(max, n);
    total += n;
  }
  return { min, max, mean: total / ROWS };
}
