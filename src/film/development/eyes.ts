// The mouse contributes the instruction. Everything under the new facets
// belongs to the fly, right down to the cells that catch the light.
import { tr } from "../../i18n";
import { bloom, fill, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, drawn, during, ease, faded, ground, lerp, mix, ring, say, through } from "../kit";
import { dna } from "../molecules";
import { bluebird } from "../shuffle/komodo-birds";
import { fly, maggot, mouse } from "./eyes-art";
import { section } from "./eyes-section";

function plan(m: Moments) {
  const q = (zh: string, en: string) => m("mouseeye", zh, en);
  const a = (zh: string, en: string) => m("flyeye", zh, en);
  return {
    start: m("mouseeye"), one: q("有一个", "A mouse has one"),
    broken: q("它要是坏了", "If it's broken"), eyes: q("眼睛就长不好", "the eyes don't form"),
    year: q("一九九五年", "In nineteen ninety-five"), take: q("有人把老鼠", "scientists took"),
    put: q("放进果蝇", "put it into a fly"), leg: q("在它将来", "where the fly's leg"),
    on: q("打开了", "turned it on"), ask: q("果蝇的腿上，会长出什么", "What grows on the fly"),
    answer: m("flyeye"), facets: a("一格一格的", "with all its little facets"),
    inside: a("里面真有", "and real light"), cells: a("感光的细胞", "light-sensing cells"),
    pair: a("老鼠和果蝇", "Mice and flies"), split: a("五亿多年前", "more than five hundred"),
    switch: a("老鼠的开关", "the mouse's switch"), works: a("居然还管用", "still works"),
    says: a("它只说", "All it says"), here: a("在这里", "make an eye here"),
    how: a("怎么造", "How to make one"), own: a("用的全是果蝇", "up to the fly"),
    shapes: a("动物长得千奇百怪", "Animals come"), parts: a("并没有新零件", "there are no new parts"),
    place: a("换个地方", "in a different place"), time: a("换个时候", "at a different time"),
  };
}
type Plan = ReturnType<typeof plan>;

const blue = mix(C.membrane, C.ink, .23);

// Same short length of helix throughout. Give the working stretch a blue
// backbone and illuminate its central rungs as the switch turns on.
export function eyeGene(c: Pen, x: number, y: number, w: number, t: number, lit: number, broken = 0) {
  dna(c, [[x - w / 2, y], [x + w / 2, y]], {
    seq: "AGTCCTAGTGCA", twist: 1, t, strands: [C.membrane, C.membrane],
    mark: i => ({ highlight: lit, missing: i === 5 || i === 6 ? broken : 0 }),
  });
  faded(c, broken, () => line(c, `M${x - 16} ${y + 20}l32 -40`, C.selfish, 5));
}

function experiment(c: Pen, t: number, p: Plan) {
  const one = ease(t, p.one, 1.58), broken = during(t, p.broken, p.year + .52);
  const take = ease(t, p.take, p.put - p.take);
  const put = ease(t, p.put, .68);
  const x = 338 - 194 * take, y = 265 + 141 * take;
  faded(c, one * (1 - put), () => {
    mouse(c, x, y, .98 + .12 * broken, t, broken);
    ring(c, x, y, 43, 38, broken, C.selfish);
  });
  say(c, "1995", 707, 95, { size: 53, weight: 670, alpha: during(t, p.year, p.take + .91) });
  say(c, tr("眼睛的开关", "Eye switch"), 709, 375, { size: 28, weight: 620, alpha: during(t, p.eyes, p.take + .69) });

  const land = Math.min(p.leg + .7, p.on);
  const close = ease(t, p.put + .74, Math.min(2.35, p.ask - p.put - .95));
  const move = ease(t, p.put + .54, Math.max(.66, land - p.put - .54));
  const on = ease(t, p.on, .51);
  const u = 327 + 109 * close, v = 307 - 13 * close;
  faded(c, put, () => maggot(c, t, close));
  say(c, tr("果蝇幼虫", "Fly larva"), 756, 88, { size: 26, weight: 620, alpha: put * (1 - ease(t, Math.max(p.put + 1.62, p.leg))) });
  const sx = lerp(lerp(480, 731, one) - 374 * take, u, move);
  const sy = lerp(lerp(254, 270, one) - 193 * take, v, move);
  const w = lerp(744, 309, one) - 39 * take - 33 * move;
  bloom(c, sx, sy, w * .59, w * .24, C.paper, .9 * move, 6);
  eyeGene(c, sx, sy, w, t - p.start, (1 - broken) * (1 - take) + on, broken);
  say(c, tr("未来的腿", "Future leg"), 436, 80, {
    size: 27, weight: 620, alpha: ease(t, p.leg, .6) * close,
  });
  ring(c, u, v, 142, 63, on, blue);
}

function reveal(c: Pen, t: number, p: Plan) {
  const open = ease(t, p.answer + .11, .83), cut = ease(t, p.inside, .53);
  const light = through(t, [p.answer, 846], [p.facets, 597], [p.inside, 102]);
  if (cut < 1) {
    const zoom = ease(t, p.answer + .83, p.inside - p.answer - .54);
    c.save(); c.translate(436 + 44 * zoom, 294 - 30 * zoom);
    c.rotate(-.23 + zoom * .15);
    const s = 5.48 + 9.21 * zoom;
    c.scale(s, s);
    fly(c, t, 1, open, 1, light);
    c.restore();
  }
  faded(c, cut, () => section(c, t, p.inside, p.cells));
}

function relatives(c: Pen, t: number, p: Plan) {
  const part = ease(t, p.pair, 1.51), came = ease(t, p.switch, .51);
  const cross = ease(t, p.switch + .38, Math.max(1.16, p.works - p.switch));
  const here = ease(t, p.says, Math.max(1.39, p.how - p.says));
  const mx = 268 - 28 * part, my = 174;
  const x = lerp(565 + part * 31, 577, here), y = lerp(192, 347, here);
  const s = lerp(.57, 1.94, here), light = 487 + 114 * Math.sin(1.72 * t);
  faded(c, 1 - here, () => mouse(c, mx, my, .69, t));
  c.save(); c.translate(x, y); c.scale(-s, s);
  fly(c, t, 1, 1, 0, light);
  c.restore();

  const branches = during(t, p.split, p.switch + .18, .46);
  faded(c, branches, () => {
    const d = "M482 398V379M482 379Q482 347 400 347Q291 347 276 301M482 379Q482 347 564 347Q635 347 650 303";
    line(c, d, C.paper, 8); drawn(c, d, 320, ease(t, p.split), C.ink, 3.5);
    say(c, tr("五亿多年前", "Over 500 million years ago"), 480, 438, { size: 34, weight: 670 });
  });
  const gx = lerp(mx + 52, x + 20 * here, cross);
  const gy = lerp(358, 393 + 43 * here, cross) + 42 * Math.sin(Math.PI * cross);
  faded(c, came * (1 - ease(t, p.how, .59)), () => {
    const tx = lerp(mx, x, cross), ty = lerp(my + 32, y + 22 * s, cross);
    const d = `M${tx} ${ty}L${gx} ${gy - 26}`;
    faded(c, 1 - during(cross, 0, 1, .13), () => {
      line(c, d, C.paper, 5); line(c, d, blue, 1.7);
    });
    eyeGene(c, gx, gy, 191 - 29 * cross, t - p.start, cross);
  });
  // The leg's little patch and the large eye on the head have the very
  // same honeycomb. Let the second ring complete the comparison.
  faded(c, 1 - ease(t, p.shapes - .27, .27), () => {
    ring(c, x, y, 26 * s, 23 * s, ease(t, p.here, .55), blue);
    const compare = Math.max(p.how, Math.min(p.own, p.shapes - 2.32));
    ring(c, x - 73 * s, y - 99 * s, 62 * s, 62 * s, ease(t, compare, .54), blue);
  });
}

function parade(c: Pen, t: number, p: Plan) {
  const pull = ease(t, p.shapes, 1.91);
  const x = lerp(577, 179, pull), y = lerp(347, 202, pull), s = lerp(1.94, .55, pull);
  c.save(); c.translate(x, y); c.scale(-s, s);
  fly(c, t, 1, 1, 0, 487 + 114 * Math.sin(1.72 * t));
  c.restore();
  const bird = ease(t, p.shapes + 1.31, .72);
  faded(c, bird, () => {
    c.translate(717 + 41 * (1 - bird), 284);
    fill(c, "M-125 16Q-70 5 14 0Q89-13 228 8V46Q111 13 15 20Q-80 17-125 16", mix(C.dead, C.ink, .36));
    line(c, "M-113 16Q-80 6-36 7M34 3Q110 0 209 18M53 12Q117 7 195 26", C.inkSoft, 1.8);
    c.scale(-1, 1);
    bluebird(c, 0, 0, .73, true, .029 * Math.sin(t * 2.4) * (1 - ease(t, p.parts - .6)));
  });
  const show = ease(t, p.parts, .56);
  for (const [x, u, v, at] of [[244, 179, 202, p.place], [651, 655, 105, p.time]]) {
    const lit = ease(t, at, .56);
    faded(c, show, () => {
      eyeGene(c, x, 407, 298, .52 * Math.sin(t), lit);
      ring(c, u, v, 38, 33, lit, blue);
      faded(c, lit, () => {
        const d = at === p.time ? "M619 348L555 239V157L621 117" : `M${x} 348L${u} ${v + 33}`;
        line(c, d, C.paper, 6);
        line(c, d, blue, 2.6);
      });
    });
  }
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.drawImage(ground(), 0, 0, 960, 540);
  const adult = ease(t, p.answer, .56);
  if (adult < 1) experiment(c, t, p);
  if (t >= p.shapes) return parade(c, t, p);
  const compare = ease(t, p.pair, .62);
  if (compare < 1) faded(c, adult, () => {
    c.drawImage(ground(), 0, 0, 960, 540);
    reveal(c, t, p);
  });
  faded(c, compare, () => {
    c.drawImage(ground(), 0, 0, 960, 540);
    relatives(c, t, p);
  });
}
