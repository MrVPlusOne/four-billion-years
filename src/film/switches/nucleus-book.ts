// One binding, different leaves.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { nucleus } from "../../sims/symbiosis-art";
import type { Moments } from "../film";
import { C, cached, clamp, ease, faded, ground, lerp, mix, say, wash } from "../kit";

const cloth = mix(C.ink, C.reporterA, .48), gilt = mix(C.energy, C.paper, .4);
const blue = mix(C.membrane, C.ink, .52), rust = mix(C.selfish, C.ink, .35);
const edge = mix(C.ink, C.energy, .42);
const cover = () => cached("binding", () => plate(333, 393, c => {
  const board = new Path2D("M5 25Q115 -7 322 11V370Q96 354 5 389Z");
  fill(c, board, cloth);
  c.save();
  c.clip(board);
  bloom(c, 260, 0, 273, 300, C.reporterA, .43, 43);
  bloom(c, 52, 333, 151, 232, C.ink, .6, 31);
  grain(c, board, .55);
  c.restore();
  line(c, board, C.ink, 3.8);
  line(c, "M22 23V381M29 20V379", C.ink, 2.3);
  line(c, "M45 37Q147 16 301 31V347Q128 336 45 355Z", gilt, 2.8);
  line(c, "M51 42Q149 22 295 37V341Q128 330 51 348Z", gilt, 1.14);
  c.translate(171, 188);
  c.rotate(.31);
  for (let i = -12; i <= 12; i++) {
    const y = i * 9, x = 42 * Math.cos(y * Math.PI / 98);
    line(c, `M${-x} ${y}h${2 * x}`, gilt, 3.1);
  }
  for (const d of [-1, 1]) {
    const curve = new Path2D();
    for (let y = -114; y <= 114; y++) curve.lineTo(d * 42 * Math.cos(y * Math.PI / 98), y);
    line(c, curve, gilt, 7);
  }
}));

const leaf = () => cached("leaf", () => plate(333, 393, c => {
  c.drawImage(cover(), 0, 0, 333, 393);
  const paper = new Path2D("M5 27Q93 -10 308 9V334Q95 318 5 364Z");
  const block = new Path2D("M5 362Q86 315 309 332V360Q78 344 5 381Z");
  fill(c, block, mix(gilt, C.paper, .59));
  line(c, block, edge, 2.2);
  for (let i = 0; i < 6; i++) {
    line(c, `M9 ${361 + i * 3}Q86 ${314 + i * 5} 309 ${332 + i * 4}`, wash(edge, .62), .87);
  }
  fill(c, paper, C.paper);
  c.save();
  c.clip(paper);
  bloom(c, 301, 331, 230, 160, gilt, .21, 43);
  bloom(c, 14, 47, 200, 230, C.energy, .09, 31);
  for (let i = 0; i < 12; i++) {
    fill(c, `M0 0H${4 + i * 4}Q${i * 2} 193 ${6 + i * 5} 373H0Z`, wash(edge, .042));
  }
  grain(c, paper, .13);
  c.restore();
  line(c, paper, edge, 1.4);
  line(c, "M37 55Q150 27 272 41M37 315Q134 290 272 301", wash(edge, .69), 1.1);
}));

function eye(c: Pen) {
  dot(c, 0, 0, 68, C.ink);
  dot(c, 0, 0, 65, mix(C.paper, C.dead, .4));
  const rand = brushRandom(813);
  for (let i = 0; i < 54; i++) {
    const y = i * 2.23 - 57;
    line(c, `M${-Math.sqrt(62 ** 2 - y * y)} ${y}q12 4 25 7`, wash(blue, rand() * .48), 1.1);
  }
  c.translate(17, -4);
  dot(c, 0, 0, 48, C.ink);
  dot(c, 0, 0, 44, C.energy);
  for (let j = 0; j < 83; j++) {
    c.rotate(2 * Math.PI / 83);
    line(c, `M0 22L${rand() * 4} ${30 + 14 * rand()}`, wash(C.ink, rand()), 2);
  }
  dot(c, 4, -1, 29, C.ink);
}

function tail(c: Pen) {
  const fin = "M-108 -29C-38 -17 25 -86 116 -11C37 -33 -23 65 -108 31Z";
  fill(c, fin, mix(gilt, C.paper, .4));
  line(c, fin, edge, 2);
  const muscle = new Path2D("M-108 -13C-39 3 10 -62 107 -13C13 -47 -49 39 -108 15Z");
  fill(c, muscle, mix(C.ok, C.energy, .49));
  line(c, muscle, C.ink, 2.2);
  c.clip(muscle);
  for (let i = 0; i < 19; i++) {
    const x = -106 + 10.8 * i, y = -11 * (1 + Math.sin(.026 * x + .24));
    line(c, `M${x} ${y - 19}l-6 19 6 19`, C.paper, 1.8);
  }
}

function heart(c: Pen) {
  // Paired atria above the single ventricle and an outflow tract.
  for (const d of [-1, 1]) {
    c.save();
    c.scale(d, 1);
    const lobe = "M0 -31C18 -60 59 -44 56 -12Q53 7 33 14L0 11Z";
    fill(c, lobe, mix(C.selfish, C.paper, .36));
    line(c, lobe, rust, 2.5);
    line(c, "M5 -22Q37 -56 55 -62M5 -19Q27 -47 55 -48", rust, 6);
    c.restore();
  }
  const ventricle = "M-47 6Q-46 -13 -6 -6Q45 -12 47 8C46 32 22 63 3 68Q-42 48 -47 6";
  fill(c, ventricle, mix(C.selfish, C.paper, .16));
  line(c, ventricle, rust, 2.6);
  c.save();
  c.clip(new Path2D(ventricle));
  for (let j = 0; j < 10; j++) line(c, `M${-43 + 4 * j} 9q4 27 39 49`, wash(rust, .75), 1.28);
  c.restore();
  const aorta = "M-26 12Q-32 -8 -13 -29L-14 -52L3 -54Q8 -25 -7 -13Q-15 -7 -13 9";
  fill(c, aorta, mix(C.proton, C.paper, .25));
  line(c, aorta, rust, 2.9);
}

// The cover turns on a fixed hinge. When it passes the vertical we see
// the underside, and then the full thickness of the left page block.
function book(c: Pen, x: number, y: number, size: number, open: number, left: () => void, right: () => void) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  const turn = Math.cos(open * Math.PI);
  c.translate(-161 * (1 + Math.min(turn, 0)), -192);
  c.drawImage(leaf(), -5, 0, 333, 393);
  if (turn < 1) right();
  if (turn < 0) {
    c.scale(turn, 1);
    c.drawImage(leaf(), -5, 0, 333, 393);
    c.scale(-1, 1);
    left();
  } else {
    c.scale(Math.max(.001, turn), 1);
    c.drawImage(cover(), -5, 0, 333, 393);
  }
  c.restore();
}

export function genome(c: Pen, t: number, m: Moments, alpha: number) {
  if (alpha <= 0) return;
  const a = m("lost", "造眼睛", "If the pages");
  const b = m("lost", "造尾巴", "for a tail");
  const h = m("lost", "的那几页", "had really been");
  const close = m("lost", "只是合上了", "They were just");
  const open = clamp((t - a + 1.02) / 1.06) * (1 - clamp((t - close) / 1.12));
  faded(c, alpha, () => {
    c.drawImage(ground(), 0, 0, 960, 540);
    book(c, lerp(301, 480, alpha), 258, .28 + .81 * alpha, open, () => {
      faded(c, ease(t, a), () => {
        c.translate(-161, 150);
        eye(c);
        for (let i = 0; i < 4; i++) line(c, `M-99 ${92 + 12 * i}q104 -8 ${i === 3 ? 121 : 206} 10`, wash(edge, .55), 3);
      });
    }, () => {
      faded(c, ease(t, b), () => { c.translate(159, 103); tail(c); });
      faded(c, ease(t, h), () => { c.translate(157, 221); heart(c); });
    });
  });
}

type Kind = 0 | 1 | 2;
const inks = [blue, mix(C.energy, C.ink, .44), mix(C.proton, C.ink, .24)];

function cell(c: Pen, kind: Kind, t: number) {
  const ink = inks[kind];
  const shapes = [
    "M-17 -41L-16 -117Q-12 -135 10 -129Q19 -127 17 -115L18 -44L9 -40L13 -29C45 -9 38 44 16 51Q3 57 8 81Q20 93 27 111Q4 125 -27 112Q-24 96 -9 83Q-2 59 -15 51Q-49 19 -17 -25L-8 -41Z",
    "M-73 -4C-58 -14 -50 -56 -26 -52C-4 -48 -2 -70 18 -50Q36 -31 55 -36Q51 -22 71 -9Q56 5 58 20Q25 22 28 44Q6 40 -7 60Q-20 37 -39 40Q-33 21 -62 21Z",
    "M-107 -18Q-109 -32 -91 -48L-32 -90Q-18 -99 1 -93L73 -71Q85 -67 91 -51L105 13Q108 34 94 48L34 90Q26 96 10 93L-66 77Q-90 73 -93 60Z",
  ];
  if (kind === 1) {
    const rand = brushRandom(390);
    for (let i = 0; i < 17; i++) {
      c.save();
      c.rotate(i * Math.PI * 2 / 17);
      const reach = 89 + 45 * rand();
      const branch = `M34 0Q72 ${22 * rand() - 11} ${reach} 0M80 0l${reach - 81} ${11 + 10 * rand()}`;
      line(c, branch, ink, 5);
      line(c, branch, C.paper, 1.7);
      c.restore();
    }
  }
  const shape = new Path2D(shapes[kind]);
  fill(c, shape, mix(C.paper, ink, .16));
  c.save();
  c.clip(shape);
  bloom(c, -67, 45, 136, 76, ink, .36, 45);
  bloom(c, 41, -35, 77, 83, ink, .16, 83);
  if (kind === 0) {
    for (let j = 0; j < 18; j++) line(c, `M-18 ${-121 + 4.3 * j}h36`, ink, 2.36);
    for (let j = 0; j < 8; j++) dot(c, (j * 8 % 25) - 11, 99 + 11 * Math.sin(j), 3.5, ink);
  } else {
    const rand = brushRandom(93);
    for (let j = 0; j < 165; j++) {
      const x = rand() * 188 - 94, y = rand() * 176 - 88;
      line(c, `M${x} ${y}q${x * .2} 0 ${x * .3} ${y * .3}`, wash(ink, .34), 1.12);
    }
  }
  c.restore();
  line(c, shape, ink, 3.2);
  nucleus(c, 0, (kind === 0 ? 16 : 0) + 2 * Math.sin(t + kind), kind === 0 ? 21 : 29);
}

export function cellBooks(c: Pen, t: number, m: Moments, alpha: number) {
  const first = m("samebook", "眼睛里的", "In your eyes");
  const starts = [first, m("samebook", "骨头里的", "in your bones"), m("samebook", "皮肤里的", "in your skin")];
  const copies = m("samebook", "几乎都", "nearly all of them"), who = m("samebook", "那是谁", "So who");
  const up = ease(t, copies - .51, 1.08);
  faded(c, alpha, () => c.drawImage(ground(), 0, 0, 960, 540));
  for (const kind of [0, 1, 2] as const) {
    const x = 186 + 294 * kind, lit = ease(t, starts[kind]);
    faded(c, alpha, () => {
      c.save();
      c.translate(x, lerp(235, 127, up));
      const z = lerp(1.15, .76, up) + .03 * Math.sin(.97 * t + kind);
      c.scale(z, z);
      faded(c, .39 + .61 * lit, () => cell(c, kind, t));
      c.restore();
      const names = [tr("眼睛", "Eye"), tr("骨头", "Bone"), tr("皮肤", "Skin")];
      say(c, names[kind], x, lerp(417, 250, up), { size: 24, weight: 600, alpha: lit });
      const seen = ease(t, copies + .26 + .11 * kind), open = clamp((t - who - kind * .22) / 1.08);
      if (seen <= 0) return;
      book(c, x, 375, .41 * seen, open, () => {
        const mark = 3 + kind * 3;
        for (let i = 0; i < 12; i++) {
          line(c, `M-256 ${79 + 18 * i}q100 -9 ${i === 11 ? 106 : 201} 10`, i === mark ? inks[kind] : C.dead, i === mark ? 12 : 5);
        }
      }, () => {
        c.save();
        c.translate(157, 174);
        c.scale(.9, .9);
        cell(c, kind, 0);
        c.restore();
      });
    });
  }
}

/** The same book in a cell of the child: it falls open at bone and skin, or, with `heartward` 1, at the page for a heart. */
export function childBook(c: Pen, x: number, y: number, size: number, open: number, heartward: number) {
  book(c, x, y, size, open, () => {
    faded(c, 1 - heartward, () => { c.translate(-158, 178); cell(c, 1, 0); });
    faded(c, heartward, () => {
      for (let i = 0; i < 12; i++) line(c, `M-256 ${79 + 18 * i}q100 -9 ${i === 11 ? 106 : 201} 10`, i === 5 ? rust : C.dead, i === 5 ? 12 : 5);
    });
  }, () => {
    faded(c, 1 - heartward, () => { c.translate(157, 174); c.scale(.95, .95); cell(c, 2, 0); });
    faded(c, heartward, () => { c.translate(157, 168); c.scale(1.6, 1.6); heart(c); });
  });
}
