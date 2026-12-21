// A small, planar vascular bed. Positions, pressures and rate constants are in
// illustrative units. See Secomb et al. (2013), doi:10.1371/journal.pcbi.1002983.
// We keep the vessel radii and viscosity fixed and omit pruning and axial O₂ loss.
import { oxygenGrid } from "./oxygen-field";

export const W = 81, H = 61;
export const threshold = 0.17, cellRadius = 1.57;
export interface Point { x: number; y: number }

const index = (p: Point) => Math.round(p.x) + W * Math.round(p.y);
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

export interface Vessel {
  a: number;
  b: number;
  r: number;
  path: Point[];
  length: number;
  g: number;
  q: number;
  open: boolean;
  clipped: boolean;
}

/** Distance to the drawn centreline, also used to pick the nearest vessel. */
export function distanceTo(p: Point, e: Vessel) {
  let d = Infinity;
  for (const v of e.path) d = Math.min(d, (p.x - v.x) ** 2 + (p.y - v.y) ** 2);
  return Math.sqrt(d);
}

function segment(nodes: Point[], a: number, b: number, r: number, bend: number): Vessel {
  const u = nodes[a], v = nodes[b], dx = v.x - u.x, dy = v.y - u.y;
  const n = Math.ceil(distance(u, v) * 2);
  const path: Point[] = [];
  let length = 0;
  for (let j = 0; j <= n; j++) {
    const t = j / n, bow = bend * Math.sin(t * Math.PI) + 0.026 * Math.sin(t * 2 * Math.PI);
    path.push({ x: u.x + dx * t - dy * bow, y: u.y + dy * t + dx * bow });
    if (j) length += distance(path[j - 1], path[j]);
  }
  return { a, b, r, path, length, g: r ** 4 / length, q: 0, open: true, clipped: false };
}

// Kirchhoff balance at each junction. Nodes 0 and 1 have prescribed pressures.
// Eliminate the interior pressures. Each floating component has one free
// pressure offset (a zero pivot), which can be set to zero without inducing flow.
function pressureSolver(n: number) {
  const rows = Array.from({ length: n }, () => new Float64Array(n + 1));
  const p = new Float64Array(n);
  return (edges: Vessel[], difference: number) => {
    p[0] = difference;
    for (const row of rows) row.fill(0);
    for (const { a, b, g, open, clipped } of edges) {
      if (!open || clipped) continue;
      rows[a][a] += g;
      rows[b][b] += g;
      rows[a][b] -= g;
      rows[b][a] -= g;
    }
    for (let i = 2; i < n; i++) rows[i][n] = -rows[i][0] * difference;
    for (let i = 2; i < n; i++) {
      const row = rows[i];
      if (row[i] < 1e-12) continue;
      for (let j = i + 1; j < n; j++) {
        const other = rows[j];
        if (!other[i]) continue;
        const f = other[i] / row[i];
        for (let k = i + 1; k <= n; k++) other[k] -= f * row[k];
      }
    }
    for (let i = n - 1; i >= 2; i--) {
      const row = rows[i];
      let rhs = row[n];
      for (let j = i + 1; j < n; j++) rhs -= row[j] * p[j];
      p[i] = row[i] < 1e-12 ? 0 : rhs / row[i];
    }
    for (const e of edges) {
      const q = e.g * (p[e.a] - p[e.b]);
      e.q = e.open && !e.clipped && Math.abs(q) > 1e-12 ? q : 0;
    }
  };
}

/** A reproducible tissue sample shared by the close-up and the growing network. */
export function vesselBed() {
  const nodes = [
    [3, 29], [77, 29], [15, 30], [65, 30], [18, 17], [62, 18], [14, 6], [67, 7],
    [12, 42], [28, 43], [42, 46], [55, 42], [28, 32], [40, 30], [53, 32], [59, 31],
    [28, 7], [41, 5], [54, 7],
  ].map(([x, y]) => ({ x, y }));
  const arc = (a: number, b: number, bend: number, r = 1) => segment(nodes, a, b, r, bend);
  const middle = [arc(2, 12, 0.09), arc(12, 13, -0.08), arc(13, 14, 0.08), arc(14, 15, -0.06)];
  const join = arc(15, 3, 0.04);
  const upper = arc(4, 12, 0.12), lower = arc(9, 12, -0.08);
  const edges = [
    arc(0, 2, 0.05, 1.3), arc(3, 1, -0.06, 1.3),
    arc(2, 4, -0.1, 1.18), arc(4, 6, 0.08), arc(3, 5, 0.09, 1.18), arc(5, 7, -0.1),
    arc(2, 8, 0.06), arc(3, 11, -0.08), arc(11, 10, -0.1), arc(10, 9, 0.07),
    arc(6, 16, -0.07), arc(16, 17, 0.06), arc(17, 18, -0.05), arc(18, 7, 0.1),
    ...middle, join, upper, lower,
  ];
  const focus = { x: 40, y: 26 };
  // Reserve intercellular spaces where sprouts can meet. An empty diameter
  // disk gives local neighbours without crossing diagonals (Gabriel graph).
  let seed = 317;
  const jitter = () => ((seed = seed * 16807 % 2147483647) / 2147483647 - 0.5) * 3;
  for (let j = 0; j < 7; j++) {
    for (let x = 5 + j % 2 * 5; x < W - 3; x += 10) {
      const p = { x: x + jitter(), y: 5 + j * 8.4 + jitter() };
      if (edges.every(e => distanceTo(p, e) > 5.8)) nodes.push(p);
    }
  }
  const sites: Vessel[] = [];
  for (let a = 2; a < nodes.length; a++) {
    for (let b = a + 1; b < nodes.length; b++) {
      const u = nodes[a], v = nodes[b], d = distance(u, v);
      if (d > 14 || edges.some(e => (e.a === a && e.b === b) || (e.a === b && e.b === a))) continue;
      const mid = { x: (u.x + v.x) / 2, y: (u.y + v.y) / 2 };
      if (nodes.some((p, i) => i !== a && i !== b && distance(p, mid) < d / 2)) continue;
      const e = arc(a, b, jitter() * 0.057, 0.83);
      if (distanceTo(focus, e) > 4 && edges.every(other => distanceTo(mid, other) > 2.6)) sites.push(e);
    }
  }
  const routes = edges.concat(sites);
  const cells = [focus];
  for (let j = 0; j < 1250; j++) {
    const p = { x: 40 + jitter() * 25, y: 30 + jitter() * 18 };
    if (distance(p, focus) < 5 || cells.some(c => distance(p, c) < 3.9)) continue;
    if (routes.every(e => distanceTo(p, e) > e.r + 1.06)) cells.push(p);
  }
  const oxygen = oxygenGrid(W, H, 0.19, 0.09);
  const sample = cells.map(index);
  const solve = pressureSolver(nodes.length);
  const neighbours = nodes.map(() => new Set<number>());
  const signal = new Float32Array(W * H), next = new Float32Array(W * H);
  let demand = -1, signalClock = 0;

  function flow(equal = false) {
    solve(edges, equal ? 0 : 1);
    oxygen.supply.fill(0);
    for (const list of neighbours) list.clear();
    for (const e of edges) {
      if (!e.open) continue;
      neighbours[e.a].add(e.b);
      neighbours[e.b].add(e.a);
      if (!e.q) continue;
      const rate = Math.min(0.32, 27 * Math.abs(e.q));
      for (const p of e.path) {
        const i = index(p);
        oxygen.supply[i] = Math.max(oxygen.supply[i], rate);
      }
    }
  }

  function useMore(cell: number) {
    demand = cell;
    oxygen.uptake.fill(0.0033);
    if (cell < 0) return;
    const { x, y } = cells[cell];
    for (let i = 0; i < W * H; i++) {
      if ((i % W - x) ** 2 + (Math.floor(i / W) - y) ** 2 < 8 ** 2) oxygen.uptake[i] *= 4;
    }
  }

  // A hypoxic cell releases a signal. Let it spread and decay between
  // sprouting decisions. As with oxygen, no source outside the tissue.
  function signalStep() {
    for (let i = 0; i < W * H; i++) {
      const v = signal[i];
      const neighbours = (i % W ? signal[i - 1] : v) + ((i + 1) % W ? signal[i + 1] : v)
        + (i >= W ? signal[i - W] : v) + (i < W * (H - 1) ? signal[i + W] : v);
      next[i] = 0.18 * neighbours + 0.26 * v;
    }
    for (const i of sample) if (oxygen.c[i] < threshold) next[i] += 1;
    signal.set(next);
  }

  // Two oxygen steps per tick, one slower signal step every third tick.
  function advance(ticks: number) {
    for (let i = 0; i < ticks; i++) {
      oxygen.step(2);
      if (++signalClock === 3) {
        signalStep();
        signalClock = 0;
      }
    }
  }

  // Several spatially separated buds can advance together. A tip encountering
  // another vessel joins it. The connection carries no flow until it is complete.
  function sprout() {
    const buds: Vessel[] = [];
    const score = (e: Vessel) => {
      const { a, b } = e;
      const na = neighbours[a], nb = neighbours[b];
      if ((!na.size && !nb.size) || na.size >= 4 || nb.size >= 4) return 0;
      // Leave room for tissue between loops, even at the grid's smallest scale.
      for (const other of na) if (nb.has(other)) return 0;
      const mid = e.path[Math.floor(e.path.length / 2)];
      if (buds.some(bud => distanceTo(mid, bud) < 10)) return 0;
      const cue = signal[index(mid)] + signal[index(nodes[a])] + signal[index(nodes[b])];
      const meets = na.size && nb.size;
      return cue * (meets ? 1.3 : 1) / (1 + 0.25 * (na.size + nb.size));
    };
    while (buds.length < 4 && edges.length + buds.length < 110) {
      let best = -1, strength = 0.28;
      for (let k = 0; k < sites.length; k++) {
        const s = score(sites[k]);
        if (s > strength) { best = k; strength = s; }
      }
      if (best === -1) break;
      const e = sites.splice(best, 1)[0];
      if (!neighbours[e.a].size) {
        const a = e.a;
        e.a = e.b;
        e.b = a;
        e.path.reverse();
      }
      buds.push(e);
    }
    return buds;
  }

  useMore(-1);
  for (const e of [...middle, join, upper, lower]) e.open = false;
  flow();
  return { nodes, edges, cells, sample, oxygen, signal, middle, join, upper, lower,
    flow, useMore, signalStep, advance, sprout, get demand() { return demand; } };
}

export type Bed = ReturnType<typeof vesselBed>;
