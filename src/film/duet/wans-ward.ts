// Both profiles and their laughing mouths after PxHere 1179849 (CC0).
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, mix, wash } from "../kit";
import { earring, ponytail } from "./dock-art";
import { apricot, ash, claret, cloth, night, ochre, silk } from "./wans-art";

const umber = mix(claret, C.proton, .26), blush = mix(apricot, C.selfish, .34);
const flesh = mix(apricot, silk, .39), light = mix(flesh, C.paper, .54);
const hair = mix(C.ink, claret, .31), grey = mix(ash, C.dead, .59);
const rose = mix(C.selfish, apricot, .42), ivory = mix(C.paper, silk, .24);
const dusk = mix(ash, claret, .36), flax = mix(silk, ash, .33);
const linen = mix(C.paper, C.membrane, .15);

// Dry strokes following the locks, with a few white hairs picked out.
function hairline(c: Pen, d: string, white: boolean) {
  const rng = brushRandom(738);
  for (let i = 0; i < 45; i++) {
    c.save();
    c.translate(53 * rng() - 25, 39 * rng() - 20);
    const pigment = i % 3 ? hair : white ? silk : apricot;
    line(c, d, wash(pigment, .09 + .34 * rng()), 1 + rng() ** 2 * 3);
    c.restore();
  }
}

// A crop 660 × 644, origin (3250, 1010) in the photograph.
function mother(c: Pen) {
  const head = `M154 179Q119 225 126 297Q121 319 130 352L140 364Q123 420 163 460L183 492
    C202 511 188 568 237 560Q251 573 271 579L302 666L552 579Q466 482 475 403L369 166Z`;
  const skin = new Path2D(head);
  cloth(c, head, apricot, mix(blush, umber, .66), 493, 478, 152, 278);
  c.save();
  c.clip(skin);
  fill(c, "M88 80L185 142Q212 210 200 270L220 322Q174 342 184 390Q233 437 232 495Q221 556 191 565L74 334Z", wash(flesh, .61));
  bloom(c, 193, 326, 71, 164, light, .29, 49);
  fill(c, "M239 197Q290 317 346 340C358 403 416 392 461 469L478 376L376 177Z", wash(umber, .15));
  fill(c, "M226 561Q315 625 396 535Q325 618 284 610Z", wash(claret, .41));
  bloom(c, 242, 401, 86, 58, C.selfish, .078, 86);
  bloom(c, 245, 391, 48, 43, C.selfish, .056, 81);
  bloom(c, 161, 252, 40, 46, light, .81, 55);
  bloom(c, 216, 528, 29, 35, light, .62, 83);
  grain(c, skin, .035);
  c.restore();
  // Nose, under-eye folds and the near ear.
  fill(c, "M161 353Q164 392 138 408Q142 435 183 424L199 415Q176 396 161 353", mix(blush, apricot, .47));
  fill(c, "M164 420Q177 409 188 418L197 416Q169 431 164 420", umber);
  fill(c, "M138 409Q139 393 157 401Q154 406 138 409", light);
  line(c, "M149 429L159 431M179 385Q187 392 196 415M221 530Q211 534 198 530", wash(umber, .56), 3);
  line(c, "M292 529Q287 552 252 568M314 582Q339 586 374 559M151 243Q184 227 215 238M161 216Q194 207 210 211", wash(umber, .41), 2);
  const locks = `M139 215Q119 180 137 155Q143 120 208 103Q260 78 303 84C372 42 486 107 523 178
    Q595 284 506 407Q487 441 457 422L390 386L371 264Q347 333 288 283Q240 251 224 209Q195 162 165 184Q145 195 139 215Z`;
  cloth(c, locks, ash, hair, 459, 298, 145, 204);
  fill(c, "M138 204Q169 100 292 91Q204 143 284 266Q236 237 218 191Q171 153 138 204", grey);
  fill(c, "M333 95Q442 145 459 295Q473 178 380 103Z", wash(grey, .65));
  hairline(c, "M152 156Q179 108 290 103Q421 68 447 283", true);
  hairline(c, "M177 156C253 73 211 249 341 261", true);
  hairline(c, "M244 129Q252 259 389 266", true);
  hairline(c, "M396 113Q576 214 473 392", true);
  const ear = "M351 299Q362 236 401 281C437 323 399 398 368 380Q355 362 366 343";
  fill(c, ear, apricot);
  line(c, ear, umber, 3);
  fill(c, "M367 279Q413 295 386 346L371 355Q383 329 362 318L374 310L385 322Q387 297 367 279", mix(umber, blush, .53));
  line(c, "M370 275Q410 296 402 327", silk, 4);
}

function humming(c: Pen, laugh: number, hum: number, blink: number) {
  fill(c, "M149 310Q172 271 217 304Q179 287 158 311M124 330Q125 318 138 330Z", wash(umber, .62));
  const open = (1 - laugh) * (1 - blink);
  const lid = `M174 339Q187 ${325 - open * 16} 217 325Q193 ${326 + open * 25} 174 339`;
  fill(c, lid, ivory);
  c.save();
  c.clip(new Path2D(lid));
  dot(c, 187, 333, 11, hair);
  dot(c, 183, 328, 2, C.paper);
  c.restore();
  fill(c, `M171 340Q184 ${322 - open * 17} 222 324Q188 ${329 - open * 13} 177 342Z`, hair);
  line(c, `M136 359Q145 ${349 - open * 6} 155 356`, hair, 4);
  line(c, "M198 327L227 316M204 331L231 330M179 348Q183 342 197 340M178 360Q185 350 191 350", wash(umber, .66), 2.1);
  line(c, `M214 427Q${247 + 9 * laugh} 461 247 492M203 425L214 431`, wash(umber, .44 + .45 * laugh), 2.6);
  const lip = 461 - 12 * laugh, lower = 473 + 18 * laugh + 10 * hum;
  fill(c, `M162 460Q170 451 179 455Q195 ${lip - 8} 225 ${lip}Q212 ${lower + 6} 184 ${lower + 9}Q179 ${lower + 5} 162 460`, rose);
  fill(c, `M167 465Q190 ${lip + 5} 225 ${lip}Q217 ${lower - 6} 181 ${lower}Z`, claret);
  if (laugh > .01) {
    fill(c, `M171 465Q195 ${lip + 3} 221 ${lip + 3}Q219 ${lip + 17 * laugh} 204 ${lip + 18 * laugh}Q193 ${lip + 27 * laugh} 178 ${466 + 13 * laugh}Z`, ivory);
    line(c, `M185 ${lower + 1}Q201 ${lower - 4} 213 ${lower - 13}`, apricot, 4);
  }
  line(c, `M164 459Q173 453 179 456Q199 ${lip - 7} 224 ${lip - 2}`, wash(umber, .62), 2.5);
}

// The younger face, crop (2000, 1400), wearing the same bob as on the quay.
function daughter(c: Pen, older = false) {
  const head = `M382 130Q436 148 449 194Q467 222 463 238L465 255Q464 268 491 294Q515 315 499 333
    Q503 345 496 355Q502 364 492 375L484 402Q504 408 503 432C504 449 534 483 486 494
    Q426 508 417 549L394 621L169 541L207 240Z`;
  const skin = new Path2D(head);
  cloth(c, head, flesh, mix(blush, umber, .58), 209, 502, 112, 94);
  c.save();
  c.clip(skin);
  fill(c, "M206 385Q297 470 386 469Q453 496 491 480Q435 513 414 582L274 532Z", wash(umber, .39));
  fill(c, "M274 367Q301 160 432 122L410 159Q317 246 323 360Z", wash(claret, .33));
  fill(c, "M443 183L472 216L462 270L504 311L492 316L456 268Q466 249 443 183", wash(light, .76));
  bloom(c, 338, 367, 39, 110, silk, .23, 35);
  bloom(c, 401, 367, 69, 52, C.selfish, .067, 75);
  bloom(c, 397, 368, 39, 24, C.selfish, .062, 32);
  bloom(c, 427, 312, 34, 17, light, .63, 22);
  bloom(c, 431, 246, 48, 33, umber, .11, 53);
  bloom(c, 488, 468, 38, 21, light, .81, 73);
  grain(c, skin, .035);
  c.restore();
  // The bridge turns away just before the nostril.
  fill(c, "M473 314Q491 324 505 321Q493 350 463 345Q474 338 473 314", wash(umber, .33));
  fill(c, "M478 343Q486 328 497 334L492 341Q489 337 478 343", umber);
  line(c, "M460 333L467 348M506 316L501 328M494 446L477 448", wash(umber, .61), 2.5);
  line(c, "M404 133Q444 170 459 214M467 270Q499 302 504 316M501 446Q525 481 489 492", wash(umber, .46), 2);
  const nape = older ? "Q96 397 162 420Q195 432 222 419L255 406" :
    "Q74 466 37 518Q66 542 116 536L99 550Q194 552 264 514Q216 465 255 406";
  const crown = `M411 144Q366 62 217 107C115 120 54 228 69 351${nape}L311 350C317 219 399 173 411 144Z`;
  cloth(c, crown, older ? ash : hair, older ? grey : night, 203, 279, 146, 162);
  fill(c, "M91 256Q184 86 341 111Q187 158 173 212L171 193Q129 235 92 304Z", wash(grey, .53));
  hairline(c, older ? "M371 124C259 169 247 317 97 358" : "M371 124C155 134 236 396 136 515", older);
  hairline(c, older ? "M330 124C195 137 166 288 87 333" : "M330 124C58 147 190 377 72 511", older);
  hairline(c, "M386 146Q280 228 282 367", older);
  line(c, "M86 288Q113 122 269 102M371 120Q407 136 420 159M311 359Q346 183 407 151", apricot, 3.2);
  const ear = "M305 358Q267 327 223 358Q205 384 248 415Q308 449 317 407";
  fill(c, ear, apricot);
  line(c, ear, umber, 3);
  fill(c, "M267 353Q220 368 260 400L296 397Q307 387 284 381L275 367Q272 391 262 395Z", mix(blush, claret, .48));
  line(c, "M246 398Q223 365 262 356M272 405L284 399", flesh, 5);
  if (older) earring(c, 298, 419);
  else dot(c, 298, 419, 6, silk);
}

// The lips part as her cheek lifts. The eye closes a breath after her mother's.
function listening(c: Pen, laugh: number, blink: number) {
  fill(c, "M373 282C406 231 454 216 452 248Q431 239 373 282", hair);
  const close = Math.max(laugh, blink);
  const top = 264 + 9 * close;
  const lid = `M401 290Q424 ${top} 436 ${top + 1}L445 280Q419 ${284 - 15 * close} 401 290Z`;
  c.save();
  c.globalAlpha *= 1 - close;
  fill(c, lid, ivory);
  c.clip(new Path2D(lid));
  dot(c, 432, 276, 11, hair);
  dot(c, 436, 272, 2.8, C.paper);
  c.restore();
  fill(c, `M395 292Q422 ${top - 9} 437 ${top - 1}L445 281Q436 ${top + 3} 431 ${top + 7}Q419 ${top + 9} 395 292`, hair);
  line(c, "M464 258Q471 265 477 255M403 289L396 284M413 281L407 278", hair, 3);
  line(c, "M397 280Q417 256 433 254M405 298L431 286", wash(umber, .55), 2);
  const corner = 457 - 12 * laugh, lip = 396 - laugh, lower = 391 + 19 * laugh;
  fill(c, `M${corner} ${lip + 5}Q461 385 493 369Q504 371 499 382L493 ${lower - 3}Q513 ${lower + 7} 498 ${lower + 17}Q468 ${lower + 15} ${corner} ${lip + 5}Z`, rose);
  fill(c, `M${corner} ${lip + 6}Q460 ${lip} 499 379L497 ${382 + 15 * laugh}Q483 ${lower} 502 ${lower + 4}Q469 ${lower + 7} ${corner} ${lip + 6}`, claret);
  if (laugh > .01) {
    fill(c, `M452 ${lip + 4}Q461 387 496 378Q504 ${385 + 9 * laugh} 492 ${385 + 15 * laugh}Q462 ${392 + 19 * laugh} 452 ${lip + 4}`, ivory);
    line(c, "M450 378Q438 395 452 415", wash(umber, .53 * laugh), 3.1);
  }
  line(c, `M470 ${lower + 9}L487 ${lower + 10}`, wash(light, .66), 2.6);
}

// Return to the same portrait thirty years on, in the two colours.
export function profile(c: Pen, home: boolean, singing: number, t: number) {
  c.save();
  c.translate(home ? 715 : 245, 342 + 2 * Math.sin(t * 1.9));
  c.scale(home ? -.73 : .73, .73);
  c.rotate(.08 + (home ? -.04 : .018) * Math.sin(t * 1.4));
  c.translate(-289, -375);
  c.drawImage(cached("older-wan", () => plate(560, 630, q => daughter(q, true))), 0, 0, 560, 630);
  listening(c, 0, Math.max(0, Math.sin(t * 1.5)) ** 180);
  line(c, "M412 306l-17 10M407 302l-20 5M456 360q-21 12-18 36", wash(umber, .41), 2.8);
  if (singing) {
    const mouth = new Path2D();
    mouth.ellipse(487, 390, 15, 11 * singing, -.24, 0, 2 * Math.PI);
    fill(c, mouth, claret);
  }
  const coat = home ? flax : C.membrane;
  cloth(c, "M52 534Q81 499 225 500L391 550Q503 592 520 829H-58Q-85 653 52 534Z",
    coat, night, 263, 657, 187, 140);
  cloth(c, "M53 485Q212 570 417 519L452 588Q303 664 30 566Z",
    home ? C.selfish : night, home ? claret : C.membrane, 141, 540, 166, 36);
  line(c, "M57 524Q270 614 417 555M45 548Q248 633 426 572", wash(silk, .6), 3);
  c.drawImage(cached("tied-hair", () => plate(225, 428, p => {
    p.translate(186, 12);
    p.scale(-.65, .8);
    p.translate(-340, -257);
    ponytail(p, false);
  })), -90, 323, 225, 428);
  c.restore();
}

function room(c: Pen) {
  const wall = c.createRadialGradient(415, 286, 82, 345, 300, 602);
  wall.addColorStop(0, silk);
  wall.addColorStop(.56, mix(apricot, silk, .62));
  wall.addColorStop(1, mix(ash, C.proton, .34));
  c.fillStyle = wall;
  c.fillRect(0, 0, 960, 540);
  bloom(c, 568, 210, 224, 249, C.paper, .26, 35);
  bloom(c, 60, 470, 234, 269, claret, .46, 40);
  // Night through the narrow end of the curtain.
  fill(c, "M0 0H202L167 334H0Z", night);
  bloom(c, 69, 206, 155, 110, C.membrane, .44, 18);
  line(c, "M74 0V292M0 122H181M0 306H172", C.ink, 11);
  for (const [x, y, r] of [[19, 280, 6], [90, 238, 8], [54, 266, 4], [111, 258, 5]]) {
    dot(c, x, y, r, wash(apricot, .6));
    dot(c, x, y, r * .54, silk);
  }
  cloth(c, "M126-3L286-3Q246 164 216 414L107 334Q132 175 126-3", flax, dusk, 150, 170, 55, 274);
  fill(c, "M198 0L218 0L182 234L167 302M238 0L276 0L239 162", wash(silk, .72));
  // Bedside light, ribbed shade, and a thin cord.
  line(c, "M76 200V353", umber, 8);
  line(c, "M78 200V352", silk, 2);
  cloth(c, "M47 140Q74 130 110 140L144 223Q75 234 10 223Z", silk, ochre, 116, 147, 50, 100);
  line(c, "M17 224Q84 233 140 222", light, 6);
  line(c, "M43 202L57 147M115 216L102 143M70 146L66 218M133 228V268", wash(umber, .62), 1.4);
  dot(c, 133, 268, 3, umber);
  // The drip hangs clear of the pillow, behind the head of the bed.
  line(c, "M950 315V27H896Q884 27 890 37L896 31", dusk, 5);
  line(c, "M948 186V25", ivory, 1.4);
  c.save(); c.translate(65, 0);
  cloth(c, "M799 56L829 31L860 55L855 127L837 132H820L800 127Z", linen, ash, 854, 76, 18, 73);
  fill(c, "M802 80Q837 85 856 79L852 124L805 124Z", wash(C.membrane, .36));
  line(c, "M807 68H815M807 80H818M807 91H815M807 102H818M807 113H815M827 133V151", night, 2.3);
  line(c, "M827 152Q825 186 880 195Q934 201 886 347", ivory, 2);
  c.restore();
  // Hinged backrest and pillow.
  line(c, "M965 183Q919 142 884 194L736 473", ash, 24);
  line(c, "M965 179Q919 138 884 189L736 469", linen, 9);
  const pillow = "M703 122L789 145Q900 153 964 218V456H541L635 263Q699 179 686 118Z";
  cloth(c, pillow, ivory, ash, 858, 325, 175, 144);
  fill(c, "M850 231L935 209Q912 214 878 241L944 235L867 266L856 308L737 316Z", wash(ash, .43));
  line(c, "M693 132Q798 171 875 168M879 248L926 225M862 259L895 255", wash(ash, .54), 1.6);
  grain(c, new Path2D("M0 0H960V540H0Z"), .115);
}

function bedding(c: Pen) {
  const gown = "M472 447Q513 352 605 308Q646 287 715 298L725 325L822 290Q944 310 949 473Z";
  cloth(c, gown, mix(linen, C.membrane, .29), ash, 881, 447, 187, 128);
  fill(c, "M752 343L840 298L827 344L729 383L712 360L678 315L706 311L717 339Z", linen);
  line(c, "M839 311Q766 349 687 399M615 320L680 355M834 358Q897 334 928 369M725 374L689 328", ash, 2);
  line(c, "M756 355L815 327M625 317L665 325M859 346L881 340", ivory, 3);
  const blanket = "M-5 479Q191 392 376 430L656 392Q759 372 841 400L877 399Q928 400 966 445V542H-5Z";
  cloth(c, blanket, linen, ash, 783, 554, 496, 123);
  fill(c, "M561 428Q667 373 826 405L725 413L815 426L662 417L523 468Z", ivory);
  fill(c, "M430 496L683 433L605 468L841 441L740 471L931 514L630 478Z", wash(ash, .31));
  line(c, "M430 457Q525 460 615 411M842 404Q874 440 919 450M717 416Q707 425 667 443M485 504L600 471", wash(ash, .7), 1.6);
  for (let j = 0; j < 10; j++) line(c, `M${650 + j * 5} 437l13 -12`, wash(ash, .55), .8);
  // Raised metal rail near the foot of the bed.
  line(c, "M422 550V528Q422 484 463 485L840 489Q925 490 914 562", ash, 29);
  line(c, "M422 550V525Q422 481 463 482L840 486Q925 487 914 559", flax, 20);
  line(c, "M436 493Q444 477 464 475L848 479", ivory, 4);
}

function shawl(c: Pen) {
  const sleeve = "M-5 552L-5 456Q6 381 93 329L206 342Q277 387 284 504L331 473L399 512L400 569Z";
  cloth(c, sleeve, flax, dusk, 34, 517, 232, 185);
  fill(c, "M137 411L195 438L232 518L212 523L164 458M274 519L332 480L330 501L345 482L310 527Z", wash(dusk, .6));
  line(c, "M277 514L326 478M78 406Q141 381 176 436M111 433Q176 446 188 523", wash(dusk, .66), 2.1);
  line(c, "M178 435L194 468M282 518L327 485M55 402Q112 375 146 402", wash(silk, .65), 3);
  // A long end falls over the coat and the folds follow round the neck.
  cloth(c, "M179 366L243 377Q251 437 212 556H139Q194 445 179 366Z", C.selfish, claret, 185, 421, 70, 55);
  const scarf = "M94 310Q145 305 197 329L234 323Q271 336 263 371L270 389Q236 420 187 396L110 373Q62 360 94 310Z";
  cloth(c, scarf, C.selfish, claret, 110, 363, 128, 34);
  fill(c, "M97 325Q224 370 253 338Q240 369 204 363L246 376Q216 381 112 351Z", wash(C.proton, .68));
  line(c, "M131 352Q248 389 263 364M99 357Q132 382 217 379M213 437Q195 511 179 526", wash(apricot, .67), 2);
  line(c, "M232 406L196 499M145 327Q225 349 245 331M98 342Q127 366 179 366", wash(claret, .73), 3);
  line(c, "M165 498L222 512M159 513L217 527", wash(apricot, .72), 5);
  for (let i = 0; i < 9; i++) {
    line(c, `M${137 + i * 6} ${354 + i * 1.7}l-4 11`, wash(apricot, .32), 1);
    line(c, `M${168 + i * 6} ${512 + i * 1.6}l-3 8`, wash(claret, .47), .85);
  }
}

export function ward(c: Pen, t: number, together: boolean, smile: number, laugh: number, hum: number, shake: number) {
  c.drawImage(cached("room", () => plate(960, 540, room)), 0, 0, 960, 540);
  // Leave a band of wall above the pillows for the words of the song.
  c.save();
  if (together) c.translate(0, 67);
  c.save();
  c.translate(745, 267 + 1.8 * Math.sin(1.8 * t) + shake * 3);
  c.rotate(.45 + smile * .067 + shake * .023);
  c.scale(.435, .435);
  c.translate(-310, -486);
  c.drawImage(cached("mother", () => plate(660, 671, mother)), 0, 0, 660, 671);
  humming(c, smile, hum, .5 + .46 * Math.sin(t * 1.2));
  c.restore();
  c.drawImage(cached("blanket", () => plate(960, 540, bedding)), 0, 0, 960, 540);
  if (!together) {
    c.restore();
    return;
  }
  c.save();
  c.translate(190, 319 + 1.5 * Math.sin(t * 2) + shake * 4);
  c.rotate(.18 + .025 * Math.sin(t * 1.9) + laugh * .14 + shake * .041);
  c.scale(.445, .445);
  c.translate(-302, -480);
  c.drawImage(cached("daughter", () => plate(560, 630, daughter)), 0, 0, 560, 630);
  listening(c, laugh, Math.pow(Math.max(0, Math.cos(1.64 * t)), 145));
  c.restore();
  c.drawImage(cached("shawl", () => plate(960, 540, shawl)), 0, 0, 960, 540);
  c.restore();
}
