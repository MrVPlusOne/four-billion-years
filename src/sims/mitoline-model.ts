// Only the number of red copies affects a cell's chances. Number its red slots
// first so the same draw can also identify the source of a particular copy.
export const CELLS = 36;
export const PER_CELL = 10;
export const TRIALS = 192;
export const MUTATE = 0.004;
export const EDGE = 0.6;
const HARM = 0.9;
export type Mode = "both" | "one";

export interface Copy {
  parent: number;
  slot: number;
  red: boolean;
}

export function fitness(red: number) {
  return 1 - HARM * red / PER_CELL;
}

export function redChance(red: number) {
  return (1 + EDGE) * red / (PER_CELL + EDGE * red);
}

export function seeded(seed: number) {
  return () => (seed = seed * 16807 % 2147483647) / 2147483647;
}

/** The first draw is part of the histogram. With mutation off every arm
 * consumes exactly eleven random numbers per birth, even for an all-red cell. */
export function experiment(families: number, seed: number) {
  const random = seeded(seed);
  const cells = Uint8Array.from({ length: 10 }, (_, i) =>
    i < families ? Math.floor(10 / families) + Number(i < 10 % families) : 0);
  const expected = cells.reduce((sum, n) => sum + fitness(n) * redChance(n), 0)
    / cells.reduce((sum, n) => sum + fitness(n), 0);
  const trace = pedigree(cells.length);
  const children = new Uint8Array(cells.length);
  const hist = new Uint16Array(101);
  const first = generation(cells, children, "one", random, 0, trace);
  hist[first]++;
  const scratch = new Uint8Array(cells.length);
  for (let i = 1; i < TRIALS; i++) hist[generation(cells, scratch, "one", random, 0)]++;
  const tail = hist.subarray(41).reduce((sum, n) => sum + n, 0);
  return { families, cells, expected, trace, children, first, hist, tail };
}

export type Experiment = ReturnType<typeof experiment>;

/** Follow one run in detail and keep its 191 companions at the same generation.
 * The next births are drawn once, so inspecting a family cannot change the run. */
export function runs(mode: Mode, seed: number) {
  const start = new Uint8Array(CELLS);
  for (let i = 0; i < 6; i++) start[i * 7] = 1;
  const trace = pedigree(CELLS);
  const first = new Uint8Array(CELLS);
  // Replay the course's original close-up. After this birth cohort each
  // repeat gets fresh draws, independent of which view the reader opens.
  generation(start, first, mode, seeded(7230), MUTATE, trace);
  const samples = Array.from({ length: TRIALS }, () => first.slice());
  let scratch = new Uint8Array(CELLS);
  const cells = start.slice();
  const bins = new Uint8Array(PER_CELL + 1);
  const totals = new Uint16Array(TRIALS).fill(6);
  const hist = new Uint16Array(11);
  const random = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  };
  function tally() {
    bins.fill(0);
    for (const n of cells) bins[n]++;
    hist.fill(0);
    // A separate zero bin distinguishes extinction in this generation
    // from a small share. Each of the ten other bins spans 36 copies.
    for (const total of totals) hist[Math.ceil(total / CELLS)]++;
  }
  tally();
  function advance() {
    cells.set(samples[0]);
    for (let i = 0; i < TRIALS; i++) {
      const current = samples[i];
      totals[i] = current.reduce((sum, n) => sum + n, 0);
      generation(current, scratch, mode, random, MUTATE, i === 0 ? trace : undefined);
      samples[i] = scratch;
      scratch = current;
    }
    tally();
  }
  return { mode, cells, trace, bins, totals, hist, advance };
}

export type Runs = ReturnType<typeof runs>;

function pedigree(size: number) {
  return Array.from({ length: size }, () =>
    Array.from({ length: PER_CELL }, () => ({ parent: 0, slot: 0, red: false })));
}

// In the other 191 runs only the number inherited matters. Tabulate the
// exact binomial CDF for five or ten copies, including mutations on green.
// After each draw, P(X ≤ k) = (1-p) P(prev ≤ k) + p P(prev ≤ k-1).
function copyCounts(size: number) {
  return Array.from({ length: PER_CELL + 1 }, (_, red) => {
    const p = MUTATE + (1 - MUTATE) * redChance(red);
    const cdf = new Float64Array(size).fill(1);
    for (let draw = 0; draw < size; draw++) {
      for (let k = draw; k > 0; k--) cdf[k] += p * (cdf[k - 1] - cdf[k]);
      cdf[0] *= 1 - p;
    }
    return cdf;
  });
}

const half = copyCounts(PER_CELL / 2);
const all = copyCounts(PER_CELL);
function countRed(cdf: Float64Array, draw: number) {
  let red = 0;
  while (red < cdf.length && draw >= cdf[red]) red++;
  return red;
}

const weights = new Float64Array(CELLS);
function generation(cells: Uint8Array, children: Uint8Array, mode: Mode, random: () => number,
                    mutation: number, trace?: Copy[][]) {
  let total = 0;
  for (let i = 0; i < cells.length; i++) {
    total += fitness(cells[i]);
    weights[i] = total;
  }
  function pick() {
    const draw = random() * total;
    let i = 0;
    while (weights[i] < draw) i++;
    return i;
  }
  let sum = 0;
  for (let i = 0; i < cells.length; i++) {
    const mother = pick();
    let father = mother;
    if (mode === "both") {
      father = pick();
      if (father === mother) father = pick(); // One retry, as in the original model.
    }
    if (!trace && mutation) {
      const n = mode === "both" ? countRed(half[cells[mother]], random()) + countRed(half[cells[father]], random())
        : countRed(all[cells[mother]], random());
      children[i] = n;
      sum += n;
      continue;
    }
    let count = 0;
    for (let k = 0; k < PER_CELL; k++) {
      const parent = k < PER_CELL / 2 ? mother : father;
      const n = cells[parent];
      const draw = random() * (PER_CELL + EDGE * n);
      const inherited = draw < (1 + EDGE) * n;
      const red = inherited || (mutation > 0 && random() < mutation);
      if (red) count++;
      if (!trace) continue;
      const copy = trace[i][k];
      copy.parent = parent;
      copy.slot = Math.floor(inherited ? draw / (1 + EDGE) : draw - EDGE * n);
      copy.red = red;
    }
    children[i] = count;
    sum += count;
  }
  return sum;
}
