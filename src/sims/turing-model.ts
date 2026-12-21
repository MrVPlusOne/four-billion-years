// Periodic edges. A single row and a whole sheet use the same kinetics,
// mesh spacing and Euler step. For one row the vertical differences vanish.
export const COLS = 96;
export const ROWS = 56;
export const periods = [4, 12, 48];
export const amplitude = 0.005;
export type Reaction = "weak" | "spots" | "stripes";

export class Field {
  readonly width: number;
  readonly height: number;
  u: Float64Array;
  v: Float64Array;
  private nextU: Float64Array;
  private nextV: Float64Array;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    const n = width * height;
    this.u = new Float64Array(n);
    this.v = new Float64Array(n);
    this.nextU = new Float64Array(n);
    this.nextV = new Float64Array(n);
  }

  // The equilibrium (u, v) = (1, 0.9) is an exact fixed point.
  start(noise: (i: number) => number) {
    for (let i = 0; i < this.u.length; i++) this.u[i] = 1 + amplitude * noise(i);
    this.v.fill(0.9);
  }

  // Schnakenberg kinetics. Keep dt * D <= 1/4 for the planar stencil.
  advance(diffusion: number) {
    const { u, v, width: w, height: h, nextU, nextV } = this;
    for (let y = 0; y < h; y++) {
      const up = y ? -w : (h - 1) * w;
      const down = y === h - 1 ? -(h - 1) * w : w;
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        const l = x ? i - 1 : i + w - 1, r = x === w - 1 ? i - w + 1 : i + 1;
        const a = u[i], b = v[i];
        const du = u[l] + u[r] + u[i + up] + u[i + down] - 4 * a;
        const dv = v[l] + v[r] + v[i + up] + v[i + down] - 4 * b;
        const used = a * a * b;
        nextU[i] = a + 0.013 * (0.1 - a + used + du);
        nextV[i] = b + 0.013 * (0.9 - used + diffusion * dv);
      }
    }
    this.swap();
  }

  // Gray–Scott needs finite seeds. Here u is the spot-forming species
  // (usually called B) and v the replenished substrate (usually A).
  seed(cx: number, cy: number) {
    const { width: w, height: h } = this;
    for (let y = -2; y <= 2; y++) {
      for (let x = -2; x <= 2; x++) {
        if (x * x + y * y > 4) continue;
        const i = ((cy + y + h) % h) * w + (cx + x + w) % w;
        this.u[i] = 1;
        this.v[i] = 0.5;
      }
    }
  }

  advanceSeeds(spots: boolean, fast: boolean) {
    const f = spots ? 0.0367 : 0.029, k = spots ? 0.0649 : 0.057;
    const { u, v, width: w, height: h, nextU, nextV } = this;
    for (let y = 0; y < h; y++) {
      const up = y ? -w : (h - 1) * w;
      const down = y === h - 1 ? -(h - 1) * w : w;
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        const l = x ? i - 1 : i + w - 1, r = x === w - 1 ? i - w + 1 : i + 1;
        const du = 0.2 * (u[l] + u[r] + u[i + up] + u[i + down])
          + 0.05 * (u[l + up] + u[r + up] + u[l + down] + u[r + down]) - u[i];
        const dv = 0.2 * (v[l] + v[r] + v[i + up] + v[i + down])
          + 0.05 * (v[l + up] + v[r + up] + v[l + down] + v[r + down]) - v[i];
        const used = v[i] * u[i] * u[i];
        nextU[i] = u[i] + 0.5 * du + used - (k + f) * u[i];
        nextV[i] = v[i] + (fast ? 1 : 0.5) * dv - used + f * (1 - v[i]);
      }
    }
    this.swap();
  }

  private swap() {
    const { u, v } = this;
    this.u = this.nextU;
    this.v = this.nextV;
    this.nextU = u;
    this.nextV = v;
  }
}

export function rows() {
  return periods.map(period => {
    const field = new Field(COLS, 1);
    field.start(x => Math.cos(2 * Math.PI * x / period));
    return field;
  });
}
