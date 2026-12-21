// A copy gets a random place in open water. Inside a bubble it stays
// with its parent until a split sends one daughter to another site.
const BENEFIT = 3;
const COST = 0.15;
const MUTATION = 0.015;
export const SOUP_SIZE = 240;
export const BAGS = 30;
export const SPLIT_AT = 14;
export const PAIRS = 24;

/** 1 = helper, 0 = free rider. */
export type Kind = 0 | 1;
export type Mode = "open" | "local" | "shared";

/** A repeatable stream for one trial, independent of drawing and playback. */
function stream(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function helperCount(members: Kind[]) {
  return members.reduce<number>((n, k) => n + k, 0);
}

/** A fair coin per molecule, redrawing if a half is empty. Each bit marks a traveller. */
function division(slot: number, random: () => number) {
  const mask = 1 + Math.floor(random() * ((1 << SPLIT_AT) - 2));
  const other = Math.floor(random() * (BAGS - 1));
  return { mask, victim: other >= slot ? other + 1 : other };
}

function bag(members: Kind[]) {
  return { members, helpers: helperCount(members), weight: 0 };
}

/** One pond. In open water all 240 molecules share one fixed-size space. */
export class Pond {
  readonly cells: ReturnType<typeof bag>[];
  events = 0;
  size = 0;
  helpers = 0;
  // Index 1 means helpers make up at least half, index 0 means fewer.
  readonly splits = [0, 0];
  readonly exposure = [0, 0];
  private rich = 0;
  private weight = 0;

  readonly mode: Mode;
  private random: () => number;

  constructor(mode: Mode, start: Kind[], random: () => number) {
    this.mode = mode;
    this.random = random;
    const n = mode === "open" ? SOUP_SIZE : SOUP_SIZE / BAGS;
    this.cells = [];
    for (let i = 0; i < start.length; i += n) {
      const cell = bag(start.slice(i, i + n));
      this.cells.push(cell);
      this.account(cell, 1);
    }
  }

  get share() { return this.helpers / this.size; }

  /** Average speed in the open-water view of episode 1. */
  get meanRate() { return (1 + BENEFIT * this.share) * (1 - COST * this.share); }

  advance(copies: number) {
    for (let i = 0; i < copies; i++) {
      if (this.mode === "open") this.replaceOne();
      else this.grow();
      this.events++;
    }
  }

  // The catalyst multiplier is the same for both kinds within a bubble.
  private copy(n: number, h: number): Kind {
    const helper = this.random() * (n - COST * h) < (1 - COST) * h;
    return helper && this.random() >= MUTATION ? 1 : 0;
  }

  private replaceOne() {
    const soup = this.cells[0];
    const child = this.copy(this.size, this.helpers);
    const i = Math.floor(this.random() * this.size);
    this.helpers += child - soup.members[i];
    soup.helpers = this.helpers;
    soup.members[i] = child;
  }

  /** Remove a bag before it changes and add it back afterwards. In the
   * shared pool the common factor (1 + 3f) cancels in the weighted draw. */
  private account(cell: ReturnType<typeof bag>, sign: -1 | 1) {
    const n = cell.members.length, h = cell.helpers;
    if (sign > 0) cell.weight = (n - COST * h) * (this.mode === "local" ? 1 + BENEFIT * h / n : 1);
    this.weight += sign * cell.weight;
    this.size += sign * n;
    this.helpers += sign * h;
    if (2 * h >= n) this.rich += sign;
  }

  private grow() {
    // Attribute the split and the opportunity to the same pre-copy state.
    this.exposure[1] += this.rich;
    this.exposure[0] += BAGS - this.rich;
    let r = this.random() * this.weight;
    let slot = 0;
    while (slot < BAGS - 1 && (r -= this.cells[slot].weight) >= 0) slot++;
    const parent = this.cells[slot];
    this.account(parent, -1);
    const n = parent.members.length;
    const rich = 2 * parent.helpers >= n;
    const child = this.copy(n, parent.helpers);
    parent.members.push(child);
    parent.helpers += child;
    if (parent.members.length === SPLIT_AT) {
      this.splits[rich ? 1 : 0]++;
      const { mask, victim } = division(slot, this.random);
      const away = this.cells[victim];
      this.account(away, -1);
      away.members.length = away.helpers = 0;
      let kept = 0;
      for (let i = 0; i < SPLIT_AT; i++) {
        const k = parent.members[i];
        if (mask & (1 << i)) {
          away.members.push(k);
          away.helpers += k;
        } else parent.members[kept++] = k;
      }
      parent.members.length = kept;
      parent.helpers -= away.helpers;
      this.account(away, 1);
    }
    this.account(parent, 1);
  }
}

/** Episode 1 always starts with helpers only. */
export function openWater(random = Math.random) {
  return new Pond("open", Array<Kind>(SOUP_SIZE).fill(1), random);
}

function shuffled(random: () => number) {
  const start = Array<Kind>(SOUP_SIZE).fill(0).fill(1, 0, SOUP_SIZE / 2);
  for (let i = start.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [start[i], start[j]] = [start[j], start[i]];
  }
  return start;
}

/** A replay of the first open-water pond, before zooming in. */
export function openingPond(seed: number) {
  const random = stream(seed);
  return new Pond("open", shuffled(random), stream(random() * 4294967296));
}

/** Each trio gets a fresh shuffle and stream. Switching views never rerolls a pond. */
export function trials(seed: number) {
  const random = stream(seed);
  return Array.from({ length: PAIRS }, () => {
    const start = shuffled(random);
    const draw = random() * 4294967296;
    return {
      open: new Pond("open", start, stream(draw)),
      local: new Pond("local", start, stream(draw)),
      shared: new Pond("shared", start, stream(draw)),
    };
  });
}

/** Hand-picked births (bubble, parent index). The count stops after six,
 * before either bubble divides. Two more copies then fill A. */
export function example() {
  const births = [[0, 6], [0, 3], [1, 2], [0, 4], [0, 5], [0, 8], [0, 4], [0, 5]];
  const frames: Kind[][][] = [[[1, 1, 1, 1, 1, 1, 0], [1, 0, 0, 0, 0, 0, 0]]];
  for (const [slot, parent] of births) {
    const cells = frames[frames.length - 1].map(c => c.slice());
    cells[slot].push(cells[slot][parent]);
    frames.push(cells);
  }
  const neighbours = shuffled(stream(51)), perBag = SOUP_SIZE / BAGS;
  const pond = Array.from({ length: BAGS }, (_, i) => neighbours.slice(i * perBag, (i + 1) * perBag));
  [pond[0], pond[1]] = frames[births.length];
  const { mask, victim } = division(0, stream(74));
  const away = pond[0].filter((_, i) => mask & (1 << i));
  return { frames, births, pond, mask, victim, away };
}
