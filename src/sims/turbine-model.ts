// An unloaded ring with two sites exposed to water. Each integer records
// one stop on the reversible path through a pitch:
//   3k (both empty) ↔ 3k+1 (outer occupied) ↔ 3k+2 (inner occupied) ↔ 3k+3.
// Only the middle edge turns the ring. The six sites in oil stay occupied.
export const TRIES = 120, ROTORS = 64;
export type Outside = 1 | 4 | 7;

export function netSteps(stop: number) {
  return Math.floor((stop + 1) / 3);
}

/** One uniform roll from 0 to 7 per try. Only capture depends on the baths. */
export function attempt(stop: number, outside: Outside, roll: number) {
  const state = ((stop % 3) + 3) % 3;
  if (state === 0) return stop + (roll < outside ? 1 : -1);
  // At either mouth: release 2/8, turn 4/8, wait 2/8. Thus the ratio of
  // forward to reverse cycle probabilities is outside / (8 - outside).
  const forward = state === 1 ? 1 : -1;
  if (roll < 2) return stop - forward;
  return roll < 6 ? stop + forward : stop;
}

/** Changing concentration reuses every roll, including the marked rotor's. */
export function rotorBatch() {
  const rolls = new Uint8Array(ROTORS * TRIES);
  let sampled = false;
  const paths = Array.from({ length: ROTORS }, () => new Int8Array(TRIES + 1));
  const mean = new Float64Array(TRIES + 1);
  function run(outside: Outside, fresh: boolean, random = Math.random) {
    if (!sampled || fresh) {
      for (let i = 0; i < rolls.length; i++) rolls[i] = Math.floor(random() * 8);
      sampled = true;
    }
    mean.fill(0);
    for (let i = 0; i < ROTORS; i++) {
      const path = paths[i];
      for (let t = 0; t < TRIES; t++) {
        const j = i * TRIES + t;
        path[t + 1] = attempt(path[t], outside, rolls[j]);
        mean[t + 1] += netSteps(path[t + 1]) / ROTORS;
      }
    }
  }
  return { run, paths, mean };
}
