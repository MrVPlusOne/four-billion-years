// Traced from Joselodos, “White rabbit with blue eyes on a rock” (CC0),
// https://commons.wikimedia.org/wiki/File:White_rabbit_with_blue_eyes_on_a_rock.jpg
// In the crop's coordinates, the chin just covers the far foreleg.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, cached, faded, mix, wash } from "../kit";

const blue = mix(C.machine, C.membrane, .21), dusk = mix(blue, C.ink, .45);
const rose = mix(C.selfish, C.paper, .58), white = mix(C.water, C.card, .46);
const edge = mix(C.inkSoft, C.machine, .35);

const outline = "M488 299Q483 225 512 150Q516 110 528 69C534 52 527 31 554 28C583 22 612 54 624 86Q632 106 630 163L631 218L642 238C703 259 735 255 762 329Q780 362 786 391Q809 426 790 442C791 474 754 501 719 504Q703 581 670 627Q637 682 583 705Q564 711 574 742C595 744 610 744 617 779Q613 788 592 792L556 804Q582 819 576 836Q565 846 543 843Q520 841 510 847Q478 853 437 853Q426 861 405 860C388 876 349 871 330 875Q289 879 250 855L182 826C97 821 48 801 38 724C13 594 42 460 86 407Q119 367 134 343C151 326 195 296 251 283C361 244 406 327 488 299Z";
const hind = "M215 778C364 677 374 565 298 487C459 560 339 710 365 750L382 778Q306 770 215 778Z";

// Strokes turn with the lay of the fur. Keep the whites of the back and cheek open.
function coat(c: Pen) {
  const body = new Path2D(outline);
  fill(c, body, white);
  c.save();
  c.clip(body);
  line(c, body, wash(blue, .11), 38);
  bloom(c, 338, 311, 271, 66, C.membrane, .095, 8);
  bloom(c, 142, 619, 149, 297, blue, .13, 13);
  bloom(c, 281, 501, 240, 202, C.card, .71, 32);
  bloom(c, 550, 654, 236, 158, blue, .29, 81);
  bloom(c, 647, 292, 100, 202, C.machine, .19, 30);
  bloom(c, 574, 415, 174, 98, C.card, .71, 7);
  fill(c, "M43 609C69 791 128 781 215 778C354 768 543 579 613 529C688 475 730 485 792 418L785 596L547 761L488 791L259 793L161 872L2 779Z", wash(blue, .12));
  fill(c, "M455 728C559 677 635 581 650 514Q659 508 721 482L743 536L630 717L501 800Z", wash(dusk, .19));
  fill(c, "M507 707Q564 689 588 701L561 743Q618 739 625 783L531 816L474 797Z", mix(blue, C.paper, .34));
  bloom(c, 535, 720, 73, 33, dusk, .5, 19);
  fill(c, "M371 750C401 716 384 653 481 636Q493 777 519 794Q569 791 579 835L446 867Q395 816 371 750Z", wash(white, .48));
  fill(c, hind, wash(blue, .13));
  bloom(c, 358, 757, 31, 27, dusk, .39, 42);
  bloom(c, 441, 768, 54, 84, white, .56, 24);
  bloom(c, 529, 827, 54, 19, white, .66, 68);
  bloom(c, 491, 725, 34, 121, blue, .32, 51);
  bloom(c, 308, 805, 102, 41, C.card, .96, 56);
  bloom(c, 342, 865, 175, 26, C.energy, .21, 50);
  bloom(c, 692, 551, 53, 80, C.inkSoft, .26, 21);
  fill(c, "M495 153L531 35C547 98 553 151 607 247L547 301Z", wash(rose, .45));
  bloom(c, 580, 222, 48, 137, blue, .28, 78);
  line(c, "M627 207Q628 42 553 35M611 186Q580 61 542 51", wash(C.card, .55), 8);
  // Brow, muzzle, and the soft plane of the cheek below the eye.
  fill(c, "M638 234Q706 247 754 284L810 426Q779 476 752 481Q779 412 738 359Q727 314 638 234", wash(dusk, .19));
  bloom(c, 768, 438, 41, 51, rose, .33, 97);
  bloom(c, 764, 475, 68, 28, dusk, .29, 77);
  bloom(c, 646, 354, 54, 32, blue, .29, 91);
  line(c, "M551 331C591 331 605 315 654 338Q679 343 691 381", wash(blue, .19), 10);
  const rand = brushRandom(101);
  for (let i = 0; i < 4000; i++) {
    const x = rand() * 811, y = rand() * 867;
    if (x > 607 && y < 398) continue;
    const angle = y < 268 ? -1.87 : y > 764 ? .41 : .67 + .91 * Math.sin(y * .005 - x * .001) + .76 * rand();
    const d = 4 + 16 * rand(), u = -Math.sin(angle) * d, v = Math.cos(angle) * d;
    line(c, `M${x} ${y}q${.6 * u} ${.35 * v} ${u} ${v}`, wash(i % 4 ? C.card : dusk, i % 4 ? .38 : .13), .6 + rand() * 1.6);
  }
  grain(c, body, .21);
  c.restore();
  line(c, body, wash(edge, .74), 2.7);
  line(c, "M203 800C270 747 338 690 331 590M251 784Q313 771 366 777Q400 795 437 853M486 707C498 733 481 807 555 798M566 743Q575 740 590 744M584 704Q548 719 503 722M567 827Q561 821 545 817M364 866Q364 854 350 845M402 859Q400 846 386 838M522 844Q523 836 512 829M599 788Q597 780 586 771", wash(edge, .64), 2.5);
  line(c, "M648 476Q696 456 719 433M663 508Q693 512 729 501M519 461Q572 511 638 479M714 504Q708 534 685 554", wash(blue, .32), 1.6);
  for (let i = 0; i < 62; i++) {
    const u = i / 62, x = 205 + 160 * u - 34 * u * u, y = 796 - 209 * u ** 1.64;
    line(c, `M${x - 7 * rand()} ${y}q12 -3 16 -15`, wash(blue, .24), 1.3);
    const a = 372 + 2 * i, b = 734 - 42 * Math.sin(u * Math.PI);
    line(c, `M${a} ${b}l${9 * rand()} ${14 + 24 * rand()}`, wash(white, .57), 2.1);
  }
  for (let i = 0; i < 33; i++) {
    const x = 510 + 5 * i, y = 687 - 121 * (i / 32) ** 1.9;
    line(c, `M${x} ${y}q1 17 -7 ${19 + 16 * rand()}`, wash(dusk, .44), 1.2);
  }
  for (let i = 0; i < 21; i++) {
    const x = 720 + rand() * 45, y = 439 + (rand() - .5) * 39;
    dot(c, x, y, rand() + 1.1, wash(edge, .46));
  }
  line(c, "M784 445Q778 474 745 470M782 464Q772 481 751 482", edge, 2.6);
}

function ear(c: Pen) {
  const shape = new Path2D("M487 303C497 272 459 265 449 217C440 161 443 134 446 108C447 95 471 88 484 100C515 127 557 128 600 240L572 295Q526 334 487 303Z");
  fill(c, shape, white);
  c.save();
  c.clip(shape);
  bloom(c, 494, 213, 49, 101, blue, .22, 12);
  bloom(c, 554, 177, 29, 89, dusk, .27, 31);
  const inside = "M458 114C454 169 451 216 486 244Q509 259 529 291Q548 243 567 235C551 181 506 141 458 114Z";
  fill(c, inside, mix(rose, C.paper, .34));
  bloom(c, 508, 206, 32, 49, C.selfish, .26, 4);
  line(c, "M463 118Q542 159 565 229M482 230Q512 251 529 290", wash(dusk, .49), 2.6);
  for (let i = 0; i < 21; i++) {
    line(c, `M${467 + i * .44} ${144 + 4 * i}q${32 + 10 * Math.sin(i * .23)} -7 63 23`, wash(C.inkSoft, .23), 1.1);
  }
  line(c, "M491 264C491 245 502 203 487 166M496 230L515 215M488 187L476 178", wash(C.selfish, .49), 1.5);
  grain(c, shape, .26);
  c.restore();
  line(c, "M486 288C485 271 456 258 449 217C440 161 443 134 446 108C447 95 471 88 484 100C515 127 557 128 600 240", edge, 2.7);
}

function face(c: Pen, t: number) {
  const lid = Math.exp(-210 * Math.sin(t * .82 + .7) ** 2);
  c.save();
  c.translate(655, 356);
  c.scale(1, 1 - lid * .97);
  const eye = "M-24 -6Q-20 -20 2 -21C22 -21 28 3 22 17L29 23Q13 21 -4 20Q-26 19 -24 -6Z";
  fill(c, eye, mix(rose, dusk, .46));
  fill(c, oval(0, 0, 22, 18, .21), mix(C.membrane, C.ink, .28));
  line(c, "M-19 3Q-13 22 10 13", C.machine, 3.5);
  dot(c, 0, -2, 14, C.ink);
  line(c, "M-20 -7Q-15 -22 4 -19Q25 -16 23 10Q21 18 11 18", C.ink, 4.1);
  dot(c, -5, -8, 4.4, C.card);
  dot(c, 2, -8, 1.6, C.water);
  c.restore();
  line(c, "M626 354Q633 331 663 332M625 360Q634 382 659 381M626 352Q619 352 612 348", wash(edge, .76), 2);
  const sniff = Math.sin(t * 8) * (1 + Math.sin(t * 1.7));
  fill(c, `M796 ${418 + sniff}Q802 429 785 451Q770 449 775 ${431 + sniff}Z`, mix(rose, C.selfish, .35));
  line(c, `M790 442Q780 ${442 + sniff} 774 ${436 + sniff}Q777 446 783 450`, mix(C.ink, C.selfish, .48), 3.3);
  for (let i = 0; i < 10; i++) {
    const y = 424 + 3.4 * i;
    const root = 743 + 13 * Math.sin(i * 2.6);
    line(c, `M${root} ${y}q${93 - i * 10} ${(i - 6) * 13 + sniff} ${133 - 8 * i} ${(i - 4) * 25 + sniff * 4}`, wash(edge, .47), 1.17);
  }
}

/** Feet on (x,y), looking right. The two ears have separate outlines at their roots. */
export function rabbit(c: Pen, x: number, y: number, height: number, t: number) {
  const k = height / 850;
  c.save();
  c.translate(x, y);
  c.scale(k, k * (1 + .0045 * Math.sin(t * 4)));
  c.translate(-410, -876);
  c.drawImage(cached("rabbit-coat", () => plate(410, 449, p => {
    p.scale(.5, .5);
    coat(p);
  })), 0, 0, 820, 898);
  c.save();
  c.translate(543, 285);
  c.rotate(-.109 * Math.exp(-23 * Math.sin(t * .71 + 2) ** 2));
  c.drawImage(cached("rabbit-ear", () => plate(100, 123, p => {
    p.scale(.5, .5);
    p.translate(-420, -80);
    ear(p);
  })), -123, -205, 200, 246);
  c.restore();
  face(c, t);
  c.restore();
}

/** Receding generations share the same profile, with the distant ones lost in mist. */
export function lineage(c: Pen, x: number, y: number, h: number, t: number, depth: number) {
  for (let i = 5; i > 0; i--) {
    const s = .72 ** i;
    faded(c, (.87 - i * .125) * Math.min(1, depth * 5 - i + 1), () =>
      rabbit(c, x - h * 1.47 * (1 - s), y - h * 1.13 * (1 - s), h * s, t + i));
  }
  rabbit(c, x, y, h, t);
}
