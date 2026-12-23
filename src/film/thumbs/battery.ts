// A reservoir in the chest, seen both from downstream and through a cut
// in the bank. The cut edge of the wall shows the living membrane.
import { bloom, brushRandom, dot, fill, grain, line, type Pen } from "../../sims/illustration";
import { C, lerp, mix, shelve, wash } from "../kit";
import { membrane } from "../membrane";
import { bead } from "../membrane-art";
import { dark, flame, night, soft, sun, words, type Tongue } from "../thumbnail-kit";

const turn = 2 * Math.PI;
const blue = mix(C.membrane, C.reporterA, .48), pale = mix(blue, C.water, .72);
const deep = mix(night, C.membrane, .35), orange = mix(flame, sun, .32);
const cream = mix(C.paper, sun, .25), rust = mix(C.proton, night, .56);

function tint(c: Pen, shape: Path2D, g: CanvasGradient, ...inks: string[]) {
  inks.forEach((ink, i) => g.addColorStop(i / (inks.length - 1), ink));
  c.fillStyle = g;
  c.fill(shape);
}

export function paint(c: Pen, lang: Tongue) {
  shelve("thumb-battery");
  dark(c, blue, 678, 203);
  c.save();
  c.lineJoin = c.lineCap = "round";
  figure(c);
  c.save();
  c.clip(body);
  // The cut follows the ribs and leaves both shoulders in view.
  const chest = new Path2D("M443 166H921Q971 262 883 565H473Q392 325 443 166Z");
  c.clip(chest);
  tint(c, chest, c.createLinearGradient(0, 165, 0, 204), wash(deep, 0), deep);
  reservoir(c);
  dam(c);
  river(c);
  membrane(c, { x0: 204, x1: 587, thick: 43, t: 1.5,
    along: y => ({ x: 557 + (y - 210) * .29 + 4 * Math.sin(y / 56 + 1.72), y, nx: -.96, ny: .28 }) });
  wheel(c);
  jet(c);
  grain(c, chest, .27);
  c.restore();
  soft(c, 10, () => line(c, "M441 189Q396 325 475 578M918 191Q963 292 880 565", wash(deep, .62), 15));
  c.restore();
  if (lang === "zh") words(c, 21, [["你身体里", 92], ["有座水坝", 92, 2, sun]]);
  else words(c, 25, [["THERE'S A", 74], ["DAM", 158, 0, sun], ["IN YOU", 106]]);
}

const skin = mix(C.proton, C.paper, .52), rose = mix(C.selfish, skin, .55);
const umber = mix(night, C.selfish, .43), hair = mix(night, C.selfish, .16);
const body = new Path2D(`M375 562C431 375 350 207 483 172Q608 145 625 113
  L642 26L734 -18C725 126 774 128 873 171C975 205 964 336 982 565Z`);

function figure(c: Pen) {
  soft(c, 29, () => {
    bloom(c, 557, 125, 115, 92, C.proton, .32, 8);
    bloom(c, 866, 161, 109, 126, blue, .6, 19);
  });
  tint(c, body, c.createLinearGradient(480, 134, 855, 234), skin, rose, umber, hair, deep);
  c.save();
  c.clip(body);
  tint(c, body, c.createLinearGradient(0, 206, 0, 540), wash(blue, 0), wash(deep, .58), night);
  soft(c, 11, () => {
    bloom(c, 633, 105, 90, 60, hair, .94, 45);
    bloom(c, 739, 151, 32, 108, rose, .59, 25);
    bloom(c, 856, 178, 68, 41, skin, .66, 16);
    bloom(c, 509, 175, 91, 39, cream, .59, 26);
    line(c, "M721 42Q721 92 678 170M834 173L719 195", skin, 15);
    line(c, body, wash(cream, .58), 10);
  });
  line(c, "M692 180Q765 146 845 171", wash(umber, .36), 2.7);
  line(c, "M701 174Q742 153 793 160", wash(skin, .42), 2.2);
  grain(c, body, .19);
  c.restore();
  line(c, body, mix(skin, pale, .44), 2.4);
  face(c);
}

// She looks down into the glow. Light from below picks out the chin and nose.
function face(c: Pen) {
  c.save();
  c.translate(551, 90);
  c.rotate(-.27);
  c.scale(.355, .355);
  c.translate(-565, -221);
  const face = new Path2D(`M657 -164C663 -20 624 34 656 87
    C665 108 621 157 573 199C554 216 566 238 601 237
    C624 237 620 262 606 279C590 297 587 308 616 315
    C597 321 599 340 618 348C645 361 624 375 624 402
    C620 450 660 469 705 454Q861 426 900 387Q923 363 973 235
    C1050 207 1080 76 1012 100L1037 -120Z`);
  tint(c, face, c.createLinearGradient(626, 293, 955, 137), cream, skin, rose, umber, hair);
  c.save();
  c.clip(face);
  soft(c, 17, () => {
    bloom(c, 660, 15, 143, 60, skin, .76, 8);
    bloom(c, 762, 91, 110, 55, umber, .77, 14);
    bloom(c, 759, 179, 86, 42, cream, .58, 32);
    bloom(c, 768, 233, 78, 59, C.selfish, .36, 25);
    bloom(c, 843, 334, 117, 64, umber, .68, 63);
    bloom(c, 619, 253, 67, 39, rose, .82, 17);
    bloom(c, 678, 374, 97, 24, umber, .43, 7);
    bloom(c, 688, 463, 204, 31, skin, .86, 3);
    bloom(c, 1008, 191, 54, 86, skin, .78, 81);
  });
  fill(c, "M577 219Q650 213 657 105Q671 212 577 219", wash(cream, .56));
  fill(c, "M599 235C623 229 637 204 656 219Q663 234 635 230Q622 229 599 235", umber);
  line(c, "M667 185Q695 193 674 221M977 141Q1020 80 1022 143Q1023 160 997 182L988 206", umber, 4);
  fill(c, "M589 295Q618 268 660 297L720 315L606 322", mix(rose, C.selfish, .7));
  fill(c, "M588 322L716 315Q609 397 588 322", rose);
  fill(c, "M594 307C623 320 630 303 656 309L721 315Q666 312 644 318Q609 327 594 307", hair);
  line(c, "M606 326Q622 340 641 334", cream, 4.7);
  fill(c, "M677 55Q748 0 853 55C781 36 764 44 693 71Q678 75 677 55", hair);
  fill(c, "M691 124Q733 76 797 113Q739 143 691 124", wash(skin, .57));
  line(c, "M698 141Q747 157 793 128", wash(cream, .54), 2.8);
  line(c, "M695 119Q730 75 797 105", umber, 3);
  fill(c, "M684 120Q740 146 817 105Q747 165 684 120", hair);
  const rand = brushRandom(96);
  for (let i = 0; i < 57; i++) {
    const k = rand(), x = 675 + 151 * k, y = 62 - 22 * Math.sin(k * 2.9) + (rand() - .5) * 19;
    line(c, `M${x} ${y}q13 -10 28 ${-12 + 16 * k}`, wash(hair, .43), 1.9);
  }
  for (let i = 0; i < 27; i++) {
    const k = .12 + .77 * rand(), x = 684 + k * (112 + k * 21), y = 124 + k * (52 - k * 67);
    line(c, `M${x} ${y}q11 12 ${9 + k * 25} ${13 - 21 * k}`, hair, 2.3);
  }
  c.restore();
  line(c, face, umber, 3);
  line(c, "M581 193Q555 212 575 228M628 418Q639 468 715 449L808 428", cream, 5.2);
  grain(c, face, .22);
  const locks = new Path2D("M789-220C690 75 963 -7 939 190L984 131Q1009 89 1044 117Q1050 208 982 268C1099 215 1176 249 1236 109V-177Z");
  tint(c, locks, c.createLinearGradient(989, 87, 1142, 197), hair, night, mix(blue, hair, .22));
  c.save();
  c.clip(locks);
  for (let i = 0; i < 95; i++) {
    const x = 1006 + rand() * 202;
    line(c, `M${x} -71Q${x + 48} 123 ${x - 46} 279`, wash(i % 6 ? rose : pale, .08 + rand() * .18), 1 + rand() * 2.4);
  }
  c.restore();
  for (let i = 0; i < 86; i++) {
    const d = 223 * rand(), x = 770 + d;
    line(c, `M${x} -152C${x - 23} 57 ${978 + d * .3} -21 ${942 + d * .32} ${163 - .29 * d}`, wash(i % 4 ? rose : cream, .05 + rand() * .24), .8 + rand() * 3);
  }
  c.restore();
}

function ion(c: Pen, x: number, y: number, r: number) {
  dot(c, x, y, r * 1.11, sun);
  dot(c, x, y, r * 1.04, cream);
  bead(c, x, y, r, mix(C.proton, flame, .64), "+");
}

// The exposed high side and the thin sheet of water seen from above.
function reservoir(c: Pen) {
  const lake = new Path2D("M390 201H907V319H584L672 563H390Z");
  tint(c, lake, c.createLinearGradient(0, 199, 0, 490), sun, orange, C.proton, rust, deep);
  const rand = brushRandom(431);
  c.save();
  c.clip(lake);
  soft(c, 12, () => line(c, "M528 194Q524 336 598 413", flame, 77));
  for (let i = 0; i < 48; i++) {
    const x = 416 + 225 * rand(), y = 195 + 320 * rand();
    bloom(c, x, y, 14 + 39 * rand(), 5 + 17 * rand(), i % 3 ? sun : flame, .21, i + 1);
  }
  for (let i = 0; i < 410; i++) {
    const x = 421 + rand() * 211, y = 215 + rand() * 257;
    dot(c, x, y, .6 + 5 * rand() ** 4, wash(i % 3 ? sun : cream, .1 + rand() * .65));
  }
  const surface = new Path2D("M391 189L907 190V279L547 228L391 216Z");
  tint(c, surface, c.createLinearGradient(0, 196, 0, 269), orange, sun, cream, orange);
  for (let i = 0; i < 269; i++) {
    const x = 423 + 460 * rand(), y = 196 + rand() * (x < 556 ? 21 : 68);
    line(c, `M${x} ${y}q13 -1 ${9 + rand() * 33} 0`, wash(i % 3 ? cream : rust, rand() * .61), 1.4);
  }
  tint(c, lake, c.createLinearGradient(0, 385, 0, 532), wash(deep, 0), wash(deep, .53), deep);
  c.restore();
  line(c, "M401 216L558 227", cream, 4);
  line(c, "M392 201H904", cream, 3.5);
  // The glow is deepest where the particles press against the gate.
  c.save();
  c.globalCompositeOperation = "screen";
  soft(c, 12, () => {
    bloom(c, 536, 330, 41, 79, flame, .64, 9);
    bloom(c, 523, 225, 61, 13, sun, .58, 73);
  });
  c.restore();
  for (const [x, y, r] of [[480, 264, 31], [531, 327, 34], [492, 395, 29]]) ion(c, x, y, r);
}

function river(c: Pen) {
  const rand = brushRandom(83);
  const pool = new Path2D("M628 453Q698 457 761 451L994 452V560H655Z");
  tint(c, pool, c.createLinearGradient(0, 448, 0, 545), pale, blue, deep, blue);
  c.save();
  c.clip(pool);
  for (let i = 0; i < 294; i++) {
    const y = 451 + rand() * 93, x = 630 + 316 * rand();
    line(c, `M${x} ${y}q16 ${6 * rand() - 3} ${10 + 42 * rand()} 0`, wash(i % 3 ? pale : night, .12 + rand() * .41), .6 + rand() * 3);
  }
  c.restore();
  line(c, "M628 453Q698 457 761 451H980", pale, 3.2);
}

function jet(c: Pen) {
  const rand = brushRandom(38);
  line(c, "M698 376Q769 390 800 476", blue, 37);
  soft(c, 13, () => {
    line(c, "M714 380Q760 384 801 478", pale, 39);
    bloom(c, 799, 477, 95, 22, pale, .86, 8);
  });
  for (let i = 0; i < 178; i++) {
    const d = rand() + rand() - 1;
    const path = new Path2D();
    path.moveTo(690 + 19 * d, 376 - 17 * d + 4 * rand());
    path.quadraticCurveTo(756 + d * 37, 388 - 22 * d, 797 + 61 * d, 480 + 14 * d);
    line(c, path, wash([pale, C.water, cream, blue][i % 4], .48 + .41 * rand()), .6 + 4.7 * rand() ** 3);
  }
  // The opening and the lip of the outlet are lost in the froth.
  for (let i = 0; i < 132; i++) {
    const d = rand() + rand() - 1;
    dot(c, 696 + 16 * d + 13 * rand(), 364 - 7 * d + 26 * rand(), .75 + 3 * rand() ** 2, wash(C.water, .28 + .6 * rand()));
  }
  for (let i = 0; i < 750; i++) {
    const k = rand() + rand() - 1, x = 803 + 127 * k, y = 482 + 9 * rand() - 65 * rand() ** 4;
    dot(c, x, y, .5 + 6 * rand() ** 3, wash(i % 3 ? C.paper : pale, .25 + rand() * .72));
  }
  ion(c, 753, 406, 21);
}

function tower(c: Pen, x: number, y: number, r: number) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  const shaft = new Path2D("M-16 16L-13 -39H13L16 16Z");
  tint(c, shaft, c.createLinearGradient(-16, 0, 16, 0), deep, blue, pale, C.paper);
  line(c, shaft, deep, 2.5);
  line(c, "M-8-33L-9 6M0-33V6M8-33L9 6", deep, 4.5);
  line(c, "M3-34V6M11-35L12 6", C.water, 2);
  const cap = new Path2D("M-13 -37L-20 -42L-21 -56L8 -55L22 -59L21 -43L13 -38Z");
  tint(c, cap, c.createLinearGradient(-16, 0, 16, 0), deep, blue, C.water);
  line(c, cap, deep, 2.2);
  line(c, "M-20-43L9-42L21-45M7-54L7-42M-14-51V-48M-7-51V-48M0-51V-48", night, 3.4);
  line(c, "M-21-56L8-55L22-59M-17 10H16", C.paper, 3);
  c.restore();
}

// A curved spillway flaring at its foot, cool in the shadow of the ridge.
function dam(c: Pen) {
  const crest = "M562 213Q734 321 934 182";
  const onCrest = (k: number) => [562 + k * (344 + 28 * k), 213 + k * (216 - 247 * k)];
  const wall = new Path2D(crest + "L836 468L622 512Z");
  tint(c, wall, c.createLinearGradient(587, 356, 927, 382), deep, blue, pale, C.paper, pale, deep);
  c.save();
  c.clip(wall);
  const rand = brushRandom(213);
  for (let i = 0; i < 38; i++) {
    const x = 548 + 373 * rand(), y = 200 + 241 * rand();
    bloom(c, x, y, 16 + 55 * rand(), 24 + 90 * rand(), i % 3 ? blue : cream, .16, 50 + i);
  }
  for (let i = 0; i <= 9; i++) {
    const k = i / 9, [x, y] = onCrest(k);
    const seam = (u: number) => `M${x + u} ${y}Q${lerp(566, 910, k) + u} 387 ${646 + 185 * k + u * .5} 510`;
    for (let n = 0; n < 32; n++) line(c, seam(44 * rand()), wash(n % 4 ? deep : C.paper, .03 + .052 * rand()), .4 + rand() * 2.2);
    line(c, seam(3), wash(C.paper, .48), 4.4);
    line(c, seam(-2), wash(night, .56), 1.5);
  }
  soft(c, 12, () => {
    bloom(c, 614, 339, 66, 154, deep, .58, 15);
    bloom(c, 781, 321, 75, 122, cream, .43, 16);
    bloom(c, 715, 458, 186, 58, deep, .7, 7);
    dot(c, 648, 378, 63, night);
  });
  const stains = new Path2D();
  for (let i = 0; i < 260; i++) {
    const x = 576 + 320 * rand(), y = 230 + 143 * rand() ** 2;
    const d = 18 + 55 * rand();
    stains.moveTo(x, y);
    stains.lineTo(x + (726 - x) * d / 461, y + d);
  }
  line(c, stains, wash(C.water, .18), .79);
  line(c, crest, night, 52);
  line(c, crest, blue, 43);
  line(c, crest, pale, 34);
  line(c, crest, deep, 30);
  c.restore();
  line(c, crest, deep, 19);
  line(c, crest, C.paper, 12);
  line(c, crest, C.machine, 6);
  for (let i = 0; i < 37; i++) {
    const [x, y] = onCrest(i / 36);
    line(c, `M${x} ${y - 2}v-6`, night, 1.6);
  }
  tower(c, 621, 233, .87);
  tower(c, 836, 228, .77);
  const cliff = new Path2D("M954 161L917 179L893 197L890 224L879 263L876 306L860 358L834 390L824 462L994 479Z");
  tint(c, cliff, c.createLinearGradient(866, 238, 944, 322), mix(blue, deep, .44), deep, night);
  c.save();
  c.clip(cliff);
  for (let i = 0; i < 100; i++) {
    const x = 835 + 119 * rand(), y = 200 + 247 * rand();
    line(c, `M${x} ${y}l${-13 * rand()} ${19 + rand() * 40}`, wash(pale, .18 * rand()), .7 + rand() * 2.5);
  }
  c.restore();
}

// Eight vanes, as many as the places a proton can ride round the film's ring.
function wheel(c: Pen) {
  c.save();
  c.translate(673, 359);
  c.scale(.65, .69);
  const rim = new Path2D();
  rim.arc(0, 0, 85, 0, turn);
  dot(c, -11, -4, 91, deep);
  tint(c, rim, c.createLinearGradient(-47, -72, 28, 84), C.water, C.machine, deep, pale);
  line(c, rim, night, 3.2);
  dot(c, 0, 0, 74, night);
  const blade = new Path2D("M8 6Q23-39 56-45Q70-28 71-5Q37-12 20 14Z");
  for (let i = 0; i < 8; i++) {
    c.rotate(turn / 8);
    const lit = .5 + .48 * Math.cos(turn * (i + 1) / 8 - 4.9);
    tint(c, blade, c.createLinearGradient(33, -32, 50, 2),
      C.paper, mix(blue, pale, lit), mix(C.machine, deep, .65), night);
    line(c, blade, night, 1.8);
    line(c, "M11 5Q24-37 56-43", cream, 3.8);
    line(c, "M25 0Q38-24 66-22", wash(C.paper, .6), 1.1);
  }
  dot(c, 0, 0, 24, night);
  dot(c, 0, 0, 20, blue);
  dot(c, 4, -3, 15, deep);
  dot(c, 5, -5, 12, pale);
  const rand = brushRandom(87);
  for (let i = 0; i < 95; i++) {
    const a = rand() * turn, r = 50 + 29 * rand(), path = new Path2D();
    path.arc(0, 0, r, a, a + .1 + rand() * .89);
    line(c, path, wash(i % 3 ? pale : sun, .16 + rand() * .3), .6 + rand() * 2);
  }
  c.restore();
}
