// One of the keys already waiting in the dark. The lock is still red hot.
import { bloom, brushRandom, dot, fill, grain, line, type Pen } from "../../sims/illustration";
import { C, shelve, wash } from "../kit";
import { dark, night, soft, sun, tooth, view, words, type Tongue } from "../thumbnail-kit";

const turn = Math.PI * 2, ink = "#080f22", ice = "#bfefff", slate = "#47779a";
const umber = "#5a2619", bronze = "#ae5414", gold = "#ffbe24", pale = "#ffec87", light = "#ffffdf";
const ember = "#ff491c", fire = "#ff8b14", red = "#ae2421";

export function paint(c: Pen, lang: Tongue) {
  shelve("thumb-key-no-lock");
  c.save();
  c.lineJoin = c.lineCap = "round";
  sky(c);
  c.save();
  c.translate(-24, 0);
  if (view.tall) c.transform(1.06, 0, 0, 1.06, -28, -15);
  c.save();
  c.translate(771, 226);
  c.rotate(-.22);
  lock(c);
  c.restore();
  pour(c);
  c.save();
  c.translate(285, 400);
  c.rotate(-.406);
  glow(c, 171, 3, 146, gold, .25);
  key(c);
  c.restore();
  c.restore();
  tooth(c, .16);
  c.translate(0, view.tall ? -189 : -128);
  if (view.tall) c.scale(1.015, 1.07);
  if (lang === "zh") words(c, 130, [["先有钥匙", 97, 2, sun], ["后有锁", 111]]);
  else words(c, 130, [["THE KEY", 101, 4, sun], ["CAME FIRST", 71]]);
  c.restore();
}

function tint(c: Pen, shape: Path2D, g: CanvasGradient, ...inks: string[]) {
  inks.forEach((color, i) => g.addColorStop(i / (inks.length - 1), color));
  c.fillStyle = g;
  c.fill(shape);
}

function glow(c: Pen, x: number, y: number, r: number, color: string, opacity: number) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, wash(color, opacity));
  g.addColorStop(.4, wash(color, opacity * .43));
  g.addColorStop(1, wash(color, 0));
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}

function sky(c: Pen) {
  dark(c, slate, 536, 333);
  c.fillStyle = wash(ink, .7);
  c.fillRect(0, view.top, 960, view.height);
  const rand = brushRandom(947);
  for (let i = 0; i < 452; i++) {
    const x = rand() * 1060, y = 425 + 80 * Math.sin(x / 135 - 1.7) - .64 * Math.max(x - 430, 0);
    const dy = rand() + rand() - 1;
    const r = rand() ** 2;
    bloom(c, x, y + 144 * dy, 7 + 84 * r, 4 + 58 * r, i % 7 ? (i % 2 ? "#377db5" : "#52518f") : ice, .092, i + 7);
  }
  for (let i = 0; i < 4300; i++) {
    const x = rand() * 960, y = rand() * 720 - 90;
    const r = .23 + rand() ** 7 * 1.34;
    if (r > 1.38) glow(c, x, y, 8, ice, .25);
    dot(c, x, y, r, wash(i % 6 ? ice : pale, .14 + .7 * rand()));
  }
  glow(c, 284, 145, 343, ink, 1);
  glow(c, 250, 377, 205, gold, .34);
  const near = [[2, 228, -.6, 1.58], [52, 112, -1, .96], [62, 322, .55, .95], [53, 486, -1.05, 1.1],
    [466, 457, -.21, 1.15], [596, 446, 1.94, .62], [586, 118, -1.79, .93], [604, 15, .24, .51],
    [168, 585, -.26, 1.45], [353, -56, .09, .96], [490, 597, -.19, .99]];
  const placed = near.map(([u, v, a, k]) => [u + k * 23 * Math.cos(a), v + k * 23 * Math.sin(a), 59 * k]);
  for (let i = 0; i < 1740; i++) {
    const x = rand() * 960, y = rand() * 720 - 90;
    const size = .1 + rand() ** 2 * (i < 420 ? .53 : .26);
    const angle = rand() * 4 - 2;
    const u = x + size * 25 * Math.cos(angle), v = y + size * 25 * Math.sin(angle), r = size * 40;
    if (Math.hypot(u - 261, v - 400) < (view.tall ? 152 : 134) + r || Math.hypot(u - 598, v - 283) < 68 + r) continue;
    if (u > 106 - r && u < 549 + r && v > (view.tall ? -30 : 17) - r && v < (view.tall ? 217 : 265) + r) continue;
    if (Math.hypot(u - 717, v - 135) < 131 + r || Math.hypot(u - 750, v - 240) < 139 + r) continue;
    if (u > 330 && u < 636 && v < (u < 446 ? 548 - .43 * u : 602 - .41 * u) + r && v > 477 - .44 * u - r) continue;
    if (placed.some(([px, py, pr]) => Math.hypot(px - u, py - v) < r + pr)) continue;
    placed.push([u, v, r]);
    distant(c, x, y, angle, size, i + 1);
  }
  near.forEach(([x, y, a, k], i) => distant(c, x, y, a, k, 17 + i));
}

// Keys nearer the viewer have different bows, collars and cuts in the bit.
function distant(c: Pen, x: number, y: number, a: number, size: number, seed: number) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(size, size);
  const rand = brushRandom(seed * 1717), edge = "#83b6cb";
  const neck = 19 + rand() * 11, end = 48 + rand() * 25;
  const bow = new Path2D();
  switch (seed % 5) {
    case 0: bow.roundRect(-14, -16, 28, 32, 6); break;
    case 1: bow.addPath(new Path2D("M14 0Q7 -5 7 -13Q0 -21 -7 -13L-15 0L-7 13Q0 21 7 13Q7 5 14 0Z")); break;
    case 2: bow.addPath(new Path2D("M12 0C25 -13 5 -21 -2 -11C-20 -18 -20 18 -2 11C5 21 25 13 12 0Z")); break;
    default: bow.ellipse(0, 0, 9 + 6 * rand(), 13 + rand() * 6, 0, 0, turn);
  }
  const stem = new Path2D(`M13 0H${end}M${neck} -5V5`);
  const slots = 2 + seed % 3;
  for (let i = 0; i < slots; i++) {
    const u = end - 3 - i * 7;
    stem.moveTo(u, 0);
    stem.lineTo(u, 7 + rand() * 11);
  }
  if (seed % 2) {
    stem.moveTo(neck + 5, -4);
    stem.lineTo(neck + 5, 4);
  }
  c.globalAlpha = .19 + Math.min(size, .91) * .38;
  for (const path of [bow, stem]) {
    line(c, path, ink, 8.7);
    line(c, path, edge, 5.8);
  }
  if (size > .52) {
    const gleam = c.createLinearGradient(0, -13, -3, 14);
    [ice, slate, ink, ice, slate, ink, ice].forEach((color, i) => gleam.addColorStop(i / 6, color));
    c.lineWidth = 4.75;
    c.strokeStyle = gleam;
    c.stroke(bow);
    c.stroke(stem);
    c.translate(-.65, -1.8);
    line(c, bow, ice, 1.3);
    line(c, stem, ice, 1.1);
  }
  c.restore();
}

function patina(c: Pen, shape: Path2D, x: number, y: number, w: number, h: number) {
  c.save();
  c.clip(shape);
  const rand = brushRandom(797 + x);
  for (let i = 0; i < 80; i++) {
    const u = x + w * rand(), v = y + h * rand(), size = 2 + rand() ** 3 * 14;
    bloom(c, u, v, size, size * .64, i % 3 ? bronze : light, .15, 97 + i);
    for (let j = 0; j < 4; j++) {
      const a = u + j * rand(), b = v + rand() * 4;
      line(c, `M${a} ${b}l${1 + 8 * rand()} ${-rand() * 2}`, wash(j % 3 ? umber : light, .04 + .26 * rand()), .24 + .69 * rand());
    }
  }
  grain(c, shape, .35);
  c.restore();
}

function key(c: Pen) {
  const bit = new Path2D("M235 5H345V72L319 72V51H304V84H277V44H261V67H235Z");
  const back = new Path2D("M235 4L227 12V74H254L261 67V51H270V91H297L304 84V58H312V79H338L345 72V14Z");
  line(c, back, umber, 4);
  tint(c, back, c.createLinearGradient(226, 20, 343, 15), bronze, umber, gold, umber, bronze, umber);
  fill(c, "M227 74L235 67L261 67L254 74ZM270 91L277 84L304 84L297 91ZM312 79L319 72L345 72L338 79Z", umber);
  line(c, "M227 74L235 67M270 91L277 84M312 79L319 72", bronze, 1.5);
  line(c, bit, umber, 4);
  tint(c, bit, c.createLinearGradient(238, 16, 343, 67), bronze, gold, pale, light, gold, bronze, pale);
  fill(c, "M235 21H345V32Q283 28 235 36Z", wash(umber, .57));
  fill(c, "M235 5V67L240 62V5M277 19V84L282 79V20M319 18V72L324 67V18", pale);
  fill(c, "M235 67H261L257 62H240M277 84H304L299 79H282M319 72H345L341 67H324", bronze);
  line(c, "M236 24V67M262 43H277V83M305 51H319V71", light, 2.6);
  line(c, "M345 72V20M303 83V50M261 67V44", umber, 2.2);
  for (const [x, h] of [[248, 57], [291, 73], [332, 62]]) {
    line(c, `M${x} 30V${h}`, wash(umber, .65), 4);
    line(c, `M${x + 2} 30V${h - 1}`, pale, 1.9);
  }
  patina(c, bit, 232, 17, 117, 66);

  const shaft = new Path2D("M76 -23L355 -18Q369 0 355 18L76 23Z");
  line(c, shaft, umber, 6);
  tint(c, shaft, c.createLinearGradient(0, -20, 0, 21), gold, light, pale, gold, bronze, umber, gold);
  line(c, "M117 -19L352 -17", pale, 3.4);
  line(c, "M127 0H355", bronze, 2.1);
  line(c, "M231 2L355 1M151 -8L199 -8", light, 1.6);
  fill(c, "M355 -18Q370 0 355 18Q363 -4 355 -18", umber);
  patina(c, shaft, 105, -19, 245, 39);
  for (const [x, w, r] of [[105, 16, 31], [116, 7, 36], [129, 15, 33], [142, 6, 26], [220, 8, 24], [230, 7, 28]]) {
    const band = new Path2D();
    band.roundRect(x - w / 2, -r, w, 2 * r, 3);
    line(c, band, umber, 3.3);
    tint(c, band, c.createLinearGradient(0, -r, 0, r), bronze, pale, light, gold, bronze, umber, pale);
    line(c, `M${x - w * .37} ${2 - r}v${r * 1.61}`, wash(pale, .7), 1.5);
  }
  // The two arms and the stem of an antibody cast into the bow.
  c.save();
  c.rotate(1.82);
  const fork = new Path2D("M80 -22Q22 -4 6 -20Q-18 -45 -32 -79L-61 -53Q-38 -14 -21 0Q-38 14 -61 53L-32 79Q-18 45 6 20Q22 4 80 22Z");
  line(c, fork, umber, 6);
  tint(c, fork, c.createLinearGradient(-35, -44, 25, 45), gold, light, gold, bronze, pale, gold, bronze);
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(1, sign);
    line(c, "M74 3Q7 -4 -5 10Q-28 34 -45 64", bronze, 4.6);
    line(c, "M74 6Q7 -1 -2 13Q-26 37 -42 67", pale, 2.7);
    line(c, "M67 17Q22 6 6 20Q-18 45 -32 79", light, 2);
    line(c, "M-7 31Q-16 42 -28 67", umber, 13);
    line(c, "M-7 30Q-16 41 -28 66", gold, 11);
    line(c, "M-10 28Q-20 41 -31 63", light, 3.5);
    c.restore();
  }
  patina(c, fork, -55, -63, 125, 126);
  c.restore();
  bow(c);
  glints(c);
}

// Lathe cuts in the bow catch opposing reflections from the forge and the cold sky.
function bow(c: Pen) {
  const hoop = (r: number) => {
    const p = new Path2D();
    p.arc(0, 0, r, 0, turn);
    return p;
  };
  const band = (r: number, width: number, start: number, ...colors: string[]) => {
    const g = c.createConicGradient(start, 0, 0);
    colors.forEach((color, i) => g.addColorStop(i / colors.length, color));
    g.addColorStop(1, colors[0]);
    c.strokeStyle = g;
    c.lineWidth = width;
    c.stroke(hoop(r));
  };
  c.save();
  c.translate(-5, 8);
  band(92, 46, 0, gold, bronze, umber, ink, umber, bronze, gold, ink, umber, pale, bronze, umber);
  band(111, 2, .1, bronze, gold, bronze, ember, umber, gold);
  c.restore();
  band(91, 48, 0, umber, bronze, ink, bronze, gold, umber);
  band(91, 46, .17, bronze, umber, gold, light, bronze, gold, pale, light, gold, bronze, gold, pale);
  band(91, 39, 0, gold, bronze, umber, gold, pale, bronze, gold, light, gold, bronze, pale, light);
  band(91, 33, .24, umber, gold, light, bronze, umber, gold, light, bronze, umber, gold);
  band(91, 26, .2, gold, bronze, umber, gold, pale, bronze, gold, light, gold, bronze, pale, light);
  band(91, 20, 0, bronze, umber, gold, bronze, gold, light, pale, bronze, umber, gold, light);
  const rand = brushRandom(52);
  for (let i = 0; i < 48; i++) {
    c.rotate(turn / 48);
    const a = turn * i / 48, k = .5 - Math.sin(a) * .48;
    fill(c, "M84 4Q86 -6 98 -5Q94 4 84 4", wash(umber, .53));
    fill(c, "M83 2Q86 -6 97 -6Q91 -1 83 2", wash(light, .45 + k * .53));
    line(c, "M85 5L94 0", wash(pale, .33 + .5 * k), .98);
  }
  for (let i = 0; i < 340; i++) {
    const r = 68 + rand() * 45, a = turn * rand(), scratch = new Path2D();
    scratch.arc(0, 0, r, a, a + .007 + rand() ** 2 * .32);
    line(c, scratch, wash(i % 3 ? umber : light, .05 + .29 * rand()), .23 + rand() * .85);
  }
  line(c, "M-112 5A112 112 0 0 1 67 -90M-57 38A69 69 0 0 0 45 52", light, 3.4);
  glow(c, -37, -92, 94, pale, .41);
}

// Broken reflections of the same bright source on the collars and rim.
function glints(c: Pen) {
  c.save();
  c.globalCompositeOperation = "screen";
  for (const [x, y, r] of [[-18, -103, 67], [78, -56, 29], [116, -22, 32], [308, -10, 50], [290, 48, 23]]) {
    glow(c, x, y, r * 1.64, fire, .36);
    glow(c, x, y, r * .56, pale, .59);
    glow(c, x, y, r * .18, light, .97);
  }
  c.restore();
}

function shackle(c: Pen) {
  const steel = "#254366", blue = "#7298ac";
  const arch = new Path2D("M-95 -48L-95 -107C-96 -218 94 -224 95 -109V-44H49V-109C50 -168 -51 -160 -50 -104V-50Z");
  line(c, arch, ink, 6);
  tint(c, arch, c.createLinearGradient(-94, 0, 95, 0), blue, steel, ink, ice, blue, slate, ink, steel, bronze, ember, pale);
  c.save();
  c.clip(arch);
  const reflected = new Path2D("M-85 -64V-105C-87 -208 87 -202 88 -107L88 -51H66V-102C65 -173 -67 -179 -67 -104V-57Z");
  tint(c, reflected, c.createLinearGradient(-84, -121, 89, -156), ice, blue, ice, C.paper, slate, ink, red);
  fill(c, "M-70 -92C-79 -166 41 -192 64 -122C38 -177 -71 -165 -58 -87", wash(ink, .7));
  line(c, "M-85 -81L-85 -112Q-83 -156 -36 -172M-27 -175Q29 -188 66 -151", ice, 4);
  line(c, "M-54 -83L-54 -108Q-53 -135 -23 -144", wash(fire, .81), 3);
  glow(c, 86, -82, 89, ember, .84);
  line(c, "M89 -71L89 -116Q86 -144 70 -156", gold, 4);
  const rand = brushRandom(49);
  for (let i = 0; i < 228; i++) {
    const arc = new Path2D(), a = Math.PI + rand() * 3.2, r = 50 + rand() * 48;
    arc.ellipse(0, -108, r, r * .93, 0, a, a + .02 + .29 * rand());
    line(c, arc, wash(i % 4 ? ink : light, .09 + .34 * rand()), .42 + rand() * .78);
  }
  grain(c, arch, .46);
  c.restore();
}

function lock(c: Pen) {
  glow(c, 76, 60, 268, red, .76);
  glow(c, 64, 76, 183, ember, .82);
  shackle(c);
  // The old iron has set along the left edge. The other end is still flowing.
  const pool = "L115 -45Q122 -31 118 -7Q116 17 129 32Q135 41 127 35C111 23 114 46 110 59C104 78 94 61 94 85L95 105C94 118 85 111 85 100Q85 71 78 83C54 113 50 75 44 138C42 159 32 145 34 132C37 114 31 108 24 117Q14 131 12 155Q10 177 1 163C-4 150 4 131 -16 134";
  const body = new Path2D("M-119 -62L-101 -82H79L103 -69" + pool + "L-88 103L-116 75Z");
  const rim = c.createLinearGradient(-66, -44, 57, 67);
  [ink, ink, red, ember, gold].forEach((color, i) => rim.addColorStop(i / 4, color));
  c.strokeStyle = rim;
  c.lineWidth = 6;
  c.stroke(body);
  tint(c, body, c.createLinearGradient(-93, -74, 76, 95), ice, slate, ink, red, ember, pale);
  c.save();
  c.clip(body);
  const bevel = "M-119 74L-99 63L-78 87L-81 110L-92 106ZM-80 85L-12 118L-17 139L-83 110Z";
  fill(c, bevel, wash(ink, .6));
  line(c, "M-118 73L-118 -61L-101 -82H90L108 -70", ice, 6);
  line(c, "M-102 74L-103 -53L-90 -68H75", night, 7);
  const face = new Path2D("M-101 -51L-87 -64H83L119 -30V160H0L-78 87L-101 63Z");
  tint(c, face, c.createLinearGradient(-94, -41, 80, 76), slate, night, red, ember, pale);
  line(c, "M-24 112L-78 87L-99 63L-100 -51L-87 -64H69", wash(ice, .49), 2.8);
  const rand = brushRandom(78);
  for (let i = 0; i < 115; i++) {
    const x = rand() * 225 - 105, y = rand() * 194 - 67;
    bloom(c, x, y, 4 + 18 * rand(), 4 + 16 * rand(), i % 3 ? (x + y > 52 ? gold : ink) : fire, .26, i + 8);
  }
  glow(c, 43, 103, 114, gold, .97);
  glow(c, 94, 39, 107, gold, .96);
  glow(c, 52, 73, 68, pale, .92);
  soft(c, 4, () => line(c, "M103 -69" + pool, wash(fire, .65), 24));
  soft(c, 1.4, () => line(c, "M103 -69" + pool, pale, 12));
  line(c, "M103 -69" + pool, light, 3.6);
  for (let i = 0; i < 230; i++) {
    const x = 49 + 76 * rand(), y = 28 + (rand() - rand()) * 114;
    const d = rand() ** 2 * 11;
    line(c, `M${x} ${y}q${-d * .18} ${d * .66} ${-d * .43} ${d}`, wash(i % 3 ? light : red, .12 + .42 * rand()), .42 + rand() * 1.86);
  }
  grain(c, body, .46);
  c.restore();
  socket(c);
  glow(c, 93, 52, 80, gold, .54);
  glow(c, 21, 137, 69, fire, .42);
  sparks(c);
}

function sparks(c: Pen) {
  const rand = brushRandom(814);
  for (let i = 0; i < 290; i++) {
    const a = rand() * 3.36 - .95, r = 123 + rand() ** 2 * 167;
    const x = r * Math.cos(a), y = r * Math.sin(a);
    const size = rand() ** 3;
    const p = new Path2D();
    p.moveTo(x, y);
    p.lineTo(x * (1 + .14 * size), y * (1 + .14 * size));
    if (size > .4) glow(c, x, y, 11, ember, .76);
    line(c, p, wash(i % 3 ? fire : pale, rand()), .5 + rand() * 1.6);
    dot(c, x, y, .5 + size * 1.57, wash(pale, .39 + rand() * .6));
  }
}

function socket(c: Pen) {
  const hole = new Path2D("M-18 32A44 44 0 1 1 18 32L32 88H-32Z");
  c.save();
  c.scale(1.3, 1.2);
  line(c, hole, umber, 3);
  tint(c, hole, c.createLinearGradient(-39, -35, 40, 66), ice, slate, ink, bronze, ember, pale);
  c.restore();
  c.save();
  c.scale(1.2, 1.1);
  tint(c, hole, c.createLinearGradient(-38, -35, 18, 79), night, red, ember, fire, pale);
  c.restore();
  line(c, hole, gold, 9);
  line(c, hole, light, 4);
  fill(c, hole, ink);
  c.save();
  c.clip(hole);
  const inside = new Path2D("M-35 85L21 77L7 27C41 11 37 -49 -16 -55L49 -62V105H-39Z");
  tint(c, inside, c.createLinearGradient(14, -49, 24, 93), red, fire, red, umber, bronze, red, fire);
  grain(c, inside, .46);
  line(c, "M-31 88L29 87L15 32Q42 18 42 -9", fire, 3);
  c.restore();
  for (const y of [-40, 52]) {
    const rivet = new Path2D();
    rivet.arc(-79, y, 10, 0, turn);
    dot(c, -81, y + 2, 12, ink);
    tint(c, rivet, c.createRadialGradient(-75, y - 6, 2, -79, y, 11), ice, slate, night, bronze);
    dot(c, -75, y - 5, 2, light);
  }
}

function pour(c: Pen) {
  // Keep the impact at y = 145 while the stream enters through the top,
  // clear of the right edge of the taller frame.
  c.save();
  if (view.tall) c.transform(1, 0, 0, 1.4, 0, -58);
  const jet = new Path2D("M967 -132Q866 -29 856 93C854 144 860 141 824 127Q837 144 849 153C861 164 872 170 894 169Q873 150 877 133C886 101 869 110 893 40Q932 -59 1019 -112Z");
  glow(c, 915, -24, 173, ember, .53);
  glow(c, 874, 89, 127, ember, .87);
  glow(c, 864, 145, 106, gold, .94);
  soft(c, 3, () => line(c, jet, wash(ember, .76), 14));
  line(c, jet, gold, 4);
  tint(c, jet, c.createLinearGradient(859, 48, 884, 56), fire, pale, light, pale, gold);
  fill(c, "M978 -119Q880 -29 862 87Q878 -37 954 -100L986 -139ZM863 73Q864 116 857 136L863 129L862 144L879 156Q868 120 876 78L866 113Z", light);
  line(c, "M1001 -110C908 -21 886 46 881 75M865 82Q863 127 869 135", light, 2.8);
  c.restore();
  const rand = brushRandom(9431);
  for (let i = 0; i < 129; i++) {
    const x = (rand() - .4) * 182, y = rand() * -95 + 6;
    const r = .28 + rand() ** 5 * 2.9;
    const curve = new Path2D();
    curve.moveTo(866 + x, 146 + y);
    curve.lineTo(866 + x * 1.1, 146 + y * 1.1);
    if (r > 1.5) glow(c, 866 + x, 146 + y, r * 3.8, ember, .58);
    line(c, curve, i % 2 ? gold : light, r);
  }
  for (let i = 0; i < 130; i++) {
    const x = 866 + 57 * (rand() - rand()), y = 149 + (rand() - rand()) * 29;
    const r = 1 + rand() ** 3 * 4;
    dot(c, x, y, r, wash(gold, .25 + rand() * .72));
    dot(c, x, y, r * .67, wash(light, .72));
  }
  glow(c, 865, 149, 53, pale, .96);
  soft(c, 3.5, () => {
    bloom(c, 868, 151, 32, 19, pale, .95, 85);
    bloom(c, 863, 141, 21, 28, light, .89, 40);
  });
  fill(c, "M838 143Q856 146 861 125C863 110 866 142 875 135Q883 124 891 126Q877 133 877 144Q878 152 891 147Q876 155 886 169Q875 159 873 165Q869 157 864 169Q863 148 850 153Q860 151 838 143Z", light);
  line(c, "M841 144Q854 147 857 141M871 158Q878 157 883 163M877 136Q886 122 892 125", light, 2.1);
  glow(c, 864, 144, 31, light, .9);
}
