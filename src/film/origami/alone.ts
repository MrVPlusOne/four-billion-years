// The same turns as in the preceding close-up. Let the two ends go free
// once, then let the stack catch them.
import { tr } from "../../i18n";
import { line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, during, ease, ground, lerp, mix, say, through } from "../kit";
import { chain } from "../molecules";
import { fibres } from "../molecules-art";
import { shade } from "./plates";
import { bath, depths, hold } from "./water-art";

type Point = [number, number];
const seq = "ANQTSLIVTNSQA";
const turns = [-194, -120, -61, -2, 45, 65, 65, 45, -2, -61, -120, -194];
const gap = 1.38;

// Turn links about their joints so that even as the ends fly apart the
// distance from one bead to the next never changes.
function pose(flat: number, loose = 0, t = 0) {
  const pts: Point[] = [[0, 0]];
  for (const [i, curl] of turns.entries()) {
    const pleat = i % 4 < 2 ? 32 : -32;
    const wave = 53 * Math.cos(i * .88 + t) - 15;
    const a = lerp(lerp(curl, pleat, flat), wave, loose) * Math.PI / 180;
    pts.push([pts[i][0] + Math.cos(a), pts[i][1] + Math.sin(a)]);
  }
  for (const axis of [0, 1]) {
    const values = pts.map(p => p[axis]);
    const mid = (Math.min(...values) + Math.max(...values)) / 2;
    for (const p of pts) p[axis] -= mid;
  }
  return pts;
}
const pleated = pose(1);

function strand(c: Pen, points: Point[], x: number, y: number, r: number, fold: number, angle = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(r, r);
  const band = new Path2D();
  for (const p of points) band.lineTo(...p);
  const hue = mix(C.ok, C.machine, fold);
  line(c, band, mix(hue, C.ink, .61), 1.18);
  line(c, band, mix(hue, C.paper, .34), 1.08);
  line(c, band, mix(hue, C.paper, .14), .85);
  fibres(c, band, 1.08);
  chain(c, points, .442, { seq });
  c.restore();
}

// The lowest the chain can go without cutting through the face below.
function clearance(points: Point[]) {
  let d = gap;
  for (const [x, y] of points) for (const [u, v] of pleated) {
    const dx = x - u;
    if (Math.abs(dx) < 1.2) d = Math.max(d, y - v + Math.sqrt(1.44 - dx * dx));
  }
  return d;
}

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("alone", zh, en);
  return {
    start: m("alone"),
    fold: at("怎么折", "the way to fold"), alone: at("那说的是", "That was for"),
    water: at("一条链子自己", "a chain alone"), now: at("现在", "Now it has"),
    stack: at("一摞", "a whole stack"), trial: at("有一种样子", "There's a shape"),
    spring: at("单独待不住", "wouldn't last"), touch: at("可跟它们", "but packed"),
    packed: at("紧紧挨在一起", "in tight"), still: at("反而稳得很", "it's very steady"),
  };
}
type Plan = ReturnType<typeof plan>;

function closeUp(c: Pen, t: number, p: Plan) {
  const curl = ease(t, p.fold, (p.alone - p.fold) * .76);
  const enter = ease(t, p.now, p.stack - p.now + 1);
  const align = ease(t, p.touch, Math.max(.63, p.packed - p.touch));
  const fold = ease(t, p.packed, Math.max(.85, p.still - p.packed - .16));
  const test = through(t, [p.trial, 0], [p.spring, 1], [p.spring + .14, 1], [p.touch, 0]);
  const points = pose(test + fold, 1 - curl, (t - p.start) * .95 + 3.4);
  const sway = Math.sin(t * 1.63), free = 1 - align;
  const r = lerp(67 + 15 * curl ** 2, 55, enter);
  const x = 480, dx = free * (13 * sway - enter * 24);
  const rest = lerp(251, 150, enter) + 6 * Math.cos(t * 2.6);
  const y = lerp(rest, 150, align);
  const top = lerp(lerp(690, 370, enter), y + r * clearance(points), align);
  const angle = (.058 * sway - .21 * curl * (1 - enter)) * free;
  c.drawImage(ground("water"), 0, 0, W, H);
  depths(c, t, .5);
  const beads = points.map(([u, v]): Point => [x + dx + r * u, y + r * v]);
  bath(c, t, beads, r * .7, .62 - .37 * enter);
  for (let i = 2; i >= 0; i--) {
    const sy = top + i * gap * r;
    if (sy < H + r * 1.2) strand(c, pleated, x, sy, r, 1);
  }
  strand(c, points, x + dx, y, r, fold, angle);
  // Short blue clasps run out from the middle, in the gap between layers.
  if (fold > .95) pleated.forEach(([u, v], i) => {
    const px = x + r * u;
    const k = ease(t, p.still - .26 + Math.abs(i - 6) * .068, .35);
    hold(c, [px, y + r * (v + .42)], [px, top + r * (v - .42)], k, 3.4);
  });
  const label = { size: 28, weight: 640, halo: true };
  say(c, tr("单独在水里", "Alone in water"), 480, 448, { ...label, alpha: during(t, p.water, p.now + .26) });
  say(c, tr("紧紧挨在一起", "Packed together"), 480, 48, { ...label, alpha: ease(t, p.still - .2) });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  closeUp(c, t, p);
  // Out of the dark in which the cow was left.
  shade(c, 1 - ease(t, p.start + .1, 1));
}
