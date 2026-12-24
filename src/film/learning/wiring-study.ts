// A winter evening seen from the writing desk. Leave the wall in the
// middle dark for the place, date and name, the lamp trained on the page.
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, H, W, cached, clamp, ease, ground, mix, wash } from "../kit";

const navy = mix(C.ink, C.membrane, .33);
const glass = mix(C.ok, C.ink, .36);
const bronze = mix(C.proton, C.ink, .6), brass = mix(C.energy, C.proton, .26);
const light = mix(C.energy, C.paper, .69);
const wood = mix(bronze, C.ink, .56);
const night = mix(C.machine, C.membrane, .37);
const windowPane = "M646 -2H962V247L646 255Z";

const outdoors = () => cached("winter", () => plate(335, 270, c => {
  c.translate(-635, 0);
  const shape = new Path2D(windowPane);
  fill(c, shape, night);
  bloom(c, 736, 6, 280, 81, navy, .56, 42);
  bloom(c, 817, 160, 218, 63, C.water, .55, 13);
  const rand = brushRandom(921);
  for (let i = 0; i < 25; i++) {
    const x = 616 + 16 * i, y = 169 - rand() * 41;
    fill(c, `M${x} ${y}l14 -6 13 5v62h-27Z`, wash(navy, .38));
  }
  // Slate roofs under new snow.
  for (const [x, y, size] of [[654, 191, .85], [776, 185, 1], [911, 215, 1.38]]) {
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    fill(c, "M-73 0L-47 -37H56L79 1V100H-73Z", navy);
    fill(c, "M-70 3L-47 -36L-22 3V91H-70Z", night);
    fill(c, "M-79 4L-48 -41L59 -39L84 1Q26 7 -22 4L-47 -30L-73 5Z", C.water);
    line(c, "M-49 -35L-23 1L75 -1", wash(night, .67), 2);
    fill(c, "M16 -23L15 -59H27L28 -23Z", navy);
    line(c, "M14 -59H29", C.water, 4);
    for (const x of [-54, -7, 22, 53]) {
      c.fillStyle = rand() < .6 ? light : night;
      c.fillRect(x, 15, 13, 20);
      line(c, `M${x + 6} 15v20m-6 -12h13`, navy, 2);
    }
    c.restore();
  }
  for (const [x, y, width] of [[701, 106, 34], [853, 64, 58], [810, 141, 32], [948, 83, 47]]) {
    line(c, `M${x} ${y}V267`, navy, 3);
    for (let j = 0; j < 61; j++) {
      const v = y + (258 - y) * j / 61, d = j % 2 ? 1 : -1;
      const reach = d * width * (.12 + j / 62) * (.41 + rand() * .87);
      const branch = `M${x} ${v}q${reach * .62} 19 ${reach} 17`;
      line(c, branch, mix(navy, C.ink, rand() * .5), 5 + 3 * rand());
      if (j % 7 < 2) line(c, branch, wash(C.water, .84), 1.5 + 3 * rand());
    }
  }
  grain(c, shape, .65);
}));

const room = () => cached("desk", () => plate(W, H, c => {
  c.drawImage(ground("night"), 0, 0, W, H);
  const rand = brushRandom(98);
  bloom(c, 141, 279, 173, 226, brass, .22, 19);
  bloom(c, 559, 181, 292, 206, C.ink, .35, 31);
  // Window recess and sash.
  fill(c, "M609 -5H960V282L619 297Z", wood);
  fill(c, "M620 -5L639 -5L646 258L628 270Z", bronze);
  line(c, "M613 -5L622 280M631 -3L636 261", wash(brass, .43), 2);
  c.save();
  c.globalCompositeOperation = "destination-out";
  fill(c, windowPane, C.ink);
  c.restore();
  line(c, "M778 -6L783 255M640 95L963 91", wood, 13);
  line(c, "M785 -6L789 250M640 87L963 84", wash(C.water, .53), 1.8);
  fill(c, "M611 268L653 248L960 244V265L612 276Z", mix(wood, C.machine, .56));
  line(c, "M611 268L960 258", wash(light, .72), 2.4);

  const table = new Path2D("M-2 296L963 278V542H-2Z");
  fill(c, table, wood);
  c.save();
  c.clip(table);
  bloom(c, 407, 398, 474, 139, bronze, .88, 13);
  bloom(c, 295, 358, 290, 88, brass, .59, 16);
  bloom(c, 252, 362, 204, 59, light, .35, 12);
  for (let i = 0; i < 149; i++) {
    const x = rand() * W - 136, y = 280 + rand() * 264;
    line(c, `M${x} ${y}q${142 * rand()} ${rand() * 12 - 9} ${30 + 186 * rand()} -7`, wash(i % 3 ? C.ink : light, .05 + rand() * .14), 1 + rand());
  }
  grain(c, table, .83);
  c.restore();
  line(c, "M2 296L962 278", wash(light, .4), 1.7);
  // A few bound volumes just inside the edge of the lamplight.
  for (let i = 0; i < 4; i++) {
    c.save();
    c.translate(858 + 9 * Math.cos(3 * i), 368 - 32 * i);
    c.rotate(-.03 + .03 * i);
    const cloth = [navy, glass, bronze, C.ink][i];
    const end = new Path2D("M0 0L54 -27H141V-55H53L0 -29Z");
    fill(c, end, mix(light, wood, .49));
    line(c, end, C.ink, 1.3);
    for (let j = 0; j < 7; j++) line(c, `M0 ${-3 * j - 4}l55 -27`, wash(wood, .55), 1.2);
    fill(c, "M0 -30L57 -57H189V-30Z", mix(cloth, C.machine, .43));
    fill(c, "M4 0Q-8 -8 1 -31H167V-1Z", cloth);
    line(c, "M4 0Q-8 -8 1 -31H167", C.ink, 2);
    for (const x of [12, 18, 83]) line(c, `M${x} -28q-4 18 0 26`, brass, 2);
    c.restore();
  }
  // Lamp light on paper, then the nib resting beside it.
  for (let i = 3; i >= 0; i--) {
    const page = new Path2D("M334 302L634 299L726 540L250 555Z");
    c.save();
    c.translate(480, 415);
    c.rotate(i * .033);
    c.translate(-480, -415);
    fill(c, page, mix(light, i ? wood : C.paper, i ? .24 : .63));
    line(c, page, wood, 1.5);
    c.clip(page);
    bloom(c, 639, 462, 66, 180, bronze, .16, 45);
    bloom(c, 411, 382, 171, 88, C.paper, .44, 331);
    grain(c, page, .24);
    c.restore();
  }
  fountainPen(c);
  lamp(c);
}));

function fountainPen(c: Pen) {
  c.save();
  c.translate(632, 496);
  c.rotate(-.66);
  c.scale(.97, .82);
  fill(c, "M0 0L24 -19L43 -14L43 11L23 16Z", brass);
  line(c, "M0 0L24 -19L43 -14L43 11L23 16ZM0 0L18 -2", C.ink, 1.8);
  dot(c, 18, -2, 2.4, C.ink);
  fill(c, "M25 -20Q54 -17 66 -22H223Q249 -21 250 -4Q250 12 216 13H66Q45 9 25 15Z", C.ink);
  line(c, "M27 -20V14M65 -21V13M72 -21V13M115 -22V13M121 -21V13", brass, 2);
  line(c, "M82 -13L212 -13Q235 -12 241 -5", wash(night, .8), 4);
  line(c, "M136 -10L228 -10Q247 -5 228 -4L136 -6Z", brass, 1.6);
  c.restore();
}

function lamp(c: Pen) {
  const base = new Path2D("M23 353Q22 338 69 327Q104 318 112 290H147Q154 317 197 325Q240 331 241 349Q231 374 132 376Q38 377 23 353Z");
  fill(c, base, bronze);
  line(c, base, C.ink, 2.2);
  c.save();
  c.clip(base);
  bloom(c, 178, 329, 73, 33, brass, .87, 91);
  bloom(c, 56, 356, 97, 34, C.ink, .69, 94);
  grain(c, base, .66);
  line(c, "M19 343C17 372 238 374 245 342M70 328Q140 349 203 327", wash(brass, .6), 3);
  line(c, "M141 310Q156 339 208 334M194 363Q220 360 235 351", light, 2);
  c.restore();

  for (const [ink, w] of [[C.ink, 22], [bronze, 18], [brass, 10]] as const)
    line(c, "M130 307V202Q130 171 93 168L62 164Q34 161 38 124", ink, w);
  line(c, "M134 297V204Q134 179 113 173", light, 1.9);
  for (const [y, r] of [[298, 19], [287, 16], [278, 14], [217, 14], [210, 17], [203, 14]]) {
    const flange = oval(130, y, r, 6);
    fill(c, flange, bronze);
    line(c, flange, brass, 1.4);
    line(c, `M139 ${y + 4}l4 -2`, light, 2.5);
  }
  // The pull chain hangs clear of the support.
  for (let j = 0; j < 24; j++) dot(c, 260 + 2 * Math.sin(j * .15), 148 + 4.4 * j, 1.8, light);
  fill(c, "M260 250Q274 273 260 271Q248 270 260 250", brass);
  c.save();
  c.translate(178, 113);
  c.rotate(-.115);
  const cone = new Path2D("M-127 25L-184 263L211 238L147 32Z");
  c.save();
  c.clip(cone);
  bloom(c, 63, 101, 209, 136, C.energy, .13, 81);
  bloom(c, 10, 68, 213, 101, light, .2, 26);
  c.restore();
  const shade = new Path2D("M-141 16Q-136 -49 -90 -54Q13 -59 105 -51Q139 -46 148 27Q140 38 120 39L-119 35Q-143 32 -141 16Z");
  fill(c, shade, glass);
  c.save();
  c.clip(shade);
  bloom(c, -38, -9, 129, 54, C.ok, .96, 13);
  bloom(c, -81, -49, 105, 21, C.reporterA, .38, 812);
  bloom(c, 133, -21, 36, 55, C.ink, .81, 24);
  bloom(c, -7, 43, 178, 23, C.energy, .52, 77);
  grain(c, shade, .76);
  const cuts = new Path2D();
  for (let i = 0; i < 13; i++) {
    cuts.moveTo(96 + i * 3, -52);
    cuts.quadraticCurveTo(116 + i * 3, -38, 122 + i * 3, 28);
  }
  hatch(c, shade, cuts, wash(C.ink, .54));
  line(c, "M-125 8Q-122 -37 -89 -42L1 -44M10 -44L38 -43", wash(C.water, .64), 2.6);
  line(c, "M-109 33Q-138 2 -106 -50M99 -51Q141 -29 126 41", wash(C.ink, .59), 2.7);
  c.restore();
  line(c, shade, C.ink, 2.6);
  const rim = oval(3, 33, 145, 14, .009);
  fill(c, rim, light);
  line(c, rim, brass, 3);
  fill(c, oval(8, 36, 103, 9), C.paper);
  for (const x of [-141, 142]) {
    dot(c, x, -1, 12, C.ink);
    dot(c, x, -2, 10, bronze);
    line(c, oval(x, -2, 7), brass, 2.4);
    dot(c, x, -3, 3, light);
  }
  c.restore();
}

export function study(c: Pen, t: number, start: number, written: number, opacity: number) {
  c.drawImage(outdoors(), 635, 0, 335, 270);
  const rand = brushRandom(914);
  for (let i = 0; i < 135; i++) {
    const r = rand(), v = rand() + (t - start) * (.089 + .17 * r);
    const x = 650 + rand() * 351 - 28 * (v % 1) + 9 * Math.sin(1.4 * t + i);
    dot(c, x, -6 + 265 * (v % 1), .5 + 2.1 * r, wash(C.water, .36 + r * .6));
  }
  c.drawImage(room(), 0, 0, W, H);
  // A paragraph takes shape above the drawing on the manuscript.
  const ink = clamp((t - start - .45) / (written - start - .45));
  for (let i = 0; i < 5; i++) {
    const width = i === 4 ? 131 : 226 + rand() * 24;
    const lineY = 316 + i * 9;
    c.save();
    c.setLineDash([2, 1.5, 9, 2.1, 6, 4, 14, 7, 5, 3, 18, 2, 5, 5, 12, 4]);
    c.lineDashOffset = i * 11;
    const visible = ease(ink, i / 5, .2);
    if (visible > 0) line(c, `M${359 - i * 2} ${lineY}l${width * visible} -1`, wash(C.ink, .72 * opacity), 2.7);
    c.restore();
  }
}
