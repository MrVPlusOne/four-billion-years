import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, ground, mix, wash } from "../kit";

const dark = mix(C.ok, C.ink, .58);
const lime = mix(C.ok, C.energy, .55);
const sun = mix(C.energy, C.paper, .62);
const wood = mix(C.energy, C.ink, .63);
const clay = mix(C.selfish, C.energy, .36);
const umber = mix(clay, C.ink, .62);

function ellipse(x: number, y: number, rx: number, ry: number) {
  const d = new Path2D();
  d.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  return d;
}

// The bowed midrib and curving secondaries of the oxygen tracer, with a
// tapering third order of veins to hold up to the camera moving in.
function lamina(c: Pen, shade: boolean) {
  c.translate(6, 118);
  const leaf = new Path2D("M0 0C12-38 42-70 82-84Q128-104 174-96C216-96 250-86 285-66Q303-58 322-40C348-20 372-6 400 0Q364 6 326 34C292 60 260 72 224 83Q165 101 118 87C63 78 26 52 0 0Z");
  fill(c, leaf, mix(lime, sun, .25));
  c.save();
  c.clip(leaf);
  bloom(c, 90, 55, 167, 129, C.ok, .95, 23);
  bloom(c, 317, -19, 137, 83, lime, .69, 11);
  bloom(c, 306, -60, 130, 83, sun, .48, 71);
  bloom(c, 282, 69, 107, 71, C.ok, .75, 85);
  bloom(c, 132, -86, 119, 48, sun, .61, 14);
  bloom(c, 60, 4, 100, 38, dark, .65, 46);
  fill(c, "M0 0Q145-25 400 0V118H0Z", wash(dark, .31));
  const rnd = brushRandom(451);
  for (let i = 0; i < 115; i++) {
    const x = 395 * rnd(), y = 196 * rnd() - 98;
    bloom(c, x, y, 6 + 28 * rnd(), 4 + 16 * rnd(), rnd() < .45 ? C.paper : dark, .04 + .14 * rnd(), i + 4);
  }
  if (!shade) {
    // The tip of the blade is thin enough to see the sun through it.
    bloom(c, 381, 31, 134, 128, lime, .43, 37);
    dot(c, 389, 32, 118, wash(sun, .33));
    bloom(c, 379, 4, 70, 74, sun, .49, 24);
  }
  const rib = (x: number) => -.12 * x * (1 - x / 400);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      const a = 5 + 34 * i + (side > 0 ? 9 : 0) + 5 * rnd();
      const span = 1 - .58 * (a / 400) ** 2;
      const point = (t: number) => [a + 185 * t - 64 * t * t, rib(a) + side * span * (42 * t + 105 * t * t)];
      const vein = new Path2D();
      for (let j = 0; j <= 32; j++) {
        const [x, y] = point(j / 32);
        vein.lineTo(x, y);
      }
      line(c, vein, wash(dark, .47), 3.1);
      line(c, vein, wash(sun, .9), 1.75);
      for (let j = 1; j < 17; j++) {
        const [x, y] = point((j + rnd() * .75) / 18);
        const k = side * (6 + 8 * rnd());
        line(c, `M${x} ${y}q12 ${-k} 22 ${-k * .75}t15 ${-k * .6}`, wash(sun, .59), .82);
        line(c, `M${x + 11} ${y - .62 * k}l6 ${1.1 * k}`, wash(dark, .41), .65);
      }
    }
  }
  const mid = new Path2D("M-4-5Q197-32 400 0Q186-18-3 6Z");
  line(c, mid, dark, 2.5);
  fill(c, mid, sun);
  grain(c, leaf, .7);
  if (shade) fill(c, leaf, wash(dark, .44));
  c.restore();
  line(c, leaf, dark, 2);
  line(c, "M3-3Q30-85 133-95", wash(sun, .72), 1.4);
}

/** The stalk joins at (x, y). Rotate the blade around that point. */
export function blade(c: Pen, x: number, y: number, size: number, angle: number, breadth = 1, shade = false) {
  const tile = cached(shade ? "shade" : "sun", () => plate(412, 236, p => lamina(p, shade)));
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size / 400, size * breadth / 400);
  c.drawImage(tile, -6, -118, 412, 236);
  c.restore();
}

function landscape(c: Pen) {
  c.drawImage(ground(), 0, 0, 960, 540);
  const random = brushRandom(210);
  bloom(c, 96, 90, 470, 285, C.membrane, .29, 2);
  bloom(c, 670, 124, 390, 300, C.energy, .26, 16);
  bloom(c, 517, 70, 270, 220, C.card, .56, 37);
  dot(c, 661, 90, 56, wash(C.card, .91));
  for (let i = 0; i < 9; i++) {
    bloom(c, random() * 960, 110 + random() * 142, 80 + random() * 120, 8 + random() * 19, C.card, .28, i + 21);
  }
  for (const [x, y] of [[62, 251], [470, 246], [812, 229], [287, 278], [665, 297]]) {
    c.save();
    c.translate(x, y);
    fill(c, "M-85 58L0 0L89 56V202H-85Z", mix(wood, C.paper, .79));
    fill(c, "M-97 60L0-3L39 22V-10H55V33L96 60H81L0 8L-77 60Z", mix(C.machine, C.paper, .52));
    fill(c, "M-84 58L0 5L-8 9L-122 11L-192 58Z", mix(clay, C.paper, .6));
    for (const dx of [-44, 0, 44]) fill(c, `M${dx - 9} 82v29h17v-29Z`, mix(C.ink, C.paper, .68));
    c.restore();
  }
  for (let i = 0; i < 62; i++) {
    const x = random() * 960;
    const y = 330 + random() * 58 + 32 * Math.sin(x / 64);
    bloom(c, x, y, 17 + 70 * random(), 43 + 51 * random(), i % 3 ? C.ok : lime, .17, i + 31);
  }
  fill(c, "M0 0H960V400H0Z", wash(C.paper, .23));
  grain(c, new Path2D("M0 0H960V413H0Z"), .29);
}

function room(c: Pen) {
  landscape(c);
  casement(c);
}

/** How far the posts and the curtain go on above the frame, for a camera that comes in from close by. */
const ABOVE = 200;
/** The window's posts and its sill, with nothing painted where one looks out. */
function casement(c: Pen) {
  const frame = mix(C.energy, C.paper, .84);
  for (const x of [172, 802]) {
    c.fillStyle = frame;
    c.fillRect(x, -ABOVE, 33, 398 + ABOVE);
    c.fillStyle = mix(wood, C.paper, .59);
    c.fillRect(x, -ABOVE, 7, 398 + ABOVE);
    line(c, `M${x} ${-ABOVE}V387m8 0V${-ABOVE}m25 0V387`, wash(wood, .75), 1.7);
    line(c, `M${x + 28} ${-ABOVE}V387`, C.paper, 4);
  }
  fill(c, "M0 382H960V540H0Z", frame);
  fill(c, "M0 399H960V415H0ZM0 496H960V540H0Z", mix(wood, C.paper, .58));
  line(c, "M0 382H960M0 398H960M0 415H960M0 494H960M0 510H960", wood, 1.6);
  line(c, "M0 390H960M0 500H960", C.paper, 6);
  fill(c, "M0 417H179L42 495H0ZM800 417H834L703 495H656Z", wash(C.machine, .27));
  const sill = new Path2D("M0 415H960V540H0Z"), rand = brushRandom(82);
  for (let i = 0; i < 90; i++) {
    const x = rand() * 960, y = 417 + rand() * 117;
    line(c, `M${x} ${y}q55 -2 ${18 + rand() * 178} -1`, wash(wood, .18), .74);
  }
  bloom(c, 241, 460, 261, 29, C.machine, .21, 9);
  grain(c, sill, .37);
}

function vessel(c: Pen) {
  const saucer = new Path2D("M291 452L303 474C316 496 534 496 547 474L559 452Z");
  fill(c, saucer, clay);
  grain(c, saucer, .61);
  line(c, saucer, umber, 2);
  const lip = ellipse(425, 453, 134, 21);
  fill(c, lip, mix(umber, clay, .37));
  line(c, lip, mix(clay, sun, .6), 5);
  line(c, lip, umber, 1.5);
  const pot = new Path2D("M306 318L339 451C355 474 494 474 511 451L544 318Z");
  fill(c, pot, mix(clay, C.paper, .18));
  c.save();
  c.clip(pot);
  bloom(c, 354, 397, 116, 129, umber, .7, 73);
  bloom(c, 524, 401, 33, 124, sun, .59, 51);
  fill(c, "M302 340Q402 392 555 342V286H300Z", wash(umber, .67));
  for (let i = 0; i < 7; i++) line(c, `M${319 + i * 3.8} 361l25 90`, wash(umber, .67), .82);
  grain(c, pot, .68);
  c.restore();
  line(c, pot, umber, 2);
  const rim = new Path2D("M297 320L302 346C323 373 528 373 548 346L553 320Z");
  fill(c, rim, mix(clay, C.paper, .19));
  c.save();
  c.clip(rim);
  bloom(c, 320, 344, 150, 37, umber, .44, 33);
  grain(c, rim, .75);
  c.restore();
  line(c, rim, umber, 2);
  const neck = ellipse(425, 320, 128, 19);
  fill(c, neck, mix(clay, sun, .66));
  line(c, neck, umber, 2);
  const soil = ellipse(425, 321, 115, 13.5);
  fill(c, soil, umber);
  grain(c, soil);
  const rnd = brushRandom(713);
  for (let i = 0; i < 70; i++) dot(c, 328 + 195 * rnd(), 316 + 12 * rnd(), .8 + 1.6 * rnd(), wash(sun, .36));
}

function blossom(c: Pen) {
  c.translate(39, 39);
  c.rotate(.38);
  c.scale(1, .8);
  const petal = new Path2D("M0 0C-6-8-20-30-4-34C10-39 16-18 0 0Z");
  for (let i = 0; i < 5; i++) {
    c.rotate(2 * Math.PI / 5);
    fill(c, petal, C.card);
    line(c, petal, wood, 1);
    line(c, "M0-2Q-7-19-5-27M1-1Q5-22 3-27", wash(wood, .47), .65);
  }
  dot(c, 0, 0, 7, lime);
  for (let i = 0; i < 12; i++) {
    c.rotate(.524);
    line(c, "M0 0L-1 -11", wood, 1.1);
    dot(c, -1, -10 - 2 * (i % 2), 2, C.energy);
  }
  dot(c, 0, 0, 4, sun);
}

function stems(c: Pen) {
  vessel(c);
  for (const path of [
    "M422 325C426 237 402 170 447 106",
    "M423 303Q401 239 316 220",
    "M419 218Q403 178 366 155",
    "M402 186L352 178",
    "M420 260Q464 222 506 191",
    "M430 324C448 268 522 259 570 247",
    "M417 321C394 291 367 285 339 284",
    "M425 324Q448 285 492 301",
  ]) {
    line(c, path, dark, 8);
    line(c, path, lime, 5.4);
    line(c, path, wash(sun, .75), 1.3);
  }
}

/** The morning on the far side of the window. */
export function outdoors(c: Pen) {
  c.drawImage(cached("outdoors", () => plate(960, 540, landscape)), 0, 0, 960, 540);
}

/** The window and the plant on its sill, over `outdoors`, leaving the sunlit leaf free to come forward. */
export function windowsill(c: Pen, t: number) {
  c.drawImage(cached("casement", () => plate(960, 540 + ABOVE, p => { p.translate(0, ABOVE); casement(p); })), 0, -ABOVE, 960, 540 + ABOVE);
  const drift = 6 * Math.sin(t * .62);
  c.save();
  c.translate(drift, 0);
  fill(c, `M-10 ${-ABOVE}H159V0Q58 240 120 438Q62 458-10 436Z`, wash(C.paper, .86));
  for (const x of [21, 46, 82, 96, 143]) {
    line(c, `M${x} ${-ABOVE}V0Q${x - 80} 229 ${x - 28} 441`, wash(C.machine, .17), x === 96 ? 28 : 7);
  }
  c.restore();
  c.drawImage(cached("pot", () => plate(320, 410, p => { p.translate(-275, -86); stems(p); })), 275, 86, 320, 410);
  for (const [x, y, size, angle, breadth, shade] of [
    [447, 106, 85, -1.14, .8, 0], [447, 106, 123, -2.75, .65, 1],
    [366, 155, 153, -2.81, .89, 1], [366, 155, 94, 2.4, .6, 1],
    [316, 220, 163, -3.12, .67, 1], [339, 284, 166, 2.59, .98, 1],
    [420, 214, 124, -1.97, .95, 1], [570, 247, 143, -.21, .94, 1],
    [570, 247, 107, .68, .6, 0], [492, 301, 120, .72, 1.03, 1],
    [419, 254, 131, 3.07, .84, 0], [423, 282, 104, 1.88, 1.15, 1],
  ]) blade(c, x, y, size, angle + .027 * Math.sin(t + x + size), breadth, !!shade);
  c.drawImage(cached("flower", () => plate(78, 78, blossom)), 313, 139, 78, 78);
}

function guard(c: Pen, side: number) {
  c.save();
  c.translate(780, 260);
  c.scale(side, 1);
  const cell = new Path2D("M0-251C144-306 234-132 221 12C222 200 75 302 0 251L0 210C62 169 101 105 101 1C105-121 46-179 0-211Z");
  fill(c, cell, mix(C.ok, C.paper, .5));
  c.save();
  c.clip(cell);
  bloom(c, 124, 37, 106, 241, C.ok, .63, 75);
  bloom(c, 52, -191, 95, 122, C.energy, .33, 42);
  line(c, cell, wash(dark, .4), 23);
  grain(c, cell, .8);
  const lines = new Path2D();
  for (let i = 0; i < 8; i++) {
    lines.moveTo(5, -234 - i * 3);
    lines.bezierCurveTo(182 + i * 6, -124, 179 + i * 5, 139, 4, 226 + i * 3);
  }
  hatch(c, cell, lines, wash(dark, .64));
  for (let i = -4; i <= 4; i++) {
    const y = i * 51, x = 154 - .002 * y * y + side * 19 * Math.cos(i * 2);
    const cp = ellipse(x, y, 15, 20);
    fill(c, cp, mix(C.ok, dark, .13));
    line(c, cp, dark, 1.5);
    for (const dy of [-8, -4, 0, 4, 8]) line(c, `M${x - 8} ${y + dy}h16`, wash(sun, .48), 1.1);
  }
  c.restore();
  line(c, cell, dark, 3);
  c.restore();
}

export function pore(c: Pen) {
  c.drawImage(cached("stoma", () => plate(960, 540, p => {
    p.drawImage(ground("water"), 0, 0, 960, 540);
    bloom(p, 242, 170, 511, 365, lime, .11, 37);
    bloom(p, 63, 520, 368, 136, C.ok, .13, 67);
    p.save();
    p.clip(ellipse(780, 260, 140, 235));
    // The same sun and rooftops seen through the pore. Keep clear sky
    // behind the released molecule and its label.
    p.translate(780, 100);
    p.scale(1.47, 1.47);
    p.drawImage(cached("window", () => plate(960, 540, room)), -661, -90, 960, 540);
    p.restore();
    guard(p, -1);
    guard(p, 1);
  })), 0, 0, 960, 540);
}
