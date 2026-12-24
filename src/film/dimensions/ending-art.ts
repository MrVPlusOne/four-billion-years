// Last light on a lake. The far shore and its reflection stay behind
// when we move in to see the systems at work under the skin.
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, ground, mix, wash } from "../kit";

const { sin, cos } = Math;
const deep = mix(C.ink, C.membrane, .29), indigo = mix(C.machine, C.ink, .44);
const plum = mix(C.selfish, C.machine, .55), gold = mix(C.energy, C.proton, .42);
const light = mix(C.paper, C.energy, .14), peach = mix(C.paper, C.proton, .56);
const horizon = 312;

function valley(c: Pen) {
  c.drawImage(ground(), 0, 0, 1060, 620);
  const rand = brushRandom(78);
  for (let i = 0; i < 12; i++) {
    const x = i * 94;
    bloom(c, x, 0, 190, 90 + rand() * 150, C.membrane, .2, i + 7);
    bloom(c, x, 240, 190, 74 + 120 * rand(), i % 2 ? gold : C.selfish, .21, i + 42);
  }
  bloom(c, 205, 182, 224, 170, peach, .8, 7);
  bloom(c, 201, 191, 138, 146, gold, .45, 4);
  bloom(c, 205, 161, 89, 93, light, .62, 84);
  dot(c, 205, 151, 53, light);
  for (let i = 0; i < 128; i++) {
    const x = 1090 * rand(), y = 24 + rand() * 246;
    bloom(c, x, y, 35 + 151 * rand(), 2 + 8 * rand() ** 3, i % 5 ? C.paper : plum, .084, i + 89);
  }
  // Two spurs come down to the water from opposite sides.
  for (let i = 0; i < 5; i++) {
    const ridge = new Path2D("M0 316");
    for (let x = 0; x <= 1061; x += 2) {
      const d = i % 2 ? 510 - x : x - 180;
      const y = 304 + 28 * i - d * (.18 + i * .032) + 14 * sin(.023 * x + i * 3) + 3 * sin(x * .08);
      ridge.lineTo(x, Math.min(horizon, y + rand() * (1 + i * 1.6)));
    }
    ridge.lineTo(1061, horizon);
    fill(c, ridge, wash(i < 2 ? plum : indigo, .22 + .085 * i));
  }
  const lake = new Path2D("M0 312H1060V620H0Z");
  c.save(); c.clip(lake);
  fill(c, lake, mix(C.membrane, C.paper, .48));
  bloom(c, 248, 360, 495, 142, peach, .95, 67);
  bloom(c, 205, 425, 144, 245, C.energy, .46, 85);
  for (let i = 0; i < 22; i++) {
    bloom(c, 56 * i, 579, 168, 164 * rand() + 36, i % 3 ? deep : C.machine, .21, i + 13);
    bloom(c, 950, 311 + i * 6, 130 * rand() + 245, 3 + 9 * rand(), indigo, .19, 71 + i);
  }
  c.restore();
  grain(c, new Path2D("M0 0H1060V620H0Z"), .17);
}

export function lake(c: Pen, t: number, dx = 0, dy = 0) {
  c.save();
  c.translate(-50 - dx, -40 - dy);
  c.drawImage(cached("valley", () => plate(1060, 620, valley)), 0, 0, 1060, 620);
  const rand = brushRandom(87);
  for (let i = 0; i < 420; i++) {
    const u = rand() ** 1.5, lit = i % 3 === 0;
    const x = lit ? 205 + (rand() - .5) * (107 + u * 132) : rand() * 1060;
    const a = 5 * rand() + t * 1.43 + u * 28, y = horizon + 3 + u * 262 + 2 * u * sin(a);
    const w = (4 + 22 * rand()) * (.51 + u + .38 * cos(a));
    line(c, `M${x - w} ${y}q${w} ${u * 3 * sin(a)} ${w * 2} 0`, wash(lit ? light : i % 2 ? C.water : deep, lit ? .87 : .21), .6 + 1.7 * u);
  }
  c.restore();
}

export function bank(c: Pen) {
  c.drawImage(cached("ledge", () => plate(1270, 235, p => {
    p.translate(150, -637);
    const rock = new Path2D("M-150 738L72 710L186 692L287 674L414 669L721 662L835 667L966 684L1120 721V875H-150Z");
    fill(p, rock, indigo);
    p.save(); p.clip(rock);
    const rand = brushRandom(78);
    bloom(p, 340, 685, 428, 34, peach, .72, 15);
    bloom(p, 831, 708, 232, 124, plum, .72, 78);
    fill(p, "M69 734L163 715L178 721L268 710L283 714L497 685L834 682L948 716L1148 723V916H0Z", wash(deep, .82));
    for (let i = 0; i < 380; i++) {
      const x = -150 + 1270 * rand(), y = 670 + 141 * rand();
      line(p, `M${x} ${y}l${2 + 63 * rand() ** 3} ${(500 - x) * .009 * rand()}`, wash(i % 3 ? C.paper : C.ink, .08 + .34 * rand()), .4 + 2.5 * rand());
    }
    grain(p, rock, .61);
    p.restore();
    line(p, rock, deep, 1.8);
    for (const [x, y, s] of [[175, 714, .74], [150, 730, .51], [906, 727, 1.1], [964, 748, 1.56]]) {
      for (let i = 0; i < 20; i++) {
        const bend = s * (rand() - .6) * 151, h = (20 + 87 * rand()) * s;
        const d = `M${x + 22 * rand()} ${y}q${.23 * bend} ${-.81 * h} ${bend} ${-h}q${-bend * .73} ${h * .22} ${5 - bend} ${h}Z`;
        fill(p, d, mix(deep, gold, .53 * rand()));
      }
    }
  })), -150, 637, 1270, 235);
}

// Pose and the boundaries of the light on the skirt, arm, fingers and
// hair traced from the 1200 × 800 print of PxHere 7835 (CC0).
const dress = new Path2D(`M334 651Q343 636 380 620Q384 600 407 580C427 528 454 482 479 437
  Q505 397 533 415Q556 428 579 440Q604 453 635 485Q676 513 679 551
  L775 533Q797 599 791 639Q799 665 756 672L560 677L363 678Q343 674 334 651Z`);
const skin = mix(C.paper, C.proton, .46), shadow = mix(plum, C.selfish, .32);
const arm = new Path2D(`M656 337Q639 372 608 423Q598 442 564 479Q558 486 548 488
  C519 494 499 509 463 513L436 517Q430 520 416 515Q411 512 405 514Q393 513 391 516
  Q387 520 383 523Q381 525 383 529L383 534Q381 539 385 546
  C386 552 385 558 389 562Q386 570 394 570Q402 570 417 561C428 556 435 549 448 549
  Q511 556 575 534C593 528 638 477 675 424Q679 420 688 420Q712 417 724 412Q711 342 656 337Z`);

function skirt(p: Pen) {
  const rng = brushRandom(144);
  const foot = new Path2D("M341 648L322 657Q313 658 309 662Q303 667 300 667C294 667 294 679 301 677L305 676Q310 679 319 678L353 676Z");
  fill(p, foot, skin);
  p.save(); p.clip(foot);
  bloom(p, 332, 672, 31, 9, shadow, .7, 8);
  fill(p, "M337 654Q336 667 304 675L298 673Q301 678 305 677L358 679Z", wash(plum, .78));
  line(p, "M297 670Q302 668 304 669M313 662Q328 655 332 655", wash(light, .88), 1.6);
  line(p, "M305 676Q306 672 309 671", wash(shadow, .76), 1);
  grain(p, foot, .29);
  p.restore();
  line(p, foot, deep, 1.5);
  fill(p, dress, mix(indigo, plum, .26));
  p.save(); p.clip(dress);
  bloom(p, 522, 413, 149, 118, C.membrane, .4, 82);
  bloom(p, 703, 601, 108, 75, C.ink, .71, 18);
  bloom(p, 383, 638, 72, 48, plum, .73, 39);
  fill(p, `M337 650L378 644L428 562L495 421Q443 564 442 650L513 559Q494 609 501 660
    Q544 641 554 537Q564 616 623 651Q580 621 587 540C637 609 700 617 761 591L748 669
    Q784 643 771 535L808 671L351 687Z`, wash(deep, .76));
  fill(p, "M380 619L402 583L417 569L400 608ZM447 630L501 575Q480 642 442 660ZM562 580Q565 626 612 647L570 637Z", wash(peach, .29));
  for (let i = 0; i < 36; i++) {
    const x = 482 + i * 4.4;
    line(p, `M${x} 422 Q${x - 28} 556 ${x + 2.6 * (x - 551)} 673`, wash(i % 5 ? deep : peach, .08 + rng() * .2), .8 + 2 * rng());
  }
  grain(p, dress, .52);
  line(p, dress, wash(peach, .69), 6);
  p.restore();
  line(p, dress, deep, 1.9);
}

function farArm(p: Pen) {
  const far = new Path2D("M620 325Q583 393 546 426L584 462L641 381L664 341Z");
  fill(p, far, skin);
  fill(p, "M614 341Q576 413 549 424L572 443Q591 434 623 384Z", wash(shadow, .7));
  line(p, far, plum, 1.4);
}

function upper(p: Pen) {
  const shirt = new Path2D("M630 334Q607 389 615 433L646 495Q652 516 667 523L678 550Q721 555 776 546L765 411L690 326Z");
  fill(p, shirt, mix(C.machine, C.paper, .58));
  p.save(); p.clip(shirt);
  bloom(p, 708, 454, 80, 93, C.membrane, .41, 9);
  fill(p, "M636 374L647 495L742 478L686 498L702 511L653 518L740 514L690 524L705 556L589 556Z", wash(plum, .58));
  line(p, "M659 507Q694 494 724 492M665 525Q701 514 734 518M649 482L712 465", wash(C.water, .45), 4);
  grain(p, shirt, .44);
  p.restore();
  line(p, shirt, indigo, 1.6);
}

function nearArm(p: Pen) {
  fill(p, arm, skin);
  p.save(); p.clip(arm);
  bloom(p, 620, 425, 51, 61, peach, .78, 17);
  bloom(p, 550, 521, 79, 40, shadow, .67, 87);
  bloom(p, 674, 403, 42, 67, shadow, .49, 25);
  fill(p, "M382 569Q405 564 430 545Q441 540 467 542Q550 544 578 510Q625 472 653 424Q677 386 716 378L741 428L574 550L390 581Z", wash(shadow, .51));
  bloom(p, 414, 553, 32, 22, plum, .47, 36);
  bloom(p, 403, 527, 14, 10, peach, .61, 21);
  fill(p, "M384 530Q397 525 414 528Q400 525 386 536ZM384 548Q393 538 411 534Q395 540 386 554ZM387 563Q397 551 420 544Q393 556 389 570Z", wash(shadow, .57));
  line(p, "M384 525Q401 517 411 517M407 523L421 520M437 522Q490 515 522 500", wash(light, .67), 2);
  line(p, "M382 534Q389 531 398 530M384 546Q386 542 396 539M388 562Q392 556 402 553M429 548Q438 538 441 527", wash(shadow, .68), 1.24);
  line(p, "M383 536L389 533M386 548Q389 543 393 542M389 565L394 559M393 524L410 518", wash(light, .72), 1.35);
  grain(p, arm, .36);
  p.restore();
  line(p, arm, mix(shadow, deep, .61), 1.7);
}

function hairAndScarf(p: Pen) {
  const rng = brushRandom(420);
  const hair = new Path2D(`M565 198Q574 154 612 157C673 154 687 204 679 250Q679 274 703 288
    C763 317 772 366 791 412Q804 437 804 483L812 526Q798 544 786 526Q763 544 752 534
    C758 454 725 367 689 348C634 337 619 321 588 289Q549 262 565 198Z`);
  fill(p, hair, mix(deep, gold, .29));
  p.save(); p.clip(hair);
  bloom(p, 631, 183, 89, 51, gold, .73, 78);
  bloom(p, 755, 345, 87, 43, peach, .58, 19);
  bloom(p, 793, 482, 45, 88, gold, .84, 42);
  fill(p, "M568 190Q555 270 582 308Q548 275 575 170ZM590 229Q603 287 690 310Q764 338 793 475Q744 356 679 343Q606 323 590 229Z", wash(deep, .66));
  fill(p, "M577 162Q543 272 599 343L559 328L519 250ZM631 155Q680 189 667 242Q667 283 737 328C766 365 784 410 791 532L836 532L808 245L717 178Z", wash(peach, .51));
  const cuts = new Path2D();
  for (let i = 0; i < 84; i++) {
    const u = rng(), x = 573 + u * 110;
    cuts.moveTo(x, 248);
    cuts.bezierCurveTo(x + 18, 343 - 93 * u, 756 + 39 * u, 269 + 69 * u, 742 + 70 * u, 553);
    line(p, `M${617 + u * 47} 156Q${547 + u * 162} ${185 + 41 * u} ${568 + u * 110} 256`, wash(i % 4 ? C.ink : light, .15 + .18 * rng()), .94);
  }
  hatch(p, hair, cuts, wash(peach, .33));
  line(p, hair, wash(light, .74), 7);
  grain(p, hair, .44);
  p.restore();
  line(p, hair, deep, 1.7);
  for (let i = 0; i < 9; i++) {
    const d = rng() * 21;
    line(p, `M${562 + d} ${207 - d}C${575 - d} ${149 - d * .7} ${667 - d} ${133 + d} ${680 - .5 * d} ${211 - d}`, wash(i % 2 ? light : deep, .39), .92);
  }
  for (let i = 0; i < 16; i++) {
    const d = 29 * rng();
    line(p, `M${656 + d} 269C${708 + d} ${310 - d} ${820 - d} 345 ${809 + d * .5} ${535 - d}`, wash(i % 3 ? gold : light, .77), .98);
  }
  const scarf = "M569 212Q619 278 681 230L682 249L672 259Q697 275 681 291L669 277L666 299Q655 284 657 268Q598 271 569 226Z";
  fill(p, scarf, mix(plum, C.selfish, .58));
  line(p, scarf, deep, 1.5);
  line(p, "M577 225Q624 270 661 254M659 267L673 252L680 243M670 262L681 277", wash(peach, .74), 2);
}

// The eye, nose and lips from PxHere 750431 (CC0), traced at 40% of
// the 1200 × 1696 print. Follow the jaw into the seated woman's neck.
function portrait(c: Pen) {
  c.translate(-10, 7);
  c.scale(.9875, .9875);
  const cheek = new Path2D(`M285 74Q302 75 315 94Q343 141 343 178Q331 215 369 253Q391 278 359 285
    Q352 290 363 301Q369 312 354 318Q365 326 356 334Q344 345 352 359
    Q357 388 322 384Q256 380 232 364C229 427 164 456 111 475Q64 523 1 508
    Q94 455 140 265Q186 255 208 217Q230 150 236 112Q252 65 285 74Z`);
  const skin = mix(C.paper, C.proton, .58), shadow = mix(indigo, C.selfish, .45);
  fill(c, cheek, mix(shadow, skin, .39));
  c.save(); c.clip(cheek);
  bloom(c, 351, 244, 61, 60, skin, .91, 15);
  bloom(c, 332, 118, 53, 83, skin, .76, 46);
  bloom(c, 351, 344, 52, 66, skin, .71, 72);
  bloom(c, 248, 276, 85, 103, skin, .57, 32);
  fill(c, "M303 383Q210 372 169 301Q179 352 196 373L152 471L235 361Z", wash(shadow, .71));
  line(c, "M269 376Q211 369 178 317", wash(shadow, .92), 3.1);
  const ear = "M194 251C168 201 129 229 146 263Q164 309 179 293Q190 285 187 271";
  fill(c, ear, mix(shadow, skin, .56));
  line(c, ear, shadow, 3.5);
  line(c, "M181 247Q145 215 160 259L175 269M172 240Q159 251 181 260", shadow, 3);
  bloom(c, 327, 197, 31, 18, shadow, .72, 89);
  fill(c, "M270 181Q300 139 337 174Q307 158 270 181M278 205Q303 186 317 191Q286 199 278 205", wash(C.ink, .83));
  fill(c, "M286 210Q301 201 318 201Q325 220 286 210", C.paper);
  fill(c, "M305 199Q307 218 317 216Q321 208 317 198ZM279 210Q310 194 328 199Q312 202 279 210Z", C.ink);
  dot(c, 314, 205, 1.9, C.paper);
  line(c, "M291 213Q315 221 320 214M303 196Q318 192 322 194M314 199L325 192M309 200L321 191M317 200L330 196", C.ink, 1.43);
  fill(c, "M324 322Q348 304 364 312L354 318Q362 326 355 330Q339 335 324 322", wash(C.selfish, .64));
  fill(c, "M337 279Q344 266 358 273Q361 277 350 277L339 282Z", C.ink);
  line(c, "M328 322Q343 319 354 318M333 282Q322 275 340 254", wash(C.ink, .89), 1.8);
  line(c, "M343 264Q357 266 370 259M338 328L352 327", wash(C.paper, .7), 2.4);
  bloom(c, 75, 524, 105, 68, peach, .55, 19);
  grain(c, cheek, .26);
  line(c, cheek, wash(peach, .38), 7);
  c.restore();
  line(c, cheek, wash(shadow, .57), 2.9);
  for (let i = 0; i < 9; i++) {
    line(c, `M${242 - i} 101Q219 224 ${190 - i} 223`, wash(C.ink, .58), 1.6);
  }
}

// Keep the eye and the nostril in the same place in the wide and close views.
export function profile(c: Pen) {
  c.translate(653, 164);
  c.scale(-.34, .34);
}

export function lean(c: Pen, t: number, duck = 0) {
  c.translate(711, 536);
  c.rotate(-.53 * duck);
  c.scale(1, 1 + .008 * sin(1.8 * t));
  c.translate(-711, -536);
}

export function forearm(c: Pen, duck = 0) {
  c.save();
  c.translate(669, 371); c.rotate(.2 * duck); c.translate(-669, -371);
  c.drawImage(cached("arm", () => plate(370, 260, p => {
    p.translate(-370, -320);
    nearArm(p);
  })), 370, 320, 370, 260);
  c.restore();
}

export function seated(c: Pen, t: number, duck = 0, beneathArm?: () => void) {
  c.save();
  lean(c, t, duck);
  farArm(c);
  c.restore();
  c.drawImage(cached("skirt", () => plate(570, 300, p => {
    p.translate(-275, -395);
    skirt(p);
  })), 275, 395, 570, 300);
  if (beneathArm) {
    c.save();
    c.clip(dress);
    beneathArm();
    c.restore();
  }
  c.save();
  lean(c, t, duck);
  c.drawImage(cached("seated", () => plate(210, 306, p => {
    p.translate(-575, -280);
    upper(p);
  })), 575, 280, 210, 306);
  forearm(c, duck);
  c.drawImage(cached("locks", () => plate(330, 470, p => {
    p.translate(-530, -126);
    hairAndScarf(p);
  })), 530, 126, 330, 470);
  const sway = 9 * sin(t * 1.3) + 4 * sin(t * 2.2);
  for (let i = 0; i < 7; i++) {
    line(c, `M${760 + i} 363Q${790 + i + sway} 411 ${805 + 2 * i + sway} ${502 + 4 * i}`,
      wash(i % 2 ? light : gold, .63), 1.2);
  }
  profile(c);
  // Paint the silhouette at the current camera scale. The neck and
  // jaw form one contour all the way to the collar.
  portrait(c);
  c.restore();
}
