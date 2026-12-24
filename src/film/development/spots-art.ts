// Contours, shadows and facial markings traced from Joselodos, “Cheetah
// walking and looking at the camera” (Wikimedia Commons, CC0). The flank
// carries the last frame of the experiment in place of the photo's spots.
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, ground, mix, wash } from "../kit";

const tawny = mix(C.energy, C.proton, .36);
const sienna = mix(tawny, C.ink, .48);
const brown = mix(C.ink, C.proton, .22);
const cream = mix(C.paper, tawny, .19);
const nearLeg = "M608 187C602 217 598 268 578 286Q581 302 568 327L550 376H601Q628 314 645 308Q678 301 702 283";
const cat = new Path2D(
  "M285 71Q303 62 340 59C362 57 383 49 392 55Q405 63 434 70C489 82 539 83 583 99Q625 114 660 104C699 89 712 95 736 93L789 89" +
  "L837 181L815 205Q821 264 820 304Q819 331 834 381H775L763 319Q761 297 747 292Q694 307 645 308Q628 314 601 376H550L568 327Q578 305 579 299" +
  "C507 286 473 272 451 239L437 259Q423 295 369 380H317C323 357 345 335 344 305Q349 265 335 241L288 291Z"
);

function fur(c: Pen) {
  const r = brushRandom(739);
  const light = new Path2D(), shade = new Path2D();
  for (let i = 0; i < 10400; i++) {
    const x = 300 + r() * 540, y = 52 + r() * 320;
    const slope = .45 + (y - 70) * .004 + .55 * r() + .36 * Math.sin(x * .034 + y * .026);
    const len = 2 + r() * 7, dx = len * Math.cos(slope), dy = len * Math.sin(slope);
    const p = r() < .55 ? light : shade;
    p.moveTo(x, y);
    p.quadraticCurveTo(x - dx * .33, y + dy * .65, x - dx, y + dy);
  }
  line(c, shade, wash(brown, .17), .45);
  line(c, light, wash(C.paper, .22), .46);
}

function flank(c: Pen, tile: HTMLCanvasElement) {
  c.save();
  c.clip(cat);
  fill(c, cat, cream);
  bloom(c, 419, 140, 189, 104, tawny, .83, 82);
  bloom(c, 701, 155, 167, 121, tawny, .71, 34);
  bloom(c, 555, 157, 158, 122, tawny, .39, 51);
  bloom(c, 332, 200, 87, 105, brown, .47, 14);
  bloom(c, 689, 224, 135, 77, sienna, .63, 15);
  bloom(c, 506, 82, 181, 38, C.paper, .54, 65);
  fill(c, "M300 255Q351 236 390 159Q414 190 451 193C482 221 560 248 614 221Q689 230 750 196L842 167L839 370H304Z", wash(C.paper, .28));
  fill(c, "M319 248Q388 207 411 204Q436 209 467 245L406 303L378 334L320 283Z", wash(brown, .36));
  fill(c, "M459 238Q559 288 608 239L738 217L813 188L823 228L786 266L762 303L657 341H460Z", wash(sienna, .28));
  fill(c, nearLeg + "Q766 230 755 195Q728 159 666 138Q633 134 608 187Z", wash(tawny, .38));
  bloom(c, 518, 260, 97, 42, C.paper, .44, 63);
  bloom(c, 611, 310, 62, 44, C.paper, .42, 71);
  bloom(c, 342, 63, 119, 28, C.paper, .47, 14);

  c.drawImage(tile, 304, 0, 640, 360);
  bloom(c, 640, 120, 65, 30, C.paper, .19, 76);
  bloom(c, 798, 188, 65, 38, brown, .58, 33);
  fill(c, "M326 245Q390 232 404 200Q429 222 456 228Q428 277 367 282L327 272Z", wash(brown, .19));
  fill(c, "M655 302Q743 284 747 261L808 213Q796 271 821 331Q767 322 731 311Z", wash(brown, .21));
  fill(c, "M298 260Q390 213 405 203Q442 214 453 241Q436 324 308 357Z", wash(C.ink, .13));
  fill(c, "M291 79Q352 76 374 58Q486 121 632 125L759 99L731 61L369 15Z", wash(C.paper, .11));
  bloom(c, 429, 92, 109, 33, C.paper, .15, 44);
  bloom(c, 764, 244, 22, 51, sienna, .41, 84);
  grain(c, cat, .51);
  fur(c);
  c.restore();
  line(c, cat, brown, 1.1);
  line(c, "M608 187C602 217 598 268 578 286Q580 292 579 299M645 308Q678 301 702 283", wash(brown, .63), .97);
  line(c, "M335 241Q403 193 405 151M390 215Q416 203 451 239M745 292Q728 265 746 239", wash(brown, .82), 1.15);
}

function muzzle(c: Pen) {
  const face = new Path2D("M47 211C54 188 20 102 63 66Q106 30 172 86Q282 52 393 114C441 91 462 49 492 47Q518 44 525 106Q526 148 485 214Q505 258 487 303Q472 368 433 424Q449 465 413 499Q416 540 360 535Q287 561 233 510L169 484Q76 466 69 379Q65 254 47 211Z");
  fill(c, face, mix(tawny, C.paper, .45));
  c.save();
  c.clip(face);
  bloom(c, 269, 153, 267, 129, tawny, .78, 29);
  bloom(c, 440, 201, 110, 168, sienna, .53, 22);
  bloom(c, 264, 479, 210, 203, C.paper, .85, 99);
  fill(c, "M62 70Q109 32 184 110L92 247Q32 200 62 70ZM416 122Q501 14 524 89Q528 150 482 213Z", mix(brown, C.paper, .35));
  fill(c, "M63 137Q106 79 185 121L100 230Q115 166 63 137ZM438 157Q482 118 511 75Q512 146 479 197Z", brown);
  bloom(c, 95, 130, 55, 46, cream, .48, 85);
  bloom(c, 489, 105, 29, 64, tawny, .37, 9);
  fill(c, "M84 275Q182 200 258 259Q314 275 327 368Q301 419 319 447Q267 487 350 501Q268 589 161 499Q57 466 84 275Z", wash(C.paper, .59));
  fill(c, "M399 300Q458 239 491 286L437 435Q433 541 361 528Q395 473 399 300Z", wash(C.paper, .7));
  fill(c, "M84 377Q120 473 243 492Q310 547 414 514Q367 599 96 503Z", wash(brown, .38));
  bloom(c, 336, 301, 38, 143, sienna, .35, 41);
  bloom(c, 451, 353, 38, 94, sienna, .45, 96);
  bloom(c, 358, 289, 29, 104, brown, .23, 36);
  fill(c, "M281 290Q306 337 274 402L221 478Q253 399 256 334Q220 318 206 291Z", wash(sienna, .46));
  fill(c, "M253 222L267 269Q280 264 281 231ZM402 276Q424 252 417 214Z", wash(brown, .78));
  fill(c, "M286 428Q353 400 412 424L377 457L328 461Z", wash(C.machine, .22));

  const random = brushRandom(92);
  for (let i = 0; i < 150; i++) {
    const x = 78 + random() * 403, y = 66 + random() * 400;
    if (x > 182 && x < 455 && y > 239 || y < 170 && (x < 150 || x > 404)) continue;
    const a = new Path2D();
    a.ellipse(x, y, 2 + random() * 4, 3 + random() * 9, x < 204 ? .6 : -.32, 0, 2 * Math.PI);
    fill(c, a, wash(brown, .36 + .61 * random()));
  }
  line(c, "M283 111l7 20M302 105l6 38M325 134l5 34M303 182l6 28M348 198l7 40M338 183l2 7", wash(brown, .72), 7);
  bloom(c, 131, 340, 97, 114, tawny, .36, 133);
  bloom(c, 219, 419, 93, 48, sienna, .22, 29);
  grain(c, face, .59);
  c.restore();
  line(c, face, wash(brown, .78), 3.6);
  line(c, "M62 272Q83 186 188 113M403 116Q450 125 482 218", brown, 4);
  const cuts = new Path2D();
  for (let i = 0; i < 640; i++) {
    const x = random() * 538, y = 56 + random() * 487;
    cuts.moveTo(x, y); cuts.lineTo(x + (x - 322) * .068, y + 10 + 14 * random());
  }
  hatch(c, face, cuts, wash(C.paper, .69));

  // Dark tear marks begin right in the inner corners of the eyes.
  fill(c, "M156 336Q175 262 257 267Q285 270 286 318C298 416 225 433 250 501C194 445 292 410 273 317Q221 329 207 287Q172 300 156 336Z", C.ink);
  fill(c, "M482 304Q459 239 402 292Q391 364 435 430Q410 357 410 324Q454 319 463 286Z", C.ink);
  fill(c, "M213 280Q233 268 265 276Q269 306 243 309Q220 307 213 280ZM407 293Q432 272 452 281Q445 311 420 312Q407 310 407 293Z", mix(C.energy, C.ok, .39));
  for (const [x, y] of [[244, 284], [427, 289]]) {
    dot(c, x, y, 10, C.ink);
    dot(c, x - 5, y - 4, 3, C.paper);
  }
  fill(c, "M305 436Q309 455 332 447Q363 454 396 439L403 461L392 458Q368 489 352 497Q337 487 326 465Q299 463 305 436Z", C.ink);
  fill(c, "M316 452Q341 455 350 463Q373 454 393 447Q353 450 325 444Z", wash(C.machine, .52));
  line(c, "M350 491L352 521Q336 537 292 532M352 521Q385 537 409 523", brown, 4);
  for (let i = 0; i < 6; i++) {
    const p = 444 + i * 9;
    line(c, `M293 ${p}q-53 -8 -${80 + random() * 61} ${i * 14 - 25}M409 ${p}q33 -9 ${48 + random() * 43} ${i * 13 - 22}`, wash(C.paper, .95), 2.2);
    dot(c, 293 - random() * 23, p, 2.8, sienna);
  }
}

function meadow(c: Pen) {
  c.drawImage(ground(), 0, 0, 960, 540);
  bloom(c, 267, 38, 370, 139, C.machine, .26, 22);
  bloom(c, 850, 9, 243, 132, C.energy, .19, 25);
  fill(c, "M-3 244Q159 163 351 214Q560 249 750 164Q879 132 970 149V540H0Z", mix(C.paper, C.machine, .31));
  bloom(c, 442, 459, 674, 238, tawny, .36, 23);
  bloom(c, 870, 356, 290, 173, C.ok, .11, 45);
  const r = brushRandom(578);
  for (let i = 0; i < 600; i++) {
    const x = r() * 960, y = 376 + r() * 264, h = r() ** 2 * 122;
    const lean = 68 * r() - 25;
    fill(c, `M${x} ${y}q-3 -${h / 2} ${lean} -${h}q${-lean * .8} ${h * .44} ${4 - lean} ${h}Z`, wash(i % 3 ? sienna : C.ok, .09 + .37 * r()));
  }
  const all = new Path2D();
  all.rect(0, 0, 960, 540);
  grain(c, all, .22);
}

export function cheetah(c: Pen, tile: HTMLCanvasElement, age: number) {
  c.drawImage(cached("cheetah", () => plate(960, 540, p => {
    meadow(p);
    p.scale(1.5, 1.5);
    p.translate(-304, 0);
    flank(p, tile);
    p.translate(770, 60);
    p.scale(.25, .25);
    muzzle(p);
  })), 0, 0, 960, 540);
  const r = brushRandom(104);
  for (const root of [64, 210, 642, 854, 945]) for (let i = 0; i < 12; i++) {
    const x = root + 68 * r() - 38, h = 35 + r() ** 2 * 104;
    const lean = 98 * r() - 75 + 7 * Math.sin(age * 1.7 + x * .009 + r());
    const grass = new Path2D();
    grass.moveTo(x, 560);
    grass.quadraticCurveTo(x + lean * .16, 560 - h * .65, x + lean, 560 - h);
    grass.quadraticCurveTo(x + lean * .22 + 4, 560 - h * .65, x + 5, 560);
    fill(c, grass, wash(i % 4 ? sienna : tawny, .37 + .41 * r()));
  }
}
