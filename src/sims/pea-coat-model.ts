// A section through a swelling embryo in a flexible coat. Lengths, sugar
// portions and spring constants are illustrative, not measurements of peas.
export const DRY = 120;
export const RADIUS = 48;
export const SEGMENTS = 60;
export const SUGAR = 40;
const angle = 2 * Math.PI / SEGMENTS;
const cos = Math.cos(angle);
const chord = 2 * Math.sin(angle / 2);

// The same small imperfections break circular symmetry in every trial.
let seed = 75231;
const bumps = Float64Array.from({ length: SEGMENTS }, () => {
  seed = seed * 16807 % 2147483647;
  return 0.5 * (seed / 2147483647 - 0.5);
});

function drying(wet: number, inSync: boolean) {
  const r = new Float64Array(SEGMENTS).fill(wet);
  const v = new Float64Array(SEGMENTS);
  const force = new Float64Array(SEGMENTS);
  const frames = [r.slice()];

  // Each node can move radially. A stretched edge pulls at both ends;
  // bending and displacement from the soft interior also cost energy.
  function relax(core: number, rest: number) {
    for (let i = 0; i < SEGMENTS; i++) {
      const prev = (i + SEGMENTS - 1) % SEGMENTS, next = (i + 1) % SEGMENTS;
      const a = r[i], b = r[next];
      const stretch = rest / Math.sqrt(a * a + b * b - 2 * a * b * cos) - 1;
      const bend = 0.1 * (r[prev] - 2 * a + b);
      force[prev] -= bend;
      force[i] += stretch * (a - b * cos) + 2 * bend - 0.02 * (a - core - bumps[i]);
      force[next] += stretch * (b - a * cos) - bend;
    }
    for (let i = 0; i < SEGMENTS; i++) {
      v[i] = 0.86 * v[i] + 0.55 * force[i];
      r[i] += v[i];
      force[i] = 0;
    }
  }

  // Always integrate forward in fixed increments. Seeking back, dragging
  // quickly and switching coats all reuse the same two drying histories.
  return (frame: number) => {
    while (frames.length <= frame) {
      const lost = loss(frames.length);
      const core = Math.cbrt(wet ** 3 * (1 - lost) + RADIUS ** 3 * lost);
      const rest = chord * (inSync ? core : wet - 5 * lost);
      for (let k = 0; k < 10; k++) relax(core, rest);
      frames.push(r.slice());
    }
    return frames[frame];
  };
}

export function loss(frame: number) {
  return 1 - (1 - frame / DRY) ** 1.42;
}

function embryo(packed: number) {
  const loose = SUGAR - packed;
  // Balance loose sugar concentration n/V against the surroundings and
  // resistance to swelling: n/V = 6.2 + 0.5 (V - 1).
  const volume = Math.sqrt(5.7 ** 2 + 2 * loose) - 5.7;
  const wet = RADIUS * Math.cbrt(volume);
  const normal = drying(wet, false), matched = drying(wet, true);
  return { packed, loose, volume, wet, rim: (frame: number, sync: boolean) => (sync ? matched : normal)(frame) };
}

// One working copy is sufficient here. The mother supplies every coat.
// There are only two sugar budgets, even across a whole crop.
const working = embryo(30), broken = embryo(21);

export function inherit(sperm: boolean, egg: boolean) {
  return { sperm, egg, inside: sperm || egg ? working : broken };
}

export type Pea = ReturnType<typeof inherit>;

export function harvest(random = Math.random) {
  return Array.from({ length: 6 }, () =>
    Array.from({ length: 4 + Math.floor(random() * 3) }, () => inherit(random() < 0.5, random() < 0.5)),
  );
}
