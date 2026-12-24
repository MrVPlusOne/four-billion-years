// One thread. Follow its growing end, retrace it into the dark, and pull
// back far enough to see who has been looking at it all this time.
import { tr } from "../../i18n";
import { dot, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, clamp, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { dna } from "../molecules";
import { black } from "../replicators/blindspot-art";
import { molecules, water } from "../replicators/finale-art";
import { bud, cells, PALE } from "../replicators/three-art";
import { dissolve } from "../traitors/ending-tools";
import { height, memories, procession } from "./line-recap";
import { evening } from "./line-room";

const { cos, sin, PI } = Math;
const amber = mix(C.energy, C.proton, .25), silk = mix(C.energy, C.card, .76);

function score(m: Moments) {
  const r = (zh: string, en: string) => m("recap", zh, en);
  const u = (zh: string, en: string) => m("unbroken", zh, en);
  const f = (zh: string, en: string) => m("finale", zh, en);
  return {
    start: m("recap"), thread: r("连成一条线", "into one line"), copy: r("开始抄写自己", "began to copy"), mistake: r("抄得不太准", "It wasn't very accurate"),
    spread: r("于是", "and so there was"), skin: r("它裹上一层皮", "It wrapped itself"),
    battery: r("皮，成了", "and the skin became"), letters: r("它把做法", "It wrote its recipes"),
    read: r("照着字母", "and built machines"), build: r("造出一台台机器", "built machines"),
    host: r("一个细胞，吞下", "One cell swallowed"), swallow: r("吞下另一个", "swallowed another"),
    stay: r("没有消化", "and didn't digest it"), parents: r("爸爸和妈妈", "Mothers and fathers"),
    shuffle: r("学会了洗牌", "began to shuffle"), egg: r("一个细胞长成", "One cell grew"),
    child: r("长成身体", "grew into a body"), grow: r("长大", "It got big"),
    breath: r("喘气", "it breathed"), learn: r("学会了记住", "it learned to remember"),
    stray: r("总有想单干的", "There were always some"), alone: r("想单干的", "wanted to go it alone"),
    held: r("都被管住了", "they were kept in line"),
    pick: u("随便挑一个细胞", "Pick any cell"), back: u("顺着它往回走", "and follow it back"),
    one: u("走到一个受精卵", "Back to one fertilized egg"),
    pair: u("走到你的爸爸妈妈", "Back to your mother"), shore: u("走过第一只", "Past the first fish"),
    soup: u("一直走回那锅汤", "all the way back"), line: u("这条线", "In four billion years"),
    years: u("四十亿年", "In four billion years"), broken: u("只要断一次", "Break it anywhere"),
    absence: u("就没有你", "and there's no you"), now: u("而现在", "And now"), here: u("在它的这一头", "here at this end"),
    person: u("有人正看着", "somebody is watching"), wonder: u("想弄明白", "trying to work out"),
    origin: u("自己是怎么来的", "where they came from"),
    last: m("finale"), write: f("也才刚刚动手改它", "and only just begun"),
    open: f("它接下来", "Where does it go"), next: f("番外篇", "One more film"),
    future: f("接下来的四十亿年", "The Next Four Billion Years"), end: m("end"), finish: m.end("end"),
  };
}
export type Score = ReturnType<typeof score>;

// Positions on the same long sheet as the animals and molecules. A little
// forward travel between phrases keeps the camera from stopping at each one.
type Stop = [number, number];
function glide(t: number, stops: Stop[]) {
  for (let i = 1; i < stops.length; i++) {
    const [a, x] = stops[i - 1], [b, y] = stops[i];
    if (t >= b) continue;
    const k = clamp((t - a) / (b - a));
    return lerp(x, y, k - .41 * sin(k * PI * 2) / (PI * 2));
  }
  return stops[stops.length - 1][1];
}

function travel(t: number, p: Score) {
  const x = glide(t, [
    [p.start, 0], [p.copy, 6], [p.mistake, 35], [p.skin, 82], [p.battery, 95],
    [p.letters, 248], [p.letters + .62, 464], [p.read, 569], [p.read + .55, 842], [p.host, 983], [p.host + .57, 1452],
    [p.stay + .47, 1490], [p.parents, 1610], [p.parents + .56, 1943], [p.shuffle, 1981], [p.egg, 2140],
    [p.child, 2340], [p.grow, 2650], [p.learn, 2970], [p.stray, 3250],
    [p.alone + .73, 3560], [p.held, 3590], [p.pick, 3590], [p.back, 3728],
    [p.one + .74, 3200], [p.pair + .83, 2590], [p.shore + .8, 2070],
    [p.soup + .81, 1460], [p.line + .6, 1120],
  ]);
  const zoom = through(t, [p.start, 1.08], [p.copy, 2.49], [p.skin, 1.04], [p.battery, 1],
    [p.letters - .36, .94], [p.letters + .68, 1.07], [p.read, 1], [p.held, 1], [p.back, 1.39], [p.one, 1]);
  const y = through(t, [p.start, 251], [p.skin, 260], [p.battery, 228], [p.letters - .26, 215], [p.letters + .76, 258], [p.read, 270]);
  const tip = glide(t, [
    [p.start, -269], [p.thread, -105], [p.copy, 0], [p.mistake, 82], [p.spread, 165], [p.skin, 197], [p.battery, 215],
    [p.letters, 340], [p.read, 741], [p.read + .92, 930], [p.host, 1110], [p.swallow + .46, 1415],
    [p.stay + .3, 1572], [p.parents, 1795], [p.shuffle, 2040], [p.egg, 2300],
    [p.child, 2450], [p.grow, 2810], [p.learn, 3080], [p.stray, 3440], [p.alone + .7, 3590],
    [p.held + .67, 3619], [p.pick, 3625], [p.back, 3728],
  ]);
  return { x, y, zoom, tip };
}
export type View = ReturnType<typeof travel>;

function thread(c: Pen, t: number, from: number, to: number, point: number, y: (x: number) => number, width = 1) {
  if (to <= from) return;
  const path = new Path2D();
  for (let x = from; x < to; x += 2) path.lineTo(x, y(x));
  path.lineTo(to, y(to));
  c.lineJoin = c.lineCap = "round";
  // Gold ink keeps the white filament visible even over pale water.
  line(c, path, wash(black, .37), width * 5.6);
  line(c, path, amber, width * 4.1);
  line(c, path, silk, width * 2.2);
  const py = y(point);
  const wave = 1 + .09 * sin(4 * t);
  for (const [r, a] of [[22, .055], [16, .1], [11, .22], [8, .47]]) dot(c, point, py, r * wave * width, wash(C.energy, a));
  dot(c, point, py, 5.8 * width, C.card);
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = score(m);
  if (t >= p.end) return card(c, t, p);
  if (t >= p.now) return home(c, t, p);

  const v = travel(t, p);
  c.drawImage(ground("night"), 0, 0, W, H);
  if (t < p.one) procession(c, t, p, v);
  if (t > p.back) memories(c, t, p, v);
  const dark = ease(t, p.back, 1.14);
  const straight = ease(t, p.soup + .3, p.line - p.soup + .5);
  const tip = (v.tip - v.x) * v.zoom + 480;
  // From here on we see the light travelling back over an existing strand.
  const point = through(t, [p.back, 480], [p.one, 439], [p.soup, 356], [p.line, 210],
    [p.broken, 650], [p.now, 208]);
  const curve = (x: number) => lerp(270 + (height(v.x + (x - 480) / v.zoom) - v.y) * v.zoom,
    nightLine(x, t - p.now), straight);
  const shine = ease(t, p.start, .53);
  const rekindle = ease(t, Math.max(p.absence + .35, p.now - .88), .32);
  const broken = ease(t, p.broken, .48) * (1 - rekindle);
  const boundary = 468 - 29 * (t - p.broken);
  const end = Math.min(963, tip);
  faded(c, shine, () => {
    const stop = lerp(end, boundary - 23, broken);
    thread(c, t, -3, stop, t < p.back ? tip : Math.min(stop, point), curve, 1.15 - .22 * dark);
    faded(c, ease(t, p.soup, .9) * (1 - ease(t, p.now - .3, .3)), () => {
      // The camera passes successive generations. Extinguish the broken
      // link, then all the ones that depended on it.
      for (let j = -9; j <= 10; j++) {
        const x = boundary + 71 * j;
        const out = ease(t, p.broken + Math.max(0, j) * .086, .36);
        const k = j < 0 ? 1 : 1 - out * (1 - rekindle);
        const y = curve(x);
        const r = 6 + 4 * (.5 + .5 * cos(t * 1.86 - j * .61));
        dot(c, x, y, r, wash(C.machine, .36));
        faded(c, k, () => {
          dot(c, x, y, r * 1.9, wash(amber, .22));
          dot(c, x, y, r, amber);
          dot(c, x, y, r * .6, C.card);
        });
      }
    });
  });
  say(c, tr("四十亿年", "Four billion years"), 480, 153, {
    size: 54, weight: 600, serif: true, color: C.paper, halo: false,
    alpha: ease(t, p.years, .56) * (1 - ease(t, p.broken, .78)),
  });
}

function nightLine(x: number, age: number) {
  return 277 + 31 * sin((x - 120) * .007 - age * .28) + 13 * sin(x * .012 - age * .46);
}

function home(c: Pen, t: number, p: Score) {
  const see = ease(t, p.here, p.wonder - p.here);
  const leave = ease(t, p.open + .33, p.next - p.open + .44);
  const age = t - p.now;
  const z = lerp(1.75, 1, see);
  const x = lerp(397, 480, see), y = lerp(221, 270, see);
  const ink = (q: Pen) => {
    q.save();
    q.translate(480, 270);
    q.scale(z, z);
    q.translate(-x, -y);
    evening(q, age, see, () => writing(q, t, p));
    q.restore();
  };
  if (leave < 1) ink(c);
  dissolve(c, leave, q => {
    water(q, t);
    molecules(q, t, .64);
  });
  // The edges of the dark frame are the edges of the monitor. Its line
  // goes on past the bezel, into the room, then out over the water.
  const yAt = (u: number) => {
    const onScreen = (u - 480) / z + x;
    const h = 221 + (nightLine(480 + 1.75 * (onScreen - 397), age) - 270) / 1.75;
    const nape = 383 - 34 * cos((onScreen - 206) * .014);
    const a = (1 - ease(onScreen, 172, 196)) * see;
    const read = ease(t, p.wonder, .95);
    const desk = lerp(h, 218, read * ease(onScreen, 199, 99));
    const follow = lerp(desk, nape, a);
    const horizon = 158 + lerp(41, 12, ease(t, p.next, p.future - p.next + 1.42)) * sin(u * .009 - age * .55);
    return lerp(270 + (follow - y) * z, horizon, leave);
  };
  const tip = through(t, [p.now, 208], [p.person + .64, 203], [p.wonder, 210], [p.origin + .73, 405],
    [p.last, 460], [p.write, 488], [p.write + .86, 488], [p.open, 635], [p.next + .34, 993]);
  const edge = Math.max(tip, Math.min(963, 480 + (676 - x) * z));
  thread(c, t, -3, edge, tip, yAt, .79);
  bonusTitle(c, t, p);
}

function writing(c: Pen, t: number, p: Score) {
  // On the screen, the first dot makes the first copy once more.
  const read = ease(t, p.last, .6);
  const first = { x: 415, y: 218, r: 57, colour: PALE() };
  const k = ease(t, p.origin, 1.54);
  const { child, waist } = bud(first, 544, 218, first.colour, k);
  dissolve(c, ease(t, p.wonder, .74) * (1 - read), q => cells(q, k ? [first, child] : [first], [waist]));
  const change = ease(t, p.write + .07, .58);
  const focus = ease(t, p.write, .33);
  const seq = change < .5 ? "ATGCACT" : "ATGGACT";
  faded(c, read * (1 - ease(t, p.open + .22, .59)), () => {
    dna(c, [[334, 218], [642, 218]], {
      seq, strands: [C.water, C.water],
      mark: i => ({ highlight: i === 3 ? focus : 0, missing: i === 3 ? 4 * change * (1 - change) : 0 }),
    });
  });
}

function bonusTitle(c: Pen, t: number, p: Score) {
  say(c, tr("番外篇：接下来的四十亿年", "Bonus: The Next Four Billion Years"), W / 2, 104,
    { color: C.paper, halo: false, size: 44, weight: 600, serif: true, alpha: ease(t, p.future, .79) });
}

function card(c: Pen, t: number, p: Score) {
  water(c, t);
  c.fillStyle = wash(C.membrane, .24 * ease(t, p.end, .86));
  c.fillRect(0, 0, W, H);
  molecules(c, t, .82);
  faded(c, 1 - .62 * ease(t, p.end + .1, 1.42), () => thread(c, t, -3, 963, 998,
    x => 158 + 12 * sin(x * .009 - (t - p.now) * .55), .79));
  bonusTitle(c, t, p);
  say(c, tr("四十亿年 · 一门从第一性原理讲起的生物课", "Four Billion Years · a biology course from first principles"),
    W / 2, 414, { color: C.paper, halo: false, size: 24, alpha: ease(t, p.end + 1.6, .9) });
  c.fillStyle = wash(black, .96 * ease(t, p.finish - 1, .95));
  c.fillRect(0, 0, W, H);
}
