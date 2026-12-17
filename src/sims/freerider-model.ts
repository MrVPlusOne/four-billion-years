// Helpers and free riders. Helpers make a catalyst that speeds up everyone's
// copying around them, at a cost to their own copying speed; free riders
// make none. In open water the catalyst is shared by the whole soup. Inside
// bags (protocells) it is shared only within the bag, and a bag splits in
// two when it has grown, pushing a random other bag out of the pond.

export const BENEFIT = 3;
export const COST = 0.15;
/** Chance that a helper's copy comes out as a free rider. */
export const MUTATION = 0.015;
export const SOUP_SIZE = 240;
export const BAGS = 30;
export const SPLIT_AT = 14;

/** 1 = helper, 0 = free rider. */
export type Kind = 0 | 1;

export interface Bag {
  members: Kind[];
  /** Layout slot for drawing. */
  slot: number;
  /** Seconds since the bag was made by a split, for the split animation. */
  age: number;
}

/** A bag that split: its daughter replaced the bag in slot `victim`, whose members were `lost`. */
export interface Split {
  parent: number;
  victim: number;
  lost: Kind[];
}

export interface FreeRiderWorld {
  bags: boolean;
  /** Open-water population, used when bags is false. */
  soup: Kind[];
  /** Protocells, used when bags is true. */
  cells: Bag[];
  generation: number;
  events: number;
}

export function makeFreeRider(bags: boolean): FreeRiderWorld {
  const w: FreeRiderWorld = { bags, soup: [], cells: [], generation: 0, events: 0 };
  if (!bags) w.soup = Array.from({ length: SOUP_SIZE }, () => 1 as Kind);
  else
    // The bags start where the open soup was heading: free riders have appeared, more in some bags than others.
    w.cells = Array.from({ length: BAGS }, (_, i) => {
      const riders = Math.random() * 0.7;
      return {
        members: Array.from({ length: 4 + Math.floor(Math.random() * (SPLIT_AT - 6)) }, () => (Math.random() < riders ? 0 : 1) as Kind),
        slot: i,
        age: 99,
      };
    });
  return w;
}

/** Copying speed of one replicator, given the helper share of whatever it shares a catalyst with. */
export function rate(kind: Kind, helperShare: number): number {
  return (1 + BENEFIT * helperShare) * (kind === 1 ? 1 - COST : 1);
}

export function helperShare(list: Kind[]): number {
  if (!list.length) return 0;
  let h = 0;
  for (const k of list) h += k;
  return h / list.length;
}

export function totalHelperShare(w: FreeRiderWorld): number {
  if (!w.bags) return helperShare(w.soup);
  let h = 0;
  let n = 0;
  for (const c of w.cells) {
    for (const k of c.members) h += k;
    n += c.members.length;
  }
  return n ? h / n : 0;
}

/** Average copying speed across everything alive. */
export function meanRate(w: FreeRiderWorld): number {
  if (!w.bags) {
    const f = helperShare(w.soup);
    return f * rate(1, f) + (1 - f) * rate(0, f);
  }
  let s = 0;
  let n = 0;
  for (const c of w.cells) {
    const f = helperShare(c.members);
    for (const k of c.members) s += rate(k, f);
    n += c.members.length;
  }
  return n ? s / n : 0;
}

/** Runs one generation's worth of copying events. Returns the bags that split. */
export function generation(w: FreeRiderWorld): Split[] {
  const splits: Split[] = [];
  const size = w.bags ? w.cells.reduce((s, c) => s + c.members.length, 0) : w.soup.length;
  for (let e = 0; e < size; e++) {
    if (w.bags) {
      const s = bagEvent(w);
      if (s) splits.push(s);
    } else soupEvent(w);
  }
  w.generation++;
  w.events = 0;
  return splits;
}

/**
 * One copying event among the bags, for watching the process slowly. A
 * generation is counted after as many events as there are replicators.
 */
export function bagStep(w: FreeRiderWorld): Split | null {
  const s = bagEvent(w);
  w.events++;
  if (w.events >= w.cells.reduce((n, c) => n + c.members.length, 0)) {
    w.events = 0;
    w.generation++;
  }
  return s;
}

function copyOf(parent: Kind): Kind {
  return parent === 1 && Math.random() < MUTATION ? 0 : parent;
}

function soupEvent(w: FreeRiderWorld): void {
  const f = helperShare(w.soup);
  const parent = pick(w.soup, (k) => rate(k, f));
  w.soup[Math.floor(Math.random() * w.soup.length)] = copyOf(w.soup[parent]);
}

function bagEvent(w: FreeRiderWorld): Split | null {
  const growth = w.cells.map((c) => {
    const f = helperShare(c.members);
    return c.members.reduce<number>((s, k) => s + rate(k, f), 0);
  });
  const b = pickIndex(growth);
  const cell = w.cells[b];
  const f = helperShare(cell.members);
  const parent = pick(cell.members, (k) => rate(k, f));
  cell.members.push(copyOf(cell.members[parent]));
  if (cell.members.length < SPLIT_AT) return null;
  // Split: contents shared out at random; the daughter washes another bag away.
  const a: Kind[] = [];
  const d: Kind[] = [];
  for (const k of cell.members) (Math.random() < 0.5 ? a : d).push(k);
  cell.age = 0;
  // An empty half is just a bubble of water: nothing to keep.
  if (!a.length || !d.length) {
    cell.members = a.length ? a : d;
    return null;
  }
  cell.members = a;
  let victim = Math.floor(Math.random() * (w.cells.length - 1));
  if (victim >= b) victim++;
  const lost = w.cells[victim].members;
  w.cells[victim].members = d;
  w.cells[victim].age = 0;
  return { parent: cell.slot, victim: w.cells[victim].slot, lost };
}

function pick(list: Kind[], weight: (k: Kind) => number): number {
  return pickIndex(list.map(weight));
}

function pickIndex(weights: number[]): number {
  let total = 0;
  for (const v of weights) total += v;
  let r = Math.random() * total;
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i];
    if (r <= 0) return i;
  }
  return weights.length - 1;
}
