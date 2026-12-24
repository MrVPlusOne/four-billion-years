// Tobacco. The five lobes are the flared end of one long pink trumpet.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { chloroplast, nucleus } from "../cells";
import { edge, oval, pale, pen } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { keyline } from "../membrane-art";
import { dna, dnaThread } from "../molecules";

const { sin, cos, PI } = Math;
const rose = mix(C.selfish, C.paper, .15), wine = mix(rose, C.ink, .41);
const green = mix(C.ok, C.energy, .28), ochre = mix(C.energy, C.proton, .3);

// Use the same fourteen pore positions as cells-art.envelope. In the
// pore's frame the DNA travels left to right between the two moving lips.
export function receivingNucleus(c: Pen, x: number, y: number, size: number, t: number, pore: number, open: number, alpha = 1) {
  const angle = 2 * PI * pore / 14 + .055 * sin(pore * 8) - PI;
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size / 100, size / 100);
  const gap = 8 * open;
  c.save();
  const mask = new Path2D();
  mask.rect(-55, -55, 110, 110);
  mask.rect(-54, -gap, 15, 2 * gap);
  c.clip(mask, "evenodd");
  nucleus(c, 0, 0, 100, { t, alpha, angle: -angle });
  c.restore();
  faded(c, alpha * ease(open, 0, .25), () => {
    for (const side of [-1, 1]) {
      const lip = oval(-46, side * gap, 5.1, 1.45);
      fill(c, lip, pale(C.machine));
      line(c, lip, keyline, pen(c, .85));
    }
  });
  c.restore();
  return angle;
}

// The same six visible base pairs leave the organelle and meet the two ends.
export function fragment(c: Pen, width: number, seal = 0) {
  const body = new Path2D();
  const length = width * (1.08 - .1 * seal);
  body.roundRect(-length / 2, -width * .264, length, width * .528, width * .057);
  fill(c, body, pale(C.energy, .27));
  line(c, body, wash(edge(ochre), 1 - seal), width * .016);
  dna(c, [[-width / 2, 0], [width / 2, 0]], { seq: "AGTCGA", strands: [C.proton, C.proton] });
}

function petal(c: Pen) {
  // Tangents at each fold lead to the throat. Narrow pink veins spread
  // into a fine fork just before they get to the edge.
  const point = (a: number, u: number): [number, number] => {
    const v = Math.abs(cos(2.5 * a)), r = (124 + 55 * v ** 3 + 7 * sin(7 * a)
      + 3 * sin(17 * a) + 2 * cos(34 * a) + 1.5 * sin(61 * a)) * u;
    return [r * .83 * sin(a) + 20 * u, -r * cos(a)];
  };
  const d = new Path2D();
  for (let i = 0; i <= 480; i++) d.lineTo(...point(2 * PI * i / 480, 1));
  d.closePath();
  fill(c, d, pale(rose, .55));
  c.save();
  c.clip(d);
  bloom(c, 30, 98, 166, 93, rose, .8, 62);
  bloom(c, -19, -90, 67, 108, C.paper, .72, 89);
  bloom(c, 104, -6, 51, 186, rose, .51, 73);
  for (let i = 0; i < 5; i++) {
    const a = 2 * PI * i / 5;
    bloom(c, ...point(a, .45), 52, 48, C.paper, .86, i + 31);
    const crease = new Path2D();
    crease.lineTo(...point(a + .63, .15));
    crease.quadraticCurveTo(...point(a + .51, .67), ...point(a + .63, 1.04));
    crease.quadraticCurveTo(...point(a + .85, .79), ...point(a + .63, .15));
    fill(c, crease, wash(wine, .22));
    const forks = new Path2D();
    for (let j = -14; j <= 14; j++) {
      const b = a + j * .041, k = sin(23 * b);
      const end = .83 + .17 * k;
      forks.moveTo(...point(a + (b - a) * .75, .35));
      forks.quadraticCurveTo(...point(b + .07 * k, .69), ...point(b, end));
      forks.moveTo(...point(b + .034 * k, .71));
      forks.lineTo(...point(b + .072 * k, end));
    }
    line(c, forks, wash(wine, .46), .58);
    const rib = new Path2D();
    rib.lineTo(0, 0); rib.quadraticCurveTo(...point(a - .09, .67), ...point(a, .97));
    line(c, rib, wash(C.paper, .54), 4.5);
    line(c, rib, wash(wine, .35), .93);
  }
  bloom(c, -17, 0, 74, 84, C.paper, .9, 38);
  bloom(c, -29, 2, 51, 54, wine, .64, 52);
  bloom(c, -37, 0, 29, 33, edge(green), .74, 43);
  grain(c, d, .8);
  line(c, d, wash(rose, .26), 13);
  c.restore();
  line(c, d, wine, 1.7);

  const random = brushRandom(907);
  for (const [x, y, a] of [[12,-52,-.45],[58,-29,.5],[46,31,-.62],[-4,51,.44],[-24,-28,-.74],[69,2,0]]) {
    const pistil = x === 69;
    const stalk = `M-41 6Q-18 ${y * 1.1} ${x} ${y}`;
    line(c, stalk, edge(green), 6);
    line(c, stalk, pale(pistil ? green : ochre, .76), 4.2);
    c.save();
    c.translate(x, y);
    c.rotate(a);
    for (const s of [-1, 1]) {
      const pod = oval(s * 4, 0, pistil ? 7 : 4.7, pistil ? 11 : 14, .12 * s);
      fill(c, pod, pistil ? green : C.energy);
      line(c, pod, pistil ? edge(green) : edge(ochre), 1.1);
      if (!pistil) for (let j = 0; j < 20; j++) {
        dot(c, s * 4 + random() * 8 - 4, 24 * random() - 12, 1.4, j % 3 ? pale(C.energy, .45) : ochre);
      }
    }
    c.restore();
  }
}

function trumpet(c: Pen) {
  const tube = new Path2D("M-380-18C-254-29-221-18-150-50Q-109-68-46-77L-36 83C-168 28-230 42-380 19Z");
  fill(c, tube, pale(green, .73));
  c.save();
  c.clip(tube);
  bloom(c, -142, 24, 129, 85, rose, .56, 36);
  bloom(c, -262, -21, 150, 42, C.paper, .86, 31);
  bloom(c, -227, 47, 101, 22, edge(green), .37, 18);
  for (let j = -8; j < 9; j++) {
    const d = `M-388 ${j * 2.13}C-206 ${j * 2.6 + 7}-151 ${j * 3.6}-62 ${j * 14}`;
    line(c, d, j % 3 ? wash(wine, .24) : wash(C.paper, .57), j % 3 ? .77 : 3.2);
  }
  grain(c, tube, .62);
  c.restore();
  line(c, tube, edge(rose), 1.7);
  const calyx = new Path2D("M-510-7L-399-9Q-382-25-348-24L-254-38L-309-14L-240 0L-309 12L-265 34Q-381 24-398 9H-510Z");
  fill(c, calyx, green);
  grain(c, calyx, .75);
  line(c, calyx, edge(green), 2);
  line(c, "M-510-3L-387-4Q-344-12-297-24M-390 4Q-339-5-251 0", pale(green, .46), 3);
  petal(c);
}

const flowers = () => cached("tobacco-flowers", () => plate(960, 540, c => {
  c.save();
  const stem = new Path2D("M-35 454Q97 383 121 242L136 247Q108 394-28 469Z");
  fill(c, stem, green);
  line(c, stem, edge(green), 2);
  const bud = new Path2D("M119 251C142 201 133 135 166 100Q174 90 182 95L191 86L196 104Q217 119 175 174Q154 203 138 253Z");
  fill(c, bud, pale(green, .63));
  c.save();
  c.clip(bud);
  bloom(c, 192, 99, 41, 60, rose, .8, 25);
  bloom(c, 198, 130, 33, 68, wine, .65, 23);
  for (let j = -2; j <= 2; j++) {
    const x = j * 6;
    line(c, `M${132 + x} 252Q${159 + x} 135 ${192 + x * 1.6} 92`, wash(C.paper, .46), 1.4);
  }
  grain(c, bud, .73);
  c.restore();
  line(c, bud, wine, 1.6);
  const sepals = new Path2D("M120 263Q105 252 129 187L129 224L151 181L141 222L155 203Q149 275 120 263Z");
  fill(c, sepals, green);
  grain(c, sepals, .67);
  line(c, sepals, edge(green), 1.8);
  line(c, "M8 434Q107 358 125 267M124 258L142 206", pale(green, .48), 2.2);
  c.restore();
  const leaf = new Path2D("M-18 445C148 459 237 279 476 471C381 456 275 527 169 511Q64 507-18 445Z");
  fill(c, leaf, green);
  c.save();
  c.clip(leaf);
  bloom(c, 163, 511, 271, 77, edge(green), .7, 26);
  bloom(c, 273, 372, 140, 72, C.paper, .33, 32);
  line(c, "M-17 441C104 482 281 410 471 469", pale(green, .66), 4);
  for (let i = 0; i < 8; i++) {
    const u = .1 + i * .1, v = 1 - u;
    const x = -17 * v ** 3 + 312 * v ** 2 * u + 843 * v * u ** 2 + 471 * u ** 3;
    const y = 441 * v ** 3 + 1446 * v ** 2 * u + 1230 * v * u ** 2 + 469 * u ** 3;
    for (const s of [-1, 1]) {
      const rib = `M${x} ${y}q36 ${s * 12} ${61 + s * 9} ${s * 74}`;
      line(c, rib, wash(C.paper, .53), 1.6);
      line(c, `M${x + 30} ${y + s * 20}q19 ${s * 5} 29 ${s * 18}`, wash(C.paper, .33), .79);
    }
  }
  grain(c, leaf, .68);
  c.restore();
  line(c, leaf, edge(green), 1.35);
  c.translate(433, 220);
  c.rotate(-.47);
  trumpet(c);
}));

// Sculptured, furrowed pollen wall, with a cutaway at close range.
const wall = () => cached("pollen-wall", () => plate(520, 460, c => {
  c.translate(260, 230);
  const body = oval(0, 0, 249, 217);
  fill(c, body, pale(C.energy, .38));
  c.save();
  c.clip(body);
  bloom(c, -112, -114, 207, 114, C.paper, .61, 23);
  bloom(c, 106, 137, 238, 114, ochre, .7, 8);
  bloom(c, 138, 216, 148, 66, edge(ochre), .54, 5);
  const r = brushRandom(4232);
  for (let i = 0; i < 2800; i++) {
    const x = r() * 505 - 252, y = r() * 440 - 220;
    const mark = oval(x, y, 1.7 + 2 * r(), 1.61 + r(), x * .008 + y * .009);
    fill(c, mark, wash(ochre, .5));
    line(c, mark, wash(edge(ochre), .48), .7);
  }
  for (const x of [-164, 0, 167]) {
    const d = new Path2D(`M${x * .58} -201Q${x * 1.7 - 15} 1 ${x * .62} 199Q${x * 1.7 + 29} -3 ${x * .58} -201Z`);
    line(c, d, wash(C.paper, .6), 11);
    fill(c, d, wash(edge(ochre), .66));
    line(c, d, edge(ochre), 2);
  }
  line(c, body, wash(ochre, .41), 19);
  grain(c, body, .82);
  c.restore();
  line(c, body, edge(ochre), 3.2);
}));

export function pollenWall(c: Pen, x: number, y: number, scale: number, angle: number) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  c.drawImage(wall(), -260, -230, 520, 460);
  c.restore();
}

function stream(c: Pen, t: number) {
  const rng = brushRandom(8390), gold = pale(ochre, .3), rim = edge(ochre);
  for (let i = 0; i < 267; i++) {
    const k = (rng() + t * (.051 + .073 * rng())) % 1;
    const x = 474 + 580 * k + rng() * 29;
    const y = 192 - 91 * sin(4.2 * k) + (rng() - .5) * (65 + k * 448) + 8 * sin(t + 9 * k);
    const r = 1.32 + 10.3 * rng() ** 5;
    faded(c, ease(k, 0, .12) * (.52 + rng() * .48), () => {
      if (r < 4) dot(c, x, y, r, ochre);
      else {
        c.translate(x, y);
        c.rotate(i + .28 * t);
        const grain = oval(0, 0, r, r * .86);
        fill(c, grain, gold);
        line(c, grain, rim, .76);
        line(c, `M0 ${-.71 * r}q${.4 * r} ${.71 * r} 0 ${1.42 * r}`, ochre, 1.5);
      }
    });
  }
}

const cell = () => cached("pollen-cytoplasm", () => plate(468, 404, c => {
  c.translate(234, 202);
  const cut = oval(0, 0, 221, 188);
  fill(c, cut, pale(C.energy, .87));
  c.save();
  c.clip(cut);
  bloom(c, 182, -132, 110, 91, C.energy, .22, 42);
  bloom(c, -98, 177, 159, 106, C.proton, .19, 56);
  bloom(c, -120, -76, 172, 85, C.paper, .77, 73);
  const r = brushRandom(656);
  for (let i = 0; i < 336; i++) dot(c, 465 * r() - 232, 405 * r() - 202, .44 + r() ** 3 * 3, wash(edge(ochre), .21));
  grain(c, cut, .38);
  c.restore();
  line(c, cut, edge(ochre), 3.5);
  line(c, oval(0, 0, 229, 195), C.paper, 3);
}));

function inside(c: Pen, t: number, m: Moments) {
  const p = (zh: string, en: string) => m("pollen", zh, en);
  const own = p("也有自己的 DNA", "their own DNA"), move = p("也会搬家", "it also moves");
  const follow = p("挑出其中一个基因", "They followed one gene");
  const enter = p("它搬进细胞核", "did it move into the nucleus");
  const work = p("还能照样干活", "and still work there");
  const k = ease(t, move, 1.52), lift = ease(t, own, .84), choose = ease(t, follow, .62);
  const approach = ease(t, enter - .94, .94);
  const across = .5 - .5 * cos(PI * clamp((t - enter) / (work - enter)));
  const join = ease(across, .68, .18);
  c.drawImage(cell(), -234, -202, 468, 404);
  const axis = receivingNucleus(c, 95, 22, 193, t, 9, during(t, enter - .31, work, .31));
  chloroplast(c, -102, 31, 178, { angle: PI - .41, t });
  faded(c, lift * (1 - k), () => {
    const rib = oval(-65, 15, 13 + 21 * lift, 10 + 20 * lift, -.28);
    fill(c, rib, pale(C.ok, .83));
    dnaThread(c, rib, 5.7, { t });
    line(c, "M-85-6Q-67-17-48-13", ochre, 5.7);
  });
  // Open a window in the chromatin. The two ends have the same pitch
  // as the six highlighted pairs when they meet.
  faded(c, ease(t, enter, .47), () => {
    fill(c, oval(95, 22, 79), wash(C.water, .95));
    dna(c, [[23, 22], [59, 22]], { seq: "AGT" });
    dna(c, [[131, 22], [167, 22]], { seq: "GCA" });
  });
  // Turn the enlarged marker end-on before entry. Once clear of the pore,
  // centre it over the break and bring it to the pitch of the chromosome.
  const distance = 152 * (1 - across);
  const x = lerp(-65 + 23 * k + 4 * sin(t), 95 - distance * cos(axis) * (1 - join), approach);
  const y = lerp(15 - 104 * k + 4 * cos(t * 1.6), 22 - distance * sin(axis), approach);
  const length = lerp(46 + 38 * k + 16 * choose, 38, approach);
  faded(c, ease(t, move, .62), () => {
    c.translate(x, y);
    c.rotate(lerp(-.39 + .29 * k + .072 * sin(t), axis, approach) * (1 - join));
    fragment(c, lerp(length, 72, ease(across, .84, .16)), join);
  });
  say(c, tr("叶绿体", "Chloroplast"), -84, 115, { size: 23, weight: 600 });
  say(c, tr("细胞核", "Nucleus"), 74, 139, { size: 23, weight: 600, alpha: choose });
  say(c, "DNA", x, lerp(-49, -137, k), { size: 24, weight: 600, alpha: lift * (1 - choose) });
  const label = lerp(-139 - 12 * approach, -104, across);
  faded(c, join, () => {
    line(c, `M${x} ${label + 17}V${y - 24}`, C.paper, 5);
    line(c, `M${x} ${label + 17}V${y - 24}`, edge(ochre), 2);
  });
  say(c, tr("一个基因", "One gene"), x, label, { size: 24, weight: 600, alpha: ease(t, follow + .51, .54) });
}

export function pollen(c: Pen, t: number, m: Moments) {
  const intro = m("pollen", "二〇〇三年", "In two thousand and three");
  const plant = m("pollen", "植物的叶绿体", "The green parts");
  const focus = ease(t, plant - 1.36, 1.91), cut = ease(t, plant, .83);
  c.drawImage(ground(), 0, 0, 960, 540);
  faded(c, 1 - .79 * focus, () => {
    c.drawImage(flowers(), -6, -5 + 3 * sin(t), 974, 550);
    stream(c, t);
  });
  const x = through(t, [intro, 484], [plant - 1.36, 599], [plant + .55, 455]);
  pollenWall(c, x, lerp(170, 254, focus), .034 + .88 * focus, -.57 + .57 * focus);
  faded(c, cut, () => {
    c.translate(x, lerp(170, 254, focus));
    c.scale(.914 * focus, .914 * focus);
    inside(c, t, m);
  });
}
