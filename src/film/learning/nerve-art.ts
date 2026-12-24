// The dodge, the measuring bench, and three things waiting at the line.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { neuron } from "../cells";
import { oval } from "../cells-art";
import { C, cached, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { washed } from "../soup/dam-art";

const indigo = mix(C.membrane, C.ink, .57);
const brass = mix(C.energy, C.proton, .22);
const bronze = mix(brass, C.ink, .65);

// PxHere 750431 (CC0), at 1200 × 1696. Follow the lit edge from brow to chin,
// the lock that falls across the cheek, the lid and the planes in shadow.
function portrait(p: Pen) {
  p.scale(.5, .5);
  const shape = new Path2D(`M-60 1360C115 1190 83 742 171 537C262 327 326 56 564 28
    C652 19 645 3 684 13C774 11 840 103 787 224C823 277 865 404 857 455Q850 481 851 498
    C841 548 887 600 928 640Q961 682 907 706C888 715 883 727 901 747
    Q912 758 906 778Q900 794 884 794C903 800 902 832 884 842Q866 854 878 887
    C894 949 855 971 811 965Q867 1134 825 1278L910 1480H-60Z`);
  washed(p, shape, indigo, [80, 20, 937, 1390], 32, { edge: 4, pale: .06, tooth: .36 });
  p.save();
  p.clip(shape);
  const face = new Path2D(`M700 173Q658 321 664 436Q663 499 706 638Q772 880 697 980
    L836 968L974 943L968 323Z`);
  fill(p, face, mix(C.membrane, C.paper, .47));
  p.save();
  p.clip(face);
  bloom(p, 859, 379, 124, 295, C.paper, .39, 124);
  bloom(p, 758, 733, 90, 160, C.paper, .32, 16);
  bloom(p, 727, 527, 103, 49, indigo, .42, 19);
  fill(p, "M660 449Q725 377 805 411Q845 424 825 457Q799 394 660 449M823 700Q804 653 872 629Q840 666 846 706M811 805Q821 775 901 772L884 794ZM703 896Q774 953 881 962L677 995", wash(indigo, .41));
  fill(p, "M671 443Q766 365 831 440L818 454Q792 395 671 443M855 697Q872 659 914 688Q905 699 887 694ZM811 806Q831 795 887 793", indigo);
  line(p, "M812 821Q846 843 885 838M710 511Q764 472 792 486", wash(indigo, .53), 4);
  grain(p, face, .29);
  p.restore();
  const waves = new Path2D();
  for (let i = 0; i < 10; i++) {
    waves.moveTo(779 + i, 205 - i * 3);
    waves.bezierCurveTo(779 - 5 * i, -50, 596 - 17 * i, 210 + 10 * i, 511 - 19 * i, 535);
  }
  line(p, waves, wash(C.water, .22), 1.7);
  const cuts = new Path2D();
  for (let i = 0; i < 26; i++) {
    const x = 16 * i, y = 20 * Math.sin(i);
    cuts.moveTo(686 - x * .2, 90 + y);
    cuts.bezierCurveTo(452 - x * .41, 242, 532 - x, 701 + y, 249 - x * .56, 1252);
  }
  line(p, cuts, wash(C.water, .13), 2);
  line(p, "M716 44Q647 260 719 484M688 122C631 459 846 795 663 1057M667 332C638 753 816 710 656 1311M514 837Q443 1085 201 1250", wash(indigo, .74), 3);
  p.restore();
  line(p, shape, indigo, 4);
}

function eye(c: Pen, shut: number) {
  c.save();
  c.translate(0, 519);
  c.scale(1, 1 - .97 * shut);
  c.translate(0, -519);
  const white = new Path2D("M714 523Q751 502 787 502Q800 513 787 537Q753 535 714 523Z");
  fill(c, white, C.water);
  c.clip(white);
  fill(c, oval(773, 516, 15, 24), C.ink);
  dot(c, 778, 512, 4, C.paper);
  c.restore();
  const dy = shut * 15;
  fill(c, `M702 528Q771 ${473 + 39 * shut} 818 ${501 + dy}Q806 ${507 + dy} 787 ${507 + dy}Q751 508 702 528Z`, C.ink);
  line(c, `M723 526Q767 ${539 - dy} 799 ${538 - dy}M776 ${501 + dy}Q801 ${505 + dy} 812 ${493 + dy}`, C.ink, 4);
}

// Left hemisphere seen through the hair. The two paths meet in the midbrain.
function cutaway(c: Pen) {
  const ink = mix(C.selfish, C.ink, .5), blush = mix(C.selfish, C.paper, .47);
  const stem = "M407 400Q501 478 505 566T483 903L455 904Q490 587 437 536L365 467Z";
  const cord = c.createLinearGradient(0, 765, 0, 904);
  cord.addColorStop(0, blush);
  cord.addColorStop(1, wash(blush, 0));
  c.fillStyle = cord;
  c.fill(new Path2D(stem));
  c.translate(116, 8);
  c.scale(.84, .87);
  const hind = new Path2D("M306 432C256 540 361 599 432 526Q463 464 405 434Z");
  washed(c, hind, blush, [272, 414, 439, 572], 11, { edge: 4 });
  c.save();
  c.clip(hind);
  for (let i = 0; i < 8; i++) line(c, `M${307 + 14 * i} 469q-17 45 16 72`, wash(ink, .66), 3);
  c.restore();
  const brain = new Path2D(`M264 469Q226 456 237 409Q219 377 255 341Q246 300 291 267
    Q292 215 349 205Q362 165 422 164Q453 129 495 148Q551 117 593 161Q650 143 673 195
    Q735 202 728 251Q773 282 739 315Q753 367 692 368Q654 393 621 376
    Q674 446 611 470Q556 498 505 467C462 463 451 432 404 449Q355 493 317 473Q284 493 264 469Z`);
  washed(c, brain, blush, [220, 120, 760, 494], 42, { edge: 5, pale: .25 });
  const furrows = `M256 342C287 318 340 386 384 304Q393 273 430 280T459 227
    M289 266Q325 243 357 276T409 240M349 205C334 252 429 193 425 162
    M319 340Q301 302 332 290M427 208C473 168 523 226 544 172M599 159Q575 185 615 221T616 298
    M674 196Q660 224 683 240T666 282M732 255Q688 258 710 301Q715 329 686 324
    M495 149Q463 155 476 174M509 249C552 222 536 300 581 306
    M540 219Q549 200 575 218M239 411Q271 408 290 380M318 473Q289 445 332 419T409 364
    M346 368Q337 401 379 393M407 447C450 391 485 440 494 397Q511 345 575 369Q607 380 628 378
    M455 334Q493 319 478 274M507 322Q555 320 577 341M517 403Q548 375 564 413T623 434
    M643 367Q617 316 662 306M483 438Q518 427 534 458`;
  line(c, furrows, wash(ink, .19), 13);
  line(c, furrows, wash(ink, .86), 4);
}

const nerve = "M747 519C689 515 639 481 564 437Q524 407 494 401C435 390 475 471 484 552C501 725 472 762 470 821Q469 872 373 916";
export function dodge(c: Pen, t: number, x: number, duck: number, inside: number, pulse: number) {
  c.save();
  c.translate(x - 75 * duck, 242 + 81 * duck + 2 * Math.sin(t * 1.5));
  c.rotate(.18 * duck);
  const scale = .475 - .14 * duck;
  c.scale(scale, scale);
  c.translate(-477, -457);
  c.drawImage(cached("portrait", () => plate(500, 723, portrait)), 0, 0, 1000, 1446);
  eye(c, ease(duck, .02, .4));
  faded(c, inside, () => {
    c.drawImage(cached("cortex", () => plate(308, 419, p => {
      p.scale(.5, .5);
      p.translate(-185, -95);
      cutaway(p);
    })), 185, 95, 616, 838);
    const roots = "M487 596Q422 634 375 594L323 571M405 611Q378 612 341 643M488 616Q579 635 613 697L660 741M571 649Q618 660 649 642M483 708Q386 724 326 827L211 906M381 758Q356 809 364 839M473 783C584 780 621 854 656 975M584 822Q638 840 682 823M453 864Q535 891 542 1008";
    line(c, roots, wash(C.water, .63), 4.6);
    line(c, nerve, C.ink, 23);
    line(c, nerve, mix(C.membrane, C.paper, .58), 14);
    if (pulse > 0 && pulse < 1.25) {
      c.save();
      c.setLineDash([182, 1400]);
      c.lineDashOffset = 182 - 898 * pulse;
      line(c, nerve, C.proton, 31);
      line(c, nerve, mix(C.energy, C.paper, .42), 16);
      c.restore();
    }
  });
  c.restore();
}

export function stone(c: Pen, u: number) {
  c.save();
  c.translate(1018 - 1130 * u, 238 - 351 * u + 164 * u * u);
  c.rotate(-7.2 * u);
  c.drawImage(cached("pebble", () => plate(104, 86, p => {
    const body = new Path2D("M7 57Q3 45 20 22L56 6Q62 5 71 10L93 34Q104 51 86 67L48 79Q20 80 7 57Z");
    washed(p, body, mix(C.proton, C.dead, .54), [6, 5, 96, 80], 56, { edge: 2.5, pale: .13 });
    fill(p, "M6 56L44 46L61 35L93 34Q104 51 86 67L48 79Q20 80 6 56Z", wash(C.ink, .52));
    fill(p, "M45 45L59 6L21 24L6 55Z", wash(C.paper, .5));
    const cuts = new Path2D();
    for (let i = 0; i < 12; i++) cuts.addPath(new Path2D(`M${40 + 5 * i} 55l-13 26`));
    hatch(p, body, cuts, C.ink);
    line(p, "M26 25L45 45L59 7M62 35L85 65", wash(C.ink, .58), 1.2);
  })), -52, -43, 104, 86);
  c.restore();
}

export function sun(c: Pen, x: number, y: number, t: number) {
  c.save();
  c.translate(x, y);
  for (let i = 0; i < 22; i++) {
    const r = (i % 2 ? 46 : 58) + 3 * Math.sin(t * 2 + i);
    c.rotate(Math.PI / 11);
    line(c, `M36 0H${r}`, brass, i % 2 ? 2 : 3);
  }
  washed(c, oval(0, 0, 30, 30), C.energy, [-30, -30, 30, 30], 61, { pale: .06 });
  c.restore();
}

// Hind limb of Rana temporaria, iNaturalist 436880879 (CC0), enlarged
// from the 768 px photograph. Keep the folds where calf and ankle turn.
function leg(p: Pen) {
  const olive = mix(C.ok, C.energy, .63), umber = mix(C.ink, brass, .28);
  const shape = new Path2D(`M352 390Q302 384 286 390L350 361Q382 349 367 331
    Q356 312 291 315Q253 320 220 317Q215 326 223 340Q266 336 301 341
    Q269 362 232 387C191 414 290 451 330 443Q355 430 352 390Z`);
  const rays = "M264 323Q199 327 177 305M261 327Q174 348 138 371M258 333L199 393M236 322Q190 341 147 329M256 335Q253 358 240 371";
  fill(p, "M179 306Q194 325 261 316L265 335L241 370Q241 345 200 392Q231 345 138 371Q207 344 147 329Q211 333 179 306Z", wash(olive, .48));
  line(p, rays, umber, 7);
  line(p, rays, mix(C.paper, olive, .45), 5);
  for (const [x, y] of [[177, 305], [138, 371], [199, 393], [147, 329], [240, 371]]) dot(p, x, y, 3.6, umber);
  washed(p, shape, olive, [212, 313, 373, 444], 18, { edge: 1.4, pale: .36 });
  p.save();
  p.clip(shape);
  const rand = brushRandom(773);
  for (let i = 0; i < 540; i++) {
    const x = 218 + rand() * 160, y = 312 + rand() * 126;
    dot(p, x, y, .4 + 3.3 * rand() ** 4, wash(umber, .48));
  }
  fill(p, "M237 393Q279 398 328 389L310 410L257 406ZM295 337L368 329L371 354L288 387L325 351Z", wash(umber, .51));
  line(p, "M228 395Q270 397 293 387M291 341Q340 343 359 337M239 415Q264 436 321 435", umber, 1.3);
  p.restore();
}

function bench(p: Pen) {
  p.drawImage(ground(), 0, 0, 960, 540);
  const wood = mix(C.proton, C.dead, .65), copper = mix(C.proton, C.ink, .38);
  washed(p, new Path2D("M-6 216H966V550H-6Z"), wood, [0, 216, 960, 555], 28);
  const rand = brushRandom(42);
  for (let i = 0; i < 85; i++) {
    const x = rand() * 960, y = rand() * 350 + 219, width = rand() * 380;
    line(p, `M${x} ${y}q${width * .45} ${rand() * 6} ${width} -2`, wash(bronze, .35), .8);
  }
  line(p, "M0 305H960M0 462H960", wash(bronze, .7), 2);
  const tile = new Path2D("M463 245H879L940 483H434Z");
  fill(p, "M434 483H940v9H434Z", mix(C.dead, C.paper, .3));
  line(p, "M434 483v9H940v-9", bronze);
  washed(p, tile, C.paper, [440, 240, 920, 455], 9, { pale: .88, tooth: .14 });
  // Foot of the induction coil, binding posts, ebonite cheeks and copper turns.
  washed(p, new Path2D("M81 265H370L394 336V364H54V336Z"), copper, [54, 265, 394, 364], 61, { pale: .17 });
  line(p, "M56 336H394M64 343H386", bronze, 2);
  for (const x of [93, 353]) {
    washed(p, new Path2D(`M${x - 11} 298V198h22v100Z`), brass, [x - 11, 198, x + 11, 298], 43);
    fill(p, oval(x, 298, 23, 5), bronze);
  }
  washed(p, new Path2D("M63 156H391V206H63Z"), C.machine, [63, 156, 391, 206], 35);
  washed(p, new Path2D("M123 95H320V261H123Z"), C.proton, [123, 95, 320, 261], 21, { pale: .17 });
  for (let i = 0; i < 43; i++) {
    const x = 132 + i * 4.35;
    line(p, `M${x - 5} 97C${x + 34} 120 ${x + 34} 235 ${x - 5} 260`, copper, 2.3);
    line(p, `M${x} 107q13 14 15 43`, wash(C.paper, .6), 1.3);
  }
  for (const x of [127, 315]) {
    washed(p, oval(x, 179, 35, 100), indigo, [x - 35, 79, x + 35, 279], 65, { pale: .13 });
    line(p, oval(x + 6, 179, 26, 94), wash(C.paper, .6), 1.8);
    if (x === 315) {
      fill(p, oval(x, 179, 13, 27), C.ink);
      fill(p, "M316 156H391V206H316Q330 182 316 156Z", C.machine);
      line(p, "M321 163H390M325 169H389", C.water);
      fill(p, oval(391, 181, 10, 25), indigo);
    }
    washed(p, new Path2D(`M${x - 16} 320V291h30v29Z`), brass, [x - 16, 291, x + 14, 320], 43);
    dot(p, x, 293, 8, bronze);
    dot(p, x, 293, 4, brass);
  }
  const lead = "M127 293C123 464 475 467 486 383L524 340M315 293C448 309 424 446 507 394L543 342";
  line(p, lead, C.ink, 6);
  line(p, lead, C.machine, 2);
  const fibre = "M489 325C516 339 561 323 611 312";
  line(p, fibre, bronze, 11);
  line(p, fibre, mix(C.paper, C.energy, .45), 8);
  line(p, "M524 341L523 316M543 342L539 314", C.ink, 4);
  p.translate(586, 318);
  p.rotate(-.18);
  p.scale(-1.28, -1.28);
  p.translate(-352, -409);
  leg(p);
}

export function laboratory(c: Pen, label: number) {
  c.drawImage(cached("apparatus", () => plate(960, 540, bench)), 0, 0, 960, 540);
  say(c, "1850", 703, 89, { size: 58, weight: 680, halo: false });
  faded(c, label, () => {
    line(c, "M706 197L678 283", C.paper, 5);
    line(c, "M706 197L678 283", C.ink, 2);
    say(c, tr("蛙腿", "Frog’s leg"), 709, 171, { size: 30, weight: 620 });
  });
}

function sound(c: Pen, t: number) {
  c.save();
  c.translate(403, 100);
  c.rotate(.083 * Math.sin(3 * t));
  line(c, "M-11 -38V-53a11 11 0 0 1 22 0V-38", bronze, 7);
  dot(c, 7 * Math.sin(4 * t), 40, 10, bronze);
  const bell = new Path2D("M-53 36C-20 11 -48 -39 0 -44C48 -39 20 11 53 36Q0 46 -53 36Z");
  washed(c, bell, brass, [-48, -41, 48, 40], 17, { pale: .11, edge: 2.6 });
  line(c, "M-21 -27Q-24 -7 -26 10M-50 34Q0 39 49 34", mix(C.paper, C.energy, .41), 4);
  c.restore();
  for (let i = 0; i < 3; i++) {
    const x = 468 + 17 * i + 4 * Math.sin(3 * t - i);
    line(c, `M${x} ${81 - i * 8}q${12 + 9 * i} ${21 + i * 8} 0 ${42 + 16 * i}`, indigo, 3.6);
  }
}

export const finish = 744;

function sedan(c: Pen, distance: number) {
  c.drawImage(cached("sedan", () => plate(266, 103, p => {
    const shell = new Path2D("M9 69L13 40L46 34Q71 11 95 9Q127 6 150 11Q166 14 197 36Q240 40 251 51L258 71L250 79H9Z");
    washed(p, shell, C.selfish, [10, 9, 254, 77], 17, { edge: 2, pale: .16 });
    const windows = "M49 37Q78 13 103 14H138Q154 15 184 37Z";
    fill(p, windows, indigo);
    line(p, windows, C.ink, 2);
    fill(p, "M66 33L88 18H102L85 33ZM129 18H140L151 33H125Z", wash(C.water, .33));
    line(p, "M111 13L108 39", C.ink, 6);
    line(p, "M57 39L68 70H165L171 39M109 39L106 70M74 46H88M117 46H131", wash(C.ink, .8), 1.4);
    line(p, "M18 43Q56 39 186 41L235 47M74 73H165", wash(C.paper, .74), 2);
    fill(p, "M226 50L248 52L252 60L235 59Z", C.paper);
    fill(p, "M12 48H32L24 56H11Z", C.energy);
    line(p, "M216 65H255M4 74H27M224 75H258", C.ink, 4);
    for (const x of [49, 199]) dot(p, x, 78, 24, C.ink);
  })), -199, -99, 266, 103);
  for (const x of [-150, 0]) {
    c.save();
    c.translate(x, -21); c.rotate(distance / 24);
    dot(c, 0, 0, 21, C.ink);
    dot(c, 0, 0, 14, C.dead);
    for (let j = 0; j < 6; j++) {
      c.rotate(Math.PI / 3);
      line(c, "M4 0H11", C.machine, 3);
    }
    // A single light spoke makes the turn legible even on a small screen.
    line(c, "M3 0H15", C.paper, 4.5);
    dot(c, 0, 0, 5, C.paper);
    c.restore();
  }
}

export function racers(c: Pen, t: number, start: number, run: number, speed: number, guide: number) {
  c.drawImage(ground(), 0, 0, 960, 540);
  faded(c, 1 - start, () => {
    sound(c, t);
    sun(c, 403, 409, t);
    for (const d of [-1, 0, 1]) line(c, `M462 ${409 + 8 * d}L529 ${409 + 14 * d}`, brass, 3.5);
    line(c, "M556 38V474", indigo, 3);
    for (let i = 0; i < 26; i++) fill(c, `M${558 + 16 * (i % 2)} ${44 + i * 16}h16v16h-16Z`, indigo);
  });
  const x0 = 122, y = 406, d = 64, length = 779;
  const distance = run * (finish - 246), wheel = lerp(492, 246 + distance, start);
  const zoom = lerp(.83, 1, start);
  const road = lerp(310, 218, start);
  line(c, `M${lerp(296, -10, start)} ${road}H${lerp(555, 970, start)}`, bronze, 3.2);
  c.save();
  faded(c, start, () => {
    fill(c, `M-30 ${road}H990v45H-30Z`, wash(C.machine, .63));
    line(c, `M-30 ${road + 45}H990`, indigo, 2);
    for (let x = -60; x < 960; x += 121) line(c, `M${x} ${road + 23}h68`, C.paper, 5);
  });
  c.translate(wheel - 4 * (1 - start), road);
  c.scale(zoom, zoom);
  sedan(c, distance / zoom);
  c.restore();
  faded(c, ease(start, .58, .42), () => {
    const a = x0 + .44 * d, u = (wheel - a) / (x0 + length - a);
    const py = y - d * (.12 * Math.sin(2 * Math.PI * u) + .04 * Math.sin(4 * Math.PI * u));
    neuron(c, x0, y, d, { length, signal: u, t });
    c.setLineDash([6, 7]);
    line(c, `M${wheel} ${road + 5}V${py - 17}`, wash(indigo, guide), 2.1);
    say(c, tr("约 100 公里／小时", "About 60 mph"), 480, 54, { size: 40, weight: 680, alpha: speed });
  });
}
