// The six-toed cat. The underside and thumb follow Brian0918's public-domain
// Male polydactyl grey house cat - thumb.jpg and - right front paw.jpg
// on Wikimedia Commons. Spread the curled toes against the glass to see the pads.
import { brushRandom, dot, fill, grain, line, type Pen } from "../../sims/illustration";
import { shelve, wash } from "../kit";
import { dark, sun, tooth, view, words, type Tongue } from "../thumbnail-kit";
import { fur, pool, strand, tabby, tint } from "./art/extra-toe";

const ink = "#0c1229", peach = "#ffd4ae", white = "#fff9e2";
const amber = "#ff8d13", fire = "#ff5307";

export function paint(c: Pen, lang: Tongue) {
  shelve("thumb-extra-toe");
  c.save();
  c.lineJoin = c.lineCap = "round";
  dark(c, "#18547b", 724, 198);
  pool(c, 844, 232, 390, 421, "#2c8da7", .39);
  c.save();
  c.translate(249, view.tall ? 169 : 149);
  const scale = view.tall ? .522 : .487;
  c.scale(scale, scale);
  chest(c);
  c.rotate(-.078);
  c.translate(-400, -358);
  ruff(c);
  portrait(c);
  ears(c);
  c.restore();
  c.save();
  if (view.tall) c.transform(1.08, 0, 0, 1.08, -34, -42);
  else c.translate(10, 0);
  paw(c);
  c.restore();
  tooth(c, .18);
  c.translate(view.tall ? 66 : 132, view.tall ? 153 : lang === "en" ? 122 : 154);
  if (lang === "zh") {
    if (view.tall) c.scale(1.08, 1.18);
    else c.scale(.91, 1);
    words(c, 0, [["改一个字母", 80], ["多一个脚趾", 80, 0, sun]]);
  } else {
    c.scale(.83, 1.12);
    words(c, 0, [["ONE LETTER", 74], ["ONE EXTRA TOE", 61, 4, sun]]);
  }
  c.restore();
}

// Feather the old flat crop into the roots of the two extended ears.
function portrait(c: Pen) {
  const head = document.createElement("canvas");
  const { a, b } = c.getTransform();
  const k = Math.hypot(a, b);
  head.width = Math.ceil(1200 * k);
  head.height = Math.ceil(880 * k);
  const p = head.getContext("2d")!;
  p.lineCap = p.lineJoin = "round";
  p.scale(k, k);
  p.translate(200, 0);
  tabby(p);
  p.globalCompositeOperation = "destination-in";
  p.filter = `blur(${13 * k}px)`;
  fill(p, `M-214 232H57Q118 211 122 152L200 107Q355 44 581 114
    L678 179Q709 221 754 219H1010V911H-214Z`, ink);
  c.drawImage(head, -200, 0, head.width / k, head.height / k);
}

// Mirrored pose of the window cat in Andy Li's Cat says hi from the side
// of a bay window 2024-12-29.jpg (Wikimedia Commons, CC0). The white bib
// turns outwards at the shoulder under the foreshortened near foreleg.
function chest(c: Pen) {
  c.save();
  c.scale(2, 2);
  c.translate(-249, -149);
  const shoulder = "M183 161Q160 232 104 278C34 320 20 420 18 521L6 642";
  const body = new Path2D(shoulder + "H704L658 430Q557 359 497 308Q427 255 380 189Z");
  fur(c, 706, 640, 65, 87200, p => {
    p.save();
    p.clip(body);
    tint(p, body, p.createLinearGradient(35, 362, 517, 421), "#223b50", "#41323a", "#182336", "#6f5346", "#262836");
    pool(p, 94, 338, 130, 176, "#567083", .9);
    pool(p, 143, 354, 90, 144, "#161322", .99);
    pool(p, 132, 372, 64, 92, "#0d172c", .99);
    pool(p, 239, 364, 123, 235, "#e0ac7b", .69);
    pool(p, 295, 342, 109, 89, "#f5e6ba", .91);
    pool(p, 368, 329, 98, 152, "#d48853", .57);
    pool(p, 197, 245, 243, 117, "#090f22", .99);
    pool(p, 257, 293, 114, 59, "#080d18", .98);
    pool(p, 406, 293, 68, 103, "#f6ad53", .95);
    pool(p, 434, 400, 84, 107, "#111224", .91);
    pool(p, 538, 449, 127, 121, "#e1af72", .91);
    pool(p, 388, 552, 240, 168, "#0a1228", .96);
    pool(p, 30, 434, 68, 254, "#79c4ea", .84);
    p.filter = "blur(7px)";
    line(p, shoulder, wash("#a8e1ff", .74), 21);
    p.restore();
  }, (x, y) => {
    const wave = Math.sin(y * .16 + x * .048) * 5;
    if (x < 132) return [-15 + wave * 1.4, 18 + wave];
    if (x > 398) return [22 + wave, 18 + wave];
    return [(x - 197) * .11 + wave, 24 + wave];
  });
  pool(c, 180, 306, 172, 62, ink, .65);
  pool(c, 257, 475, 311, 179, ink, .72);
  c.restore();
}

// Complete the two cropped ear tips from Marko Blažević's Cat (Unsplash).jpg,
// 9 March 2017 (Wikimedia Commons, CC0). Coordinates face out to the left.
function ears(c: Pen) {
  for (const near of [false, true]) {
    c.save();
    if (near) c.transform(-1, 0, 0, 1, 780, 6);
    c.translate(29, -75);
    const ear = new Path2D(`M97 283C36 228 17 87 38 36C46 9 58 6 80 20
      Q160 63 243 186Q194 197 190 230Q140 240 97 283Z`);
    fur(c, 255, 286, near ? 452 : 94, 23700, p => {
      p.save();
      p.clip(ear);
      tint(p, ear, p.createLinearGradient(30, 99, 198, 229), near ? "#ffc88c" : "#7694ad",
        "#92604a", "#e3a876", "#633c36", "#182137");
      fill(p, `M102 254Q58 213 49 85Q45 30 65 38C97 47 159 115 184 182Q143 199 102 254`, "#442436");
      pool(p, 96, 101, 68, 110, "#eb7653", .99);
      pool(p, 72, 83, 44, 93, "#ffbd73", .86);
      pool(p, 122, 200, 83, 84, "#0d1024", .97);
      pool(p, 105, 243, 73, 84, near ? "#ffc579" : "#8faac7", .97);
      line(p, "M97 283C36 228 17 87 38 36C46 9 58 6 80 20", wash(near ? peach : "#aedff2", .76), 7);
      p.restore();
    }, (x, y) => {
      if (x > 142 || y > 228) return [21, 33];
      if (x < 55 || y < 53) return [-6, -14];
      return [24, -11];
    });
    const rand = brushRandom(near ? 687 : 891);
    for (let i = 0; i < 430; i++) {
      const x = 85 + rand() * 110, y = 268 - (x - 85) * .52 - rand() * 57;
      c.fillStyle = wash(i % 3 ? peach : white, .07 + rand() * .49);
      strand(c, x, y, 11 - (x - 94) * .48, -14 - rand() ** 2 * 57, .26, .011 + rand() * .023);
    }
    c.restore();
  }
}

// Broader locks under the fine hair catch the cold light at the far cheek.
function ruff(c: Pen) {
  const rand = brushRandom(756);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(400, 358);
    c.scale(side, 1);
    for (const [x, y, length, slope] of [
      [260,-135,72,-.36], [265,-107,63,-.45], [284,-81,54,-.36], [268,-52,87,-.46],
      [282,-7,75,-.17], [266,26,97,-.1], [260,54,60,.1], [245,94,90,.12],
      [222,117,88,.35], [214,147,70,.4], [173,178,77,.49], [155,204,66,.55],
    ]) {
      const l = length * (.87 + rand() * .28), bend = rand() * .32 - .21;
      const light = side < 0 ? "#9fcee6" : "#e5a161";
      for (let j = 0; j < 238; j++) {
        const d = (rand() + rand() - 1) * 32;
        const dx = (.4 + rand() * .74) * (l - Math.abs(d) * 1.1);
        c.fillStyle = wash(j % 4 ? ink : light, .09 + rand() * .47);
        strand(c, x - 14 * rand(), y + d, dx, dx * slope - d * .37 + 17 * rand(), bend, j < 64 ? .066 : .012);
      }
    }
    c.restore();
  }
}

// Four toe pads fan out above the lobed main pad. The smaller dewclaw
// is tucked against the inside of the wrist, behind the extra digit.
const toes = [
  [537, 152, -.57, .99], [615, 105, -.31, 1.06], [708, 94, .21, 1.09], [794, 157, .48, 1.01],
  [546, 358, -.51, .76], [450, 258, -.71, 1.18],
];
const mitten = new Path2D(`M451 688C525 520 619 477 537 404Q507 383 511 334
  C432 333 373 253 408 218C444 180 475 201 518 252
  C466 151 478 58 563 107C546 19 631 1 659 75
  C674 1 774 15 762 111C835 58 875 150 844 221
  C837 320 844 358 788 411Q757 451 745 671Z`);

function glove(c: Pen) {
  c.save();
  c.clip(mitten);
  tint(c, mitten, c.createLinearGradient(492, 200, 839, 294), peach, white, "#c4cdda", "#55809d", "#213553");
  pool(c, 700, 602, 236, 233, ink, .96);
  pool(c, 773, 385, 178, 270, ink, .66);
  pool(c, 632, 410, 133, 241, "#ffeabd", .72);
  pool(c, 650, 504, 216, 123, "#202b45", .87);
  pool(c, 655, 467, 113, 184, "#94a6b8", .52);
  pool(c, 524, 326, 78, 109, "#623341", .88);
  pool(c, 679, 184, 194, 115, "#21172b", .99);
  pool(c, 684, 343, 179, 121, "#273550", .96);
  pool(c, 748, 426, 134, 180, "#0e1d39", .87);
  pool(c, 851, 317, 47, 182, "#309bbc", .59);
  pool(c, 573, 429, 64, 173, "#f3c094", .94);
  // Where two toes meet, long tufts fan over the darker parting.
  fill(c, `M542 79Q564 112 597 172L611 215Q577 128 552 145Z
    M645 26Q679 105 656 171Q649 136 641 128Z
    M762 49Q751 115 734 170Q757 144 782 105Z`, wash("#2a1022", .77));
  for (const [i, [x, y, angle, size]] of toes.entries()) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(size, size);
    pool(c, 22, 23, 66, 84, "#231328", .99);
    pool(c, -14, 12, 62, 65, "#643d51", .87);
    pool(c, -12, -9, 60, 92, white, .89);
    pool(c, -12, -44, 67, 69, i === 5 ? "#ffaf26" : white, .94);
    pool(c, 28, 42, 41, 48, ink, .78);
    pool(c, 4, 11, 51, 69, "#723349", .96);
    c.restore();
  }
  pool(c, 681, 298, 151, 118, "#453044", .95);
  pool(c, 534, 324, 49, 74, "#fff8db", .99);
  pool(c, 517, 255, 42, 87, "#f0a052", .94);
  pool(c, 515, 281, 32, 57, "#653530", .76);
  pool(c, 429, 227, 113, 101, "#fffabc", .97);
  pool(c, 450, 262, 85, 84, amber, .8);
  pool(c, 502, 301, 64, 45, "#772c16", .97);
  pool(c, 517, 260, 29, 43, "#613023", .95);
  pool(c, 478, 325, 66, 25, "#ffc760", .92);
  pool(c, 505, 226, 48, 58, "#521e2e", .73);
  c.restore();
}

function paw(c: Pen) {
  pool(c, 641, 342, 356, 404, ink, .8);
  pool(c, 431, 235, 125, 136, ink, .98);
  pool(c, 450, 232, 109, 136, ink, .89);
  pool(c, 396, 245, 70, 142, ink, .94);
  pool(c, 449, 253, 82, 83, fire, .26);
  fur(c, 878, 664, 159, 97000, glove, (x, y) => {
    if (y > 378) return [(x - 681) * .12, -23];
    if (x < 519 && y > 263) return [(x - 547) * .16, (y - 263) * .24];
    if (y > 213 && x > 565) return [(x - 686) * .17, (y - 301) * .2 - 5];
    const [tx, ty] = toes.reduce((a, b) => Math.hypot(x - a[0], y - a[1]) < Math.hypot(x - b[0], y - b[1]) ? a : b);
    return [(x - tx) * .29 + (tx - 681) * .04, (y - ty) * .18 - 11];
  });
  for (const [i, [x, y, angle, size]] of toes.entries()) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(size, size);
    pad(c, i, new Path2D(print[i]));
    c.restore();
  }
  c.save();
  c.translate(671, 268);
  c.rotate(.055);
  c.scale(1.1, 1.07);
  pad(c, 6, new Path2D(`M-87 17Q-86-4-64-18C-53-26-52-60-29-67Q-17-70-6-66
    C21-59 34-90 51-44Q58-26 70-17C97 4 100 36 76 50Q58 61 30 53
    Q-2 81-32 54C-49 49-83 68-87 17Z`));
  c.restore();
}

const print = [
  "M-29-7C-24-33-8-41 6-37C27-33 30-14 29 8C27 34 10 43-6 38Q-36 29-29-7Z",
  "M-32 4C-33-24-20-41 2-40C18-40 29-22 31 3Q32 38 9 41C-10 43-31 32-32 4Z",
  "M-32-5C-27-30-15-44 5-42C26-41 36-18 30 9C24 35 7 41-6 41C-27 41-36 18-32-5Z",
  "M-31 5C-31-27-14-41 6-38C24-35 33-18 29 9C24 33 1 42-13 36Q-31 30-31 5Z",
  "M-28 8C-25-20-9-36 9-35Q37-35 26 11C17 42-31 48-28 8Z",
  "M-33 4C-33-22-20-42 0-41C23-40 36-24 35 2C34 26 20 42-3 41C-19 40-32 28-33 4Z",
];

// The fine folds and the colour of the pads follow Harald Falk's public-domain
// 2010-03-14-Mangos Pfote.JPG on Wikimedia Commons.
function pad(c: Pen, i: number, shape: Path2D) {
  const hot = i === 5, palm = i === 6;
  const w = palm ? 93 : 32, h = palm ? 73 : 40;
  const shade = hot ? "#d04507" : "#57273e";
  pool(c, 2, 10, w * 1.8, h * 1.66, hot ? fire : "#291430", .87);
  if (hot) pool(c, 0, 0, 87, 85, amber, .87);
  line(c, shape, wash(shade, .46), 2.6);
  tint(c, shape, c.createRadialGradient(-w * .26, -h * .4, 2, 0, 0, w * 1.28),
    ...(hot ? ["#fff887", "#ffcc20", "#ff9a05", "#ff6403", "#d53d04"] : ["#ffd0af", "#ff9989", "#ea6165", "#a43f59", "#602a41"]));
  c.save();
  c.clip(shape);
  pool(c, w * .62, h * .56, w, h * .88, hot ? amber : "#633453", .75);
  pool(c, -w * .7, 5, w * .39, h, hot ? white : peach, .42);
  if (palm) {
    pool(c, -50, 22, 39, 34, "#ffac8d", .87);
    pool(c, 49, 19, 37, 47, "#f97775", .86);
    pool(c, 5, -58, 12, 33, "#69243f", .42);
    pool(c, -26, 48, 15, 30, "#5e1432", .62);
    pool(c, 29, 49, 14, 39, "#3d1330", .62);
    pool(c, 2, 27, 34, 28, "#ff8e7a", .67);
    pool(c, -60, -3, 22, 12, white, .49);
    pool(c, -25, -52, 15, 7, white, .46);
  }
  pool(c, w * .28, h * .86, w * .6, h * .24, hot ? "#ffca20" : "#fe7283", .5);
  const rng = brushRandom(i + 494);
  for (let k = 0; k < (palm ? 17 : 12); k++) {
    const x = w * (rng() - .9), y = h * (rng() * .62 - .92);
    const l = 4 + rng() * 14;
    const fold = `M${x} ${y}q${l * .6} -3 ${l} -2q${-l * .37} .5 ${-l} 2`;
    fill(c, fold, wash(shade, rng() * .28));
  }
  pool(c, -w * .48, -h * .44, w * .32, h * .24, white, .51);
  for (let j = 0; j < w * 22; j++) {
    const x = (rng() * 2 - 1) * w, y = (rng() * 2 - 1) * h;
    dot(c, x, y, rng() * .47 + .18, wash(j % 2 ? white : shade, rng() * .34));
  }
  grain(c, shape, .35);
  c.restore();
  // Fine wisps over the skin, gathered in locks around the recesses.
  for (let j = 0; j < (palm ? 73 : 29); j++) {
    const a = rng() * Math.PI * 2, u = Math.cos(a), v = Math.sin(a);
    const bend = rng() * .6 - .3, length = 5 + rng() * 13;
    if (palm && v < 0) continue;
    for (let k = 0; k < 9; k++) {
      const x = u * (w + 5) + rng() * 9 - 4, y = v * (h + 4) + rng() * 9 - 4;
      const l = length * (.32 + rng());
      const color = hot ? "#fff697" : v > .45 || palm ? "#b9acb4" : peach;
      c.fillStyle = wash(k % 3 ? color : shade, .05 + rng() * .45);
      strand(c, x, y, -u * l + 3 * v, -v * l - 5 * u, bend, .015 + rng() * .045);
    }
  }
  if (hot) {
    // The Hw allele in the film, shown in the A to G orientation.
    pool(c, -4, -8, 62, 72, "#ffb523", .51);
    pool(c, 1, -2, 29, 30, "#dc3900", .76);
    c.rotate(.61);
    c.font = "900 56px " + getComputedStyle(document.documentElement).getPropertyValue("--serif");
    c.textBaseline = "alphabetic";
    c.textAlign = "center";
    c.fillStyle = "#ffffdf";
    c.shadowColor = "#fff775";
    c.shadowBlur = c.getTransform().a * 5;
    c.fillText("G", 0, 20);
  }
}
