// The same two dishes throughout. The colours follow descent. Only
// when we count the matching teeth can we see what was inherited.
import { tr } from "../../i18n";
import { COLOURS, EXAMPLE } from "../../sims/germinal-art";
import { amount, batch, FULL, LEN, NORMAL, ROUNDS, SIZE, type Cell, type RecordPoint } from "../../sims/germinal-kit";
import { family } from "../../sims/germinal-plot";
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { arrow } from "../../sims/lib";
import { bCell, petriDish } from "../cells";
import { blue, edge, oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { trees } from "./evolution-art";

const { sin, cos, PI } = Math;
const copy = (cell: Cell): Cell => ({ line: cell.line, fits: cell.fits, tip: cell.tip.slice() });

// Pair four in the course demonstration. Keep actual sisters from its
// first draw and an actual key nearest each final population mean.
const pair = batch(EXAMPLE)[3].map(dish => {
  const founder = copy(dish.cells[0]);
  dish.advance(NORMAL);
  const sisters = dish.daughters.slice(0, 2).map(copy);
  // Relative to a uniform draw, each daughter's chance at the first
  // available place is its weight divided by the mean of all 64.
  const weight = dish.daughters.reduce((sum, cell) => sum + amount(cell.fits), 0) / dish.daughters.length;
  for (let i = 1; i < ROUNDS; i++) dish.advance(NORMAL);
  const { history, lock, cells } = dish;
  const mean = history[ROUNDS].mean;
  const sample = cells.find(c => c.fits === Math.round(mean))!;
  return { lock, history, mean, sample, sisters, founder, weight };
});

function moments(m: Moments) {
  const at = (zh: string, en: string) => m("lottery", zh, en);
  const draw = at("抽签", "It's a lottery"), run = at("这一回", "In this run");
  return {
    model: at("在电脑里比一比", "Let's try it in a computer"),
    dishes: at("两只盘子，", "Two dishes"),
    four: at("各养四家细胞", "four families"), begin: at("开头，每把", "To begin with"),
    teeth: at("十个齿", "ten teeth"), three: at("都有三个", "and three"),
    contest: at("左边，谁", "On the left, the better"),
    chance: at("谁更容易分裂", "the more likely"), blind: at("右边，不看", "On the right, nobody"),
    draw, run: Math.max(run, draw + 1.71),
    rounds: at("跑了四十八轮", "after forty-eight"), won: at("都只剩下甲家", "only family A"),
    victory: at("看上去一样", "It looks like"), measure: at("再拿钥匙", "Now measure"),
    test: [at("左边，平均", "On the left, an average"), at("右边，连三个", "On the right, not even")],
    answer: [at("八个齿", "eight teeth"), at("连三个都不到", "not even three")],
    worse: at("还不如开头", "so they're worse"), luck: at("光运气好", "You can win"),
  };
}
type Plan = ReturnType<typeof moments>;

// Eight places in each quarter of a dish. As in the course, regroup the
// cells by family after each draw so a change in numbers is easy to see.
// Pair each cluster with its nearest eight sites on the course's
// sunflower spiral, minimizing squared travel as the clusters disperse.
const sites = [12, 4, 17, 25, 20, 28, 15, 7, 10, 13, 5, 2, 23, 31, 18, 26,
  14, 27, 22, 30, 9, 1, 6, 19, 8, 24, 11, 3, 0, 21, 29, 16];
const places = sites.map((n, i) => {
  const q = Math.floor(i / 8), j = i % 8, a = 2 * PI * j / 7 + q * .31;
  const x = .188 * (q % 2 ? 1 : -1), y = .188 * (q > 1 ? 1 : -1);
  const theta = n * 2.4 + .1, r = .391 * Math.sqrt((n + .45) / SIZE);
  return [x + (j ? .127 * cos(a) : 0), y + (j ? .127 * sin(a) : 0), r * cos(theta), r * sin(theta)];
});

function stain(f: number) {
  return cached(`family-${f}`, () => plate(80, 80, c => {
    bCell(c, 40, 40, 53, { t: 4 + f });
    // Dye the nucleus, leaving the membrane and its keys visible.
    const nucleus = oval(38, 42, 18);
    fill(c, nucleus, COLOURS[f]);
    c.save(); c.clip(nucleus);
    bloom(c, 27, 34, 15, 12, C.paper, .53, 74);
    bloom(c, 47, 54, 15, 12, edge(COLOURS[f]), .53, 19);
    grain(c, nucleus, .8);
    c.restore();
    line(c, nucleus, edge(COLOURS[f]), 2);
  }));
}

function dish(c: Pen, t: number, p: Plan, side: number, x: number, round: number) {
  const shrink = ease(t, p.begin, 1.07), test = ease(t, p.measure, 1.22);
  const size = lerp(413, 173 - 21 * test, shrink), cy = lerp(262, 164 - 7 * test, shrink);
  const { history } = pair[side];
  const familyAt = (step: number, slot: number) =>
    history[step].counts.findIndex(n => (slot -= n) < 0);
  petriDish(c, x, cy, size, { t, colour: C.water, inside: () => {
    const spread = ease(round, 0, 25);
    places.forEach(([x0, y0, x1, y1], i) => {
      const u = lerp(x0, x1, spread), v = lerp(y0, y1, spread);
      const a = t * .67 + 19 * i;
      const xx = x + size * (u + .006 * sin(a)), yy = cy + size * (v + .006 * cos(1.3 * a));
      const d = size * .128;
      const current = familyAt(Math.floor(round), i), next = familyAt(Math.ceil(round), i);
      const k = ease(t, p.four + .14 * Math.floor(i / 8), .63);
      faded(c, k, () => {
        c.translate(xx, yy); c.rotate(.4 * sin(i + 1.2) + .12 * cos(a));
        c.drawImage(stain(current), -d / 2, -d / 2, d, d);
        if (next !== current) faded(c, round % 1, () => c.drawImage(stain(next), -d / 2, -d / 2, d, d));
      });
    });
  } });
}

// A key shows a single sampled cell. Score positions with the exact
// match test used by the model, leaving every mismatch hollow.
export function teeth(c: Pen, x: number, y: number, width: number, cell: Cell, lock: Uint8Array, reveal = 1, count = false) {
  const pitch = width / (LEN + 2.6);
  c.save();
  c.translate(x - width / 2, y);
  c.scale(pitch, pitch);
  c.lineJoin = "round";
  const rim = mix(C.machine, C.ink, .47);
  const handle = new Path2D("M1.88 .21H12.36Q12.51 .21 12.51 .33V.68Q12.51 .78 12.36 .78H1.87A.95 .95 0 1 1 1.88 .21Z");
  fill(c, handle, mix(C.machine, C.paper, .42));
  line(c, handle, rim, .068);
  fill(c, oval(.98, .47, .44), C.paper);
  line(c, oval(.98, .47, .44), rim, .062);
  line(c, "M2.26 .49H12.27", wash(C.card, .8), .064);
  let n = 0;
  for (let i = 0; i < LEN; i++) {
    const slot = new Path2D();
    slot.roundRect(2.55 + i, -.89, .78, 1.1, .065);
    fill(c, slot, mix(C.paper, C.dead, .13));
    line(c, slot, C.muted, .064);
    if (cell.tip[i] + lock[i] !== FULL) continue;
    const show = count ? ease(reveal, n * .26, .46) : reveal;
    n++;
    faded(c, show, () => {
      fill(c, slot, C.ok);
      line(c, slot, edge(C.ok), .063);
      if (count) say(c, String(n), 2.94 + i, -.34,
        { size: .59, weight: 710, color: C.card, halo: false });
    });
  }
  c.restore();
}

function start(c: Pen, t: number, p: Plan, side: number, x: number) {
  const fork = side ? p.blind : p.contest;
  const odds = ease(t, side ? p.draw : p.chance, .63);
  const { sisters, weight, lock } = pair[side];
  faded(c, during(t, fork + .22, p.run + .38, .5), () => {
    for (const [i, child] of sisters.entries()) {
      const pos = x + (i ? 103 : -103);
      teeth(c, pos, 290, 193, child, lock);
      say(c, String(child.fits), pos, 346, { size: 37, weight: 650, halo: false });
      const w = 103 * (side ? 1 : amount(child.fits) / weight) * odds;
      if (w > 0) line(c, `M${pos - w / 2} 440h${w}`, blue, 13);
    }
    say(c, tr("分裂机会", "Odds of dividing"), x, 396, { size: 23, weight: 610, alpha: odds });
  });
}

const span = 338, height = 153;
function river(history: RecordPoint[], side: number) {
  const rand = brushRandom(357 + side);
  const x = (j: number) => j * span / ROUNDS;
  const y = (j: number, f: number) => {
    const counts = history[j].counts.slice(0, f).reduce((a, b) => a + b, 0);
    return 22 + counts / SIZE * height;
  };
  return plate(span + 12, height + 45, c => {
    c.translate(5, 0);
    for (let f = 0; f < 4; f++) {
      const end = history.findIndex(h => !h.counts[f]);
      const last = end < 0 ? ROUNDS : end;
      const path = new Path2D();
      const bank = (start: number, stop: number, n: number) => {
        const step = Math.sign(stop - start);
        path.lineTo(x(start), y(start, n));
        for (let j = start; j !== stop; j += step) {
          const mid = x(j + step * .5);
          path.bezierCurveTo(mid, y(j, n), mid, y(j + step, n), x(j + step), y(j + step, n));
        }
      };
      bank(0, last, f); bank(last, 0, f + 1); path.closePath();
      const hue = COLOURS[f];
      fill(c, path, mix(hue, C.paper, .23));
      c.save(); c.clip(path);
      for (let i = 0; i < 24; i++) {
        bloom(c, rand() * x(last), 30 + rand() * height, 34 + rand() * 81, 8 + rand() * 24,
          [C.paper, hue, edge(hue)][i % 3], .21, i * 17 + 8);
      }
      for (let i = 0; i < 160; i++) {
        const j = Math.floor(rand() * last), v = lerp(y(j, f), y(j, f + 1), rand());
        line(c, `M${x(j)} ${v}q14 -4 32 0`, wash(i % 2 ? C.paper : edge(hue), .08 + rand() * .29), .55 + rand());
      }
      grain(c, path, .47); c.restore();
      line(c, path, edge(hue), 1.55);
    }
  });
}

function flow(c: Pen, t: number, p: Plan, side: number, x: number, round: number) {
  const left = x - 155, top = 265;
  faded(c, during(t, p.run, p.measure + .66, .54), () => {
    const ink = cached(`descent-${side}`, () => river(pair[side].history, side));
    c.save();
    c.beginPath(); c.rect(left - 4, top, 5 + span * round / ROUNDS, height + 45); c.clip();
    c.drawImage(ink, left - 5, top, span + 12, height + 45); c.restore();
    COLOURS.forEach((h, f) => {
      say(c, family(f), left - 23, top + 22 + (f + .5) * height / 4, { color: edge(h), size: 24, weight: 670 });
    });
    const won = ease(t, Math.max(p.won, p.victory - .22), .69);
    say(c, family(pair[side].sample.line), left + span - 52, 351, { size: 56, weight: 710, alpha: won, color: C.card, halo: false });
  });
}

function result(c: Pen, t: number, p: Plan, side: number, x: number) {
  const { sample, mean, founder, lock } = pair[side];
  const test = p.test[side], answer = p.answer[side];
  faded(c, ease(t, test, .57), () => {
    teeth(c, x, 311, 402, sample, lock, ease(t, answer, .58));
  });
  const read = ease(t, answer + .32, .5), slide = .56;
  faded(c, read, () => {
    const centre = x + 72 * ease(t, p.worse, slide);
    say(c, tr("平均", "Mean"), centre - 60, 442, { size: 23, weight: 600 });
    say(c, mean.toFixed(1), centre + 31, 442, { size: 55, weight: 710, color: blue });
    faded(c, ease(t, p.worse + slide, .43), () => {
      say(c, tr(`开头 ${founder.fits}`, `Start ${founder.fits}`), x - 120, 442, { size: 30, weight: 600 });
      arrow(c, x - 64, 442, x - 31, 442, C.ink, 2.6);
    });
  });
}

function lottery(c: Pen, t: number, p: Plan) {
  const run = clamp((t - p.run) / (p.victory - p.run));
  const round = ROUNDS * (.72 * run + .28 * ease(run, 0, 1));
  for (const [side, x] of [253, 707].entries()) {
    faded(c, ease(t, p.dishes + side * .1, .65), () => dish(c, t, p, side, x, round));
    say(c, side ? tr("抽签", "By lottery") : tr("看钥匙", "By the key"), x, 45,
      { size: 34, weight: 690, alpha: ease(t, side ? p.draw : p.contest, .45) });
    start(c, t, p, side, x);
    flow(c, t, p, side, x, round);
    result(c, t, p, side, x);
  }
  faded(c, during(t, p.begin + .4, p.contest + .31, .48), () => {
    const { founder, lock } = pair[0];
    const reveal = ease(t, p.three, .91);
    teeth(c, 480, 316, 772, founder, lock, reveal, true);
    say(c, tr("10 个齿", "10 teeth"), 480, 428, { size: 37, weight: 660, alpha: during(t, p.teeth, p.three + .22, .35) });
    say(c, `${founder.fits} / ${LEN}`, 480, 428, { size: 48, weight: 690, alpha: ease(reveal, .48, .52) });
  });
  // A single name links the dishes, even when the two fits are far apart.
  faded(c, ease(t, p.luck, .76), () => {
    const f = family(pair[0].sample.line);
    line(c, "M343 148H394M566 148H617", blue, 1.9);
    say(c, tr(f + "家", "Family " + f), 480, 147, { size: 29, weight: 670, color: blue });
  });
  faded(c, during(t, p.rounds, p.measure + .57), () => {
    say(c, tr("轮次", "Round"), 480, 139, { size: 22, weight: 600 });
    say(c, String(Math.floor(round)), 480, 192, { size: 59, weight: 690 });
  });
}

export function modelLabel(c: Pen, alpha = 1) {
  say(c, tr("计算机模拟", "Computer model"), 480, 46, { size: 21, color: C.inkSoft, weight: 580, alpha });
}

export function paint(c: Pen, t: number, m: Moments) {
  c.drawImage(ground(), 0, 0, 960, 540);
  const p = moments(m);
  faded(c, 1 - ease(t, p.dishes - .33, .97), () => trees(c, t, m));
  if (t >= p.dishes) lottery(c, t, p);
  modelLabel(c, ease(t, p.model));
}
