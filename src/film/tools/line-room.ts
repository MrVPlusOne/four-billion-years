// The desk, the city and the unfinished tea from the first shot.
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, ground, lerp, mix, wash } from "../kit";
import { black } from "../replicators/blindspot-art";
import { room } from "./online-art";

// PxHere 223 (CC0), the traveller from the earlier films. Back and light
// on the shoulders traced at twice the 356 × 352 crop from (1470,984).
const outline = new Path2D(`M117 735C118 661 115 551 143 463Q151 424 194 406
  L244 390L292 369Q303 361 304 353L319 332Q323 308 311 265
  C296 271 277 220 294 209L306 209L303 169Q299 123 319 112
  L317 107L326 108L324 104L330 103Q338 90 344 94L357 101L365 90L373 91
  Q393 74 420 82L416 78L436 87L447 88L446 85L458 102L461 99L469 119
  L474 116L474 131L481 130L480 142L484 141Q484 169 466 232
  Q488 221 479 247Q474 266 460 283L449 281L432 316Q427 343 444 368
  L547 405Q583 421 596 453C603 484 629 575 631 633L610 737Z`);
const neck = "M300 350Q344 362 404 355L443 347L416 231Q343 209 304 228Z";
const hair = `M310 222L302 191L274 77L451 42L508 110L465 236
  Q450 244 444 263L429 254Q385 263 362 257L349 261Q338 257 325 267L316 248Z`;

function watcher() {
  return plate(700, 730, c => {
    const blue = mix(C.reporterA, C.ink, .51), sky = mix(C.water, C.reporterA, .43);
    const warm = mix(C.energy, C.paper, .38);
    const random = brushRandom(693);
    fill(c, outline, mix(blue, black, .67));
    c.save();
    c.clip(outline);
    bloom(c, 209, 484, 121, 229, blue, .57, 35);
    bloom(c, 530, 418, 118, 224, C.machine, .65, 64);
    bloom(c, 392, 663, 291, 129, black, .73, 27);
    fill(c, "M135 408L185 413Q232 460 226 571L255 725H52V442Z", wash(black, .48));
    fill(c, "M616 427Q567 432 544 532L515 739H721V463Z", wash(black, .58));
    fill(c, "M567 448Q547 482 525 648Q529 500 567 448M325 481Q424 441 509 449Q411 451 325 481", wash(blue, .54));
    line(c, "M558 412Q525 467 517 528M180 404Q212 413 219 488M198 408Q230 452 226 537", wash(black, .56), 3);
    line(c, "M228 513Q233 445 204 407M533 519Q542 427 572 417", wash(sky, .29), 1.7);
    fill(c, "M244 395L299 338Q366 326 435 340L471 389C441 413 316 424 244 395", mix(blue, black, .46));
    fill(c, neck, mix(C.proton, black, .77));
    bloom(c, 415, 305, 57, 59, C.proton, .21, 53);
    line(c, "M282 361Q352 387 449 365M280 366Q340 392 441 370", wash(sky, .37), 1.7);
    line(c, "M256 391Q327 422 456 386", wash(black, .67), 3.8);
    // Warm borrowed light at the ear, cool reflected light in the hair.
    fill(c, "M406 149Q427 267 404 352L431 345L516 224Z", mix(C.proton, black, .61));
    line(c, "M465 230Q501 226 455 283", wash(warm, .66), 10);
    fill(c, hair, black);
    bloom(c, 456, 153, 88, 123, blue, .59, 23);
    bloom(c, 318, 121, 78, 73, C.machine, .34, 53);
    for (let i = 0; i < 100; i++) {
      const x = 301 + random() * 174, y = 82 + random() * 157;
      const d = (397 - x) * .21 + random() * 14;
      line(c, `M${x} ${y}q${d} -20 ${d * .83} -42`, wash(i % 3 ? sky : black, random() * .16), 1.3);
    }
    fill(c, "M310 260C352 282 382 253 451 280Q425 295 414 334Q369 304 317 316Z", wash(black, .29));
    fill(c, "M292 222Q288 249 310 263L301 231M463 241L449 277Q466 263 469 248Z", wash(C.proton, .39));
    line(c, outline, wash(sky, .085), 17);
    line(c, outline, wash(sky, .53), 6);
    for (let j = 0; j < 13; j++) {
      const x = 433 + 3 * j;
      line(c, `M${x} 224q18 -28 14 -80`, wash(sky, .18), .94);
    }
    grain(c, outline, .31);
    c.restore();
    line(c, outline, black, 2.6);
    line(c, "M452 276Q469 258 476 237M429 327Q429 352 446 368L546 405Q579 420 591 443", warm, 2.1);
  });
}

export function evening(c: Pen, age: number, pull: number, film: () => void) {
  room(c, age, Infinity);
  // Match the exact patch of darkness from before the pullback.
  fill(c, "M83 64H677V379H83Z", C.ink);
  c.drawImage(ground("night"), lerp(397 - 480 / 1.75, 83, pull), lerp(221 - 270 / 1.75, 64, pull),
    lerp(960 / 1.75, 594, pull), lerp(540 / 1.75, 315, pull));
  film();
  // A foreground shape moves farther than the screen during the pullback.
  const x = lerp(-246, 197, pull), y = 301 - 1.3 * Math.sin(age * 1.72);
  c.drawImage(cached("watcher", watcher), x - 380 * .78, y - 308 * .78, 700 * .78, 730 * .78);
}
