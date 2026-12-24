// Outline and shadow shapes traced from Maltesedog's public-domain
// photograph of Dolly, commons.wikimedia.org/wiki/File:Dollyscotland.JPG.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, camera, ease, faded, ground, mix, say, wash } from "../kit";

const wool = mix(C.paper, C.energy, .11), taupe = mix(C.dead, C.energy, .18);
const umber = mix(C.ink, C.proton, .29), coral = mix(C.proton, C.paper, .63);
const rose = mix(C.selfish, C.paper, .52), clay = mix(C.proton, C.machine, .46);

const pasture = () => cached("hills", () => plate(960, 540, c => {
  c.drawImage(ground("water"), 0, 0, 960, 540);
  const rand = brushRandom(59);
  for (let i = 0; i < 48; i++) {
    const x = 1040 * rand(), y = 153 * rand();
    bloom(c, x, y, 45 + 222 * rand(), 18 + 37 * rand(), i % 4 ? C.paper : C.reporterA, .14, 71 + i);
  }
  const green = mix(C.ok, C.energy, .44);
  for (let j = 0; j < 4; j++) {
    const ridge = new Path2D("M-10 580");
    for (let i = -1; i <= 100; i++) {
      const x = i * 10, y = 206 + j * 83 + 38 * Math.sin(.009 * x + j * 7) + 5 * Math.sin(i * .43 + j);
      ridge.lineTo(x, y - 4 * rand());
    }
    ridge.lineTo(1000, 580);
    c.save();
    c.clip(ridge);
    const colour = mix(C.water, j ? green : C.machine, .39 + .2 * j);
    fill(c, ridge, colour);
    for (let i = 0; i < 55; i++) {
      bloom(c, 968 * rand(), 196 + j * 80 + rand() * 146, 107, 21, i % 3 ? C.ok : C.energy, .15, 83 + i);
    }
    grain(c, ridge, .56);
    c.restore();
  }
}));

const portrait = () => cached("dorset", () => plate(1070, 675, c => {
  c.translate(472, 0);
  const fleece = new Path2D("M-497 116Q-280 66 -192 80Q-91 82 12 146Q52 127 96 122Q111 106 148 100Q183 74 232 82Q280 82 291 54Q300 43 318 54Q339 50 342 39Q353 24 365 37Q383 32 387 48Q409 38 417 54Q433 42 448 65Q473 63 469 83Q490 76 487 94Q509 95 511 121Q534 136 524 168Q519 190 495 193L422 365Q391 464 277 436L245 451L206 484L196 476L163 511L145 509L132 535L114 529L78 561Q14 642 -42 644L-495 682Z");
  const rand = brushRandom(309);
  c.save();
  c.clip(fleece);
  fill(c, fleece, wool);
  bloom(c, -58, 138, 378, 160, C.energy, .37, 81);
  bloom(c, 170, 410, 357, 219, C.machine, .56, 29);
  bloom(c, -240, 468, 334, 340, C.dead, .86, 31);
  bloom(c, 24, 326, 197, 201, taupe, .76, 56);
  bloom(c, 250, 126, 189, 119, C.energy, .25, 8);
  bloom(c, -58, 205, 166, 214, wool, .53, 40);
  bloom(c, 242, 473, 220, 103, C.inkSoft, .47, 2);
  // Locks change direction and bunch together under the jaw.
  for (let i = 0; i < 3400; i++) {
    const x = 906 * rand() - 480, y = 632 * rand();
    c.save();
    c.translate(x, y);
    c.rotate(.54 * Math.sin(x / 64 + y / 48) - .54 * Math.sin(y * .03) + rand());
    const r = .28 + rand() ** 2;
    c.scale(r, r);
    const dark = y > 386 && x > 133 ? C.ink : umber;
    if (i % 7 === 0) bloom(c, 0, 0, 19, 23, i % 2 ? C.paper : dark, rand() * .21, i + 39);
    line(c, "M-6 -9C-17 -5 -6 12 3 10Q13 8 7 2", wash(dark, .11 + .3 * rand()), 1.49);
    line(c, "M-8 -13Q-15 2 0 6Q7 9 7 4", wash(C.paper, .24 + .36 * rand()), 2.4);
    c.restore();
  }
  grain(c, fleece, .53);
  c.restore();
  line(c, fleece, wash(umber, .51), 1.39);

  const far = "M486 127Q516 111 562 119Q570 122 564 137Q555 134 507 157Z";
  fill(c, far, wool);
  line(c, far, umber, 1.64);
  fill(c, "M511 135Q522 117 556 129Q529 127 511 145", clay);
  const face = new Path2D("M244 149Q312 93 389 75Q475 53 508 123Q531 152 524 171Q503 188 493 192Q511 276 532 322Q551 356 549 376L543 386Q550 408 520 419Q505 452 466 448Q435 444 416 417Q386 405 351 394Q275 377 255 292Q214 258 234 197Z");
  c.save();
  c.clip(face);
  fill(c, face, wool);
  bloom(c, 261, 251, 78, 154, taupe, .74, 42);
  bloom(c, 251, 268, 61, 125, C.machine, .31, 91);
  bloom(c, 376, 378, 119, 70, taupe, .49, 6);
  bloom(c, 401, 123, 161, 90, taupe, .57, 34);
  bloom(c, 435, 257, 75, 143, C.card, .72, 83);
  bloom(c, 532, 366, 72, 45, coral, .62, 57);
  fill(c, "M283 157Q306 97 349 129Q383 151 380 237Q369 175 349 170Q327 187 304 166Z", wash(umber, .18));
  fill(c, "M310 159Q339 145 363 166Q384 196 378 245Q366 194 350 181Q319 197 310 159", wash(rose, .39));
  fill(c, "M335 360Q353 396 412 391L466 430L512 423Q499 469 356 431Z", wash(umber, .17));
  fill(c, "M474 359C484 346 497 341 511 344Q531 344 549 367L543 383Q537 400 515 402Q496 403 474 359Z", wash(coral, .74));
  fill(c, "M483 361Q496 354 498 363Q496 376 515 379Q522 379 526 393Q514 384 503 383Q492 381 483 361M538 381Q547 362 547 375L544 382Z", wash(umber, .73));
  line(c, "M490 353Q484 368 499 380Q509 388 521 391L519 403M538 383Q540 389 528 394", clay, 1.69);
  line(c, "M397 371Q434 410 502 417Q538 420 545 385M429 399Q451 412 468 413", wash(umber, .74), 2.17);
  line(c, "M461 416Q485 431 508 424", wash(clay, .78), 2.18);
  for (let j = 0; j < 1140; j++) {
    const x = 238 + rand() * 328, y = 111 + 337 * rand();
    line(c, `M${x} ${y}q3 4 4 ${4 + rand() * 13}`, wash(j % 4 ? umber : C.card, rand() * .24), .86);
  }
  grain(c, face, .28);
  c.restore();
  line(c, "M493 192Q511 276 532 322Q551 356 549 376L543 386Q550 408 520 419Q505 452 466 448Q435 444 416 417Q386 405 351 394", umber, 2.12);
  line(c, "M307 152Q333 120 352 143Q363 154 368 173M405 367Q412 378 431 385", wash(C.paper, .36), 3.5);
  for (let j = 0; j < 460; j++) {
    const x = 251 + 260 * rand(), y = 44 + .003 * (x - 360) ** 2 + rand() * 69;
    c.save();
    c.translate(x, y);
    c.rotate(rand() * 2.5 - 1.2);
    const size = .46 + .7 * rand();
    c.scale(size, size);
    line(c, "M-8 9Q-13 -7 1 -8Q12 -8 7 0Q3 5 0 0", wash(j % 3 ? wool : taupe, .54), 1.3 + rand() * 2.7);
    c.restore();
  }
  // Short wool on the cheek breaks up the transition to the longer fleece.
  for (let j = 0; j < 235; j++) {
    const y = 125 + 254 * rand(), x = 228 + (y - 177) ** 2 * .0016 + rand() * 45;
    line(c, `M${x} ${y}q${-14 * rand()} -3 ${-8 - rand() * 13} ${9 + rand() * 9}`, wash(j % 4 ? wool : umber, .17 + .32 * rand()), .7 + rand() * 1.5);
  }
  const ear = new Path2D("M244 135Q227 125 231 91Q230 47 275 62Q307 71 306 98Q302 113 288 130");
  fill(c, ear, wool);
  line(c, ear, wash(umber, .65), 1.45);
  fill(c, "M245 130Q234 105 243 79Q256 58 287 84Q307 101 280 121Z", clay);
  bloom(c, 265, 105, 22, 19, rose, .76, 171);
  line(c, "M252 119Q254 99 271 107L275 116M248 83Q264 67 286 91", wash(umber, .62), 2.5);
  grain(c, ear, .42);
  for (let j = 0; j < 103; j++) {
    const x = 235 + rand() * 63, y = 123 + 18 * rand();
    line(c, `M${x} ${y}q8 -8 12 ${-7 * rand()}`, wash(j % 4 ? wool : taupe, .47), 1 + rand());
  }
}));

export function dolly(c: Pen, t: number, m: Moments, alpha: number) {
  const at = m("ten", "三十多年后", "More than thirty years later"), age = t - at;
  const name = m("ten", "小羊多莉", "Dolly the sheep");
  const zoom = ease(t, at - 1, m("samebook") - at + 2);
  faded(c, alpha, () => {
    c.drawImage(pasture(), 0, 0, 960, 540);
    camera(c, 480 + 34 * zoom, 270 - 9 * zoom, 1 + .09 * zoom, () => {
      c.translate(322, 44 + 3 * Math.sin(age * 1.79));
      c.rotate(.014 * Math.sin(age * 1.6));
      c.drawImage(portrait(), -472, 0, 1070, 675);
      const blink = Math.exp(-((age - 2.75) ** 2) * 91) + Math.exp(-((age - 6.7) ** 2) * 89);
      c.translate(334, 170);
      c.scale(1, 1 - .96 * blink);
      const eye = new Path2D("M-20 -8Q14 -17 22 0Q15 13 2 11Q-16 10 -20 -8");
      fill(c, eye, umber);
      line(c, eye, C.ink, 2.34);
      fill(c, "M-14 -4Q0 -9 14 -3L12 4Q-3 7 -13 2Z", C.ink);
      dot(c, 5, -5, 2.6, C.paper);
      line(c, "M-26 -7Q5 -20 19 -5Q27 0 28 8", umber, 2.2);
    });
    say(c, "1996", 78, 64, { align: "left", size: 48, serif: true, weight: 600, halo: false, alpha: ease(t, at) });
    say(c, tr("多莉", "Dolly"), 224, 65, { align: "left", size: 35, weight: 600, halo: false, alpha: ease(t, name) });
  });
}
