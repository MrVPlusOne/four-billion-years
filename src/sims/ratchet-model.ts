// Muller's ratchet, in two ponds of the same size and mutation rate. Every
// newborn picks up a few new harmful mutations; parents are drawn by fitness.
// In the asexual pond a child inherits one parent's whole genome, so once the
// last individual with the fewest mutations is lost, that class can never come
// back: the ratchet clicks. In the sexual pond a child takes each stretch of
// genome from one parent or the other, so two parents with different damage
// can have a child cleaner than either.

/** Individuals per pond. */
export const POND = 64;
/** Places in the genome where damage can land, packed 32 to a word. */
const WORDS = 8;
const SITES = WORDS * 32;
/** Average new harmful mutations per birth. */
export const NEW_PER_BIRTH = 0.35;
/** Fitness lost per mutation (multiplicative). */
export const COST = 0.1;

export interface Pond {
  sexual: boolean;
  /** Each individual's genome: a set bit is a damaged site. */
  genomes: Uint32Array[];
  generation: number;
  /** How many times the least-damaged class has been lost for good. */
  clicks: number;
  best: number;
}

export function makePond(sexual: boolean): Pond {
  const genomes = Array.from({ length: POND }, () => new Uint32Array(WORDS));
  return { sexual, genomes, generation: 0, clicks: 0, best: 0 };
}

export function load(g: Uint32Array): number {
  let n = 0;
  for (const w of g) n += popcount(w);
  return n;
}

export function pondGeneration(p: Pond, random = Math.random): void {
  const loads = p.genomes.map(load);
  const fit = loads.map((k) => (1 - COST) ** k);
  const total = fit.reduce((a, b) => a + b, 0);
  const pick = () => {
    let r = random() * total;
    for (let i = 0; i < fit.length; i++) {
      r -= fit[i];
      if (r <= 0) return i;
    }
    return fit.length - 1;
  };
  const next: Uint32Array[] = [];
  for (let c = 0; c < POND; c++) {
    const a = p.genomes[pick()];
    const child = new Uint32Array(WORDS);
    if (p.sexual) {
      const b = p.genomes[pick()];
      // Each site comes from one parent or the other at random.
      for (let w = 0; w < WORDS; w++) {
        const mask = (random() * 0x100000000) >>> 0;
        child[w] = (a[w] & mask) | (b[w] & ~mask);
      }
    } else child.set(a);
    for (let m = poisson(NEW_PER_BIRTH, random); m > 0; m--) {
      const site = Math.floor(random() * SITES);
      child[site >> 5] |= 1 << (site & 31);
    }
    next.push(child);
  }
  p.genomes = next;
  p.generation++;
  const best = Math.min(...next.map(load));
  if (!p.sexual && best > p.best) p.clicks += best - p.best;
  p.best = best;
}

function popcount(x: number): number {
  x -= (x >>> 1) & 0x55555555;
  x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
  return (((x + (x >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24;
}

function poisson(mean: number, random: () => number): number {
  const l = Math.exp(-mean);
  let k = 0;
  let p = random();
  while (p > l) {
    k++;
    p *= random();
  }
  return k;
}

/** Damage marks as fractions of the way along an individual's strip. */
export function damagePositions(genome: Uint32Array): number[] {
  const marks: number[] = [];
  for (let i = 0; i < SITES; i++) {
    if (genome[i >> 5] & (1 << (i & 31))) marks.push((i + 0.5) / SITES);
  }
  return marks;
}
