// Keep the four mammals below the same risk scale throughout.
import { lang, tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { cow } from "./elephant";
import { mouse } from "../development/address-art";
import type { Moments } from "../film";
import { C, H, W, cached, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { person } from "../shuffle/dice-art";

const blue = mix(C.membrane, C.ink, .42), red = mix(C.selfish, C.ink, .2);
const sand = mix(C.energy, C.proton, .3), earth = mix(sand, C.ink, .7);
const feet = 421, metre = 20, row = [202, 420, 538, 761], base = 282;

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("peto", zh, en);
  return {
    date: at("上世纪七十年代", "nineteen seventies"), peto: at("英国人佩托", "named Richard Peto"),
    cells: at("细胞越多", "With more cells"), time: at("活得越久", "a longer life"),
    big: at("大象和鲸", "every elephant"),
    cancer: at("早该全得癌了", "should have cancer"), compare: at("可把动物", "But compare animals"),
    size: at("个子大的", "the gap between big and small"), low: at("并没有高出", "is far less"),
    name: at("佩托悖论", "Peto's paradox"),
    clue: at("大象多出来", "And those extra copies"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.drawImage(ground(), 0, 0, W, H);
  shore(c, t, 1);
  mammals(c, t, p);
  cow(c, row[2], feet, 3 * metre, 1.02 + .023 * Math.sin(t));
  const show = ease(t, p.cells, .68);
  faded(c, 1 - show, () => {
    say(c, tr("20 世纪 70 年代", "1970s"), 480, 97, { weight: 610, size: 33, color: earth, alpha: ease(t, p.date) });
    say(c, tr("理查德·佩托", "Richard Peto"), 480, 170, { weight: 680, size: 47, alpha: ease(t, p.peto, .43) });
  });
  faded(c, show, () => risk(c, t, p));
}

// The same strip of ochre at the feet becomes the shore of a blue wash.
function shore(c: Pen, t: number, wide: number) {
  const scale = 1 - .46 * wide, span = 1200;
  c.drawImage(cached("plain", () => plate(span, 390, q => {
    const rand = brushRandom(210);
    for (let i = 0; i < 26; i++) bloom(q, 48 * i, 121 + 30 * rand(), 102, 66 + 35 * rand(), sand, .14, 7 + i);
    for (let j = 0; j < 4; j++) {
      const ridge = new Path2D("M0 390");
      for (let x = 0; x <= span; x += 4) {
        ridge.lineTo(x, 58 + 26 * j + 19 * Math.sin(x * .015 + j) + 5 * Math.cos(x / 22 + j) + 4 * rand());
      }
      ridge.lineTo(span, 390);
      fill(q, ridge, wash(j % 2 ? sand : C.machine, .12 + .042 * j));
    }
    for (const [x, y, s] of [[34, 134, .85], [930, 125, .64], [1043, 117, .36]]) {
      q.save(); q.translate(x, y); q.scale(s, s);
      fill(q, "M-7 3Q1-15-3-42L-43-71L-5-52L-19-78L3-48L39-85L21-55L69-74L9-41L5 4Z", earth);
      for (let i = 0; i < 72; i++) {
        const u = 178 * rand() - 86;
        bloom(q, u, -87 + u * u * .002 + 17 * rand(), 6 + rand() * 17, 3 + rand() * 7, earth, .58, i + 312);
      }
      q.restore();
    }
    for (let i = 0; i < 2400; i++) {
      const x = span * rand(), y = 132 + rand() * 260;
      line(q, `M${x} ${y}l${rand() * 26} 1`, wash(i % 2 ? C.paper : earth, rand() * .35), .4 + 1.6 * rand());
    }
    for (let i = 0; i < 122; i++) {
      const x = span * rand(), y = 153 + 244 * rand(), s = .35 + rand();
      const tilt = rand() * 15 - 6;
      for (let j = 0; j < 9; j++) {
        const a = (rand() * 29 - 15 + tilt) * s;
        line(q, `M${x + rand() * 9} ${y}q${a * .21} ${-10 * s} ${a} ${-s * (4 + rand() * 18)}`, wash(earth, .18 + .27 * rand()), 1.1);
      }
    }
    grain(q, new Path2D("M0 38H1200V390H0Z"), .4);
    q.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 15; i++) bloom(q, span, 99 + i * 24, 92, 73, C.paper, .93, 15 + i);
  })), 0, feet - 146 * scale, span * scale, 390 * scale);
  faded(c, ease(wide, .08, .88), () => {
    c.drawImage(cached("inlet", () => plate(540, 266, q => {
      const rand = brushRandom(854);
      for (let i = 0; i < 18; i++) bloom(q, 140 + rand() * 450, 124 + 75 * rand(), 157, 107, C.water, .84, 915 + i);
      for (let i = 0; i < 19; i++) bloom(q, 121 + rand() * 511, 108 + rand() * 151, 111, 39 + rand() * 57, C.membrane, .14, 91 + i);
      for (let i = 0; i < 430; i++) {
        const x = 65 + rand() * 496, y = 72 + rand() * 197;
        line(q, `M${x} ${y}q7 -2 ${7 + 28 * rand()} 0`, wash(C.paper, rand() * .6), 1.1);
      }
      q.globalCompositeOperation = "source-atop";
      grain(q, new Path2D("M0 0H540V266H0Z"), .46);
      q.globalCompositeOperation = "destination-out";
      for (let i = 0; i < 11; i++) bloom(q, 0, i * 29, 34 + 12 * rand(), 71, C.paper, 1, 413 + i);
      for (let i = 0; i < 13; i++) bloom(q, i * 45, 0, 84, 14 + 6 * rand(), C.paper, 1, 314 + i);
    })), 562, 278, 421, 266);
    for (let i = 0; i < 17; i++) {
      const x = 605 + (i * 91) % 314 + 9 * Math.sin(.64 * t + i), y = 325 + i * 11;
      line(c, `M${x} ${y}q13 -2 36 0`, wash(C.card, .32 + .17 * Math.sin(t + i)), 1.5);
    }
  });
}

function mammals(c: Pen, t: number, p: Plan) {
  // A 10 cm mouse at the foot of the lens. Its portrait is enlarged only inside the circle.
  const [small, adult, , whale] = row;
  const fieldMouse = (s: number, y: number) => {
    c.save(); c.translate(small, y); c.scale(-1, 1);
    mouse(c, t, 0, 0, s, 0);
    c.restore();
  };
  bloom(c, small, feet, 16, 6, C.paper, .91, 822);
  line(c, "M191 389L202 414L213 389", C.inkSoft, 1.5);
  dot(c, small, 349, 45, C.paper);
  c.strokeStyle = C.inkSoft; c.lineWidth = 1.6; c.stroke();
  fieldMouse(.194, 349);
  line(c, "M201 420.6q1 -1.1 2 0", C.ink, .9);
  fieldMouse(.1 * metre / 360, feet - .6);
  bloom(c, adult, feet, 15, 1.8, earth, .52, 678);
  person(c, adult, feet, 1.73 * metre, 2);
  const w = 16 * metre, k = w / 650;
  c.save();
  c.translate(whale, 368 + 2.4 * Math.sin(t * .82));
  c.rotate(.013 * Math.sin(.9 * t));
  c.drawImage(cached("bowhead", bowhead), -360 * k, -150 * k, 720 * k, 300 * k);
  for (let i = 0; i < 3; i++) {
    const u = (i / 3 + t / 4) % 1;
    c.save(); c.translate(-u * 12, 0); c.scale(1, 1 + .43 * u);
    line(c, "M-178 -30Q-225 -16 -196 15Q-188 23 -166 28", wash(C.card, .62 * Math.sin(u * Math.PI)), 1.1);
    c.restore();
  }
  c.restore();
  const names = [tr("小鼠", "Mouse"), tr("人", "Human"), tr("大象", "Elephant"), tr("鲸", "Whale")];
  names.forEach((name, i) => {
    const at = lerp(p.compare, p.size, i / 3);
    const focus = ease(t, at, .42) * (1 - ease(t, Math.max(at + .48, p.size), .55));
    const light = i === 2 ? ease(t, p.clue, .43) : 0;
    const w = lang() === "zh" ? 19 + 11 * name.length : 25 + 6.8 * name.length;
    bloom(c, row[i], 456, w, 18, C.paper, .83, 75 + i);
    bloom(c, row[i], 456, w, 16, C.energy, .58 * (focus + light), i + 183);
    say(c, name, row[i], 455, { size: 23 + (focus + light) * 3, weight: 650, halo: false });
  });
}

// Traced overhead, including the dark crown and pale lip, from Vicki Beaver's
// Bowhead_Whale_NOAA.jpg (NOAA Fisheries, public domain), rotated 42 degrees.
function bowhead() {
  return plate(720, 300, c => {
    const dark = mix(blue, C.ink, .57), light = mix(C.water, C.membrane, .42);
    const fins = "M288 82Q343 29 377 41L369 79ZM306 204Q304 237 370 248Q383 245 365 201Z";
    fill(c, fins, blue); line(c, fins, dark, 2.2);
    const body = new Path2D(`M34 138C53 98 143 85 222 84Q254 69 301 78C427 83 498 103 556 126
      Q590 145 599 133C621 91 646 43 686 26Q645 101 664 180Q664 226 682 258Q647 261 601 166
      Q594 147 566 163C484 194 393 219 263 214L239 206C164 200 100 208 55 180Q29 164 34 138Z`);
    fill(c, body, mix(C.machine, C.membrane, .51));
    c.save(); c.clip(body);
    bloom(c, 307, 115, 276, 80, dark, .95, 80);
    bloom(c, 403, 197, 214, 47, light, .48, 82);
    bloom(c, 483, 122, 100, 74, C.water, .32, 39);
    bloom(c, 633, 114, 82, 71, dark, .7, 12);
    fill(c, "M29 117L90 99Q71 115 86 128L34 153L90 170L107 209L14 176Z", C.water);
    fill(c, "M34 150C39 109 159 149 245 81C224 117 200 119 191 136Q239 195 258 210Q223 170 154 174Q28 171 34 150", dark);
    line(c, "M36 149C45 113 157 151 240 87M38 158C66 183 182 153 233 193", C.paper, 2.3);
    line(c, "M495 100Q548 129 532 170M609 139Q638 123 649 92M603 153Q624 167 654 221", wash(light, .6), 7);
    const rand = brushRandom(319);
    for (let i = 0; i < 2200; i++) {
      const x = rand() * 658 + 19, y = rand() * 156 + 68;
      line(c, `M${x} ${y}l${2 + 8 * rand()} -2`, wash(i % 3 ? C.paper : C.ink, rand() * .31), 1 + 2 * rand());
    }
    grain(c, body, .75);
    c.restore();
    line(c, body, dark, 2.2);
    line(c, "M88 104Q156 85 221 88M265 78Q409 82 516 111", wash(C.card, .72), 3);
  });
}

// Mammal necropsies from Compton et al., as tabulated by Butler et al.
// (2025), doi:10.1073/pnas.2422861122, data/species_data.csv.
// Each row is log mass (grams), malignant cases, records. No bowhead
// records in this sample. Animal drawings along the base show size only.
const observations = [
  [1.792, 2, 23], [2.451, 0, 23], [2.485, 0, 43], [2.779, 11, 41], [2.89, 9, 219],
  [3.314, 0, 52], [3.529, 0, 23], [3.643, 2, 63], [3.742, 3, 80], [3.75, 0, 62],
  [4.007, 1, 145], [4.248, 0, 64], [4.355, 0, 48], [4.635, 1, 22], [4.666, 9, 30],
  [4.884, 6, 57], [5.347, 4, 25], [5.535, 1, 31], [5.537, 0, 61], [5.644, 12, 109],
  [5.677, 4, 47], [5.877, 33, 354], [5.991, 1, 35], [6.033, 3, 40], [6.064, 9, 60],
  [6.397, 52, 147], [6.422, 0, 34], [6.487, 1, 35], [6.551, 9, 85], [6.587, 16, 133],
  [6.611, 1, 71], [6.745, 7, 92], [6.819, 43, 105], [6.995, 27, 96], [7.003, 6, 22],
  [7.218, 23, 137], [7.227, 0, 27], [7.58, 22, 155], [7.892, 4, 32], [7.972, 22, 95],
  [8.016, 8, 148], [8.117, 11, 48], [8.344, 2, 78], [8.497, 1, 38], [8.517, 4, 40],
  [8.549, 1, 20], [8.764, 0, 25], [8.787, 2, 37], [8.99, 1, 24], [8.998, 3, 42],
  [9.235, 21, 84], [9.614, 3, 20], [9.711, 2, 34], [9.812, 5, 32], [9.903, 1, 22],
  [9.928, 4, 29], [9.965, 1, 22], [10.001, 13, 58], [10.379, 9, 36], [10.545, 2, 53],
  [10.657, 2, 26], [10.696, 10, 33], [10.738, 2, 38], [10.751, 3, 79], [10.851, 6, 23],
  [10.869, 0, 76], [10.869, 2, 25], [10.915, 2, 20], [11.042, 8, 55], [11.045, 0, 35],
  [11.156, 4, 30], [11.198, 2, 50], [11.22, 0, 30], [11.29, 0, 31], [11.29, 8, 57],
  [11.321, 3, 34], [11.362, 2, 34], [11.382, 1, 27], [11.418, 3, 42], [11.513, 2, 46],
  [11.513, 9, 22], [11.523, 4, 66], [11.703, 6, 40], [11.992, 8, 60], [11.999, 12, 71],
  [12.271, 0, 48], [12.871, 5, 26], [12.919, 2, 21], [13.71, 2, 30], [14.966, 1, 22],
];

function risk(c: Pen, t: number, p: Plan) {
  const title = { size: 30, weight: 660 };
  say(c, tr("得癌的机会", "Chance of cancer"), 63, 49, { ...title, align: "left" });
  const observed = ease(t, p.compare, .85);
  const points = ease(t, p.low, 1.17);
  say(c, tr("各种动物的大趋势", "The trend across species"), 699, 49, { ...title, alpha: observed });
  line(c, "M146 87V282H913M139 95L146 85L153 95", C.inkSoft, 2);
  for (const i of [0, 50, 100]) {
    const y = base - 1.78 * i;
    say(c, i + "%", 133, y, { align: "right", size: 30, weight: 610 });
    line(c, `M142 ${y}h12`, C.inkSoft, 2);
    if (i) line(c, `M154 ${y}H913`, wash(C.inkSoft, .19), 1.2);
  }
  // Same four locks as sims/peto.ts. The line interpolates the four
  // expectations, leaving the observed prevalence points unconnected.
  const human = base - 178 * (1 - Math.exp(-.29));
  const elephant = base - 178 * (1 - Math.exp(-.29 * 5000 / 70 * (65 / 80) ** 4));
  const path = `M202 282Q363 282 420 ${human}C464 202 466 104 538 ${elephant}H761`;
  const draw = ease(t, p.time, Math.max(1.4, p.cancer - p.time + .52));
  c.save();
  c.beginPath(); c.rect(108, 76, 659 * draw, 212); c.clip();
  c.setLineDash([10, 7]);
  line(c, path, red, 4);
  c.restore();
  say(c, tr("预想", "Expected"), 841, 105, { size: 25, weight: 650, color: red, alpha: ease(t, p.big) });
  say(c, tr("简化模型", "Simplified model"), 814, 143, { size: 22, weight: 620, color: red });
  for (const [mass, cases, n] of observations) {
    const x = 113 + 27.55 * mass, y = base - 178 * cases / n;
    const k = ease(points, .61 * mass / 15, .37);
    if (k > 0) dot(c, x, y, 5.3 * k, wash(blue, .79));
  }
  faded(c, points, () => {
    dot(c, 605, 233, 6, blue);
    say(c, tr("尸检发现癌症", "Cancer at autopsy"), 623, 234, { size: 25, weight: 650, color: blue, align: "left" });
  });
  say(c, tr("佩托悖论", "Peto’s paradox"), 296, 144, { size: 32, weight: 680, alpha: ease(t, p.name) });
  const clue = ease(t, p.clue, .65);
  say(c, tr("多出 19 份", "19 extra copies"), 494, 319, { size: 30, weight: 650, alpha: clue, color: blue });
}
