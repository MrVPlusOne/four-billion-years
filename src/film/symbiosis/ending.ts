// Follow one skin cell out of a portrait and one of its two families
// back through the generations. Return on the viewer's next breath.
import { tr } from "../../i18n";
import { blobPath } from "../../sims/cell-kit";
import { bloom, dot, fill, line, plate, type Pen } from "../../sims/illustration";
import { chromosome, tendrils } from "../../sims/merger-art";
import { hostSurface } from "../../sims/symbiosis-art";
import { animalCell, bacterium, chromosomePair, mitochondrion, neuron, nucleus } from "../cells";
import { oval, pale, rim, surface } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { oxygen } from "../membrane";
import { dnaThread } from "../molecules";
import { endCard } from "../replicators/finale";
import { molecules, water } from "../replicators/finale-art";
import { partner, shore, viewer } from "./ending-art";

const { sin, cos, PI } = Math;
const gold = mix(C.energy, C.proton, .18), ochre = mix(gold, C.ink, .51);
const navy = mix(C.membrane, C.ink, .39), light = mix(C.paper, C.energy, .38);

function plan(m: Moments) {
  const r = (zh: string, en: string) => m("recap", zh, en);
  const f = (zh: string, en: string) => m("finale", zh, en);
  return {
    muscle: r("你的肌肉", "In your muscles"), brain: r("你的脑子", "your brain"), skin: r("你的皮肤", "your skin"),
    enter: r("差不多每个", "two families"), dna: r("一家的 DNA", "One got its DNA"),
    father: r("爸爸", "your father"), mother: r("和妈妈", "and your mother"),
    other: r("另一家", "The other"), only: r("只来自妈妈", "only from your mother"),
    grandmother: r("来自妈妈的妈妈", "and her mother"), up: r("一直往上", "and on and on"),
    past: r("直到二十亿年前", "up to a bacterium"), age: r("二十亿年前", "two billion years ago"),
    breath: r("你现在吸进来", "The breath"), power: r("就是给它们的", "is for them"),
    parents: m("finale"),
    rod: f("细菌自己", "A bacterium"), split: f("自己一分", "just splits"), generation: f("就有了后代", "and there's the next generation"),
    why: f("生一个孩子", "So why"), two: f("为什么要凑齐", "take two"),
    next: f("下一集", "Next time"), shuffle: f("基因洗牌", "The Genetic Shuffle"), end: m("end"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  if (t >= p.end) {
    endCard(c, t, p.end, m.end("end"), tr("基因洗牌", "The Genetic Shuffle"), () => ribbons(c, t, p),
      tr("为什么要凑齐两个人？", "Why does it take two to make a child?"));
    return;
  }
  const now = ease(t, Math.max(p.breath, p.age + 1.9), .6);
  const divide = ease(t, p.rod, .53), together = ease(t, Math.max(p.two, p.why + 1.5), .71);
  if (now < 1) ancestry(c, t, p);
  if (divide < 1) faded(c, now, () => breathing(c, t, p));
  if (together < 1) faded(c, divide, () => generations(c, t, p));
  faded(c, together, () => pair(c, t, p));
}

function leader(c: Pen, x: number, y: number, u: number, v: number) {
  const d = `M${x} ${y}L${u} ${v}`;
  line(c, d, wash(C.paper, .89), 5);
  line(c, d, navy, 1.6);
  dot(c, x, y, 6, C.paper);
  dot(c, x, y, 3.4, navy);
}

// The three samples come from the upper arm, brain and cheek. The last
// stays in view and becomes the whole frame.
function samples(c: Pen, t: number, p: Plan) {
  shore(c, t);
  viewer(c);
  faded(c, ease(t, p.muscle, .56), () => {
    leader(c, 298, 465, 587, 399);
    animalCell(c, 708, 399, 359 + 5 * sin(t * 2), { t, shape: "muscle", angle: -.063 });
  });
  faded(c, ease(t, p.brain, .54), () => {
    const brain = "M117 152Q99 143 108 118Q105 95 133 85Q144 62 174 65Q191 52 218 62Q246 59 259 80Q280 84 282 108Q297 135 269 142L241 140Q225 165 195 151Q165 170 151 151Q126 162 117 152Z";
    fill(c, brain, wash(C.paper, .32));
    line(c, brain, wash(C.water, .69), 1.8);
    line(c, "M133 85Q156 80 149 102T170 123M174 65Q167 88 190 93M218 62Q197 78 213 100T209 123M259 80Q237 75 238 101M269 142Q249 126 229 132M195 151Q177 132 198 120M108 118Q126 110 137 131", wash(C.ink, .72), 2.5);
    leader(c, 208, 110, 471, 101);
    neuron(c, 558, 101, 44, { t, length: 308, angle: -.05, myelin: 1, cut: 0 });
    // Enlarge the soma alone to leave room for the branching dendrites.
    c.translate(558, 101);
    const body = new Path2D("M-47-16Q-46-34-21-38Q12-50 34-27Q41-11 50-3Q38 7 35 21Q25 46-13 40Q-52 31-47-16Z");
    surface(c, body, 50, 46, pale(C.membrane, .7));
    rim(c, body);
    nucleus(c, -5, 0, 37, { t });
    for (const [x, y, angle] of [[-14,-28,-.22],[23,-6,1.1],[4,27,-.24],[-33,5,1.27]])
      mitochondrion(c, x, y, 26, { t, angle });
  });
  faded(c, ease(t, p.skin, .53), () => leader(c, 334, 236, 587, 251));
}

const places = [
  [23, -9, 16, -.36], [33, 2, 13, -.86], [18, 10, 13, -.3],
  [-17, 13, 12, .25], [-32, 3, 12, -.46], [-23, -10, 13, .16],
];

// Use the skin cell's uncut exterior so that we can light its guests individually.
function skinCell(c: Pen, t: number, x: number, y: number, w: number, open: number, father: number, mother: number, lit = 0) {
  c.save();
  c.translate(x, y); c.scale(w / 100, w / 100);
  animalCell(c, 0, 0, 100, { t, shape: "skin", cut: 0 });
  places.forEach(([u, v, size, a], i) => {
    const angle = a + .056 * sin(t + i), top = v + .45 * sin(t + u);
    const power = ease(lit, i * .066, .64);
    faded(c, power, () => {
      c.translate(u, top); c.rotate(angle);
      const glow = cached("energy", () => plate(240, 160, q => {
        bloom(q, 120, 80, 84, 50, C.energy, .94, 41);
        bloom(q, 120, 80, 63, 36, C.paper, .96, 79);
      }));
      c.drawImage(glow, -size, -size * 2 / 3, size * 2, size * 4 / 3);
    });
    mitochondrion(c, u, top, size * (1 + .11 * power), { t, angle });
    faded(c, power, () => {
      fill(c, oval(u, top, .52 * size, .215 * size, angle), wash(C.energy, .38));
    });
  });
  nucleus(c, 0, 0, 28, { t });
  if (open > 0) {
    fill(c, oval(0, 0, 11.9), wash(C.paper, .92 * open));
    dnaThread(c, "M-1.6-9Q-8-10-4-6C-1-3-2 0-5-2S-11-3-9 1S-1 0-2 3S-8 4-6 7Q-5 9-2 9", 1.51,
      { t, ink: mix(C.machine, C.membrane, father), alpha: open });
    dnaThread(c, "M1.6-5C2-12 8-6 4-4S3 1 7.6-2C12-5 9 3 5 2S1 4 3 7Q5 10 7 5", 1.51,
      { t, ink: mix(C.machine, C.energy, mother), alpha: open });
  }
  c.restore();
}

function ancestry(c: Pen, t: number, p: Plan) {
  const enter = ease(t, p.enter + .22, 1.83), out = ease(t, p.other, 1.52);
  const rise = drift((t - p.up) / 2.11);
  if (enter < 1) samples(c, t, p);
  faded(c, enter, () => {
    c.drawImage(ground("water"), 0, 0, W, H);
    faded(c, .25 * (1 - out), () => {
      for (const s of [-1, 1]) animalCell(c, 480 - s * 109, 267 + s * 387, 929, { t, cut: 0, shape: "skin", angle: -.052 });
    });
  });
  faded(c, rise, () => {
    c.translate(-120, -100); c.scale(1.25, 1.25);
    water(c, t);
    molecules(c, t, .52);
  });
  const x = lerp(696, 480, enter) - 190 * out, y = lerp(251, 271, enter) + 86 * out;
  const w = lerp(318, 889, enter) - 357 * out;
  const open = ease(t, p.dna, .62), father = ease(t, p.father, .41), mother = ease(t, p.mother, .41);
  c.save(); c.translate(0, rise * 535);
  if (rise < 1) {
    faded(c, ease(t, p.skin, .51), () => skinCell(c, t, x, y, w, open, father, mother));
    faded(c, ease(enter, .72, .28) * (1 - ease(out, 0, .42)), () => {
      say(c, tr("细胞核", "Nucleus"), 480, 119, { size: 26, weight: 630 });
      faded(c, 1 - open, () => {
        line(c, "M796 76L712 141", navy, 1.7);
        say(c, tr("线粒体", "Mitochondria"), 801, 55, { size: 26, weight: 650 });
      });
    });
    faded(c, 1 - ease(out, .51, .44), () => parents(c, x, y, w, father, mother));
  }
  if (rise > 0) {
    c.save(); c.translate(0, -535);
    archaeon(c, t, p);
    c.restore();
  }
  lineOfMothers(c, t, p, x + .23 * w, y - .09 * w, rise);
  if (rise > 0) {
    c.translate(0, -535);
    bacterium(c, 645, 276 + 2 * cos(t), 234, { width: 126, t, colour: gold, angle: -.32 + .034 * sin(t) });
  }
  c.restore();
  // The English date comes after the bacterium, the Chinese date before it.
  say(c, tr("20 亿年前", "2 billion years ago"), 480, 53, {
    size: 38, color: light, halo: false, weight: 650, alpha: ease(t, p.age, .4),
  });
}

function parents(c: Pen, x: number, y: number, w: number, father: number, mother: number) {
  for (const s of [-1, 1]) faded(c, s < 0 ? father : mother, () => {
    const pigment = s < 0 ? navy : ochre;
    const d = `M${x + s * .161 * w} ${y - 11}L${x + s * .095 * w} ${y - 18}`;
    line(c, d, C.paper, 6);
    line(c, d, pigment, 2);
    say(c, s < 0 ? tr("爸爸", "Father") : tr("妈妈", "Mother"), x + s * .204 * w, y - 11,
      { size: Math.max(21, w * .031), color: pigment, weight: 680 });
  });
}

function thread(c: Pen, path: string | Path2D, length: number, amount: number) {
  drawn(c, path, length, amount, ochre, 8);
  drawn(c, path, length, amount, C.energy, 5);
  drawn(c, path, length, amount, light, 1.4);
}

function lineOfMothers(c: Pen, t: number, p: Plan, x: number, y: number, rise: number) {
  const first = ease(t, p.only, .92), second = ease(t, p.grandmother, .93);
  thread(c, `M${x + 30} ${y - 16}C495 270 593 313 593 224`, 219, first);
  faded(c, first * (1 - ease(rise, .16, .28)), () => {
    const halo = oval(x, y, 51, 29, -.36);
    line(c, halo, C.paper, 6); line(c, halo, ochre, 3);
    line(c, `M${x - 16} ${y - 27}l-22-49`, navy, 1.7);
    say(c, tr("线粒体", "Mitochondria"), x - 42, y - 94, { size: 25, weight: 640 });
  });
  thread(c, "M593 224V78", 146, second);
  // The thread and its succession of smaller marks follow the same curve.
  const drawnUp = drift((t - p.up) / 1.64);
  const point = (u: number) => [593 + 60 * drift(u), lerp(78, -254, u)] as const;
  const path = new Path2D();
  for (let i = 0; i <= 48; i++) path.lineTo(...point(i / 48));
  thread(c, path, 341, drawnUp);
  for (const [i, v] of [224, 78].entries()) {
    faded(c, ease(i ? second : first, .43, .54), () => {
      dot(c, 593, v, 51, ochre);
      dot(c, 593, v, 48, light);
      dot(c, 593, v, 42, C.paper);
      mitochondrion(c, 593, v, 70, { t, angle: -.36 });
      say(c, i ? tr("外婆", "Grandmother") : tr("妈妈", "Mother"), 664, v,
        { size: 28, weight: 650, align: "left", alpha: 1 - ease(rise, .16 + .23 * i, .28) });
    });
  }
  for (let i = 0; i < 9; i++) {
    const u = .25 + i * .08, [a, b] = point(u);
    faded(c, ease(drawnUp, u, .1), () => {
      dot(c, a, b, 16 - 1.35 * i, ochre);
      dot(c, a, b, 14 - 1.35 * i, light);
    });
  }
}

// Echo the two neighbours in the course's ancient merger illustration.
// The gold line stops with the guest, never with the host.
function archaeon(c: Pen, t: number, p: Plan) {
  const reach = drift((t - p.past) / 2.34), r = 109;
  c.translate(328 + 8 * reach, 298 + 3 * sin(t));
  tendrils(c, r, .85);
  // The two branches sweep around opposite sides of the bacterium.
  const arm = (path: string, length: number, progress: number, width: number) => {
    drawn(c, path, length, progress, navy, width);
    drawn(c, path, length, progress, C.membrane, width * .8);
    drawn(c, path, length, progress, C.water, width * .49);
  };
  arm("M74-49C132-29 152-112 223-101S364-176 421-109Q446-77 436-45", 464, .29 + .71 * reach, 16);
  arm("M79 51C159 50 180 98 239 82S352 66 414 12Q436-10 427-35", 414, .26 + .74 * reach, 17);
  arm("M175-92C200-108 181-151 213-154S255-143 282-171", 152, reach, 10);
  arm("M246 80Q280 72 305 106T385 106", 154, ease(reach, .32, .63), 10);
  blobPath(c, 0, 0, r, .04, .4 * t);
  hostSurface(c, 0, 0, r);
  chromosome(c, 0, 0, r * .56);
}

// Keep a nearly steady speed through the middle of a long camera move or pinch.
const drift = (fraction: number) => .5 - .5 * cos(PI * clamp(fraction));

function breathing(c: Pen, t: number, p: Plan) {
  const close = ease(t, p.parents, 1.82), air = clamp((t - p.breath - .26) / Math.max(1.4, p.power - p.breath));
  shore(c, t);
  viewer(c);
  // The paired oxygen atoms turn up under the nostril.
  for (let i = 0; i < 5; i++) {
    const u = clamp(air * 1.76 - i * .19), v = 1 - u;
    const wind = (k: number): [number, number] => [
      341 + 380 * k, 280 + sin(k * PI * 1.5) * 34 - 155 * k + k * (i - 2) * 29,
    ];
    const path = new Path2D();
    for (let j = 0; j < 32; j++) path.lineTo(...wind(v + .29 * j / 31));
    faded(c, ease(u, 0, .25) * (1 - ease(u, .94, .06)), () => {
      line(c, path, wash(C.paper, .78), 5.2);
      line(c, path, wash(C.membrane, .64), 1.7);
      oxygen(c, ...wind(v), 9 - i % 3, { angle: i + t * 1.9 });
    });
  }
  faded(c, close, () => c.drawImage(ground("water"), 0, 0, W, H));
  const show = ease(air, .81, .19), x = lerp(692, 480, close), y = lerp(166, 268, close);
  faded(c, show, () => {
    const lightUp = ease(t, p.power, .83) * (1 - close);
    faded(c, 1 - close, () => leader(c, 307, 251, 545, 166));
    skinCell(c, t, x, y, lerp(488, 880, close), close, close, close, lightUp);
    faded(c, ease(close, .64, .36), () => parents(c, x, y, 880, 1, 1));
  });
}

function generations(c: Pen, t: number, p: Plan) {
  c.drawImage(ground("deep"), 0, 0, W, H);
  molecules(c, t, .32);
  const one = drift((t - p.split) / (p.generation - p.split));
  const two = drift((t - p.generation - .24) / Math.max(.88, p.why - p.generation - .24));
  const turn = drift((t - p.generation - .06) / 1.05);
  const change = ease(t, p.generation, .21);
  const size = 459, x = 480, y = 258, a = -.13;
  bacterium(c, x, y, size, { t, width: 218, angle: a, pinch: one, alpha: 1 - change });
  for (const s of [-1, 1]) {
    const u = x + s * (.41 * size * cos(a) + 18 * turn);
    const v = y + s * (.41 * size * sin(a) + 13 * turn);
    bacterium(c, u, v, lerp(.72 * size, 283, turn), {
      t: t + (s > 0 ? 1.7 : 0), width: lerp(.88 * 218, 157, turn), angle: a - (.83 + .063 * s) * turn, pinch: two, alpha: change,
    });
  }
}

function pair(c: Pen, t: number, p: Plan) {
  shore(c, t);
  viewer(c);
  partner(c);
  const night = ease(t, p.next + .08, p.shuffle - p.next + .76);
  faded(c, night, () => {
    water(c, t);
    molecules(c, t);
  });
  faded(c, ease(t, p.shuffle + .15, .96), () => ribbons(c, t, p));
}

function ribbons(c: Pen, t: number, p: Plan) {
  const settle = ease(t, p.end, 1.76);
  chromosomePair(c, 480, 272, lerp(404, 189, settle), {
    t, angle: -.16, exchange: ease(t, p.end + 2, 6), crossings: [.36, .7],
  });
}
