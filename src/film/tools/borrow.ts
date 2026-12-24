// Meet each of the three borrowed tricks before finding them in the case.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, antibody, bacterium, capillary, mitochondrion, nucleus, redBloodCell } from "../cells";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { cas9, dna, ribosome, slip } from "../molecules";
import { titleCard } from "../replicators/origin";
import { BRAIN, brain } from "../replicators/blindspot-art";
import { bubble } from "./note-cell";
import { growingChain, message as rna, peptide, shears, toolbox } from "./borrow-art";

const { sin, cos, PI } = Math;

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("borrow", zh, en);
  return {
    start: m("borrow"), cell: at("细胞学会了", "cells learned"),
    build: at("照着字母", "build things"), bacteria: at("细菌学会了", "Bacteria learned"),
    cut: at("剪字母", "cut letters"), blood: at("身体学会了", "Bodies learned"),
    send: at("给自己报信", "send messages"), now: at("现在", "Now it's"),
    guard: at("身体会拦着", "the body puts"), fight: at("细菌会还手", "germs fight"),
    ask: at("借来的东西", "Can we really"), title: m("title"), end: m("slip"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const box = ease(t, p.now, .41), defence = ease(t, p.guard, .47), card = ease(t, p.title, .74);
  const actions = [build, snip, message];
  const verbs = [tr("造", "Build"), tr("剪", "Cut"), tr("报信", "Send word")];
  if (box < 1) {
    const i = t < p.bacteria ? 0 : t < p.blood ? 1 : 2;
    actions[i](c, t, p);
  }
  if (defence < 1) dissolve(c, box, q => {
    q.drawImage(depths(), 0, 0, W, H);
    toolbox(q, ease(t, p.now, .81), ease(t, p.now, p.guard - p.now), () => {
      for (const [i, draw] of actions.entries()) {
        const x = 128 + 222 * i;
        const picture = cached("card-" + i, () => plate(204, 115, r => {
          r.scale(204 / W, 115 / H);
          draw(r, [p.bacteria, p.blood, p.now][i], p, true);
        }));
        q.drawImage(picture, x - 102, 23, 204, 115);
        say(q, verbs[i], x, 168, { size: 33, weight: 670, halo: false });
      }
    });
  });
  if (card < 1) dissolve(c, defence, q => resistance(q, t, p));
  dissolve(c, card, q => {
    q.drawImage(depths(), 0, 0, W, H);
    emblem(q, t - p.title);
  });
  if (t >= p.title) titleCard(c, t, p.title, p.end,
    tr("四十亿年 · 第 13 集", "Four Billion Years · Episode 13"), tr("老规矩，新工具", "Old Rules, New Tools"));
}

// As in symbiosis/battery, dissolve the complete painting. Fading the lid
// and tray individually would show the contents through the closed case.
function dissolve(c: Pen, k: number, paint: (p: Pen) => void) {
  if (!k) return;
  if (k === 1) return paint(c);
  const frame = cached("dissolve", () => plate(W, H, () => {}));
  const p = frame.getContext("2d")!;
  p.save();
  paint(p);
  p.restore();
  faded(c, k, () => c.drawImage(frame, 0, 0, W, H));
}

// A glimpse into the cytoplasm. The chain coming out of the top advances
// by one bead for every three letters that go in below.
function build(c: Pen, t: number, p: Plan) {
  const age = t - p.start, pull = ease(t, p.start + .32, p.build - p.start - .32);
  const last = Math.min(p.build + .32, p.bacteria - .58);
  const read = ease(t, Math.min(p.cell, last - .56), .51) + ease(t, last, .5);
  c.drawImage(ground("water"), 0, 0, W, H);
  // Hold the reader in place through the dissolve, then pull back.
  camera(c, 480, 270, 1 - .34 * pull, () => {
    for (const [x, y] of [[-303, 8], [24, 761], [990, -222], [1210, 640]]) {
      animalCell(c, x + 3 * sin(age), y, 476, { t: age, alpha: .22 });
    }
    animalCell(c, 480, 269, 840, { t: age, cut: 0 });
    nucleus(c, 193, 228, 189, { t: age });
    for (const [x, y, angle] of [[620, 58, .21], [772, 185, -.82], [246, 478, .58], [724, 481, -.44]]) {
      mitochondrion(c, x + 4 * cos(age * .6), y + 3 * sin(age + x), 113, { t: age, angle });
    }
    const codon = 2 + read;
    ribosome(c, 525, 390, 356, {
      t, codon, seq: rna,
      mark: i => ({ highlight: clamp(1 - Math.abs(codon - Math.floor(i / 3))) }),
      inside(c, { tunnel }) {
        growingChain(c, t, tunnel(1), codon);
      },
    });
  });
}

function snip(c: Pen, t: number, p: Plan) {
  const age = t - p.bacteria;
  const close = ease(t, p.cut - .17, .36), split = ease(t, p.cut + .17, .34);
  c.drawImage(ground("water"), 0, 0, W, H);
  for (const [x, y, a] of [[48, 6, -.55], [865, 554, -.44], [960, 24, .8]]) {
    bacterium(c, x, y + 7 * sin(age + x), 312, { t: age, alpha: .23, angle: a });
  }
  bacterium(c, 480, 260, 872, { width: 430, t: age, cut: 0, bend: .13 });
  // Cas9 holds its gold guide above the two strands. Only after the
  // blades meet do the cut ends separate.
  cas9(c, 480, 189, 256, { t, guide: "GCCUCU", open: .28 * (1 - close) });
  for (const side of [-1, 1]) {
    c.save();
    c.translate(480 + side * 67 * split, 337 + side * 17 * split);
    c.rotate(side * .09 * split);
    const left = side < 0 ? -216 : 0;
    dna(c, [[left, 0], [left + 216, 0]], { seq: side < 0 ? "ATGCCT" : "CTGAAT" });
    c.restore();
    c.save();
    c.translate(480, 260 - 18 * split);
    c.rotate(side * (.67 * (1 - close) + .31 * split));
    c.scale(side, 1);
    const blade = "M-2 0Q-6-13 13-8L20 3L4 128L-1 130Z";
    fill(c, blade, mix(C.machine, C.water, .49));
    line(c, blade, C.ink, 2);
    line(c, "M3 14V112", C.card, 3);
    c.restore();
  }
  dot(c, 480, 260 - 18 * split, 11, C.ink);
  dot(c, 480, 260 - 18 * split, 8, C.energy);
}

// Like the course's satiety-signal drawing, a strip of blood connects gut
// cells to a receptor. Follow just one messenger, all the way into the notch.
function message(c: Pen, t: number, p: Plan, miniature = false) {
  const age = t - p.blood;
  const u = clamp((t - p.send) / Math.max(.7, p.now - p.send - .25));
  c.drawImage(ground(), 0, 0, W, H);
  for (let i = -1; i <= 1; i++) animalCell(c, 197 + 106 * i, 51, 243, { t: age + i, shape: "gut", cut: i ? 1 : 0 });
  c.save();
  c.translate(731, 95); c.rotate(-PI / 2);
  c.scale(146 / BRAIN.h, 146 / BRAIN.h);
  c.translate(-BRAIN.w / 2, -BRAIN.h / 2);
  brain(c);
  c.restore();
  capillary(c, u => [1120 * u - 80, 315 + 10 * sin(6 * u)], 237, { t: age });
  for (let i = -1; i < 5; i++) {
    const x = (i * 238 + age * 73 + 210) % 1428 - 146 + 22 * sin(i * 2);
    redBloodCell(c, x, 366 + 5 * sin(age + i), 141 + 8 * sin(i), { angle: .24 * sin(age * .75 + i * 2.6), t: age });
  }
  c.drawImage(socket(), 645, 109, 114, 118);
  if (!miniature) {
    say(c, tr("肠壁", "Gut wall"), 422, 83, { size: 27, weight: 640 });
    say(c, tr("大脑", "Brain"), 586, 83, { size: 27, weight: 640 });
    say(c, tr("血液", "Blood"), 104, 276, { size: 24, weight: 640 });
  }
  // Both bends are quarter circles. Each bead takes the same path, one
  // link behind its neighbour. The two dark beads stop inside the notch.
  const arc = 30 * PI, distance = 2 * arc + 377 + 122;
  const front = distance * u * u * (3 - 2 * u);
  peptide(c, 17, s => {
    const d = front - s - 60;
    if (d < 0) return [205, 150 + front - s];
    if (d < arc) return [265 - 60 * cos(d / 60), 210 + 60 * sin(d / 60)];
    if (d < arc + 377) return [265 + d - arc, 270];
    const a = (d - arc - 377) / 60;
    if (a < PI / 2) return [642 + 60 * sin(a), 210 + 60 * cos(a)];
    return [702, 148 + distance - front + s];
  });
}

const socket = () => cached("notch", () => plate(114, 118, c => {
  const body = new Path2D("M5 34Q0 10 21 10Q56-4 90 9Q111 9 108 30L109 96Q96 122 77 103V41A20 20 0 0 0 37 41V103Q17 120 6 99Z");
  fill(c, body, mix(C.paper, C.machine, .39));
  c.save();
  c.clip(body);
  bloom(c, 83, 73, 36, 80, C.machine, .68, 20);
  bloom(c, 27, 22, 33, 19, C.paper, .52, 41);
  grain(c, body, .5);
  c.restore();
  line(c, body, C.ink, 2);
  line(c, "M84 95Q94 103 103 87M13 57L15 87Q15 99 25 99", C.machine, 1.4);
}));

const teal = mix(C.ok, C.membrane, .61);
const depths = () => cached("depths", () => plate(W, H, c => {
  c.drawImage(ground("night"), 0, 0, W, H);
  const random = brushRandom(802);
  for (let i = 0; i < 67; i++) {
    const x = random() * W, y = random() * H;
    bloom(c, x, y, 63 + random() * 210, 50 + random() * 138,
      y > 332 ? C.ink : i % 3 ? teal : C.membrane, .14, i + 11);
  }
  bloom(c, 374, 48, 440, 232, C.reporterA, .21, 41);
  bloom(c, 446, 123, 273, 144, C.reporterA, .25, 26);
  bloom(c, 684, 128, 257, 100, C.water, .09, 563);
  grain(c, new Path2D("M0 0H960V540H0Z"), .38);
}));

function resistance(c: Pen, t: number, p: Plan) {
  c.drawImage(depths(), 0, 0, W, H);
  const age = t - p.guard, enter = ease(t, p.fight, .57);
  const stop = ease(t, p.guard + .12, .71), push = ease(t, p.guard + .87, .58);
  const x = 143 + 89 * stop - 34 * push, y = 256 + 4 * sin(age * 2);
  bubble(c, t, x, y, 109, 0);
  slip(c, u => [x - 78 + u * 156, y + 15 * sin(u * 6.28)], { seq: "AUGGCU" });
  for (const a of [-.88, 0, .88]) {
    const r = 164 + 83 * (1 - stop);
    antibody(c, x + r * cos(a), y + r * sin(a), 119, { t, angle: a - PI / 2 });
  }
  const label = { size: 27, weight: 650, color: C.card, halo: false };
  say(c, tr("抗体", "Antibodies"), 280, 454, label);
  faded(c, enter, () => {
    c.save(); c.translate(717, 251); c.rotate(-.58);
    const pill = new Path2D();
    pill.roundRect(-103, -41, 206, 82, 41);
    fill(c, pill, C.water);
    c.save(); c.clip(pill);
    fill(c, "M0-44H105V44H0Q-16 0 0-44Z", C.selfish);
    bloom(c, 77, 30, 85, 37, C.ink, .19, 11);
    line(c, "M-81-19Q-74-27-59-27H70", wash(C.card, .72), 5);
    grain(c, pill, .54);
    c.restore();
    line(c, pill, C.ink, 2.4);
    c.restore();
    for (const [i, [u, v, a]] of [[577, 103, -.54], [791, 86, .28], [879, 288, 1.05], [725, 388, .11], [540, 266, 1.4]].entries()) {
      const growth = ease(t, p.fight + .28 * i, Math.max(1.34, p.ask - p.fight + 1.53));
      bacterium(c, u + 7 * sin(age + i), v + 8 * cos(age + u), lerp(78, 159, growth),
        { t: age + i, width: 62, angle: a + .1 * sin(.9 * age), bend: .4 });
    }
    say(c, tr("抗生素", "Antibiotic"), 711, 464, label);
  });
}

function emblem(c: Pen, age: number) {
  const push = ease(age, -.85, 7.2);
  const random = brushRandom(874);
  for (let i = 0; i < 120; i++) {
    const x = random() * W, y = random() * H;
    dot(c, x + 6 * sin(age * .71 + i), y + 11 * cos(age * .5 + i), .55 + random() * 1.6, wash(C.water, .19 * random()));
  }
  camera(c, 480, 270 - 2 * push, 1 + .03 * push, () => {
    shears(c, 488, 175 + 3 * push, .79, .08 - .06 * push, .88 - .32 * push, () => {
      dna(c, u => [-90 + 1140 * u, 74 + 149 * sin(PI * u) + 4 * cos(age * .53)], {
        seq: "AGCTTGACCTAACGATCCAGTACGTTACGCT", twist: 1, t: .81 + age * .31,
        strands: [mix(C.energy, C.paper, .32), mix(C.reporterA, C.paper, .5)],
      });
    });
  });
}
