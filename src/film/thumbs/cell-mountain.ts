// The film's amber cell on the watershed. Skin lies to its left, muscle to
// its right. In the far valley the river and its tributaries are a nerve.
import { bloom, brushRandom, dot, fill, grain, line, type Pen } from "../../sims/illustration";
import { mitochondrion, nucleus } from "../cells";
import { oval } from "../cells-art";
import { shelve, wash } from "../kit";
import { dark, night, shadow, soft, sun, tooth, view, words, type Tongue } from "../thumbnail-kit";

const ice = "#affaff", teal = "#209eb9", indigo = "#162641", black = "#071424";
const gold = "#ffc344", straw = "#ffe9a3", white = "#fffcef", fire = "#fc7732";
const turn = Math.PI * 2;

export function paint(c: Pen, lang: Tongue) {
  shelve("thumb-cell-mountain");
  c.save();
  c.lineJoin = c.lineCap = "round";
  sky(c);
  mountain(c);
  shadow(c, view.tall ? 70 : 156, 547, view.tall ? .82 : .92);
  light(c, 350, 283, 266, 127, night, .79);
  nerve(c);
  woods(c);
  const radius = view.tall ? 178 : 146;
  cell(c, 668, 306 - radius, radius);
  light(c, 504, 470, 67, 14, black, .95);
  light(c, 527, 468, 32, 8, black, 1);
  cell(c, 531, 439, 30);
  light(c, 506, 453, 85, 61, indigo, .5);
  tooth(c, .15);
  if (lang === "zh") {
    if (view.tall) {
      c.translate(52, -176);
      c.scale(1.06, 1.27);
    } else {
      c.translate(132, -64);
      c.scale(.92, 1);
    }
    words(c, 0, [["细胞能", 129], ["反悔吗？", 110, 0, sun, 2]]);
  } else {
    c.translate(133, -68);
    c.scale(.84, .94);
    words(c, 0, [["CAN A CELL", 75], ["START", 124], ["OVER?", 133, 0, sun, 4]]);
  }
  c.restore();
}

function tint(c: Pen, shape: Path2D, g: CanvasGradient, ...inks: string[]) {
  inks.forEach((ink, i) => g.addColorStop(i / (inks.length - 1), ink));
  c.fillStyle = g;
  c.fill(shape);
}

function light(c: Pen, x: number, y: number, rx: number, ry: number, ink: string, opacity: number) {
  c.save();
  c.translate(x, y);
  c.scale(rx, ry);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  tint(c, oval(0, 0, 1), g, wash(ink, opacity), wash(ink, opacity * .48), wash(ink, opacity * .11), wash(ink, 0));
  c.restore();
}

// The ridges break at successively finer scales, right down to the scree.
function rock(c: Pen, ink: string, ...points: number[]) {
  const p = new Path2D(), rand = brushRandom(42 + Math.abs(points[0] + 27 * points[1]));
  function edge(x: number, y: number, u: number, v: number) {
    const d = Math.hypot(u - x, v - y);
    if (d < 2) return p.lineTo(u, v);
    const a = (x + u) / 2 + Math.min(8, d * .26) * (rand() - .5);
    const b = (y + v) / 2 + Math.min(8, d * .26) * (rand() - .5);
    edge(x, y, a, b);
    edge(a, b, u, v);
  }
  p.moveTo(points[0], points[1]);
  for (let i = 0; i < points.length; i += 2) {
    const j = (i + 2) % points.length;
    edge(points[i], points[i + 1], points[j], points[j + 1]);
  }
  p.closePath();
  fill(c, p, ink);
  return p;
}

// Low banks of vapour across the distant ridges.
function cloud(c: Pen, x: number, y: number, r: number, ink: string, alpha: number) {
  const rand = brushRandom(51 * x + y);
  for (let i = 0; i < 64; i++) {
    const t = rand() * 2 - 1, h = Math.sqrt(1 - t * t);
    bloom(c, x + t * r, y + r * (.06 * t - .1 * h * rand()), r * (.04 + .34 * rand()),
      r * (.01 + .06 * h * rand()), ink, alpha * .125, x + 7 * i);
  }
}

function sky(c: Pen) {
  dark(c, "#376399", 720, 46);
  if (view.tall) {
    light(c, 355, -26, 474, 160, "#335788", .68);
    cloud(c, 245, -36, 251, "#6583ab", .54);
    cloud(c, 424, -13, 167, indigo, .76);
    cloud(c, 901, -47, 184, indigo, .75);
    cloud(c, 865, 30, 151, "#7986ac", .58);
  }
  light(c, 731, 301, 535, 280, "#75bfed", .89);
  light(c, 778, 289, 418, 174, "#ff7361", .95);
  light(c, 734, 292, 297, 124, gold, .96);
  light(c, 716, 296, 167, 89, white, 1);
  light(c, 784, 254, 203, 75, fire, .52);
  cloud(c, 886, 116, 165, indigo, .76);
  cloud(c, 954, 174, 161, "#ff9f84", .69);
  cloud(c, 475, 132, 210, "#54688b", .58);
  cloud(c, 481, 258, 167, "#ffc2aa", .59);
  cloud(c, 859, 239, 157, straw, .48);
  const rand = brushRandom(725);
  for (let i = 0; i < 125; i++) {
    const x = 457 + 580 * rand(), y = 117 + 177 * rand() ** .6;
    const dx = 12 + 85 * rand(), dy = -1 - rand() * 5, h = .4 + rand() ** 2 * 3;
    const streak = `M${x} ${y}q${dx * .34} ${dy / 2 - h} ${dx} ${dy}q${-dx * .68} ${h - dy / 2} ${-dx} ${-dy}`;
    fill(c, streak, wash(i % 4 ? straw : indigo, .04 + .15 * rand()));
  }
  rock(c, "#835d77", -12,290, 227,296, 396,238, 465,297, 512,274, 594,325, 718,344,
    772,320, 848,253, 864,271, 920,219, 969,255, 976,557, -8,557);
  rock(c, "#e99e8a", 855,278, 919,220, 909,240, 917,236, 891,262, 899,245);
  rock(c, "#ffcdaa", 881,251, 921,218, 936,229, 920,225, 914,240, 915,226);
  rock(c, "#df927c", 806,292, 846,254, 863,274, 846,265, 841,278, 839,266);
  light(c, 713, 332, 415, 122, "#ffbc95", .95);
  cloud(c, 881, 284, 131, "#ffbe9d", .64);
  rock(c, "#364369", -15,256, 310,338, 440,284, 494,333, 551,310, 630,375, 762,352, 823,304,
    844,320, 915,266, 944,301, 976,285, 980,560, -15,560);
  light(c, 691, 358, 540, 80, "#ffdaa6", .72);
  cloud(c, 537, 354, 202, "#e5e5f2", .44);
  cloud(c, 847, 349, 178, "#fec5b0", .48);
  rock(c, "#1b304a", -12,265, 276,325, 437,382, 497,351, 602,403, 743,396, 866,351,
    908,316, 930,322, 976,279, 980,560, -15,560);
  light(c, 545, 409, 499, 88, "#7bcee5", .56);
  light(c, 895, 373, 162, 23, "#c4cdd5", .24);
  cloud(c, 890, 365, 109, "#eed5bf", .56);
}

// A wash breaks into facets and short slanted pen cuts on the steep ground.
function shale(c: Pen, clip: Path2D, x: number, y: number, w: number, h: number, slope: number, bright: string) {
  const rand = brushRandom(67 * x + y);
  c.save();
  c.clip(clip);
  for (let i = 0; i < 220; i++) {
    const u = x + w * rand(), v = y + h * rand();
    const a = slope + .45 * (rand() - .5);
    for (let j = 0; j < 4; j++) {
      const d = 2 + rand() ** 3 * 41;
      const start = u + j * 2;
      const p = `M${start} ${v + 11 * rand()}l${d * (a + .25) * .3} ${d * .3}l${d * a * .7} ${d * .7}`;
      line(c, p, wash(i % 4 ? black : bright, .04 + .2 * rand()), .4 + rand() ** 4 * 2.4);
    }
  }
  c.restore();
}

function mountain(c: Pen) {
  const bed = rock(c, indigo, -15,402, 302,427, 407,414, 526,396, 583,363, 618,351,
    646,318, 657,304, 669,300, 693,324, 717,355, 754,380, 895,421, 983,385,
    982, view.tall ? 656 : 558, -12, view.tall ? 661 : 561);
  c.save();
  c.clip(bed);
  tint(c, bed, c.createLinearGradient(0, 298, 0, view.tall ? 623 : 540), "#e79567", "#34587c", "#163554", black);
  skin(c);
  muscle(c);
  const spur = rock(c, "#081329", 650,355, 683,382, 706,443, 745,475,
    ...(view.tall ? [769,526, 785,565, 814,653, 452,655, 534,558] : [788,558, 534,558]), 598,461, 625,425);
  rock(c, "#234360", 646,352, 624,431, 611,444, 597,473, 617,459, 572,532,
    610,495, 601,519, 658,424, 646,453, 677,400);
  rock(c, "#79a1b7", 649,362, 620,432, 636,408, 627,439, 659,388);
  rock(c, "#a74b45", 656,353, 661,398, 687,449, 684,429, 730,484, 711,438, 690,407);
  rock(c, "#ff9658", 666,380, 702,415, 712,446, 695,427, 701,446);
  rock(c, "#122543", 648,425, 668,404, 715,523, 687,484,
    ...(view.tall ? [708,564, 734,591, 752,651, 588,651] : [708,564, 623,564]));
  rock(c, "#223c56", 647,449, 651,434, 660,473, 676,541, 664,517,
    ...(view.tall ? [674,594, 642,546, 650,600, 633,571, 590,650, 550,650, 597,562] : [670,562, 597,562]));
  if (view.tall) {
    rock(c, "#254363", 605,493, 557,584, 574,562, 512,649, 471,654, 547,561, 519,578);
    rock(c, "#476681", 591,513, 537,579, 554,567, 532,608, 569,558, 561,565);
    rock(c, "#392638", 705,465, 759,526, 783,610, 767,592, 782,644, 749,586, 756,592);
    rock(c, "#653039", 736,501, 766,541, 770,577, 759,550, 760,564);
    shale(c, spur, 463, 509, 226, 121, -.59, ice);
    shale(c, spur, 695, 469, 112, 159, .44, fire);
  }
  shale(c, spur, 575, 367, 165, 171, -.45, ice);
  const shoulder = rock(c, black, 487,390, 569,366, 640,332, 595,390, 492,474, 484,497, 349,564,
    ...(view.tall ? [278,652, 200,652] : []), 384,465);
  rock(c, "#356884", 336,506, 402,427, 506,392, 471,418, 590,365, 541,408, 498,420, 428,468);
  rock(c, "#8ad5e3", 374,458, 469,409, 442,429, 548,383, 498,416, 518,401, 447,439);
  rock(c, "#8eb2cb", 517,389, 595,343, 654,295, 635,354, 612,365, 570,389, 593,363);
  shale(c, shoulder, 376, 354, 248, 124, -1.42, ice);
  rock(c, "#16253c", 704,337, 804,378, 857,381, 985,405, 985,518, 928,475, 872,448, 804,418);
  rock(c, "#924645", 704,329, 940,406, 840,400, 862,412, 769,388);
  rock(c, "#db754b", 716,354, 821,394, 768,389, 796,402);
  // A narrow fin of dark rock, one flank in the rising sun.
  rock(c, indigo, 517,396, 670,262, 806,396, 758,390, 724,376, 749,408, 690,370,
    693,392, 656,365, 606,397, 617,373, 574,389, 605,362);
  rock(c, "#3e6186", 565,383, 654,303, 648,343, 624,365, 644,337, 594,374, 614,354);
  rock(c, "#93b4cc", 577,366, 659,296, 646,328, 628,352, 634,337, 601,363, 611,351);
  rock(c, "#285279", 655,316, 655,341, 626,385, 645,350, 624,369);
  rock(c, "#e36334", 669,286, 767,382, 700,352, 716,371, 669,336, 672,369, 656,345);
  rock(c, "#994135", 684,339, 758,388, 720,377, 743,402, 706,380, 685,351);
  rock(c, gold, 661,297, 711,335, 712,354, 694,341, 696,351, 679,326, 678,339, 663,325);
  rock(c, straw, 666,294, 713,348, 689,331, 681,317, 675,322, 658,304);
  rock(c, white, 641,310, 665,285, 680,317, 665,309, 660,317, 656,310, 639,327);
  shale(c, bed, 578, 293, 150, 77, -.72, white);
  grain(c, bed, .32);
  c.restore();
  light(c, 680, 304, 76, 27, gold, .31);
  light(c, 777, 389, 103, 67, "#db5632", .37);
  light(c, 884, 459, 121, 83, "#572c47", .41);
  light(c, 663, 309, 29, 14, black, .94);
  rock(c, black, 652,306, 667,302, 676,307, 668,308, 660,313, 661,309);
}

// Three corners meet at every joint of the epithelium. Project each
// shared corner once, so no cells pull apart as the valley broadens.
function skin(c: Pen) {
  const rand = brushRandom(771);
  const field = new Path2D(view.tall
    ? "M658 349Q616 397 610 447L528 650H240L440 473Z"
    : "M658 349Q616 397 597 447L559 554H327L440 473Z");
  c.save();
  c.clip(field);
  fill(c, field, "#754452");
  const project = (u: number, v: number): [number, number] => {
    const d = 5 * v + .54 * v * v;
    return [648 - d * 1.12 + u * (3.5 + .94 * v) + 8 * Math.sin(v * .6), 358 + d - u * .7];
  };
  const rows = view.tall ? 20 : 18;
  const corners = Array.from({ length: 23 }, (_, i) => Array.from({ length: rows + 3 }, (_, j) =>
    project(i - 11 + .73 * (rand() - .5), j - 1 + .54 * (rand() - .5))));
  for (let i = -3; i <= 3; i++) for (let j = i & 1; j < rows; j += 2) {
    const [x, y] = project(i * 3, j), r = 4 + j;
    const shape = new Path2D();
    for (const [a, b] of [[-2,0],[-1,-1],[1,-1],[2,0],[1,1],[-1,1]]) {
      shape.lineTo(...corners[11 + i * 3 + a][j + 1 + b]);
    }
    shape.closePath();
    tint(c, shape, c.createLinearGradient(x + r, y - r, x - r, y + r),
      "#ffd1a5", i % 3 ? "#c6786d" : "#d38879", "#63364a");
    c.save();
    c.clip(shape);
    line(c, shape, wash("#6b2349", .55), 3.2);
    const core = oval(x, y, r * .57, r * .34, -.15 - .49 * rand());
    tint(c, core, c.createLinearGradient(x, y - r * .46, x, y + r * .46), "#c77674", "#5f284a", "#3e1d3a");
    line(c, core, wash("#57234a", .7), .84);
    for (let k = 0; k < 39; k++) {
      dot(c, x + (rand() - .5) * 3 * r, y + (rand() - .5) * 2 * r, rand(), wash(straw, .19 + rand() * .38));
    }
    c.restore();
    line(c, shape, "#f8b387", 1.4);
  }
  const shade = view.tall ? c.createLinearGradient(478, 425, 602, 526) : c.createLinearGradient(478, 425, 575, 508);
  tint(c, field, shade, indigo, wash(indigo, .16), wash(fire, .1), wash(indigo, .4), black);
  if (view.tall) light(c, 459, 551, 146, 90, "#ed8579", .46);
  else light(c, 492, 511, 123, 46, "#ed8579", .46);
  light(c, 603, 397, 71, 55, indigo, .7);
  c.restore();
}

// The film's muscle striations, seen down the length of the valley.
// Each fibre has its own set of cross bands and peripheral nuclei.
function muscle(c: Pen) {
  const rand = brushRandom(323);
  const at = (u: number, t: number): [number, number] => [
    677 + 107 * t + (4.5 + 28 * t + 14 * t * t) * u - 13 * Math.sin(t * 6.6),
    349 + 112 * t + 163 * t * t - 24 * t * u,
  ];
  for (let i = 0; i < 6; i++) {
    const path = (offset: number, start = 0, end = 1.7, p = new Path2D()) => {
      for (let k = 0; k <= 90; k++) p.lineTo(...at(i + offset, start + (end - start) * k / 90));
      return p;
    };
    const fibre = path(1, 1.7, 0, path(0));
    fibre.closePath();
    tint(c, fibre, c.createLinearGradient(0, 350, 0, view.tall ? 640 : 550), "#843440", "#fb4835", "#c22331", "#760f2e");
    c.save();
    c.clip(fibre);
    for (let t = .12 + .06 * rand(); t < 1.62; t += .035 + t * .018) {
      const band = new Path2D();
      band.moveTo(...at(i, t));
      band.quadraticCurveTo(...at(i + .47, t + .028), ...at(i + 1, t));
      line(c, band, wash("#5d0624", .52), 2 + t * 5);
      line(c, band, wash("#ff9b68", .54), 1.6);
    }
    for (let j = 0; j <= 40; j++) {
      const v = j / 40;
      const ink = v < .24 ? "#350c28" : v > .65 ? "#ffa478" : "#ff6842";
      line(c, path(v), wash(ink, .21 + rand() * .28), 1.54);
      if (j % 5 === 1) line(c, path(v, rand() * .44, .54 + rand() * .77), wash(straw, .32), .68);
    }
    for (let t = .37 + .25 * rand(); t < 1.3; t += .3 + .15 * rand()) {
      const [x, y] = at(i + .23, t), [x1, y1] = at(i + .23, t + .04);
      const centre = oval(x, y, 4 + t * 10, 1 + 3.2 * t, Math.atan2(y1 - y, x1 - x));
      fill(c, centre, "#541839");
      line(c, centre, wash("#ffc68f", .6), .85);
    }
    line(c, path(.05), "#4b1024", 3);
    line(c, path(.95), "#ffb080", 1.5);
    c.restore();
  }
  light(c, 728, 416, 84, 108, "#da331c", .58);
  light(c, 952, view.tall ? 592 : 537, 162, 114, black, .82);
}

// Foreshorten the film's dendritic tree along the valley. The axon
// dwindles into the distance, while the near branches run off the page.
function nerve(c: Pen) {
  const rand = brushRandom(765);
  const soma = new Path2D(`M321 424Q347 450 358 430L367 415Q363 429 378 434Q387 439 405 439
    Q379 449 383 457Q387 470 410 476Q393 473 382 478Q371 486 375 496Q366 481 348 482
    Q334 479 322 491Q331 479 322 467Q313 459 295 454Q317 456 323 448Q329 440 321 424Z`);
  // Trace both banks of each branch around a narrowing midline.
  const main = new Path2D(), twigs = new Path2D(), banks = new Path2D();
  function stream(path: Path2D, width: number, ...points: number[]) {
    let x = points[0], y = points[1];
    const other: [number, number][] = [];
    path.moveTo(x, y);
    banks.moveTo(x, y);
    for (let j = 2; j < points.length; j += 2) {
      const a = points[j], b = points[j + 1], last = j + 2 === points.length;
      const u = last ? a : (a + points[j + 2]) / 2, v = last ? b : (b + points[j + 3]) / 2;
      banks.quadraticCurveTo(a, b, u, v);
      for (let k = 0; k < 17; k++) {
        const t = k / 17, f = 1 - t;
        const r = width * (1 - (j - 2 + 2 * t) / (points.length - 2)) ** .87 * (.83 + .08 * rand());
        const px = f * f * x + 2 * t * f * a + t * t * u, py = f * f * y + 2 * t * f * b + t * t * v;
        const angle = Math.atan2(f * (b - y) + t * (v - b), f * (a - x) + t * (u - a));
        const dx = r * Math.sin(angle), dy = r * Math.cos(angle);
        path.lineTo(px + dx, py - dy);
        other.push([px - dx, py + dy]);
      }
      x = u; y = v;
    }
    path.lineTo(x, y);
    for (const point of other.reverse()) path.lineTo(...point);
    path.closePath();
  }
  stream(main, 6.4, 366,448, 402,441, 424,431, 426,417, 454,410, 485,413, 508,399, 556,399,
    567,382, 586,379, 590,363, 616,352, 632,344);
  stream(main, 5.2, 353,454, 324,435, 313,402, 284,390, 268,370, 252,366);
  stream(main, 4.4, 353,451, 362,424, 377,394, 371,383, 365,371);
  stream(main, 5.7, 351,457, 300,450, 268,463, 227,454, 209,443, 173,448, 138,422, 105,416, 83,399);
  stream(main, 6.1, 345,463, 322,495, 294,497, 270,528, 244,536, 213,561,
    ...(view.tall ? [195,568, 174,597] : []));
  stream(main, 7, 355,464, 378,497, 374,528, 386,556,
    ...(view.tall ? [373,582, 340,603, 333,629, 305,652] : []));
  stream(main, 4.8, 362,461, 397,476, 426,474, 465,455, 477,438, 493,432);
  stream(twigs, 2.8, 318.5,418.5, 296,408, 278,417, 250,399, 226,402, 196,379, 116,381);
  stream(twigs, 2, 287,412.5, 258,427, 231,414, 181,427, 159,413);
  stream(twigs, 2, 369.5,409, 395,383, 400,369, 414,365);
  stream(twigs, 1.9, 284,456.5, 255,448, 250,438, 219,433);
  stream(twigs, 1.7, 191,445.5, 139,446, 125,472, 92,470);
  stream(twigs, 1.5, 218,448.5, 205,434, 174,435, 134,413, 122,394);
  stream(twigs, 2.7, 247.5,458.5, 205,469, 181,495, 144,488, 123,507, 65,512);
  stream(twigs, 2.3, 318,491, 298,479, 258,481, 221,501, 183,499, 154,522, 122,514);
  stream(twigs, 2.3, 282,512, 252,506, 217,534, 195,533, 166,550);
  stream(twigs, 2.1, 324,487, 331,509, 311,519, 301,546,
    ...(view.tall ? [274,571, 251,573, 241,601, 215,610] : []));
  stream(twigs, 2.6, 374,497, 393,507, 420,492, 451,506);
  stream(twigs, 2, 411.5,475, 437,484, 449,476, 475,482);
  stream(twigs, 1.4, 445.5,464.5, 456,444, 468,440, 466,428);
  stream(twigs, 1.3, 308,496, 291,486, 272,501, 251,496);
  stream(twigs, 1.2, 211,390.5, 205,406, 191,398, 176,413, 148,399);
  stream(twigs, 1.4, 298.5,396, 308,390, 294,380, 296,367, 287,363);
  stream(twigs, 1.6, 376,512.5, 356,510, 343,534, 318,555,
    ...(view.tall ? [317,585, 282,612, 268,643] : []));
  if (view.tall) {
    stream(twigs, 2.2, 383,558, 362,566, 347,592, 323,598, 311,617, 282,647);
    stream(twigs, 1.4, 298,547, 286,547, 254,566, 224,566, 210,587);
    stream(twigs, 1.4, 342,605, 314,624, 302,643);
  }
  light(c, 318, 472, 252, 145, teal, .36);
  soft(c, 7, () => line(c, banks, wash("#04bfe5", .67), 11));
  line(c, banks, "#2997bb", .72);
  tint(c, twigs, c.createLinearGradient(109, 411, 490, 511), "#2e789c", ice, "#3f96ac");
  const water = c.createRadialGradient(358, 450, 3, 358, 450, 259);
  [white, ice, "#a4eeff", "#6bd3ec", teal].forEach((ink, i) => water.addColorStop(i / 4, ink));
  c.fillStyle = water;
  c.fill(main);
  line(c, banks, wash(white, .48), .48);
  c.fillStyle = water;
  c.fill(soma);
  light(c, 355, 455, 140, 75, ice, .2);
  const core = oval(354, 455, 16, 14, -.62);
  tint(c, core, c.createRadialGradient(360, 448, 1, 354, 455, 17), ice, teal, "#126492", indigo, teal);
  line(c, core, "#227694", 1.2);
  dot(c, 351, 457, 5, wash(indigo, .77));
  for (let i = 0; i < 195; i++) {
    const a = turn * rand(), r = 24 + 62 * rand() ** 2;
    dot(c, 352 + 1.3 * r * Math.cos(a), 455 + .68 * r * Math.sin(a), .4 + 1.4 * rand() ** 2, wash(white, .27 + .4 * rand()));
  }
  light(c, 225, 425, 240, 137, indigo, .39);
  light(c, 408, 493, 178, 108, indigo, .28);
}

// Fringes of firs like the stands at the foot of the film's landscape.
function woods(c: Pen) {
  const rand = brushRandom(912);
  for (const side of [-1, 1]) {
    c.save();
    if (side > 0) { c.translate(960, 0); c.scale(-1, 1); }
    const slope = view.tall ? (side > 0 ? 1.55 : .76) : .61;
    const span = view.tall ? (side > 0 ? 126 : 300) : 220;
    const ridge = (x: number) => (side > 0 ? 471 : 431) + x * slope + 8 * Math.sin(x / 19);
    const base = new Path2D();
    for (let x = -10; x <= span; x += 2) base.lineTo(x, ridge(x) + rand() * 7);
    base.lineTo(span, view.tall ? 675 : 610);
    base.lineTo(-10, view.tall ? 675 : 610);
    fill(c, base, black);
    for (let i = 0; i < (view.tall ? span * .47 : 86); i++) {
      const x = rand() * (span - 8), y = ridge(x) + 11;
      const h = (side > 0 ? 61 : 89) * (1 - x / (span + 57)) * (.36 + .8 * rand());
      const p = new Path2D();
      const lean = (rand() - .5) * 4;
      const ink = i % 3 ? black : "#0c2031";
      line(c, `M${x + lean} ${y - h}L${x} ${y}`, ink, .016 * h);
      for (let j = 0; j <= 14; j++) {
        const v = j / 14, a = x + lean * (1 - v), b = y - h * (1 - v);
        for (const sign of [-1, 1]) {
          const d = sign * h * (.016 + .12 * v) * (.62 + .76 * rand());
          p.moveTo(a, b - .06 * h);
          p.lineTo(a + d * .43, b);
          p.lineTo(a + d * .38, b - .036 * h);
          p.lineTo(a + d, b + .058 * h);
          p.lineTo(a + d * .61, b + .042 * h);
          p.lineTo(a + d * .93, b + .081 * h);
          p.lineTo(a, b + .061 * h);
          p.closePath();
        }
      }
      fill(c, p, ink);
    }
    c.restore();
  }
}

// A few close mitochondria, curved as they turn round the nucleus.
// Each crista folds inwards, leaving a passage to the next.
function nearMitochondrion(c: Pen, x: number, y: number, size: number, a: number) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(size / 60, size / 60);
  const body = new Path2D("M-30 0C-32-16-10-18 1-13C13-8 32-11 30 3C28 16 11 18 1 13C-10 7-27 18-30 0Z");
  const ink = "#892333";
  line(c, body, ink, 3.7);
  tint(c, body, c.createLinearGradient(6, -13, -4, 13), "#ffad65", "#db502a", "#912032", "#ff873e");
  c.clip(body);
  const folds = "M-25 0C-25-9-18-10-16-9C-13-7-15 4-12 3C-9 2-12-9-8-9S-5 4-2 5C2 6-2-7 2-6S4 7 8 7C10 7 8-4 11-4C16-4 12 8 16 7S16-4 21-3C30-1 24 11 14 11Q7 12-1 8C-7 4-24 13-25 0Z";
  fill(c, folds, "#611d27");
  line(c, folds, "#ffbd79", 1.8);
  line(c, body, wash(straw, .77), 3);
  light(c, 16, -6, 28, 17, gold, .42);
  grain(c, body, .27);
  c.restore();
}

function contents(c: Pen) {
  const rand = brushRandom(675);
  // The deeper organelles take on the amber of the cytoplasm.
  for (let i = 0; i < 76; i++) {
    const a = turn * rand(), d = 53 + 92 * rand();
    bloom(c, d * Math.cos(a), d * Math.sin(a), 6 + 17 * rand(), 8 + 18 * rand(),
      [fire, straw, "#ac2529", gold][i % 4], .09 + .14 * rand(), 1 + i);
  }
  c.save();
  c.globalCompositeOperation = "multiply";
  for (const [x, y, length, angle] of [
    [-120,8,29,1.6], [-75,-86,36,-.63], [-11,-72,34,.42], [59,-51,32,.83],
    [74,20,39,1.2], [54,54,31,-.91], [-3,91,33,-.07], [-21,-107,46,.14],
  ]) mitochondrion(c, x, y, length, { angle, t: length * .14, alpha: .54 });
  c.restore();
  for (let i = 0; i < 1460; i++) {
    const a = turn * rand(), d = 146 * Math.sqrt(rand());
    const x = d * Math.cos(a), y = d * Math.sin(a), size = .31 + rand() ** 9 * 4.1;
    dot(c, x, y, size, wash(i % 3 ? "#991e22" : white, .16 + .51 * rand()));
    if (size > 2) dot(c, x + .2 * size, y - .37 * size, size * .48, wash(white, .8));
  }
  nearMitochondrion(c, -77, 90, 43, .41);
  nearMitochondrion(c, -100, -49, 32, -1.09);
  nearMitochondrion(c, 102, -12, 61, -1.95);
  nearMitochondrion(c, 49, -84, 45, -2.79);
  nearMitochondrion(c, 31, 93, 51, -.52);

  // Ribosomes follow the outer face of each fold of rough endoplasmic reticulum.
  for (let i = 0; i < 5; i++) {
    const p = new Path2D();
    const start = 1.55 + .18 * i, end = 4.11 - .15 * i;
    for (let j = 0; j <= 125; j++) {
      const a = start + (end - start) * j / 125;
      const d = 66 + i * 6 + 1.6 * Math.sin(8 * a - .5 * i) + Math.cos(13 * a);
      const x = -19 + d * Math.cos(a), y = 7 + d * Math.sin(a);
      p.lineTo(x, y);
      if (j % 3 === 0) dot(c, x + 2.7 * Math.cos(a), y + 2.7 * Math.sin(a), .7 + .5 * rand(), "#532033");
    }
    line(c, p, "#742337", 4.5);
    line(c, p, fire, 2.4);
    line(c, p, straw, 1);
  }
  light(c, -41, 29, 116, 112, "#55122e", .73);
  nucleus(c, -19, 7, 125, { t: 4 });
  c.save();
  c.globalCompositeOperation = "multiply";
  tint(c, oval(-19, 7, 62), c.createRadialGradient(6, -19, 2, -18, 7, 63),
    ice, "#24daff", "#006ab9", "#121c54", "#1a6fa8");
  c.restore();
  light(c, 16, -30, 45, 31, ice, .68);
  light(c, -54, 26, 61, 74, "#14103f", .62);
  fill(c, "M-74 28C-62 58-23 79 15 54Q-43 81-74 28", wash(ice, .57));
  grain(c, oval(-19, 7, 61), .14);
}

// Sky above, the inverted shadow of the mountain below. The rim nearly
// disappears where light is passing through from the eastern sky.
function reflections(c: Pen, body: Path2D) {
  const shade = c.createRadialGradient(0, 0, 84, 0, 0, 146);
  shade.addColorStop(0, wash(black, 0));
  shade.addColorStop(.64, wash("#471631", .24));
  shade.addColorStop(.89, wash(indigo, .72));
  shade.addColorStop(1, wash(teal, .57));
  c.fillStyle = shade;
  c.fill(body);
  light(c, -70, -102, 175, 89, "#588cde", .6);
  light(c, 95, 78, 145, 135, gold, .73);
  light(c, 95, 25, 111, 99, fire, .22);
  light(c, 106, 55, 66, 79, white, .91);
  light(c, -42, 126, 112, 60, fire, .98);
  light(c, -110, -63, 63, 84, "#84e8ff", .32);
  light(c, 69, 117, 117, 36, "#ff9704", .91);
  light(c, 104, 78, 58, 86, "#fff667", .82);
  // A reflection of the last ridge through the dome.
  const sky = new Path2D("M-127-18C-106-147 45-179 117-49Q78-85 48-77L23-65L6-72L-10-71L-29-82L-50-70L-58-73L-70-58L-84-61L-90-54L-113-39Z");
  tint(c, sky, c.createLinearGradient(-40, -140, 4, -63), wash(ice, .57), wash(ice, .24), wash(white, .07));
  fill(c, "M-118-44C-88-141 39-155 98-80C38-140-68-120-97-61L-108-55Z", wash(white, .79));
  fill(c, "M-105-37Q-96-80-30-100Q-62-88-76-58L-81-56L-90-41ZM-95-30L-79-47L-86-32Z", wash(white, .57));
  fill(c, "M-136 12Q-129 96-68 119Q-134 82-136 12M7 133Q96 123 126 39Q120 80 82 113L51 125Z", wash(straw, .8));
  fill(c, "M-106 97Q-60 135-12 127L-33 121L-55 119L-79 105L-72 116ZM-24 132L-7 129L9 122L25 127L53 121L30 132Z", wash(indigo, .49));
  fill(c, "M116-62Q150-7 114 58Q135-1 116-62M-134-6Q-116-96-43-127Q-121-102-134-6", white);
  const rim = c.createLinearGradient(-57, -131, 75, 131);
  [ice, "#517697", "#6e3035", gold, straw, white, "#ffad32"].forEach((ink, i) => rim.addColorStop(i / 6, ink));
  c.strokeStyle = rim;
  c.lineWidth = 9;
  c.stroke(body);
  line(c, body, wash(white, .72), 3.4);
  c.save();
  c.globalCompositeOperation = "screen";
  light(c, 98, 64, 85, 89, "#ff9813", .93);
  light(c, -96, -84, 101, 70, "#8cdafa", .52);
  light(c, -63, -116, 69, 28, white, .53);
  light(c, 7, 101, 138, 64, "#f1520c", .19);
  c.restore();
}

// The amber body from the rolling shot. The little cell turns towards the summit.
function cell(c: Pen, x: number, y: number, r: number) {
  c.save();
  c.translate(x, y);
  c.scale(r / 146, r / 146);
  const small = r < 50, body = oval(0, 0, 146);
  light(c, 17, -2, 221, 220, gold, small ? .6 : .36);
  light(c, 75, 12, 159, 202, fire, .62);
  light(c, -64, -73, 146, 145, "#75bde5", .56);
  line(c, body, "#321531", 4);
  tint(c, body, c.createRadialGradient(62, -37, 2, 4, 0, 151),
    white, straw, gold, "#f66d27", "#941d29", "#492039");
  c.save();
  c.clip(body);
  c.save();
  if (small) c.rotate(Math.PI);
  contents(c);
  c.restore();
  reflections(c, body);
  grain(c, body, .28);
  c.restore();
  c.globalCompositeOperation = "screen";
  light(c, 128, 67, 83, 63, gold, .73);
  light(c, 134, 52, 35, 39, white, .75);
  c.restore();
}
