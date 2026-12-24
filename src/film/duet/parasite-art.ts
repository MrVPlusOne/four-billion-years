// Ray's study. The botanical plate pinned beside the monitor returns at the end.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { blade } from "../battery/leaf-art";
import { C, cached, ground, mix, wash } from "../kit";
import { mistletoe } from "./parasite-mistletoe";

const ochre = mix(C.energy, C.proton, .49), walnut = mix(ochre, C.ink, .66);
const warm = mix(C.paper, ochre, .17), putty = mix(C.paper, C.dead, .36);
const pewter = mix(C.dead, C.machine, .51), steel = mix(C.machine, C.ink, .43);
const spruce = mix(C.ok, C.ink, .56), glass = mix(C.ink, C.reporterA, .16);
const ink = C.inkSoft;

function box(c: Pen, x: number, y: number, w: number, h: number, r: number, color: string, rim = ink) {
  const d = new Path2D();
  d.roundRect(x, y, w, h, r);
  fill(c, d, color);
  line(c, d, rim, 1.45);
  return d;
}

function landscape(c: Pen) {
  c.drawImage(ground("water"), 0, 0, 960, 540);
  bloom(c, 80, 18, 276, 88, C.machine, .46, 22);
  bloom(c, 130, 141, 126, 107, C.paper, .81, 12);
  const random = brushRandom(351);
  for (let i = 0; i < 4; i++) {
    const d = new Path2D();
    const color = mix(C.paper, mix(C.machine, spruce, i / 4), .23 + i * .18);
    for (let x = -5; x < 337; x += 3) {
      const y = 187 + i * 32 + 29 * Math.sin(x / 71 + i * 2.4) + random() * 6;
      d.lineTo(x, y);
      if (i > 1 && random() < .31) bloom(c, x, y, 21, 10 + random() * 11, color, .97, x + 22);
    }
    d.lineTo(340, 340); d.lineTo(-10, 340);
    fill(c, d, color);
    for (let n = 0; n < 14; n++) bloom(c, random() * 300, 220 + i * 32 + random() * 28, 65, 11, C.paper, .22, 11 + n);
  }
  fill(c, "M0 0H340V340H0Z", wash(C.membrane, .07));
  for (let i = 0; i < 110; i++) {
    const x = random() * 310, y = random() * 295, r = .4 + random() * 1.58;
    dot(c, x, y, r, wash(steel, .24));
    dot(c, x - r * .2, y + r * .2, r * .72, wash(C.card, .58));
  }
  const wall = new Path2D("M295 0H960V340H295Z");
  fill(c, wall, warm);
  bloom(c, 910, 193, 340, 348, ochre, .18, 32);
  bloom(c, 425, 30, 134, 243, C.card, .56, 33);
  grain(c, wall, .5);
  fill(c, "M288 0H314V308H327V330H0V296H288Z", putty);
  fill(c, "M310 0H323V310H310ZM0 321H327V332H0Z", walnut);
  line(c, "M288 0V296H0M293 0V301H0M310 0V310H0", walnut);
  line(c, "M305 0V306H0", C.paper, 4);
  // A second, narrower print just behind the first one.
  c.save(); c.translate(684, 13); c.rotate(-.094);
  box(c, 0, 0, 160, 199, 0, C.paper, C.dead);
  for (const [x, y, length, a] of [[33, 152, 146, -1.39], [34, 152, 127, -.71], [32, 152, 93, -.32]]) {
    blade(c, x, y, length, a, .72);
  }
  c.restore();
  c.save(); c.translate(787, 21); c.rotate(.048);
  box(c, 0, 0, 196, 195, 0, C.paper, C.dead);
  c.beginPath(); c.rect(10, 10, 175, 164); c.clip();
  c.translate(-43, 12); c.scale(.289, .289); mistletoe(c, 0);
  c.restore();
  for (const [x, y] of [[760, 13], [869, 33]]) {
    dot(c, x, y, 4, walnut); dot(c, x - 1, y - 1, 2.1, ochre);
  }
}

function table(c: Pen) {
  const random = brushRandom(673);
  const top = new Path2D("M0 331H960V540H0Z");
  fill(c, top, mix(ochre, C.paper, .59));
  bloom(c, 37, 418, 244, 126, C.paper, .49, 23);
  bloom(c, 865, 488, 348, 136, walnut, .31, 29);
  for (let i = 0; i < 141; i++) {
    const x = random() * 1040 - 110, y = 335 + random() * 205;
    line(c, `M${x} ${y}q44 ${7 * random() - 2} ${170 * random()} 0`, wash(walnut, .17), .5 + random() * .76);
  }
  line(c, "M0 331H960M0 388H960M0 515H960", wash(walnut, .65));
  grain(c, top, .51);
  // Thick field guides.
  for (const [x, y, w, h, color] of [
    [756, 310, 234, 47, spruce], [784, 269, 195, 39, walnut], [811, 245, 190, 24, C.machine],
  ] as const) {
    box(c, x, y, w, h, 4, color);
    box(c, x + 8, y + 5, w, h - 10, 3, putty, walnut);
    for (let i = 9; i < h - 4; i += 3) line(c, `M${x + 10} ${y + i}h${w}`, wash(walnut, random() * .45), .83);
  }
  // Two 3½-inch diskettes.
  for (const [x, y, a, color] of [[74, 380, -.2, steel], [113, 389, .14, ink]] as const) {
    c.save(); c.translate(x, y); c.scale(1, .59); c.rotate(a);
    box(c, 0, 0, 102, 108, 4, color);
    box(c, 13, 41, 76, 64, 2, C.paper);
    fill(c, "M14 91H88V104H14Z", ochre);
    line(c, "M19 56H83M19 67H83M19 78H83", pewter, .94);
    box(c, 23, 1, 55, 33, 2, C.dead);
    box(c, 59, 4, 12, 27, 1, ink);
    box(c, 4, 94, 6, 8, 1, C.dead);
    c.restore();
  }
  for (const p of ["M406 322C200 371 198 334 241 332C296 330 155 450 311 452",
    "M719 327C887 332 718 383 844 411"]) {
    line(c, p, ink, 6); line(c, p, C.dead, 3);
  }
  const mouse = new Path2D("M811 429Q813 398 853 411Q872 415 887 462Q889 480 849 478Q809 477 811 429Z");
  fill(c, mouse, C.dead); line(c, mouse, ink, 2);
  fill(c, "M812 429Q814 400 853 412Q873 421 878 457Q872 474 825 463Q811 462 812 429", putty);
  line(c, "M814 441Q840 446 871 435M838 411L845 441", ink);
}

function keyboard(c: Pen) {
  fill(c, "M267 428H722L780 506V520H213V506Z", pewter);
  line(c, "M267 428H722L780 506V520H213V506Z", ink, 2);
  fill(c, "M267 428H722L780 506H213Z", putty);
  line(c, "M267 428H722L780 506H213Z", ink);
  for (let j = 0; j < 6; j++) {
    const y = 433 + j * 11.5, dx = 19.6 + j * .64;
    for (let i = 0; i < 22; i++) {
      if (i === 14 || (j === 0 && [1, 6, 11, 18].includes(i))) continue;
      if (j === 5 && i > 3 && i <= 9) continue;
      const x = 497 + (i - 11) * dx + (i > 13 ? 4 : 0);
      const w = j === 5 && i === 3 ? dx * 7 - 2 : dx - 2;
      box(c, x, y, w, 10, 1.5, C.dead);
      box(c, x + 1, y - 1.8, w - 2, 8, 1.3, !j || !i || i === 13 || i === 17 ? pewter : C.paper);
      if (w < 26) line(c, `M${x + 4} ${y + 1}h3`, steel, 1);
    }
  }
}

function computer(c: Pen) {
  fill(c, "M299 296H690L750 346H255Z", putty);
  line(c, "M299 296H690L750 346H255Z", ink, 2);
  box(c, 267, 398, 469, 23, 3, steel);
  const pc = box(c, 254, 343, 497, 72, 4, mix(putty, C.dead, .18));
  for (let x = 273; x < 490; x += 6) line(c, `M${x} 360v37`, steel, 2.4);
  box(c, 556, 351, 174, 39, 2, C.dead);
  box(c, 571, 363, 116, 6, 1, C.ink);
  box(c, 688, 374, 27, 9, 1, putty);
  box(c, 512, 366, 23, 23, 3, C.inkSoft);
  fill(c, "M516 368H531V381L516 385Z", C.selfish);
  grain(c, pc, .3);
  box(c, 394, 281, 223, 56, 6, pewter);
  box(c, 355, 324, 302, 15, 7, C.dead);
  // Tube, tilt stand and a recessed lip around the curved glass.
  fill(c, "M302 50L353 19Q361 14 376 14H620Q637 13 649 20L693 50Z", putty);
  line(c, "M302 50L353 19Q361 14 376 14H620Q637 13 649 20L693 50", ink, 1.9);
  for (let y = 19; y < 30; y += 3) line(c, `M${379 - y} ${y}H${614 + y}`, wash(steel, .66), 1.21);
  const body = box(c, 300, 42, 397, 272, 15, putty);
  c.save(); c.clip(body);
  bloom(c, 641, 245, 135, 233, pewter, .61, 16);
  bloom(c, 356, 62, 180, 200, C.card, .7, 23);
  grain(c, body, .35);
  c.restore();
  box(c, 322, 60, 353, 218, 22, steel);
  fill(c, "M327 265L353 233L638 226L671 265Q668 277 652 277H346Q332 277 327 265Z", C.dead);
  line(c, "M324 257Q325 276 342 278H653Q674 277 675 256", C.paper, 2.5);
  const face = new Path2D("M350 79C369 67 629 67 646 78C662 88 662 248 646 258C621 269 371 268 350 258C334 250 334 91 350 79Z");
  fill(c, face, glass);
  c.save(); c.clip(face);
  bloom(c, 460, 100, 235, 160, C.reporterA, .21, 74);
  fill(c, "M355 100Q353 78 390 78L455 77L413 249L344 248Z", wash(C.water, .08));
  line(c, "M348 148Q347 92 359 87Q390 78 446 79", wash(C.card, .41), 2);
  grain(c, face, .38);
  c.restore(); line(c, face, C.ink, 3.6);
  for (const x of [582, 619]) {
    box(c, x, 288, 26, 11, 4, putty);
    for (let i = 3; i < 24; i += 3) line(c, `M${x + i} 290v7`, steel, .78);
  }
  box(c, 653, 284, 22, 18, 2, C.dead);
  box(c, 324, 288, 36, 11, 1, steel);
  line(c, "M328 291H346M328 295H338", C.paper);
}

// The curling tips of a fern in front of the sill.
function fern(c: Pen) {
  const r = brushRandom(113);
  for (const [x, y, length, angle, side] of [[-4, 397, 160, -1.34, 1], [-16, 423, 185, -.98, 1], [-40, 428, 199, -.46, 1]]) {
    c.save(); c.translate(x, y); c.rotate(angle); c.scale(length / 180, side);
    for (let i = 1; i < 18; i++) {
      for (const sign of [-1, 1]) {
        const u = .047 * i, mark = 180 * u, bend = 41 * u * u;
        const span = 8 + 29 * Math.sin(Math.PI * Math.pow(u, .72));
        c.save(); c.translate(mark, bend); c.rotate(Math.atan(.48 * u) + sign * (.6 + .66 * (1 - u)));
        const n = span + 6 * r(), h = n * .168;
        const d = new Path2D(`M-1 0Q${n * .33} ${-2 * h} ${n} ${h}Q${n * .59} ${h * .55} -1 0`);
        fill(c, d, mix(spruce, C.energy, .1 + .33 * r())); line(c, d, spruce, .62);
        c.restore();
      }
    }
    line(c, "M0 0Q90 0 170 38", spruce, 2.3);
    line(c, "M0 0Q90 0 170 38", wash(C.energy, .6), .87);
    c.restore();
  }
}

export function study(c: Pen, t: number) {
  c.drawImage(cached("study", () => plate(960, 540, p => {
    landscape(p); table(p); computer(p); keyboard(p); fern(p);
  })), 0, 0, 960, 540);
  c.save();
  c.beginPath(); c.rect(0, 0, 288, 296); c.clip();
  const r = brushRandom(578);
  for (let i = 0; i < 103; i++) {
    const y = (r() * 325 + (131 + 106 * r()) * t) % 325, x = r() * 330 - .133 * y;
    line(c, `M${x} ${y}l2 -15`, wash(C.card, .32 + .44 * r()), .57 + r() * .67);
  }
  c.restore();
  dot(c, 656, 401, 3, C.ok);
  dot(c, 557, 294, 3, mix(C.ok, C.energy, .37));
}
