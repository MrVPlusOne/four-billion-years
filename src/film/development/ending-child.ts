// Keep the sleeping face and the fist
// together, but pull back far enough to see the cradle of cloth around them.
// Elizabeth, Newborn baby sleeps in a basket (CC0), original coordinates
// as in thumbs/art/no-blueprint. The blue swaddling replaces the white sheet.
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, H, W, cached, mix, wash } from "../kit";
import { soft } from "../thumbnail-kit";
import { newborn } from "../thumbs/art/no-blueprint";

const umber = mix(C.ink, C.proton, .42), ochre = mix(C.proton, C.energy, .62);
const straw = mix(C.paper, C.energy, .31), ivory = mix(C.paper, C.proton, .08);
const dark = mix(C.ink, C.membrane, .4), sea = mix(C.reporterA, C.membrane, .5);
const sky = mix(C.water, C.reporterA, .16);

function nest() {
  return cached("basket", () => plate(W, H, c => {
    const rand = brushRandom(107);
    c.fillStyle = umber;
    c.fillRect(0, 0, W, H);
    bloom(c, 300, 59, 542, 257, ochre, .67, 9);
    bloom(c, 801, 403, 342, 374, C.ink, .81, 33);
    c.translate(489, 299);
    c.rotate(.17);
    const bed = oval(0, 0, 420, 267);
    fill(c, bed, straw);
    for (let i = 0; i < 12; i++) {
      const border = oval(0, 0, 426 + 3 * i, 262 + 3.8 * i);
      line(c, border, umber, 6.4);
      line(c, border, i % 3 ? ochre : straw, 3.9);
    }
    for (let i = 0; i < 54; i++) {
      const a = i * Math.PI / 27;
      c.save();
      c.translate(441 * Math.cos(a), 283 * Math.sin(a));
      c.rotate(Math.atan2(441 * Math.sin(a), 283 * Math.cos(a)));
      for (let j = 0; j < 4; j++) {
        const d = `M-23 ${j * 4 - 4}q21 -10 46 -2`;
        line(c, d, umber, 6.2);
        line(c, d, mix(ochre, straw, rand() * .71), 4.6);
        line(c, d, wash(ivory, .55), 1.1);
      }
      c.restore();
    }
    c.save();
    c.clip(bed);
    bloom(c, 162, 137, 423, 212, umber, .87, 1);
    for (let i = 0; i < 95; i++) {
      const x = rand() * 860 - 430, y = rand() * 550 - 275;
      bloom(c, x, y, 27 + rand() * 153, 16 + 77 * rand(), i % 5 ? ivory : ochre, .37, i + 5);
    }
    // The linen sags into the basket, with the deepest creases at the
    // foot of the bundle and narrower gathered folds behind the head.
    for (let i = 0; i < 37; i++) {
      const a = i * Math.PI * 2 / 37 + .06 * rand();
      c.save();
      c.translate(419 * Math.cos(a), 263 * Math.sin(a));
      c.rotate(Math.atan2(420 * Math.sin(a), 267 * Math.cos(a)));
      c.scale(.61 + rand(), .6 + rand());
      const fold = "M8 -13Q-29 6 -122 8Q-72 13 -8 9Z";
      fill(c, fold, wash(umber, .135));
      c.translate(0, -11);
      fill(c, fold, wash(ivory, .41));
      c.restore();
    }
    line(c, bed, wash(umber, .19), 28);
    bloom(c, -116, 135, 206, 77, umber, .37, 263);
    bloom(c, 166, 102, 177, 138, dark, .28, 611);
    c.restore();
    grain(c, new Path2D("M-650-443H650V440H-650Z"), .36);
  }));
}

function swaddle(c: Pen) {
  // Continue the two pieces of the wrap past the edges of the cover art.
  const wrap = new Path2D(`M-275 571Q-344 274 -31 172C212 54 458 -71 761 -6
    C1042 61 1211 282 1487 325Q1937 379 2073 716C2302 1207 1923 1607 1576 1625
    Q1072 1754 541 1463L-133 1096Z`);
  fill(c, wrap, sea);
  c.save();
  c.clip(wrap);
  bloom(c, 220, 432, 604, 403, dark, .94, 44);
  bloom(c, 991, 751, 740, 672, dark, .72, 97);
  bloom(c, 1455, 323, 835, 363, sky, .74, 78);
  bloom(c, 879, 155, 336, 291, ivory, .89, 4);
  grain(c, wrap, .36);
  c.restore();
  // Stop the cropped edge of the cover's blanket inside the new folds.
  c.save();
  c.clip(new Path2D("M-248 416L-30 30L825 6L1175 312L1337 1410H513Q-77 1094 -248 416Z"));
  newborn(c);
  c.restore();
  // The ear is in deep shadow on the cover. The folds in the source
  // photograph are visible here in the warmer, more diffuse light.
  const ear = new Path2D("M824 261Q858 231 891 269L946 346Q957 368 976 383Q1011 420 961 450Q936 461 913 429");
  c.save();
  c.clip(ear);
  fill(c, ear, wash(mix(C.paper, C.proton, .55), .58));
  soft(c, 8, () => {
    fill(c, "M861 299Q863 247 882 272Q897 312 933 335Q912 310 861 299M871 341Q911 329 933 372L894 381Z", mix(C.proton, C.selfish, .64));
    line(c, "M867 332Q893 316 936 358M846 269Q862 243 889 271M936 416Q951 429 965 417", wash(ivory, .63), 16);
    line(c, "M911 413Q932 458 955 453", wash(C.selfish, .87), 16);
  });
  grain(c, ear, .17);
  c.restore();
  const top = new Path2D(`M697 949C961 809 984 493 1159 350C1238 292 1312 271 1396 286
    C1580 303 1868 417 2003 585C2201 830 2210 1170 2018 1393Q1719 1745 1317 1556L554 1140Z`);
  fill(c, top, sea);
  c.save();
  c.clip(top);
  bloom(c, 1197, 393, 493, 175, sky, .75, 21);
  bloom(c, 954, 735, 367, 179, C.reporterA, .62, 13);
  bloom(c, 1357, 1377, 544, 586, dark, .91, 35);
  bloom(c, 1821, 515, 453, 266, ivory, .5, 8);
  fill(c, "M709 1041Q950 686 1497 546Q1156 666 709 1041M961 1040Q1539 669 1730 704Q1334 762 961 1040", wash(dark, .54));
  fill(c, "M798 1009Q1151 651 1680 613Q1225 686 798 1009M926 1110Q1495 706 1858 721Q1439 774 926 1110", wash(sky, .43));
  line(c, top, wash(sky, .73), 42);
  grain(c, top, .31);
  c.restore();
  line(c, "M724 948C970 794 995 479 1161 351Q1259 272 1382 286", ivory, 8);
  const edge = `M-308 423Q-34 374 86 451C178 532 198 689 298 818Q364 911 402 1022
    C483 1122 544 997 596 1051C824 871 1274 1168 1559 1249Q1812 1351 2129 1119`;
  const front = new Path2D(edge + "Q2054 1476 1623 1661C1016 1884 282 1525 -31 1233Q-326 918 -308 423Z");
  fill(c, front, mix(C.water, sea, .39));
  c.save();
  c.clip(front);
  bloom(c, 303, 1293, 713, 411, dark, .83, 18);
  bloom(c, -83, 494, 442, 337, ivory, .81, 13);
  bloom(c, 1564, 1655, 685, 510, sea, .96, 34);
  bloom(c, 844, 1251, 345, 198, C.card, .46, 65);
  fill(c, "M-375 730Q31 1404 922 1448C377 1453 -194 1387 -375 730M138 824Q370 1162 524 1194Q325 1150 138 824M1080 1335Q1902 1695 2264 997C2102 1559 1497 1600 1080 1335", wash(dark, .49));
  line(c, edge, wash(sky, .68), 87);
  line(c, edge, ivory, 23);
  grain(c, front, .33);
  for (let j = 0; j < 8; j++) {
    c.translate(0, 8);
    line(c, edge, wash(j % 2 ? ivory : dark, .17), 1.95);
  }
  c.restore();
}

export function child(c: Pen, age: number) {
  c.drawImage(nest(), 0, 0, W, H);
  const tile = cached("asleep", () => plate(700, 530, p => {
    p.translate(102, 19);
    p.scale(.27, .27);
    swaddle(p);
  }));
  c.save();
  c.translate(393, 215);
  c.rotate(.128);
  const s = .889 + .004 * Math.sin(age * 2.8);
  c.scale(s, s);
  c.drawImage(tile, -252, -170, 700, 530);
  c.restore();
}
