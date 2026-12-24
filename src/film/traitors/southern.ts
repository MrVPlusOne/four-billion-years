// The patrol passes once through the tissue. Only its first encounter stops it.
import { tr } from "../../i18n";
import { cellStamp } from "../../sims/cell-stamp";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell } from "../cells";
import { fission, lobes, oval, rim } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, camera, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { badge, crumbs, scout } from "./patrol-art";
import { titleCard } from "../replicators/origin";
import { reader } from "../shuffle/deck-art";
import { loss, twoFamilies } from "./southern-island";

const { sin, cos, PI } = Math;
const mint = mix(C.ok, C.reporterA, .49), rust = C.selfish;
const tide = mix(C.ink, C.membrane, .19), leaf = mix(mint, C.water, .54);

// Keep the shared cell section and its moving organelles under the stain.
// Trace the same furrow through both layers when the cell divides.
function stained(c: Pen, x: number, y: number, d: number, t: number, ink: string, split = 0) {
  animalCell(c, x, y, d, { t, divide: split });
  c.save();
  c.translate(x, y);
  c.scale(d / 100 * (1 + .007 * sin(t)), d / 100 * (1 - .009 * sin(t)));
  const { k, neck, gap } = fission(split);
  const cell = lobes(50 + 24 * k, 45 - 11 * k, neck, gap, (1 - k) * (3.2 + 1.1 * sin(t)), true);
  fill(c, cell, wash(ink, .39));
  c.save();
  c.clip(cell);
  // A loaded edge and a nearly dry one. Pigment follows the two poles.
  for (const side of [-1, 1]) {
    const u = side * (28 + k * 22);
    bloom(c, u, 29 - 8 * k, 42, 34, ink, .42, 52 + side);
    bloom(c, u - 8, -26 + 4 * k, 26, 21, C.paper, .18, 19 + side);
  }
  c.restore();
  rim(c, cell, ink, 2.4);
  c.restore();
}

const bank = () => cached("tissue", () => plate(W, H, c => {
  c.drawImage(ground("water"), 0, 0, W, H);
  const rand = brushRandom(431);
  bloom(c, 186, 280, 441, 206, C.paper, .76, 63);
  bloom(c, 826, 344, 367, 181, C.machine, .21, 21);
  // Collagen fibrils in the gap between banks of cells.
  for (let i = 0; i < 132; i++) {
    const y = 21 + rand() * 524, dy = 230 * rand() - 116;
    line(c, `M0 ${y}q270 ${dy} 572 ${dy * .6}T978 ${y + dy * .43}`, wash(i % 2 ? C.paper : mint, .05), 1.7 * rand() + .7);
  }
  for (const side of [-1, 1]) for (let i = -1; i < 7; i++) {
    const x = i * 172 + 79 * side, y = 270 + side * (247 + 29 * sin(x * .006)) - 24 * sin(x * .009);
    c.save();
    c.translate(x, y);
    c.rotate(.21 * sin(i * 7) + (i % 2) * PI);
    c.scale(1, .62);
    stained(c, 0, 0, 174 + 34 * rand(), i, leaf);
    c.restore();
  }
  grain(c, new Path2D("M0 0H960V540H0Z"), .14);
}));

function patrol(c: Pen, t: number, m: Moments) {
  const meet = m("southern", "别人身上的细胞", "When cells from another body");
  const open = 1 - ease(t, m("southern") + .15, meet - m("southern") + .22);
  camera(c, 480 + 141 * open, 270 - 38 * open, 1 + .53 * open, () => encounter(c, t, m, meet));
}

function encounter(c: Pen, t: number, m: Moments, meet: number) {
  const immune = m("southern", "免疫系统", "the immune system");
  const spot = m("southern", "认得出", "spots them");
  const clear = m("southern", "把它清掉", "clears them away");
  const rogue = m("southern", "袋獾身上的这一家", "This family");
  const past = m("southern", "躲过去了", "got past it");
  const coast = m("southern", "病传到的地方", "Where the disease");
  const age = t - m("southern");
  c.drawImage(bank(), 0, 0, W, H);
  const rand = brushRandom(257);
  for (let i = 0; i < 95; i++) {
    const x = rand() * W + 6 * sin(.67 * t + i), y = rand() * H + 5 * cos(.93 * t + i * 5);
    dot(c, x, y, .7 + 2.4 * rand(), wash(i % 3 ? C.machine : C.card, .27));
  }
  const approach = ease(t, immune, Math.max(.65, spot - immune));
  const die = ease(t, clear, .86), retreat = ease(t, clear + .1, .94);
  const pass = ease(t, past, coast - past + .35);
  const x = lerp(671 - 24 * cos(age * .87), 641, approach) - 196 * ease(t, rogue, past - rogue) - 415 * pass;
  const y = lerp(241 + 13 * sin(age * 1.14), 261, approach) - 128 * retreat + 53 * pass ** 2;
  const d = lerp(231, 179, retreat);
  scout(c, t, x, y, d);
  const label = { size: 27, weight: 650 };
  say(c, tr("免疫细胞", "Immune cell"), x, y + 163, {
    size: 32, weight: 670, alpha: during(t, meet, clear + .14),
  });

  const u = ease(t, meet, immune - meet);
  const a = lerp(-121, 339, u) - 19 * die, b = 261 + 18 * sin(PI * u) + 3 * cos(t);
  faded(c, 1 - ease(die, .3, .7), () => {
    const size = 212 * (1 - die * .81);
    stained(c, a, b, size, t, mix(C.membrane, C.dead, die));
    badge(c, a + .49 * size, b, 1.11 * (1 - die), true, PI / 2);
  });
  say(c, tr("外来细胞", "Foreign cell"), 339, 400, { ...label, alpha: during(t, lerp(meet, immune, .74), clear + .14) });
  faded(c, during(t, spot, clear + .23, .24), () => {
    line(c, oval(484, 261, 51, 55), C.paper, 7);
    line(c, oval(484, 261, 51, 55), C.inkSoft, 3);
  });
  crumbs(c, a, b, 207, ease(t, clear + .17, 1.06));
  const slide = ease(t, rogue, Math.min(.86, (coast - rogue) * .32));
  faded(c, ease(t, rogue, .48), () => {
    const cx = lerp(338, 458, slide);
    const cy = 337 + 4 * sin(t);
    stained(c, cx, cy, 192 + 5 * cos(t * 3.5), t, rust);
    faded(c, .61, () => badge(c, cx, cy - 88, .4, false));
    say(c, tr("袋獾的癌细胞", "Devil cancer cell"), cx, 461, {
      ...label, color: mix(rust, C.ink, .27), alpha: ease(t, rogue + .1, .41),
    });
  });
}

const portraitX = 174, portraitY = 228;
const tissue = (() => {
  const rand = brushRandom(4291), patch = [];
  for (let row = -25; row <= 35; row++) for (let col = -16; col <= 16; col++) {
    if (!row && !col) continue;
    const x = (col + (row % 2) * .5) * 11.4, y = row * 9.86;
    // The rows bend together, much like the edge of the tissue we came through.
    const u = x + 2.5 * sin(y / 34) + 1.2 * (rand() - .5);
    const v = y + 3.8 * sin(x / 44) + 1.2 * (rand() - .5);
    patch.push({ x: u, y: v, angle: rand() * PI * 2, size: 10.1 + rand() * 1.5 });
  }
  return patch;
})();

const closeCell = () => cached("working cell", () => plate(180, 180, c => stained(c, 90, 90, 174, 2, mint)));
const farCell = () => cached("distant cell", () => cellStamp(mix(mint, C.water, .62)));

// The same point in the mosaic stays in view from microscope to portrait.
function neighbours(c: Pen, scale: number, beat: number, turn: number) {
  const fine = ease(scale, 2.8, 3);
  for (const { x, y, angle, size } of tissue) {
    if (Math.abs(x) > 770 / scale + 8 || Math.abs(y) > 390 / scale + 9) continue;
    const r = Math.hypot(x, y), push = r < 15 ? 1 + .14 * turn : 1;
    const d = size * (.91 + .11 * beat) * lerp(.91 + .06 * sin(angle * 13), 1, fine);
    c.save();
    c.translate(x * push, y * push);
    c.rotate(angle);
    const light = .81 + .12 * cos((x + y) / 37) - .07 * sin(x / 19);
    c.globalAlpha *= (.67 + .32 * beat) * (.83 + .16 * sin(3 * angle)) * lerp(light, 1, fine);
    if (fine < 1) c.drawImage(farCell(), -d / 2, -d / 2, d, d);
    faded(c, fine, () => c.drawImage(closeCell(), -d / 2, -d / 2, d, d));
    c.restore();
  }
}

function human(c: Pen, t: number, m: Moments) {
  const part = m("obey", "本来是身体的一部分", "part of a body");
  const work = m("obey", "老老实实地干活", "quietly doing its job");
  const turn = m("obey", "翻过脸来", "turn around");
  const you = m("obey", "你身上", "You have");
  const many = m("obey", "三十万亿个细胞", "thirty trillion cells");
  const ask = m("obey", "它们凭什么", "What keeps them");
  const title = m("title");
  const wide = ease(t, you, Math.max(1.75, ask - you - .17)), red = ease(t, turn, .78);
  const scale = through(t, [part, 27], [work + .25, 13.6]) * (1.13 / 13.6) ** wide;
  const x = lerp(480, 238, wide), y = lerp(264, 277, wide);
  const beat = .5 + .5 * sin(3.92 * (t - work));
  c.drawImage(ground(), 0, 0, W, H);
  cellPortrait(c, t, x, y, scale, beat, red, wide);
  const show = ease(t, Math.max(many, lerp(you, ask, .61)), .63) * (1 - ease(t, title - .45, .45));
  say(c, tr("30 万亿", "30 trillion"), 685, 226, { size: 68, weight: 690, color: mix(mint, C.ink, .58), halo: false, alpha: show });
  say(c, tr("个细胞", "cells"), 685, 300, { size: 36, weight: 560, halo: false, alpha: show });
}

// x and y anchor the one red cell in the portrait from episode eight.
// Use the reader's clip for the entire silhouette. Keep its second pass
// (the unpatterned face) faint so the cells show through to the nose.
export function cellPortrait(c: Pen, t: number, x: number, y: number, scale: number,
  beat = .5 + .5 * sin(3.92 * t), red = 0, wide = 1) {
  const alpha = c.globalAlpha;
  reader(c, x - (portraitX - 170) * scale, y - portraitY * scale, scale, .02, () => {
    c.globalAlpha = alpha;
    c.translate(portraitX, portraitY);
    c.fillStyle = wash(tide, .75 - .59 * wide);
    c.fillRect(-190, -256, 380, 600);
    faded(c, 1 - .4 * wide, () => neighbours(c, scale, beat, red));
    const size = 11.2 + beat + red * (1.86 + cos(t * 7) - beat + 2 * wide);
    stained(c, 0, 0, size, t, mix(mint, rust, red));
    faded(c, wide * red, () => line(c, oval(0, 0, size * .56), C.paper, .94));
  });
}

// Two banks of resting cells give way to the growing pair. Keep the foot
// of the plate in shade, where the lettering will be.
const sides = [
  [-502, -185, 224], [-284, -220, 209], [-55, -243, 193], [164, -215, 218], [425, -223, 276],
  [-489, 34, 227], [-268, 4, 214], [272, -8, 224], [504, 47, 222],
  [-390, 223, 202], [-196, 185, 164], [-16, 202, 174], [181, 203, 176], [390, 223, 220],
  [-506, 400, 211], [-280, 399, 203], [265, 388, 209], [472, 441, 205],
];

function card(c: Pen, t: number, m: Moments) {
  const at = m("title"), to = m("siblings");
  const age = t - at, split = ease(age, .86, 3.03);
  c.drawImage(ground("night"), 0, 0, W, H);
  c.save();
  c.translate(480, 177);
  c.rotate(-.18);
  const push = 1 + .08 * ease(t, at, to - at);
  c.scale(push, push);
  sides.forEach(([x, y, d], i) => {
    const shift = Math.abs(y) < 60 ? (Math.abs(x) < 320 ? 61 : 48) : 0;
    const size = d * (1 + .033 * sin(age * 2.9) - shift * split * .0017);
    const shade = .57 - .43 * ease(y - .18 * x, 47, 185);
    faded(c, shade, () => {
      c.translate(x + Math.sign(x) * shift * split, y);
      c.rotate(i * 2.4);
      c.drawImage(closeCell(), -size / 2, -size / 2, size, size);
    });
  });
  stained(c, 0, 0, 292, age, rust, split);
  c.restore();
  titleCard(c, t, at, to, tr("四十亿年 · 第 12 集", "Four Billion Years · Episode 12"), tr("身体里的叛徒", "Traitors Within"));
}

export function paint(c: Pen, t: number, m: Moments) {
  const ridge = m("southern", "病传到的地方", "Where the disease has spread") + .22;
  const year = m("southern", "二〇一四年", "twenty fourteen");
  const map = Math.max(year, m("southern", "只剩下大约两只", "about eight out of ten") + 2.25);
  const shots: [number, () => void][] = [
    [m("southern"), () => patrol(c, t, m)],
    [ridge, () => loss(c, t, m)],
    [map, () => twoFamilies(c, t, m)],
    [m("obey"), () => human(c, t, m)],
    [m("title"), () => card(c, t, m)],
  ];
  for (let i = shots.length - 1; i >= 0; i--) {
    const [at, scene] = shots[i];
    if (t < at) continue;
    const blend = i ? ease(t, at, .55) : 1;
    if (blend < 1) shots[i - 1][1]();
    faded(c, blend, scene);
    return;
  }
}
