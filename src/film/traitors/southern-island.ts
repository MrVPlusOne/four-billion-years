// In silhouette the white bib and the space below the belly still read.
import { devil } from "../../content/lecture/traitors-animals";
import { outbreak } from "./devil-night";
import { tr } from "../../i18n";
import { cellStamp } from "../../sims/cell-stamp";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";

const { sin, cos } = Math;
const night = mix(C.ink, C.membrane, .16), slate = mix(C.machine, C.membrane, .2);
const straw = mix(C.energy, C.paper, .66), peach = mix(C.proton, C.paper, .44);

const animal = () => cached("devil", () => plate(156, 82, c => {
  c.scale(.38, .38);
  c.translate(3, 3);
  devil(c, false);
}));

function silhouette(c: Pen, x: number, y: number, width: number, angle = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(width / 156, Math.abs(width) / 156);
  c.drawImage(animal(), -78, -75, 156, 82);
  c.restore();
}

const sea = 181, sun = 612;
const top = (x: number) => 326 + 10 * sin(x / 109) + 4 * cos(x / 51);
const slope = (x: number) => .092 * cos(x / 109) - .078 * sin(x / 51);

// Crags along the far shore, successively paler through the morning fog.
function promontory(c: Pen, points: number[], y: number, ink: string) {
  const rand = brushRandom(y * 81), p = new Path2D();
  p.moveTo(-5, y);
  for (let i = 1; i < points.length; i++) for (let j = 0; j < 55; j++) {
    const k = j / 55;
    const rock = 2.4 * sin(i * 9 + j * .19) + 1.7 * sin(j * .63) + 3 * rand();
    p.lineTo(-5 + (i - 1 + k) * 980 / (points.length - 1), Math.min(y, lerp(points[i - 1], points[i], k) + rock));
  }
  p.lineTo(974, y);
  fill(c, p, ink);
  c.save();
  c.clip(p);
  for (let i = 0; i < 24; i++) bloom(c, rand() * W, y, 111, 22 + rand() * 42, i % 4 ? straw : night, .13, 1 + i);
  c.restore();
}

// Narrow, sickle-shaped gum leaves in front of the light.
const bough = () => cached("blue gum", () => plate(307, 213, c => {
  const rand = brushRandom(11);
  fill(c, "M0 74Q46 35 89 28T225 0H171Q72 12 33 41L2 45Z", night);
  line(c, "M0 60Q51 30 93 25L126 17M2 54Q46 34 77 25", wash(straw, .46), 1.2);
  for (const [x, y, tip, drop] of [[4, 54, 37, 133], [36, 39, 98, 69], [72, 27, 178, 53], [158, 7, 262, 16]]) {
    const dy = drop - y, dx = tip - x;
    line(c, `M${x} ${y}q${dx / 2} ${dy * .17} ${dx} ${dy}`, night, 2.3);
    for (let i = 0; i < 15; i++) {
      const k = rand(), len = 23 + rand() * 57;
      c.save();
      c.translate(x + dx * k, y + dy * (.34 * k + .66 * k * k));
      c.rotate(.34 - 1.27 * rand());
      c.scale(.54 + rand() * .58, len / 70);
      const leaf = "M0 0C-6 24 11 47 -9 70C3 51 -19 31 0 0";
      fill(c, leaf, wash(mix(night, C.ok, .16 * rand()), .86));
      line(c, "M-1 6Q-6 17 -4 31", wash(straw, .24), .69);
      c.restore();
    }
  }
}));

const dawn = () => cached("dawn", () => plate(W, H, c => {
  const rand = brushRandom(459);
  c.drawImage(ground("water"), 0, 0, W, H);
  bloom(c, 240, -31, 680, 154, slate, .72, 48);
  bloom(c, 690, 173, 733, 106, peach, .83, 21);
  bloom(c, sun, 151, 244, 143, straw, .84, 57);
  dot(c, sun, 142, 52, C.paper);
  for (let i = 0; i < 36; i++) {
    bloom(c, W * rand(), 55 + rand() * 127, 33 + rand() * 153, 2 + rand() * 8, i % 5 ? C.paper : peach, .23, i + 1);
  }
  promontory(c, [125, 103, 113, 139, 128, 157, 172, 184, 147, 137, 78, 117], sea, mix(slate, C.paper, .59));
  c.fillStyle = mix(slate, C.water, .71);
  c.fillRect(0, sea, W, 176);
  for (let i = 0; i < 73; i++) {
    const x = rand() * W, y = sea + rand() * 134;
    bloom(c, x, y, rand() * 230, 7 + rand() * 17, Math.abs(x - sun) < 85 ? straw : i % 4 ? C.paper : slate, .33, i + 7);
  }
  for (let i = 0; i < 900; i++) {
    const x = rand() * W, y = sea + rand() * 139;
    const tint = Math.abs(x - sun) < 34 + rand() * 43 ? peach : i % 2 ? slate : C.paper;
    line(c, `M${x} ${y}l${rand() * 53} ${rand() - .5}`, wash(tint, .08 + .29 * rand()), .4 + 1.6 * rand());
  }
  promontory(c, [57, 88, 139, 170, 181, 214, 224, 230, 246, 255, 260, 255, 223, 208, 191, 171, 170, 119],
    230, mix(slate, C.paper, .33));
  promontory(c, [135, 183, 205, 220, 253, 271, 269, 272, 266, 241, 218, 213, 151], 252, mix(slate, C.ink, .27));
  bloom(c, 463, 300, 647, 28, C.paper, .46, 479);
  grain(c, new Path2D("M0 0H960V340H0Z"), .25);
}));

const ridge = () => cached("ridge", () => plate(W, 260, c => {
  c.translate(0, -280);
  const rand = brushRandom(74), edge = new Path2D("M-3 550");
  for (let x = -3; x <= 964; x += 3) edge.lineTo(x, top(x) + rand() * 3 - 2);
  edge.lineTo(965, 552);
  fill(c, edge, night);
  c.save();
  c.clip(edge);
  for (let i = 0; i < 120; i++) {
    const x = rand() * W, y = 315 + rand() * 240;
    bloom(c, x, y, 18 + rand() * 92, 6 + rand() * 36, i % 3 ? C.ink : C.machine, .16, i + 1);
  }
  for (let i = 0; i < 190; i++) {
    const x = rand() * W, y = 315 + 232 * rand(), w = 60 + rand() * 140;
    const pigment = Math.abs(x - 480) > 244 ? C.machine : C.ink;
    line(c, `M${x} ${y}l${w} ${-w * .26}l${-w * .38} ${w * .13}`, wash(pigment, .18 * rand()), rand() * 4);
  }
  grain(c, edge, .34);
  c.restore();
  // Bent tufts catch a last thread of light along the crest.
  for (let i = 0; i < 510; i++) {
    const x = rand() * W, y = top(x) + 7 * rand();
    const h = (3 + rand() * 13) * (.31 + 1.65 * Math.abs(x / 480 - 1) ** 12);
    for (let j = 0; j < 6; j++) {
      const dx = h * (rand() - .66), dy = h * rand();
      line(c, `M${x} ${y}q${dx * .6} ${-dy} ${dx} ${-dy}`, wash(j ? night : straw, j ? .91 : .47), .52 + rand());
    }
  }
}));

export function loss(c: Pen, t: number, m: Moments) {
  const at = m("southern", "病传到的地方", "Where the disease has spread");
  const gone = m("southern", "只剩下大约两只", "about eight out of ten");
  c.drawImage(dawn(), 0, 0, W, H);
  const rand = brushRandom(288);
  for (let i = 0; i < 180; i++) {
    const x = sun + (rand() - .5) * (38 + 134 * rand()), y = sea + rand() * 159;
    const a = t * 2 + i * 13.5;
    line(c, `M${x + 4 * sin(a)} ${y}h${3 + rand() * 31}`, wash(C.paper, .39 + .38 * sin(a)), .7 + 2 * rand());
  }
  const widths = [86, 79, 89, -82, 86, 84, -80, -91, 78, -83];
  widths.forEach((w, i) => {
    const x = 65 + i * 90 + (i >= 5 ? 20 : 0);
    const vanish = i === 2 || i === 7 ? 0 : ease(t, gone + (i % 3) * .085, .53);
    faded(c, 1 - .92 * vanish, () => silhouette(c, x, top(x) + 1, w, slope(x)));
  });
  c.drawImage(ridge(), 0, 280, W, 260);
  c.drawImage(bough(), -5, -5 + 1.8 * sin(t - at), 307, 213);
  c.save();
  c.translate(963, -8 + 1.4 * cos(t - at));
  c.scale(-.66, .66);
  c.drawImage(bough(), 0, 0, 307, 213);
  c.restore();
  say(c, tr("10 只里，约剩 2 只", "About 8 in 10 gone"), 480, 412, {
    size: 43, weight: 640, color: C.paper, halo: false, alpha: ease(t, gone + .16, .43),
  });
}

// Tasmania and the near islands, simplified from Natural Earth 1:50m land (public domain).
const coast = new Path2D(`M136 97 149 98 155 94 161 95 168 102 177 107 182 106 187 107 192 113 208 121 217 129
  248 142 269 148 296 145 311 137 318 141 324 149 323 141 325 134 332 128 339 125 363 124 373 120 387 126
  392 121 405 105 431 109 441 96 447 96 466 106 474 119 474 150 476 158 474 201 475 214 474 237 477 252
  475 267 479 277 478 284 480 291 478 298 474 297 473 281 471 276 463 271 469 265 466 258 461 264 459 271
  460 274 451 285 446 297 445 321 436 340 435 352 435 373 440 393 442 419 438 423 427 425 422 428 413 415
  407 401 411 395 420 398 424 392 423 388 412 381 400 377 396 381 397 395 396 398 387 403 382 384 371 370
  371 376 376 388 376 393 369 402 367 408 365 427 358 433 340 419 338 424 348 436 340 448 335 466 327 481
  309 480 293 467 279 469 240 472 237 458 234 454 235 449 247 446 260 446 258 441 249 440 233 436 223 438
  215 431 203 408 191 394 183 388 160 336 157 324 153 293 171 308 181 329 187 315 186 310 169 293 166 282
  163 288 156 289 159 277 157 265 138 238 109 183 101 152 95 123 102 96 103 81 113 88Z
  M377 452 372 466 364 464 356 466 351 457 351 454 357 457 370 436 376 445Z M455 359 449 360 446 349 452 343 462 351Z
  M385 431 376 430 371 420 377 409Z M110 59 106 70 102 56 109 49Z M478 32 493 49 481 58 477 49 455 51 445 42 465 39Z
  M444 -43 474 -1 470 4 478 10 455 26 447 13 433 -8 431 -23 420 -28Z M469 60 464 71 457 64 464 58Z`);

const map = () => cached("Tasmania", () => plate(W, H + 11, c => {
  const rand = brushRandom(1996);
  c.drawImage(ground("water"), 0, 0, W, H + 11);
  bloom(c, 749, 259, 350, 400, C.paper, .83, 41);
  for (const width of [45, 26, 12, 4]) line(c, coast, wash(C.membrane, .09), width);
  fill(c, coast, mix(C.ok, C.paper, .71));
  c.clip(coast);
  for (let i = 0; i < 63; i++) {
    const x = 90 + 390 * rand(), y = 70 + 400 * rand();
    bloom(c, x, y, 27 + rand() * 65, 23 + rand() * 47, [C.ok, straw, C.paper][i % 3], .21, i + 8);
  }
  for (let i = 0; i < 44; i++) {
    c.save();
    c.translate(75, 62 + 10 * i);
    c.rotate(-.1 + .085 * sin(i / 5));
    line(c, "M-20 15Q45-8 77 8C111 24 142 89 220 45S304 43 362 9L425 0", wash(C.ink, .12), .84);
    c.restore();
  }
  c.save(); c.translate(-185, 0);
  outbreak(c, 1);
  c.restore();
  grain(c, coast, .32);
}));

function family(c: Pen, y: number, ink: string, k: number) {
  const stamp = cached("family cell", () => cellStamp(C.selfish));
  const cell = (x: number, v: number, d: number) => {
    c.drawImage(stamp, x - d / 2, v - d / 2, d, d);
    line(c, oval(x, v, d * .48), ink, 3);
  };
  c.save();
  c.translate(0, y);
  for (const s of [-1, 1]) {
    drawn(c, `M658 0C707 0 703 ${s * 51} 757 ${s * 51}`, 116, ease(k, 0, .52), ink, 3.4);
    for (const j of [-1, 1]) {
      const v = 51 * s + j * 28;
      drawn(c, `M757 ${s * 51}C812 ${s * 51} 811 ${v} 866 ${v}`, 117, ease(k, .46, .54), ink, 3);
      faded(c, ease(k, .78, .22), () => cell(866, v, 44));
    }
    faded(c, ease(k, .29, .28), () => cell(757, 51 * s, 51));
  }
  cell(658, 0, 59);
  c.restore();
}

export function twoFamilies(c: Pen, t: number, m: Moments) {
  const year = m("southern", "二〇一四年", "twenty fourteen");
  const south = m("southern", "岛的南边", "in the south");
  const second = m("southern", "第二种会传染的癌", "a second contagious cancer");
  const other = m("southern", "另一只袋獾", "a different devil");
  const blue = C.membrane, red = C.selfish;
  c.save();
  c.translate(0, -11);
  c.drawImage(map(), 0, 0, W, H + 11);
  const water = new Path2D(coast);
  water.rect(0, 0, W, H + 11);
  c.save();
  c.clip(water, "evenodd");
  for (const offset of [0, .5]) {
    const u = ((t - year) / 3.5 + offset) % 1;
    line(c, coast, wash(C.card, .19 * sin(u * Math.PI)), 6 + u * 33);
  }
  c.restore();
  const k = ease(t, second, 1.35);
  faded(c, k, () => {
    c.clip(coast);
    bloom(c, 354, 413, 58 * k, 51 * k, blue, .84, 44);
    bloom(c, 365, 391, 32 * k, 43 * k, blue, .67, 12);
  });
  line(c, coast, night, 1.65);
  const found = (x: number, y: number, labelY: number, ink: string) => {
    const lead = `M${x} ${y}L511 ${labelY}H527`;
    line(c, lead, C.paper, 5);
    line(c, lead, ink, 2);
    dot(c, x, y, 13, C.paper);
    dot(c, x, y, 9.5, ink);
  };
  const date = { size: 34, weight: 710, halo: false };
  say(c, "1996", 577, 100, { ...date, color: mix(red, C.ink, .23) });
  say(c, "2014", 577, 335, { ...date, color: mix(blue, C.ink, .23) });
  found(455, 128, 100, red);
  silhouette(c, 561, 187, 118);
  family(c, 145, red, 1);
  faded(c, ease(t, south), () => found(356, 411, 335, blue));
  faded(c, ease(t, second), () => family(c, 380, blue, ease(t, second + .28, 1.42)));
  faded(c, ease(t, other, .45), () => silhouette(c, 561, 420, -109));
  const ripple = (t - south) * .77;
  if (ripple > 0 && ripple < 1) line(c, oval(356, 411, 11 + ripple * 55), wash(C.paper, sin(ripple * Math.PI)), 2.8);
  c.restore();
}
