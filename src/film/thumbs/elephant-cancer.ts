// One rogue cell, and the watch around it.
import { bloom, brushRandom, dot, fill, grain, line, type Pen } from "../../sims/illustration";
import { C, mix, shelve, wash } from "../kit";
import { dark, night, shadow, sun, tooth, view, words, type Tongue } from "../thumbnail-kit";
import { elephant, shoulder } from "./art/elephant-cancer";

const deep = "#031c32", mint = "#84ffde", jade = "#13c2ba";
const ruby = "#ff1933", blood = "#8a0629", fire = "#ff7852", brass = "#ba5915";
const tau = Math.PI * 2;

export function paint(c: Pen, lang: Tongue) {
  shelve("thumb-elephant-cancer");
  c.save();
  c.lineCap = c.lineJoin = "round";
  dark(c, C.membrane, 679, 273);
  light(c, 698, 214, 519, "#0c94bc", .63);
  light(c, 839, 123, 281, "#388ead", .64);
  c.save();
  const k = view.tall ? .805 : .795;
  c.translate(view.tall ? -101 : -67, view.tall ? -59 : -28);
  c.scale(k, k);
  tissue(c);
  elephant(c);
  c.restore();
  shadow(c, 0, 315, .56);
  light(c, 277, 110, 263, night, .88);
  c.save();
  c.translate(view.tall ? 308 : 323, view.tall ? 380 : 365);
  if (view.tall) c.scale(1.26, 1.26);
  rogue(c);
  c.restore();
  tooth(c, .19);
  c.translate(view.tall ? 39 : 139, view.tall ? -246 : lang === "zh" ? -152 : -168);
  if (lang === "zh") {
    c.scale(view.tall ? 1.02 : .89, view.tall ? 1.12 : 1);
    words(c, 0, [["大象", 119, 0, sun], ["为什么少得癌？", 70]]);
  } else {
    c.scale(.85, 1.06);
    words(c, 0, [["WHY NOT", 93, 4, sun], ["ELEPHANTS?", 74]]);
  }
  c.restore();
}

function light(c: Pen, x: number, y: number, r: number, color: string, alpha: number) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, wash(color, alpha));
  g.addColorStop(.52, wash(color, alpha * .47));
  g.addColorStop(1, wash(color, 0));
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}

// The corners belong to three cells at once. Warp that shared mesh around the shoulder.
function tissue(c: Pen) {
  const shape = shoulder();
  fill(c, shape, deep);
  c.save();
  c.clip(shape);
  light(c, 470, 510, 462, jade, .73);
  const rand = brushRandom(82);
  const point = (i: number, j: number) => {
    const x = i * 25, y = j * 14.5;
    return [x + 13 * Math.sin(i * 35 + j * 18) + 15 * Math.cos(y / 84),
      y + 11 * Math.cos(i * 46 + j * 29) + 30 * Math.sin(x / 113) + 12 * Math.sin(y / 96)];
  };
  const corners = [[0,-2],[1,-1],[1,1],[0,2],[-1,1],[-1,-1]];
  for (let i = 2; i < 37; i++) for (let j = 6 + 3 * (i % 2); j < 71; j += 6) {
    const points = corners.map(([x, y]) => point(i + x, j + y));
    const cell = new Path2D();
    const x = points.reduce((v, p) => v + p[0], 0) / 6, y = points.reduce((v, p) => v + p[1], 0) / 6;
    for (let n = 0; n <= 6; n++) {
      const [a, b] = points[n % 6], [u, v] = points[(n + 1) % 6];
      if (!n) cell.moveTo((a + u) / 2, (b + v) / 2);
      else cell.quadraticCurveTo(a, b, (a + u) / 2, (b + v) / 2);
    }
    fill(c, cell, wash(mix(jade, deep, rand()), .56));
    line(c, cell, wash(deep, .68), 4);
    line(c, cell, wash(mint, .52 + rand() * .45), 2.24);
    c.save();
    c.clip(cell);
    c.translate(x, y);
    c.rotate(rand() * tau);
    c.scale(.8 + rand() * .44, .81 + rand() * .52);
    dot(c, -2, 2, 11, wash(mint, .58));
    dot(c, -1, 3, 10, deep);
    dot(c, -3, 1, 7, wash(jade, .63));
    dot(c, -5, 3, 3.2, mint);
    for (let k = 0; k < 9; k++) {
      c.rotate(.7);
      dot(c, 13 + rand() * 8, 1, 1 + 1.4 * rand(), wash(mint, .51));
    }
    c.restore();
  }
  const depth = c.createLinearGradient(71, 433, 892, 235);
  depth.addColorStop(0, wash(night, .61));
  depth.addColorStop(.33, wash(deep, .08));
  depth.addColorStop(.8, wash(deep, .47));
  depth.addColorStop(1, wash(night, .93));
  c.fillStyle = depth;
  c.fill(shape);
  light(c, 520, 488, 255, deep, .87);
  light(c, 731, 426, 198, night, .92);
  grain(c, shape, .42);
  c.restore();
  line(c, shape, wash(mint, .43), 2.5);
}

function guardian(c: Pen, x: number, y: number, turn: number, k: number, tilt: number) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.scale(k * tilt, k);
  const rim = new Path2D("M0 -23Q7 -17 22 -16Q24 13 0 28Q-24 13 -22 -16Q-7 -17 0 -23Z");
  light(c, 0, 0, 55, sun, .53);
  fill(c, rim, "#72321e");
  line(c, rim, "#421722", 3);
  c.translate(-3, -3);
  const g = c.createLinearGradient(-17, -8, 20, 15);
  [C.paper, sun, brass, "#812025", sun].forEach((v, i) => g.addColorStop(i / 4, v));
  c.fillStyle = g;
  c.fill(rim);
  line(c, rim, sun, 2.3);
  line(c, "M-21 -16Q-5 -18 0 -22Q7 -18 19 -17", C.paper, 2.3);
  fill(c, "M-2 -19Q-4 -15 -17 -13Q-17 10 -2 22Z", wash(sun, .76));
  line(c, "M-16 -11Q-10 -12 -2 -17L-2 20Q-14 8 -16 -11", C.paper, 1.2);
  line(c, "M4 -17L17 -12Q15 8 2 20", sun, 1.5);
  for (let i = 1; i < 9; i++) {
    const y = i * 2 - 11;
    line(c, `M5 ${y + 1}l${10 - i * .55} -2`, wash(brass, .59), .64);
  }
  dot(c, 0, -1, 7, "#75321c");
  dot(c, -2, -3, 6, sun);
  fill(c, "M-7 -6Q-1 -11 3 -6Q-1 -9 -7 -6", C.paper);
  dot(c, -4, -5, 3, C.paper);
  grain(c, rim, .29);
  c.restore();
}

function rogue(c: Pen) {
  const rng = brushRandom(66);
  light(c, 0, 0, 205, deep, .93);
  light(c, 0, 0, 175, ruby, .97);
  for (let i = 0; i < 12; i++) {
    const a = -3.72 + i * .248;
    guardian(c, (149 + 9 * Math.sin(i * 3)) * Math.cos(a), 116 * Math.sin(a),
      .63 * Math.cos(a), .48 + .29 * Math.sin(i * .46) ** 2, .87);
  }
  const cell = new Path2D(`M-127 -47Q-105 -39 -113 -56Q-91 -42 -85 -62Q-88 -82 -64 -75
    C-41 -69 -54 -96 -39 -93Q-26 -85 -21 -89Q-16 -100 -1 -87C16 -76 30 -98 43 -77
    C50 -64 61 -74 68 -65Q69 -55 87 -51L88 -37Q108 -35 104 -17Q115 -5 107 12
    Q111 29 97 33Q90 51 80 49Q76 65 58 63Q46 82 32 78Q11 95 -3 83
    C-36 81 -23 105 -51 86Q-60 77 -84 92C-76 75 -80 66 -103 69
    Q-88 54 -110 37C-118 23 -93 13 -118 4Q-139 -2 -117 -13Q-90 -21 -127 -47Z`);
  fill(c, cell, ruby);
  c.save();
  c.clip(cell);
  bloom(c, 27, 51, 118, 77, blood, .72, 344);
  bloom(c, -51, -49, 93, 61, fire, .83, 515);
  for (let i = 0; i < 55; i++) {
    const t = rng() * tau, x = 138 * Math.cos(t), y = 111 * Math.sin(t);
    fill(c, `M${x} ${y}Q${x * .56} ${y * .58 - 17} -10 0Q${x * .56 + 3} ${y * .58 - 14} ${x} ${y}`, wash(i % 2 ? C.paper : blood, rng() * .57));
  }
  const center = new Path2D("M-71 -24C-63 -60 -19 -61 6 -34C25 -14 52 -31 54 4C56 32 25 51 -22 39Q-81 36 -71 -24Z");
  fill(c, center, "#690d3b");
  line(c, center, blood, 8);
  for (let i = 0; i < 300; i++) {
    const a = rng() * tau, d = Math.sqrt(rng()) * 123;
    const x = d * Math.cos(a), y = d * Math.sin(a) * .94;
    const k = rng() ** 5 * 5 + .75;
    dot(c, x, y, k, wash(i % 2 ? blood : fire, .63));
    if (k > 3) dot(c, x - k * .4, y - k * .33, k * .31, wash(C.paper, .48));
  }
  c.save();
  c.clip(center);
  line(c, "M-66 5Q-92 -79 -24 -47Q-116 4 -14 6C19 8 32 -25 44 6Q51 19 22 43M-54 -18Q-39 34 23 5T75 38", wash(blood, .81), 8);
  bloom(c, 17, 14, 66, 26, "#300b29", .84, 33);
  dot(c, -31, -15, 17, "#340721");
  dot(c, -36, -17, 13, wash(blood, .72));
  dot(c, 16, 12, 11, "#4a0b38");
  fill(c, "M-67 -18Q-53 -66 -11 -34Q-53 -56 -67 -18", wash(fire, .58));
  c.restore();
  line(c, center, fire, 1.85);
  line(c, cell, wash(fire, .71), 12);
  grain(c, cell, .5);
  c.restore();
  line(c, cell, fire, 4);
  line(c, cell, "#ffcb85", 1.4);
  // Near shields overlap as the red cell presses into them.
  guardian(c, 104, -71, -.56, .85, .71);
  guardian(c, 123, -37, -.47, 1.04, .74);
  guardian(c, -108, 90, .47, .8, .65);
  guardian(c, -76, 113, .38, 1.14, .77);
  guardian(c, -19, 116, .14, 1.37, 1);
  guardian(c, 128, 8, -.37, 1.36, .91);
  guardian(c, 47, 106, .03, 1.69, 1);
  guardian(c, 102, 66, -.24, 2.11, 1);
  light(c, 95, 15, 43, sun, .97);
  light(c, 95, 15, 24, C.paper, .95);
  for (let i = 0; i < 31; i++) {
    c.save();
    c.translate(95, 15);
    c.rotate(rng() * tau);
    const d = 15 + 63 * rng() ** 2;
    fill(c, `M0 0Q${d * .46} 1.9 ${d} 0Q${d * .63} -2 0 0`, wash(C.paper, .85));
    if (i % 2) dot(c, d + 6, 0, 1.5 * rng(), sun);
    c.restore();
  }
}
