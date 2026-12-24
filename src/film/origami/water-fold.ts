// Two walks with exactly the same proposed turns and draws. Only the order
// of the beads changes. Keep the turns we have time to see, in sample order.
import { catalogues } from "../../sims/folding-chain-art";
import { contacts, preference, sample, xOf, yOf, type Pair } from "../../sims/folding-chain-model";
import { clamp, lerp } from "../kit";

export type Point = [x: number, y: number];
export const before = catalogues[1].sequence, after = catalogues[2].sequence;
const rad = Math.PI / 180;

function walk(sequence: string, frames: [step: number, rotation: number][]) {
  const run = sample(42, sequence, preference), poses: Record<number, Pose> = {};
  let done = 0;
  for (const [step, rotation] of frames) {
    while (done < step) {
      run.step();
      done++;
    }
    const path = run.chains[13].path, pairs: Pair[] = [];
    contacts(path, sequence, pairs);
    // Count whole turns too. Interpolating wrapped bearings would send
    // a hinge the long way round, through the rest of the chain.
    let previous = 0;
    const angles = path.slice(1).map((p, i) => {
      const d = p - path[i], bearing = Math.atan2(yOf(d), xOf(d));
      previous += Math.atan2(Math.sin(bearing - previous), Math.cos(bearing - previous));
      return previous + rotation * rad;
    });
    poses[step] = { angles, pairs };
  }
  return poses;
}

interface Pose { angles: number[]; pairs: Pair[] }
export const first = walk(before, [
  [0, -32], [2, 16], [4, 70], [5, 30], [6, -19],
  [13, -54], [32, -113], [33, -113], [35, -70], [38, -106],
  [51, -15], [73, 72], [81, 58], [92, 127], [94, 162], [184, 127], [213, 119],
  [219, 49], [246, -4], [250, -9],
]);
export const second = walk(after, [[0, -32], [9, 21], [341, 4], [367, 0], [374, 83]]);
export const straight: Pose = { angles: Array(before.length - 1).fill(0), pairs: [] };

export type Stop = [at: number, pose: Pose, size: number];

/** Turn the joints, keeping each bond one unit long. The very small sway
 * between collisions dies out once the chain settles. */
export function fold(t: number, stops: Stop[], sway: number) {
  let n = 1;
  while (n < stops.length - 1 && t > stops[n][0]) n++;
  const [start, a, from] = stops[n - 1], [end, b, to] = stops[n];
  const u = clamp((t - start) / (end - start)), k = u * u * (3 - 2 * u);
  const size = lerp(from, to, k);
  let x = 0, y = 0;
  const path: Point[] = [[0, 0]];
  a.angles.forEach((angle, i) => {
    const wave = .086 * Math.sin(t * 4 + i * .86) + .035 * Math.sin(7 * t - i * 2);
    const dir = lerp(angle, b.angles[i], k) + wave * sway;
    x += Math.cos(dir);
    y += Math.sin(dir);
    path.push([x, y]);
  });
  const pairs = [...a.pairs, ...b.pairs.filter(([i, j]) => !a.pairs.some(([l, r]) => i === l && j === r))];
  const links = pairs.map(([i, j]) => {
    const [x, y] = path[i], [u, v] = path[j];
    return { i, j, strength: clamp((1.27 - Math.hypot(x - u, y - v)) / .2) };
  });
  // Round the corners a little, keeping the two sides of a clasp close.
  const pts: Point[] = path.map(([x, y], i) => {
    if (!i || i === path.length - 1) return [x, y];
    const f = .085;
    return [x + f * (path[i - 1][0] + path[i + 1][0] - 2 * x), y + f * (path[i - 1][1] + path[i + 1][1] - 2 * y)];
  });
  for (const { i, j, strength } of links) for (const d of [0, 1]) {
    const z = (path[j][d] - path[i][d]) * .065 * strength;
    pts[i][d] += z;
    pts[j][d] -= z;
  }
  for (const d of [0, 1]) {
    const values = pts.map(p => p[d]), mid = (Math.min(...values) + Math.max(...values)) / 2;
    for (const p of pts) p[d] = (p[d] - mid) * size;
  }
  return { pts, links, size };
}
export type Strand = ReturnType<typeof fold>;
