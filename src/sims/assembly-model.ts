// Membranes that build themselves: a 2D Brownian-dynamics toy of the
// hydrophobic effect. Water is not simulated; its effect is the attraction
// between oily tail beads and the random kicks every bead receives.
// Lipids are head–tail–tail–tail chains (after Cooke, Kremer & Deserno 2005);
// "oil" is single tail beads.

export type AssemblyMode = "oil" | "lipid";

export interface AssemblyWorld {
  mode: AssemblyMode;
  /** Box width and height in bead diameters; the box wraps around. */
  W: number;
  H: number;
  x: Float64Array;
  y: Float64Array;
  /** 1 for a water-loving head bead, 0 for an oily tail bead. */
  head: Uint8Array;
  /** Beads per molecule (1 for oil, 4 for lipids). */
  per: number;
  /** Strength of the random kicks (temperature). */
  kT: number;
  /** Depth of the tail–tail attraction. Single oil beads need a deeper well than chained lipids to clump at the same kT. */
  stickiness: number;
  time: number;
  /** Scratch space and the fixed periodic neighbourhood of each grid cell. */
  grid: ReturnType<typeof makeGrid>;
}

const B_TT = 1.0;
const OIL_STICKINESS = 2.2;
const B_HX = 0.95;
const RC = 1.12;
const WC = 1.6;
const K_REP = 60;
const K_BOND = 120;
const K_BEND = 30;
const DT = 0.004;
/** Beads per lipid: one head and the rest tail. */
export const LIPID_BEADS = 4;

export function makeWorld(mode: AssemblyMode, molecules: number, W: number, H: number, kT: number): AssemblyWorld {
  const per = mode === "oil" ? 1 : LIPID_BEADS;
  const n = molecules * per;
  const w: AssemblyWorld = {
    mode,
    W,
    H,
    x: new Float64Array(n),
    y: new Float64Array(n),
    head: new Uint8Array(n),
    per,
    kT,
    stickiness: mode === "oil" ? OIL_STICKINESS : 1,
    time: 0,
    grid: makeGrid(W, H, n),
  };
  for (let m = 0; m < molecules; m++) scatterMolecule(w, m);
  return w;
}

/** Puts molecule m at a random place and orientation. */
export function scatterMolecule(w: AssemblyWorld, m: number): void {
  const cx = Math.random() * w.W;
  const cy = Math.random() * w.H;
  const a = Math.random() * Math.PI * 2;
  for (let k = 0; k < w.per; k++) {
    const i = m * w.per + k;
    w.x[i] = wrap(cx + Math.cos(a) * k, w.W);
    w.y[i] = wrap(cy + Math.sin(a) * k, w.H);
    w.head[i] = w.per > 1 && k === 0 ? 1 : 0;
  }
}

/** Arranges the lipids as one closed double-layered ring centred in the box (spare lipids stay where they are). */
export function makeVesicle(w: AssemblyWorld, radius: number): number {
  if (w.per !== LIPID_BEADS) return 0;
  const molecules = w.x.length / LIPID_BEADS;
  const outer = Math.floor((2 * Math.PI * (radius + LIPID_BEADS - 1)) / 1.05);
  const inner = Math.floor((2 * Math.PI * (radius - LIPID_BEADS + 1)) / 1.05);
  const used = Math.min(molecules, outer + inner);
  for (let m = 0; m < used; m++) {
    const isOuter = m < outer;
    const a = (2 * Math.PI * (isOuter ? m : m - outer)) / (isOuter ? outer : inner);
    // Tails point toward the ring's midline at `radius`; heads face the water.
    const half = LIPID_BEADS - 0.4;
    const rHead = isOuter ? radius + half : radius - half;
    const step = isOuter ? -1 : 1;
    for (let k = 0; k < LIPID_BEADS; k++) {
      const i = m * LIPID_BEADS + k;
      const r = rHead + step * k * 1.0;
      w.x[i] = wrap(w.W / 2 + Math.cos(a) * r, w.W);
      w.y[i] = wrap(w.H / 2 + Math.sin(a) * r, w.H);
    }
  }
  return used;
}

// A bead only interacts with its own or an adjacent cell. Precompute the
// four forward neighbours once so each pair is visited once, including wraps.
function makeGrid(W: number, H: number, n: number) {
  const cols = Math.max(1, Math.floor(W / (RC + WC)));
  const rows = Math.max(1, Math.floor(H / (RC + WC)));
  const headOf = new Int32Array(cols * rows);
  const neighbours = new Int32Array(headOf.length * 4);
  for (let c = 0; c < headOf.length; c++) {
    const x = c % cols;
    const row = c - x;
    const below = (row + cols) % headOf.length;
    neighbours[c * 4] = row + (x + 1) % cols;
    neighbours[c * 4 + 1] = below + (x + cols - 1) % cols;
    neighbours[c * 4 + 2] = below + x;
    neighbours[c * 4 + 3] = below + (x + 1) % cols;
  }
  return { cols, rows, headOf, neighbours, next: new Int32Array(n), fx: new Float64Array(n), fy: new Float64Array(n) };
}

export function step(w: AssemblyWorld, steps: number): void {
  const n = w.x.length;
  const { cols, rows, headOf, next, neighbours, fx, fy } = w.grid;
  const sx = w.W / cols;
  const sy = w.H / rows;
  const noise = Math.sqrt(2 * w.kT * DT);
  for (let s = 0; s < steps; s++) {
    fx.fill(0);
    fy.fill(0);
    headOf.fill(-1);
    for (let i = 0; i < n; i++) {
      const c = (Math.min(rows - 1, Math.floor(w.y[i] / sy)) * cols + Math.min(cols - 1, Math.floor(w.x[i] / sx))) | 0;
      next[i] = headOf[c];
      headOf[c] = i;
    }
    for (let c = 0; c < headOf.length; c++) {
      for (let i = headOf[c]; i >= 0; i = next[i]) {
        for (let j = next[i]; j >= 0; j = next[j]) pair(w, i, j, fx, fy);
        for (let k = 4 * c; k < 4 * c + 4; k++) {
          for (let j = headOf[neighbours[k]]; j >= 0; j = next[j]) pair(w, i, j, fx, fy);
        }
      }
    }
    if (w.per > 1) bonds(w, fx, fy);
    for (let i = 0; i < n; i++) {
      // Cap the drift so an overlap after a poke cannot fling beads across the box.
      const dx = clamp(fx[i] * DT, 0.3) + noise * gauss();
      const dy = clamp(fy[i] * DT, 0.3) + noise * gauss();
      w.x[i] = wrap(w.x[i] + dx, w.W);
      w.y[i] = wrap(w.y[i] + dy, w.H);
    }
    w.time += DT;
  }
}

function pair(w: AssemblyWorld, i: number, j: number, fx: Float64Array, fy: Float64Array): void {
  if (w.per > 1 && ((i / w.per) | 0) === ((j / w.per) | 0)) return;
  let dx = w.x[j] - w.x[i];
  let dy = w.y[j] - w.y[i];
  dx -= w.W * Math.round(dx / w.W);
  dy -= w.H * Math.round(dy / w.H);
  const r2 = dx * dx + dy * dy;
  if (r2 > (RC + WC) * (RC + WC) || r2 < 1e-9) return;
  const r = Math.sqrt(r2);
  const tails = w.head[i] === 0 && w.head[j] === 0;
  const b = tails ? B_TT : B_HX;
  let f = 0; // positive pushes the pair apart
  if (r < b) f += K_REP * (b - r);
  if (tails) {
    if (r > RC) {
      const t = (Math.PI * (r - RC)) / (2 * WC);
      f -= w.stickiness * (Math.PI / (2 * WC)) * Math.sin(2 * t);
    }
  }
  if (f === 0) return;
  const ux = dx / r;
  const uy = dy / r;
  fx[i] -= f * ux;
  fy[i] -= f * uy;
  fx[j] += f * ux;
  fy[j] += f * uy;
}

function bonds(w: AssemblyWorld, fx: Float64Array, fy: Float64Array): void {
  const per = w.per;
  const m = w.x.length / per;
  for (let k = 0; k < m; k++) {
    const a = k * per;
    for (let b = 0; b + 1 < per; b++) spring(w, a + b, a + b + 1, 1.0, K_BOND, fx, fy);
    for (let b = 0; b + 2 < per; b++) spring(w, a + b, a + b + 2, 2.0, K_BEND, fx, fy);
  }
}

function spring(w: AssemblyWorld, i: number, j: number, r0: number, k: number, fx: Float64Array, fy: Float64Array): void {
  let dx = w.x[j] - w.x[i];
  let dy = w.y[j] - w.y[i];
  dx -= w.W * Math.round(dx / w.W);
  dy -= w.H * Math.round(dy / w.H);
  const r = Math.sqrt(dx * dx + dy * dy) || 1e-6;
  const f = k * (r - r0);
  fx[i] += (f * dx) / r;
  fy[i] += (f * dy) / r;
  fx[j] -= (f * dx) / r;
  fy[j] -= (f * dy) / r;
}

/** Share of molecules whose tail touches another molecule's tail: 0 = all loose, 1 = all assembled. */
export function assembledFraction(w: AssemblyWorld): number {
  const m = w.x.length / w.per;
  const tail = w.per - 1;
  let joined = 0;
  for (let a = 0; a < m; a++) {
    const i = a * w.per + tail;
    for (let b = 0; b < m; b++) {
      if (a === b) continue;
      const j = b * w.per + tail;
      let dx = w.x[j] - w.x[i];
      let dy = w.y[j] - w.y[i];
      dx -= w.W * Math.round(dx / w.W);
      dy -= w.H * Math.round(dy / w.H);
      if (dx * dx + dy * dy < 1.5 * 1.5) {
        joined++;
        break;
      }
    }
  }
  return joined / m;
}

let spare: number | null = null;
function gauss(): number {
  if (spare !== null) {
    const s = spare;
    spare = null;
    return s;
  }
  let u = 0;
  while (u === 0) u = Math.random();
  const r = Math.sqrt(-2 * Math.log(u));
  const t = 2 * Math.PI * Math.random();
  spare = r * Math.sin(t);
  return r * Math.cos(t);
}

function wrap(v: number, L: number): number {
  return v - L * Math.floor(v / L);
}

function clamp(v: number, m: number): number {
  return v > m ? m : v < -m ? -m : v;
}
