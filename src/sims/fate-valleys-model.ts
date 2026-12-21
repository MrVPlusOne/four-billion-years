// A symmetric path through the cusp (Sáez, Briscoe & Rand, 2022, fig. 7c).
// One tick is 0.01 model time units. Neither the schedule nor the force is a measurement.
export const END = 1400;
export const PUSH = 50;
export const EARLY = 25;
export const DEMO = 550;
export const SPACING = 25;
export const LAST = 1200;

/** The two minima at ±√r coalesce at zero while r is nonpositive. */
export function ridge(tick: number): number {
  return 1 - 1.6 * Math.max(0, Math.min(1, (tick - 100) / 200, (800 - tick) / 300));
}

/** Height above the valley floor for V = x⁴/4 − rx²/2. */
export function height(x: number, r: number): number {
  return (x * x * (x * x - 2 * r) + (r > 0 ? r * r : 0)) / 4;
}

/** Move down the local slope, dx/dt = rx − x³ + u(t), from the same left minimum.
 * Only the onset of a raised-cosine pulse changes. Store every tick for replay. */
export function trace(onset: number, path: Float64Array = new Float64Array(END + 1)): Float64Array {
  let x = path[0] = -1;
  for (let i = 0; i < END; i++) {
    const phase = (i + 0.5 - onset) / PUSH;
    const u = phase >= 0 && phase < 1 ? 0.76 * (1 - Math.cos(2 * Math.PI * phase)) : 0;
    const mid = x + 0.005 * ((ridge(i) - x * x) * x + u);
    x += 0.01 * ((ridge(i + 0.5) - mid * mid) * mid + u);
    path[i + 1] = x;
  }
  return path;
}
