// A switch that outlives its parts. The same two stretches of DNA stay put
// through both demonstrations and the slow replay of the change of guards.
import { tr } from "../../i18n";
import { dot, fill, line, type Pen } from "../../sims/illustration";
import { randn } from "../../sims/lib";
import { seeded } from "../../sims/random";
import { bacterium } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, camera, clamp, drawn, during, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import { dna, polymerase, roadblock } from "../molecules";
import { opening } from "./memory-pen";
import { packing } from "./memory-skin";

const sides = [-1, 1] as const;
type Side = typeof sides[number];
const orange = mix(C.proton, C.energy, .24);
const paintOf = (s: Side) => s < 0 ? C.membrane : orange;
const dark = (s: Side) => mix(paintOf(s), C.ink, .43);

// The low-noise run of sims/cell-toggle. Its integrator is local to mount().
// One sample per tick, including the orange cohort marked at release.
const make = (other: number) => 1 / (1 + (other / .4) ** 4);
function trace() {
  const random = seeded(2124), noise = () => randn(random) * .015 / Math.sqrt(60);
  let blue = .98, amber = .015, old = 0;
  const run = [{ blue, amber, old }];
  for (let i = 0; i < 600; i++) {
    const a = make(amber) - blue, b = make(blue) - amber + (i >= 120 && i < 210 ? 2 : 0);
    blue = clamp(blue + a / 60 + noise());
    amber = clamp(amber + b / 60 + noise());
    old = i === 209 ? amber : Math.min(amber, old * (1 - 1 / 60));
    run.push({ blue, amber, old });
  }
  return run;
}
const run = trace();

function atTick(tick: number) {
  const i = Math.floor(tick), u = tick - i;
  const now = run[i], next = run[i + 1] ?? now;
  return { blue: lerp(now.blue, next.blue, u), amber: lerp(now.amber, next.amber, u), old: lerp(now.old, next.old, u) };
}

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("toggle", zh, en);
  const b = (zh: string, en: string) => m("relation", zh, en);
  return {
    year: m("toggle"), inside: a("细菌里", "inside bacteria"), two: a("用两种蛋白质", "It takes two proteins"),
    blue: a("蓝的和", "blue and"), amber: a("橙的。蓝", "and orange."),
    manyBlue: a("蓝的多了", "When there's a lot of blue"), blockOrange: a("会堵住造橙", "it blocks the entrance for making orange"),
    manyOrange: a("橙的多了", "When there's a lot of orange"), blockBlue: a("会堵住造蓝", "it blocks the entrance for making blue"),
    start: a("一开始", "At first"), signal: a("给一个短短的信号", "give it one short signal"),
    rise: a("让橙的多起来", "that puts orange"), lead: a("压过蓝的", "in the lead"),
    off: a("把信号撤掉", "take the signal away"), day: m("pulse"),
    divide: m("pulse", "细菌分裂", "The bacteria divide"), first: m("pulse", "最早的那批", "That first batch"),
    gone: m("pulse", "早就没了踪影", "is long gone"), ask: m("pulse", "现在，谁占上风", "Who's winning now"),
    show: m("relation"), back: b("可它们在的时候", "but while it was there"),
    held: b("把蓝的压了下去", "it kept blue down"), few: b("蓝的一少", "With so little blue"),
    clear: b("造橙的入口", "nothing blocks"), fresh: b("新的橙色", "so new orange"), take: b("新来的", "And the new ones"),
    guards: b("所以，这份", "So the memory"),
    one: b("不在哪一个分子", "in any one molecule"), loop: b("谁占了上风", "Whichever side"),
    end: m.end("relation"), packing: m("packing"),
  };
}
type Plan = ReturnType<typeof plan>;

function protein(c: Pen, s: Side, x: number, y: number, size: number, t: number, angle = 0, tag = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  if (tag > 0) {
    const halo = oval(0, 0, size * .6, size * .54);
    line(c, halo, wash(C.paper, tag), 6);
    line(c, halo, wash(C.ink, tag), 2.6);
  }
  c.scale(s < 0 ? 1.05 : .91, s < 0 ? .93 : 1.09);
  roadblock(c, 0, size * .34, size, { t, ink: paintOf(s) });
  c.restore();
}

const gate = 108, rail = 318;
const spots = [[253,171], [334,218], [174,216], [182,130], [330,136], [255,244], [112,168], [256,101]];

// Same places on each side. In the replay the ink loops leave with the
// original molecules, while replacements rise from the active gene.
function pool(c: Pen, s: Side, amount: number, old: number, t: number, p: Plan) {
  const introduce = ease(t, p.two, .64), arrange = ease(t, p.manyBlue, .87);
  const named = s < 0 ? p.blue : p.amber;
  for (const [i, [distance, y]] of spots.entries()) {
    const level = i === 0 ? 1 : arrange * clamp((amount * spots.length - i + .25) * 1.25);
    if (level <= 0) continue;
    const size = i ? 52 * (.64 + .36 * level) : lerp(158, 45 + amount * 11, arrange);
    const x = 480 + s * lerp(174, distance, arrange) + 4 * Math.sin(1.71 * t + i * 2);
    const h = lerp(229, y, arrange) + 4 * Math.sin(1.22 * t + 1.2 * i);
    const marked = s > 0 && t > p.show;
    const portion = marked ? clamp((old * spots.length - ((i * 3) % spots.length) - .04) / .96) : 1;
    const angle = (.41 * Math.sin(37 * i) + .13 * Math.cos(t + i * 2)) * arrange;
    faded(c, level * introduce, () => {
      if (portion > 0) protein(c, s, x, h - 24 * (1 - portion), size * portion, t, angle, marked ? portion : 0);
      if (portion < 1) {
        // After the labelled cohort has gone, copies still supply the site.
        // Each pass replaces one of the nearer proteins, keeping the pool full.
        const cycle = (t - p.clear) / 2.55;
        const renew = cycle >= 2 && [5, 1, 2][Math.floor(cycle - 2) % 3] === i;
        const u = cycle % 1;
        const k = renew ? ease(u, .42, .54) : 1 - portion;
        if (renew && k < 1) {
          const dim = ease(u, .31, .47);
          faded(c, 1 - dim, () => protein(c, s, x - 5 * dim, h - 21 * dim, size * (1 - .34 * dim), t, angle));
        }
        if (k > 0) protein(c, s, lerp(749, x, k), lerp(282, h, k), size * k, t, angle);
      }
    });
  }
  say(c, s < 0 ? tr("蓝色蛋白质", "Blue protein") : tr("橙色蛋白质", "Orange protein"), 480 + s * 188, 409,
    { size: 28, weight: 650, color: dark(s), alpha: during(t, named, p.blockOrange + .47, .29) });
}

function entrance(c: Pen, s: Side, closed: number, t: number, p: Plan) {
  const x = 480 + s * gate;
  c.save();
  c.translate(x, rail);
  c.scale(s, 1);
  const mouth = new Path2D();
  mouth.roundRect(-52, -23, 104, 46, 8);
  fill(c, mouth, mix(paintOf(s), C.paper, .66));
  line(c, mouth, dark(s), 2.6);
  dna(c, u => [-65 + u * 326, 8 * Math.sin(2 * Math.PI * u - .7)], { t, twist: 1, seq: "TCGACCGCGAACTTGAATCTGCCGTTATCAACAAGGCGATAT" });
  // An open path points away from the entrance, under the stretch it reads.
  const sign = "M0 25V46H158M143 34L158 46L143 58";
  line(c, sign, wash(C.ink, .23), 3.7);
  faded(c, 1 - closed, () => line(c, sign, paintOf(s), 5.5));
  faded(c, closed, () => {
    line(c, "M-16 32L16 60M16 32L-16 60", C.paper, 11);
    line(c, "M-16 32L16 60M16 32L-16 60", dark(s < 0 ? 1 : -1), 6.5);
  });
  // Each newly unblocked gene starts a fresh pass at its own entrance.
  const first = s < 0 ? p.blockOrange + .45 : p.manyOrange + .43;
  const next = s < 0 ? p.start + .66 : lerp(p.lead, p.off, .64);
  const start = t >= p.show ? p.clear : t >= p.start ? next : first;
  const tick = Math.max(0, t - start) / 2.55;
  const u = tick - Math.floor(tick);
  // No new pass on the blue gene when its entrance is about to be shut.
  const cut = s < 0 && t < p.show && t >= p.start && start + 2.55 * Math.floor(tick) > p.rise - .3;
  const copy = ease(u, .09, .75);
  if (!cut) faded(c, (1 - closed) * during(u, 0, 1, .16), () => {
    polymerase(c, copy * 184, 7 * Math.sin(copy * 3.6 + .56), 84, { t, copied: copy });
  });
  c.restore();
  say(c, s < 0 ? tr("造蓝色", "Make blue") : tr("造橙色", "Make orange"), x + s * 80, 408,
    { size: 27, weight: 660, color: dark(s), alpha: ease(t, p.blockOrange + .47, .35) });
}

function guard(c: Pen, s: Side, grip: number, t: number, p: Plan, tag: number) {
  if (grip <= .001) return;
  const x = 480 - s * gate, y = rail - 44;
  const fly = (k: number, old: number) => {
    const arc = Math.sin(k * Math.PI);
    protein(c, s, lerp(480 + s * 193, x, k), lerp(170, y, k) - 78 * arc,
      lerp(50, 111, k), t, .33 * arc * s, old);
  };
  if (s < 0 || t < p.take) {
    // A departing guard drifts away on its own side. It never reverses
    // across the incoming one or passes in front of the signal.
    const releasing = s < 0 ? (t >= p.manyOrange && t < p.start) || t >= p.lead : t >= p.start && t < p.rise;
    if (releasing) {
      const lift = 1 - grip;
      faded(c, grip, () => protein(c, s, x + s * 48 * lift, y - 105 * lift, 111 - 64 * lift, t, s * .63 * lift));
    } else faded(c, clamp(grip * 4), () => fly(grip, tag));
    return;
  }
  // Lift off to the left while the replacement is still above the site.
  const swaps = [p.take, p.guards, p.loop, lerp(p.loop, p.end, .55)];
  const change = swaps.reduce((sum, at, i) => sum + clamp((t - at) / Math.min(1.98, (swaps[i + 1] ?? p.end) - at)), 0);
  const phase = change % 1;
  const leave = ease(phase, .35, .3);
  faded(c, 1 - leave, () => protein(c, s, x - 113 * leave, y - 65 * leave, 111 * (1 - .43 * leave), t, -.54 * leave, change < 1 ? 1 : 0));
  const approach = ease(phase, 0, .94);
  faded(c, ease(phase, 0, .2), () => fly(approach, 0));
}

function switchView(c: Pen, t: number, p: Plan) {
  const replay = t >= p.show;
  const focus = replay ? through(t, [p.back, 0], [p.held, -1], [p.few, -1], [p.clear + 1, 1], [p.fresh + .55, 1], [p.take + .8, 0]) : 0;
  const enter = ease(t, p.inside - .32, 1.85);
  const scale = lerp(.72, 1, enter) + Math.abs(focus) * .095;
  camera(c, 480 + 66 * focus, 263, scale, () => {
    bacterium(c, 480, 265, 1100, { width: 511, t, cut: 1 - ease(t, p.two - .66), colour: mix(C.water, C.ok, .24) });
    if (t < p.two) return;
    const demo = through(t, [p.manyBlue, 0], [p.manyOrange, 0], [p.blockBlue, 1], [p.start, 1], [p.start + .82, 0]);
    const tick = replay
      ? through(t, [p.back, 210], [p.held, 210], [p.clear, 222], [p.fresh, 248], [p.take, 371], [p.guards, 540], [p.end, 600])
      : through(t, [p.start, 0], [p.rise, 120], [p.lead, 151], [p.off, 210], [p.day, 235]);
    const state = atTick(tick);
    const blue = lerp(state.blue, state.amber, demo), amber = lerp(state.amber, state.blue, demo);
    const labels = ease(t, p.manyBlue, .74);
    const blueGrip = t < p.start ? ease(t, p.blockOrange, .73) * (1 - ease(t, p.manyOrange, .43))
      : (1 - ease(make(blue), .08, .6)) * ease(t, p.start, .75);
    const amberGrip = t < p.start ? ease(t, p.blockBlue, .76)
      : Math.max(1 - ease(t, p.start, .66), ease(amber, .39, .5));
    for (const s of sides) {
      faded(c, labels, () => entrance(c, s, s < 0 ? amberGrip : blueGrip, t, p));
      pool(c, s, s < 0 ? blue : amber, state.old, t, p);
    }
    // Trace the last handover from the open end of the orange gene, up
    // to the pool and back across to the entrance that stays blocked.
    faded(c, during(t, p.loop, p.packing, .55), () => {
      const route = "M857 314C916 290 916 165 841 145M852 165L841 145L866 135";
      const back = "M552 155Q430 93 378 192M372 169L378 192L401 183";
      drawn(c, route, 270, ease(t, p.loop, .9), dark(1), 4.3);
      drawn(c, back, 275, ease(t, p.loop + 1.65, 1.14), dark(1), 4.3);
    });
    guard(c, -1, blueGrip, t, p, 0);
    guard(c, 1, amberGrip, t, p, replay ? 1 : 0);
    for (const [at, side] of [[p.clear, 1]] as const) {
      faded(c, during(t, at, at + 2.3), () => ring(c, 480 + gate * side, rail - (side > 0 ? 0 : 35), 82, side > 0 ? 43 : 69, ease(t, at), C.ink));
    }
    faded(c, during(t, p.signal, p.off + .44, .47), () => {
      say(c, tr("信号", "Signal"), 485, 87, { size: 31, weight: 680 });
      const stroke = "M483 115Q495 147 550 151M530 133L550 151L527 163";
      drawn(c, stroke, 185, ease(t, p.signal + .1, .67), dark(1), 6.5);
    });
    faded(c, during(t, p.back, p.fresh), () => {
      protein(c, 1, 401, 100, 37, t, 0, 1);
      say(c, tr("最早那批", "First batch"), 437, 100, { size: 24, weight: 640, align: "left" });
    });
  });
  say(c, tr("2000 年", "2000"), 480, 48, { size: 35, weight: 660, alpha: 1 - ease(t, p.inside - .53) });
}

function clock(c: Pen, elapsed: number) {
  c.save();
  c.translate(402, 72);
  dot(c, 0, 0, 45, C.paper);
  line(c, oval(0, 0, 45), C.inkSoft, 2.8);
  for (let i = 0; i < 12; i++) {
    c.rotate(Math.PI / 6);
    line(c, i % 3 === 2 ? "M0 -34V-40" : "M0 -37V-40", C.inkSoft, 2.4);
  }
  c.rotate(3.88 * Math.PI * elapsed);
  line(c, "M0 -29V6", C.ink, 4);
  dot(c, 0, 0, 4.7, C.ink);
  c.restore();
  say(c, tr("快一天", "Nearly a day"), 468, 74, { size: 28, weight: 650, align: "left" });
}

type Rod = [x: number, y: number, length: number, width: number, angle: number];

// A daughter begins exactly at one pole of the pinching cell, then the
// colony makes room for the next division. Only a sample fits in view.
function place(generation: number, i: number): Rod {
  const s = i % 2 ? 1 : -1;
  if (!generation) return [480, 269, 513, 211, 0];
  if (generation === 1) return [480 + s * 199, 269, 246, 114, .51];
  if (generation === 2) return [480 + (i < 2 ? -204 : 204), 269 + s * 70, 231, 108, .045 * s];
  const col = i % 2 + 2 * (i >> 2), row = (i >> 1) % 2;
  return [480 + (col - 1.5) * 204 + (row ? -15 : 15), 269 + (row - .5) * 139 + Math.sin(i * 3.4) * 9, 189, 97, .35 * Math.sin(51 * i)];
}

function colony(c: Pen, t: number, p: Plan) {
  const time = clamp((t - p.day) / (p.ask - p.day));
  const splitting = clamp((t - p.divide) / (p.gone - p.divide)) * 3;
  const stage = Math.floor(splitting), u = splitting - stage;
  const closing = ease(t, p.day - .46, 1.71), start = ease(t, p.day + .17, .5);
  const revealed = ease(t, p.show, .64);
  c.save();
  const closer = 1 + .2 * ease(t, p.ask - 1, 1.81) + .4 * ease(t, p.show, 1.82);
  c.translate(480, 269 + 29 * (1 - revealed) * ease(t, p.ask - 1, 1.81));
  c.scale(closer, closer);
  c.translate(-480, -269);
  for (let i = 0; i < (1 << stage); i++) {
    const [x, y, length, width, angle] = place(stage, i);
    const draw = (x: number, y: number, size: number, w: number, angle: number, pinch: number) => {
      c.save();
      c.translate(x, y + Math.sin(1.2 * t + i) * 3);
      c.rotate(angle);
      bacterium(c, 0, 0, size, { width: w, pinch, cut: 0, colour: mix(C.dead, orange, revealed), t: t + i });
      faded(c, revealed, () => {
        for (const s of sides) protein(c, 1, s * 41, s * 4, 37, t, .3 * s);
        protein(c, 1, 0, -6, 42, t, -.17);
      });
      c.restore();
    };
    const shrink = stage === 0 ? 1 - .2 * ease(u, .08, .45) : 1;
    const l = lerp(1100, length, closing) * shrink, w = lerp(511, width, closing) * shrink;
    if (u <= .61) draw(x, y, l, w, angle, ease(u, 0, .61));
    else for (const s of sides) {
      const k = ease(u, .61, .39);
      const [tx, ty, len, h, a] = place(stage + 1, i * 2 + (s > 0 ? 1 : 0));
      draw(lerp(x + s * .41 * l * Math.cos(angle), tx, k), lerp(y + s * .41 * l * Math.sin(angle), ty, k),
        lerp(l * .72, len, k), lerp(w * .88, h, k), lerp(angle, a, k), 0);
    }
  }
  c.restore();
  faded(c, start * (1 - revealed), () => clock(c, time));
  // Track only the molecules present at release. Nothing inside the grey
  // rods tells us yet what the descendants have made in the meantime.
  const vanish = through(t, [p.first + .45, 210], [p.gone, 283], [p.ask - .2, 550]);
  const remaining = atTick(vanish).old;
  faded(c, during(t, p.first, p.ask, .34), () => {
    say(c, tr("最早那批", "First batch"), 350, 443, { size: 23, weight: 640, align: "right" });
    for (let i = 0; i < 6; i++) {
      const k = clamp(remaining * 6 - i);
      if (k) protein(c, 1, 391 + i * 52, 443, k * 40, t, .16 * Math.sin(i), k);
    }
  });
}

/** Press and release, test the bacterial switch, then return to human cells. */
export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  if (t < p.year) return opening(c, t, m);
  c.drawImage(ground("water"), 0, 0, 960, 540);
  if (t >= p.packing) return packing(c, t, m);
  const enter = ease(t, p.year, .48);
  faded(c, 1 - enter, () => opening(c, t, m));
  const question = during(t, p.day - .31, p.back + .17, .6);
  faded(c, enter * (1 - question), () => switchView(c, t, p));
  faded(c, question, () => colony(c, t, p));
}
