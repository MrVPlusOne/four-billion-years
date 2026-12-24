// Contours and shadow masses traced at 1200 px wide, in the coordinates of
// the photographs. All four are CC0. The evening light comes from the window.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, cached, mix, wash } from "../kit";

const sienna = mix(C.proton, C.selfish, .44), umber = mix(C.ink, sienna, .31);
const gold = mix(C.energy, C.proton, .28), cream = mix(C.energy, C.paper, .72);
const skin = mix(C.proton, C.paper, .56), rose = mix(sienna, C.paper, .34);
const braid = mix(C.ink, C.machine, .23), jacket = mix(C.membrane, C.ink, .41);
const dusk = wash(umber, .37), light = wash(cream, .77);

function painted(c: Pen, contour: string, colour: string, shade: () => void) {
  const path = new Path2D(contour);
  fill(c, path, colour);
  c.save();
  c.clip(path);
  shade();
  grain(c, path, .22);
  c.restore();
  line(c, path, umber, 2);
}

// The same five petals on her hairpin and on the paper.
export function blossom(c: Pen, x: number, y: number, r: number) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  for (let i = 0; i < 5; i++) {
    const d = "M0 0C-1-.61-.33-1.23 0-.93C.32-1.22.9-.55 0 0";
    fill(c, d, i === 2 ? sienna : C.selfish);
    line(c, d, cream, .045);
    line(c, "M0 0L.06-.67", wash(cream, .51), .045);
    c.rotate(Math.PI * .4);
  }
  dot(c, 0, 0, .23, gold);
  dot(c, -.04, -.04, .13, C.paper);
  c.restore();
}

// https://pxhere.com/en/photo/52
function back(c: Pen) {
  c.scale(.6, .6);
  c.translate(0, -62);
  painted(c, "M376 532C457 599 467 678 483 762L520 960H-15L60 698Q81 573 262 502Z", gold, () => {
    bloom(c, 187, 739, 205, 287, C.selfish, .58, 39);
    bloom(c, 400, 900, 176, 92, C.ink, .53, 37);
    fill(c, "M232 791Q292 637 331 611Q300 722 323 827L357 888L353 803Q437 712 404 633L531 992H221Z", dusk);
    line(c, "M330 617Q323 687 347 757M315 746Q333 823 340 903M411 638Q417 716 395 744", light, 2);
  });
  painted(c, "M478 226L583 314Q545 472 430 513L455 614Q364 573 326 613L306 488Z", mix(rose, umber, .65), () => {
    bloom(c, 442, 504, 74, 59, gold, .53, 39);
  });
  fill(c, "M306 607Q354 568 411 587L455 655L418 668L348 643Z", gold);
  line(c, "M325 610Q363 578 417 596", sienna, 6);
  const hair = "M-30 940C41 762 1 730 117 528Q157 468 201 362C227 281 237 242 294 187C316 149 391 87 449 105Q479 119 505 128C569 169 616 178 614 337C611 471 606 508 695 579Q641 555 610 506Q618 566 689 620Q548 549 586 389Q518 501 583 631Q551 609 539 576Q571 674 485 768C530 668 473 631 476 506Q447 528 469 669Q425 612 419 511L364 543Q377 630 333 685Q349 633 337 587C306 626 283 688 281 748Q261 710 273 636Q197 734 201 915Z";
  painted(c, hair, braid, () => {
    bloom(c, 192, 518, 293, 352, C.ink, .86, 55);
    bloom(c, 551, 216, 190, 170, sienna, .49, 83);
    bloom(c, 581, 537, 136, 282, gold, .48, 89);
    fill(c, "M397 114Q317 139 275 288C251 439 156 462 40 867Q133 779 184 625C225 503 369 526 394 277Q428 188 462 128Q412 172 397 114", wash(C.ink, .69));
    const rng = brushRandom(263);
    for (let i = 0; i < 58; i++) {
      const x = 215 + i * 7 + rng() * 8, d = 495 - x;
      line(c, `M${421 + (x - 366) * .32} 87C${x} 172 ${x + 32} 351 ${x} 432C${x - d * .22} 570 ${x - d * .76 + 34 * rng()} 654 ${x - d} 859`,
        wash(i % 4 ? cream : C.ink, .05 + rng() * .125), .7 + rng() * 2.4);
    }
    line(c, hair, wash(gold, .68), 6);
  });
  line(c, "M359 124Q424 83 485 122M519 137Q667 210 600 440Q581 561 704 607M574 369C502 542 599 635 526 752M470 508Q467 649 492 710M611 244Q672 371 582 455", light, 3);
  line(c, "M250 247Q215 267 236 323M312 514C245 608 195 794 238 851M315 554Q254 718 269 862M349 538Q315 611 303 736M204 454C132 611 164 705 132 840M145 513Q32 741 14 843M203 401Q161 448 166 476", umber, 2.3);
  line(c, "M298 352L456 295", gold, 7);
  line(c, "M460 477C432 565 519 712 429 837M484 489Q474 588 493 660T451 818M535 433Q495 508 529 625T484 786", wash(umber, .72), 2.2);
  line(c, "M509 433C455 599 585 653 472 802M549 419C492 572 619 629 523 751M601 477Q606 595 676 632", wash(gold, .68), 2.7);
  blossom(c, 435, 300, 37);
  blossom(c, 389, 326, 21);
}

export function xiaoman(c: Pen, lift: number) {
  c.save();
  c.translate(127, 352);
  c.rotate(-.245 * lift);
  c.drawImage(cached("xiaoman", () => plate(446, 522, back)), -204, -245, 446, 522);
  c.restore();
}

// https://pxhere.com/en/photo/1025994. The seated man at left, reflected.
function father(c: Pen) {
  c.scale(.63, .63);
  c.translate(-44, -159);
  painted(c, "M65 764Q84 602 99 520Q66 427 126 415L176 381L213 379L374 386Q401 393 445 405Q469 412 488 548C521 621 522 679 501 764Z", jacket, () => {
    bloom(c, 134, 666, 280, 233, C.ink, .68, 213);
    bloom(c, 437, 425, 115, 173, C.reporterA, .61, 173);
    for (let j = 0; j < 49; j++) {
      line(c, `M${72 + j * 9} 411q29 119 7 335`, wash(C.water, .14), 2.1);
    }
    line(c, "M192 396Q280 568 349 428M204 394Q278 540 341 421", wash(C.ink, .72), 5);
  });
  painted(c, "M196 316L248 220L344 229Q381 270 378 292L371 312L374 335Q390 353 373 358Q379 366 373 375Q380 384 372 392Q378 411 360 418L331 428L329 448L297 496L224 401Z", skin, () => {
    bloom(c, 221, 378, 128, 159, umber, .84, 9);
    bloom(c, 363, 252, 41, 77, cream, .79, 8);
    bloom(c, 324, 367, 37, 21, sienna, .44, 18);
    fill(c, "M268 351Q314 377 333 413L360 421Q324 440 260 407L235 395L293 462L342 436L297 500L208 408L198 322Z", dusk);
    fill(c, "M283 345L328 351L350 322L337 311L315 327L274 315Z M350 327Q366 354 382 348L360 362L349 354Z", dusk);
    fill(c, "M338 382Q350 373 369 374Q392 383 363 393L338 389Z", rose);
    line(c, "M326 326Q346 302 357 315M351 351Q356 367 368 356M340 381Q359 384 374 375", umber, 3);
    line(c, "M344 388Q359 393 371 389M372 324L381 348M339 246Q366 254 375 290", light, 3);
  });
  const hair = "M228 383Q204 383 186 347C159 288 177 249 198 212Q211 189 241 195Q263 174 289 190Q332 185 345 213Q376 205 364 228L374 252L335 239C315 238 342 274 301 278Q279 282 282 345C245 314 208 325 228 383Z";
  painted(c, hair, C.ink, () => {
    bloom(c, 221, 212, 82, 42, C.machine, .48, 10);
    for (let j = 0; j < 6; j++)
      line(c, `M180 ${270 + j * 8}Q199 ${201 + j * 4} 264 ${217 + j * 6}Q292 ${227 + j * 6} 314 ${217 + j * 5}T350 ${228 + j * 3}`, wash(cream, .23), 1.6);
  });
  line(c, "M291 190Q308 180 350 215Q357 207 366 216Q351 232 370 244M309 245Q336 279 299 289M319 249Q345 274 323 288", umber, 2);
  fill(c, "M252 332C224 311 209 362 246 376Q267 386 258 362Z", rose);
  line(c, "M231 355Q233 327 244 339Q235 352 251 359", umber, 5);
  line(c, "M248 365L257 374M334 238L359 244", light, 2.7);
  for (const x of [349, 377]) {
    line(c, `M${x - 8} ${x === 349 ? 330 : 316}l10 -5`, C.ink, 4);
    dot(c, x, x === 349 ? 328 : 314, 3.7, C.ink);
  }
  const lenses = "M341 327Q345 316 365 314Q369 345 350 352Q339 355 341 327M372 310Q378 299 391 300Q391 332 378 335Q372 331 372 310";
  fill(c, lenses, wash(C.water, .14));
  line(c, lenses + "M365 318L373 311M341 329L256 325", C.ink, 4.8);
  line(c, "M349 343L357 323M383 323L386 308", light, 2.2);
  // Turned-back ribbing on the neck and a relaxed sleeve at the table.
  line(c, "M185 398Q266 592 357 440", C.ink, 23);
  line(c, "M185 398Q266 592 357 440", mix(jacket, C.water, .24), 14);
  painted(c, "M98 446C73 498 88 694 160 714Q233 723 439 712L438 625Q296 592 225 624Q183 423 135 419Z", jacket, () => {
    bloom(c, 240, 685, 183, 82, C.ink, .82, 17);
    line(c, "M140 622L196 601L169 626M115 444Q181 443 195 549M255 627Q295 617 399 638", wash(C.water, .37), 3);
    for (let j = 0; j < 8; j++) line(c, `M${398 + j * 6} 610v113`, wash(C.water, .26), 2);
  });
}

export function dad(c: Pen, nod: number) {
  c.save();
  c.translate(762, 398);
  c.rotate(-.05 * nod);
  c.scale(-1, 1);
  c.drawImage(cached("father", () => plate(312, 392, father)), -151, -326, 312, 392);
  c.restore();
}

// https://pxhere.com/en/photo/698820
function tapping(c: Pen) {
  c.scale(.57, .57);
  c.translate(-520, 450);
  const hand = "M543 415L565 385Q580 352 608 332L681 261Q708 243 736 218L800 152Q792 99 864 75L944 38L1640 -420L1878 -59L1101 269Q1086 283 1062 278L1010 311Q1002 356 984 359Q948 368 924 341Q900 342 861 349Q838 353 832 329Q820 295 817 274Q763 316 735 329Q678 372 645 382Q609 414 592 430Q570 437 549 432Q532 425 543 415Z";
  painted(c, hand, skin, () => {
    bloom(c, 753, 169, 232, 90, cream, .87, 4);
    bloom(c, 961, 291, 294, 101, sienna, .56, 54);
    bloom(c, 1115, 71, 197, 161, rose, .58, 12);
    bloom(c, 648, 350, 92, 46, rose, .7, 65);
    fill(c, "M571 437L621 395L672 363L719 327Q751 317 817 274Q869 251 905 246L939 246Q958 218 973 169Q930 234 896 234Q808 230 715 304L564 434Z", wash(sienna, .33));
    fill(c, "M816 275Q890 245 943 245Q882 318 927 342L863 356Z", wash(umber, .58));
    fill(c, "M857 334Q913 287 899 251L941 245L912 300Z", wash(umber, .66));
    fill(c, "M540 415Q539 423 553 426Q561 424 567 392Z", mix(C.paper, skin, .35));
    line(c, "M566 392Q563 425 553 426Q545 426 541 421M595 415Q611 398 634 382M674 280L688 298M687 267L696 283M694 260L704 278M800 152L829 120M866 223Q870 238 880 241", dusk, 2.1);
    line(c, "M862 324Q891 305 909 270Q918 248 893 249M921 340Q898 310 932 264L953 222", wash(umber, .87), 3);
    line(c, "M809 154Q860 93 984 55M581 362L697 260M711 254L775 199", light, 6);
  });
}

export function hand(c: Pen, x: number, y: number, lift: number) {
  c.save();
  c.translate(x + 32 * lift, y - 27 * lift);
  c.rotate(-.48 + .07 * lift);
  c.drawImage(cached("hand", () => plate(780, 514, tapping)), -21, -502, 780, 514);
  c.restore();
}

// https://pxhere.com/en/photo/876453. Turn the profile up to the star.
function singer(c: Pen) {
  c.scale(.61, .61);
  c.translate(-483, 114);
  painted(c, "M905 75C1009-67 1148 33 1120 153Q1091 238 986 210Z", braid, () => {
    bloom(c, 1034, 33, 118, 68, umber, .84, 34);
    for (let j = 0; j < 11; j++) line(c, `M948 ${46 + j * 12}Q1080 ${-66 + j * 13} 1110 ${93 + 9 * j}`, wash(cream, .21), 3);
  });
  line(c, "M968 27L1065 219", cream, 7);
  dot(c, 1066, 218, 13, gold);
  painted(c, "M607 169L619 211L626 222Q626 237 605 273Q592 293 619 306L627 326Q619 339 631 350L639 365L640 378Q651 391 650 412Q653 462 745 431Q777 507 755 560L692 624L915 561L985 515Q924 371 949 274L932 67Z", mix(rose, umber, .32), () => {
    bloom(c, 659, 298, 132, 165, skin, .79, 41);
    bloom(c, 617, 205, 59, 139, gold, .52, 822);
    fill(c, "M723 444Q805 421 881 303Q844 396 779 517L750 567Z M642 311Q671 303 638 269L661 305L646 317L613 306Z M630 186L696 198L731 221Q703 248 667 238Q694 256 742 232Q776 193 835 167L798 102Z", dusk);
    fill(c, "M625 341Q631 337 642 342L681 355Q662 356 655 370Q648 376 640 375L638 358Z", sienna);
    fill(c, "M628 349Q646 344 677 356Q664 356 650 365Q643 368 636 363Z", umber);
    fill(c, "M642 349Q653 349 662 354L646 358Z", light);
    line(c, "M624 299Q635 296 643 305M663 191Q677 185 697 195T726 204", umber, 2.5);
    fill(c, "M661 219Q663 194 681 203Q696 211 714 213Q686 223 661 219Z", mix(skin, C.paper, .74));
    fill(c, oval(671, 211, 9, 10), umber);
    dot(c, 667, 211, 6, C.ink);
    line(c, "M659 214Q662 196 677 201Q696 209 717 213M658 204L664 205", C.ink, 3.1);
    line(c, "M661 220Q677 222 691 217M695 209L713 213", umber, 2.2);
    dot(c, 665, 207, 2.5, cream);
    line(c, "M624 223Q628 235 606 273Q592 293 619 306M640 378Q651 391 650 412Q653 462 741 431M629 343L651 346", light, 5);
  });
  const hair = "M606 201C553 91 636 -74 779 -74C951 -92 1048 63 1007 218Q1002 282 942 314Q937 272 917 264C971 179 900 119 848 212Q833 274 765 311Q795 236 778 148Q704 176 634 190L625 178L624 195L606 201Z";
  painted(c, hair, C.ink, () => {
    bloom(c, 648, 121, 167, 121, umber, .85, 42);
    bloom(c, 784, -29, 163, 65, C.machine, .66, 23);
    const rng = brushRandom(41);
    for (let i = 0; i < 28; i++) {
      const x = 577 + i * 8 + rng() * 5;
      line(c, `M${x} 220Q${x - 34} 42 ${691 + i * 4} -77M${778 + i * 3} -79Q${858 + 21 * rng()} ${78 + i * 6} 1017 ${20 + i * 5}`, wash(cream, .07 + .1 * rng()), 1.45);
    }
    line(c, hair, wash(gold, .64), 7);
  });
  line(c, "M857 197C908 148 941 167 929 215Q913 269 874 268M885 198Q923 226 883 246", dusk, 9);
  line(c, "M775 69Q811 250 736 320M758 94Q802 256 712 340M798 109Q839 220 763 286M607 183L627 206M598 190L612 211", wash(umber, .74), 1.7);
  dot(c, 879, 278, 8, cream);
  painted(c, "M493 964L594 725L708 608Q708 561 764 546L752 569L916 489Q1022 491 1043 611L1000 962Z", mix(umber, sienna, .58), () => {
    bloom(c, 774, 593, 203, 127, C.paper, .54, 34);
    bloom(c, 895, 750, 156, 150, C.ink, .72, 84);
    fill(c, "M638 704L722 605Q798 565 906 551Q797 583 773 619L836 624L726 656L670 706L811 665L681 759Z", wash(jacket, .66));
    for (let row = 0; row < 8; row++) for (let i = 0; i < 9; i++) {
      const x = 559 + i * 62 + row % 2 * 31, y = 552 + row * 49;
      line(c, `M${x - 12} ${y}l12 -11l12 11l-12 11Z`, wash(cream, .71), 2);
      dot(c, x, y, 4, cream);
    }
    line(c, "M695 598Q744 589 900 501Q937 479 998 510", sienna, 19);
    line(c, "M711 609L823 545M595 726L707 611M936 555Q1018 623 942 820", light, 3);
  });
}

export function grandmother(c: Pen, mouthX: number, mouthY: number, breath: number) {
  c.save();
  c.translate(mouthX, mouthY);
  c.rotate(-.3 + .018 * breath);
  c.scale(-.77, .77);
  c.drawImage(cached("young", () => plate(426, 658, singer)), -91, -287, 426, 658);
  c.restore();
}
