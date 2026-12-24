// Common frog, overhead. Match the snout and eye through the change.
// Contours and markings from two CC0 images of Rana temporaria:
// iNaturalist photos 436880879 (late tadpole) and 149954178 (froglet).
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, W, H, cached, camera, clamp, ease, faded, ground, lerp, mix, wash } from "../kit";

const olive = mix(C.ok, C.energy, .51);
const ochre = mix(C.proton, C.energy, .65);
const bone = mix(C.paper, C.energy, .21);
const umber = mix(C.ink, ochre, .31);
const moss = mix(C.ok, C.ink, .42);
const leaf = mix(olive, C.paper, .48);

// The legs fold towards the body while the webbed feet stay spread.
// The pairs of contours have corresponding joints at the same pen lifts.
function between(a: string, b: string, k: number) {
  const target = b.match(/\d+/g)!;
  let i = 0;
  return new Path2D(a.replace(/\d+/g, n => String(lerp(+n, +target[i++], k))));
}

function skin() {
  return cached("mottling", () => plate(550, 550, c => {
    c.translate(-130, -88);
    c.fillStyle = olive;
    c.fillRect(130, 88, 550, 550);
    bloom(c, 454, 311, 267, 290, ochre, .56, 57);
    bloom(c, 271, 305, 127, 100, bone, .44, 121);
    bloom(c, 342, 304, 154, 55, C.water, .21, 225);
    bloom(c, 260, 444, 200, 101, umber, .59, 54);
    bloom(c, 472, 409, 72, 49, moss, .71, 31);
    bloom(c, 394, 438, 55, 65, ochre, .51, 293);
    bloom(c, 624, 194, 140, 94, bone, .62, 11);
    bloom(c, 377, 174, 137, 120, olive, .56, 17);
    bloom(c, 550, 584, 205, 147, ochre, .44, 59);
    bloom(c, 570, 573, 89, 98, umber, .51, 19);
    bloom(c, 503, 531, 24, 46, bone, .48, 187);
    const rand = brushRandom(627);
    for (let i = 0; i < 7400; i++) {
      const x = rand() * 550 + 130, y = rand() * 550 + 88;
      const r = .28 + 1.78 * rand() ** 4;
      dot(c, x, y, r, wash(i % 3 ? umber : bone, .18 + rand() * .54));
    }
    grain(c, new Path2D("M130 88H680V638H130Z"), .67);
  }));
}

function pigment(c: Pen, shape: Path2D, shade: number) {
  c.save();
  c.clip(shape);
  c.drawImage(skin(), 130, 88, 550, 550);
  fill(c, shape, wash(umber, shade));
  c.translate(-3, -5);
  line(c, shape, wash(C.ink, .3), 13);
  c.restore();
  line(c, shape, umber, 1.86);
}

function legs(c: Pen, k: number) {
  const path = (a: string, b: string) => between(a, b, k);
  // Far hind foot. Webbing is translucent between the long toes.
  const web = path("M605 312Q597 249 568 180Q599 219 586 123Q610 208 645 159Q629 204 634 295Z",
    "M569 308Q594 266 566 204Q609 254 618 182Q617 256 669 225Q612 265 594 318Z");
  fill(c, web, wash(olive, .52));
  const toes = path("M626 287Q634 167 646 161M618 258Q605 172 586 124M617 279Q604 234 569 181",
    "M588 311Q614 259 669 225M582 304Q611 252 618 182M580 303Q588 252 566 204");
  line(c, toes, wash(umber, .67), 10);
  line(c, toes, mix(olive, bone, .44), 7.5);
  const farLeg = path(
    "M504 311Q530 172 571 205Q591 226 611 281L611 229Q630 212 636 237Q645 342 609 334Q593 334 569 251Q581 317 540 347Z",
    "M404 269Q418 152 465 197Q501 204 529 243L569 276Q590 291 603 309Q614 342 578 332Q492 295 475 277Q464 299 453 315Z");
  pigment(c, farLeg, .26);
  c.save(); c.clip(farLeg);
  line(c, path("M570 251Q600 337 612 332M557 207Q529 215 528 279",
    "M478 278Q555 326 577 331M445 191Q441 201 430 226"), wash(bone, .55), 3.2);
  line(c, path("M552 243Q574 201 596 267M614 238Q642 245 617 318",
    "M428 211Q476 242 536 283M515 264Q578 283 590 324"), wash(umber, .73), 3);
  line(c, path("M562 233Q593 226 608 295M531 266Q550 214 564 228",
    "M425 218Q479 250 545 293M455 226Q558 266 580 298"), wash(bone, .51), 2);
  for (let i = 0; i < 4; i++) {
    fill(c, oval(lerp(551, 470, k) + (14 + 20 * k) * i, lerp(229, 224, k) + i * 22, 16, 8, -.71),
      wash(umber, .42 * k));
  }
  c.restore();
  // Forefeet, partly hidden by the head.
  for (const foot of [
    path("M408 227Q371 186 316 181M380 202Q345 211 303 222M377 207L355 241",
      "M342 249Q329 231 297 244M329 243Q318 243 312 243M329 243L312 249"),
    path("M343 457Q285 432 240 448M311 447Q282 437 271 422M324 452L291 436",
      "M373 518Q326 481 310 459M362 511Q345 498 303 483M346 497L315 501"),
  ]) {
    line(c, foot, umber, 7);
    line(c, foot, mix(bone, olive, .56), 5.4);
  }
  pigment(c, path("M387 257L413 232Q394 211 363 210Q342 189 377 182Q397 177 443 219Q465 237 408 269Z",
    "M389 281L394 267Q353 248 329 251Q305 248 329 231Q341 215 398 250Q426 268 415 280Z"), .12);
  pigment(c, path("M356 404Q360 442 289 441Q287 449 305 456Q438 520 371 403Z",
    "M354 397Q435 449 362 494Q326 459 318 493Q369 614 472 429Z"), .08);
  line(c, path("M350 454Q383 462 383 440M419 246L436 234",
    "M358 513Q384 545 437 465M388 246L401 248"), wash(umber, .64), 4.8);

  const foot = path("M597 471Q564 511 491 568M600 468Q557 544 560 568M589 480L516 521",
    "M624 475Q634 542 604 606M628 471Q649 536 671 560M625 478L663 605");
  fill(c, path("M491 568Q561 499 516 521L597 450L560 568Q568 523 491 568Z",
    "M604 606Q639 561 663 605L626 471L671 560Q641 542 604 606Z"), wash(olive, .37));
  line(c, foot, umber, 9.5);
  line(c, foot, olive, 6.5);
  const nearLeg = path(
    "M514 382Q476 461 499 498Q512 521 584 472Q600 469 575 507Q603 493 623 454Q632 407 572 446L528 473Q550 439 564 386Z",
    "M499 372Q477 545 494 590Q516 626 586 572Q599 562 605 542Q619 508 641 484Q654 439 617 454L552 506Q542 403 577 372Z");
  pigment(c, nearLeg, .12);
  c.save(); c.clip(nearLeg);
  line(c, path("M528 473Q501 503 512 506M507 434Q490 474 503 494M547 474L590 449",
    "M552 501Q542 587 507 603M494 492Q483 564 499 590M557 532L617 464"), wash(umber, .83), 4);
  line(c, path("M522 471Q498 494 509 498M557 481Q602 439 612 448",
    "M543 504Q536 583 501 591M551 560Q605 463 624 455"), wash(bone, .66), 3);
  for (let i = 0; i < 4; i++) {
    const x = lerp(510 + 4 * i, 516 + 4 * i, k), y = lerp(484 - 15 * i, 574 - 27 * i, k);
    fill(c, oval(x, y, 13 + 5 * k, 5 + 3 * k, -.41 + .22 * i), wash(umber, .62));
    fill(c, oval(lerp(545, 564, k) + i * 17, lerp(478, 551, k) - i * (9 + 17 * k), 11, 6.4, .72), wash(umber, .69));
  }
  c.restore();
}

// The tip swings with the water. Shortening also thins the muscle at the root.
function tail(c: Pen, t: number, gone: number) {
  if (gone >= 1) return;
  c.save();
  c.translate(515 + gone * 59, 369);
  c.rotate(.09 * Math.sin(3.8 * t) * (1 - gone));
  c.scale(1 - gone, (1 - gone) ** .61);
  const shape = new Path2D("M-19 -60C35 -30 178 -5 374 114Q383 126 353 111C212 47 75 35 0 49Z");
  c.clip(shape);
  fill(c, shape, mix(olive, bone, .42));
  fill(c, "M-25 -57Q132 6 376 117Q165 38 -25 28Z", umber);
  line(c, "M-28 -21Q145 14 364 114", wash(bone, .62), 5);
  for (let j = 0; j < 39; j++) {
    const x = j * 9, y = -.22 * (340 - x) + .00038 * x * x + 70;
    line(c, `M${x} ${y + 20}l9 -15l-3 -16`, wash(C.ink, .46), 1.2);
    dot(c, x, y + 13 * Math.sin(j * 4), 4 - j * .09, wash(umber, .74));
  }
  line(c, shape, umber, 3);
  c.restore();
}

function frog(c: Pen, t: number, k: number, gone: number) {
  const path = (a: string, b: string) => between(a, b, k);
  tail(c, t, gone);
  legs(c, k);
  const body = path(
    "M175 343Q175 285 254 249Q279 234 326 227Q373 226 393 249Q406 268 440 266Q510 261 559 318L580 336Q610 359 571 406Q537 407 501 431Q456 444 412 427L373 436Q334 470 219 419Q176 388 175 343Z",
    "M175 343Q175 316 221 287Q242 235 270 244Q292 248 321 228Q350 217 395 241Q486 246 556 347L582 359Q593 368 572 380Q549 404 552 437Q495 532 382 448L354 449Q288 465 221 403Q182 375 175 343Z");
  pigment(c, body, .33 - .2 * k);
  c.save(); c.clip(body);
  const back = path("M177 343Q256 304 307 277Q360 258 421 294Q498 317 595 359Q556 419 413 400Q322 451 177 343Z",
    "M177 343Q221 285 262 252Q310 228 386 260Q484 266 578 358Q558 375 433 373Q365 412 177 343Z");
  fill(c, back, wash(bone, .17 + .18 * k));
  fill(c, path("M179 350Q278 429 417 397L521 401L457 451L260 478Z",
    "M179 355Q310 418 421 370L564 400L465 502L297 445Z"), wash(umber, .57));
  const ridge = path("M350 424Q396 387 469 401L581 401M382 278Q427 299 512 310",
    "M369 401Q408 345 501 392L559 382M296 255Q370 263 456 282");
  line(c, ridge, wash(umber, .57), 7);
  line(c, ridge, wash(bone, .72), 3);
  const rand = brushRandom(782);
  for (let i = 0; i < 67; i++) {
    const x = 253 + rand() * 283, y = 240 + rand() * 208;
    const r = 1.2 + (rand() ** 4) * (6 + 8 * k);
    fill(c, oval(x, y, r * 1.24, r * .78, .2 + rand() * .49), wash(umber, .58));
    if (r > 4) line(c, `M${x - r} ${y}q-2 ${r} ${r} ${r}`, wash(bone, .57), 1.23);
  }
  // The seam over the folded thigh.
  line(c, path("M558 406Q561 401 575 402",
    "M477 465Q555 438 564 377"), wash(bone, .63), 4.3);
  // The dark masks on either side of the head pass right through the eyes.
  fill(c, path("M178 327Q257 266 307 253Q353 248 394 266Q320 266 260 291Z",
    "M176 342Q220 279 250 247Q295 228 330 231Q269 245 241 283Z"), C.ink);
  fill(c, path("M177 353Q253 417 378 427Q370 471 276 447Q214 411 177 353Z",
    "M177 361Q238 358 385 399Q386 453 290 432Q258 411 177 361Z"), C.ink);
  line(c, path("M194 379Q282 470 361 442M214 280Q328 191 385 246",
    "M189 375Q299 466 365 433M214 283Q259 225 288 246"), bone, 6);
  line(c, path("M191 361Q238 429 334 437M198 311Q247 262 282 257",
    "M192 367Q250 423 366 421M192 314Q217 281 245 268"), wash(bone, .45), 2.3);
  for (const side of [-1, 1]) {
    const x = lerp(282, side > 0 ? 304 : 256, k), y = side > 0 ? 419 - k * 19 : 273 - k * 15;
    c.save();
    c.translate(x, y); c.rotate(side > 0 ? .29 - .22 * k : -.31 - .44 * k);
    const eye = oval(0, 0, 21 + k * 12, 9 + k * (side > 0 ? 10 : 4));
    fill(c, eye, mix(C.ink, C.machine, .21));
    line(c, eye, C.ink, 4);
    fill(c, oval(0, -2, 19 + k * 7, 7 + k * 6), ochre);
    fill(c, oval(0, 2, 17 + k * 8, 6 + k * 6), C.ink);
    line(c, `M-16 ${-5 - 6 * k}q14 -4 28 -1`, bone, 3);
    dot(c, -10, -3, 3, C.paper);
    c.restore();
    fill(c, oval(220 - k * 6, 339 + side * (31 - k * 5), 5, 3, .32 * side), umber);
  }
  c.restore();
  const shoulder = path("M370 429Q382 421 391 432Q397 450 389 463Q367 466 359 441Q363 432 370 429Z",
    "M373 420Q376 391 402 395Q423 410 449 454Q451 493 420 489Q376 445 373 420Z");
  pigment(c, shoulder, .19);
  line(c, path("M375 435Q383 438 386 454M374 440L385 455",
    "M385 412Q389 433 430 467M377 421L418 463"), wash(bone, .5), 3);
}

function pond() {
  return cached("duckweed", () => plate(W, H, c => {
    c.drawImage(ground("deep"), 0, 0, W, H);
    const rand = brushRandom(244);
    bloom(c, 929, 160, 334, 262, C.ok, .29, 57);
    bloom(c, 403, 187, 524, 305, C.paper, .63, 29);
    bloom(c, 125, 505, 336, 167, moss, .27, 5);
    for (const [x, y, size] of [[0, 411, 51], [123, 536, 39], [153, 454, 15], [855, 3, 42], [943, 115, 31], [770, 94, 14]]) {
      for (let i = 0; i < 3; i++) {
        const a = (i * 2 + y * .042);
        c.save();
        c.translate(x, y); c.rotate(a);
        const shape = oval(size, 0, size, size * (.6 + rand() * .22));
        fill(c, shape, mix(C.ok, olive, rand()));
        c.clip(shape);
        bloom(c, size * 1.75, 0, size * 1.4, size * .7, leaf, .81, i + x + 1);
        line(c, shape, wash(moss, .67), 4.3);
        line(c, `M0 0q${size} 4 ${size * 1.83} 0`, wash(bone, .48), 2);
        grain(c, shape, .57);
        c.restore();
      }
    }
  }));
}

export function pool(c: Pen, t: number, m: Moments) {
  const froglet = m("sulston", "变成青蛙", "becomes a frog");
  const vanish = m("sulston", "尾巴没了", "and its tail disappears");
  const cord = m("nerves", "脑子和脊髓里", "Parts of the brain");
  const bend = clamp((t - froglet) / 1.74), shrink = clamp((t - vanish) / 1.52);
  const k = lerp(bend, ease(bend, 0, 1), .48), gone = lerp(shrink, ease(shrink, 0, 1), .56);
  const settle = ease(t, vanish, 2.26), close = ease(t, m("nerves") + .46, 2.7);
  const zoom = .97 + .11 * settle + .5 * close;
  c.drawImage(pond(), 0, 0, W, H);
  camera(c, 523 - 127 * settle, 351 + 54 * settle - 45 * close + 3 * Math.sin(t * 1.8), zoom, () => {
    for (let i = 0; i < 3; i++) {
      const age = (t * .28 + i / 3) % 1;
      const path = oval(365, 365, 252 + age * 279, 135 + age * 187, .08);
      line(c, path, wash(C.paper, .6 * Math.sin(age * Math.PI)), 2.6 - age * 1.4);
    }
    c.translate(409, 384);
    c.rotate(-.21 * settle);
    c.translate(-409, -384);
    const inside = ease(t, cord, .65);
    if (gone < 1 || k < 1) frog(c, t, k, gone);
    else faded(c, 1 - .6 * inside, () => {
      c.drawImage(cached("froglet", () => plate(550, 550, p => {
        p.translate(-130, -88); frog(p, 0, 1, 1);
      })), 130, 88, 550, 550);
    });
    faded(c, inside, () => {
      for (let i = 0; i < 8; i++) {
        const x = 320 + i * 20, y = 320 + .0016 * (x - 360) ** 2;
        const root = `M${x} ${y - 2}q14 -4 16 -27M${x} ${y + 2}q14 11 11 33`;
        line(c, root, umber, 4.3);
        line(c, root, bone, 2.9);
      }
      const spine = "M301 328Q369 310 482 345";
      line(c, spine, C.ink, 17);
      line(c, spine, bone, 14);
      for (const side of [-1, 1]) {
        for (const [x, y, r] of [[263, 333, 18], [289, 329, 13], [308, 327, 11]]) {
          const lobe = oval(x, y + side * r * .51, r, r * .6, -.16);
          fill(c, lobe, bone); line(c, lobe, umber, .76);
        }
      }
      const nerve = "M433 337C441 395 509 389 512 514";
      line(c, nerve, umber, 6.9);
      line(c, nerve, bone, 4.6);
    });
  });
}
