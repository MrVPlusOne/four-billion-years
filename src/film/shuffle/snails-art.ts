// Looking out across the lake, then straight down through the shallows.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, H, W, cached, faded, ground, lerp, mix, wash } from "../kit";

const { sin, cos, PI } = Math;
const teal = mix(C.membrane, C.ok, .56), deep = mix(C.membrane, C.ink, .47);
const ochre = mix(C.energy, C.selfish, .36), umber = mix(ochre, C.ink, .68);
const olive = mix(C.ok, C.energy, .42), page = new Path2D("M0 0H960V540H0Z");

// Potamopyrgus antipodarum, dorsal view. Contour, sutures and pigment
// after nmacelko2, iNaturalist photo 63059191 (CC0), in photo coordinates.
const shell = () => cached("mud snail", () => plate(640, 318, c => {
  c.translate(-560, -370);
  const rand = brushRandom(962);
  const foot = new Path2D("M718 580Q723 628 798 646Q932 674 1039 675Q1087 673 1111 650Q1130 657 1131 643L1138 617Q1188 600 1182 576Q1180 528 1142 548L1108 525Z");
  fill(c, foot, mix(umber, C.dead, .53));
  c.save(); c.clip(foot);
  bloom(c, 937, 613, 265, 55, umber, .79, 34);
  bloom(c, 1100, 645, 85, 24, C.ink, .57, 13);
  const snout = new Path2D("M1076 561C1119 578 1155 513 1177 555Q1195 595 1157 606Q1121 618 1123 646Q1100 643 1090 620Z");
  fill(c, snout, C.ink);
  bloom(c, 1142, 567, 22, 20, C.dead, .24, 33);
  for (let j = 0; j < 155; j++) {
    const x = 1103 + rand() * 78, y = 538 + rand() * 87;
    dot(c, x, y, 1 + rand(), wash(C.paper, rand() * .27));
  }
  for (let j = 0; j < 27; j++) line(c, `M${767 + j * 7} ${617 + j * 1.63}l6 -12`, wash(umber, .33), 1.5);
  grain(c, foot, .47);
  c.restore();
  line(c, foot, C.ink, 3);
  const shape = new Path2D("M575 541Q574 531 587 523Q599 500 627 497Q648 478 675 477Q701 454 731 451Q786 410 837 413Q889 374 963 389C1024 403 1066 472 1087 499Q1135 549 1128 594C1120 630 1071 673 1012 669Q952 664 910 617Q843 645 781 602Q741 610 695 582Q667 580 643 566Q617 568 595 555Q583 553 575 541Z");
  fill(c, shape, mix(umber, ochre, .23));
  c.save(); c.clip(shape);
  bloom(c, 825, 567, 528, 92, C.ink, .77, 9);
  bloom(c, 906, 429, 227, 86, ochre, .55, 61);
  bloom(c, 1024, 548, 138, 209, C.selfish, .27, 23);
  bloom(c, 1087, 633, 138, 64, ochre, .4, 12);
  fill(c, "M568 536Q670 420 855 377L949 363L955 398C876 399 876 456 808 451Q726 462 568 536Z", wash(C.energy, .37));
  // Follow the growth lines of each whorl. The furrows catch the darkest ink.
  for (const [x, y, w, h, dx] of [[587, 522, 40, 35, 8], [627, 497, 48, 69, 16],
    [675, 477, 56, 105, 20], [731, 451, 106, 151, 50], [837, 413, 218, 204, 73]]) {
    const crease = `M${x} ${y}q${-w * .26} ${h * .68} ${dx} ${h}`;
    line(c, crease, wash(C.ink, .54), 12);
    line(c, crease, C.ink, 3.5);
    for (let j = 0; j < w; j += 3 + 5 * rand()) {
      const k = j / w, up = y - 17 * sin(PI * k) - 29 * k;
      const p = new Path2D();
      p.moveTo(x + j, up);
      p.bezierCurveTo(x + j - .2 * w, y + h * .35, x + j - w * .08, y + h * .9, x + dx + j, y + h + 56 * k);
      line(c, p, wash(rand() > .42 ? C.paper : C.ink, .09 + .19 * rand()), 1 + 1.5 * rand());
    }
  }
  line(c, "M1048 450Q1057 482 1089 518Q1140 585 1089 626", wash(ochre, .65), 13);
  for (let j = 0; j < 1100; j++) {
    const x = 575 + 548 * rand(), y = 389 + 280 * rand();
    dot(c, x, y, .6 + 3 * rand() ** 4, wash(j % 3 ? C.paper : C.ink, y < 580 - .34 * (x - 576) ? .55 : .21));
  }
  c.restore();
  grain(c, shape, 1);
  line(c, shape, C.ink, 4);
  line(c, "M631 500Q660 479 672 481M739 454Q785 418 831 417M842 414Q895 379 951 393", wash(C.paper, .7), 4);
}));

/** Size measures the shell alone. The tentacles reach beyond the snout. */
export function snail(c: Pen, x: number, y: number, size: number, angle: number, t: number) {
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(size / 556, size / 556);
  c.translate(-853, -528);
  for (const side of [-1, 1]) {
    const curl = sin(t * 1.86 + side) * 24;
    const tentacle = side < 0
      ? `M1121 558Q1129 481 ${1194 + curl} 376Q1139 489 1136 566Z`
      : `M1113 622Q1152 680 1251 ${726 + curl}Q1154 671 1124 615Z`;
    fill(c, tentacle, mix(C.dead, C.ink, .38));
    line(c, tentacle, C.ink, size < 95 ? 7 : 2.3);
  }
  c.drawImage(shell(), 560, 370, 640, 318);
  c.restore();
}

function mountains(c: Pen) {
  const rand = brushRandom(791);
  // Snow holds in the gullies, interrupted by broken runs of rock.
  const range = new Path2D("M-4 180L96 120L115 134L141 115L179 128L215 90L228 94L241 77L249 81L256 73L273 102L296 119L318 114L349 139L366 130L387 132L417 106L422 111L432 102L442 101L467 74L476 76L489 56L495 60L511 37L524 68L543 81L552 101L570 93L581 112L596 108L622 135L640 129L647 139L675 119L700 116L711 95L724 94L743 74L751 86L768 87L782 99L817 109L825 125L841 116L852 122L874 99L965 145V241H-4Z");
  fill(c, range, mix(deep, C.paper, .58));
  c.save(); c.clip(range);
  bloom(c, 432, 108, 339, 93, deep, .48, 17);
  bloom(c, 764, 132, 205, 74, C.membrane, .41, 28);
  fill(c, "M511 36L512 85L599 184L552 155L519 109L526 132L501 105L496 75L448 132L479 92L476 73ZM256 71L245 105L250 119L280 143L268 139L303 169L330 178L293 129L259 106ZM744 75L754 107L748 117L823 189L780 118L794 129L768 95Z", wash(deep, .76));
  fill(c, "M105 111L146 131L153 130L178 160L201 144L192 157L226 115L213 146L239 116L232 125L249 90L255 74L268 113L281 119L283 130L307 151L301 139L339 169L327 146L369 157L393 143L420 165L411 145L463 97L454 119L495 71L510 42L518 89L536 98L551 125L527 115L549 148L538 126L568 151L557 125L583 142L606 164L637 153L657 167L689 129L672 158L714 121L703 142L736 105L742 77L756 103L771 109L763 107L784 132L778 120L806 141L795 126L831 149L890 68V-9H0Z", wash(C.water, .84));
  fill(c, "M255 73L205 118L216 107L180 146L202 101L161 104L235 41ZM511 37L471 95L476 85L412 145L463 89L444 108L436 93L481 47ZM741 76L694 113L702 110L663 143L705 79Z", C.card);
  for (let i = 0; i < 970; i++) {
    const x = rand() * W, y = 61 + 130 * rand(), k = ((x + 15) % 249 < 124 ? 1 : -1) * (4 + 18 * rand());
    line(c, `M${x} ${y}l${k * .31} 6l${k * .1} 4l${k * .7} 12`, wash(i % 4 ? deep : C.paper, .17), .43 + rand() * 1.4);
  }
  bloom(c, 489, 225, 582, 57, C.paper, .82, 56);
  c.restore();
  line(c, range, wash(deep, .48), .9);
  fill(c, "M0 137L117 121L240 154L284 153L380 186L393 184L460 224L543 203L571 204L652 171L711 181L875 152L960 185V241H0Z", wash(deep, .47));
  fill(c, "M0 190L275 184L333 195L410 229L488 235L596 219L674 198L746 200L960 169V241H0Z", wash(C.water, .41));
  for (let j = 0; j < 15; j++) bloom(c, rand() * W, 175 + rand() * 56, 105, 7, C.water, .23, 55 + j);
  for (const [i, path] of [
    "M0 57L74 94L148 153L212 161L320 218L385 226L461 241H0ZM960 95L837 139L803 170L739 178L681 219L549 241H960Z",
    "M0 124L92 161L130 169L219 218L300 234L307 241H0ZM960 100L908 127L854 179L735 225L646 241H960Z",
    "M0 182L85 207L146 236L206 242H0ZM960 177L929 193L888 207L870 224L793 242H960Z",
  ].entries()) {
    const hills = new Path2D(path);
    fill(c, hills, mix(teal, deep, .63));
    c.save(); c.clip(hills);
    bloom(c, 72, 197, 182, 125, olive, .75, 28);
    bloom(c, 940, 172, 192, 66, teal, .61, 12);
    for (let j = 0; j < 490; j++) {
      const x = rand() * W, y = 92 + rand() * 152;
      line(c, `M${x} ${y}l${x > 480 ? -34 : 34} 16`, wash(j % 3 ? C.ink : C.energy, .15), rand() * 4);
    }
    fill(c, hills, wash(C.water, .45 - .22 * i));
    c.restore();
  }
}

function tussock(c: Pen, x: number, y: number, size: number, seed: number) {
  const rng = brushRandom(seed), pine = mix(olive, C.ink, .57);
  for (let j = 0; j < 53; j++) {
    const s = rng() * 2 - 1, dx = size * s, h = size * (.54 + .62 * rng() - .42 * s * s);
    const blade = new Path2D();
    blade.moveTo(x + dx * .3, y);
    blade.quadraticCurveTo(x + dx * .56, y - 1.14 * h, x + dx, y - h * (1 - .7 * s * s));
    blade.quadraticCurveTo(x + dx * .62, y - h, x + dx * .3 - 5, y);
    fill(c, blade, mix(pine, C.energy, rng() ** 2 * .92));
    line(c, blade, wash(umber, .46), .6);
  }
}

const lake = () => cached("mountains", () => plate(W, H, c => {
  c.drawImage(ground("water"), 0, 0, W, H);
  const rand = brushRandom(844);
  bloom(c, 230, -43, 864, 194, C.membrane, .48, 89);
  bloom(c, 722, 172, 456, 98, C.energy, .21, 55);
  for (let i = 0; i < 17; i++) bloom(c, rand() * W, 131 * rand(), 50 + rand() * 140, 4 + rand() * 9, C.paper, .42, i + 1);
  mountains(c);
  c.save(); c.translate(0, 241); c.scale(1, -.84); c.translate(0, -241);
  c.globalAlpha = .47; mountains(c); c.restore();
  const water = new Path2D("M0 241H960V540H0Z");
  c.save(); c.clip(water);
  fill(c, water, wash(teal, .31));
  bloom(c, 475, 300, 646, 54, C.membrane, .56, 3);
  bloom(c, 651, 437, 623, 120, C.reporterA, .44, 12);
  for (let i = 0; i < 1020; i++) {
    const x = rand() * W, y = 241 + 280 * rand() ** 2;
    line(c, `M${x} ${y}q13 -2 ${7 + rand() * 57} 0`, wash(i % 3 ? deep : C.paper, rand() * .42), .6 + rand() * 1.1);
  }
  c.restore();
  bloom(c, 480, 337, 172, 46, C.water, .38, 36);
  for (let j = 0; j < 52; j++) {
    const x = rand() * W, y = 412 + 154 * rand() + 64 * sin(x / 314);
    const r = 11 + rand() * 56;
    fill(c, oval(x, y, r, r * .48, rand() * .5 - .25), wash(j % 3 ? deep : C.paper, .16));
  }
  for (const [x, y, size] of [[31, 505, 164], [90, 542, 108], [153, 565, 75], [944, 559, 134]]) tussock(c, x, y, size, x);
  grain(c, page, .26);
}));

export function vista(c: Pen, t: number) {
  c.drawImage(lake(), 0, 0, W, H);
  const rng = brushRandom(881);
  for (let j = 0; j < 98; j++) {
    const x = 82 + rng() * 797 + 11 * sin(t * .71 + j), y = 251 + rng() ** 1.6 * 218 + 2 * cos(t + j);
    const w = (4 + 43 * rng()) * (.73 + .27 * sin(t * 1.25 + j));
    const calm = Math.min(1, Math.hypot((x - 480) / 175, (y - 336) / 58));
    line(c, `M${x} ${y}q${w * .5} -2 ${w} 0`, wash(C.paper, (.48 + .28 * cos(j + t * .95)) * calm), .9 + rng());
  }
}

function stone(c: Pen, x: number, y: number, w: number, h: number, seed: number) {
  const rand = brushRandom(seed);
  c.save(); c.translate(x, y); c.rotate(.3 * sin(seed * 78)); c.scale(w / 100, h / 100);
  const outline = new Path2D(seed % 3 === 1
    ? "M-96 -28Q-85 -82 -17 -93C28 -106 92 -75 97 -25L94 41Q83 82 51 86Q-8 109 -69 83C-104 65 -105 14 -96 -28Z"
    : "M-96 -31Q-90 -70 -54 -83Q-8 -113 46 -90C110 -63 113 20 80 64Q46 116 -21 96C-66 83 -109 48 -96 -31Z");
  const rock = mix(C.machine, ochre, rand() * .49 + .34);
  fill(c, outline, mix(rock, C.paper, .49));
  c.clip(outline);
  bloom(c, 54, 57, 98, 72, rock, .77, seed + 2);
  bloom(c, -46, -67, 67, 34, C.paper, .57, seed + 5);
  bloom(c, 36, 101, 112, 44, deep, .48, seed + 3);
  fill(c, "M-101 44Q-48 89 31 67Q86 59 96 -25L111 107H-100Z", wash(deep, .26));
  fill(c, "M-94 -1Q-36 -42 42 -40L99 -61L56 -118L-53 -105Z", wash(C.paper, .19));
  line(c, outline, wash(deep, .31), 3);
  if (w > 93) {
    line(c, "M-105 0Q-44 22 -17 55T78 96M-104 -8L-61 14L-42 12L4 54L33 74L72 81", wash(C.paper, .42), .9);
    for (let j = 0; j < 530; j++) {
      const u = rand() * 200 - 100, v = rand() * 200 - 100;
      dot(c, u, v, .13 + .87 * rand() ** 3, wash(j % 2 ? C.ink : C.card, rand() * .46));
    }
  }
  c.restore();
}

const shallows = () => cached("shallows", () => plate(W, H, c => {
  const rand = brushRandom(283);
  fill(c, page, mix(teal, deep, .42));
  for (let i = 0; i < 117; i++) {
    const x = W * rand(), y = H * rand(), r = 17 + 75 * rand() ** 2;
    stone(c, x, y, r, r * (.38 + .65 * rand()), 6221 + i * 233);
  }
  stone(c, 256, 266, 232, 173, 8695);
  stone(c, 709, 267, 218, 194, 2251);
  // A few narrow blades trail along the bottom, across the smaller stones.
  for (const [x, y, dir] of [[-22, 512, 1], [801, 556, 1], [1000, 45, -1], [511, -6, 1]]) {
    for (let j = 0; j < 6; j++) {
      const dx = dir * (66 + rand() * 155), dy = (rand() - .72) * 192;
      const leaf = new Path2D(`M${x} ${y}q${dx * .48} ${dy - 47} ${dx} ${dy}q${-dx * .45} ${-26 - dy * .27} ${-dx} ${-dy}Z`);
      fill(c, leaf, mix(C.ok, olive, rand()));
      line(c, leaf, wash(C.ink, .47), 1);
      line(c, `M${x} ${y}q${dx * .48} ${dy - 34} ${dx} ${dy}`, wash(C.energy, .55), 1.1);
    }
  }
  fill(c, page, wash(C.reporterA, .18));
  bloom(c, 120, 60, 342, 157, C.water, .46, 39);
  bloom(c, 814, 540, 460, 147, teal, .46, 26);
  grain(c, page, .31);
}));

export function stones(c: Pen, t: number) {
  c.drawImage(shallows(), 0, 0, W, H);
  const rng = brushRandom(525);
  for (let i = 0; i < 34; i++) {
    const x = rng() * W + 21 * sin(.56 * t + i), y = rng() * H + 5 * sin(.96 * t + i * 1.1);
    line(c, `M${x} ${y}q38 ${-8 + 4 * sin(.9 * t + i)} 86 -1t58 1`, wash(C.water, .18 + .13 * cos(t + i)), .65 + rng() * 2);
  }
}

// Mesh lines bow toward the pocket in the bottom of the net.
const net = () => cached("net", () => plate(860, 541, c => {
  c.translate(264, 310);
  const hoop = oval(0, 0, 245, 175);
  const bow = "M242 24Q222 128 154 169Q50 248 -88 204Q-211 166 -242 28";
  const mesh = new Path2D(bow + "Z");
  mesh.addPath(hoop);
  c.save(); c.clip(mesh);
  fill(c, mesh, wash(C.water, .67));
  bloom(c, 16, 166, 206, 104, deep, .44, 18);
  for (const side of [-1, 1]) {
    for (let i = -45; i <= 45; i++) {
      const x = i * 13;
      const strand = `M${x} -178Q${x + 210 * side} 36 ${x * .68 + 303 * side} 228`;
      line(c, strand, wash(C.paper, .72), 3.1);
      line(c, strand, wash(deep, .42), 1.05);
    }
  }
  grain(c, mesh, .5);
  c.restore();
  line(c, hoop, deep, 14); line(c, hoop, C.dead, 9); line(c, hoop, C.paper, 3);
  line(c, bow, wash(deep, .54), 1.8);
  for (let i = 0; i < 86; i++) {
    const a = 2 * PI * i / 86;
    line(c, `M${237 * cos(a)} ${167 * sin(a)}L${253 * cos(a)} ${183 * sin(a)}`, umber, 2.1);
  }
  line(c, "M241 0L620 -306", C.ink, 31);
  line(c, "M241 0L620 -306", umber, 27);
  line(c, "M239 -4L613 -306", ochre, 15);
  line(c, "M235 -4L617 -312", wash(C.paper, .57), 3);
  line(c, "M241 0L294 -43", deep, 35);
  line(c, "M234 -5L291 -50", C.machine, 13);
  for (let j = 0; j < 6; j++) line(c, `M${243 + j * 8} ${-23 - j * 6.46}l17 22`, C.water, 2);
}));

export function scoop(c: Pen, t: number, dip: number, lift: number) {
  const x = 474 + 745 * (1 - dip), y = lerp(464, 253, lift);
  c.save(); c.translate(x, y); c.rotate(-.12); c.scale(1, .48 + lift * .52);
  c.drawImage(net(), -264, -310, 860, 541);
  faded(c, 1 - lift, () => fill(c, oval(0, 0, 241, 171), wash(teal, .64)));
  faded(c, Math.min(1, lift * 3), () => {
    c.translate(0, -35 * (1 - lift));
    const rand = brushRandom(62);
    for (let i = 0; i < 65; i++) {
      const a = rand() * 6.28, u = Math.sqrt(rand());
      fill(c, oval(177 * u * cos(a), 28 + 99 * u * sin(a), 1 + 6 * rand() ** 3, 1 + 3 * rand(), a), wash(umber, .49));
    }
    for (const [i, [u, v, a, size]] of [
      [-125, 32, -.67, 74], [40, -39, 2.31, 68], [113, 79, -.08, 63], [0, 94, -.41, 78], [-64, -46, 2.59, 51],
    ].entries()) snail(c, u, v, size, a, t + i);
  });
  c.restore();
  const splash = new Path2D();
  splash.ellipse(x, 478, 242 + 101 * lift, 69 + 58 * lift, -.08, .35, 5.26);
  faded(c, dip * (1 - lift), () => {
    line(c, splash, wash(C.water, .87), 3);
    line(c, oval(x, 493, 266 + 137 * lift, 79 + 61 * lift, -.11), wash(C.paper, .63), 2);
  });
  faded(c, lift, () => {
    for (let i = 0; i < 14; i++) {
      const u = (t * 1.3 + i * .37) % 1, dx = sin(i * 4) * 142;
      fill(c, oval(x + dx, y + 224 - dx * dx * .002 - .12 * dx + 214 * u * u, 2, 4 + 7 * u), wash(deep, .73));
    }
  });
}

// Three different shorelines, with a quiet patch of water for the census.
export function pool(c: Pen, x: number, y: number, r: number, i: number, t: number) {
  const tile = cached(`lake-${i}`, () => plate(312, 312, p => {
    p.translate(156, 156);
    const edge = new Path2D(), rand = brushRandom(7463 * (i + 3));
    for (let j = 0; j < 280; j++) {
      const a = j * PI / 140;
      const u = 124 + 4 * sin(6 * a + i * 3) + 6 * sin(3 * a + 7 * i) + 2 * cos(17 * a) + 4 * rand();
      edge.lineTo(u * cos(a), u * sin(a));
    }
    edge.closePath();
    for (let j = 0; j < 52; j++) {
      const a = j * 2.4, u = 126 + 13 * rand();
      bloom(p, u * cos(a), u * sin(a), 13 + rand() * 8, 8 + rand() * 8, j % 2 ? olive : ochre, .12, j + 8);
    }
    fill(p, edge, mix(teal, C.water, .74));
    p.save(); p.clip(edge);
    bloom(p, 58, 84, 153, 111, C.reporterA, .32, 11);
    bloom(p, -60, -64, 76, 134, C.paper, .5, i + 30);
    line(p, edge, wash(teal, .26), 21); line(p, edge, wash(deep, .4), 5);
    grain(p, edge, .34);
    p.restore();
    line(p, edge, wash(deep, .68), 1.4);
    for (let j = 0; j < 32; j++) {
      const a = i * 2.3 + sin(j) * .32 + (j % 3 ? .06 : PI);
      const u = 127 + 11 * rand(), x = u * cos(a), y = u * sin(a);
      fill(p, oval(x, y, 2 + rand() * 6, 3 + rand() * 4, a), wash(j % 2 ? olive : C.machine, .72));
    }
  }));
  c.save(); c.translate(x, y); c.scale(r / 126, r / 126);
  c.drawImage(tile, -156, -156, 312, 312);
  for (let j = 0; j < 9; j++) {
    const u = sin(2.3 * j + i + t * .43) * 44, v = 104 * cos(.65 * j) + 3 * cos(j + t);
    line(c, `M${u - 18} ${v}q16 -3 35 0`, wash(C.water, .38 + .25 * sin(j + t)), 1.5);
  }
  c.restore();
}
