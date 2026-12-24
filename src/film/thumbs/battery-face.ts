// Pose and proportions adapted from two CC0 photographs on StockSnap:
// https://stocksnap.io/photo/architecture-building-PJY3Y7010M
// https://stocksnap.io/photo/flower-white-8I4ATM3V9B
import { bloom, brushRandom, dot, fill, grain, line, type Pen } from "../../sims/illustration";
import { wash } from "../kit";
import { night, soft, view } from "../thumbnail-kit";

const ivory = "#fff2c6", apricot = "#ffcf95", blush = "#db855b", rose = "#aa5037";
const linen = "#edf4ed", sky = "#9cbad0", denim = "#53728f", indigo = "#1a2c44";
const clay = "#9c4942", plum = "#632f39", sepia = "#401f26", ink = "#17131d";
const bronze = "#a16657", coal = "#0c111d", slate = "#314966", rim = "#81d6ef";

function tint(c: Pen, shape: Path2D, x: number, y: number, u: number, v: number, ...colors: string[]) {
  const g = c.createLinearGradient(x, y, u, v);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  c.fillStyle = g;
  c.fill(shape);
}

// The back of the collar sits behind his neck, the points lie over the yoke.
export function figure(c: Pen) {
  const body = new Path2D(`M354 569L362 481L360 462L369 405Q373 395 368 373C374 263 383 217 425 198
    C459 182 522 170 567 149Q598 126 619 118L719 100Q746 121 762 144
    C797 164 881 175 917 199C946 219 952 266 957 309L965 408L962 418L982 567
    ${view.tall ? "L989 666H346Z" : "Z"}`);
  soft(c, view.tall ? 42 : 28, () => {
    if (view.tall) {
      bloom(c, 527, 81, 143, 200, "#f18b68", .37, 8);
      bloom(c, 814, 72, 190, 224, "#40b8e4", .52, 19);
    } else {
      bloom(c, 544, 118, 112, 133, "#f18b68", .37, 8);
      bloom(c, 790, 116, 133, 155, "#40b8e4", .52, 19);
    }
  });
  c.save();
  c.clip(body);
  shirt(c, body);
  const neck = new Path2D("M592 94L727 76Q721 139 749 158L653 225L579 160Z");
  tint(c, neck, 593, 160, 739, 193, clay, sepia, plum, blush, bronze);
  c.save();
  c.clip(neck);
  soft(c, 6, () => {
    line(c, "M615 169Q654 211 730 98", wash(ink, .86), 36);
    line(c, "M722 114Q707 178 676 202", blush, 19);
    line(c, "M614 212L661 220", apricot, 11);
  });
  fill(c, "M717 132Q710 164 663 214Q695 193 717 132", wash(apricot, .39));
  grain(c, neck, .21);
  c.restore();
  collar(c);
  c.restore();
  c.save();
  c.translate(524, 0);
  c.scale(.214, .185);
  face(c);
  hair(c);
  ear(c);
  c.restore();
  return body;
}

function shirt(c: Pen, body: Path2D) {
  tint(c, body, 395, 176, 932, 245, "#658497", "#afc5ce", denim, "#395573", denim);
  soft(c, 10, () => {
    line(c, "M382 335Q385 211 447 197L559 158", ivory, 20);
    line(c, "M767 147L912 192Q952 210 958 360", rim, 31);
    line(c, "M418 197Q460 219 433 367M903 190Q873 222 911 376", indigo, 23);
    line(c, "M549 164L571 226L618 185M687 183L744 225L768 162", night, 29);
    line(c, "M428 266Q397 286 372 431M903 200Q943 272 963 437", sky, 16);
  });
  // Sleeve seams and the long folds below the shoulder.
  fill(c, `M415 207Q459 258 413 360L378 470Q436 293 415 207
    M898 200Q884 282 910 384L962 470Q902 316 898 200
    M389 236L394 345Q407 303 389 236M934 242L924 333Q940 295 934 242
    M373 400Q396 392 411 346L394 414L368 444
    M946 359L958 412L930 393L915 335Z`, wash(indigo, .6));
  fill(c, `M414 228L385 393Q421 307 414 228M921 218L949 389Q954 320 921 218
    M404 390L380 510L377 465L366 493L372 459Z
    M931 397Q953 431 962 477L959 437Z`, wash(sky, .46));
  fill(c, "M441 188Q496 189 547 162L532 183L457 205M778 157Q820 180 882 182L851 195L804 180Z", wash(indigo, .46));
  fill(c, "M442 193L560 151L549 168L482 187L465 201ZM795 164L873 182Q825 177 795 164", wash(linen, .5));
  const seam = "M417 201Q451 220 431 315M908 194Q877 226 898 333";
  line(c, seam, indigo, 4);
  line(c, "M413 202Q447 223 427 315M912 197Q881 229 902 333", wash(sky, .85), 2.4);
  c.setLineDash([2.5, 2]);
  line(c, seam, wash(linen, .74), 1);
  c.setLineDash([]);
  if (view.tall) {
    soft(c, 9, () => {
      line(c, "M400 406Q403 497 383 644M926 398Q905 506 925 652", indigo, 21);
      line(c, "M372 437L363 578M946 417Q929 485 950 638", sky, 15);
    });
    fill(c, `M396 387L370 529L392 483L380 568Q415 453 396 387
      M415 480Q367 553 354 633L393 555L381 652L427 572Z
      M933 378Q943 477 911 564L931 522L955 605L933 469Z
      M898 478L900 541L870 622L896 589L919 657Z`, wash(indigo, .63));
    fill(c, `M387 482L371 527L364 552L381 531ZM394 553L372 614L380 592L382 633Z
      M901 517L884 591L905 551L926 603ZM934 484L952 594L956 541Z`, wash(sky, .53));
  }
  tint(c, body, 0, 200, 0, view.tall ? 713 : 553, wash(indigo, 0), wash(indigo, .38), night);

  // Turn the button bands under the collar and hem both sides of the opening.
  const left = new Path2D(`M618 176L610 205Q465 188 440 241
    C412 338 449 465 475 566${view.tall ? "L501 667H466" : ""}L443 566C414 437 378 306 411 231Q441 155 618 176Z`);
  const right = new Path2D(`M688 179Q897 148 914 244C933 355 908 465 865 565
    ${view.tall ? "L822 667H802" : ""}L839 565C884 439 906 315 887 246Q875 193 691 206Z`);
  tint(c, left, 384, 254, 464, 509, "#abc0c6", denim, "#37556d", indigo);
  tint(c, right, 934, 234, 878, 530, "#7698ae", denim, indigo);
  line(c, left, wash(indigo, .71), 2.6);
  line(c, right, wash(indigo, .75), 2.6);
  soft(c, 6, () => {
    line(c, "M543 188L574 214L606 188M693 180L742 212L763 185", wash(night, .88), 28);
    line(c, "M455 210Q415 212 421 353", wash(apricot, .63), 9);
  });
  line(c, "M608 202Q467 185 437 238C409 335 445 462 472 566" + (view.tall ? "L498 667" : ""), wash(linen, .66), 3);
  line(c, (view.tall ? "M805 667L" : "M") + "842 565C887 439 909 315 890 246Q877 187 691 203", wash(rim, .69), 3);
  c.setLineDash([3, 2]);
  const stitching = (view.tall ? "M472 667L" : "M") +
    "448 562C419 436 383 309 416 233Q446 161 616 181M692 184Q892 155 909 245C928 354 903 463 860 563" +
    (view.tall ? "L816 667" : "");
  line(c, stitching, wash(linen, .7), 1.25);
  c.setLineDash([]);
  const buttons = view.tall
    ? [[417, 267, 904], [415, 342, 906], [425, 417, 896], [441, 492, 877], [459, 567, 852]]
    : [[417, 267, 904], [416, 355, 905], [430, 443, 890], [450, 531, 864]];
  for (const [x, y, hole] of buttons) {
    button(c, x, y);
    line(c, `M${hole} ${y - 7}v14`, wash(sky, .57), 5);
    line(c, `M${hole} ${y - 7}v14`, indigo, 3);
  }
  line(c, body, wash(rim, .72), 4);
  grain(c, body, .28);
}

function button(c: Pen, x: number, y: number) {
  dot(c, x - 1, y + 2, 7.3, indigo);
  dot(c, x, y, 6.5, linen);
  dot(c, x, y, 5, sky);
  dot(c, x - 1.9, y, 1.1, indigo);
  dot(c, x + 1.9, y, 1.1, indigo);
}

function collar(c: Pen) {
  const left = new Path2D("M610 113Q568 130 540 163L567 222Q593 198 619 185Q597 156 610 113Z");
  const right = new Path2D("M723 100Q735 164 678 188L744 220L775 152Q751 115 723 100Z");
  fill(c, "M563 217L604 179L655 225L682 188L742 217L655 239Z", wash(denim, .79));
  fill(c, "M600 171L654 225L681 187L654 237Z", sky);
  tint(c, left, 547, 215, 605, 142, linen, "#f3debf", denim);
  tint(c, right, 727, 226, 762, 115, linen, sky, "#6589ac");
  for (const wing of [left, right]) {
    line(c, wing, wash(indigo, .78), 2);
    grain(c, wing, .22);
  }
  fill(c, "M740 112Q758 156 681 187Q739 154 724 103Z", wash(denim, .57));
  fill(c, "M738 121Q756 153 702 186L713 183Q760 152 738 121", wash(linen, .31));
  line(c, "M543 163L568 218Q592 197 611 187M682 188L743 218L774 151", linen, 2);
  line(c, "M728 106Q758 129 775 151", rim, 3);
  c.setLineDash([2, 1.5]);
  line(c, "M546 162L569 213Q591 194 612 183M688 188L741 214L770 150", wash(denim, .62), .9);
  c.setLineDash([]);
  button(c, 621, 204);
  line(c, "M675 209l7 -10", indigo, 2.7);
}

function face(c: Pen) {
  const oval = new Path2D(`M166 403C119 66 247 -81 504 -88
    C843 -88 1019 104 928 432Q904 533 867 661
    C838 770 816 810 748 864L608 981Q562 1016 514 1010
    C428 1008 416 996 379 954L289 841Q257 800 236 736
    C206 652 171 601 179 530Q185 488 166 443Z`);
  tint(c, oval, 187, 520, 863, 402, "#ffcf91", "#e6a16b", "#be6948", "#643931");
  c.save();
  c.clip(oval);
  soft(c, 22, () => {
    bloom(c, 377, 286, 191, 131, ivory, .51, 11);
    bloom(c, 303, 598, 161, 142, ivory, .56, 23);
    bloom(c, 695, 593, 137, 84, apricot, .76, 37);
    bloom(c, 481, 950, 148, 76, apricot, .81, 41);
    bloom(c, 305, 653, 94, 62, blush, .57, 4);
    bloom(c, 627, 649, 104, 56, blush, .67, 16);
    bloom(c, 581, 940, 112, 33, blush, .44, 28);
    bloom(c, 731, 638, 90, 205, rose, .45, 9);
    line(c, "M172 518Q202 726 307 871Q459 1064 616 982", ivory, 35);
    line(c, "M138 162Q528 152 629 123L826 299L888 556", sepia, 94);
    // Broad planes of reflected light, from brow to cheek to chin.
    fill(c, `M240 364C234 214 293 122 363 105Q421 109 463 223
      L451 320Q462 372 411 401Q352 377 240 364
      M237 514Q298 607 402 540Q432 538 410 604L358 674
      Q302 704 258 664Q224 587 237 514
      M387 871Q440 911 536 911L573 960Q477 1009 404 941Z`, wash(ivory, .21));
  });
  soft(c, 9, () => {
    fill(c, "M538 555Q568 586 702 587Q707 683 631 693Q610 648 538 555", wash(ivory, .26));
    fill(c, `M413 664Q375 700 377 732Q338 749 314 788Q345 689 413 664
      M600 787Q716 671 837 580L864 680L741 899Q651 979 587 994Q728 799 600 787`, wash(clay, .29));
    line(c, "M644 111Q722 282 875 417", wash(rose, .26), 28);
    bloom(c, 345, 617, 69, 39, ivory, .17, 26);
    bloom(c, 651, 623, 54, 32, apricot, .22, 18);
    bloom(c, 581, 648, 67, 37, blush, .16, 38);
    bloom(c, 335, 137, 66, 46, ivory, .17, 61);
  });
  // Side plane of the jaw and the faint cool cast of a close shave.
  soft(c, 18, () => {
    fill(c, "M883 445L809 592L683 703Q693 827 601 987L839 844Z", wash(sepia, .26));
    bloom(c, 772, 707, 63, 113, blush, .36, 62);
    bloom(c, 736, 545, 73, 40, apricot, .57, 93);
    line(c, "M328 757L380 798M566 789L637 807", wash("#714331", .38), 22);
    fill(c, `M232 701L332 796Q438 770 537 785L636 805Q717 761 825 601
      L840 852L561 1083L373 984Z`, wash(slate, .23));
    line(c, "M767 810Q672 922 559 999", wash(apricot, .5), 20);
    bloom(c, 438, 947, 124, 58, blush, .22, 22);
  });
  eyes(c);
  nose(c);
  smile(c);
  grain(c, oval, .18);
  c.restore();
  fill(c, "M182 571Q230 743 285 827Q194 673 182 571", ivory);
}

function eyes(c: Pen) {
  soft(c, 15, () => {
    fill(c, `M168 426Q230 370 390 419L430 467Q412 502 376 532Q245 548 168 426
      M483 454Q620 346 806 443L716 490Q660 541 571 527L518 505Z`, wash("#723c29", .8));
    line(c, "M203 418L265 400L374 417M552 433L684 414L727 431", wash(ink, .6), 21);
    bloom(c, 299, 482, 76, 32, apricot, .76, 33);
    bloom(c, 630, 495, 79, 34, apricot, .74, 3);
    line(c, "M261 516Q342 552 390 521M570 525Q641 575 717 521", wash(sepia, .76), 16);
    fill(c, "M211 395L264 369L398 407L368 414ZM520 427Q670 361 765 412Q662 389 520 427Z", wash(ivory, .19));
  });
  fill(c, `M177 417Q207 388 240 390L355 405Q391 410 397 435
    Q337 434 235 413Q197 411 177 423
    M524 444Q523 422 549 415L675 400Q731 394 767 431
    Q698 414 651 431Q572 450 518 446`, wash(sepia, .69));
  const rand = brushRandom(419);
  for (let i = 0; i < 98; i++) {
    const t = rand(), y = rand() * 20, rise = 12 + 42 * t;
    line(c, `M${397 - 171 * t} ${417 - 21 * t + y}q${-rise * .54} ${-19 + 9 * t} ${-rise} ${-22 + 27 * t}`, wash(i % 10 ? ink : bronze, .47), 1 + rand() * 2.8);
    line(c, `M${524 + 181 * t} ${426 - 18 * t + y}q${rise * .46} ${-19 + 9 * t} ${rise} ${-22 + 27 * t}`, wash(i % 10 ? ink : bronze, .47), 1 + rand() * 2.8);
  }
  fill(c, "M233 477Q300 518 380 497Q308 524 233 477M560 501Q623 535 727 495Q631 540 560 501", wash(sepia, .72));
  fill(c, "M266 541Q322 566 395 534Q333 572 266 541M580 556Q642 581 722 547Q649 586 580 556", wash(apricot, .48));
  // A sliver of the eye is still visible on the far side of each lowered lid.
  fill(c, "M253 501Q304 547 385 515Q304 566 253 501M568 523Q623 557 714 510Q638 575 568 523", wash(ivory, .49));
  fill(c, "M278 516Q310 530 339 520Q319 550 278 516M600 534Q636 541 664 531Q636 558 600 534", sepia);
  fill(c, `M228 484C275 510 307 525 372 511Q387 507 398 523
    Q385 514 373 519C316 540 263 515 228 484
    M550 527Q561 512 579 519C624 536 663 534 732 496
    C681 538 628 551 577 525Q564 519 550 527`, ink);
  line(c, "M246 495Q258 510 289 519M709 509Q674 534 630 538", wash(ink, .74), 2.6);
  fill(c, "M245 497Q305 557 382 518Q311 562 245 497M580 532Q631 563 716 511Q644 566 580 532", wash(bronze, .71));
}

function nose(c: Pen) {
  soft(c, 15, () => {
    fill(c, "M460 445C464 555 463 642 458 734Q529 763 613 723L537 630L514 480Z", wash("#8c422c", .74));
    fill(c, "M458 446L384 636Q312 737 424 737C489 745 471 553 458 446", wash(ivory, .86));
    bloom(c, 534, 706, 32, 33, apricot, .77, 41);
    bloom(c, 481, 747, 82, 23, clay, .78, 14);
    bloom(c, 461, 728, 43, 14, blush, .55, 48);
    line(c, "M542 658Q605 722 537 742", wash(sepia, .51), 19);
    bloom(c, 490, 747, 30, 9, clay, .35, 13);
    bloom(c, 451, 801, 41, 24, ivory, .8, 75);
  });
  fill(c, "M455 461L439 625Q424 657 453 699C408 730 348 708 380 671Q420 624 455 461", wash(ivory, .41));
  fill(c, `M373 708C435 757 474 731 515 735Q598 744 553 667
    C609 710 573 758 516 755Q494 752 462 769Q402 749 373 708`, wash(clay, .27));
  fill(c, "M471 761Q502 727 539 739C564 748 538 751 521 748Q497 748 471 761M380 719Q412 737 437 745Q406 745 380 719", wash(sepia, .76));
}

function smile(c: Pen) {
  soft(c, 12, () => {
    bloom(c, 358, 793, 26, 19, clay, .69, 7);
    bloom(c, 627, 812, 32, 19, sepia, .69, 17);
    bloom(c, 495, 878, 90, 19, sepia, .56, 91);
    line(c, "M388 804L465 820L613 821", wash(bronze, .52), 29);
  });
  soft(c, 6, () => {
    line(c, "M353 792L374 798M596 817L629 810", wash(sepia, .62), 10);
    fill(c, "M380 794Q468 812 606 805Q493 920 380 794", wash("#be7751", .57));
  });
  const bow = new Path2D("M363 790C423 817 427 803 466 815C498 805 527 838 627 807Q498 876 363 790");
  tint(c, bow, 436, 798, 451, 842, "#c38260", "#955137", "#69352b");
  const lip = new Path2D("M377 800C427 834 522 856 609 816Q489 933 377 800");
  tint(c, lip, 463, 835, 481, 886, "#a5573c", "#df9168", bronze);
  fill(c, `M351 795Q356 783 375 797C441 831 496 848 602 813
    Q633 803 641 815Q633 809 617 816C515 862 417 828 371 799Q358 790 351 795`, sepia);
  bloom(c, 480, 855, 47, 9, blush, .43, 16);
  fill(c, "M413 828Q439 843 468 846Q443 847 413 828", wash(apricot, .57));
}

function hair(c: Pen) {
  const crop = new Path2D(`M166 391C109 205 97 76 229 -45L844 -112
    C951 -29 1004 137 941 339Q897 381 870 494
    Q798 512 744 372L572 191Q486 188 265 148Q177 168 166 391Z`);
  // Clip the outer silhouette sharply, but diffuse the roots into the temple.
  const roots = new Path2D(`M40 -160H1060V530H919Q813 472 791 348
    C772 263 679 325 618 133L491 123L410 510H40Z`);
  c.save();
  c.clip(crop);
  soft(c, 18, () => {
    tint(c, roots, 225, 135, 970, 274, ink, coal, coal, "#251f27", indigo);
    bloom(c, 824, 295, 124, 96, bronze, .43, 42);
    line(c, "M894 -12Q975 110 940 334", rim, 30);
  });
  const rand = brushRandom(657);
  for (let i = 0; i < 1700; i++) {
    const x = 615 + 359 * rand(), y = 42 + 387 * rand();
    const fade = Math.max(0, Math.min(1, (x - .65 * y - 495) / 75, (429 - y) / 42));
    line(c, `M${x} ${y}l${-1 - 6 * rand()} ${-4 - 13 * rand()}`, wash(i % 9 ? coal : sky, .26 * fade), 2);
  }
  grain(c, roots, .18);
  c.restore();
  // From the short side part, the longer forelock sweeps left, then turns up at the tips.
  for (let i = 0; i < 30; i++) {
    const k = rand();
    line(c, `M${196 + 74 * k} -35Q${61 + 79 * k} 71 ${149 + 17 * k} ${231 + 73 * k}`, wash(i % 4 ? ink : bronze, .45), 1 + 2 * rand());
  }
  const crown = view.tall
    ? `Q116 -9 147 -71L132 -51Q168 -146 252 -192L213 -156
       C322 -276 494 -313 607 -297Q692 -291 738 -251
       C862 -253 981 -82 968 169Q959 128 920 84L942 129`
    : "Q143 -72 295 -99L706 -158Q880 -9 942 129";
  const top = new Path2D(`M157 305C146 200 82 130 151 28L124 45
    ${crown}L873 77Q885 124 907 150
    Q775 80 715 25Q639 157 436 180L476 157Q292 235 188 154Q161 200 157 305`);
  tint(c, top, 117, 75, 918, 42, "#452f31", ink, coal, night, slate);
  if (view.tall) parting(c, top);
  fill(c, `M631 -76C536 112 331 219 126 133Q338 283 631 -76
    M747 -30Q654 155 428 201Q663 133 747 -30
    M762 -58Q836 74 938 169Q814 84 762 -58`, coal);
  for (let i = 0; i < 142; i++) {
    const k = rand(), w = 1 + 4 * rand() ** 2, u = 27 * rand();
    const left = view.tall ? `${705 + u} ${-181 + k * 148 - u}` : `${596 + k * 174} -94`;
    const right = view.tall ? `${744 + u} ${-58 - k * 131 + u}` : `${699 + 102 * k} -85`;
    line(c, `M${left}C${452 + 160 * k} ${76 + 85 * k} ${256 + 79 * k} ${72 + 182 * k} ${122 + u + 98 * k} ${9 + 181 * k - u}`,
      wash(i % 3 ? slate : bronze, .08 + .21 * rand()), w);
    line(c, `M${right}Q${754 + 56 * k} 24 ${843 + 106 * k} ${114 + u - 41 * k}`,
      wash(i % 7 ? coal : rim, .14 + .21 * rand()), w);
  }
  fill(c, `M603 -16Q400 175 128 63Q337 195 603 -16
    M742 -85Q623 130 311 188Q615 158 742 -85
    M757 3Q623 194 381 205Q595 215 757 3
    M145 53Q193 158 335 154Q187 164 145 53`, ink);
  line(c, "M552 -24Q368 166 123 83M736 -83Q584 150 273 190", wash(bronze, .58), 3.5);
  fill(c, "M134 60Q298 190 493 112Q312 201 134 60M201 161Q340 252 547 96Q371 252 201 161", ink);
  if (view.tall) soft(c, 17, () => {
    line(c, "M745 -233Q710 -164 745 -25", wash(coal, .72), 45);
    line(c, "M956 42Q965 116 952 171", wash(rim, .38), 19);
  });
  grain(c, top, .24);
}

// The long locks turn over the crown towards the warm light. The short side
// catches the blue light just above the temple.
function parting(c: Pen, top: Path2D) {
  c.save();
  c.clip(top);
  soft(c, 23, () => {
    line(c, "M118 40Q173 -188 365 -247", bronze, 44);
    line(c, "M286 -192Q517 -330 700 -260", wash(sky, .38), 53);
    line(c, "M742 -251Q914 -236 968 132", rim, 46);
    line(c, "M741 -273Q705 -156 741 -53", coal, 75);
  });
  const rand = brushRandom(317);
  for (let i = 0; i < 187; i++) {
    const k = rand(), u = 37 * rand(), w = 1 + rand() ** 2 * 4;
    line(c, `M${736 - u} ${-230 + 117 * k - u}
      C${545 + 58 * k} ${-391 + 416 * k} ${315 - 114 * k} ${-290 + 411 * k} ${202 - 78 * k + u} ${-151 + 219 * k}`,
      wash([coal, ink, bronze, slate, ink][i % 5], .12 + .3 * rand()), w);
    line(c, `M${732 + u} ${-241 + 122 * k}
      Q${929 - 205 * k} ${-180 + 202 * k} ${976 - 85 * k} ${143 - u}`,
      wash(i % 8 ? coal : rim, .13 + .23 * rand()), w);
  }
  fill(c, `M728 -229Q499 -386 255 -161Q522 -354 728 -229
    M728 -173C574 -251 293 -37 127 7C337 -78 539 -279 728 -173
    M749 -256Q705 -176 751 -31Q732 -144 749 -256
    M743 -207Q881 -134 927 18Q861 -122 743 -207`, wash(coal, .73));
  c.restore();
  line(c, `M158 -64C270 -279 535 -339 684 -270M612 -292Q391 -313 261 -184
    M262 -149Q137 -83 130 9M453 -202Q183 -126 153 -26`, wash(bronze, .62), 2.3);
  line(c, "M127 -11Q208 -241 483 -286M274 -208Q451 -333 652 -275", wash(ink, .82), 3.2);
  line(c, "M769 -243Q943 -196 964 77M878 -169Q946 -92 962 49", wash(rim, .5), 3);
}

function ear(c: Pen) {
  const ear = new Path2D(`M863 368C904 211 1038 250 997 396C984 447 952 464 938 506
    C928 543 873 563 865 510Q879 475 861 450Z`);
  tint(c, ear, 866, 379, 1006, 422, "#874736", "#b56c53", clay, rim);
  c.save();
  c.clip(ear);
  soft(c, 10, () => {
    bloom(c, 935, 387, 56, 71, plum, .87, 19);
    line(c, "M860 367Q932 228 988 313", apricot, 20);
    line(c, "M994 332Q998 383 923 497", rim, 12);
    bloom(c, 888, 518, 30, 27, blush, .9, 15);
  });
  fill(c, "M882 371C911 255 1011 297 967 395C978 310 938 291 882 371", wash(sepia, .87));
  fill(c, "M887 404Q928 358 939 414Q939 445 907 479Q896 494 888 473Q923 433 887 404", wash(sepia, .75));
  soft(c, 4, () => {
    fill(c, "M893 385Q926 313 966 333Q916 332 939 395Q917 412 910 423Q932 377 893 385", wash(blush, .86));
    bloom(c, 893, 429, 22, 27, blush, .72, 34);
  });
  line(c, "M904 479Q953 465 964 397", wash(blush, .68), 8);
  fill(c, "M919 292Q995 223 1003 340Q1002 415 946 474Q1055 235 919 292", wash(rim, .42));
  grain(c, ear, .23);
  c.restore();
}
