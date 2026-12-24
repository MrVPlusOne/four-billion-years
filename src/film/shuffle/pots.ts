// Two different comparisons. The horizontal bracket gathers one group.
// The vertical measure connects the means of two groups.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, camera, clamp, drawn, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { pea } from "./peas-pod";
import { hills, ledge, packet, rice, seedling, vessel } from "./pots-art";
import { bracket, century, twins } from "./pots-korea";

const blue = mix(C.membrane, C.ink, .46), rust = mix(C.selfish, C.ink, .32);
const bed = 330, pitch = 64, unit = 1.72;
// The two samples in the lecture's shuffle-specimens.seedlings, enlarged.
const pots = [
  { x: 254, rich: false, heights: [53, 77, 41, 66, 53] },
  { x: 706, rich: true, heights: [126, 159, 120, 142, 133] },
];
type Pot = typeof pots[number];
const [low, high] = pots.map(({ heights }) => bed - unit * heights.reduce((a, b) => a + b) / heights.length);

function plan(m: Moments) {
  const p = (zh: string, en: string) => m("pots", zh, en);
  return {
    korea: m("korea", "那么", "So take"), food: p("吃了些什么", "what people ate"),
    pots: p("拿两个花盆", "Think of two flower pots"), bag: p("同一包种子", "same packet of seeds"),
    sow: p("撒在两个盆里", "goes into both"), rich: p("这盆土肥", "This one has rich soil"),
    poor: p("那盆土瘦", "that one has poor soil"), one: p("同一个盆里", "Within one pot"),
    water: p("浇水", "same water"), sun: p("晒太阳", "same sun"), tall: p("谁高谁矮", "who's tall"),
    seeds: p("看的是种子", "comes down to the seeds"), both: p("可两个盆", "But the plants"),
    gap: p("差了一大截", "far taller"), soil: p("看的是土", "that's the soil"),
    eighty: p("八成靠基因", "Eighty percent genes"), within: p("一个盆里的事", "within a pot"),
    change: p("换了土", "Change the soil"), end: m("recap"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m), here = ease(t, p.korea), food = ease(t, p.food, .76), garden = ease(t, p.pots, .82);
  c.drawImage(ground(), 0, 0, 960, 540);
  faded(c, 1 - here, () => twins(c, t, m));
  if (!here) return;
  faded(c, here * (1 - garden), () => hills(c, t));
  faded(c, here * (1 - food), () => century(c, t, m));
  faded(c, food * (1 - garden), () => {
    ledge(c);
    for (const pot of pots) rice(c, pot.x, t, pot.rich);
  });
  faded(c, garden, () => planting(c, t, p));
}

function planting(c: Pen, t: number, p: Plan) {
  const focus = through(t, [p.one, 0], [p.one + 1.58, 1], [p.both, 1], [p.both + 1.55, 0]);
  const arrive = ease(t, p.pots, p.bag - p.pots + .52);
  const close = 1 + .48 * focus;
  camera(c, 480 - 213 * focus, 375 - arrive * 105 + 40 * focus, close, () => {
    ledge(c);
    faded(c, 1 - focus, () => plant(c, t, p, pots[1]));
    plant(c, t, p, pots[0]);
    sow(c, t, p);
    weather(c, t, p);
    faded(c, during(t, p.tall, p.both + .4), () => {
      const [a, b] = [1, 2].map(j => bed - pots[0].heights[j] * unit - 5);
      const path = `M166 ${a}H222V${b}H276`;
      const k = ease(t, p.tall, .79);
      drawn(c, path, 110 + b - a, k, C.paper, 5.4);
      drawn(c, path, 110 + b - a, k, blue, 2.3);
    });
    const lines = ease(t, p.gap, .75);
    faded(c, lines, () => compare(c, t, p));
  });
}

function plant(c: Pen, t: number, p: Plan, pot: Pot) {
  const { x, rich, heights } = pot;
  const named = ease(t, rich ? p.rich : p.poor);
  c.save(); c.translate(x, bed);
  vessel(c, rich);
  faded(c, named, () => {
    fill(c, "M-72 81L-63 78L77 79L75 122L-75 124Z", mix(C.paper, C.energy, .085));
    say(c, rich ? tr("肥土", "Rich soil") : tr("贫土", "Poor soil"), 0, 101,
      { size: 27, weight: 660, halo: false });
  });
  const sprout = ease(t, p.water + .07, Math.max(1, p.tall - p.water - .12));
  for (const [i, h] of heights.entries()) {
    const dest = (i - 2) * pitch;
    const toss = clamp((t - p.sow - .083 * (rich ? i : 4 - i)) / .75);
    if (!toss) continue;
    const u = lerp(480 - x + (rich ? 19 : -19), dest, toss);
    const v = -132 * (1 - toss * toss) - Math.sin(toss * Math.PI) * 18;
    if (toss < 1) {
      pea(c, u, v, 11, 0, i + 5 * toss);
      continue;
    }
    c.save(); c.translate(dest, 0);
    seedling(c, t, i, unit * h, sprout);
    const seed = during(t, p.seeds, p.both + .4);
    const buried = ease(t, p.both, .6);
    faded(c, 1 - buried, () => {
      if (seed) dot(c, 0, 0, 15.3 * seed, C.paper);
      pea(c, 0, 0, 11 - 2 * sprout + 4 * seed, 0, i + 5);
    });
    line(c, "M-7 3l5 -1l4 1l5 -2", wash(rich ? C.ink : C.inkSoft, buried * .77), 2.4);
    c.restore();
  }
  c.restore();
}

function sow(c: Pen, t: number, p: Plan) {
  const scatter = ease(t, p.bag, p.sow - p.bag);
  faded(c, during(t, p.bag, Math.max(p.sow + .91, p.rich), .43), () => {
    c.translate(480, 193 + 7 * scatter); c.rotate(-.09 + .11 * Math.sin((t - p.bag) * 5));
    packet(c);
  });
}

function weather(c: Pen, t: number, p: Plan) {
  const sunlight = during(t, p.sun, p.both + .52, .56);
  faded(c, sunlight, () => {
    c.drawImage(cached("sun", () => plate(440, 290, q => {
      bloom(q, 146, 101, 195, 152, C.energy, .14, 23);
      bloom(q, 146, 101, 97, 86, C.energy, .18, 42);
      dot(q, 146, 101, 32, mix(C.energy, C.paper, .41));
      bloom(q, 140, 93, 26, 27, C.card, .6, 22);
      for (let i = 0; i < 16; i++) {
        const x = Math.sin(i * Math.PI / 8), y = Math.cos(i * Math.PI / 8);
        line(q, `M${146 + 39 * x} ${101 + 39 * y}l${x * 13} ${y * 13}`, wash(C.energy, .69), 2);
      }
    })), -82, 92, 440, 290);
  });
  const rain = during(t, p.water, p.tall + .07, .41);
  faded(c, rain, () => {
    const r = brushRandom(191);
    for (let j = 0; j < 47; j++) {
      const d = ((t - p.water) * 1.53 + r()) % 1;
      const x = 114 + 293 * r() - d * 18, y = lerp(139, bed, d);
      line(c, `M${x} ${y}l1 -10`, wash(C.membrane, Math.min(1, d * 4) * .62), 1.55);
    }
  });
}

function compare(c: Pen, t: number, p: Plan) {
  const within = ease(t, p.eighty), change = ease(t, p.change);
  const between = 1 - within + change;
  faded(c, between, () => {
    for (const [x, y, dir] of [[93, low, 1], [867, high, -1]]) {
      c.save(); c.setLineDash([9, 7]);
      for (const [ink, width] of [[C.paper, 6], [rust, 3]] as const) {
        line(c, `M${x} ${y}h${387 * dir}`, ink, width);
      }
      c.restore();
    }
    const soil = ease(t, p.soil, .41), mid = (high + low) / 2, blank = 21 * soil;
    drawn(c, `M466 ${low}h28m-14 0V${mid + blank}M480 ${mid - blank}V${high}m-14 0h28`,
      low - high + 60, ease(t, p.gap + .2), rust, 3);
    say(c, tr("土壤", "Soil"), 480, mid, { size: 26, weight: 670, color: rust, alpha: soil });
  });
  faded(c, within * (1 - ease(t, p.end - .65)), () => {
    bracket(c, 254, 149, 356, ease(t, p.within));
    say(c, tr("基因 ≈ 80%", "Genes ≈ 80%"), 254, 74, { size: 37, weight: 710, color: blue });
    say(c, tr("同一群人中的身高差异", "Human height variation in a group"), 254, 119, {
      size: 21, weight: 560,
    });
  });
}
