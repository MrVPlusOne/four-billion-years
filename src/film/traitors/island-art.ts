// The New Student's Reference Work (1914), "Young on Mother's Back",
// public domain. Coordinates follow the photograph from x = 540.
// Keep the feet anchored to the wood while the mother sniffs the air.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, cached, faded, mix, wash } from "../kit";

const soot = mix(C.ink, C.machine, .18), smoke = mix(C.dead, C.machine, .54);
const ivory = mix(C.paper, C.energy, .09), rose = mix(C.selfish, C.paper, .53);
const umber = mix(C.selfish, C.ink, .68), silver = mix(smoke, ivory, .66);

function coat(c: Pen, outline: string, base: string, seed: number, paint: () => void) {
  const p = new Path2D(outline);
  fill(c, p, base);
  c.save();
  c.clip(p);
  paint();
  grain(c, p, .68);
  c.restore();
  line(c, p, wash(soot, .85), 1.9);
  // Tufts break the contour. The hairs turn downwards around the haunch.
  const rand = brushRandom(seed), scale = c.getTransform().a;
  for (let i = 0; i < 4700; i++) {
    const x = 80 + rand() * 490, y = 15 + rand() * 430;
    if (!c.isPointInPath(p, x * scale, y * scale)) continue;
    const a = Math.min(1.79, .46 + x * .001 + y * .0017) + rand() * .53 - .27;
    const length = 8 + 21 * rand();
    const dx = Math.cos(a) * length, dy = Math.sin(a) * length;
    line(c, `M${x} ${y}q${dx * .6 + 1.8} ${dy * .33} ${dx} ${dy}`,
      wash(rand() > .46 ? ivory : C.ink, .065 + .29 * rand()), .55 + rand() * .91);
  }
}

const body = () => cached("opossum", () => plate(600, 480, c => {
  // The toes on the far foot disappear behind the slope of the wood.
  fill(c, "M198 255Q181 291 164 322Q158 335 193 351L271 302Z", C.ink);
  fill(c, "M309 421Q336 379 399 398Q449 402 453 431L415 448L362 447Q332 425 309 421", soot);
  const skin = mix(rose, smoke, .42);
  for (const d of [
    "M180 323Q174 315 165 319Q150 326 153 337Q156 341 165 335L179 330Z",
    "M198 332Q186 324 177 329Q161 338 164 347Q168 352 178 344L194 341Z",
    "M205 341Q193 340 189 349Q183 359 191 360Q200 356 210 348Z",
    "M328 411Q312 408 299 427L282 450Q278 455 285 455Q299 452 317 433Z",
    "M334 413Q324 416 312 433L294 458Q290 464 301 462Q313 461 333 427Z",
    "M338 420Q350 430 341 449Q338 458 334 456Q328 453 331 441L330 428Z",
    "M432 427Q407 430 393 440Q378 446 380 450Q389 453 409 444L428 442Q420 445 404 452Q398 456 405 458Q425 456 451 438Z",
  ]) {
    fill(c, d, skin); line(c, d, soot, 2.4);
  }
  line(c, "M156 334l-5 6M167 345l-3 7M190 355l-2 6M285 453l-5 3M300 461l-6 4M335 453v6", soot, 2.8);
  line(c, "M161 324l6 4M174 336l6 4M305 447l8 4M296 437l7 4M334 446l7 1M405 440l3 6", wash(umber, .63), 1.4);
  coat(c, "M95 145Q113 63 201 49C286 28 386 59 492 115Q555 145 549 270C551 323 590 360 538 450L465 429Q389 442 339 403L229 324Q161 300 113 226Z", smoke, 549, () => {
    bloom(c, 245, 264, 223, 171, soot, .82, 13);
    bloom(c, 377, 108, 200, 81, ivory, .51, 57);
    bloom(c, 241, 128, 135, 94, C.ink, .55, 15);
    bloom(c, 440, 301, 104, 81, silver, .69, 95);
    bloom(c, 471, 401, 171, 69, C.ink, .73, 14);
    fill(c, "M130 165Q208 224 263 180Q280 278 342 284Q416 295 421 253Q470 340 459 407L504 447H91Z", wash(soot, .51));
    fill(c, "M312 387Q316 282 379 260Q329 314 360 411M475 212Q504 270 494 337Q516 257 475 212", wash(C.ink, .42));
    line(c, "M452 341Q468 411 454 428", silver, 6);
    line(c, "M452 352Q455 398 444 427", soot, 3);
  });
}));

function tailPlate() {
  return cached("bare tail", () => plate(266, 306, c => {
    c.translate(-430, -337);
    const skin = new Path2D("M521 354C555 436 631 428 673 510C720 604 643 659 521 611Q467 588 445 537Q442 528 449 534C510 624 699 646 640 530C607 464 558 475 500 435Z");
    fill(c, skin, mix(rose, C.paper, .19));
    c.save();
    c.clip(skin);
    bloom(c, 546, 426, 130, 94, soot, .88, 55);
    bloom(c, 623, 473, 80, 53, umber, .56, 57);
    line(c, "M447 542C490 615 649 656 677 571Q694 504 606 453", wash(umber, .4), 13);
    for (let i = 0; i < 41; i++) {
      const a = -.78 + 3.64 * i / 40;
      c.save();
      c.translate(561 + 119 * Math.cos(a), 545 + 82 * Math.sin(a));
      c.rotate(a);
      line(c, "M-37 1Q-14 -6 22 6", wash(umber, .5), 1.4);
      line(c, "M-28 3Q-14 -3 22 9", wash(C.paper, .65), 1.1);
      c.restore();
    }
    grain(c, skin, .6);
    c.restore();
    line(c, skin, umber, 2.4);
  }));
}

const head = () => cached("pointed face", () => plate(265, 319, c => {
  fill(c, "M76 133Q12 83 43 78Q77 74 92 101Z", C.ink);
  line(c, "M37 90Q27 76 54 80", ivory, 4);
  const mask = new Path2D("M28 259Q33 239 42 208L42 147Q41 112 72 94Q98 11 149 36L192 56Q180 138 184 179Q163 220 133 222Q94 256 50 276Q24 280 28 259Z");
  fill(c, mask, ivory);
  c.save();
  c.clip(mask);
  bloom(c, 115, 38, 88, 73, soot, .82, 38);
  bloom(c, 192, 160, 42, 115, smoke, .72, 56);
  bloom(c, 102, 263, 73, 39, smoke, .59, 85);
  bloom(c, 63, 157, 17, 58, smoke, .49, 96);
  bloom(c, 78, 219, 41, 64, C.paper, .66, 88);
  fill(c, "M59 172Q74 137 80 67Q96 98 115 64Q78 93 59 172", wash(soot, .58));
  fill(c, "M66 217Q91 166 126 172Q106 201 66 217", wash(soot, .36));
  grain(c, mask, .57);
  c.restore();
  line(c, "M30 253Q47 209 41 150Q41 112 72 94Q84 57 105 42M48 277Q104 254 149 219", soot, 2);
  const rand = brushRandom(879);
  for (let i = 0; i < 500; i++) {
    const x = 66 + rand() * 102, y = 41 + rand() * 143;
    if (y < 163 - x || y > x + 65) continue;
    line(c, `M${x} ${y}l${(x - 93) * .23} ${-9 - 18 * rand()}`, wash(i % 3 ? C.paper : soot, .22), .9);
  }

  // Fold of the near ear, then the narrowing of the muzzle.
  fill(c, "M143 132C164 79 226 68 213 97Q212 111 168 130L151 144Z", soot);
  fill(c, "M159 121Q184 87 208 93Q187 95 173 121Z", wash(rose, .63));
  line(c, "M213 92Q213 109 173 124", ivory, 4);
  line(c, "M64 214Q90 207 103 193M52 228Q70 227 78 219M63 262Q78 264 103 244", wash(umber, .68), 1.6);
  fill(c, "M44 174Q53 183 47 198Q41 189 44 174", C.ink);
  const nose = "M26 257Q31 247 43 248Q62 251 55 268Q48 283 33 275Q22 270 26 257Z";
  fill(c, nose, rose); line(c, nose, umber, 1.7);
  line(c, "M29 258L32 266M49 258Q51 265 45 268", umber, 3);
  line(c, "M34 253L41 252", ivory, 2.6);
  for (let i = 0; i < 143; i++) {
    const x = 125 + 53 * rand(), y = 213 - (x - 127) * .68 - 28 * rand();
    line(c, `M${x} ${y}l${14 + rand() * 22} ${rand() * 15}`, wash(i % 3 ? ivory : soot, .44), .96);
  }
  for (let i = 0; i < 9; i++) {
    const x = 64 + 15 * rand(), y = 230 + rand() * 14;
    dot(c, x, y, 1.2, soot);
    const d = `M${x} ${y}q${44 + 41 * rand()} ${(i - 6) * 9} ${107 + 59 * rand()} ${(i - 4) * 13}`;
    line(c, d, wash(soot, .43), 1.5);
    line(c, d, wash(ivory, .81), .85);
  }
}));

function eye(c: Pen, x: number, y: number, r: number, angle: number, open: number) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  fill(c, oval(0, 0, 1.24 * r, r * open + .7), C.ink);
  if (open > .4) dot(c, r * .25, -r * .39, r * .24, C.card);
  c.restore();
}

// Front-facing rider from the same photograph. Reused for a pouch close-up.
const young = () => cached("joey", () => plate(114, 120, c => {
  const d = new Path2D("M23 55Q14 28 58 23Q94 23 96 54Q93 70 70 88Q60 102 45 90Q21 76 23 55Z");
  fill(c, d, ivory);
  c.save(); c.clip(d);
  bloom(c, 53, 18, 38, 26, smoke, .85, 9);
  bloom(c, 49, 94, 34, 12, rose, .65, 7);
  grain(c, d, .62); c.restore();
  line(c, d, soot, 2);
  const rand = brushRandom(943);
  for (let i = 0; i < 111; i++) {
    const x = 28 + rand() * 61, y = 25 + rand() * 16;
    line(c, `M${x} ${y}l${(x - 58) * .26} ${-10 * rand()}`, wash(i % 2 ? C.paper : soot, .48), .9);
  }
  for (let i = 0; i < 63; i++) {
    const x = 19 + rand() * 16, y = 46 + rand() * 10;
    for (const sign of [1, -1]) {
      line(c, `M${58 + sign * x} ${y}l${-sign * 11} 16`, wash(i % 2 ? C.paper : soot, .13), .74);
    }
  }
  for (const sign of [-1, 1]) {
    c.save();
    c.translate(58, 0); c.scale(sign, 1);
    fill(c, "M19 35C19 14 54 10 50 24Q58 43 38 46Q35 36 19 35Z", soot);
    line(c, "M27 25Q33 16 46 19", rose, 2.5);
    fill(c, "M29 46Q9 49 10 73Q23 66 29 46Z", wash(smoke, .72));
    eye(c, 18, 57, 6.8, -.71, 1);
    for (const j of [-1, 1]) line(c, `M13 76l34 ${j * 7}`, wash(soot, .63), 1.2);
    c.restore();
  }
  line(c, "M51 90Q57 94 65 90", umber, 1.6);
  fill(c, "M50 82Q56 76 65 81Q65 87 58 89Q51 89 50 82Z", mix(rose, C.selfish, .29));
}));

const ruff = () => cached("ruff", () => plate(130, 122, c => {
  const d = new Path2D("M10 63C6 20 30 19 69 12Q116 16 118 69C121 102 75 119 41 103Q8 94 10 63Z");
  fill(c, d, mix(soot, smoke, .29));
  const rand = brushRandom(339);
  c.save(); c.clip(d);
  bloom(c, 37, 36, 78, 27, silver, .55, 15);
  grain(c, d, .78); c.restore();
  for (let i = 0; i < 235; i++) {
    const a = 2 * Math.PI * rand(), u = Math.cos(a), v = Math.sin(a);
    const x = 65 + u * 43, y = 63 + v * 39;
    line(c, `M${x} ${y}q${9 * u} ${3 * v} ${16 * u} ${11 * v + 4}`, wash(i % 2 ? C.ink : C.paper, .28), 1.2);
  }
}));

export function joey(c: Pen, x: number, y: number, scale: number, angle: number, nested = false) {
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(scale, scale);
  if (nested) c.drawImage(ruff(), -65, -62, 130, 122);
  c.drawImage(young(), -58, -55, 114, 120);
  c.restore();
}

const riders = () => cached("riders", () => plate(355, 185, c => {
  c.translate(-156, 0);
  const back = "M208 74Q252 24 341 36Q407 1 435 81L480 96Q464 126 358 109L318 108Q275 138 253 124L240 99Z";
  const p = new Path2D(back);
  fill(c, p, soot);
  c.save(); c.clip(p);
  bloom(c, 314, 47, 131, 29, smoke, .87, 31);
  const rand = brushRandom(443);
  for (let i = 0; i < 640; i++) {
    const x = 227 + rand() * 223, y = 29 + rand() * 95;
    line(c, `M${x} ${y}q19 -10 33 -4`, wash(rand() < .6 ? silver : C.ink, .31), .95);
  }
  c.restore(); line(c, p, soot, 2.4);
  const paw = "M296 92Q334 104 352 100L347 125Q345 132 365 137L355 153Q335 151 325 128L311 113Q292 131 269 131Z";
  fill(c, paw, silver); line(c, paw, soot, 1.7);
  line(c, "M330 106Q323 118 337 131", wash(soot, .55), 6);
  line(c, "M359 140q17 0 19 8M357 146q12 3 14 10M353 151l9 10", rose, 4);
  line(c, "M429 96Q447 79 487 111", mix(rose, silver, .65), 6);
  c.save(); c.translate(308, 94); c.rotate(.23); c.scale(.4, .4);
  c.drawImage(head(), -106, -177, 265, 319);
  eye(c, -4, 6, 11, -.73, 1);
  c.restore();
  joey(c, 242, 59, 1.05, -.22);
}));

/** A width of 700 includes the curled tip. The nose and feet stay on the left. */
export function opossum(c: Pen, x: number, y: number, scale: number, t: number, riding: number, alert = false) {
  c.save();
  c.translate(x, y); c.scale(scale, scale); c.translate(-350, -320);
  c.drawImage(tailPlate(), 430, 337, 266, 306);
  const breath = Math.sin(t * 2.8);
  c.translate(0, 452); c.scale(1, 1 + .006 * breath); c.translate(0, -452);
  c.drawImage(body(), 0, 0, 600, 480);
  faded(c, riding, () => c.drawImage(riders(), 156, 1 + 2 * Math.sin(t * 1.9), 355, 185));
  c.translate(165, 164);
  c.rotate((alert ? .36 : 0) + .045 * Math.sin(t * 1.4) + .017 * Math.sin(t * 4.3));
  c.translate(-165, -164);
  c.drawImage(head(), 0, 0, 265, 319);
  const blink = Math.max(0, 1 - 51 * (1 - Math.cos(t * 1.72)));
  eye(c, 103, 183, 11.2, -.7, 1 - blink);
  c.restore();
}

// White House possum, May 6, 1929, National Photo Company Collection,
// Library of Congress, LCCN 2016843743 (public domain). Its curled pose
// keeps both the paws and the tip of the muzzle visible at a small size.
const curled = () => cached("curled", () => plate(380, 214, c => {
  const tail = "M315 135C363 146 377 178 351 197Q332 213 265 204Q259 201 266 200C364 196 366 170 316 156Z";
  fill(c, tail, mix(rose, ivory, .28));
  line(c, tail, umber, 2.4);
  line(c, "M345 157l-5 5m12 -1l-6 6m12 0l-8 6m10 3l-11 1m12 7l-14 -2m11 10l-15 -6m8 12l-14 -8m2 13l-8 -11", wash(umber, .69), 1.6);
  const p = new Path2D("M27 104Q14 48 63 26Q96 11 139 31Q260 17 343 127L348 148Q329 166 287 166L85 164Q35 163 27 104Z");
  fill(c, p, smoke);
  c.save(); c.clip(p);
  bloom(c, 139, 142, 142, 59, soot, .96, 5);
  bloom(c, 248, 130, 85, 34, C.ink, .83, 18);
  bloom(c, 230, 42, 139, 43, silver, .64, 3);
  fill(c, "M167 38Q203 70 181 129Q218 81 287 128L348 153L278 190H44V122Z", wash(C.ink, .64));
  grain(c, p, .82); c.restore();
  line(c, p, soot, 2.7);
  const rand = brushRandom(309), k = c.getTransform().a;
  for (let i = 0; i < 2060; i++) {
    const x = rand() * 347, y = 19 + 136 * rand();
    if (!c.isPointInPath(p, x * k, y * k)) continue;
    const a = -1.5 + (x - 93) * .0082 + .59 * (rand() - .5), r = 6 + 21 * rand();
    line(c, `M${x} ${y}q${r * Math.cos(a) * .35} ${r * Math.sin(a) * .72} ${r * Math.cos(a)} ${r * Math.sin(a)}`, wash(i % 2 ? C.paper : C.ink, .33), .94);
  }
  const face = new Path2D("M38 86Q43 68 59 60Q81 60 94 36Q123 34 139 74L141 123L132 132Q147 154 116 142L87 128Q38 131 38 86Z");
  fill(c, face, ivory);
  c.save(); c.clip(face);
  bloom(c, 56, 112, 53, 54, smoke, .57, 3);
  bloom(c, 94, 114, 16, 13, soot, .65, 18);
  bloom(c, 121, 85, 8, 11, smoke, .87, 6);
  bloom(c, 102, 63, 31, 23, silver, .37, 22);
  grain(c, face, .71); c.restore();
  for (let i = 0; i < 144; i++) {
    const x = 35 + 74 * rand(), y = 98 - x * .62 + 22 * rand();
    line(c, `M${x} ${y}l${(x - 71) * .18} -18`, wash(i % 2 ? ivory : smoke, .4), .92);
  }
  fill(c, "M39 85Q42 55 56 74L51 90ZM93 46Q98 30 116 45Q111 62 96 52Z", C.ink);
  line(c, "M42 75Q45 67 51 68M99 39Q105 37 113 43", rose, 2);
  eye(c, 87, 104, 7.2, -.41, 1);
  eye(c, 120, 85, 6.1, 1.04, 1);
  line(c, "M108 126Q118 135 134 132M125 126L122 121", umber, 2);
  fill(c, oval(131, 126, 8.6, 5.7, -.45), rose);
  for (let i = 0; i < 6; i++) {
    line(c, `M132 111q26 ${i * 3 - 14} 46 ${i * 5 - 17}M107 119l-38 ${i * 4 + 4}`, wash(C.paper, .72), .84);
  }
  for (const d of [
    "M154 138Q128 145 149 165L157 164Q141 150 154 142Z",
    "M159 136Q160 161 184 164L178 156L184 157L169 144Z",
    "M224 151Q216 141 201 142Q184 148 209 152Q184 153 188 164L208 165Z",
    "M249 131Q243 145 229 151Q217 164 238 169L230 160L243 167L237 156L247 166L246 155Q265 132 249 131Z",
  ]) { fill(c, d, mix(rose, smoke, .36)); line(c, d, soot, 1.7); }
  line(c, "M139 146l10 -2m-9 9 10 -1m-5 8 7 -2m15 -10 11 8m14 8 5 -8m2 8 5 -8", soot, 1.7);
}));

export function curledYoung(c: Pen, x: number, bottom: number, width: number) {
  c.drawImage(curled(), x, bottom - width * 214 / 380, width, width * 214 / 380);
}
