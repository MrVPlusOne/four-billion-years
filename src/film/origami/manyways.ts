// The course's two exact catalogues. Superpose the square at beads 9–12
// so the parts which can change without losing a contact fan out from it.
import { tr } from "../../i18n";
import { catalogues } from "../../sims/folding-chain-art";
import { xOf, yOf } from "../../sims/folding-chain-model";
import { dot, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, during, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import { protein } from "../molecules";
import { paint as water } from "./water";
import { bath, bead, contact, depths, thread } from "./water-art";
import { before, type Point } from "./water-fold";

const [, many, one] = catalogues;
const xy = (p: number): Point => [xOf(p), yOf(p)];
const example = many.folds[6];
const closed = one.folds[0];
const quarter = Math.PI / 2;
const blue = mix(C.membrane, C.ink, .35);

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("manyways", zh, en);
  const count = at("在电脑里", "and have a computer");
  const touch = at("只看有几对", "At best");
  const best = at("最多四对", "four pairs");
  const ways = at("一百四十四种", "a hundred and forty-four");
  const now = at("现在", "Now swap");
  const swap = Math.max(at("对调两颗", "swap two beads"), now + .49);
  const same = at("最多还是四对", "and the best is still");
  const only = at("只剩一种", "only a single pose");
  return {
    chain: at("拿一条", "Take a very simple"), count, touch, best, ways, now, swap, same, only,
    fan: Math.min(ways - 1.35, best + .95),
    order: at("珠子的次序", "The order of their beads"),
    steady: at("特别容易", "makes one shape"),
  };
}
type Plan = ReturnType<typeof plan>;

function cord(pts: Point[]) {
  const path = new Path2D();
  for (const p of pts) path.lineTo(...p);
  return path;
}

// Turn whole sections at the hinge. Even between grid positions every
// link is one step long. Negative indices are the end before the hinge.
function pivot(pts: Point[], hinge: number, turn: number) {
  const [x, y] = pts[Math.abs(hinge)], a = turn * quarter;
  pts.forEach(([u, v], i) => {
    if (hinge < 0 ? i >= -hinge : i <= hinge) return;
    pts[i] = [x + (u - x) * Math.cos(a) - (v - y) * Math.sin(a),
      y + (u - x) * Math.sin(a) + (v - y) * Math.cos(a)];
  });
}

// A broader middle than the camera ease. The outer beads travel a
// long arc even on a single quarter turn.
function turn(k: number, at: number, span: number) {
  const u = clamp((k - at) / span);
  return u * u * (3 - 2 * u);
}

function shape(t: number, p: Plan) {
  const pts = example.path.map(xy);
  // Undo the last three turns, last first, to find the open starting pose.
  const k = clamp((t - p.count) / (p.touch - p.count));
  pivot(pts, 7, 1 - turn(k, .67, .32));
  pivot(pts, 5, turn(k, .31, .33) - 1);
  pivot(pts, 9, 1 - turn(k, 0, .29));

  // All four contacts are on the far side of the fifth bead. Its free
  // arm can bend either way. Let the turns chase each other along it.
  const sweep = 8 * clamp((t - p.fan) / (p.now - p.fan));
  for (let i = 3; i >= 0; i--) {
    const up = ease(sweep, i, 1);
    const right = i < 3 ? during(sweep, 4 + i * .44, 8 - i * .45, .95) : 0;
    const a = quarter * (2 + up + right);
    pts[i] = [pts[i + 1][0] + Math.cos(a), pts[i + 1][1] + Math.sin(a)];
  }

  // The last bead vacates the site next to bead 13. Only now can bead 2
  // meet it there, completing the unique four-contact arrangement.
  const bend = clamp((t - p.swap - 1.25) / Math.max(1.25, p.same - p.swap - .65));
  pivot(pts, 12, ease(bend, 0, .53));
  pivot(pts, -2, ease(bend, .05, .65));
  pivot(pts, -3, ease(bend, .34, .66));
  pivot(pts, -1, -ease(bend, .34, .66));
  return pts;
}

function graph(c: Pen, pitch: number) {
  const grid = new Path2D();
  for (let i = -18; i <= 18; i++) {
    grid.moveTo(i * pitch, -600);
    grid.lineTo(i * pitch, 600);
    grid.moveTo(-1000, i * pitch);
    grid.lineTo(1000, i * pitch);
  }
  line(c, grid, wash(blue, .15), 1.1);
}

const fan = many.folds.map(f => f.path.map(xy)).sort((a, b) =>
  Math.atan2(a[0][0], -a[0][1] - 1) - Math.atan2(b[0][0], -b[0][1] - 1));

// A strand of fine ink for each alternative. Curve the traces a little
// at a bend, so you can still follow a path when two cross.
function traces(c: Pen, count: number) {
  c.save();
  c.translate(269, 368);
  for (let i = 0; i < count; i++) {
    const pts = fan[i].map(([x, y]): Point => [x * 53, y * 53]);
    const path = new Path2D();
    path.moveTo(...pts[0]);
    for (let j = 1; j < pts.length - 1; j++) path.arcTo(...pts[j], ...pts[j + 1], 17);
    path.lineTo(...pts[13]);
    const k = clamp(count - i);
    line(c, path, wash(C.membrane, .11 * k), 6);
    line(c, path, wash(blue, .25 * k), 1.6);
    const end = new Path2D();
    end.arc(...pts[0], 15.5, 0, 7);
    line(c, end, wash(blue, .38 * k), 2.4);
  }
  c.restore();
}

function alternatives(c: Pen, pitch: number, t: number, p: Plan) {
  const progress = clamp((t - p.fan) / (p.ways + 1.05 - p.fan));
  const count = fan.length * progress ** 2.7;
  const pale = 1 - .73 * ease(t, p.now - .42, .76);
  const gone = ease(t, p.only, .85);
  if (!count || gone === 1) return;
  // Fade the whole web together. Fading its strokes separately leaves
  // dark knots at the most visited edges of the grid.
  const web = progress < 1 ? cached("fan", () => plate(640, 460, () => {}))
    : cached("all-folds", () => plate(640, 460, b => traces(b, fan.length)));
  if (progress < 1) {
    const b = web.getContext("2d")!;
    b.clearRect(0, 0, 640, 460);
    traces(b, count);
  }
  faded(c, .55 * pale * (1 - gone), () => {
    c.scale(pitch / 53, pitch / 53);
    c.drawImage(web, -269, -368, 640, 460);
  });
}

function bridge(c: Pen, a: Point, b: Point, r: number) {
  contact(c, a, b, r * 1.1);
  c.save();
  c.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
  c.scale(r, r);
  line(c, "M-.32 0H-.17M.17 0H.32", mix(C.oil, C.ink, .81), .2);
  c.restore();
}

function strand(c: Pen, pts: Point[], pitch: number, t: number, p: Plan) {
  const r = pitch * .355;
  faded(c, during(t, p.fan, p.only + .72), () => {
    line(c, cord(pts), C.paper, .28 * pitch);
    for (const [x, y] of pts) dot(c, x, y, r + 3.2, C.paper);
  });
  thread(c, cord(pts), .148 * pitch);
  const travel = turn(t, p.swap, 1.15);
  const mark = during(t, p.now, p.same + .25, .42);
  const swapped = t >= p.swap + 1.25;
  const pairs = swapped ? closed.pairs : example.pairs;
  pairs.forEach(([i, j], n) => {
    const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]) / pitch;
    const start = lerp(p.touch, p.best + .45, (3 - n) / 3);
    const visible = ease(t, start, .36) * (1 - ease(d, 1.02, .23));
    faded(c, visible * (i === 4 ? 1 - ease(travel, 0, .23) : 1), () => {
      bridge(c, pts[i], pts[j], r);
    });
  });
  pts.forEach(([x, y], i) => {
    if (i !== 1 && i !== 4) bead(c, x, y, r, before[i] === "1");
  });

  // Thread stays put, the two circled beads pass on opposite sides.
  const arc = Math.sin(Math.PI * travel);
  for (const i of [1, 4]) {
    const [x, y] = pts[i], [toX, toY] = pts[5 - i];
    const a = lerp(x, toX, travel) + (i === 1 ? -1 : 1) * pitch * arc;
    const b = lerp(y, toY, travel);
    faded(c, arc, () => {
      dot(c, x, y, r, C.paper);
      c.setLineDash([4, 4]);
      c.strokeStyle = C.inkSoft;
      c.lineWidth = 2;
      c.stroke();
    });
    bead(c, a, b, r * (1 - .17 * arc), before[i] === "1");
    faded(c, mark, () => ring(c, a, b, r * (1.31 - .26 * arc), r * (1.31 - .26 * arc), 1));
  }
}

function result(c: Pen, t: number, p: Plan) {
  const x = 789, manyShown = during(t, p.ways, p.now - .44, .46);
  const single = ease(t, p.only, .52);
  const pairs = ease(t, p.best, .45) * (1 - during(t, p.now - .89, p.same + .63));
  faded(c, pairs, () => {
    bridge(c, [x - 29, 156], [x + 29, 156], 21);
    bead(c, x - 29, 156, 21, true);
    bead(c, x + 29, 156, 21, true);
    say(c, tr("4 对", "4 pairs"), x, 208, { size: 32, weight: 660 });
  });
  const n = single ? one.folds.length : many.folds.length;
  faded(c, manyShown + single, () => {
    say(c, String(n), x, 301, { size: 64, weight: 770, color: mix(blue, C.ink, .34) });
    say(c, tr("种折法", single ? "pose" : "poses"), x, 363, { size: 28, weight: 630 });
  });
}

function lattice(c: Pen, t: number, p: Plan) {
  const close = ease(t, p.touch - .99, 1.64), wide = ease(t, p.fan - .55, 1.85);
  const finish = ease(t, p.only, 1.6);
  const pitch = lerp(lerp(lerp(77, 99, close), 53, wide), 87, finish);
  const x = through(t, [p.count, 433], [p.touch, 501], [p.fan - .55, 501], [p.fan + 1.3, 348],
    [p.now - 1.24, 348], [p.now + .32, 467], [p.swap + 1.2, 467], [p.same + 1, 330],
    [p.only, 330], [p.only + 1.6, 337]);
  const y = lerp(lerp(lerp(241, 297, close), 384, wide), 337, finish);
  const settle = ease(t, p.chain, p.count - p.chain);
  const focus = during(t, p.now - 1.24, p.same + 1, 1.56);
  const back = ease(t, p.order - .7, 1.85);
  const pts = shape(t, p).map(([u, v]): Point => [u * pitch, v * pitch]);
  if (back > 0) c.drawImage(ground("water"), 0, 0, W, H);
  faded(c, 1 - back, () => c.drawImage(ground(), 0, 0, W, H));
  c.save();
  c.translate(x + back * 99, y + 6 * focus);
  const zoom = 1 + .06 * focus - .1 * (1 - settle);
  c.scale(zoom, zoom);
  c.rotate(-.13 * (1 - settle));
  faded(c, (1 - back) * settle, () => graph(c, pitch));
  alternatives(c, pitch, t, p);
  strand(c, pts, pitch, t, p);
  c.restore();
  faded(c, 1 - back, () => result(c, t, p));
}

/** From the grid back to molecular scale, carried into the next shot. */
export function inWater(c: Pen, t: number, surface = .15) {
  c.drawImage(ground("water"), 0, 0, W, H);
  depths(c, t, 0);
  bath(c, t, [[480, 250]], 199, .48);
  protein(c, 480, 250, 423, { t, surface });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const model = ease(t, p.chain, .78), real = ease(t, p.steady, .92);
  if (model < 1) water(c, t, m);
  if (real < 1) faded(c, model, () => lattice(c, t, p));
  faded(c, real, () => inWater(c, t, .15 * ease(t, p.steady, 1.85)));
}
