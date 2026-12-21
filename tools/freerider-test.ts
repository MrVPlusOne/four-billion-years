import assert from "node:assert/strict";
import { BAGS, PAIRS, Pond, SOUP_SIZE, SPLIT_AT, example, helperCount, openingPond, openWater, trials } from "../src/sims/freerider-model";

const { frames, mask, victim, pond } = example();
function counts(cells: (0 | 1)[][]) {
  return cells.map(c => [helperCount(c), c.length]);
}
assert.deepEqual(counts(frames[0]), [[6, 7], [1, 7]]);
assert.deepEqual(counts(frames[6]), [[10, 12], [1, 8]]);
assert.deepEqual(counts([frames[6].flat()]), [[11, 20]]);
for (let i = 1; i < frames.length; i++) {
  const before = frames[i - 1], after = frames[i];
  assert.equal(after.flat().length, before.flat().length + 1);
  before.forEach((c, j) => assert.deepEqual(after[j].slice(0, c.length), c));
}
assert.equal(pond[0].length, SPLIT_AT);
assert.ok(mask > 0 && mask < (1 << SPLIT_AT) - 1 && victim > 0 && victim < BAGS);
assert.deepEqual(counts([pond[victim]]), [[7, 8]]);

const locked = openWater(() => 0);
assert.equal(locked.share, 1);
assert.equal(locked.meanRate, 3.4);
locked.advance(1); // A helper makes a mutant.
assert.equal(locked.helpers, SOUP_SIZE - 1);

const batch = trials(314159);
const replay = trials(314159);
assert.deepEqual(batch[0].open.cells, openingPond(314159).cells);
// The same parent gains five mutants, then one helper. Its last copy
// changes 6/13 to 7/14, but the opportunity and split both belong to 6/13.
const start = Array<0 | 1>(SOUP_SIZE).fill(0).fill(1, 0, 6);
let draw = 0;
const audit = new Pond("local", start, () => ++draw === 18 ? 0.5 : 0);
audit.advance(5);
assert.deepEqual(counts([audit.cells[0].members]), [[6, 13]]);
audit.advance(1);
assert.deepEqual(audit.exposure, [BAGS * 6 - 5, 5]);
assert.deepEqual(audit.splits, [1, 0]);
assert.equal(audit.helpers, 7);
assert.equal(audit.size, SOUP_SIZE + 6 - 8);

for (const [i, trio] of batch.entries()) {
  const { open, local, shared } = trio;
  assert.deepEqual(local.cells.flatMap(c => c.members), open.cells[0].members);
  assert.deepEqual(shared.cells.map(c => c.members), local.cells.map(c => c.members));
  for (const w of [open, local, shared]) {
    assert.equal(w.size, SOUP_SIZE);
    assert.equal(w.share, 0.5);
    const rich = w.cells.filter(c => 2 * c.helpers >= c.members.length).length;
    w.advance(1);
    if (w.mode !== "open") assert.deepEqual(w.exposure, [BAGS - rich, rich]);
    for (const n of [11, 60, 600, 7200]) {
      w.advance(n - w.events);
      assert.equal(w.events, n);
      const members = w.cells.flatMap(c => c.members);
      assert.equal(w.helpers, helperCount(members));
      assert.equal(w.size, members.length);
      if (w.mode === "open") continue;
      assert.equal(w.exposure[0] + w.exposure[1], BAGS * n);
      for (const c of w.cells) {
        assert.ok(c.members.length > 0 && c.members.length < SPLIT_AT);
        assert.equal(helperCount(c.members), c.helpers);
      }
    }
    const again = replay[i][w.mode];
    again.advance(7200);
    assert.deepEqual(again.cells, w.cells);
    assert.deepEqual(again.exposure, w.exposure);
    assert.deepEqual(again.splits, w.splits);
  }
}
for (const mode of ["open", "local", "shared"] as const) {
  const alive = batch.filter(t => t[mode].helpers > 0).length;
  const mean = batch.reduce((s, t) => s + t[mode].share, 0) / PAIRS;
  console.log(mode, "ponds with helpers", alive, "mean share", mean.toFixed(4));
}
