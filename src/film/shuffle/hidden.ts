// A broken copy can vanish from view twice, first in a pea, then in a family.
import { tr } from "../../i18n";
import { line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, clamp, drawn, during, ease, faded, ground, lerp, mix, say, through } from "../kit";
import { glucose, machine } from "../molecules";
import type { Point } from "../molecules-art";
import { berry, card, pea, portrait } from "./hidden-art";
import { village } from "./hidden-village";

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("enough", zh, en);
  const b = (zh: string, en: string) => m("lethal", zh, en);
  return {
    broken: a("配一份坏的", "and one broken one"), round: a("还是圆的", "Still round"),
    gene: a("这个基因造出来的", "The gene makes"), enzyme: a("是一种酶", "an enzyme"),
    job: a("干完一次活", "finishes one job"), next: a("接着还能再干", "goes straight on"),
    enough: a("一份好的，就忙得过来", "One good copy can keep up"), so: a("所以", "So the broken one"),
    hides: a("藏在圆豆里", "hides inside"), outside: a("从外面看不出来", "from the outside"),
    you: a("你身上", "You're carrying"), carry: a("也藏着这样坏掉的基因", "broken genes"),
    feel: a("自己一点感觉也没有", "you don't feel"), parents: a("可要是爸爸妈妈", "But if a mother"),
    related: a("是亲戚", "are related"), same: a("就可能是同一份", "the same one"),
    inherit: a("都是从同一位长辈", "handed down"), child: a("孩子就容易", "And then it's easier"),
    draw: a("两边都抽到它", "to draw it"), common: m("lethal"),
    community: b("有人在一个", "In one close-knit"), count: b("仔细数过", "scientists counted"),
    worst: b("只数最要命", "only the worst kind"), double: b("两份都拿到", "two broken copies"),
    grow: b("就很难长大", "unlikely to grow up"), children: b("或者生不了孩子", "or can't have children"),
    average: b("平均下来", "On average"), each: b("每个人身上", "each person"),
    six: b("零点六个", "zero point six"), pair: b("随便挑两个人", "pick any two"),
    one: b("平均就藏着一个多", "they're hiding"),
  };
}
type Plan = ReturnType<typeof plan>;

function bond(c: Pen, x: number, y: number, u: number, v: number) {
  const segment = `M${x} ${y}L${u} ${v}`;
  line(c, segment, mix(C.energy, C.ink, .59), 7);
  line(c, segment, C.energy, 3.8);
}

// In the starch-branching reaction a short length of linked sugars is
// transferred as a unit. Follow the attachment end of three such transfers.
function branching(c: Pen, t: number, p: Plan) {
  const start = ease(t, p.enzyme, .51);
  const clock = [p.job, p.next, p.enough, lerp(p.enough, p.so, .75)];
  const ready = ease(t, p.enzyme + .1, .55);
  const progress = clock.slice(0, 3).map((at, i) => clamp((t - at) / (clock[i + 1] - at)));
  const held = progress.map(k => through(k, [0, 0], [.24, 1], [.59, 1], [.78, 0]));
  const down = progress.map(k => ease(k, .12, .44));
  const move = progress.map(k => ease(k, .57, .43));
  const x = 422 + 168 * (move[0] + move[1]) + 76 * move[2];
  const lift = down.reduce((sum, k, i) => sum + k - move[i], 0);
  const seat = 191 + 121 * lift - 96 * move[2] + 3 * Math.sin(t * 2);
  faded(c, 1 - ease(t, p.next - .39, .41), () => {
    const tip = 155 + 116 * down[0];
    const pointer = `M157 187C161 83 331 74 362 ${tip}`;
    drawn(c, pointer, 349, ease(t, p.gene + .25, Math.max(.5, p.enzyme - p.gene)), C.ok, 2.6);
    drawn(c, `M349 ${tip - 9}L362 ${tip}L366 ${tip - 16}`, 35, start, C.ok, 2.6);
    say(c, tr("酶", "Enzyme"), 273, 74, { size: 25, weight: 650, alpha: ease(t, p.enzyme, .4) });
  });
  machine(c, x - 116 * (1 - start), seat, 122, {
    t, alpha: start, open: .7 - .56 * Math.max(...held),
  });
  faded(c, ready, () => {
    const y = (i: number) => 347 + 8 * Math.sin(1.37 * i + .58 * t);
    for (let i = 0; i < 8; i++) bond(c, 366 + 56 * i, y(i), 422 + 56 * i, y(i + 1));
    down.forEach((k, i) => {
      const x = 422 + 168 * i, u = y(3 * i + 1), v = lerp(166 + 4 * Math.sin(i + t), u - 55, k);
      const sway = 11 + 4 * Math.sin(.8 * t + i);
      faded(c, ease(k, .83, .17), () => bond(c, x, v, x, u));
      for (const j of [0, 1]) bond(c, x + j * sway, v - j * 50, x + (j + 1) * sway, v - (j + 1) * 50);
      for (const j of [0, 1, 2]) glucose(c, x + j * sway, v - j * 50, 42, { t: t + j });
    });
    for (let i = 0; i < 9; i++) glucose(c, 366 + 56 * i, y(i), 44, { t: t + i });
    say(c, tr("糖", "Sugar"), 850, 109, { size: 22, alpha: 1 - down[2] });
    say(c, tr("淀粉", "Starch"), 590, 420, { size: 25, weight: 650, alpha: down[0] });
  });
}

function seed(c: Pen, t: number, p: Plan) {
  const pair = ease(t, p.broken, .81);
  const join = ease(t, p.round, .75), close = ease(t, Math.min(p.outside, p.you - 2.24), .71);
  const inside = during(t, p.gene, p.hides + .33, 1.47);
  const w = lerp(230, 118, join) - inside * 29;
  const part = lerp(148, 64, join) - 11 * inside;
  const tuck = ease(t, p.hides, .94);
  const x = 480 - 270 * inside, y = 250 - 17 * (1 - join);
  const size = 501 + 587 * inside - 34 * close;
  const show = (outside: boolean) => c.drawImage(pea(outside), 480 - size / 2, 260 - size / 2, size, size);
  if (close === 1) return show(true);
  faded(c, join, () => show(false));
  for (const side of [1, -1]) {
    const bad = side === 1, alpha = bad ? pair : 1;
    const cx = x + part * side * pair * (1 - .82 * tuck);
    const angle = side * (.09 - .06 * inside) * (1 - .55 * tuck);
    faded(c, alpha, () => {
      card(c, cx, y + (bad ? -10 : 8) * tuck + 3 * Math.sin(t + side), w, bad, angle);
      say(c, bad ? tr("坏的", "Broken") : tr("好的", "Working"), cx, 436, {
        weight: 650, size: 28, color: bad ? berry : C.ok, alpha: (1 - join) * (bad ? ease(pair, .46, .48) : 1),
      });
    });
  }
  faded(c, during(t, p.gene + .61, p.so + 1.07, .59), () => branching(c, t, p));
  faded(c, close, () => show(true));
}

function hiddenCopies(c: Pen, t: number, p: Plan) {
  const fade = during(t, p.carry, p.feel + 1.1, .85);
  const cover = ease(t, p.feel, .93);
  faded(c, fade, () => {
    for (let i = 0; i < 5; i++) {
      const u = 480 + (i - 2) * 52;
      card(c, u, 396 - cover * 68, 48, i === 1 || i === 3);
      card(c, u, 325, 48, false);
    }
  });
}

// Draw to a point on a quadratic curve and hand back its tip for the card.
function path(c: Pen, from: Point, control: Point, to: Point, k: number, ink: string): Point {
  const between = (a: Point, b: Point): Point => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  const bend = between(from, control), tip = between(bend, between(control, to));
  const d = new Path2D();
  d.moveTo(...from);
  d.quadraticCurveTo(...bend, ...tip);
  if (k > 0) line(c, d, ink, 2.6);
  return tip;
}

function family(c: Pen, t: number, p: Plan) {
  const gather = ease(t, p.parents, 1.61);
  const wide = ease(t, p.same, Math.min(1.53, p.inherit + .56 - p.same));
  const space = lerp(235, 287, wide), height = lerp(342, 224, wide), top = lerp(79, 144, wide);
  portrait(c, "short", 480 - space * gather, lerp(41, top, gather), lerp(442, height, gather));
  hiddenCopies(c, t, p);
  faded(c, gather, () => portrait(c, "long", 480 + space, top, height));
  const kin = ease(t, p.related, .66);
  const shared = ease(t, p.same, .58), ancestor = ease(t, p.inherit, .53);
  const child = ease(t, p.child, .72);
  const send = ease(t, p.draw, clamp(p.common - p.draw - 1.6, .55, .96));
  const descend = clamp((t - p.inherit) / (p.child - p.inherit));
  faded(c, ancestor, () => {
    portrait(c, "short", 480, 17, 137);
    say(c, tr("共同的长辈", "Shared ancestor"), 480, 195, { size: 21, weight: 600 });
  });
  faded(c, child, () => {
    portrait(c, "child", 480, 292, 197);
    say(c, tr("孩子", "Child"), 480, 267, { size: 23, weight: 600 });
  });
  const first = ease(descend, .10, .38), second = ease(descend, .53, .45);
  for (const s of [-1, 1]) {
    const x = 480 + space * s, mid = 480 + 172 * s;
    // Split at the same marked copy. Each branch passes through one
    // intermediate generation before reaching the two cousins.
    const via: Point = [mid - s * 19, 169], parent: Point = [x - s * 27, 308];
    const up = path(c, [500, 118], [480 + 85 * s, 172], via, first, berry);
    const down = path(c, via, [mid, 260], parent, second, berry);
    const end: Point = [480 + 27 * s, 439];
    const bend: Point = [480 + 184 * s, 439];
    path(c, parent, bend, end, child, C.inkSoft);
    faded(c, ease(descend, .17, .23), () => {
      portrait(c, s < 0 ? "long" : "short", mid, 90, 103);
      card(c, mid + s * 19, 169, 34, false);
    });
    if (first > 0) card(c, ...up, 34, true);
    if (second > 0 && second < 1) card(c, ...down, lerp(34, 49, second), true);
    const position = path(c, parent, bend, end, send, berry);
    faded(c, kin, () => {
      const w = 49 * height / 224, y = top + 164 * height / 224;
      const dx = s * 27 * shared * height / 224;
      card(c, x - dx, y, w, true);
      card(c, x + dx, y, w, false);
    });
    if (send > 0) {
      card(c, ...position, 49 + 6 * Math.sin(send * Math.PI), true, s * .15 * Math.sin(send * Math.PI));
    }
  }
  faded(c, ancestor, () => {
    card(c, 460, 118, 36, false);
    card(c, 500, 118, 36, true);
  });
}

// Six copies among ten illustrative villagers, with one in the final pair.
// Each entry is the column of the marked copy or -1 for none.
const marks = [1, -1, 0, -1, 2, -1, 1, 2, -1, 0];

function community(c: Pen, t: number, p: Plan) {
  const ties = clamp((t - p.community) / (p.count - p.community));
  const reveal = ease(t, p.count, .98), one = ease(t, p.one, .82);
  const move = Math.max(p.pair, p.six + 1.97);
  const pair = ease(t, move, clamp(p.one - move, 1.2, 1.72));
  village(c, t, ties);
  faded(c, .86 * reveal + .14 * pair, () => c.drawImage(ground(), 0, 0, W, H));
  marks.forEach((mark, i) => {
    const chosen = i === 1 || i === 2, two = chosen ? pair : 0;
    const h = lerp(129 + 5 * Math.sin(i * 2), 377, two);
    const x = lerp(91 + 121 * (i % 5), i === 1 ? 209 : 751, two);
    const y = lerp(67 + 204 * Math.floor(i / 5), 74, two);
    const width = h * .171, place = y + h * .76;
    const arrive = ease(t, p.count + .073 * i, .76);
    const show = ease(t, p.average + i * .124, .68);
    faded(c, arrive * (chosen ? 1 : 1 - ease(pair, 0, .44)), () => {
      c.save();
      c.translate(x, y);
      if ([0, 3, 5, 8].includes(i)) c.scale(-1, 1);
      portrait(c, i % 2 ? "short" : "long", 0, 0, h);
      c.restore();
      for (let j = 0; j < 3; j++) {
        const u = x + (j - 1) * 1.11 * width;
        const marked = j === mark, lift = marked && chosen ? one : 0;
        const dy = h * lerp(.014, .123, show);
        faded(c, 1 - ease(two, .12, .63), () => {
          card(c, u, place + dy, width, marked);
          card(c, u, place - dy, width, false);
        });
        if (lift) faded(c, ease(lift, 0, .38), () => {
          card(c, lerp(u, 480, lift), lerp(place + dy, 271, lift), lerp(width, 141, lift), true, -.07 * lift);
        });
      }
    });
  });
  const switchAt = Math.max(p.average + .45, p.children + 2.43);
  const example = during(t, p.worst, switchAt, .5);
  faded(c, example, () => {
    const both = ease(t, p.double, .67);
    for (const s of [-1, 1])
      faded(c, s < 0 ? 1 : both, () => card(c, 770 + s * 60 * both, 178, 110, true, s * .082));
    say(c, tr("很难长大", "Unlikely to grow up"), 770, 301, { size: 24, weight: 640, alpha: ease(t, p.grow) });
    say(c, tr("或生不了孩子", "or can't have children"), 770, 347, { size: 22, alpha: ease(t, p.children, .41) });
  });
  faded(c, 1 - ease(pair, 0, .39), () => {
    say(c, tr("这个群体中", "In this community"), 770, 147, { size: 24, weight: 600, alpha: ease(t, switchAt) });
    say(c, tr("平均每人", "Average per person"), 770, 193, { size: 24, alpha: ease(t, Math.max(p.each, switchAt + .16)) });
    say(c, "≈ 0.6", 770, 274, { size: 64, weight: 720, color: berry, alpha: ease(t, p.six, .45) });
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.drawImage(ground(), 0, 0, W, H);
  const human = ease(t, p.you, .83), evening = ease(t, p.common, 1.36);
  faded(c, 1 - human, () => seed(c, t, p));
  faded(c, human * (1 - evening), () => family(c, t, p));
  faded(c, evening, () => community(c, t, p));
}
