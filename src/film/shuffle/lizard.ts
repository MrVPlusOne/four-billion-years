import { tr } from "../../i18n";
import { bloom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, drawn, during, ease, faded, ground, mix, ring, say, wash } from "../kit";
import { morning } from "./lizard-desert";

// The example is a hypothetical population. Keep it visibly distinct from
// the all-female whiptails, using the blue, grey and gold of sims/twofold.
type Fish = "female" | "male" | "gold";
const blue = mix(C.membrane, C.ink, .38), ochre = mix(C.energy, C.ink, .52);
const others = 2 * (500 - 1);

function specimen(kind: Fish) {
  return plate(124, 88, c => {
    const colour = { female: C.membrane, male: C.dead, gold: C.energy }[kind];
    const rim = mix(colour, C.ink, .74);
    const fin = new Path2D("M31 42Q17 37 3 22L7 43L3 67Q15 62 32 48ZM45 26Q55 6 85 7L79 22ZM57 64Q69 78 83 78L80 63");
    fill(c, fin, mix(colour, C.paper, .23));
    const rays = new Path2D();
    for (let j = 0; j < 10; j++) {
      rays.moveTo(31, 44); rays.lineTo(2, 22 + j * 4.8);
      rays.moveTo(50 + j * 3, 25); rays.lineTo(57 + j * 3.5, 4);
    }
    hatch(c, fin, rays, wash(rim, .72));
    line(c, fin, rim, 1.7);
    const body = new Path2D("M24 41C43 33 50 15 76 16C96 16 108 30 120 43Q118 48 111 51C104 63 89 71 74 71C51 71 40 54 24 48Z");
    fill(c, body, colour);
    c.save();
    c.clip(body);
    bloom(c, 83, 19, 49, 17, rim, .39, 42);
    bloom(c, 79, 68, 46, 12, C.paper, .76, 19);
    line(c, "M25 42Q57 36 94 40", wash(C.paper, .58), 2);
    line(c, "M94 28Q80 43 92 57", rim, 1.45);
    line(c, "M111 46L119 43", C.ink, 1.7);
    fill(c, "M84 49Q70 48 62 59Q79 59 84 49Z", mix(colour, C.paper, .48));
    line(c, "M82 49L66 58M81 52L75 56", rim, .95);
    if (kind === "gold") line(c, "M63 16Q50 42 61 69M79 15Q67 37 77 69", wash(C.paper, .85), 5);
    if (kind === "male") line(c, "M42 47Q75 39 89 46", rim, 6);
    dot(c, 102, 37, 6.5, C.paper);
    dot(c, 102, 37, 5, C.ink);
    dot(c, 103, 35, 1.5, C.card);
    grain(c, body, .66);
    c.restore();
    line(c, body, rim, 2.2);
  });
}

function fish(c: Pen, kind: Fish, x: number, y: number, w: number, t: number) {
  c.save();
  c.translate(x, y + .014 * w * Math.sin(t * 2.5 + .01 * x));
  c.rotate(.025 * Math.sin(t * 2 + .019 * y));
  c.drawImage(cached(kind, () => specimen(kind)), -.5 * w, -.355 * w, w, w * .71);
  c.restore();
}

// A plain, dark silhouette at school scale. A forked tail survives even
// at phone size, where scales and eyes would just turn into noise.
function fry(c: Pen, kind: Fish | "plain", x: number, y: number, w: number) {
  const tile = cached("fry-" + kind, () => plate(24, 18, q => {
    const colour = { plain: C.machine, female: C.membrane, male: mix(C.dead, C.ink, .16), gold: C.energy }[kind];
    fill(q, "M6 8Q17 -4 24 9Q17 22 6 10L0 16L1 9L0 2Z", colour);
  }));
  c.drawImage(tile, x - .5 * w, y - .375 * w, w, .75 * w);
}

function question(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("tenthgen", zh, en);
  const animals = at("这里有一千只", "Here are a thousand");
  const halves = at("雌雄各一半", "half of them female");
  const one = at("其中一只雌的", "one of the females");
  const trick = at("忽然学会了", "picks up this trick");
  const young = at("自己就能生", "She can have young");
  const daughters = at("生的全是女儿", "they're all daughters");
  const two = at("每家都是两个孩子", "Every family has two young");
  const asked = at("过了十代", "Ten generations later");
  const split = ease(t, halves, .61), pick = ease(t, one), gold = ease(t, trick);
  const room = ease(t, asked - 1.34, 1.24), still = Math.min(t, asked);
  const spawn = ease(t, young, .91);
  c.save();
  c.translate(-18 * room, 0);
  const body = (x: number, k: number, kind: Fish) => {
    const y = 232 - spawn * 76;
    faded(c, k, () => fish(c, kind, x, y, 146, t));
  };
  // Two schools of 20 × 25, with the last female at the bottom left
  // of her school, against the open strip of paper between them.
  const x0 = 499, y0 = 372 + pick * 15;
  const school = (sexes: boolean) => cached("thousand-" + sexes, () => plate(480, 290, q => {
    for (let i = 0; i < 500; i++) {
      const x = 19 + (i % 20) * 10.93, y = 274 - 10.8 * Math.floor(i / 20);
      fry(q, sexes ? "male" : "plain", 240 - x, y, 10.1);
      if (i) fry(q, sexes ? "female" : "plain", 240 + x, y, 10.1);
    }
  }));
  faded(c, ease(t, m("tenthgen") + .14, .85), () => {
    faded(c, 1 - split, () => c.drawImage(school(false), 240, 98, 480, 290));
    faded(c, split, () => c.drawImage(school(true), 240, 98, 480, 290));
    fry(c, gold > .5 ? "gold" : split > .5 ? "female" : "plain", x0, y0, 10.1 + gold * 8);
    say(c, "1,000", 480, 57, { size: 48, weight: 700, alpha: ease(t, animals, .4) * (1 - split) });
    say(c, tr("雄性 500", "500 male"), 356, 66, { size: 28, weight: 650, alpha: split });
    say(c, tr("雌性 500", "500 female"), 604, 66, { size: 28, weight: 650, color: blue, alpha: split });
  });
  faded(c, split * (1 - room), () => {
    fish(c, "male", 128, 232, 146, t);
    body(830, 1 - gold, "female");
    body(830, gold, "gold");
    for (const side of [-1, 1]) {
      const x = 830 + side * 55;
      drawn(c, `M830 205C830 249 ${x} 224 ${x} 274`, 103, spawn, ochre, 2.2);
      faded(c, ease(t, daughters), () => fish(c, "gold", x, 303, 86, t));
    }
  });
  faded(c, pick, () => {
    ring(c, x0, y0, 14, 13, pick, ochre);
    drawn(c, "M499 403Q499 415 514 415H714Q730 415 730 386V258Q730 232 749 232", 430, pick * (1 - room) * (1 - spawn), ochre, 1.6);
    faded(c, room, () => {
      line(c, "M499 403Q499 416 517 423", ochre, 1.8);
      fish(c, "gold", 556, 436, 87, still);
      say(c, "1", 612, 436, { size: 33, weight: 700, color: ochre });
    });
  });
  c.restore();
  say(c, tr("每家两个孩子", "Two young per family"), 480, 452, {
    size: 28, weight: 620, alpha: during(t, two, asked - 1.06),
  });
}

function share(c: Pen, t: number, m: Moments) {
  const five = m("daughters", "再过五代", "Five generations more");
  const all = m("daughters", "几乎就全是", "and it's nearly all");
  const growth = ease(t, Math.max(five, m("daughters") + 1.96, all - .34), .81);
  const shareAt = (g: number) => 2 ** g / (2 ** g + others);
  const fraction = shareAt(10 + 5 * growth);
  const settled = 1 - during(growth, 0, 1, .26);
  const generation = growth < .5 ? 10 : 15;
  const boundary = 884 - 808 * fraction;
  for (const hers of [false, true]) {
    const tile = cached("share-" + hers, () => plate(808, 300, q => {
      const field = new Path2D();
      field.rect(0, 0, 808, 300);
      const hue = hers ? C.energy : C.membrane;
      fill(q, field, mix(C.paper, hue, .36));
      bloom(q, 610, 105, 371, 184, hue, .4, 9);
      bloom(q, 95, 241, 273, 131, hue, .32, 16);
      grain(q, field, .32);
    }));
    c.save();
    c.beginPath();
    c.rect(hers ? boundary : 76, 104, hers ? 884 - boundary : boundary - 76, 300);
    c.clip();
    c.drawImage(tile, 76, 104, 808, 300);
    c.restore();
  }
  line(c, `M${boundary} 104V404`, C.paper, 4);
  say(c, tr(`${generation} 代`, `${generation} generations`), 480, 58, { size: 33, weight: 650, alpha: settled });
  faded(c, 1 - ease(growth, 0, .28), () => {
    fish(c, "female", 229, 207, 178, t);
    fish(c, "male", 320, 314, 158, t + 1);
  });
  const x = (boundary + 884) / 2;
  fish(c, "gold", x, 208, 209, t);
  say(c, Math.round(100 * shareAt(generation)) + "%", x, 337, { size: 64, weight: 720, halo: false, alpha: settled });
}

function trees(c: Pen, t: number, m: Moments) {
  const family = (zh: string, en: string) => m("daughters", zh, en);
  const begin = family("数一数女儿", "To see why");
  const ordinary = family("普通的妈妈", "An ordinary mother");
  const birth = family("生两个", "has two young");
  const daughter = family("一个女儿", "one daughter");
  const son = family("一个儿子", "one son");
  const noEggs = family("儿子自己不会生", "And a son");
  const her = family("她呢", "Our new mother");
  const twins = family("两个都是女儿", "has two daughters");
  const again = family("每个女儿", "each of them");
  const four = Math.max(again + .41, family("又有两个女儿", "each of them has two daughters"));
  const count = [family("一只，两只", "One. Two."), family("两只，四只", "Two. Four."), family("四只，八只", "Four. Eight."), family("八只", "Eight.")];
  const y = (g: number) => 99 + g * 109;
  const x = (g: number, i: number) => 593 + ((i + .5) / 2 ** g - .5) * 473;
  const left = (g: number) => g ? 134 : 186;
  const twig = (g: number, a: number, b: number, at: number, ink: string) => {
    const mid = y(g) - 54;
    const path = `M${a} ${y(g - 1)}C${a} ${mid} ${b} ${mid} ${b} ${y(g)}`;
    drawn(c, path, 192, ease(t, at, .54), ink, 2.35);
  };
  const alone = 1 - ease(t, her - .73, 1.55);
  const portrait = 1 - ease(t, ordinary - .72, 1.09);
  const single = during(t, ordinary - .53, birth + .25, .8);
  c.save();
  const compare = (1 - alone) * (1 - ease(t, again - .19, 1.51));
  c.translate(186 + 294 * alone, 99 + (61 + 87 * portrait + 23 * single) * alone + 68 * compare);
  const scale = 1 + .61 * alone;
  c.scale(scale, scale);
  c.translate(-186, -99);
  const size = [113, 92, 77, 56];
  const ordinaryBirths = [birth, count[2], count[3]];
  const blueAppear = [begin, daughter, count[2], count[3]];
  const goldAppear = [her + .12, twins, four, count[3]];
  const cloneBirths = [twins, again, count[3]];
  const attention = (g: number) => {
    const up = ease(t, count[g], .21);
    const down = g === 3 ? 0 : ease(t, count[g + 1], .21);
    return 1 - .33 * (ease(t, count[0], .21) - up + down);
  };
  say(c, tr("普通的妈妈", "Ordinary mother"), 186, 39 - 12 * single, { size: 23, weight: 650, color: blue, alpha: ease(t, ordinary) });
  say(c, tr("她", "Our new mother"), 593, 39, { size: 23, weight: 650, color: ochre, alpha: ease(t, goldAppear[0], .48) });
  for (let g = 1; g <= 3; g++) {
    twig(g, left(g - 1), left(g), ordinaryBirths[g - 1], C.membrane);
    twig(g, left(g - 1), 261, ordinaryBirths[g - 1], C.dead);
    for (let i = 0; i < 2 ** g; i++) twig(g, x(g - 1, i >> 1), x(g, i), cloneBirths[g - 1], C.energy);
  }
  for (let g = 0; g <= 3; g++) {
    const width = size[g] * (1 + portrait * 1.12 + single * .43);
    const light = attention(g);
    faded(c, light * ease(t, blueAppear[g], .38), () => fish(c, "female", left(g), y(g), width, t));
    if (g) {
      const gray = ease(t, g === 1 ? son : ordinaryBirths[g - 1], .4);
      faded(c, gray * (1 - .52 * ease(t, noEggs)), () => fish(c, "male", 261, y(g), size[g], t));
    }
    faded(c, light * ease(t, goldAppear[g], .4), () => {
      for (let i = 0; i < 2 ** g; i++) fish(c, "gold", x(g, i), y(g), size[g], t);
    });
    const number = ease(t, count[g], .32);
    say(c, String(2 ** g), 870, y(g), { size: 43, weight: 700, color: ochre, alpha: number });
    say(c, "1", 60, y(g), { size: 29, weight: 670, color: blue, alpha: number });
  }
  say(c, tr("女儿", "Daughters"), 186, 202, { size: 22, weight: 650, color: blue, alpha: portrait * ease(t, family("数一数女儿", "count the daughters"), .38) });
  const label = { size: 22, weight: 600 };
  say(c, tr("女儿", "Daughter"), 134, 262, { ...label, color: blue, alpha: during(t, daughter, count[0]) });
  say(c, tr("儿子", "Son"), 261, 262, { ...label, alpha: during(t, son, count[0]) });
  say(c, tr("女儿", "Daughters"), 593, 261, { ...label, color: ochre, alpha: during(t, twins, again + .32, .26) });
  c.restore();
}

function tenth(c: Pen, t: number, m: Moments, ten: number) {
  const hers = m("daughters", "一千零二十四只", "a thousand and twenty-four");
  const rest = m("daughters", "别家加在一起", "all the others together");
  const steady = m("daughters", "也还是一千来只", "still about a thousand");
  const reveal = Math.max(hers, ten + .83);
  const growth = ease(t, ten, reveal - ten + .36);
  say(c, tr("10 代", "10 generations"), 480, 48, { size: 30, weight: 620, alpha: ease(t, reveal, .43) });
  for (let i = 0; i < 1024; i++) {
    const row = Math.floor(i / 32), column = i % 32;
    const x = column * 12.62, y = 84 + row * 10.1;
    if (i < others) fry(c, i % 2 ? "male" : "female", 61 + x, y, 11.6);
    // Widen the school from the middle, keeping the original eight together.
    const filled = Math.max(Math.abs(row - 15.5) / 15.5, (Math.abs(column - 15.5) - 1.5) / 14);
    const k = row >= 15 && row <= 16 && column >= 14 && column <= 17 ? 1 : ease(growth, .83 * filled, .17);
    if (k) fry(c, "gold", 506 + x, y, 11.6 * k);
  }
  const caption = (label: string, n: string, x: number, color: string, at: number, show: number) => {
    say(c, label, x - 19, 441, { size: 24, color, align: "right", weight: 650, alpha: ease(t, at) });
    say(c, n, x, 441, { size: 46, weight: 700, align: "left", color, alpha: ease(t, show) });
  };
  caption(tr("其余", "All others"), String(others), 274, blue, rest, steady);
  caption(tr("她家", "Hers"), "1,024", 692, ochre, hers, reveal);
}

export function paint(c: Pen, t: number, m: Moments) {
  const start = m("tenthgen"), answer = m("daughters");
  const count = m("daughters", "数一数女儿", "To see why");
  const ten = Math.max(m("daughters", "八只", "Eight.") + 1.92, m("daughters", "十代下来", "After ten generations"));
  const paper = ease(t, start, .85);
  if (paper < 1) morning(c, t, m);
  faded(c, paper, () => {
    c.drawImage(ground(), 0, 0, 960, 540);
    faded(c, 1 - ease(t, answer, .45), () => question(c, t, m));
    faded(c, during(t, answer, count + .6, .51), () => share(c, t, m));
    faded(c, during(t, count, ten + .57, .57), () => trees(c, t, m));
    faded(c, ease(t, ten, .67), () => tenth(c, t, m, ten));
  });
}
