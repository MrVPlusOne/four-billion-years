// Hayflick's counter. Open up one cell to see what it is that counts.
import { tr } from "../../i18n";
import { dot, line, type Pen } from "../../sims/illustration";
import { animalCell, petriDish } from "../cells";
import { edge } from "../cells-art";
import type { Moments } from "../film";
import { C, clamp, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { lobe } from "../molecules-art";
import { dna } from "../molecules";
import { chromosome, counter, family } from "./caps-art";
import { guards } from "./caps-guards";

const brown = mix(C.energy, C.ink, .7);

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("caps", zh, en);
  return {
    start: m("caps"), count: a("计数器", "a counter"),
    year: a("一九六一年", "In nineteen sixty-one"), name: a("海弗里克", "Leonard Hayflick"),
    dish: a("养在培养皿里", "human cells growing"), divide: a("分裂五十次", "divide about fifty"),
    stop: a("就再也不分了", "and then they stop"),
    look: a("看看染色体", "Look at the ends"), caps: a("各戴着", "Each one wears"),
    telomere: a("端粒", "a telomere"), dna: a("DNA 的最末尾", "The very tip"),
    gap: a("总是不容易抄全", "is hard to copy"), repeat: a("一遍一遍地分裂", "So as the cells divide"),
    shorter: a("帽子就越来越短", "the caps get shorter"), short: a("短到护不住了", "When the cap is too short"),
    halt: a("细胞就停下来", "the cell stops"), cancer: a("可大多数癌细胞", "But most cancer cells"),
    unlock: a("把这把锁也撬开了", "have broken this lock"), enzyme: a("有一种酶", "There's an enzyme"),
    extend: a("能把帽子重新接长", "makes the caps longer"), active: a("又让它开了工", "switched it back on"),
    on: a("所以", "So they can just keep"), end: m("guards"),
  };
}

type Plan = ReturnType<typeof plan>;

function dish(c: Pen, t: number, p: Plan) {
  const aside = ease(t, p.year, 1.45), appear = ease(t, p.dish, .68);
  const age = Math.min(t, p.stop + .15);
  // Follow one lineage. After two full cycles the counter skips ahead
  // while pale descendants occupy the rest of the dish.
  const rounds = 4 * clamp((age - p.divide) / Math.max(1.22, p.stop - p.divide + .15));
  const look = ease(t, p.look, 1.36);
  const text = { weight: 670, halo: false };
  const names = 1 - ease(t, p.look - .34, .39);
  say(c, "1961", 300, lerp(224, 66, appear), { ...text, size: lerp(64, 51, appear), alpha: names * ease(t, p.year + .38) });
  say(c, tr("海弗里克", "Leonard Hayflick"), 300, lerp(294, 117, appear),
    { ...text, size: 32, alpha: names * ease(t, p.name) });
  faded(c, appear, () => {
    c.translate(300 + 180 * look, 327 - 77 * look);
    c.scale(1 + 2.1 * look, 1 + 2.1 * look);
    petriDish(c, 0, 0, 528, { tilt: .56 * (1 - look), t: age, colour: C.membrane,
      inside: () => {
        for (let j = -4; j <= 4; j++) for (let i = -5; i <= 5; i++) {
          const x = 47 * i + (j % 2) * 21, y = 41 * j;
          const r = Math.hypot(x, y / .66);
          if (r > 220 || Math.hypot(x, y) < 71 || Math.hypot(x - 78, y + 34) < 53 || Math.hypot(x + 82, y - 35) < 48) continue;
          const u = ease(rounds, 1.23 + (r - 84) * .01 + .28 * Math.cos(i * 8 + j), .8);
          animalCell(c, x, y, 44, { t: age + i, alpha: .54 * u });
        }
        const cycle = Math.min(2, Math.floor(rounds));
        const split = cycle < 2 ? rounds - cycle : ease(rounds, 2.86, 1);
        const d = 120 * .76 ** cycle, dir = cycle % 2 ? 1 : -1;
        const x = [0, -45, -11][cycle];
        for (let j = 0; j < cycle; j++) {
          const size = [91, 69][j];
          const u = ease(rounds, j + 1, .58);
          animalCell(c, lerp([45, -79][j], [78, -82][j], u), (j ? 35 : -34) * u,
            size - 18 * u, { t, alpha: 1 - .55 * u });
        }
        animalCell(c, x, 0, d, { t: age, divide: split });
        const follow = x + dir * .375 * d * ease(split, .13, .83);
        ring(c, follow, 0, d * (.57 - .14 * split), d * (.54 - .14 * split), 1, C.ink);
      },
    });
  });
  const read = [0, 1, 2, 3].reduce((n, j) => n + ease(rounds, j + .5, .5), 0);
  const scale = lerp(1.39 + .15 * (1 - ease(t, p.start, 1.06)), .97, aside);
  const x = lerp(480, 743, aside), y = lerp(334, 309, aside);
  faded(c, names, () => counter(c, x, y, scale, ["0", "1", "2", "…", "≈50"], read, 0, ease(t, p.count)));
  say(c, tr("培养皿里", "In a dish"), x, 71, { size: 30, ...text, alpha: appear * names });
  say(c, tr("第几次分裂", "Division"), x, y + 112 * scale, { size: 30, ...text, alpha: ease(t, p.divide) * names });
}

// The first row overhangs the copy. There is no backbone under the
// missing teeth: the new strand really ends here.
function tip(c: Pen, t: number, p: Plan, yCap: number) {
  const show = during(t, p.dna, p.repeat, .43);
  faded(c, show, () => {
    const seq = "TTAGGGTTAGGG";
    const x = 180, y = 339, w = 50;
    const gap = ease(t, p.gap, .44);
    line(c, `M731 ${yCap + 29}L182 263M850 ${yCap + 29}L778 263`, wash(edge(C.machine), .64), 1.65);
    dna(c, [[x, y], [x + seq.length * w, y]], { seq, strands: ["old", null] });
    const n = 9, copy = ease(t, p.dna + .18, Math.min(.96, p.gap - p.dna));
    c.save();
    c.beginPath();
    c.rect(x + n * w + 10, y - 30, -(n * w + 20) * copy, 111);
    c.clip();
    dna(c, [[x, y], [x + n * w, y]], { seq: seq.slice(0, n), strands: [null, "new"] });
    c.restore();
    ring(c, 711, y + 38, 84, 40, gap);
    say(c, "DNA", 119, y, { size: 27, weight: 650 });
  });
}

function repeats(t: number, p: Plan) {
  // Watch the first two divisions separately, then compress the long wait.
  const start = p.repeat + .52;
  const first = Math.max(start + 1.02, p.shorter + .23);
  return clamp((t - start) / (first - start)) +
    2 * clamp((t - first) / (lerp(p.short, p.halt, .72) - first));
}

function caps(c: Pen, t: number, p: Plan) {
  const age = Math.min(t, p.halt), red = ease(t, p.cancer, .86);
  const open = ease(t, p.unlock, .73), gold = ease(t, p.caps, .66);
  const enlarge = ease(t, p.look, 1.32);
  const copying = during(t, p.dna - .9, p.repeat + .67, 1.26);
  const divide = ease(t, p.repeat - .25, 1.25);
  const k = repeats(t, p);
  const worn = ease(t, p.shorter, .54) * .23 + ease(k, 1.36, .54) * .26 + ease(k, 2.17, .62) * .51;
  const zoom = during(t, p.enzyme - .54, p.on + .13, 1.58);
  const fixing = ease(t, p.extend, Math.max(1.6, p.active - p.extend + .23));
  const length = 115 - 109 * worn * (1 - fixing);
  const y = lerp(254, 362, divide) - 118 * copying + (1 - divide) * Math.sin(t * 1.7) * 3;
  const angle = -.33 * (1 - ease(t, p.caps, p.dna - p.caps));

  c.drawImage(ground("water"), 0, 0, 960, 540);
  faded(c, 1 - divide + zoom, () => {
    animalCell(c, 459, 267, 1200, { t: age, cut: .15, alpha: .44 });
  });
  faded(c, .53, () => c.drawImage(ground(), 0, 0, 960, 540));

  // Move in on just the right tip. The other end is out of view while
  // the enzyme is working. Both have been replenished when we pull back.
  c.save();
  const scale = .23 + .77 * enlarge + 1.23 * zoom;
  c.translate(lerp(480 - 104 * (1 - enlarge), 356 - 245 * scale, zoom), lerp(y, 286, zoom));
  c.rotate(angle);
  c.scale(scale, scale);
  chromosome(c, length, gold, worn * (1 - fixing));
  const dock = ease(t, p.enzyme, p.extend - p.enzyme);
  const leave = ease(t, p.active, Math.max(.89, p.on - p.active));
  faded(c, during(t, p.enzyme, p.on, .62), () => {
    const x = 245 + length + 36 + 61 * (1 - dock) + 78 * leave;
    c.translate(x, -78 * (1 - dock) - 99 * leave);
    c.rotate(.22 * (1 - dock + leave));
    const ochre = mix(C.energy, C.proton, .47);
    lobe(c, "cap groove", "M-72-28Q-81-62-46-78Q-9-92 23-69C81-57 75 17 54 50Q31 89-34 75Q-85 66-71 28L-20 27Q6 25 3-2Q3-26-23-26Z",
      [-78, -84, 71, 80], 69, ochre, "M-65-41Q19-57 19-3Q18 52-59 41M41-56Q27-43 28-26");
  });
  c.restore();
  say(c, tr("酶", "Enzyme"), 356 + (length + 36) * scale, 67, {
    size: 30, weight: 670, alpha: during(t, p.extend, p.active),
  });
  const label = during(t, p.look + .36, p.dna + .2);
  say(c, tr("染色体", "Chromosome"), 471, y - 102 + 34 * copying, { size: 29, weight: 650, alpha: label });
  faded(c, during(t, p.telomere, p.repeat, .42), () => {
    const x = 803;
    line(c, `M${x} ${y - 34}l-12 -29`, brown, 1.7);
    dot(c, x, y - 34, 3.5, brown);
    say(c, tr("端粒", "Telomere"), 783, y - 85, { size: 28, weight: 680, color: brown });
  });
  tip(c, t, p, y);

  const cellX = 360, cellY = 157;
  const again = 3 * clamp((t - p.on) / (p.end - p.on + .25));
  faded(c, ease(divide, .49, .5) * (1 - ease(zoom, .02, .4)), () => {
    faded(c, 1 - red, () => family(c, age, cellX, cellY, 243, k));
    faded(c, red, () => family(c, t, cellX, cellY, 243, again, 1));
    const turn = ease(k, .43, .35) + ease(k, 1.43, .35) + ease(k, 2, .32) + ease(k, 2.48, .38);
    counter(c, 692, 185, .63, ["0", "1", "2", "…", "≈50"], turn, open);
    say(c, tr("第几次分裂", "Division"), 692, 267, { size: 21, weight: 610 });
    say(c, tr("癌细胞", "Cancer cell"), 133, cellY, {
      size: 28, weight: 670, color: C.selfish, alpha: during(t, p.cancer + .4, p.enzyme - .4),
    });
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const inside = ease(t, p.look + .32, .92);
  const patrol = ease(t, p.end, .78);
  if (inside < 1) {
    c.drawImage(ground(), 0, 0, 960, 540);
    dish(c, t, p);
  }
  faded(c, inside * (1 - patrol), () => caps(c, t, p));
  faded(c, patrol, () => guards(c, t, m));
}
