// A site is x + 64y. All walks start at the origin and have just 13 bonds,
// so the two coordinates are unambiguous even after repeated quarter turns.
export const stride = 64;
export const yOf = (point: number) => Math.round(point / stride);
export const xOf = (point: number) => point - stride * yOf(point);
export const preference = 2.2;
export type Pair = [number, number];

export function contacts(path: number[], sequence: string, pairs?: Pair[]): number {
  let n = 0;
  for (let i = 0; i < path.length; i++) {
    if (sequence[i] !== "1") continue;
    // One lattice step changes parity. Skip covalent neighbours too.
    for (let j = i + 3; j < path.length; j += 2) {
      if (sequence[j] !== "1") continue;
      const gap = Math.abs(path[i] - path[j]);
      if (gap !== 1 && gap !== stride) continue;
      n++;
      if (pairs) pairs.push([i, j]);
    }
  }
  return n;
}

/** Put the 9–12 square shared by every optimum in the same frame. */
export function aligned(code: number): number[] {
  const path = [0, 1];
  const steps = [1, stride, -1, -stride];
  for (let i = 22; i >= 0; i -= 2) path.push(path[path.length - 1] + steps[(code >> i) & 3]);
  const u = path[11] - path[8], v = path[9] - path[8];
  return path.map(p => {
    const x = xOf(p - path[8]), y = yOf(p - path[8]);
    return x * xOf(u) + y * yOf(u) + stride * (x * xOf(v) + y * yOf(v));
  });
}

/** Exact equilibrium for the model, independent of how long a sample runs. */
export function equilibrium(counts: number[]): number {
  // The straight walk alone has four orientations instead of eight.
  const weights = counts.map((n, i) => (8 * n - (i === 0 ? 4 : 0)) * Math.exp(preference * i));
  return weights[weights.length - 1] / weights.reduce((a, b) => a + b);
}

export function chain(path = Array.from({ length: 14 }, (_, i) => Math.ceil(i / 2) + stride * Math.floor(i / 2))) {
  return { path, trial: path.slice(), count: 0, peak: 0 };
}

export type Chain = ReturnType<typeof chain>;

/** One proposal, including a rejected turn. The sampler never sees the catalogue. */
export function bend(a: Chain, sequence: string, bias: number, pivot: number, turn: number, draw: number) {
  const { path, trial } = a;
  const origin = path[pivot];
  let clash = false;
  for (let i = 0; i < path.length; i++) {
    const d = path[i] - origin;
    trial[i] = i <= pivot ? path[i] : origin + turn * (stride * xOf(d) - yOf(d));
    if (i > pivot && trial.indexOf(trial[i]) < i) clash = true;
  }
  if (clash) return "clash";
  const count = contacts(trial, sequence);
  if (draw >= Math.exp(bias * (count - a.count))) return "held";
  a.path = trial;
  a.trial = path;
  a.count = count;
  a.peak = Math.max(a.peak, count);
  return "moved";
}

export function sample(seed: number, sequence: string, bias: number) {
  const chains = Array.from({ length: 24 }, () => chain());
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  function step() {
    for (const a of chains) {
      // Always spend three draws, even on a clash, to pair replays exactly.
      bend(a, sequence, bias, 1 + Math.floor(12 * random()), random() < 0.5 ? -1 : 1, random());
    }
  }
  return { chains, step };
}
