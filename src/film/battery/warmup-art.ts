// Golden-mantled ground squirrel. Sleeping outline, folded paws and the
// curl of the tail traced from the 1918 photograph in Natural History of
// the Ground Squirrels of California, fig. 25 (public domain, Commons
// 68511627), turned so we can see past the tail. Eye, muzzle and markings
// from Golden-mantled Ground Squirrel CEBR NPS Photo (PD, Commons 146547386).
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, ease, lerp, mix, wash } from "../kit";
import { brown, ember } from "./brownfat-art";

const cream = mix(C.energy, C.paper, .85);
const gold = mix(ember, brown, .61);
const umber = mix(brown, C.ink, .51);
const peat = mix(C.ink, brown, .2);
const mantle = mix(brown, C.dead, .51);
const silver = mix(C.water, C.machine, .54);
const chill = mix(C.membrane, C.water, .19);

const back = new Path2D(`M428 232C511 152 616 182 686 197Q737 185 770 207
  Q856 256 869 370Q893 436 870 538Q844 661 758 750
  C681 831 521 919 422 873C290 870 178 784 218 668
  Q221 554 299 409Q341 311 428 232Z`);
const tail = new Path2D(`M332 840C227 832 165 716 207 617
  C282 484 264 291 400 214Q455 175 489 201
  Q506 217 475 251C453 321 449 406 393 470
  Q311 560 311 679C300 769 407 796 448 824Q443 869 332 840Z`);
const fore = new Path2D(`M661 479C596 521 531 450 508 420
  L464 389Q430 370 420 386L442 415Q416 406 437 435L453 452
  Q443 461 464 474L492 498Q524 608 638 618Q663 613 687 591`);
const hind = new Path2D(`M272 605Q322 602 362 559Q372 503 399 486L424 460
  Q431 463 426 482L443 464Q454 460 451 480Q461 477 463 491
  L465 528Q448 573 408 585C374 625 318 705 261 691`);

// The lay of the coat changes around the haunch and again at the throat.
function fur(c: Pen, shape: Path2D, seed: number, x: number, y: number, w: number, h: number, angle: (x: number, y: number) => number) {
  const rand = brushRandom(seed);
  c.save();
  c.clip(shape);
  const cuts = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
  for (let i = 0; i < w * h / 69; i++) {
    const a = x + rand() * w, b = y + rand() * h;
    const theta = angle(a, b) + .49 * (rand() - .5);
    const l = 7 + rand() * 18, u = l * Math.cos(theta), v = l * Math.sin(theta);
    const d = cuts[i % 4];
    d.moveTo(a, b);
    d.quadraticCurveTo(a + .47 * u + .09 * v, b + .47 * v - .09 * u, a + u, b + v);
  }
  cuts.forEach((d, i) => line(c, d, wash(i % 2 ? cream : peat, i < 2 ? .29 : .16), i < 2 ? 1.5 : 3.7));
  grain(c, shape, .52);
  c.restore();
}

function coat(c: Pen) {
  fill(c, back, mantle);
  c.save();
  c.clip(back);
  bloom(c, 608, 371, 310, 283, gold, .91, 76);
  bloom(c, 445, 573, 194, 244, cream, .94, 31);
  bloom(c, 362, 671, 186, 143, cream, .61, 42);
  bloom(c, 256, 682, 220, 235, umber, .91, 59);
  bloom(c, 704, 560, 194, 170, gold, .63, 33);
  bloom(c, 530, 851, 256, 84, umber, .83, 24);
  // One pale band bordered by black on each flank, none on the face.
  const band = "M859 457C826 661 600 828 363 829";
  for (const [ink, width] of [[umber, 108], [peat, 87], [mantle, 37], [cream, 27]] as const) {
    line(c, band, ink, width);
  }
  bloom(c, 817, 438, 167, 178, gold, .89, 78);
  bloom(c, 568, 813, 92, 111, mantle, .28, 13);
  bloom(c, 345, 789, 108, 90, umber, .86, 21);
  bloom(c, 768, 329, 170, 198, umber, .49, 42);
  bloom(c, 610, 362, 212, 161, peat, .7, 52);
  c.restore();
  fur(c, back, 256, 190, 161, 716, 748, (x, y) => Math.atan2(y - 388, x - 341) + Math.PI / 2);
  line(c, back, umber, 3.4);
  fill(c, hind, mix(cream, mantle, .31));
  line(c, hind, umber, 3.2);
  c.save();
  c.clip(back);
  bloom(c, 339, 634, 97, 72, umber, .64, 52);
  c.restore();
  line(c, "M427 480Q397 510 396 533M451 480Q422 501 424 533M463 490Q445 507 445 530", umber, 2);
  fur(c, hind, 73, 307, 453, 153, 181, () => 2.1);
  fill(c, fore, mix(cream, mantle, .31));
  line(c, fore, umber, 3.4);
  bloom(c, 624, 571, 72, 103, gold, .58, 65);
  line(c, "M442 415L475 435M453 452L475 462M421 384l-8-9M431 420l-9-10", umber, 2.6);
  c.save();
  c.clip(fore);
  bloom(c, 647, 502, 174, 91, gold, .89, 5);
  c.restore();
  fur(c, fore, 367, 414, 379, 250, 290, (x, y) => Math.atan2(y - 414, x - 441));
}

function brush(c: Pen) {
  fill(c, tail, umber);
  c.save();
  c.clip(tail);
  line(c, "M315 830Q170 769 267 543T418 214", mix(mantle, C.ink, .4), 79);
  line(c, "M373 841Q183 762 311 536T484 178", mix(gold, umber, .48), 43);
  bloom(c, 272, 709, 151, 134, brown, .73, 71);
  bloom(c, 491, 191, 173, 113, C.ink, .71, 29);
  c.restore();
  fur(c, tail, 237, 173, 144, 391, 750, (x, y) => Math.atan2(y - 499, x - 668) - Math.PI / 2);
  line(c, tail, peat, 2.9);
  // Long guard hairs break the edge of the brush.
  const rand = brushRandom(101);
  for (let i = 0; i < 248; i++) {
    const u = rand(), v = 1 - u;
    const x = 207 * v ** 3 + 3 * u * v * (282 * v + 264 * u) + 400 * u ** 3;
    const y = 617 * v ** 3 + 3 * u * v * (484 * v + 291 * u) + 214 * u ** 3;
    const n = 9 + 23 * rand();
    line(c, `M${x + 6} ${y + n}q-17 -9 ${rand() * 22 - 12} ${-n * 1.66}`, wash(i % 4 ? peat : cream, .59), 1.45);
  }
}

// The head turns about the joint behind the ear. Coordinates of the NPS
// close-up reflected left to match the sleeping animal.
const head = new Path2D(`M473 264Q470 225 458 187C478 123 471 58 412 79
  Q380 91 362 131Q315 108 260 113Q212 126 179 149
  Q138 165 132 213L122 254L101 309Q92 338 121 368
  L142 388Q144 432 201 431C221 458 313 480 374 460
  Q438 433 479 363Q501 328 473 264Z`);

function face(c: Pen) {
  fill(c, head, mix(gold, mantle, .38));
  c.save();
  c.clip(head);
  bloom(c, 270, 187, 175, 154, brown, .81, 26);
  bloom(c, 194, 161, 127, 110, umber, .46, 8);
  bloom(c, 439, 309, 95, 175, gold, .84, 42);
  bloom(c, 209, 389, 232, 99, cream, .85, 7);
  bloom(c, 310, 434, 167, 51, umber, .53, 3);
  fill(c, "M118 354Q151 277 285 328T412 295Q366 381 221 402L142 387Z", wash(cream, .56));
  fill(c, "M357 134Q383 73 433 78Q494 83 438 203L402 247Q405 159 357 134Z", umber);
  fill(c, "M372 133Q404 65 447 98Q464 125 442 167Q407 146 372 133Z", brown);
  fill(c, "M380 152Q409 179 441 170L411 239Q411 190 380 152Z", peat);
  line(c, "M363 132Q388 70 436 79Q492 96 441 196", mix(cream, gold, .33), 9);
  c.restore();
  fur(c, head, 613, 95, 70, 403, 401, (x, y) => Math.atan2(y - 305, x - 117) * .65);
  line(c, "M421 77Q387 80 362 131Q250 85 159 164Q137 183 132 213L122 254L101 309Q89 334 121 368L142 388Q146 430 201 431", umber, 3.8);
  line(c, "M416 78Q497 64 457 187", umber, 4.4);
  const snout = "M103 315Q126 296 157 315L174 328Q157 359 132 357Q99 346 103 315Z";
  fill(c, snout, mix(peat, C.machine, .22));
  fill(c, "M106 332Q120 343 141 340L167 334Q147 362 124 353Z", peat);
  line(c, "M105 318Q135 303 161 319", wash(silver, .59), 4.6);
  line(c, "M134 353L148 383Q172 405 222 394", peat, 6);
  line(c, "M188 430Q270 485 325 444", wash(umber, .67), 3.6);
  for (const [x, y, h] of [[180, 345, -29], [202, 354, 5], [204, 370, 29], [225, 355, -63], [211, 376, 51]]) {
    dot(c, x, y, 3.5, umber);
    const whisker = `M${x} ${y}q-68 ${h * .79 - 19} -168 ${h}`;
    line(c, whisker, wash(peat, .65), 2.7);
    line(c, whisker, wash(cream, .75), 1.5);
  }
  const socket = new Path2D("M259 266Q274 196 326 204Q364 212 351 274Q332 314 267 286Z");
  fill(c, socket, mix(cream, mantle, .52));
  bloom(c, 313, 230, 51, 51, brown, .59, 75);
  for (let i = 0; i < 14; i++) {
    const u = 261 + 6.7 * i;
    line(c, `M${u} ${200 + .013 * (321 - u) ** 2}l8 -13`, wash(cream, .57), 2.1);
    line(c, `M${u} ${293 - .008 * (u - 307) ** 2}l8 3`, wash(umber, .55), 1.8);
  }
  line(c, "M268 289Q304 309 344 284M262 236Q296 176 333 201", umber, 3.1);
}

function eye(c: Pen, awake: number) {
  const upper = `M270 273C287 ${lerp(284, 226, awake)} 317 ${lerp(284, 190, awake)} 339 ${lerp(274, 232, awake)}`;
  const iris = new Path2D(upper + "Q354 296 270 273Z");
  c.save();
  c.clip(iris);
  fill(c, iris, peat);
  dot(c, 314, 249, 28, C.ink);
  dot(c, 304, 235, 8, C.paper);
  dot(c, 318, 242, 3.6, silver);
  c.restore();
  line(c, upper, peat, 7);
  line(c, "M262 273Q279 277 293 277", peat, 3.5);
}

// The front of warmth begins at the shoulder blades. Put the cold wash
// over the actual fur so its texture stays still as the colour changes.
function thaw(c: Pen, shape: Path2D, heat: number, x: number, y: number, radius: number) {
  c.save();
  c.clip(shape);
  const k = ease(heat, 0, .16);
  const g = c.createRadialGradient(x, y, 0, x, y, radius * (.12 + heat * 1.38));
  g.addColorStop(0, wash(C.energy, .81 * k * (1 - heat * .84)));
  g.addColorStop(.27, wash(ember, .79 * k * (1 - heat)));
  g.addColorStop(.54, wash(ember, .23 * k * (1 - heat)));
  g.addColorStop(.8, wash(chill, .27 * k));
  g.addColorStop(1, wash(C.membrane, .54 * k));
  fill(c, shape, wash(C.membrane, .52 * (1 - k)));
  c.fillStyle = g;
  c.fill(shape);
  c.restore();
}

export function squirrel(c: Pen, t: number, heat: number, lift: number, awake: number) {
  const breath = Math.sin(t * 1.17) * (.002 + heat * .009);
  c.save();
  c.translate(373, 327);
  c.scale(.46, .46 * (1 + breath));
  c.rotate(.29);
  c.translate(-532, -534);
  c.drawImage(cached("pelt", () => plate(730, 760, p => {
    p.translate(-170, -148);
    coat(p);
  })), 170, 148, 730, 760);
  thaw(c, back, heat, 720, 389, 658);
  c.save();
  c.translate(274, 667);
  c.rotate(.045 - .08 * lift);
  c.translate(-274, -667);
  c.drawImage(cached("tail", () => plate(424, 724, p => {
    p.translate(-170, -146);
    brush(p);
  })), 170, 146, 424, 724);
  thaw(c, tail, heat, 720, 389, 676);
  c.restore();
  c.save();
  c.translate(617 - 73 * lift, 250 - 25 * lift);
  c.rotate(-.47 + .38 * lift + breath);
  c.scale(.81, .81);
  c.translate(-402, -172);
  const farEar = "M222 151Q235 98 252 69Q271 51 274 130Z";
  fill(c, farEar, mix(C.inkSoft, umber, heat));
  line(c, "M249 98Q250 74 258 72", mix(silver, gold, heat), 5);
  c.drawImage(cached("head", () => plate(532, 496, face)), 0, 0, 532, 496);
  eye(c, awake);
  thaw(c, head, heat, 483, 372, 850);
  c.restore();
  c.restore();
}
