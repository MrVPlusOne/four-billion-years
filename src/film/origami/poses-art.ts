// The same instrument first measures a universe, then a single fold.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, lerp, mix, wash } from "../kit";
import { black, iris, IRIS } from "../replicators/blindspot-art";

const tau = 2 * Math.PI;
const metal = mix(C.ink, C.machine, .36), brass = mix(C.energy, C.ink, .41);

function circle(r: number) {
  const d = new Path2D();
  d.arc(0, 0, r, 0, tau);
  return d;
}

function casework(c: Pen) {
  for (const [angle, w] of [[0, 29], [.73, 18]]) {
    c.save();
    c.rotate(angle);
    const crown = new Path2D(`M-11 -142V-167H${-w}V-184Q0 -189 ${w} -184V-167H11V-142Z`);
    fill(c, crown, mix(C.machine, C.paper, .47));
    line(c, crown, metal, 2.5);
    for (let i = 3 - w; i < w; i += 3.6) line(c, `M${i} -170v-12`, metal, 1.15);
    line(c, "M-5 -164v14M1 -164v14", C.paper, 2);
    line(c, "M-11 -167H11", metal, 3);
    c.restore();
  }
  const rim = circle(152);
  fill(c, rim, mix(C.machine, C.paper, .38));
  c.save();
  c.clip(rim);
  bloom(c, -86, -91, 120, 140, C.paper, .9, 25);
  bloom(c, 54, 114, 182, 110, metal, .77, 81);
  bloom(c, 129, -41, 30, 50, C.membrane, .27, 13);
  grain(c, rim, .73);
  c.restore();
  for (const r of [152, 146, 136]) line(c, circle(r), metal, r === 152 ? 3.5 : 1.45);
  line(c, circle(140), mix(C.paper, C.machine, .23), 2.5);
  fill(c, circle(133), C.paper);
  line(c, circle(133), metal, 3);
}

function night(c: Pen) {
  c.save();
  c.clip(circle(132));
  const sky = mix(C.membrane, C.ink, .69);
  fill(c, circle(133), sky);
  c.rotate(-.63);
  bloom(c, -40, 6, 180, 97, C.membrane, .66, 40);
  bloom(c, 37, 17, 150, 56, C.machine, .83, 64);
  bloom(c, 23, 0, 159, 16, C.paper, .5, 19);
  bloom(c, 42, -8, 100, 13, C.energy, .27, 21);
  grain(c, circle(133), .76);
  const rand = brushRandom(172);
  for (let i = 0; i < 670; i++) {
    const x = 256 * rand() - 128, y = (rand() - .5) * (i % 2 ? 266 : 60 * rand());
    dot(c, x, y, .35 + 1.55 * rand() ** 7, wash(i % 6 ? C.card : C.energy, .4 + rand() * .6));
  }
  c.restore();
}

/** The face is left clear below the spindle for a reading. */
export function watch(c: Pen, x: number, y: number, scale: number, turn: number, cosmic = false) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.drawImage(cached(cosmic ? "stars" : "watch", () => plate(320, 352, p => {
    p.translate(160, 192);
    casework(p);
    if (cosmic) night(p);
    for (let i = 0; i < 60; i++) {
      line(p, i % 5 ? "M0 -125V-118" : "M0 -125V-108", cosmic ? C.paper : metal, i % 5 ? 1.2 : 3.3);
      p.rotate(tau / 60);
    }
  })), -160, -192, 320, 352);
  c.rotate(turn * tau);
  const hand = "M-4 20L-2 -103L0 -122L2 -103L4 20Z";
  line(c, hand, cosmic ? C.ink : C.paper, 3);
  fill(c, hand, cosmic ? C.energy : C.selfish);
  dot(c, 0, 0, 10, metal);
  dot(c, 0, 0, 7, brass);
  dot(c, 0, 0, 4.5, mix(C.energy, C.paper, .4));
  c.restore();
}

// Lid margins, crease, tear duct and shadow shapes traced in 1920 × 1080
// coordinates from Liam Welch, Close up eye (Unsplash), CC0.
// https://commons.wikimedia.org/wiki/File:Close_up_eye_(Unsplash).jpg
const skin = mix(C.proton, C.paper, .58), warm = mix(C.selfish, C.proton, .48);
const umber = mix(C.ink, warm, .39), lashes = mix(black, warm, .15);
const lashLine = "M721 658C801 569 839 440 988 379C1175 302 1314 352 1497 432";

function surround(c: Pen) {
  bloom(c, 1066, 542, 540, 327, skin, .46, 36);
  bloom(c, 941, 740, 357, 136, warm, .23, 76);
  bloom(c, 1365, 329, 305, 121, skin, .62, 41);
  bloom(c, 915, 501, 229, 168, umber, .3, 82);
  bloom(c, 1150, 461, 345, 144, C.paper, .5, 20);
  const fold = new Path2D("M700 624C744 426 894 292 1137 265C1356 236 1485 264 1599 353C1463 263 1206 267 1080 305Q825 362 700 624");
  fill(c, fold, wash(umber, .32));
  bloom(c, 980, 359, 130, 63, warm, .31, 61);
  line(c, "M727 561C812 306 1035 263 1312 256Q1497 253 1587 341", wash(umber, .7), 4);
  const bag = new Path2D("M726 724Q781 790 894 798Q1267 868 1568 706Q1109 923 726 724");
  fill(c, bag, wash(warm, .3));
  line(c, "M814 772Q1132 862 1442 760", wash(umber, .53), 2.3);
  fill(c, "M721 658Q678 718 734 728Q797 733 894 709Q821 683 721 658", wash(warm, .67));
  fill(c, "M759 684Q736 694 718 677Q713 698 724 704Z", C.paper);
  bloom(c, 1502, 459, 63, 43, warm, .38, 53);
  fill(c, "M1448 401Q1573 455 1620 470Q1540 464 1490 532Q1508 453 1448 401", wash(umber, .27));
  fill(c, "M729 743Q831 693 970 713C1217 766 1505 539 1522 490Q1358 708 1195 731Q923 751 729 743", wash(umber, .24));
  bloom(c, 965, 735, 159, 40, umber, .35, 28);
  bloom(c, 1252, 774, 147, 26, C.card, .6, 16);
  bloom(c, 1322, 379, 180, 70, C.paper, .5, 58);
  grain(c, new Path2D("M686 656C740 98 1534 186 1620 414Q1603 750 1267 823Q764 891 686 656"), .28);
}

function eyeball(c: Pen) {
  c.fillStyle = mix(C.card, C.water, .46);
  c.fillRect(650, 266, 960, 560);
  bloom(c, 833, 503, 264, 305, umber, .69, 14);
  bloom(c, 844, 682, 248, 49, umber, .52, 72);
  bloom(c, 1269, 607, 184, 124, C.card, .61, 27);
  bloom(c, 883, 575, 164, 153, skin, .43, 60);
  bloom(c, 1474, 355, 160, 121, C.machine, .32, 24);
  c.save();
  c.translate(1099, 527);
  c.scale(193 / IRIS, 193 / IRIS);
  iris(c, 132);
  c.restore();
  bloom(c, 1036, 650, 160, 64, lashes, .44, 50);
  bloom(c, 1142, 372, 252, 72, lashes, .57, 18);
  fill(c, "M1243 514l84 12 -7 23 -78 -11ZM1243 545l54 11 -9 38 -31 19 -22 -17Z", wash(C.card, .86));
  fill(c, "M721 658Q780 679 786 725L694 732L679 689Z", wash(warm, .66));
  dot(c, 734, 705, 5, C.card);
}

// The lower lid rises a little. Most of the travel is the upper lid
// sliding down over the fixed globe; the lashes roll forward as it closes.
export function eye(c: Pen, x: number, y: number, closed: number) {
  c.save();
  c.translate(x, y);
  c.scale(.46, .46);
  c.translate(-1130, -525);
  const layer = (key: string, paint: (p: Pen) => void) => {
    const tile = cached(key, () => plate(730, 490, p => {
      p.scale(.5, .5);
      p.translate(-400, -40);
      paint(p);
    }));
    c.drawImage(tile, 400, 40, 1460, 980);
  };
  layer("skin", surround);
  const v = (a: number, b: number) => lerp(a, b, closed);
  const top = [[721, 658], [v(801, 760), v(569, 693)], [v(839, 858), v(440, 669)], [988, v(379, 676)],
    [v(1175, 1184), v(302, 690)], [v(1314, 1443), v(352, 547)], [1497, 432]];
  const bottom = [[721, 658], [v(676, 760), v(777, 693)], [v(817, 858), v(693, 669)], [988, v(706, 676)],
    [v(1286, 1184), v(743, 690)], [v(1516, 1443), v(521, 547)], [1497, 432]];
  const edge = `M721 658C${top.slice(1).join(" ")}`;
  const margin = `C${bottom.slice(0, 6).reverse().join(" ")}`;
  const opening = new Path2D(edge + margin);
  if (closed < .995) {
    c.save();
    c.clip(opening);
    layer("globe", eyeball);
    line(c, edge, wash(umber, .36), 71);
    line(c, edge, wash(lashes, .34), 28);
    c.restore();
    line(c, "M1497 432" + margin, umber, 5);
  }
  line(c, lashLine, wash(umber, .15 * closed), 4);
  line(c, edge, wash(warm, .43), 25);
  line(c, edge, lashes, 12);
  lashesAlong(c, bottom, true, closed);
  lashesAlong(c, top, false, closed);
  c.restore();
}

function lashesAlong(c: Pen, points: number[][], below: boolean, closed: number) {
  const rand = brushRandom(below ? 218 : 172), n = below ? 47 : 94;
  for (let j = 0; j < n; j++) {
    const k = lerp(below ? .34 : .03, below ? .91 : 1, (j + rand()) / n);
    const start = k < .5 ? 0 : 3, u = (2 * k) % 1, s = 1 - u;
    const at = (i: number) => s ** 3 * points[start][i] + 3 * s * s * u * points[start + 1][i]
      + 3 * s * u * u * points[start + 2][i] + u ** 3 * points[start + 3][i];
    const px = at(0), py = at(1) + (below ? 11 : 0);
    const w = -32 + (below ? 125 : 178) * k ** 3 + rand() * 52;
    const h = (21 + 56 * rand()) * Math.min(1, k * 3) * (below ? .98 : lerp(-.76, 1.47, closed));
    const curl = below ? .17 : .42, root = below ? 3 : 7;
    // Taper both sides to the same tip. Keep the thick side on the
    // outside of the curve as the lashes turn down over the eye.
    const d = `M${px} ${py}q${w * .54} ${-h * curl} ${w} ${h}q${-w * .46 - root} ${-h * (1 + curl) + root * h / 55} ${-w - root} ${-h + 1}`;
    fill(c, d, wash(lashes, (below ? .27 : .56) + .42 * rand()));
  }
}
