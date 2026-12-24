// Traced in the 1200 × 800 coordinates of the CC0 photograph
// https://pxhere.com/en/photo/548318. The neck disappears under the jaw,
// so the dog can cock its head without the shoulders moving.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell } from "../cells";
import { oval } from "../cells-art";
import { C, cached, ease, faded, lerp, mix, wash } from "../kit";

const { cos, sin } = Math;
const honey = mix(C.energy, C.proton, .48),
  brown = mix(honey, C.ink, .66);
const shadow = mix(brown, C.ink, .49),
  cream = mix(C.paper, C.energy, .09);
const coat = [honey, mix(C.ink, C.machine, .38), mix(honey, C.paper, .53)];
const outline = new Path2D(`M407 232Q443 168 505 202C516 224 515 257 539 274
  C554 287 582 284 618 302Q671 302 718 297Q777 293 826 308
  C837 343 872 353 880 418Q885 489 902 540Q915 575 934 591
  C943 600 935 613 943 634Q947 656 947 686Q946 700 938 702Q932 705 924 703Q915 705 911 702
  C895 705 895 695 909 690Q920 687 920 678L918 648Q907 609 882 579
  L821 502Q810 478 781 457Q752 445 712 463C674 469 606 504 580 508
  Q573 534 574 614Q572 653 579 673L569 683Q564 711 552 717
  Q546 721 535 718Q524 720 516 715Q511 707 529 699
  C548 682 528 563 526 521Q525 504 508 500Q452 485 438 441
  Q429 408 423 361Q423 340 416 310Q406 280 407 232Z`);
const far = new Path2D(`M451 450Q477 487 497 608L505 660Q506 696 487 699
  Q476 702 478 708Q496 713 515 710Q530 700 530 674L535 650L519 483Z
  M718 445Q763 532 797 565Q837 600 809 662Q783 664 787 676Q796 679 803 677Q818 681 829 676
  Q839 670 851 598Q860 579 850 574Q812 536 816 508L808 438Z`);
const face = new Path2D(`M382 178Q362 154 365 132Q360 111 373 85
  Q377 78 385 84Q412 105 427 144Q450 152 476 145Q501 98 524 88
  Q531 85 534 97C550 160 516 181 509 197C501 217 512 238 487 256
  Q468 274 442 271Q419 282 400 266Q391 263 392 248
  Q373 222 382 199Q384 191 382 178Z`);
const tail = new Path2D(`M829 317C832 268 803 239 767 249
  C730 259 736 310 781 311Q807 315 804 297Q801 280 783 275Q778 284 790 291
  C756 298 759 263 781 269Q806 276 807 295Q809 306 795 312Z`);

// Strokes run with the grain of the coat, shorter and finer over the muzzle.
function hairs(c: Pen, spots: number[][]) {
  const r = brushRandom(147);
  for (const [x, y, w, h, theta, length] of spots) {
    for (let i = 0; i < (w * h * 3) / length; i++) {
      const a = r() * 6.28,
        s = Math.sqrt(r());
      const u = x + w * cos(a) * s,
        v = y + h * sin(a) * s;
      const b = theta + .53 * (r() - .5) + .24 * s * sin(a),
        l = length * (.4 + .8 * r());
      const path = new Path2D();
      path.moveTo(u, v);
      path.quadraticCurveTo(u + l * .59 * cos(b + .14), v + l * .59 * sin(b + .14), u + l * cos(b), v + l * sin(b));
      line(c, path, wash(i % 3 ? shadow : cream, (.06 + .4 * r() ** 3) * (1 - s ** 3)), .46 + r() ** 2 * 1.4);
    }
  }
}

function pelt(c: Pen, kind: number) {
  const fur = coat[kind],
    dark = mix(fur, shadow, .65);
  fill(c, far, dark);
  c.save();
  c.clip(far);
  fill(c, "M500 657L532 665L540 720H452V655ZM810 618L857 604V692H783V650Z", C.dead);
  bloom(c, 480, 598, 33, 84, fur, .55, 174);
  bloom(c, 824, 530, 42, 54, C.ink, .47, 245);
  hairs(c, [[489, 566, 38, 131, 1.3, 15], [801, 540, 53, 77, 1.19, 13]]);
  grain(c, far, .59);
  c.restore();
  line(c, far, shadow, 2.3);
  line(c, "M489 709q0-6 8-8M499 710q1-5 7-9M797 677q1-7 6-9M807 678q1-5 8-10", shadow, 1.6);
  fill(c, outline, mix(fur, cream, .16));
  c.save();
  c.clip(outline);
  bloom(c, 625, 406, 270, 148, fur, .79, 147);
  bloom(c, 698, 437, 186, 63, shadow, .41, 64);
  bloom(c, 812, 330, 126, 69, honey, .34, 15);
  bloom(c, 584, 317, 73, 39, cream, .21, 81);
  fill(
    c,
    `M567 525Q597 374 692 373Q759 375 809 321Q762 411 793 455Q743 462 570 531
     M789 418Q808 472 868 521L907 591L910 635L809 523Z`,
    wash(shadow, .29),
  );
  fill(
    c,
    `M388 249L487 222Q483 283 506 277Q527 275 520 247L535 269
    C542 295 514 311 521 331C543 386 473 425 516 504L473 505L418 450Z
    M530 674Q553 679 576 670L574 729H503ZM909 671L949 668L950 708H897Z`,
    cream,
  );
  bloom(c, 459, 281, 74, 44, C.machine, .34, 67);
  bloom(c, 480, 478, 77, 46, brown, .26, 77);
  bloom(c, 574, 579, 16, 95, C.ink, .42, 15);
  bloom(c, 862, 451, 47, 69, honey, .25, 34);
  for (let i = 0; i < 6; i++) {
    const x = 578 + i * 35;
    line(c, `M${x} 271q11 53 -4 87t-6 66`, wash(shadow, .11), 8 + 5 * cos(i * 17));
  }
  line(
    c,
    "M534 305Q555 335 549 391M574 427Q548 472 569 497M826 349Q787 368 795 410M530 518Q549 556 550 653M852 453Q858 493 892 550",
    wash(cream, .18),
    6,
  );
  hairs(c, [
    [451, 338, 64, 120, 1.24, 17],
    [533, 383, 46, 95, 1.85, 17],
    [682, 344, 170, 65, .57, 18],
    [682, 450, 124, 60, -.1, 14],
    [827, 433, 58, 79, 1.28, 13],
    [563, 603, 43, 115, 1.55, 18],
    [900, 575, 60, 110, 1.04, 14],
  ]);
  grain(c, outline, .64);
  c.restore();
  line(c, outline, shadow, 2.4);
  line(
    c,
    "M524 509Q526 502 519 489M581 507Q565 485 586 447M715 462Q739 430 767 398M919 616Q930 613 934 604M526 716q0-6 8-10M538 719q1-8 8-13M911 702q0-6 6-11M923 703q1-6 5-10",
    wash(shadow, .8),
    1.7,
  );
  fill(c, tail, fur);
  c.save();
  c.clip(tail);
  line(c, "M797 250C744 240 725 314 799 301L788 277", cream, 26);
  line(c, "M810 292C791 240 728 281 780 308M767 302Q791 312 799 291", wash(shadow, .52), 6);
  hairs(c, [[790, 268, 52, 29, 3.15, 9], [774, 295, 35, 16, .27, 12]]);
  grain(c, tail, .8);
  c.restore();
  line(c, tail, shadow, 2);
}

function portrait(c: Pen, kind: number) {
  const fur = coat[kind];
  fill(c, face, mix(fur, cream, .22));
  c.save();
  c.clip(face);
  bloom(c, 477, 184, 72, 76, fur, .86, 24);
  bloom(c, 491, 244, 42, 53, brown, .56, 9);
  bloom(c, 429, 163, 48, 21, cream, .26, 57);
  for (const d of ["M383 176Q359 143 375 94Q395 97 415 150Q397 156 383 176Z", "M484 150Q506 105 527 95Q542 145 506 185Q506 169 484 150Z"]) {
    fill(c, d, mix(brown, C.selfish, .18));
    line(c, d, brown, 1.7);
  }
  line(c, "M377 110Q373 141 393 162M494 151Q515 162 523 132", wash(C.ink, .53), 11);
  fill(c, "M378 164Q394 165 402 147L392 169M505 183Q525 133 533 137L521 145L531 144L519 174", wash(cream, .42));
  fill(
    c,
    `M437 166Q433 197 441 209C452 220 475 228 477 245Q468 277 394 282L383 264
    Q391 234 406 213Q423 208 437 166Z`,
    C.paper,
  );
  bloom(c, 454, 240, 23, 24, fur, .44, 6);
  bloom(c, 415, 263, 45, 20, C.ink, .39, 18);
  for (const x of [401, 463]) {
    bloom(c, x, 196, 19, 13, shadow, .6, x);
    bloom(c, x + 2, 178, 11, 6, cream, .7, x + 11);
  }
  hairs(c, [
    [388, 130, 20, 44, 4.35, 8],
    [508, 134, 27, 43, 5.18, 9],
    [472, 218, 39, 44, -.57, 9],
    [427, 170, 40, 19, 4.92, 7],
    [399, 215, 21, 16, -2.53, 5],
    [435, 235, 33, 29, 1, 5],
  ]);
  grain(c, face, .6);
  c.restore();
  line(c, face, shadow, 2.4);
  fill(c, "M399 236C401 223 431 222 432 236Q432 248 414 253Q398 248 399 236Z", C.ink);
  fill(c, "M402 233Q410 223 427 230Q424 234 418 234Q411 232 402 233", wash(C.machine, .79));
  line(c, "M403 241Q409 247 410 237M420 239Q424 246 430 239", wash(C.machine, .61), 1.6);
  line(c, "M415 252L415 258M395 258Q403 263 415 258Q447 274 462 247", C.ink, 3);
  line(c, "M416 267Q429 273 439 268", wash(cream, .81), 2.1);
  for (const [x, y] of [[438, 240], [448, 242], [441, 249], [454, 237], [444, 234], [397, 247]])
    dot(c, x, y, 1.04, brown);
}

function eye(c: Pen, x: number, y: number, w: number, blink: number) {
  c.save();
  c.translate(x, y);
  c.scale(w, 1.22 - 1.16 * blink);
  const lid = "M-13 1Q-4-13 14 0Q4 11-13 1";
  fill(c, lid, C.ink);
  dot(c, 0, -.2, 6.4, brown);
  dot(c, -.7, -.6, 4.8, C.ink);
  line(c, "M-14 2Q-5-12 15 0", C.ink, 3.8);
  dot(c, -2, -3, 1.84, C.paper);
  c.restore();
}

export function dog(c: Pen, x: number, y: number, height: number, kind: number, t: number, flip = false) {
  c.save();
  c.translate(x, y);
  c.scale(((flip ? -1 : 1) * height) / 640, height / 640);
  c.translate(-650, -400);
  const body = cached("hound" + kind, () =>
    plate(560, 552, p => {
      p.translate(-399, -180);
      pelt(p, kind);
    }),
  );
  c.drawImage(body, 399, 180, 560, 552);
  c.translate(459, 252);
  c.rotate(.055 * sin(t * 1.6 + 4 * kind) + (kind === 1 ? -.1 : .03));
  c.translate(-459, -252);
  const head = cached("muzzle" + kind, () =>
    plate(192, 212, p => {
      p.translate(-354, -72);
      portrait(p, kind);
    }),
  );
  c.drawImage(head, 354, 72, 192, 212);
  const blink = Math.max(0, 1 - 9 * Math.abs(((t + 1.5 * kind) % 3.92) - 2.06));
  eye(c, 401, 191, .79, blink);
  eye(c, 463, 195, .98, blink);
  c.restore();
}

// The same patch of stained cells at all scales. Tint only the animal cell
// on its transparent plate, leaving the nucleus and membrane visible.
export function rogue(c: Pen, x: number, y: number, d: number, t: number) {
  const cell = cached("cancer", () =>
    plate(112, 112, p => {
      animalCell(p, 56, 56, 100);
      p.globalCompositeOperation = "source-atop";
      p.fillStyle = wash(C.selfish, .84);
      p.fillRect(0, 0, 112, 112);
      dot(p, 56, 56, 18, wash(shadow, .79));
      line(p, oval(56, 56, 51, 46), mix(C.selfish, C.ink, .64), 10);
    }),
  );
  c.save();
  c.translate(x, y);
  c.rotate(.24 * sin(t));
  c.scale(1 + .04 * sin(t * 2), 1 - .04 * sin(t * 2));
  line(c, oval(0, 0, d * .493, d * .44), C.paper, Math.max(3.3, d * .132));
  c.drawImage(cell, -d * .56, -d * .56, d * 1.12, d * 1.12);
  c.restore();
}

export function patch(c: Pen, x: number, y: number, d: number, t: number, growth = 1) {
  for (const [i, [u, v]] of [[0, 0], [-.79, -.22], [.64, -.51], [.49, .48], [-.33, .61]].entries()) {
    const k = i ? ease(growth, .14 * i, .44) : 1;
    faded(c, k, () => rogue(c, x + d * u * k, y + d * v * k, d * (i ? .84 : 1), t + i));
  }
}

// Sift flecks from the actual outline, so even the dust briefly holds its shape.
export function dust(c: Pen, x: number, y: number, h: number, fall: number) {
  if (fall <= 0 || fall >= 1) return;
  c.save();
  c.translate(x, y);
  c.scale(h / 640, h / 640);
  c.translate(-650, -400);
  const ink = wash(shadow, .73 * ease(fall, 0, .23) * (1 - ease(fall, .66, .34)));
  for (const [u, v, z, w] of (flecks ??= sift(c))) {
    const k = Math.min(1, fall * (1.72 - z * .75)) ** 2;
    dot(c, u + k * (w * 330 - 120), lerp(v, 705 + 45 * z, k), (1.3 + 4 * w) * (1 - fall * .5), ink);
  }
  c.restore();
}

let flecks: number[][];
function sift(c: Pen) {
  const rand = brushRandom(1245),
    points = [];
  c.save();
  c.resetTransform();
  for (let i = 0; i < 4200; i++) {
    const u = 360 + 589 * rand(),
      v = 80 + 640 * rand(),
      z = rand(),
      w = rand();
    if (![face, outline, far, tail].some(p => c.isPointInPath(p, u, v))) continue;
    points.push([u, v, z, w]);
  }
  c.restore();
  return points;
}
