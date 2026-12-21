// The rates and the equal mix of arrivals are for this illustration.
// None of them are estimates of rates in a cell.
export const batchSize = 200;
const offMatch = 1 / 9, offNear = 9;

export type Trial = { near: boolean; passed: boolean; threshold: number };
export type Outcome = "miss" | "returned" | "right" | "wrong";

/** Keep the same two random clocks when replaying at a different joining rate. */
function drawTrial(near: boolean, random: () => number): Trial {
  const passed = random() < (near ? 0.1 : 0.9);
  // For two independent unit exponentials J and D, joining wins when
  // J / k < D / off. Cache the crossover rate so the slider never resamples.
  const clock = () => -Math.log(1 - random());
  const threshold = (near ? offNear : offMatch) * clock() / clock();
  return { near, passed, threshold };
}

/** A null rate switches off rejection after payment. */
export function outcome(trial: Trial, rate: number | null): Outcome {
  if (!trial.passed) return "miss";
  if (rate !== null && rate <= trial.threshold) return "returned";
  return trial.near ? "wrong" : "right";
}

export function tally() {
  return { miss: 0, returned: 0, right: 0, wrong: 0 };
}

/** Each complete batch contains exactly 100 of each kind, in random order. */
export class Sample {
  readonly trials: Trial[] = [];
  counts = tally();
  matchesPastFirst = 0;
  private nearLeft = 0;

  add(n: number, rate: number | null, random = Math.random) {
    for (let i = 0; i < n; i++) {
      const left = batchSize - this.trials.length % batchSize;
      if (left === batchSize) this.nearLeft = batchSize / 2;
      const near = random() * left < this.nearLeft;
      if (near) this.nearLeft--;
      const trial = drawTrial(near, random);
      if (trial.passed && !near) this.matchesPastFirst++;
      this.trials.push(trial);
      this.counts[outcome(trial, rate)]++;
    }
  }

  replay(rate: number | null) {
    this.counts = tally();
    for (const trial of this.trials) this.counts[outcome(trial, rate)]++;
  }
}

/** Expected counts per batch. Competing exponential clocks give k / (k + off). */
export function expected(rate: number | null) {
  const joins = (off: number) => rate === null ? 1 : rate / (rate + off);
  const right = 90 * joins(offMatch), wrong = 10 * joins(offNear);
  return { right, wrong, returned: 100 - right - wrong, miss: 100 };
}

/** Only first-check failures cost nothing. Both ratios use all deliveries as denominator. */
export function bill(counts: ReturnType<typeof tally>) {
  const joined = counts.right + counts.wrong;
  const spent = joined + counts.returned;
  return {
    spent, attempts: spent + counts.miss,
    error: joined ? counts.wrong / joined : null,
    cost: joined ? spent / joined : null,
  };
}

// Waiting is a separate, reversible control. Each vacancy refills immediately
// from an equal mix. Mean residence times are 1/0.1 and 1/0.9 ticks, so 10%
// of occupied slots hold near-matches at equilibrium.
export function occupied(random = Math.random) {
  return Array.from({ length: 100 }, () => random() < 0.1);
}

export function exchange(slots: boolean[], random = Math.random) {
  return slots.map(near => random() < (near ? 0.9 : 0.1) ? random() < 0.5 : near);
}
