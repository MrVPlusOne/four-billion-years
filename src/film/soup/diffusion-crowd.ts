// A round view into a crowded cell, where one large protein is hemmed in by others.
import type { Pen } from "../../sims/illustration";
import { line } from "../../sims/illustration";
import { proteinSurface } from "../../sims/protein-surface";
import { C, H, W, cached, faded, ground, simulation } from "../kit";
import { BUILDS, protein } from "./swarm-art";

/** The view's middle and radius on the frame. */
export const VIEW = { x: 254, y: 252, r: 206 };
/** Units of the frame to one of a protein's own, twelve of which make a nanometre. */
const NEAR = 1.3;
const ROOM = VIEW.r / NEAR + 55, OWN = 58, RATE = 30;

interface Crowd { x: number[]; y: number[]; a: number[]; kind: number[] }
const reach = (s: Crowd, i: number) => i ? BUILDS[s.kind[i]].reach : OWN;

/** Nobody is steered. Each is knocked about, small ones more, and none can pass through another. The first is the one to watch. */
const jostled = (begin: number) => simulation<Crowd>(begin, RATE, 58, random => {
  const s: Crowd = { x: [0], y: [0], a: [0], kind: [0] };
  for (const kind of [8, 7, 7, 11, 6, 6, 6, 9, 9, 10, 10, 4, 5, 4, 5, 4, 5, ...Array(24).fill(3), ...Array(40).fill(2), ...Array(50).fill(0)]) for (let n = 0; n < 200; n++) {
    const a = 7 * random(), d = ROOM * Math.sqrt(random()), x = d * Math.cos(a), y = d * Math.sin(a), r = BUILDS[kind].reach;
    if (s.x.some((u, i) => Math.hypot(u - x, s.y[i] - y) < .86 * (reach(s, i) + r))) continue;
    s.x.push(x);
    s.y.push(y);
    s.a.push(7 * random());
    s.kind.push(kind);
    break;
  }
  return s;
}, (s, _, random) => {
  const knock = () => random() + random() + random() - 1.5;
  for (let i = 0; i < s.x.length; i++) {
    const jolt = 4.2 * Math.sqrt(16 / reach(s, i));
    s.x[i] += jolt * knock();
    s.y[i] += jolt * knock();
    s.a[i] += .05 * jolt * knock();
    const d = Math.hypot(s.x[i], s.y[i]);
    if (d > ROOM) {
      s.x[i] *= ROOM / d;
      s.y[i] *= ROOM / d;
    }
  }
  for (let i = 0; i < s.x.length; i++) for (let j = 0; j < i; j++) {
    const p = reach(s, i), q = reach(s, j), dx = s.x[i] - s.x[j], dy = s.y[i] - s.y[j], d = Math.hypot(dx, dy) || 1, over = .95 * (p + q) - d;
    if (over <= 0) continue;
    const push = .5 * over / d / (p + q);
    s.x[i] += dx * push * q;
    s.y[i] += dy * push * q;
    s.x[j] -= dx * push * p;
    s.y[j] -= dy * push * p;
  }
});
let crowd: ReturnType<typeof jostled> | undefined;

const large = () => cached("protein", () => proteinSurface(182, 164, [
  [53, 58, 43, 37, 1],
  [105, 42, 33, 37, 1],
  [139, 74, 35, 35, 1],
  [112, 119, 41, 36, 1],
  [58, 126, 30, 29, 1],
  [32, 94, 26, 26, 1],
  [92, 81, 39, 35, 1],
]));

/** The view opens out of the point (x, y) as `open` goes to 1, first on the protein alone, then with the others that are there. */
export function crowdedView(c: Pen, t: number, begin: number, x: number, y: number, open: number, others: number) {
  crowd ??= jostled(begin);
  const { s, part } = crowd(t), k = NEAR * open, glass = new Path2D();
  glass.arc(x, y, VIEW.r * open, 0, 7);
  c.save();
  c.clip(glass);
  c.drawImage(ground("water"), 0, 0, W, H);
  c.translate(x, y);
  c.scale(k, k);
  faded(c, .88 * others, () => {
    for (let i = 1; i < s.x.length; i++) {
      c.save();
      c.translate(s.x[i], s.y[i]);
      c.rotate(s.a[i]);
      protein(c, s.kind[i], "sharp");
      c.restore();
    }
  });
  c.save();
  c.translate(s.x[0], s.y[0]);
  c.rotate(s.a[0] + .04 * Math.sin(3 * t + part));
  c.drawImage(large(), -OWN * 1.1, -OWN, OWN * 2.2, OWN * 2);
  c.restore();
  c.restore();
  line(c, glass, C.paper, 8 * open);
  line(c, glass, C.ink, 3 * open);
}
