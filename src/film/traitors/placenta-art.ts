// Child and folds of the amnion after Ernst Haeckel, Anthropogenie (1877),
// public domain. Same plate and coordinates as the film's cover.
// https://commons.wikimedia.org/wiki/File:Ernst_Heinrich_Philipp_August_Haeckel_-_Anthropogenie,_baby.png
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, camera, drawn, ease, faded, ground, mix, say, wash } from "../kit";
import { oval } from "../cells-art";

const rose = mix(C.selfish, C.proton, .25), brown = mix(C.selfish, C.ink, .59);
const umber = mix(brown, C.ink, .4), honey = mix(C.energy, C.proton, .51);
const silk = mix(C.paper, C.energy, .14), peach = mix(C.paper, rose, .38);

// Shadow along the back, light on the forehead and cheek. The nearer fold
// crosses the shoulder and gathers under the knee, hiding the foreshortened foot.
function child(c: Pen) {
  const far = new Path2D(`M239 469L359 381Q362 355 355 341Q350 338 353 330Q346 326 349 318
    Q342 315 343 306Q335 303 338 295Q345 287 355 291Q369 291 376 307Q392 328 389 345Q388 365 380 374Q379 405 368 418L347 463Z`);
  fill(c, far, mix(rose, brown, .45));
  c.save();
  c.clip(far);
  for (const [x, y] of [[339, 295], [344, 306], [349, 318], [354, 330]]) {
    bloom(c, x + 9, y + 3, 12, 7, peach, .69, x);
    line(c, `M${x} ${y + 10}q12 -9 26 -4`, wash(brown, .77), 1.6);
  }
  bloom(c, 376, 351, 12, 28, peach, .66, 8);
  line(c, "M383 345Q373 339 367 345M378 350Q371 346 365 349", wash(brown, .53), 1.25);
  line(c, "M341 297l6-2M347 308l5-2M353 321l4-2M358 332l5-1", silk, 2.6);
  grain(c, far, .25);
  c.restore();
  line(c, far, brown, 1.9);
  const knee = new Path2D("M267 591Q257 452 326 437C360 438 385 460 371 501Z");
  fill(c, knee, rose);
  c.save();
  c.clip(knee);
  bloom(c, 347, 485, 64, 33, peach, .88, 3);
  bloom(c, 300, 540, 59, 54, brown, .58, 6);
  grain(c, knee, .2);
  c.restore();
  line(c, knee, brown, 2);

  const scalp = "M95 256C104 149 164 88 232 85C311 80 362 146 362 208Q365 253 343 291";
  const face = "Q337 309 321 323Q328 343 321 344L314 346Q312 349 314 353Q314 357 311 360Q312 366 305 367C302 368 303 381 288 383Q265 385 249 375";
  const spine = "C169 735 90 659 91 482C88 390 96 336 95 256";
  const belly = "Q238 370 243 379C258 397 289 399 284 432Q264 520 274 550Q277 560 286 553";
  const shin = "Q328 509 356 499C396 484 412 516 408 590Q405 661 389 688C378 718 320 728 264 730";
  const body = new Path2D(scalp + face + belly + shin + spine + "Z");
  fill(c, body, peach);
  c.save();
  c.clip(body);
  bloom(c, 156, 460, 184, 415, rose, .67, 44);
  bloom(c, 91, 453, 94, 374, brown, .52, 91);
  bloom(c, 218, 683, 127, 85, brown, .51, 9);
  bloom(c, 271, 473, 86, 153, brown, .54, 25);
  bloom(c, 243, 419, 66, 48, honey, .54, 75);
  fill(c, "M210 337Q235 380 287 383L291 418Q246 403 210 337", wash(brown, .57));
  line(c, "M214 340Q240 383 288 382", wash(umber, .54), 2.1);
  bloom(c, 345, 553, 90, 69, silk, .71, 6);
  bloom(c, 387, 672, 86, 70, rose, .57, 28);
  bloom(c, 282, 168, 148, 171, honey, .24, 7);
  bloom(c, 304, 214, 132, 109, silk, .81, 13);
  bloom(c, 266, 193, 123, 46, silk, .44, 98);
  bloom(c, 286, 346, 81, 49, honey, .26, 84);
  bloom(c, 273, 354, 56, 28, peach, .74, 77);
  bloom(c, 295, 373, 17, 10, silk, .74, 21);
  bloom(c, 227, 340, 48, 51, rose, .37, 42);
  bloom(c, 271, 314, 48, 25, peach, .73, 2);
  bloom(c, 276, 328, 25, 19, rose, .21, 67);
  bloom(c, 270, 286, 32, 11, brown, .19, 71);
  bloom(c, 326, 307, 21, 21, brown, .22, 81);
  bloom(c, 309, 332, 12, 13, silk, .81, 74);
  fill(c, "M241 291Q268 303 291 298Q278 311 251 301M320 307Q333 312 340 301Q335 317 320 307", wash(brown, .37));
  fill(c, "M251 291Q262 303 291 298Q264 310 251 291M320 307Q330 313 340 301Q332 316 320 307", umber);
  line(c, "M255 285Q265 279 283 284M321 302Q329 292 339 297", wash(brown, .4), 1.6);
  fill(c, "M289 309Q302 320 295 337Q307 331 289 309M294 344Q300 339 309 345Q300 342 294 344", wash(brown, .68));
  fill(c, "M267 360Q283 364 296 362Q302 364 309 362Q294 371 267 360", brown);
  line(c, "M273 359Q283 363 294 361", wash(rose, .73), 3.5);
  line(c, "M286 370Q293 371 300 369M262 292Q275 297 286 294", silk, 2.3);
  line(c, "M173 293C147 250 169 239 184 258Q168 254 171 276", wash(brown, .65), 3);
  for (let i = 0; i < 12; i++) {
    const x = 97 + 4.2 * i;
    line(c, `M${x} ${505 + i * 10}q12 173 172 ${216 - i * 13}`, wash(umber, .39), 1);
    line(c, `M${x - 5} ${227 - 6 * i}q41 -136 140 -146`, wash(umber, .23), 1);
  }
  grain(c, body, .19);
  line(c, "M286 553" + shin, wash(silk, .84), 7);
  line(c, scalp + face, wash(silk, .8), 7);
  c.restore();
  line(c, body, umber, 2.25);

  const hand = new Path2D(`M107 354Q150 298 177 383L201 441Q204 455 218 452Q253 451 291 402Q305 377 331 374
    Q357 369 375 374Q393 380 391 388Q389 393 379 392Q386 398 378 405Q380 416 373 420
    Q374 431 363 434Q355 437 331 441Q318 444 310 452C276 480 250 526 184 527Q113 522 106 449`);
  c.save();
  c.clip(hand);
  fill(c, hand, peach);
  bloom(c, 136, 420, 92, 133, brown, .62, 61);
  bloom(c, 190, 530, 107, 44, rose, .47, 25);
  bloom(c, 303, 415, 95, 33, silk, .81, 29);
  bloom(c, 240, 459, 55, 21, silk, .63, 60);
  bloom(c, 337, 435, 35, 12, rose, .29, 65);
  bloom(c, 348, 387, 25, 10, peach, .34, 23);
  line(c, "M327 392Q339 386 347 389M323 407Q338 403 342 405M364 391Q373 393 378 394M360 406L374 406M348 421L369 419", wash(brown, .28), 3.6);
  fill(c, "M344 391Q359 385 380 393Q362 389 344 391M344 407Q362 407 379 403Q370 408 344 407M340 422L374 418Q371 421 340 422", brown);
  line(c, "M364 383Q371 378 381 383M363 398L375 398M354 413L370 411M352 427L364 426", silk, 2.8);
  grain(c, hand, .24);
  c.restore();
  line(c, hand, wash(brown, .75), 1.85);

  line(c, "M365 385q5-4 13-1M365 399q3-2 10-1M362 413l8-2", wash(rose, .21), 1.3);

  const veil = new Path2D(`M277 139Q186 257 211 350Q205 492 392 694Q319 724 253 679
    C217 614 154 536 153 366C156 279 234 156 277 139Z`);
  fill(c, veil, wash(silk, .22));
  c.save();
  c.clip(veil);
  bloom(c, 199, 321, 52, 148, silk, .28, 53);
  for (let i = 0; i < 17; i++) {
    const d = i * 4;
    line(c, `M277 140Q${134 + d} 330 ${150 + d} 368Q${164 + d} ${685 - d} 397 696`, wash(silk, i % 4 ? .28 : .73), i % 4 ? 1 : 3);
  }
  c.restore();
  line(c, veil, wash(silk, .57), 2);
}

// A chorionic vessel tapers as it branches across the placental disc.
function vessel(c: Pen, x: number, y: number, dx: number, dy: number, r: number) {
  const d = `M${x} ${y}q${dx * .75 - dy * .12} ${dy * .46} ${dx} ${dy}`;
  line(c, d, wash(umber, .63), r + .87);
  line(c, d, mix(peach, rose, .27), r);
  line(c, d, wash(silk, .66), r * .47);
  if (r < 1.2) return;
  vessel(c, x + dx, y + dy, dx * .27 - dy * .22, dy * .71, r * .64);
  vessel(c, x + dx, y + dy, dx * .5 + dy * .29, dy * .67, r * .5);
}

const cord = "M388 327C497 355 445 220 505 230C564 239 480 386 553 360C589 346 560 296 609 274";

// Two twists seen through the translucent cord.
function umbilical(c: Pen) {
  const center = document.createElementNS("http://www.w3.org/2000/svg", "path");
  center.setAttribute("d", cord);
  const coil = new Path2D(), edge = new Path2D(), inner = new Path2D();
  const length = center.getTotalLength();
  for (let s = 0; s < length; s++) {
    const p = center.getPointAtLength(s), q = center.getPointAtLength(s + 1);
    const a = Math.atan2(q.y - p.y, q.x - p.x), nx = Math.sin(a), ny = -Math.cos(a);
    const turn = 4.4 * Math.sin(s * .17), lift = 4.3 + Math.sin(.29 * s);
    coil.lineTo(p.x + nx * turn, p.y + ny * turn);
    inner.lineTo(p.x - nx * turn, p.y - ny * turn);
    edge.lineTo(p.x + nx * lift, p.y + ny * lift);
  }
  line(c, cord, brown, 19);
  line(c, cord, peach, 16);
  line(c, inner, wash(brown, .56), 4.8);
  line(c, coil, wash(rose, .89), 6.1);
  line(c, cord, wash(peach, .29), 13);
  line(c, edge, wash(silk, .71), 2.2);
}
const bed = new Path2D("M541 62C596 98 583 166 603 218C630 306 553 411 522 473C735 439 776 153 541 62Z");

function womb(c: Pen) {
  c.drawImage(ground(), 0, 0, 960, 540);
  const rand = brushRandom(6282);
  const sac = new Path2D("M131 249C155 7 351-37 525 55C725 144 690 404 503 484C315 571 98 465 131 249Z");
  for (let i = 0; i < 39; i++) {
    line(c, sac, wash(rose, .028), 324 - 8 * i);
    if (i > 9) continue;
    bloom(c, 400 + 360 * Math.cos(i), 265 + 285 * Math.sin(i), 152, 129, rose, .09, 681 + i);
  }
  for (let i = 0; i < 33; i++) {
    const d = rand() * 89;
    line(c, `M${507 + d} -28 Q${968 + d} 236 ${449 + d} 571`, wash(brown, .03 + rand() * .09), .5 + rand());
  }
  for (let i = 0; i < 42; i++) {
    const d = rand() * 167;
    line(c, `M${90 - d} 540C${-13 - d} 351 ${85 - d} 45 ${294 - d} -12`, wash(brown, rand() * .21), .5 + rand());
  }
  fill(c, sac, mix(rose, honey, .52));
  c.save();
  c.clip(sac);
  bloom(c, 368, 217, 249, 242, silk, .6, 38);
  bloom(c, 352, 482, 247, 113, rose, .36, 50);
  bloom(c, 591, 257, 85, 221, rose, .54, 71);
  bloom(c, 139, 235, 109, 285, brown, .38, 523);
  grain(c, sac, .24);
  for (let i = 0; i < 95; i++) {
    const a = rand() * 6.28, d = rand() * 58;
    line(c, oval(381, 270, 255 - d, 249 - .7 * d, a), wash(silk, .033), .8 + rand() ** 4 * 6);
  }
  c.restore();
  line(c, sac, umber, 2.2);
  line(c, sac, wash(silk, .68), 1);
  fill(c, bed, mix(rose, brown, .26));
  c.save();
  c.clip(bed);
  for (let i = 0; i < 95; i++) {
    const x = 524 + rand() * 201, y = 64 + 409 * rand();
    bloom(c, x, y, 10 + 22 * rand(), 16 + 29 * rand(), [brown, honey, peach][i % 3], .31, 311 + i);
    line(c, oval(x, y, 14, 23, y), wash(brown, .19), .76);
  }
  grain(c, bed, .37);
  for (const d of [-1, 1]) {
    vessel(c, 609, 274, 5, d * 76, 5.4);
    vessel(c, 609, 274, 24, d * 57, 4.5);
    vessel(c, 609, 274, 33, d * 19, 3);
  }
  c.restore();
  line(c, bed, brown, 2.3);
  umbilical(c);

  c.translate(344, 255);
  c.rotate(.31);
  c.scale(.693, .693);
  c.translate(-245, -407);
  child(c);
}


export function inWomb(c: Pen, t: number, zoom: number, name: number) {
  camera(c, 468 + 143 * zoom, 270, 1.05 + .57 * zoom + .009 * Math.sin(t * .85), () => {
    c.drawImage(cached("womb", () => plate(960, 540, womb)), 0, 0, 960, 540);
    c.save();
    c.clip(new Path2D("M450 160H648V400H450Z"));
    c.setLineDash([14, 301]);
    c.lineDashOffset = -t * 72;
    line(c, cord, wash(silk, .57), 3.2);
    c.restore();
    faded(c, name, () => {
      const d = "M654 202Q719 155 745 153";
      drawn(c, d, 110, name, brown, 1.8);
      dot(c, 654, 202, 4.2, silk);
      say(c, tr("胎盘", "Placenta"), 750, 153, { align: "left", weight: 640, size: 24, alpha: ease(name, .22, .78) });
    });
  });
}
