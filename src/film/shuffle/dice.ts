// One height, many small contributions. Keep the first person at the
// measuring rule until the dice have all come to rest.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { seeded } from "../../sims/random";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { dna } from "../molecules";
import { blue, brass, brown, die, person, wood } from "./dice-art";
import { board, pigment } from "./dice-board";
import { fisher } from "./dice-fisher";
import { pea } from "./peas-pod";

const rand = seeded(2090);
// One handful per person. Group nearby totals into columns five pips
// wide. Count the places *within* a column before animating the arrivals.
const counts = Array<number>(15).fill(0);
const sample = Array.from({ length: 145 }, () => {
  const faces = Array.from({ length: 60 }, () => 1 + Math.floor(rand() * 6));
  const total = faces.reduce((a, b) => a + b);
  const bin = Math.round((total - 210) / 5) + 7;
  return { faces, total, bin, place: counts[bin]++ };
});

const foot = 446, rule = 833, x = 736;
const height = (total: number) => total * 5 / 3;

function measure(c: Pen, y: number) {
  c.drawImage(wood(49, 424), rule, foot - 424, 49, 424);
  for (let i = 0; i < 101; i++) {
    const u = foot - i * 4.13;
    line(c, `M${rule} ${u}h${i % 5 === 0 ? 35 : 15}`, brown, i % 5 ? .95 : 2);
  }
  const head = `M${rule - 11} ${y - 15}h66v30h-66v-15H${x - 52}v-7H${rule - 11}Z`;
  fill(c, head, blue);
  line(c, head, C.ink, 1.6);
  line(c, `M${rule - 2} ${y}h47`, C.paper, 2.2);
  dot(c, rule + 22, y, 6, C.ink);
  dot(c, rule + 22, y, 4, C.energy);
}

function horizon() {
  return cached("footing", () => plate(W, H, c => {
    const bank = new Path2D("M-5 455Q122 441 307 446H990V550H-5Z");
    fill(c, bank, mix(C.paper, brass, .19));
    bloom(c, 633, 385, 376, 164, C.membrane, .14, 427);
    bloom(c, 843, 98, 215, 228, C.energy, .16, 337);
    c.clip(bank);
    bloom(c, 716, 468, 374, 54, brown, .38, 15);
    bloom(c, 176, 487, 368, 61, C.paper, .74, 26);
    const r = brushRandom(133);
    for (let i = 0; i < 100; i++)
      line(c, `M${r() * W} ${foot + r() * 115}l${r() * 80} -1`, wash(brown, r() * .36), .83);
    grain(c, bank, .56);
    line(c, bank, brown, 2.8);
  }));
}

function survey(c: Pen, t: number, m: Moments) {
  const d = (zh: string, en: string) => m("dice", zh, en);
  const gene = d("是哪个基因", "Which gene"), none = d("一个也找不到", "There isn't one");
  const year = d("二〇二二年", "In twenty twenty-two"), millions = d("五百多万人", "more than five million");
  const sites = d("一万两千多处", "over twelve thousand"), up = d("有的让人高一点", "Some make you a bit taller");
  const down = d("有的让人矮一点", "some a bit shorter"), mm = d("大多也就", "mostly by about");
  const study = ease(t, year, .65), change = ease(t, sites, .77), detail = ease(t, up, .79);
  const rise = ease(t, up, .6), fall = ease(t, down, .6);
  const y = 265 - 74 * change + 163 * detail;
  const cy = (v: number) => y + 34 * Math.sin(5 * v + .5) - 20 * v;
  const pos = (v: number): [number, number] => [625 * v - 28, cy(v)];
  const mark = during(t, gene, none + .5, .67);
  faded(c, 1 - study + ease(t, sites + .5, .42), () => {
    dna(c, pos, {
      seq: "GAATGCTCTGTGCATCATTAGCT", twist: 1, t,
      mark: i => ({ covered: 1, highlight: i === 12 ? mark : 0 }),
    });
    ring(c, ...pos(.54), 49, 70, mark, brass);
    say(c, "?", 310, 138, { size: 62, weight: 700, alpha: mark });
    for (let i = 0; i < 15; i++) {
      const spot = ease(t, sites + .081 * (i * 7 % 15));
      const active = (i === 4 ? rise : i === 10 ? fall : 0);
      faded(c, spot * (1 - detail + active), () => {
        const [u, v] = pos((i + 1) / 16);
        dot(c, u, v, 8 + active * 5, C.paper);
        dot(c, u, v, 6 + active * 4, i === 10 && active ? blue : brass);
      });
    }
  });
  faded(c, study * (1 - detail), () => {
    const at = ease(t, d("有人查了", "a study of"), 1.52);
    const y = lerp(326, 387, change);
    say(c, "2022", 313, 98, { size: 47, weight: 630, alpha: 1 - ease(t, sites - .51, .46) });
    for (let j = 0; j < 5; j++) {
      const h = (62 + j * 11) * (1 - .34 * change);
      for (let i = 0; i < 23; i++) {
        const u = 48 + i * 24 + j % 2 * 11;
        faded(c, (.23 + .17 * j) * ease(at, .018 * i + j * .04, .4), () =>
          person(c, u, y - (4 - j) * (23 - change * 7), h * (1 + .07 * Math.cos(i * 2 + j)), (j * 3 + i * 7) % 9));
      }
    }
    const words = { weight: 680, size: 39, color: blue };
    say(c, tr("500 多万人", "5 million+ people"), 314, 382 + 39 * change, { ...words, alpha: ease(t, millions) });
    say(c, tr("12,000 多处", "12,000+ sites"), 314, 59, { ...words, alpha: change });
  });
  // Magnified divisions of the same rule. The real change would be a
  // fraction of a pixel at the scale of the whole person.
  faded(c, detail, () => {
    const lens = new Path2D(); lens.arc(305, 152, 118, 0, 7);
    line(c, "M395 76L839 91M388 235L839 102", wash(brown, .54), 1.5);
    fill(c, lens, C.paper);
    c.save(); c.clip(lens);
    c.drawImage(wood(175, 295), 147, 0, 175, 295);
    for (let i = -2; i <= 2; i++) line(c, `M272 ${152 + 49 * i}h50`, brown, 2.4);
    c.restore();
    line(c, lens, brown, 3.2);
    line(c, "M265 152H401", C.ink, 2);
    const tick = (i: number, side: number, k: number, ink: string) => {
      const [u, v] = pos(i / 16);
      faded(c, k, () => {
        const y = 152 + 49 * side;
        drawn(c, `M${u} ${v - 12}Q${u} ${y} ${side < 0 ? 198 : 412} ${y}`, 340, k, ink, 2.2);
        line(c, `M335 152v${49 * side}l-8 ${-12 * side}m8 ${12 * side}l8 ${-12 * side}`, ink, 4);
        line(c, `M283 ${y}H389`, ink, 3.4);
      });
    };
    tick(5, -1, rise, brown);
    tick(11, 1, fall, blue);
    say(c, tr("约 1 毫米", "≈ 1 mm"), 511, 141, { weight: 680, size: 37, alpha: ease(t, mm) });
  });
}

// Spread a handful on the bench, then let its pips enter the sum.
const scatter = (() => {
  const r = brushRandom(427);
  return Array.from({ length: 60 }, (_, i) => {
    const j = Math.floor(i / 10);
    return {
      x: 58 + i % 10 * 59 + 12 * r(), y: 418 - 52 * j - r() * 9,
      delay: j * .116 + r() * .13, spin: r() * 3 - 1.5, angle: (r() - .5) * .45,
    };
  });
})();

// The length each die adds is proportional to the pips on its face.
// The smaller throws follow the very same rule as the first.
const examples = [
  { index: 0, at: x, who: 0 },
  { index: 5, at: 452, who: 1 },
  { index: 4, at: 191, who: 4 },
];

function handful(c: Pen, which: number, time: number, start: number, add: number) {
  const { index, at } = examples[which];
  const { faces, total } = sample[index];
  const f = (time - start) / (add - start);
  const s = which ? .41 : 1;
  let current = 0;
  scatter.forEach(({ x, y, delay, spin, angle }, j) => {
    const u = clamp((f * 2.1 - delay) / .76);
    const b = clamp((f * 2.1 - delay - .76) * 3);
    const bounce = Math.sin(Math.PI * b) * (1 - .48 * b);
    const gather = ease(time, add + j / 60 * (which ? .22 : .34), which ? .34 : .41);
    const dx = at - (which === 2 ? 91 : 76);
    const dy = foot - height(total) * (current + faces[j] / 2) / total;
    const px = lerp((which ? at - 139 : 0) + (x + spin * (1 - u) * 31) * s, dx, gather);
    const py = lerp(-70 + (foot + 70 + s * (y - foot)) * u ** 2 - 24 * s * bounce, dy, gather);
    const w = 49 * s * (1 - gather * .76);
    faded(c, 1 - gather ** 2, () => {
      c.translate(px, py);
      c.rotate(angle + spin * (1 - u + .11 * bounce));
      c.drawImage(die(faces[j]), -w / 2, -w / 2, w, w);
    });
    faded(c, gather ** 2, () => {
      const h = faces[j] * height(total) / total;
      c.fillStyle = j % 2 ? brass : C.energy;
      c.fillRect(dx - 7, dy - h / 2, 14, h - .4);
    });
    current += faces[j];
  });
}

function placeInCrowd(i: number) {
  const { total, bin, place } = sample[i];
  const alone = place === counts[bin] - 1 && place % 2 === 0;
  return {
    x: 480 + 56 * (bin - 7) + (alone ? 0 : place % 2 * 20 - 10),
    y: 415 - Math.floor(place / 2) * 31,
    h: 27 * height(total) / 350,
  };
}

function population(c: Pen, t: number, m: Moments, start: number) {
  const tall = m("dice", "特别高的", "Very tall people");
  const short = m("dice", "特别矮的", "very short people");
  const n = sample.length * clamp((t - start - .13) / 1.13);
  const k = ease(t, start, .8);
  faded(c, k, () => {
    const base = new Path2D();
    counts.forEach((count, i) => {
      const h = 31 * count / 2;
      base.rect(480 + 56 * (i - 7) - 23, 419 - h, 46, h);
    });
    faded(c, .39 * ease(t, start + .65, .91), () => pigment(c, base));
    line(c, "M42 419H918", blue, 2);
    sample.forEach((_, j) => {
      if (examples.some(e => e.index === j)) return;
      const { x, y, h } = placeInCrowd(j);
      const up = ease(n, j - 8, 9);
      faded(c, up, () => person(c, x, y + 12 * (1 - up), h, j % 8));
    });
    for (const side of [-1, 1]) {
      const more = side > 0, x = 480 + side * 392;
      const v = ease(t, Math.max(more ? tall : short, start + 1.14), .59);
      ring(c, x, 398, 24, 28, v, brown);
      say(c, more ? tr("高", "Tall") : tr("矮", "Short"), x, 455, { weight: 650, size: 26, color: blue });
    }
  });
}

function throws(c: Pen, t: number, m: Moments) {
  const d = (zh: string, en: string) => m("dice", zh, en);
  const question = d("你长多高", "Which gene"), birth = d("就像你出生以前", "before you were born");
  const throwAt = d("掷了一大把", "somebody threw"), add = d("加起来", "Add them all up");
  const many = d("多半落在中间", "most people land") + 1.03;
  const show = ease(t, question, .79), roll = ease(t, birth, throwAt - birth + .31);
  const wide = ease(t, many, .8);
  faded(c, 1 - show, () => {
    const spread = ease(t, m("dice"), question - m("dice"));
    pea(c, 284 - spread * 13, 259, 168, 0, -.18 * spread);
    pea(c, 665 + spread * 13, 254, 166, 1, .22 * spread);
  });
  faded(c, show * (1 - wide), () => {
    c.drawImage(horizon(), 0, 0, W, H);
    faded(c, 1 - ease(t, throwAt - .24, .66), () => survey(c, t, m));
    measure(c, foot - height(sample[0].total));
  });
  if (wide) population(c, t, m, many);
  examples.forEach(({ index, at, who }, i) => {
    const spot = placeInCrowd(index);
    const begin = i ? add + .17 * i : throwAt;
    const sum = i ? begin + .67 : add;
    const appear = ease(t, sum, i ? .52 : .83);
    const alpha = i ? appear : 1 - .74 * roll * (1 - appear);
    faded(c, show * alpha, () => person(c, lerp(at, spot.x, wide), lerp(foot, spot.y, wide),
      lerp(height(sample[index].total), spot.h, wide), who));
    if (t >= begin) faded(c, 1 - wide, () => handful(c, i, t, begin, sum));
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const balls = ease(t, m("bell"), .61), debate = ease(t, m("fisher"), .83);
  c.drawImage(ground(), 0, 0, W, H);
  faded(c, 1 - balls, () => throws(c, t, m));
  faded(c, balls * (1 - debate), () => board(c, t, m));
  faded(c, debate, () => fisher(c, t, m));
}
