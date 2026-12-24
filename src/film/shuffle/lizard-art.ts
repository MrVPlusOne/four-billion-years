// New Mexico whiptail. Outline, folded limbs, cheek plates and stripes after
// Bud Lensing's CC0 iNaturalist photo 225249288, turned 35° clockwise.
// Photo 570813796 (truckdriverbob, CC0) gives the length of the trailing whip.
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, clamp, during, mix, wash } from "../kit";

const brown = mix(C.proton, C.ink, .65);
const olive = mix(C.energy, C.ink, .65);
const buff = mix(C.energy, C.paper, .69);
const pearl = mix(C.machine, C.paper, .62);
const slate = mix(C.machine, C.ink, .57);
const tailSkin = mix(olive, C.machine, .31);

function scales(c: Pen, shape: Path2D, x: number, y: number, w: number, h: number, size: number) {
  const random = brushRandom(48), cuts = new Path2D();
  for (let j = 0; j < h / size; j++) {
    for (let i = 0; i < w / size; i++) {
      const u = x + (i + (j % 2) * .5) * size, v = y + (j + .3 * random()) * size;
      cuts.moveTo(u, v);
      cuts.quadraticCurveTo(u + .8 * size, v + size, u + size, v - .28 * size);
    }
  }
  hatch(c, shape, cuts, wash(C.ink, .39));
}

function trunk(c: Pen) {
  c.translate(-385, -30);
  const body = new Path2D("M390 131C430 116 468 115 495 106Q528 95 562 74Q588 63 625 62C657 59 694 49 722 48Q760 38 790 47L829 58Q852 60 861 78L872 95Q890 112 886 125Q884 133 867 130L828 124Q804 124 788 122L755 116L731 130C677 143 641 170 592 176Q548 183 517 171Q470 161 407 181");
  fill(c, body, olive);
  c.save();
  c.clip(body);
  bloom(c, 572, 125, 118, 66, brown, .86, 14);
  bloom(c, 739, 108, 158, 49, C.ink, .73, 20);
  bloom(c, 812, 75, 64, 35, C.machine, .45, 21);
  bloom(c, 467, 152, 71, 42, buff, .57, 22);
  // Sunlit belly and the soft, darker fold where the body meets the sand.
  fill(c, "M396 153Q457 135 500 144C600 168 663 116 711 110Q743 106 769 86Q780 73 807 91L890 117V194H398Z", mix(pearl, olive, .25));
  bloom(c, 586, 170, 141, 11, slate, .54, 25);
  bloom(c, 828, 107, 61, 18, pearl, .66, 27);
  line(c, "M490 167C595 196 644 148 725 129M775 118L875 132", wash(C.ink, .55), 7);
  const stripes = [
    "M449 119C510 111 549 72 621 65Q692 58 770 39",
    "M427 133C491 123 524 104 572 87C629 70 679 67 741 50Q764 44 787 48",
    "M426 142C473 126 503 133 561 110C610 90 677 85 735 64Q772 41 804 61L820 70",
    "M419 152C463 140 498 144 524 138C593 125 673 106 732 84Q750 62 771 68L814 84",
    "M464 154C541 160 613 149 661 127L727 102Q741 96 750 85L770 80L781 72",
  ];
  for (const [i, d] of stripes.entries()) {
    line(c, d, wash(C.ink, .75), 13);
    line(c, d, i < 3 ? buff : mix(buff, pearl, .38), [3, 4.6, 5.9, 5.5, 4.1][i]);
  }
  // Pale flecks break up the lower two dark bands.
  const random = brushRandom(47);
  for (let i = 0; i < 23; i++) {
    const x = 539 + 8.1 * i, y = 144 - .16 * (x - 539) - .00074 * (x - 539) ** 2;
    dot(c, x, y + random() * 4 - 3, 1 + random() * 2, wash(buff, .32 + .38 * random()));
    line(c, `M${x} ${y + 11}l-7 17`, wash(slate, .59), 1.4);
  }
  scales(c, body, 485, 39, 295, 140, 3.85);
  bloom(c, 413, 140, 59, 58, tailSkin, 1.35, 92);
  line(c, "M393 149Q427 138 453 136", wash(buff, .52), 6.5);
  line(c, "M397 165Q422 156 457 153", wash(slate, .45), 7);
  // Rectangular scales on the tail, finer grains on the back.
  for (let i = 0; i < 18; i++) {
    line(c, `M${391 + i * 6.3} 104q27 39 13 81`, wash(C.ink, .58), 1);
  }
  fill(c, "M777 45Q802 63 819 67L855 88L890 119L914 55Z", mix(olive, C.machine, .43));
  bloom(c, 853, 81, 45, 28, buff, .26, 66);
  line(c, "M789 45Q830 61 842 61M804 53L795 62L783 73L797 79L809 67L817 53M820 61L842 73L853 67M837 69L852 86L869 89M844 89L864 97L878 112M798 86L786 96L791 106L806 109L810 119M831 99L827 110L834 125M851 106L848 117L854 131M864 116L861 122", wash(C.ink, .68), 1.2);
  fill(c, "M763 84L776 73Q783 80 775 91L768 93Z", C.ink);
  line(c, "M773 91L781 94L789 101M752 98L746 113M782 76L808 86L828 98L871 112", slate, 3.1);
  line(c, "M785 90Q826 107 853 114L879 122Q884 123 887 118", C.ink, 1.9);
  line(c, "M803 99Q845 119 876 124", buff, 1.8);
  // The whiptail's low brow and round pupil.
  line(c, "M812 76Q820 64 837 75L846 85", C.ink, 3.8);
  line(c, "M814 76Q818 93 838 92", pearl, 3.3);
  dot(c, 828, 82, 9.2, C.ink);
  dot(c, 828, 82, 7.5, mix(C.energy, brown, .34));
  dot(c, 829, 82, 6.1, C.ink);
  dot(c, 831, 79, 1.75, C.card);
  dot(c, 875, 112, 2.2, C.ink);
  grain(c, body, .73);
  c.restore();
  line(c, body, C.ink, 2.1);
}

// The back foot has a very long fourth toe. The far forelimb is hidden by
// the raised neck in this view.
const limbs = [
  {
    x: 514, y: 110, bounds: [278, 38, 270, 121],
    shape: "M533 130L500 125Q480 109 482 94Q445 102 408 92L371 109L355 106L361 96Q386 79 404 70Q441 56 488 59Q531 56 533 86Z",
    dark: "M364 103L408 83Q444 92 467 81L485 71L484 97L497 110L457 118H339Z",
    spots: "M395 86L413 77L443 74L468 78L483 67L508 69M495 104L502 89L513 83L515 70M436 91Q451 83 460 90L482 73M495 71L486 87",
    toes: ["M362 97L344 90L332 92", "M359 98Q343 96 318 102", "M359 102L332 108L306 120", "M361 104Q340 120 304 132L288 135", "M377 98L370 115L356 122"],
  },
  {
    x: 729, y: 114, bounds: [675, 84, 154, 160],
    shape: "M704 138Q698 121 712 115Q725 106 739 118Q744 126 742 144Q751 147 760 176L765 204L749 211Q737 201 731 175L721 140Z",
    dark: "M705 122Q724 115 734 140Q737 191 760 208L747 225L696 150Z",
    spots: "M733 139L741 159L739 171L752 187M748 162L751 184L758 196",
    toes: ["M759 202L768 186L782 183", "M760 204Q774 194 790 195", "M759 207Q784 201 802 212", "M757 207L776 218L785 229", "M752 206L755 221L751 226"],
  },
  {
    x: 518, y: 160, bounds: [427, 127, 192, 235],
    shape: "M501 166Q511 133 536 150C557 157 549 221 529 234Q510 250 478 251L499 265L521 277L511 287Q469 269 455 263C444 255 452 212 478 209L501 206Q499 184 501 166Z",
    dark: "M507 147Q527 164 511 210L478 220Q465 227 466 242L475 245L512 236L543 214L536 242L485 257L525 279L509 298L441 260L469 198Z",
    spots: "M531 154L542 170L534 180L542 193L532 215L522 220M520 163L527 177L521 187L529 204L521 214L493 216L489 224L470 221M462 240L479 232L497 235L510 228",
    toes: ["M514 278L526 267L537 266", "M517 279L541 274L556 278", "M516 282L545 288L564 297",
      "M514 283Q540 304 571 316L587 319", "M509 284Q514 299 527 310L534 313"],
  },
];

function limb(c: Pen, n: number) {
  const { bounds: [x, y], shape, dark, spots, toes } = limbs[n];
  c.translate(-x, -y);
  const leg = new Path2D(shape);
  const hide = mix(olive, pearl, n === 2 ? .56 : .32);
  fill(c, leg, hide);
  c.save();
  c.clip(leg);
  fill(c, dark, wash(slate, .55));
  bloom(c, 518, 190, 35, 52, buff, .41, 12);
  line(c, spots, wash(brown, .62), 6.1);
  c.save();
  c.setLineDash([3, 4, 1.6, 7]);
  line(c, spots, wash(buff, .54), 4.2);
  c.restore();
  scales(c, leg, x, y, 220, 190, 4.5);
  grain(c, leg, .85);
  c.restore();
  line(c, leg, C.ink, 1.85);
  for (const [i, toe] of toes.entries()) {
    line(c, toe, C.ink, 2.35);
    line(c, toe, hide, 1.15);
    c.save();
    c.setLineDash([n === 1 ? 13 : i === 3 ? 65 : 28, 240]);
    line(c, toe, C.ink, 4.25);
    line(c, toe, hide, 2.7);
    c.setLineDash([7, 240]);
    line(c, toe, hide, 4);
    c.restore();
  }
}

function tail(c: Pen, bend: number, lift: number) {
  const y = 273 + bend - lift, tip = 201 - bend;
  const whip = new Path2D(`M390 131C274 159 244 ${y - 19} 128 ${y - 12}S-66 ${tip - 59} -241 ${tip}C-54 ${tip - 34} 9 ${y + 14} 129 ${y + 13}S298 212 407 181`);
  c.save();
  c.translate(6, 6);
  fill(c, whip, wash(brown, .26));
  line(c, whip, wash(brown, .12), 4);
  c.restore();
  fill(c, whip, tailSkin);
  c.save();
  c.clip(whip);
  line(c, `M401 147C275 175 257 ${y - 2} 129 ${y - 4}S-83 ${tip - 52} -241 ${tip}`, wash(buff, .58), 7);
  line(c, `M401 164C287 197 235 ${y + 10} 129 ${y + 6}S-83 ${tip - 41} -241 ${tip}`, wash(slate, .58), 7);
  const bands = new Path2D();
  for (let x = -180; x < 414; x += 6.5) {
    bands.moveTo(x, 110);
    bands.lineTo(x + 28, 327);
  }
  line(c, bands, wash(C.ink, .37), .94);
  c.restore();
  line(c, whip, C.ink, 1.7);
}

/** Place the snout at the origin. Opposite limbs swing together during a dash. */
export function whiptail(c: Pen, t: number, stride = 0, flick = 0, lift = 0, stance = 0) {
  c.save();
  c.translate(-886, -123);
  const phase = stride * 9 * Math.PI;
  const run = clamp(Math.min(stride, 1 - stride) * 7);
  const sweep = Math.sin(phase) * run + stance * (1 - run);
  const foot = (n: number) => {
    const { x, y, bounds: [u, v, w, h] } = limbs[n];
    c.save();
    c.translate(x, y);
    c.rotate(sweep * [.18, .65, -.63][n]);
    c.translate(-x, -y);
    const leg = cached("leg" + n, () => plate(w, h, q => limb(q, n)));
    c.save();
    c.globalAlpha *= .21;
    c.drawImage(leg, u + 5, v + 5, w, h);
    c.restore();
    c.drawImage(leg, u, v, w, h);
    c.restore();
  };
  // Beneath the raised jaws the cast shadow falls farther from the animal.
  c.drawImage(cached("whiptail-shadow", () => plate(590, 196, q => {
    const path = new Path2D("M10 102Q163 74 248 61Q411 34 454 55Q487 63 532 100Q548 118 521 119Q427 109 355 127Q228 171 158 156Q41 144 19 138Z");
    fill(q, path, wash(brown, .22));
    line(q, path, wash(brown, .07), 9);
    bloom(q, 209, 139, 142, 20, brown, .48, 4);
    grain(q, path, .45);
  })), 387, 44, 590, 196);
  foot(0);
  c.save();
  const breath = Math.sin(t * 4.1) * .014;
  c.translate(0, 172);
  c.scale(1, 1 + breath + .034 * sweep);
  c.translate(0, -172);
  tail(c, 18 * sweep + 4 * Math.sin(1.7 * t), lift);
  c.drawImage(cached("whiptail", () => plate(512, 170, trunk)), 385, 30, 512, 170);
  const blink = during(t % 4.6, 2.65, 2.88, .11);
  if (blink) {
    line(c, "M824 82Q828 84 832 83", mix(olive, C.machine, .43), 18 * blink);
    line(c, "M819 81Q828 76 837 82", C.ink, 2 * blink);
  }
  if (flick > 0) {
    const v = 20 + 5 * Math.sin(t * 35);
    line(c, `M885 122q${26 * flick} 2 ${54 * flick} ${v * flick}l${21 * flick} ${-flick}m${-21 * flick} ${flick}l${18 * flick} ${11 * flick}`, brown, 2.6);
  }
  c.restore();
  foot(1);
  foot(2);
  c.restore();
}
