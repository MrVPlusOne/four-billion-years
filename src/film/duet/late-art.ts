// Laurent Marx, Elephant in Africa (37478786891), Wikimedia Commons, CC0.
// The same foot as in dimensions/heat-elephant, at twice the size of that
// tracing. Origin (900, 520) on a 2400 px print.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, cached, ease, faded, ground, mix, wash } from "../kit";

const slate = mix(C.machine, C.membrane, .17), dark = mix(slate, C.ink, .74);
const clay = mix(C.proton, C.dead, .62), bone = mix(C.paper, C.energy, .19);
const leather = mix(C.machine, C.dead, .35);

function foreleg(p: Pen) {
  const hide = new Path2D(`M-1020 -480H596L575 270Q430 246 352 331Q335 338 326 358L318 415L311 452
    Q292 528 289 549L277 614L270 688L260 717Q256 761 237 783Q230 813 259 835
    Q280 853 275 870L265 872Q241 883 215 877L188 872L111 865Q92 865 96 848
    Q99 831 127 810L134 764Q133 704 139 683L138 578L136 523
    Q122 498 115 461L103 406C44 436 -109 483 -219 490Q-373 492 -460 537L-1020 602Z`);
  fill(p, hide, slate);
  p.save();
  p.clip(hide);
  bloom(p, -92, 260, 326, 359, dark, .89, 21);
  bloom(p, -319, 62, 285, 250, leather, .92, 432);
  bloom(p, -154, 186, 151, 226, clay, .44, 76);
  fill(p, "M-400 481Q-58 355 12 151Q-8 266 51 422L-220 551Z", wash(C.ink, .45));
  bloom(p, 136, 170, 78, 235, clay, .89, 23);
  bloom(p, 319, 218, 140, 286, dark, .78, 29);
  bloom(p, 243, 546, 135, 243, leather, .89, 24);
  bloom(p, 161, 643, 93, 169, dark, .65, 28);
  bloom(p, 290, 555, 56, 267, bone, .4, 27);
  bloom(p, 214, 815, 144, 132, clay, .65, 30);
  fill(p, `M-40 412Q22 372 72 206L104 406L-40 484ZM104 414Q117 490 137 520L119 672
    Q213 439 187 369L134 265L150 411L145 491ZM158 694Q187 730 280 683L239 778L241 822L109 796Z`, wash(dark, .42));
  fill(p, "M243 136L323 215L377 289L326 363L284 316Z", wash(dark, .56));
  fill(p, "M251 492L316 382Q272 563 267 670L218 704Q261 610 251 492", wash(bone, .17));
  const rand = brushRandom(817);
  // The two grain directions cross on the shin. Break the little cuts
  // around the longer folds of the wrist.
  const cuts = new Path2D();
  for (let i = 0; i < 8900; i++) {
    const x = 880 * rand() - 430, y = 972 * rand() - 80;
    const a = (y < 541 ? 1.26 - .004 * (x - 150) : y < 696 ? -.84 : .15) +
      (rand() < .64 ? 0 : 1.31) + .46 * (rand() - .5);
    const d = 4 + 20 * rand(), dx = d * Math.cos(a), dy = d * Math.sin(a);
    cuts.moveTo(x, y);
    cuts.quadraticCurveTo(x + dx / 2, y + dy / 2 + 2.5, x + dx, y + dy);
  }
  line(p, cuts, wash(C.ink, .32), 1.15);
  p.save(); p.translate(2, 1.2); line(p, cuts, wash(C.paper, .22), 1.25); p.restore();
  const fold = (d: string, thickness: number) => {
    line(p, d, wash(dark, .62), thickness);
    p.save(); p.translate(1, -thickness); line(p, d, wash(bone, .29), thickness * .49); p.restore();
  };
  for (let i = 0; i < 32; i++) {
    const v = 363 - i * 14, drift = 7 * rand(), reach = rand() * 122;
    fold(`M${v - 484} 1q${-30 + drift} 236 -221 395M${104 - i * 5} ${v - 187}q-34 321 ${-200 - reach} ${308 + reach}`, 1.3 + rand() * 2.4);
  }
  for (let i = 0; i < 18; i++) {
    const x = 42 + i * 10;
    fold(`M${x + 27} 78Q${x - 58} 198 ${x} 313T${x - 4} ${544 - 3 * i}`, 1.3 + rand() * 2.6);
  }
  fold("M103 406Q103 349 74 250Q69 172 110 95M133 532Q223 445 215 370M133 579Q157 540 207 511", 6);
  for (let i = 0; i < 13; i++) {
    const y = 675 + 10.8 * i + rand() * 4, x = rand() * 34, dy = rand() * 12;
    fold(`M${106 + x} ${y}q${33 + x} ${-4 - dy} 76 ${7 + dy}t83 -16`, 3.3 + 3.1 * rand());
  }
  for (const d of [
    "M219 877Q227 853 247 854Q263 855 265 873L254 897H220Z",
    "M187 881Q188 855 208 858Q218 858 217 879L203 897Z",
    "M164 870Q168 853 178 856L186 879Z",
  ]) {
    fill(p, d, mix(clay, bone, .6));
    line(p, d, dark, 2.7);
  }
  line(p, "M228 870Q242 850 258 867M193 868Q201 858 213 865", wash(bone, .79), 2.8);
  grain(p, hide, .99);
  p.restore();
  line(p, hide, dark, 3);
  const ear = new Path2D("M248 -480L224 45L165 124Q204 148 243 173L266 154L273 188Q382 261 477 275Q546 283 579 219V-480Z");
  fill(p, ear, dark);
  p.save(); p.clip(ear);
  bloom(p, 293, 0, 150, 169, slate, .87, 33);
  bloom(p, 216, 63, 98, 110, clay, .56, 46);
  fold("M161 122Q252 34 330 58M203 117Q253 64 309 74M260 183Q305 142 324 150", 5);
  line(p, "M395 247Q381 188 418 143M409 246Q408 182 438 174M431 253Q426 211 462 185", wash(dark, .51), 4.7);
  bloom(p, 470, 189, 102, 124, clay, .46, 66);
  grain(p, ear, .92);
  p.restore();
  line(p, ear, dark, 3);
}

// Inside arch in profile, with the big toe nearest us.
export function barefoot(c: Pen, t: number) {
  c.drawImage(cached("sole", () => plate(960, 540, q => {
    bloom(q, 469, 437, 334, 13, brown, .38, 3);
    const skin = new Path2D(`M223-16C233 81 237 194 219 270C210 311 172 349 198 401
      Q215 439 274 433C361 432 362 384 445 398Q501 407 544 431Q598 448 651 432
      C702 433 776 446 780 415Q785 388 749 378L665 365
      Q627 342 568 325Q455 283 408 214C395 173 420 59 439-16Z`);
    fill(q, skin, peach);
    q.save(); q.clip(skin);
    const warm = mix(C.proton, C.selfish, .33);
    bloom(q, 252, 193, 52, 269, warm, .45, 31);
    bloom(q, 303, 254, 63, 81, C.card, .28, 35);
    bloom(q, 348, 278, 54, 46, warm, .28, 6);
    bloom(q, 420, 409, 287, 39, brown, .27, 42);
    bloom(q, 718, 425, 123, 32, warm, .61, 14);
    bloom(q, 224, 406, 76, 48, warm, .71, 41);
    line(q, "M258 277Q293 302 328 263M372 239Q387 233 413 243M385 259Q400 252 435 265M314 366Q412 335 486 369M655 367Q667 383 660 396M699 378L694 393", wash(brown, .58), 2.6);
    fill(q, "M719 378L762 385Q775 392 772 402Q746 402 721 394Z", bone);
    line(q, "M718 379L721 395Q745 403 773 402", wash(brown, .52), 2.3);
    for (let j = 0; j < 14; j++) line(q, `M${199+j*5} 412l6 15M${321+j*7} 402l4 14`, wash(brown, .24), 1.3);
    grain(q, skin, .48);
    q.restore(); line(q, skin, brown, 2.8);
  })), 0, -5 + 4 * Math.sin(t * 2), 960, 540);
}

export function leg(c: Pen, x: number, y: number, zoom = 1) {
  // Allow for the wider field during the dissolve, when the print is at 61%.
  const print = cached("foreleg", () => plate(964, 731, p => {
    p.translate(541, 255); p.scale(.54, .54);
    foreleg(p);
    // Lose the far side of the shoulder in a dry brush edge.
    p.globalCompositeOperation = "destination-out";
    for (let i = -10; i < 13; i++) bloom(p, 655, i * 35, 200 + 29 * Math.sin(i * 1.3), 136, C.paper, .78, 53 + i);
  }));
  c.drawImage(print, x - 541 - 198 * .54, y - 255 - 873 * .54, 964, 731);
  // Repaint just the few millimetres of the tracing seen through the lens.
  faded(c, ease(zoom, 8, 4), () => {
    const toe = cached("toe", () => plate(480, 480, q => {
      q.translate(240, 372);
      q.scale(.54 * 12, .54 * 12);
      q.translate(-198, -873);
      foreleg(q);
    }));
    c.drawImage(toe, x - 20, y - 31, 40, 40);
  });
}

export function footing(c: Pen) {
  c.drawImage(cached("stance", () => plate(670, 103, p => {
    bloom(p, 309, 46, 285, 34, clay, .4, 62);
    for (const [u, v] of [[76, 47], [198, 52], [330, 62], [464, 62]]) {
      bloom(p, u, v, 58, 11, dark, .36, u);
      bloom(p, u + 9, v - 1, 45, 5, brown, .38, u + 1);
    }

  })), 0, 373, 670, 103);
}

// Sorex cinereus, Charles Cloutier, iNaturalist observation 299144781,
// photograph 538924847 (CC0). The raised front paw disappears into the
// breast. The exposed foot at the back is straddling a stem in the photo.
const brown = mix(C.proton, C.ink, .68), peach = mix(C.proton, C.paper, .63);

// The tarsus pivots with the injured hind foot. The far foot and
// the front paw keep their contacts on the stones.
const pivotX = 223, pivotY = 341;
function hindLeg(c: Pen, angle: number) {
  c.save();
  c.translate(pivotX, pivotY); c.rotate(angle); c.translate(-pivotX, -pivotY);
  const limb = `M223 341Q192 361 167 396L151 449Q142 469 94 477L123 481L99 491
    L124 489L110 499Q163 487 166 459L181 408Q212 384 260 384Z`;
  fill(c, limb, mix(peach, brown, .33));
  line(c, limb, brown, 4);
  line(c, "M107 480Q156 476 160 438L171 394M160 439L167 442M164 432L169 434", wash(peach, .9), 4);
  c.restore();
}

// Follow a point on the moving nerve, relative to the resting toes.
export function hindPoint(x: number, y: number, angle: number): [number, number] {
  const a = pivotX - 128, b = pivotY - 486;
  return [a + (x - a) * Math.cos(angle) - (y - b) * Math.sin(angle),
    b + (x - a) * Math.sin(angle) + (y - b) * Math.cos(angle)];
}

function coat(c: Pen) {
  const body = new Path2D(`M175 344Q161 290 199 248Q219 219 296 188Q403 131 472 128
    Q551 90 597 121Q623 132 657 177Q730 179 781 169Q829 172 882 265L911 306
    Q928 374 967 406Q985 430 954 425L885 410Q847 400 813 394Q771 426 711 400
    Q691 392 648 389L580 392Q502 370 461 382Q376 438 285 416Q189 412 175 344Z`);
  fill(c, "M272 393Q274 422 260 449L238 463L257 461L250 470Q287 459 305 397M618 388L656 405Q690 421 704 393Z", brown);
  fill(c, body, mix(C.dead, brown, .38));
  c.save();
  c.clip(body);
  bloom(c, 449, 206, 343, 167, brown, .66, 71);
  bloom(c, 268, 241, 191, 133, slate, .58, 72);
  bloom(c, 583, 273, 111, 182, dark, .57, 73);
  bloom(c, 761, 204, 242, 100, clay, .69, 78);
  bloom(c, 819, 289, 64, 62, dark, .65, 75);
  fill(c, "M148 365L208 345Q269 410 349 372Q476 310 562 347L649 373Q724 379 767 342L879 356L971 416L848 489L150 455Z", wash(bone, .58));
  fill(c, "M867 358Q935 373 973 408L965 436L921 406L869 393Z", mix(peach, brown, .34));
  fill(c, "M684 335Q697 207 742 219Q778 246 726 314L713 358Z", wash(brown, .52));
  const rand = brushRandom(8796);
  for (const ink of [brown, bone, dark, peach]) {
    const hairs = new Path2D();
    for (let j = 0; j < 1540; j++) {
      const x = 154 + 800 * rand(), y = 107 + 319 * rand();
      const a = .04 + 1.1 * Math.sin(.004 * (x - 183)) + .5 * (rand() - .5) - .005 * (y - 250);
      const d = (x < 700 ? 27 : 14) * (.43 + .76 * rand());
      hairs.moveTo(x, y);
      hairs.lineTo(x - Math.cos(a) * d, y + Math.sin(a) * d);
    }
    line(c, hairs, wash(ink, ink === peach ? .22 : .34), 1.32);
  }
  grain(c, body, .94);
  c.restore();
  line(c, body, wash(brown, .84), 3.7);
  line(c, "M923 402L962 420M681 388Q689 412 650 401L619 391", brown, 5);
  line(c, "M702 272Q726 216 749 227Q769 248 725 295", wash(peach, .66), 7);
  line(c, "M737 245Q731 265 713 278", brown, 7);
  line(c, "M840 329Q873 316 899 350L912 363", wash(brown, .79), 6);
  fill(c, oval(887, 348, 13.8, 15.6, -.55), C.ink);
  dot(c, 891, 342, 5, C.card);
  fill(c, oval(965, 414, 13, 8, .73), brown);
  line(c, `M917 384Q966 374 1027 328M931 390Q1002 390 1051 370M908 398Q938 427 932 471
    M914 392Q970 432 1007 441M914 394Q948 433 969 468M942 397Q1005 404 1023 390`, dark, 2.5);
}

/** Trace coordinates on an 1100 px print, anchored at the hind foot. */
export function shrew(c: Pen, x: number, y: number, k: number, t: number, angle: number) {
  c.save();
  c.translate(x, y);
  c.scale(k, k * (1 + .007 * Math.sin(5.5 * t)));
  c.translate(-128, -486);
  const tail = "M-245 432C-58 387 80 389 206 342L220 364C85 415 -47 428 -245 447Z";
  fill(c, tail, mix(brown, peach, .45));
  line(c, tail, brown, 4);
  line(c, "M-174 421Q76 392 181 359", wash(peach, .65), 5);
  hindLeg(c, angle);
  c.drawImage(cached("shrew", () => plate(675, 275, p => {
    p.scale(.5, .5); p.translate(250, -25); coat(p);
  })), -250, 25, 1350, 550);
  c.restore();
}

export function nail(c: Pen, x: number, y: number, k: number) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  const iron = "M0 0L5 14L6 46L17 47L18 51Q5 56 -17 52L-17 47L-6 46L-4 14Z";
  fill(c, iron, C.machine);
  line(c, iron, C.ink, 2.3);
  line(c, "M-1 12L-2 44M-12 49H9", C.card, 1.6);
  line(c, "M3 26L3 44", dark, 1.8);
  c.restore();
}

// The stem and pebbles under the tucked forepaw in the same view.
// The hind foot comes down last, just to the left of this little ridge.
export function gravel(c: Pen) {
  c.drawImage(cached("shingle", () => plate(524, 227, p => {
    p.translate(104, 64);
    const rand = brushRandom(6788);
    fill(p, "M-105 39L60 34L125 -2L221 -14L343 5L430 9V180H-105Z", mix(C.energy, C.paper, .79));
    for (let i = 0; i < 26; i++) {
      const x = 475 * rand() - 87, y = 69 + rand() * 65;
      bloom(p, x, y, 53, 26, i % 3 ? clay : slate, .19, 667 + i);
    }
    const stones = [
      [53, 17, 28, 26], [91, 1, 29, 23], [144, 7, 41, 34], [194, 6, 37, 34],
      [227, 9, 24, 33], [270, 21, 32, 24], [322, 19, 32, 29], [98, 30, 26, 23],
      [294, 45, 19, 18], [229, 41, 22, 16], [156, 39, 21, 9],
    ];
    for (const [x, y, w, h] of stones) {
      const stone = new Path2D();
      for (let i = 0; i < 15; i++) {
        const a = i * 2 * Math.PI / 15, k = .88 + .22 * rand();
        stone.lineTo(x + w * k * Math.cos(a), y + h * k * Math.sin(a));
      }
      stone.closePath();
      const ochre = mix(clay, C.machine, rand());
      fill(p, stone, mix(ochre, C.paper, .67));
      p.save(); p.clip(stone);
      bloom(p, x - w / 3, y - h / 2, w, h, ochre, .76, x);
      bloom(p, x + w / 3, y + h / 3, w, h, C.paper, .55, y);
      line(p, stone, wash(ochre, .85), 1.4);
      p.restore();
    }
    line(p, "M24 47Q103 -3 159 -31", wash(brown, .6), 7);
    line(p, "M25 46Q103 -4 159 -32", bone, 4);
    for (let i = 0; i < 124; i++) {
      const x = -65 + 450 * rand(), y = 47 + 63 * rand();
      line(p, `M${x} ${y}l${1 + rand() * 8} -1`, wash(brown, .26), .8 + rand());
    }
    p.globalCompositeOperation = "source-atop";
    grain(p, new Path2D("M-104 -64H420V163H-104Z"), .47);
  })), -104, -64, 524, 227);
}

export const soil = () => cached("soil", () => plate(960, 540, p => {
  p.drawImage(ground(), 0, 0, 960, 540);
  const rand = brushRandom(161);
  for (let i = 0; i < 24; i++) {
    const x = 1180 * rand() - 80, r = 47 + 140 * rand();
    bloom(p, x, 511 + rand() * 28, r, 69, i % 3 ? clay : C.energy, .22, i + 43);
  }
  for (let i = 0; i < 570; i++) {
    const x = 960 * rand(), y = 460 + 85 * rand(), size = rand() ** 3 * 7;
    line(p, `M${x} ${y}l${size} ${-size * .32}`, wash(brown, rand() * .6), .8 + .3 * size);
  }
  for (const side of [-1, 1]) {
    p.save(); p.translate(side === 1 ? 0 : 960, 0); p.scale(side, 1);
    for (let i = 0; i < 42; i++) {
      const x = rand() * 208, y = 511 + rand() * 36, dx = 127 * rand() - 55, h = 13 + rand() ** 2 * 165;
      const blade = `M${x} ${y}q-2 ${-h * .73} ${dx} ${-h}q${-dx + 21} 19 ${-dx + 5} ${h}Z`;
      fill(p, blade, wash(i % 3 ? mix(C.ok, C.energy, .6) : clay, .24 + .44 * rand()));
    }
    p.restore();
  }
  grain(p, new Path2D("M0 0H960V540H0Z"), .12);
}));
