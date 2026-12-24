// The same nudge in three different places on the way down.
import { tr } from "../../i18n";
import { DEMO, END, PUSH, SPACING, trace } from "../../sims/fate-valleys-model";
import { line, type Pen } from "../../sims/illustration";
import { arrow } from "../../sims/lib";
import type { Moments } from "../film";
import { C, clamp, ease, faded, lerp, wash } from "../kit";
import { ball, name } from "./mountain-art";
import { landscape, track } from "./mountain-land";
import { section, width } from "./timing-land";
import { underneath } from "./timing-net";
import { window } from "./timing-window";

// The article's slider. Choose the last failing early push while the
// valleys are merged, then the demonstration and the first late failure.
function run(at: number) {
  return { at, path: trace(at) };
}
const early = run(11 * SPACING), right = run(DEMO), late = run(34 * SPACING);

function plan(m: Moments) {
  const b = (zh: string, en: string) => m("timing", zh, en);
  return {
    start: m("timing"), moment: b("就看那么一下", "a single moment"),
    pair: b("这两颗小球", "Here are two balls"), roll: b("都在往下滚", "rolling down"),
    fork: b("路就要分岔了", "the valley is about to fork"),
    first: b("第一颗", "Give the first"), push: b("往右推一下", "a push to the right"),
    wobble: b("它晃了晃", "It wobbles"), back: b("又滚了回来", "rolls back"), left: b("去了左边", "on the left"),
    second: b("第二颗", "Give the second"), wait: b("只是晚一点推", "only later"),
    now: b("正好推在分岔口上", "right at the fork"), right: b("它去了右边", "It goes right"),
    later: b("可要是再晚一点", "But wait a little longer"), ridge: b("山脊已经升起来了", "the ridge has already risen"),
    last: b("同样推一把", "The same push"), fail: b("就翻不过去了", "won't get it over"),
    embryo: m("window"),
  };
}
type Plan = ReturnType<typeof plan>;

// Time runs evenly during a pulse. Its raised cosine already eases the force.
function clock(t: number, ...points: [number, number][]) {
  for (let i = 1; i < points.length; i++) {
    const [a, x] = points[i - 1], [b, y] = points[i];
    if (t < b) return lerp(x, y, clamp((t - a) / (b - a)));
  }
  return points[points.length - 1][1];
}

const pulse = .84;

function replay(t: number, p: Plan, run: typeof early) {
  const earlyStart = lerp(p.push, p.wobble, .36);
  const { at } = run;
  if (run === early) {
    const start = earlyStart, end = start + pulse;
    const tick = clock(t, [p.first, 225], [start, at], [end, at + PUSH],
      [lerp(end, p.back, .42), 719], [p.back + .06, 800],
      [lerp(p.back, p.left, .39), 995], [p.left + .42, END]);
    return { start, tick, label: tr("早", "early"), spoken: p.push };
  }
  if (run === right) {
    const start = lerp(p.wait, p.now, .47), end = start + pulse;
    const crest = Math.max(end + .74, p.right + .13);
    // Most of the rise comes in the final eighty ticks. Linger there
    // even in the shorter English sentence.
    const tick = clock(t, [p.first, 225], [earlyStart, early.at], [p.second, early.at],
      [p.wait, 470], [start, at], [end, at + PUSH], [lerp(end, crest, .31), 725],
      [crest, 800], [crest + .72, 972], [crest + 1.42, END]);
    return { start, tick, label: tr("正好", "just right"), spoken: p.now };
  }
  const start = p.last, end = start + pulse;
  const tick = clock(t, [p.later, 440], [p.ridge, 612], [lerp(p.ridge, start, .31), 729],
    [start - .32, 800], [start, at], [end, at + PUSH],
    [Math.max(end + .24, p.fail), 1090], [Math.max(end + .88, p.embryo - 1.5), END]);
  return { start, tick, label: tr("晚", "too late"), spoken: p.later };
}

function trial(c: Pen, t: number, p: Plan, run: typeof early) {
  const { path } = run, { start, tick, label, spoken } = replay(t, p, run);
  // Stay on the shared approach until the fork, then look across the slope.
  const turn = lerp(p.fork, p.first, .56);
  const down = ease(t, turn, p.first + .46 - turn);
  const u = .24 * clamp((t - p.roll) / (p.first - p.roll));
  const [gx, gy] = track("skin", u);
  const x = lerp(gx - 480, width * lerp(path[Math.floor(tick)], path[Math.ceil(tick)], tick % 1), down);
  const radius = lerp(30, 38, down);
  let y = gy - radius;
  faded(c, down, () => { y = section(c, tick, x, radius); });
  const cy = lerp(gy - radius, y, down);
  ball(c, x, cy, radius, -u * 8 + (x - gx + 480) / radius, t);
  const push = ease(t, start - .18, .38) * (1 - ease(t, start + pulse - .1, .42));
  faded(c, push, () => {
    const tip = x - radius - 6;
    arrow(c, tip - 62, cy, tip, cy, C.paper, 10);
    arrow(c, tip - 62, cy, tip, cy, C.ink, 6);
  });
  const show = run === late ? ease(t, spoken + .32, .36) : ease(t, spoken, .44);
  name(c, label, 0, 57, run === early ? show * (1 - ease(t, p.later, .32)) : show, 30);
}

function compare(c: Pen, t: number, p: Plan) {
  const open = ease(t, p.moment - .86, p.pair - p.moment + 1.13);
  const repeat = ease(t, p.later, .68);
  for (const s of [-1, 1]) {
    c.save();
    c.beginPath(); c.rect(s < 0 ? 0 : 480, 0, 480, 540); c.clip();
    c.translate(480 + 240 * open * s, 0);
    c.translate(-480, 0); landscape(c, t); c.translate(480, 0);
    faded(c, ease(t, p.pair, .62), () => {
      if (s > 0) trial(c, t, p, right);
      else {
        faded(c, 1 - repeat, () => trial(c, t, p, early));
        faded(c, repeat, () => trial(c, t, p, late));
      }
    });
    c.restore();
  }
  line(c, "M480 0V540", wash(C.paper, open), 5);
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  if (t < p.start + 1.65) return underneath(c, t, m);
  const water = ease(t, p.embryo, .63);
  if (water < 1) compare(c, t, p);
  faded(c, water, () => window(c, t, m));
}
