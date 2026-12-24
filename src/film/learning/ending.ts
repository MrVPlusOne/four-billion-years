// Two memories held side by side, then the same two lights on the shore
// where the film began.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, grain, line, plate, type Pen } from "../../sims/illustration";
import { antibody, bCell, neuron } from "../cells";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { dna } from "../molecules";
import { black } from "../replicators/blindspot-art";
import { junction } from "./synapse";
import { divide } from "./race-art";
import { lifetime } from "./ending-shore";
import { repair } from "./ending-skin";

const { sin, cos, PI } = Math;
const light = mix(C.energy, C.paper, .55);
const mint = mix(C.ok, C.reporterA, .38);

function plan(m: Moments) {
  const r = (zh: string, en: string) => m("recap", zh, en);
  return {
    start: m("recap"), left: r("这一台", "This one"), many: r("先造上千万把钥匙", "makes tens of millions"),
    pick: r("再把合用的那一家", "and then keeps"), family: r("留下来", "the family that works"),
    right: r("那一台", "That one"), wires: r("先连上数不清的线", "lays down more lines"),
    pair: r("再把老是一起响的", "strengthens the ones"), thicker: r("加粗", "keep firing together"),
    code: r("DNA 没有", "Your DNA"), ancestors: r("祖先也不知道", "your ancestors"),
    way: r("它写下的", "What it holds"), life: r("让你用一辈子", "one you can use"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const end = m("end");
  if (t >= end) {
    repair(c, t, m);
    const words = { color: C.paper, halo: false };
    say(c, tr("下一集 · 身体里的叛徒", "Next · Traitors Within"), 480, 76,
      { ...words, size: 44, weight: 600, serif: true, alpha: ease(t, end + .37, .9) });
    say(c, tr("四十亿年 · 一门从第一性原理讲起的生物课", "Four Billion Years · a biology course from first principles"), 480, 449,
      { ...words, size: 24, alpha: ease(t, end + 1.6, .9) });
    c.fillStyle = wash(black, .96 * ease(t, m.end("end") - 1, .95));
    c.fillRect(0, 0, W, H);
    return;
  }
  const p = plan(m);
  const shore = ease(t, p.ancestors, p.way - p.ancestors + .4);
  const tissue = ease(t, m("finale"), 1.08);
  if (tissue > 0) repair(c, t, m);
  if (tissue === 1) return;
  if (shore < 1) {
    const up = ease(t, p.code, 1.65);
    c.drawImage(field(), 0, 0, W, H);
    c.save();
    c.translate(0, -45 * up);
    keys(c, t, p);
    wires(c, t, p, up);
    c.restore();
    if (up) dna(c, u => [1080 * u - 60, 579 - 126 * up + 10 * sin(6 * u + t * .23)], {
      seq: "GACTCACCGTTAGGCTTACGCACAGTACGTAT", twist: 1, t: t - p.code,
      strands: [mint, light], alpha: up,
    });
  }
  faded(c, shore * (1 - tissue), () => lifetime(c, t, p.way, p.life));
}

// Keep the dark field of keys from the first act. The two inks are
// those of the lymph and nerves on the traveller's back.
const field = () => cached("two skies", () => plate(W, H, c => {
  c.drawImage(ground("night"), 0, 0, W, H);
  const rand = brushRandom(671);
  for (let i = 0; i < 70; i++) {
    const x = i % 2 ? 238 : 722;
    bloom(c, x + rand() * 290 - 145, 239 + rand() * 318 - 159, 75 + rand() * 102, 65 + rand() * 102,
      i % 2 ? mint : C.energy, .019 + rand() * .016, i + 35);
  }
  for (let i = 0; i < 1100; i++)
    dot(c, rand() * W, rand() * H, .23 + rand() ** 3 * 1.25, wash(C.water, .08 + rand() * .24));
  grain(c, new Path2D("M0 0H960V540H0Z"), .16);
}));

function keys(c: Pen, t: number, p: Plan) {
  const age = t - p.start, fit = ease(t, p.pick, .89);
  const split = ease(t, Math.max(p.family, p.pick + .71), 1.12);
  const x = 235 + 3 * sin(age * .67), y = 285 + 2 * cos(age * .85) + 36 * fit;
  const size = 118 + 30 * fit;
  const tips = ["point", "round", "round", "point"] as const;
  const dyes = [C.selfish, C.ok, C.proton, C.machine];
  const others = [[93, 159], [378, 160], [96, 393], [377, 393]];
  for (const [i, [u, v]] of others.entries()) {
    faded(c, ease(t, p.many + .19 * i, .55) * (1 - fit), () => {
      const a = age + i;
      bCell(c, u, v, 86, { t: a, tip: tips[i] });
      antibody(c, u, v - 78, 64, { t: a, tip: tips[i] });
      // Accent the two matching binding pockets on each enlarged key.
      for (const side of [-1, 1]) {
        c.save();
        c.translate(u + side * 4.48, v - 79.92);
        c.rotate(side * (.73 + .052 * sin(a * 1.4 + side)));
        line(c, "M-7 -26H7", dyes[i], 7);
        c.restore();
      }
    });
  }
  const length = lerp(57, 123, fit);
  antibody(c, x, y - size * .6 - length * .48 - 32 * split, length,
    { tip: "step", t: age, bound: fit });
  if (split < 1) divide(c, age, x, y, size, split);
  else {
    const u = t - Math.max(p.family, p.pick + .71) - 1.12;
    const again = ease(u, .34, 1.2), drift = 13 * ease(u, 1.54, .72);
    for (const side of [-1, 1]) {
      const cx = x + side * (size * .39 + 49 * ease(u, 0, 1.12));
      const cy = y + side * 14 * ease(u, 0, .9);
      if (again < 1) divide(c, age + side, cx, cy, size * .7, again);
      else for (const d of [-1, 1]) bCell(c, cx + d * (size * .7 * .39 + drift), cy, size * .49,
        { t: age + side + d, tip: "step" });
    }
  }
}

// Fine connections recede as two ends begin firing in unison.
const fibres = () => cached("fine fibres", () => plate(480, 652, c => {
  const rand = brushRandom(891);
  for (let i = 0; i < 57; i++) {
    const x = 42 + 497 * rand(), y = rand() * 655, to = y - 300 + rand() * 600;
    const wire = new Path2D();
    wire.moveTo(x, y);
    wire.bezierCurveTo(x + 95, y + rand() * 142 - 71, 397, to, 500, to);
    line(c, wire, wash(C.paper, .21 + .39 * rand()), .6 + .96 * rand());
    if (i % 2 === 0) neuron(c, x, y, 12 + rand() * 14, { t: i, angle: rand() * 5.7, alpha: .75 });
  }
}));

function wires(c: Pen, t: number, p: Plan, up: number) {
  const many = ease(t, p.wires, 1.23);
  // In English "strengthens" precedes "firing together".
  const progress = clamp((t - p.pair) / (p.thicker + .64 - p.pair));
  const beat = sin(clamp(progress / .73) * PI * 2) ** 2;
  const strength = ease(progress, .72, .28);
  const age = t - p.start;
  const focus = 1 - .57 * during(t, p.left, p.right + .4, .62);
  faded(c, focus, () => {
    faded(c, many * (.82 - .57 * ease(t, p.pair, .53)), () => c.drawImage(fibres(), 486, 54, 430, 388));
    for (const row of [-1, 0, 1]) {
      const size = row ? 31 : 49;
      const angle = row ? .08 * row : -.12;
      const y = 270 + 121 * row, x = 591 + 13 * row;
      const length = 184 - row * 21;
      faded(c, row ? many * .64 * (1 - up) : 1, () => {
        c.translate(x, y);
        c.rotate(angle);
        const far = length + size * 1.04;
        neuron(c, 0, 0, size, { t: age, length });
        neuron(c, far, 0, size, { t: age + 1, length: 70, angle: .42 });
        if (row === -1) return;
        // Follow the centreline of the shared axon up to its terminal.
        const path = new Path2D();
        for (let j = 0; j <= 48; j++) {
          const u = j / 48;
          path.lineTo(lerp(.44 * size, length, u), -size * (.12 * sin(2 * PI * u) + .04 * sin(4 * PI * u)));
        }
        const width = size * lerp(.1, .24, strength);
        line(c, path, mix(C.ink, C.energy, .63), width + 2.35);
        line(c, path, mix(C.energy, light, .25 + .71 * beat), width);
        line(c, path, light, width * .24);
        junction(c, length, 0, strength, beat, size / 47);
        faded(c, beat, () => {
          for (const u of [0, far]) {
            bloom(c, u, 0, size * .69, size * .62, C.energy, .56, 47);
            dot(c, u, 0, size * (.28 + .14 * beat), light);
          }
        });
      });
    }
  });
}
