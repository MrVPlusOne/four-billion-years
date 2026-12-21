// A single layer in an idealised kernel. Each division partitions a patch
// between two neighbours. Its children always have indices 2i and 2i + 1.
export const DEPTH = 10;
export type Point = [number, number];

/** Sites are addresses in the mature layer. Going back one round drops one bit. */
export function families(sites: number[], left: number) {
  const parents = [...new Set(sites.map(site => site >> left))];
  return { parents, count: parents.length * 2 ** left };
}

/** Keep all four events distinct even in the earliest row. Reuse the very
 * same addresses down a column so changing timing is the only intervention. */
export function deal(random = Math.random) {
  const rounds = [7, 4, 1];
  const earliest = Math.max(...rounds);
  const columns = Array.from({ length: 4 }, () => {
    const sites: number[] = [];
    while (sites.length < 4) {
      const site = Math.floor(random() * 2 ** DEPTH);
      if (!sites.some(s => (s >> earliest) === (site >> earliest))) sites.push(site);
    }
    return sites;
  });
  for (let i = rounds.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [rounds[i], rounds[j]] = [rounds[j], rounds[i]];
  }
  return { columns, rounds };
}

/** Construct the divisions in a flat, convex outline before bending it to
 * fit the surface. Neighbours share the same cut, including at the rim. */
export function layers(random: () => number) {
  const curve = (u: number) => Math.sign(u) * Math.abs(u) ** 0.68;
  const rim = Array.from({ length: 72 }, (_, i): Point => {
    const t = i * Math.PI / 36;
    return [102 * curve(Math.cos(t)), 111 * curve(Math.sin(t))];
  });
  const levels = [[rim]];
  for (let i = 0; i < DEPTH; i++) levels.push(levels[i].flatMap(p => divide(p, random())));
  return levels;
}

function divide(points: Point[], turn: number) {
  // The vertex average would favour cells on the densely sampled outer rim.
  // Cut through the area centroid, roughly across the long axis.
  let sum = 0, x = 0, y = 0;
  let a = points[points.length - 1];
  for (const b of points) {
    const cross = a[0] * b[1] - b[0] * a[1];
    x += (a[0] + b[0]) * cross;
    y += (a[1] + b[1]) * cross;
    sum += cross;
    a = b;
  }
  x /= 3 * sum;
  y /= 3 * sum;
  let u = 0, v = 0;
  for (const [px, py] of points) {
    u += (px - x) ** 2 - (py - y) ** 2;
    v += 2 * (px - x) * (py - y);
  }
  const angle = Math.atan2(v, u) / 2 + (turn - 0.5) * 1.05;
  const dx = Math.cos(angle), dy = Math.sin(angle);
  const side = ([px, py]: Point) => (px - x) * dx + (py - y) * dy;
  const first: Point[] = [], second: Point[] = [];
  let da = side(a);
  for (const b of points) {
    const db = side(b);
    if (da * db < 0) {
      const t = da / (da - db);
      const joint: Point = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
      first.push(joint);
      second.push(joint);
    }
    if (db >= 0) first.push(b);
    if (db <= 0) second.push(b);
    a = b;
    da = db;
  }
  return [first, second];
}
