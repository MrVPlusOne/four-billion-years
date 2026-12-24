// Contours and planes of light from three CC0 photographs on PxHere.
// The left hands are drawn at the same scale as their own fingerboards.
// Each lifted finger pivots at its knuckle, keeping the pad on a short arc.
import { bloom, fill, grain, line, type Pen } from "../../sims/illustration";
import { C, mix, wash } from "../kit";

const sienna = mix(C.proton, C.selfish, .33), umber = mix(sienna, C.ink, .59);
const skin = mix(sienna, C.paper, .60), shade = wash(umber, .26), deep = wash(umber, .38);
const crease = wash(umber, .64), light = wash(C.card, .4);

function skinWash(c: Pen, d: string, paint: () => void, join = "") {
  const shape = new Path2D(d + join);
  fill(c, shape, skin);
  c.save(); c.clip(shape);
  paint();
  grain(c, shape, .22);
  c.restore();
  // No outline across the plane where one finger meets the next.
  line(c, d, umber, 2);
}

// PxHere 138638. The thumb passes behind the neck.
export function thumb(c: Pen) {
  skinWash(c, "M971 684Q979 654 996 647C1036 624 1056 653 1043 674L1007 732", () => {
    bloom(c, 1007, 695, 42, 44, C.selfish, .58, 5);
    fill(c, "M976 666Q1017 630 1046 659L1041 626H968Z", light);
  });
}

export function player(c: Pen, lifts: number[]) {
  const palm = `M432 875C464 828 514 789 555 797C613 807 685 780 694 754
    Q710 715 739 711Q778 683 801 709Q822 678 864 689Q910 703 951 737L987 783
    C962 816 953 834 925 832Q809 827 751 863C687 894 630 975 539 989Q423 1016 432 875`;
  skinWash(c, palm, () => {
    bloom(c, 661, 894, 218, 51, umber, .25, 4);
    bloom(c, 897, 742, 169, 86, sienna, .43, 39);
    bloom(c, 562, 783, 176, 79, C.paper, .75, 6);
    fill(c, "M420 993C550 985 675 900 727 816Q860 847 950 798L1010 851L520 1030Z", shade);
    fill(c, "M766 701Q821 677 865 687Q911 712 965 731Q952 747 927 747Q861 704 766 721Z", shade);
    line(c, "M730 834Q752 839 787 840M738 844Q759 853 778 849M919 736L940 745", crease, 1.45);
  });
  // The cuff meets the heel of the wrist where the arm leaves the picture.
  cuff(c);
  const roots = ["Q779 801 749 748", "Q842 815 791 743", "Q909 829 850 738", "Q919 815 921 755"];
  const finger = (i: number, x: number, y: number, d: string, shadow: string, lit: string, lines: string) => {
    c.save();
    c.translate(x, y);
    c.rotate(lifts[i] * [-.2, -.115, .093, .12][i]);
    c.translate(-x, -y);
    skinWash(c, d, () => {
      bloom(c, x, y - 15, 34, 81, sienna, .33, 91 + i);
      bloom(c, x + 16, y - 134, 70, 51, C.card, .25, 71 + i);
      fill(c, shadow, shade);
      fill(c, lit, light);
      line(c, lines, crease, 1.32);
      bloom(c, x, y, 48, 47, sienna, .19, 33);
    }, roots[i]);
    c.restore();
  };
  finger(0, 768, 757,
    "M749 748Q737 738 739 703Q737 686 747 657C752 629 766 612 782 587C795 566 824 579 814 605Q800 637 792 658Q780 692 789 729L788 744",
    "M820 586Q782 640 779 661L773 697L741 702Q748 728 758 732L761 785H799L793 652Z",
    "M737 680L746 692Q761 659 763 648L782 627Q797 612 791 605Q808 573 827 595L810 554H728Z",
    "M750 694Q767 701 783 696M759 645L776 649M779 615Q798 626 807 598");
  finger(1, 822, 771,
    "M791 743Q799 737 801 696Q804 668 814 646C817 605 834 575 850 568Q872 563 875 584Q863 624 861 642Q858 676 851 695L846 745",
    "M866 574L843 657L839 683Q823 688 802 675L792 737Q813 697 838 713L830 767L862 786Z",
    "M803 662Q821 672 829 664L841 615Q855 581 876 582L868 551H799Z",
    "M810 682Q830 689 849 684M811 690L831 694M820 636Q840 642 852 639");
  finger(2, 877, 781,
    "M850 738Q849 733 862 685Q857 667 863 624Q866 583 887 589Q909 589 913 615L921 667Q919 698 912 738",
    "M859 594L876 660Q898 675 929 657L919 690Q892 682 882 691L869 772L844 780Z",
    "M873 590Q878 610 875 643L887 659L903 657L897 611L908 591Z",
    "M867 666Q885 673 911 668M882 677L902 676M874 624Q887 630 900 626");
  finger(3, 943, 787,
    "M921 755Q941 746 953 733L950 701L936 675Q931 659 952 656L977 662Q999 665 1000 691L1012 737Q1018 756 1004 775Q986 789 966 811",
    "M924 657L978 716Q983 764 1027 748L975 839L916 815Q968 777 959 742Z",
    "M937 655L949 673Q966 668 976 687L991 739L1013 741L1005 654Z",
    "M950 699Q968 694 985 698M966 748Q989 752 1004 742M978 757L996 753");
  c.save();
  c.clip(new Path2D(palm));
  // The band of half-light running across the knuckles continues
  // from the fingers onto the back of the hand.
  bloom(c, 847, 786, 128, 47, skin, .27, 41);
  bloom(c, 868, 797, 111, 25, sienna, .15, 28);
  for (const [i, x] of [768, 816, 876, 942].entries()) {
    bloom(c, x, 785 + 5 * i, 23, 27, skin, .23, 19 + i);
    bloom(c, x + 20, 755, 15, 53, umber, .16, 51 + i);
    line(c, `M${x-12} ${809 + 4*i}q12 5 26 0`, wash(umber, .33), 1.15);
  }
  c.restore();
}

function cuff(c: Pen) {
  const cuff = new Path2D("M125 730Q360 640 550 795C460 802 364 982 535 990L478 1124H-100Z");
  fill(c, cuff, mix(C.machine, C.paper, .39));
  c.save(); c.clip(cuff);
  bloom(c, 385, 827, 142, 248, C.paper, .52, 38);
  for (let i = 0; i < 22; i++) line(c, `M${350 + i * 10} 780q-169 76 -102 239`, wash(C.ink, .35), 1.3);
  grain(c, cuff, .61);
  c.restore();
  line(c, cuff, C.inkSoft, 2);
}

// PxHere 695723, the nearer of the two in focus. Index to little finger,
// in that order, because the fingers overlap at this angle.
export function pupil(c: Pen, reach: number) {
  skinWash(c, "M915 558L960 501L945 427Q1000 430 1008 458L1017 512Q1020 531 1009 534Q983 549 923 564", () => {
    fill(c, "M947 432Q994 463 996 499L1019 525Q942 567 916 556Z", deep);
    line(c, "M965 488L986 502", crease, 1.6);
    bloom(c, 994, 440, 26, 67, C.card, .4, 4);
  });
  skinWash(c, "M876 425Q900 375 930 398L975 433Q989 444 974 474Q944 527 932 565Q928 577 906 591L882 540L922 450L885 438", () => {
    fill(c, "M891 390Q907 423 958 449Q928 514 917 533L924 576L882 571L869 395Z", deep);
    fill(c, "M883 392Q961 418 972 453Q988 449 991 432L908 372Z", light);
    line(c, "M944 454Q956 466 973 466M961 469L968 471", crease, 1.3);
  });
  skinWash(c, `M250 959Q572 814 710 663Q740 626 767 563Q782 548 814 524L851 513
    Q850 473 854 457Q855 448 842 441L818 422Q802 426 792 433C766 443 755 406 789 397L802 392Q821 380 841 391
    L888 421Q902 426 901 447Q900 475 906 497C906 518 933 556 903 598
    C852 649 796 698 765 761L544 1005`, () => {
    bloom(c, 756, 648, 108, 107, umber, .29, 71);
    bloom(c, 638, 807, 137, 67, C.paper, .39, 12);
    bloom(c, 884, 541, 27, 73, C.paper, .58, 18);
    fill(c, "M229 956L746 583Q805 550 860 585C765 632 658 795 530 842Z", shade);
    fill(c, "M783 431L815 396Q824 412 873 440Q862 491 878 529L839 546L830 453Z", shade);
    fill(c, "M761 403Q823 379 894 440L903 426L838 367Z", light);
    line(c, "M859 455L893 450M871 460L887 457M802 393L815 407", crease, 1.46);
    line(c, "M785 560Q793 567 808 572M790 548L817 560", crease, 1.32);
  });
  // Slide along the string. Most of the displacement is at the pad,
  // half as much at the second joint and none at the knuckle.
  const x = -53 * reach, y = .2 * x;
  const pad = (u: number, v: number) => `${u+x} ${v+y}`;
  const bend = (u: number, v: number) => `${u+.57*x} ${v+.57*y}`;
  skinWash(c, `M807 539Q818 507 ${bend(790,469)}Q${pad(783,448)} ${pad(780,446)}
    C${pad(744,447)} ${pad(738,409)} ${pad(762,410)}L${pad(790,413)}
    C${pad(809,412)} ${bend(826,447)} ${bend(834,458)}
    Q846 492 854 512Q889 552 871 576`, () => {
    bloom(c, 865, 519, 27, 85, C.paper, .46, 21);
    fill(c, `M${pad(739,413)}Q${pad(751,433)} ${pad(788,428)}
      Q${bend(809,444)} 827 511L847 546L836 587L761 541Z`, shade);
    fill(c, `M${pad(740,410)}Q${pad(800,408)} ${bend(821,453)}L842 490L844 457L${pad(802,399)}Z`, light);
    line(c, `M${pad(793,417)}Q${pad(791,431)} ${pad(783,434)}
      M${bend(795,468)}L${bend(821,456)}M${bend(806,471)}L${bend(826,461)}`, crease, 1.4);
    fill(c, `M${pad(747,416)}Q${pad(755,407)} ${pad(771,417)}Q${pad(777,436)} ${pad(750,429)}Z`, light);
    line(c, `M${pad(753,430)}Q${pad(777,435)} ${pad(771,418)}`, wash(umber, .46), 1.1);
  });
  bloom(c, 837, 563, 31, 36, sienna, .27, 72);
  line(c, "M809 539Q823 552 835 554", crease, 1.3);
  return [751 + x, 421 + y];
}

// Bow grip traced from the right hand in PxHere 138638 (CC0).
// Crop x=1156..2457, y=1147..2368. The stick passes between the
// resting little finger and the curled fingers at (890,795).
export function bowHand(c: Pen) {
  c.save(); c.translate(-890, -795);
  const arm = `M-1277-315Q-355-93 26 89C130 153 149 197 248 198Q305 198 365 254
    C506 309 701 336 855 376Q925 381 950 426Q975 492 1058 625Q1098 678 1071 751
    L1037 809L912 766L788 843Q710 744 641 714C534 686 470 639 428 568
    C305 464 153 405-23 374L-1254 165`;
  skinWash(c, arm, () => {
    bloom(c, 597, 546, 367, 173, C.card, .57, 721);
    bloom(c, 646, 698, 290, 124, umber, .53, 167);
    fill(c, "M-1324 32Q-87 236 169 353Q361 439 453 531Q692 541 767 678L843 941L-1182 402Z", shade);
    fill(c, "M143 164Q361 199 570 322Q418 322 156 265Z", light);
    line(c, "M643 719Q707 697 740 656M666 731L746 683M823 406Q857 451 897 462", crease, 5);
  });
  // The grip reappears below the pinky and beneath the three pads.
  line(c, "M598 1060L966 726", umber, 62);
  line(c, "M592 1046L963 713", sienna, 28);
  line(c, "M587 1039L957 709", wash(C.card, .52), 6);
  const fingers = [
    "M937 435Q977 524 1064 637C1084 668 1074 772 1054 834Q1027 887 961 948C929 961 909 936 920 895L960 786Q978 744 930 660",
    "M870 484L1011 701Q1032 747 998 837Q982 893 934 925L863 955Q807 963 834 909L911 817L931 748L835 628",
    "M770 472Q817 602 897 679Q929 713 906 779Q880 878 810 934Q756 990 796 998Q836 1009 930 931Q978 892 989 796L990 735Q978 688 902 567",
    "M613 523Q646 562 695 582L756 669Q767 710 767 783Q725 823 752 898Q754 916 806 861L849 817Q883 754 869 678L785 503",
  ];
  for (const [i,d] of fingers.entries()) {
    const x = [1035, 965, 922, 807][i], y = [821, 846, 803, 744][i];
    skinWash(c, d, () => {
      bloom(c, x + 23, y + 51, 61, 144, sienna, .37, 28 + i);
      bloom(c, x - 26, y - 110, 77, 95, C.paper, .57, 6 + i);
      line(c, `M${x-28} ${y-29}q19 11 45 2m-42 12q18 8 35 2`, crease, 3);
      line(c, `M${x-45} ${y-131}l21 57`, light, 16);
    });
  }
  line(c, "M781 951Q817 920 855 943M759 865Q775 823 803 851", crease, 4);
  c.restore();
}

// PxHere 1043976. The point of contact is (595,455), on the pad of the
// extended forefinger. The other fingers are tucked under the palm.
export function guide(c: Pen) {
  skinWash(c, `M-80 250C12 232 91 179 165 192C267 204 330 234 400 247Q451 263 461 289
    C477 317 488 322 514 358L578 430C605 455 597 468 572 470Q552 469 535 449
    Q505 438 481 411Q480 432 456 444Q416 480 405 446L349 432Q261 422 224 382L192 357
    C132 362 62 434 -80 520`, () => {
    bloom(c, 281, 386, 152, 93, umber, .32, 4);
    bloom(c, 388, 242, 211, 83, C.paper, .66, 74);
    bloom(c, 564, 459, 75, 35, sienna, .42, 55);
    fill(c, "M-24 445Q98 323 198 315Q260 309 335 382L391 407L425 385Q451 417 475 405L511 417L421 487L-52 467Z", shade);
    fill(c, "M399 364Q441 370 453 325Q456 373 482 411L439 445L405 448Q435 416 399 376Z", deep);
    fill(c, "M398 367Q412 366 428 374L425 395Q402 378 398 367Z", umber);
    fill(c, "M422 412Q444 388 474 412Q460 418 457 443L406 451Z", shade);
    fill(c, "M451 369Q480 411 535 449Q566 464 593 460L586 479L539 468Q495 434 470 413Z", shade);
    fill(c, "M3 240Q107 180 174 207L349 251L252 240L97 227L-52 267ZM415 258Q449 275 476 326L502 348L474 300Z", light);
    line(c, `M398 351Q398 378 412 387Q438 419 405 446M401 366Q442 363 443 342
      M427 372L425 407Q460 401 475 425M448 372Q458 392 481 411M503 427Q523 423 530 408
      M510 431L520 428M537 447Q546 447 550 440M217 212L226 229`, crease, 1.42);
    fill(c, "M565 429Q575 426 587 445Q587 451 579 453Q571 453 555 438Z", wash(C.paper, .58));
    line(c, "M566 429Q558 431 555 438Q569 451 579 453", crease, 1.13);
  });
}
