// Distances in the image plane are measured in sensor pixels. These dimensions
// and the photon budget set the scale of the example, not a particular animal.
export const W = 108, H = 72;
const R = 22, WHITE = 120;

/** Diameter relative to the fully open cup, power relative to focus (d/f). */
export function optics(diameter: number, power: number) {
  const radius = R * diameter;
  // From one distant point, a ray entering at u lands at d tan(θ) + (1 − d/f) u.
  // Keep the sign in the cutaway: beyond focus the marginal rays trade places.
  return { light: diameter * diameter, radius, spread: radius * (1 - power) };
}

/** Project the same scene at fixed exposure time. The returned counts are reused. */
export function sensor(rgba: Uint8ClampedArray) {
  // Invert both axes and extend the water at the edges. Row sums let us add a
  // whole chord of a circular blur in two reads, regardless of its diameter.
  const stride = W + 2 * R + 1;
  const rows = new Float32Array(stride * (H + 2 * R));
  for (let y = -R; y < H + R; y++) {
    const sy = H - 1 - Math.max(0, Math.min(H - 1, y));
    let sum = 0;
    for (let x = -R; x < W + R; x++) {
      const sx = W - 1 - Math.max(0, Math.min(W - 1, x));
      const i = (sy * W + sx) * 4;
      const value = (0.22 * rgba[i] + 0.72 * rgba[i + 1] + 0.06 * rgba[i + 2]) / 255;
      sum += WHITE * value * value;
      rows[(y + R) * stride + x + R + 1] = sum;
    }
  }

  const cache: Float32Array[] = [];
  function disk(r: number) {
    if (cache[r]) return cache[r];
    const field = new Float32Array(W * H);
    let area = 0;
    for (let dy = -r; dy <= r; dy++) {
      const dx = Math.floor(Math.sqrt(r * r - dy * dy));
      area += 2 * dx + 1;
      for (let y = 0; y < H; y++) {
        const row = (y + R + dy) * stride + R;
        for (let x = 0; x < W; x++) field[y * W + x] += rows[row + x + dx + 1] - rows[row + x - dx];
      }
    }
    for (let i = 0; i < field.length; i++) field[i] /= area;
    return cache[r] = field;
  }

  const counts = new Uint8Array(W * H);
  return ({ light, spread }: ReturnType<typeof optics>, exposure: number) => {
    const r = Math.abs(spread), f = r - Math.floor(r);
    const a = disk(Math.floor(r)), b = disk(Math.ceil(r));
    // Inverse Poisson CDF: exactly one uniform draw per pixel. Keep its rank
    // while dragging or replaying; only a new exposure changes the grain.
    let seed = exposure;
    for (let i = 0; i < counts.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      let u = seed / 4294967296;
      const mean = light * (a[i] + (b[i] - a[i]) * f);
      let p = Math.exp(-mean), n = 0;
      while (u > p) {
        u -= p;
        p *= mean / ++n;
      }
      counts[i] = n;
    }
    return counts;
  };
}
