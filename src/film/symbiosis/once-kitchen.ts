// From the kitchen to three leaves of the tree. The same window light
// falls across the flowers, the profile and the cut faces of the mushrooms.
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { blade } from "../battery/leaf-art";
import { oval } from "../cells-art";
import { C, cached, faded, lerp, mix, wash } from "../kit";

const clay = mix(C.selfish, C.energy, .32), umber = mix(clay, C.ink, .62);
const fern = mix(C.ok, C.ink, .37), buff = mix(C.energy, C.paper, .62);
const iron = mix(C.ink, C.machine, .43);

// Extend the reader of letters/frame-life down to the collar. The profile
// and the divisions of light in the hair are from PxHere 750431 (CC0).
function reader(c: Pen) {
  c.translate(250, 0);
  c.scale(-.225, .225);
  const body = new Path2D(`M32 1710L61 1480Q72 1391 155 1360C92 1168 171 946 168 814
    C163 586 211 205 407 99C594 -8 849 14 788 238
    Q860 364 858 449C829 519 872 574 924 632Q962 673 915 701
    C902 711 877 710 898 743Q914 760 903 782Q900 791 886 795
    Q903 808 895 833C858 858 887 884 881 916Q875 973 809 965
    Q788 962 764 961Q792 1101 810 1243L835 1341Q882 1374 896 1503L954 1710Z`);
  fill(c, body, iron);
  c.save(); c.clip(body);
  bloom(c, 193, 1132, 515, 840, C.membrane, .53, 4);
  bloom(c, 531, 558, 342, 744, C.ink, .87, 3);
  fill(c, "M710 178C632 405 851 751 691 941L876 1001H991V342Q764 216 710 178Z", mix(iron, C.machine, .55));
  bloom(c, 868, 409, 172, 564, buff, .19, 5);
  fill(c, "M516 1710L553 1636L606 1619L591 1548L683 1490L679 1425L749 1392L852 1491L916 1710Z", mix(iron, C.membrane, .4));
  fill(c, "M67 1350Q164 1326 227 1409Q277 1557 525 1643L576 1710H42Z", wash(C.ink, .48));
  const rand = brushRandom(53);
  for (let i = 0; i < 89; i++) {
    const x = 260 + 406 * rand(), y = 183 + 364 * rand();
    line(c, `M${x} ${y}c-46 294 -236 618 -137 956`, wash(C.water, .04 + .16 * rand()), 1.5 + 6 * rand());
  }
  for (let i = 0; i < 18; i++) line(c, `M${701 - 4 * i} 209c-70 242 183 476 -4 783`, wash(C.ink, .47), 3);
  grain(c, body, .38);
  c.restore();
  line(c, body, C.ink, 7);
  line(c, "M338 154Q155 281 151 806M392 114Q161 216 130 895M158 834Q66 1149 136 1320M793 950Q843 1215 797 1284", wash(iron, .71), 4);
}

function windowLight(c: Pen) {
  const rand = brushRandom(23);
  bloom(c, 132, 47, 365, 353, C.membrane, .18, 12);
  bloom(c, 458, 154, 380, 247, C.energy, .22, 34);
  for (let i = 0; i < 65; i++) {
    const x = 735 * rand(), y = 268 + 156 * rand() - 67 * Math.cos(x / 77);
    bloom(c, x, y, 25 + 50 * rand(), 28 + 42 * rand(), i % 3 ? fern : C.energy, .13, i + 322);
  }
  for (const x of [28, 324, 647]) {
    fill(c, `M${x} 0h32v421h-32Z`, mix(C.paper, buff, .24));
    line(c, `M${x} 0v420m8 0V0m24 0v420`, wash(umber, .54), 1.6);
    line(c, `M${x + 4} 0v420`, wash(umber, .26), 7);
  }
  fill(c, "M0 390H960V540H0Z", mix(C.paper, buff, .3));
  line(c, "M0 391H960M0 412H960M0 474H960M0 488H960", wash(umber, .73), 1.6);
  line(c, "M0 400H960M0 481H960", wash(umber, .21), 12);
  for (let i = 0; i < 60; i++) line(c, `M${960 * rand()} ${416 + rand() * 55}h${170 * rand()}`, wash(umber, .24), .7);
  grain(c, new Path2D("M0 0H960V540H0Z"), .16);
}

function flower(c: Pen, x: number, y: number, r: number, a: number) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(r, .86 * r);
  const petal = new Path2D("M0 0C-3-7-26-33-14-39Q-8-41-4-38Q11-46 15-35C21-21 5-6 0 0Z");
  for (let j = 0; j < 8; j++) {
    c.rotate(Math.PI / 4 + .046 * Math.cos(4 * j));
    fill(c, petal, mix(C.selfish, C.paper, .045 + .26 * Math.sin(j * 6) ** 2));
    c.save(); c.clip(petal);
    bloom(c, -2, -8, 18, 20, C.selfish, .9, j + 40);
    bloom(c, 8, -28, 6, 13, buff, .49, 11 + j);
    grain(c, petal, .65);
    c.restore();
    line(c, petal, umber, 1.14);
    line(c, "M0-7Q-7-18-8-32M0-5Q6-17 8-29M-2-8L-2-25", wash(umber, .49), .72);
  }
  dot(c, 0, 0, 10, umber);
  for (let j = 0; j < 21; j++) {
    const d = Math.sqrt(j) * 1.74;
    dot(c, d * Math.cos(2.4 * j), d * Math.sin(2.4 * j), 1.65, j % 3 ? C.energy : buff);
  }
  c.restore();
}

function flowers(c: Pen) {
  c.translate(160, 0);
  const pot = new Path2D("M-72 180L-53 257C-39 273 38 272 53 257L72 180Z");
  fill(c, pot, mix(clay, C.paper, .29));
  c.save(); c.clip(pot);
  bloom(c, 46, 225, 55, 95, umber, .76, 14);
  line(c, "M-71 186Q0 208 71 186", wash(umber, .65), 26);
  grain(c, pot, .73);
  c.restore(); line(c, pot, umber, 1.7);
  const rim = new Path2D("M-76 169Q0 155 76 169L73 192Q1 206-73 192Z");
  fill(c, rim, mix(clay, C.paper, .14)); line(c, rim, umber, 1.4);
  grain(c, rim, .77);
  fill(c, oval(0, 169, 74, 7), umber);
  for (const path of ["M-8 171Q-16 119-86 86", "M4 174Q-9 83 2 44", "M3 170Q27 94 78 82", "M0 166Q-14 131 44 135"]) {
    line(c, path, fern, 4.3); line(c, path, mix(C.ok, C.energy, .43), 1.6);
  }
  for (const [x, y, a, size] of [
    [15, 146, -.41, 107], [-13, 155, -2.81, 124], [0, 113, -2.13, 91], [37, 112, -1.62, 87],
    [-2, 175, .22, 112], [-11, 154, 2.51, 81], [-31, 135, 2.98, 77], [4, 148, -1.01, 72],
  ]) blade(c, x, y, size, a, .86, y < 151);
  flower(c, -83, 83, .85, -.2);
  flower(c, 78, 76, .91, .32);
  flower(c, -7, 54, 1.23, -.19);
  flower(c, 37, 138, .78, .26);
}

// Cut across the stem and both sets of gills, like the slices in a skillet.
function slice(c: Pen, x: number, y: number, a: number, scale: number) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(scale, scale);
  const shape = new Path2D("M-14 2C-32 21-53 9-49-10C-40-58 36-59 48-13C55 13 27 18 13 3L16 35Q1 40-18 35Z");
  c.save(); c.translate(3, 7); fill(c, shape, umber); line(c, shape, C.ink, 2.4); c.restore();
  fill(c, shape, mix(C.paper, buff, .36));
  c.save(); c.clip(shape);
  bloom(c, 22, 10, 40, 41, clay, .28, 15);
  line(c, shape, wash(umber, .49), 7);
  grain(c, shape, .84);
  c.restore(); line(c, shape, umber, 2.4);
  for (const s of [-1, 1]) {
    c.save(); c.scale(s, 1);
    fill(c, "M11-8Q30-9 43 1Q32 16 13 3Z", umber);
    for (let i = 0; i < 6; i++) line(c, `M${16 + 4 * i} ${-7 + .89 * i}l${i} 9`, wash(buff, .72), 1);
    for (let i = 1; i <= 3; i++) line(c, `M${3 * i} -4l${i} 37`, wash(umber, .52), .85);
    c.restore();
  }
  line(c, "M-43-12Q-36-32-10-36", wash(clay, .65), 2);
  c.restore();
}

function skillet(c: Pen) {
  c.translate(177, 128);
  const bowl = new Path2D("M-160 0C-145 49-118 85-86 95Q-11 116 86 95C118 88 149 50 160 0Z");
  line(c, "M129 1L263-87", C.ink, 31);
  line(c, "M129-2L263-90", C.machine, 17);
  fill(c, bowl, iron); grain(c, bowl, .67);
  line(c, bowl, C.ink, 2.8);
  const cuts = new Path2D();
  for (let x = 8; x < 140; x += 4.3) {
    cuts.moveTo(x, 10); cuts.quadraticCurveTo(x - 3, 81, x - 72, 114);
  }
  hatch(c, bowl, cuts, wash(C.paper, .44));
  const pan = oval(0, 0, 160, 58);
  fill(c, pan, C.ink); grain(c, pan, .52);
  line(c, pan, C.ink, 9); line(c, pan, mix(C.machine, C.paper, .5), 4.2);
  for (const [x, y, a, k] of [
    [92, -16, -.45, .75], [-98, 0, -.88, .84], [24, -48, -.64, 1], [-48, -37, .34, 1.08],
    [-64, 8, .9, .74], [87, 5, .57, .84], [6, 7, -.28, .92],
  ]) slice(c, x, y, a, k);
  for (const [x, y, a] of [[-132, 8, -.9], [-101, 15, .33], [-6, -14, -.8], [50, 25, 1.2], [114, -25, .28]]) {
    c.save(); c.translate(x, y); c.rotate(a);
    fill(c, "M-17 0Q-4-12 18-6Q12 8-17 0Z", mix(C.ok, C.energy, .42));
    line(c, "M-17 0Q1 0 15-5", buff, 1.1);
    c.restore();
  }
}

/** The scene descends to the foot of the tree without changing the order of the three subjects. */
export function kitchen(c: Pen, t: number, you: number, flower: number, pan: number, down: number) {
  const y = lerp(162, 342, down), zoom = lerp(1.08, .68, down);
  faded(c, you * (1 - down), () => c.drawImage(cached("light", () => plate(960, 540, windowLight)), 0, 0, 960, 540));
  faded(c, you, () => {
    c.translate(490, y); c.scale(.92 * zoom, .92 * zoom);
    c.drawImage(cached("reader", () => plate(260, 388, reader)), -130, 0, 260, 388);
  });
  faded(c, flower, () => {
    c.translate(172, y); c.scale(zoom, zoom);
    faded(c, down, () => {
      fill(c, "M-280 252H96L185 287H-280Z", mix(buff, C.paper, .32));
      line(c, "M-280 252H96L185 287H-280M-260 298H184", wash(umber, .67), 2);
    });
    c.translate(0, 257); c.rotate(.018 * Math.sin(1.5 * t)); c.translate(0, -257);
    c.drawImage(cached("garden", () => plate(320, 280, flowers)), -160, 0, 320, 280);
  });
  faded(c, pan, () => {
    c.translate(781, y + 82 * (1 - down));
    const width = lerp(.94, .68, down);
    c.scale(width, width);
    c.drawImage(cached("skillet", () => plate(447, 241, skillet)), -177, 0, 447, 241);
    c.lineCap = "butt";
    for (const side of [-1, 1]) {
      let x = 62 * side + 10 * Math.sin(side - t * 1.94), y = side < 0 ? 50 : 42;
      for (let i = 1; i <= 32; i++) {
        const u = i / 32, phase = u * 7 - t * 1.94 + side;
        const a = (62 + u * 14) * side + (10 + u * 18) * Math.sin(phase);
        const b = (side < 0 ? 50 : 42) - u * (side < 0 ? 113 : 137);
        const steam = `M${x} ${y}L${a} ${b}`;
        line(c, steam, wash(C.machine, .16 * (1 - u)), 4 + u * 4);
        line(c, steam, wash(C.paper, .73 * (1 - u)), 2 + u * 3);
        x = a; y = b;
      }
    }
  });
}
