import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, cached, camera, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { opossum } from "./island-art";

const { sin, cos } = Math;
const sand = mix(C.energy, C.paper, .67), amber = mix(C.energy, C.proton, .49);
const haze = mix(C.machine, C.membrane, .39), peach = mix(C.proton, C.paper, .49);
const marsh = mix(C.ok, C.energy, .38), pine = mix(C.ink, C.ok, .32);
const bark = mix(C.proton, C.ink, .76);

function grove(c: Pen, x: number, y: number, width: number, height: number) {
  const rand = brushRandom(153);
  for (let i = 0; i < 100; i++) {
    const u = rand(), h = height * sin(u * Math.PI) * (.36 + .44 * rand() + .28 * sin(u * 18));
    const a = x + u * width, b = y - h;
    const colour = mix(pine, haze, .22 + .66 * rand());
    line(c, `M${a} ${y}l${rand() * 5} ${-h}`, colour, 2);
    for (let j = 0; j < 8; j++) {
      const r = 3 + 13 * rand();
      fill(c, oval(a + j - 3, b + rand() * 7, r, r * .56), wash(colour, .65));
    }
  }
  bloom(c, x + width / 2, y + 1, width * .55, 12, pine, .72, 31);
}

const coast = () => cached("Georgia", () => plate(960, 540, c => {
  const rand = brushRandom(842);
  c.drawImage(ground("water"), 0, 0, 960, 540);
  bloom(c, 535, 0, 702, 141, haze, .78, 15);
  bloom(c, 568, 165, 809, 118, peach, .94, 81);
  bloom(c, 328, 193, 413, 94, sand, .95, 37);
  bloom(c, 296, 166, 128, 86, amber, .45, 78);
  dot(c, 297, 165, 48, C.paper);
  for (let i = 0; i < 41; i++) {
    bloom(c, rand() * 960, rand() * 184, 44 + rand() * 161, 1 + 11 * rand(), i % 3 ? C.paper : peach, .31, i + 3);
  }
  c.fillStyle = mix(C.membrane, C.paper, .56);
  c.fillRect(0, 206, 960, 340);
  for (let i = 0; i < 144; i++) {
    const y = 204 + 365 * rand();
    bloom(c, rand() * 960, y, 51 + rand() * 184, 8 + rand() * 35, y < 269 ? sand : i % 2 ? haze : C.water, .33, i + 8);
  }
  for (let i = 0; i < 19; i++) {
    bloom(c, 300 + 66 * (rand() - .5), 214 + rand() * 330, 48 + 71 * rand(), 13 + 16 * rand(), i % 3 ? sand : peach, .41, i + 33);
  }
  for (let i = 0; i < 1970; i++) {
    const x = 989 * rand() - 42, y = 205 + 339 * rand();
    const pigment = Math.abs(x - 278) < rand() * 84 ? C.paper : i % 2 ? pine : C.water;
    line(c, `M${x} ${y}l${6 + rand() * 65} ${rand() * 2 - 1}`, wash(pigment, .09 + rand() * .32), .47 + rand() * 2);
  }
  for (let i = 0; i < 88; i++) {
    bloom(c, 216 + rand() * 595, 286 + rand() * 34, 31 + rand() * 104, 3 + rand() * 13, pine, .21, i + 17);
  }
  grove(c, 163, 264, 314, 41);
  grove(c, 397, 257, 372, 66);
  grove(c, 483, 268, 171, 75);
  fill(c, "M65 282Q233 253 421 256T917 277Q843 272 734 288T398 290Q167 285 65 282Z", sand);
  bloom(c, 444, 267, 320, 12, marsh, .85, 6);
  for (let i = 0; i < 1560; i++) {
    const u = rand(), x = 99 + 755 * u, h = 17 * sin(u * Math.PI) * rand();
    const y = 280 - 5 * sin(9 * u) - 2 * rand();
    line(c, `M${x} ${y}l${h * .33} ${-h}`, wash(i % 3 ? pine : amber, .56), rand() * 2);
  }
  line(c, "M70 283Q297 286 445 295T821 282", wash(C.paper, .86), 3);
  grain(c, new Path2D("M0 0H960V540H0Z"), .52);
}));

function shimmer(c: Pen, t: number) {
  const rand = brushRandom(1751);
  for (let i = 0; i < 138; i++) {
    const x = i < 88 ? 298 + (rand() - .5) * 141 : 942 * rand();
    const y = 211 + rand() * 325;
    if (y < 301 && x > 100 && x < 875) continue;
    const u = t * (1.7 + rand()) + i;
    line(c, `M${x + 8 * sin(u)} ${y + 1.8 * sin(u)}h${rand() * 42 + 5}`, wash(C.paper, .35 + .35 * cos(u)), .7 + 1.7 * rand());
  }
}

const forest = () => cached("live oaks", () => plate(960, 540, c => {
  const rand = brushRandom(77);
  c.drawImage(ground("water"), 0, 0, 960, 540);
  bloom(c, 526, 85, 730, 462, pine, .78, 71);
  bloom(c, 358, 279, 278, 252, sand, .76, 29);
  for (let i = 0; i < 57; i++) {
    const x = 1040 * rand() - 48;
    const d = rand() * 138 - 69;
    const wood = i < 40 ? wash(haze, .16) : wash(pine, .6);
    line(c, `M${x} 493q${-d} -251 ${d} -513`, wood, i < 40 ? 3 + rand() * 14 : rand() * 41);
  }
  for (let i = 0; i < 80; i++) {
    const x = rand() * 960, y = i < 52 ? 382 + 137 * rand() : 111 * rand();
    bloom(c, x, y, 40 + rand() * 122, 12 + rand() * 86, i % 2 ? pine : C.ink, .64, i + 8);
  }
  fill(c, "M511 540Q649 287 526 0H906Q793 253 894 540Z", C.ink);
  for (let i = 0; i < 320; i++) {
    const x = 518 + rand() * 465, y = rand() * 540;
    fill(c, oval(x, y, rand() * 38, 7 + rand() * 8, rand() - .5), wash(i % 3 ? pine : marsh, .29));
  }
  grain(c, new Path2D("M0 0H960V540H0Z"), .52);
}));

// Just enough of a bobcat to catch the eyes through the leaves.
// Face and shadows after Bobcat2.jpg (Wikimedia Commons, public domain).
function watching(c: Pen, t: number) {
  c.save(); c.translate(621, 224); c.scale(.305, .305); c.translate(-268, -294);
  fill(c, "M37 49L56 80Q69 79 159 134Q252 116 350 146L481 79L501 41L490 87Q505 144 457 192Q460 223 440 249L478 355L421 462H87L61 327L85 242Q62 207 70 187Q29 126 48 80Z", C.ink);
  line(c, "M42 83Q62 69 154 139M349 147L477 81Q506 76 483 148", wash(sand, .47), 5);
  fill(c, "M179 129L216 204L195 283L242 316L247 377H303L315 308L363 267L329 216L344 145L296 192L278 144L261 220L243 152L237 198Z", wash(C.machine, .43));
  const blink = Math.max(0, 1 - 32 * (1 - cos(t * 1.54)));
  c.translate(270, 300);
  for (const sign of [-1, 1]) {
    c.save(); c.scale(sign, 1);
    line(c, "M44 -3Q76 -47 121 -20M51 30Q82 36 117 6", wash(sand, .37), 7);
    c.scale(1, 1 - .97 * blink);
    fill(c, "M44 10Q63 -31 105 -17Q98 28 44 10", mix(sand, C.energy, .59));
    fill(c, oval(70, -4, 9, 16), C.ink);
    dot(c, 80, -11, 4, C.paper);
    c.restore();
  }
  fill(c, "M-30 78H31L1 116Z", wash(amber, .25));
  for (let j = 0; j < 27; j++) {
    const x = -221 + (j * 77) % 427, y = 80 + 12 * sin(j * 1.6) + j * 4;
    c.save();
    c.translate(x, y); c.rotate(sin(j) * .6);
    fill(c, "M-70 0Q-10 -38 70 0Q-6 34 -70 0", j % 3 ? pine : mix(marsh, pine, .69));
    line(c, "M-54 2Q17 -9 49 0", wash(sand, .19), 2);
    c.restore();
  }
  c.restore();
}

const grass = () => cached("sea oats", () => plate(285, 430, c => {
  const rand = brushRandom(8397);
  for (let i = 0; i < 69; i++) {
    const x = rand() * 190 + 27, dx = (rand() - .56) * 185, h = 59 + rand() * 236;
    const tint = mix(pine, C.energy, rand() * .75);
    fill(c, `M${x} 438q${dx / 2 - 8} ${-h * .86} ${dx} ${-h}q${-dx / 2 - 2} ${h * .36} ${10 - dx} ${h}`, tint);
  }
  for (let i = 0; i < 8; i++) {
    const x = 62 + 23 * i, y = 22 + rand() * 188;
    const tint = mix(bark, amber, rand() * .87);
    line(c, `M${x} 440Q${x - 81} ${y + 138} ${x + 26} ${y}`, tint, 2.2);
    for (let j = 0; j < 13; j++) {
      const u = j * .011, a = x + 26 - u * 214 + u * u * 188;
      fill(c, oval(a, y + u * 272, 3.4, 8.4, j % 2 ? .16 : 1.23), tint);
    }
  }
}));

const wood = () => cached("driftwood", () => plate(1540, 454, c => {
  c.translate(420, -267);
  const d = new Path2D("M-430 547Q-304 572 -218 497Q-46 329 114 321C252 310 308 431 489 439Q694 473 937 419L1140 387V731H-430Z");
  fill(c, d, mix(bark, sand, .44));
  c.save(); c.clip(d);
  const rand = brushRandom(168);
  bloom(c, 88, 336, 351, 76, sand, .8, 5);
  bloom(c, 381, 562, 562, 144, bark, .86, 13);
  for (let i = 0; i < 730; i++) {
    const x = rand() * 1540 - 466, y = 315 + rand() * 410;
    const dy = x < 30 ? -56 : x < 326 ? 61 : 12;
    line(c, `M${x} ${y}q82 ${dy - 9 + rand() * 29} 143 ${dy}`, wash(i % 4 ? bark : sand, rand() * .55), .55 + rand() * 3);
  }
  for (let i = 0; i < 15; i++) line(c, oval(95, 387, 13 + i * 3.3, 7 + i * 1.5, i * .019), wash(bark, .54), .9);
  grain(c, d, .55); c.restore(); line(c, d, bark, 2);
}));

function oats(c: Pen, t: number, x: number, y: number, scale: number) {
  c.save(); c.translate(x, y); c.rotate(.036 * sin(t * 1.7 + scale));
  c.scale(scale, Math.abs(scale)); c.drawImage(grass(), -142, -430, 285, 430); c.restore();
}

function bank(island: boolean) {
  return cached(island ? "dune" : "underbrush", () => plate(960, 252, c => {
    const rand = brushRandom(island ? 931 : 58);
    const d = new Path2D("M-5 35Q136 -19 318 52Q661 105 964 7V257H-5Z");
    fill(c, d, island ? sand : pine);
    c.save(); c.clip(d);
    for (let i = 0; i < 113; i++) {
      const tint = island ? i % 2 ? C.paper : amber : i % 2 ? marsh : C.ink;
      bloom(c, 965 * rand(), 223 * rand(), 17 + rand() * 63, 4 + rand() * 31, tint, .27, i + 33);
    }
    for (let i = 0; i < 530; i++) {
      const x = rand() * 965, y = rand() * 241, r = 1 + rand() * 5;
      fill(c, oval(x, y, r * 2.7, r * .6, -.23 + .54 * rand()), wash(i % 2 ? C.paper : bark, .25));
    }
    grain(c, d, .62); c.restore();
  }));
}

export function panorama(c: Pen, t: number, zoom: number) {
  camera(c, lerp(443, 480, zoom), 270, 1.14 - .14 * zoom, () => {
    c.drawImage(coast(), 0, 0, 960, 540);
    shimmer(c, t);
  });
}

export function habitat(c: Pen, t: number, island: boolean, h: number, comparing: number) {
  const y = island ? h / 2 : 540 - h + 135, x = 464 + 16 * comparing;
  const scale = lerp(.774, .375, comparing);
  c.save();
  c.beginPath(); c.rect(0, island ? 0 : 540 - h, 960, h); c.clip();
  c.translate(0, y - 270);
  c.drawImage(island ? coast() : forest(), 0, 0, 960, 540);
  if (island) shimmer(c, t);
  else watching(c, t);
  c.drawImage(bank(island), 0, 288, 960, 252);
  if (island) oats(c, t, 813, 439, -.85);
  // Let the branch run into the near grasses, even in the wide comparison.
  const woodScale = scale * (1 + .74 * comparing);
  c.drawImage(wood(), x - 770 * woodScale, 270 - 53 * scale, 1540 * woodScale, 454 * scale);
  c.save(); c.translate(x, 270); c.scale(island ? 1 : -1, 1);
  opossum(c, 0, 0, scale, t + (island ? 0 : 1.9), 1, !island);
  c.restore();
  oats(c, t, 82 + 156 * comparing, 575 - 136 * comparing, .95 - comparing * .48);
  oats(c, t, 856 - 169 * comparing, 631 - 204 * comparing, -1.03 + comparing * .62);
  faded(c, comparing, () => {
    oats(c, t, 57, 587, .82);
    oats(c, t, 842, 582, -.87);
  });
  const label = island ? tr("岛上", "Island") : tr("大陆", "Mainland");
  say(c, label, 306, 174, { size: 22, weight: 670, alpha: ease(comparing, .77, .23) });
  c.restore();
}
