// A race at fixed low oxygen. Time is in model ticks, concentration relative
// to a reference cell. At constant conditions the accumulated delay in
// Henry et al. (2020), eq. 9, reduces to elapsed time / delay time.
// Here each cell draws its own delay. The exponential scatter, scale and
// steep local power law are illustrative, not a fit to patients or mixtures.
export function draws(count: number, seed: number) {
  return Array.from({ length: count }, () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return -Math.log((seed + 0.5) / 4294967296);
  });
}

export function race(draw: number, concentration: number, transit = 100) {
  const delay = 130 * draw / Math.pow(concentration, 30);
  return { delay, transit, stop: Math.min(delay / transit, 1) };
}

export type Race = ReturnType<typeof race>;

// 0 in transit, 1 out first (including an exact tie), 2 fibre first.
// Progress is the fraction of a full crossing that has elapsed.
export function outcome(cell: Race, progress: number) {
  return progress < cell.stop ? 0 : cell.stop === 1 ? 1 : 2;
}

export function concentrationSeries(dilute: boolean, slow: boolean) {
  return draws(48, 71).map((draw, i) => {
    const concentration = (1 + (i - 24) / 300) * (dilute ? 0.92 : 1);
    return race(draw, concentration, slow ? 200 : 100);
  });
}

// Identical cell volumes and total haemoglobin. Keep shares in whole
// percentage points so the two sums match exactly, even while dragging.
export function distributions(seed: number, mean: number) {
  const paired = draws(32, seed);
  return [false, true].map(split => paired.map((draw, i) => {
    const fetal = split ? 2 * mean * (i % 2) : mean;
    return { ...race(draw, 1.07 * (1 - fetal / 100)), fetal };
  }));
}
