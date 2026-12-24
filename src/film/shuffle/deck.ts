// Follow one gene in both copies, then a piece of the chromosome it rides on.
import { tr } from "../../i18n";
import { line, type Pen } from "../../sims/illustration";
import { seeded } from "../../sims/random";
import { animalCell, chromosomePair } from "../cells";
import type { Moments } from "../film";
import { C, clamp, during, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import { child, reader, shallows } from "./deck-art";
import { deal, single } from "./deck-hands";

const colours = [C.membrane, C.energy];
const names = () => [tr("来自妈妈", "From your mother"), tr("来自爸爸", "From your father")];

// The demonstration in sims/shuffle, with the same range of exchange sites.
// Keep the middle child's draw in view as we make the two beside it.
const random = seeded(143282);
const draws = [201, 480, 759].map(x => ({
  x, crossings: [.25 + .5 * random()], pick: Number(random() >= .5),
}));

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("deck", zh, en);
  return {
    start: m("deck"), gene: at("几乎每个基因", "You have two copies"),
    father: at("一份来自爸爸", "one from your father"), mother: at("一份来自妈妈", "and one from your mother"),
    pass: at("你在往下传以前", "before you pass"), shuffle: at("洗一次牌", "you shuffle"),
    row: at("基因就排在", "Genes sit in a row"), dna: at("长长的 DNA", "a very long piece of DNA"),
    first: at("爸爸给的那条", "The one from your father"), second: at("和妈妈给的那条", "and the one from your mother"),
    lie: at("并排躺好", "lie down side by side"), trade: at("互换一截", "and swap pieces"),
    pick: at("随手抽一条", "one is picked"), again: at("所以", "That's why"),
    twins: at("除了同卵双胞胎", "apart from identical twins"),
    children: at("同一对父母", "no two children"), last: m("combos", "你的 DNA", "Your DNA"),
  };
}
type Plan = ReturnType<typeof plan>;

// Reinforce a few bands on the shared drawing at the same loci in both
// rows. The two hatches at each locus have different slopes, as in the figure.
function bands(c: Pen, size: number, row: number, time: number, scan: number, focus: number, swap: number) {
  // Leave clear the short bend to either side of the exchange site.
  // Farther out the bands can ride the ends all the way across.
  const crossing = draws[1].crossings[0];
  const bend = Math.min(1, swap * 4, (1 - swap) * 3);
  const across = clamp(swap * 4 - 1);
  for (const j of [1, 3, 6, 7, 10, 12, 14, 18, 20, 22, 25, 27]) {
    const u = j / 28, x = size * .92 * (u - .5);
    const k = j === 12 ? focus : ease(scan, u * .78, .18);
    const alpha = Math.abs(u - crossing) < .14 ? 1 - bend : 1;
    if (!k || !alpha) continue;
    const material = u > crossing && swap === 1 ? 1 - row : row;
    const travel = u > crossing && swap < 1 ? across : 0;
    const y = (row ? 1 : -1) * size * (.005 * Math.sin(time + u * 9) * (1 - 2 * travel) - .166 * travel);
    const dx = material * .0125 * size, dy = size * (j === 12 ? .027 : .029);
    // The gold end passes in front, hiding these marks as well as the ribbon.
    const visible = row ? 1 : ease(Math.abs(travel - .5), .22, .09);
    const ink = wash(mix(colours[material], C.ink, .45), .74 * k * alpha * visible);
    line(c, `M${x - dx} ${y + dy}L${x + dx} ${y - dy}`, ink, size * (j === 12 ? .022 : .014));
  }
}

function closeUp(c: Pen, t: number, p: Plan) {
  const time = (t - p.start) * .71, near = ease(t, p.pass, 2.22);
  const shore = ease(t, p.again, 1.48);
  const show = ease(t, p.start + .32, .97);
  const lie = ease(t, p.lie, Math.max(.42, p.trade - p.lie));
  const pick = ease(t, p.pick, .93);
  const { pick: which, crossings } = draws[1];
  const x = lerp(648, 480, near), y = lerp(257, 259, near);
  const size = lerp(497, 780, near);
  c.drawImage(ground(), 0, 0, 960, 540);
  faded(c, .64 * near, () => c.drawImage(ground("water"), 0, 0, 960, 540));
  animalCell(c, x + 4 * Math.sin(time), y, 584 + 554 * near,
    { cut: 0, alpha: (.32 - .11 * near) * (1 - shore), t: time });
  faded(c, 1 - ease(t, p.pass, .9), () => reader(c, 157 - 108 * near, 20, 1.04));
  faded(c, shore, () => shallows(c, time));
  // Start with the two copies far enough apart to read the two provenances.
  // Their ends come into register just before the crossover.
  const swap = through(t, [p.trade, 0], [lerp(p.trade, p.pick, .26), .25],
    [lerp(p.trade, p.pick, .63), .5], [lerp(p.trade, p.pick, .93), 1]);
  const sep = (1 - lie) * (38 + near * 6);
  const focus = ease(t, p.gene, .58);
  const scan = ease(t, p.row, p.dna - p.row + .7);
  const point = x - .92 * size / 14;
  say(c, tr("一个基因，两份", "Two copies of one gene"), x, y, { size: 27, weight: 660, alpha: focus * (1 - near) });
  const genes = Math.max(p.row + .31, p.shuffle + 2.3);
  say(c, tr("洗牌", "Shuffling"), x, 56, { weight: 680, size: 35, alpha: during(t, p.shuffle, genes) });
  faded(c, during(t, genes, p.first), () => {
    say(c, tr("基因", "Genes"), point, 53, { size: 27, weight: 650 });
    for (const j of [10, 12, 14]) {
      const u = (j - 12) / 2;
      line(c, `M${point + u * 13} 74L${point + 51 * u - 22} 109`, C.inkSoft, 1.6);
    }
  });
  say(c, "DNA", x, 456, { size: 27, weight: 650, alpha: during(t, p.dna, p.first + .05) });
  if (swap > 0 && swap < 1) chromosomePair(c, x, y, size, { t: time, crossings, exchange: swap });
  for (const row of [0, 1]) {
    const s = row ? 1 : -1;
    const name = row ? p.father : p.mother, again = row ? p.first : p.second;
    const speak = Math.max(during(t, name, p.pass + .4), during(t, again, p.lie + .4));
    const color = mix(colours[row], C.ink, row ? .54 : .31);
    say(c, names()[row], x + (1 - near) * 114, y + s * (size * .128 + sep + 27),
      { color, weight: 650, size: 24, alpha: speak });
    const here = show * (1 - .56 * during(t, row ? p.second : p.first, row ? p.lie : p.second, .39));

    const drawn = which === row;
    const small = drawn ? shore : 0;
    const length = lerp(size + (drawn ? 51 : -142) * pick, 228, small);
    const from = y + s * (size * .083 + sep);
    const py = lerp(lerp(from, drawn ? 262 : y + s * 144, pick), 89, small);
    faded(c, here * (drawn ? 1 : 1 - pick * .85 - shore * .15), () => {
      c.translate(x + s * sep * .51 * near, py);
      c.rotate(-s * sep * .00125 * near);
      if (!swap || swap === 1) single(c, length, row, swap ? crossings : [], time);
      faded(c, 1 - shore, () => bands(c, length, row, time, scan, focus, swap));
      faded(c, focus * (1 - near), () => ring(c, point - x, 0, 22, 34, focus, C.ink));
    });
  }
  const site = x + .92 * size * (crossings[0] - .5);
  const join = during(t, p.trade, p.pick + .18, .42);
  faded(c, join, () => {
    c.setLineDash([6, 7]);
    line(c, `M${site} 116V${y - 104}M${site} ${y + 104}V402`, C.ink, 2.4);
  });
  if (shore > 0) siblings(c, time, t, p);
}

function siblings(c: Pen, time: number, t: number, p: Plan) {
  const span = p.children - p.twins;
  for (const i of [0, 1, 2]) {
    const { x, pick, crossings } = draws[i];
    if (i !== 1) {
      const start = p.twins + (i ? .58 : .12) * span;
      const take = ease(t, start + 1.03, .56);
      const exchange = ease(t, start + .28, .75);
      faded(c, ease(t, start, .46), () => {
        if (!take) return chromosomePair(c, x, 89, 228, { t: time, crossings, exchange });
        for (const row of [0, 1]) faded(c, pick === row ? 1 : 1 - take, () => {
          c.translate(x, 89 + (row ? 1 : -1) * 228 * .083 * (row === pick ? 1 - take : 1));
          single(c, 228, row, crossings, time);
        });
      });
    }
    faded(c, ease(t, p.children + [.27, 0, .55][i], .86), () => child(c, time, i, x));
  }
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m), next = ease(t, p.last, 1.13);
  if (next < 1) closeUp(c, t, p);
  faded(c, next, () => deal(c, t, m));
}
