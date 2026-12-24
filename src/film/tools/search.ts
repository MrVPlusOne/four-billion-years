// The twentieth search visits the same spot twice in a row, then takes
// longer than any of its neighbours. Follow that pair through the pullback.
import { tr } from "../../i18n";
import { sampleSearches, SEARCHES, SITES, TARGET } from "../../sims/crispr-model";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { seeded } from "../../sims/random";
import { bacterium } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, camera, clamp, drawn, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import { dna } from "../molecules";
import type { Point } from "../molecules-art";
import { cutter } from "./cas9";
import { watch } from "../origami/poses-art";

const { sin, cos, PI } = Math;
const blue = mix(C.membrane, C.ink, .35), green = mix(C.ok, C.ink, .35);
const paths = sampleSearches(seeded(2020)).random;
const [last, penultimate] = paths.map(path => path.length).sort((a, b) => b - a);
const foundByThirty = paths.filter(path => path.length <= SITES).length;
const focus = paths.findIndex(path => path.length === last);
const pullTime = .71;

function plan(m: Moments) {
  const s = (zh: string, en: string) => m("search", zh, en);
  const finish = s("一百五十七步", "a hundred and fifty-seven");
  const real = s("真的细菌", "measured it in real bacteria");
  return {
    start: m("search"), wander: s("全靠瞎碰", "It just blunders"),
    model: s("在电脑里", "Let's try it"), sites: s("三十个地方", "thirty places"),
    target: s("只有一个", "only one"), land: s("它每次", "Each time"),
    repeat: s("去过的", "it can't remember"), ask: s("三十步，走得到吗", "Will thirty steps"),
    batch: s("放六十四把", "Let's set sixty-four"), thirty: s("走完三十步", "After thirty steps"),
    left: s("还有二十一把", "twenty-one of them"), slow: s("最慢的一把", "The slowest"),
    finish, real, pair: s("一把剪刀", "a single pair"),
    hours: s("六个小时", "six hours"), cell: s("可一个细胞里", "But then"),
    many: s("放得下许多把", "has room for a great many"),
  };
}
type Plan = ReturnType<typeof plan>;

// Ten places to a fold. The parameter leaves three pitches for each hairpin.
function thread(s: number): Point {
  if (s <= 9) return [120 + 80 * s, 98 - 18 * sin(2 * PI * s / 9)];
  if (s < 12) {
    const a = (s - 9) * PI / 3;
    return [840 + 77 * sin(a), 183 - 85 * cos(a)];
  }
  if (s <= 21) return [840 - 80 * (s - 12), 268 + 17 * sin(2 * PI * (s - 12) / 9)];
  if (s < 24) {
    const a = (s - 21) * PI / 3;
    return [120 - 76 * sin(a), 337 - 69 * cos(a)];
  }
  return [120 + 80 * (s - 24), 406 - 17 * sin(2 * PI * (s - 24) / 9)];
}
const sites = Array.from({ length: SITES }, (_, i) => thread(i + 2 * Math.floor(i / 10)));
const [first, second] = paths[focus];
const grid = (i: number): Point => [103 + 63 * (i % 8), 98 + 49 * Math.floor(i / 8)];

function spot(c: Pen, i: number, k: number, target: number, visits: number, touch: number) {
  const [x, y] = sites[i];
  faded(c, k, () => {
    const ink = visits ? blue : C.inkSoft;
    const r = 21 + 6 * touch;
    dot(c, x, y, r, visits ? blue : C.paper);
    line(c, oval(x, y, r), ink, visits ? 3 : 1.8);
    if (visits) say(c, String(visits), x, y - 1, { size: 30, color: C.card, weight: 730, halo: false });
    if (i !== TARGET) return;
    faded(c, target, () => {
      dot(c, x, y, 29, C.paper);
      line(c, oval(x, y, 29), green, 3);
      line(c, oval(x, y, 20), green, 3.4);
      dot(c, x, y, 9, green);
      say(c, tr("目标", "Target"), x, y + 51, { size: 23, weight: 680, color: green });
    });
  });
}

function single(c: Pen, t: number, p: Plan, pull: number) {
  const age = t - p.start;
  const wide = ease(t, p.model, p.sites - p.model + .34);
  const appear = ease(t, p.sites, .8), target = ease(t, p.target);
  const a = p.land + .33 * (p.repeat - p.land), b = p.repeat - .12;
  const d = lerp(p.repeat, p.ask, .54);
  const hop = (start: number, end: number) => ease(t, start, end - start);
  const fly = hop(p.land, a), cross = hop(a + .2, b), back = hop(p.repeat, d);
  const lift = sin(cross * PI) + sin(back * PI);
  const [x0, y0] = sites[first], [x1, y1] = sites[second];
  const [gx, gy] = grid(focus);
  camera(c, 480, lerp(228, 270, wide), lerp(3.45, 1, wide), () => {
    // Face the middle run towards the reader while the letters are still large.
    dna(c, u => thread(35 - 37 * u), {
      seq: "ATCGAAGTCGCTAGCT".repeat(23), twist: 1, t: age, alpha: 1 - .24 * appear,
    });
    sites.forEach((_, i) => {
      const times = [a, b, d].filter((at, j) => paths[focus][j] === i && t >= at);
      const touch = times.length ? 1 - ease(t, times[times.length - 1], .55) : 0;
      spot(c, i, ease(t, p.sites + i * .018, .42), target, times.length, touch);
    });
    say(c, tr("30 个地方", "30 places"), 271, 327, { alpha: appear, size: 33, weight: 650, halo: false });
    faded(c, pull, () => c.drawImage(ground(), 0, 0, 960, 540));

    // Let the lower lobe brush the helix. In the model the upper lobe
    // rests against each circle, leaving its running count in plain view.
    const drift = sin(age * 2.2), wander = ease(t, p.wander, .8);
    const x = lerp(500 - 54 * wander + 13 * drift - 56 * wide, lerp(x0, x1, cross) + 61 * sin(PI * back), fly);
    const away = lerp(207 + 9 * sin(2.5 * age) + 3 * wander, 174 + 9 * drift, wide);
    const y = lerp(away, lerp(y0, y1, cross) + 54 + 29 * lift, fly);
    c.save();
    c.translate(lerp(x, gx + 2, pull), lerp(y, gy, pull));
    c.rotate((.14 * drift * (1 - fly) - .22 * lift + .03 * sin(4 * age)) * (1 - pull));
    cutter(c, 0, 0, lerp(lerp(92, 80, wide), 26, pull), { open: .72 + .28 * lift });
    c.restore();
  });
}

function seal() {
  return cached("found", () => plate(48, 48, c => {
    const rim = oval(24, 24, 21);
    fill(c, rim, mix(C.ok, C.paper, .8));
    c.save();
    c.clip(rim);
    bloom(c, 36, 40, 40, 26, C.ok, .35, 17);
    grain(c, rim, .35);
    c.restore();
    line(c, rim, mix(C.ok, C.paper, .34), 1.55);
  }));
}

// At this speed follow the results, not every hop. An open circle holds
// one wandering Cas9 until its search lands on the double ring.
function search(c: Pen, i: number, elapsed: number, age: number) {
  const [x, y] = grid(i);
  const done = ease(age, 0, .41);
  faded(c, 1 - done, () => {
    faded(c, i === focus ? ease(elapsed, pullTime, .32) : 1, () => {
      dot(c, x, y, 23, mix(C.water, C.membrane, .17));
      line(c, oval(x, y, 23), blue, 2.3);
    });
    const u = (elapsed - pullTime) * (2.6 + .84 * sin(5 * i)) + (i - focus) * 17;
    c.translate(x + 2.6 * sin(u), y + 2.9 * sin(.72 * u));
    c.rotate(.36 * sin(1.3 * u));
    cutter(c, 0, -3, 32);
  });
  faded(c, done, () => {
    c.drawImage(seal(), x - 24, y - 24, 48, 48);
    drawn(c, `M${x - 11} ${y}l8 9q6-10 15-19`, 38, done, green, 5.6);
  });
}

function searches(c: Pen, t: number, p: Plan) {
  // Hold at thirty. Play the next stretch fast, then slow down when only
  // one is left. The counter and the ticks share the same clock.
  const start = p.batch + .48;
  const restart = p.slow + .08;
  const alone = lerp(restart, p.finish, .44);
  const stepAt = (n: number) => {
    if (n <= SITES) return lerp(start, p.thirty, n / SITES);
    if (n <= penultimate) return lerp(restart, alone, (n - SITES) / (penultimate - SITES));
    return lerp(alone, p.finish, (n - penultimate) / (last - penultimate));
  };
  let steps = 0;
  while (steps < last && t >= stepAt(steps + 1)) steps++;
  const singleOut = ease(t, alone, .39), elapsed = t - p.batch;
  paths.forEach((path, i) => {
    const distance = Math.hypot(i % 8 - focus % 8, Math.floor(i / 8) - Math.floor(focus / 8));
    const show = i === focus ? Number(elapsed >= pullTime)
      : ease(elapsed, .23 + .041 * distance, .35) * (1 - .66 * singleOut);
    faded(c, show, () => search(c, i, elapsed, t - stepAt(path.length)));
  });
  ring(c, ...grid(focus), 29, 26, singleOut, blue);

  const run = ease(t, start, .38), counts = ease(t, p.left, .36);
  const resume = ease(t, p.slow, .24), rush = ease(t, p.slow + .13, .46);
  const x = 751;
  const number = (n: number, label: string, y: number, size: number, color = C.ink) => {
    say(c, String(n), x, y, { size, color, weight: 730, halo: false });
    say(c, label, x, y + .5 * size + 14, { size: 26, weight: 590, color, halo: false });
  };
  say(c, tr("同样找一遍，试 64 次", "The same search, 64 times"), 360, 44, {
    size: 32, weight: 680, alpha: ease(t, p.batch + .19, .44),
  });
  faded(c, run * (1 - ease(t, p.real, .36)), () => {
    number(steps, tr("步", steps === 1 ? "step" : "steps"), 122 + 124 * rush, 74);
    faded(c, counts * (1 - resume), () => {
      number(foundByThirty, tr("已找到", "found it"), 253, 54, green);
      number(SEARCHES - foundByThirty, tr("还在找", "still looking"), 384, 65, blue);
    });
    say(c, tr("最慢的一把", "Slowest pair"), x, 168, { size: 26, alpha: ease(rush, .48, .52), weight: 610 });
  });
}

const company = [
  [-299, 20], [-218, -67], [-190, 71], [-143, -9], [-89, -87], [-91, 78],
  [-49, -12], [-4, 87], [4, -82], [33, 12], [98, 85], [164, 15],
  [198, -79], [209, 85], [246, -3], [315, 62], [305, -62], [-309, -66],
];

function inCell(c: Pen, t: number, p: Plan) {
  const age = t - p.real, one = ease(t, p.pair, .55);
  const widen = p.cell;
  const more = ease(t, widen, 1.58);
  const stop = clamp((t - p.pair) / (p.hours - p.pair + .4));
  for (const [x, y, size, angle] of [[68, 23, 360, -.7], [570, -46, 245, .45], [358, 601, 460, -.24]]) {
    bacterium(c, x + 14 * sin(t * .5 + angle), y + 11 * cos(t * .4 + y), size,
      { angle, cut: .53, alpha: .16, t });
  }
  c.save();
  c.translate(318 + 162 * more, 268 + 6 * sin(age));
  c.rotate(-.34 + .17 * more + .019 * sin(age));
  const scale = lerp(.71, 1, more);
  c.scale(scale, scale);
  bacterium(c, 0, 0, 838, { width: 358, t, cut: .57 });
  faded(c, one, () => {
    const x = through(stop, [0, -220], [.29, -100], [.48, -141], [.85, 89], [1, 103]);
    const y = through(stop, [0, 42], [.31, -68], [.52, 57], [.81, -2], [1, -48]);
    cutter(c, x + 20 * sin(3 * age) * (1 - stop), y, 125 - 53 * more);
  });
  company.forEach(([x, y], i) => {
    const u = t * 1.65 + 7.6 * i;
    faded(c, ease(t, p.many + (i * 7 % 19) * .027, .59), () => {
      c.translate(x + 5 * sin(u), y + 4 * cos(1.25 * u));
      c.rotate(i * 5 + .39 * sin(.7 * u));
      cutter(c, 4, 0, 61 + 8 * sin(i));
    });
  });
  c.restore();
  faded(c, 1 - ease(t, widen, .49), () => {
    say(c, tr("真的细菌里量的", "Measured in real bacteria"), 736, 51, { size: 26, weight: 660, color: blue });
    c.translate(0, 29);
    const sweep = PI * stop;
    watch(c, 777, 210, .84, .5 * stop);
    const hours = new Path2D();
    hours.moveTo(777, 210);
    hours.arc(777, 210, 106, -PI / 2, sweep - PI / 2);
    fill(c, hours, wash(C.membrane, .16));
    faded(c, ease(t, p.hours, .41), () => {
      say(c, tr("平均约", "On average"), 777, 377, { size: 24, weight: 610 });
      say(c, tr("6 小时", "≈ 6 hours"), 777, 428, { size: 49, weight: 740, color: blue });
    });
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const change = ease(t, p.real, .78), pull = ease(t, p.batch, pullTime);
  if (change < 1) {
    c.drawImage(ground(pull < 1 ? "water" : "paper"), 0, 0, 960, 540);
    if (pull < 1) single(c, t, p, pull);
    if (pull > 0) searches(c, t, p);
    say(c, tr("小模型", "Small model"), 811, 44, { size: 24, weight: 630, color: blue, alpha: ease(t, p.model) });
  }
  faded(c, change, () => c.drawImage(ground("water"), 0, 0, 960, 540));
  faded(c, ease(t, p.real + .31, .62), () => inCell(c, t, p));
}
