// First compare equal stretches of time. Only after the question do the
// distances count beats, with a whole life laid out on each thread.
import { tr } from "../../i18n";
import { bloom, dot, fill, line, plate, type Pen } from "../../sims/illustration";
import { flame } from "../battery/peanut-art";
import type { Moments } from "../film";
import { C, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { animal, heart, other } from "./hearts-art";

function plan(m: Moments) {
  const q = (zh: string, en: string) => m("heartbeats", zh, en);
  const a = (zh: string, en: string) => m("billion", zh, en);
  return {
    start: m("heartbeats"), slow: q("心也就跳得慢", "the heart can slow down"),
    elephant: q("大象，一分钟", "An elephant's heart"), thirty: q("三十下", "thirty times"),
    mouse: q("老鼠，一分钟", "A mouse's"), rapid: q("六百下", "six hundred"),
    long: q("六七十年", "sixty or seventy"), brief: q("两三年", "two or three"),
    ask: q("一辈子加起来", "Add up a whole lifetime"),
    answer: m("billion"), billion: a("十亿下左右", "a billion each"),
    mass: a("体重差了二十万倍", "two hundred thousand times"),
    same: a("心跳的总数", "and yet their hearts"),
    others: a("别的动物", "Other animals"), more: a("有多有少", "get more"), less: a("有少", "or fewer"),
    you: a("你的心", "You can get"), much: a("二三十亿下", "two or three billion"),
    warning: a("不过", "Just don't"), limit: a("以为跳够了数", "when the beats run out"),
    on: a("日子就到头了", "your time is up"),
  };
}
type Plan = ReturnType<typeof plan>;

const red = mix(C.selfish, C.ink, .22);
const blue = mix(C.membrane, C.ink, .48);
const rate = (mouse: boolean) => mouse ? 600 : 30;

// At the ends of the two ranges, 600/min for three years gives the
// same 947 million as 30/min for sixty. Round both to the spoken billion.
const perBillion = 16;

function rows(t: number, p: Plan) {
  const group = ease(t, p.others - .9, 1.45);
  return { group, top: lerp(144, 111, group), bottom: lerp(372, 327, group) };
}

function tint(c: Pen, x: number, y: number, w: number) {
  const patch = cached("wash", () => plate(650, 460, p => {
    bloom(p, 311, 234, 236, 146, C.energy, .12, 27);
    bloom(p, 243, 278, 179, 97, C.machine, .13, 19);
    bloom(p, 406, 213, 176, 151, C.proton, .1, 23);
  }));
  c.drawImage(patch, x - w / 2, y - .354 * w, w, .708 * w);
}

// A pen revisits the same two seconds. The crests stay put, so even
// the mouse's twenty can be seen individually as the pen passes them.
function trace(c: Pen, x: number, y: number, width: number, seconds: number, fast: boolean) {
  const n = rate(fast) / 30, step = width / n, s = Math.min(81, step);
  const tip = width * ((seconds / 2 + .5) % 1);
  const d = new Path2D();
  d.moveTo(0, 0);
  for (let i = 0; i < n; i++) {
    const u = (i + .5) * step;
    d.lineTo(u - .4 * s, 0);
    d.quadraticCurveTo(u - .3 * s, -5, u - .23 * s, 0);
    d.lineTo(u - .15 * s, 4);
    d.lineTo(u, fast ? -19 : -32);
    d.lineTo(u + .13 * s, fast ? 8 : 12);
    d.lineTo(u + .2 * s, 0);
    d.quadraticCurveTo(u + .34 * s, -9, u + .48 * s, 0);
  }
  d.lineTo(width, 0);
  c.save();
  c.translate(x - width / 2, y);
  line(c, d, mix(C.selfish, C.paper, .48), fast ? 1.55 : 2.8);
  c.beginPath();
  for (const u of [tip, tip + width]) c.rect(u - .42 * width, -36, .42 * width, 50);
  c.clip();
  line(c, d, red, fast ? 2 : 3.2);
  c.restore();
}

function years(c: Pen, x: number, width: number, small: boolean, show: number) {
  const n = small ? 2.5 : 65;
  const step = width / 65, a = x - step * n / 2, b = lerp(a, x + step * n / 2, show);
  line(c, `M${a} 458H${b}`, blue, 3);
  for (let i = 0; i < n * show; i++) {
    const u = a + i * step;
    line(c, `M${u} 453v10`, blue, 1);
  }
  dot(c, a, 458, 3.5, blue);
  dot(c, b, 458, 3.5, blue);
  say(c, small ? tr("2–3 年", "2–3 years") : tr("60–70 年", "60–70 years"), x, 423,
    { size: 29, weight: 600, color: blue, halo: false });
}

function counts(c: Pen, x: number, y: number, size: number, small: boolean) {
  const n = String(rate(small));
  const unit = tr("次 / 分", "beats/min");
  const style = { size, weight: 720, color: red, halo: false };
  const u = { ...style, size: 21, weight: 550 };
  const w = say(c, n, 0, 0, { ...style, alpha: 0 });
  const v = say(c, unit, 0, 0, { ...u, alpha: 0 });
  say(c, n, x - (v + 8) / 2, y, style);
  say(c, unit, x + (w + 8) / 2, y + 5, u);
}

function pair(c: Pen, t: number, p: Plan, small: boolean) {
  const open = ease(t, p.elephant - .39, 1.1);
  const split = ease(t, p.mouse - 1.17, 1.65);
  // Lift the hearts before bringing the two columns in under the question.
  const lift = ease(t, p.ask - 2.59, 1.58);
  const close = ease(t, p.ask - 1.95, 1.82);
  const turn = ease(t, p.answer, 1.35);
  const { group, top, bottom } = rows(t, p);
  const side = small ? 1 : -1;
  const x = 480 + side * lerp(224 * split, 114, close) - 5 * close;
  const width = lerp(353, 191, close);
  const sec = t - p.slow - .23;
  const y = small ? bottom : top;
  const beat = sec * rate(small) / 60 + (small ? .5 : 0);
  const single = 1 - split;
  const hx = lerp(x + 106 + 20 * single, x + 16, close);
  const hy = lerp(155 + 71 * (1 - open), 100, lift);
  const h = lerp((small ? 201 : 225) + single * 24 + 105 * (1 - open), 131, lift);
  const ax = lerp(lerp(x - 101 - single * 40, x, close), lerp(154, 127, group), turn);
  const ay = lerp(lerp(small ? 186 : 177, 225, lift), y, turn);
  const w = lerp(lerp((small ? 220 : 199) + single * 44, small ? 177 : 138, lift),
    lerp(214, 100, group), turn);
  tint(c, lerp(x, ax, turn), lerp(172, y, turn), lerp(561 - close * 234, w * 1.65, turn));
  faded(c, (small ? 1 : ease(t, p.slow, .57)) * (1 - ease(t, p.answer - .05, .45)), () => {
    heart(c, hx, hy, h, beat, small);
  });
  faded(c, small ? 1 : ease(t, p.elephant), () => animal(c, small, ax, ay, w));
  const reading = ease(t, small ? p.rapid : p.thirty, .52);
  faded(c, (1 - ease(t, p.answer - .34, .44)) * reading, () => {
    trace(c, x, 319, width, sec, small);
    counts(c, x, 362, 48 - close * 6, small);
    const age = ease(t, small ? p.brief : p.long);
    faded(c, age, () => years(c, x, width, small, age));
  });
}

// The little heart motif from the scaling figure. Thread it onto a cord
// to distinguish a lifetime's tally from the live two-second traces.
function thread(c: Pen, x: number, y: number, step: number, count: number, show: number, t: number) {
  if (show <= 0) return;
  const end = show * count, d = new Path2D();
  const wave = (i: number) => step * (.46 + .074 * Math.cos(.67 * i - 2 * t)) * Math.sin(2 * Math.PI * i / 8);
  d.moveTo(x, y);
  for (let i = 1; i <= Math.ceil(end * 4); i++) {
    const u = Math.min(end, i / 4);
    d.lineTo(x + step * u, y + wave(u));
  }
  line(c, d, red, 2.1);
  const mark = cached("beat", () => plate(40, 40, p => {
    const shape = new Path2D("M20 35C-13 14 9 -3 20 10C31 -3 53 14 20 35Z");
    fill(p, shape, mix(C.selfish, C.paper, .19));
    p.clip(shape);
    bloom(p, 16, 29, 21, 15, C.selfish, .98, 10);
    bloom(p, 31, 12, 10, 16, C.proton, .84, 28);
    line(p, shape, red, 3);
  }));
  for (let i = 0; i < end; i++) {
    const u = i + .5;
    c.save();
    c.translate(x + step * u, y + wave(u));
    c.rotate(.25 * Math.cos(u * Math.PI / 4));
    const w = 1.01 * step * clamp((end - i) * 1.3);
    c.drawImage(mark, -w / 2, -w / 2, w, w);
    c.restore();
  }
  dot(c, x + step * end, y + wave(end), step * .089, red);
}

function lifetimes(c: Pen, t: number, p: Plan) {
  const { group, top: y, bottom: y2 } = rows(t, p);
  const compact = ease(t, p.others - .86, Math.min(3.26, p.you - p.others + .85));
  const x = lerp(298, 209, group), step = 36 - 19 * compact;
  const wind = p.answer + .92;
  const reach = ease(t, wind, Math.max(1.88, p.billion + 1.37 - wind));
  const rush = ease(t, wind, .79);
  thread(c, x, y, step, perBillion, reach, t);
  thread(c, x, y2, step, perBillion, rush, t);
  const shift = ease(t, p.others + .47, 1.62);
  const label = say(c, tr("约 10 亿次", "≈ 1 billion beats"), lerp(586, 711, shift), 56 - group * 6,
    { size: 45 - 8 * group, weight: 700, color: red, alpha: ease(t, p.billion) });
  const align = ease(t, p.same, .8);
  faded(c, align, () => {
    c.setLineDash([3, 6]);
    // Wait for the label to clear the line before joining the two.
    const u = x + step * perBillion + 6, top = lerp(y - 25, 50, ease(shift, .77, .23));
    line(c, `M${u} ${top}V${lerp(top, y2 + 34, align)}`, red, 1.7);
    const leader = 711 - label / 2 - 17;
    if (leader > u) faded(c, ease(shift, .82, .18), () => line(c, `M${u} ${top}H${leader}`, red, 1.7));
  });
  faded(c, during(t, p.mass, p.same + .65), () => {
    drawn(c, "M154 311v-77M143 246l11 -12 11 12", 108, ease(t, p.mass), C.inkSoft, 2.7);
    say(c, tr("体重相差 20 万倍", "200,000× as heavy"), 191, 273,
      { align: "left", size: 33, weight: 650 });
  });
  // As on the scaling figure, Stahl's rate for a 500 kg horse and
  // a 3.5 kg cat. Use representative lives of 25 and 15 years.
  const billion = (kg: number, years: number) => 241 * kg ** -.25 * 525960 * years / 1e9;
  for (const cat of [false, true]) {
    const at = p.others + (cat ? .23 : 0);
    const v = cat ? 255 : 183, total = cat ? billion(3.5, 15) : billion(500, 25);
    faded(c, ease(t, at), () => {
      other(c, cat, 127, v);
      thread(c, x, v, step, Math.round(total * perBillion), ease(t, cat ? p.more : p.less, .94), t);
    });
  }
}

// The last mark is only an estimate. The next beat draws right through
// it, and the trace keeps going beyond the edge of the page.
function continuing(c: Pen, t: number, p: Plan, reach: number) {
  const period = 184 / 1.16;
  const end = ease(t, p.limit, .44), pass = ease(t, p.on, .56);
  faded(c, end * (1 - pass), () => {
    line(c, `M733 ${159 - 54 * pass}v${120 * (1 - pass)}M733 ${397 + 54 * pass}v${-119 * (1 - pass)}`, C.inkSoft, 3);
  });
  if (reach <= 386) return;
  const path = new Path2D();
  path.moveTo(386, 278);
  for (let i = -2; i <= 2; i++) {
    const u = 744 + period * i;
    path.lineTo(u - 40, 278);
    path.quadraticCurveTo(u - 26, 267, u - 20, 278);
    path.lineTo(u - 13, 289);
    path.lineTo(u, 191);
    path.lineTo(u + 12, 312);
    path.lineTo(u + 23, 278);
    path.quadraticCurveTo(u + 42, 238, u + 62, 278);
  }
  c.save();
  c.beginPath();
  c.rect(380, 160, reach - 380, 170);
  c.clip();
  line(c, path, wash(red, .15), 9);
  line(c, path, C.selfish, 4.5);
  c.restore();
}

function human(c: Pen, t: number, p: Plan) {
  const close = ease(t, p.warning, clamp(p.limit - p.warning, 1.5, 2));
  const y = lerp(432, 278, close);
  const show = ease(t, p.much, clamp(p.warning - p.much - 1.55, .65, 1.08));
  const atRest = 1 - ease(t, p.warning, .75);
  faded(c, atRest, () => {
    say(c, tr("你", "You"), 72, y, { size: 23, weight: 650 });
    say(c, tr("20–30 亿次", "2–3 billion beats"), 687, 367,
      { size: 34, color: red, weight: 700, alpha: ease(t, p.much) });
  });
  // Take the count with us into the close-up. The moving trace replaces
  // it from the left, keeping the last mark in sight until we cross it.
  const edge = 733 + 184 * (t - p.on);
  faded(c, 1 - .42 * close - .58 * ease(t, p.on - .29, .43), () => {
    c.beginPath();
    c.rect(Math.max(196 + 151 * close, edge + 12), 200, 740, 288);
    c.clip();
    thread(c, 209, y, 17 - 3.9 * close, 40, show, t);
  });
  tint(c, 122 + 68 * close, y, 157 + 461 * close);
  heart(c, 143 + 52 * close, y - 10, 99 + close * 281, (t - p.on) * 1.16 - .07);
  continuing(c, t, p, edge);
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.drawImage(ground(), 0, 0, 960, 540);
  const low = ease(t, p.start + .11, p.slow - p.start + .54);
  faded(c, 1 - ease(t, p.elephant, .68), () => {
    flame(c, t, 480 - 162 * low, 435 - 113 * low, 293 - 196 * low, 366 - 219 * low);
  });
  faded(c, 1 - ease(t, p.warning, .89), () => {
    c.translate(0, 45 * (1 - ease(t, p.long - 1.81, 1.74)));
    pair(c, t, p, false);
    faded(c, ease(t, p.mouse), () => pair(c, t, p, true));
    if (t >= p.answer) lifetimes(c, t, p);
  });
  faded(c, ease(t, p.you), () => human(c, t, p));
}
