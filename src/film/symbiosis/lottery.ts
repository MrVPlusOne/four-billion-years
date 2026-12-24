// A family, a population and a whole run, one after another at the
// same two places on the paper. The first run is also the first tile.
import { lang, tr } from "../../i18n";
import { bloom, grain, line, plate, type Pen } from "../../sims/illustration";
import { CELLS, PER_CELL, TRIALS, runs, type Mode } from "../../sims/mitoline-model";
import type { Moments } from "../film";
import { C, cached, clamp, during, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import { copy, family, tiny } from "./lottery-art";
import { selection } from "./lottery-boats";

const centre = [246, 714], total = CELLS * PER_CELL;
const bold = { size: 28, weight: 670, halo: false };
const label = { ...bold, size: 24 };
const redInk = mix(C.selfish, C.ink, .14);

function trial(mode: Mode) {
  // The model allows new mutations. Show a maternal run with red copies
  // present in every generation, including all four snapshots in slot 0.
  const arm = runs(mode, mode === "one" ? 18088 : 17385);
  const generations = [arm.cells.slice()];
  // At generation five look at two particular mothers and their offspring.
  const children = (id: number) => arm.trace.filter(row => row[0].parent === id)
    .map(row => row.filter(slot => slot.red).length);
  const examples: { red: number; kids: number[] }[] = [];
  for (let i = 1; i <= 40; i++) {
    arm.advance();
    generations.push(arm.cells.slice());
    if (mode === "one" && i === 5) {
      // These two broods show inheritance alone, without a new mutation.
      for (const id of [11, 14]) examples.push({ red: arm.cells[id], kids: children(id) });
    }
  }
  return { generations, examples, totals: arm.totals, majority: arm.totals.filter(n => n > total / 2).length };
}
let trials: ReturnType<typeof trial>[];

function plan(m: Moments) {
  const l = (zh: string, en: string) => m("lottery", zh, en);
  return {
    start: m("lottery"), households: l("三十六户人家", "Thirty-six families"),
    ten: l("每家十份", "with ten copies"), six: l("其中六家", "In six of them"),
    rogue: l("各混进了", "there's one freeloader"), fast: l("它自己抄得快", "It copies itself faster"),
    more: l("可谁家里它多了", "but the more"), fewer: l("谁家的孩子就少", "the fewer children"),
    left: l("左边，爸爸妈妈", "On the left, both"), right: l("右边，只从妈妈", "On the right, only"),
    twenty: l("二十代", "Twenty generations"), forty: l("四十代", "Forty."),
    first: l("左边，三百六十", "On the left, out"), total: l("三百六十份里", "out of three hundred"),
    many: l("有三百零五份", "three hundred and five"),
    other: l("右边，只有一份", "On the right, there's"), one: l("只有一份", "there's one."),
    rerun: l("重来", "Play it a hundred"), times: l("一百九十二局", "a hundred and ninety-two"),
    every: l("左边，局局", "On the left, they"),
    none: l("右边，一局", "On the right, never"), never: l("一局也没有", "never."), inside: m("mothers"),
  };
}
type Plan = ReturnType<typeof plan>;

function position(side: number, i: number) {
  return [centre[side] + 60 * (i % 6 - 2.5), 244 + 56 * (Math.floor(i / 6) - 2.5)] as const;
}

function closeUp(c: Pen, t: number, p: Plan) {
  const [high, low] = trials[1].examples;
  const move = ease(t, p.start + .52, p.ten - p.start - .52);
  const split = ease(t, p.more, Math.min(1.25, p.fewer - p.more));
  const red = ease(t, p.rogue) + (high.red - 1) * clamp((t - p.fast) / (p.more - p.fast));
  const x = lerp(480, centre[1], move) - split * 126;
  const y = 265 - move * 21 - split * 94, r = lerp(193, 164, move) - 96 * split;
  family(c, t, x, y, r, red, clamp((t - p.ten - .46) / 1.2), ease(t, p.fast, 1.2) * (1 - split), ease(t, p.ten, .75));
  say(c, tr("每家 10 份", "10 copies each"), 714, 447, { ...bold, alpha: during(t, p.ten, p.rogue) });
  faded(c, during(t, p.rogue, p.more + .33), () => {
    copy(c, t, 714 - (lang() === "zh" ? 48 : 84), 447, 15, true);
    say(c, tr("捣乱的", "Freeloader"), 735, 447, { ...bold, color: redInk });
  });
  faded(c, ease(split, .25, .75), () => family(c, t, x, 346, r, low.red));
  const out = ease(t, p.fewer, .57);
  if (!out) return;
  [high, low].forEach(({ kids }, row) => {
    const cy = row ? 346 : 150;
    kids.forEach((n, i) => {
      const dy = (i - (kids.length - 1) / 2) * 75;
      const bx = lerp(x + r, 846, out), by = cy + dy * out;
      line(c, `M${x + r} ${cy}C${x + r + 70 * out} ${cy} ${bx - 82 * out} ${by} ${bx} ${by}`, C.inkSoft, 2.25);
      tiny(c, bx, by, 33 * out, n);
    });
  });
}

function population(c: Pen, t: number, p: Plan, side: number) {
  const { generations } = trials[side];
  const focus = side ? 0 : during(t, p.six, p.fast + .76);
  const appear = side ? ease(t, p.left + .36, .8) * (.42 + .58 * ease(t, p.right)) : ease(t, p.households, .8);
  if (!appear) return;
  // A few snapshots in register. In the short time between “twenty”
  // and “forty”, flipping every slot every generation would flicker.
  const from = lerp(p.right, p.twenty, .55);
  const stage = through(t, [from, 0], [p.twenty, 1], [lerp(p.twenty, p.forty, .42), 2],
    [p.forty, 2], [p.first + .28, 3]);
  const i = Math.floor(stage), stops = [0, 5, 20, 40];
  const first = generations[stops[i]], next = generations[stops[i + 1]] ?? first;
  const intro = ease(t, p.rogue);
  const single = side ? ease(t, p.other) : 0;
  for (let j = 0; j < CELLS; j++) {
    const [x, y] = position(side, j), marked = generations[0][j];
    const fill = ease(t, p.ten + .07 * (j % 6 + Math.floor(j / 6)), .55);
    const k = intro < 1 ? intro : first[j] === next[j] ? 0 : stage - i;
    const a = intro < 1 ? 0 : first[j], b = intro < 1 ? marked : next[j];
    const alpha = (marked ? 1 : 1 - .63 * focus) * (first[j] ? 1 : 1 - .35 * single);
    faded(c, appear * alpha, () => {
      // Keep the old stamp opaque behind the new one, so the paper
      // never flashes through the middle of a cell between snapshots.
      if (fill < 1) tiny(c, x, y, 25, -1);
      if (k < 1) tiny(c, x, y, 25, a, fill);
      if (k) tiny(c, x, y, 25, b, k);
    });
    if (marked) faded(c, focus, () => ring(c, x, y, 29, 29, ease(t, p.six + j * .012, .48), C.ink));
    if (single && first[j]) {
      ring(c, x, y, 29, 29, single, redInk);
      copy(c, t, x, y - 17, 4.8 + 1.2 * single, true);
    }
  }
}

function inheritance(c: Pen, t: number, side: number) {
  const x = centre[side];
  for (let i = 0; i < PER_CELL; i++) {
    const offset = side ? 0 : i < 5 ? -21 : 21;
    copy(c, t + i, x + (i - 4.5) * 26 + offset, 449, 11, false);
  }
  if (!side) say(c, "+", x, 447, { ...bold, size: 35 });
}

function count(c: Pen, x: number, n: number, outOf: number, alpha: number, base = alpha) {
  const slash = x + (n < 10 ? -20 : 14);
  say(c, String(n), slash - 12, 446, { ...bold, size: 59, weight: 740, align: "right", color: redInk, alpha });
  say(c, "/", slash + 10, 450, { ...bold, size: 34, alpha });
  const showTotal = base - alpha;
  say(c, String(outOf), lerp(slash + 58, x, showTotal), 450 - showTotal * 4,
    { ...bold, size: 34 + 13 * showTotal, alpha: base });
}

function tiles(c: Pen, t: number, p: Plan, side: number) {
  const { totals, majority } = trials[side], x = centre[side];
  const start = side ? p.none : p.every;
  const art = cached("runs-" + side, () => plate(384, 312, q => {
    const all = new Path2D();
    totals.forEach((n, i) => {
      const u = i % 16 * 24 + 2, v = Math.floor(i / 16) * 26 + 2;
      const shape = new Path2D();
      shape.roundRect(u, v, 20, 22, 2);
      all.addPath(shape);
      q.save();
      q.clip(shape);
      q.fillStyle = mix(C.energy, C.paper, .45);
      q.fillRect(u, v, 20, 22);
      q.fillStyle = C.selfish;
      q.fillRect(u, v + 22, 20, -22 * n / total);
      q.restore();
    });
    q.save(); q.clip(all);
    for (let i = 0; i < 9; i++) bloom(q, i % 3 * 140, i * 137 % 318, 90, 84, C.paper, .12, 94 + i);
    grain(q, all, .39);
    q.restore();
    line(q, all, wash(C.ink, .35), .9);
  }));
  c.save();
  c.translate(x - 192, 88);
  const rows = new Path2D();
  for (let i = 0; i < 12; i++) {
    const y = i * 26, k = ease(t, start + i * .034, .44);
    const ready = ease(t, p.rerun + i * .063, .6);
    faded(c, ready * (1 - k), () => {
      const row = new Path2D();
      for (let j = 0; j < 16; j++) row.roundRect(j * 24 + 2, y + 2, 20, 22, 2);
      line(c, row, mix(C.line, C.ink, .19), 1.5);
    });
    rows.rect(0, y + 24 - k * 22, 384, k * 22);
  }
  c.clip(rows);
  c.drawImage(art, 0, 0, 384, 312);
  c.restore();
  count(c, x, majority, TRIALS, ease(t, side ? p.never : start + .42, .4));
}

function lottery(c: Pen, t: number, p: Plan) {
  c.drawImage(ground(), 0, 0, 960, 540);
  const many = ease(t, p.rerun, .85);
  faded(c, 1 - ease(t, p.left, .7), () => {
    closeUp(c, t, p);
    say(c, tr("36 户人家", "36 families"), 246, 447, { ...bold, alpha: during(t, p.households, p.six) });
    say(c, tr("其中 6 家", "6 families"), 246, 447, { ...bold, alpha: during(t, p.six, p.fast + .76) });
  });
  for (const side of [0, 1]) {
    const x = centre[side];
    say(c, side ? tr("只从妈妈传", "Mother only") : tr("父母各半", "Half from each"), x, 50,
      { ...bold, alpha: ease(t, side ? p.right : p.left) });
    faded(c, 1 - many, () => {
      population(c, t, p, side);
      faded(c, during(t, side ? p.right : p.left, p.first + .12), () => inheritance(c, t, side));
      const reveal = ease(t, side ? p.one : p.many);
      count(c, x, trials[side].totals[0], total, reveal, side ? reveal : ease(t, p.total));
    });
    faded(c, many, () => tiles(c, t, p, side));
  }
  const gen = t < p.forty ? 20 : 40;
  say(c, tr(`第 ${gen} 代`, `Generation ${gen}`), 480, 50, { ...label, alpha: ease(t, p.twenty, .4) * (1 - many) });
  say(c, tr("捣乱的", "Freeloaders"), 480, 448, { ...label, color: redInk, alpha: during(t, p.many, p.rerun + .35) });
  say(c, tr("192 局", "192 runs"), 480, 50, { ...label, alpha: ease(t, p.times) });
  say(c, tr("每格一局", "One run per tile"), 480, 448, { ...label, alpha: during(t, p.rerun + .25, p.every) });
  say(c, tr("红色过半", "Red majority"), 480, 448, { ...label, color: redInk, alpha: ease(t, p.every) });
}

export function paint(c: Pen, t: number, m: Moments) {
  // In English, “never” is the entire last clause. Let the zero land
  // and stay legible before the first cell fills the frame.
  const p = plan(m), k = ease(t, Math.max(p.inside, p.never + 1.9), .5);
  if (k < 1) {
    trials ??= [trial("both"), trial("one")];
    lottery(c, t, p);
  }
  faded(c, k, () => selection(c, t, m));
}
