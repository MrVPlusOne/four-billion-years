// Traced in the coordinates of two crops, origins (1180,180) and (610,550).
// Vassil, ZooParc de Beauval, 11 August 2019. Both photographs are CC0.
// https://commons.wikimedia.org/wiki/File:ZooParc_de_Beauval_Sarcophilus_harrisii_11082019_05_1199.jpg
// https://commons.wikimedia.org/wiki/File:ZooParc_de_Beauval_Sarcophilus_harrisii_11082019_07_1205.jpg
import { bloom, brushRandom, dot, fill, grain, line, type Pen } from "../../../sims/illustration";
import { C, wash } from "../../kit";
import { soft } from "../../thumbnail-kit";

const black = "#060811", coal = "#101625", blue = "#355a7b", frost = "#a8e6f9", ice = "#ecfcff";
const throat = "#290f24", wine = "#722538", gum = "#bd515b", pink = "#fb9690", shell = "#ffd7ad";

export function devils(c: Pen) {
  c.save();
  c.translate(454, 73);
  c.rotate(.025);
  c.scale(.734, .734);
  c.translate(-803, -298);
  left(c);
  c.restore();

  c.save();
  c.translate(513, 79);
  c.rotate(.375);
  c.scale(.563, .563);
  c.translate(-198, -519);
  right(c);
  c.restore();
}

function tint(c: Pen, d: string | Path2D, g: CanvasGradient, ...inks: string[]) {
  inks.forEach((ink, i) => g.addColorStop(i / (inks.length - 1), ink));
  c.fillStyle = g;
  c.fill(typeof d === "string" ? new Path2D(d) : d);
}

// Bleed one wash into the next, leaving the bristles for the last pass.
function light(c: Pen, x: number, y: number, rx: number, ry: number, angle: number, ink: string, strength: number) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(rx, ry);
  c.globalAlpha *= strength;
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, ink);
  g.addColorStop(.52, wash(ink, .57));
  g.addColorStop(1, wash(ink, 0));
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}

// Tapered groups follow the fall of the coat. A few longer guard hairs
// pick up the backlight beyond the silhouette. Each row gives the centre,
// radii and tilt of a tuft, then the length and bend of its hairs.
function fur(c: Pen, ink: string, opacity: number, patches: number[][]) {
  for (const [x, y, rx, ry, angle, length, bend] of patches) {
    const rand = brushRandom(x * 31 + y);
    const count = Math.round(7 * rx * ry / length);
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    for (let i = 0; i < count; i++) {
      const a = rand() * 2 * Math.PI, r = Math.sqrt(rand());
      const u = rx * r * Math.cos(a), v = ry * r * Math.sin(a);
      const dy = bend * (.7 + rand()) + .44 * (rand() - .5) + v * .17 / ry;
      const d = length * (.36 + rand() ** 2);
      const w = (.55 + rand() ** 3 * 3.1) * (length / 30) ** .5;
      const h = v + dy * d;
      const p = new Path2D();
      p.moveTo(u, v);
      p.quadraticCurveTo(u + d * .52, v + d * (dy - bend) / 2 + w, u + d, h);
      p.quadraticCurveTo(u + d * .52, v + d * (dy - bend) / 2 - w, u, v);
      fill(c, p, wash(ink, opacity * (1 - r ** 3) * (.13 + .85 * rand() ** 2)));
    }
    c.restore();
  }
}

function ear(c: Pen, path: string, x: number, y: number, scale: number) {
  const shape = new Path2D(path);
  tint(c, shape, c.createRadialGradient(x, y, 4, x, y, scale), "#ff8b62", "#ec5053", wine, coal);
  line(c, shape, wash(black, .8), 4);
  grain(c, shape, .42);
}

// The exposed enamel picks up the blue of the sky at each cusp.
function teeth(c: Pen, paths: [number, number, number, string][]) {
  for (const [x, y, r, d] of paths) {
    const p = new Path2D(d);
    line(c, p, wash(throat, .62), 2.1);
    tint(c, p, c.createRadialGradient(x, y, 1, x, y, r), ice, C.paper, shell, "#a05b4b");
    c.save();
    c.clip(p);
    light(c, x, y, r * .66, r * .23, -.79, ice, .94);
    fill(c, `M${x - r * .41} ${y + r * .28}q${r * .09} ${-r * .31} ${r * .44} ${-r * .41}q${-r * .23} ${r * .14} ${-r * .44} ${r * .41}`, wash(ice, .87));
    grain(c, p, .18);
    c.restore();
  }
}

function left(c: Pen) {
  ear(c, "M421 308Q413 287 424 268Q441 267 487 296Z", 427, 278, 37);
  const silhouette = new Path2D(`M-70 548Q68 495 253 450Q223 395 263 354Q302 323 371 309L465 289
    C521 272 556 274 602 274Q645 271 671 266L749 257Q808 246 804 297L796 329Q794 345 773 345
    Q711 346 681 393L632 430Q566 482 564 552Q563 598 639 658Q673 683 714 702Q739 731 677 739
    Q648 743 610 726C607 801 538 880 501 922Q510 1040 560 1180H-70Z`);
  tint(c, silhouette, c.createLinearGradient(448, 277, 483, 718), blue, coal, black, coal, black);
  c.save();
  c.clip(silhouette);
  light(c, 205, 501, 269, 112, -.23, blue, .56);
  light(c, 288, 575, 273, 127, -.92, blue, .31);
  light(c, 394, 481, 111, 55, -.92, blue, .47);
  light(c, 450, 357, 209, 93, -.28, black, .95);
  light(c, 450, 314, 182, 39, -.22, blue, .71);
  light(c, 442, 294, 247, 37, -.18, frost, .84);
  light(c, 579, 279, 110, 23, .07, frost, .75);
  light(c, 474, 426, 172, 69, -.71, blue, .43);
  light(c, 443, 539, 91, 40, -.73, black, .78);
  light(c, 649, 304, 115, 55, -.33, blue, .84);
  light(c, 683, 275, 101, 27, -.25, frost, .51);
  light(c, 548, 345, 77, 29, -.58, ice, .57);
  light(c, 697, 345, 143, 49, -.28, gum, .59);
  light(c, 620, 383, 121, 37, -.74, frost, .28);
  light(c, 536, 529, 109, 57, -1.19, "#df9590", .67);
  light(c, 620, 682, 189, 68, .74, "#f3825e", .81);
  light(c, 570, 679, 142, 54, .89, black, .78);
  light(c, 493, 795, 171, 50, -1.25, blue, .41);
  fur(c, black, .59, [
    [338,481,215,134,2.58,63,.17], [536,403,113,54,2.54,28,.08], [450,313,95,37,2.92,39,.12],
    [500,646,87,121,1.49,49,.16], [282,698,216,159,2.09,65,-.08], [625,333,48,33,2.52,21,.11],
  ]);
  fur(c, frost, .235, [
    [444,316,127,38,2.89,56,.14], [530,293,72,36,3.16,34,-.13], [610,307,53,29,2.94,29,.09],
    [512,381,85,31,2.61,38,.02], [482,417,92,53,2.32,52,.09], [428,475,49,32,1.95,29,.28],
    [339,544,124,75,2.37,78,-.1], [219,495,134,72,2.88,69,-.12], [520,655,91,42,1.17,56,.19],
    [542,536,66,46,2.29,33,-.13], [570,619,42,28,1.32,26,.21], [482,804,112,52,1.67,62,.12],
  ]);
  fur(c, shell, .51, [[538,534,54,26,2.32,18,.14], [609,653,58,14,1.14,21,.1], [641,367,43,20,2.76,19,-.25]]);
  grain(c, silhouette, .23);
  c.restore();
  line(c, "M277 341Q366 305 459 291Q538 269 602 276Q671 267 753 258", wash(frost, .76), 1.9);
  fur(c, ice, .72, [[396,304,85,12,2.94,39,.16], [520,281,70,11,3.08,36,.21], [610,278,41,8,3.32,19,.14]]);
  fur(c, shell, .68, [[596,664,44,14,1.09,23,.24], [672,729,45,7,3.05,21,-.52], [633,723,23,9,2.32,13,-.19], [682,732,26,6,2.07,13,.16]]);
  fur(c, blue, .53, [[236,456,111,25,2.82,48,.13], [589,755,44,19,1.84,37,.12]]);
  ear(c, "M252 449C232 396 204 358 251 325C286 302 322 338 377 341Q338 371 314 408L299 455Z", 262, 349, 93);
  fill(c, "M245 382Q280 401 323 372Q300 390 326 410Q279 443 245 382", wash(black, .7));
  fill(c, "M247 429Q239 386 270 394Q304 398 315 370Q320 345 345 348Q299 329 284 320Q316 325 378 339L312 394Q291 420 311 449Q274 430 247 429", wash(black, .41));
  line(c, "M228 371Q217 332 262 320Q285 315 325 332", frost, 3);
  line(c, "M233 354Q240 331 274 328Q292 327 326 346M250 422Q276 432 302 429", wash(pink, .55), 3);
  light(c, 304, 449, 82, 38, -.38, coal, .95);
  fur(c, black, .84, [[333,396,64,40,2.27,51,.14], [312,443,70,26,2.86,37,.23], [312,336,55,13,3.48,36,-.13], [259,391,34,27,3.82,15,.21]]);
  fur(c, pink, .64, [[267,367,30,25,3.19,14,-.1], [251,410,24,17,4.11,23,.15]]);
  fur(c, ice, .54, [[249,329,26,12,2.62,22,-.07], [271,425,40,21,3.59,23,.29]]);
  fur(c, black, .72, [[344,371,42,31,2.12,29,.06], [262,460,66,18,3.04,23,.11]]);
  // Far palate and the shadow beneath the folded tongue.
  const mouth = new Path2D("M752 340Q691 398 647 491L636 526L658 618Q696 647 688 678L714 711Q661 714 617 658Q541 602 549 540C546 485 625 390 688 361Z");
  tint(c, mouth, c.createLinearGradient(605, 435, 632, 695), wine, throat, throat, gum);
  tint(c, "M554 536Q586 422 717 372L656 470L638 516Z", c.createLinearGradient(576, 463, 660, 490), throat, gum, pink);
  fill(c, "M612 622Q645 615 664 617Q686 633 689 665L680 681C651 644 626 654 612 620Z", pink);
  fill(c, "M575 500Q587 455 626 446Q594 459 587 493Q594 474 611 458L601 490Q599 461 644 445Q623 455 614 508", wash(throat, .34));
  fill(c, "M614 459Q638 439 656 445L641 474Q642 451 653 449Q628 449 614 459M656 468Q647 481 644 506L639 501Z", wash(pink, .7));
  light(c, 603, 498, 55, 22, .02, throat, .76);
  light(c, 659, 651, 35, 19, .45, wine, .69);
  const tongue = new Path2D("M559 507C606 482 692 501 688 567Q690 611 653 627Q632 625 621 612Q657 618 640 576Q628 541 552 546Z");
  tint(c, tongue, c.createLinearGradient(651, 502, 590, 593), shell, pink, gum, wine, throat);
  c.save();
  c.clip(tongue);
  light(c, 607, 540, 95, 17, .44, wine, .66);
  light(c, 639, 528, 77, 31, .38, frost, .49);
  light(c, 661, 591, 26, 47, .44, wine, .5);
  bloom(c, 619, 540, 51, 21, gum, .33, 611);
  bloom(c, 648, 546, 26, 16, C.paper, .26, 13);
  stipple(c, 629, 544, 77, 50, .52, 1.18, 853);
  grain(c, tongue, .34);
  fill(c, "M571 518Q639 516 666 557Q622 521 571 518M593 514Q629 513 649 530Q631 517 593 514M680 556Q690 579 670 599Q681 580 680 556", wash(C.paper, .46));
  c.restore();
  fill(c, "M566 503C625 479 712 523 681 595C706 520 618 489 566 503M677 637Q694 663 685 666Q679 650 677 637", shell);
  fill(c, "M650 623Q664 629 672 646Q655 630 638 628M646 639Q668 648 675 666Q664 650 646 639", wash(ice, .67));
  teeth(c, [
    [772, 386, 49, "M729 345Q749 356 772 393Q786 405 773 368L760 342Z"],
    [682, 428, 37, "M657 415L711 369Q720 397 705 405Q705 419 694 418Q691 432 679 427L672 433Q669 450 654 442L642 440Z"],
    [615, 454, 20, "M611 435L624 430Q623 468 605 449Z"],
    [634, 435, 20, "M619 420L648 414L645 438Q634 441 624 443Q619 443 617 438Z"],
    [651, 421, 19, "M641 397L657 397L654 420Q649 429 637 418Z"],
    [663, 414, 25, "M654 391L675 384L670 413Q667 421 653 417Q649 417 650 414Z"],
    [673, 404, 20, "M675 375L683 378Q682 415 668 407L666 397Z"],
    [691, 393, 23, "M682 371L703 368L698 393Q697 400 681 392L678 389Z"],
    [710, 378, 18, "M698 362L716 357L714 380L703 381L694 377Z"],
    [741, 392, 47, "M711 358Q724 337 736 362Q759 430 737 396Q724 377 711 373Z"],
  ]);
  teeth(c, [
    [729, 665, 37, "M689 679Q715 675 731 658Q748 646 726 686L717 695Z"],
    [576, 576, 21, "M574 592Q550 560 571 562Q578 562 576 579Q591 574 577 597Z"],
    [594, 597, 22, "M591 615L575 594Q585 584 591 594Q603 580 600 606Q611 603 603 622Z"],
    [615, 622, 25, "M610 642L596 618L607 617Q622 607 622 627L623 639Z"],
    [636, 642, 29, "M628 658L616 637L630 638Q645 629 643 658L638 666Z"],
    [655, 667, 22, "M655 685Q629 651 654 661Q680 658 678 687L666 690Z"],
    [719, 696, 19, "M705 707L696 686L724 689Q734 699 719 706Z"],
    [702, 679, 34, "M669 702Q659 688 675 685Q693 681 706 667Q722 665 701 697Q694 708 669 702Z"],
  ]);
  const lip = "M717 710Q676 719 636 668C607 637 562 607 558 563Q556 487 616 424Q682 351 734 346";
  soft(c, 6, () => line(c, lip, wine, 23));
  tint(c, "M719 712Q681 714 644 669L595 617Q530 560 600 451Q658 367 727 346C685 336 603 418 565 491Q528 553 578 620L635 675Q687 728 719 712Z",
    c.createLinearGradient(594, 402, 582, 716), wine, pink, gum, pink);
  fill(c, "M714 711Q680 716 654 685Q673 713 714 711M558 576Q541 528 596 452Q553 518 558 576", shell);
  line(c, "M714 715Q677 726 636 676Q603 648 572 605Q566 596 560 569M598 440Q674 346 732 346", wash(throat, .65), 2.2);
  light(c, 643, 539, 87, 76, .13, "#ff6f21", .15);
  light(c, 607, 675, 66, 24, .77, "#ff6f21", .23);
  light(c, 675, 329, 100, 28, -.53, black, .41);
  light(c, 639, 325, 59, 15, -.18, frost, .43);
  fur(c, blue, .66, [[622,342,61,32,2.32,19,-.13], [644,300,60,22,3.07,26,.03]]);
  fur(c, frost, .49, [[654,282,53,12,3.07,19,.22], [673,317,42,19,2.84,12,.05]]);
  stipple(c, 686, 310, 70, 32, -.32, 1.5, 437);
  noseLeft(c);
  eye(c, 550, 343, 1);
  whiskers(c, [
    [649,311,538,253,464,312,2.4], [656,334,526,266,464,345,2.1], [636,341,555,332,490,313,1.7],
    [632,326,575,317,511,319,1.8], [640,351,573,366,533,418,1.65], [664,321,590,365,511,375,1.4],
    [683,311,639,252,634,212,1.4], [669,301,623,211,505,210,2.1], [643,296,565,166,517,153,1.7],
    [693,291,663,223,655,175,1.6], [661,283,642,239,607,201,1.25], [615,291,554,220,435,218,1.6],
    [432,477,392,432,269,445,.92], [424,489,302,489,230,497,1], [435,499,290,534,257,612,.93],
    [422,512,353,545,315,613,.95], [415,468,331,425,308,407,.86],
  ]);
}

// The longest whiskers sweep over the forehead. Keep the lit edge down to
// a hairline at the tip, with its dark side visible against the sky.
function whiskers(c: Pen, points: number[][]) {
  for (const [x, y, a, b, u, v, w] of points) {
    if (w > 1) {
      light(c, x, y, 12, 8, .2, frost, .68);
      light(c, x + 1, y + 3, 9, 6, 0, black, .79);
      dot(c, x, y, 1.22, wash(coal, .64));
    }
    const length = Math.hypot(x - u, y - v);
    const dx = (v - y) / length * w, dy = (x - u) / length * w;
    const shaft = new Path2D();
    shaft.moveTo(x + dx * .38, y + dy * .38);
    shaft.quadraticCurveTo(a + dx, b + dy, u, v);
    shaft.quadraticCurveTo(a - dx, b - dy, x - dx * .38, y - dy * .38);
    fill(c, shaft, wash(black, .79));
    const edge = new Path2D();
    edge.moveTo(x, y);
    edge.quadraticCurveTo(a + dx * 1.25, b + dy * 1.25, u, v);
    edge.quadraticCurveTo(a, b, x, y);
    fill(c, edge, wash(ice, .85));
  }
}

// Pores catch a pinprick of cool light above the little pit.
function stipple(c: Pen, x: number, y: number, rx: number, ry: number, tilt: number, size: number, count: number) {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  const rand = brushRandom(x + count);
  for (let i = 0; i < count; i++) {
    const a = 2 * Math.PI * rand(), d = Math.sqrt(rand());
    const u = rx * d * Math.sin(a), v = ry * d * Math.cos(a);
    const s = (.21 + .79 * rand() ** 2) * size;
    c.save();
    c.translate(u, v);
    c.scale(s, s);
    c.globalAlpha = (.05 + .29 * rand()) * (1 - d ** 4);
    fill(c, "M-1 0Q-1-1 0-1Q.8-.9 1 0L.34.8Q-1 1-1 0", black);
    fill(c, "M-1 .1Q-1-1 0-1.25Q.9-1 1-.1Q0-1-1 .1", ice);
    c.restore();
  }
  c.restore();
}

function noseLeft(c: Pen) {
  const nose = new Path2D("M717 264C761 249 813 244 803 305L795 330Q786 351 758 330Q741 323 733 307Q746 300 740 288Z");
  light(c, 743, 304, 59, 40, -.02, black, .8);
  tint(c, nose, c.createLinearGradient(779, 253, 790, 336), frost, blue, coal, black);
  light(c, 744, 278, 36, 27, -.32, blue, .78);
  fill(c, "M728 277Q750 283 767 276Q791 266 786 295Q780 308 754 291Q747 285 728 277Z", black);
  fill(c, "M743 285C761 288 778 312 788 288Q789 321 743 285", blue);
  fill(c, "M750 291Q776 305 784 295Q779 309 750 291M724 277Q743 282 755 278Q750 282 724 277", wash(frost, .75));
  c.save();
  c.clip(nose);
  light(c, 799, 289, 16, 46, -.1, black, .84);
  stipple(c, 759, 287, 47, 42, -.42, 1.73, 567);
  stipple(c, 754, 303, 49, 29, .12, .95, 340);
  c.restore();
  fill(c, "M748 258Q799 245 801 290L794 278L793 292L789 280Q786 263 748 258M782 302Q787 300 786 296Q789 301 782 302", ice);
  fill(c, "M752 321Q774 330 790 315Q781 341 752 321", wash(wine, .56));
  line(c, "M765 344Q795 345 797 321", shell, 2.1);
}

function eye(c: Pen, x: number, y: number, side: number) {
  c.save();
  c.translate(x, y);
  c.scale(side, Math.abs(side));
  light(c, 4, -15, 72, 32, -.39, black, .64);
  light(c, 0, 8, 45, 22, -.43, shell, .47);
  fill(c, "M-44 25C-30-19 6-24 39-18Q15-19 8-17Q-21-13-44 25Z", black);
  fill(c, "M-39 16C-29-2-3-27 36-9Q4-24-24 2ZM-32 13Q11 17 36-9Q18 12-32 13", frost);
  fur(c, black, .69, [[24,-24,32,10,3.1,20,-.14], [7,19,36,9,2.64,10,.11]]);
  const eye = new Path2D("M-29 10Q-14-16 26-6Q13 8-3 10Q-18 11-29 10Z");
  line(c, eye, black, 4.8);
  fill(c, eye, black);
  fill(c, "M-51 25Q-27 5-30 3Q-8-19 24-8Q-16-21-51 25M31-17Q29 6-14 14Q14 12 31-7Z", wash(black, .74));
  c.clip(eye);
  const iris = new Path2D();
  iris.arc(0, 0, 16, 0, 7);
  tint(c, iris, c.createRadialGradient(0, 6, 2, 2, -3, 17), "#ffba38", "#bf5a20", "#542a26", black);
  dot(c, 4, -2, 10, black);
  fill(c, "M-16 1Q0-5 25 0V-13H-22Z", wash(blue, .78));
  dot(c, 5, -4, 4.5, ice);
  dot(c, 12, -1, 1.7, frost);
  line(c, "M-12 9Q-3 12 7 8", shell, .95);
  c.restore();
}

function right(c: Pen) {
  ear(c, "M661 311Q749 210 773 257L773 317Z", 748, 263, 71);
  const silhouette = new Path2D(`M1530 222Q1113 310 965 403L853 355Q799 303 729 293Q648 241 620 346
    C561 372 445 348 416 415Q393 452 306 461L229 484Q167 509 231 581Q261 629 334 629L425 633
    Q543 650 653 766Q680 819 643 869L538 996Q503 1015 542 1034Q593 1033 659 961Q705 1053 749 1177L801 1420H1500Z`);
  tint(c, silhouette, c.createLinearGradient(580, 340, 721, 857), blue, coal, black, coal, black);
  c.save();
  c.clip(silhouette);
  light(c, 835, 871, 235, 89, -1.19, blue, .25);
  light(c, 1103, 554, 245, 160, -.19, blue, .35);
  light(c, 768, 535, 271, 144, .33, blue, .62);
  light(c, 608, 474, 185, 57, .02, black, .81);
  light(c, 506, 376, 191, 64, -.38, frost, .61);
  light(c, 733, 285, 159, 62, .28, frost, .77);
  light(c, 684, 393, 133, 49, -.21, blue, .8);
  light(c, 587, 617, 175, 73, .57, blue, .5);
  light(c, 789, 636, 43, 93, -.12, frost, .33);
  light(c, 741, 771, 142, 59, .99, "#da987f", .54);
  light(c, 654, 933, 173, 52, -.91, "#ffa875", .74);
  light(c, 391, 559, 184, 96, .44, blue, .89);
  light(c, 372, 611, 182, 86, .28, "#c26856", .72);
  light(c, 391, 455, 153, 64, -.22, frost, .58);
  light(c, 438, 541, 93, 48, 1.02, ice, .55);
  light(c, 571, 470, 36, 21, -.75, frost, .53);
  light(c, 548, 536, 79, 39, .37, ice, .59);
  fur(c, black, .68, [
    [547,455,139,62,-.5,52,.17], [801,695,171,106,.81,64,-.18], [724,513,161,113,.29,65,.14],
    [573,602,142,76,.42,47,-.12], [803,918,175,129,1.34,68,.23], [979,688,192,153,.18,71,.1],
  ]);
  fur(c, frost, .24, [
    [529,392,111,36,-.36,52,.18], [662,345,93,49,-.65,65,.12], [744,331,85,48,-.09,56,-.07],
    [667,520,119,63,.11,51,.19], [804,598,87,68,.35,77,-.16], [765,637,57,31,.73,26,-.09],
    [589,619,138,72,.45,62,.07], [784,770,126,49,.68,47,-.18], [995,679,169,154,.66,84,.1],
    [1034,395,106,61,-.29,49,-.1], [914,938,176,97,1.17,86,.15], [594,480,51,24,-.32,26,-.08],
  ]);
  fur(c, shell, .51, [[669,720,82,34,.62,27,.14], [721,795,63,43,.45,38,.34], [670,883,38,21,.24,28,-.32]]);
  grain(c, silhouette, .22);
  c.restore();
  line(c, "M229 484L306 461Q393 452 416 415C445 348 561 372 620 346Q648 241 729 293", wash(frost, .72), 2);
  fur(c, ice, .76, [[479,382,83,15,2.72,34,.4], [578,360,65,12,6,32,.18], [662,296,48,20,3.06,27,.24], [747,303,51,22,6.61,28,-.28], [682,300,39,15,5.73,22,.14], [792,328,48,14,.35,28,.17]]);
  fur(c, shell, .76, [[580,1018,49,14,2.39,16,-.51], [642,968,58,18,1.98,23,-.59], [609,994,36,17,2.15,16,-.59]]);
  fur(c, blue, .61, [[678,1007,42,27,1.23,42,-.17], [1088,350,138,18,5.83,49,-.14]]);
  ear(c, "M800 447C825 311 953 294 960 395Q954 429 962 463Q961 505 937 521L887 485Q862 449 800 447Z", 909, 393, 120);
  fill(c, "M810 455Q889 377 880 450L908 436Q898 474 869 485Z", wash(black, .7));
  fill(c, "M825 444C858 336 908 328 933 341Q901 316 852 342Q805 370 803 440L856 464L893 511Q924 530 948 512Q907 516 897 455Q859 425 825 444Z", wash(black, .55));
  line(c, "M808 428C816 355 908 292 949 358", frost, 3.4);
  line(c, "M825 397Q860 345 916 346M883 450Q895 407 856 422", wash(pink, .67), 4.3);
  light(c, 855, 468, 99, 61, .49, coal, .97);
  fur(c, black, .92, [[855,470,65,39,.77,64,-.18], [888,486,71,18,.45,39,.24], [846,397,39,22,-.99,52,.13]]);
  fur(c, pink, .69, [[908,400,44,44,-.26,22,.06], [914,476,39,22,-.12,27,.23]]);
  fur(c, frost, .69, [[867,343,57,11,-.44,22,.13], [927,349,34,9,.6,24,.06], [958,453,54,8,1.46,18,.22]]);
  const mouth = new Path2D("M368 622Q522 615 672 735Q736 823 653 902Q598 1024 525 1023L525 940Q535 885 545 773Q547 749 503 671Z");
  tint(c, mouth, c.createLinearGradient(572, 632, 617, 973), gum, throat, throat, wine);
  tint(c, "M535 844C521 884 542 904 513 963L503 999Q566 1028 626 900L640 853Z",
    c.createLinearGradient(524, 891, 592, 939), gum, pink, wine);
  light(c, 595, 854, 73, 34, .01, throat, .86);
  light(c, 554, 946, 66, 36, -.93, shell, .6);
  fill(c, "M522 980Q544 922 566 919Q541 945 522 980M547 964Q561 921 580 916L563 938Q577 927 584 926L558 950Z", wash(ice, .61));
  const tongue = new Path2D("M568 685L634 745C566 775 552 821 618 841Q568 889 525 838Q473 766 568 685Z");
  tint(c, tongue, c.createLinearGradient(510, 771, 604, 816), shell, pink, gum, wine);
  c.save();
  c.clip(tongue);
  light(c, 582, 742, 91, 43, -.98, frost, .52);
  light(c, 597, 789, 61, 25, -1.1, throat, .62);
  light(c, 560, 847, 43, 32, .21, pink, .54);
  bloom(c, 571, 781, 33, 54, wine, .28, 86);
  bloom(c, 550, 759, 25, 29, pink, .47, 11);
  stipple(c, 563, 778, 95, 65, -1.33, 1.26, 1032);
  grain(c, tongue, .31);
  fill(c, "M559 720Q500 799 558 849Q516 793 559 720M548 782Q553 756 581 747Q551 766 548 782M565 840L577 852Q566 849 565 840", wash(C.paper, .62));
  c.restore();
  fill(c, "M542 717Q470 790 540 856Q481 790 542 717", shell);
  teeth(c, [
    [273, 638, 27, "M267 611Q262 640 272 642Q279 646 285 616Q273 612 267 611Z"],
    [325, 660, 38, "M319 628Q317 650 320 671Q326 681 340 644L351 623Q338 618 319 628Z"],
    [431, 651, 28, "M402 622L411 648L422 648Q425 663 448 656L461 628Z"],
    [470, 666, 26, "M442 631Q450 672 460 669L466 665L467 673L474 674L483 670L494 671L508 658L482 636Z"],
    [512, 669, 17, "M497 644Q491 672 511 678Q526 692 537 682L544 665Z"],
  ]);
  teeth(c, [
    [525, 931, 26, "M542 909Q534 914 522 919Q516 927 527 937Q545 940 542 909Z"],
    [527, 953, 22, "M537 930Q510 950 525 958Q539 961 537 930Z"],
    [477, 964, 51, "M527 955Q502 967 469 954Q458 952 463 966Q486 992 508 991Q520 988 527 955Z"],
    [637, 807, 37, "M670 807Q651 778 635 795L631 808Q618 816 636 826L670 828Z"],
    [626, 841, 44, "M667 840Q656 813 645 823L637 822L628 831Q604 836 616 849L608 855Q619 868 643 869Z"],
    [609, 889, 40, "M643 882L635 869L617 865L611 873L598 876L600 887Q592 889 606 905L625 909Z"],
    [594, 914, 34, "M625 917Q622 906 605 899L596 906Q579 902 584 922Q582 932 598 943Q617 944 625 917Z"],
    [578, 954, 26, "M600 954Q601 934 582 934Q560 943 563 955Q550 973 570 983Q586 983 600 954Z"],
    [510, 1006, 28, "M532 1016Q506 1025 498 1014Q496 1009 506 1005Q484 1004 505 995Q497 993 503 989L527 985L537 1007Z"],
    [533, 992, 40, "M571 999Q574 963 552 981Q534 991 518 987Q501 987 520 1009Q544 1028 571 999Z"],
  ]);
  const lip = "M392 627C484 611 509 658 612 710C702 762 716 829 654 893Q623 920 594 982Q570 1023 531 1023";
  soft(c, 8, () => line(c, lip, wine, 26));
  tint(c, "M383 628C480 631 551 704 614 735Q719 829 642 886Q603 942 594 970Q571 1022 531 1023Q565 1041 616 964L680 880Q744 772 623 701Q501 619 383 628Z",
    c.createLinearGradient(515, 650, 650, 1012), wine, gum, pink, gum, wine);
  fill(c, "M545 1024Q584 1001 597 967Q577 1017 545 1024M625 914Q718 812 660 754Q730 819 625 914", pink);
  line(c, "M526 1025Q562 1041 616 964L680 880Q727 818 682 767Q671 730 601 688", wash(throat, .56), 2.9);
  light(c, 571, 866, 85, 67, -.57, "#ff6f21", .19);
  light(c, 635, 934, 71, 37, -.76, "#ff6f21", .3);
  light(c, 335, 563, 125, 58, .14, black, .63);
  light(c, 369, 493, 103, 32, .33, frost, .32);
  light(c, 396, 587, 80, 39, .27, wine, .55);
  fill(c, "M310 465C423 403 461 503 548 496Q491 479 438 455Q396 436 310 465", wash(black, .57));
  fill(c, "M277 618Q326 634 367 620Q396 629 437 628Q500 640 540 669Q494 631 481 627Q437 617 396 612Q363 602 327 619Q307 626 277 618", wash(throat, .56));
  fur(c, blue, .66, [[447,470,93,31,.55,21,-.03], [458,598,79,33,.43,29,.21]]);
  fur(c, frost, .38, [[351,463,68,19,3.04,18,.34], [429,500,44,24,.32,15,.07]]);
  stipple(c, 366, 541, 112, 65, .39, 1.9, 783);
  noseRight(c);
  eye(c, 553, 532, -1.15);
  whiskers(c, [
    [452,517,472,405,587,340,1.9], [425,532,372,385,441,250,2.1], [410,503,314,305,235,300,1.65],
    [391,518,258,266,188,258,2.1], [347,509,230,344,126,371,1.9], [373,490,380,258,321,192,2],
    [444,553,529,475,655,494,1.8], [461,568,625,596,752,654,2.4], [453,589,535,630,728,704,2],
    [430,572,585,680,711,748,1.9], [407,590,413,658,464,757,1.95], [389,568,394,639,377,701,1.5],
    [391,542,320,532,277,494,1.4], [365,545,248,415,144,440,1.8], [344,566,284,561,236,536,1.5],
    [780,605,895,504,1071,533,1], [785,631,931,595,1126,673,.93], [789,644,919,650,1008,734,.94],
    [791,658,941,732,1031,892,1], [782,675,928,789,942,854,.85],
  ]);
}

function noseRight(c: Pen) {
  const nose = new Path2D("M273 473Q182 484 201 534Q217 586 261 583Q303 577 272 549Q263 542 291 515Q267 509 273 473Z");
  light(c, 280, 534, 67, 68, -.63, black, .77);
  tint(c, nose, c.createLinearGradient(234, 474, 236, 582), frost, blue, coal, black);
  light(c, 247, 519, 51, 20, -.21, blue, .73);
  fill(c, "M301 514Q281 516 259 524C189 505 224 567 255 554Q274 522 301 514Z", black);
  fill(c, "M221 542Q226 568 266 548Q282 552 269 568Q218 578 221 542Z", blue);
  light(c, 257, 558, 31, 13, -.27, frost, .54);
  c.save();
  c.clip(nose);
  light(c, 212, 538, 21, 44, -.51, black, .91);
  stipple(c, 258, 512, 57, 40, -.31, 2.35, 427);
  stipple(c, 244, 555, 47, 32, .28, 1.49, 280);
  c.restore();
  fill(c, "M204 508Q213 481 270 475L249 481L221 495L215 504Z M231 521Q244 529 264 521Q248 530 231 521M232 550Q235 557 253 557Q232 562 232 550", ice);
  fill(c, "M201 524Q214 578 271 582Q239 595 222 574Q196 543 201 524", wash(wine, .68));
  line(c, "M216 562Q226 585 259 605", wash(shell, .84), 1.9);
  dot(c, 267, 553, 2.4, ice);
}
