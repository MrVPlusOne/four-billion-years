// A replay of the course's oxygen, growth and pressure models. Only the
// last act, pruning the blind ends, is added to the article's experiment.
import { cellStamp } from "../../sims/cell-stamp";
import { line, plate, type Pen } from "../../sims/illustration";
import { cellRadius, threshold, vesselBed, type Point, type Vessel } from "../../sims/vessels-model";
import { redBloodCell } from "../cells";
import { C, cached, clamp, ease, faded, lerp, mix, wash } from "../kit";
import { tissue } from "./sprout-art";

const count = (e: Vessel) => Math.max(1, Math.round(e.length / 4.5));
const pace = 1.9; // red-cell spacings per step of the growing network

function model() {
  const b = vesselBed();
  b.oxygen.step(320);
  for (const e of b.middle) e.open = true;
  b.flow();
  const blind = b.middle[0].q;
  b.join.open = true;
  b.flow(true);
  const level = b.middle[0].q;
  b.flow();
  const joined = b.middle[0].q;
  b.oxygen.step(320);
  b.advance(72);
  const vessels = b.edges.filter(e => e.open);
  const born = vessels.map(() => 0);
  const snapshot = () => ({
    flow: vessels.map(e => Math.sign(e.q)),
    cells: b.sample.map(i => clamp(b.oxygen.c[i] / (2 * threshold))),
  });
  const states = [snapshot()];
  for (let n = 1; n <= 11; n++) {
    const buds = b.sprout();
    b.edges.push(...buds);
    vessels.push(...buds);
    born.push(...buds.map(() => n));
    b.flow();
    b.advance(42);
    states.push(snapshot());
  }
  // Number the blind branches from their roots, so daughters withdraw
  // completely before the branch on which they grew begins to shorten.
  const depth = new Map<number, number>();
  const rank = vessels.map(({ a, b, q }) => {
    if (q) return 0;
    const n = (depth.get(a) ?? 0) + 1;
    depth.set(b, n);
    return n;
  });
  // Pressure changes throughout a connected path at once. Its first
  // red cell has to travel from an already filled junction, in flow order.
  const starts = vessels.map((_, i) => states.findIndex(s => !!s.flow[i]));
  const arrival = b.nodes.map(() => Infinity);
  vessels.forEach(({ a, b }, i) => {
    if (starts[i] === 0) arrival[a] = arrival[b] = 0;
  });
  const inlet = (e: Vessel) => e.q > 0 ? e.a : e.b;
  for (let changed = true; changed;) {
    changed = false;
    vessels.forEach((e, i) => {
      if (starts[i] <= 0) return;
      const to = e.q > 0 ? e.b : e.a;
      const end = Math.max(starts[i], arrival[inlet(e)]) + count(e) / pace;
      if (end >= arrival[to]) return;
      arrival[to] = end;
      changed = true;
    });
  }
  const first = vessels.map((e, i) => Math.max(starts[i], arrival[inlet(e)]));
  return { vessels, cells: b.cells, states, born, rank, blind, level, joined, first };
}

let record: ReturnType<typeof model>;
export const circulation = () => record ??= model();

const place = ({ x, y }: Point) => [480 + 12.9 * (x - 40), 254 + 8.32 * (y - 30) - .55 * (x - 40)] as const;

function wall(e: Vessel, fraction: number) {
  const path = new Path2D();
  const end = (e.path.length - 1) * fraction;
  const [x, y] = place(e.path[0]);
  if (e.a === 0) path.moveTo(-30, y);
  else path.moveTo(x, y);
  for (let i = 1; i <= end; i++) path.lineTo(...place(e.path[i]));
  if (end % 1) {
    const j = Math.floor(end), [a, b] = place(e.path[j]), [u, v] = place(e.path[j + 1]);
    path.lineTo(lerp(a, u, end % 1), lerp(b, v, end % 1));
  }
  if (e.b === 1) path.lineTo(990, place(e.path[e.path.length - 1])[1]);
  return path;
}

function flow(c: Pen, e: Vessel, direction: number, distance: number) {
  const cell = cached("disc", () => plate(30, 24, p => {
    redBloodCell(p, 15, 12, 22, { squeeze: .31 });
    p.globalCompositeOperation = "source-atop";
    p.fillStyle = wash(C.selfish, .32);
    p.fillRect(0, 0, 30, 24);
  }));
  const n = count(e);
  for (let i = 0; i < n && i <= distance; i++) {
    const f = (distance % 1 + i) / n;
    const u = direction > 0 ? f : 1 - f, k = u * (e.path.length - 1);
    const j = Math.min(e.path.length - 2, Math.floor(k));
    const [x, y] = place(e.path[j]), [a, b] = place(e.path[j + 1]);
    faded(c, clamp(Math.min(f, 1 - f) * e.length * .61), () => {
      c.translate(lerp(x, a, k - j), lerp(y, b, k - j));
      c.rotate(Math.atan2(b - y, a - x));
      c.scale(e.r * .81, e.r * .81);
      c.drawImage(cell, -15, -12, 30, 24);
    });
  }
}

export function network(c: Pen, t: number, growth: number, retreat: number) {
  const { vessels, cells, born, rank, states, first } = circulation();
  const index = Math.min(states.length - 1, Math.floor(growth));
  const now = states[index], previous = states[Math.max(0, index - 1)];
  const k = index === states.length - 1 ? 1 : ease(growth - index, 0, .61);
  const remaining = Math.max(...rank) * (1 - retreat);
  tissue(c);
  const low = cached("low", () => cellStamp(C.machine)), fed = cached("fed", () => cellStamp(mix(C.ok, C.paper, .47)));
  cells.forEach((cell, i) => {
    const [x, y] = place(cell), r = cellRadius * 8.9;
    const q = lerp(previous.cells[i], now.cells[i], k);
    faded(c, .22, () => c.drawImage(low, x - r, y - r, 2 * r, 2 * r));
    faded(c, q * .76, () => c.drawImage(fed, x - r, y - r, 2 * r, 2 * r));
  });
  const tubes = vessels.flatMap((e, i) => {
    const length = clamp(growth - born[i] + 1);
    const back = clamp(rank[i] - remaining);
    if (length <= back) return [];
    const distance = first[i] ? pace * (growth - first[i]) : t * 1.34 + e.a * .64;
    const dir = now.flow[i], blood = dir ? clamp(distance / count(e)) : 0;
    return [{ e, path: wall(e, length - back), dir, blood, distance, length: length - back }];
  });
  for (const { path, e } of tubes) line(c, path, mix(C.ink, C.selfish, .29), e.r * 23);
  for (const { path, e } of tubes) line(c, path, mix(C.paper, C.selfish, .46), e.r * 20);
  for (const { path, e, blood } of tubes) line(c, path, mix(C.paper, C.selfish, .14 * blood), e.r * 14);
  // A few elongated nuclei in the capillary walls keep the scale change legible.
  for (const { e, length } of tubes) {
    const n = e.path.length - 1;
    for (let j = 6; j < n * length - 3; j += 13) {
      const [x, y] = place(e.path[j]), [a, b] = place(e.path[j + 1]);
      c.save();
      c.translate(x, y); c.rotate(Math.atan2(b - y, a - x));
      c.scale(e.r, e.r * ((j + e.a) % 2 ? -1 : 1));
      line(c, "M-3 8.8Q0 8.1 3 8.6", wash(C.ink, .46), 1.4);
      line(c, "M5 9l2-1M8 9l2-1", wash(C.ink, .35), .7);
      c.restore();
    }
  }
  for (const { e, dir, distance } of tubes) if (dir) flow(c, e, dir, distance);
}
