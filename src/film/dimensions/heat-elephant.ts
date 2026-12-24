// Laurent Marx, Elephant in Africa (CC0), Wikimedia Commons file
// Elephant_in_Africa_(37478786891).jpg. Coordinates on the 1200 × 800 print.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { flame } from "../battery/peanut-art";
import { C, cached, faded, mix, wash } from "../kit";

const slate = mix(C.machine, C.membrane, .29), dark = mix(slate, C.ink, .68);
const clay = mix(C.proton, C.machine, .66), bone = mix(C.paper, C.energy, .19);
const hide = new Path2D(`M168 351Q171 328 205 282C256 222 280 179 357 174Q391 171 415 185
 Q442 197 480 186L575 158Q604 142 629 163L717 170Q764 167 782 180
 Q828 214 841 276L855 345Q859 352 857 360L864 387L862 396L865 406L863 412L867 424
 L862 432L865 443L861 449L863 468L858 492L860 536Q856 628 822 679Q820 696 805 698
 L796 677Q820 639 808 521Q804 450 792 417L782 398Q768 407 757 392L690 381
 Q699 435 689 451L654 437L615 442Q590 554 585 606L567 657L571 674
 Q596 682 585 698Q570 706 545 695L498 692Q495 677 513 661Q524 546 517 506
 L502 462Q423 497 347 499L275 513Q228 523 210 550L186 620Q179 647 196 660L192 671
 L126 669Q103 664 114 646Q129 608 129 595L155 543Q167 519 161 500L185 383Z`);
const distant = new Path2D(`M269 469Q301 511 304 574L308 670Q305 682 329 681L390 683Q409 682 399 667L387 655
 Q342 540 370 507L396 471Z M589 425Q591 505 638 528Q719 612 712 693
 Q721 718 797 685Q796 669 764 650L748 570Q701 470 691 427L669 371Z`);
const flap = new Path2D(`M680 213Q645 174 560 182Q539 187 513 252L506 270L516 271
 Q511 307 531 311L538 308L531 323L574 348L584 335L581 348Q627 384 653 390
 Q698 407 716 397Q729 407 745 401Q736 343 706 287Q692 261 693 236Z`);

function wrinkles(c: Pen) {
  const r = brushRandom(457);
  // Keep the folds aligned with hip, foreleg and trunk.
  for (let i = 0; i < 56; i++) {
    const x = 126 + i * 7, y = 277 + 54 * Math.cos(i * .14) + 18 * r();
    line(c, `M${x} ${y - 86}q-41 68 3 102t-68 106`, wash(C.ink, .13 + .2 * r()), 1 + r());
  }
  for (let i = 0; i < 26; i++) {
    const x = 489 + i * 5;
    line(c, `M${x} 334q${-24 + 15 * r()} 58 7 118t-5 122`, wash(dark, .52), 1.45);
  }
  for (let i = 0; i < 44; i++) {
    const y = 359 + i * 7.6 + 1.7 * r();
    const x = 793 + 15 * Math.sin((y - 374) / 83);
    const d = `M${x + 84} ${y}q-49 -9 ${-47 - 42 * r()} 11`;
    line(c, d, wash(C.ink, .72), 2.36);
    c.save(); c.translate(1, -2.6); line(c, d, wash(C.paper, .36), 1.6); c.restore();
  }
  for (let i = 0; i < 12; i++) {
    const y = 581 + i * 7;
    line(c, `M494 ${y}q59 27 89 10M112 ${y}q45 -12 95 -2`, wash(dark, .72), 2.1);
  }
  const creases = `M204 335Q215 237 370 183M183 427Q225 378 291 401T471 284Q519 183 585 164
    M195 460Q254 408 292 412Q394 427 483 298M487 434Q465 353 522 265M470 410Q458 368 475 325
    M683 181Q755 248 736 347M725 178Q709 224 733 256M761 307Q782 315 795 285M752 302Q767 322 764 357
    M797 245Q805 287 841 371M812 242Q816 280 852 357M803 323L824 390M784 361Q791 370 795 389`;
  line(c, creases, wash(C.ink, .58), 3.1);
  c.save(); c.translate(3, -4); line(c, creases, wash(C.paper, .35), 2); c.restore();
  for (let i = 0; i < 3600; i++) {
    const x = 105 + r() * 750, y = 149 + 555 * r();
    line(c, `M${x} ${y}l${2 + r() * 6} ${2 + r() * 7}`, wash(i % 3 ? dark : C.paper, r() * .36), 1.4);
  }
}

function skin(c: Pen) {
  line(c, "M185 334Q161 403 145 520", dark, 12);
  line(c, "M174 348Q157 436 142 518", slate, 4);
  fill(c, "M149 486L152 536L146 520L138 552L135 533L122 555Q126 524 149 486", dark);
  for (let i = 0; i < 10; i++) {
    line(c, `M144 510q${-3 * i} 17 ${-4 - 2 * i} ${32 + 13 * Math.cos(i)}`, wash(C.ink, .73), 1.5);
  }
  fill(c, distant, dark);
  c.save(); c.clip(distant);
  bloom(c, 410, 590, 79, 87, clay, .82, 82);
  bloom(c, 738, 547, 55, 135, slate, .97, 81);
  fill(c, "M753 626L702 534L682 457L814 500L820 710L734 695Z", wash(bone, .24));
  fill(c, "M338 553L372 501L384 592L423 702L358 678Z", wash(C.paper, .21));
  line(c, "M295 526Q354 524 380 489M610 475Q637 516 656 517", wash(C.ink, .87), 3);
  for (let i = 0; i < 15; i++) {
    const y = 552 + 7.1 * i;
    line(c, `M${680 + 2.7 * i} ${y}q26 19 59 14M287 ${y + 17}q39 -6 83 -32`, wash(C.ink, .52), 2.1);
    line(c, `M${707 + 2 * i} ${y}l35 17`, wash(bone, .55), 1.2);
  }
  for (const [x, y] of [[360, 683], [378, 683], [394, 682], [747, 702], [768, 695], [787, 685]]) {
    const nail = `M${x - 10} ${y}q-1 -14 9 -14q9 0 11 9l-1 11h-19Z`;
    fill(c, nail, wash(bone, .71)); line(c, nail, dark, 1.6);
  }
  grain(c, distant, .96); c.restore();
  line(c, distant, dark, 3);
  fill(c, hide, mix(slate, C.paper, .28));
  c.save(); c.clip(hide);
  bloom(c, 388, 243, 285, 114, clay, .48, 47);
  bloom(c, 275, 441, 252, 157, dark, .82, 56);
  bloom(c, 355, 257, 115, 78, bone, .55, 61);
  bloom(c, 182, 380, 102, 200, C.membrane, .21, 14);
  bloom(c, 615, 391, 178, 141, dark, .93, 70);
  bloom(c, 550, 568, 62, 174, slate, .82, 96);
  bloom(c, 626, 557, 69, 177, bone, .59, 58);
  bloom(c, 715, 256, 93, 108, clay, .76, 39);
  bloom(c, 825, 227, 88, 110, bone, .62, 37);
  fill(c, `M158 571Q275 424 295 398L279 461Q446 446 510 325Q477 389 504 465L324 547Z
    M511 304Q493 371 528 462L551 502L533 664L498 672L493 445Z
    M491 306Q604 315 660 269L701 204L761 254Q734 295 768 395L648 555L602 550L612 484Q581 407 568 386Z
    M759 363L805 398Q852 539 800 687L717 622Z`, wash(C.ink, .54));
  bloom(c, 764, 281, 44, 38, dark, .82, 93);
  bloom(c, 817, 288, 16, 58, clay, .41, 48);
  fill(c, "M171 379Q183 223 353 173Q209 279 217 343L193 325ZM340 219Q421 236 553 175Q424 267 340 219", wash(C.paper, .29));
  line(c, "M246 221Q360 147 420 190Q438 212 580 160M643 169Q808 152 825 234", wash(bone, .75), 13);
  wrinkles(c);
  for (const [x, y] of [[129, 667], [154, 666], [179, 668], [515, 693], [538, 694], [558, 696], [576, 700]]) {
    const nail = `M${x - 9} ${y}q4 -22 17 0v8h-19`;
    fill(c, nail, wash(bone, .65)); line(c, nail, dark, 1.6);
  }
  grain(c, hide, .95); c.restore();
  line(c, hide, dark, 3.15);
  for (const d of ["M859 425Q883 443 906 461Q898 469 857 443", "M784 389Q803 388 818 408Q839 441 893 484Q812 462 784 389"]) {
    fill(c, d, bone); line(c, d, dark, 2.5);
  }
  fill(c, "M787 394Q800 392 808 399Q819 438 879 478Q809 454 787 394", wash(C.energy, .43));
  fill(c, "M748 278Q776 247 790 277L788 286L781 270Q768 262 748 278", dark);
  line(c, "M752 281Q781 248 790 279M759 288Q776 312 789 284M753 274Q770 253 780 262M743 298Q749 283 755 282", C.ink, 2.5);
  line(c, "M764 292Q780 302 784 287M761 275Q780 262 782 274", wash(bone, .52), 2.6);
  fill(c, "M758 278Q779 268 783 282Q778 293 771 289L763 281Z", C.ink);
  dot(c, 778, 283, 1.95, C.paper);
}

function ear(c: Pen) {
  fill(c, flap, slate);
  c.save(); c.clip(flap);
  bloom(c, 549, 210, 136, 75, bone, .83, 2);
  bloom(c, 661, 335, 116, 83, clay, .65, 7);
  bloom(c, 580, 349, 82, 70, dark, .76, 13);
  fill(c, "M507 271Q556 217 599 237L560 235Q522 268 517 293M535 323Q568 239 626 276Q580 268 552 330M606 179Q684 206 690 246L716 301L690 192Z", wash(dark, .79));
  line(c, "M515 243Q557 204 588 223M540 293Q568 251 611 265M575 361Q584 300 604 292M632 390Q611 366 625 349M662 199Q697 259 693 286", wash(dark, .74), 3.3);
  line(c, "M527 219Q577 163 642 197M536 246Q571 215 600 232", wash(bone, .84), 4);
  grain(c, flap, 1); c.restore();
  line(c, flap, dark, 2.7);
}

/** Side view centred on the feet. The fire stays in the flank as the animal fills the frame. */
export function elephant(c: Pen, t: number, x: number, y: number, w: number, fire = 0, heat = 0) {
  c.save();
  c.translate(x, y);
  c.scale(w / 800, w / 800 * (1 + .004 * Math.sin(1.92 * t)));
  c.translate(-507, -700);
  c.drawImage(cached("savanna", () => plate(574, 399, q => {
    q.scale(.7, .7); q.translate(-100, -140); skin(q);
  })), 100, 140, 820, 570);
  faded(c, heat, () => {
    c.drawImage(cached("hot hide", () => plate(574, 399, q => {
      q.scale(.7, .7); q.translate(-100, -140);
      fill(q, distant, wash(C.proton, .48));
      q.clip(hide);
      fill(q, hide, wash(C.selfish, .38));
      bloom(q, 669, 328, 299, 263, C.proton, .53, 33);
      bloom(q, 393, 336, 260, 202, C.proton, .79, 29);
      bloom(q, 357, 341, 292, 154, C.selfish, .97, 8);
      bloom(q, 365, 358, 177, 109, C.energy, .83, 37);
      q.globalCompositeOperation = "source-atop"; grain(q, hide, .66);
    })), 100, 140, 820, 570);
  });
  c.save();
  c.translate(678, 212); c.rotate(.034 * Math.sin(t * 1.62) + .009 * Math.cos(t * 3.1));
  c.drawImage(cached("ear", () => plate(182, 168, q => {
    q.scale(.7, .7); q.translate(-496, -170); ear(q);
  })), -182, -42, 260, 240);
  faded(c, heat, () => {
    c.translate(-678, -212);
    c.clip(flap);
    fill(c, flap, wash(C.selfish, .48));
    bloom(c, 562, 284, 175, 155, C.proton, .7, 6);
    bloom(c, 545, 359, 112, 106, C.energy, .45, 19);
  });
  c.restore();
  flame(c, t, 365, 437, fire * .71, fire);
  c.restore();
}
