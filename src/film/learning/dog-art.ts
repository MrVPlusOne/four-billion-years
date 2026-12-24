// Seated Labrador, traced in the 1200 × 803 coordinates of PxHere 719132.
// The forelegs unfold into the mirrored pose of PxHere 1169386. Both CC0.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, cached, clamp, ease, faded, lerp, mix, wash } from "../kit";

const ochre = mix(C.proton, C.energy, .58), umber = mix(C.proton, C.ink, .66);
const fawn = mix(C.paper, ochre, .32), warm = mix(C.paper, ochre, .56);
const sienna = mix(ochre, umber, .46), coal = mix(C.ink, C.selfish, .15);
const lilac = mix(C.machine, C.selfish, .31);

// Little tapered strokes, combed along each change of plane, in groups of three.
function locks(c: Pen, x: number, y: number, w: number, h: number, a: number, reach: number, ink = umber) {
  const rng = brushRandom(x * 97 + y);
  for (let i = 0; i < w * h / (2.45 * reach); i++) {
    const theta = rng() * 6.28, r = Math.sqrt(rng());
    const u = r * Math.cos(theta), v = r * Math.sin(theta);
    const angle = a + v * .22 + rng() * .49, dx = Math.cos(angle), dy = Math.sin(angle);
    const col = wash(rng() < .54 ? C.card : ink, (.14 + .38 * rng()) * (1 - r * r));
    for (let j = -1; j <= 1; j++) {
      const d = j * (1.1 + 2 * rng()), s = reach * rng() * .5, l = reach * (.47 + .77 * rng());
      const p = x + u * w + d * dy + s * dx, q = y + v * h - d * dx + s * dy;
      const arc = new Path2D();
      arc.moveTo(p, q);
      arc.quadraticCurveTo(p + .54 * l * dx - 1.5 * dy, q + .54 * l * dy + 1.5 * dx, p + l * dx, q + l * dy);
      arc.quadraticCurveTo(p + .54 * l * dx, q + .54 * l * dy, p, q);
      fill(c, arc, col);
    }
  }
}

function head(c: Pen) {
  const face = new Path2D(`M512 245Q514 229 530 210L551 182Q584 115 620 102
    C650 86 694 85 721 104Q744 115 748 132Q749 138 756 140Q770 142 801 144Q825 144 825 162
    Q831 199 798 214Q785 220 753 220L705 226Q745 255 794 262
    Q801 267 790 277Q779 296 734 285L707 279Q701 283 697 299
    Q699 308 682 331Q668 349 646 353C579 351 513 279 512 245Z`);
  fill(c, face, fawn);
  c.save();
  c.clip(face);
  bloom(c, 620, 282, 155, 71, umber, .38, 23);
  bloom(c, 544, 237, 44, 76, C.card, .75, 8);
  bloom(c, 584, 276, 48, 104, sienna, .48, 11);
  bloom(c, 612, 210, 59, 71, umber, .51, 38);
  bloom(c, 664, 105, 72, 49, C.card, .82, 36);
  bloom(c, 711, 156, 72, 53, ochre, .28, 68);
  bloom(c, 780, 158, 59, 23, C.card, .83, 61);
  bloom(c, 740, 185, 53, 30, C.paper, .6, 7);
  fill(c, "M648 230Q725 193 747 148L728 163Q678 196 655 197Z", wash(C.card, .61));
  fill(c, "M650 177Q699 140 725 145Q700 176 664 189Z", wash(sienna, .38));
  bloom(c, 698, 142, 24, 15, coal, .58, 42);
  bloom(c, 705, 133, 14, 11, umber, .52, 7);
  bloom(c, 673, 146, 12, 33, C.paper, .67, 7);
  bloom(c, 683, 243, 45, 34, umber, .54, 42);
  bloom(c, 795, 198, 28, 38, coal, .65, 41);
  bloom(c, 726, 208, 61, 13, umber, .23, 45);
  fill(c, "M672 229Q701 210 749 216Q798 215 823 187Q796 219 763 225L776 258Q763 285 713 276Q672 252 672 229Z", wash(coal, .78));
  fill(c, "M634 303Q661 298 680 280Q685 314 660 340Q632 349 622 343Q651 328 634 303Z", wash(C.card, .31));
  line(c, "M679 155Q690 162 704 157M680 125Q705 104 724 128M662 216Q705 201 727 171", wash(C.card, .55), 4);
  locks(c, 568, 230, 62, 72, 2.07, 18);
  locks(c, 672, 293, 52, 75, 1.94, 17);
  locks(c, 673, 112, 61, 28, 3.13, 11);
  locks(c, 690, 177, 43, 34, 2.39, 10);
  locks(c, 773, 176, 63, 41, 2.42, 6);
  locks(c, 707, 242, 45, 54, 2.69, 12);
  grain(c, face, .45);
  c.restore();
  line(c, face, wash(umber, .75), 1.8);
  // Lower lip, gums and the scalloped tips of the lower teeth.
  fill(c, "M681 223Q698 217 757 221Q769 230 778 245Q784 252 772 255L795 262Q799 276 773 283Q732 286 688 261Q665 249 681 223Z", coal);
  fill(c, "M690 228Q723 244 784 258Q770 271 728 257Q692 247 690 228", mix(lilac, C.selfish, .28));
  fill(c, "M693 229L700 231Q706 222 708 235Q715 228 718 239L725 241L728 247L735 245L741 250L764 253Q778 237 777 260Q770 263 766 258Q735 256 694 236Z", fawn);
  line(c, "M683 243Q695 262 750 270Q778 274 785 267M713 262L727 265", wash(C.water, .55), 2);
  line(c, "M687 248L691 251M749 267Q756 269 767 268", C.paper, 1.7);
  line(c, "M715 241Q732 249 761 251M691 227Q698 245 738 254", wash(umber, .57), 1.1);
  line(c, "M685 224Q710 209 756 221", wash(umber, .83), 1);
  // Nose leather and a folded nostril.
  const nose = "M789 160Q784 149 798 145Q811 142 821 149Q827 154 822 170Q809 184 789 160Z";
  fill(c, nose, coal);
  fill(c, "M789 154Q793 139 820 149L823 155Q811 151 809 161Q802 169 789 154", mix(lilac, C.dead, .49));
  fill(c, "M796 159Q799 147 808 157Q809 164 801 165Z", C.ink);
  line(c, "M792 152Q800 144 816 148M791 159Q794 165 802 166", wash(C.paper, .76), 1.27);
  line(c, "M792 153Q797 149 802 151M814 152Q822 154 817 165M811 170Q808 172 804 171", wash(C.machine, .74), 1.3);
  const spots = brushRandom(912);
  for (let i = 0; i < 57; i++) dot(c, 793 + spots() * 26, 150 + spots() * 13, .22 + spots() * .43, wash(C.paper, .15));
  line(c, "M823 163Q816 185 805 186M809 171Q796 176 790 160", coal, 2);
  const rng = brushRandom(57);
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 6 - j; i++) {
      const x = 779 - i * 7 - 3 * j, y = 181 + 6 * j + i * 2 + rng() * 3;
      dot(c, x, y, .71 + rng() * .67, wash(umber, .67));
      if (i % 2) line(c, `M${x} ${y}q-10 1 -${18 + rng() * 19} ${13 + 6 * j}`, wash(C.card, .9), 1.07);
    }
  }
  line(c, "M724 114Q736 101 762 103M725 118Q745 110 753 112M738 123Q750 113 775 117", wash(umber, .39), .63);
  collar(c);
}

function collar(c: Pen) {
  const band = "M518 231Q542 282 580 302Q608 330 629 349Q577 341 527 282Q503 254 518 231Z";
  fill(c, band, mix(C.selfish, C.proton, .57));
  line(c, band, umber, 1.6);
  fill(c, "M578 304L626 348Q597 342 564 321Z", wash(umber, .5));
  line(c, "M517 243Q536 284 576 306M519 260Q531 282 559 305", wash(C.paper, .6), 1.7);
  line(c, "M579 302L600 315Q599 329 590 338Q576 337 565 326Z", coal, 7);
  line(c, "M569 325L580 307L596 315", C.dead, 1.54);
}

function ear(c: Pen) {
  const flap = new Path2D("M624 103Q583 109 565 142Q552 155 550 178Q550 187 568 191Q618 231 637 231C675 224 656 171 645 146Q632 125 640 108");
  fill(c, flap, warm);
  c.save();
  c.clip(flap);
  bloom(c, 587, 129, 57, 29, C.paper, .8, 19);
  bloom(c, 622, 178, 49, 47, ochre, .6, 21);
  bloom(c, 601, 201, 56, 31, umber, .46, 25);
  bloom(c, 639, 114, 12, 52, umber, .61, 15);
  bloom(c, 638, 203, 22, 34, C.paper, .44, 37);
  fill(c, "M540 176Q557 174 572 191L555 199Z", umber);
  locks(c, 598, 161, 54, 60, 2.19, 14);
  locks(c, 642, 190, 29, 42, 1.04, 13);
  grain(c, flap, .51);
  c.restore();
  line(c, flap, wash(umber, .71), 1.71);
  locks(c, 628, 113, 14, 11, 2.89, 6);
  line(c, "M558 159Q575 149 582 131M568 158Q586 133 608 122M632 115L640 142M633 121L634 134M575 195Q601 200 612 214", wash(umber, .6), 1.2);
}

function eye(c: Pen, open: number) {
  const lid = new Path2D(`M681 150Q691 ${151 - 23 * open} 699 ${151 - 23 * open}Q710 ${151 - 23 * open} 719 142Q702 152 681 150`);
  fill(c, lid, coal);
  c.save();
  c.clip(lid);
  dot(c, 700, 137, 10, C.ink);
  dot(c, 700, 137, 8.4, mix(sienna, coal, .33));
  dot(c, 702, 135, 7, coal);
  dot(c, 704, 134, 2.2, C.card);
  dot(c, 699, 132, 1, C.card);
  c.restore();
  line(c, lid, coal, 1.34);
  line(c, "M680 145Q692 130 702 128Q707 127 715 137M682 151Q690 154 702 150", wash(umber, .55 * open), 1.5);
  line(c, "M680 146Q693 113 719 137M689 154Q705 156 716 147", wash(umber, .63), 1.35);
}

// The two poses use the same landmarks, in the same order, on each contour.
function between(down: number) {
  return (up: string, low: string) => {
    const other = low.match(/\d+/g)!;
    let i = 0;
    return new Path2D(up.replace(/\d+/g, a => String(lerp(+a, +other[i++], down))));
  };
}

// The tip curls up as the dog pants and relaxes as it settles.
function tongue(c: Pen, rest: number) {
  const shape = between(rest);
  const p = shape(
    "M728 222Q750 217 767 229C785 241 786 246 798 230C810 213 827 224 827 236Q827 251 794 252Q763 257 750 240Q743 230 728 222Z",
    "M728 222Q750 217 767 229C787 241 794 249 805 260C821 275 817 286 805 285Q789 279 773 263Q758 247 750 240Q743 230 728 222Z");
  fill(c, p, mix(C.selfish, C.paper, .48));
  c.save();
  c.clip(p);
  fill(c, "M717 214Q755 214 788 242Q750 225 771 249L774 261L742 252Z", wash(coal, .43));
  line(c, shape("M758 236Q770 251 800 239Q811 228 817 235",
    "M758 236Q785 249 796 265Q800 268 802 274"), wash(lilac, .73), 2.4);
  line(c, shape("M793 239Q810 215 820 229M821 232L822 235",
    "M790 253Q803 260 809 271M810 273L811 276"), wash(C.card, .85), 1.47);
  grain(c, p, .38);
  c.restore();
  line(c, p, coal, 1.55);
}

// Follow the shoulder down and the wrist forward. The rear stays seated.
function coat(c: Pen, down: number) {
  const shape = between(down);
  const back = shape(
    "M287 612Q293 591 304 577Q303 544 352 488C414 402 449 302 520 245Q560 240 658 308Q701 374 686 451Q668 538 618 594Q559 663 494 651L364 745L299 710Z",
    "M235 668Q230 576 301 537Q346 528 383 518C482 499 539 475 654 461Q735 448 803 523Q824 547 822 574Q809 623 749 631Q691 657 534 651L363 711L300 710Z");
  const far = shape(
    "M602 500Q627 442 677 462Q664 547 667 577Q667 620 665 657Q694 675 680 691Q658 705 623 692Q609 665 603 605L577 571Z",
    "M681 534Q718 483 779 531Q809 555 842 554Q881 551 914 559Q953 565 946 586Q944 599 898 599Q824 592 769 605L687 587Z");
  const leg = shape(
    "M454 339Q436 422 455 486Q466 502 448 558Q433 604 428 645Q425 708 426 730Q420 749 449 754Q492 754 488 737Q478 696 477 655Q497 586 563 504Q611 495 641 471",
    "M605 498Q622 558 655 613Q676 648 729 635Q820 628 873 618Q916 617 951 617Q974 613 959 594Q952 581 926 579Q847 566 788 568Q774 562 764 531Q724 494 685 505");
  fill(c, far, mix(warm, umber, .41));
  line(c, far, umber, 1.7);
  c.save();
  c.clip(far);
  bloom(c, 791, 562, 117, 24, C.paper, .34, 63);
  line(c, shape("M676 672Q682 674 684 686M660 676Q666 682 663 694", "M923 564Q934 568 935 588M908 563Q920 573 919 593"), wash(umber, .52), 1.4);
  bloom(c, 629, 576, 32, 82, umber, .52, 24);
  bloom(c, 664, 586, 16, 74, warm, .41, 9);
  grain(c, far, .45);
  c.restore();
  fill(c, back, fawn);
  c.save();
  c.clip(back);
  bloom(c, 374, 566, 132, 94, ochre, .34, 42);
  bloom(c, 421, 542, 72, 168, umber, .35, 8);
  bloom(c, 526 + down * 100, 622, 168, 109, umber, .58, 48);
  bloom(c, 420, 419 + down * 117, 60, 123, C.paper, .47, 37);
  bloom(c, 520, 418 + down * 118, 87, 147, C.paper, .44, 48);
  bloom(c, 470, 351 + down * 163, 91, 111, ochre, .18, 85);
  bloom(c, 526 + 120 * down, 316 + down * 190, 70, 78, C.card, .78, 11);
  bloom(c, 630 + 100 * down, 352 + down * 143, 68, 106, umber, .48, 49);
  bloom(c, 569 + down * 151, 444 + down * 89, 87, 58, C.paper, .53, 22);
  bloom(c, 644 + down * 137, 405 + down * 98, 30, 45, C.paper, .44, 39);
  bloom(c, 563 + down * 105, 534 + down * 68, 59, 74, umber, .42, 29);
  fill(c, shape("M688 421Q584 579 501 492L439 653L659 668Z", "M818 581Q736 606 590 575L478 695L800 702Z"), wash(umber, .31));
  line(c, "M286 575Q339 586 373 607Q392 624 412 661", wash(C.card, .48), 17);
  locks(c, 381, 544, 105, 132, 1.22 + down, 24);
  locks(c, 554, 394, 156, 139, .96, 21);
  locks(c, 647, 477, 111, 105, 1.23, 18);
  grain(c, back, .5);
  c.restore();
  line(c, back, wash(umber, .76), 2.2);
  line(c, shape("M309 565Q304 576 322 582Q376 598 404 641", "M331 540Q392 507 420 535Q478 570 490 646"), wash(sienna, .72), 2.1);
  c.save();
  c.clip(leg);
  const limb = shape("M419 455Q498 531 624 463L704 798L380 794Z", "M573 546Q670 539 954 513L1050 760L549 755Z");
  fill(c, limb, mix(sienna, fawn, .59));
  bloom(c, 492 + down * 191, 476 + down * 84, 78, 87, C.paper, .62, 11);
  bloom(c, 464 + down * 206, 541 + down * 44, 24, 86, C.card, .46, 21);
  bloom(c, 544 + down * 197, 544 + down * 29, 48, 79, sienna, .36, 10);
  bloom(c, 487 + down * 212, 458 + down * 108, 62, 58, fawn, .45, 44);
  bloom(c, 865, 579, 92, 35, C.paper, .57, 25);
  bloom(c, 941, 595, 27, 19, C.card, .44, 18);
  line(c, shape("M483 749Q485 733 478 728M463 750Q468 735 461 725M443 749Q447 740 444 731",
    "M947 618Q944 605 955 603M928 617Q937 593 950 591M913 618Q918 597 932 588"), wash(umber, .78), 1.6);
  bloom(c, 518 + down * 331, 661, 138, 70, umber, .44, 22);
  c.translate(down * 260, down * 86);
  locks(c, 505, 506, 113 + down * 91, 123, 1.71 - down * 2, 19);
  c.translate(-down * 260, -down * 86);
  grain(c, leg, .38);
  c.restore();
  line(c, leg, wash(umber, .35 + down * .27), 1.7);
  line(c, shape("M560 505Q587 503 628 477M568 498Q593 495 610 484", "M739 576Q758 565 798 571M749 579Q765 573 801 575"), wash(umber, .43), 1.2);
  line(c, shape("M464 478Q463 524 437 547M485 504Q480 523 462 542", "M663 590Q703 629 762 621M684 591Q717 619 758 616"), wash(sienna, .68), 1.5);
}

function body(c: Pen, down: number, breath: number) {
  c.save();
  c.translate(0, 644);
  c.scale(1, 1 + .005 * breath);
  c.translate(0, -644);
  if (down > 0 && down < 1) coat(c, down);
  else {
    const width = down ? 774 : 493, top = down ? 395 : 210;
    const art = cached(down ? "resting" : "sitting", () => plate(width, 770 - top, p => {
      p.translate(-212, -top);
      coat(p, down);
    }));
    c.drawImage(art, 212, top, width, 770 - top);
  }
  c.restore();
}

export interface Pose {
  down: number;
  listen: number;
  nod: number;
}

// Work in photograph coordinates until the last step. Return the position
// of the lip in the picture so a droplet releases from the moving jaw.
export function lab(c: Pen, t: number, { down, listen, nod }: Pose) {
  c.save();
  c.translate(1201, -14);
  c.scale(-.8, .8);
  const breath = Math.sin(t * 3.9);
  body(c, down, breath);
  const x = 584 + 120 * down, y = 277 + 226 * down - 2.1 * breath;
  const tilt = .015 * breath - .089 * listen + .17 * nod + .19 * down;
  c.translate(x, y);
  c.rotate(tilt);
  c.translate(-584, -277);
  c.drawImage(cached("lab", () => plate(355, 302, p => { p.translate(-490, -65); head(p); })), 490, 65, 355, 302);
  const blink = Math.min((t + .3) % 4.77, (t + 2) % 8.1);
  eye(c, (1 - .09 * ease(down, .55, .43)) * clamp(Math.abs(blink - .12) / .11));
  c.save();
  c.translate(629, 121);
  c.rotate(.08 * listen - tilt * .32);
  c.drawImage(cached("lab-ear", () => plate(144, 153, p => { p.translate(-532, -91); ear(p); })), -97, -30, 144, 153);
  c.restore();
  c.translate(745, 230);
  c.rotate((1 - down) * .064 * Math.sin(t * 7.2) + down * .08 - tilt * .31);
  c.translate(-745, -230);
  tongue(c, down);
  c.restore();
  return [1201 - .8 * (x + 193 * Math.cos(tilt) - 6 * Math.sin(tilt)), -14 + .8 * (y + 193 * Math.sin(tilt) + 6 * Math.cos(tilt))];
}

const sage = mix(C.ok, C.machine, .51);
function heather(c: Pen, near: boolean) {
  const rng = brushRandom(near ? 215 : 189);
  const heather = mix(lilac, C.machine, .38);
  for (let i = 0; i < 33; i++) {
    const x = 320 + rng() * 699, y = 515 + rng() * 85 + Math.max(0, 590 - x) * .34;
    bloom(c, x, y, 55 + 49 * rng(), 35 + rng() * 61, i % 3 ? sage : heather, near ? .19 : .13, 29 + i);
  }
  if (near) {
    for (let i = 0; i < 78; i++) {
      const x = 455 + rng() * 291, y = 486 + rng() * 49;
      line(c, `M${x} ${y}q${rng() * 9 - 6} -12 ${rng() * 25 - 12} ${-11 - 20 * rng()}`, wash(sage, .36), .8 + rng() * 1.24);
    }
  }
  for (let i = 0; i < (near ? 219 : 70); i++) {
    const x = 332 + rng() * 681, y = (near ? 483 : 452) + 73 * rng() - (x - 580) * .11 + Math.max(0, 616 - x) * .084;
    const h = rng() * 38 + 6, slope = rng() * 51 - 22;
    const ink = mix(C.paper, i % 5 ? sage : C.ok, (near ? .52 : .19) + rng() * .22);
    line(c, `M${x} ${y}q${slope * .1} 39 ${slope} 106`, ink, .95 + rng() * 1.52);
    for (let j = 0; j < 16; j++) {
      const s = j % 2 ? -1 : 1, b = x + slope * (h * (j * .0003 + j * j * .000028));
      const v = y + j * h / 16, size = 2 + rng() * 3;
      if (j < 12 && i % 3) fill(c, oval(b + 1.4 * s, v, .56 * size, size, .54 * s), mix(C.paper, heather, (near ? .39 : .13) + rng() * .48));
      else line(c, `M${b} ${v}l${s * size} ${-2 * size}`, ink, 1.35);
    }
  }
}

export function hillside(c: Pen, near: boolean) {
  c.drawImage(cached(near ? "flowers" : "hills", () => plate(960, 540, p => {
    if (!near) {
      bloom(p, 872, 189, 281, 210, C.energy, .085, 9);
      bloom(p, 813, 241, 259, 194, sage, .11, 14);
      bloom(p, 649, 133, 157, 120, C.membrane, .075, 23);
      bloom(p, 923, 393, 374, 103, sage, .14, 45);
      const hills = new Path2D("M621 344Q670 288 752 277T895 230Q927 216 970 212V548H586Z");
      p.save();
      p.clip(hills);
      bloom(p, 866, 235, 122, 91, C.machine, .12, 53);
      bloom(p, 946, 289, 158, 76, sage, .13, 21);
      p.restore();
      bloom(p, 815, 477, 346, 83, lilac, .09, 5);
      bloom(p, 612, 496, 217, 36, sage, .23, 77);
      bloom(p, 482, 486, 64, 19, C.ok, .13, 32);
    }
    heather(p, near);
    grain(p, oval(848, 482, 363, 132), .18);
  })), 0, 0, 960, 540);
}

// Let one night pass in the distant hills, well clear of the moving drops.
export function evening(c: Pen, day: number, night: number, dawn: number) {
  if (day <= 0) return;
  faded(c, night, () => {
    c.drawImage(cached("dusk", () => plate(357, 362, p => {
      const sky = mix(C.machine, C.membrane, .43);
      bloom(p, 282, 91, 216, 154, sky, .3, 41);
      bloom(p, 277, 78, 173, 148, C.machine, .22, 14);
      bloom(p, 279, 226, 166, 32, C.proton, .18, 13);
    })), 603, 0, 357, 362);
  });
  faded(c, ease(night, .56, .44), () => {
    c.translate(864, 94 + 106 * (1 - night));
    const moon = "M2 -25A25 25 0 1 0 25 7Q-9 13 2 -25";
    fill(c, moon, C.paper);
    line(c, moon, C.machine, 1.2);
  });
  faded(c, day * (1 - ease(night, .05, .51)), () => {
    const x = 848 + 47 * (night - dawn * .34), y = 105 + 161 * night + dawn * 21;
    dot(c, x, y, 31, mix(C.paper, C.energy, .65));
    line(c, oval(x, y, 31), wash(sienna, .67), 1.34);
    grain(c, oval(x, y, 31), .41);
    line(c, `M${x - 60} ${y + 23}l92 -4m-63 10h70`, wash(C.paper, .79), 4);
  });
}
