// Mathias Appel, Tasmanian Devil, CC0. Traced at 900 px across, with the
// upturned head at triple scale from (460,100) for the fine work around the eye.
// https://commons.wikimedia.org/wiki/File:Tasmanian_Devil_(24170311598).jpg
// https://commons.wikimedia.org/wiki/File:Tasmanian_Devil_(25301259048).jpg
// https://commons.wikimedia.org/wiki/File:Tasmanian_Devil_(32892720043).jpg
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, lerp, mix, wash } from "../kit";
import { devils } from "../thumbs/art/cancer-that-jumps";
import { night, soft } from "../thumbnail-kit";

const ash = mix(mix(C.machine, C.membrane, .38), night, .38), silver = mix(C.water, C.machine, .29);
const brown = mix(C.proton, C.ink, .71), shell = mix(C.paper, C.selfish, .26);
const rose = mix(C.selfish, shell, .38), garnet = mix(C.selfish, night, .57);
const frost = mix(C.water, C.membrane, .13);

type Pool = [number, number, number, number, string, number];

function glaze(c: Pen, path: string, base: string, pools: Pool[], fur = false) {
  const form = new Path2D(path);
  c.save();
  c.clip(form);
  fill(c, form, base);
  pools.forEach(([x, y, w, h, ink, a], i) => bloom(c, x, y, w, h, ink, a, 31 + i * 17));
  if (fur) {
    const rand = brushRandom(159);
    for (const ink of [wash(silver, .115), wash(night, .28), wash(C.water, .077)]) {
      const marks = new Path2D();
      for (let i = 0; i < 4200; i++) {
        const x = rand() * 760, y = rand() * 610, d = 5 + rand() * 22;
        const angle = .42 + .3 * Math.cos(x / 62 + y / 115) + .32 * (rand() - .5);
        marks.moveTo(x, y);
        marks.quadraticCurveTo(x - d * .6, y + angle * d * .32, x - d * Math.cos(angle), y + d * Math.sin(angle));
      }
      line(c, marks, ink, .67);
    }
  }
  grain(c, form, fur ? .36 : .47);
  c.restore();
  line(c, form, wash(night, .71), 1.6);
}

// Bristles taper at the tips. Lay them in the direction of the light
// patches in the photograph to lose a hard edge where the coat turns.
function hairs(c: Pen, ink: string, patches: number[][]) {
  for (const [x, y, w, h, angle, length] of patches) {
    const rand = brushRandom(3 * x + 37 * y);
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    const marks = new Path2D();
    for (let i = 0; i < w * h * 5 / length; i++) {
      const a = Math.PI * 2 * rand(), r = Math.sqrt(rand());
      const u = w * r * Math.cos(a), v = h * r * Math.sin(a);
      const dx = length * (.35 + .89 * rand()), dy = dx * (.34 * rand() - .17 + .25 * v / h);
      const d = (.4 + 1.8 * rand()) * (1 - r ** 3);
      marks.moveTo(u, v);
      marks.quadraticCurveTo(u + .5 * dx, v + .27 * dy + d, u + dx, v + dy);
      marks.quadraticCurveTo(u + .5 * dx, v + .27 * dy, u, v);
    }
    fill(c, marks, ink);
    c.restore();
  }
}

function eye(c: Pen, x: number, y: number, scale: number) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  bloom(c, -3, -2, 62, 29, night, .41, 75);
  bloom(c, 0, 8, 29, 13, shell, .66, 49);
  fill(c, "M-37 5Q-19-38 3-23Q19-22 31 10Q-9 43-37 5", wash(shell, .25));
  fill(c, "M-33-1Q-4 21 26 6Q8 19-8 19Q-27 17-33-1", wash(shell, .8));
  fill(c, "M-25-6C-14-18 12-18 19-5Q20 1 25 6Q19 11 8 13C-13 18-20 9-25-6", night);
  fill(c, "M-20 2Q-7 15 15 5Q13 11-2 12Q-12 12-20 2", mix(C.energy, brown, .51));
  dot(c, 1, -1, 10.6, night);
  fill(c, "M-22-5Q-11-18 12-9Q-3-9 1-4Q-8-3-10 0L-20-1Z", ash);
  dot(c, 4, -6, 3.1, C.card);
  dot(c, 11, -3, 1.4, silver);
  fill(c, "M-32-2Q-25-20-4-18Q22-17 27 9Q14-12 4-12Q-18-15-32-2M-35-6Q-14-35 13-21Q-12-31-35-6", night);
  line(c, "M-28-7Q-14-23 6-16M-10 15Q4 18 17 12", frost, 1.7);
  hairs(c, wash(night, .73), [[9, -22, 26, 11, 3.65, 18], [16, 19, 12, 5, .12, 9]]);
  hairs(c, wash(frost, .54), [[-30, 3, 12, 6, 2.69, 15], [-16, -19, 17, 4, 2.66, 13]]);
  c.restore();
}

function whiskers(c: Pen, x: number, y: number, size: number) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  const rng = brushRandom(629);
  for (let i = 0; i < 56; i++) {
    const a = 75 * rng(), b = 52 * rng();
    dot(c, a, b, .74 + 2.13 * rng(), wash(brown, .59));
    if (i > 20) continue;
    const dx = i < 17 ? -145 - 206 * rng() : 25 + 70 * rng(), dy = 9 + 185 * rng();
    const beard = new Path2D();
    beard.moveTo(a, b);
    beard.quadraticCurveTo(a + dx * .54, b + .13 * dy, a + dx, b + dy);
    beard.quadraticCurveTo(a + dx * .54, b + .13 * dy - 2, a, b - .8);
    fill(c, beard, wash(i % 4 ? C.water : night, .38 + rng() * .37));
  }
  c.restore();
}

function upturned(c: Pen) {
  glaze(c, `M0 383Q98 363 176 326L231 269Q251 181 302 185Q343 228 415 209L495 201Q541 226 619 212
    Q727 199 734 260L726 294L710 312Q690 407 619 447Q498 547 402 631L260 772Q218 602 146 585L0 559Z`, night, [
    [228, 372, 239, 102, ash, .64], [381, 267, 125, 70, silver, .36], [403, 320, 107, 51, ash, .4],
    [344, 451, 83, 167, night, .62], [478, 340, 74, 66, night, .87], [564, 382, 105, 77, brown, .68],
    [526, 379, 68, 21, C.dead, .46], [614, 306, 121, 111, C.dead, .64], [596, 241, 102, 34, C.water, .69],
    [641, 339, 79, 49, brown, .48], [455, 253, 57, 30, shell, .44], [481, 212, 24, 10, C.paper, .7],
  ], true);
  glaze(c, "M232 322Q162 297 165 239L171 201Q162 155 208 138C237 127 304 161 295 241Q287 288 232 322", rose, [
    [242, 203, 41, 50, C.selfish, .85], [216, 266, 59, 47, shell, .67], [274, 263, 49, 31, garnet, .8], [188, 181, 21, 24, shell, .6],
  ]);
  fill(c, "M169 201Q176 222 208 222L253 277Q247 238 206 216ZM276 293Q241 291 214 268Q253 305 276 293", wash(garnet, .79));
  line(c, "M173 199Q166 151 205 139Q234 125 265 159M180 227Q178 261 191 264", silver, 3);
  bloom(c, 229, 323, 69, 27, ash, .64, 51);
  hairs(c, wash(night, .65), [[305, 213, 54, 35, 2.03, 37], [267, 278, 54, 23, 2.1, 46],
  [473, 317, 84, 44, 2.66, 42], [504, 232, 33, 21, 3.64, 28], [234, 235, 44, 21, 3.52, 24]]);
  hairs(c, wash(silver, .4), [[371, 222, 83, 18, 2.97, 31], [184, 164, 26, 12, 2.05, 15], [236, 322, 53, 37, 2.17, 44],
  [415, 272, 58, 37, 2.56, 29], [487, 205, 19, 13, 4, 20], [600, 236, 60, 21, 3, 23], [354, 379, 121, 40, 2.33, 72],
  [524, 395, 63, 17, 2.92, 40], [287, 488, 49, 103, 2.23, 45]]);
  hairs(c, wash(C.paper, .67), [[379, 219, 51, 7, 3.24, 28], [257, 310, 48, 9, 2.21, 35], [208, 269, 36, 24, 3.45, 16],
  [642, 241, 33, 16, 3.01, 22], [454, 265, 25, 9, 2.78, 12], [263, 154, 28, 8, 3.8, 21]]);
  eye(c, 457, 249, .9);
  line(c, "M483 205Q526 225 564 219Q618 207 668 213M325 211Q371 222 439 208", silver, 2);
  fill(c, "M454 386C550 320 557 377 603 333Q632 297 681 308L690 324Q651 292 616 342Q596 367 556 362Z", brown);
  fill(c, "M597 341L607 357Q614 357 619 337", shell);
  glaze(c, "M660 219C706 205 746 225 731 285L722 295Q703 297 668 267L657 249Q665 246 660 219", night,
    [[704, 226, 34, 13, ash, .9], [680, 246, 38, 20, garnet, .76]]);
  fill(c, "M663 230Q691 210 697 237Q695 260 675 246Q699 249 687 230Z", night);
  line(c, "M671 214Q723 210 734 251M687 253Q701 251 696 229", silver, 3);
  whiskers(c, 536, 258, 1);
  line(c, "M491 217Q484 170 455 111M555 217Q545 175 523 148M700 317Q727 463 701 516", wash(silver, .58), 1.6);
}

function profile(c: Pen) {
  glaze(c, "M472 147Q482 98 515 67Q531 53 525 92L528 179Z", garnet, [[506, 127, 18, 51, rose, .91]]);
  fill(c, "M489 140L515 75Q493 138 513 124L499 164M510 166Q521 129 525 104L527 190Z", wash(night, .58));
  glaze(c, `M0 222Q107 216 215 233L261 121Q348 112 474 121L491 163Q577 209 596 267L591 283
    L633 311L679 364Q685 404 635 421Q621 473 580 475L484 482Q438 491 421 604H0Z`, night, [
    [175, 265, 228, 99, ash, .61], [150, 413, 182, 81, ash, .55], [384, 135, 125, 32, silver, .3], [579, 231, 94, 75, ash, .82], [380, 200, 94, 55, night, .9], [521, 181, 93, 43, ash, .62],
    [363, 294, 55, 128, ash, .48], [353, 349, 16, 24, C.dead, .29], [439, 301, 37, 20, shell, .7],
    [492, 262, 9, 17, C.paper, .64], [489, 327, 23, 48, shell, .43], [576, 360, 92, 74, C.dead, .73], [572, 341, 65, 43, C.paper, .57],
    [547, 378, 46, 36, shell, .47], [610, 415, 50, 32, brown, .76], [536, 449, 79, 21, C.dead, .53], [574, 292, 29, 10, C.water, .87],
  ], true);
  glaze(c, "M247 272Q218 225 238 168C235 99 285 73 317 116Q339 143 329 187L300 232L279 266Z", rose, [
    [287, 139, 32, 42, C.selfish, .85], [245, 209, 40, 44, shell, .6], [303, 205, 24, 49, garnet, .92], [312, 146, 18, 47, garnet, .7], [256, 176, 32, 22, rose, .84],
  ]);
  fill(c, "M266 254Q291 220 251 174Q292 207 283 229Q302 195 329 188L307 189L322 152Q351 220 266 254", wash(night, .77));
  line(c, "M239 150Q239 107 274 97L302 99M228 217Q227 188 238 164", silver, 2.8);
  line(c, "M340 120Q376 114 409 118M523 186Q597 231 594 267L589 283L634 312", silver, 2);
  fill(c, "M0 524Q93 556 177 557L152 564Q258 601 419 586L418 611H114Z", silver);
  hairs(c, wash(night, .77), [[324, 197, 48, 38, 2.12, 41], [287, 260, 53, 34, 2.58, 32],
  [464, 252, 65, 31, 3.55, 29], [427, 350, 50, 47, 2.53, 39], [478, 399, 43, 29, 3.01, 42],
  [417, 461, 98, 60, 2.49, 43], [175, 371, 121, 110, 2.37, 59], [520, 250, 29, 35, 3.81, 21]]);
  hairs(c, wash(silver, .39), [[362, 141, 91, 18, 3.88, 41], [520, 213, 62, 32, 3.81, 33], [284, 147, 23, 38, 4.02, 23],
  [360, 347, 21, 44, 2.8, 23], [358, 231, 52, 71, 2.32, 46], [182, 253, 99, 25, 3.06, 56],
  [139, 354, 105, 63, 2.57, 75], [427, 290, 32, 16, 2.85, 16], [502, 455, 40, 19, 2.71, 25],
  [566, 346, 57, 36, 3.09, 14], [413, 406, 35, 37, 2.62, 36], [306, 226, 21, 18, 2.09, 15]]);
  hairs(c, wash(C.water, .62), [[350, 130, 26, 8, 3.98, 29], [416, 119, 45, 9, 3.8, 17],
  [240, 204, 8, 23, 3.63, 14], [299, 218, 26, 11, 3.93, 16], [486, 268, 10, 13, 4.13, 18], [560, 298, 28, 9, 3.83, 27],
  [556, 374, 41, 47, 3.08, 19], [554, 454, 33, 12, 2.63, 19]]);
  hairs(c, wash(frost, .37), [[240, 141, 9, 32, 5, 10], [275, 208, 7, 28, 4.29, 16], [541, 211, 19, 63, 4.06, 21],
  [293, 112, 32, 9, 3.59, 27], [516, 172, 22, 17, 3.95, 17], [530, 292, 31, 12, 3.88, 15], [468, 294, 18, 14, 3.84, 12]]);
  hairs(c, wash(night, .86), [[361, 126, 37, 9, 3.57, 17], [409, 168, 52, 29, 3.5, 26], [474, 282, 28, 12, 3.85, 14],
  [488, 321, 18, 21, 3.85, 19], [524, 406, 29, 14, 3.48, 20], [312, 247, 34, 18, 2.14, 37], [311, 175, 24, 30, 4.35, 24]]);
  hairs(c, wash(shell, .46), [[266, 177, 14, 49, 3.67, 14], [279, 218, 18, 11, 4.29, 14], [504, 345, 25, 36, 3.5, 22]]);
  eye(c, 448, 295, .98);
  fill(c, "M436 414Q506 451 550 436L632 420Q587 432 550 444Q500 444 436 414", mix(night, brown, .67));
  hairs(c, wash(silver, .58), [[557, 442, 45, 13, 2.99, 21], [613, 415, 21, 6, 2.76, 9]]);
  glaze(c, "M630 328Q657 339 675 358Q688 370 665 402Q632 437 611 400Q602 390 630 371Z", night, [
    [638, 349, 49, 20, ash, .93], [624, 392, 24, 21, garnet, .84],
  ]);
  fill(c, "M621 368Q627 382 644 378Q662 401 632 403Q647 394 637 390Z", night);
  fill(c, "M628 334Q623 353 631 370Q642 356 664 365Q652 351 628 334", wash(ash, .76));
  line(c, "M628 390Q633 399 641 394M632 413Q652 418 668 391", garnet, 3);
  fill(c, "M633 329Q652 337 675 360Q650 358 634 371Q637 348 633 329", wash(silver, .34));
  line(c, "M633 329Q657 341 672 357M664 364Q642 377 631 366M627 388Q633 399 644 394", wash(frost, .69), 1.75);
  line(c, "M666 360Q653 357 639 342M630 370Q632 379 646 379", silver, 1.1);
  whiskers(c, 505, 351, 1);
  line(c, "M548 307Q581 229 603 58M600 406Q626 446 589 506M615 409Q642 446 611 476", wash(silver, .49), 1.4);
}

function front(c: Pen) {
  glaze(c, "M443 125L494 90L482 167Z", garnet, [[481, 117, 6, 27, rose, .9]]);
  glaze(c, `M204 410Q161 317 221 251Q263 151 308 149L341 104Q431 81 480 148L490 179
    Q522 210 476 243L452 260Q469 331 402 419Z`, night, [
    [317, 256, 107, 128, ash, .48], [393, 120, 99, 45, silver, .25], [403, 202, 72, 43, ash, .71],
    [463, 210, 45, 41, brown, .64], [444, 194, 36, 26, shell, .52], [400, 166, 21, 15, shell, .63],
    [411, 145, 8, 6, C.paper, .62], [464, 173, 17, 9, silver, .76],
  ], true);
  glaze(c, "M309 166Q272 140 295 89Q303 45 350 102L335 123Z", garnet,
    [[302, 113, 21, 37, rose, .8], [305, 141, 14, 20, shell, .63]]);
  eye(c, 394, 162, .43);
  eye(c, 486, 174, .19);
  fill(c, "M259 287L330 302L365 331L438 303L450 313L391 325L365 348L318 348L304 320Z", silver);
  fill(c, "M460 201Q481 167 500 200Q502 223 482 231L464 220Z", night);
  line(c, "M462 201Q477 173 499 200M465 201L474 210L480 205M480 209V231L493 220", ash, 3);
  line(c, "M439 238L480 233M480 218V235", brown, 2);
  whiskers(c, 425, 185, .39);
}

// A second wash on the shaded side of the jaw. Its outer edge changes
// the silhouette, but the mouth and eye remain readable.
function swelling(c: Pen, x: number, y: number, r: number) {
  c.save();
  c.translate(x, y);
  c.scale(r / 100, r / 100);
  bloom(c, -25, -22, 99, 82, garnet, .39, 27);
  glaze(c, `M-112-2Q-110-46-76-54Q-52-88-16-78Q19-90 38-53Q72-56 78-24Q114-18 108 27Q104 49 85 58
    Q73 89 29 85Q-6 106-41 79Q-98 83-99 38Q-119 17-112-2Z`, garnet, [
    [-32, -31, 62, 46, rose, .46], [44, -14, 52, 51, C.selfish, .63], [10, 37, 47, 44, C.selfish, .49],
    [-49, 51, 36, 22, brown, .59], [52, 68, 51, 32, night, .46],
  ]);
  line(c, "M-93-41Q-77-49-65-52M-62-58Q-41-78-15-72M5-71Q23-68 29-53", wash(shell, .38), 2.8);
  c.restore();
}

export function vigil(c: Pen, t: number) {
  const body = cached("devil on log", () => plate(640, 460, p => {
    p.translate(0, -119);
    glaze(p, `M12 549Q64 506 115 519Q150 507 177 451Q182 422 204 399Q236 341 311 267
      Q355 218 431 230Q478 226 523 207L605 286L545 362Q486 404 468 490L421 491L419 384L399 415L385 482
      L304 493L300 457Q262 463 227 454C196 518 163 545 122 557L134 547L27 557L62 543Z`, night, [
      [170, 432, 180, 106, ash, .73], [333, 285, 123, 61, silver, .43], [246, 340, 60, 59, C.dead, .59],
      [69, 533, 111, 17, C.dead, .45], [347, 366, 37, 116, ash, .47], [318, 429, 34, 45, ash, .61], [477, 241, 74, 30, ash, .65],
    ], true);
    fill(p, "M203 391L217 365L281 356Q246 367 243 379L245 370Q224 365 203 391", silver);
    glaze(p, "M409 332Q415 307 450 293L448 300L477 305L473 301Q497 311 525 304Q539 326 547 365Q522 385 493 390L502 381L492 385Q535 325 474 319L451 311L429 318L435 311Z", silver,
      [[507, 359, 25, 42, C.energy, .25], [424, 311, 35, 10, C.water, .66]]);
    line(p, "M222 356Q263 312 307 271Q357 219 416 229L445 231L506 214M174 458Q159 508 115 521", silver, 1.6);
    hairs(p, wash(night, .79), [[328, 367, 25, 47, 1.46, 44], [395, 287, 53, 43, 2.45, 42], [440, 380, 24, 40, 1.49, 30],
    [324, 412, 36, 26, 2, 26], [198, 446, 20, 27, 2.1, 42], [253, 360, 22, 34, 2.79, 19]]);
    hairs(p, wash(silver, .48), [[310, 279, 40, 9, 2.59, 28], [364, 239, 26, 15, 2.81, 21],
    [446, 312, 22, 11, 2.45, 16], [514, 331, 22, 12, 1.63, 16], [520, 363, 20, 12, 2.09, 14],
    [140, 520, 26, 12, 2.54, 33], [72, 532, 36, 12, 2.95, 28], [249, 363, 24, 9, 2.48, 15],
    [312, 420, 21, 21, 1.77, 17], [411, 249, 42, 12, 2.91, 21], [472, 232, 39, 18, 2.55, 22]]);
    hairs(p, wash(frost, .62), [[443, 302, 18, 6, 2.89, 19], [499, 313, 13, 7, 3.9, 11], [528, 351, 6, 14, 2.44, 19],
    [503, 373, 9, 10, 2.63, 12], [352, 240, 20, 7, 2.79, 17], [249, 336, 14, 11, 2.88, 17]]);
    line(p, "M193 424Q210 402 226 398M419 383L440 342M301 457Q292 441 295 425", night, 1.6);
  }));
  c.drawImage(body, 0, 119, 640, 460);
  c.save();
  c.translate(502, 248);
  c.rotate(.032 * Math.sin(t * 1.32) + .013 * Math.cos(t * 3.1));
  c.translate(-502, -248);
  c.drawImage(cached("upturned", () => plate(810, 780, p => {
    upturned(p);
    const fade = p.createLinearGradient(0, 0, 190, 0);
    fade.addColorStop(0, wash(C.ink, 0));
    fade.addColorStop(1, C.ink);
    p.globalCompositeOperation = "destination-in";
    p.fillStyle = fade;
    p.fillRect(0, 0, 810, 780);
  })), 460, 100, 270, 260);
  c.restore();
}

// Head centres, the bottom edge of each vignette, and its width in source pixels.
const poses = [[427, 344, 640, 637], [415, 327, 603, 583], [389, 189, 329, 260]];
export function face(c: Pen, x: number, y: number, width: number, i: number, sick = true) {
  const [cx, cy, base, w] = poses[i];
  const portrait = cached(`portrait-${i}-${sick}`, () => plate(w + 90, base, p => {
    p.translate(w / 2 + 45 - cx, 0);
    [upturned, profile, front][i](p);
    if (sick) {
      const [a, b, r] = [[554, 391, 104], [535, 424, 103], [438, 236, 45]][i];
      swelling(p, a, b, r);
    }
    p.globalCompositeOperation = "destination-in";
    // Soften the neck only. Keep the nose and ears sharply silhouetted.
    const fade = p.createLinearGradient(cx - w * .49, cy, cx - w * .28, cy - .05 * w);
    fade.addColorStop(0, wash(C.ink, 0));
    fade.addColorStop(1, C.ink);
    p.fillStyle = fade;
    p.fillRect(0, 0, 820, 660);
    const hem = p.createLinearGradient(0, base - w * .26, 0, base - 3);
    hem.addColorStop(0, C.ink);
    hem.addColorStop(1, wash(C.ink, 0));
    p.fillStyle = hem;
    p.fillRect(0, 0, 820, 660);
  }));
  const k = width / w;
  c.drawImage(portrait, x - width / 2 - 45 * k, y - cy * k, (w + 90) * k, base * k);
}

export function profileStudy(c: Pen, growth: number) {
  c.drawImage(cached("flank", () => plate(800, 710, p => {
    fill(p, "M0 509L405 565L361 710H0Z", night);
    profile(p);
    hairs(p, wash(silver, .65), [[185, 574, 121, 10, 2.19, 28], [302, 592, 87, 14, 1.81, 24], [48, 544, 43, 13, 2.13, 21]]);
  })), 0, 0, 800, 710);
  if (growth > 0) {
    const r = 90 * growth;
    c.drawImage(cached("swelling", () => plate(260, 240, p => swelling(p, 130, 124, 100))),
      511 - 1.3 * r, 398 - .93 * r, 2.6 * r, 2.4 * r);
  }
}

// The two CC0 tracings from the cover meet only in the whiskers, so they
// can approach independently and the left animal can bite a third in profile.
export function gape(c: Pen, side: number, x: number, y: number, scale: number, angle: number, shut = 0) {
  const pair = cached("jaws", () => plate(1260, 800, p => {
    p.translate(150, 80);
    devils(p);
  }));
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  const w = pair.width / 2;
  const draw = () => c.drawImage(pair, side < 0 ? 0 : w, 0, w, pair.height, side < 0 ? -604 : -33, -150, 630, 800);
  if (shut > 0) {
    // Turn the two halves about the jaw joint behind the lip. Keep the
    // tongue and the underside of the chin with the lower teeth.
    c.save();
    c.translate(-209, 129);
    c.rotate(-.34 * shut);
    c.translate(209, -129);
    c.clip(new Path2D("M-610 138L-280 102L-240 94L-163 107H26V650H-610Z"));
    draw();
    c.restore();
    c.translate(-209, 129);
    c.rotate(.53 * shut);
    c.translate(209, -129);
    const upper = cached("upper jaw", () => plate(630, 590, p => {
      p.translate(604, 150);
      soft(p, 11, () => fill(p, "M-660-194H89V153L-110 110L-175 120Q-230 124-303 156L-660 408Z", C.ink));
      p.globalCompositeOperation = "source-in";
      p.drawImage(pair, 0, 0, w, pair.height, -604, -150, 630, 800);
    }));
    c.drawImage(upper, -604, -150, 630, 590);
  } else draw();
  c.restore();
}

// Both visits share one bite. The jaws close around the pale cheek,
// below the recipient's eye. The tip of each canine comes to x ≈ 555.
export function contact(c: Pen, t: number, meet: number, reach: number, shut: number, sick = false) {
  const lift = Math.sin(3 * t) * 4 * (1 - reach);
  c.save();
  c.globalAlpha *= meet;
  c.translate(721 - 74 * reach, 268 + 24 * reach - lift);
  c.rotate(-.27 - .19 * reach);
  c.scale(-.86, .86);
  c.translate(-483, -377);
  // Carry the dark fur of the shoulder out through the bottom edge.
  const recipient = cached("recipient", () => plate(920, 960, p => {
    p.translate(120, 0);
    glaze(p, "M-115 315L179 312Q445 401 432 518Q387 706 284 971H-110Z", night,
      [[154, 543, 352, 217, ash, .65], [343, 569, 142, 71, brown, .38]], true);
    p.save();
    p.clip(new Path2D("M0 0H800V700H441L419 497Q181 571 0 508Z"));
    profile(p);
    p.restore();
    hairs(p, wash(silver, .3), [[244, 527, 179, 95, 2.38, 46], [355, 480, 66, 115, 2.22, 57]]);
  }));
  c.drawImage(recipient, -120, 0, 920, 960);
  // Two old nicks in the fur beside the short ear.
  line(c, "M333 211Q339 245 378 268M352 216L369 247", wash(shell, .74), 4);
  c.restore();
  const x = lerp(563, 345, meet) + 218 * reach;
  // The near shoulder backs the hinged jaw through its whole movement.
  c.drawImage(cached("shoulder", () => plate(549, 473, p => {
    glaze(p, "M-2 43Q177 8 489 88L392 481H0Z", night,
      [[276, 82, 245, 150, ash, .75]], true);
    hairs(p, wash(silver, .35), [[268, 153, 179, 77, 2.75, 76]]);
  })), x - 680, 135, 549, 473);
  gape(c, -1, x, 108 + lift - 22 * reach, 1.05, -.07, shut);
  if (sick) swelling(c, x - 97, 300 + lift, 51);
}
