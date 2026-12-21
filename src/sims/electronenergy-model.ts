// Only the linear path between the two photosystems. Four places stand for
// finite carrier capacity, unrelated to the four oxidations needed for O₂.
export type Light = "first" | "second" | "both";
export const places = 4;

export function transfer(stored: number, light: Light) {
  const out = light !== "first" && stored > 0 ? 1 : 0;
  const into = light !== "second" && stored - out < places ? 1 : 0;
  return { stored, into, out, remaining: stored - out + into };
}

export const machines = 240;
export const flashes = 16;
export const missPercent = 12;

/** The oxygen-evolving side of PSII alone, with an acceptor always available. */
export function waterSplitters(many: boolean, dark = false, misses = false) {
  const step = new Uint8Array(many ? machines : 1).fill(dark ? 1 : 0);
  const released = new Uint8Array(step.length);
  const oxygen: number[] = [];
  const synchronous: number[] = [];
  let reference = step[0];
  // Restarting or changing the initial state reuses the same missed flashes.
  let seed = 3791;
  function flash() {
    let total = 0;
    for (let i = 0; i < step.length; i++) {
      released[i] = 0;
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      if (misses && seed / 4294967296 < missPercent / 100) continue;
      step[i] = (step[i] + 1) % 4;
      if (step[i] === 0) {
        released[i] = 1;
        total++;
      }
    }
    oxygen.push(total);
    reference = (reference + 1) % 4;
    synchronous.push(reference === 0 ? step.length : 0);
  }
  return { step, released, oxygen, synchronous, flash };
}
