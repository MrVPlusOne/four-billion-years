// Alex Wild, Solenopsis invicta (Wikimedia Commons, Solenopsis_invicta1.jpg,
// CC0). Follow the nearer foreleg at 1400 × 993, from the coxa under the
// mandibles down to the spur. The foot below the photograph stays planted.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, H, W, cached, clamp, ease, faded, ground, lerp, mix, wash } from "../kit";

const sepia = mix(C.selfish, C.ink, .62), umber = mix(C.proton, C.ink, .39);
const copper = mix(C.selfish, C.proton, .72), amber = mix(C.energy, C.proton, .32);
const light = mix(C.energy, C.paper, .68);

function chitin(c: Pen, d: string, x: number, y: number, w: number, h: number, seed: number) {
  const p = new Path2D(d);
  c.save();
  c.clip(p);
  fill(c, p, umber);
  bloom(c, x, y, w, h, copper, .76, seed);
  bloom(c, x - w * .37, y - h * .45, w * .84, h * .49, amber, .58, seed + 1);
  bloom(c, x + w * .57, y + h * .44, w * .61, h, sepia, .76, seed + 2);
  line(c, p, wash(C.ink, .31), 14);
  grain(c, p, .64);
  c.restore();
  line(c, p, sepia, 2.6);
}

function face(c: Pen) {
  c.translate(-90, -222);
  chitin(c, "M100 911Q203 801 399 877L544 688Q420 487 298 615Q257 597 180 424L-12 497V1160H552L590 1040Z", 210, 677, 286, 180, 5);
  chitin(c, "M212 480Q222 341 359 307L586 469L590 691Q498 713 480 875Q412 951 331 766Q307 727 329 675Q194 550 212 480", 383, 626, 145, 284, 13);
  chitin(c, "M462 842Q454 721 542 664L605 678Q706 790 719 868L619 805L570 826L509 894Z", 613, 736, 109, 172, 18);
  chitin(c, "M529 742Q581 723 593 799L727 885Q769 943 707 940L564 881Q503 800 529 742", 580, 830, 122, 65, 27);
  fill(c, "M561 806Q639 876 729 891L709 920Q593 881 561 806", wash(light, .39));
  line(c, "M531 815Q577 856 617 859M525 758Q563 773 551 832M675 889L709 924", wash(sepia, .69), 3.5);
  chitin(c, "M710 919Q720 881 753 926L925 1058L905 1095Z", 814, 957, 110, 40, 21);
  chitin(c, "M380 619Q462 514 551 506Q626 542 669 646L650 686L590 742Q402 682 380 619", 520, 681, 142, 94, 47);
  chitin(c, "M648 633Q675 624 702 628L800 608C901 554 1017 550 1081 591Q1112 618 1070 643L1029 627L879 673Q813 684 711 675Q668 692 648 673Z", 886, 628, 204, 60, 38);
  fill(c, "M727 675Q875 655 994 619Q1022 612 1030 625L879 673Q827 685 727 675", wash(light, .51));
  line(c, "M826 607Q973 536 1074 591M444 685Q502 715 565 719", light, 3);
  for (let i = 0; i < 18; i++) {
    const x = 760 + 18 * i;
    const y = 674 - Math.max(0, x - 855) * .29;
    line(c, `M${x} ${y - 6}q8 12 24 ${12 + 7 * Math.sin(i * 4)}`, wash(sepia, .68), 1.35);
  }

  // Lower rim of the head and the two overlapping, toothed jaws.
  chitin(c, "M267 345Q257 181 432 111C645 35 862 258 863 360L798 498L726 561L489 546Q286 516 267 345", 517, 386, 248, 195, 74);
  fill(c, "M609 532Q674 419 845 397L858 512L667 579Z", sepia);
  fill(c, "M391 354Q439 231 550 278Q720 297 755 382L663 471Q635 606 457 492Z", wash(sepia, .64));
  line(c, "M271 304Q245 454 433 507M320 456Q336 487 383 497", wash(light, .65), 3.5);
  const eye = oval(450, 453, 32, 48, -.63);
  fill(c, eye, C.ink);
  c.save(); c.clip(eye);
  for (let j = 0; j < 14; j++) for (let i = 0; i < 13; i++) {
    dot(c, 407 + 7 * i + j % 2 * 3.5, 405 + 7 * j, 2.8, wash(C.water, .47 - .022 * j - .01 * i));
  }
  c.restore();
  line(c, eye, sepia, 3);
  chitin(c, "M833 340Q885 355 884 425Q907 509 844 580L804 550L824 517L818 480L845 412Z", 864, 413, 32, 118, 7);
  chitin(c, "M541 553Q658 555 672 500L700 526L742 504L756 523L815 494Q874 522 858 580Q833 621 748 601Q596 591 541 553", 714, 554, 139, 44, 92);
  for (let i = 0; i < 8; i++) {
    const y = 533 + i * 6;
    line(c, `M${660 - i * 8} ${y}Q800 ${y + 43} 847 ${y - 5}`, wash(light, .42), 1.4);
  }
  const random = brushRandom(6);
  for (let i = 0; i < 100; i++) {
    const x = 289 + random() * 478, y = 330 + random() * 174;
    if (x < 504 && x > 402 && y > 403) continue;
    dot(c, x, y, 1.72, sepia);
    line(c, `M${x} ${y}q${(x - 550) / 12} -10 ${(x - 550) / 9} ${-9 - random() * 25}`, wash(light, .6), 1.2);
  }
  fill(c, "M464 529Q564 503 655 426L597 497L553 516Q529 531 464 529", wash(light, .3));
  dot(c, 702, 393, 28, sepia);
  line(c, "M682 412Q749 411 713 365", wash(light, .45), 4);
}

function antenna(c: Pen) {
  c.translate(-408, -327);
  chitin(c, "M713 378Q632 379 464 548Q418 598 443 631L472 648L463 620Q444 607 489 578Q652 401 716 404Q748 393 713 378", 555, 516, 110, 104, 82);
  const r = brushRandom(923);
  for (let i = 0; i < 9; i++) {
    c.save();
    c.translate(451 + 28 * i, 630 + 10 * i + .52 * i * i);
    c.rotate(.31 + .033 * i);
    chitin(c, "M0 -6Q32 -14 38 -5L35 8Q22 12 0 6Z", 22, -2, 20, 8, 37 + i);
    line(c, "M5 -3Q22 -9 28 -5", wash(light, .72), 2.1);
    for (let j = 0; j < 5; j++) {
      const s = j % 2 ? -1 : 1;
      line(c, `M${5 + r() * 23} ${5 * s}l${8 + r() * 14} ${s * (7 + 11 * r())}`, wash(sepia, .78), 1.04);
    }
    c.restore();
  }
  chitin(c, "M697 761Q679 734 718 739Q801 786 855 906C876 960 846 971 818 940Z", 768, 809, 72, 100, 16);
  line(c, "M466 577Q609 419 706 391M702 750Q770 788 801 850", wash(light, .69), 3.4);
  for (let i = 0; i < 59; i++) {
    const u = r(), x = 713 + 119 * u, y = 758 + 154 * u;
    const s = i % 2 ? -1 : 1;
    line(c, `M${x} ${y}l${10 + s * r() * 21} ${18 - s * r() * 16}`, wash(i % 3 ? sepia : amber, .67), 1.2);
  }
}

const seam = "M1063 785L1084 808L1088 773L1108 799L1127 775";
function shin(c: Pen) {
  c.translate(-996, -580);
  chitin(c, "M1068 615Q1086 592 1100 622C1124 671 1137 842 1130 944Q1119 986 1085 950L1075 927L1057 924Q1068 876 1061 831Q1058 766 1079 661Z", 1083, 823, 41, 190, 99);
  fill(c, "M1097 623Q1137 793 1117 936Q1130 718 1097 623", wash(light, .54));
  fill(c, "M1074 735Q1058 843 1075 894Q1071 796 1088 685Z", wash(light, .54));
  line(c, "M1089 622Q1119 813 1100 924M1081 693Q1061 811 1070 868", wash(sepia, .69), 2.4);
  fill(c, "M1060 911Q1016 939 1022 1016Q1033 949 1074 940L1078 922Z", amber);
  line(c, "M1022 1016Q1033 949 1074 940L1078 922", sepia, 1.8);
  const r = brushRandom(41);
  for (let i = 0; i < 72; i++) {
    const y = 661 + 246 * r(), s = i % 2 ? 1 : -1;
    const x = 1094 + s * (9 + 14 * Math.sin((y - 648) / 140)) * (.68 + .29 * r());
    line(c, `M${x} ${y}q${s * 5} 7 ${s * (8 + r() * 21)} ${11 + r() * 17}`, wash(i % 3 ? sepia : light, .69), 1.38);
  }
}

export function buckle(c: Pen, t: number, start: number, crack: number) {
  c.drawImage(cached("haze", () => plate(W, H, p => {
    p.drawImage(ground("earth"), 0, 0, W, H);
    bloom(p, 763, 355, 362, 196, C.energy, .38, 23);
    bloom(p, 782, 331, 179, 244, C.paper, .68, 73);
    bloom(p, 220, 532, 676, 91, sepia, .21, 38);
    bloom(p, 867, -40, 422, 184, C.membrane, .21, 49);
  })), 0, 0, W, H);
  const near = ease(t, start, crack - start), age = t - crack;
  const split = ease(age, 0, .26), drop = ease(age, .07, .38);
  const s = lerp(.84, 1.05, near);
  c.save(); c.translate(480, 270); c.rotate(-.16); c.scale(s, s);
  c.translate(-lerp(800, 826, near), -lerp(670, 716, near));
  c.drawImage(cached("tarsus", () => plate(100, 214, p => {
    p.translate(-1060, -930);
    chitin(p, "M1086 945L1123 943L1127 1049L1148 1130H1121L1091 1054Z", 1109, 1024, 25, 110, 23);
  })), 1060, 930, 100, 214);
  const tibia = cached("shin", () => plate(208, 450, shin));
  c.save();
  c.translate(0, drop * 79);
  c.drawImage(cached("foreleg", () => plate(1050, 893, face)), 90, 222, 1050, 893);
  c.translate(700, 390);
  c.rotate(.055 * Math.sin(t * 3.6) - drop * .24);
  c.drawImage(cached("feeler", () => plate(474, 650, antenna)), -292, -63, 474, 650);
  c.restore();
  if (!split) {
    c.drawImage(tibia, 996, 580, 208, 450);
    c.restore();
    return;
  }
  for (const upper of [true, false]) {
    c.save();
    const x = upper ? 1086 : 1102, y = upper ? 622 : 947;
    c.translate(x, y + (upper ? drop * 79 : 0));
    c.rotate((upper ? -.32 : -.71) * split);
    c.translate(-x, -y);
    c.clip(new Path2D(seam + (upper ? "L1205 761V580H989V780Z" : "L1205 761V1150H989V780Z")));
    c.drawImage(tibia, 996, 580, 208, 450);
    line(c, seam, light, 7 * split);
    c.restore();
  }
  const u = clamp(age / .82);
  faded(c, split * (1 - u * u), () => {
    const random = brushRandom(463);
    for (let i = 0; i < 25; i++) {
      const v = 1.1 - (random() - .5) * 3.5, r = 22 + 145 * u * random();
      const x = 1093 + Math.cos(v) * r * (i % 2 ? 1 : -1), y = 784 - Math.sin(v) * r + u * u * 234;
      const w = random() ** 3 * 15 + 2;
      fill(c, `M${x} ${y}l${w} -6l${-.66 * w} ${w + 6}Z`, i % 2 ? umber : copper);
    }
  });
  c.restore();
}
