// A moment in the proposed merger, while the guest can still swim.
import { bloom, brushRandom, dot, fill, grain, line, type Pen } from "../../sims/illustration";
import { lobes, oval } from "../cells-art";
import { shelve, wash } from "../kit";
import { dark, night, shadow, soft, sun, view, words, type Tongue } from "../thumbnail-kit";

const abyss = "#03192c", teal = "#075779", jade = "#14c3bb", mint = "#a9ffeb";
const amber = "#ff8d13", rust = "#942e0d", lemon = "#ffeb63", light = "#ffffd4";

export function paint(c: Pen, lang: Tongue) {
  shelve("thumb-swallowed");
  dark(c, teal, 670, 202);
  c.save();
  c.lineCap = c.lineJoin = "round";
  if (view.tall) c.transform(1.15, 0, 0, 1.15, -64, -21);
  else c.translate(35, 10);
  water(c);
  farSide(c);
  swimmer(c);
  embrace(c);
  c.restore();
  shadow(c, 224, 494, .68);
  c.save();
  c.translate(view.tall ? 46 : 135, 0);
  if (lang === "zh") {
    const s = view.tall ? 126 : 106;
    c.translate(0, -29);
    c.scale(1, 1.106);
    words(c, 0, [["吞下去", s], ["没消化", s, 0, sun]]);
  } else {
    c.save();
    c.translate(0, -116);
    c.scale(.7, 1.04);
    words(c, 0, [["SWALLOWED", 72]]);
    c.restore();
    c.save();
    c.translate(0, -3);
    c.scale(.99, 1);
    words(c, 0, [["NOT", 133, 0, sun]]);
    c.restore();
    c.translate(0, 107);
    c.scale(.76, .98);
    words(c, 0, [["DIGESTED", 93]]);
  }
  c.restore();
}

function tint(c: Pen, p: Path2D, g: CanvasGradient, ...inks: string[]) {
  inks.forEach((ink, i) => g.addColorStop(i / (inks.length - 1), ink));
  c.fillStyle = g;
  c.fill(p);
}

function water(c: Pen) {
  const rand = brushRandom(33);
  const sea = new Path2D("M-120 -190H1100V730H-120Z");
  tint(c, sea, c.createRadialGradient(580, 69, 0, 609, 155, 537),
    "#116b58", "#05372e", wash("#051f25", .88), wash(night, 0));
  for (let i = 0; i < 95; i++) {
    const x = 900 * rand(), y = 700 * rand() - 80;
    bloom(c, x, y, 30 + 101 * rand(), 17 + 86 * rand(), i % 4 ? abyss : jade, .055, 8 + i);
  }
  // Silt catches light in a plane just behind the swimmer.
  for (let i = 0; i < 126; i++) {
    const x = 162 + 787 * rand(), y = 668 * rand() - 92;
    const r = 1.2 + 8 * rand() ** 3;
    bloom(c, x, y, r, r, i % 3 ? jade : mint, .038 + rand() * .1, 68 + i);
    dot(c, x - .3 * r, y - .2 * r, .36 * r, wash(mint, .15 * rand()));
  }
  // More branches disappear into deep water behind the cell.
  const lower = new Path2D(`M488 553C344 374 264 562 134 462C65 409 -8 469 -62 391
    M292 489C213 466 209 410 150 364M260 509C200 500 118 611 33 606`);
  soft(c, 13, () => {
    line(c, lower, wash(teal, .66), 42);
    line(c, lower, wash(jade, .78), 19);
  });
  soft(c, 4, () => line(c, lower, wash(mint, .24), 6));
  grain(c, sea, .15);
  for (let i = 0; i < 630; i++) {
    const r = rand() ** 6;
    dot(c, 160 + rand() * 830, rand() * 705 - 92, .48 + 3.4 * r, wash(mint, (.11 + rand() * .31) * (1 - .76 * r)));
  }
}

// The envelope doubles back at each fork. Leave a pale cut between two ink lines.
function membrane(c: Pen, p: Path2D, lit: string, seed: number) {
  const rand = brushRandom(seed);
  c.save();
  c.clip(p);
  for (let i = 0; i < 165; i++) {
    const x = 350 + rand() * 680, y = 730 * rand() - 64;
    const r = 5 + 43 * rand() ** 2;
    bloom(c, x, y, r, r * .7, i % 3 ? abyss : mint, .115, seed + i);
  }
  for (let i = 0; i < 2150; i++) {
    const x = 350 + rand() * 648, y = 725 * rand() - 89, r = .45 + rand() ** 7 * 5.4;
    dot(c, x, y, r, wash(i % 3 ? abyss : mint, .13 + rand() * .37));
    if (r > 3.3) {
      line(c, oval(x, y, r * .73), wash(mint, .4), .84);
      dot(c, x - r * .22, y - r * .31, .27 * r, wash(mint, .55));
    }
  }
  soft(c, 9, () => line(c, p, wash(abyss, .64), 39));
  line(c, p, wash(jade, .22), 29);
  line(c, p, wash(abyss, .87), 16);
  line(c, p, wash(jade, .72), 11);
  line(c, p, wash(mint, .66), 5.7);
  soft(c, 8, () => line(c, lit, lemon, 27));
  grain(c, p, .35);
  c.restore();
  line(c, p, abyss, 2.2);
  soft(c, 10, () => line(c, lit, wash(amber, .54), 17));
  const reflected = c.createRadialGradient(657, 220, 100, 651, 211, 216);
  reflected.addColorStop(0, light);
  reflected.addColorStop(.62, wash(light, .91));
  reflected.addColorStop(1, wash(light, 0));
  c.strokeStyle = reflected;
  c.lineWidth = 3.6;
  c.stroke(p);
}

function farSide(c: Pen) {
  const edge = "C824 144 753 82 704 62C679 52 642 66 632 39";
  const fork = view.tall
    ? "C825 21 830 0 840 -16C849 -31 866 -24 859 -5C843 38 834 65 863 124"
    : "C849 -2 909 13 958 -46C973 -65 994 -51 977 -28C911 54 813 33 863 124";
  const arm = new Path2D(`M487 708C517 562 510 426 621 353Q731 281 769 215
    ${edge}C623 15 656 19 685 24C750 35 761 81 807 38
    ${fork}
    C901 215 867 233 926 230C984 227 966 166 1047 142V704Z`);
  tint(c, arm, c.createLinearGradient(718, 37, 883, 334), teal, jade, teal, abyss);
  c.save();
  c.clip(arm);
  soft(c, 13, () => {
    line(c, "M763 72C848 126 778 191 888 224", wash(abyss, .71), 51);
    line(c, "M795 39Q824 135 887 177", mint, 27);
  });
  c.restore();
  membrane(c, arm, "M769 215" + edge, 20);
  fill(c, arm, wash(abyss, .38));
}

function swimmer(c: Pen) {
  // The free pole carries a tuft of streaming flagella.
  c.save();
  if (view.tall) c.transform(1, 0, 0, 1.09, 0, -143 * .09);
  const plume = new Path2D(`M553 144C493 18 451 151 348 64S231 131 119 5
    M554 142C511 6 424 134 341 23S201 106 88 -24
    M551 143C480 57 431 160 341 79S204 164 71 39
    M552 138C527 37 459 130 362 37S245 117 99 -32`);
  const fade = c.createLinearGradient(145, 0, 518, 0);
  fade.addColorStop(0, wash(amber, 0));
  fade.addColorStop(.6, sun);
  fade.addColorStop(1, light);
  soft(c, 4, () => {
    c.strokeStyle = fade;
    c.lineWidth = 6;
    c.stroke(plume);
  });
  c.strokeStyle = fade;
  c.lineWidth = 4.6;
  c.stroke(plume);
  c.restore();
  c.save();
  c.translate(650, 223);
  c.rotate(.74);
  c.scale(1.11, 1.045);
  const rod = lobes(195, 90, 0, 0, 15);
  soft(c, 31, () => fill(c, rod, amber));
  soft(c, 12, () => line(c, rod, lemon, 19));
  const rand = brushRandom(729);
  // Shorter fimbriae on both flanks trail in the same current.
  for (let i = 0; i < 114; i++) {
    const a = 2 * Math.PI * rand(), u = Math.cos(a), v = Math.sin(a);
    const x = 90 * u + Math.min(105, Math.max(-105, 283 * u));
    const y = 89 * v - 6 + .00064 * x * x;
    const d = 9 + 21 * rand(), hair = new Path2D();
    hair.moveTo(x * .77, y * .76);
    hair.bezierCurveTo(x + 9 * u, y + 14 * v, x - rand() * 11, y + v * d, x - 18 * rand() + 6 * u, y + d * v);
    line(c, hair, wash(lemon, .4 + .57 * rand()), .75 + 1.42 * rand());
  }
  tint(c, rod, c.createLinearGradient(-21, -88, 4, 88),
    rust, amber, lemon, "#ffdc38", amber, "#eb540b", "#aa3511");
  c.save();
  c.clip(rod);
  tint(c, rod, c.createRadialGradient(-103, -19, 24, -87, 1, 207),
    light, wash(lemon, .78), wash(amber, .1), wash(rust, .59));
  for (let i = 0; i < 86; i++) {
    const x = rand() * 360 - 180, y = rand() * 170 - 85;
    const r = 8 + rand() * 29;
    bloom(c, x, y, r, r * .69, i % 3 ? light : amber, rand() * .15, i + 1);
  }
  // Fine engraved strokes run the length of the two flanks.
  for (let i = 0; i < 88; i++) {
    const x = rand() * 266 - 155, y = (i % 5 ? 1 : -1) * (41 + rand() * 41);
    const d = 12 + rand() ** 2 * 48, k = .00065;
    const path = new Path2D();
    path.moveTo(x, y + k * x * x);
    path.quadraticCurveTo(x + d * .5, y + k * x * (x + d), x + d, y + k * (x + d) ** 2);
    line(c, path, wash(i % 3 ? rust : lemon, rand() * .36), .35 + rand() * 1.15);
  }
  for (let i = 0; i < 1240; i++) {
    const x = rand() * 395 - 198, y = rand() * 186 - 85, r = .28 + 3.3 * rand() ** 5;
    dot(c, x, y, r, wash(i % 3 ? rust : light, .1 + rand() * .53));
    if (r > 2.2) {
      dot(c, x, y - r * .26, r * .72, wash(amber, .66));
      dot(c, x, y - r * .56, r * .33, wash(light, .76));
    }
  }
  soft(c, 11, () => line(c, rod, wash(rust, .41), 62));
  line(c, rod, wash(rust, .71), 32);
  line(c, rod, lemon, 26);
  line(c, rod, amber, 19);
  line(c, rod, light, 11);
  // Where the light shines through the cell wall, lose a little of the ink.
  soft(c, 9, () => {
    line(c, "M-199 19C-194 -82 -90 -86 14 -82", wash(light, .76), 54);
    line(c, "M-148 94Q-82 71 17 77", wash(amber, .76), 34);
  });
  fill(c, "M-155 -26C-102 -82 -65 -59 10 -61C-48 -56 -116 -39 -136 -18L-133 -27Z", wash(light, .57));
  fill(c, "M-157 -31C-139 -58 -85 -63 -53 -61Q-114 -53 -157 -31M-168 -17Q-167 -27 -146 -36Q-163 -22 -168 -17", light);
  chromosome(c);
  grain(c, rod, .29);
  c.restore();
  line(c, rod, lemon, 3);
  c.restore();
}

function embrace(c: Pen) {
  const left = `C588 334 620 366 647 351C659 344 638 310 614 296
    C599 287 576 266 586 248C599 225 628 259 650 277C684 305 732 341 763 333`;
  const right = `C797 324 790 301 767 288C738 272 716 261 702 231
    C694 213 711 199 734 217C792 261 836 227 869 300`;
  const rim = "C530 217 541 253 560 286" + left + right;
  const bank = `M354 706C342 514 421 423 513 407C568 398 554 377 524 354
    C477 318 457 297 468 263C473 248 490 249 493 269C496 290 513 302 518 292
    C526 276 467 205 507 163C531 138 541 162 537 182`;
  const front = new Path2D(bank + rim + `
    C884 333 907 296 880 258C853 220 730 197 712 136
    C702 102 732 94 747 118C776 165 898 139 925 263
    C955 357 1023 211 1071 230V698Z`);
  soft(c, 7, () => fill(c, front, wash(abyss, .82)));
  tint(c, front, c.createRadialGradient(534, 454, 5, 661, 620, 365),
    mint, jade, teal, abyss, teal);
  c.save();
  c.clip(front);
  soft(c, 11, () => {
    line(c, "M476 239C466 376 568 305 631 391", teal, 66);
    line(c, "M509 156C459 279 594 318 577 378", jade, 56);
    line(c, "M504 179C481 239 530 256 532 295", mint, 24);
    line(c, "M791 499Q820 328 692 259", abyss, 52);
    line(c, "M527 267C540 360 573 350 630 377", jade, 61);
    line(c, "M520 235C549 363 683 351 677 396", mint, 29);
    line(c, "M587 259C635 279 659 369 781 362", jade, 72);
    line(c, "M597 239C634 296 742 324 721 391", mint, 38);
    line(c, "M866 378Q938 266 759 137", jade, 136);
    line(c, "M1007 430C855 404 1005 266 1059 232", jade, 83);
    line(c, "M768 241C920 305 916 363 770 428", teal, 72);
    line(c, "M677 211C729 281 821 246 849 286", jade, 81);
    line(c, "M778 330Q910 348 810 272", jade, 63);
    line(c, "M670 210C715 282 813 226 841 311", mint, 41);
    line(c, "M888 325C978 137 758 212 746 105", mint, 32);
    line(c, "M724 117C784 224 860 133 921 267", jade, 61);
  });
  // In the half-light, pigment collects on the outside of each bend.
  const shade = new Path2D(`M484 296C525 338 530 328 569 366
    M531 230C550 341 637 405 720 363
    M597 257C609 286 710 387 778 350
    M732 248C794 289 823 284 801 340
    M763 178Q901 215 911 299`);
  soft(c, 6, () => line(c, shade, wash(abyss, .37), 11));
  soft(c, 1.5, () => line(c, shade, wash(teal, .4), 4));
  // Warm light spreads under the wrapping arm, then dies in the water below.
  soft(c, 22, () => {
    line(c, "M594 406Q725 425 875 356", abyss, 67);
    line(c, "M568 367Q702 382 832 404", teal, 32);
    line(c, "M639 318Q663 382 779 391", wash(lemon, .53), 39);
    line(c, "M400 496Q472 419 570 432", jade, 72);
  });
  // A hint of the host's own loosely coiled chromosome.
  const dna = new Path2D(`M431 702C464 515 612 567 708 497C788 439 843 535 730 566
    C645 589 631 485 586 484C505 482 557 573 616 537
    C709 481 720 453 829 520S975 631 1054 506`);
  c.save();
  if (view.tall) c.translate(0, -31);
  soft(c, 5, () => line(c, dna, wash(abyss, .48), 14));
  line(c, dna, wash(mint, .28), 9);
  line(c, dna, wash(abyss, .6), 5);
  line(c, dna, wash(jade, .43), 2);
  c.restore();
  // A bank of fine strokes rounds the shadow side under the fold.
  const rand = brushRandom(486);
  for (let i = 0; i < 152; i++) {
    const x = 573 + 280 * rand(), y = 373 + 65 * rand() - .001 * (x - 657) ** 2;
    const d = 5 + 50 * rand(), v = (x - 716) * .005;
    line(c, `M${x} ${y}q${d / 2} ${-v * d / 2} ${d} ${-v * d - d * d * .0025}`,
      wash(i % 5 ? abyss : jade, rand() * .29), .57 + rand());
  }
  c.restore();
  membrane(c, front, "M537 182" + rim, 577);
  highlights(c);
}

// The simulation's closed chromosome, seen through the translucent wall.
function chromosome(c: Pen) {
  const coil = new Path2D(`M-130 16C-94 31 -76 -56 -46 -34S-67 6 -51 28
    C-39 45 17 -26 43 -17S49 43 80 34S137 -26 150 5
    C163 36 134 49 110 20S65 -58 46 -30
    C27 -2 102 9 64 26C23 45 17 -38 -8 -42S-11 36 -31 34
    C-67 31 -36 -54 -75 -42C-99 -35 -67 31 -94 31
    C-123 31 -79 -38 -113 -40C-148 -42 -166 1 -130 16Z`);
  c.save();
  c.translate(-1, 4);
  soft(c, 2.2, () => line(c, coil, wash(rust, .51), 8));
  c.restore();
  line(c, coil, wash(light, .59), 7.5);
  line(c, coil, "#9c3015", 5.3);
  c.save();
  c.translate(-.3, -.67);
  line(c, coil, "#f0691c", 2.4);
  // The lit edge is brightest on the side facing the open water.
  const gleam = c.createLinearGradient(-135, -22, 115, 34);
  for (const [i, a] of [.94, .42, .1, .73, .23, .56, 0].entries()) {
    gleam.addColorStop(i / 6, wash(light, a));
  }
  c.strokeStyle = gleam;
  c.translate(0, -.46);
  c.lineWidth = 1.04;
  c.stroke(coil);
  c.restore();
}

function highlights(c: Pen) {
  // Streaks drawn out along the convex face of each arm.
  const brush = new Path2D(`M513 171C483 219 548 310 572 323C532 283 504 214 516 179Z
    M482 268Q474 291 509 317Q484 285 482 268
    M724 121C737 174 833 182 883 215C826 165 783 188 724 121
    M890 218Q909 233 912 268Q899 228 890 218
    M390 532Q438 433 542 416Q468 437 433 481Z`);
  soft(c, 4, () => line(c, brush, wash(jade, .56), 10));
  soft(c, 1.8, () => fill(c, brush, mint));
  fill(c, brush, wash(mint, .55));
  fill(c, `M500 217Q500 182 515 170Q501 191 500 217M505 231L521 266Q509 257 505 231
    M728 121C765 166 793 149 854 192Q832 180 798 174Q746 163 728 121
    M424 484Q448 437 522 419Q453 441 424 484M437 479L470 449L469 455Z`, wash(light, .79));
  fill(c, `M598 254C611 252 658 328 714 342C680 338 611 280 598 254
    M712 224C729 246 778 274 799 267C774 264 745 249 712 224
    M512 185Q508 233 530 267Q520 246 519 218Z`, wash(light, .69));
}
