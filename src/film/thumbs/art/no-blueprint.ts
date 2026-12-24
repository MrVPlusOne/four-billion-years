// Face, light and fist traced from Elizabeth's CC0 photograph, 18 May 2016.
// https://commons.wikimedia.org/wiki/File:Newborn_baby_sleeps_in_a_basket.jpg
// Coordinates are half-size, from (1110,598) in the 5472 × 3648 original.
import { bloom, brushRandom, fill, grain, line, type Pen } from "../../../sims/illustration";
import { wash } from "../../kit";
import { soft } from "../../thumbnail-kit";

const ink = "#24101d", wine = "#66212c", rust = "#a94332", rose = "#e7664c";
const honey = "#ffb781", light = "#ffe7ba", gleam = "#fff7d6";
const blue = "#3bb0c3", frost = "#b6f5ee", indigo = "#102641";

function washIn(c: Pen, d: string, color: string, strength: number, blur: number) {
  soft(c, blur, () => fill(c, d, wash(color, strength)));
}

function tint(c: Pen, p: Path2D, g: CanvasGradient, ...tones: string[]) {
  tones.forEach((ink, i) => g.addColorStop(i / (tones.length - 1), ink));
  c.fillStyle = g;
  c.fill(p);
}

const brow = "M91 475C94 324 245 154 423 99Q551 54 619 75C701 94 778 164 829 258";
const cheek = "Q863 227 893 270C926 322 967 355 989 398Q1009 445 957 458Q1006 506 1030 559C958 678 908 817 722 964";
const chin = "Q628 999 353 874C292 762 199 711 174 623Q120 533 91 475";
const face = new Path2D(brow + cheek + chin + "Z");

/** The tucked-in child, up to the edge where the cells are still gathering. */
export function newborn(c: Pen) {
  blanket(c);
  c.save();
  c.clip(face);
  tint(c, face, c.createLinearGradient(685, 146, 550, 964), "#a94536", "#c76538", "#81312e", "#381429");
  // The steps in value follow the light across the bridge of the nose,
  // over the very low brow ridge and round the two pads of the cheeks.
  washIn(c, `M41 476L116 192L527 22L932 99L1083 578Q915 813 839 868
    Q755 856 693 855Q614 836 581 805C579 769 633 717 675 659
    Q565 673 551 729L539 933L255 875Z`, "#b84b33", .95, 28);
  washIn(c, `M52 454L201 114L632 6L1039 271L1069 621
    C901 689 922 765 812 772Q630 864 667 736L694 635Q567 650 532 725
    L478 886L304 872Q339 813 375 699Q393 646 362 609Q342 589 297 651Q352 632 339 691
    Q315 759 254 773L109 565ZM470 475Q541 405 575 402Q505 515 470 475Z`, "#dc7441", .89, 28);
  washIn(c, `M123 486C110 305 280 135 489 62L709 41L959 256L1043 555Q936 593 893 636
    Q796 625 685 624Q581 646 507 721Q489 647 539 603Q505 571 483 607Q449 667 413 676
    Q392 556 337 577C248 630 117 644 123 486ZM407 477Q456 394 494 426Q549 396 604 374
    Q520 558 407 477ZM363 787Q407 724 404 651L432 732Q485 755 501 843L365 839Z
    M666 790Q675 709 780 674Q807 746 741 775Z`, "#fb9855", .90, 24);
  washIn(c, `M137 500C164 280 309 199 450 94L713 44L948 365L894 561Q771 599 692 562
    Q628 544 651 607Q613 667 524 664Q565 584 525 584Q462 587 407 654Q384 566 327 534Q311 441 137 500Z
    M379 478Q413 385 461 398Q521 415 613 362Q535 563 379 478ZM679 781Q706 705 778 717Q752 774 679 781Z`, honey, .88, 23);
  washIn(c, `M251 357Q312 222 445 153Q572 91 710 165L848 305L872 449
    C774 473 739 553 616 530Q533 520 527 559Q464 602 405 622Q373 518 407 508
    C558 536 588 438 624 355Q568 358 530 396Q440 334 396 405Q306 360 251 357Z
    M541 652Q579 556 627 628Z`, "#ffdd91", .93, 25);
  washIn(c, `M327 302C348 209 547 138 538 203C530 276 616 192 675 240
    Q798 339 756 448Q665 528 566 505Q690 288 596 324Q497 393 466 337Z
    M406 529Q494 502 516 555Q446 601 416 581Z`, light, .94, 24);

  // The edge of the near cheek picks up orange light from the swaddling.
  soft(c, 37, () => {
    bloom(c, 759, 543, 155, 115, rose, .81, 81);
    bloom(c, 243, 400, 132, 165, "#fca28b", .35, 131);
    bloom(c, 223, 734, 125, 179, wine, .49, 137);
    bloom(c, 535, 600, 44, 66, rose, .34, 193);
    bloom(c, 279, 529, 83, 115, "#ff9365", .79, 56);
    bloom(c, 638, 458, 82, 54, gleam, .74, 61);
    bloom(c, 367, 273, 83, 103, light, .8, 4);
    bloom(c, 720, 760, 35, 31, light, .95, 1);
    line(c, "M720 978Q917 817 1040 547", wash(wine, .76), 70);
    line(c, brow, wash(rust, .8), 143);
  });
  down(c);
  lids(c);
  nose(c);
  lips(c);
  soft(c, 12, () => line(c, fingers, wash(wine, .85), 45));
  // The blanket throws a narrow cool shadow along the far cheek.
  soft(c, 19, () => line(c, "M92 464Q129 583 186 646L353 874", wash(wine, .55), 52));
  grain(c, face, .17);
  c.restore();
  line(c, brow, wash(honey, .89), 5);
  line(c, "M1030 559C958 678 908 817 722 964", wine, 6);
  fist(c);
  cuff(c);
}

// Sparse, fine hair, swept back across the crown.
function down(c: Pen) {
  const rand = brushRandom(273);
  for (let i = 0; i < 510; i++) {
    const a = .24 + rand() * 1.5, r = 468 - 96 * rand() ** 3;
    const x = 551 - r * Math.cos(a), y = 561 - r * 1.035 * Math.sin(a);
    const dx = 11 + 46 * rand(), dy = 8 + 66 * rand();
    const stroke = new Path2D();
    stroke.moveTo(x, y);
    stroke.quadraticCurveTo(x + dx * .26, y - dy * .88, x + dx, y - dy);
    line(c, stroke, wash(i % 4 ? wine : light, .06 + rand() * .28), .62 + rand() * 1.37);
  }
}

function lids(c: Pen) {
  const near = "M484 503C529 435 563 428 616 367C572 428 524 458 484 503Z";
  const far = "M321 791Q339 766 344 735Q354 685 391 649C364 693 359 719 352 746Q347 772 321 791";
  washIn(c, "M378 473Q428 373 527 404Q574 370 624 355L518 483L485 503Z", wine, .58, 15);
  washIn(c, "M403 456Q497 382 613 351Q555 375 488 470Q461 508 403 456", "#ef9065", .79, 15);
  washIn(c, "M489 506C540 507 588 444 619 368Q534 426 489 506", rust, .81, 12);
  washIn(c, "M264 757Q260 690 324 649Q368 617 389 646Q332 703 340 763Z", "#f79b69", .88, 14);
  washIn(c, "M314 803L356 663Q305 667 282 644Q356 554 398 631L395 681L357 792Z", wine, .67, 20);
  washIn(c, "M292 709Q342 639 383 647Q353 683 339 728Z", "#fbb178", .62, 10);
  soft(c, 6.5, () => {
    line(c, near, wash(wine, .71), 15);
    line(c, far, wash(wine, .8), 15);
    line(c, "M528 433Q563 386 604 371M308 668Q346 635 374 638", wash(light, .72), 11);
  });
  fill(c, "M391 441Q401 376 487 346Q427 375 391 441M508 438Q560 381 607 361Q552 389 508 438", wash(rust, .26));
  fill(c, "M529 423Q574 371 606 365Q560 391 529 423M349 641Q364 630 377 640Z", wash(light, .57));
  fill(c, near + far, ink);
  // Follow the lash lines sampled every ten units in the photograph.
  const nearY = [493, 483, 469, 459, 449, 440, 430, 422, 415, 405, 393, 384, 372];
  const farX = [387, 383, 376, 370, 364, 360, 356, 352, 349, 347, 345, 342, 335, 330];
  const rand = brushRandom(98);
  for (const samples of [nearY, farX]) {
    for (let i = 0; i < 68; i++) {
      const t = (i + rand()) / 68, at = t * (samples.length - 1), j = Math.floor(at);
      const v = samples[j] + (at - j) * (samples[j + 1] - samples[j]);
      const x = samples === nearY ? 490 + at * 10 : v;
      const y = samples === nearY ? v : 650 + at * 10;
      const d = (4 + 9 * t + rand() * 4) * (samples === nearY ? 1 : .72);
      fill(c, `M${x - 2} ${y - 1}q4 8 ${d + 1} ${d * .53}q${-d * .8} -2 ${-d + 1} ${-d * .53 - 2}`, wash(ink, .64));
    }
  }
}

function nose(c: Pen) {
  washIn(c, "M393 623Q395 755 478 716Q498 695 484 640C596 625 557 538 497 549Z", rust, .87, 11);
  washIn(c, "M389 561Q405 493 484 507Q500 543 532 550C589 582 525 636 479 631Q402 729 389 561", "#ffb36e", .96, 12);
  washIn(c, "M393 558C411 487 499 519 533 566Q480 579 436 612Q383 623 393 558", light, .91, 10);
  washIn(c, "M395 639Q420 692 466 694Q498 674 488 701Q434 752 395 639", "#f99b63", .75, 8);
  const near = "M481 632Q487 594 506 596Q522 604 526 617Q498 618 481 632";
  const far = "M438 690Q431 680 456 663Q470 655 477 683Z";
  washIn(c, near + far, "#b93c2c", 1, 7);
  washIn(c, near + far, wine, .9, 3);
  fill(c, "M484 621Q489 598 500 600Q507 599 511 609Q511 617 503 617ZM445 676Q460 656 469 664L474 675Q462 671 445 676", ink);
  fill(c, "M429 589Q487 560 515 576Q480 572 429 589M476 544Q527 535 548 575Q532 543 476 544", wash(gleam, .67));
}

function lips(c: Pen) {
  const seam = "M556 817Q566 777 570 734Q567 724 575 719Q579 717 580 709Q601 687 624 684Q679 642 697 644Q660 657 623 689C600 713 596 751 576 756Q564 775 556 817Z";
  const cupid = "M559 826C556 791 505 746 547 713Q561 693 568 678C589 645 647 671 689 642Q673 662 621 689L571 754Z";
  const lower = "M559 821Q574 760 574 735Q634 677 691 645Q687 673 659 696Q608 770 559 821";
  washIn(c, "M559 821Q570 721 694 639Q663 693 636 776L594 861Z", wine, .73, 16);
  washIn(c, cupid, "#ba362d", .97, 9);
  washIn(c, lower, "#f88169", .89, 8);
  washIn(c, seam, wine, 1, 7);
  fill(c, seam, "#45101a");
  washIn(c, "M556 820Q563 773 574 747Q594 744 613 701Q606 724 577 756Q565 771 556 820", wine, .7, 4);
  washIn(c, "M556 707Q561 691 577 704Q579 720 562 725Q549 722 556 707", "#fa9879", .67, 4);
  fill(c, "M554 711Q556 699 567 701Q558 703 554 711M614 727Q620 716 637 699Q619 721 614 727", wash(light, .6));
  for (let j = 0; j < 8; j++) line(c, `M${635 + j * 4} ${688 - j * 3}q3 2 7 1`, wash(light, .38), 1.2);
}

const fingers = `M350 948Q341 861 357 835Q362 823 389 797Q405 772 413 778
  Q425 800 422 835Q441 818 462 823Q479 801 510 808C548 814 577 809 590 849
  Q597 875 609 884Q618 887 611 912Q649 916 662 950`;

function fist(c: Pen) {
  const shape = new Path2D(fingers + "L757 974L725 1153L440 1107Q360 1056 350 948Z");
  c.save();
  c.clip(shape);
  tint(c, shape, c.createLinearGradient(476, 811, 530, 1080), light, "#ffb66a", "#d66944", wine);
  washIn(c, "M385 776L424 767L439 832L410 857L386 835Q421 819 410 785Z", rust, .88, 9);
  washIn(c, "M414 832Q385 858 369 994Q373 879 414 832", rust, .61, 8);
  washIn(c, "M493 813Q531 852 523 863L463 866Q516 862 521 889Q566 880 590 906L644 915L565 837L550 855Z", wine, .93, 10);
  washIn(c, "M485 883Q567 803 551 835Q550 863 602 866L573 801L485 810Z", honey, .67, 8);
  washIn(c, "M594 902Q560 863 578 825Q602 845 627 919Z", honey, .89, 9);
  washIn(c, "M377 935Q399 853 439 838Q470 782 509 827Q528 850 507 858Q425 845 377 935", light, .96, 11);
  washIn(c, "M406 967Q427 865 520 867Q536 894 500 903Z", light, .72, 9);
  washIn(c, "M465 960Q526 860 585 904Q653 903 668 965L593 1001Z", "#ffcf89", .92, 13);
  soft(c, 10, () => line(c, "M571 1055Q582 975 650 936M343 923Q337 838 380 802", wash(rust, .66), 21));
  fill(c, `M396 836Q414 837 417 846Q424 837 436 831Q420 834 416 841Z
    M402 892Q407 858 431 839Q405 851 402 892
    M429 873Q455 820 483 815Q459 820 429 873
    M458 868Q505 850 525 881Q505 857 458 868
    M504 822Q533 860 520 883Q525 857 504 822
    M554 882Q545 865 566 836Q553 864 554 882
    M465 926Q510 881 541 890Q508 889 465 926
    M567 990Q609 956 616 927Q608 964 567 990
    M578 1028Q594 975 651 954Q604 969 578 1028`, wash(rust, .57));
  fill(c, "M369 844Q372 820 397 799Q377 823 369 844M424 871Q439 829 472 821Q440 833 424 871M485 914Q517 881 565 892Q529 890 485 914", wash(gleam, .7));
  washIn(c, "M517 867Q514 820 501 815Q525 853 543 870Q553 882 571 835Q548 887 596 905Q555 885 525 890Z", "#bc4939", .79, 5);
  washIn(c, "M405 778Q421 819 390 834Q420 833 406 877Q416 847 432 838Q412 840 405 778", rose, .63, 5);
  washIn(c, "M426 950Q494 902 564 899L631 931Q611 953 591 996Q575 960 426 950", "#ffa26c", .67, 13);
  fill(c, "M511 858Q526 872 525 888Q544 887 571 899Q554 891 555 867Q549 885 534 877Z", wash(wine, .43));
  fill(c, "M474 939Q496 913 532 902Q499 917 474 939M550 949Q562 924 581 912Q569 920 550 949M578 955Q597 934 596 921Q599 937 578 955", wash(rust, .29));
  grain(c, shape, .18);
  c.restore();
  line(c, fingers, wash(wine, .77), 3);
  fill(c, "M358 849Q372 814 391 800Q369 823 358 849M469 819Q484 799 512 810L554 816L511 814Q484 806 469 819M528 888Q564 883 587 907Q557 888 528 888", light);
}

// A wrap up to the chin and another fold over the wrist.
function blanket(c: Pen) {
  const wrap = new Path2D("M-282 492C-185 401 70 465 191 580L344 822Q462 910 727 931C921 756 997 471 1294 380L1562 1491H-292Z");
  tint(c, wrap, c.createLinearGradient(379, 673, 533, 1311), indigo, "#3598b1", "#233964", indigo);
  c.save();
  c.clip(wrap);
  soft(c, 24, () => {
    line(c, "M-282 492C-185 401 70 465 191 580L344 822M727 931C921 756 997 471 1294 380", frost, 75);
    line(c, "M293 728Q724 1336 1074 481", wash("#100e22", .98), 117);
    line(c, "M547 1172Q956 987 1193 495", blue, 136);
    line(c, "M526 1356Q987 901 1239 886", indigo, 127);
  });
  fill(c, "M720 1120C941 907 974 704 1125 587Q1036 687 984 828Q1045 770 1213 724Q933 836 720 1120", wash(indigo, .49));
  fill(c, "M851 979Q1068 722 1132 639Q1001 850 851 979M987 995Q1143 863 1255 844Q1118 888 987 995", wash(frost, .43));
  grain(c, wrap, .53);
  c.restore();
}

function cuff(c: Pen) {
  const edge = "M-292 508C-190 409 43 405 91 453C115 478 137 533 174 594C205 650 213 682 254 734C340 837 349 993 395 1028C449 1066 505 1037 554 1086C552 993 633 924 704 954C986 980 1170 1154 1327 1375";
  const fold = new Path2D(edge + "L1534 1551H-290Z");
  tint(c, fold, c.createLinearGradient(420, 783, 212, 1141), "#ffa55a", "#ded9b7", "#317fa0", indigo);
  c.save();
  c.clip(fold);
  soft(c, 20, () => {
    line(c, edge, "#fff1c5", 61);
    line(c, "M597 1285Q503 1078 563 1014M467 1160Q147 805 30 849", indigo, 84);
    line(c, "M647 1308Q671 945 800 929", wash(blue, .8), 103);
    line(c, "M733 1381Q866 1104 1115 1102", "#3f83a4", 184);
    line(c, "M792 1312Q864 1157 1030 1120", indigo, 64);
    line(c, "M436 1228Q329 853 50 761", blue, 102);
  });
  fill(c, "M-48 484Q83 424 167 635C115 555 94 501 -48 484M550 1109Q563 958 709 967Q560 933 550 1109", wash(frost, .82));
  fill(c, "M353 1033Q386 1057 441 1072Q524 1103 544 1170Q536 1119 475 1076Q375 1052 353 1033M579 1160Q543 1062 624 986Q564 1072 579 1160", wash(indigo, .5));
  const piping = `M82 474C161 542 157 600 224 708Q296 811 314 901Q286 801 218 712C155 605 155 548 82 474
    M576 1086Q602 949 757 986Q612 962 576 1086`;
  fill(c, piping, wash(indigo, .39));
  grain(c, fold, .38);
  c.translate(-3, 5);
  fill(c, piping, wash(gleam, .68));
  c.restore();
  line(c, edge, wash(gleam, .82), 4);
}
