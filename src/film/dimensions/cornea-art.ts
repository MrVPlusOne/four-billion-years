// The two views share the first film's iris. The nearer lid, dome, reflected
// lashes and pools of shadow follow Mahmoud Hassan Fouda's macro, reversed.
// Far corner and white after Pixel.la 15537. Both CC0.
// https://commons.wikimedia.org/?curid=152301970
// https://commons.wikimedia.org/?curid=51438995
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, clamp, drawn, faded, ground, mix, wash } from "../kit";
import { black, iris, IRIS } from "../replicators/blindspot-art";

const rust = mix(C.selfish, C.proton, .37), honey = mix(C.energy, C.proton, .57);
const clay = mix(rust, C.ink, .49), peach = mix(honey, C.paper, .59);
const brown = mix(black, rust, .21), rose = mix(C.selfish, C.paper, .49);
const sky = mix(C.reporterA, C.card, .72);
const top = "M406 93C430 19 657 60 762 190Q803 243 838 283Q845 292 843 301";
const lower = "C410 487 594 499 762 402Q820 363 843 301";
const bottom = "M401 435" + lower;
const dome = "M406 93C360 170 347 236 362 321Q370 372 401 435";
const side = new Path2D(dome + lower + "Q845 292 838 283Q803 243 762 190C657 60 430 19 406 93Z");

// Diffuse pigment on the fixed plates. Ink goes on separately, once dry.
function wet(c: Pen, radius: number, paint: () => void) {
  c.save();
  c.filter = `blur(${radius * c.getTransform().a}px)`;
  paint();
  c.restore();
}

// A tuft curls together, separating into hairline tips. Each row gives
// the roots, the two bends and the tip of the middle hair.
function lashes(c: Pen, tufts: number[][], count: number, size: number, seed: number) {
  const rand = brushRandom(seed);
  for (const [x, y, u, v, a, b, tx, ty, slope = 0] of tufts) {
    for (let i = 0; i < count; i++) {
      const l = rand() - .5, r = rand() - .5, w = size * (.28 + rand() * .76);
      const root = x + 28 * l, base = y + 6 * r + 28 * l * slope;
      const first = u + l * 29, bend = v + r * 17;
      const nx = (bend - base) / Math.hypot(first - root, bend - base);
      const ny = (root - first) / Math.hypot(first - root, bend - base);
      const path = new Path2D();
      path.moveTo(root - w * nx / 2, base - w * ny / 2);
      path.bezierCurveTo(first - w * nx / 2, bend - w * ny / 2, a + r * 22, b + l * 29, tx + r * 48, ty + l * 39);
      path.bezierCurveTo(a + r * 22, b + l * 29, first + w * nx / 2, bend + w * ny / 2, root + w * nx / 2, base + w * ny / 2);
      const ink = i % 4 ? brown : mix(clay, brown, .46);
      fill(c, path, wash(ink, .57 + .43 * rand()));
      dot(c, root, base, w * .82, wash(ink, .19));
    }
  }
}

function sideLids(c: Pen) {
  const edge = "M359 -32Q383 5 406 93L401 435C391 452 366 445 352 482Q338 528 311 560";
  const skin = new Path2D(edge + "H990V-32Z");
  c.save();
  c.clip(skin);
  fill(c, skin, peach);
  bloom(c, 828, 282, 352, 303, rust, .25, 182);
  bloom(c, 649, 471, 232, 91, rust, .24, 57);
  bloom(c, 466, 69, 147, 96, clay, .45, 72);
  bloom(c, 759, 134, 217, 97, clay, .31, 22);
  bloom(c, 855, 440, 114, 97, C.paper, .43, 11);
  bloom(c, 426, 472, 83, 46, C.card, .66, 56);
  bloom(c, 424, -4, 95, 36, C.paper, .6, 64);
  fill(c, "M373 43Q558 -42 745 148Q557 -16 373 43M373 58Q443 -8 629 69Q463 19 373 58", wash(clay, .55));
  fill(c, "M366 493C490 565 709 493 819 399Q609 585 366 493", wash(clay, .44));
  line(c, "M395 36C468 8 593 22 673 93M412 507Q573 558 748 441", wash(clay, .63), 1.7);
  wet(c, 11, () => {
    line(c, top, wash(brown, .77), 51);
    line(c, bottom, wash(clay, .57), 57);
    line(c, "M397 478Q490 529 676 455", wash(C.paper, .52), 19);
  });
  wet(c, 4, () => {
    line(c, top, wash(brown, .84), 28);
    line(c, bottom, mix(C.paper, rose, .68), 28);
    line(c, bottom, wash(C.card, .81), 9);
  });
  grain(c, skin, .23);
  c.restore();
  line(c, edge, wash(clay, .75), 1.4);
}

function striae(c: Pen, x: number, y: number, rx: number, ry: number) {
  const disc = cached("cornea-iris", () => plate(450, 450, q => {
    q.translate(225, 225);
    q.scale(.54, .54);
    wet(q, 7, () => dot(q, 0, 0, IRIS + 9, wash(black, .69)));
    dot(q, 0, 0, IRIS + 7, C.ink);
    iris(q, 163);
    // The amber fibres darken as they turn into the pupil.
    const collar = new Path2D();
    collar.arc(0, 0, 185, 0, Math.PI * 2);
    wet(q, 12, () => line(q, collar, wash(clay, .52), 35));
    const rand = brushRandom(172);
    // The dark hollows in the amber collar around the pupil.
    for (let i = 0; i < 110; i++) {
      q.rotate(.05 + rand() * .016);
      const r = 174 + 39 * rand(), w = 4 + 14 * rand(), end = r + 18 + 70 * rand();
      fill(q, `M${r} 0Q${r + 28} ${-w} ${end} -8Q${r + 22} ${w} ${r} 0`, wash(brown, .21 + rand() * .32));
    }
  }));
  c.drawImage(disc, x - rx, y - ry, 2 * rx, 2 * ry);
}

function vessels(c: Pen, strokes: string[], strength = 1) {
  strokes.forEach((d, i) => {
    const w = (i % 2 ? 1.15 : 2.1) * strength;
    line(c, d, wash(rose, .12), 2.9 * w);
    line(c, d, wash(C.selfish, .16), w);
  });
}

function oblique(c: Pen) {
  sideLids(c);
  c.save();
  c.clip(side);
  fill(c, side, mix(C.water, C.card, .56));
  bloom(c, 720, 185, 140, 75, C.machine, .4, 53);
  bloom(c, 794, 335, 70, 112, rose, .5, 18);
  bloom(c, 739, 388, 173, 54, peach, .46, 61);
  fill(c, "M802 221Q770 338 760 350Q812 362 855 305Z", wash(rose, .83));
  line(c, "M791 250Q800 323 760 350", wash(clay, .55), 2.4);
  vessels(c, [
    "M801 288C787 282 785 292 772 284S754 268 741 267Q723 266 708 249T661 240",
    "M745 268Q731 264 717 273T688 275L668 282M711 253Q701 238 705 227T702 209M771 283Q761 253 750 247T733 225",
    "M810 338C784 327 779 354 752 342S719 334 708 338S682 352 669 346L644 350",
    "M726 335Q711 316 699 317T679 311L661 314M687 346Q676 373 657 376T628 389M759 344Q753 365 731 372T693 388",
    "M742 158Q755 175 746 189C719 220 701 195 685 191S663 195 642 177",
    "M694 194Q684 199 667 208T663 222M791 373Q774 387 770 390Q753 384 739 392T704 398T674 404",
  ]);
  striae(c, 508, 266, 132, 216);
  wet(c, 16, () => {
    line(c, top, wash(brown, .63), 88);
    line(c, bottom, wash(clay, .47), 38);
  });
  // The dome stands proud of the iris. Its very edge is clear.
  fill(c, dome + "C376 354 360 209 428 97Z", wash(sky, .76));
  fill(c, "M396 113Q339 237 379 362Q350 244 396 113M373 319Q375 357 396 390Q380 351 373 319", wash(C.card, .91));
  fill(c, "M398 153Q374 198 382 268L389 255Q380 224 398 153M402 189Q394 204 395 235L400 224Z", C.card);
  fill(c, "M374 166Q457 85 655 141Q668 180 649 228Q566 252 448 238L411 245L373 263Z", wash(sky, .28));
  fill(c, "M424 191Q443 166 465 172L454 206L416 209ZM470 172L479 176L470 205L460 205Z", wash(C.card, .89));
  // Silhouettes of eyelashes reflected against the sky.
  const rand = brushRandom(15);
  for (let i = 0; i < 32; i++) {
    const x = 409 + i * 7 + rand() * 7, y = 130 + rand() * 34;
    fill(c, `M${x} 53Q${x - 33} ${y} ${x + 19} ${y + 8}Q${x - 20} ${y - 4} ${x + 9} 53`, wash(black, .32 + rand() * .44));
  }
  for (let i = 0; i < 24; i++) {
    const x = 413 + i * 7 + rand() * 11, y = 406 + rand() * 34;
    fill(c, `M${x} 490Q${x - 19} ${y} ${x + 15} ${y - 7}Q${x - 13} ${y + 2} ${x + 6} 490`, wash(brown, .18 + rand() * .21));
  }
  grain(c, side, .15);
  c.restore();
}

function sideFringe(c: Pen) {
  wet(c, 6, () => {
    line(c, top, wash(brown, .57), 23);
    line(c, "M410 45Q453 33 549 56", wash(brown, .42), 19);
    line(c, "M361 488Q470 561 706 462", wash(clay, .38), 17);
  });
  fill(c, top + "C740 174 671 96 581 78Q459 48 406 98", wash(brown, .43));
  line(c, top, brown, 4);
  line(c, "M821 267Q864 299 818 354", wash(clay, .28), 6);
  line(c, dome, mix(C.reporterA, C.ink, .5), 2);
  line(c, bottom, clay, 1.8);
  fill(c, "M401 422Q413 488 560 464Q430 490 406 444M546 465Q627 460 711 421Q641 460 546 465", C.card);
  lashes(c, [
    [410, 39, 340, 34, 265, 81, 174, 46], [437, 55, 341, 56, 291, 101, 167, 87],
    [430, 46, 389, 86, 277, 135, 156, 100], [434, 61, 356, 118, 242, 156, 177, 134],
    [469, 54, 368, 103, 355, 130, 233, 158], [459, 50, 374, 123, 336, 170, 203, 167],
    [502, 48, 427, 112, 382, 168, 255, 180], [538, 54, 443, 132, 458, 153, 321, 183],
    [585, 72, 520, 111, 527, 146, 430, 178], [622, 85, 563, 136, 565, 155, 512, 168],
    [667, 111, 619, 147, 619, 180, 577, 185], [703, 133, 671, 174, 683, 191, 647, 208],
    [484, 57, 390, 111, 391, 155, 256, 155], [507, 55, 390, 151, 341, 177, 295, 163],
    [565, 60, 453, 117, 467, 166, 344, 173], [599, 81, 512, 117, 515, 178, 435, 165],
    [639, 95, 587, 116, 564, 186, 490, 162], [692, 122, 665, 137, 634, 212, 590, 201],
  ], 6, 3.7, 12);
  lashes(c, [
    [374, 474, 321, 437, 286, 452, 206, 484], [383, 480, 331, 459, 260, 425, 187, 468],
    [374, 500, 313, 479, 256, 450, 165, 493], [396, 510, 343, 507, 278, 483, 212, 519],
    [406, 520, 331, 510, 285, 539, 259, 570], [435, 524, 377, 540, 346, 550, 319, 575],
    [522, 525, 472, 542, 445, 559, 427, 587], [593, 509, 542, 540, 545, 563, 526, 587],
    [657, 484, 632, 530, 629, 553, 607, 573], [701, 470, 683, 510, 678, 537, 666, 568],
    [384, 465, 336, 436, 249, 442, 192, 425], [399, 491, 309, 452, 268, 473, 210, 505],
    [421, 497, 365, 470, 303, 508, 219, 525], [476, 514, 404, 527, 384, 555, 329, 567],
    [566, 515, 503, 525, 502, 565, 480, 586], [615, 500, 550, 538, 581, 565, 553, 567],
    [740, 453, 721, 496, 727, 549, 708, 566], [753, 440, 731, 482, 740, 545, 731, 560],
  ], 4, 2.5, 24);
}

// The hypothetical vessels extend from the ends of the ones on the white.
function overgrowth(c: Pen, spread: number, haze: number) {
  if (!spread) return;
  c.save();
  c.clip(side);
  faded(c, haze, () => c.drawImage(cached("haze", () => plate(310, 455, p => {
    wet(p, 11, () => {
      const film = new Path2D();
      film.ellipse(155, 227, 130, 210, 0, 0, Math.PI * 2);
      fill(p, film, wash(C.water, .63));
    });
  })), 353, 39, 310, 455));
  const branches = [
    "M661 240C627 243 615 210 578 228S540 250 511 244S459 200 404 237",
    "M644 350Q623 349 595 327T538 298C503 298 519 313 466 322S436 292 398 297",
    "M628 389C601 384 592 409 557 388S507 371 477 368Q459 368 437 349",
    "M642 177Q606 195 586 180S545 137 513 166T453 178",
    "M535 48Q554 104 526 120S480 140 457 127Q434 118 416 141",
    "M511 476C539 438 491 410 488 376Q478 326 447 314",
  ];
  const forks = [
    "M578 228C557 219 564 205 518 196Q494 192 475 211T439 224",
    "M595 327Q581 303 602 275Q617 261 612 245",
    "M557 388Q567 366 553 343T523 319",
    "M538 298Q556 293 549 269T553 241",
    "M511 244Q473 239 453 258T403 259",
    "M466 322Q455 311 453 282Q453 264 442 250",
    "M513 166Q522 184 501 194T455 196",
    "M644 350Q602 344 580 354Q567 356 545 351T502 354",
    "M526 120Q502 109 481 114T443 119M488 376Q507 358 507 337",
    "M627 389Q603 375 582 380T544 365M586 180Q574 166 581 150T574 119",
    "M511 244Q505 268 478 265T415 274M511 244Q517 228 494 220",
    "M538 298C500 274 491 304 469 291Q452 280 422 286",
  ];
  for (const [paths, k, length, w] of [[branches, spread, 280, 2.68], [forks, clamp((spread - .69) / .31), 154, 1.38]] as const) {
    for (const d of paths) drawn(c, d, length, k, wash(rose, .64), w * 2.1);
    for (const d of paths) drawn(c, d, length, k, C.selfish, w);
  }
  c.restore();
}

export function profile(c: Pen, spread: number, haze: number, blur: number, clear: number) {
  const face = cached("profile", () => plate(960, 540, oblique));
  const foreground = cached("side-fringe", () => plate(960, 540, sideFringe));
  if (blur < 1) {
    c.drawImage(face, 0, 0, 960, 540);
    faded(c, clear, () => {
      const layer = dome + "C376 354 360 209 428 97Z";
      fill(c, layer, wash(C.reporterA, .64));
      line(c, layer, C.paper, 6);
      line(c, layer, mix(C.membrane, C.ink, .42), 3.2);
    });
    overgrowth(c, spread, haze);
    c.drawImage(foreground, 0, 0, 960, 540);
  }
  faded(c, blur, () => c.drawImage(cached("lost-focus", () => plate(480, 270, q => {
    const cloudy = plate(480, 270, p => {
      p.scale(.5, .5);
      p.drawImage(ground(), 0, 0, 960, 540);
      p.drawImage(face, 0, 0, 960, 540);
      overgrowth(p, 1, 1);
      p.drawImage(foreground, 0, 0, 960, 540);
    });
    wet(q, 3.6, () => q.drawImage(cloudy, 0, 0, 480, 270));
  })), 0, 0, 960, 540));
}

// Looking back at the viewer. Lid margins, folds, lash groups and shadow
// masses traced from Liam Welch's photograph (1920 × 1080, crop at 620,250).
// CC0. https://commons.wikimedia.org/wiki/File:Close_up_eye_(Unsplash).jpg
const frontTop = "M103 400C181 307 220 191 353 129C524 46 709 126 880 183";
const frontBottom = "C896 260 806 342 685 398C515 481 389 441 295 454C207 452 174 486 103 461Q67 446 103 400";
const opening = new Path2D(frontTop + frontBottom);

function surround(c: Pen) {
  c.fillStyle = mix(C.paper, peach, .62);
  c.fillRect(0, 0, 960, 540);
  bloom(c, 319, 195, 263, 137, rust, .22, 39);
  bloom(c, 548, 16, 216, 84, clay, .38, 44);
  bloom(c, 741, 54, 175, 68, C.card, .76, 60);
  bloom(c, 239, 493, 127, 107, clay, .56, 6);
  bloom(c, 461, 443, 232, 126, clay, .48, 9);
  bloom(c, 536, 501, 204, 90, rust, .27, 33);
  bloom(c, 815, 332, 175, 71, rust, .28, 98);
  bloom(c, 810, 478, 211, 102, C.card, .62, 57);
  bloom(c, 129, 305, 105, 118, C.paper, .42, 90);
  const crease = "M81 362C155 74 383 14 624 9Q859 -6 939 69";
  fill(c, crease + "C786 -11 566 19 400 83Q206 148 81 362", wash(clay, .54));
  line(c, crease, wash(clay, .61), 3);
  fill(c, "M117 315C201 128 395 36 598 29Q204 98 117 315M592 7Q783 -8 853 27Q776 3 592 7", wash(brown, .45));
  wet(c, 12, () => {
    line(c, crease, wash(clay, .65), 20);
    line(c, frontTop, wash(clay, .54), 48);
    line(c, "M880 183" + frontBottom, wash(rust, .52), 55);
  });
  wet(c, 4, () => line(c, "M880 183" + frontBottom, wash(clay, .55), 23));
  fill(c, "M119 492C308 435 464 532 705 415Q662 468 520 485Q361 503 119 492", wash(clay, .51));
  fill(c, "M620 540Q820 498 952 354Q802 506 681 538", wash(clay, .27));
  const field = new Path2D();
  field.rect(0, 0, 960, 540);
  grain(c, field, .2);
  c.save();
  c.clip(opening);
  fill(c, opening, mix(C.paper, C.water, .45));
  bloom(c, 205, 312, 208, 207, clay, .63, 42);
  bloom(c, 150, 384, 122, 147, rust, .39, 68);
  bloom(c, 756, 184, 128, 100, C.machine, .26, 37);
  bloom(c, 693, 271, 93, 103, C.card, .72, 57);
  bloom(c, 885, 195, 32, 93, rose, .84, 89);
  vessels(c, [
    "M132 435Q145 423 166 430Q187 401 229 401C258 402 258 378 285 379T310 362",
    "M205 406C229 368 214 365 248 343Q262 327 273 329M248 343Q246 326 258 309",
    "M876 215C836 229 838 260 796 260Q766 262 737 288L694 293",
    "M819 254C786 245 786 222 758 223T680 202M791 260Q772 277 765 306Q759 318 732 322",
    "M866 275Q826 314 808 308C767 299 785 339 749 351Q728 355 689 349",
    "M832 300Q809 298 794 289T762 285M734 352Q711 362 693 359T666 357",
  ], .61);
  grain(c, opening, .14);
  c.restore();
}

function fringe(c: Pen) {
  c.save();
  c.clip(opening);
  wet(c, 24, () => {
    line(c, frontTop, wash(brown, .52), 128);
    line(c, "M103 461Q182 489 291 455C513 453 496 475 696 396", wash(brown, .71), 81);
    line(c, "M155 449Q275 360 285 230", wash(clay, .39), 117);
  });
  wet(c, 6, () => line(c, frontTop, wash(black, .46), 39));
  fill(c, "M77 391L111 399Q154 426 173 482L65 479", mix(rose, clay, .47));
  fill(c, "M97 416Q132 413 153 455Q109 446 97 416", wash(rose, .62));
  dot(c, 119, 451, 3, C.card);
  fill(c, "M107 448Q117 458 141 454Q111 461 107 448", C.paper);
  c.restore();
  wet(c, 6, () => line(c, frontTop, wash(black, .72), 19));
  line(c, frontTop, brown, 6);
  line(c, "M880 183" + frontBottom, wash(clay, .87), 2.4);
  fill(c, "M525 444Q746 407 853 282Q768 400 525 444M166 479Q198 477 248 463Q209 477 166 479", wash(C.card, .76));
  lashes(c, [
    [155, 328, 181, 307, 177, 299, 185, 276, -1.4], [208, 252, 226, 220, 215, 214, 225, 194, -1.2],
    [245, 207, 243, 206, 243, 167, 231, 164, -1], [265, 188, 267, 164, 250, 149, 242, 139, -.9],
    [294, 164, 297, 155, 263, 122, 272, 125, -.7], [316, 150, 320, 133, 305, 126, 303, 104, -.6],
    [341, 135, 330, 119, 348, 104, 321, 84, -.47], [363, 124, 354, 104, 348, 102, 343, 90, -.39],
    [378, 118, 383, 101, 360, 94, 364, 84, -.37], [403, 110, 414, 92, 388, 74, 395, 76, -.29],
    [422, 104, 428, 92, 411, 72, 404, 70, -.21], [447, 99, 456, 86, 432, 65, 436, 62, -.15],
    [465, 97, 472, 78, 465, 80, 450, 58], [488, 95, 490, 79, 468, 67, 468, 56],
    [501, 95, 510, 80, 495, 72, 483, 53], [521, 95, 526, 78, 502, 68, 517, 53],
    [542, 95, 566, 82, 529, 75, 531, 52], [561, 95, 562, 80, 582, 69, 575, 53],
    [574, 98, 609, 106, 596, 72, 597, 61], [598, 100, 631, 113, 636, 79, 608, 62, .2],
    [623, 106, 661, 116, 646, 76, 633, 63, .2], [643, 110, 689, 130, 668, 95, 653, 77, .2],
    [658, 114, 717, 142, 682, 84, 699, 87, .23], [690, 121, 735, 149, 714, 91, 701, 80, .3],
    [724, 131, 786, 166, 753, 87, 733, 80, .31], [760, 142, 835, 181, 814, 108, 784, 99, .33],
    [774, 148, 803, 159, 865, 161, 861, 122, .33], [790, 153, 831, 181, 872, 144, 891, 116, .34],
    [807, 159, 869, 182, 939, 153, 960, 124, .34], [823, 164, 897, 180, 938, 176, 992, 142, .34],
    [853, 174, 894, 193, 956, 201, 1026, 148, .34], [874, 181, 937, 211, 967, 199, 1039, 171, .34],
  ], 7, 3.38, 191);
  wet(c, 5, () => line(c, "M288 470C601 503 787 397 875 287", wash(brown, .29), 13));
  lashes(c, [
    [328, 473, 367, 454, 364, 507, 368, 536], [377, 472, 392, 447, 435, 516, 422, 556],
    [407, 478, 413, 461, 424, 508, 433, 536], [437, 478, 471, 443, 463, 504, 469, 555],
    [471, 479, 478, 449, 521, 486, 509, 541], [505, 477, 540, 454, 532, 514, 544, 557],
    [541, 473, 557, 452, 603, 510, 597, 539], [568, 465, 607, 449, 644, 514, 636, 556],
    [599, 457, 644, 429, 682, 494, 693, 510], [621, 449, 667, 415, 678, 476, 713, 517],
    [661, 434, 670, 402, 728, 439, 735, 465], [696, 420, 731, 389, 788, 441, 793, 484],
    [718, 407, 760, 383, 806, 408, 829, 454], [753, 381, 810, 351, 845, 394, 867, 445],
    [774, 367, 825, 341, 869, 379, 896, 400], [794, 360, 877, 321, 901, 390, 963, 432],
    [814, 342, 887, 302, 945, 350, 973, 391], [858, 303, 911, 254, 945, 284, 990, 310],
  ], 4, 2.5, 717);
}

export function front(c: Pen, t: number, dx: number) {
  c.drawImage(cached("surround", () => plate(960, 540, surround)), 0, 0, 960, 540);
  c.save();
  c.clip(opening);
  c.translate(dx, 1.5 * Math.sin(t * 1.7));
  striae(c, 478, 270, 198, 197);
  fill(c, "M294 261Q328 83 501 88Q665 122 668 234L619 224L590 240L514 212L497 222Q375 208 294 261", wash(sky, .13));
  fill(c, "M486 191Q508 184 534 187L530 219L482 225ZM541 188L553 191L550 218L536 219Z", wash(C.card, .72));
  fill(c, "M645 250L663 255Q663 281 651 307L634 301Q644 278 645 250M630 311L650 316L644 337L620 330Z", wash(C.card, .72));
  fill(c, "M584 279Q593 321 635 356Q598 327 584 279M601 320L622 337Q624 343 601 320", wash(sky, .75));
  c.restore();
  c.drawImage(cached("fringe", () => plate(960, 540, fringe)), 0, 0, 960, 540);
}
