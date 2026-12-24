// Two replays of the same proposed turns. A ring remembers the first visit
// to a best fold, even if the chain moves on before the last turn.
import { tr } from "../../i18n";
import { catalogues } from "../../sims/folding-chain-art";
import { preference, sample, xOf, yOf } from "../../sims/folding-chain-model";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { chain } from "../molecules";
import { membrane } from "../soup/membrane-bubble";
import { golden } from "../soup/oil-tickets";
import { paint as inWater } from "./water";
import { bath, bead, contact, depths } from "./water-art";
import { before, type Point } from "./water-fold";

const trials = 1024, target = catalogues[1].max;
const seq = Array.from(before, b => b === "1" ? "A" : "S").join("");
const ochre = mix(C.oil, C.ink, .54);

// At contact each half of the drop is still nearly round. The narrow
// waist fills as the outside edges draw in, keeping roughly the same area.
function drops(c: Pen, t: number, approach: number, flow: number) {
  c.save();
  c.translate(0, 5 * Math.sin(t * 1.8));
  c.rotate(-.28 + .06 * Math.sin(t * 1.4));
  const r = 91;
  if (!flow) {
    const d = lerp(153, r, approach), w = r * 60 / 56;
    for (const x of [-d, d]) c.drawImage(golden(), x - w, -w, 2 * w, 2 * w);
  } else {
    const shape = new Path2D();
    const half = (side: number) => {
      const x = side * r, end = x * lerp(2, Math.SQRT2, flow);
      const h = x * lerp(1, Math.SQRT2, flow), neck = x * Math.sqrt(2 * flow);
      const top = x * (1 - flow), lip = x * (1 - flow) * .56;
      shape.bezierCurveTo(.15 * x * (1 - flow), -neck, lip, -h, top, -h);
      shape.bezierCurveTo(top + (end - top) * .55, -h, end, -.55 * h, end, 0);
      shape.bezierCurveTo(end, .55 * h, top + (end - top) * .55, h, top, h);
      shape.bezierCurveTo(lip, h, .15 * x * (1 - flow), neck, 0, neck);
    };
    shape.moveTo(0, -r * Math.sqrt(2 * flow));
    half(1);
    half(-1);
    shape.closePath();
    c.save();
    c.clip(shape);
    const w = r * Math.SQRT2 * 60 / 56;
    c.scale(lerp(Math.SQRT2, 1, flow), 1);
    c.drawImage(golden(), -w, -w, w * 2, w * 2);
    c.restore();
    line(c, shape, mix(C.oil, C.ink, .72), 3);
  }
  c.restore();
}

function glimpse(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("lattice", zh, en);
  const name = at("疏水效应", "the hydrophobic effect"), flash = at("第二集里", "In episode two");
  const oil = at("油滴聚成一团", "gathered the oil"), wrap = at("细胞膜自己合上", "and closed up");
  const question = at("它真有", "Can it really"), close = Math.min(wrap + 1.8, question - .32);
  const join = lerp(oil, wrap, .53), recall = ease(t, flash + .2, .65);
  if (recall < 1) {
    inWater(c, t, m);
    faded(c, during(t, name, flash + .79, .42), () => {
      const label = tr("疏水效应", "Hydrophobic effect");
      line(c, "M244 290V263Q244 253 254 253H372L471 215", C.inkSoft, 2);
      dot(c, 471, 215, 4, C.ink);
      say(c, label, 243, 326, { size: 39, weight: 720 });
    });
  }
  faded(c, recall, () => {
    c.drawImage(ground("water"), 0, 0, W, H);
    depths(c, t, .65);
    bath(c, t, [[246, 251], [712, 251]], 188, .74);
    const slide = ease(t, oil, Math.max(1.45, wrap - oil + .25));
    c.save();
    c.translate(lerp(480, 242, slide), 251);
    drops(c, t, ease(t, oil, join - oil), ease(t, join, wrap - join));
    c.restore();
    faded(c, ease(t, wrap - .07, .44), () => {
      const k = ease(t, wrap + .14, close - wrap - .14);
      c.translate(232, -11);
      membrane(c, t, {
        unit: lerp(5.05, 7.3, k), pitch: .65, look: [0, 0, 0], spin: .12 * (t - wrap),
        bend: Math.acos(.83 * (1 - k)) * 2 / Math.PI, cut: 99, glow: 1,
        shut: t < close ? undefined : t - close,
      });
    });
  });
}

interface Frame { step: number; points: Point[] }
interface Walk { frames: Frame[]; found: number; stayed: boolean }

// Choose the viewing angle that moves the beads least between samples.
// The turn proposals, collisions, contacts and counts all run on the lattice.
function facing(path: number[], previous?: Point[]): Point[] {
  const xs = path.map(xOf), ys = path.map(yOf);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  let cross = 0, along = 0;
  previous?.forEach(([x, y], i) => {
    cross += (xs[i] - cx) * y - (ys[i] - cy) * x;
    along += (xs[i] - cx) * x + (ys[i] - cy) * y;
  });
  const a = previous ? Math.atan2(cross, along) : -.25;
  return path.map((_, i) => {
    const x = xs[i] - cx, y = ys[i] - cy;
    return [x * Math.cos(a) - y * Math.sin(a), y * Math.cos(a) + x * Math.sin(a)];
  });
}

function replay(bias: number) {
  const run = sample(741, before, bias);
  const walks: Walk[] = run.chains.map(() => ({ frames: [], found: Infinity, stayed: false }));
  for (let step = 0; step <= trials; step++) {
    if (step) run.step();
    run.chains.forEach(({ path, count }, i) => {
      const w = walks[i], first = count === target && !Number.isFinite(w.found);
      if (first) w.found = step;
      if (step === trials) w.stayed = count === target;
      // Time lapse. Keep every first arrival and the very last pose.
      const interval = step < 32 ? 7 : 95;
      if (step && step !== 32 && step !== trials && !first && (step + i * 19) % interval) return;
      const last = w.frames.at(-1);
      if (last && last.step > 32 && step - last.step < 49 && last.step !== w.found) w.frames.pop();
      if (last && last.step === w.found && step - last.step < 49 && step < trials) return;
      w.frames.push({ step, points: facing(path, w.frames.at(-1)?.points) });
    });
  }
  return walks;
}

let paired: Walk[][] | undefined;

function specimen(c: Pen, walk: Walk, step: number, big: number) {
  const { frames } = walk;
  const i = frames.findIndex(frame => frame.step >= step);
  const a = frames[Math.max(0, i - 1)], b = frames[i];
  const k = i ? ease(step, a.step, b.step - a.step) : 0;
  const pts: Point[] = a.points.map(([x, y], j) => [lerp(x, b.points[j][0], k), lerp(y, b.points[j][1], k)]);
  const extent = Math.max(...pts.map(p => Math.hypot(...p)));
  const size = lerp(Math.min(10.6, 27 / (extent + .4)), 43, big);
  chain(c, pts.map(([x, y]) => [size * x, size * y]), .44 * size, { seq });
}

const ringPlate = () => cached("visit", () => plate(72, 72, c => {
  const p = new Path2D();
  p.arc(36, 36, 31, 0, 7);
  fill(c, p, C.paper);
  c.save();
  c.clip(p);
  bloom(c, 41, 45, 37, 27, C.oil, .21, 67);
  grain(c, p, .5);
  c.restore();
  line(c, p, ochre, 4.4);
  line(c, p, C.oil, 2.9);
}));

/** Two oily faces meet. On the right the same turn pulls them apart. */
function rule(c: Pen, t: number, touch: number, hold: number, left: boolean) {
  const join = ease(t, touch, .62), slip = left ? 0 : ease(t, hold, .6);
  const d = lerp(39, 18, join - slip);
  faded(c, ease(t, touch - .32, .43), () => {
    c.translate(-92, 58);
    if (left) faded(c, join, () => contact(c, [-d, 0], [d, 0], 17));
    for (const s of [-1, 1]) bead(c, s * d, -s * slip * 9, 17, true);
    const label = left ? tr("不易松开", "Hold longer") : tr("无偏好", "No preference");
    say(c, label, 74, 1, { align: "left", size: 25, weight: 680, alpha: ease(t, hold, .4) });
  });
}

function tally(c: Pen, x: number, n: number, label: string, alpha: number) {
  faded(c, alpha, () => {
    say(c, String(n), x, 425, { size: 59, weight: 740, align: "right", halo: false });
    say(c, label, x + 10, 431, { size: 23, weight: 610, align: "left", halo: false });
  });
}

function race(c: Pen, t: number, m: Moments) {
  paired ??= [replay(preference), replay(0)];
  const at = (zh: string, en: string) => m("lattice", zh, en);
  const two = at("两组一模一样", "Two groups"), copies = at("各二十四条", "twenty-four in each");
  const twist = at("都随便扭", "gets more than"), left = at("左边这组", "In the group on the left");
  const touch = at("油珠贴在一起", "once oily beads"), hold = at("就不太容易", "they don't come apart");
  const twenty = at("有二十条", "Twenty of them"), fourteen = at("十四条，最后", "fourteen are");
  const right = at("右边这组", "On the right"), indifferent = at("油珠贴不贴", "it makes no difference");
  const few = at("只有两条", "Just two of them"), none = at("一条也没", "and not one");
  const fan = clamp((t - two - .16) / Math.max(1.48, copies - two + .35));
  const compare = ease(t, left, .55), done = ease(t, none, .5);
  const start = 32 * ease(t, twist, left - twist);
  c.drawImage(ground("water"), 0, 0, W, H);
  depths(c, t, .24);
  line(c, "M480 32V463", wash(C.inkSoft, .33), 1.5);
  for (const j of [0, 1]) {
    const x = j ? 709 : 251, focus = j ? right : left;
    const set = paired[j], answer = j ? few : twenty;
    const last = Math.max(...set.map(w => w.found).filter(Number.isFinite));
    // The voice names the total just as the last ring starts to close.
    const progress = clamp((t - focus) / (answer - focus));
    const step = t < answer ? lerp(start, last, progress ** 1.22) : lerp(last, trials, clamp((t - answer) / .72));
    const now = ease(t, j ? Math.max(none, few + 1.5) : fourteen, .44);
    const light = j ? 1 - compare + ease(t, right, .6) : 1 - .47 * (ease(t, right, .6) - done);
    faded(c, .5 + .5 * light, () => {
      c.translate(x, 0);
      let ever = 0, still = 0;
      for (const [i, walk] of set.entries()) {
        if (step >= walk.found) ever++;
        if (walk.stayed) still++;
        const marked = ease(step, walk.found, 48) * (walk.stayed ? 1 : 1 - now);
        const px = (i % 6 - 2.5) * 70, py = (Math.floor(i / 6) - 1.5) * 71;
        const main = i === 8;
        if (!main && fan < .12) continue;
        const appears = main ? 1 : ease(fan, .12 + .21 * (1 - Math.abs(py) / 107), .47);
        faded(c, appears * (walk.stayed ? 1 : 1 - .52 * now), () => {
          const place = main ? ease(fan, 0, .58) : 1;
          c.translate(px * place, 242 + py * place);
          c.scale(.68 + .32 * appears, .68 + .32 * appears);
          faded(c, marked, () => c.drawImage(ringPlate(), -36, -36, 72, 72));
          specimen(c, walk, step, 1 - place);
        });
      }
      say(c, tr("24 条", "24 chains"), 0, 58, { size: 31, weight: 680, alpha: during(t, copies, focus + .3, .4) });
      const count = during(t, twist, left + .16, .42);
      say(c, tr("各试 1,024 次", "1,024 tries each"), 0, 426, { size: 27, weight: 620, alpha: count });
      rule(c, t, j ? indifferent : touch, j ? lerp(indifferent, few, .45) : hold, !j);
      tally(c, -103, ever, tr("折成过", "Found it"), ease(t, focus + .48, .48));
      tally(c, 88, still, tr("还在", "Still in it"), now);
    });
  }
}

export function paint(c: Pen, t: number, m: Moments) {
  const start = m("lattice", "在电脑里比一比", "Let's compare");
  const replace = ease(t, start, .75);
  if (replace < 1) glimpse(c, t, m);
  faded(c, replace, () => race(c, t, m));
}
