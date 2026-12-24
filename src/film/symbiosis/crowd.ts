// Keep track of the same ten red rings. The two tallies are expectations
// over repeated draws of a single generation from these parents.
import { lang, tr } from "../../i18n";
import { bloom, dot, grain, line, plate, type Pen } from "../../sims/illustration";
import { experiment, fitness, PER_CELL, type Experiment } from "../../sims/mitoline-model";
import { mitochondrion } from "../cells";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { copy, family, tiny } from "./lottery-art";
import { paint as mothers } from "./mothers";

const spread = experiment(10, 1181), packed = experiment(1, 1181);
const red = mix(C.selfish, C.ink, .2), gold = mix(C.energy, C.ink, .25);
const { sin, cos, PI } = Math;

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("crowd", zh, en);
  return {
    start: m("crowd"), count: at("算一算", "Let's do the numbers"),
    families: at("十户人家", "Ten families"), copies: at("一百份", "a hundred copies"),
    cheats: at("里面十份", "and ten of them"), deal: at("每家分一份", "Give each family"),
    well: at("谁家也不太吃亏", "and nobody suffers"), next: at("下一代，平均就有", "In the next generation, on average, there"),
    fifteen: at("十五份了", "fifteen"), rewind: at("十份，全塞", "Now put all ten"),
    pack: at("全塞进同一家", "all ten in a single family"), family: at("这一家", "That family"),
    weak: at("几乎生不出", "hardly has"), again: at("下一代，平均只剩", "In the next generation, on average, about"),
    one: at("一份左右", "about one"), same: at("一样多的坏蛋", "The same number"),
    leave: m("lottery"),
  };
}
type Plan = ReturnType<typeof plan>;

function paper(c: Pen) {
  c.drawImage(cached("pond", () => plate(W, H, q => {
    q.drawImage(ground(), 0, 0, W, H);
    for (const s of [-1, 1]) {
      bloom(q, 480 + s * 380, 270 + s * 208, 374, 235, C.membrane, .11, 56 + s);
      bloom(q, 480 + s * 472, 270 - s * 225, 279, 190, C.energy, .105, 43 + s);
      bloom(q, 480 + s * 300, 560, 359, 103, C.machine, .075, 38 + s);
    }
    const field = new Path2D();
    field.rect(0, 0, W, H);
    grain(q, field, .12);
  })), 0, 0, W, H);
}

// Stretch each small household vertically to give the rings some room on
// a phone. Keep the seats clockwise from twelve, as in the following shot.
const column = (i: number) => 93 + 86 * i;
function slot(i: number, k: number, t: number) {
  // Make room round the two sharper ends of the ellipse.
  const a = k * 2 * PI / PER_CELL, angle = a + .14 * sin(2 * a);
  return {
    x: column(i) + 25 * sin(angle) + .48 * cos(t + 4 * a + i),
    y: -47 * cos(angle) + .56 * sin(t + i * 3.14 + 3 * a),
  };
}

// Run the line of ten over the tops of the other families, then curl
// it round the inside of the first. Measure the route in places on the
// rim, about 23 units each. The bend into the cell takes five places.
function gather(i: number, t: number, k: number) {
  const start = 480 + (i - 4.5) * 54;
  const d = lerp(5 + (start - 173) / 23, i - 9, k);
  if (d <= 0) return slot(0, PER_CELL + d, t);
  const y = -111 + 1.45 * sin(t + i) * (1 - k);
  if (d >= 5) return { x: 173 + 23 * (d - 5), y };
  const top = slot(0, 0, t), u = d / 5;
  return {
    x: lerp(top.x, 173, u) + 3 * sin(2 * PI * u),
    y: lerp(top.y, y, u * u * (3 - 2 * u)),
  };
}

// Ease over the first and last fifths. The nearly even speed in
// between keeps the long trip readable.
function travel(f: number) {
  const u = Math.min(f, 1 - f);
  const k = u < .2 ? u * u / .32 : (u - .1) / .8;
  return f < .5 ? k : 1 - k;
}

// In the family tree a child sits on a gold thread. Let the area of
// the bud show the relative chance of this family providing a child.
function child(c: Pen, t: number, n: number, k: number) {
  if (!k) return;
  const weight = fitness(n), s = Math.sqrt(weight);
  const x = 3 * sin(t * .81), y = 62 + 59 * k * s;
  const d = `M0 54Q${-x} 78 ${x} ${y}`;
  line(c, d, gold, 5 * s);
  line(c, d, C.energy, 3 * s);
  const r = 24 * k * s;
  tiny(c, x, y, r, -1);
  mitochondrion(c, x, y, r * 1.4, { angle: -.42, t });
}

// The central mitochondrion in the preceding family tree stays in view.
// Clear the name below it before the ring of copies reaches that far.
function closeUp(c: Pen, t: number, p: Plan) {
  const open = ease(t, p.start + .48, 1.44);
  const pull = ease(t, p.count, p.families - p.count + .64);
  const x = lerp(480, column(4), pull), y = 29 * (1 - pull);
  const close = 1 - ease(pull, .61, .39);
  faded(c, close, () => {
    const r = lerp(135 + 59 * open, 40, pull);
    faded(c, ease(t, p.start + .61, .52), () => family(c, t, x, y, r, PER_CELL));
    mitochondrion(c, x, y, lerp(127 + 34 * open, 32, pull), { t: t + 1, angle: -.45 });
  });
  return close;
}

function parents(c: Pen, t: number, p: Plan, first: boolean) {
  const close = closeUp(c, t, p);
  const give = ease(t, p.deal, Math.min(1.16, p.well - p.deal));
  const back = first ? 0 : ease(t, p.rewind, p.pack - p.rewind + .1);
  const k = first ? 0 : travel(clamp((t - p.pack - .1) / (p.family - p.pack + .26)));
  const exchange = ease(k, 0, .4);
  const dim = first ? 0 : ease(t, p.weak, .91);
  const grow = ease(t, p.well, .95) * (1 - back) + dim;
  const all = ease(t, p.copies, .62), mark = ease(t, p.cheats, .67);
  const focus = first ? 0 : ease(t, p.family, .46) * (1 - dim);
  for (let i = 0; i < spread.cells.length; i++) {
    const phase = t + i * 4.3, weak = i ? 0 : dim;
    const visible = i === 4 ? 1 - close : ease(t, p.families + Math.abs(i - 4.5) * .066, .65);
    const light = i ? 1 - .48 * focus : 1;
    faded(c, visible * light, () => {
      c.translate(column(i), 0);
      child(c, phase, lerp(spread.cells[i], packed.cells[i], exchange), grow);
      c.scale(1, 1.72 + .012 * sin(phase));
      tiny(c, 0, 0, 38, -1);
      dot(c, 0, 0, 37, wash(C.dead, .91 * weak));
    });
    for (let j = 0; j < PER_CELL; j++) {
      const ordinary = lerp(Number(j >= spread.cells[i]), Number(j >= packed.cells[i]), exchange);
      const s = slot(i, j, t);
      faded(c, all * ordinary * light, () => copy(c, phase, s.x, s.y, 7.5, false));
    }
  }

  // The same ten come back above the cells before gathering in the first.
  const a = give * (1 - back);
  for (let i = 0; i < PER_CELL; i++) {
    const from = slot(i, 0, t), to = gather(i, t, k);
    const u = lerp(to.x, from.x, a), v = lerp(to.y, from.y, a);
    const r = lerp(9.1, 16 + 4 * mark - 4 * back, (1 - a) * (1 - k) ** 3);
    faded(c, all * (1 - mark), () => copy(c, t + i, u, v, r, false));
    faded(c, mark * (1 - dim * .16), () => copy(c, t + i, u, v, r, true));
  }
}

const label = { size: 24, weight: 620, halo: false };

function caption(c: Pen, t: number, p: Plan) {
  say(c, tr("10 户人家", "10 families"), 165, 54, { ...label, size: 29, alpha: ease(t, p.families) });
  say(c, tr("100 份 DNA", "100 DNA copies"), 480, 54, { ...label, size: 29, alpha: ease(t, p.copies) });
  say(c, tr("10 份捣乱的", "10 cheats"), 795, 54, { ...label, size: 29, alpha: ease(t, p.cheats), color: red });
}

// Count the red copies without assigning them to individual children.
// With the ten together a single trial can only produce multiples of ten.
function result(c: Pen, t: number, p: Plan, arm: Experiment, small: boolean) {
  const first = arm === spread, count = Math.round(arm.expected * arm.cells.length * PER_CELL);
  const at = first ? p.fifteen : p.one;
  const y = small ? (first ? 142 : 364) : 425;
  const words = ease(t, first ? p.next : p.again, .53);
  const amount = ease(t, at, .44);
  const left = small ? 803 : first ? 186 : 315;
  faded(c, words, () => {
    if (lang() === "zh") {
      say(c, tr("下一代平均", "Next generation, on average"), left, small ? y - 59 : y, { ...label, size: small ? 25 : 29 });
      return;
    }
    say(c, tr("下一代", "Next generation"), left, y - (small ? 81 : 15), label);
    say(c, tr("平均", "on average"), left, y - (small ? 53 : -15), { ...label, size: 22, color: C.inkSoft });
  });
  faded(c, amount, () => {
    say(c, "≈ " + count, small ? 803 : first ? 408 : 513, y,
      { size: 61, weight: 720, color: red, halo: false });
    for (let i = 0; i < count; i++) {
      const x = first ? 519 + (i % 5) * 24 + Math.floor(i / 5) * 139 : 632;
      const mark = ease(t, at + .014 * i, .47);
      const u = 803 + ((i % 5) - (count > 1 ? 2 : 0)) * 26;
      const v = y + 46 + Math.floor(i / 5) * 24;
      faded(c, mark, () => copy(c, i + t, small ? u : x, (small ? v : y) - 9 * (1 - mark), 8.8, true));
    }
  });
}

function comparison(c: Pen, t: number, p: Plan, k: number) {
  // Give the ten loose copies and their recipients equal space, then
  // lift the row to let the children emerge underneath.
  const reserve = ease(t, p.count, p.families - p.count + .64) * (1 - ease(t, p.deal, 1.55));
  faded(c, 1 - ease(k, 0, .27), () => {
    caption(c, t, p);
    faded(c, 1 - ease(t, Math.max(p.fifteen + 1.98, p.rewind + .21), .42), () => result(c, t, p, spread, false));
    result(c, t, p, packed, false);
  });
  for (const [i, arm] of [spread, packed].entries()) {
    const y = 143 + i * 222;
    faded(c, i ? 1 : ease(k, .64, .36), () => {
      const scale = lerp(1, .713, i ? k : 1);
      c.translate(lerp(480, 359, k), i ? lerp(221 + 60 * reserve, y, k) : y);
      c.scale(scale, scale);
      c.translate(-480, 0);
      parents(c, t, p, i === 0);
    });
    faded(c, ease(k, .82, .18), () => {
      say(c, i ? tr("全在一家", "All in one family") : tr("每家一份", "One per family"), 55, y - 79, { ...label, align: "left" });
      say(c, tr("捣乱的 10 / 100", "10 cheats in 100"), 660, y - 79, { ...label, align: "right", color: red });
      result(c, t, p, arm, true);
    });
  }
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const compare = ease(t, Math.max(p.same, p.one + 1.98), 1.05);
  const finish = ease(t, p.leave - .72, .72);
  const open = ease(t, p.start + .12, .64);
  paper(c);
  // Stay on the middle medallion in the maternal line as it opens.
  faded(c, 1 - open, () => mothers(c, t, m));
  faded(c, open * (1 - finish), () => comparison(c, t, p, compare));
  faded(c, finish, () => {
    c.drawImage(ground(), 0, 0, W, H);
    family(c, t, 480, 265, 193, 0, 0, 0, 0);
  });
}
