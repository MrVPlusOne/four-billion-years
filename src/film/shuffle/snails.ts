// Follow the same shell from the shallows into Lively's net, then into the count.
import { tr } from "../../i18n";
import { bloom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { specimens } from "../../sims/redqueen-art";
import { chromosomePair, petriDish } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, W, H, cached, camera, clamp, drawn, during, ease, faded, ground, lerp, mix, say, through } from "../kit";
import { shade, type Person } from "../replicators/genes-art";
import { lockArt } from "./chase";
import { pool, scoop, snail, stones, vista } from "./snails-art";

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("snails", zh, en);
  const b = (zh: string, en: string) => m("different", zh, en);
  return {
    start: m("snails"), wild: a("野外呢", "What about"), lake: a("新西兰的湖里", "In the lakes"),
    close: a("有一种小螺", "there's a little snail"), both: a("两种活法", "lives both ways"),
    clone: a("自己克隆自己", "clone themselves"),
    other: a("有的，要找", "Others"), mate: a("要找雄螺", "need a male"),
    field: a("上世纪八十年代", "In the nineteen eighties"), name: a("莱夫利", "Curtis Lively"),
    tour: a("几十个湖泊", "dozens of lakes"), scoop: a("把螺捞上来", "scooped up snails"),
    count: a("一只一只地数", "and counted") + .46,
    worm: a("带寄生虫", "Where more"), males: a("雄螺也就", "more of them were male"),
    clue: a("这只是一条线索", "It's only a clue"), direction: a("是同一个方向", "points the same way"),
    harder: a("敌人追得越紧", "The harder"), father: a("要个爸爸", "the better a deal"),
    flaws: m("different"), enemy: b("躲开追上来的敌人", "Stay ahead"),
    gifts: b("这两份好处", "People are still arguing"), clear: b("不过有一点", "But one thing"),
    shuffle: b("洗牌", "Shuffling"), kids: b("孩子更好", "better children"),
    unique: b("个个都不一样", "they're all different"),
  };
}
type Plan = ReturnType<typeof plan>;

function lockAndKey(c: Pen, x: number, y: number, k: number, height: number) {
  // The parasite's round right tooth stops on a pointed slot, as in the chase.
  const lock = cached("round-point", () => plate(166, 84, p => specimens(p).lock(83, 42, 1, 3)));
  const key = cached("round-key", () => plate(210, 102, p => specimens(p).key(132, 61, 0, 3)));
  c.save(); c.translate(x, y); c.scale(k / 3, k / 3);
  c.drawImage(lock, -83, -42, 166, 84);
  c.drawImage(key, -132, -61 - height * 3, 210, 102);
  c.restore();
}

function lab(c: Pen, t: number, p: Plan) {
  const age = t - p.start;
  c.drawImage(ground(), 0, 0, W, H);
  petriDish(c, 480, 262, 464, {
    t: age, tilt: .09, colour: C.reporterA,
    inside: () => faded(c, 1 - ease(t, p.wild, .4), () => {
      const art = lockArt(c);
      art.lock(499, 253, 1, 4.2);
      art.key(499, 253 + 4.2 * (24 - 4 * Math.cos(2.4 * age)), 0, 4.2);
    }),
  });
}

type Mark = "worm" | "male";
const pigment = { worm: C.selfish, male: C.membrane };
function sign(c: Pen, kind: Mark, x: number, y: number, size: number) {
  c.save(); c.translate(x, y); c.scale(size / 28, size / 28);
  const shape = kind === "male" ? oval(-4, 4, 9) : new Path2D("M-12 10C-4 -7 10 17 10 5C10 -6 -11 2 -9 -7Q-8 -14 7 -11");
  if (kind === "male") {
    fill(c, shape, C.paper);
    shape.addPath(new Path2D("M2 -2L13 -13M4 -13H13V-4"));
  }
  const w = kind === "male" ? 4.5 : 5.6;
  line(c, shape, C.paper, w + 4.5);
  line(c, shape, pigment[kind], w);
  c.restore();
}

function closeUp(c: Pen, t: number, p: Plan) {
  const wide = ease(t, p.both, p.clone - p.both);
  const age = t - p.close, mate = ease(t, p.other, p.mate - p.other + .61);
  const travelled = ease(t, p.close, p.field - p.close);
  camera(c, lerp(241, 480, wide), lerp(231, 270, wide), lerp(2.29, 1, wide), () => {
    stones(c, age);
    snail(c, 225 + 50 * travelled, 235 - 15 * travelled, 211, -.39 + .03 * Math.sin(age), age);
    for (const [i, [x, y, a]] of [[150, 306, 2.68], [226, 321, 2.16], [326, 306, .24]].entries()) {
      const k = ease(t, p.clone + .19 * i, .84);
      faded(c, k, () => snail(c, lerp(254, x, k), lerp(266, y, k), 74, a, age + i));
    }
    snail(c, 641, 218 + 32 * mate, 164, .41, age + 2);
    faded(c, ease(t, p.other, .57), () => snail(c, 857 - mate * 75, 322 - mate * 17, 143, -2.2, age + 4));
    faded(c, ease(t, p.mate, .48), () => sign(c, "male", 903 - mate * 75, 264 - mate * 17, 43));
  });
  const style = { size: 28, weight: 680 };
  say(c, tr("克隆", "Cloning"), 250, 404, { ...style, alpha: ease(t, p.clone) });
  say(c, tr("交配", "Mating"), 715, 404, { ...style, alpha: ease(t, p.mate) });
}

function field(c: Pen, t: number, p: Plan) {
  const outside = ease(t, p.wild + .27, .72), age = t - p.start;
  if (outside < 1) lab(c, t, p);
  const dive = Math.max(p.close, p.lake + 1.8);
  const close = during(t, dive, Math.max(p.field + 1.17, p.mate + 2.7), .75);
  if (close < 1) faded(c, outside, () => {
    const near = ease(t, p.wild, p.close - p.wild + .78);
    const back = ease(t, p.field, p.scoop - p.field);
    camera(c, 480, 270 + 4 * near * (1 - back), 1 + .105 * near * (1 - back), () => vista(c, age));
    say(c, tr("新西兰", "New Zealand"), 480, 344, { size: 33, weight: 640, alpha: during(t, p.lake, dive + .1) });
    say(c, tr("莱夫利", "Curtis Lively"), 480, 323, { size: 36, weight: 650, alpha: during(t, p.name, p.scoop + .16) });
    const dip = ease(t, p.tour, p.scoop - p.tour);
    const lift = ease(t, p.scoop, Math.min(.89, p.count - p.scoop));
    if (dip > 0) scoop(c, age, dip, lift);
  });
  faded(c, close, () => closeUp(c, t, p));
}

// These equal samples illustrate the association across sites. Sex and
// infection can overlap. The tags lift off in shell order, left to right.
const places = [
  [-60, -60, -.48], [0, -75, .1], [59, -55, .72],
  [-89, 0, 1.82], [-31, 0, -.94], [30, -6, 2.44], [89, 1, -1.13],
  [-58, 59, .67], [0, 72, -2.82], [62, 59, -.4],
];
const samples = [
  { worm: [4], male: [8] },
  { worm: [0, 5, 2], male: [7, 5] },
  { worm: [0, 4, 1, 2, 6], male: [7, 4, 8, 6] },
];

function legend(c: Pen, kind: Mark, alpha: number) {
  const parasite = kind === "worm", y = parasite ? 47 : 451;
  const what = parasite ? tr("带寄生虫的螺", "Snails with parasites") : tr("雄螺", "Male snails");
  faded(c, alpha, () => {
    const w = say(c, what, 501, y, { size: 27, weight: 680, color: mix(pigment[kind], C.ink, .3) });
    sign(c, kind, 473 - w / 2, y, 25);
  });
}

function survey(c: Pen, t: number, p: Plan) {
  c.drawImage(ground(), 0, 0, W, H);
  const age = t - p.count, align = ease(t, p.clue + .72, 1.21);
  const starts = { worm: p.worm, male: p.males };
  const rows = ["worm", "male"] as const;
  for (const [i, sample] of samples.entries()) {
    const x = 184 + 296 * i, y = 250, arrive = ease(t, p.count + .11 * i, .52);
    faded(c, arrive, () => {
      pool(c, x, y, 126, i, age);
      const points = places.map(([u, v, angle], j) => {
        const dx = 2 * Math.sin(.67 * age + j + i * 4), dy = 2 * Math.cos(.47 * age + i + j);
        const a = angle + .05 * dx + .48 * Math.sin(5 * i + j * 8);
        snail(c, x + u + dx, y + v + dy, 47, a, age + j);
        return [x + u + dx, y + v + dy];
      });
      for (const kind of rows) {
        const set = sample[kind], up = kind === "worm";
        const stress = i === 2 ? during(t, up ? p.harder : p.father, up ? p.father : p.flaws, .53) : 0;
        const show = ease(t, starts[kind] + .2 * i, .46);
        set.forEach((index, j) => {
          const [u, v] = points[index], dist = j - (set.length - 1) / 2;
          const a = lerp(u + (up ? -10 : 11), x + dist * 42, align);
          const b = lerp(v + (up ? -10 : 13), up ? 91 : 407, align);
          faded(c, show, () => sign(c, kind, a, b, 23 + align * 4 + 6 * stress));
        });
      }
    });
  }
  for (const kind of rows) {
    legend(c, kind, ease(t, starts[kind]));
    for (const x of [332, 628]) {
      const y = kind === "worm" ? 91 : 407;
      const k = ease(t, p.direction + (x === 628 ? .25 : 0), .68);
      drawn(c, `M${x - 35} ${y}h70`, 70, k, pigment[kind], 3.4);
      faded(c, ease(k, .68, .32), () => line(c, `M${x + 25} ${y - 8}l10 8l-10 8`, pigment[kind], 3.4));
    }
  }
}

// Let the exchange itself (the second quarter of chromosomePair's
// progress) take longer than either the approach or separation.
function swap(t: number, start: number, span: number) {
  return through((t - start) / span, [0, 0], [.23, .25], [.69, .5], [1, 1]);
}

function exchange(c: Pen, t: number, p: Plan) {
  const k = swap(t, p.flaws + .34, 1.18);
  const focus = ease(t, Math.max(p.enemy, p.flaws + 1.52), .87);
  const size = 358, phase = .78 * t;
  c.save(); c.translate(259, 229); c.scale(1, 1.36);
  const ribbons = () => chromosomePair(c, 0, 0, size, { t: phase, crossings: [.5], exchange: k });
  if (!focus) ribbons();
  else for (const side of [-1, 1]) {
    c.save();
    c.translate(0, side * focus * 15);
    c.beginPath(); c.rect(-185, 0, 370, 72 * side); c.clip();
    faded(c, side < 0 ? 1 : 1 - .52 * focus, ribbons);
    c.restore();
  }
  c.restore();
  for (const side of [-1, 1]) {
    const x = 259 + side * .25 * size;
    // Track chromosomePair's centreline at each X as the right end changes sides.
    const dir = side < 0 ? 1 : 2 * clamp(4 * k - 1) - 1;
    const u = .5 + side * .25 / .92;
    const y = 229 + 1.36 * dir * (focus * 15 + (.083 + .005 * Math.sin(phase + 9 * u)) * size);
    faded(c, 1 - .3 * focus, () => {
      const cross = `M${x - 16} ${y - 16}l32 32m0 -32l-32 32`;
      line(c, cross, C.paper, 12); line(c, cross, C.selfish, 7.5);
    });
  }
}

function gifts(c: Pen, t: number, p: Plan) {
  c.drawImage(ground(), 0, 0, W, H);
  const patch = cached("wash", () => plate(436, 348, g => {
    bloom(g, 212, 165, 186, 137, C.reporterA, .14, 106);
    bloom(g, 129, 201, 122, 83, C.energy, .1, 51);
    grain(g, oval(218, 174, 196, 148), .13);
  }));
  const style = { size: 28, weight: 660, alpha: 1 - ease(t, p.clear, .29) };
  c.drawImage(patch, 41, 56, 436, 348);
  exchange(c, t, p);
  say(c, tr("甩掉旧毛病", "Shake off old flaws"), 259, 395, style);
  const appear = ease(t, p.enemy, .5);
  faded(c, appear, () => {
    c.drawImage(patch, 479, 56, 436, 348);
    const gap = through(t, [p.enemy, 41], [p.enemy + .96, 19.6], [p.gifts, 30]);
    lockAndKey(c, 728, 281, 4.87, gap + ease(t, p.gifts) * Math.sin(t * 2) * .54);
    say(c, tr("躲开敌人", "Stay ahead of the enemy"), 697, 395, style);
  });
}

const siblings = [
  { hair: "tails", h: .68, cuts: [[.27], [.41, .71], [.58]] },
  { hair: "crop", h: .84, cuts: [[.42, .69], [.59], [.31]] },
  { hair: "bob", h: .59, cuts: [[.71], [.35], [.22, .58]] },
  { hair: "curls", h: .77, cuts: [[.37], [.21, .62], [.72]] },
] as const;

function portrait(c: Pen, i: number, x: number, t: number) {
  const { hair, h } = siblings[i];
  const tile = cached(hair, () => plate(180, 310, g => {
    const child: Person = { hair, child: true, tint: "black", wear: "teal", skin: "tan" };
    const ink = mix(C.ink, C.machine, .22);
    const y = 280 - 226 * h;
    if (hair === "curls") fill(g, oval(90, y - 21, 40, 40), ink);
    shade(g, child, hair, ink, 90, y, h);
    g.globalCompositeOperation = "source-atop";
    bloom(g, 127, 245, 79, 81, C.reporterA, .41, i + 19);
    bloom(g, 111, 300, 78, 63, C.paper, .41, 36);
    grain(g, new Path2D("M0 0H180V310H0Z"), .28);
  }));
  c.drawImage(tile, x - 90, 42 + 1.4 * Math.sin(t + i), 180, 310);
}

function silhouettes(c: Pen, t: number, p: Plan, fan: number) {
  if (!fan) return;
  faded(c, .39 * fan, () => vista(c, t));
  const paper = cached("bank", () => plate(W, H, g => {
    g.fillStyle = C.paper; g.fillRect(0, 368, W, H - 368);
    for (let i = 0; i < 28; i++) bloom(g, W * i / 27, 426, 177, 107, C.paper, .64, i + 12);
    grain(g, new Path2D("M0 312H960V540H0Z"), .14);
  }));
  const evening = cached("evening", () => plate(W, H, g => {
    for (let i = 0; i < 9; i++) bloom(g, W * i / 8, 235, 185, 138, C.energy, .14, i + 6);
  }));
  faded(c, fan, () => c.drawImage(evening, 0, 0, W, H));
  faded(c, ease(t, lerp(p.kids, p.unique, .54), .64), () => {
    for (const i of siblings.keys()) portrait(c, i, 480 + (i - 1.5) * 215, t);
  });
  faded(c, ease(fan, .02, .44), () => c.drawImage(paper, 0, 0, W, H));
}

// Keep one sampled chromosome of each pair. The chosen three stay in
// view as we pull out to see the different draws of three more siblings.
function children(c: Pen, t: number, p: Plan) {
  const fan = ease(t, p.kids, p.unique - p.kids);
  const spread = swap(t, p.shuffle, p.kids - p.shuffle);
  const deal = ease(t, p.kids, .68);
  silhouettes(c, t, p, fan);
  for (const [i, { cuts }] of siblings.entries()) {
    const selectedChild = i === 1;
    const reveal = selectedChild ? 1 : ease(t, p.unique + .07 * i, .53);
    if (reveal === 0) continue;
    const x = 480 + (selectedChild ? fan : 1) * (i - 1.5) * 215;
    for (const [j, crossings] of cuts.entries()) {
      const w = lerp(393, 177, fan) * (1 - .09 * j);
      const y = lerp(128 + j * 124, 365 + j * 38, fan);
      const chosen = (i + j) % 3 === 1 ? 1 : -1;
      c.save(); c.translate(x, y); c.scale(1, 1 + .4 * fan);
      c.translate(0, -chosen * .083 * w * deal);
      const ribbons = () => chromosomePair(c, 0, 0, w, { crossings, exchange: spread, t });
      if (!deal) ribbons();
      else for (const side of [-1, 1]) {
        c.save(); c.beginPath(); c.rect(-w / 2, 0, w, .16 * w * side); c.clip();
        faded(c, side === chosen ? reveal : 1 - deal, ribbons);
        c.restore();
      }
      c.restore();
    }
  }
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.lineCap = c.lineJoin = "round";
  const counted = ease(t, p.count, .64);
  const benefits = ease(t, p.flaws, .46);
  const family = ease(t, p.clear, .78);
  if (counted < 1) field(c, t, p);
  if (benefits < 1) faded(c, counted, () => survey(c, t, p));
  if (family < 1) faded(c, benefits, () => gifts(c, t, p));
  faded(c, family, () => c.drawImage(ground(), 0, 0, W, H));
  faded(c, ease(t, p.clear + .19, .52), () => children(c, t, p));
}
