// The last sentence has three beats. Let the eye rest on each child before
// bringing the single changed letter into the space between them.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, W, H, cached, camera, ease, faded, ground, lerp, mix, wash } from "../kit";
import { card as copy, emblem, vector } from "./settle-art";
import { card } from "./sickle-art";

const dark = mix(C.ink, C.membrane, .16);
const indigo = mix(C.membrane, C.ink, .55);
const silver = mix(C.water, C.machine, .27);
const light = mix(C.energy, C.paper, .47);
const umber = mix(C.selfish, C.ink, .73);
const clay = mix(C.selfish, C.energy, .32);

export function night(c: Pen, t: number, sleep: number, awake: number, same: number) {
  c.drawImage(ground("night"), 0, 0, W, H);
  const pan = Math.max(sleep + .46, awake - 1.36);
  const zoom = 1 + .38 * (1 - ease(t, pan, 1.97));
  camera(c, W / (2 * zoom), H / 2, zoom, () => {
    c.drawImage(cached("asleep", asleep), 0, 0, 510, 540);
    c.drawImage(cached("quilt", quilt), 0, 300 + 2.3 * Math.cos(t * 1.55), 430, 251);
    const age = t - sleep;
    vector(c, 115 + 12 * Math.sin(age), 149 + 11 * Math.cos(age), 176, age);
  });
  const hold = ease(t, awake, 1.1);
  faded(c, hold, () => c.drawImage(cached("held", held), 450, 0, 510, H));
  // Keep the sleeper's one changed copy beside the ordinary one. Turn
  // that same card over to show the letter the two children share.
  const show = ease(t, same, .82), x = 406 * zoom;
  faded(c, 1 - ease(t, same, .4), () => copy(c, x - 50, 122, 82, false, -.08));
  c.save();
  c.translate(lerp(x + 50, 480, show), lerp(122, 249, show));
  c.scale(Math.abs(Math.cos(Math.PI * show)), 1);
  if (show < .5) {
    copy(c, 0, 0, 82, true, .08);
    emblem(c, 30, 43, 55);
  } else card(c, 0, 0, lerp(82, 140, show), "T");
  c.restore();
}

// Closed eye, brow, cheek, hairline and cuff after Alessandro Zangrilli's
// public-domain A child sleeping.jpg on Wikimedia Commons, 960 × 720.
// Tuck the near hand under the blanket.
function asleep() {
  return plate(510, 540, c => {
    for (let i = 0; i < 5; i++) {
      bloom(c, 163, 259, 268 - 17 * i, 275 - i * 9, C.membrane, .13, 115 + i);
      bloom(c, 112, 206, 254 - i * 15, 204 - i * 9, silver, .16, 41 + i);
    }
    dot(c, 248, 122, 38, C.paper);
    bloom(c, 136, 150, 116, 66, silver, .67, 32);
    bloom(c, 191, 140, 129, 10, silver, .42, 42);
    const pillow = new Path2D("M0 381Q106 326 183 344Q317 373 381 339Q417 321 421 375Q431 494 367 524L0 522Z");
    fill(c, pillow, mix(silver, C.machine, .33));
    grain(c, pillow, .46);
    line(c, "M238 372Q362 394 405 354M359 386L418 366M374 384L410 377", wash(indigo, .57), 1.4);
    c.save();
    c.translate(-30, 187); c.scale(.416, .416);
    const head = new Path2D(`M249 263Q243 218 310 167Q367 96 450 86C558 68 602 93 680 76
      Q802 54 888 171Q970 281 960 322Q925 396 800 401L622 413L281 408Z`);
    fill(c, head, mix(umber, C.machine, .29));
    c.save(); c.clip(head);
    bloom(c, 490, 98, 215, 172, mix(light, silver, .47), .6, 17);
    bloom(c, 636, 373, 242, 103, dark, .49, 6);
    fill(c, "M275 200Q291 274 357 291Q394 280 399 246Q405 295 450 302Q532 262 631 334L692 394L437 434L194 363Z", wash(umber, .54));
    fill(c, "M557 57Q749 77 725 186C697 303 734 329 644 403L711 448L1019 422L970 52Z", dark);
    line(c, "M595 78Q754 81 825 179M728 113Q769 122 809 171M733 234Q701 321 763 365M701 266Q682 348 643 377", wash(silver, .44), 4.2);
    fill(c, "M562 87Q610 110 609 160L570 210Q611 112 562 87M533 104Q493 148 526 206Q518 148 533 104M477 341Q489 296 515 293L507 349Z", wash(umber, .63));
    for (let i = 0; i < 10; i++) {
      const d = 8 * i;
      line(c, `M${715 + d} ${171 - d}q${4 + i} 198 ${146 + d} ${160 + d / 2}`, wash(C.machine, .33), 3);
    }
    line(c, "M529 113Q501 148 521 201M489 344Q506 327 511 304", dark, 9);
    for (let i = 0; i < 8; i++) line(c, `M${523 - i} ${122 + i * 6}l-13 -9`, dark, 3.4);
    fill(c, "M346 175Q368 199 364 224L357 237Q364 252 346 306Q284 262 346 175Z", wash(C.selfish, .34));
    fill(c, "M406 199Q412 178 456 195Q480 246 444 293L409 282Q397 240 406 199Z", wash(clay, .25));
    line(c, "M583 100Q604 126 578 189M412 192Q410 208 417 214M400 239Q409 264 407 283Q409 294 431 291M345 179Q359 218 345 239Q340 259 346 302", umber, 5.5);
    line(c, "M404 231Q404 183 441 191M365 124Q406 99 478 92", silver, 4);
    line(c, "M335 186Q324 217 324 229M436 210Q483 209 513 226M478 337L503 314", wash(light, .5), 4);
    grain(c, head, .21);
    c.restore();
    line(c, head, dark, 4.5);
    const sleeve = new Path2D("M-12 117Q184 75 311 166C285 202 214 208 263 316L201 458H-20Z");
    fill(c, sleeve, indigo);
    grain(c, sleeve, .62);
    line(c, "M60 121Q201 102 293 163L264 186L242 245M147 146Q211 160 236 199", silver, 4.5);
    c.restore();
  });
}

function quilt() {
  return plate(430, 251, c => {
    const fabric = new Path2D("M-5 30Q42 19 81 33Q123 21 170 46Q223 54 274 75Q298 88 268 122C296 155 357 141 372 208L390 256H-4Z");
    fill(c, fabric, indigo);
    c.save(); c.clip(fabric);
    bloom(c, 140, 44, 176, 61, silver, .54, 12);
    bloom(c, 85, 180, 260, 89, dark, .95, 237);
    for (let j = 0; j < 6; j++) {
      c.save(); c.translate(-8, j * 33);
      line(c, "M-16 18Q90 11 178 49L397 170", wash(silver, .41), 2.2);
      c.setLineDash([2, 6]);
      line(c, "M-16 25Q90 18 178 56L397 177", wash(silver, .53), 1.5);
      c.restore();
    }
    grain(c, fabric, .37);
    c.restore();
    line(c, "M0 30Q42 19 81 33Q123 21 170 46Q223 54 274 75Q298 88 268 122Q233 104 210 99", silver, 2);
  });
}

// The resting cheek, eyes, little plaits, child's arm and the supporting
// forearm follow John H. White's 1973 DOCUMERICA photograph (NARA 556144,
// public domain). Crop close, keeping the adult's face out of the light.
function held() {
  return plate(510, H, c => {
    for (let i = 0; i < 6; i++) {
      bloom(c, 344, 226, 275 - 9 * i, 277 - 14 * i, C.selfish, .14, 41 + i);
      bloom(c, 322, 183, 235 - 13 * i, 204 - i * 7, light, .18, 71 + 2 * i);
    }
    c.translate(-2, -3);
    c.scale(.646, .646);
    fill(c, "M602-10Q596 47 609 72L613 158L565 246Q572 335 695 393L887 216V-18Z", umber);
    fill(c, "M613 129Q642 160 695 188Q651 198 621 166Z", wash(clay, .33));
    const shirt = new Path2D("M408 577Q610 353 811 283L889 904L392 901Z");
    fill(c, shirt, mix(umber, C.selfish, .46));
    c.save(); c.clip(shirt);
    const rand = brushRandom(74);
    for (let i = 0; i < 134; i++) {
      const x = 421 + 421 * rand(), y = 299 + 466 * rand(), r = 7 + rand() * 17;
      for (let j = 0; j < 6; j++) {
        const angle = j * Math.PI / 3;
        dot(c, x + r * .7 * Math.cos(angle), y + r * .7 * Math.sin(angle), r * .38, wash(i % 3 ? light : clay, .43));
      }
      dot(c, x, y, r * .3, dark);
    }
    grain(c, shirt, .34);
    c.restore();
    line(c, "M499 633Q530 479 710 370M523 602Q547 509 616 448", wash(light, .61), 7);
    const child = new Path2D(`M177 702L197 610Q139 586 180 535Q190 519 239 491Q267 449 318 421L332 380Q302 343 334 281
      Q343 190 416 141Q511 96 592 165Q656 221 640 333Q639 391 566 451L438 556L435 632Q529 646 595 652
      Q646 653 658 643Q671 641 658 665Q678 672 685 680L723 692Q737 700 724 710Q720 714 697 706L674 699Q685 732 666 734L546 732
      Q361 757 333 731L301 707L305 764L167 765Z`);
    fill(c, child, mix(umber, clay, .42));
    c.save(); c.clip(child);
    bloom(c, 409, 270, 173, 195, light, .29, 27);
    bloom(c, 567, 492, 107, 231, C.ink, .65, 2);
    fill(c, "M325 413Q390 473 439 543L466 567L454 624L380 635L363 526Z", wash(umber, .75));
    fill(c, "M337 266Q450 130 550 235Q634 279 584 374L534 414L558 468L670 384L628 90H324Z", wash(umber, .72));
    fill(c, "M292 305Q329 249 362 295Q420 135 539 185Q581 189 653 297L640 55H266Z", dark);
    for (let i = 0; i < 91; i++) {
      const u = rand(), v = 1 - u;
      const x = 345 * v * v + 430 * v * u * 2 + 612 * u * u;
      const y = 294 * v * v + 62 * v * u * 2 + 224 * u * u;
      dot(c, x + 10 * rand(), y + 9 * rand(), 9 + 7 * rand(), wash(dark, .28));
    }
    fill(c, "M186 602L225 511L205 714L178 739Z M254 507Q255 699 341 743L652 736Q664 718 644 715Q530 693 390 695Q279 691 254 507Z", wash(umber, .75));
    line(c, "M314 405Q395 474 385 623L435 630M327 350Q314 300 342 295Q364 322 347 328Q336 331 350 345", umber, 5);
    line(c, "M346 355Q312 321 340 306M372 636Q414 619 492 642", wash(light, .64), 4);
    // One outstretched finger, the other fingers curled into the palm.
    fill(c, "M546 711Q601 695 626 722L651 694L657 735L555 738Z", wash(umber, .53));
    line(c, "M618 653L659 665M654 690Q658 696 653 713Q653 725 661 730M677 701L662 684M689 682L684 693M679 679L676 690", umber, 3.5);
    line(c, "M562 670L554 698M566 692L556 706M574 696L565 711M581 705L574 715", wash(umber, .74), 2.7);
    line(c, "M647 651L656 647M659 672L679 681M694 687L710 692", wash(light, .7), 3.6);
    fill(c, "M714 693Q729 690 728 701Q718 706 714 697Z", light);
    face(c);
    grain(c, child, .21);
    c.restore();
    line(c, child, dark, 4);
    const plaits = "M411 152Q399 106 415 83Q423 80 418 93Q416 113 429 153Z M516 149C528 122 460 95 504 73Q531 64 518 82Q501 90 524 99Q536 113 535 142Z M568 169Q598 138 572 134C550 124 603 102 607 147L609 198Z";
    fill(c, plaits, dark);
    // Small curled ends break the very dark outlines against the light.
    for (const [x, y, r] of [[415, 95, 9], [506, 81, 14], [577, 129, 12]]) {
      for (let i = 0; i < 21; i++) {
        const a = i * .74, d = r * rand();
        dot(c, x + d * Math.sin(a), y + d * Math.cos(a), r * .44, wash(dark, .89));
      }
    }
    line(c, "M410 128Q404 113 414 91M498 95Q482 82 513 76M526 113L511 102M583 129Q600 133 599 148M465 151Q520 142 567 161", wash(C.machine, .43), 3.4);
    line(c, "M571 159Q587 155 598 168M577 177L598 165M583 185L595 176", clay, 6);
    line(c, "M338 258Q358 160 446 135M316 423Q247 475 229 501", light, 4);
    const arm = new Path2D("M53 820Q163 686 263 688Q294 688 323 728Q340 751 482 730L770 741L837 662V939H65Z");
    fill(c, arm, umber);
    c.save(); c.clip(arm);
    bloom(c, 490, 732, 310, 93, clay, .54, 8);
    grain(c, arm, .35);
    c.restore();
    line(c, arm, dark, 4);
    line(c, "M126 754Q262 632 315 726Q354 758 484 732", wash(light, .48), 5);
  });
}

const copperLight = mix(light, clay, .64);

function face(c: Pen) {
  bloom(c, 474, 258, 51, 75, light, .22, 42);
  bloom(c, 422, 411, 59, 44, clay, .31, 2);
  fill(c, "M449 322Q488 308 526 359L525 405L494 386Q457 389 449 357ZM549 385Q570 376 605 416L578 451L538 430Z", wash(umber, .65));
  fill(c, "M439 464Q465 464 482 469Q494 475 511 496L487 505Q473 477 439 464M468 433Q523 412 535 394L521 459Q511 448 468 433Z", wash(C.ink, .67));
  line(c, "M450 317Q465 313 502 336M554 379L580 388M437 467Q477 463 505 486M521 377L518 431Q495 448 473 431", umber, 5.7);
  fill(c, "M441 349Q475 334 499 381Q469 385 441 349M539 410Q556 397 574 430Q551 432 539 410", wash(light, .53));
  dot(c, 469, 364, 13, C.ink);
  dot(c, 555, 418, 10, C.ink);
  line(c, "M439 350Q472 338 499 379M538 409Q554 396 574 423", C.ink, 6);
  dot(c, 466, 358, 3.2, silver);
  dot(c, 551, 412, 2.4, silver);
  line(c, "M471 424Q475 414 493 415L499 411M445 476Q466 489 476 497M452 346Q470 339 484 351", copperLight, 4);
}
