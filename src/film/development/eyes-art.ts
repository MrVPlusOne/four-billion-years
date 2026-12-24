// Two portraits for the experiment. The origin follows the mouse's eye or the
// patch of the fly's foreleg so a change of scale never loses the chosen spot.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, cached, clamp, faded, lerp, mix, wash } from "../kit";

const buff = mix(C.energy, C.paper, .63), rust = mix(C.proton, C.energy, .45);
const umber = mix(C.proton, C.ink, .63), sepia = mix(umber, C.ink, .52);
const blush = mix(C.selfish, C.paper, .46), lake = mix(C.selfish, C.ink, .49);

// Brown mouse, Maggie Bartlett, NHGRI (public domain), traced at 1920 px.
// https://commons.wikimedia.org/wiki/File:Knockout_Mice5006-300.jpg
const portrait = () => cached("brown mouse", () => plate(860, 798, c => {
  c.translate(-219, -97);
  const fur = new Path2D(`M239 463Q235 434 259 377L305 251C334 184 469 121 524 131
    Q658 142 721 256Q762 329 771 367Q832 400 874 490L908 536Q932 543 946 562
    Q1009 594 1040 633Q1068 670 1034 696Q1005 722 953 710Q921 730 839 751
    Q726 804 643 799Q568 790 470 742Q426 716 368 608Q247 538 239 463Z`);
  const far = new Path2D("M855 465Q822 507 762 461Q732 438 739 408Q720 379 731 364C768 339 831 379 855 465Z");
  fill(c, fur, mix(umber, buff, .54));
  fill(c, far, blush);
  line(c, far, umber, 2.2);
  fill(c, "M733 371Q784 373 806 435L738 413Z", wash(umber, .57));
  line(c, "M730 373Q753 339 808 382", buff, 4);
  c.save();
  c.clip(fur);
  bloom(c, 387, 308, 286, 223, sepia, .82, 9);
  bloom(c, 633, 642, 304, 163, sepia, .86, 7);
  bloom(c, 663, 486, 207, 137, umber, .6, 59);
  bloom(c, 731, 582, 143, 128, C.ink, .5, 83);
  bloom(c, 862, 609, 166, 92, umber, .58, 41);
  bloom(c, 896, 710, 136, 56, buff, .87, 24);
  bloom(c, 961, 691, 112, 54, C.paper, .58, 54);
  bloom(c, 972, 616, 82, 55, buff, .46, 57);
  bloom(c, 900, 751, 140, 30, sepia, .65, 89);
  bloom(c, 511, 436, 82, 175, C.paper, .26, 24);
  bloom(c, 795, 495, 81, 80, buff, .44, 71);
  grain(c, fur, .46);
  c.restore();
  // Individual guard hairs break the edge. Shorter marks round the muzzle.
  const rand = brushRandom(984), transform = c.getTransform();
  for (let i = 0; i < 20900; i++) {
    const x = 241 + 819 * rand(), y = 121 + 685 * rand();
    const p = transform.transformPoint({ x, y });
    if (!c.isPointInPath(fur, p.x, p.y)) continue;
    const a = Math.atan2(664 - y, 1084 - x) + .19 * Math.sin(x / 43 + y / 31) + .71 * (rand() - .5);
    const d = (5 + 29 * rand()) * (1 - .6 * clamp((x - 535) / 520));
    const u = -d * Math.cos(a), v = -d * Math.sin(a);
    fill(c, `M${x} ${y}q${u * .4} ${v * .42 + 1} ${u} ${v}l${1 - u * .7} ${.4 - v * .72}Z`,
      wash(i % 5 < 2 ? C.ink : C.paper, .1 + rand() * .47));
  }
  const ear = new Path2D("M745 657Q718 598 662 575Q632 567 609 582Q592 592 566 588Q570 637 600 661Q655 705 721 665Z");
  fill(c, ear, mix(blush, buff, .46));
  c.save();
  c.clip(ear);
  bloom(c, 645, 658, 85, 44, lake, .66, 33);
  fill(c, "M569 592Q596 607 634 612Q605 645 702 651Q632 685 569 592", wash(C.selfish, .44));
  grain(c, ear, .83);
  c.restore();
  line(c, "M596 656Q578 643 566 588Q587 594 610 582Q669 549 728 628", umber, 2);
  line(c, "M569 590Q591 596 611 586Q668 557 706 608", C.paper, 3);
  for (let i = 0; i < 334; i++) {
    const x = 708 + rand() * 59, y = 635 + rand() * 39;
    line(c, `M${x} ${y}q-24 -10 ${-22 - 85 * rand()} ${-61 + 84 * rand()}`, wash(i % 3 ? buff : sepia, rand() * .36), .7 + rand());
  }
  const nose = new Path2D("M1018 665Q1026 622 1046 637Q1066 661 1032 695Q1019 687 1018 665Z");
  fill(c, nose, blush);
  line(c, "M1019 658Q1032 625 1047 643", mix(blush, C.paper, .49), 3);
  fill(c, "M1028 680Q1050 668 1048 656Q1032 658 1028 680M978 707Q1012 696 1035 695", lake);
  grain(c, nose, .53);
}));

/** Scale relative to the photograph. A small eye represents poor development. */
export function mouse(c: Pen, x: number, y: number, scale: number, t: number, small = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(-.42 + .008 * Math.sin(2 * t));
  c.scale(scale, scale * (1 + .006 * Math.sin(t * 3)));
  c.translate(-861, -665);
  c.drawImage(portrait(), 219, 97, 860, 798);
  c.save();
  c.translate(925, 548);
  c.scale(1 - small * .96, 1 - small * .96);
  c.translate(-925, -548);
  fill(c, "M909 535Q930 537 939 559Q922 552 909 535", C.ink);
  line(c, "M916 539L927 545", C.water, 1.5);
  c.restore();
  c.save();
  c.translate(861, 665);
  faded(c, small, () => line(c, "M-26 0Q-5 11 21-2", sepia, 3));
  c.scale(1 - small * .81, 1 - small * .92);
  c.translate(-861, -665);
  fill(c, "M821 672Q848 629 905 670Q892 666 879 679Q851 699 821 672", wash(sepia, .71));
  line(c, "M814 666Q847 621 912 670M823 678Q849 707 902 678", wash(buff, .68), 2);
  const rand = brushRandom(614);
  for (let i = 0; i < 252; i++) {
    const x = 816 + 97 * rand(), y = 645 + (x - 858) ** 2 / 83 + rand() * 7;
    line(c, `M${x} ${y}l${-7 - 17 * rand()} ${-13 * rand()}`, wash(i % 3 ? buff : sepia, .33), .89);
  }
  c.translate(861, 665);
  const eye = new Path2D("M-24-10Q-7-26 19-12Q35 8 10 19Q-24 27-24-10Z");
  fill(c, eye, C.ink);
  line(c, eye, sepia, 2);
  fill(c, "M-20 1Q-22-14 2-16L-15 3", wash(C.water, .34));
  line(c, "M-13 13Q4 20 16 8", umber, 2.6);
  faded(c, 1 - small, () => {
    dot(c, 0, -10, 4.5, C.card); dot(c, 9, -9, 2, C.paper);
  });
  c.restore();
  const r = brushRandom(922);
  for (let j = 0; j < 17; j++) {
    const u = 1001 - 4 * j + 11 * r(), v = 660 + 33 * r();
    const a = .41 + j * .12 + .1 * Math.sin(4 * t + j * .4), d = 72 + 157 * r();
    const dx = d * Math.cos(a), dy = d * Math.sin(a);
    dot(c, u, v, 1.28, wash(umber, .62));
    fill(c, `M${u} ${v}q${dx * .62} ${dy * .36} ${dx} ${dy}q${.7 - dx * .38} ${-dy * .64} ${1.3 - dx} ${-dy}`,
      wash(j % 3 ? sepia : C.card, .54));
  }
  c.restore();
}

// Jesse Rorabaugh's D. melanogaster, CC0, https://www.inaturalist.org/photos/26824696.
// Keep the foreshortening. The foreleg comes off the paper towards us.
const imago = () => cached("fruit fly", () => plate(817, 516, c => {
  c.translate(-114, -290);
  const rand = brushRandom(733);
  for (const [d, w] of [
    ["M708 478Q749 511 799 527L852 581L896 607", 5], ["M565 493L564 589L518 708", 4],
    ["M552 491L460 525L423 592L350 641", 4],
  ] as const) {
    line(c, d, wash(umber, .59), w);
    line(c, d, wash(buff, .73), w * .55);
  }
  for (const [d, base, x, y, rx, ry] of [
    ["M562 385Q644 467 478 569Q411 616 383 574Q356 438 562 385Z", umber, 505, 481, 92, 94],
    ["M527 425C520 375 591 326 652 324Q727 329 752 391Q758 452 721 487Q689 514 641 539Q636 575 608 559Q514 493 527 425Z", rust, 581, 397, 142, 77],
    ["M748 376C752 318 812 349 829 369Q876 399 849 452Q833 533 750 485Q721 465 731 417Z", buff, 798, 449, 80, 61],
  ] as const) {
    const shape = new Path2D(d);
    fill(c, shape, base);
    c.save(); c.clip(shape);
    bloom(c, x, y, rx, ry, sepia, .66, 46);
    bloom(c, x + 61, y - 58, 101, 51, C.paper, .57, 91);
    if (x === 505) {
      for (let j = 0; j < 5; j++) {
        line(c, `M${391 + 28 * j} 429q-14 105 101 122`, sepia, 11);
        line(c, `M${395 + 28 * j} 429q-14 105 101 122`, buff, 1.4);
      }
    }
    for (let i = 0; i < 626; i++) {
      const u = x - 140 + 323 * rand(), v = y - 124 + 235 * rand();
      line(c, `M${u} ${v}l-11 ${(v - y) * .08 + 3 * rand()}`, wash(i % 3 ? sepia : C.paper, .42), .81);
    }
    grain(c, shape, .7);
    c.restore();
    line(c, shape, sepia, 1.8);
  }
  line(c, "M616 413Q653 465 717 433M555 389Q595 405 600 458M623 515Q648 544 684 515", umber, 2);
  line(c, "M547 419Q568 452 635 455M648 340Q708 352 726 384", buff, 2.4);
  for (const x of [566, 589, 626, 670, 699, 781, 805]) {
    const y = x > 760 ? 370 : 337 + (655 - x) ** 2 * .006;
    fill(c, `M${x} ${y}q-33 -29 -85 -27q49 -6 90 27`, sepia);
  }
  const feelers = new Path2D("M829 384Q852 365 869 394Q872 406 854 404L842 401Q866 443 851 445Q835 442 829 384Z");
  fill(c, feelers, mix(rust, umber, .56));
  line(c, feelers, sepia, 1.14);
  grain(c, feelers, .78);
  fill(c, "M830 383Q852 383 867 397Q863 411 843 400L853 436Q838 429 830 383", wash(sepia, .48));
  line(c, "M835 384Q849 375 860 387M839 409Q843 430 851 431", buff, 1.27);
  line(c, "M839 386Q856 373 881 332M860 361L865 335M864 354L883 347M852 370L855 339M878 337L895 333", C.ink, 1.2);
  for (let i = 0; i < 24; i++) {
    const a = .12 + i * .078, x = 792 + 58 * Math.cos(a), y = 444 + 55 * Math.sin(a);
    line(c, `M${x} ${y}q${5 * Math.cos(a)} 7 ${17 * Math.cos(a + .23)} ${7 + 8 * rand()}`, wash(sepia, .64), .8);
  }
  const rear = new Path2D("M572 488Q577 516 558 552Q548 567 536 548Q529 531 545 497Z");
  fill(c, rear, mix(umber, rust, .6));
  grain(c, rear, .86);
  line(c, rear, umber, 1.4);
  line(c, "M559 497Q552 510 545 531", buff, 1.3);
  for (const [x, y, a, b, u, v, dx, dy] of [[549,551,469,507,454,600,270,698],[554,475,590,608,584,684,558,787]]) {
    const path = `M${x} ${y}L${a} ${b}L${u} ${v}L${dx} ${dy}`;
    line(c, path, sepia, 5); line(c, path, rust, 3.1);
    line(c, `M${x} ${y}L${a} ${b}L${u} ${v}`, umber, 10);
    line(c, `M${x} ${y}L${a} ${b}L${u} ${v}`, mix(buff, rust, .47), 7);
    for (let j = 1; j < 18; j++) {
      const f = j / 18;
      fill(c, `M${lerp(x,a,f)} ${lerp(y,b,f)}l${-5 - 7 * rand()} 11l8 -9M${lerp(u,dx,f)} ${lerp(v,dy,f)}l-6 8l5 -9`, wash(sepia, .77));
    }
  }
  const coxa = new Path2D("M695 473Q687 494 663 521Q651 531 663 548Q690 546 708 517Q736 483 726 464Q704 458 695 473Z");
  fill(c, coxa, rust);
  c.save(); c.clip(coxa);
  bloom(c, 679, 518, 22, 40, umber, .74, 39);
  bloom(c, 709, 476, 23, 34, buff, .67, 11);
  grain(c, coxa, .84);
  c.restore();
  line(c, coxa, umber, 1.3);
  line(c, "M716 478Q711 487 679 521M711 473Q706 487 693 499", buff, 1.4);
  for (let i = 0; i < 19; i++) {
    const x = 679 + 2.24 * i, y = 542 - 1.5 * i - .094 * i * i;
    line(c, `M${x} ${y}l-5 10`, wash(umber, .73), .97);
  }
  line(c, "M771 616L800 664L829 720L851 738", sepia, 6);
  line(c, "M771 616L800 664L829 720L851 738", rust, 3);
  for (let j = 0; j < 17; j++) line(c, `M${775 + j * 4} ${625 + j * 7}l11 1`, sepia, 1);
  dot(c, 797, 656, 6, sepia);
  fill(c, oval(552, 476, 8, 10, -.43), mix(umber, rust, .46));
  line(c, "M546 469Q559 466 559 482", buff, 1.4);
}));

const forewing = () => cached("fruit fly wing", () => plate(486, 202, c => {
  c.translate(-116, -333);
  const wing = new Path2D("M591 450C472 456 246 545 157 516Q105 494 185 460C328 391 473 326 545 348Q586 364 591 450Z");
  fill(c, wing, wash(C.water, .69));
  c.save();
  c.clip(wing);
  bloom(c, 328, 465, 201, 35, C.membrane, .25, 18);
  bloom(c, 484, 390, 167, 43, C.energy, .36, 24);
  line(c, "M580 424Q475 351 130 502M555 440Q393 399 135 509M565 445Q285 473 168 519M504 392L464 415M392 418L359 461M308 465L273 502M543 352Q339 396 193 461", wash(umber, .75), 1.55);
  for (let i = 0; i < 52; i++) line(c, `M${180 + 7 * i} 532l-11 -34`, wash(C.machine, .55), .84);
  grain(c, wing, .42);
  c.restore();
  line(c, wing, umber, 2);
}));

// At eight times the scale, using the same crop as the cover, (650,505).
const foreleg = (near: boolean) => cached("foreleg" + near, () => plate(near ? 1152 : 545, near ? 772 : 485, c => {
  c.scale(.5, .5);
  if (near) c.translate(1136, 0);
  // In the detail, follow the cuticle on past the frame on both sides.
  const end = near ? "C34 454 18 290-1120 358L-1120 118Q-126 193 101 219Z" : "Q202 452 117 391Q79 362 101 219Z";
  const thigh = new Path2D("M101 219C316 207 445 185 606 178Q854 163 899 217Q923 242 929 285Q913 304 879 310Q798 321 722 355C581 400 462 453 342 447" + end);
  const r = brushRandom(341);
  const foot = near ? "L1086 1511L974 1511L897 789" : "L1051 867Q1037 928 981 921Q902 912 897 789";
  const shank = new Path2D("M851 303Q873 242 924 277C974 365 1013 511 1031 596" + foot + "Q907 441 851 303Z");
  for (const [d, x, y, w, h] of [[shank, 968, 621, 93, 340], [thigh, 467, 324, 451, 127]] as const) {
    fill(c, d, mix(buff, rust, .28));
    c.save(); c.clip(d);
    bloom(c, x - w * .36, y + h * .56, w, h * .7, umber, .63, 18);
    bloom(c, x + w * .53, y - h * .31, w * .55, h * .8, rust, .68, 69);
    bloom(c, x, y - h * .66, w, h * .4, C.paper, .75, 58);
    if (d === thigh) {
      fill(c, "M-1120 236C-56 144 175 534 799 266Q534 471 297 471L-1120 476Z", wash(umber, .57));
      bloom(c, -85, 303, 244, 68, umber, .54, 43);
      bloom(c, 207, 315, 196, 88, rust, .44, 81);
      line(c, "M-198 209Q-55 217 177 267M-60 237Q32 243 121 263M-164 269Q75 298 135 310", wash(C.paper, .55), 3);
      bloom(c, 773, 269, 123, 61, umber, .74, 55);
      bloom(c, 815, 240, 61, 38, buff, .83, 22);
      line(c, "M714 209Q862 169 873 231Q875 286 801 303M721 325Q830 310 859 281M879 307Q911 272 893 241", umber, 4);
      line(c, "M635 200Q761 174 861 206M729 226Q804 197 834 226M227 261Q308 249 408 251", C.paper, 5);
    } else {
      fill(c, "M916 301Q1015 473 1023 808Q996 471 908 347Z", wash(umber, .77));
      line(c, "M912 365Q960 440 958 618M927 299Q984 380 994 491", C.paper, 6);
    }
    for (let i = 0; i < 1250; i++) {
      const u = x + w * (2 * r() - 1), v = y + h * (2 * r() - 1);
      const a = d === thigh ? 51 * r() : r() * 6, b = d === thigh ? (v - 331) * .096 : r() * 58;
      line(c, `M${u} ${v}l${a} ${b}`, wash(i % 3 ? umber : C.paper, r() * .31), 1.6);
    }
    grain(c, d, .69);
    c.restore();
    line(c, d, umber, 4);
  }
  const seta = (x: number, y: number, u: number, v: number, w: number) => {
    fill(c, oval(x, y, w * 1.3, w * .86), wash(umber, .57));
    dot(c, x, y - 1, w * .58, sepia);
    c.save(); c.translate(x, y); c.rotate(Math.atan2(v, u));
    const len = Math.hypot(u, v), bend = .09 * len * Math.sign(v);
    fill(c, `M0 ${-w / 2}Q${.52 * len} ${bend - .27 * w} ${len} 0Q${.52 * len} ${bend + .27 * w} 0 ${w / 2}Z`, sepia);
    c.restore();
  };
  for (let j = 0; j < 4; j++) for (let i = 0; i < 10; i++) {
    const y = 370 + i * 51 + 24 * r();
    const spread = clamp((y - 347) / 343);
    seta(890 + 18 * spread + (20 + spread * 18) * j, y, 38 * (j - 1.51), 46 + 38 * r(), 4 + r() * 2);
    const x = 164 + 63 * i + r() * 43;
    seta(x, 249 - x * .053 + j * 34 + 19 * r(), 34 + 59 * r(), (j - 1.5) * (21 + r() * 20), 3 + 3 * r());
  }
  for (const [x, y, u, v] of [[595,231,155,-128],[734,241,101,47],[681,272,102,19],[770,222,126,13],
    [734,314,58,38],[653,365,127,103],[604,389,68,111],[509,399,88,112],[422,414,139,147],[329,424,126,120],[259,399,90,105]]) {
    seta(x, y, u, v, 8);
  }
  if (near) for (let i = 0; i < 20; i++) {
    const x = 115 - 16 * i;
    seta(x, 223 + r() * 88, 59 + r() * 44, 92 * r() - 44, 4 + 3 * r());
  }
}));

// Mike Palmer's compound eye, CC0, https://www.inaturalist.org/photos/763336987.
// Map the corners of adjacent lenses together. The rows curve round the dome,
// growing narrower towards the edges. The white glints move with the light.
const face = new Path2D("M112 323C130 181 209 77 330 90C435 94 600 205 666 339Q742 475 744 641C748 788 653 865 500 835C345 811 236 693 155 582Q88 465 112 323Z");
const rim = new Path2D("M82 343C95 184 99 120 227 72Q295 44 376 71C470 96 469 127 571 204Q700 286 747 476C786 630 834 745 695 864C630 920 477 885 394 829Q257 733 157 634C72 536 66 473 82 343Z");

function project(u: number, v: number) {
  const a = (u * .835 - v * .55) / 307, b = (u * .55 + v * .835) / 423;
  const z = 1 / Math.sqrt(1 + .65 * (a * a + b * b));
  return [421 + u * z, 464 + v * z] as const;
}

const lenses = (() => {
  const cells = [], rand = brushRandom(889);
  const h = 38, dx = Math.sqrt(3) * h;
  for (let j = -17; j <= 17; j++) for (let i = -14; i <= 14; i++) {
    const u = (i + j % 2 / 2) * dx, v = j * 1.5 * h;
    const [x, y] = project(u, v);
    if (x < 84 || x > 773 || y < 59 || y > 873) continue;
    const hex = new Path2D();
    for (const [s, k] of [[-1,-1],[0,-2],[1,-1],[1,1],[0,2],[-1,1]]) hex.lineTo(...project(u + s * dx / 2, v + k * h / 2));
    hex.closePath();
    const [gx, gy] = project(u + 11, v - 13);
    cells.push({ x, y, gx, gy, hex, r: Math.hypot(gx - x, gy - y) * (.32 + .06 * rand()) });
  }
  return cells;
})();

const shell = () => cached("facets", () => plate(586, 708, c => {
  c.scale(.8, .8); c.translate(-59, -34);
  fill(c, rim, umber);
  line(c, rim, sepia, 5);
  c.save();
  c.clip(rim);
  bloom(c, 547, 165, 286, 229, rust, .84, 9);
  line(c, face, blush, 27); line(c, face, lake, 16);
  line(c, "M523 848Q699 881 749 756M574 875Q711 889 769 754M701 835Q815 786 766 611M129 177Q185 62 298 74", sepia, 3);
  line(c, "M562 209Q663 276 718 431M361 81Q437 101 513 178", buff, 5);
  c.clip(face);
  fill(c, face, C.selfish);
  bloom(c, 241, 569, 271, 435, lake, .87, 63);
  bloom(c, 486, 746, 391, 155, sepia, .61, 91);
  bloom(c, 507, 351, 271, 230, C.proton, .82, 29);
  bloom(c, 561, 286, 94, 135, buff, .7, 67);
  bloom(c, 393, 478, 113, 114, lake, .56, 85);
  c.globalCompositeOperation = "overlay";
  fill(c, face, C.selfish);
  c.globalCompositeOperation = "source-over";
  const r = brushRandom(967);
  for (const { x, y, gx, gy, hex } of lenses) {
    fill(c, hex, wash(r() > .6 ? C.energy : C.selfish, .33 * r()));
    line(c, hex, lake, 3.2);
    const w = Math.hypot(gx - x, gy - y);
    line(c, `M${x - w} ${y + w * .35}q${.5 * w} ${w} ${w * 1.46} ${.74 * w}`, wash(blush, .42), 2.8);
  }
  grain(c, face, .27);
  c.restore();
}));

function eye(c: Pen, x: number, y: number, size: number, light: number) {
  c.save(); c.translate(x, y); c.scale(size / 800, size / 800); c.translate(-421, -464);
  c.drawImage(shell(), 59, 34, 732.5, 885);
  c.clip(face);
  for (const { gx, gy, r } of lenses) {
    const k = Math.exp(-(((gx - light) / 123) ** 2 + ((gy - 350) / 185) ** 2));
    dot(c, gx, gy, r * (1 + .73 * k), wash(C.card, .46 + k * .54));
  }
  c.restore();
}

/** The future leg lies in a pale outline. Only the adult has a red eye.
 * The second patch of facets grows from the femur as 'open' goes to 1. */
export function fly(c: Pen, t: number, adult: number, open: number, near: number, light: number) {
  c.save(); c.translate(-705, -545);
  faded(c, (1 - near) * (.37 + .63 * adult), () => {
    c.drawImage(imago(), 114, 290, 817, 516);
    c.save();
    c.translate(578, 440); c.rotate(.039 * Math.sin(t * 3)); c.translate(-578, -440);
    c.drawImage(forewing(), 116, 333, 486, 202);
    c.restore();
    if (!adult) fill(c, oval(778, 446, 45, 44, .46), umber);
    faded(c, adult, () => eye(c, 778, 446, 105, light));
  });
  faded(c, 1 - near, () => c.drawImage(foreleg(false), 650, 505, 1090 / 8, 970 / 8));
  faded(c, near, () => c.drawImage(foreleg(true), 508, 505, 288, 193));
  if (open > 0) eye(c, 705, 545, open * 33, light);
  c.restore();
}

// Lateral view, mouth hooks to the left. One near-side leg imaginal
// disc is exposed through the body wall, with its nested epithelial folds.
export function maggot(c: Pen, t: number, close: number) {
  const cuticle = cached("fly larva", () => plate(820, 250, p => {
    p.translate(-70, -153);
    const body = new Path2D("M113 307Q157 263 243 238C392 177 589 163 796 210Q854 219 856 277Q856 346 799 353C592 381 377 383 183 354Q87 342 113 307Z");
    fill(p, body, mix(buff, C.card, .6));
    p.save(); p.clip(body);
    bloom(p, 517, 316, 353, 88, rust, .38, 34);
    bloom(p, 385, 222, 252, 65, C.paper, .96, 19);
    line(p, "M145 318C373 206 667 279 820 236", wash(umber, .22), 27);
    for (let i = 0; i < 11; i++) {
      const x = 169 + i * 62;
      const fold = `M${x} 165q-26 104 8 208`;
      line(p, fold, wash(umber, .37), 2);
      line(p, fold, wash(C.paper, .41), 8);
      for (let j = 0; j < 7; j++) line(p, `M${x + 2 * j} 338l-2 16`, wash(umber, .43), 1);
    }
    grain(p, body, .53); p.restore();
    line(p, body, umber, 2);
    line(p, "M161 309Q119 306 98 333M145 320Q115 322 103 340", sepia, 5);
    line(p, "M821 221l22 -17M833 229l24 -15", umber, 6);
    dot(p, 841, 204, 5, sepia); dot(p, 857, 214, 5, sepia);
  }));
  c.save();
  c.translate(327 + 109 * close, 307 - 13 * close);
  c.scale(1 + 3.6 * close, 1 + 3.6 * close);
  c.rotate(.009 * Math.sin(2 * t));
  c.drawImage(cuticle, -257, -154, 820, 250);
  line(c, "M-7 39Q-4 53 12 59", umber, 3);
  for (let j = 0; j < 5; j++) {
    const fold = oval(j * 1.6, -j, 42 - 8 * j, 36 - 7 * j, -.38);
    fill(c, fold, mix(C.paper, blush, .54 + .23 * (j % 2)));
    line(c, fold, lake, .89);
    line(c, fold, wash(C.card, .48), .41);
  }
  c.restore();
}
