// Snow beyond the window. The mother and baby are in the warm room.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, cached, ease, faded, ground, mix, wash } from "../kit";

const night = mix(C.ink, C.membrane, .2), cold = mix(C.machine, C.membrane, .46);
const lamp = mix(C.energy, C.paper, .55), rust = mix(C.proton, C.ink, .51);
const slate = mix(C.machine, C.ink, .6);

function paint(c: Pen, d: string, base: string, detail: () => void, tooth = .48) {
  const shape = new Path2D(d);
  fill(c, shape, base);
  c.save(); c.clip(shape);
  detail();
  grain(c, shape, tooth);
  c.restore();
}

// Profiles, folds and the hand supporting the child traced from the CC0
// photograph at https://pxhere.com/en/photo/611464 (at 1050 × 864).
function family(c: Pen) {
  c.translate(348, -30);
  c.scale(.574, .574);
  const back = mix(night, C.proton, .21), rim = mix(lamp, C.proton, .57);
  const shirt = "M326 865Q205 802 230 667Q211 663 201 635L222 594Q221 566 254 548L272 499L298 426Q310 397 405 447L400 529Q410 547 408 589Q423 586 443 605Q523 617 591 606Q614 593 660 596L825 585L878 624L875 652Q928 655 921 730Q954 783 936 865Z";
  paint(c, shirt, night, () => {
    bloom(c, 431, 726, 235, 144, cold, .34, 9);
    bloom(c, 932, 659, 226, 216, C.ink, .66, 38);
    fill(c, "M224 649L267 551Q358 467 402 562Q369 497 293 596L234 667ZM232 679Q421 520 405 658Q380 571 269 724Z", wash(cold, .42));
    fill(c, "M376 633L442 604Q512 707 453 819Q448 698 424 663L410 730Z", night);
    line(c, "M232 686Q260 649 327 618Q393 583 399 634M268 552Q350 486 392 549M451 654Q544 631 583 655Q725 611 777 670L872 648", wash(lamp, .37), 3);
    line(c, "M689 635Q812 641 795 737L756 866M696 642Q800 654 787 738L749 866", wash(cold, .56), 2);
  });
  const head = `M650 632L645 601Q626 571 608 551Q594 524 623 513L637 507Q639 499 642 487
    Q645 481 659 488L677 491Q686 485 677 481Q656 474 657 469Q665 450 657 444
    Q627 431 658 414Q678 399 714 390L718 387Q721 363 740 357Q770 307 826 299
    C916 276 1042 350 1019 477Q1009 550 952 594L906 632Q855 594 743 620Z`;
  paint(c, head, back, () => {
    bloom(c, 899, 538, 216, 177, C.ink, .87, 71);
    bloom(c, 750, 373, 92, 111, C.proton, .18, 46);
    bloom(c, 700, 474, 163, 97, night, .54, 971);
    fill(c, "M791 541Q800 477 865 472Q900 474 887 510Q864 551 809 558Q791 567 791 541Z", wash(rim, .12));
    line(c, "M808 528Q829 516 833 497Q858 464 878 492Q888 510 853 535", wash(night, .69), 7);
    line(c, "M781 418Q749 425 729 408M776 411Q757 417 751 411M658 431Q668 430 671 437", wash(night, .81), 4);
  });
  line(c, "M605 529Q607 515 636 507L642 488Q647 483 660 489M646 424Q674 400 713 391M728 366Q780 310 821 302", rim, 3);
  paint(c, `M798 298Q834 262 884 288Q953 312 1000 376Q1057 467 977 565Q934 599 918 620Q905 640 886 636
    Q882 600 782 598Q855 568 885 518Q910 478 859 471L817 494L795 475
    Q843 367 861 355Q886 313 798 298`, slate, () => {
    bloom(c, 873, 325, 170, 100, C.paper, .64, 14);
    bloom(c, 985, 517, 168, 148, night, .76, 43);
    const random = brushRandom(962);
    for (let i = 0; i < 670; i++) {
      const x = 794 + random() * 242, y = 275 + random() * 352;
      const dx = (467 - y) * .22 + 11 * random();
      line(c, `M${x} ${y}q${dx * .69 + 6} 6 ${dx} ${14 + random() * 32}`, wash(i % 3 ? C.water : night, random() * .27), .8);
    }
  });
  const suit = `M16 348Q22 324 49 286L111 250L181 195L205 184Q249 140 306 142L398 146
    Q424 134 463 141Q531 131 573 166L604 161Q619 167 635 199Q656 250 605 350L581 364
    L579 411Q569 436 514 421L495 357L336 357Q272 384 185 387Q174 413 150 414
    Q118 456 91 438L88 388Q54 436 31 399Z`;
  fill(c, "M563 361L595 365Q600 362 605 366Q617 368 649 377Q658 382 655 389Q663 391 656 398Q666 405 655 410L637 410L647 421Q650 425 645 427L629 417Q605 417 575 401Z", back);
  paint(c, "M624 201Q656 195 681 176Q780 163 789 250Q795 303 743 353Q718 372 681 360Q666 386 646 365Q629 374 610 351L588 347L595 409L580 417Q586 431 578 435Q583 445 577 451Q555 476 556 456L534 422Z", back, () => {
    bloom(c, 757, 207, 105, 92, rust, .65, 4);
    line(c, "M639 245Q650 220 682 223Q718 232 688 254M685 343L692 325L697 340", wash(night, .88), 5);
    fill(c, "M577 299L668 289Q683 337 659 378L568 370Z", wash(night, .63));
  });
  paint(c, suit, slate, () => {
    bloom(c, 298, 157, 230, 91, cold, .71, 7);
    bloom(c, 532, 183, 186, 91, lamp, .25, 21);
    fill(c, "M65 460L87 312Q132 378 312 322L382 248Q409 327 481 310L501 323L551 428Z", wash(night, .71));
    line(c, "M91 313Q219 269 299 250Q405 131 539 171M582 360Q536 318 558 259M135 374Q287 356 354 310", wash(C.water, .38), 4);
  });
  line(c, "M17 345L49 288L115 249Q153 212 207 183Q264 126 398 146Q510 126 577 166L602 161M647 196Q727 141 771 215", lamp, 4);
  // The four fingers follow the plane of the baby's back.
  paint(c, `M305 419L343 344Q385 283 384 230Q384 201 399 177Q420 153 429 183L412 260
    L438 171Q447 142 469 168L461 253L475 167Q498 154 505 184L493 267L521 207Q522 166 548 185
    Q566 199 548 241L505 320L495 357Q422 379 405 455Q375 405 305 419Z`, back, () => {
    bloom(c, 413, 341, 109, 89, night, .9, 19);
    fill(c, `M381 256Q384 207 408 167L419 171Q399 208 398 235Q396 259 381 265Z
      M411 264L441 158L462 161Q443 189 439 221Q434 252 419 266Z
      M454 258L478 161L500 169Q481 190 480 218Q472 255 454 258Z
      M493 278L526 184L545 185Q530 211 521 238Q503 274 493 278Z`, wash(lamp, .17));
    line(c, "M365 331Q423 325 460 300M362 324Q404 320 440 304M447 177L459 178M401 190L413 190M482 180L495 183M534 200L543 203", wash(lamp, .17), 2);
    line(c, "M414 251Q410 279 388 290M462 245Q459 268 432 286M492 259Q489 285 462 307", wash(night, .67), 6);
    fill(c, "M333 333Q407 337 465 408L380 472L291 404Z", wash(night, .48));
  });
}

function pane() {
  return cached("pane", () => plate(W, H, c => {
    c.drawImage(ground("water"), 0, 0, W, H);
    bloom(c, 913, 192, 540, 381, lamp, .96, 17);
    bloom(c, 857, 270, 224, 269, C.proton, .27, 35);
    bloom(c, 413, 443, 384, 248, cold, .84, 98);
    bloom(c, 26, 61, 286, 236, C.machine, .48, 68);
    // Bare twigs behind the cold glass, clear of the virus as it arrives.
    const twig = mix(slate, C.water, .36);
    line(c, "M-30 218Q62 128 87 67T174 -22M54 119L67 45L60 -6", twig, 6);
    line(c, "M30 158L38 96L26 54L38 12M69 103L119 69L176 55L222 16L263 9M146 63L174 12L184 -9M66 45L90 17L92 0M95 53L105 7", twig, 2.3);
    line(c, "M37 98L49 62M61 22L41 0M223 16L229 -1M170 55L213 55L228 42M188 44L189 27M159 38L167 0M125 67L139 44", twig, 1);
    line(c, "M26 147L52 114L74 95L92 59M69 99L119 67L173 53", wash(C.card, .86), 2);
    c.save(); family(c); c.restore();
    const frame = "M0 0H24V540H0ZM328 0H351V471H328ZM0 459H960V540H0Z";
    paint(c, frame, night, () => {
      bloom(c, 229, 510, 327, 53, cold, .7, 17);
      line(c, "M333 0V459H0M349 0V459H960M0 470H960M0 495H960", wash(C.water, .62), 2);
    });
    const rng = brushRandom(48);
    for (let i = 0; i < 160; i++) {
      const x = rng() * 330;
      bloom(c, x, 483 - rng() * 19, 10 + rng() * 36, 8 + rng() * 24, C.water, .45, i + 1);
    }
    grain(c, new Path2D("M0 0H960V540H0Z"), .17);
  }));
}

export function winter(c: Pen, t: number, breath: number) {
  c.drawImage(pane(), 0, 0, W, H);
  c.save(); c.beginPath(); c.rect(24, 0, 304, 459); c.clip();
  const rng = brushRandom(31);
  for (let i = 0; i < 160; i++) {
    const r = .8 + rng() ** 3 * 3.6;
    const x = (rng() * 365 + 35 * Math.sin(.52 * t + i) + t * 6) % 365 - 18;
    dot(c, x, (rng() * 558 + (18 + r * 10) * t) % 558 - 9, r, wash(C.card, .74));
  }
  c.restore();
  const fog = cached("breath", () => plate(234, 172, p => {
    for (let i = 0; i < 11; i++) bloom(p, 117, 86, 86 - i * 4, 60 - i * 3, C.water, .081, 854 + i);
    const dew = brushRandom(538);
    for (let i = 0; i < 250; i++) {
      const r = Math.sqrt(dew()), a = dew() * Math.PI * 2;
      dot(p, 117 + 75 * r * Math.cos(a), 86 + 53 * r * Math.sin(a), 1.1 * dew(), wash(C.card, .63));
    }
  }));
  for (const [x, y, d, size] of [[727, 182, 1, .65], [735, 247, -1, 1]]) {
    const k = .5 - .5 * Math.cos((t - breath) * (d > 0 ? 2.8 : 1.75));
    const s = size * (.48 + k * .48);
    faded(c, .12 + .17 * k, () => c.drawImage(fog, x - 157 * s, y + (d * 23 - 86) * s, 234 * s, 172 * s));
  }
}

// Keep the whole bend in view. The cuff rolls along the upper arm,
// while the resting hand, forearm and shoulder stay still.
export function sleeve(c: Pen, up: number) {
  const skin = mix(C.proton, C.paper, .65), shade = mix(rust, skin, .28);
  c.drawImage(cached("resting arm", () => plate(540, 324, q => {
    q.translate(-420, 0);
    paint(q, "M860-9Q854 18 803 25L825 117Q852 196 828 329H969V-9Z", cold, () => {
      bloom(q, 878, 171, 109, 194, night, .95, 6);
      fill(q, "M871 89Q873 168 936 246L889 206L949 300L836 243Z", wash(night, .44));
      line(q, "M861 2Q908 28 960 20M876 9Q915 21 956 14M858 193Q872 226 933 259", wash(C.water, .54), 3);
    });
    const arm = "M742 76C715 114 721 172 716 217C672 199 618 211 566 204L523 190Q500 183 486 193L451 218Q441 227 450 232Q445 243 456 244Q456 255 469 253Q471 262 488 253L518 239Q544 237 565 249C637 267 683 303 755 308Q800 316 814 274C829 227 859 145 843 90Z";
    paint(q, arm, skin, () => {
      bloom(q, 756, 211, 110, 126, C.proton, .31, 22);
      bloom(q, 678, 294, 190, 53, rust, .6, 35);
      bloom(q, 805, 265, 54, 54, rust, .57, 20);
      bloom(q, 741, 163, 34, 107, C.paper, .53, 43);
      bloom(q, 651, 219, 100, 25, lamp, .75, 34);
      fill(q, "M803 66Q858 123 797 238Q773 273 748 277L803 270L830 283L874 127Z", wash(shade, .35));
      fill(q, "M434 243Q478 243 504 222Q527 210 553 231L624 270L475 276Z", wash(shade, .36));
      line(q, "M716 217Q733 221 743 237M718 213Q729 209 742 215M450 232L486 210M456 244L493 220M469 253L501 227M545 239Q552 233 553 221", shade, 2.1);
      line(q, "M580 210Q659 211 688 218M727 187Q724 148 738 122M464 215L485 200", wash(lamp, .78), 4);
    }, .24);
    line(q, arm, shade, 2.2);
    paint(q, "M853 2C771-5 725 21 716 93L854 126Q885 60 853 2Z", cold, () => {
      bloom(q, 766, 56, 75, 53, C.water, .64, 14);
      bloom(q, 855, 82, 63, 94, night, .85, 15);
      line(q, "M843 13Q887 75 842 117M735 56Q754 19 805 16", wash(C.water, .5), 3);
    });
  })), 420, 0, 540, 324);
  c.save();
  c.translate(786, 91);
  c.rotate(.18);
  const low = 61 * (1 - up);
  fill(c, `M-71 -17H70L66 ${low + 9}H-65Z`, cold);
  c.translate(0, low);
  const roll = "M-73-24Q-10-17 70-27Q82-11 75 4L77 21Q54 34-71 23Q-79 14-74-1Z";
  fill(c, roll, mix(cold, C.paper, .38));
  fill(c, "M34-21L70-27Q83-10 75 5L77 21L42 27Q62 7 34-21Z", wash(night, .55));
  line(c, roll, slate, 2.5);
  line(c, "M-74-1Q-9 8 75-2M-66 17Q-22 24 34 19", slate, 2);
  line(c, "M-67-15Q-31-10 22-14M-48 6L-23 8", wash(C.paper, .64), 3);
  c.restore();
}

const oak = mix(C.proton, C.dead, .56), dark = mix(oak, C.ink, .69);
function rail(c: Pen, x: number, y: number, w: number, h: number) {
  const d = `M${x} ${y}h${w}v${h}h-${w}Z`;
  paint(c, d, oak, () => {
    bloom(c, x, y + h, w * .46, h, dark, .59, 49);
    bloom(c, x + w * .9, y + h, w * .5, h, rust, .64, 27);
    const random = brushRandom(697);
    for (let i = 0; i < w * h / 103; i++) {
      const a = x + random() * w, b = y + random() * h;
      line(c, `M${a} ${b}q${w * .11} 2 ${w * .28} 0`, wash(i % 4 ? dark : lamp, random() * .63), .7);
    }
    line(c, `M${x} ${y + h - 4}h${w}`, dark, 5);
    line(c, `M${x} ${y + 2}h${w}`, lamp, 2);
  });
  line(c, d, dark, 2);
}

// The stocked shelf just above the bare one stays in the edge of the frame.
function cabinet() {
  return cached("cabinet", () => plate(W, 356, c => {
    paint(c, "M0 0H960V350H0Z", mix(C.machine, C.dead, .29), () => {
      for (let i = 0; i < 5; i++) {
        const x = 65 + 178 * i;
        bloom(c, x + 90, 234, 152, 137, C.water, .52, 13 + i);
        fill(c, `M${x} 67h177v231h-177Z`, wash(C.paper, .16));
        fill(c, `M${x} 85h177v14h-160v195h-16Z`, wash(slate, .34));
        line(c, `M${x} 62V320`, dark, 5);
      }
      fill(c, "M-10 289H970V346H-10Z", mix(oak, C.paper, .41));
      for (let i = 0; i < 6; i++) {
        const x = 35 + 178 * i;
        fill(c, `M${x} 84l26 1v205l-21 41h-7Z`, dark);
        fill(c, `M${x + 23} 84h11v205l-21 41h-9Z`, oak);
      }
      fill(c, "M210 52H456L149 330H-45ZM510 59H831L523 324H205Z", wash(lamp, .32));
    });
    paint(c, "M0 0H960V67H0Z", oak, () => {
      bloom(c, 337, 33, 570, 73, lamp, .32, 16);
      for (let j = 0; j < 8; j++)
        line(c, `M0 ${7 + j * 8}q360 8 960-2`, wash(dark, .27), 1.4);
    });
    rail(c, -4, 67, 969, 21);
  }));
}

export function shelf(c: Pen, t: number, clear: number, years: number) {
  faded(c, 1 - clear, () => {
    c.drawImage(cabinet(), 0, 0, W, 356);
    // One bottle for each five-year interval on the scale below.
    for (let i = 0; i < 10; i++) {
      const show = ease(years, i / 10, .10);
      faded(c, show, () => {
        c.translate(72 + 178 * Math.floor(i / 2) + 71 * (i % 2), 198 - 24 * (1 - show));
        c.scale(.423, .423);
        vial(c, true);
      });
    }
    const rng = brushRandom(47);
    for (let i = 0; i < 79; i++) {
      dot(c, 36 + rng() * 898 + 8 * Math.sin(t * .75 + i), 115 + 188 * rng() + 6 * Math.cos(t + i), .4 + 1.6 * rng(), wash(C.paper, .8));
    }
  });
  c.drawImage(cached("ledge", () => plate(W, 35, q => rail(q, -2, 2, 964, 28))), 0, 323, W, 35);
}

export function vial(c: Pen, failed = false) {
  c.drawImage(cached(failed ? "failed trial" : "dose", () => plate(188, 296, p => {
    const glass = "M49 41H139V83C140 105 171 98 171 135V267Q170 281 158 283Q92 293 29 283Q17 281 17 265V135C17 103 47 103 49 82Z";
    const blue = mix(C.membrane, C.ink, .53);
    paint(p, glass, mix(C.membrane, C.water, .77), () => {
      fill(p, "M7 131Q83 148 182 131V294H7Z", mix(C.membrane, C.paper, .52));
      bloom(p, 151, 198, 41, 121, cold, .65, 89);
      bloom(p, 58, 105, 32, 71, C.card, .9, 37);
      line(p, "M17 133Q92 122 171 133Q99 148 17 133M25 265Q91 274 163 265", blue, 1.5);
      line(p, glass, wash(blue, .43), 12);
      line(p, "M33 262V134Q33 119 54 110M46 125V245M152 241V262", wash(C.card, .78), 5);
    });
    line(p, glass, blue, 2.5);
    paint(p, "M37 13Q99 5 151 13V65Q107 72 37 65Z", C.machine, () => {
      for (let x = 42; x < 145; x += 5) line(p, `M${x} 27v39`, wash(C.water, .51), 1.5);
      bloom(p, 60, 56, 19, 52, C.water, .82, 71);
    });
    fill(p, "M31 9Q97 0 157 9V31Q90 37 31 31Z", mix(C.ok, C.membrane, .47));
    line(p, "M31 9Q92 18 157 9M37 65Q87 72 151 65M31 31Q90 37 157 31", blue, 2);
    fill(p, "M17 160Q100 169 171 160V239Q95 251 17 239Z", C.paper);
    line(p, "M18 160Q100 169 170 160M18 239Q95 251 170 239", C.ok, 5);
    // A check on the label for the first approval.
    if (failed) line(p, "M56 167L131 233M131 167L56 233", C.selfish, 15);
    else line(p, "M67 201L87 219L125 181", mix(C.ok, C.ink, .22), 11);
  })), 0, 0, 188, 296);
}

function nightfall() {
  return cached("laboratory", () => plate(W, 324, c => {
    c.drawImage(ground("night"), 0, 0, W, H);
    bloom(c, 247, 147, 494, 165, C.membrane, .74, 316);
    bloom(c, 813, 225, 416, 189, C.proton, .57, 139);
    bloom(c, 502, 218, 591, 139, lamp, .57, 76);
    const random = brushRandom(899);
    for (let i = 0; i < 170; i++) dot(c, W * random(), 146 * random(), random() * 1.2, wash(C.paper, random()));
    for (let i = 0; i < 28; i++) {
      const x = 37 * i - 23;
      const y = 192 + 62 * random();
      fill(c, `M${x} ${y}l16 -15v-17h6v14l32 18v152h-54Z`, wash(night, .78));
      for (let j = 0; j < 3; j++) fill(c, `M${x + 6 + 10 * j} ${y + 9}h6v10h-6Z`, wash(lamp, .82 * random()));
    }
    c.save();
    c.translate(45, 0); c.scale(.795, .84);
    fill(c, "M174 320V93H215V56H227V91H267V70H303V92H484V41H499V91H528V51H544V92H726V81H775V397H174Z", night);
    line(c, "M179 80H764M179 91V61H764V92M316 91V24M296 33H337M309 43H324", night, 2);
    for (let i = 0; i < 19; i++) line(c, `M${197 + 31 * i} 61V91`, night, 1.3);
    paint(c, "M146 94H814V397H146Z", slate, () => {
      bloom(c, 177, 174, 215, 191, cold, .64, 478);
      bloom(c, 708, 237, 273, 192, C.ink, .9, 294);
      for (let j = 0; j < 3; j++) {
        const y = j * 72 + 103;
        line(c, `M146 ${y}H814`, night, 9);
        line(c, `M146 ${y - 6}H814`, wash(C.water, .58), 2);
        for (let i = 0; i < 10; i++) {
          const x = 174 + i * 63;
          fill(c, `M${x} ${y + 10}h44v47h-44Z`, night);
          line(c, `M${x - 2} ${y + 58}h48`, cold, 2);
        }
      }
    });
    line(c, "M135 93H825", C.ink, 8);
    line(c, "M135 88H825", C.paper, 1.8);
    line(c, "M146 320H814", night, 9);
    for (let i = 0; i < 8; i++) {
      const x = 174 + i * 78;
      fill(c, `M${x} 339h66v47h-66Z`, night);
      line(c, `M${x} 337h67`, cold, 3);
      line(c, `M${x + 33} 343v44`, slate, 2);
    }
    c.restore();
    fill(c, "M0 316Q82 305 183 317Q307 308 375 319Q702 312 960 308V325H0Z", C.paper);
  }));
}

export function lab(c: Pen, t: number, years: number) {
  c.drawImage(nightfall(), 0, 0, W, 324);
  c.save(); c.translate(45, 0); c.scale(.795, .84);
  for (let i = 0; i < 30; i++) {
    const x = 175 + Math.floor(i / 3) * 63, y = 114 + ((i + Math.floor(i / 3)) % 3) * 72;
    c.save(); c.translate(x, y);
    const k = ease(years, i - 3, 4);
    fill(c, "M0 0H42V44H0Z", mix(mix(night, cold, .27), i % 4 === 0 ? C.paper : lamp, k));
    faded(c, k, () => {
      fill(c, "M0 0H42V9L0 24Z", wash(C.proton, .28));
      c.save();
      if (i % 5 < 2) { c.translate(42, 0); c.scale(-1, 1); }
      if (i % 4 === 0) {
        fill(c, "M2 39V25H6V39M7 39V19H10V39M13 39L10 24L13 23L17 39M31 39V28H39V39Z", night);
      } else if (i % 4 === 1) {
        fill(c, "M26 39L29 32V26H32V32L36 39ZM6 39V27H11V39Z", night);
      } else {
        line(c, "M28 39Q39 28 27 25L25 27M23 21L28 31M22 33H30M23 39H35", night, 2.5);
      }
      c.restore();
      line(c, "M5 7H37", C.card, 2);
    });
    line(c, "M0 13H42M19 0V44M0 40H42", night, 2.3);
    c.restore();
  }
  for (let i = 0; i < 21; i++) {
    const w = (t * .29 + i / 21) % 1;
    const x = 492 + 69 * w + 3 * Math.sin(t * 2 + i);
    dot(c, x, 42 - 58 * w, 4 + 13 * w, wash(C.water, .12 * (1 - w)));
  }
  c.restore();
}
