// The loose end of the chain is still arriving as the other end turns into shears.
import { bloom, brushRandom, dot, fill, grain, line, type Pen } from "../../sims/illustration";
import { C, W, mix, shelve, wash } from "../kit";
import { ribbon } from "../molecules-art";
import { thread } from "../origami/water-art";
import { dark, flame, night, sun, tooth, view, words, type Tongue } from "../thumbnail-kit";

const ice = "#b3f5fe", cyan = "#13cce1", blue = "#106a92", deep = "#092442";
const pearl = "#fffdf0", bronze = "#79271e", ochre = "#f48d1a", wine = "#661633";
const turn = 2 * Math.PI;
const pivot = [621, 239] as const;

export function paint(c: Pen, lang: Tongue) {
  shelve("thumb-folds-itself");
  c.save();
  c.lineJoin = c.lineCap = "round";
  dark(c, blue, 597, 267);
  if (view.tall) {
    c.save();
    c.transform(1.3, 0, 0, 1.3, -150, -81);
  }
  depths(c);
  loose(c);
  half(c, false);
  substrate(c);
  half(c, true);
  hinge(c);
  if (view.tall) c.restore();
  tooth(c, .14);
  if (view.tall) c.transform(1.26, 0, 0, 1.28, 59, -229);
  else c.translate(142, -117);
  if (lang === "zh") {
    c.scale(1, .92);
    words(c, 0, [["没有人", 109], ["折它", 127, 0, sun, 1]]);
  } else {
    c.scale(.86, 1.23);
    c.translate(0, -70);
    words(c, 0, [["NOBODY", 100], ["FOLDS IT", 94, 0, sun, 5]]);
  }
  c.restore();
}

function depths(c: Pen) {
  const pool = c.createRadialGradient(583, 269, 15, 595, 266, 410);
  pool.addColorStop(0, wash(cyan, .48));
  pool.addColorStop(.45, wash(blue, .23));
  pool.addColorStop(1, wash(deep, 0));
  c.fillStyle = pool;
  c.fillRect(0, view.top, W, view.height);
  const light = c.createRadialGradient(643, 147, 3, 658, 139, 242);
  light.addColorStop(0, wash(sun, .9));
  light.addColorStop(.26, wash(flame, .58));
  light.addColorStop(.62, wash("#675482", .33));
  light.addColorStop(1, wash(deep, 0));
  c.fillStyle = light;
  c.fillRect(0, view.top, W, view.height);
  const rand = brushRandom(415);
  for (let j = 0; j < 41; j++) {
    const a = rand() * turn, d = 126 * rand(), r = 25 + 47 * rand();
    bloom(c, 658 + Math.cos(a) * d, 144 + Math.sin(a) * d, r, r * .64, j % 3 ? sun : flame, .03, 588 + j);
  }
  c.save();
  c.translate(342, -355);
  c.rotate(-.28);
  for (let i = 0; i < 85; i++) {
    const x = (rand() - .5) * 1140, w = 12 + rand() ** 3 * 211;
    const rays = c.createLinearGradient(0, 300, 0, 925);
    rays.addColorStop(0, wash(i % 2 ? cyan : ice, (.01 + .06 * rand()) * (1 - Math.abs(x) / 580)));
    rays.addColorStop(1, wash(blue, 0));
    c.fillStyle = rays;
    c.fill(new Path2D(`M0 0L${x} 960H${x + w}Z`));
  }
  c.restore();
  for (let i = 0; i < (view.tall ? 720 : 430); i++) {
    const x = rand() * W, y = view.top + rand() * view.height, r = .4 + 4 * rand() ** 6;
    if (x < 482 && y < 263) continue;
    bloom(c, x, y, r, r, i % 5 ? ice : sun, .06 + .33 * rand() ** 3, i + 1);
  }
}

function tint(c: Pen, d: Path2D, g: CanvasGradient, ...stops: string[]) {
  stops.forEach((ink, i) => g.addColorStop(i / (stops.length - 1), ink));
  c.fillStyle = g;
  c.fill(d);
}

function disc(r: number) {
  const p = new Path2D();
  p.arc(0, 0, r, 0, turn);
  return p;
}

// The open blue centres and the little gold cuts from the folding experiment.
function bead(c: Pen, x: number, y: number, r: number, color: string, seed: number) {
  const cold = color === cyan || color === ice, yellow = color === sun;
  const shade = cold ? deep : yellow ? bronze : wine;
  const light = cold ? ice : yellow ? "#fff1a7" : "#ffad4a";
  const rim = disc(30);
  c.save();
  c.translate(x, y);
  const rand = brushRandom(seed * 1771);
  c.scale(r / 30, r / 30);
  const shadow = c.createRadialGradient(3, 5, 22, 3, 5, 40);
  shadow.addColorStop(0, wash(night, .87));
  shadow.addColorStop(.5, wash(night, .46));
  shadow.addColorStop(1, wash(night, 0));
  c.fillStyle = shadow;
  c.fillRect(-38, -36, 82, 82);
  c.transform(1, .07 * (rand() - .5), 0, .94 + .1 * rand(), 0, 0);
  const tone = color === ice ? "#7ac8e1" : cold ? "#00bde4" : yellow ? "#ffbf13" : "#fa370f";
  tint(c, rim, c.createLinearGradient(-9, -24, 8, 29), light, tone, color, shade, tone);
  c.save();
  c.clip(rim);
  bloom(c, 13, 17, 29, 23, shade, .29, seed);
  bloom(c, -7, -14, 24, 17, light, .58, seed + 43);
  bloom(c, 13, -3, 21, 12, tone, .71, seed + 16);
  bloom(c, -8, -17, 17, 12, pearl, .53, seed + 12);
  bloom(c, 17, -15, 17, 12, light, .33 * rand(), seed + 32);
  bloom(c, -24, 16, 10, 14, tone, .49, seed + 16);
  grain(c, rim, .6);
  for (let j = 0; j < 7; j++) {
    const angle = .36 + .16 * j;
    const path = new Path2D();
    path.arc(0, 0, 28 - 1.75 * j, angle, 2.75 - .13 * j);
    line(c, path, wash(shade, .66), .7);
  }
  line(c, rim, wash(shade, .58), 5.4);
  if (yellow) {
    c.clip(disc(25));
    c.rotate(.4 * (rand() - .5));
    for (let i = -30; i < 51; i += 5) line(c, `M-32 ${i + 12}q32-8 64-36`, wash(shade, .51), .88);
  } else if (color === cyan) {
    c.save();
    c.translate(-3 + 3 * Math.sin(seed), -3 + 2 * Math.cos(seed));
    c.rotate(-.61);
    c.scale(.78, .68);
    dot(c, 0, 0, 12.6, deep);
    dot(c, .6, 1, 10.9, C.water);
    line(c, "M-10 2Q-5 17 8 8", pearl, 1.65);
    c.restore();
  }
  c.restore();
  line(c, rim, night, 1.5);
  line(c, "M-28-6Q-24-25-6-28Q1-30 12-26", light, 2.5);
  line(c, "M-4 27Q16 34 26 12", light, 1.45);
  c.rotate(.3 * (rand() - .5));
  line(c, "M-22-12Q-14-26 1-23", pearl, 1.36);
  fill(c, "M-24-6Q-19-24 0-24L-11-19L-9-18Q-17-16-24-6Z", wash(pearl, .84));
  c.restore();
}

function loose(c: Pen) {
  const pts = view.tall ? [
    [104, 270, 46], [171, 336, 33], [167, 413, 28], [196, 473, 24], [237, 441, 22],
    [230, 392, 20], [230, 341, 19], [246, 298, 18], [288, 299, 18], [303, 341, 18],
    [293, 387, 18], [284, 435, 19], [305, 482, 20], [355, 480, 21], [397, 452, 22],
  ] : [
    [-10, 275, 53], [60, 354, 41], [90, 435, 33], [154, 467, 28], [198, 415, 24],
    [175, 358, 22], [183, 306, 21], [234, 293, 20], [273, 329, 20], [275, 381, 20],
    [260, 432, 20], [273, 478, 20], [318, 491, 20], [360, 473, 21], [397, 452, 22],
  ];
  const cord = new Path2D();
  cord.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = pts[i - 1], [x, y] = pts[i];
    const [p, q] = pts[i - 2] ?? [a, b], [u, v] = pts[i + 1] ?? [x, y];
    cord.bezierCurveTo(a + (x - p) / 5, b + (y - q) / 5, x - (u - a) / 5, y - (v - b) / 5, x, y);
  }
  thread(c, cord, 20);
  line(c, cord, wash(ice, .45), 2);
  // The last centre belongs to the bow.
  const colors = [sun, cyan, flame, sun, cyan, flame, sun, cyan, cyan, sun, flame, sun, cyan, sun];
  for (let i = colors.length - 1; i >= 0; i--) {
    const [x, y, r] = pts[i];
    bead(c, x, y, r, colors[i], 91 + i);
  }
}

// Each half runs from a finger bow, along a narrow shank and through the pivot.
// Reflect just the drawing. The light on the beads always comes from above left.
function half(c: Pen, front: boolean) {
  const a = front ? -.672 : -1.627, s = front ? 1 : -1;
  const span = front ? 233 : 194, rx = front ? 83 : 64, ry = front ? 63 : 60;
  const count = front ? 14 : 12;
  c.save();
  c.translate(...pivot);
  c.rotate(a);
  c.scale(1, s);
  blade(c, front);
  const ring = new Path2D();
  ring.ellipse(-span, 0, rx, ry, 0, 0, turn);
  line(c, ring, wine, 35);
  line(c, ring, flame, 30);
  line(c, ring, ochre, 13);
  c.restore();

  function place(dx: number, dy: number, r: number, color: string, seed: number) {
    const x = pivot[0] + Math.cos(a) * dx - s * Math.sin(a) * dy;
    const y = pivot[1] + Math.sin(a) * dx + s * Math.cos(a) * dy;
    bead(c, x, y, r, color, seed);
  }
  for (let j = count - 1; j >= 0; j--) {
    const t = turn * j / count;
    const ink = j === 8 || j === 2 ? cyan : j % 3 === 1 ? sun : flame;
    place(-span + rx * Math.cos(t), ry * Math.sin(t), front ? 21.9 : 22.3, ink, 234 + j);
  }
  for (let j = 0; j < 4; j++) {
    const dx = (front ? -118 : -100) + (front ? 26 : 20) * j;
    place(dx, j % 2 ? 2 : -1, 21 - j * 2.1, [sun, flame, cyan, ice][j], 992 + j);
  }
  for (let j = 0; j < 3; j++) {
    const x = (front ? -82 : -72) + j * 19;
    place(x, -16, 11 - 2 * j, j ? ice : cyan, 66 + j);
  }
}

function blade(c: Pen, front: boolean) {
  const length = front ? 273 : 214;
  const tang = front ? -119 : -100;
  const face = new Path2D(`M${tang}-13Q-92-14-67-25Q-22-44 27-38L56-30L${length}-23
    C${length - 24} 5 ${length - 83} 24 62 35L38 42Q0 56-50 31Q-91 13 ${tang} 13Z`);

  const steel = c.createLinearGradient(-123, -12, length, 90);
  tint(c, face, steel, blue, ice, "#33516a", pearl, "#6999b4", ice, "#3c7693", pearl, ice);
  c.save();
  c.clip(face);
  bloom(c, 54, 30, 92, 19, deep, .42, 24);
  bloom(c, 173, -5, 101, 17, pearl, .44, 55);
  bloom(c, 202, -13, 62, 9, "#ffe6aa", .36, 54);
  const bevel = new Path2D(`M30-39L${length + 8}-26L${length}-22Q135-8 43-7Z`);
  tint(c, bevel, c.createLinearGradient(45, 0, 246, 0), blue, deep, ice, blue, deep);
  line(c, bevel, wash(deep, .55), 1.2);
  line(c, `M46-7Q135-8 ${length}-22`, pearl, 2);
  // A second facet along the spine narrows to nothing at the point.
  const spine = new Path2D(`M50 31C110 25 ${length - 44} 10 ${length}-23V46H50Z`);
  tint(c, spine, c.createLinearGradient(50, 0, length, 0), deep, blue, ice, deep, ice);
  line(c, spine, ice, 1.2);
  const rand = brushRandom(front ? 64 : 364);
  for (let j = 0; j < 130; j++) {
    const x = rand() * length, y = rand() * 62 - 26;
    line(c, `M${x} ${y}l${11 + 52 * rand()} -4`, wash(j % 3 ? deep : pearl, .19), .58);
  }
  for (let j = 0; j < 43; j++) {
    const x = 44 + j * 3.55, y = 34 - j * .42;
    line(c, `M${x} ${y}l${5 + 9 * rand()} -14`, wash(deep, .42), .82);
  }
  grain(c, face, .51);
  if (!front) {
    // The RNA passes just above this blade.
    const shadow = c.createLinearGradient(82, -10, 135, 15);
    shadow.addColorStop(0, wash(deep, 0));
    shadow.addColorStop(.46, wash(deep, .8));
    shadow.addColorStop(1, wash(deep, 0));
    c.fillStyle = shadow;
    c.fill(face);
  }
  bloom(c, -48, -2, 36, 30, flame, .35, 39);
  line(c, face, ice, 5);
  c.restore();
  line(c, face, night, 2);
  fill(c, `M53-29L${length}-23Q${length - 2}-21 ${length - 7}-21L55-26Z`, pearl);
}

function hinge(c: Pen) {
  c.save();
  c.translate(...pivot);
  dot(c, 1.6, 4.2, 40, night);
  tint(c, disc(39), c.createLinearGradient(-25, -20, 20, 28), ice, deep, ice, pearl);
  dot(c, 0, 0, 34, night);
  tint(c, disc(31), c.createLinearGradient(-14, -23, 12, 26), pearl, sun, ochre, bronze, sun);
  line(c, disc(26), bronze, 1.6);
  tint(c, disc(25), c.createLinearGradient(-18, -17, 20, 16), pearl, sun, ochre, bronze);
  const rand = brushRandom(862);
  for (let i = 0; i < 85; i++) {
    const p = new Path2D(), a = turn * rand();
    p.arc(0, 0, 8 + 22 * rand(), a, a + .26 + .92 * rand());
    line(c, p, wash(i % 3 ? bronze : pearl, .23), .6);
  }
  grain(c, disc(31), .41);
  c.rotate(-.38);
  c.clip(disc(25));
  fill(c, "M-26-5H26V6H-26Z", night);
  fill(c, "M-26-5H26V-2H-26Z", bronze);
  line(c, "M-26 6H26", sun, 1.8);
  c.restore();
}

// A single strip of RNA lies over the far blade and under the near one.
function substrate(c: Pen) {
  const bases = [cyan, sun, "#32c198", pearl];
  const edge = [
    "H7L3 15H2L0 11L-3 15L-7 10",
    "H6C6 4-6 4-6 10",
    "H5C4 17-4 17-5 10",
    "H7L4 5L0 9L-4 5L-7 10",
  ];
  const path = "M494-33C550 38 590 122 665 159" +
    (view.tall ? "C774 213 769 392 891 258" : "C826 238 824 369 1007 244");
  const arc = document.createElementNS("http://www.w3.org/2000/svg", "path");
  arc.setAttribute("d", path);
  const seq = [1,2,0,3,0,0,1,3,1,2,3,2,1,3,2,0,1,0,1,3,2,1,0,3,3,1,1,2,0,3,0,1,0,1];
  const count = view.tall ? 29 : seq.length;
  const pitch = arc.getTotalLength() / count;
  ribbon(c, path, 9);
  for (let i = 0; i < count; i++) {
    const { x, y } = arc.getPointAtLength(pitch * i), next = arc.getPointAtLength(pitch * i + 1);
    c.save();
    c.translate(x, y);
    c.rotate(Math.atan2(next.y - y, next.x - x));
    const face = Math.cos((i - 12) * (view.tall && i > 12 ? .18 : .137));
    c.scale(.75, -.92 * face);
    c.translate(0, 13);
    const k = seq[i], d = new Path2D(`M-10-10Q-11-13-5-13H5Q10-13 10-10V10${edge[k]}H-10Z`);
    const shade = .5 * Math.min(1, Math.abs(i - 12) / 8);
    const ink = mix(bases[k], deep, shade);
    tint(c, d, c.createLinearGradient(0, -15, 0, 11), mix(ink, deep, .42), ink, mix(ink, pearl, .32));
    grain(c, d, .42);
    line(c, d, night, 1.7);
    line(c, "M-7-9V5", wash(pearl, .55), 1.4);
    c.restore();
  }
  // The near blade casts a short shadow across the strip.
  const shadow = c.createRadialGradient(726, 192, 9, 726, 192, 49);
  shadow.addColorStop(0, wash(deep, .82));
  shadow.addColorStop(1, wash(deep, 0));
  c.fillStyle = shadow;
  c.fillRect(675, 141, 102, 102);
}
