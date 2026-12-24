// The remembered afternoon. The title sits in the deepening water.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, H, cached, clamp, faded, lerp, mix, wash } from "../kit";

const { sin, cos } = Math;
const ink = mix(C.ink, C.machine, .09), violet = mix(C.machine, C.selfish, .25);
const gold = mix(C.energy, C.proton, .53), rose = mix(C.proton, C.selfish, .51);
const sunlit = mix(C.energy, C.paper, .68), apricot = mix(gold, C.paper, .48);
const water = mix(C.membrane, C.ink, .61);

// Mother lifting her child, PxHere 940568 (CC0). The trace is in a
// 920 × 1160 crop starting at (170,159) in the 2000-pixel-wide print.
const mother = new Path2D(`M165 436Q131 417 113 452Q96 470 87 529Q78 563 85 617
  Q68 678 94 713Q106 754 163 795Q203 846 182 883L196 859Q216 900 240 893
  Q214 853 229 822L244 869C239 798 250 757 238 702L249 728L264 749L268 762L296 807
  Q295 819 304 817Q310 830 306 834L309 841L307 881Q279 910 273 934Q251 979 253 1056
  L347 1124L353 1188H472Q542 1097 553 1063L528 1023Q546 1024 589 1004
  Q584 958 577 949L556 918Q579 886 553 865Q553 855 524 835
  C524 793 475 762 454 649Q445 608 403 587C443 553 507 490 511 463
  C517 428 499 405 469 405Q434 400 402 451Q352 506 313 516
  Q316 495 301 501Q296 487 299 460Q300 446 282 448L269 446Q261 448 256 444
  Q253 438 244 438C243 423 243 414 214 430Q204 428 181 430L176 436Z`);

// Her elbow stays under the weight throughout the small lift.
const lifted = new Path2D(`M402 451Q427 490 474 476Q511 473 512 452Q514 410 500 347L511 350L518 328L532 338Q530 409 542 423
  L591 461Q596 475 622 496L607 550Q605 583 651 564Q667 556 703 497
  Q715 481 690 471L667 456Q654 430 628 428Q624 416 592 404Q590 399 606 353
  Q638 378 654 374Q690 371 712 375Q709 390 754 386Q757 396 770 396L791 436
  Q806 462 819 429L826 395L820 328L808 332Q804 326 776 332Q763 322 741 320Q724 318 716 329
  Q704 315 666 326L655 319L635 290Q626 258 613 251L514 183L514 169L497 156L486 155Q481 134 440 139
  L439 147Q425 127 414 132C401 38 318 24 293 105Q283 125 303 149Q301 157 309 160L313 180
  Q319 190 346 208L343 220Q317 230 305 229L297 217Q291 211 293 222L297 231
  L284 225Q280 225 283 233L300 244L302 253L290 258Q284 262 290 265L306 261
  L311 270L302 277Q299 283 305 282L317 272L388 263L414 278
  Q430 297 425 310L425 346L423 353L426 362L415 401L402 451Z`);

const umber = mix(ink, rose, .24);
const parent = () => cached("mother", () => plate(320, 410, c => {
  c.scale(.5, .5);
  c.translate(0, -380);
  const rand = brushRandom(183);
  fill(c, mother, ink);
  c.save();
  c.clip(mother);
  bloom(c, 233, 504, 364, 293, rose, .25, 51);
  bloom(c, 125, 677, 112, 166, C.ink, .83, 52);
  bloom(c, 360, 1024, 231, 212, water, .67, 53);
  fill(c, "M117 430Q181 436 180 454T241 574Q229 685 262 748H54L44 479Z", wash(ink, .78));
  fill(c, "M188 438L262 412L329 447L302 552Q273 494 242 482Q251 551 214 535L221 493Q193 500 175 477Z", wash(rose, .17));
  fill(c, "M167 440Q177 427 198 428L215 429Q225 431 216 445L197 463L198 505L191 506L186 463Z", ink);
  line(c, "M179 434Q202 426 219 435M198 457L198 489", wash(sunlit, .39), 2);
  fill(c, "M314 512Q373 481 400 446Q435 412 478 428Q483 493 367 573L279 579Z", wash(umber, .78));
  line(c, "M260 592Q296 541 365 553Q471 468 487 438", wash(apricot, .19), 2);
  for (let i = 0; i < 47; i++) {
    const x = 97 + rand() * 81;
    line(c, `M${x} 439q-54 183 28 ${318 + rand() * 110}`, wash(i % 4 ? ink : gold, .15), 1.5 + rand());
  }
  line(c, mother, wash(apricot, .27), 6);
  grain(c, mother, .2);
  c.restore();
  line(c, mother, ink, 1.7);
  for (let i = 0; i < 50; i++) {
    const x = 86 + rand() * 91, y = 799 + rand() * 100;
    line(c, `M${x + 31} 447C${x - 75} 553 ${x - 5} 737 ${x + 73} ${y}`, wash(i % 4 ? ink : gold, .43), 1 + rand() * 1.3);
  }
}));

const child = () => cached("child", () => plate(300, 300, c => {
  c.scale(.5, .5);
  c.translate(-250, 0);
  fill(c, lifted, ink);
  c.save();
  c.clip(lifted);
  bloom(c, 414, 208, 214, 160, rose, .22, 51);
  bloom(c, 623, 412, 246, 132, violet, .31, 55);
  fill(c, "M316 274Q305 270 299 226L347 214Q376 149 419 125L539 135L577 215L635 271L564 242Q504 255 516 349L485 339L445 308Q436 265 403 251L367 244L391 264Z", wash(violet, .54));
  fill(c, "M424 137Q441 176 466 207Q487 240 490 295L446 305Q437 228 370 228Q339 165 424 137", wash(apricot, .21));
  fill(c, "M449 301Q464 293 476 300Q478 310 488 317Q495 327 482 321Q498 332 490 334Q482 336 473 331Q484 340 481 342Q468 341 459 328Q450 319 449 301", wash(gold, .37));
  fill(c, "M425 304Q430 327 467 335L500 346L526 521L394 485L402 342Z", umber);
  fill(c, "M623 426L662 443L709 477Q658 520 605 555L625 498L591 452Z M715 327L759 304L809 329L813 417L779 367L713 361Z", wash(C.machine, .46));
  line(c, "M441 169Q463 154 488 156M448 299Q456 289 490 286M446 283Q458 269 487 275M613 476Q624 438 668 443M735 326L735 383M338 209Q307 165 319 146T341 167", wash(apricot, .28), 2.3);
  line(c, "M296 229Q302 266 317 272M319 224Q319 248 335 269M345 219L389 264M628 504Q655 494 669 460M769 395Q775 371 766 331M804 333Q816 405 796 445", wash(ink, .61), 3.6);
  line(c, "M410 420L426 357L429 309M292 117Q300 61 347 53M651 566Q672 547 705 490", wash(apricot, .31), 5);
  grain(c, lifted, .22);
  c.restore();
  c.clip(new Path2D("M246 0H853V600H540L507 403H406L246 325Z"));
  line(c, lifted, ink, 1.6);
}));

export function family(c: Pen, t: number, enter: number, push: number, lift: number) {
  const k = lerp(.455, .489, enter) + .018 * push;
  const x = lerp(634, 562, enter), y = lerp(254, 244, enter) - 3 * push;
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  c.translate(-262, -452);
  c.drawImage(parent(), 0, 380, 640, 820);
  c.translate(457, 445);
  c.rotate(-.16 * (1 - lift) + .009 * sin(t * 1.53));
  c.drawImage(child(), -207, -445, 600, 600);
  c.restore();
}

const horizon = 326, sun = 454;
const sunset = () => cached("sunset", () => plate(1190, H, c => {
  const rand = brushRandom(192), all = new Path2D("M0 0H1190V540H0Z");
  const sky = c.createLinearGradient(0, -40, 0, horizon);
  sky.addColorStop(0, water);
  sky.addColorStop(.39, mix(violet, apricot, .53));
  sky.addColorStop(.74, apricot);
  sky.addColorStop(1, gold);
  c.fillStyle = sky;
  c.fillRect(0, 0, 1190, horizon);
  for (let i = 0; i < 24; i++) {
    bloom(c, sun, 200, 454 - i * 16, 289 - i * 10, i < 14 ? C.energy : sunlit, .094, 131 + i);
  }
  // Low cloud, its underbelly still catching the sun.
  for (const [x, y, w] of [[70, 80, 255], [962, 47, 287], [1120, 146, 152], [197, 220, 153]]) {
    for (let i = 0; i < 90; i++) {
      const u = rand() * 2 - 1, v = rand(), h = 1 - u * u;
      const base = y - h * w * .18 * v - 9 * sin(6 * u);
      bloom(c, x + u * w, base, w * (.09 + .29 * rand()), 2 + 14 * h * rand(),
        v < .26 ? sunlit : i % 4 ? violet : rose, .08 + .17 * rand(), i + x);
      const dusk = mix(gold, water, v);
      bloom(c, x + u * w, base - 2, w * h * .123, h * v * w * .079 + 1, dusk, .29, i + 43);
    }
  }
  for (let i = 0; i < 9; i++) {
    bloom(c, sun, 183, 161 - i * 14, 151 - i * 13, sunlit, .23, 33 + i);
  }
  for (let i = 0; i < 86; i++) {
    const x = 1190 * rand();
    bloom(c, x, 215 + 69 * rand(), 17 + 94 * rand(), 1 + 5 * rand(), i % 3 ? gold : C.paper, .25, i + 31);
  }
  for (let i = 0; i < 3; i++) {
    const ridge = new Path2D();
    for (let x = -3; x < 1200; x += 4) {
      const height = 31 + sin(x * .017 + i) * 12 + sin(x * .063) * 4 + rand() * 4;
      const gap = clamp((Math.abs(x - sun) - 62) / 95);
      const distance = Math.abs(x - sun) * .075 - 23 * Math.exp(-(((x - 873) / 168) ** 2));
      ridge.lineTo(x, horizon - gap * Math.max(0, distance + height - 40 - 14 * i));
    }
    ridge.lineTo(1200, horizon + 4);
    ridge.lineTo(0, horizon + 4);
    fill(c, ridge, wash(i ? water : violet, .34 + .12 * i));
  }
  const sea = c.createLinearGradient(0, horizon, 0, H);
  sea.addColorStop(0, mix(apricot, violet, .56));
  sea.addColorStop(.29, mix(water, C.machine, .33));
  sea.addColorStop(.84, water);
  sea.addColorStop(1, ink);
  c.fillStyle = sea;
  c.fillRect(0, horizon, 1190, H - horizon);
  c.save();
  c.clip(new Path2D(`M0 ${horizon}H1190V540H0Z`));
  bloom(c, sun, horizon, 93, 23, gold, .39, 32);
  bloom(c, sun, horizon, 66, 13, sunlit, .59, 84);
  c.restore();
  for (let i = 0; i < 730; i++) {
    const x = 1190 * rand(), y = horizon + 240 * rand(), d = (y - horizon) / 240;
    line(c, `M${x} ${y}q28 ${4 * d} ${5 + 76 * rand()} 0`, wash(i % 3 ? ink : apricot, .23 * rand()), .6 + 2.1 * d);
  }
  // Little troughs on the two edges of the cove, leaving the centre quiet.
  for (let i = 0; i < 420; i++) {
    const d = rand(), a = 6 + d * 33 * rand(), y = horizon + 12 + d * 207;
    const x = i % 2 ? rand() * 378 : 803 + rand() * 397;
    const wave = `M${x} ${y}q${a} ${d * 5} ${a * 2} -1`;
    line(c, wave, wash(ink, .41 * d), .65 + 4 * d);
    line(c, wave, wash(i % 3 ? apricot : C.membrane, .22 * d), .5 + 1.21 * d);
  }
  grain(c, all, .19);
  dot(c, sun, 183, 41, mix(C.paper, C.card, .56));
  for (let i = 0; i < 24; i++) {
    bloom(c, sun + rand() * 162 - 81, 205 + 18 * rand(), 17 + 52 * rand(), 1 + 2 * rand(), i % 3 ? sunlit : gold, .14, i + 19);
  }
}));

export function coast(c: Pen, t: number, enter: number, push: number) {
  const rand = brushRandom(124);
  const k = 1 + push * .044;
  c.save();
  c.translate(lerp(0, -166, enter) - 18 * push, -10 * push);
  c.scale(k, k);
  c.drawImage(sunset(), 0, 0, 1190, H);
  // Only the crests that turn into the light catch it.
  for (let i = 0; i < 320; i++) {
    const u = rand(), v = rand() + rand() - 1, phase = t * (1 + rand()) + i;
    const x = sun + v * (84 + 86 * u);
    const y = horizon + 3 + u * 227 + 2 * u * sin(phase);
    const w = (3 + 35 * rand()) * (.77 + .23 * cos(phase));
    const shine = clamp((1 - 1.16 * Math.abs(v)) * (1 - u) ** 2.5);
    faded(c, shine * (.64 + .35 * sin(phase)), () => {
      line(c, `M${x - w / 2} ${y}q${w * .47} ${2 * u} ${w} 0`, i % 3 ? sunlit : C.paper, 1.3 + u * 2);
    });
  }
  c.restore();
}
