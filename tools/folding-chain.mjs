// Run with node tools/folding-chain.mjs. Store only the contact histograms and
// the optimal backbones, with two bits per bond after the first (always east).
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";

const sequences = ["01100101100110", "00001101100111", "01000101100111"];
const folds = sequences.map(sequence => ({ sequence, counts: [], best: [] }));
const path = [0, 1];
const stride = 32;
const steps = [1, stride, -1, -stride];
let total = 0;

function walk(code, straight) {
  if (path.length === 14) {
    total++;
    for (const fold of folds) record(fold, code);
    return;
  }
  // The first bond fixes rotation. Reflect at the first bend, keeping
  // only the positive turn. Never exchange the two ends of the chain.
  for (let dir = 0; dir < (straight ? 2 : 4); dir++) {
    const site = path[path.length - 1] + steps[dir];
    if (path.includes(site)) continue;
    path.push(site);
    walk((code << 2) | dir, straight && dir === 0);
    path.pop();
  }
}

function record({ sequence, counts, best }, code) {
  let n = 0;
  for (let i = 0; i < path.length; i++) {
    if (sequence[i] !== "1") continue;
    for (let j = i + 2; j < path.length; j++) {
      const gap = Math.abs(path[i] - path[j]);
      if ((gap === 1 || gap === stride) && sequence[j] === "1") n++;
    }
  }
  if (n >= counts.length) best.length = 0;
  counts[n] = (counts[n] || 0) + 1;
  if (n === counts.length - 1) best.push(code);
}

walk(0, true);
assert.equal(total, 110188);
assert.deepEqual(folds.map(f => [f.counts.length - 1, f.best.length]), [[5, 12], [4, 144], [4, 1]]);
assert(!folds[1].best.includes(folds[2].best[0]));
writeFileSync(new URL("../src/sims/folding-chain-data.json", import.meta.url), JSON.stringify(folds) + "\n");
