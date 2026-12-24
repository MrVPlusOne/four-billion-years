// One mark per factor of ten. The first two distances are for an immediate
// reply, so the turnaround point is half the light travel time away.
import { lang, tr } from "../../i18n";
import { dot, fill, line, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { cx, cy, galaxy, gold, heavens, ice, radius, remnants, rim, star, sunX, tilt } from "./ruler-art";
import { greenhouse, meadow, pump } from "./ruler-garden";

function plan(m: Moments) {
  const r = (zh: string, en: string) => m("ruler", zh, en);
  const l = (zh: string, en: string) => m("ladder", zh, en);
  const p = {
    far: r("听得远十倍", "hear ten times further"), wait: r("就得多等十倍", "you have to wait"),
    last: r("也得多撑十倍", "has to last"), century: r("等一百年", "Wait a hundred years"),
    send: r("够你跟", "send a question"), distance: r("五十光年", "fifty light-years"),
    reply: r("说上一个来回", "and get an answer"), hundredK: r("等十万年", "Wait a hundred thousand"),
    half: r("半个银河", "half the galaxy"),
    down: l("再回到下面", "Now go back down"), aim: l("你当初对准", "the place you aimed"),
    thousand: l("一千年", "A thousand years"), pump: l("一台水泵", "If a pump"),
    twenty: l("二十年", "lasts twenty"), fifty: l("五十台", "fifty of them"),
    million: l("一百万年", "A million years"), across: l("跟银河那一头", "Talking to the far side"),
    five: l("五个来回", "five questions"),
    hundredM: l("一亿年", "A hundred million"), wheel: l("星星也绕着", "The stars go around"),
    empty: l("早就空了", "long since empty"), billion: l("十亿年", "A billion."),
    sun: l("太阳在一点", "The sun is slowly"), grass: l("再过些日子", "and before long"),
    doubt: l("很难说", "grass will still grow"),
    tenB: l("一百亿年", "Ten billion."), spent: l("太阳自己也烧完了", "The sun itself has burned out"),
    core: l("剩下一颗", "and left a small"), white: l("小小的白矮星", "a small white dwarf"),
    trillion: l("十万亿年", "Ten trillion"), later: l("再往后", "And after that"),
    out: l("灭了", "they go out too"), end: m.end("ladder"),
  };
  // Leave time to read a result, including the start of the dissolve.
  // The ruler waits with its picture when two numbers come close together.
  return {
    ...p,
    leavePumps: Math.max(p.million, p.fifty + 1.5),
    sight: Math.max(p.hundredM, p.five + 1.5),
    field: Math.max(p.billion, p.empty + 1.1),
    red: Math.max(p.trillion, p.white + 1.4),
  };
}
type Times = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const local = ease(t, p.century, .97), change = ease(t, p.thousand, .69);
  const wide = ease(t, p.leavePumps, .58), aim = ease(t, p.sight, .62);
  const day = ease(t, p.field, 1.38);
  const swell = ease(t, p.tenB, Math.max(.88, p.spent - p.tenB));
  const spent = ease(t, p.spent + .34, Math.max(1, p.core - p.spent - .19));
  const final = ease(t, p.red, 1.05);
  c.lineCap = c.lineJoin = "round";
  heavens(c, t, .22 * (1 - day) + day * (.64 + .36 * final));
  faded(c, 1 - local, () => near(c, t, p, local));
  faded(c, local * (1 - change), () => {
    c.translate(151 * ease(t, p.down, 1.36), 0);
    halfGalaxy(c, t, p);
  });
  faded(c, change * (1 - wide), () => c.drawImage(ground(), 0, 0, W, H));
  faded(c, change * leaving(wide), () => pumps(c, t, p));
  faded(c, wide * (1 - day), () => {
    c.translate(642, cy); c.scale(.69, .81); c.translate(-cx, -cy);
    orbit(c, t, p, aim);
  });
  faded(c, day * (1 - final), () => {
    const heat = ease(t, p.sun, p.grass - p.sun + 1.7);
    const dry = ease(t, p.grass, Math.max(2, p.doubt - p.grass));
    const expand = ease(t, p.spent, p.white - p.spent + 1);
    meadow(c, t, heat, dry, swell, spent, expand);
    say(c, tr("白矮星", "White dwarf"), sunX, 364, {
      size: 35, weight: 600, color: C.paper, halo: false, alpha: ease(t, p.white, .4),
    });
  });
  faded(c, final, () => remnants(c, t, p.later, Math.min(p.end, p.out + .59)));
  // The galaxy's reach and the top rung share the upper left corner.
  faded(c, ease(t, p.down + .52, .54), () => scale(c, t, p, [change, wide, aim, day, swell, final]));
}

const type = { halo: false, color: C.paper, weight: 650, size: 34 };

// Retire a count and its highlight together by the midpoint of the
// dissolve. Only the backgrounds can share the next rung.
const leaving = (progress: number) => clamp(1 - 2 * progress);

function scale(c: Pen, t: number, p: Times, progress: number[]) {
  const rungs = [
    tr("1 000 年", "1,000"), tr("100 万年", "1 million"),
    tr("1 亿年", "100 million"), tr("10 亿年", "1 billion"),
    tr("100 亿年", "10 billion"), tr("10 万亿年", "10 trillion"),
  ];
  const left = c.createLinearGradient(0, 0, 360, 0);
  left.addColorStop(0, C.ink); left.addColorStop(.87, mix(C.ink, C.membrane, .13)); left.addColorStop(1, wash(C.ink, 0));
  c.fillStyle = left; c.fillRect(0, 0, 360, H);
  line(c, "M52 49V464", C.machine, 4);
  let step = 1.15 * (1 - ease(t, p.down + .62, 1.65));
  const y = (i: number) => 443 - 77 * i;
  for (let i = 1; i < rungs.length; i++) step += progress[i];
  for (const [i, value] of rungs.entries()) {
    const on = leaving(1 - progress[i]) * leaving(progress[i + 1] ?? 0);
    line(c, `M37 ${y(i)}H74`, mix(C.machine, gold, on), 4 + on * 3);
    say(c, value, 89, y(i) - (lang() === "en" ? 9 : 0), { ...type, size: 23 + 17 * on, color: mix("#b2c3c6", gold, on), align: "left" });
    if (lang() === "en") say(c, "years", 91, y(i) + 22, { ...type, size: 20, color: C.water, align: "left" });
  }
  dot(c, 52, y(step), 22, wash(C.energy, .35));
  dot(c, 52, y(step), 13, C.energy); dot(c, 52, y(step), 7, C.card);
  say(c, tr("举个例子", "An example"), 640, 454, { ...type, size: 22, color: C.ink,
    alpha: during(t, p.pump, p.leavePumps + .3) });
}

function near(c: Pen, t: number, p: Times, local: number) {
  for (const [x, at, name] of [
    [270, p.wait, tr("等多久", "Waiting")], [684, p.far, tr("听多远", "Reach")],
  ] as const) {
    const k = ease(t, at, 1.27);
    faded(c, ease(t, at, .41), () => {
      say(c, name, x, 69, type);
      const length = 31 + 279 * k;
      line(c, `M${x - 155} 138h${length}`, gold, 7);
      for (let i = 0; i * 31 <= length; i++) line(c, `M${x - 155 + 31 * i} 122v32`, gold, 3.6);
      say(c, "× 10", x, 196, { ...type, size: 41, color: gold });
    });
  }
  greenhouse(c, 244, 347, 192 - 83 * local);
  say(c, tr("寿命 × 10", "Lifetime × 10"), 244, 461, { ...type, size: 30, alpha: ease(t, p.last) });
  star(c, 756, 350, 141 + 5 * Math.sin(t * 2));
}

// Each complete thread has a gold outward strand and a blue return strand.
// Draw from the transmitting end, with a luminous pulse leading each stroke.
function thread(c: Pen, a: number, b: number, bend: number, gap: number, progress: number) {
  for (let i = 0; i < 2; i++) {
    const k = clamp(progress - i);
    if (!k) continue;
    const start = i ? b : a, dx = (b - a) * (i ? -1 : 1);
    const h = bend + (i ? gap : -gap), color = i ? ice : gold;
    const point = (u: number) => [start + dx * u, cy + 4 * h * u * (1 - u)] as const;
    const path = new Path2D();
    path.moveTo(start, cy);
    path.quadraticCurveTo(start + dx * k / 2, cy + 2 * h * k, ...point(k));
    const u = .55, [x, y] = point(u);
    if (k > u) {
      const step = Math.sign(dx) * 13, slope = 4 * h * (1 - 2 * u) / dx;
      path.moveTo(x - step, y - 6 - slope * step);
      path.lineTo(x, y); path.lineTo(x - step, y + 6 - slope * step);
    }
    line(c, path, wash(C.ink, .84), 6.4);
    line(c, path, color, 3.4);
    if (k === 1) continue;
    const [px, py] = point(k);
    dot(c, px, py, 11, wash(color, .48));
    dot(c, px, py, 6.5, C.paper);
  }
}

// The Sun stays fixed while the neighbourhood shrinks. The two radii
// differ by exactly a factor of a thousand on the face-on galactic map.
function halfGalaxy(c: Pen, t: number, p: Times) {
  const scale = .57, r = radius * scale, x = 582 - r * .52;
  const pull = ease(t, p.hundredK, clamp(p.half - p.hundredK - .28, 1.13, 1.64));
  const wide = ease(pull, .33, .67);
  const expand = ease(t, Math.max(p.half, p.hundredK + 1.4), .87);
  const finish = 1 - ease(t, p.down, .52);
  const radiusNow = lerp(175, r / 1000, pull);
  faded(c, wide, () => {
    const z = scale * (1.6 - .6 * wide);
    c.translate(x, cy); c.scale(z, z / tilt); c.translate(.52 * radius - cx, -cy);
    galaxy(c, 0);
  });
  faded(c, 1 - wide, () => {
    c.translate(x, cy); c.scale(radiusNow / 175, radiusNow / 175);
    for (const [u, v, size] of [[-132, -45, 27], [89, 79, 36], [268, -124, 34], [-41, 131, 19],
      [-237, 94, 43], [111, -107, 27], [17, -52, 18], [317, 56, 16]]) star(c, u, v, size, ice);
    star(c, 175, 0, 87, ice);
    c.translate(0, -cy);
    const k = clamp((t - p.send) / 1.17) + clamp((t - p.reply) / .73);
    thread(c, 0, 175, 0, 29, k);
  });
  const size = lerp(radiusNow, r, expand);
  faded(c, ease(t, p.distance, .51) * finish, () => {
    const reach = c.createRadialGradient(x, cy, 0, x, cy, size * 1.06);
    reach.addColorStop(0, wash(C.energy, .12)); reach.addColorStop(.89, wash(C.energy, .21));
    reach.addColorStop(.943, wash(gold, .84)); reach.addColorStop(1, wash(gold, 0));
    c.fillStyle = reach; c.fill(oval(x, cy, size * 1.07));
    line(c, `M${x} ${cy}h${-size}`, gold, 3);
  });
  star(c, x, cy, 99 - 54 * pull + 33 * expand, gold);
  say(c, tr("我们", "Us"), x, cy - 51, { ...type, size: 27, color: C.ink, halo: true });
  const left = { ...type, align: "left" as const, size: 37 };
  const distance = { ...left, color: gold, size: 30 };
  const old = 1 - ease(t, p.hundredK, .4), next = ease(t, p.hundredK + .4, .46);
  say(c, tr("100 年", "100 years"), 55, 60, { ...left, alpha: old });
  say(c, tr("50 光年", "50 light-years"), 55, 105, { ...distance, alpha: old * ease(t, p.distance, .4) });
  say(c, tr("10 万年", "100,000 years"), 55, 60, { ...left, alpha: next * finish });
  say(c, tr("5 万光年", "50,000 light-years"), 55, 105, { ...distance, alpha: ease(t, p.half, .44) * finish });
}

function pumps(c: Pen, t: number, p: Times) {
  const shrink = ease(t, p.twenty + .19, Math.max(.95, p.fifty - p.twenty));
  const stock = ease(t, p.fifty, .44);
  const text = { size: 33, weight: 660, color: C.ink, halo: false };
  faded(c, ease(t, p.pump, .52), () => {
    // See one handover at full speed, then let the years race by.
    const active = ease(t, p.fifty, .46)
      + 48 * ease(t, p.fifty + .46, p.leavePumps - p.fifty - .5);
    for (let i = 49; i >= 0; i--) {
      const x = 389 + (i % 10) * 56, y = 137 + Math.floor(i / 10) * 65;
      const work = clamp(1 - Math.abs(active - i)), used = clamp(active - i);
      faded(c, i ? stock * (.45 + .38 * used + .55 * work) : 1, () => {
        const k = i ? 1 : shrink;
        const u = lerp(632, x, k), v = lerp(276, y, k);
        if (work) fill(c, oval(u, v, 30, 32), wash(C.energy, work * k * .54));
        pump(c, u, v, lerp(308, 54, k), work * Math.sin(5 * t), 1 - work);
      });
    }
  });
  const count = tr("× 50 台", "× 50 pumps");
  say(c, tr("20 年", "20 years"), 625 - 109 * stock, 63, { ...text, alpha: ease(t, p.twenty, .38) });
  say(c, count, 735, 63, { ...text, alpha: stock });
}

function orbit(c: Pen, t: number, p: Times, aim: number) {
  // At the edge of a 100,000 light-year disc, ~220 km/s gives about
  // 1.45 radians of travel in a hundred million years.
  const wheel = Math.max(p.wheel, p.sight + .78);
  const progress = clamp((t - wheel) / Math.max(2, p.empty - wheel));
  const turn = -1.45 * (.5 - .5 * Math.cos(progress * Math.PI));
  const [left] = rim(Math.PI), [right] = rim(0), [x, y] = rim(turn);
  const exchange = leaving(aim);
  faded(c, 1 - exchange * .35 * ease(t, p.across), () => galaxy(c, turn));
  faded(c, exchange, () => {
    // Follow a single exchange first. Its two strands draw close to
    // make room for the other four when the count is spoken.
    const start = Math.max(p.across, p.leavePumps + .61);
    const spread = ease(t, p.five, .48), travel = clamp(p.five - start, 1.25, 2.46);
    thread(c, left, right, 0, lerp(48, 7, spread), 2 * clamp((t - start) / travel));
    faded(c, spread, () => {
      for (const row of [-2, -1, 1, 2]) thread(c, left, right, row * 55, 7, 2);
    });
    say(c, tr("5 个来回", "5 round trips"), cx, 452, {
      size: 41, color: C.paper, halo: false, weight: 650, alpha: ease(t, p.five, .42),
    });
    star(c, left, cy, 92, gold);
  });
  faded(c, aim, () => {
    const r = 49;
    const sight = oval(right, cy, r);
    for (const dir of [-1, 1]) {
      sight.moveTo(right + dir * (r - 9), cy); sight.lineTo(right + dir * (r + 12), cy);
      sight.moveTo(right, cy + dir * (r - 9)); sight.lineTo(right, cy + dir * (r + 12));
    }
    line(c, sight, C.ink, 10); line(c, sight, gold, 5);
    const beam = ease(t, p.aim, Math.max(1, p.empty - p.aim));
    line(c, `M${left} ${cy}H${lerp(left, right + 66, beam)}`, wash(gold, .32), 16);
    line(c, `M${left} ${cy}H${lerp(left, right + 66, beam)}`, C.paper, 5);
    star(c, left, cy, 91, gold);
    if (turn > -.24) return;
    const trail = new Path2D();
    trail.ellipse(cx, cy, radius, radius * tilt, 0, -.24, turn, true);
    c.setLineDash([4, 7]);
    line(c, trail, wash(ice, .88), 2.2);
  });
  star(c, x, y, 112 + 4 * Math.sin(2 * t), ice);
}
