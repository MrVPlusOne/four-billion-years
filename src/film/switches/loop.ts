// Two brakes, one reinforcing loop. Keep the two pools of protein in sight
// as their difference becomes the position of the cell on the slope.
import { tr } from "../../i18n";
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { randn } from "../../sims/lib";
import { seeded } from "../../sims/random";
import { bacterium } from "../cells";
import type { Moments } from "../film";
import { C, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { dna, polymerase, roadblock } from "../molecules";
import { ball, name } from "./mountain-art";
import { well } from "./mountain-land";

const sides = [-1, 1] as const;
type Side = typeof sides[number];
const amber = mix(C.proton, C.energy, .24);
const ink = (s: number) => s < 0 ? C.membrane : amber;
const deep = (s: number) => mix(ink(s), C.ink, .43);
const progress = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const travel = (t: number, a: number, b: number) => .5 - .5 * Math.cos(Math.PI * progress(t, a, b));

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("loop", zh, en);
  return {
    blue: m("loop"), orange: at("橙的也压着蓝的", "and orange holds down blue"),
    join: at("两头一压", "Put those together"), circle: at("绕成一圈", "in a circle"),
    more: at("谁多", "whoever has more"), gain: at("谁就更多", "gets even more"),
    term: at("正反馈", "positive feedback"), strong: at("压得够狠", "If they push hard enough"),
    parts: at("同样的零件", "the same parts"), two: at("两个停得住的地方", "two places to rest"),
    left: at("蓝的占上风", "with blue on top"), right: at("橙的占上风", "or with orange on top"),
    nudge: at("轻轻碰一下", "Give it a little nudge"), back: at("它会自己回来", "and it comes back"),
    push: at("用力推一把", "Give it a good push"), cross: at("就换到了另一边", "and it settles"),
    few: at("要是蛋白质太少", "only a few proteins"), noise: at("乱撞得又厉害", "and a lot of jostling"),
    flip: at("它也会自己翻过去", "it can flip over"), many: at("看门的多几个", "The more guards"),
    end: m.end("loop"),
  };
}
type Plan = ReturnType<typeof plan>;

// cell-toggle's step is private to mount(). Same 60 Hz kinetics, two pulses
// to blue (short and full), then high noise with no input to either side.
function run() {
  const random = seeded(2211);
  const make = (other: number) => 1 / (1 + (other / .4) ** 4);
  let blue = .015, orange = .98;
  const samples = [{ blue, orange }];
  for (let i = 0; i < 1200; i++) {
    const jitter = (i >= 600 && i < 960 ? .29 : .015) / Math.sqrt(60);
    const pulse = i < 12 || i >= 240 && i < 330;
    const a = make(orange) - blue + (pulse ? 2 : 0), b = make(blue) - orange;
    blue = clamp(blue + a / 60 + randn(random) * jitter);
    orange = clamp(orange + b / 60 + randn(random) * jitter);
    samples.push({ blue, orange });
  }
  return samples;
}
const samples = run();

function state(t: number, p: Plan) {
  // Slow down at each push. The spontaneous crossing is at tick 784.
  const tick = 20 * travel(t, p.nudge + .18, p.back) + 220 * progress(t, p.back, p.push)
    + 52 * progress(t, p.push + .22, p.cross) ** 1.55 + 143 * progress(t, p.cross, p.few - .82)
    + 165 * progress(t, p.few - .82, p.noise)
    + 150 * progress(t, p.noise, p.flip) + 90 * progress(t, p.flip, p.flip + .89)
    + 120 * progress(t, p.flip + .89, p.many) + 240 * progress(t, p.many, p.end);
  // Average a short exposure so individual random steps don't flicker.
  let blue = 0, orange = 0;
  for (let i = 0; i < 12; i++) {
    const at = Math.max(0, tick - i), a = samples[Math.floor(at)], b = samples[Math.ceil(at)];
    blue += lerp(a.blue, b.blue, at % 1) / 12;
    orange += lerp(a.orange, b.orange, at % 1) / 12;
  }
  return { blue, orange };
}

// ---------- The two doors, turned to face one another ----------

function guard(c: Pen, s: Side, x: number, y: number, size: number, t: number, angle = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(s < 0 ? 1.05 : .91, s < 0 ? .93 : 1.09);
  roadblock(c, 0, size * .34, size, { t, ink: ink(s) });
  c.restore();
}

function door(c: Pen, s: Side, t: number, shut: number, copy: number) {
  c.save();
  c.translate(-21, 0);
  const mouth = new Path2D();
  mouth.roundRect(241, 239, 106, 46, 8);
  fill(c, mouth, mix(ink(s), C.paper, .66));
  line(c, mouth, deep(s), 2.6);
  dna(c, u => [354 - 272 * u, 262 + 7 * Math.sin(6.28 * u - .7)], { t, twist: 1, seq: "TCGACCGCGAACTTGAATCTGCCGTTATCAACA" });
  const sign = "M294 286V308H111M126 296L111 308L126 320";
  line(c, sign, wash(C.ink, .23), 3.7);
  faded(c, 1 - shut, () => line(c, sign, ink(s), 5.5));
  faded(c, shut, () => {
    line(c, "M186 293L218 323M186 323L218 293", C.paper, 11);
    line(c, "M186 293L218 323M186 323L218 293", deep(-s), 6.5);
  });
  faded(c, during(copy, 0, 1, .17), () => {
    c.translate(291 - 160 * copy, 262 + 7 * Math.sin(3.7 * copy + .7));
    c.scale(-1, 1);
    polymerase(c, 0, 0, 89, { t, copied: copy });
  });
  c.restore();
}

function link(c: Pen, s: Side, t: number, p: Plan, grip: number, power: number) {
  const from = s < 0 ? p.blue + .14 : p.orange;
  const to = s < 0 ? p.orange - .05 : p.join - .23;
  const arc = "M237 153C364 88 650 74 687 217";
  const turn = progress(t, p.circle, p.more);
  const u = travel(t, from, to), v = 1 - u;
  const x = 237 * v ** 3 + 3 * 364 * v * v * u + 3 * 650 * v * u * u + 687 * u ** 3;
  const y = 153 * v ** 3 + 3 * 88 * v * v * u + 3 * 74 * v * u * u + 217 * u ** 3;
  const colour = mix(C.paper, deep(s), .61 + .39 * power);
  const press = ease(t, p.strong, .68) * power;
  drawn(c, arc, 510, u, colour, 4 + 2 * power + 2 * press);
  faded(c, ease(t, to - .36, .35), () => line(c, "M647 186L685 178L718 171", colour, 6));
  drawn(c, "M66 260C39 235 64 172 123 163M102 151L123 163L107 181", 190,
    ease(t, p.join, .86), colour, 5);
  if (u < 1) {
    faded(c, clamp(u * 5), () => guard(c, s, x, y, lerp(49, 111, u), t));
    return;
  }
  const up = 1 - grip;
  faded(c, grip, () => guard(c, s, 687 - 38 * up, 217 - 97 * up, 111 - 47 * up + 15 * press, t, -.54 * up));
  // A second pass traces the feedback, through the other pool and back.
  const phase = s < 0 ? turn * 2 : turn * 2 - 1;
  faded(c, during(phase, 0, 1, .22), () => {
    c.setLineDash([72, 560]);
    c.lineDashOffset = 72 - phase * 547;
    line(c, arc, C.paper, 14);
    line(c, arc, ink(s), 9);
  });
}

const spots = [[0, 0], [-58, -2], [56, 6], [-28, -47], [32, -46], [-33, 48], [28, 51], [-88, 45], [92, -36], [103, 39]];
function pool(c: Pen, s: Side, t: number, count: number, k: number, shake: number) {
  const x = 480 + s * lerp(251, 235, k), y = lerp(262 + s * 103, 117, k);
  for (const [i, [dx, dy]] of spots.entries()) {
    const a = clamp(count - i);
    if (a <= 0) continue;
    const phase = s * 3.4 + i * 1.6;
    const tx = 4 * Math.sin(t * 1.7 + phase) + shake * 9 * Math.sin(t * 16 + phase);
    const ty = 3 * Math.cos(t * 2.3 + i) + shake * 8 * Math.cos(t * 13 + phase);
    const lift = i >= 4 ? (1 - a) * 52 * (1 - k) : 0;
    faded(c, a, () => guard(c, s, x - s * dx + tx, y - s * (dy + lift) + ty,
      (i ? 50 : 61) * (.67 + .33 * a), t, .33 * Math.cos(t + phase)));
  }
}

// ---------- The same cell's position between two resting places ----------

function slopes() {
  return cached("two-wells", () => plate(960, 540, c => {
    const rand = brushRandom(113);
    const edge = new Path2D("M-8 149C60 204 135 196 180.8 326.75");
    for (let i = -136; i <= 136; i++) edge.lineTo(...well(i / 100));
    edge.bezierCurveTo(819, 212, 907, 202, 970, 151);
    // A few ridges seen through mist, with the sharp section in front.
    for (const s of sides) {
      c.save();
      if (s > 0) { c.translate(960, 0); c.scale(-1, 1); }
      for (let j = 0; j < 3; j++) {
        const ridge = new Path2D();
        for (let x = -4; x <= 550; x += 2) {
          const y = 95 + 42 * j + .49 * x + 23 * Math.sin(x / 43 + s + 3 * j);
          ridge.lineTo(x, y + 3.1 * Math.sin(.24 * x) + 6 * rand());
        }
        ridge.lineTo(555, 540); ridge.lineTo(-5, 540);
        fill(c, ridge, wash(ink(s), .108));
      }
      c.restore();
    }
    const land = new Path2D(edge);
    land.lineTo(970, 560); land.lineTo(-8, 560);
    fill(c, land, mix(C.machine, C.paper, .65));
    c.save(); c.clip(land);
    for (const s of sides) {
      const x = 480 + 244 * s;
      bloom(c, x, 353, 288, 203, ink(s), .84, 22 + s);
      bloom(c, x + s * 172, 280, 191, 199, deep(s), .76, 39 + s);
      bloom(c, x - s * 114, 510, 184, 97, ink(s), .74, 8 + s);
      bloom(c, x + s * 47, 578, 308, 88, C.paper, .64, 6 + s);
    }
    bloom(c, 480, 366, 110, 153, C.paper, .41, 23);
    for (let j = 0; j < 6; j++) {
      const bed = new Path2D();
      for (let x = 0; x <= 960; x += 3) {
        const u = (x - 480) / 220;
        const y = well(clamp(u, -1.4, 1.4))[1];
        bed.lineTo(x, y + 19 + 13 * j + 12 * Math.sin(x / 83 + .27 * j) - 153 * Math.max(0, Math.abs(u) - 1.4));
      }
      line(c, bed, wash(C.paper, .26), j % 2 ? 1.2 : 3.4);
    }
    const cuts = new Path2D();
    for (let x = -2; x < 1010; x += 2 + rand() * 2.8) {
      const y = well(clamp((x - 480) / 220, -1.36, 1.36))[1] - 30 - Math.max(0, Math.abs(x - 480) - 298);
      cuts.moveTo(x, y);
      cuts.quadraticCurveTo(x - 27, y + 57, x - 33 - rand() * 22, y + 96 + rand() * 65);
    }
    line(c, cuts, wash(C.ink, .34), .77);
    grain(c, land, .51);
    c.restore();
    line(c, edge, C.paper, 8);
    line(c, edge, C.ink, 2.6);
  }));
}

function rolling(c: Pen, u: number, t: number, p: Plan) {
  const r = 47, [x, h] = well(u);
  // Touch the incline at the rim, not always directly under the centre.
  let y = h - r;
  for (let d = -r; d <= r; d++)
    y = Math.min(y, well(u + d / 220)[1] - Math.sqrt(r * r - d * d));
  ball(c, x, y, r, 5.6 * u, t);
  for (const [at, until, reach] of [[p.nudge, p.back, 62], [p.push, p.cross, 126]]) {
    const k = during(t, at, until + .06, .27);
    faded(c, k, () => {
      const end = x + r + 9, len = Math.min(883 - end, reach);
      const path = `M${end + len} ${y}h${-len}m17 -14l-17 14l17 14`;
      line(c, path, C.paper, 12);
      line(c, path, C.ink, reach > 70 ? 7 : 4.5);
    });
  }
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m), land = travel(t, p.parts, p.two + .67);
  c.drawImage(ground("water"), 0, 0, 960, 540);
  const less = ease(t, p.few, .85), many = ease(t, p.many, .92);
  const shake = ease(t, p.noise, .52) * (1 - many);
  const level = state(t, p), right = ease(t, p.right, .58);
  const stronger = travel(t, p.more, p.gain + .85);
  const orangeGrip = through(t, [p.join - .69, 0], [p.join - .27, 1], [p.gain - .24, 1], [p.gain + .62, 0]);
  faded(c, 1 - land, () => {
    bacterium(c, 480, 272, 1100, { width: 511, t, cut: 0, colour: mix(C.water, C.ok, .24) });
    for (const [i, s] of sides.entries()) {
      c.save();
      if (s > 0) { c.translate(960, 524); c.rotate(Math.PI); }
      const close = i ? ease(t, p.orange - .44, .4) : orangeGrip;
      door(c, s, t, close, s < 0 ? progress(t, p.gain + .23, p.term) : 0);
      link(c, s, t, p, i ? orangeGrip : 1, s < 0 ? 1 : 1 - stronger);
      c.restore();
      say(c, i ? tr("造橙色", "Make orange") : tr("造蓝色", "Make blue"), 480 + s * 331, 262 - s * 124,
        { size: 24, weight: 650, color: deep(s) });
    }
    say(c, tr("正反馈", "Positive feedback"), 480, 261, { size: 29, weight: 680, alpha: ease(t, p.term, .45) });
  });
  faded(c, land, () => {
    c.drawImage(ground(), 0, 0, 960, 540);
    c.drawImage(slopes(), 0, 15 * (1 - land), 960, 540);
    const show = ease(t, p.two, .7), u = (level.orange - level.blue) / .975;
    faded(c, show * (1 - right), () => rolling(c, -.98, t, p));
    faded(c, right, () => rolling(c, u, t, p));
    name(c, tr("蓝的占上风", "Blue leads"), 260, 458, ease(t, p.left, .45), 24);
    name(c, tr("橙的占上风", "Orange leads"), 700, 458, ease(t, p.right, .45), 24);
    const text = t < p.many ? tr("蛋白质少", "Few proteins") : tr("蛋白质多", "More proteins");
    say(c, text, 480, 115, { size: 27, weight: 650, alpha: during(t, p.few, p.many, .35) + many });
  });
  for (const s of sides) {
    const early = s < 0 ? 4 + ease(t, p.more, .55) + 2.7 * ease(t, p.gain + .4, 1.52) : 4 - 3 * stronger;
    const amount = s < 0 ? lerp(.98, level.blue, right) : lerp(.015, level.orange, right);
    const count = Math.max(.75, amount * (8 - 5 * less + 7 * many));
    pool(c, s, t, lerp(early, count, land), land, shake);
  }
}
