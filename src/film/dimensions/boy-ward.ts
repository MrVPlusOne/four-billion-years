// Two views of the same iron bed. The light outside changes while we are away.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, W, H, cached, ease, faded, ground, lerp, mix, wash } from "../kit";

const slate = mix(C.machine, C.ink, .43), ice = mix(C.water, C.machine, .37);
const blue = mix(C.machine, C.membrane, .28), umber = mix(C.proton, C.ink, .64);
const milk = mix(C.paper, C.card, .47), pink = mix(C.selfish, C.paper, .66);

// Uneven colour, strongest at one edge of a fold. Only on a plate.
export function stain(c: Pen, d: string, base: string, colour: string,
  x: number, y: number, w: number, h: number, rim = slate) {
  const shape = new Path2D(d);
  fill(c, shape, base);
  c.save();
  c.clip(shape);
  bloom(c, x, y, w, h, colour, .6, 257);
  bloom(c, x - w * .75, y - h, w * .68, h * .63, milk, .46, 107);
  grain(c, shape, .55);
  c.restore();
  line(c, shape, rim, 1.35);
}

function wall(c: Pen) {
  c.drawImage(ground(), 0, 0, W, H);
  const plaster = new Path2D("M0 0H960V540H0Z");
  fill(c, plaster, wash(ice, .77));
  bloom(c, 39, 295, 390, 260, blue, .33, 12);
  bloom(c, 937, 94, 195, 430, slate, .38, 21);
  bloom(c, 275, 35, 200, 166, milk, .38, 648);
  fill(c, "M0 320H960V540H0Z", wash(slate, .49));
  line(c, "M0 317H960M0 325H960", wash(slate, .54), 4);
  for (let x = 0; x < W; x += 42) {
    line(c, `M${x} 328v220`, wash(C.water, .31), 1);
    line(c, `M${x + 2} 328v220`, wash(C.ink, .23), 1.5);
  }
  grain(c, plaster, .34);
  bloom(c, 147, 73, 205, 102, C.paper, .55, 83);
  // Sunlight crossing the plaster and the panelled sill.
  fill(c, "M416 42L-120 314V480L424 329ZM410 13L-50 211V256L410 29Z", wash(milk, .41));
  fill(c, "M387-5H872V343H387Z", slate);
  fill(c, "M394-5H855V330H394Z", ice);
  line(c, "M399-5V322H856M404 321V0", milk, 3);
  fill(c, "M367 338H865L914 359H326Z", ice);
  line(c, "M326 359H915V368H326Z", slate, 2);
  line(c, "M336 362H906", milk, 4);
}

function winter(c: Pen) {
  c.drawImage(ground("water"), 0, 0, 430, 330);
  bloom(c, 76, 311, 322, 130, C.machine, .41, 42);
  bloom(c, 287, 248, 217, 110, milk, .63, 62);
  const rand = brushRandom(842);
  for (let j = 0; j < 2; j++) {
    let x = -16;
    while (x < 445) {
      const h = 40 + rand() * 50, w = 28 + 36 * rand();
      const y = 301 + 28 * j - h;
      c.save();
      c.translate(x, y);
      const tint = wash(slate, j ? .37 : .21);
      fill(c, `M0 0L8 -15H${w + 5}L${w} 0V110H0ZM9 -10V-24H15V-10`, tint);
      fill(c, `M0 0L8 -15H${w + 5}L${w} 0Z`, wash(milk, .73));
      for (let i = 6; i < w - 8; i += 13) {
        line(c, `M${i} 10v12m0 10v13m0 12v10`, tint, 5);
      }
      c.restore();
      x += w + rand() * 11;
    }
  }
  const sky = new Path2D("M0 0H430V330H0Z");
  grain(c, sky, .5);
}

const twigs = [
  [29,67,60,111], [60,111,107,134], [99,77,148,145], [148,145,192,165],
  [136,58,164,104], [164,104,202,129], [202,129,281,172], [265,65,266,119],
  [306,85,266,119], [266,119,310,180], [348,61,325,129], [391,86,325,129], [325,129,358,203],
];
function orchard(c: Pen) {
  stain(c, "M444 279C366 238 337 208 293 189Q263 174 206 172Q145 166 103 132Q153 158 200 161Q247 165 281 174Q249 129 231 85Q262 133 304 175L361 205Q312 143 311 72Q319 149 384 205L450 240Z",
    mix(slate, C.dead, .33), umber, 415, 250, 240, 69);
  for (const [i, [x,y,u,v]] of twigs.entries()) {
    const bend = i % 2 ? 8 : -8;
    line(c, `M${x} ${y}Q${(x + u) / 2 + bend} ${v - 9} ${u} ${v}`, slate, i % 3 ? 2 : 3);
    line(c, `M${x} ${y}l${-bend} -16m${bend} 16l${bend} -9`, slate, 1.2);
  }
  line(c, "M424 265Q369 218 328 209M392 235Q342 203 304 190M308 191Q287 181 251 177M386 206Q342 171 329 148", wash(slate, .7), 2.1);
}

function flower(c: Pen) {
  c.translate(32, 32);
  for (const k of [1, -1]) {
    c.save();
    c.scale(k, 1);
    stain(c, "M0 1Q19 2 26 24Q7 23 0 1Z", mix(C.ok, C.energy, .38), C.ok, 14, 16, 15, 11, mix(C.ok, C.ink, .3));
    line(c, "M4 6Q16 12 23 21", C.water, .9);
    c.restore();
  }
  for (let i = 0; i < 5; i++) {
    c.rotate(Math.PI * .4);
    stain(c, "M0 3Q-16-13-5-18Q-2-20 0-16C11-24 17-10 0 3Z", milk, pink, 0, -3, 11, 13, mix(C.selfish, milk, .42));
    line(c, "M-2-4L-4-10M2-2L3-8", pink, .89);
  }
  dot(c, 0, 0, 5, C.energy);
  dot(c, -2, -1, 1.7, umber);
}

// The branch bears thirteen separate flowers, one spring for each year.
function windowLight(c: Pen, t: number, year: number) {
  const spring = ease(year, .02, .22) * (1 - ease(year, .77, .22));
  const leaves = ease(year, .26, .19) - ease(year, .77, .19);
  const autumn = ease(year, .5, .23);
  c.save();
  c.translate(414, 0);
  c.beginPath(); c.rect(0, 0, 430, 333); c.clip();
  c.drawImage(cached("toronto", () => plate(430, 333, winter)), 0, 0, 430, 333);
  fill(c, "M0 0H430V333H0Z", wash(C.energy, .11 * spring));
  c.drawImage(cached("orchard", () => plate(430, 333, orchard)), 0, 0, 430, 333);
  twigs.forEach(([x, y], i) => {
    const s = ease(spring, i * .034, .45) * (i % 3 ? 1 : .81);
    if (!s) return;
    c.save();
    c.translate(x, y);
    c.rotate(i * 1.4 + .072 * Math.sin(t * 2 + i));
    faded(c, 1 - leaves, () => c.drawImage(cached("blossom", () => plate(64, 64, flower)), -32 * s, -32 * s, 64 * s, 64 * s));
    faded(c, leaves, () => {
      for (let j = 0; j < 5; j++) {
        c.rotate(1.26);
        const leaf = "M0 0Q-21-25 4-44Q22-15 0 0Z";
        fill(c, leaf, mix(C.ok, j % 2 ? C.energy : C.proton, autumn));
        line(c, leaf, slate, 1);
        line(c, "M0 0L4-38", milk, 1);
      }
    });
    c.restore();
  });
  const rand = brushRandom(354);
  for (let i = 0; i < 90; i++) {
    const r = .9 + 2.2 * rand();
    const y = (341 * rand() + t * 11 * r) % 341;
    dot(c, (rand() * 448 + Math.sin(t + i) * 8 + y * .19) % 448 - 9, y - 4, r, wash(C.card, .94 * (1 - spring)));
  }
  line(c, "M233 0V334M0 206H430", slate, 11);
  line(c, "M236 0V334M0 209H430", milk, 7);
  line(c, "M230 0V333M0 203H426", ice, 3);
  c.restore();
}

function iron(c: Pen, d: string, w: number) {
  line(c, d, C.inkSoft, w + 3);
  line(c, d, slate, w);
  c.save();
  c.translate(1.6, -2);
  line(c, d, ice, w * .28);
  c.restore();
}

function bed(c: Pen) {
  iron(c, "M54 460L98 218Q103 192 131 194L216 206Q240 209 239 233V401", 11);
  for (let i = 0; i < 5; i++) iron(c, `M${117 + 23 * i} ${197 + i * 3}l${-30 + 6 * i} 175`, 5);
  stain(c, "M94 391C145 353 288 371 518 364L947 371V506L88 512Z", ice, C.machine, 338, 501, 637, 97);
  stain(c, "M70 344Q120 329 123 292L135 257Q171 266 190 264C235 257 281 299 308 299Q365 303 374 347L395 376Q254 395 119 389L72 377L81 365Z",
    milk, C.machine, 227, 377, 189, 48);
  fill(c, "M86 355Q116 354 160 309Q135 343 126 354L168 345Q119 365 115 376ZM134 272Q138 294 185 311L140 301Z", wash(blue, .21));
  line(c, "M78 366Q164 381 252 375M151 271Q172 282 184 278M87 347Q113 341 125 328", wash(slate, .57), 1);
}

// Traced in photograph coordinates, reversed towards the light. Lewis Hine,
// Boy in bed--asleep, c.1924, Library of Congress, NCLC 05274.
function asleep(c: Pen) {
  c.translate(711, -12);
  c.scale(-.72, .72);
  stain(c, "M300 431Q312 401 348 397Q363 390 368 393Q384 384 394 392Q404 384 421 396L451 393C488 371 518 394 539 421Q567 426 584 430L559 524L486 526L463 541L398 518L359 542L284 520L296 456Z",
    mix(ice, C.paper, .21), blue, 412, 521, 142, 68);
  fill(c, "M514 500Q535 462 574 443L547 446Q522 486 459 500ZM407 505L402 515L379 488Q424 490 431 471Q449 455 481 439Q448 472 454 476L478 463Q452 483 439 486Z", ice);
  fill(c, "M531 420Q505 468 476 478L461 459Q452 477 421 487Q449 486 456 474L472 487Q515 480 537 432L580 432L543 453Q559 427 531 420ZM402 399Q374 451 332 462L371 435Z", wash(slate, .46));
  line(c, "M533 426Q507 478 472 485L462 469Q448 491 417 488Q405 462 365 458M478 497Q520 489 536 463M326 470Q367 440 403 407M369 481Q412 480 406 500M377 390L367 409M411 390L393 413", wash(slate, .68), 1.3);
  for (let j = 0; j < 7; j++) line(c, `M${492 + j * 4} 413q-6 27-29 49`, wash(slate, .36), 1);
  stain(c, "M566 450Q585 425 592 427Q598 431 590 440C618 426 661 447 654 486Q645 532 603 528L573 527Q561 546 543 533Q534 517 518 512Q504 507 517 488Q538 461 566 450Z",
    mix(pink, C.dead, .4), mix(umber, pink, .38), 562, 538, 93, 40, umber);
  fill(c, "M517 499Q537 521 567 523L576 517L590 525Q552 546 543 532L520 512Z M574 496Q560 505 549 503Q551 511 562 511L571 505Z", wash(umber, .42));
  line(c, "M564 470Q562 480 571 486M573 508Q573 517 579 523M531 495Q533 500 532 507M570 447Q580 435 586 437", umber, 2.1);
  stain(c, "M574 453Q604 425 628 428Q661 429 675 457L679 450L678 463Q686 480 668 505Q642 534 606 535L611 527L595 519Q606 494 619 495L598 502Q592 485 618 476Q608 457 587 476Q593 459 606 458Q589 448 574 453Z",
    slate, C.ink, 632, 484, 72, 64, C.ink);
  for (let i = 0; i < 8; i++) line(c, `M${598 + i * 4} ${450 - 2 * i}q32 -1 47 31M${606 + i} ${494 - i * 1.3}q21 -20 49 -11`, wash(ice, .28), 1.1);
}

// Joseph A. Collin, Boy Scout in good sitting position, September 1918,
// Library of Congress, ANRC 16163. Raise his gaze from the book.
function awake(c: Pen) {
  c.translate(599, 26);
  c.scale(-.62, .62);
  stain(c, "M496 311L507 324L518 328L531 415C533 451 558 466 554 494L536 515L542 584H356L393 471L412 370L421 346Z",
    ice, blue, 522, 453, 122, 209);
  fill(c, "M422 359Q479 317 503 346Q448 364 450 439Q468 472 539 490Q501 503 480 488Q509 527 491 576L383 572Z", wash(slate, .47));
  stain(c, "M439 305L492 296L496 317Q458 329 429 351Q442 333 439 305Z", pink, umber, 479, 327, 68, 51, umber);
  stain(c, "M424 359Q457 317 497 311L503 322Q445 335 421 374L409 373Z",
    milk, C.machine, 443, 347, 35, 23);
  stain(c, "M452 363Q476 352 481 384C492 430 430 465 418 482Q390 511 348 527L264 517L277 459Q289 465 307 463L318 471L340 468L344 474L372 434Q422 363 452 363Z",
    ice, blue, 423, 475, 112, 81);
  fill(c, "M467 374Q437 387 432 421Q397 457 359 461Q385 479 361 509Q477 424 467 374ZM531 458Q485 445 481 425Q474 446 531 458", wash(slate, .36));
  line(c, "M495 350Q522 379 521 428M482 441Q505 466 534 464M336 468L348 490M355 458Q370 458 383 478M421 393Q454 379 456 369", slate, 1.5);
  c.translate(466, 302);
  c.rotate(.64);
  c.translate(-466, -315);
  const skin = mix(pink, C.dead, .5);
  stain(c, "M391 251C402 219 508 213 495 280L490 307Q467 319 437 343Q421 359 416 343Q415 338 410 337L409 333L404 332L404 324Q393 325 393 320L398 299L392 286Q383 280 385 269Z",
    skin, mix(umber, pink, .23), 465, 293, 82, 60, umber);
  fill(c, "M423 348Q451 333 441 296Q442 309 460 305L492 280L490 307Q465 323 436 342Q427 351 423 348Z", wash(umber, .49));
  fill(c, "M385 267Q394 289 412 285Q399 275 413 264L397 250ZM397 299L403 307L396 320L394 319Z", wash(milk, .46));
  fill(c, "M392 284Q402 289 411 297Q402 294 398 301ZM451 283Q465 299 445 302L451 294L444 287Z", wash(umber, .55));
  line(c, "M400 298L407 295M409 333L414 332M441 279Q453 273 458 288Q460 306 446 305", umber, 2.4);
  dot(c, 401.5, 299, 1.9, C.ink);
  stain(c, "M378 266Q371 258 382 244Q397 219 439 202L432 208Q449 202 476 213L472 207Q508 211 500 240L504 234L501 251Q510 285 490 305Q471 307 462 283Q451 269 440 278L436 290Q403 277 391 255Q389 268 378 266Z",
    slate, C.ink, 467, 285, 75, 81, C.ink);
  for (let i = 0; i < 7; i++) {
    line(c, `M${394 + i * 4} ${248 - i * 4}q28 -25 68 -22`, wash(ice, .34), 1.5);
    line(c, `M${409 + i * 3} ${261 - i * 3}q41 -26 76 -17`, wash(ice, .26), 1.3);
  }
}

function covers(c: Pen, up: boolean) {
  c.save();
  if (up) c.translate(0, -13);
  const sheet = up ? "M285 402Q304 362 358 355Q379 330 400 300Q417 286 442 304Q462 319 503 315"
    : "M160 405Q265 384 317 368Q345 353 418 353Q455 322 503 317";
  stain(c, sheet + "C563 296 577 319 622 303Q685 288 750 321Q786 328 810 300Q829 291 857 314L918 334L957 440L913 541H238Z",
    mix(C.water, C.dead, .26), blue, 621, 382, 372, 108);
  fill(c, "M433 375Q572 288 672 319Q605 306 513 366Q530 343 433 375M618 344Q666 303 698 319L743 342L674 324Z", wash(milk, .48));
  for (let j = 0; j < 9; j++) {
    line(c, `M${468 + j * 5} 348q42-28 99-32M${711 + 4 * j} 328l33 22`, wash(slate, .39), .82);
  }
  stain(c, "M119 401Q187 389 259 390Q304 382 331 382Q384 383 450 359Q498 341 561 354Q583 363 629 343Q716 341 737 354Q766 344 802 343L921 365L978 457V578H91Z",
    blue, slate, 573, 462, 523, 125);
  fill(c, "M235 421L418 378L3 534ZM406 511L545 377Q509 429 491 524ZM574 539Q571 397 686 367Q655 399 641 438L659 396L612 559ZM727 387Q805 416 808 542L764 541Z", wash(C.ink, .26));
  fill(c, "M197 427L372 404L244 483L323 417ZM491 458Q545 362 608 377Q567 382 491 458M592 532L693 377Q644 479 658 538Z", wash(ice, .47));
  line(c, "M138 410Q340 380 392 393Q453 359 537 373Q593 384 654 359L797 370M139 416Q310 389 392 400Q450 366 537 381Q601 392 654 366L801 379", ice, 2);
  for (let j = 0; j < 13; j++) {
    line(c, `M${484 + j * 4} 400q-47 47 -73 134M${672 + j * 4} 391q-34 61 -41 152`, wash(slate, .72), .87);
  }
  stain(c, "M109 385Q196 384 244 388Q294 377 337 377L323 389Q300 419 261 462Q246 481 227 522L109 531Z", milk, blue, 112, 492, 182, 78);
  line(c, "M319 384Q279 401 213 514M306 394Q256 440 245 468", wash(slate, .55), 1.5);
  c.restore();
  iron(c, "M876 576V315Q878 275 918 280L1002 285M877 338L970 344M877 488H975", 13);
  iron(c, "M919 283V552M948 286V552", 7);
}

const glass = "M-44-70L-58-83Q-61-91-52-87Q-27-77 30-83Q37-82 34-71Q25-43 40-10C55 24 51 55 39 76Q0 89-42 76Q-57 33-42-8Q-33-44-44-70Z";
export function jug(c: Pen, x: number, y: number, scale: number, amount: number) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  line(c, "M30-52C104-83 106 5 48 39", slate, 14);
  line(c, "M30-52C104-83 106 5 48 39", ice, 9);
  line(c, "M35-51C100-78 102 3 48 36", milk, 3);
  const shape = new Path2D(glass);
  fill(c, shape, mix(ice, milk, .63));
  c.save();
  c.clip(shape);
  const h = lerp(80, -41, amount);
  c.fillStyle = mix(C.membrane, C.water, .49);
  c.fillRect(-60, h, 120, 126);
  if (amount > .01) {
    line(c, `M-49 ${h}q43 9 97-2`, C.membrane, 2.5);
    line(c, `M-48 ${h}q46-7 96-2`, C.water, 2);
  }
  fill(c, "M-40-77C-14-17-63 17-29 74L-14 77Q-35 44-27 14Q-9-34-27-75ZM14-76Q12-50 30 2Q42 38 28 74L40 70Q57 9 31-25L25-76Z", wash(blue, .29));
  line(c, "M-24-65Q-19-27-32 4M-34 15Q-39 38-28 65M24-74Q19-43 36 1", milk, 6);
  c.restore();
  line(c, shape, slate, 2.1);
  line(c, "M-41 69Q0 83 39 69M-46-79Q-12-70 31-76", blue, 1.8);
  line(c, "M-56-86Q-18-96 31-83", slate, 1.6);
  c.restore();
}

export function ward(c: Pen, t: number, up: boolean, year: number, rise = 1) {
  c.drawImage(cached("wall", () => plate(W, H, wall)), 0, 0, W, H);
  windowLight(c, t, year);
  c.drawImage(cached("cot", () => plate(W, H, bed)), 0, 0, W, H);
  const breath = Math.sin(2 * t);
  c.save();
  if (up) {
    c.translate(303, 380);
    c.rotate(-.16 * (1 - rise));
    c.translate(-303, -380);
  }
  c.drawImage(cached(up ? "seated" : "asleep", () => plate(510, 460, up ? awake : asleep)),
    0, breath * .86, 510, 460);
  c.restore();
  c.drawImage(cached(up ? "lap" : "bedclothes", () => plate(W, H, p => covers(p, up))), 0, 0, W, H);
  fill(c, "M-20 424L140 420L184 458V540H-20Z", slate);
  fill(c, "M-20 424L140 420L184 458H-20Z", ice);
  line(c, "M-12 461H184M4 482H167V528H4Z", C.inkSoft, 3);
  line(c, "M0 455H176M13 485H164", ice, 1.6);
  line(c, "M66 501Q84 514 102 501", C.ink, 6);
  line(c, "M66 500Q84 511 102 500", mix(C.dead, C.energy, .28), 3);
  jug(c, 70, 366, .88, .61);
  faded(c, Math.sin(Math.PI * year), () => {
    fill(c, "M422 0H844V316L0 510V303Z", wash(C.energy, .075));
    fill(c, "M421 0H582L0 425V319Z", wash(milk, .13));
  });
}
