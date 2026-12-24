// The bay in two lights. A year passes above the water, then a long
// strip of sunlit water leads out of the picture and into the distance.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, cached, ease, faded, ground, mix, wash } from "../kit";
import { coast } from "../learning/machines-shore";

const { sin, PI } = Math;
const blue = mix(C.membrane, C.ink, .65);
const plum = mix(C.selfish, blue, .69);
const lit = mix(C.paper, C.energy, .31);
const rust = mix(C.energy, C.selfish, .46);
const branch = mix(C.ink, rust, .24);

const bay = () => cached("bay", () => plate(960, 540, c => {
  const r = brushRandom(531);
  c.drawImage(ground("water"), 0, 0, 960, 540);
  for (let i = 0; i < 28; i++) {
    const x = r() * 960;
    bloom(c, x, 221 + 55 * r(), 176, 39 + r() * 54, i % 3 ? C.energy : C.proton, .12, i + 12);
    bloom(c, x, 22 * r() - 16, 78 + r() * 113, 27 + r() * 44, blue, .045, i + 102);
  }
  for (let i = 0; i < 3; i++) {
    const ridge = new Path2D();
    for (let x = -2; x < 965; x += 2) {
      const j = i * 23;
      const y = 257 + i * 21 - Math.abs(x - 436) * .2 + 15 * sin(x / 60 + j)
        + 9 * sin(x / 35 + j) + 3 * sin(x / 7) + r() * 4;
      ridge.lineTo(x, y);
    }
    ridge.lineTo(965, 366); ridge.lineTo(-2, 366);
    fill(c, ridge, mix(i ? blue : plum, C.paper, [.65, .38, .08][i]));
    c.save(); c.clip(ridge);
    for (let j = 0; j < 16; j++) bloom(c, 960 * r(), 290 + 60 * r(), 103, 60, C.ink, .12, 14 + j);
    grain(c, ridge, .67);
    c.restore();
  }
  const sea = new Path2D("M0 359H960V540H0Z");
  fill(c, sea, blue); c.clip(sea);
  for (let i = 0; i < 80; i++)
    bloom(c, 960 * r(), 359 + 215 * r(), 63 + r() * 93, 8 + 32 * r(), i % 3 ? C.machine : C.ink, .22, i + 9);
  for (let i = 0; i < 900; i++) {
    const x = r() * 1010 - 50, y = r() * 190 + 358;
    line(c, `M${x} ${y}q14 1 ${4 + 57 * r()} -.7`, wash(i % 2 ? C.water : blue, .25 * r()), .6 + r());
  }
  grain(c, sea, .56);
}));

// The twigs keep their places as flowers give way to leaves and then snow.
const bough = (season: number) => cached("bough" + season, () => plate(399, 230, c => {
  const limbs = [
    "M-15 176Q69 122 122 73T258 -13", "M57 128Q98 114 162 115T245 92",
    "M111 83Q161 51 197 58T301 20", "M34 142Q44 60 68 8", "M181 115Q205 147 255 153",
    "M197 58Q230 36 238 4", "M262 39Q295 43 329 35", "M78 115Q111 80 100 33",
  ];
  for (const [i, twig] of limbs.entries()) {
    const w = [16, 7, 6, 5, 3, 3, 2, 3][i];
    line(c, twig, branch, w);
    line(c, twig, wash(C.paper, .23), w * .38);
    if (season === 3) {
      c.save(); c.translate(0, -w * .55);
      line(c, twig, C.card, w * .62 + 2); c.restore();
    }
  }
  const r = brushRandom(123);
  for (const [x, y] of [[11, 129], [60, 54], [71, 1], [98, 36], [126, 110], [189, 119], [212, 45],
    [245, 92], [253, 152], [301, 20], [172, 17], [180, 61], [234, 8], [43, 96], [327, 34]]) {
    const hue = season === 0 ? mix(C.selfish, C.paper, .64) : season === 1 ? C.ok : rust;
    if (season === 3) {
      bloom(c, x, y - 4, 15, 4, C.card, .84, x);
      continue;
    }
    bloom(c, x, y, 32, 24, hue, .37, x);
    for (let i = 0; i < 8; i++) {
      const a = r() * 2 * PI, d = 8 + r() * 24;
      c.save(); c.translate(x, y); c.rotate(a);
      const pigment = mix(hue, i % 2 ? C.energy : blue, r() * .54);
      line(c, `M0 0Q${d * .4} -3 ${d} 0`, branch, 1);
      c.translate(d, 0);
      if (!season) {
        for (let j = 0; j < 5; j++) {
          c.rotate(.4 * PI);
          fill(c, oval(5, 0, 5.9, 4.1), mix(hue, C.paper, i / 10));
          line(c, "M0 0L6 0", wash(C.selfish, .39), .73);
        }
        dot(c, 0, 0, 2, rust);
      } else {
        const leaf = "M-5 0Q1 -16 22 -6Q8 10 -5 0Z";
        fill(c, leaf, pigment);
        line(c, "M-5 0Q3 -4 18 -5", wash(lit, .65), .98);
      }
      c.restore();
    }
  }
}));

const lamp = (gold: boolean) => cached("lamp" + gold, () => plate(36, 62, c => {
  c.translate(18, 31);
  const outline = new Path2D("M-7-20Q-13-15-12 1Q-12 18-7 20H7Q13 15 12-2Q12-17 7-20Z");
  fill(c, outline, gold ? C.energy : C.reporterA);
  c.save(); c.clip(outline);
  bloom(c, 0, -12, 13, 11, gold ? C.proton : C.membrane, .49, 41);
  bloom(c, -1, 4, 10, 17, gold ? lit : C.water, .9, 36);
  bloom(c, 0, 8, 6, 11, C.card, .85, 18);
  for (let y = -16; y <= 18; y += 5) line(c, `M-12 ${y}q12 3 24 0`, wash(branch, .27), .75);
  grain(c, outline, .46);
  c.restore();
  line(c, outline, gold ? rust : C.reporterA, 1.15);
  line(c, "M-7 -20H7M-7 20H7", branch, 3.5);
  line(c, "M0 21V28", rust, 2);
}));

export function lanterns(c: Pen, t: number, year: number, result: number) {
  c.drawImage(bay(), 0, 0, 960, 540);
  for (const side of [1, -1]) {
    c.save();
    if (side === -1) { c.translate(960, -19); c.scale(-.83, .93); }
    for (let i = 0; i < 4; i++) {
      const a = i === 0 ? 1 : ease(year, (i - 1) / 3 + .08, .21);
      faded(c, a * (1 - ease(year, i / 3 + .08, .21)),
        () => c.drawImage(bough(i), 0, 0, 399, 230));
    }
    c.restore();
  }
  const wintry = ease(year, .77, .2);
  faded(c, wintry, () => {
    const r = brushRandom(817);
    for (let j = 0; j < 64; j++) {
      const x = r() * 1000 - 24, y = (r() * 415 + t * (23 + j % 8)) % 415;
      dot(c, x + 9 * sin(j + t), y, 1 + 1.4 * r(), wash(C.card, .78));
    }
  });
  line(c, "M0 222Q480 314 960 222", blue, 2.2);
  for (let i = 0; i < 29; i++) {
    const x = 60 + i * 30, y = 268 - 46 * ((x - 480) / 480) ** 2;
    const cool = i === 28 ? result : 0;
    c.save(); c.translate(x, y); c.rotate(.039 * sin(t * 1.6 + i * .45));
    line(c, "M0 0V22", C.ink, 1.45);
    c.drawImage(lamp(true), -18, 7, 36, 62);
    faded(c, cool, () => c.drawImage(lamp(false), -18, 7, 36, 62));
    c.restore();
    for (let j = 0; j < 17; j++) {
      const u = j / 17, f = i * 28 + j * 71 + 5 * sin(i * 14 + j * 37);
      const h = 362 + (1.5 + 6 * u) * j + 2.9 * sin(f + t);
      const w = 3 + 7 * (.5 + .5 * sin(t * 2.3 + f));
      fill(c, oval(x + 5 * sin(f + t * 1.4), h, w, .85 + u * 1.9), wash(mix(j % 3 ? lit : C.energy, C.reporterA, cool), .75 - .64 * u));
    }
  }
}

// Father and daughter, PxHere 750554 (CC0). Contours and shadow shapes
// from the 320 × 440 crop at (510,230) of the 1200-wide print, enlarged 2×.
const umber = mix(C.ink, C.proton, .39);
const skin = mix(umber, rust, .58);
const shirt = mix(C.membrane, C.reporterA, .52);
const rose = mix(C.selfish, C.paper, .17);
const father = new Path2D(`M354 104Q338 82 346 77Q336 29 361 26Q377 11 388 14Q431 19 425 75
  Q434 69 425 98L420 107Q483 123 501 155Q512 175 513 201L530 240Q555 280 561 320L584 397
  Q595 430 588 451Q585 457 581 459Q576 467 568 470Q562 478 558 475Q549 474 558 464L564 458L559 439L555 438Q554 462 545 461Q540 458 544 431Q544 421 554 401
  Q556 393 541 371Q509 328 499 290Q492 267 480 253L475 251L477 307Q469 322 483 379L501 428Q517 435 508 454
  Q541 498 532 514L523 528L520 589Q510 600 490 594Q478 593 449 601Q434 585 426 560L423 594L415 600
  Q406 638 401 649Q405 703 396 751L402 840L361 846Q370 805 345 684Q341 659 352 633Q359 615 357 609L339 603
  Q334 530 329 495Q316 480 309 421L312 404L307 371Q312 331 318 285L309 269L293 288Q279 311 271 334
  Q239 380 213 414Q213 426 218 440Q220 449 215 450Q210 451 206 438L197 463
  Q193 473 187 468Q180 475 177 466Q170 467 170 459Q163 457 168 445L180 423L188 413Q214 327 250 276
  L242 270L270 199Q287 145 355 115Z`);
const daughter = new Path2D(`M121 483Q110 472 116 446Q110 420 126 417L143 421L153 413L168 419Q182 421 188 438
  L201 420Q216 413 219 435L216 440Q226 483 217 492Q206 513 176 523L172 542Q180 585 179 598
  Q191 605 179 609L178 648Q189 657 182 685L181 813L159 810Q148 755 151 730L146 715Q133 720 126 701
  Q119 724 107 736L84 784L79 815L52 817L61 793Q62 757 70 743L82 725L86 705L80 701L82 661Q96 611 98 579
  L93 556Q80 549 83 532L96 510Q125 505 121 483ZM173 493L197 481L196 463L183 469Z`);

// In the photograph the heel has just left the water.
const shin = () => cached("shin", () => plate(160, 286, c => {
  c.translate(-372, -558);
  const calf = new Path2D(`M478 570L518 569Q527 615 492 666L441 743Q434 764 441 801
    Q441 812 455 819Q459 829 436 827Q418 827 409 816L408 805Q375 791 386 777
    Q415 729 430 670Q431 628 478 570Z`);
  fill(c, calf, skin);
  c.save(); c.clip(calf);
  fill(c, "M467 572Q477 636 450 682L400 793L438 832H362V583Z", wash(umber, .74));
  fill(c, "M520 582Q510 642 468 687Q432 747 423 775Q405 780 394 789L454 824L517 811Z", wash(lit, .32));
  line(c, "M428 790Q426 782 433 765M398 798L420 810Q439 825 455 822", wash(umber, .79), 2);
  bloom(c, 469, 710, 42, 84, C.proton, .33, 49);
  line(c, calf, wash(lit, .49), 6);
  grain(c, calf, .49); c.restore();
  line(c, calf, plum, 2.1);
}));

const pair = (alone = false) => cached("walk-" + alone, () => plate(640, 880, c => {
  // Set the raised foot down beside the other.
  c.save();
  c.translate(488, 592);
  c.scale(1, 1.07);
  c.rotate(-.28);
  c.drawImage(shin(), 372 - 488, 558 - 592, 160, 286);
  c.restore();
  for (const shape of alone ? [father] : [daughter, father]) {
    fill(c, shape, skin); c.save(); c.clip(shape);
    const parent = shape === father;
    if (parent) {
      fill(c, "M311 408L520 393L565 604L457 604Q432 584 424 588Q403 599 359 609L309 605Z", blue);
      fill(c, "M218 140L355 115Q405 111 423 104L520 138L539 234Q500 222 476 249L505 424Q450 467 305 452L295 289L218 263Z", shirt);
      fill(c, "M329 0H444L418 84Q412 91 401 85Q388 93 361 93L346 77Z", C.ink);
      fill(c, "M190 271L287 183L312 275L323 182L342 201L379 125L349 257L339 328L366 294L372 357L446 334L431 403L491 437L299 445L304 289L239 273Z", wash(blue, .53));
      fill(c, "M403 113L437 197L425 151L462 223L459 163L481 249L470 265L481 391L448 360L440 289L449 212Z", wash(blue, .61));
      fill(c, "M317 126L420 106Q469 110 520 168L525 230L501 230Q483 174 464 148L461 184L447 155Q427 170 445 223Q412 193 404 153L408 209Q381 166 400 132L350 190Q342 151 317 126Z", wash(C.paper, .38));
      fill(c, "M234 268L294 288Q260 351 203 415L184 457L171 391ZM472 248L543 338L574 425L547 484L434 291ZM300 456L413 462L483 543L431 590L386 764L369 850L296 878Z", wash(C.ink, .46));
      fill(c, "M348 79Q358 91 369 91L386 88L402 84L418 89L424 67L420 106Q392 105 355 114Z", wash(umber, .61));
      line(c, "M353 114Q364 108 356 94L351 81M419 104L422 85M418 79Q407 88 393 84", wash(plum, .56), 2.7);
      line(c, "M360 113Q402 104 418 108M439 118L459 130M267 217L251 254M252 279L232 308M361 627L359 644", wash(lit, .62), 2.8);
      line(c, "M315 153L285 231L309 272M323 188L315 311L355 220M339 343L308 371M394 133Q346 208 350 248M442 180Q471 210 466 267M431 321Q449 369 482 384M325 440Q438 450 491 431M363 609L410 599M449 597L511 591M360 630L346 675M543 426Q553 442 560 440L564 455L579 451", wash(blue, .73), 3);
      line(c, "M322 148L300 185M401 171L415 223M429 192L445 226L440 289L449 360M470 162L481 196M475 246Q507 222 525 231M361 832L370 787", wash(lit, .65), 3);
      fill(c, "M370 661Q386 661 401 649L380 681Z", wash(lit, .48));
      for (let j = 0; j < 11; j++) {
        line(c, `M312 ${479 + j * 12}q110 2 220 -39`, wash(lit, .16), 2);
        line(c, `M${320 + j * 19} 452l30 142`, wash(lit, .14), 1.4);
      }
      line(c, "M355 116Q390 110 421 107M329 447Q443 464 495 430M293 235Q278 209 294 185M313 379Q359 360 360 309M343 409Q369 381 370 362", wash(blue, .57), 1.6);
      bloom(c, 403, 44, 20, 34, umber, .24, 211);
      const r = brushRandom(140);
      for (let i = 0; i < 85; i++) {
        const x = 346 + r() * 78, y = 26 + r() * 55;
        line(c, `M${x} ${y}q2 -4 ${(x - 385) * .09} -9`, wash(lit, .03 + r() * .14), 1.2);
      }
    } else {
      fill(c, "M67 504L153 490L176 498Q139 518 181 552L187 693L130 723L64 704Z", rose);
      fill(c, "M79 490L141 510L117 538L114 576L153 622L109 608L166 653L84 724Z", wash(plum, .36));
      fill(c, "M88 408L155 415L191 434L185 468Q165 462 157 470Q144 482 115 475Z", branch);
      line(c, "M167 477Q165 464 159 473M156 423Q172 440 181 441M122 438Q132 459 161 445", wash(lit, .33), 3);
      fill(c, "M150 409L164 422L153 435L132 419Z", C.selfish);
      line(c, "M105 512L147 498M109 578L142 595M96 632L180 649M144 708L181 701M90 700L114 697M181 481L193 459", wash(lit, .55), 3);
      for (let j = 0; j < 9; j++) dot(c, 83 + j * 11, 661 + 14 * sin(j * 2), 5, wash(lit, .63));
    }
    bloom(c, parent ? 456 : 181, 228, 120, 200, C.energy, .16, 47);
    line(c, shape, wash(lit, .31), 5);
    grain(c, shape, .48); c.restore();
    line(c, shape, plum, 1.84);
  }
  // The original portrait crops the heels at the waterline. Complete
  // their contours where they meet the dry sand.
  const heel = (x: number, y: number, scale: number) => {
    c.save();
    c.translate(x, y); c.scale(scale, scale);
    const foot = "M-19-11Q-25 6-27 9Q-14 16 20 11L19-12";
    fill(c, foot, mix(umber, skin, .43));
    line(c, foot, plum, 2.4);
    line(c, "M-22 8Q-11 12 7 9", wash(lit, .67), 2.5);
    c.restore();
  };
  heel(382, 840, 1);
  if (!alone) {
    heel(66, 811, .68);
    heel(170, 808, .57);
  }
  const hair = brushRandom(4326);
  for (let i = 0; i < 95; i++) {
    const x = 355 + 60 * hair(), y = 16 + .016 * (x - 384) ** 2 + hair() * 7;
    line(c, `M${x} ${y + 7}q-1 -6 ${(x - 384) * .19 + 3 * sin(i)} ${-8 - 5 * hair()}`, C.ink, .6 + .65 * hair());
  }
  if (alone) {
    line(c, "M187 468L196 444M177 466L187 442M170 459L180 439M202 429Q205 432 206 438", plum, 2.5);
    line(c, "M186 424L175 445M206 417Q201 430 196 432", wash(lit, .58), 2.1);
    return;
  }
  line(c, "M117 450Q104 414 135 418M123 444Q115 401 139 425M126 418Q100 421 111 452M125 444Q105 464 121 476", branch, 2.2);
  line(c, "M185 414Q166 440 196 466Q197 442 211 438M181 432L175 439M194 431L190 449M565 458L581 449M563 463L574 457M572 462L585 451", umber, 3.4);
  line(c, "M143 420Q115 401 109 439M150 423Q165 407 171 422", rose, 4.2);
}));

const beach = () => cached("sand", () => plate(960, 166, c => {
  const rand = brushRandom(914);
  const strand = new Path2D("M-9 55Q151 75 306 44T605 33Q771 46 967 4V174H-9Z");
  line(c, strand, wash(lit, .56), 10);
  fill(c, strand, mix(rust, C.paper, .63));
  c.clip(strand);
  bloom(c, 232, 95, 335, 107, lit, .91, 11);
  bloom(c, 809, 119, 491, 155, umber, .42, 26);
  line(c, strand, wash(umber, .25), 31);
  line(c, strand, wash(C.paper, .72), 5);
  for (let i = 0; i < 1750; i++) {
    const x = rand() * 960, y = rand() * 166;
    line(c, `M${x} ${y}l${rand() * 5} -.6`, wash(i % 3 ? umber : lit, .08 + rand() * .29), rand() * 1.2);
  }
  grain(c, strand, .59);
}));

// Only the father, in the same back view, for the passing seasons.
export function walker(c: Pen, x: number, foot: number, age: number) {
  c.save();
  c.translate(x, foot);
  fill(c, oval(17, 3, 63, 6), wash(umber, .18));
  const size = .37 - .035 * age;
  c.scale(size, size);
  c.translate(-383, -846);
  c.drawImage(pair(true), 0, 0, 640, 880);
  c.clip(father);
  faded(c, age, () => {
    fill(c, "M338 12H446V75Q389 95 348 79Z", mix(C.paper, C.machine, .36));
    for (let j = 0; j < 19; j++) line(c, `M${345 + 4 * j} 73l7 -58`, wash(blue, .38), 1.7);
  });
  c.restore();
}

export function shore(c: Pen, t: number, show: number, wide: boolean) {
  coast(c, t, .94, 0);
  c.drawImage(beach(), 0, 361, 960, 179);
  const s = wide ? .464 : .99;
  const origin = (wide ? 649 : 677) - 385 * s, top = wide ? 59 : 22;
  faded(c, show, () => {
    if (wide) {
      for (const [u, v, length] of [[66, 819, 86], [170, 815, 75], [382, 851, 146], [504, 850, 112]]) {
        const x = origin + u * s, y = top + v * s;
        fill(c, `M${x - 8} ${y}l15 -1l${length} ${.63 * length}l-33 2Z`, wash(umber, .29));
        fill(c, oval(x, y, 16, 3.6), wash(umber, .61));
      }
    }
    c.drawImage(pair(!wide), origin, top, 640 * s, 880 * s);
  });
}
