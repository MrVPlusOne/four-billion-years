// The Galton figure's 2 fair draws per gene and 20-row limit. Here we
// keep even the outlying bins until we move in on the middle.
import { tr } from "../../i18n";
import { bloom, disc, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { seeded } from "../../sims/random";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, during, ease, faded, lerp, mix, say, wash } from "../kit";
import { blue, brass, brown, wood } from "./dice-art";

const sill = 485, base = 424, peak = 129;
const wall = mix(blue, C.machine, .52);
function draws(n: number, size: number) {
  const random = seeded(1847), counts = Array<number>(n + 1).fill(0);
  const rows = Math.min(n, 20), per = n / rows;
  const runs = Array.from({ length: size }, () => {
    const path = [0];
    let right = 0;
    for (let i = 1; i <= n; i++) {
      if (random() < .5) right++;
      if (i % per === 0) path.push(2 * right - i);
    }
    return { path, right, num: ++counts[right] };
  });
  return { n, rows, runs, maximum: Math.max(...counts) };
}

const two = draws(2, 24), ten = draws(10, 128), hundred = draws(100, 1000);
const central = hundred.runs.filter(r => r.right === 50);
const allRight = Array.from({ length: 21 }, (_, i) => i * 5);

function backing() {
  return cached("cabinet", () => plate(W, H, c => {
    const field = new Path2D("M0 0H960V540H0Z");
    fill(c, field, mix(C.paper, C.water, .41));
    bloom(c, 480, 191, 273, 206, C.membrane, .13, 41);
    bloom(c, 189, 451, 278, 158, C.energy, .15, 18);
    bloom(c, 920, 54, 245, 170, C.machine, .22, 40);
    grain(c, field, .095);
    c.save(); c.translate(0, sill); c.rotate(-Math.PI / 2);
    c.drawImage(wood(66, W), -66, 0, 66, W); c.restore();
    for (const x of [-16, 914]) {
      c.drawImage(wood(62, H), x, 0, 62, H);
      for (const y of [35, 465, 514]) {
        dot(c, x + 31, y, 9, brown);
        dot(c, x + 31, y, 7, brass);
        line(c, `M${x + 26} ${y - 3}l10 6`, brown, 2.3);
      }
    }
  }));
}

// One continuous sheet of pigment is visible through the growing bars.
export function pigment(c: Pen, area: Path2D) {
  const page = cached("ink", () => plate(W, H, q => {
    const all = new Path2D(); all.rect(0, 0, W, H);
    fill(q, all, mix(C.membrane, C.water, .63));
    bloom(q, 272, 331, 308, 202, C.membrane, .68, 74);
    bloom(q, 636, 238, 294, 268, blue, .66, 28);
    bloom(q, 469, 162, 289, 152, C.membrane, .51, 95);
    bloom(q, 461, 421, 231, 56, C.paper, .59, 32);
    grain(q, all, .39);
  }));
  c.save(); c.clip(area); c.drawImage(page, 0, 0, W, H); c.restore();
}

function ball(c: Pen, x: number, y: number, r: number) {
  c.drawImage(cached("gold", () => disc(C.energy)), x - r, y - r, 2 * r, 2 * r);
}

function layout(n: number, step: number, zoom = 0) {
  const rows = Math.min(n, 20), top = n === 2 ? 98 + 31 * zoom : 56;
  const dy = (273 + 194 * zoom - top) / rows;
  const r = n === 2 ? 13 + 8 * zoom : n === 10 ? 4 : 1.7;
  const x = (v: number) => 480 + step * v;
  const y = (i: number) => top + i * dy;
  return { n, step, top, dy, rows, x, y, r, floor: lerp(base, sill, zoom) };
}
type Layout = ReturnType<typeof layout>;

function pegs(c: Pen, g: Layout) {
  const { n, r, x, y, step, rows } = g;
  const pins = new Path2D(), guides = new Path2D();
  for (let j = 0; j < rows; j++) {
    const end = j * n / rows;
    for (let k = -end; k <= end; k += 2) {
      if (x(k) < 49 || x(k) > 910) continue;
      const u = x(k), v = y(j);
      pins.moveTo(u + r, v);
      pins.arc(u, v, r, 0, 2 * Math.PI);
      if (n > 10) continue;
      for (const s of [-1, 1]) {
        guides.moveTo(u, v);
        guides.lineTo(u + step * s, y(j + 1));
      }
    }
  }
  line(c, guides, wash(wall, .18), n === 2 ? 2.6 : 1);
  fill(c, pins, n === 2 ? C.machine : wall);
  if (n <= 10) {
    line(c, pins, C.ink, 1.4);
    if (n === 2) for (const [dx, i] of [[0, 0], [-1, 1], [1, 1]]) {
      const u = x(dx), v = y(i);
      dot(c, u, v, r * .76, wall);
      line(c, `M${u - r * .52} ${v + r * .32}l${r * 1.04} ${-r * .64}`, C.ink, 3.7);
      line(c, `M${u - r * .52} ${v + r * .32 + 2}l${r * 1.04} ${-r * .64}`, C.paper, 1);
    }
    c.save(); c.translate(-r * .11, -r * .11);
    line(c, pins, wash(C.paper, .75), .63); c.restore();
  }
}

// One interval is one bounce. A partial interval follows the same
// accelerating arc as in the article, right down to the impact.
function trace(c: Pen, g: Layout, path: number[], time: number, r: number, to: number, trail: number, colour = brass) {
  if (time < -1 || time > g.rows + 1) return;
  const { x, y, dy, rows } = g;
  let u = x(0), v = y(0) - r - g.r;
  const ink = new Path2D();
  ink.moveTo(u, v);
  if (time < 0) v -= (v + r) * (1 - (time + 1) ** 2);
  for (let j = 0; j < rows && j < time; j++) {
    const end = clamp(time - j), steps = trail ? Math.ceil(12 * end) : 1;
    // The first illustrated path has no third peg to break its fall.
    const land = trail && g.n === 2 && j === rows - 1 ? to : y(j + 1) - g.r;
    for (let b = 1; b <= steps; b++) {
      const k = end * b / steps;
      u = x(lerp(path[j], path[j + 1], k));
      v = lerp(y(j) - g.r, land, k * k) - r - Math.sin(k * Math.PI) * Math.min(12, dy / 3);
      if (trail) ink.lineTo(u, v);
    }
  }
  if (time > rows) {
    v = lerp(v, to - r, (time - rows) ** 2);
    ink.lineTo(u, v);
  }
  if (trail) {
    line(c, ink, wash(C.paper, .76), trail + 3);
    line(c, ink, colour, trail);
  }
  ball(c, u, v, r);
}

function labels(c: Pen, n: number, gene: number, copies: number, bins: number) {
  const genes = n / 2, style = { size: 32, weight: 680, color: blue, align: "left" as const };
  say(c, tr(`${genes} 个基因`, genes === 1 ? "1 gene" : `${genes} genes`), 79, 64, { ...style, alpha: gene });
  say(c, tr(`${n} 份`, `${n} copies`), 80, 102, { ...style, size: 24, color: C.ink, alpha: copies });
  if (n === 100) say(c, tr("每排合算 5 份", "5 draws per row"), 80, 135, { ...style, color: C.inkSoft, weight: 520, size: 19 });
  say(c, tr(`${n + 1} 个格子`, `${n + 1} bins`), 875, 65, { ...style, align: "right", alpha: bins });
}

function bins(c: Pen, g: Layout, counts: number[], max: number, stretch: number) {
  const { n, step, x, floor } = g;
  const boxes = new Path2D(), water = new Path2D();
  const h = n === 2 ? 111 : step * 1.95;
  for (let i = 0; i <= n; i++) {
    const u = x(2 * i - n);
    if (u + h < 46 || u - h > 914) continue;
    const v = (peak + stretch * 164) * counts[i] / max;
    if (v) water.rect(u - h / 2 + 1, floor - v, h - 2, v);
    boxes.moveTo(u - h / 2, floor - peak - 10);
    boxes.lineTo(u - h / 2, floor);
    boxes.lineTo(u + h / 2, floor);
    boxes.lineTo(u + h / 2, floor - peak - 10);
  }
  pigment(c, water);
  line(c, water, blue, n > 10 ? .9 : 1.8);
  line(c, boxes, wash(wall, n === 100 ? .27 * (1 - stretch) : .69), n === 2 ? 3 : 1.3);
  line(c, `M46 ${floor}H914`, C.ink, 2.2);
}

// Every landing counts. On the largest board we follow one person
// in eleven through the pegs to keep the paths legible.
function rain(c: Pen, g: Layout, run: typeof two, k: number, stretch = 0) {
  const { n, rows, maximum, runs } = run;
  const counts = Array<number>(n + 1).fill(0);
  const duration = n === 2 ? .42 : .48;
  const r = n === 2 ? 10 : n === 10 ? 5.5 : g.step * .78;
  for (let i = 0; i < runs.length; i++) {
    const { right, path, num } = runs[i];
    const start = i / runs.length * (1 - duration);
    const time = (k - start) / duration * (rows + 2) - 1;
    if (time < -1) break;
    if (time >= rows + 1) counts[right]++;
    else if (n < 100 || i % 11 === 0) {
      trace(c, g, path, time, r, g.floor - peak * num / maximum, 0);
    }
  }
  bins(c, g, counts, maximum, stretch);
}

// Before there are bins the last hop lands directly on the wooden sill.
// The first ball at each side rolls to the wall, the second up against it.
function opening(c: Pen, g: Layout, elapsed: number) {
  const r = 18;
  for (let i = 0; i < 5; i++) {
    const { path, num } = two.runs[i + 2];
    const time = (elapsed - i * .33) * 1.97 - 1;
    if (time < 1) {
      trace(c, g, path, time, r, sill, 0);
      continue;
    }
    const k = clamp(time - 1), bounce = clamp((time - 2) / .48);
    const run = path[2] - path[1], room = !path[2] || num === 1 ? 39 : 3;
    const roll = 1 - (1 - clamp((time - 2) / .82)) ** 2;
    const x = g.x(lerp(path[1], path[2], k)) + run * room * roll;
    const y = lerp(g.y(1) - g.r, sill, k * k) - 12 * Math.sin(k * Math.PI);
    ball(c, x, y - r - 12 * 4 * bounce * (1 - bounce), r);
  }
}

function first(c: Pen, t: number, m: Moments) {
  const b = (zh: string, en: string) => m("bell", zh, en);
  const peg = b("每碰到一颗钉子", "Every peg"), high = b("抽到高一点", "If it comes up taller");
  const right = b("往右弹", "the ball bounces right"), low = b("抽到矮一点", "If it comes up shorter");
  const left = b("往左弹", "it bounces left"), one = b("只有一个基因", "With a single gene");
  const copies = b("两份", "in two copies"), places = b("球只能落进", "there are only three");
  const five = b("五个基因", "With five genes");
  const zoom = 1 - ease(t, one, 1.27);
  const g = layout(2, 138 + zoom * 50, zoom);
  pegs(c, g);
  const draw = b("就是抽了一次签", "is one draw");
  faded(c, during(t, draw, right + .24), () => {
    for (const side of [-1, 1])
      drawn(c, `M480 129L${g.x(side)} ${g.y(1)}`, 255, ease(t, draw, .93), brown, 2.6);
  });
  faded(c, 1 - ease(t, draw, .52), () => opening(c, g, t - m("bell")));
  const hop = (begin: number, to: number) => clamp((t - begin) / clamp(to - begin + .04, .4, 1.02));
  const drop = hop(peg, peg + .97) - 1 + hop(right, low) + hop(left, one);
  const stack = ease(t, places, .41);
  faded(c, 1 - stack, () => {
    if (t > peg) trace(c, g, [0, 1, 0], drop, 21 + zoom * 14, g.floor, 5.5);
  });
  const style = { size: 31, weight: 650, color: blue };
  say(c, tr("高一点", "Taller"), 721, 138, { ...style, alpha: during(t, high, one + .37) });
  say(c, tr("矮一点", "Shorter"), 417, 276, { ...style, alpha: during(t, low, one + .32) });
  const clear = 1 - ease(t, five - .28, .33);
  labels(c, 2, ease(t, one) * clear, ease(t, copies) * clear, stack * clear);
  faded(c, 1 - zoom, () => rain(c, g, two, clamp((t - places) / (five - places - .55))));
}

function fifty(c: Pen, t: number, m: Moments) {
  const b = (zh: string, en: string) => m("bell", zh, en);
  const start = b("五十个", "With fifty"), edge = b("想掉到最右边", "To end up on the far right");
  const right = b("得次次都往右", "you'd have to bounce right");
  const centre = b("落在中间", "But there are countless ways");
  const why = b("所以", "So it's high"), top = b("中间高", "high in the middle"), tails = b("两头低", "low at the ends");
  const close = ease(t, centre, Math.min(2, why - centre));
  const finish = ease(t, why, 1.45);
  const g = layout(100, lerp(4.02, 11.6, close));
  const rare = during(t, edge, centre + .68, .53);
  const many = during(t, centre, why + .68, .58);
  const cover = Math.max(rare, many);
  faded(c, (1 - finish) * (1 - .51 * cover) * (1 - .63 * many), () => pegs(c, g));
  faded(c, 1 - finish, () => labels(c, 100, 1, 1, ease(t, b("格子就多得", "there are so many"))));
  const k = clamp((t - start) / (edge - start - .45));
  rain(c, g, hundred, k, finish);
  // Light just the one possible extreme route, then the paths of
  // actual people in our sample who had exactly 50 right turns.
  faded(c, rare, () => {
    const f = clamp((t - edge - .23) / Math.max(1.42, centre - edge - 1.42));
    trace(c, g, allRight, f * 21, g.step * .78, base, 3.1);
    say(c, tr("只有 1 条路", "Only 1 way"), 865, 119, {
      size: 25, weight: 660, align: "right", color: brown, alpha: ease(t, right),
    });
  });
  faded(c, many, () => {
    // Five of the 80 centre landings, chosen to show excursions to
    // both sides. Each ball leaves its own complete trail to the bin.
    [62, 57, 71, 75, 56].forEach((index, i) => {
      const end = 21 * clamp((t - centre - i * .16) / Math.max(1.2, why - centre - 1.41));
      if (end > 0) trace(c, g, central[index].path, end, Math.min(7, g.step * .78), base - peak, 2.2, i % 2 ? brown : brass);
    });
  });
  // Keep every count visible under a guide to the expected shape,
  // using the board's horizontal standard deviation of ten half-steps.
  if (!finish) return;
  const h = lerp(peak, 293, finish);
  for (const side of [-1, 1]) {
    const path = new Path2D();
    for (let i = 0; i <= 420; i += 2)
      path.lineTo(480 + side * i, base - h * Math.exp(-.5 * (i / 116) ** 2));
    const k = ease(t, top, tails - top + 1.22);
    drawn(c, path, 577, k, C.paper, 8);
    drawn(c, path, 577, k, brown, 4);
  }
}

export function board(c: Pen, t: number, m: Moments) {
  const five = m("bell", "五个基因", "With five genes");
  const boxes = m("bell", "十一个格子", "there are eleven");
  const fiftyAt = m("bell", "五十个", "With fifty");
  c.drawImage(backing(), 0, 0, W, H);
  c.save(); c.beginPath(); c.rect(46, 0, 868, H); c.clip();
  const mid = ease(t, five, .43), large = ease(t, fiftyAt, .43);
  faded(c, 1 - mid, () => first(c, t, m));
  faded(c, mid * (1 - large), () => {
    const g = layout(10, 38);
    pegs(c, g);
    faded(c, 1 - ease(t, fiftyAt - .11, .24), () => labels(c, 10, 1, 1, ease(t, boxes, .38)));
    rain(c, g, ten, clamp((t - five) / (fiftyAt - five - .67)));
  });
  faded(c, large, () => fifty(c, t, m));
  const directions = ease(t, m("bell", "两份", "in two copies"));
  for (const sign of [-1, 1])
    say(c, sign < 0 ? tr("← 矮", "← Shorter") : tr("高 →", "Taller →"), 480 + sign * 339, 455,
      { size: 24, color: blue, weight: 600, alpha: directions });
  c.restore();
}
