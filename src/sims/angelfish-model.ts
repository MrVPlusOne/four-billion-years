// Two signed deviations from a reference level, not counts of pigment cells.
// A FitzHugh–Nagumo type reaction on an expanding patch with no-flux edges.
export const W = 66, H = 40;
export const duration = 320;
// Growth tapers off near full size. The chart samples equal time intervals.
export const lengthAt = (frame: number) => 2 - (1 - frame / duration) ** 2;
export const margin = 3; // Show the interior, away from the two reflecting ends.
export const midline = Math.floor(H / 2);
export const threshold = 0.1;

export class Skin {
  u = new Float32Array(W * H);
  private v = new Float32Array(W * H);
  private nextU = new Float32Array(W * H);
  private nextV = new Float32Array(W * H);
  frame = 0;

  constructor() {
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        this.u[i] = -0.45 * Math.cos(6 * Math.PI * (x + 0.5) / W + 0.26 * Math.sin(y * 0.17 + x * 0.07));
        this.v[i] = this.u[i] * 0.23;
      }
    }
  }

  advance() {
    for (let k = 1; k <= 20; k++) this.evolve(lengthAt(this.frame + k / 20));
    this.frame++;
  }

  private evolve(size: number) {
    const { u, v, nextU, nextV } = this;
    // Same mesh on a longer body: the distance between samples scales
    // with size. A slight dorsal-to-ventral gradient staggers the onset.
    const d = 4 / (size * size);
    for (let y = 0; y < H; y++) {
      const dx = d * (0.82 + 0.36 * y / H);
      const above = y ? -W : 0, below = y === H - 1 ? 0 : W;
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        const l = x ? i - 1 : i, r = x === W - 1 ? i : i + 1;
        const a = u[i], b = v[i];
        const du = dx * (u[l] + u[r] - 2 * a) + 1.1 * d * (u[i + above] + u[i + below] - 2 * a);
        const dv = dx * (v[l] + v[r] - 2 * b) + d * (v[i + above] + v[i + below] - 2 * b);
        nextU[i] = a + 0.0065 * (0.7 * a - a * a * a - b - 0.065 + 0.6 * du);
        nextV[i] = b + 0.0065 * (1.25 * a - b + 8 * dv);
      }
    }
    this.u = nextU; this.v = nextV;
    this.nextU = u; this.nextV = v;
  }

  bands(y: number) {
    let count = 0;
    for (let i = y * W + margin; i < (y + 1) * W - margin; i++) {
      if (this.u[i] > threshold && this.u[i - 1] <= threshold) count++;
    }
    return count;
  }
}
