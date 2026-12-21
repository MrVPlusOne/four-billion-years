// Hodgkin & Huxley (1952), shifted to inside-minus-outside mV with rest at
// −65. The coupling, compartment lengths and passive loads are illustrative.
// Removing a wrap restores capacitance and leak, not voltage-gated channels.
export const SPAN = 12;
export const LAST = SPAN * 6;
export const WIDTH = LAST + 1;
export const DT = 0.02; // model ms

export interface Pulse {
  site: number; // observation window, 0…6
  start: number; // model ms
}

// Effective conductance in mS/cm². Identical 0.4 ms, 320 µA/cm² pulses
// inject current locally without forcing voltage or overriding recovery.
const G = 20;
const REST = -65;

function rates(dt: number) {
  // Exact gate relaxation at fixed V. Tabulate every tenth of a millivolt.
  const table = new Float64Array(1801 * 6);
  const trap = (x: number) => x === 0 ? 1 : x / (1 - Math.exp(-x));
  let k = 0;
  function gate(a: number, b: number) {
    table[k++] = a / (a + b);
    table[k++] = Math.exp(-(a + b) * dt);
  }
  for (let i = 0; i <= 1800; i++) {
    const v = i / 10 - 110;
    gate(trap((v + 40) / 10), 4 * Math.exp(-(v + 65) / 18));
    gate(0.07 * Math.exp(-(v + 65) / 20), 1 / (1 + Math.exp(-(v + 35) / 10)));
    gate(0.1 * trap((v + 55) / 10), 0.125 * Math.exp(-(v + 65) / 80));
  }
  return table;
}

const standard = rates(DT);

/** Record a trial once, so playback, stepping and inspection use identical samples.
 * null = uniformly excitable membrane. Otherwise bit j removes wrap j. */
export function record(mask: number | null, pulses: Pulse[], duration = 12, dt = DT) {
  const rate = dt === DT ? standard : rates(dt);
  const end = Math.round(duration / dt);
  const grid = () => new Float64Array(WIDTH);
  const rest = (REST + 110) * 60;
  const m = grid().fill(rate[rest]), h = grid().fill(rate[rest + 2]), n = grid().fill(rate[rest + 4]);
  const v = grid().fill(REST), upper = grid(), rhs = grid(), load = grid();
  for (let i = 0; i < WIDTH; i++) {
    if (mask !== null && i % SPAN !== 0) load[i] = mask & (1 << Math.floor(i / SPAN)) ? 1 : 0.025;
  }

  const voltage = new Float32Array((end + 1) * WIDTH);
  const trace = () => new Float32Array(end + 1);
  const sites = Array.from({ length: 7 }, () => ({
    m: trace(), h: trace(), n: trace(), crossings: [] as number[], peak: 0,
  }));
  function save(t: number) {
    voltage.set(v, t * WIDTH);
    for (let j = 0; j < sites.length; j++) {
      const i = j * SPAN, s = sites[j];
      s.m[t] = m[i];
      s.h[t] = h[i];
      s.n[t] = n[i];
      if (v[i] >= 0 && voltage[(t - 1) * WIDTH + i] < 0) s.crossings.push(t);
      if (v[i] > voltage[s.peak * WIDTH + i]) s.peak = t;
    }
  }
  save(0);
  const input = grid();
  for (let t = 1; t <= end; t++) {
    input.fill(0);
    for (const p of pulses) {
      const elapsed = t - 1 - Math.round(p.start / dt);
      if (elapsed >= 0 && elapsed < Math.round(0.4 / dt)) input[p.site * SPAN] = 320;
    }
    // Implicit axial current with sealed ends. Eliminate the left neighbour
    // as we go, then back-substitute from the right (tridiagonal solve).
    for (let i = 0; i < WIDTH; i++) {
      const u = v[i], c = load[i] || 1;
      let sodium = 0, potassium = 0;
      if (!load[i]) {
        const k = Math.min(1800, Math.max(0, Math.round((u + 110) * 10))) * 6;
        const a = m[i] = rate[k] + (m[i] - rate[k]) * rate[k + 1];
        const b = h[i] = rate[k + 2] + (h[i] - rate[k + 2]) * rate[k + 3];
        const d = n[i] = rate[k + 4] + (n[i] - rate[k + 4]) * rate[k + 5];
        sodium = 120 * a * a * a * b;
        potassium = 36 * d * d * d * d;
      }
      const leak = 0.3 * c;
      const drive = 50 * sodium - 77 * potassium + leak * (load[i] ? REST : -54.387) + input[i];
      const diagonal = c / dt + sodium + potassium + leak + (i === 0 || i === LAST ? G : 2 * G);
      const den = diagonal - (i ? G * upper[i - 1] : 0);
      upper[i] = G / den;
      rhs[i] = (c / dt * u + drive + (i ? G * rhs[i - 1] : 0)) / den;
    }
    for (let i = LAST; i >= 0; i--) v[i] = rhs[i] + (i < LAST ? upper[i] * v[i + 1] : 0);
    save(t);
  }
  const value = (site: number, t: number) => voltage[t * WIDTH + site * SPAN];
  return { voltage, sites, value, end };
}

export type Trial = ReturnType<typeof record>;
