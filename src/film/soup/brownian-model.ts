// The motion of the speck. Thousands of light discs collide with each other and with
// one heavy disc, elastically, and nothing else moves it. The run is recorded once, so
// the film can show it without the water, go back, and show it again slowly with it.

export const BOX_W = 1200, BOX_H = 720;
export const MOLECULE = 6, SPECK = 34;
const COUNT = 3000, MASS = 40, SPEED = 400;
/** Steps in a second, and steps between two recorded moments. */
const STEPS = 240, KEEP = 4;
const RATE = STEPS / KEEP;

export interface Hit {
  /** When, and in which direction from the speck's centre. */
  at: number;
  x: number;
  y: number;
  /** How hard, where 1 is an average hit. */
  push: number;
  /** A hit from the far side came at nearly the same time, so the two cancel. */
  paired: boolean;
}

export interface Run {
  /** The speck at second `s`. It is never wrapped around the edge of the box. */
  speck(s: number): [number, number];
  /** Calls `see` with every molecule within `reachX`, `reachY` of a point. */
  molecules(s: number, x: number, y: number, reachX: number, reachY: number, see: (x: number, y: number, i: number) => void): void;
  hits: Hit[];
}

/** Everything that happens in `seconds`, from molecules scattered at random. */
export function record(random: () => number, seconds: number): Run {
  const n = COUNT, w = BOX_W, h = BOX_H, dt = 1 / STEPS, touch = 2 * MOLECULE, reach = SPECK + MOLECULE;
  const x = new Float64Array(n), y = new Float64Array(n), u = new Float64Array(n), v = new Float64Array(n);
  let bx = w / 2, by = h / 2, bu = 0, bv = 0;
  // A jostled grid, with the speck's place left free.
  const cols = 75, rows = 45, free: [number, number][] = [];
  for (let i = 0; i < cols * rows; i++) {
    const px = (i % cols + .5) * w / cols, py = (Math.floor(i / cols) + .5) * h / rows;
    if ((px - bx) ** 2 + (py - by) ** 2 > (reach + 4) ** 2) free.push([px, py]);
  }
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(random() * (free.length - i));
    [free[i], free[j]] = [free[j], free[i]];
    [x[i], y[i]] = free[i];
    let a: number, b: number;
    do { a = 2 * random() - 1; b = 2 * random() - 1; } while (a * a + b * b > 1);
    u[i] = a * SPEED;
    v[i] = b * SPEED;
  }
  const across = Math.floor(w / touch), down = Math.floor(h / touch);
  const first = new Int32Array(across * down), next = new Int32Array(n);
  const frames = Math.floor(seconds * RATE) + 2;
  const past = new Float32Array(frames * n * 2), path = new Float64Array(frames * 2);
  const hits: Hit[] = [];
  for (let step = 0; step < frames * KEEP; step++) {
    if (step % KEEP === 0) {
      const f = step / KEEP;
      path[2 * f] = bx;
      path[2 * f + 1] = by;
      for (let i = 0; i < n; i++) {
        past[2 * (f * n + i)] = x[i];
        past[2 * (f * n + i) + 1] = y[i];
      }
    }
    first.fill(-1);
    for (let i = 0; i < n; i++) {
      x[i] += u[i] * dt;
      y[i] += v[i] * dt;
      if (x[i] < 0) x[i] += w; else if (x[i] >= w) x[i] -= w;
      if (y[i] < 0) y[i] += h; else if (y[i] >= h) y[i] -= h;
    }
    bx += bu * dt;
    by += bv * dt;
    // Each molecule meets those already placed in the nine cells around it.
    for (let i = 0; i < n; i++) {
      const cx = Math.min(across - 1, Math.floor(x[i] / touch)), cy = Math.min(down - 1, Math.floor(y[i] / touch));
      for (let a = cy - 1; a <= cy + 1; a++) for (let b = cx - 1; b <= cx + 1; b++) {
        for (let j = first[(a + down) % down * across + (b + across) % across]; j >= 0; j = next[j]) {
          let dx = x[i] - x[j], dy = y[i] - y[j];
          if (dx > w / 2) dx -= w; else if (dx < -w / 2) dx += w;
          if (dy > h / 2) dy -= h; else if (dy < -h / 2) dy += h;
          const d2 = dx * dx + dy * dy;
          if (d2 >= touch * touch || d2 === 0) continue;
          const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, closing = (u[i] - u[j]) * nx + (v[i] - v[j]) * ny;
          if (closing < 0) {
            u[i] -= closing * nx; v[i] -= closing * ny;
            u[j] += closing * nx; v[j] += closing * ny;
          }
          const apart = (touch - d) / 2;
          x[i] += nx * apart; y[i] += ny * apart;
          x[j] -= nx * apart; y[j] -= ny * apart;
        }
      }
      const cell = cy * across + cx;
      next[i] = first[cell];
      first[cell] = i;
    }
    for (let i = 0; i < n; i++) {
      let dx = x[i] - bx, dy = y[i] - by;
      dx -= w * Math.round(dx / w);
      dy -= h * Math.round(dy / h);
      const d2 = dx * dx + dy * dy;
      if (d2 >= reach * reach) continue;
      const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, closing = (u[i] - bu) * nx + (v[i] - bv) * ny;
      if (closing < 0) {
        const push = 2 * closing / (1 + 1 / MASS);
        u[i] -= push * nx; v[i] -= push * ny;
        bu += push * nx / MASS; bv += push * ny / MASS;
        hits.push({ at: step * dt, x: nx, y: ny, push: -push, paired: false });
      }
      x[i] += nx * (reach - d);
      y[i] += ny * (reach - d);
    }
  }
  const usual = hits.reduce((s, q) => s + q.push, 0) / hits.length;
  for (const q of hits) q.push /= usual;
  pair(hits);

  const around = (s: number) => {
    const exact = Math.max(0, Math.min(frames - 1.001, s * RATE)), f = Math.floor(exact);
    return [f, exact - f];
  };
  return {
    hits,
    speck(s) {
      const [f, k] = around(s);
      return [path[2 * f] * (1 - k) + path[2 * f + 2] * k, path[2 * f + 1] * (1 - k) + path[2 * f + 3] * k];
    },
    molecules(s, cx, cy, reachX, reachY, see) {
      const [f, k] = around(s);
      for (let i = 0; i < n; i++) {
        const a = 2 * (f * n + i), b = a + 2 * n;
        let dx = past[b] - past[a], dy = past[b + 1] - past[a + 1];
        dx -= w * Math.round(dx / w);
        dy -= h * Math.round(dy / h);
        let px = past[a] + dx * k - cx, py = past[a + 1] + dy * k - cy;
        px -= w * Math.round(px / w);
        py -= h * Math.round(py / h);
        if (Math.abs(px) < reachX && Math.abs(py) < reachY) see(cx + px, cy + py, i);
      }
    },
  };
}

/** Match each hit with one from the opposite side at nearly the same time. What is left over is what moves the speck. */
function pair(hits: Hit[]) {
  hits.forEach((q, i) => {
    if (q.paired) return;
    for (let j = i + 1; j < hits.length && hits[j].at < q.at + .09; j++) {
      const p = hits[j];
      if (p.paired || q.x * p.x + q.y * p.y > -.8) continue;
      p.paired = q.paired = true;
      return;
    }
  });
}
