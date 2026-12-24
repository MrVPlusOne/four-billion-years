// One changing enemy. The two columns stay on the same sides from the
// experiment through the last row of locks.
import { lang, tr } from "../../i18n";
import { dot, fill, line, type Pen } from "../../sims/illustration";
import { specimens } from "../../sims/redqueen-art";
import { bacterium, chromosomePair } from "../cells";
import type { Moments } from "../film";
import { C, clamp, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { culture, worm } from "./worms-art";

function plan(m: Moments) {
  const q = (zh: string, en: string) => m("worms", zh, en);
  const a = (zh: string, en: string) => m("redqueen", zh, en);
  return {
    start: m("worms"), year: q("二〇一一年", "In twenty eleven"), two: q("有人养了两组", "researchers raised"),
    one: q("一组，只能", "In one"), self: q("只能自己给自己受精", "each worm could only"),
    deal: q("牌照样洗", "They still shuffled"), swap: q("可洗来洗去", "but only the cards"),
    other: q("另一组", "In the other"), mate: q("要跟别的虫子交配", "the worms had to mate"),
    then: q("然后", "Then they"), germ: q("放进去一种", "let in a germ"),
    change: q("虫子一代一代地变", "As the worms changed"), follow: q("细菌也跟着变", "the germ changed too"),
    // The quiz starts with speech, after the pause at the clause
    // boundary. Read the first instant from two points inside the clause.
    ask: 2 * q("能靠自己的那几群", "hat happened to the worms") - q("靠自己的那几群", "at happened to the worms"),
    out: m("redqueen"), twenty: a("二十代以内", "Within twenty generations"), gone: a("一群也没剩", "not one group"),
    live: a("能交配的", "Every group that could mate"), fixed: a("要是不让细菌跟着变", "And if the germ"),
    safe: a("一群也没有死光", "nobody died out"), danger: a("所以", "So the deadly thing"),
    enemy: a("是一个追着你变的敌人", "an enemy that keeps changing"),
    key: a("它的钥匙", "It's always trying"), lock: a("一直在试你的锁", "new keys in your lock"),
    family: a("自己给自己受精", "If you only ever"), next: a("一代一代下来", "then generation by generation"),
    same: a("两份基因越来越一样", "your two copies"), fewer: a("能洗出的花样", "and there's less"),
    fit: a("它配好一把", "One key"), open: a("就能打开一大片", "open a whole"),
    shuffle: a("跟别人洗一次牌", "Shuffle with somebody else"), children: a("孩子们的锁", "your children's locks"),
    different: a("就各不相同", "are all different"),
  };
}
type Plan = ReturnType<typeof plan>;

const title = { size: 26, weight: 660, halo: false } as const;
const name = (right: boolean) => right ? tr("跟别的虫子交配", "With a mate") : tr("自己给自己受精", "Self-fertilization");
const accent = mix(C.selfish, C.ink, .22);

function experiment(c: Pen, t: number, p: Plan) {
  const age = t - p.start;
  const retreat = p.two - .32, wide = p.one - .45;
  const pull = ease(t, retreat, wide - retreat);
  const controls = ease(t, p.fixed, Math.min(1.67, p.safe - p.fixed));
  const focus = during(t, p.ask - .57, p.out + .98, .57);
  const captions = 1 - ease(t, p.enemy - .23, .45);
  // The stage moves all the art left as it uncovers the choices. Let the
  // second dish leave, keeping the one under discussion in full view.
  const room = ease(t, p.ask, .7) * (1 - ease(t, p.out - .1, .6));
  const lost = clamp((t - p.out - .29) / (p.gone + .24 - p.out));
  const germ = p.germ + .43;
  const grow = through(t, [germ, 0], [p.change, .68], [p.follow, .77], [p.ask, 1]);
  const diameter = lerp(430, 215, controls);
  const join = lerp(234, 217, controls);
  const talkLeft = during(t, p.one, p.other + .51, .84);
  const single = Math.max(1 - ease(t, p.two, 1.14), talkLeft);
  const talkRight = during(t, p.other, p.then + .4, .72);
  const lookRight = during(t, p.live, p.fixed, .67);

  for (const right of [false, true]) {
    const rest = 1 - .55 * (right ? talkLeft : talkRight + .57 * lookRight);
    const x = 480 + (right ? 1 : -1) * join + (right ? 465 * (1 - pull) : 16 * focus + 212 * room);
    const y = lerp(279, 170, controls);
    const seen = right ? ease(t, lerp(retreat, wide, .7), .57) * (1 - focus) : 1;
    const zoom = (right ? 1 : lerp(2.65, 1, pull)) * diameter / 430;
    faded(c, seen * rest, () => {
      c.translate(right ? x : lerp(480, x, pull), y - (right ? 0 : (1 - pull) * 107));
      c.scale(zoom, zoom);
      culture(c, age, right, right ? talkRight : single, grow, right ? 0 : lost);
      if (!right) {
        const reveal = during(t, p.deal, p.other + .12, .54);
        const exchange = ease(t, p.swap, Math.min(1.4, p.other - p.swap - .75));
        faded(c, reveal, () => chromosomePair(c, 0, -69, 248, { t: age, crossings: [.54], exchange }));
      }
    });
    say(c, name(right), x, 42, { ...title, alpha: ease(t, right ? p.mate : p.self) * seen * rest * captions });
    faded(c, ease(t, p.fixed + .87, .79) * (1 - .67 * ease(t, p.danger, .71)), () => {
      c.translate(x, lerp(420, 393, controls));
      c.scale(.5, .5);
      culture(c, age, right, 0, 1, 0, true);
    });
  }

  say(c, "2011", 480, 52, { size: 42, weight: 690, alpha: during(t, p.year, lerp(retreat, wide, .54), .29) });
  faded(c, during(t, p.germ, p.follow, .5), () => {
    bacterium(c, 480, 78, 94, { t: age, angle: -.3 + .06 * Math.sin(age), colour: C.selfish });
    say(c, tr("细菌", "Bacteria"), 480, 134, { size: 22, weight: 650, color: accent });
  });
  faded(c, during(t, p.out + .42, p.fixed + .42, .43), () => {
    const zh = lang() === "zh";
    const size = lerp(44, 54, ease(t, p.twenty));
    const y = zh ? 87 : 108;
    say(c, tr("第", "Generation"), zh ? 426 : 480, zh ? y : 58, { ...title, size: zh ? 26 : 23 });
    say(c, tr("代", ""), 534, y, title);
    say(c, String(Math.floor(20 * lost)), 480, y, { size, weight: 740, halo: false });
  });
  const labels = { size: 23, weight: 640, color: accent, halo: false };
  const read = ease(t, p.fixed + .88) * captions;
  say(c, tr("细菌跟着变", "Germ changes"), 480, 170, { ...labels, alpha: read });
  say(c, tr("细菌不变", "Germ unchanged"), 480, 393, { ...labels, alpha: read * (1 - .67 * ease(t, p.danger, .71)) });
}

// The article's two-slot hardware, with a shackle that lifts clear of the
// right socket on a match. Invert the pair together so the lock hangs above
// the key. The four combinations mean exactly what they will in the chase.
const hardware = new WeakMap<Pen, ReturnType<typeof specimens>>();
const steel = mix(C.machine, C.ink, .64);

function shackle(c: Pen, open: number) {
  c.save();
  c.translate(-14, 9 + open * 6);
  c.rotate(open * .31);
  const loop = new Path2D("M0 -3V10C0 29 28 29 28 10V-1");
  line(c, loop, steel, 7.4);
  line(c, loop, C.machine, 5.3);
  for (let i = 3; i <= 12; i += 1.7) {
    line(c, `M26 ${i}l3.9 -2.1`, wash(steel, .67), .42);
  }
  c.translate(-.94, 0);
  line(c, loop, wash(C.water, .75), 1.3);
  c.restore();
}

// The file passes across one tooth, leaving a few filings behind it.
function file(c: Pen, left: boolean, k: number) {
  if (k <= 0 || k >= 1) return;
  faded(c, during(k, 0, 1, .21), () => {
    if (!left) c.scale(-1, 1);
    c.translate(-12.5 + 8 * Math.sin(2 * Math.PI * k), lerp(.66, -1, k));
    c.rotate(-.045);
    const blade = new Path2D("M-16 0L33 0V3.9L-16 2.7Z");
    fill(c, blade, mix(C.machine, C.paper, .55));
    line(c, blade, steel, .7);
    for (let i = -13; i < 30; i += 1.7) line(c, `M${i} .5l2.3 2.2`, C.machine, .46);
    line(c, "M33 2.5H46", steel, 5.8);
    for (let i = 0; i < 9; i++) {
      const u = clamp((k - .26 - .03 * i) * 2);
      if (u > 0) dot(c, 10 * Math.sin(i * 3.6) * u, -12 * u * u, .54, C.selfish);
    }
  });
}

function stamps(c: Pen) {
  let art = hardware.get(c);
  if (!art) hardware.set(c, art = specimens(c));
  return art;
}

function lock(c: Pen, x: number, y: number, size: number, kind: number, open: number,
  key: { kind: number; gap: number; alpha: number; filing?: number }, joined = 1) {
  c.save();
  c.translate(x, y);
  c.scale(size, -size);
  faded(c, joined, () => shackle(c, open));
  stamps(c).lock(0, 0, kind, 1);
  faded(c, key.alpha, () => {
    c.translate(0, -key.gap);
    stamps(c).key(0, -14, key.kind, 1);
    const filing = key.filing ?? 0;
    file(c, key.kind === 3 || (key.kind === 1 && filing >= .5), filing);
  });
  c.restore();
}

function copies(c: Pen, t: number, p: Plan) {
  const self = ease(t, p.family, .84);
  const age = t - p.start;
  const shift = ease(t, p.enemy + .54, p.key - p.enemy);
  const x = lerp(480, 245, shift);
  worm(c, age, x, 137 - 6 * self, lerp(478, 397, shift) - 95 * self, -.15, 0);
  faded(c, 1 - self, () => {
    say(c, tr("线虫", "Worm"), x, 254, { ...title, alpha: 1 - ease(t, p.family, .35) });
    bacterium(c, x, 363, 256 - 38 * shift, { t: age, colour: C.selfish, angle: -.19 + .05 * Math.sin(age) });
    say(c, tr("细菌", "Bacterium"), x, 457, { ...title, color: accent });
  });
  say(c, name(false), 245, 42, { ...title, alpha: self });
  // Three successive generations in one family. At the middle step only
  // the right part of the pair still differs.
  [p.family, p.next, p.same].forEach((at, i) => {
    faded(c, ease(t, at + (i ? 0 : .39), .69), () => {
      const y = 236 + 98 * i;
      if (i) line(c, `M245 ${y - 61}v21m-6 -6l6 6 6 -6`, steel, 2.1);
      chromosomePair(c, 245, y, 246, { t: age });
      if (i > 0) {
        c.beginPath();
        c.rect(85, y - 42, i === 1 ? 189 : 320, 84);
        c.clip();
        chromosomePair(c, 245, y, 246, { t: age, colours: [C.membrane, C.membrane] });
      }
    });
  });
}

const small = 2.67, top = 196, bottom = 393;
// The opening wave reaches the last shackle .86 s after the first word.
const newFamily = (p: Plan) => Math.max(p.shuffle, p.open + .86 + 1.5);

// Start with two all-round and two all-pointed pairs. Trade just the
// left pieces of one pair of each. The other two remain as they were.
function deal(c: Pen, t: number, p: Plan, col: number, row: number, x: number, y: number) {
  const trade = newFamily(p) + .41, end = Math.max(trade + 1.09, p.children);
  const k = .5 - .5 * Math.cos(Math.PI * clamp((t - trade) / (end - trade)));
  if (k < 1) {
    for (const left of [false, true]) {
      const moves = left && col === 2;
      const dx = moves ? (row ? -3 : -84) * Math.sin(k * Math.PI) : 0;
      const dy = moves ? (top - bottom) * (row ? 1 : -1) * k : 0;
      c.save();
      c.translate(x + dx, y + dy);
      c.scale(small, -small);
      c.beginPath();
      c.rect(left ? -26 : 0, -13, 26, 26);
      c.clip();
      stamps(c).lock(0, 0, row ? 3 : 0, 1);
      c.restore();
    }
    return;
  }
  const kind = col === 2 ? (row ? 1 : 2) : (row ? 3 : 0);
  const tryAt = Math.max(end + .19, p.different - .97);
  const test = ease(t, tryAt, .48);
  const opens = kind === 0 ? ease(t, tryAt + .34, .42) : 0;
  const key = { kind: 0, gap: lerp(12, kind ? 5.6 : 0, test), alpha: ease(t, end, .38) };
  lock(c, x, y, small, kind, opens, key, ease(t, end, .33));
}

function keys(c: Pen, t: number, p: Plan) {
  const wall = ease(t, p.fewer, Math.min(1.72, p.fit - p.fewer));
  const first = lerp(p.family, p.next, .54);
  const filed = Math.min(first + 1.04, lerp(first, p.same, .64));
  const filing = clamp((t - first) / (filed - first));
  const finish = clamp((t - p.fit) / Math.min(.85, p.open - p.fit + .15));
  const shape = filing < .5 ? 3 : finish < .5 ? 1 : 0;
  const held = through(t, [p.lock, 17], [p.family - .57, 2.2], [p.family, 2.2],
    [first, 17], [filed, 17], [p.same, 2.2], [p.fewer, 2.2], [p.fit, 16]);
  const neighbours = ease(t, p.fewer + .72, .74);
  const rightSide = ease(t, newFamily(p), .73);
  faded(c, 1 - ease(t, p.fewer, .75), () => copies(c, t, p));
  say(c, name(false), lerp(480, 245, rightSide), 42, { ...title, alpha: neighbours });
  say(c, name(true), 715, 42, { ...title, alpha: rightSide });

  // The central lock becomes one in a wall. A single fit spreads out in
  // a wave. The next family deals all four arrangements of the two slots.
  for (let i = 0; i < 8; i++) {
    const col = i % 4, row = Math.floor(i / 4), main = i === 2;
    const x = [163, 360, 644, 841][col], y = row ? bottom : top;
    const delay = (Math.abs(col - 2) + row) * .11;
    const hit = ease(t, p.open + delay - .14, .43);
    const open = ease(t, p.open + .13 + delay, .4);
    const change = col >= 2 ? ease(t, newFamily(p), .43) : 0;
    const show = main ? ease(t, p.key, .59) : neighbours;
    faded(c, show * (1 - change), () => {
      const z = main ? lerp(5.68, small, wall) : small;
      const gap = (main ? held : 12) * (1 - hit);
      const alpha = main ? 1 : ease(t, p.open + delay - .16, .4);
      const key = { kind: shape, gap, alpha, filing: main ? (filing < 1 ? filing : finish) : 0 };
      lock(c, main ? lerp(685, x, wall) : x, main ? lerp(232, y, wall) : y, z, 0, open, key);
    });
    faded(c, change, () => deal(c, t, p, col, row, x, y));
  }
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.drawImage(ground(), 0, 0, 960, 540);
  const reveal = ease(t, p.enemy, Math.min(.98, p.key - p.enemy));
  faded(c, 1 - reveal, () => experiment(c, t, p));
  faded(c, reveal, () => keys(c, t, p));
}
