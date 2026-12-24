// Follow the family through a second wave. Then cover everything a single
// count can't tell us, and let the clock run with the drug still in view.
import { tr } from "../../i18n";
import { dot, line, type Pen } from "../../sims/illustration";
import { arrow } from "../../sims/lib";
import { microscope } from "../cells";
import { fission, loop } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, camera, clamp, during, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import { paint as sleepers } from "./sleepers";
import { drug, liquid, rod } from "./sleepers-art";
import { LENGTH, WIDTH, daughters, dividing, family, founders, type Rod } from "./sleepers-colony";

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("again", zh, en);
  return {
    origin: m("survivors"),
    fill: a("等它们重新长满", "Let them fill"),
    dose: a("再用一次", "and use the same drug"),
    die: a("又死了一大片", "nearly all of them die"),
    few: a("又只剩下几只", "the few that are left"),
    rest: a("碰巧停了工的", "just happened to be resting"),
    compare: a("要是谁真的", "If one of them"),
    gene: a("抗药的基因", "a gene for resistance"),
    grow: a("它照样长", "It would keep growing"),
    children: a("子子孙孙", "and so would its children"),
    so: a("所以", "So counting"),
    count: a("光看有几只", "counting survivors"),
    test: a("得看药还在的时候", "You have to see"),
    end: m.end("again"),
  };
}
type Plan = ReturnType<typeof plan>;
type Cell = Rod & { pinch: number };
let tree: ReturnType<typeof family> | undefined;

function generation(age: number) {
  const { growth } = tree ??= family();
  const n = Math.min(4, Math.floor(age));
  return growth[n].at(age - n);
}

// Like the first encounter, the front sweeps in from the left. Three
// descendants have already stopped elongating when it reaches them.
function secondWave(c: Pen, t: number, p: Plan) {
  const age = clamp((t - p.fill) / (p.dose - p.fill));
  const stage = 3 + 2 * age;
  const wave = clamp((t - p.die) / Math.min(3.4, p.few - p.die));
  liquid(c, t, clamp((t - p.dose) / (p.die - p.dose)));
  const close = ease(t, p.few - 1, 2.1);
  const zoom = lerp(lerp(1.52, 1.04, ease(age, 0, 1)), 2.38, close);
  camera(c, -14 * close, lerp(-14, -19, close), zoom, () => {
    generation(stage).forEach((q, i) => {
      const sleep = q.asleep ? ease(t, p.fill, .58) : 0;
      const lag = .33 * (q.x / 1060 + .5) + .27 * (1 - (((i * 13) % 32) / 31) ** 2);
      const burst = q.asleep ? 0 : ease(wave, lag, .38);
      rod(c, q, t - p.origin, { sleep, pinch: q.pinch, burst });
      if (!sleep) return;
      faded(c, during(t, p.few, p.compare, .42), () => {
        c.translate(q.x, q.y);
        c.rotate(q.angle + .12);
        ring(c, 0, 0, 52, 29, ease(t, p.few + .32 * (q.x / 106 + 1)), C.ink);
      });
    });
  });
}

// The short bend on the upper strand of cells-art's loop. As the loop
// copies and moves towards the poles, the highlighted stretch goes with it.
function inherited(c: Pen, q: Cell, t: number, mark: number) {
  const { pinch } = q;
  rod(c, q, t, { cut: mark, steady: 1, pinch });
  const { copy, gap } = fission(pinch);
  const size = dividing(pinch), half = size * (.5 + .27 * pinch);
  const space = size * gap / 100;
  const spread = (half + space) / 2 * copy;
  const radius = lerp(half * .69, (half - space) * .31, copy);
  const zoom = Math.hypot(c.getTransform().a, c.getTransform().b) / devicePixelRatio;
  for (const side of [-1, 1]) {
    faded(c, mark * (side < 0 ? 1 : copy), () => {
      c.translate(q.x, q.y);
      c.rotate(q.angle);
      c.translate(side * spread, 0);
      // Bring the DNA back through the green wash in the close-up.
      faded(c, ease(zoom, 1, .75), () => loop(c, 0, 0, radius, WIDTH * .245, side < 0 ? 0 : Math.sin(1.7)));
      const gene = "M-7 -3.7C-3 -3.5 0 -7.6 3 -5Q6 -3 12 -4.5";
      const weight = clamp(4.7 / zoom, 2.6, 6.2);
      line(c, gene, C.paper, weight * 1.48);
      line(c, gene, C.selfish, weight);
    });
  }
}

const left = 257, right = W - left, middle = 215, diameter = 272;

function resting(c: Pen, t: number, p: Plan, open: number, reset: number, blind: number) {
  const x = lerp(W / 2, left, open), y = lerp(H / 2, middle, open);
  microscope(c, x, y, lerp(1330, diameter, open), { t, inside: () => {
    liquid(c, t, 1);
    c.translate(x, y);
    const z = lerp(2.38, lerp(.82, .92, reset), open);
    c.scale(z, z);
    c.translate(lerp(14, lerp(-11, 0, reset), open), lerp(19, 14, reset));
    const few = generation(5).filter(q => q.asleep);
    few.forEach((q, i) => {
      const f = founders[i];
      const place = { ...q, x: lerp(q.x, f.x, reset), y: lerp(q.y, f.y, reset), angle: lerp(q.angle, f.angle, reset) };
      rod(c, place, t - p.origin, { sleep: 1 - blind, steady: 1, cut: 1 - blind });
    });
  } });
}

// One family in close-up. The daughters slide alongside one another
// between divisions, starting exactly where the two poles separated.
const mother: Rod = { x: 0, y: 0, angle: -.24, size: LENGTH };
const pair: Rod[] = [
  { x: -43, y: -33, angle: -.94, size: LENGTH },
  { x: 43, y: 33, angle: -.85, size: LENGTH },
];
const four: Rod[] = [
  { x: -69, y: -40, angle: -.88, size: LENGTH },
  { x: -7, y: -34, angle: -.98, size: LENGTH },
  { x: 11, y: 31, angle: -.91, size: LENGTH },
  { x: 70, y: 43, angle: -.83, size: LENGTH },
];

function lineage(age: number): Cell[] {
  if (age >= 3) return four.flatMap(daughters).map(q => ({ ...q, pinch: 0 }));
  if (age < 1) return [{ ...mother, pinch: ease(age, .09, .79) }];
  const second = age < 2;
  const u = age - (second ? 1 : 2), cells = second ? pair : four;
  const from = second ? daughters(mother) : pair.flatMap(daughters);
  return cells.map((q, i) => {
    const a = from[i], turn = ease(u, 0, .68);
    const pinch = ease(u, .22 + .1 * (i % 2), .65);
    // Clear the sister's pole before sliding past it.
    const swing = second ? 0 : (i % 2 ? 12 : -12) * Math.sin(Math.PI * turn);
    return { x: lerp(a.x, q.x, turn) + .8 * swing, y: lerp(a.y, q.y, turn) + .6 * swing,
      angle: lerp(a.angle, q.angle, turn), pinch, size: LENGTH };
  });
}

function resistant(c: Pen, t: number, age: number, mark: number, reset: number, test: number) {
  microscope(c, right, middle, diameter, { t, inside: () => {
    c.translate(right, middle);
    c.save();
    c.scale(.76, .76);
    c.translate(-480, -270);
    liquid(c, t, 1);
    c.restore();
    faded(c, 1 - reset, () => {
      const z = through(age, [0, 2.42], [.84, 1.29], [2, 1.09], [3, .89]);
      c.scale(z, z);
      lineage(age).forEach(q => inherited(c, q, t, mark));
    });
    faded(c, reset, () => {
      const z = .92 - .36 * test;
      c.scale(z, z);
      c.translate(0, 14);
      generation(3 * test).forEach(q => inherited(c, q, t, mark));
    });
  } });
}

const ink = mix(C.ok, C.ink, .45);
const medicine = mix(C.water, C.machine, .22);

// Two shaded intervals, as in persisters.ts. The sleepers can only
// repopulate the field in the clear interval between them.
function survivors(u: number) {
  const fall = (v: number) => (1 - clamp(v / .8)) ** 3;
  if (u <= 1) return fall(u);
  if (u >= 3) return fall(u - 3);
  return (2 ** (u < 2 ? u - 1 : 1 + 3 * (u - 2)) - 1) / 15;
}

// The first drug interval widens to occupy both plots for the replay.
function history(c: Pen, centre: number, progress: number, grows: boolean, rewind: number, test: number) {
  const x = centre - 137, y = 449, w = 307;
  const px = (u: number) => x + w * (.12 + .22 * u);
  function shade(a: number, b: number) {
    c.fillStyle = medicine;
    c.fillRect(px(a), y - 74, px(b) - px(a), 74);
    faded(c, .27, () => {
      c.beginPath();
      c.rect(px(a), y - 74, px(b) - px(a), 74);
      c.clip();
      c.drawImage(ground("deep"), x, y - 128, w, 175);
    });
    drug(c, px((a + b) / 2), y + 14, -.21, 1.68);
  }
  shade(0, grows ? 4 : 1 + 3 * ease(rewind, .25, .75));
  if (!grows) faded(c, 1 - ease(rewind, 0, .42), () => shade(3, 4));
  arrow(c, x, y, x + w + 21, y, C.inkSoft, 1.7);
  arrow(c, x, y, x, y - 78, C.inkSoft, 1.7);
  say(c, tr("活菌数", "Alive"), x - 10, y - 62, { size: 19, align: "right", weight: 600 });

  const replay = rewind >= .5, until = 4 * (replay ? test : progress);
  const py = (u: number) => {
    const fraction = grows ? (2 ** (3 * u / 4) - 1) / 7 : replay ? 0 : survivors(u);
    return y - 10 - 56 * fraction;
  };
  faded(c, replay ? ease(rewind, .5, .5) : 1 - ease(rewind, 0, .5), () => {
    const path = new Path2D();
    path.moveTo(x + 3, py(0));
    for (let i = 0; i < until * 40; i++) path.lineTo(px(i / 40), py(i / 40));
    path.lineTo(px(until), py(until));
    line(c, path, ink, 4);
    dot(c, px(until), py(until), 6.6, C.paper);
    dot(c, px(until), py(until), 5, ink);
  });
}

function title(c: Pen, x: number, text: string, alpha: number, count: number, patch = 0) {
  const style = { size: 29, weight: 650, halo: false };
  faded(c, alpha * patch, () => {
    const w = say(c, text, x, 47, { ...style, alpha: 0 });
    c.beginPath();
    c.roundRect(x - w / 2 - 15, 24, w + 30, 46, 14);
    c.fillStyle = wash(C.paper, .94);
    c.fill();
  });
  say(c, text, x, 47, { ...style, alpha: alpha * (1 - clamp(2.4 * count)) });
  say(c, String(founders.length), x, 46, { size: 36, weight: 700, alpha: clamp(2.4 * count - 1.4) });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  if (t < p.fill) return sleepers(c, t, m);
  const open = ease(t, p.compare, 1.86);
  const name = tr("停工", "Resting"), label = ease(t, p.rest, .46);
  if (!open) {
    secondWave(c, t, p);
    title(c, left, name, label, 0, 1);
    return;
  }

  // The charts are wiped back to the first dose. For a moment all we
  // know about either field is the number of survivors.
  const start = Math.max(p.count, p.so + 1.04);
  const rewind = clamp((t - start) / clamp(p.test - start - 1.5, .8, 1.18));
  const reset = ease(rewind, 0, 1);
  const blind = reset * (1 - ease(t, p.test, .57));
  const grow = clamp((t - p.grow) / (p.children - p.grow))
    + 2 * clamp((t - p.children) / Math.max(.7, p.so - p.children - .46));
  const test = clamp((t - p.test - .28) / Math.max(.9, p.end - p.test - .98));
  const mark = ease(t, p.gene, .52);
  c.drawImage(ground(), 0, 0, W, H);
  resting(c, t, p, open, reset, blind);
  const view = ease(t, p.compare + 1.08, .63);
  const settled = ease(t, p.compare + 1.53, .5);
  faded(c, view, () => resistant(c, t, grow, mark * (1 - blind), reset, test));
  title(c, left, name, label, blind, 1 - settled);
  title(c, right, tr("抗药", "Resistant"), mark * settled, blind);

  const trace = clamp((t - p.compare - 1.72) / 1.89);
  faded(c, settled, () => {
    history(c, left, trace, false, rewind, test);
    history(c, right, grow / 3, true, rewind, test);
  });
}
