// One way for each speed, then one way for both memories.
import { tr } from "../../i18n";
import { dot, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, clamp, during, ease, faded, ground, lerp, mix, say, through } from "../kit";
import { brass, chamber, engine, gas, gate, imp, lamp, port, straw } from "./demon-art";
import { account, slate } from "./demon-erase";

function moments(m: Moments) {
  const d = (zh: string, en: string) => m("demon", zh, en);
  const e = (zh: string, en: string) => m("erase", zh, en);
  return {
    start: m("demon"),
    think: d("想事情", "Does thinking"),
    ago: d("一百多年前", "More than a hundred years"),
    maxwell: d("麦克斯韦", "James Clerk Maxwell"), little: d("想出来一个小妖精", "dreamed up a little demon"),
    door: d("它守着一扇门", "It guards a door"),
    fast: d("只让快的分子", "It lets fast molecules"),
    slow: d("慢的分子", "and slow ones"),
    hot: d("右边越来越热", "the right side gets hotter"),
    cold: d("左边越来越凉", "the left side gets colder"),
    difference: d("有了温差", "with that difference"),
    power: d("就能发电", "you can make electricity"),
    looked: d("只是看了一眼", "It only looked"),
    free: d("这样一来", "So couldn't you"),
    no: e("不行", "You couldn't"),
    each: e("它看了一眼", "Every time the demon looks"),
    record: e("总得记一下", "it has to make a note"),
    one: e("这个快", "This one's fast"),
    zero: e("那个慢", "That one's slow"),
    full: e("记满了", "When there's no more room"),
    wipe: e("就得擦掉", "it has to wipe"),
    next: e("才好记下一个", "before it can write"),
    blank: e("擦成一片空白", "And wiping it blank"),
    heat: e("都得往外放出", "gives off a little heat"),
    sum: e("算下来", "When you add it all up"),
    gain: e("赚到的", "it costs at least"),
    cost: e("也得全赔进去", "as much as the demon gained"),
    warm: e("周围越热", "The hotter it is"),
    more: e("花得越多", "the more it costs"),
    cool: e("周围越冷", "The colder it is"),
    less: e("花得越少", "the less"),
    end: m("dyson"),
  };
}
export type Times = ReturnType<typeof moments>;

export function paint(c: Pen, t: number, m: Moments) {
  const w = moments(m);
  c.lineJoin = c.lineCap = "round";
  c.drawImage(ground("night"), 0, 0, 960, 540);
  faded(c, 1 - ease(t, w.each, .65), () => device(c, t, w));
  faded(c, during(t, w.each, w.sum + .81, .67), () => slate(c, t, w));
  if (t > w.sum) account(c, t, w);
  say(c, tr("小模型", "Small model"), 903, 36,
    { size: 22, align: "right", color: C.paper, halo: false, alpha: during(t, w.door, w.end, .5) });
}

function device(c: Pen, t: number, w: Times) {
  const wide = ease(t, w.door, 1.07);
  const room = ease(t, w.difference, .87);
  // Allow the gate to close fully between successive passages.
  const first = lerp(w.fast, w.slow, .46), second = lerp(w.slow, w.hot, .39);
  const third = Math.max(second + 1.09, w.hot - .2);
  const gap = Math.max(1.1, (w.power - third - .12) / 3);
  const crossings = [first, second, third, third + gap, third + 2 * gap, third + 3 * gap];
  // The bulb, current and wheel run on the remaining temperature
  // difference. Integrate its cosine falloff so the wheel never reverses.
  const duration = 1.18;
  const u = clamp((t - w.no) / duration);
  const spent = .5 - .5 * Math.cos(Math.PI * u);
  const run = clamp(t - w.power, 0, w.no - w.power)
    + .5 * duration * (u + Math.sin(Math.PI * u) / Math.PI);
  const scale = 1 - .26 * room;
  const cx = 480 - 128 * room, cy = 100 + 20 * room;
  // The lenses follow each molecule to the opposite side, ready to
  // pick up the next one coming back the other way.
  const gaze = through(t, [w.think, 0], [w.ago, .5], [w.little, 0], [w.door, -.1], [w.fast, -.92],
    ...crossings.flatMap((at, i): [number, number][] => {
      const side = i % 2 ? -1 : 1;
      return [[at - .45, -.92 * side], [at + .45, .92 * side]];
    }),
    [w.looked, .94], [w.looked + .54, -.86], [w.free, .76], [w.no, .76], [w.no + .68, 0]);
  const tilt = .13 * gaze + .024 * Math.sin(t * 2.7) + .15 * during(t, w.no, w.each, 1);
  const blink = Math.max(...[w.door - .56, w.looked + .2, w.no + .5].map(a => during(t, a, a + .35, .17)));
  faded(c, wide, () => {
    c.save(); c.translate(cx, cy); c.scale(scale, scale); c.translate(-480, -100);
    const hot = ease(t, w.hot, 1.27), cold = ease(t, w.cold, 1.27);
    chamber(c, hot * (1 - spent), cold * (1 - spent));
    sorting(c, t, w, crossings, spent);
    power(c, t, w, run, 1 - spent);
    const key = (side: number, text: string, k: number, at: number) => {
      const x = 480 + side * 247, ink = mix(side > 0 ? C.selfish : C.membrane, C.card, .57);
      faded(c, ease(t, at, .5) * (1 - spent), () => {
        if (k < 1) {
          const d = side * 46;
          faded(c, 1 - k, () => line(c, `M${x - d} 123h${2 * d}l${-side * 12} -8m0 16l${side * 12} -8`, ink, 3.6));
        }
        say(c, text, x, 94, { size: 34, color: C.paper, weight: 600, halo: false, alpha: 1 - ease(k, 0, .48) });
        say(c, side > 0 ? tr("热", "Hot") : tr("冷", "Cold"), x, 96, { size: 39, color: ink, weight: 700, halo: false, alpha: ease(k, .45, .55) });
      });
    };
    key(1, tr("快", "Fast"), hot, w.fast + .45);
    key(-1, tr("慢", "Slow"), cold, w.slow + .36);
    c.restore();
  });
  const out = ease(t, w.ago - .32, w.maxwell - w.ago + .45);
  const size = lerp(lerp(11, 2.65, out), scale, wide);
  const x = lerp(480 + 274 * (1 - out), cx, wide);
  const y = lerp(231, cy, wide);
  imp(c, x, y, size, gaze, tilt, blink);
  say(c, tr("麦克斯韦妖", "Maxwell’s demon"), 480, 448,
    { size: 40, color: straw, halo: false, weight: 600, alpha: during(t, w.maxwell, w.door + .28, .35) });
  faded(c, 1 - ease(t, w.start, 2), () => c.drawImage(ground("night"), 0, 0, 960, 540));
}

// Specular reflections in an interval. Each flight is timed from its passage
// through the slot, so the fast and slow examples still pass on their cues.
function bounce(v: number, lo: number, hi: number) {
  const steps = (v - lo) / (hi - lo), n = Math.floor(steps);
  const dir = n % 2 ? -1 : 1;
  return { pos: (dir === 1 ? lo : hi) + dir * (steps - n) * (hi - lo), dir };
}

// Velocity components and initial offsets. Keep the two examples clear of
// other molecules as they approach the shutter, in both languages.
const flights = [
  [186, -24], [102, -14], [174, -74, 0, 1], [86, -28, 0, 8], [175, -65, 0, 7], [90, -38, 0, 5],
  [170, 45, 218, 231], [71, -40, 273, 80], [147, 49, 638, 314],
  [78, -34, 80, 140], [164, -138, 122, 340], [81, 45, 354, 194],
];

function sorting(c: Pen, t: number, w: Times, crossings: number[], spent: number) {
  const open = Math.max(...crossings.map((at, i) => {
    const half = .23 + 31 / flights[i][0];
    return during(t, at - half, at + half, .24);
  }));
  gate(c, open);
  const study = during(t, w.fast - .18, w.hot - .2, .55);
  const focus = crossings.map((at, i) => during(t, Math.max(i % 2 ? w.slow : w.fast, at - (i < 2 ? 1.03 : .62)), at + .55, .26));
  c.save(); c.beginPath(); c.roundRect(80, 169, 800, 272, 30); c.clip();
  // Half on each side already belong there. All others pass through the
  // door once, with a transverse velocity small enough to clear its lips.
  for (let i = flights.length - 1; i >= 0; i--) {
    const fast = !(i % 2), side = fast ? 1 : -1;
    const [vx, vy, phase, offset = 0] = flights[i];
    const dt = t - (crossings[i] ?? w.fast), range = vx * Math.abs(dt);
    const movingAcross = i < crossings.length;
    const travel = movingAcross ? range : phase + dt * vx;
    const dx = movingAcross && range < 37 ? { pos: range, dir: 1 } : bounce(travel, 37, 378);
    const dy = bounce(dt * vy + offset, -115, 115);
    const x = 480 + side * (movingAcross && dt < 0 ? -1 : 1) * dx.pos;
    const y = port + dy.pos;
    const k = focus[i] ?? 0;
    faded(c, 1 - study * .7 * (1 - k), () => {
      faded(c, k, () => {
        dot(c, x, y, 24, C.paper);
        const ring = new Path2D();
        ring.arc(x, y, 24, 0, Math.PI * 2);
        line(c, ring, C.ink, 2);
      });
      if (!movingAcross || range > 100) {
        c.beginPath(); c.rect(x > 480 ? 496 : 80, 169, 384, 272); c.clip();
      }
      const angle = Math.atan2(vy * dy.dir, side * vx * dx.dir);
      gas(c, x, y, fast, angle, 14 + 7 * k, spent);
    });
  }
  c.restore();
}

function power(c: Pen, t: number, w: Times, run: number, difference: number) {
  const mounted = ease(t, w.difference + .67, .45);
  const lit = ease(t, w.power + .16, .61) * difference;
  faded(c, mounted, () => {
    const wire = "M1037 378V292";
    const back = "M1069 378V292";
    const cold = "M231 454V510H956V424";
    const hot = "M892 338H1149V424";
    for (const [i, d] of [cold, hot].entries()) {
      line(c, d, C.ink, 17); line(c, d, i ? C.selfish : C.membrane, 11);
    }
    for (const d of [wire, back]) {
      line(c, d, C.ink, 12); line(c, d, brass, 7);
    }
    faded(c, lit, () => {
      c.save(); c.setLineDash([14, 30]); c.lineDashOffset = -115 * run;
      line(c, wire, straw, 5); line(c, back, straw, 5); c.restore();
    });
    c.save(); c.translate(573, 77);
    engine(c, run * 1.25);
    c.restore();
    lamp(c, 1053, 147, 1.29, lit, t);
  });
}
