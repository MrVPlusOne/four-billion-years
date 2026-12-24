// Follow one profile until the enemy catches up. Then follow another
// through two peaks and try those very keys on both generations of locks.
import { lang, tr } from "../../i18n";
import { bloom, dot, grain, line, plate, type Pen } from "../../sims/illustration";
import { seeded } from "../../sims/random";
import { specimens } from "../../sims/redqueen-art";
import { chase } from "../../sims/redqueen-model";
import type { Moments } from "../film";
import { C, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import { lookingGlass } from "./chase-glass";

const rounds = chase({ single: false, clone: false, fixed: false }, 47);
const blue = mix(C.membrane, C.ink, .28), red = mix(C.selfish, C.ink, .2);
const steel = mix(C.machine, C.paper, .44);

// Turn the course key teeth up. In this view one can also see the bow
// spring clear of the lock when the blade seats against both shoulders.
function hardware(c: Pen) {
  const art = specimens(c);
  function arch(x: number, y: number, size: number, open = 0) {
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    // Keep the ends behind the casing even when the whole lock fades.
    c.beginPath();
    c.rect(-33, -52, 66, 40);
    c.clip();
    c.translate(-15, -10 - open * 2);
    c.rotate(-.77 * open);
    const bow = "M0 5V-2C0-23 30-23 30-2V3";
    line(c, bow, C.ink, 6.7);
    line(c, bow, steel, 4.9);
    line(c, "M-1.3-2C-1-14 9-19 17-19", C.paper, .82);
    line(c, "M27 0h6", C.inkSoft, .82);
    c.restore();
  }
  function lock(x: number, y: number, kind: number, size: number, open = 0) {
    arch(x, y, size, open);
    c.save();
    c.translate(x, y);
    c.scale(1, -1);
    art.lock(0, 0, kind, size);
    c.restore();
  }
  function key(x: number, y: number, kind: number, size: number) {
    c.save();
    c.translate(x, y);
    c.scale(1, -1);
    art.key(0, 0, kind, size);
    c.restore();
  }
  return { lock, key };
}
type Art = ReturnType<typeof hardware>;
const stamps = new WeakMap<Pen, Art>();

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("chase", zh, en);
  const a = (zh: string, en: string) => m("alice", zh, en);
  return {
    try: at("是怎么跑起来的", "the chase gets going"),
    four: at("锁有四种", "There are four"), left: at("左边", "Each side"),
    point: at("就是尖口", "or pointed"), right: at("右边", "or pointed"),
    first: at("开头", "At the start"), common: at("双圆的锁最多", "locks that are round"),
    fits: at("能开它的那把钥匙", "So the kind of key"), breed: at("就发了财", "does very well"),
    many: at("越来越多", "and soon"), generations: at("没过几代", "A few generations"),
    ten: at("十把钥匙里", "nine keys"), nine: at("有九把", "nine keys"),
    then: at("可这时候", "But by then"), rare: at("双圆的锁，早就", "hardly any"),
    gone: at("早就被开得", "They've been opened"), other: at("轮到别的锁", "Other locks"),
    after: at("钥匙再追", "The keys go"), late: at("又晚了", "and they're late"),
    today: at("拿今天的钥匙", "Take today's keys"), past: at("去开几代以前", "to the locks"),
    open: at("大多都能打开", "and they open"), now: at("开今天的", "But today's locks"),
    stuck: at("常常开不了", "often won't open"),
    copy: m("alice"), lost: a("哪一种丢了", "a kind that was lost"),
    fewer: a("花样越来越少", "There'd be fewer"), catch: a("钥匙早晚", "and sooner"),
    shuffle: a("只要还洗牌", "But if they shuffle"), round: a("左边拿一个圆的", "a round side"),
    sharp: a("右边配一个尖的", "a pointed side"), missing: a("早就没影的", "and a lock"),
    back: a("又冒了出来", "is back"), race: a("谁也跑不赢谁", "Neither side"),
    glass: a("这有点像", "It's a bit like"), run: a("你得拼命地跑", "it takes all"),
    name: a("这个想法", "this idea is called"),
  };
}
type Plan = ReturnType<typeof plan>;

function legend(c: Pen, art: Art, t: number, p: Plan) {
  const spread = ease(t, p.four, 1.08), fit = ease(t, p.try, .7);
  const emphasis = during(t, p.left, p.first, .32);
  const right = ease(t, p.right, .4);
  const start = 1 - ease(t, p.first, .6);
  const x = lerp(480, 275, spread), y = lerp(243 + 56 * fit, 180, spread);
  const s = lerp(6, 4.54, spread);
  faded(c, start * (1 - spread), () => art.key(x, y + (14 + 12 * (1 - fit)) * s, 0, s));
  for (const kind of [3, 2, 1, 0]) {
    const u = kind & 2 ? 960 - x : x, v = kind & 1 ? y + 220 * spread : y;
    const point = ease(t, p.point, .37);
    faded(c, start * (kind ? ease(spread, .5, .5) : 1), () => {
      art.lock(u, v, kind, s, ease(fit, .74, .26) * (1 - spread));
      // Mandarin visits each side in turn. English names the two shapes.
      for (const side of [-1, 1]) {
        const sharp = kind & (side < 0 ? 2 : 1);
        const k = lang() === "en" ? (sharp ? point : 1 - point)
          : side < 0 ? (1 - right) * (sharp ? point : 1) : right;
        faded(c, emphasis * k, () => ring(c, u + side * 12.5 * s, v + 29, 52, 43, 1, C.selfish));
      }
    });
  }
}

// Place the boundaries between kinds at the actual cumulative frequencies.
// Each place in a row represents the midpoint of one equal share.
function kindAt(weights: number[], q: number) {
  return weights.findIndex(v => (q -= v) < 0);
}

// Keep survivors in their places between samples. Arrange the ranks so
// each growing family has a neighbouring space for its young.
const ranks = [15, 5, 3, 13, 9, 14, 6, 4, 2, 1, 11, 0, 7, 12, 10, 8];
const families: number[][] = [];
for (const n of [0, 2, 4, 5, 6, 7]) {
  const row = ranks.map((_, i) => kindAt(rounds[n].locks, (i + .5) / 16));
  const previous = families[families.length - 1];
  previous?.forEach((kind, i) => {
    if (row[i] === kind) return;
    const j = row.findIndex((v, j) => v === kind && previous[j] !== kind);
    if (j >= 0) [row[i], row[j]] = [row[j], row[i]];
  });
  families.push(row);
}

function crowd(c: Pen, art: Art, t: number, p: Plan) {
  const r = through(t, [p.breed, 0], [p.many, 2], [p.generations, 3],
    [p.ten, 4], [p.nine + .36, 5], [p.then + .35, 7]);
  const n = Math.floor(r), k = r - n;
  const spotlight = during(t, p.fits, p.then + .5, .6);
  const few = during(t, p.rare, p.other + .3, .54);
  const travel = ease(t, p.fits + .12, 1.02) * (1 - ease(t, p.breed, .78));
  const width = 1.6;
  // Give each departure and birth its own time, even when "nine" and
  // "ten" are spoken together. The last double-round lock is at rank 0.
  const beats = [p.breed, p.generations, lerp(p.generations, p.nine + .44, .5),
    p.nine + .44, p.then, p.rare + .27];
  const start = beats.slice(1, -1).filter(at => t >= at).length;
  const step = clamp((t - beats[start]) / (beats[start + 1] - beats[start]));
  const old = families[start], next = families[start + 1];
  const dim = .47 * during(t, p.common, p.other, .6) + .28 * during(t, p.gone, p.other, .4);
  for (const [i, rank] of ranks.entries()) {
    const kind = old[rank], child = next[rank];
    const x = 102 + (i % 8) * 108;
    const y = 98 + Math.floor(i / 8) * 114 + Math.sin(t * 1.5 + i) * 2;
    const active = rank === 0;
    // The first key opened this lock too. Its replacement happens to
    // inherit two round slots from the family beside it.
    const first = active && !start;
    const leaving = first || kind !== child;
    const gone = leaving ? ease(step, .23, .26) : 0;
    faded(c, (1 - gone) * (kind ? 1 - dim : 1), () => {
      const opened = first ? ease(t, p.fits + .88, .26) : leaving ? ease(step, .05, .22) : 0;
      const size = width * (1 - .38 * gone), drop = y + 23 * gone;
      art.lock(x, drop, kind, size, opened);
      if (leaving && !first) faded(c, ease(step, 0, .15), () => art.key(x, drop + 14 * size, kind, size));
      if (kind === 0) faded(c, few, () => ring(c, x, y - 15, 55, 54, few, blue));
    });
    if (active) {
      const s = lerp(1.88, width, travel);
      art.key(lerp(496, x, ease(travel, 0, .53)), lerp(307, y + 14 * s, travel), 0, s);
    }
    if (!leaving || step <= .51) continue;
    // The first mixed offspring inherit a round side from a double-round
    // parent. Later a surviving neighbour already has the whole profile.
    const parent = ranks.findIndex((v, j) => old[v] === (start ? child : 0)
      && Math.abs(i % 8 - j % 8) + Math.abs((i >> 3) - (j >> 3)) === 1);
    const grow = .5 - .5 * Math.cos(Math.PI * (step - .51) / .49);
    const dx = (parent % 8 - i % 8) * 54, dy = ((parent >> 3) - (i >> 3)) * 57;
    faded(c, ease(grow, 0, .19) * (child ? 1 - dim : 1), () => {
      art.lock(x + dx * (1 - grow), y + dy * (1 - grow), child, width * (.22 + .78 * grow));
    });
  }
  // An expanding family. Each new key rises from its nearest neighbour.
  const order = [2, 1, 3, 0, 4, 7, 6, 8, 5, 9];
  const slot = (i: number) => [148 + (i % 5) * 174, i < 5 ? 307 : 381];
  for (let rank = 1; rank < order.length; rank++) {
    const q = (rank + .5) / 10;
    const before = kindAt(rounds[n].keys, q), after = kindAt(rounds[n + 1].keys, q);
    const i = order[rank], [x, y] = slot(i);
    const [u, v] = slot(i < 5 ? i - Math.sign(i - 2) : i - 5);
    const change = before === after ? 0 : k;
    faded(c, (1 - change) * (before ? 1 - .64 * spotlight : 1), () => art.key(x, y, before, 1.88));
    faded(c, change * (after ? 1 - .64 * spotlight : 1), () =>
      art.key(after ? x : lerp(u, x, k), lerp(after ? y : v, y, k) - 12 * Math.sin(k * Math.PI), after, 1.88));
  }
  say(c, "9 / 10", 480, 445, { size: 52, weight: 720, color: red, alpha: during(t, p.nine, p.gone, .43) });
}

// A later wave of the pointed-round profile. Vertical guides keep the
// generations aligned even though the two peaks are four rounds apart.
function waves(c: Pen, art: Art, t: number, p: Plan) {
  const at = through(t, [p.other, 37], [p.after, 42], [p.late, 46]);
  const x = (r: number) => 98 + (r - 37) * 84;
  for (const [side, base, ink, peak] of [["locks", 211, C.membrane, 42], ["keys", 458, C.selfish, 46]] as const) {
    const y = (r: number) => {
      const j = Math.floor(r);
      return base - lerp(rounds[j][side][2], rounds[j + 1][side][2], r - j) * 133;
    };
    const d = new Path2D();
    for (let j = 37; j <= at; j++) d.lineTo(x(j), y(j));
    d.lineTo(x(at), y(at));
    const area = new Path2D(d);
    area.lineTo(x(at), base);
    area.lineTo(x(37), base);
    const field = cached(side, () => plate(960, 154, ctx => {
      ctx.fillStyle = wash(ink, .15);
      ctx.fillRect(0, 0, 960, 154);
      bloom(ctx, x(peak), 48, 315, 85, ink, .35, peak);
      bloom(ctx, x(peak) - 50, 113, 327, 70, ink, .2, peak + 4);
      const paper = new Path2D();
      paper.rect(0, 0, 960, 154);
      grain(ctx, paper, .34);
    }));
    c.save();
    c.clip(area);
    c.drawImage(field, 0, base - 154, 960, 154);
    c.restore();
    line(c, d, ink, 4);
    line(c, `M60 ${base}H903`, wash(C.ink, .38), 1.35);
    for (let j = 37; j <= at; j++) {
      const active = j === peak;
      dot(c, x(j), y(j), active ? 6 : 3, ink);
      if (active) line(c, `M${x(j)} ${y(j) + 5}V453`, wash(ink, .46), 1.45);
    }
    const r = Math.min(peak, at);
    if (side === "locks") art.lock(x(r), y(r) - 37, 2, 2.12);
    else art.key(x(r) + 14, y(r) - 30, 2, 2.12);
  }
  drawn(c, "M518 231H854l-13-7l13 7l-13 7", 386, (at - 42) / 4, C.ink, 2.4);
  say(c, tr("晚了 4 代", "4 generations later"), 686, 258, { alpha: ease(t, p.late, .28), size: 23, weight: 650 });
}

// Six independent trials from the same model. Keep each key in its
// column while a second set of locks comes in.
function sample() {
  const random = seeded(36);
  random();
  const draw = (weights: number[]) => Array.from({ length: 6 }, () => kindAt(weights, random()));
  return { keys: draw(rounds[46].keys), past: draw(rounds[42].locks), now: draw(rounds[46].locks) };
}
const trials = sample();

function attempt(c: Pen, art: Art, x: number, y: number, lock: number, key: number, k: number) {
  const s = 1.8;
  const fit = lock === key, snap = ease(k, .65, .35);
  const motion = ease(k, 0, .72);
  art.lock(x, y, lock, s, fit ? snap : 0);
  art.key(x, y + s * lerp(40, fit ? 14 : 19.6 + 4 * snap, motion), key, s);
  if (!fit) faded(c, snap, () => {
    const u = x + 12.5 * s, v = y + 6 * s;
    const cross = `M${u - 6} ${v + 7}l12 -14m-12 0l12 14`;
    line(c, cross, C.paper, 8);
    line(c, cross, red, 4);
  });
}

function test(c: Pen, art: Art, t: number, p: Plan) {
  const rise = ease(t, p.past, .77), now = ease(t, p.now, .63);
  const y = lerp(253, 163, now), title = lerp(100, 48, now);
  say(c, tr("今天的钥匙", "Today's keys"), 480, title, { size: 29, weight: 620, color: red, alpha: 1 - ease(rise, 0, .45) });
  say(c, tr("几代以前的锁", "Locks a few generations ago"), 480, title, { size: 26, weight: 620, alpha: ease(rise, .5, .5) });
  say(c, tr("今天的锁", "Today's locks"), 480, 278, { size: 26, weight: 620, alpha: ease(now, .49, .51) });
  trials.keys.forEach((key, i) => {
    const x = 134 + 145 * i;
    const k = clamp((t - lerp(p.past, p.open, .58) - i * .115) / .63);
    // The two rows of three interleave to take their places below the locks.
    const u = 218 + Math.floor(i / 2) * 290, v = 237 + (i % 2) * 129;
    const aligned = ease(rise, .74, .26);
    faded(c, 1 - aligned, () => art.key(lerp(u, x, rise), lerp(v, 325, rise * rise), key, lerp(3.47, 1.8, ease(rise, 0, .62))));
    faded(c, aligned, () => attempt(c, art, x, y, trials.past[i], key, k));
    const second = clamp((t - lerp(p.now, p.stuck, .41) - i * .055) / .58);
    faded(c, now, () => attempt(c, art, x, 390, trials.now[i], key, second));
  });
}

function copying(c: Pen, art: Art, t: number, p: Plan) {
  const move = ease(t, p.shuffle, 1.07), x = 480 - 222 * move;
  const s = lerp(2.96, 2.66, move), step = lerp(204, 64, move);
  say(c, tr("照抄", "Copy"), x, 55, { size: 28, weight: 630 });
  for (const [i, kind] of [0, 1, 2, 3].entries()) {
    const u = x + (i - 1.5) * step;
    const lost = kind === 1 ? p.lost : kind === 2 ? p.fewer : Infinity;
    const fade = ease(t, lost + .52, .54);
    const copy = ease(t, p.copy + .57, 1.05);
    const y = lerp(177, 365, copy);
    faded(c, 1 - fade, () => art.lock(u, 177, kind, s));
    if (fade) faded(c, fade * (1 - ease(move, 0, .3)), () => {
      c.setLineDash([7, 6]);
      line(c, `M${u - 76} 140h152v74h-152Z`, C.dead, 2);
    });
    const contact = lost !== Infinity ? lost : p.catch + i * .12;
    const slide = clamp((t - contact) / .77);
    faded(c, copy * (1 - fade), () => {
      art.lock(u, y, kind, s, ease(slide, .65, .35));
      faded(c, ease(slide, 0, .43), () => art.key(u, y + s * lerp(36, 14, ease(slide, 0, .72)), kind, s));
    });
  }
}

function shuffling(c: Pen, art: Art, t: number, p: Plan) {
  const start = ease(t, p.shuffle + .23, .71);
  if (!start) return;
  line(c, "M480 35V458", wash(C.ink, .24 * start), 1.5);
  say(c, tr("洗牌", "Shuffle"), 720, 55, { size: 28, weight: 630, alpha: start });
  const s = 2.96;
  for (const side of [0, 1]) {
    const sign = side ? 1 : -1, x = 720 + sign * 110;
    const take = ease(t, side ? p.sharp : p.round, 1.07);
    const join = ease(t, p.missing, p.back - p.missing);
    faded(c, start * (1 - take * .53), () => art.lock(x, 177, side * 3, s));
    faded(c, take, () => {
      c.translate(lerp(x, 720 + sign * 23 * (1 - join), take), 177 + take * 188);
      c.beginPath();
      c.rect(0, -13 * s, sign * 26 * s, 26 * s);
      c.clip();
      art.lock(0, 0, 1, s);
    });
  }
  faded(c, ease(t, p.back, .42), () => art.lock(720, 365, 1, s));
}

export function lockArt(c: Pen) {
  let art = stamps.get(c);
  if (!art) stamps.set(c, art = hardware(c));
  return art;
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m), art = lockArt(c);
  // Give the offset and the completed lock time to register. In English
  // "Neither side" follows immediately on the heels of "is back".
  const trialsAt = Math.max(p.today, p.late + 1.78);
  const raceAt = Math.max(p.race, p.back + 1.92);
  c.drawImage(ground(), 0, 0, 960, 540);
  if (t < p.first + .6) legend(c, art, t, p);
  faded(c, during(t, p.first, p.other + .7, .63), () => crowd(c, art, t, p));
  faded(c, during(t, p.other, trialsAt + .4), () => waves(c, art, t, p));
  faded(c, during(t, trialsAt, p.copy + .45, .43), () => test(c, art, t, p));
  faded(c, during(t, p.copy, raceAt + .57, .57), () => {
    copying(c, art, t, p);
    shuffling(c, art, t, p);
  });
  faded(c, ease(t, raceAt + .15, .53), () => lookingGlass(c, art, t, p.race, p.glass, p.run, p.name));
}
