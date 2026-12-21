// A sealed pool. Concentration, time, distance and rates are dimensionless.
// The sign of product inhibition matters here, not a fit to a species.
export const WIDTH = 60, HEIGHT = 32, ROW = WIDTH + 2;
export const ARCHAEON_X = 11, MID_Y = 16, NEAR = 24, FAR = 48;
const D = 0.215, RATE = 0.12, FLOOR = 0.08;
const SIZE = ROW * (HEIGHT + 2);

export function index(x: number, y: number) {
  return (y + 1) * ROW + x + 1;
}

// Offsets from each cell centre. Moving a partner changes only the sink,
// never the water (including the low-H₂ wake at the previous position).
function patch(rx: number, ry: number) {
  const cells = [];
  for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) {
    if ((x / rx) ** 2 + (y / ry) ** 2 < 1) cells.push(y * ROW + x);
  }
  return cells;
}
const source = patch(5.5, 5.5).map(i => i + index(ARCHAEON_X, MID_Y));
const sink = patch(4.1 / 0.92, 4.1 / 1.22);

// Mirror the boundary values into a one-cell margin for zero outward flux.
function seal(u: Float64Array) {
  for (let i = ROW + 1; i < SIZE - ROW; i += ROW) {
    u[i - 1] = u[i];
    u[i + WIDTH] = u[i + WIDTH - 1];
  }
  for (let x = 1; x <= WIDTH; x++) {
    u[x] = u[x + ROW];
    u[SIZE - ROW + x] = u[SIZE - 2 * ROW + x];
  }
}

export class Pool {
  water = new Float64Array(SIZE);
  private next = new Float64Array(SIZE);
  private weight = new Float64Array(SIZE);
  partnerX = FAR;
  producing = true;
  consuming = true;

  /** Use the very same local reaction as advance, evaluated on the visible field. */
  get breakdown() {
    if (!this.producing) return 0;
    let sum = 0;
    for (const i of source) sum += 1 - this.water[i];
    return 100 * RATE * sum;
  }

  get uptake() {
    if (!this.consuming) return 0;
    const base = index(this.partnerX, MID_Y);
    let sum = 0;
    for (const i of sink) sum += this.water[base + i] - FLOOR;
    return 100 * RATE * sum;
  }

  advance(steps: number) {
    const base = index(this.partnerX, MID_Y);
    let u = this.water, v = this.next;
    for (let step = 0; step < steps; step++) {
      seal(u);
      // 4D + RATE < 1, so each new value is a convex combination of
      // neighbours, the old value and (on a patch) either 1 or FLOOR.
      for (let y = 1; y <= HEIGHT; y++) {
        const end = y * ROW + WIDTH;
        for (let i = end - WIDTH + 1; i <= end; i++) {
          v[i] = u[i] + D * (u[i - 1] + u[i + 1] + u[i - ROW] + u[i + ROW] - 4 * u[i]);
        }
      }
      if (this.producing) for (const i of source) v[i] += RATE * (1 - u[i]);
      if (this.consuming) for (const j of sink) v[base + j] -= RATE * (u[base + j] - FLOOR);
      const old = u; u = v; v = old;
    }
    this.water = u;
    this.next = v;
  }

  /** Go straight to the long-time limit for stills, without replaying the transient. */
  settle() {
    if (!this.producing || !this.consuming) {
      this.water.fill(this.producing ? 1 : FLOOR);
      return;
    }
    // Red-black relaxation of the same steady balance. Updating alternate
    // sites together removes the dependency on the preceding column.
    const u = this.water, rhs = this.next, weight = this.weight;
    u.fill(0);
    rhs.fill(0);
    for (const i of source) rhs[i] = RATE / D;
    for (const j of sink) rhs[index(this.partnerX, MID_Y) + j] = FLOOR * RATE / D;
    const omega = 1.95;
    for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) {
      const i = index(x, y);
      const walls = Number(y === 0 || y === HEIGHT - 1) + Number(x === 0 || x === WIDTH - 1);
      weight[i] = omega / (4 - walls + (rhs[i] ? RATE / D : 0));
      u[i] = 0.55;
    }
    for (let pass = 0; pass < 600; pass++) {
      for (let y = 0; y < HEIGHT; y++) {
        const end = index(WIDTH, y);
        for (let i = index((pass + y) % 2, y); i < end; i += 2) {
          const around = u[i - 1] + u[i + 1] + u[i - ROW] + u[i + ROW];
          u[i] = weight[i] * (around + rhs[i]) + (1 - omega) * u[i];
        }
      }
    }
  }
}
