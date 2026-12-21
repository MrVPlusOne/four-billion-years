// Oxygen is relative to the concentration at a fully supplied surface.
// Diffusion and saturating uptake follow Grimes, Fletcher & Partridge (2014),
// doi:10.1098/rsos.140080. Length, time and rate units must be consistent.

/**
 * A square mesh, indexed by x + y * width. The outer edges are sealed.
 * Set fixed[i] = 1 for an inexhaustible source (including any open boundary),
 * or supply[i] for finite replenishment proportional to the local deficit.
 * Both supply and maximum uptake are rates multiplied by the time step.
 * Edit the maps in place. Read field.c again after stepping (buffers swap).
 */
export function oxygenGrid(width: number, height: number, diffusion: number, halfSaturation: number) {
  const size = width * height;
  const fixed = new Uint8Array(size);
  const supply = new Float32Array(size);
  const uptake = new Float32Array(size);
  let c = new Float32Array(size);
  let next = new Float32Array(size);

  // diffusion = D Δt / Δx² ≤ 1/4. A missing neighbour reflects its own
  // cell's value, so a sealed edge exchanges no oxygen. Treat local rates
  // implicitly (with the old saturation denominator) to keep 0 ≤ c ≤ 1.
  function step(count = 1) {
    for (let n = 0; n < count; n++) {
      for (let y = 0, i = 0; y < height; y++) {
        for (let x = 0; x < width; x++, i++) {
          if (fixed[i]) {
            next[i] = 1;
            continue;
          }
          const v = c[i];
          const lap = (x ? c[i - 1] : v) + (x + 1 < width ? c[i + 1] : v)
            + (y ? c[i - width] : v) + (y + 1 < height ? c[i + width] : v) - 4 * v;
          next[i] = (v + diffusion * lap + supply[i]) / (1 + supply[i] + uptake[i] / (halfSaturation + v));
        }
      }
      const tmp = c;
      c = next;
      next = tmp;
    }
  }

  return { get c() { return c; }, fixed, supply, uptake, step };
}

/**
 * From centre (0) to exposed surface (n), in a ball or far from a sheet's
 * edges. depth is radius or HALF thickness. A fixed time step works even
 * for a very thin sheet because diffusion here is implicit too.
 */
export function oxygenProfile(shape: "ball" | "sheet", depth: number, diffusion: number, halfSaturation: number, dt: number) {
  const n = 64;
  const c = new Float64Array(n + 1);
  c[n] = 1;
  const a = diffusion * dt * (n / depth) ** 2;
  const inward = new Float64Array(n);
  const outward = new Float64Array(n);
  const ratio = new Float64Array(n);
  const rhs = new Float64Array(n);
  // c'' + 2c'/r in a sphere, c'' in a slab. At r=0 symmetry gives
  // c'(0)=0 and the spherical Laplacian tends to 3c''(0).
  outward[0] = (shape === "ball" ? 6 : 2) * a;
  for (let i = 1; i < n; i++) {
    const curvature = shape === "ball" ? 1 / i : 0;
    inward[i] = (1 - curvature) * a;
    outward[i] = (1 + curvature) * a;
  }

  // Eliminate one neighbour at a time, then substitute from the known
  // surface back to the centre. Return the largest change in concentration.
  function step(maxUptake: number) {
    let last = 0;
    let slope = 0;
    for (let i = 0; i < n; i++) {
      const sink = maxUptake * dt / (halfSaturation + c[i]);
      const diagonal = 1 + sink + outward[i] + inward[i] * (1 - slope);
      rhs[i] = last = (c[i] + inward[i] * last) / diagonal;
      ratio[i] = slope = outward[i] / diagonal;
    }
    let change = 0;
    for (let i = n - 1; i >= 0; i--) {
      const value = rhs[i] + ratio[i] * c[i + 1];
      change = Math.max(change, Math.abs(value - c[i]));
      c[i] = value;
    }
    return change;
  }

  return { c, step };
}
