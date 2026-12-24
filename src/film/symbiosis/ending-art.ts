// The sea between two profiles. The sun's reflection is broken by the swell.
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, H, W, cached, ground, mix, wash } from "../kit";

const { sin, cos } = Math;
const indigo = mix(C.membrane, C.ink, .59), slate = mix(C.machine, C.ink, .56);
const amber = mix(C.proton, C.energy, .53), apricot = mix(amber, C.paper, .58);
const horizon = 410;

function sky(c: Pen) {
  c.drawImage(ground(), 0, 0, W, H);
  const random = brushRandom(827);
  for (let i = 0; i < 12; i++) {
    const x = i * 96;
    bloom(c, x, 5 + 90 * sin(i), 235, 100 + 97 * random(), C.membrane, .13, i + 5);
    bloom(c, x, horizon, 226, 68 + 119 * random(), i % 3 ? amber : C.selfish, .18, i + 17);
  }
  bloom(c, 459, 354, 191, 136, C.energy, .32, 9);
  bloom(c, 482, 369, 120, 110, C.proton, .27, 3);
  fill(c, oval(480, 334, 39), mix(C.card, C.energy, .11));
  for (let i = 0; i < 72; i++) {
    const x = W * random(), y = 130 + random() * 250;
    bloom(c, x, y + 5 * sin(x), 22 + random() * 143, 1 + random() ** 4 * 13, i % 5 ? C.paper : C.proton, .17, i + 1);
  }
  // The headlands thin to a hairline at the horizon.
  for (let i = 0; i < 3; i++) {
    const path = new Path2D();
    path.moveTo(-5, horizon);
    for (let x = -4; x <= W + 5; x += 4) {
      const h = 48 * Math.abs(x - 480) / 480 + 11 * sin(.037 * x + i) + 2 * sin(x / 9) - 12 * i;
      path.lineTo(x, horizon - Math.max(0, h + 4 * random()));
    }
    path.lineTo(W + 5, horizon);
    fill(c, path, wash(i ? indigo : slate, .21 + i * .08));
  }
  const sea = new Path2D(`M0 ${horizon}H960V540H0Z`);
  c.save(); c.clip(sea);
  fill(c, sea, mix(C.membrane, C.paper, .56));
  bloom(c, 460, 390, 458, 67, apricot, .97, 53);
  bloom(c, 480, 390, 91, 153, C.energy, .52, 37);
  for (let i = 0; i < 11; i++) bloom(c, i * 104, 538, 195, 57 + 48 * random(), indigo, .28, i + 3);
  c.restore();
  line(c, "M0 410H960", wash(slate, .66), 1.3);
  grain(c, new Path2D("M0 0H960V540H0Z"), .24);
}

export function shore(c: Pen, t: number) {
  c.drawImage(cached("horizon", () => plate(W, H, sky)), 0, 0, W, H);
  const random = brushRandom(406);
  for (let i = 0; i < 312; i++) {
    const u = random() ** 1.4, reflection = i % 3 === 0;
    const x = reflection ? 480 + (random() - .5) * (90 + u * 80) : random() * 1000 - 20;
    const phase = 7 * random() + t * .98 + x / 28;
    const y = horizon + 4 + 133 * u + 3 * sin(phase) * u;
    const w = (4 + u * 21) * (.7 + random() + .46 * cos(phase));
    const ink = reflection ? C.paper : i % 2 ? indigo : C.water;
    line(c, `M${x - w} ${y}q${w} ${u * 4 * sin(phase + 2)} ${2 * w} 0`, wash(ink, reflection ? .86 : .29), .6 + 2.6 * u);
  }
}

// Traced at 1200 × 1696 from PxHere 750431 (CC0), the woman at
// the kitchen window. The light on the cheek ends where her hair falls.
function woman(c: Pen) {
  c.translate(-10, 7);
  c.scale(.395, .395);
  const face = new Path2D(`M-50 1014C28 699 49 436 150 239C238 38 418 29 618 43
    Q692 -14 770 68Q822 166 787 236
    C827 297 861 405 858 449C855 471 844 505 854 535
    Q865 570 926 636C954 669 942 692 896 714Q883 723 899 744
    Q915 755 905 781Q900 791 885 794Q906 804 894 832
    C852 866 890 877 880 928Q862 971 839 962
    C870 1077 790 1227 862 1350L900 1410H-50Z`);
  fill(c, face, C.ink);
  c.save(); c.clip(face);
  bloom(c, 142, 303, 511, 656, C.membrane, .37, 17);
  bloom(c, 400, 1052, 391, 561, C.machine, .49, 31);
  const cheek = "M714 184C596 380 818 739 699 930Q845 974 903 1032L990 331Q794 212 714 184Z";
  fill(c, cheek, mix(slate, amber, .14));
  bloom(c, 888, 503, 207, 266, apricot, .14, 43);
  bloom(c, 808, 917, 214, 120, amber, .16, 52);
  fill(c, "M698 924Q821 989 882 921Q859 1091 827 1221L796 1134Q755 1086 701 1088Z", wash(C.ink, .49));
  const random = brushRandom(778);
  for (let i = 0; i < 94; i++) {
    const x = 150 + 524 * random(), y = 56 + 277 * random();
    line(c, `M${x} ${y}c-102 272 -387 691 -230 1175`, wash(i % 3 ? C.ink : C.water, .02 + .10 * random()), 1 + 4 * random());
  }
  for (let i = 0; i < 15; i++) {
    const end = 888 + random() * 264;
    line(c, `M${711 - 6 * i} 182C${543 - i * 4} 446 ${823 - i * 7} 753 ${713 - i * 7} ${end}`, wash(C.ink, .39), 3);
  }
  line(c, "M600 92C320 203 271 816 102 1011M560 227C355 516 257 1221 347 1312M598 158C388 523 354 1119 436 1214", wash(C.paper, .1), 6);
  for (let i = 0; i < 27; i++) {
    const x = 722 + i * 4;
    line(c, `M${x} 955q${18 - 45 * random()} 247 ${random() * 89} 449`, wash(i % 3 ? C.ink : C.water, i % 3 ? .35 : .14), 4);
  }
  grain(c, face, .26);
  line(c, face, wash(apricot, .68), 18);
  c.restore();
  line(c, face, C.ink, 5);
  line(c, "M752 70Q829 132 787 224M719 154Q649 198 664 364M846 933C905 1011 770 1268 878 1313M829 948Q870 1103 804 1284M78 403Q108 246 204 151", wash(slate, .63), 2.8);
}

// Sinhalese Man, c. 1880s, Cleveland Museum of Art 2018.221 (CC0).
// Trace of the 605 × 900 print, leaving the comb out of the hair.
function man(c: Pen) {
  c.translate(505, -141);
  c.scale(.884, .884);
  const face = new Path2D(`M-10 911Q-3 809 38 763L169 659Q139 662 115 644L104 641
    L97 625L92 629Q85 617 88 606L82 593L88 578Q75 562 94 558L91 550
    Q100 545 101 538L105 534L110 514Q99 505 102 496Q99 487 95 490
    Q100 475 111 466L119 453Q104 443 112 430C124 412 144 391 141 381
    Q137 373 132 370Q116 361 121 347L138 299Q144 276 174 241
    C211 210 260 191 303 196C378 202 416 228 446 279
    Q471 326 461 383Q479 412 458 448L433 460Q438 473 422 485
    Q420 510 400 520Q386 547 400 570L413 623Q493 734 546 918Z`);
  fill(c, face, indigo);
  c.save(); c.clip(face);
  bloom(c, 125, 361, 182, 137, apricot, .16, 6);
  fill(c, "M147 280Q225 232 269 270C322 311 263 355 351 402Q386 432 383 540L460 482L486 166H160Z", wash(C.ink, .56));
  fill(c, "M69 517Q123 434 159 454Q193 491 307 423Q341 555 285 598L246 616L214 670H80Z", wash(C.ink, .79));
  bloom(c, 209, 608, 172, 103, C.machine, .21, 9);
  fill(c, "M19 801L168 666L229 639L390 573L292 715L-1 904Z", wash(C.water, .19));
  fill(c, "M0 904L242 684Q342 591 402 567L451 712L285 936Z", wash(C.ink, .52));
  line(c, "M418 619L290 740L223 720L250 771L91 906", wash(C.water, .24), 2);
  const random = brushRandom(237);
  for (let i = 0; i < 80; i++) {
    const x = 80 + 164 * random(), y = 481 + 113 * random();
    line(c, `M${x} ${y}q-10 22 3 28t3 29`, wash(C.ink, .57), 1.2);
  }
  for (let i = 0; i < 32; i++) {
    const x = 235 + 87 * random(), y = 217 + random() * 130;
    line(c, `M${x} ${y}q82 -14 121 60`, wash(C.water, .03 + random() * .063), .9);
  }
  grain(c, face, .18);
  line(c, face, wash(apricot, .48), 8);
  c.restore();
  line(c, face, C.ink, 2);
  line(c, "M142 282Q162 217 285 195M399 228Q469 268 467 355M406 515Q383 531 396 558M98 552Q74 572 90 594Q76 636 120 648M118 463Q109 466 91 488M142 382Q134 386 127 383", wash(C.ink, .64), 1.1);
}

/** Left profile, nostril at (343, 280). */
export function viewer(c: Pen) {
  c.drawImage(cached("viewer", () => plate(384, H, woman)), 0, 0, 384, H);
  c.drawImage(cached("shoulder", () => plate(255, 164, p => {
    const arm = new Path2D("M46 176C27 116 9 47 54 22C98-4 144 18 169 56Q197 93 255 176Z");
    fill(p, arm, mix(slate, amber, .24));
    p.save(); p.clip(arm);
    bloom(p, 191, 57, 106, 92, apricot, .37, 52);
    bloom(p, 62, 158, 97, 107, C.ink, .55, 35);
    line(p, arm, wash(apricot, .62), 10);
    for (let i = 0; i < 11; i++)
      line(p, `M${67 + 4 * i} 92q22 49 61 82`, wash(C.ink, .26), 1);
    const sleeve = "M16 123Q45 54 174 49L148-14H0Z";
    fill(p, sleeve, indigo);
    line(p, sleeve, C.ink, 3);
    line(p, "M14 111Q43 46 172 41M123 13Q77 16 52 41", wash(C.water, .45), 2);
    grain(p, arm, .36);
    p.restore();
    line(p, arm, C.ink, 2);
  })), 155, 376, 255, 164);
}

export function partner(c: Pen) {
  c.drawImage(cached("partner", () => plate(400, H, p => {
    p.translate(-560, 0);
    man(p);
  })), 560, 0, 400, H);
}
