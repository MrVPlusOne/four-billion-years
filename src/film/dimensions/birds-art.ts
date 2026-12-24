// The four wings pivot separately at the thorax. Coordinates follow the
// spread specimen of Anax junius by Andrew J. Cattoir, NPS (public domain),
// Wikimedia Commons, File:Anax junius with scale.jpg.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, mix, wash } from "../kit";

const lake = mix(C.ok, C.membrane, .44);
const pine = mix(lake, C.ink, .56);
const amber = mix(C.energy, C.proton, .38);
const brown = mix(amber, C.ink, .63);

// The crossveins form cells, small and almost square along the leading
// edge, larger and more irregular in the field behind the radial veins.
function lace(c: Pen, back: boolean) {
  const rand = brushRandom(back ? 173 : 918);
  const net = new Path2D();
  let prev: number[][] = [];
  for (let j = 0; j < 23; j++) {
    const row = [];
    for (let i = 0; i < 42; i++) {
      const x = 20 + (i + .5 * (j % 2)) * 13 + 6 * rand();
      const y = (back ? 176 : -18 + x * .32) + j * 13 + 6 * rand();
      row.push([x, y]);
      net.moveTo(x, y - 4); net.lineTo(x, y + 4);
      if (j && i && i < 41) {
        net.moveTo(prev[i][0], prev[i][1] + 4);
        net.lineTo(x, y - 4);
        const k = i + 2 * (j % 2) - 1;
        net.lineTo(prev[k][0], prev[k][1] + 4);
      }
    }
    prev = row;
  }
  line(c, net, wash(brown, .47), 1.05);
}

const wing = (back: boolean) => cached("darner-wing" + back, () => plate(256, 100, c => {
  c.scale(.5, .5);
  c.translate(-25, back ? -208 : -25);
  const edge = new Path2D(back
    ? "M516 216L320 251C243 252 150 255 101 267Q55 281 42 311C35 337 85 354 136 367Q242 399 297 400L402 395C431 392 503 346 508 318Q512 312 502 291L516 237Z"
    : "M523 167C464 113 396 115 291 90L150 39C108 28 66 34 52 60C42 85 115 143 191 177C230 204 319 210 479 213Q514 213 523 167Z");
  fill(c, edge, wash(C.paper, .72));
  c.save(); c.clip(edge);
  bloom(c, 111, back ? 320 : 65, 85, 90, lake, .19, 81);
  bloom(c, 340, back ? 340 : 120, 169, 69, C.energy, .20, 29);
  bloom(c, 483, back ? 216 : 167, 130, 69, amber, .60, 77);
  grain(c, edge, .39);
  lace(c, back);
  const veins = back
    ? `M519 222Q339 262 320 260Q85 254 37 305M519 229Q369 267 318 270Q145 263 37 322
       M517 234Q449 262 317 278C172 325 114 277 36 331M508 243Q466 268 433 282Q398 320 375 322L247 403
       M495 250Q433 274 376 277Q315 291 283 325Q203 374 137 374M442 258L445 294L396 339L341 401
       M504 226L460 248L459 258L410 266L355 283L314 317L257 351L213 390M320 251Q330 266 313 280`
    : `M524 172C426 133 405 130 288 103C176 65 100 6 47 71M523 182C409 151 393 135 284 113Q141 35 47 68
       M515 188C463 182 392 137 271 127Q161 68 42 81M517 187L418 186Q359 145 292 136L209 129L46 77
       M513 194L452 203L411 204Q355 177 251 171Q176 168 103 109
       M292 89Q298 106 280 114M439 164L410 164L370 151L338 164L311 160L231 140L175 138M370 151L398 178L417 202`;
  line(c, veins, wash(brown, .88), 1.75);
  line(c, back ? "M514 222Q408 245 319 261L106 269" : "M518 168Q441 124 290 103L135 39", brown, 3.7);
  fill(c, back ? "M96 264L141 256L144 266L104 273Z" : "M115 32L151 37L156 48L121 40Z", brown);
  line(c, edge, brown, 5.5);
  c.restore();
  line(c, edge, C.ink, 1.9);
}));

const darner = () => cached("darner", () => plate(96, 391, c => {
  c.scale(.5, .5); c.translate(-449, -15);
  const body = new Path2D(`M543 87Q499 105 501 146Q511 179 501 207L510 262
    Q515 294 525 312Q539 338 528 381L534 717L537 750L546 770L555 744L561 716L560 384
    Q542 330 566 294Q585 258 576 224Q595 212 580 178Q601 114 565 94Z`);
  fill(c, body, pine);
  c.save(); c.clip(body);
  bloom(c, 525, 135, 52, 137, C.ok, .87, 391);
  bloom(c, 553, 273, 36, 57, C.reporterA, .94, 29);
  line(c, "M539 347L544 733", lake, 24);
  const seams = [360, 388, 445, 507, 572, 632, 675, 702, 724];
  for (const y of seams) {
    line(c, `M523 ${y - 13}q21 8 42 -1`, amber, 16);
    line(c, `M524 ${y}q19 5 43 -1`, C.ink, 7);
  }
  line(c, "M544 303C538 412 547 596 548 731", wash(C.ink, .89), 12);
  line(c, "M536 358Q541 565 540 713", wash(C.paper, .46), 3.5);
  const rng = brushRandom(378);
  for (let i = 0; i < 86; i++) {
    const x = 498 + 93 * rng(), y = 98 + 221 * rng();
    line(c, `M${x} ${y}q-4 6 1 10`, wash(i % 4 ? C.ink : C.water, rng() * .44), 1.1);
  }
  grain(c, body, .69); c.restore();
  line(c, body, C.ink, 4);
  line(c, "M534 726Q535 766 545 785L547 770L553 785Q560 768 561 723", C.ink, 5);
  for (const side of [-1, 1]) {
    c.save(); c.translate(544, 0); c.scale(side, 1);
    line(c, "M28 129Q46 126 65 100Q80 74 84 53M31 144Q62 148 59 134L54 95M34 223Q59 248 53 258L40 301", C.ink, 5);
    line(c, "M84 54L94 44Q98 42 99 49M54 96Q52 79 63 80M40 300L32 311M68 96l10 -4M70 90l12 -5M75 80l9 -4", C.ink, 2.5);
    fill(c, "M26 101Q9 112 6 142L35 157Q10 139 18 126Z M18 240L30 249L19 265L35 261Z", amber);
    line(c, "M3 111Q2 150 27 162L9 174Q4 186 28 198L8 214L24 227L2 234", C.ink, 4);
    for (const y of [160, 180, 214, 229]) {
      line(c, `M17 ${y - 4}q13 12 25 1`, C.ink, 12);
      line(c, `M23 ${y - 3}q4 6 13 2`, mix(amber, C.paper, .48), 5);
    }
    const eye = new Path2D("M0 59Q10 42 29 52C59 61 56 102 39 101Q0 101 0 89Z");
    fill(c, eye, brown); c.save(); c.clip(eye);
    bloom(c, 27, 91, 28, 21, amber, .96, 84);
    for (let i = 0; i < 91; i++) dot(c, 50 * rng(), 46 + 59 * rng(), 1.4, wash(C.paper, rng() * .47));
    grain(c, eye, .63); c.restore();
    line(c, eye, C.ink, 3.5);
    line(c, "M7 64Q20 48 35 63", wash(C.paper, .69), 3);
    c.restore();
  }
  fill(c, "M518 53Q530 12 574 42L576 56L555 52L545 58Z", C.ink);
  line(c, "M535 45Q542 34 558 42", C.dead, 6);
}));

/** Seen from above, pointing north at zero rotation. The thorax stays at
 * the given position even as the wings foreshorten in a turn. */
export function dragonfly(c: Pen, x: number, y: number, span: number, angle: number, phase: number, bank = 0) {
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(span / 502, span / 502);
  for (const side of [-1, 1]) {
    for (const back of [true, false]) {
      const hinge = back ? 16 : -10;
      const beat = Math.sin(phase + (back ? 1.8 : 0));
      c.save(); c.translate(0, hinge);
      c.scale(side, 1); c.rotate(.052 * beat + bank * .14 * side);
      c.scale(Math.cos(.38 * beat + side * bank), 1);
      c.drawImage(wing(back), -259.5, (back ? 8 : -83.5) - hinge, 256, 100);
      c.restore();
    }
  }
  c.drawImage(darner(), -47.5, -88.5, 96, 391);
  c.restore();
}

// European bee-eater, traced from Jose Lodos Benavente's CC0 photograph
// File:Bee-eater flying in León, Spain.jpg (Wikimedia Commons). The modern
// bird demonstrates how an aerial hunter catches prey, not a fossil species.
const ochre = mix(C.energy, C.ink, .23);
const rust = mix(C.proton, C.ink, .26);

const flightFeathers = (near: boolean) => cached("primaries" + near, () => plate(440, 430, c => {
  if (near) c.translate(-165, 3);
  else c.translate(-440, -380);
  const edge = new Path2D(near
    ? `M600 300Q570 256 586 216C583 185 331 75 205 17Q166 3 214 41Q145 15 202 56Q178 66 222 83
       Q199 98 239 110Q218 125 256 140Q238 152 264 167Q256 184 281 193Q266 205 297 216
       Q282 225 308 231Q301 241 311 246Q306 254 317 260Q312 266 323 279Q319 287 328 297
       Q321 305 334 311Q328 319 340 329Q334 335 348 344Q345 351 355 358L355 384Q424 339 490 339C530 337 578 338 600 300Z`
    : `M657 384L775 431Q798 439 810 495C838 558 858 704 862 782Q861 812 838 774
       Q831 814 810 762Q788 772 778 728Q749 749 744 704Q719 706 716 680Q685 675 686 654
       Q660 658 656 633Q632 632 632 617Q611 616 619 594Q592 590 591 581Q573 576 576 566
       Q556 562 557 552Q539 549 538 538Q519 531 519 522Q503 518 505 508Q486 505 480 492
       Q466 488 455 466L451 439Z`);
  fill(c, edge, mix(ochre, C.paper, .28)); c.save(); c.clip(edge);
  bloom(c, near ? 447 : 653, near ? 194 : 470, 146, 169, ochre, .91, 725);
  bloom(c, near ? 378 : 587, near ? 275 : 543, 128, 85, C.proton, .62, 75);
  bloom(c, near ? 553 : 737, near ? 344 : 419, 110, 87, C.ink, .72, 71);
  fill(c, near
    ? "M164 1Q315 77 327 188Q386 245 382 386L181 393Z"
    : "M460 442C605 467 581 670 867 768L868 815L473 811Z", wash(C.ink, .84));
  const tips = near
    ? [[209, 40], [201, 55], [219, 83], [237, 110], [255, 140], [265, 166], [278, 194], [295, 215], [307, 232], [316, 260], [325, 282], [332, 308], [339, 328], [351, 355]]
    : [[838, 776], [810, 763], [778, 731], [744, 703], [715, 679], [686, 654], [655, 633], [632, 616], [617, 594], [590, 579], [574, 565], [556, 551], [536, 536], [518, 520], [503, 506]];
  tips.forEach(([x, y], i) => {
    const bx = near ? 445 + 7 * i : 812 - 10 * i;
    const by = near ? 129 + 11 * i : 497 - 5 * i;
    fill(c, `M${x} ${y}Q${(x + bx) / 2} ${(y + by) / 2 - 13} ${bx} ${by}L${x} ${y + 4}Z`, wash(C.ink, .41));
    line(c, `M${x} ${y}L${bx} ${by}`, wash(C.ink, .76), 1.9);
    line(c, `M${x + 6} ${y - 3}L${bx} ${by}`, wash(C.paper, .41), 1.5);
  });
  const plumage = brushRandom(143);
  for (let i = 0; i < 490; i++) {
    const x = (near ? 374 : 502) + 256 * plumage(), y = (near ? 115 : 390) + 207 * plumage();
    line(c, `M${x} ${y}q-2 5 -9 ${near ? 3 : 9}`, wash(i % 2 ? C.paper : C.ink, .27 * plumage()), 1.6);
  }
  grain(c, edge, .75); c.restore();
  line(c, edge, C.ink, 2.6);
}));

const beeEater = () => cached("bee-eater", () => plate(754, 310, c => {
  c.translate(-37, -273);
  const body = new Path2D(`M52 567L103 540L221 482Q265 458 365 383Q393 329 517 296Q568 287 605 292
    Q674 286 740 295Q779 296 777 328C768 370 712 397 661 417Q586 463 432 470L287 486L163 545
    Q150 554 113 548L52 569Z`);
  fill(c, body, lake); c.save(); c.clip(body);
  bloom(c, 523, 356, 167, 95, C.reporterA, .9, 586);
  bloom(c, 583, 332, 58, 62, C.water, .77, 383);
  bloom(c, 391, 386, 165, 64, C.machine, .85, 284);
  bloom(c, 611, 448, 186, 39, C.ink, .62, 822);
  bloom(c, 281, 511, 211, 63, C.energy, .61, 317);
  fill(c, "M46 563L226 480L373 379L272 475L117 537Z", pine);
  line(c, "M129 531Q249 496 328 417", wash(C.paper, .57), 3);
  fill(c, "M590 276Q597 331 650 348Q700 341 733 285Z", rust);
  bloom(c, 644, 302, 65, 18, amber, .65, 792);
  fill(c, "M638 343Q651 405 729 397L794 346L775 289L733 315Z", C.energy);
  fill(c, "M637 340Q662 385 756 327L766 290Q694 290 637 340Z", C.paper);
  bloom(c, 739, 363, 48, 34, amber, .65, 5);
  bloom(c, 698, 316, 31, 14, C.reporterA, .83, 6);
  fill(c, "M637 342Q658 321 690 315Q720 306 757 323C713 339 696 356 637 342Z", C.ink);
  line(c, "M642 347Q660 403 714 393", pine, 8);
  const rand = brushRandom(279);
  for (let j = 0; j < 2700; j++) {
    const x = 278 + 500 * rand(), y = 287 + 192 * rand();
    const size = x > 622 ? 4 : 10;
    line(c, `M${x} ${y}q-2 3 ${-size * (1 + rand())} ${rand() * 6}`, wash(j % 3 ? C.paper : pine, rand() * .44), 1);
  }
  grain(c, body, .57); c.restore();
  line(c, body, C.ink, 3.2);
  line(c, "M52 562L116 537", C.ink, 3);
  fill(c, "M399 442Q414 426 419 441L421 454L414 470L406 472L409 463Q402 472 397 470Z", pine);
  line(c, "M415 436Q425 448 413 471L412 478M413 457Q411 476 398 479M408 455Q405 471 397 471", C.ink, 3);
  line(c, "M401 452Q404 445 412 445M417 451L415 458", C.dead, 1.8);
  line(c, "M684 326Q695 304 720 319", wash(C.paper, .78), 2);
  dot(c, 704, 326, 10.5, C.proton); dot(c, 705, 325, 7.7, C.ink); dot(c, 708, 322, 2.7, C.paper);
}));

/** Guide the bird by a point just in from the tip of its bill. The prey
 * passes in front of the lower jaw and behind the upper one. */
export function hunter(c: Pen, x: number, y: number, scale: number, tilt: number, roll: number, gape: number, prey?: () => void) {
  c.save(); c.translate(x, y); c.rotate(tilt); c.scale(scale, scale);
  c.translate(-815, -299);
  function feathers(near: boolean) {
    c.save();
    const hinge = near ? 342 : 422;
    c.translate(537, hinge);
    c.transform(1, 0, roll * .27, 1 + (near ? -.48 : .28) * roll, 0, 0);
    c.translate(-537, -hinge);
    c.drawImage(flightFeathers(near), near ? 165 : 440, near ? -3 : 380, 440, 430);
    c.restore();
  }
  feathers(false);
  c.drawImage(beeEater(), 37, 273, 754, 310);
  feathers(true);
  c.save(); c.translate(743, 325); c.rotate(gape * .38);
  fill(c, "M-2 -4L99 -38Q53 -20 34 1Q14 6 0 5Z", C.ink);
  fill(c, "M4 -1L79 -30Q36 -8 11 1Z", amber);
  c.restore(); c.restore();
  prey?.();
  c.save(); c.translate(x, y); c.rotate(tilt); c.scale(scale, scale);
  c.translate(-815, -299);
  fill(c, "M737 326Q771 287 843 286Q786 313 745 327Z", C.ink);
  fill(c, "M752 317Q783 291 833 288Q801 291 752 317Z", C.machine);
  line(c, "M761 313L771 308", wash(C.paper, .47), 1.8);
  c.restore();
}
