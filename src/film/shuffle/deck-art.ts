// The same profile opens and closes the story. Its outline and divisions
// of light follow the 800 × 1131 print of PxHere 750431 (CC0).
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, faded, ground, mix, wash } from "../kit";

const night = mix(C.ink, C.membrane, .22), slate = mix(C.machine, C.membrane, .25);
const head = new Path2D(`M30 1160L45 976Q45 934 98 904C60 784 117 620 109 515
  C104 354 150 102 286 54C384 10 465 7 511 62Q551 103 525 158
  Q546 181 569 265Q576 294 568 312Q560 355 578 376Q596 403 618 425
  C636 446 626 461 600 472Q585 478 602 498C610 507 605 526 592 530
  Q604 546 594 558Q575 570 586 592C595 626 573 646 540 643L503 640
  Q519 744 541 814L556 907Q588 919 594 993L642 1160Z`);
const face = new Path2D(`M476 118C407 243 524 470 468 621Q507 662 642 646V184L525 158Q500 130 476 118Z`);
const hair = new Path2D(`M76 884C143 636 162 221 373 32L573 22L549 173L525 158Q500 130 476 118
  C404 243 533 476 468 621C486 833 384 856 368 1087L340 1137H93Z`);
const brow = "M433 297Q486 251 538 276Q556 286 549 305Q525 272 486 283Z";
const eye = "M468 349Q502 334 528 331Q521 343 530 359Q506 358 468 349Z";

function light() {
  return cached("reader", () => plate(360, 560, c => {
    c.scale(.5, .5);
    c.clip(head);
    fill(c, head, slate);
    fill(c, face, mix(C.paper, C.energy, .12));
    bloom(c, 453, 607, 210, 186, night, .6, 6);
    bloom(c, 590, 511, 140, 140, C.paper, .71, 8);
    bloom(c, 526, 261, 77, 112, C.paper, .72, 9);
    fill(c, "M451 281Q535 244 562 300Q518 278 497 301L450 347Z M463 324Q509 310 534 331L526 351Q532 370 549 372Q482 361 453 379Z", wash(night, .18));
    bloom(c, 466, 337, 65, 57, night, .45, 59);
    bloom(c, 563, 412, 24, 39, night, .27, 7);
    fill(c, "M578 408C542 425 539 469 566 472Q570 448 606 447Q594 430 578 408Z", wash(night, .27));
    fill(c, "M570 464Q586 442 609 456Q605 466 593 468Z", wash(night, .84));
    line(c, "M594 443Q610 439 619 444", wash(C.paper, .73), 4.1);
    fill(c, "M540 537Q547 526 564 525L604 509L607 520L592 530Q604 551 590 560Q557 556 540 537", wash(night, .28));
    line(c, "M542 536Q562 532 573 531T593 530", night, 2.5);
    line(c, "M549 545Q574 557 592 553", wash(C.card, .52), 2.3);
    line(c, "M594 559Q577 565 559 556", wash(night, .31), 4.1);
    fill(c, brow, mix(C.ink, C.machine, .2));
    for (let i = 0; i < 12; i++) line(c, `M${517 + i * 3} ${271 + i * i * .14}q8 3 3 17`, wash(night, .55), 1.9);
    fill(c, eye, C.paper);
    fill(c, "M507 335Q501 345 510 356L520 357Q526 349 523 332Z", C.ink);
    dot(c, 514, 342, 2.8, C.paper);
    line(c, "M469 348Q505 333 529 331Q538 333 544 328", night, 6.3);
    line(c, "M472 349Q509 357 531 359M488 330Q511 319 526 323", night, 2.3);
    for (let i = 0; i < 7; i++) line(c, `M${518 + 2 * i} 333q8 0 ${14 + i} ${i * 2 - 9}`, night, 1.6);
    fill(c, hair, night);
    fill(c, "M470 640L507 645Q523 825 566 915L486 934Q463 812 470 640", night);
    fill(c, "M106 878Q183 653 240 560Q100 1011 314 1070L386 1130H0Z", wash(C.ink, .72));
    bloom(c, 276, 737, 183, 418, C.membrane, .53, 42);
    bloom(c, 342, 232, 161, 206, C.machine, .69, 2);
    bloom(c, 250, 55, 155, 104, C.energy, .37, 5);
    bloom(c, 360, 681, 108, 188, C.ink, .31, 71);
    bloom(c, 446, 586, 32, 123, C.ink, .34, 14);
    fill(c, "M368 1131L403 1027L463 1002L457 952L485 936L565 984L620 1131Z", wash(C.paper, .56));
    const rnd = brushRandom(872);
    for (let i = 0; i < 112; i++) {
      const x = 302 + rnd() * 178, y = 18 + 95 * rnd();
      line(c, `M${x} ${y}C${x - 175} 354 ${x - 195} 548 ${x - 248} ${770 + 318 * rnd()}`,
        wash(i % 3 ? C.water : C.ink, .05 + .15 * rnd()), 1 + 4 * rnd());
    }
    for (let i = 0; i < 25; i++) {
      const x = 448 + rnd() * 31;
      line(c, `M${x} 99C${x - 76} 225 ${x + 132} 558 ${x - 122} 825`, wash(C.ink, .39), 1 + 2 * rnd());
    }
    grain(c, head, .39);
  }));
}

// Draw the mosaic underneath the ink so that the dry brush still follows
// the hair and the important lights of the face stay open.
export function reader(c: Pen, x: number, y: number, scale: number, weave = 0, cards?: () => void) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.translate(-170, 0);
  c.drawImage(light(), 0, 0, 360, 560);
  c.scale(.5, .5);
  if (cards) {
    c.save();
    c.clip(head);
    c.scale(2, 2);
    faded(c, weave * .81, cards);
    c.restore();
    faded(c, weave, () => {
      c.save();
      c.clip(face);
      c.scale(2, 2);
      c.globalAlpha *= .82;
      c.drawImage(light(), 0, 0, 360, 560);
      c.restore();
    });
  }
  for (let i = 0; i < 11; i++) {
    const x = 464 - i * 4;
    line(c, `M${x} 121C${x - 81} 309 ${x + 145} 542 ${x - 113} ${801 + 74 * Math.sin(4.1 * i)}`, wash(C.ink, .43), 1.8);
    line(c, `M${298 + i * 7} 60Q${73 + i * 9} 191 ${88 + i * 7} ${691 + 127 * Math.cos(i * 2)}`, wash(C.water, .29), 1.6);
  }
  line(c, head, night, 4);
  line(c, "M244 76Q90 221 109 507M103 574Q67 782 88 852M473 115Q463 149 466 204", wash(night, .58), 1.7);
  c.restore();
}

// Wading in the shallows. Outside two after PxHere 1413405 at 1200 × 1200,
// the middle one after PxHere 13067 at 1200 × 805 (both CC0).
const children = [
  { x: 516, foot: 665, scale: .46, outline: `M491 676L488 649Q469 634 495 628L500 618
    Q494 601 506 579Q515 563 498 549L475 519Q470 513 466 493L461 490L463 482Q457 465 460 445
    Q442 431 430 408Q423 398 438 377L475 330Q481 322 517 304L509 293L510 277L503 270L511 256
    C499 258 500 277 466 291Q479 262 510 253L526 222Q546 204 555 218Q582 217 592 245
    Q615 249 599 281L589 291Q587 312 579 315L564 330Q594 341 575 366L587 422Q590 436 576 456
    Q600 461 571 494Q571 504 561 509Q571 536 564 567Q568 582 555 592L527 626L526 650L514 654L525 670Z
    M470 428L471 382L456 396Z`, shade: "M459 431L519 437L565 491L515 535L468 510Z M487 344L533 353L506 456L469 456Z" },
  { x: 607, foot: 578, scale: .69, outline: `M562 581Q567 540 578 522L570 519L572 504L570 489L573 477
    Q559 478 562 456Q552 425 558 392L546 389Q553 343 586 333L584 326Q560 335 561 316
    Q542 315 554 299Q548 289 561 280Q551 264 574 264Q576 247 592 255Q602 244 610 258
    Q632 254 632 278Q642 288 631 293Q637 304 627 305Q627 323 618 329Q636 331 649 345L672 376L660 386
    Q665 423 661 445Q677 462 657 484Q670 501 660 509L662 517L672 522L669 531L663 534L667 584L650 584
    L642 551Q632 549 632 538L627 530L618 496L610 504Q617 526 601 529L582 581Z`,
    shade: "M536 364L673 350V389L550 408ZM558 418L666 403V413L559 429ZM567 452Q609 411 672 451L697 525L568 508Z" },
  { x: 810, foot: 673, scale: .44, outline: `M736 678L739 661L725 633Q699 614 727 608L770 592Q789 576 796 576L796 563
    Q769 559 778 550L758 516Q745 516 745 493L737 470L738 446L736 434L742 430Q707 402 724 371
    L718 365L749 327Q744 306 773 289L789 275Q812 275 818 256Q802 234 818 236Q816 213 829 196
    Q841 181 853 185Q878 169 890 187Q909 202 907 240L900 246L885 270Q881 282 869 290
    Q886 300 884 373Q883 382 871 385Q876 407 878 452L881 504L874 518L864 520L865 538L870 543
    L872 563L858 568Q862 582 846 590L821 601L815 642L823 678H791L785 614L761 624Q739 634 762 660V679Z
    M852 466L861 479L863 463L857 446Z`, shade: "M701 368L793 272L881 286L897 366L843 380L851 444L727 472L740 378Z" },
];

function shore() {
  return cached("shore", () => plate(960, 540, c => {
    c.drawImage(ground(), 0, 0, 960, 540);
    bloom(c, 765, 268, 394, 170, C.energy, .24, 21);
    bloom(c, 98, 182, 416, 104, C.membrane, .17, 18);
    dot(c, 625, 262, 41, C.card);
    for (let j = 0; j < 2; j++) {
      const rnd = brushRandom(712 + j);
      const p = new Path2D("M0 345");
      for (let x = 0; x <= 975; x += 15) p.lineTo(x, 288 + j * 19 - 21 * Math.cos(x / 161 - j) + 9 * rnd());
      p.lineTo(975, 345);
      fill(c, p, wash(slate, .28 + j * .16));
      grain(c, p, .42);
    }
    const water = new Path2D("M0 330H960V540H0Z");
    c.clip(water);
    fill(c, water, C.water);
    bloom(c, 316, 516, 711, 139, slate, .64, 5);
    bloom(c, 819, 495, 415, 175, C.membrane, .43, 78);
    bloom(c, 621, 425, 122, 210, C.energy, .32, 41);
    const rnd = brushRandom(8032);
    for (let i = 0; i < 390; i++) {
      const x = 1010 * rnd() - 50, y = 330 + 220 * rnd() ** 1.3;
      line(c, `M${x} ${y}q${11 + rnd() * 20} ${2 * rnd()} ${12 + 108 * rnd()} 0`,
        wash(i % 3 ? night : C.card, .06 + rnd() * .25), .6 + (y - 330) * .018 * rnd());
    }
    grain(c, water, .38);
  }));
}

export function shallows(c: Pen, t: number) {
  c.drawImage(shore(), 0, 0, 960, 540);
  for (let i = 0; i < 86; i++) {
    const x = 621 + (50 + i) * Math.sin(i * 22.7), y = 333 + i * 2.5;
    line(c, `M${x} ${y}h${4 + i * .28}`, wash(C.card, .48 + .42 * Math.cos(i * 8 + t * 2)), 2 + i * .02);
  }
}

export function child(c: Pen, t: number, i: number, x: number) {
  const { foot, scale, outline, shade, x: cx } = children[i];
  const figure = cached("wading" + i, () => plate(156, 320, q => {
    q.translate(78, 320);
    q.scale(scale, scale);
    q.translate(-cx, -foot);
    const p = new Path2D(outline);
    q.clip(p, "evenodd");
    fill(q, p, night);
    fill(q, shade, slate);
    bloom(q, cx + 13, foot - 382, 105, 199, C.membrane, .51, i + 19);
    bloom(q, cx - 62, foot - 321, 78, 245, C.ink, .72, i + 25);
    const side = i === 2 ? -1 : 1;
    bloom(q, cx + side * 66, foot - 410, 61, 210, C.energy, .25, i + 51);
    bloom(q, cx + side * 75, foot - 440, 56, 132, C.energy, .19, i + 32);
    bloom(q, cx + side * 44, foot - 105, 52, 86, C.membrane, .34, i + 73);
    grain(q, p, .46);
    line(q, p, night, 5);
  }));
  c.save();
  c.translate(x, [445, 450, 458][i]);
  c.drawImage(figure, -78, -320, 156, 320);
  c.scale(1, -1);
  const k = figure.width / 156;
  for (let h = 0; h < 110; h += 5) {
    const dx = Math.sin(h * 21 + t * 1.9 + i) * (2 + h * .1);
    faded(c, .63 - h * .003, () => c.drawImage(figure, 0, k * (315 - h), 156 * k, 5 * k, dx - 78, -h - 5, 156, 5));
  }
  for (let n = 0; n < 5; n++) {
    const w = 31 + 6 * n + 7 * Math.sin(2.3 * n + t);
    line(c, `M${-w} ${-4 * n}q${w} -3 ${w * 2} 0`, wash(C.water, .65), 1.2);
  }
  c.restore();
}
