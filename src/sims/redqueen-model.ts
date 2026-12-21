// The high bit describes the left slot, the low bit the right. A zero is
// round, a one pointed. Only identical pairs fit. All weights are illustrative.
export interface Round {
  locks: number[];
  keys: number[];
}

export interface Rules {
  single: boolean;
  clone: boolean;
  fixed: boolean;
}

/** Probability of a match on independent draws, possibly from different rounds. */
export function matchRate(keys: number[], locks: number[]) {
  return keys.reduce((sum, key, i) => sum + key * locks[i], 0);
}

function shares(weights: number[]) {
  const total = weights.reduce((sum, w) => sum + w);
  return weights.map(w => w / total);
}

/** Replay from the same starting frequencies, changing only the selected rules. */
export function chase({ single, clone, fixed }: Rules, through: number): Round[] {
  const rounds: Round[] = [{
    locks: single ? [1, 0, 0, 0] : [5 / 8, 0, 0, 3 / 8],
    keys: [0.07, 0.18, 0.2, 0.55],
  }];
  for (let r = 0; r < through; r++) {
    // Both sides face the previous round, before either has reproduced.
    const { locks, keys } = rounds[r];
    const f = shares(locks.map((h, i) => h * (1 - 0.9 * keys[i])));
    rounds.push({
      keys: fixed ? keys : shares(keys.map((k, i) => k * (1 + 5 * locks[i]))),
      // Draw two parents from the survivors. Independent choice of parent
      // at each slot takes both from the same parent half of the time.
      locks: clone ? f : f.map((both, i) => {
        const left = both + f[i ^ 1], right = both + f[i ^ 2];
        return (both + left * right) / 2;
      }),
    });
  }
  return rounds;
}
