// Download https://files.rcsb.org/download/7RSA.pdb, then run from the repo root:
// node tools/ribonuclease.mjs 7RSA.pdb --test   (short integration, no file written)
// node tools/ribonuclease.mjs 7RSA.pdb
// Wlodawer et al., doi:10.1021/bi00408a010. Coordinates are CC0 (wwPDB).
// Native-centric modelling after Clementi et al., doi:10.1006/jmbi.2000.3693.
// This cartoon uses capped springs, not their potential or a physical clock.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";

const short = process.argv.includes("--test");
const atoms = new Map();
for (const line of readFileSync(process.argv[2], "utf8").split("\n")) {
  if (!line.startsWith("ATOM  ") || line[21] !== "A" || !" A".includes(line[16])) continue;
  const id = +line.slice(22, 26), name = line.slice(12, 16).trim();
  if (!atoms.has(id)) atoms.set(id, { name: line.slice(17, 20) });
  atoms.get(id)[name] = [30, 38, 46].map(k => +line.slice(k, k + 8));
}
const n = 124;
assert.deepEqual([...atoms.keys()], Array.from({ length: n }, (_, i) => i + 1));
const ca = [...atoms.values()].map(r => r.CA);
const sub = (a, b) => a.map((v, k) => v - b[k]);
const cross = ([x, y, z], [a, b, c]) => [y*c-z*b, z*a-x*c, x*b-y*a];
const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
const distance = (a, b) => Math.hypot(...sub(a, b));
const center = rows => [0, 1, 2].map(k => rows.reduce((s, p) => s + p[k], 0) / n);
const origin = center(ca);
const native = ca.map(p => sub(p, origin));
const atom = (i, name) => sub(atoms.get(i)[name], origin).map(v => +v.toFixed(3));
const sites = [12, 41, 119];
assert.deepEqual(sites.map(i => atoms.get(i).name), ["HIS", "LYS", "HIS"]);
const tips = sites.map((i, j) => atom(i, ["NE2", "NZ", "ND1"][j]));
const bridges = [[26, 84], [40, 95], [58, 110], [65, 72]].map(pair => {
  const [a, b] = pair.map(i => atom(i, "SG"));
  assert(pair.every(i => atoms.get(i).name === "CYS") && Math.abs(distance(a, b) - 2) < 0.1);
  return { pair, a, b };
});
console.log("Sulphur distances (Å)", [distance(bridges[0].a, bridges[1].a), ...bridges.map(p => distance(p.a, p.b))]);

// One point per residue. Neighbour distances include both short cis-Pro links.
// The next two spans constrain bends. Signed volumes distinguish mirror turns.
const links = [], angles = [], contacts = [];
for (let i = 0; i < n; i++) {
  for (let j = i + 1; j < n; j++) {
    const d = distance(native[i], native[j]);
    if (j === i + 1) links.push({ i, j, d });
    else if (j <= i + 3) angles.push({ i, j, d });
    else if (d < 9) contacts.push({ i, j, d });
  }
}
assert.deepEqual(links.filter(l => l.d < 3.6).map(l => l.j + 1), [93, 114]);
const turns = native.slice(3).map((p, i) => dot(sub(p, native[i]),
  cross(sub(native[i + 1], native[i]), sub(native[i + 2], native[i]))));

let seed = 734;
function noise() {
  seed = seed * 16807 % 2147483647;
  return seed / 2147483647 - 0.5;
}
const x = native.map(p => p.slice());
const velocity = native.map(() => [0, 0, 0]);
function spring({ i, j, d }, strength, field, cap = Infinity) {
  const delta = sub(x[j], x[i]);
  const length = Math.sqrt(dot(delta, delta));
  const force = strength * Math.min(length - d, cap) / length;
  for (let k = 0; k < 3; k++) {
    field[i][k] += force * delta[k];
    field[j][k] -= force * delta[k];
  }
}

function twist(i, strength) {
  const a = sub(x[i + 1], x[i]), b = sub(x[i + 2], x[i]), c = sub(x[i + 3], x[i]);
  const normal = cross(a, b);
  const force = strength * (turns[i] - dot(normal, c));
  for (const [j, grad] of [cross(b, c), cross(c, a), normal].entries()) {
    for (let k = 0; k < 3; k++) {
      velocity[i + j + 1][k] += force * grad[k];
      velocity[i][k] -= force * grad[k];
    }
  }
}

// Damped, randomly kicked dynamics. A larger repulsive shell in the open
// phase models swelling. Restore the native restraints on the *current*
// chain, with fresh noise. No position targets, alignments or frame reversal.
function advance(fold, noiseScale, frame) {
  const shell = fold ? 3.7 : 4 + 8 * Math.min(1, frame / 48);
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) velocity[i][k] = 0.9 * velocity[i][k] + noiseScale * noise();
    for (let j = i + 3; j < n; j++) {
      const a = x[i], b = x[j];
      const r2 = (a[0]-b[0])**2 + (a[1]-b[1])**2 + (a[2]-b[2])**2;
      if (r2 < shell * shell) spring({ i, j, d: shell }, fold ? 0.06 : 0.0025, velocity);
    }
  }
  for (const l of angles) {
    if (l.j === l.i + 2 || fold) spring(l, 0.035, velocity);
  }
  if (fold) {
    for (const l of contacts) spring(l, 0.004, velocity, 0.55);
    for (let i = 0; i < turns.length; i++) twist(i, 0.000025);
  }
  const prev = x.map(p => p.slice());
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) x[i][k] += velocity[i][k];
  for (let pass = 0; pass < 8; pass++) {
    for (const l of links) spring(l, 0.5, x);
  }
  for (let i = 0; i < n; i++) velocity[i] = sub(x[i], prev[i]);
}

// Least-squares rigid superposition for the diagnostics only. The largest
// eigenvalue of Horn's symmetric quaternion matrix gives the optimal trace.
function rmsd(rows) {
  const cov = [0, 1, 2].map(j => [0, 1, 2].map(k => rows.reduce((s, p, i) => s + p[j]*native[i][k], 0)));
  const [[a,b,c],[d,e,f],[g,h,i]] = cov;
  const m = [[a+e+i, f-h, g-c, b-d], [f-h, a-e-i, b+d, c+g],
             [g-c, b+d, e-a-i, f+h], [b-d, c+g, f+h, i-a-e]];
  const squares = rows.reduce((s, p, k) => s + dot(p,p) + dot(native[k], native[k]), 0);
  let q = [1, 0, 0, 0];
  for (let step = 0; step < 100; step++) {
    const v = m.map((r, j) => r.reduce((s, u, k) => s + u*q[k], squares*q[j]/2));
    const length = Math.hypot(...v);
    q = v.map(u => u / length);
  }
  const trace = m.reduce((s, r, j) => s + q[j]*r.reduce((t, u, k) => t + u*q[k], 0), 0);
  return Math.sqrt(Math.max(0, squares - 2 * trace) / n);
}

const open = short ? 3 : 140, close = short ? 5 : 180;
const scale = 20, bytes = [], counts = [];
let previous = new Array(3*n).fill(0);
let maxError = 0;
for (let frame = 0; frame <= open + close; frame++) {
  const fold = frame > open;
  // Sample densely at the start of each change. Each integration step stays fixed.
  const steps = fold ? 1 + 40 * ((frame - open) / close) ** 2 : 1 + frame / 6;
  for (let step = 0; frame && step < steps; step++) {
    advance(fold, fold ? 0.035 * (open + close - frame) / close : 0.043, frame);
  }
  const mean = center(x);
  const points = x.map(p => sub(p, mean).map(v => Math.round(v * scale)));
  // Signed 8-bit differences, with -128 escaping to an absolute little-endian int16.
  const values = points.flat();
  values.forEach((v, i) => {
    const delta = v - previous[i];
    if (delta >= -127 && delta <= 127) bytes.push(delta & 255);
    else bytes.push(128, v & 255, (v >> 8) & 255);
  });
  previous = values;
  const rows = points.map(p => p.map(v => v / scale));
  for (const { i, j, d } of links) maxError = Math.max(maxError, Math.abs(distance(rows[i], rows[j]) - d));
  // Count contacts within 20% of their original distance, after quantization.
  const count = contacts.filter(({ i, j, d }) => distance(rows[i], rows[j]) < d * 1.2).length;
  counts.push(count);
  if (frame % 20 === 0 || frame === open || frame === open + close) {
    const rg = Math.sqrt(rows.reduce((s,p) => s + dot(p,p), 0) / n);
    console.log(frame, count, "/", contacts.length, "Rg", rg.toFixed(2), "RMSD", rmsd(rows).toFixed(3),
      "site spans", sites.map((v,i) => distance(rows[v-1], rows[sites[(i+1)%3]-1]).toFixed(1)));
  }
  if (!short && frame === open + close) assert(rmsd(rows) < 2, "Final fold missed the native basin");
}
console.log("Max link error (Å)", maxError);
assert(maxError < 0.15);
if (!short) {
  assert(counts[open] < contacts.length / 3 && counts[open + close] > contacts.length * 0.9);
  const data = { sites, tips, bridges, open, counts, scale, delta: Buffer.from(bytes).toString("base64") };
  writeFileSync("src/sims/ribonuclease.json", JSON.stringify(data) + "\n");
}
