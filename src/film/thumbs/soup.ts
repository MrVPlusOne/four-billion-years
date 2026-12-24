// A jar caught at the turn of the wrist. The water is still going the other way.
import { bloom, brushRandom, dot, fill, grain, line, type Pen } from "../../sims/illustration";
import { C, clamp, faded, mix, shelve, wash } from "../kit";
import { dark, night, shadow, soft, sun, view, words, type Tongue } from "../thumbnail-kit";
import { membrane } from "../soup/membrane-bubble";

const ice = "#b1f6ff", jade = "#18cbe5", deep = "#082437", white = "#ffffed";
const skin = "#df8854", flush = "#b8462f", shade = "#562327", peach = "#ffda9e";
const turn = Math.PI * 2;

export function paint(c: Pen, lang: Tongue) {
  shelve("thumb-soup");
  dark(c, C.membrane, 683, 262);
  c.save();
  c.lineJoin = c.lineCap = "round";
  const scale = view.tall ? 1.135 : .973;
  c.translate(view.tall ? 689 : 683, 258);
  c.scale(scale, scale);
  c.rotate(-.49);
  shake(c);
  jar(c);
  c.restore();
  shadow(c, 115, 455, .85);
  if (view.tall) words(c, 26, [["摇一摇，", 111], ["摇出", 135], ["细胞？", 155, 0, sun]]);
  else if (lang === "zh") words(c, 26, [["摇一摇，", 108], ["摇出", 115], ["细胞？", 137, 0, sun]]);
  else words(c, 26, [["SHAKE IT.", 79], ["GET A", 115], ["CELL?", 130, 0, sun]]);
}

// The lid and base seen an instant earlier, then a few fast strokes on their arcs.
function shake(c: Pen) {
  for (const [k, opacity] of [[1, .24], [.5, .48]]) {
    c.save();
    c.translate(-18 * k, -66 * k);
    c.rotate(-.1 * k);
    // Carry the trailing arcs past the extra space above the lid and below the base.
    if (view.tall) c.transform(1.5, 0, 0, 1, 82, 0);
    soft(c, 4, () => {
      line(c, "M-164 -211C-135 -234 84 -238 162 -210", wash(ice, opacity), 20);
      line(c, "M-166 -202Q-139 -181 113 -188", wash(jade, opacity), 3);
    });
    line(c, `M-166 -219C-158 -226 -112 -233 ${view.tall ? 80 : -39} -232M-161 -199Q-142 -189 -95 -188`, wash(ice, opacity), 3.5);
    c.restore();
    c.save();
    c.translate(5 * k, 64 * k);
    c.rotate(-.06 * k);
    if (view.tall) c.transform(1.65, 0, 0, 1, -130, 0);
    soft(c, 5, () => line(c, "M-156 209Q100 240 183 202Q204 194 205 159", wash(jade, opacity), 14));
    line(c, "M-79 224Q122 236 190 206Q201 202 205 190", wash(ice, opacity), 4);
    c.restore();
  }
  c.save();
  if (view.tall) c.translate(33, 2);
  fill(c, "M-183 -344Q-197 -287 -161 -227Q-206 -271 -183 -344M-171 -327Q-177 -294 -160 -262Q-185 -286 -171 -327M-233 -166Q-264 -110 -263 -21Q-274 -95 -233 -166", wash(ice, .72));
  c.restore();
  const rand = brushRandom(57);
  for (const [x, y, angle, ink] of [[-164, -186, 1.08, ice], [-243, -60, 1.25, peach], [-225, 150, 1.04, peach], [175, 192, 1.03, ice]] as const) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    for (let i = 0; i < 13; i++) {
      const h = (rand() - .5) * 65, d = Math.sign(y) * (46 + rand() * 126);
      fill(c, `M0 ${h}Q${d * .5} ${h + 4} ${d} ${h + 25}Q${d * .5} ${h - rand() * 7} 0 ${h}`, wash(ink, .1 + rand() ** 4 * .69));
    }
    c.restore();
  }
}

// The contour and six successive areas of light are traced from a CC0 photograph.
// Keep them in the same coordinates, with the far knuckle against the jar at (541, 180).
const contour = `
  M234 371Q229 375 225 384Q222 393 221 401Q221 409 222 414Q224 419 231 427Q238 436 249 442Q261 449 276 453
  Q291 458 307 459Q323 460 354 459Q385 458 399 455Q413 451 430 452Q448 453 455 456Q462 458 474 468Q486 477 499 479
  Q512 481 517 484Q522 487 539 506Q557 526 590 556Q624 585 632 594Q641 604 644 611Q648 618 653 642Q659 665 666 678
  Q673 690 686 701Q699 712 719 722Q740 733 752 748Q763 762 768 766Q774 771 779 771Q784 771 790 767Q796 764 810 747
  Q825 730 834 721Q844 712 847 707Q850 701 862 692Q874 682 880 669Q886 656 898 648Q910 639 915 630Q920 621 928 613
  Q935 605 939 598Q942 591 941 586Q941 581 938 576Q935 571 900 535Q865 499 847 477Q829 454 810 420Q790 386 775 356
  Q760 326 753 307Q746 289 742 282Q738 276 728 266Q718 256 705 232Q693 209 681 200Q669 192 645 183Q620 173 591 154
  Q561 136 557 136Q552 136 548 140Q544 145 541 172Q539 198 541 207Q544 216 556 224Q568 231 570 235Q573 238 573 254
  Q573 269 568 281Q564 293 550 309Q535 326 525 330Q516 334 495 336Q473 338 453 336Q433 334 377 334Q321 335 311 339
  Q300 342 291 349Q282 356 260 362Q238 368 234 371Z`;

const lights = [
  ["#9f4233", .66,
    `M234 371Q229 375 225 388Q221 401 223 412Q225 422 237 433Q248 443 264 449Q280 455 307 449Q334 443 339 433
     Q343 424 348 421Q354 417 374 421Q394 425 419 426Q444 428 463 435Q483 442 501 444Q519 445 527 448
     Q535 451 543 464Q550 476 548 479Q546 481 536 486Q526 491 538 505Q549 518 575 542L753 307Q746 289 742 282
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
     Q573 469 568 480Q564 490 573 491Q582 492 599 499L753 307Q746 289 742 282Q738 276 728 266Q718 256 705 232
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
     Q606 445 615 453L753 307Q746 289 742 282Q738 276 728 266Q718 256 705 232Q693 209 681 200Q669 192 645 183
     Q620 173 597 157Q573 141 567 138Q561 136 557 136Z`],
  ["#ed8b55", .68,
    `M553 136Q549 137 546 143Q543 148 542 155Q541 163 553 170Q565 177 574 189Q583 202 582 217Q581 233 578 241
     Q575 248 573 262Q572 275 570 282Q568 288 557 301Q546 315 539 321Q532 327 522 331Q511 334 484 336
     Q456 338 442 351Q429 363 428 368Q428 372 436 374Q444 375 466 372Q488 370 500 370Q513 371 531 378
     Q548 384 577 399Q606 414 637 433L753 307Q746 289 742 282Q738 276 728 266Q718 256 705 232Q693 209 681 200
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

function hand(c: Pen, glass: Path2D) {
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
  c.clip(new Path2D("M-220 26H211V-180H550V500H-220Z"));
  placeHand();
  fill(c, outline, shade);
  c.save();
  c.clip(outline);
  for (const [ink, alpha, path] of lights) {
    soft(c, 5, () => fill(c, path, wash(ink, alpha)));
  }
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

function jar(c: Pen) {
  const glass = new Path2D("M-154 -199L-154 -177C-154 -158 -211 -160 -211 -111L-208 180C-208 215 -189 220 -166 224C-67 242 82 240 172 222Q208 215 208 180L211 -111C211 -155 154 -158 154 -177L154 -199Z");
  fill(c, glass, deep);
  c.save();
  c.clip(glass);
  bloom(c, -103, -111, 123, 121, C.membrane, .76, 9);
  bloom(c, 142, -116, 131, 87, skin, .33, 20);
  bloom(c, 52, 174, 204, 72, jade, .31, 3);
  water(c);
  loose(c);
  bubble(c);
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
  hand(c, glass);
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

function water(c: Pen) {
  const crest = "M-202 -45C-165 -117 -139 -72 -110 -130Q-98 -155 -74 -156C-99 -139 -75 -96 -53 -123C-30 -149 8 -117 24 -109C72 -97 89 -69 118 -87C139 -100 183 -68 210 -96";
  const sea = new Path2D(crest + "L208 212H-208Z");
  fill(c, sea, "#0c4d72");
  c.save();
  c.clip(sea);
  bloom(c, -23, -104, 175, 49, jade, .75, 9);
  bloom(c, -67, -9, 214, 102, deep, .87, 13);
  bloom(c, -131, 141, 78, 111, C.membrane, .62, 5);
  bloom(c, 37, 106, 160, 123, night, .88, 18);
  bloom(c, 99, 143, 154, 103, jade, .38, 11);
  line(c, crest, wash(ice, .6), 18);
  line(c, "M-191 -41C-108 -61 -129 -123 -61 -101C10 -70 12 -128 103 -79Q148 -48 207 -86", ice, 2.6);
  c.restore();
  line(c, crest, ice, 3);
  fill(c, "M-135 -87C-93 -116 -137 -165 -140 -132C-125 -143 -122 -118 -131 -114Q-155 -105 -166 -75Q-128 -125 -135 -87M-76 -115C-59 -117 -62 -151 -51 -150C-42 -151 -44 -142 -50 -141Q-59 -140 -58 -118ZM-18 -130Q-9 -139 4 -120L-23 -129", ice);
  fill(c, "M-127 -101Q-107 -104 -95 -138Q-92 -107 -127 -101M-80 -126Q-71 -107 -48 -129Q-58 -114 -73 -113ZM-148 -99L-136 -95Q-150 -95 -152 -89Z", white);
  line(c, "M-121 -100Q-91 -123 -93 -144M-138 -103Q-120 -117 -131 -128M-89 -154Q-81 -169 -71 -167M-51 -122Q-36 -139 -14 -126", wash(white, .93), 1.7);
  const rand = brushRandom(437);
  for (let i = 0; i < 325; i++) {
    const x = rand() * 385 - 195, y = -108 + .001 * x * x + (rand() - .5) * 108 + (i % 2 ? 0 : rand() * 261);
    const r = .6 + rand() ** 6 * 6.4;
    dot(c, x, y, r, wash(ice, .18));
    dot(c, x - r * .23, y - r * .47, .36 * r, wash(white, .8));
    if (r > 3) line(c, `M${x - r * .31} ${y + r * .88}q${r} ${r * .16} ${r * 1.18} ${-r * .81}`, wash(ice, .82), .85);
  }
}

function loose(c: Pen) {
  const rand = brushRandom(7);
  // Smaller heads drop back into the wash. Leave a gap between the free pairs of tails.
  for (const [x, y, a] of [[-144, -72, -.82], [-37, -120, -1.64], [-148, 124, 1.29], [-160, 78, 1.63], [-146, -20, -1.78]]) {
    faded(c, .36, () => lipid(c, x, y, a, 5.6, 24, .6, y));
  }
  for (const [x, y, a, r] of [
    [-101, -72, -.66, 15], [-122, -19, 1.14, 12], [-73, -37, -3.08, 8],
    [-151, 8, 1.18, 15], [-60, 22, 1.54, 11], [-135, 92, -.53, 16],
    [-69, -13, 2.77, 7], [162, 11, -1.29, 7],
  ]) lipid(c, x, y, a, r, r * 3.6, .72 + rand() * .27, y * .63);
}

// The same twin tails as in the film, free to curl, or almost straight in the wall.
function lipid(c: Pen, x: number, y: number, a: number, r: number, length: number, light: number, seed: number, packed = false) {
  const tails = new Path2D(), bend = r * (packed ? .22 * Math.cos(seed) : .84 * Math.sin(seed));
  c.save();
  c.translate(x, y);
  c.rotate(a);
  for (const side of [-1, 1]) {
    const h = r * side * (packed ? .47 : .52);
    tails.moveTo(0, h);
    tails.bezierCurveTo(length * .6, h - bend, length * .63, h + bend * 1.7, length, h * (packed ? 1 : 1.34));
  }
  line(c, tails, wash("#63311a", .8), .72 * r);
  line(c, tails, mix("#bf6320", "#ffce35", light), .56 * r);
  line(c, tails, wash("#fff7ae", light), .24 * r);
  c.restore();
  dot(c, x, y, r, mix(deep, C.membrane, light));
  dot(c, x, y, .93 * r, mix(C.membrane, jade, light));
  dot(c, x - r * .08, y - r * .17, r * .73, mix("#1599c6", ice, light));
  if (packed && light > .7) {
    const rim = new Path2D();
    rim.arc(x, y, .74 * r, 3.4, 4.94);
    line(c, rim, wash(white, (light - .7) * 2.4), 1.25);
  }
  if (!packed) {
    c.save();
    c.translate(x, y);
    c.scale(r, r);
    fill(c, "M-.81 -.24Q-.51 -1.01 .34 -.74Q-.31 -.68 -.81 -.24", white);
    line(c, "M.14 .84Q.56 .83 .76 .43", wash(ice, .8), .07);
    c.restore();
  }
}

function bubble(c: Pen) {
  c.save();
  c.translate(48, -34);
  c.scale(.74, .74);
  soft(c, 15, () => dot(c, 0, 0, 150, wash(jade, .64)));
  dot(c, 0, 0, 139, deep);
  dot(c, 0, 0, 130, "#83461b");
  // Where the section faces the light, gold wells up between the two rows.
  bloom(c, -76, -67, 46, 33, sun, .7, 11);
  bloom(c, 87, 53, 28, 45, flush, .52, 52);
  dot(c, 0, 0, 91, deep);
  inside(c);
  const rand = brushRandom(281);
  for (const [r, n] of [[133, 53], [88, 36]]) {
    for (let i = 0; i < n; i++) {
      const a = turn * (i + rand() * .1) / n, u = Math.cos(a), v = Math.sin(a);
      const light = .82 - .18 * u - .24 * v + .21 * (rand() - .5);
      const d = r + (rand() - .5) * 2;
      lipid(c, d * u, d * v, r > 110 ? a + Math.PI : a, 8.28, Math.abs(d - 110.5) - 1, clamp(light), i, true);
    }
  }

  c.globalCompositeOperation = "screen";
  soft(c, 6, () => {
    bloom(c, -74, -87, 61, 41, ice, .29, 18);
    bloom(c, -120, -35, 39, 35, jade, .28, 11);
    bloom(c, 95, 59, 48, 39, sun, .48, 45);
  });
  fill(c, "M-135 -45Q-115 -111 -55 -131Q-106 -107 -135 -45M68 124Q117 94 134 47Q118 101 68 124", wash(ice, .9));
  c.restore();
}

/** The water inside the wall, lit from above and by the oil below it. */
function inside(c: Pen) {
  c.save();
  c.beginPath();
  c.arc(0, 0, 89, 0, turn);
  c.clip();
  bloom(c, -46, -51, 86, 75, jade, .86, 13);
  bloom(c, -62, -63, 70, 64, ice, .82, 12);
  bloom(c, -30, 29, 63, 79, C.membrane, .78, 29);
  bloom(c, 17, -2, 67, 56, "#052039", .77, 26);
  bloom(c, 66, 51, 77, 47, jade, .9, 5);
  bloom(c, 56, 69, 49, 29, ice, .93, 19);
  // A hint of the film's uncut surface showing through the water.
  c.save();
  c.translate(-480, -262);
  c.globalAlpha = .13;
  membrane(c, 0, { unit: 4.8, pitch: .12, look: [0, 0, 0], spin: 2, bend: 1, cut: 99, glow: 0 });
  c.restore();
  const rand = brushRandom(36);
  for (let i = 0; i < 126; i++) {
    const x = 168 * rand() - 84, y = 168 * rand() - 84;
    dot(c, x, y, .4 + rand() ** 5 * 2.5, wash(ice, .19 + rand() * .42));
  }
  fill(c, "M35 64Q75 55 74 22Q56 44 42 43L51 47L26 55L48 52ZM-15 -70L7 -73L21 -68L12 -68L27 -63Q5 -69 -15 -70", wash(ice, .63));
  fill(c, "M-78 -2C-80 -45 -27 -87 7 -76L-8 -71Q-52 -61 -78 -2M24 76Q62 62 78 17Q76 61 24 76", wash(white, .85));
  fill(c, "M-62 -10C-56 -36 -33 -56 -14 -51Q-37 -37 -40 -25Q-55 -22 -62 -10M-54 0L-38 -17L-41 -6Z", wash(white, .75));
  line(c, "M-13 76Q36 74 55 44M-71 31Q-58 58 -37 63", wash(ice, .68), 1.6);
  c.restore();
}
