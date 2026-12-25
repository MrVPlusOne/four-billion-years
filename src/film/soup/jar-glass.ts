// The traced hand and the glass of the cover, hinged at the point of contact.
import { bloom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, wash } from "../kit";
import { night } from "../thumbnail-kit";

export const ice = "#b1f6ff", jade = "#18cbe5", deep = "#082437", white = "#ffffed";
const skin = "#df8854", flush = "#b8462f", shade = "#562327", peach = "#ffda9e";

// The contour and six successive areas of light are traced from a CC0 photograph.
// Keep them in the same coordinates, with the far knuckle against the jar at (541, 180).
const contour = `
  M234 371Q229 375 225 384Q222 393 221 401Q221 409 222 414Q224 419 231 427Q238 436 249 442Q261 449 276 453
  Q291 458 307 459Q323 460 354 459Q385 458 399 455Q413 451 430 452Q448 453 455 456Q462 458 474 468Q486 477 499 479
  Q512 481 517 484Q522 487 539 506Q557 526 590 556Q624 585 632 594Q641 604 644 611Q648 618 653 642Q659 665 666 678
  Q673 690 686 701Q699 712 719 722Q740 733 752 748Q783 786 1060 1020L1207 819Q988 627 938 576Q935 571 900 535Q865 499 847 477Q829 454 810 420Q790 386 775 356
  Q760 326 753 307Q746 289 742 282Q738 276 728 266Q718 256 705 232Q693 209 681 200Q669 192 645 183Q620 173 591 154
  Q561 136 557 136Q552 136 548 140Q544 145 541 172Q539 198 541 207Q544 216 556 224Q568 231 570 235Q573 238 573 254
  Q573 269 568 281Q564 293 550 309Q535 326 525 330Q516 334 495 336Q473 338 453 336Q433 334 377 334Q321 335 311 339
  Q300 342 291 349Q282 356 260 362Q238 368 234 371Z`;

const lights = [
  ["#9f4233", .66,
    `M234 371Q229 375 225 388Q221 401 223 412Q225 422 237 433Q248 443 264 449Q280 455 307 449Q334 443 339 433
     Q343 424 348 421Q354 417 374 421Q394 425 419 426Q444 428 463 435Q483 442 501 444Q519 445 527 448
     Q535 451 543 464Q550 476 548 479Q546 481 536 486Q526 491 538 505Q549 518 575 542Q644 602 678 687L1030 1020L1232 803Q874 513 753 307Q746 289 742 282
     Q738 276 728 266Q718 256 705 232Q693 209 681 200Q669 192 645 183Q620 173 591 154Q561 136 557 136
     Q552 136 548 140Q544 145 541 172Q539 198 548 201Q557 203 561 209Q566 215 566 223Q566 231 570 237
     Q575 244 574 257Q573 269 568 281Q564 293 550 309Q535 326 525 330Q516 334 495 336Q473 338 453 336
     Q433 334 410 334Q387 334 378 337Q370 341 367 338Q363 336 356 335Q349 334 335 334Q321 335 311 339
     Q300 342 291 349Q282 356 260 362Q238 368 234 371Z`],
  ["#c65c3c", .56,
    `M341 339Q338 334 323 336Q307 339 304 342Q301 346 292 351Q282 356 257 363Q232 371 229 376Q225 381 223 391
     Q221 401 221 407Q222 414 225 420Q228 426 236 433Q244 440 254 445Q264 450 293 443Q323 436 326 432
     Q328 429 337 402Q346 376 345 360Q345 345 341 339ZM557 136Q552 136 549 138Q546 140 544 146Q542 151 540 174
     Q539 196 544 196Q549 195 554 197Q558 199 563 206Q568 214 568 223Q568 231 571 238Q575 244 573 261
     Q571 279 568 286Q564 293 551 308Q539 323 531 327Q523 332 498 335Q473 338 448 336Q422 334 405 340
     Q387 346 383 349Q379 353 374 365Q370 377 371 388Q372 400 375 403Q378 407 385 410Q392 413 421 417
     Q451 421 468 427Q486 434 497 434Q509 434 518 430Q528 426 539 428Q550 429 554 442Q559 454 566 462
     Q573 469 568 480Q564 490 573 491Q582 492 599 499Q652 529 699 608L1040 962L1232 803Q874 513 753 307Q746 289 742 282Q738 276 728 266Q718 256 705 232
     Q693 209 681 200Q669 192 645 183Q620 173 597 157Q573 141 567 138Q561 136 557 136Z`],
  [skin, .56,
    `M321 365Q318 360 314 359Q310 358 302 362Q295 365 288 360Q281 356 257 363Q232 371 229 376Q225 381 224 387
     Q222 393 221 401Q221 409 223 416Q225 422 236 432Q247 442 265 440Q282 437 283 436Q284 435 282 433
     Q280 431 264 431Q249 430 244 429Q238 427 237 424Q236 422 246 415Q256 408 267 408Q278 407 285 404
     Q291 400 300 404Q309 407 312 407Q316 407 321 394Q326 381 325 376Q325 370 321 365ZM557 136Q552 136 549 138
     Q546 140 544 146Q542 151 540 172Q539 192 547 192Q556 193 561 197Q566 202 568 206Q570 210 570 222
     Q569 234 572 239Q575 244 575 250Q575 256 571 272Q568 288 553 305Q539 323 531 327Q523 332 498 335
     Q473 338 455 336Q436 334 419 345Q402 356 396 367Q391 378 391 385Q392 391 399 395Q406 400 428 402
     Q450 405 462 402Q474 399 485 400Q496 401 501 400Q506 398 516 398Q525 398 530 400Q534 401 570 423
     Q606 445 615 453Q687 492 722 561L1061 907L1232 803Q874 513 753 307Q746 289 742 282Q738 276 728 266Q718 256 705 232Q693 209 681 200Q669 192 645 183
     Q620 173 597 157Q573 141 567 138Q561 136 557 136Z`],
  ["#ed8b55", .68,
    `M553 136Q549 137 546 143Q543 148 542 155Q541 163 553 170Q565 177 574 189Q583 202 582 217Q581 233 578 241
     Q575 248 573 262Q572 275 570 282Q568 288 557 301Q546 315 539 321Q532 327 522 331Q511 334 484 336
     Q456 338 442 351Q429 363 428 368Q428 372 436 374Q444 375 466 372Q488 370 500 370Q513 371 531 378
     Q548 384 577 399Q606 414 637 433Q724 470 785 555L1089 852L1232 803Q874 513 753 307Q746 289 742 282Q738 276 728 266Q718 256 705 232Q693 209 681 200
     Q669 192 645 183Q620 173 592 155Q564 136 560 136Q556 135 553 136Z`],
  ["#ffb474", .52,
    `M461 347Q455 356 459 358Q463 360 484 358Q504 356 515 359Q526 363 551 373Q576 384 614 403Q652 422 667 428
     L701 377Q693 370 693 363Q692 357 697 350Q702 342 707 341Q711 341 720 345Q730 349 732 347Q735 345 732 319
     Q729 292 731 290Q733 288 740 288Q746 289 738 278Q730 268 725 269Q721 270 717 268Q713 267 693 252
     Q672 238 665 237Q658 236 653 237Q648 238 640 234Q633 230 630 230Q627 230 624 231Q621 233 612 248
     Q602 262 597 258Q591 254 583 257Q574 260 571 274Q568 288 551 307Q535 326 523 330Q511 334 489 336
     Q466 338 461 347ZM548 140Q544 145 555 154Q567 163 578 174Q589 186 601 192Q613 198 625 211Q637 224 645 224
     Q652 224 659 222Q666 219 683 219Q700 219 696 214Q693 209 686 203Q680 198 650 186Q620 173 592 155
     Q564 136 558 136Q552 136 548 140Z`],
  [peach, .42,
    `M469 343Q466 348 468 351Q470 354 483 352Q496 349 509 351Q522 353 535 360Q549 368 562 372Q576 376 605 391
     Q634 406 675 419Q715 432 726 438Q737 444 745 444Q752 444 760 436Q767 428 767 425Q766 422 761 415
     Q755 409 751 407Q746 406 728 406Q710 406 696 400Q681 394 675 385Q668 377 668 368Q668 359 671 346
     Q673 334 682 323Q690 313 695 304Q700 294 700 290Q700 286 698 284Q695 282 678 281Q662 280 654 281
     Q646 282 632 277Q619 272 610 280Q602 289 597 290Q592 292 590 290Q588 289 587 278Q585 267 580 266
     Q575 265 571 276Q568 288 553 305Q539 323 527 328Q516 334 493 336Q471 338 469 343ZM600 328Q598 324 605 314
     Q612 304 615 302Q619 300 624 300Q629 300 635 304Q641 309 648 319Q656 329 653 331Q649 334 629 334
     Q609 334 605 333Q601 332 600 328ZM552 137Q547 139 568 158Q588 177 603 183Q619 189 629 198Q639 207 665 207
     Q692 208 686 203Q680 198 671 194Q663 189 649 184Q634 180 630 180Q626 180 622 176Q619 172 591 154
     Q564 136 560 136Q556 135 552 137Z`],
] as const;

// The plate lies along the forearm. Measure blur along a rotated axis too.
function soft(c: Pen, by: number, paint: () => void) {
  const { a, b } = c.getTransform();
  c.save();
  c.filter = `blur(${by * Math.hypot(a, b)}px)`;
  paint();
  c.restore();
}

function hand(c: Pen) {
  const outline = new Path2D(contour);
  const placeHand = () => {
    c.translate(201, -56);
    c.rotate(.06);
    c.scale(.96, .96);
    c.translate(-541, -180);
  };

  // The index goes behind the glass. Only the thumb casts a shadow on its face.
  c.save();
  c.clip(glass);
  c.clip(new Path2D("M-220 45H210V240H-220Z"));
  placeHand();
  c.translate(0, 25);
  soft(c, 12, () => fill(c, outline, wash(night, .76)));
  c.translate(0, -18);
  soft(c, 4, () => fill(c, outline, wash(night, .92)));
  c.restore();

  c.save();
  c.clip(new Path2D("M-220 26H206V-180H900V800H-220Z"));
  placeHand();
  fill(c, outline, shade);
  c.save();
  c.clip(outline);
  for (const [ink, alpha, path] of lights) {
    soft(c, 5, () => fill(c, path, wash(ink, alpha)));
  }
  // Carry the lit ridge down the sloping wrist beyond the photograph.
  soft(c, 27, () => bloom(c, 780, 495, 156, 159, skin, .41, 9));
  soft(c, 20, () => line(c, "M739 310Q788 432 868 519L1105 744", wash(peach, .53), 74));
  // Reflected light catches the joint and the ridge leading back to the web.
  soft(c, 9, () => bloom(c, 327, 347, 109, 58, peach, .44, 12));
  soft(c, 6, () => bloom(c, 563, 222, 39, 39, shade, .31, 11));
  bloom(c, 280, 395, 60, 58, flush, .27, 18);
  soft(c, 3, () => bloom(c, 612, 174, 62, 16, peach, .22, 7));
  const rim = "M234 371Q238 368 260 362Q282 356 291 349Q300 342 311 339Q321 335 377 334Q433 334 453 336Q473 338 495 336Q516 334 525 330Q535 326 550 309";
  soft(c, 5, () => line(c, rim, wash(ice, .45), 11));

  thumbnail(c);
  const joint = "M350 347C345 373 357 395 355 417C354 392 342 376 350 347M362 340Q370 363 363 387Q367 363 362 340M381 354Q384 371 375 389Q381 372 381 354";
  soft(c, 1.9, () => line(c, joint, wash(shade, .31), 2.8));
  fill(c, joint, wash(shade, .64));
  fill(c, "M352 352Q350 372 356 390Q348 372 352 352M368 351Q371 368 366 382Q369 367 368 351", wash(peach, .52));
  grain(c, outline, .30);
  c.restore();

  line(c, outline, shade, 1.6);
  fill(c, "M222 414Q233 437 276 451Q304 461 358 459Q309 465 276 455Q233 443 222 414M403 454Q440 444 467 462Q443 450 403 454", shade);
  line(c, rim, wash(ice, .85), 2.1);
  c.restore();
}

function thumbnail(c: Pen) {
  const nail = new Path2D("M221 396Q221 375 237 371C254 366 275 365 283 366Q290 367 288 376C285 396 294 424 276 428C258 431 233 430 225 418Q220 411 221 396Z");
  const bed = c.createLinearGradient(250, 364, 256, 430);
  bed.addColorStop(0, "#d47955");
  bed.addColorStop(.35, "#ed9978");
  bed.addColorStop(.68, "#bd6860");
  bed.addColorStop(1, "#964638");
  soft(c, 3, () => line(c, nail, wash(shade, .66), 5));
  c.fillStyle = bed;
  c.fill(nail);
  c.save();
  c.clip(nail);
  soft(c, 1.3, () => fill(c, "M289 365Q267 386 288 410L293 381Z", wash("#ffe0c6", .42)));
  fill(c, "M221 379Q230 397 229 419L216 416Z", wash("#ffdfc5", .64));
  soft(c, 3, () => bloom(c, 231, 388, 25, 6, peach, .66, 21));
  fill(c, "M223 385Q241 382 258 386Q239 385 223 392", wash(white, .57));
  c.restore();
  line(c, nail, wash(shade, .56), 1.2);
  soft(c, 1.2, () => fill(c, "M229 421Q249 437 287 424Q256 443 229 421", wash(peach, .62)));
}

export const glass = new Path2D("M-154 -199L-154 -177C-154 -158 -211 -160 -211 -111L-208 180C-208 215 -189 220 -166 224C-67 242 82 240 172 222Q208 215 208 180L211 -111C211 -155 154 -158 154 -177L154 -199Z");

const back = () => cached("jar-back", () => plate(214, 196, c => {
  c.scale(.5, .5);
  c.translate(214, 251);
  fill(c, glass, deep);
  c.save();
  c.clip(glass);
  bloom(c, -103, -111, 123, 121, C.membrane, .76, 9);
  bloom(c, 122, -103, 145, 97, C.membrane, .22, 20);
  bloom(c, 52, 174, 204, 72, jade, .31, 3);
  c.restore();
}));

// Keep the turning plate small enough to travel with the water in one draw pass.
const face = () => cached("jar-face", () => plate(270, 310, c => {
  c.scale(.625, .625);
  c.translate(214, 252);
  c.save();
  c.clip(glass);
  // The heavy base, with the light bent twice round its heel.
  fill(c, "M-209 165C-198 216 195 220 209 165L219 244H-219Z", wash(deep, .83));
  line(c, "M-202 167C-194 222 196 219 202 167M-182 208C-89 236 169 232 200 194", wash(ice, .77), 4.5);
  fill(c, "M-204 178C-182 229 -65 205 104 211Q-202 246 -204 178", wash(jade, .8));
  line(c, "M-207 -104L-202 178Q-201 224 -123 225M136 221Q203 214 201 176L206 -109Q202 -142 169 -149", wash(ice, .71), 8);
  fill(c, "M-194 -101Q-189 -136 -142 -144Q-169 -131 -164 -97L-179 176L-191 133ZM199 -126L198 156Q191 195 175 191L187 -106Z", wash(ice, .33));
  fill(c, "M-205 -102Q-201 -148 -150 -154Q-194 -136 -199 -105L-201 55ZM-96 232Q51 236 145 222Q67 240 -96 232M208 -79L206 149L200 80Z", white);
  line(c, "M-125 -165Q-89 -151 87 -156M-120 -181Q-7 -164 131 -179", wash(ice, .68), 4);
  // White bars of a window, stretched out over the curved sides.
  fill(c, "M-139 -155Q-179 -140 -167 -102L-136 -83Q-148 -127 -123 -141ZM-118 -141Q-133 -125 -132 -81L-124 -77L-117 -122L-113 -126ZM-141 114L-154 129Q-161 186 -121 195L-129 191Q-156 161 -141 114M181 41L184 135Q176 176 159 189L170 181Q202 167 191 31Z", wash(ice, .42));
  fill(c, "M-156 -132Q-163 -125 -162 -109L-154 -105L-150 -135ZM188 31L192 90L193 42ZM173 180Q184 178 190 153L190 168L184 176ZM-171 198Q-125 222 -57 216Q-112 215 -171 198", wash(white, .91));
  line(c, "M-140 -144Q-168 -114 -140 -7M158 202Q198 194 197 168M-110 203Q-9 212 76 204", wash(ice, .8), 1.5);
  grain(c, glass, .21);
  c.restore();
  line(c, glass, wash(ice, .83), 2.3);
  lid(c);
}));

export function glassBack(c: Pen) {
  c.drawImage(back(), -214, -251, 428, 392);
}

export function glassFront(c: Pen) {
  c.drawImage(face(), -214, -252, 432, 496);
}

export const wristX = 366, wristY = 288;
const axis = Math.PI / 4, pivot = 528, top = 216, span = 928;
const trace = () => cached("hand", () => plate(span * .625, 330, c => {
  c.scale(.625, .625);
  c.translate(pivot, top);
  c.rotate(-axis);
  c.translate(-wristX, -wristY);
  hand(c);
}));

/** The wrist hinges across the forearm. Keep the grain on both sides of
 * each fold aligned by sharing a cross-section, even at a hard reversal. */
export function holding(c: Pen, bend: number, press: number) {
  const tile = trace(), density = tile.width / span;
  c.save();
  c.translate(wristX, wristY);
  c.rotate(axis);
  const strip = (start: number, end: number, along: number, across: number) => {
    const width = end - start;
    // Overprint the edge of each strip so antialiasing cannot leave a hairline.
    const painted = width + 1;
    c.save();
    c.transform(along, across, 0, 1, 0, 0);
    c.drawImage(tile, (pivot + start) * density, 0, painted * density, tile.height, 0, -top, painted, tile.height / density);
    c.restore();
    c.translate(width * along, width * across);
  };

  // The end of the thumb flattens towards the first joint under pressure.
  const pad = .086 * press;
  c.translate(-pivot + 118 * pad, -118 * pad);
  strip(-pivot, -410, 1 - pad, pad);
  strip(-410, -42, 1, 0);
  for (let i = 0; i < 4; i++) {
    const angle = bend * (i + .5) / 4;
    strip(-42 + 21 * i, -21 + 21 * i, Math.cos(angle), Math.sin(angle));
  }
  strip(42, span - pivot, Math.cos(bend), Math.sin(bend));
  c.restore();
}

function lid(c: Pen) {
  const cap = new Path2D("M-168 -222Q-167 -249 0 -249Q167 -249 168 -222L169 -190C163 -159 -161 -159 -169 -190Z");
  fill(c, cap, C.machine);
  c.save();
  c.clip(cap);
  const metal = c.createLinearGradient(-168, 0, 168, 0);
  [deep, C.membrane, C.water, ice, C.machine, deep, C.membrane, C.water, deep].forEach((ink, i, all) => metal.addColorStop(i / (all.length - 1), ink));
  c.fillStyle = metal;
  c.fillRect(-169, -250, 338, 90);
  for (let i = -35; i < 36; i++) {
    const a = i / 23, x = 167 * Math.sin(a), y = -220 + 21 * Math.cos(a);
    line(c, `M${x} ${y}v21`, wash(night, .6), 2.5);
    line(c, `M${x - 1.7} ${y}v18`, wash(white, .65), 1.4);
  }
  fill(c, "M-168 -222C-151 -195 148 -190 168 -222L169 -250H-169Z", wash(ice, .65));
  line(c, "M-168 -222C-151 -195 148 -190 168 -222M-166 -196C-136 -164 151 -169 167 -196", deep, 3);
  line(c, "M-167 -225C-169 -209 -61 -197 19 -201M-165 -194Q-148 -176 -25 -173", white, 4);
  fill(c, "M-145 -224Q-149 -240 3 -242T145 -221Q139 -207 -17 -209Q-139 -212 -145 -224", wash(deep, .3));
  line(c, "M-125 -216C-59 -203 152 -207 145 -223Q133 -244 -24 -240", wash(white, .87), 2);
  line(c, "M-146 -225Q-142 -240 -34 -241M-123 -226Q-105 -234 -56 -234", wash(deep, .65), 2.4);
  line(c, "M-159 -224Q-157 -238 -44 -244M-90 -214L-69 -212M34 -203L84 -205", white, 2.3);
  grain(c, cap, .34);
  c.restore();
  line(c, cap, ice, 1.8);
}
