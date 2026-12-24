// Anterior view after Gray's Anatomy, figs. 490 (arch) and 492 (coronaries),
// public domain. One schematic mammalian heart at different magnifications.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { mouse } from "../development/grip-art";
import { C, cached, mix, wash } from "../kit";

const blood = mix(C.selfish, C.proton, .15), claret = mix(C.selfish, C.ink, .61);
const indigo = mix(C.membrane, C.ink, .49), slate = mix(C.machine, C.ink, .58);

function colour(c: Pen, d: string, pigment: string, ink: string, detail: () => void, width = 4) {
  const p = new Path2D(d);
  fill(c, p, pigment);
  c.save();
  c.clip(p);
  detail();
  grain(c, p, .76);
  c.restore();
  line(c, p, ink, width);
}

function greatVessels(c: Pen) {
  const red = mix(blood, C.paper, .24), blue = mix(C.machine, C.membrane, .23);
  colour(c, `M41 86Q45 4 27 -101Q59 -113 88 -109L97 -60Q171 -106 279 -107L304 -65Q191 -72 102 -8L104 82Z`,
    blue, indigo, () => {
      bloom(c, 117, -31, 64, 58, indigo, .86, 44);
      line(c, "M48 -94Q69 -14 60 47M105 -50Q164 -84 224 -83", wash(C.water, .46), 14);
    });
  for (const d of [
    "M182 -77Q174 -105 114 -133L134 -172Q205 -138 213 -91Z",
    "M217 -96L223 -182L254 -177L250 -96Z",
    "M274 -91Q284 -143 354 -168L368 -136Q321 -122 310 -75Z",
  ]) colour(c, d, red, claret, () => {
    bloom(c, 237, -87, 106, 60, C.selfish, .69, 11);
    line(c, "M132 -148L176 -122M235 -173L233 -117M295 -116Q310 -143 351 -155", wash(C.paper, .56), 7);
  });
  colour(c, `M128 110C115 17 121 -119 242 -121C334 -125 388 -54 366 74L318 93
    C320 5 305 -35 265 -31C213 -28 237 38 243 85Z`, red, claret, () => {
    bloom(c, 322, -20, 80, 146, claret, .81, 3);
    bloom(c, 195, 23, 93, 92, C.selfish, .8, 6);
    bloom(c, 180, -53, 29, 84, C.paper, .42, 15);
    for (let i = 0; i < 12; i++) line(c, `M${199 + 5 * i} -28q54 -47 85 -27`, wash(claret, .47), 1.6);
  });
  colour(c, "M225 102C221 14 296 -38 422 -51L446 -2Q328 11 344 112Z", blue, indigo, () => {
    bloom(c, 345, 52, 87, 112, indigo, .86, 8);
    line(c, "M253 62Q264 -5 403 -40", wash(C.water, .44), 14);
  });
  for (const [x, y, r, a] of [[57, -105, 31, -.14], [124, -152, 21, -1.09], [239, -180, 16, .19],
    [361, -152, 17, 1.16], [434, -27, 28, 1.17]]) {
    const face = new Path2D(), vein = x === 57 || x === 434;
    face.ellipse(x, y, r, r * .29, a, 0, 2 * Math.PI);
    fill(c, face, vein ? indigo : claret);
    line(c, face, vein ? C.machine : blood, 3);
  }
}

function study() {
  return plate(600, 740, c => {
    c.translate(10, 198);
    greatVessels(c);
    const muscle = `M41 152Q57 28 158 80Q186 95 216 87Q238 66 235 37Q277 8 342 23
      Q368 92 406 121Q435 136 443 177C527 245 576 365 539 440Q511 509 462 505
      C423 505 380 466 333 444C260 402 179 413 124 382Q19 330 41 152Z`;
    colour(c, muscle, mix(blood, C.paper, .21), claret, () => {
      bloom(c, 213, 231, 251, 219, blood, .86, 22);
      bloom(c, 453, 341, 118, 198, claret, .59, 3);
      bloom(c, 271, 415, 280, 83, claret, .82, 4);
      bloom(c, 132, 220, 41, 211, claret, .66, 12);
      bloom(c, 239, 173, 137, 173, mix(C.proton, C.paper, .55), .69, 7);
      bloom(c, 210, 175, 77, 63, C.paper, .3, 19);
      bloom(c, 318, 41, 113, 89, C.machine, .96, 15);
      bloom(c, 435, 365, 39, 149, blood, .86, 28);
      const rand = brushRandom(400);
      for (let i = 0; i < 62; i++) {
        const x = 45 + i * 9, y = 244 + x * .29 + 64 * rand();
        line(c, `M${x} ${y - rand() * 83}q19 53 81 91`, wash(claret, .5), 1.7);
        line(c, `M${x} ${y - 155}q-5 19 16 47`, wash(C.paper, .2 * rand()), 2);
      }
      // The two vessels follow each other down the interventricular groove.
      const descending = "M394 109C420 157 360 236 408 268C454 299 392 327 426 367S418 391 446 408S431 441 453 457Q467 470 463 513";
      const right = "M162 126Q111 224 130 314C135 343 115 394 165 384S204 427 242 388Q260 371 297 368";
      for (const d of [descending, right]) {
        line(c, d, wash(C.energy, .53), 33);
        c.save();
        c.translate(-10, 0);
        line(c, d, indigo, 8);
        line(c, d, C.machine, 4);
        c.restore();
        line(c, d, claret, 12);
        line(c, d, mix(blood, C.paper, .25), 6);
      }
      for (const d of [
        "M135 207Q122 257 166 248T190 263Q202 281 225 273T267 270L285 281M211 275Q206 248 227 248L271 234",
        "M127 277C165 290 145 331 187 328S213 360 249 344L302 333M149 290Q169 295 183 316",
        "M154 140Q153 178 188 170T218 183Q244 173 243 193T279 214M212 176Q251 154 280 164",
        "M394 182Q382 206 360 197T313 209M355 196L337 179M410 277Q430 330 393 321T371 354L392 378M368 329L341 346",
        "M400 120Q431 156 434 193T468 253Q473 299 502 309L515 352L561 391M468 253L507 259M500 307L547 299",
        "M453 459Q466 486 488 460T515 471L553 447M424 364Q437 396 458 395L480 418",
        "M456 472Q425 436 383 449T332 426L275 412M338 428L353 403M290 369L318 361L345 368M318 361L329 349",
      ]) {
        line(c, d, claret, 6);
        line(c, d, mix(blood, C.paper, .22), 2.6);
      }
    });
    colour(c, "M41 155Q36 72 76 49Q97 31 126 53C147 38 208 55 191 97Q169 125 133 180Q109 224 66 205Q20 274 88 355C27 311 31 210 41 155Z",
      mix(blood, C.machine, .41), claret, () => {
        bloom(c, 52, 212, 83, 103, claret, .84, 92);
        bloom(c, 124, 87, 82, 48, C.paper, .45, 49);
        line(c, "M56 124Q76 77 154 112T184 99M58 156Q99 172 120 155Q146 143 151 105", wash(claret, .5), 4);
        for (let i = 0; i < 11; i++) line(c, `M${50 + i * 6} ${111 - 23 * Math.sin(i * .24)}q-14 11 6 33`, wash(claret, .46), 1.7);
      });
  });
}

/** A faster beat needs a smaller excursion. Keep the roots steadier than the tip. */
export function heart(c: Pen, x: number, y: number, height: number, phase: number, fast = false) {
  const u = phase - Math.floor(phase);
  const squeeze = (fast ? .042 : .113) * Math.sin(Math.PI * Math.min(1, u / (fast ? .92 : .57))) ** 2;
  c.save();
  c.translate(x, y);
  c.scale(height / 700, height / 700);
  c.rotate(.19 + squeeze * .29);
  c.translate(0, -70 * squeeze);
  c.scale(1 - squeeze, 1 - .69 * squeeze);
  c.drawImage(cached("heart", study), -300, -370, 600, 740);
  c.restore();
}

// African elephant, Wikimedia Commons, Elephant in Africa (37478786891),
// CC0. Coordinates on a 1200 × 800 print.
function elephant() {
  return plate(830, 600, c => {
    c.translate(-90, -130);
    const light = mix(C.machine, C.paper, .31), dark = mix(slate, C.ink, .48);
    const warm = mix(C.dead, C.proton, .11);
    line(c, "M182 325Q166 395 144 523", slate, 13);
    fill(c, "M150 491Q155 529 129 552L137 537L120 560Q123 535 150 491", dark);
    const far = `M280 450Q316 574 307 669Q304 684 325 682L395 684Q408 683 394 665
      Q367 631 359 552Q356 521 389 479Z
      M580 372Q591 490 632 522Q652 537 700 623Q717 653 712 687Q708 701 722 702
      Q779 706 796 682Q798 675 775 664Q757 650 758 626Q754 591 736 552Q692 471 688 381Z`;
    colour(c, far, dark, slate, () => {
      bloom(c, 383, 657, 52, 119, C.machine, .85, 4);
      bloom(c, 766, 628, 64, 119, warm, .66, 30);
      fill(c, "M669 496Q760 584 745 698L796 687L733 509Z", wash(C.machine, .42));
    });
    const trunk = `M690 397Q628 404 613 442Q593 556 588 601Q582 641 568 655
      Q566 670 583 682Q596 706 571 699L501 693Q493 685 510 663Q515 657 517 587
      C519 521 512 518 501 464Q435 493 365 499Q308 503 270 519Q224 530 210 552
      Q180 621 185 648Q186 654 198 662Q210 675 174 672L125 670Q100 668 122 629
      Q139 572 159 534Q170 492 185 387C160 354 178 299 254 221
      Q337 143 425 190Q475 199 568 159Q604 140 636 164L774 174
      C843 204 851 349 866 418Q860 468 861 502Q852 662 810 696
      Q793 698 802 667Q829 530 785 397L756 389Q743 407 690 397Z`;
    colour(c, trunk, light, slate, () => {
      bloom(c, 323, 345, 239, 189, C.machine, .77, 72);
      bloom(c, 351, 439, 194, 102, dark, .76, 8);
      bloom(c, 174, 613, 70, 168, slate, .88, 112);
      bloom(c, 602, 451, 113, 262, slate, .83, 71);
      bloom(c, 376, 212, 133, 55, warm, .73, 47);
      bloom(c, 366, 192, 93, 28, C.paper, .53, 4);
      bloom(c, 778, 255, 93, 114, C.dead, .76, 72);
      bloom(c, 732, 331, 54, 111, dark, .84, 43);
      fill(c, "M486 350Q459 413 493 489L514 535Z", wash(slate, .73));
      fill(c, "M152 570Q244 417 298 414Q265 498 218 527L173 623Z", wash(dark, .53));
      fill(c, "M485 361Q492 276 551 248L627 392L596 462Q534 390 485 361", wash(dark, .49));
      fill(c, "M573 442Q602 488 551 611L513 656L540 479Z", wash(light, .45));
      fill(c, "M787 297Q809 413 826 521L804 681Q841 614 844 499Q831 342 787 297", wash(slate, .59));
      const rand = brushRandom(188);
      for (let i = 0; i < 19; i++) {
        line(c, `M${212 + i * 11} 513q133 -90 169 -202`, wash(slate, .54), 2.9);
        const y = 316 + 18 * i + rand() * 9;
        line(c, `M${809 + rand() * 25} ${y}q23 -7 47 -6`, wash(slate, .72), 2 + rand() * 3);
        line(c, `M${511 + 4 * i} 576q46 -55 10 -108M${235 + i * 6} 265q-33 59 63 121`, wash(slate, .46), 2.8);
      }
      line(c, "M794 302Q810 351 813 394M809 286Q840 355 834 419M267 415L220 490M513 595Q553 612 589 603", slate, 4);
    });
    colour(c, `M647 184Q547 148 508 268Q514 310 534 312L532 326L576 349L581 340L587 355
      L627 371Q663 400 718 401L722 393Q741 410 737 383Q731 327 702 274Q694 196 647 184Z`, C.machine, slate, () => {
      bloom(c, 570, 194, 152, 71, light, .76, 67);
      bloom(c, 638, 324, 161, 57, slate, .84, 127);
      bloom(c, 579, 209, 64, 31, warm, .64, 37);
      fill(c, "M510 272Q530 214 600 238L551 247ZM527 321Q547 267 627 266Q550 287 540 336", wash(dark, .68));
      line(c, "M519 271Q566 222 640 237M541 306Q593 266 616 268M671 192Q698 229 705 308", wash(slate, .6), 7);
    });
    c.save();
    c.clip(new Path2D(trunk + far));
    for (const [x, y] of [[165, 669], [363, 682], [552, 697], [750, 697]]) {
      for (let i = 0; i < 2; i++) {
        const d = `M${x + i * 16} ${y - (x > 700 ? 8 * i : 0)}q8 -24 16 0Z`;
        fill(c, d, C.dead);
        line(c, d, slate, 2.8);
      }
      for (let i = 0; i < 5; i++) line(c, `M${x - 37} ${y - 38 - 12 * i}q34 -9 52 2`, wash(slate, .58), 3);
    }
    c.restore();
    dot(c, 777, 282, 9, C.ink);
    dot(c, 781, 282, 3.3, C.paper);
    line(c, "M750 277Q773 244 788 272M755 291Q776 309 788 291", dark, 6);
    for (const d of ["M862 422Q881 435 906 462Q885 460 855 441", "M783 392Q802 389 822 421Q846 454 893 484Q815 464 783 392Z"]) {
      fill(c, d, C.paper);
      line(c, d, slate, 3);
    }
  });
}

export function animal(c: Pen, small: boolean, x: number, y: number, w: number) {
  // Dave Boyle's Mus musculus from the earlier study, iNaturalist 221438373 (CC0).
  if (small) mouse(c, x, y, w);
  else c.drawImage(cached("elephant", elephant), x - .519 * w, y - .375 * w, 1.038 * w, .75 * w);
}

// Small profiles after CC0 photographs on iNaturalist. The horse faces
// left in deannawillistonofs's 230461944. The cat is natural_lucas's 776006276.
function horse() {
  return plate(420, 208, c => {
    c.translate(430, -16);
    c.scale(-1, 1);
    const dark = mix(C.selfish, C.ink, .78), copper = mix(C.selfish, C.energy, .33);
    fill(c, `M338 42C393 28 375 88 424 125Q378 111 369 72L351 51L331 54Z
      M180 128L222 198L217 214L240 215L241 205L208 128Z
      M282 110Q321 145 304 164L278 194L277 214L291 214L296 184L337 151L312 91Z`, dark);
    const p = `M37 106L54 49L56 24L63 34Q121 24 195 39Q210 51 270 33Q301 22 337 42
      Q351 76 326 115L341 159L339 213H326L329 192Q321 157 305 137L289 110
      Q270 156 200 135L171 132Q157 180 163 215H142L151 196L148 126Q129 90 86 77L59 117Q38 125 37 106Z`;
    colour(c, p, mix(copper, C.ink, .32), dark, () => {
      bloom(c, 170, 133, 113, 74, dark, .9, 3);
      bloom(c, 262, 68, 46, 45, C.paper, .67, 6);
      bloom(c, 325, 62, 66, 50, C.proton, .69, 61);
      bloom(c, 197, 199, 151, 36, C.ink, .85, 7);
    });
    fill(c, "M56 48Q96 12 170 38Q148 43 135 79Q100 50 80 63L84 53L65 68L64 41Z", C.dead);
    dot(c, 57, 68, 5, C.ink);
  });
}

function prowl() {
  return plate(360, 156, c => {
    c.translate(-8, -65);
    line(c, "M132 92C92 106 108 155 28 157", slate, 13);
    fill(c, "M230 151L229 197L254 209L244 195L253 155M115 132L87 166L92 190L104 192L100 174L125 148", slate);
    const d = `M97 151Q85 118 123 91C150 65 208 85 245 88Q275 76 324 101L340 93L345 119Q364 139 344 146
      L315 142Q322 188 340 200Q354 211 323 209L284 171Q205 181 148 169Q112 174 109 185L121 204Q118 212 106 205Z`;
    colour(c, d, mix(C.dead, C.machine, .39), slate, () => {
      bloom(c, 197, 84, 112, 48, slate, .93, 8);
      bloom(c, 223, 168, 148, 28, C.paper, .66, 28);
      for (let i = 0; i < 11; i++) fill(c, `M${125 + 17 * i} 75q-12 36 15 70q-12 -34 -4 -70Z`, wash(slate, .73));
    });
    dot(c, 345, 127, 4, C.ink);
  });
}

export function other(c: Pen, cat: boolean, x: number, y: number) {
  const w = cat ? 116 : 120;
  c.drawImage(cat ? cached("cat", prowl) : cached("horse", horse), x - w / 2, y - (cat ? 25 : 30), w, cat ? 50 : 60);
}
