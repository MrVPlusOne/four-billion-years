// Profile and shadow shapes after the grazing zebra, PxHere 537509 (CC0).
// The flank is the course's reacting sheet. The finer markings on the
// extremities are painted separately, as are the bristles of the mane.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { Field } from "../../sims/turing-model";
import { C, H, W, cached, clamp, ease, faded, ground, lerp, mix, simulation, wash } from "../kit";

const black = mix(C.ink, C.machine, .09), dun = mix(C.energy, C.ink, .34);
const hide = new Path2D("M48 163Q47 137 61 116C73 98 104 85 133 87Q209 88 251 88C288 89 319 72 357 99L386 117Q428 128 481 162L521 193L515 232L483 259Q475 244 441 232L395 220Q380 233 362 235Q322 235 281 242C226 261 166 248 145 215Q136 221 122 221L79 204Q57 187 48 163Z");
const head = new Path2D("M513 199Q530 205 536 218Q547 240 551 257C554 272 570 286 571 301Q575 316 565 330Q559 340 538 333Q531 330 528 318Q521 308 505 300Q476 281 479 256L474 247Z");
const hind = new Path2D("M50 167C58 191 83 214 91 241C101 271 87 293 91 317Q101 337 112 359L130 390L144 396L154 406L166 395Q153 386 148 373L129 341Q123 326 127 299C133 262 140 239 144 216Q141 188 114 186Z");
const fore = new Path2D("M294 232Q303 196 333 193C366 194 347 226 336 246Q327 265 323 287C321 307 307 330 309 346L307 367Q311 383 305 394L292 398Q293 387 284 377C282 366 292 344 290 323C289 306 296 258 294 232Z");
const far = new Path2D("M80 223Q103 250 68 280C59 288 64 303 69 320L77 374Q77 388 90 393L102 403L116 391Q101 380 99 364L90 315L106 248L122 213Z M326 231Q332 254 348 295L355 311Q363 325 368 365Q369 372 380 377L384 389L400 381L387 357Q381 337 376 309Q380 293 367 274L367 224Z");

function prairie() {
  return cached("grassland", () => plate(W, H, c => {
    c.drawImage(ground(), 0, 0, W, H);
    const r = brushRandom(905);
    for (let i = 0; i < 12; i++) bloom(c, r() * W, 283 + r() * 100, 226, 47, C.machine, .052, i + 1);
    for (let i = 0; i < 32; i++) bloom(c, W * r(), 403 + 141 * r(), 190, 68, i % 4 ? C.energy : dun, .077, i + 7);
    // Low, distant scrub behind the pale backs of the grasses.
    for (let i = 0; i < 160; i++) {
      const x = r() * W, y = 367 - 18 * Math.cos(.008 * x) + r() * 12;
      bloom(c, x, y, 8 + 50 * r(), 3 + 12 * r(), C.ok, .054, i + 21);
    }
    // A broken edge against the sky, well behind the muzzle.
    const wood = mix(C.ink, C.dead, .24);
    for (const [x, y, scale] of [[-5, 361, .94], [918, 349, 1.3], [863, 354, .4]]) {
      c.save(); c.translate(x, y); c.scale(scale, scale);
      fill(c, "M-3 0Q2 -17 -4 -29L-29 -47L-9 -36L-17 -51L-1 -32L7 -53L3 -29L33 -49Q6 -25 5 -22L2 -17L3 0Z", wash(wood, .37));
      for (let i = 0; i < 47; i++) {
        const u = r() * 78 - 38;
        bloom(c, u, -55 + r() * 8 + .004 * u * u, r() * 9 + 2, r() * 6 + 1, i % 2 ? wood : C.ok, .12, i + 5);
      }
      c.restore();
    }
    for (let i = 0; i < 1800; i++) {
      const x = W * r(), y = 391 + r() * 158;
      const h = (y - 360) * (.023 + r() * .085) * (Math.abs(x - 480) > 352 ? 2.8 : 1);
      line(c, `M${x} ${y}q-1 ${-h / 2} ${h * (r() - .33)} ${-h}`, wash(i % 3 ? dun : C.paper, r() * .5), .4 + r());
    }
    const p = new Path2D();
    p.rect(0, 0, W, H);
    grain(c, p, .16);
  }));
}

// Simulate on an unrolled strip, with the random fluctuations partly
// correlated down the hair tracts. No stripe positions are prescribed.
const run = simulation(0, 1, 66, random => {
  const f = new Field(176, 16);
  const noise = () => 2 * random() - 1;
  const tuft = Array.from({ length: f.width }, noise);
  f.start(i => .42 * tuft[i % f.width] + .58 * noise());
  return f;
}, f => f.advance(16));

function bands(coat: number) {
  // The first 1150 steps are still below the visible pigment threshold.
  const tick = lerp(1150, 2820, coat);
  return coat === 0 || coat === 1
    ? cached("coat" + coat, () => pigment(document.createElement("canvas"), tick))
    : pigment(cached("flank", () => document.createElement("canvas")), tick);
}

function pigment(canvas: HTMLCanvasElement, tick: number) {
  const { u, width, height } = run(tick).s;
  if (canvas.width !== 1500) {
    canvas.width = 1500;
    canvas.height = 540;
  }
  const q = canvas.getContext("2d")!, image = q.createImageData(canvas.width, canvas.height);
  const ink = C.ink.slice(1).match(/../g)!.map(s => parseInt(s, 16));
  let n = 0;
  // Bend the sampling coordinates over the hip, along the shoulder
  // and up the neck. Interpolate before converting concentration to ink.
  for (let j = 0; j < canvas.height; j++) {
    const y = 80 + j / 3, dy = y - 154;
    const v = (y - 80) * (height - 1) / 180, k = Math.floor(v) * width;
    for (let i = 0; i < canvas.width; i++) {
      const x = 40 + i / 3;
      const bend = -1.36 * clamp((234 - x) / 147) + .54 * clamp((x - 217) / 102) - .5 * clamp((x - 332) / 70) + .46 * clamp((x - 409) / 78);
      const s = (x + bend * dy + 9 * Math.sin(.037 * dy + x * .013) + 80) / 2.19;
      const a = Math.floor(s) % width, b = (a + 1) % width;
      const z = lerp(lerp(u[k + a], u[k + b], s % 1), lerp(u[k + width + a], u[k + width + b], s % 1), v % 1);
      image.data[n++] = ink[0]; image.data[n++] = ink[1]; image.data[n++] = ink[2];
      image.data[n++] = 248 * clamp((z - 1.04) * 10);
    }
  }
  q.putImageData(image, 0, 0);
  return canvas;
}

function legs(c: Pen, shape: Path2D, stripes: string, shade: number, marked: boolean) {
  c.save();
  c.clip(shape);
  fill(c, shape, mix(C.paper, C.ink, shade));
  if (marked) line(c, stripes, black, 4.3);
  bloom(c, 190, 366, 248, 32, C.energy, .16, 21);
  bloom(c, 193, 209, 214, 19, C.ink, .14, 31);
  line(c, shape, wash(C.machine, .26), 4);
  grain(c, shape, .53);
  c.restore();
  line(c, shape, C.inkSoft, .64);
}

function undercoat(c: Pen, marked: boolean) {
  legs(c, far, "M61 263Q75 270 99 272M62 273Q80 284 98 278M55 282Q72 292 96 289M56 305Q77 293 95 300M61 313Q74 321 98 308M67 326L94 321M65 335Q79 344 98 333M69 348L100 350M76 362L105 358M70 379L102 367M78 388L108 376M326 248Q359 259 372 247M352 278Q358 277 371 288M343 287Q364 283 376 300M340 297Q367 290 385 313M348 308Q368 302 384 321M347 315Q373 315 384 332M363 364L389 348M364 370L398 354M370 375L396 360", .33, marked);
  fill(c, "M344 266Q350 260 354 275Q352 287 346 277Z", C.ink);
  fill(c, "M369 105Q444 114 528 183L539 206L441 179L384 132Z", C.inkSoft);
  const r = brushRandom(79);
  for (let i = 0; i < 360; i++) {
    const k = r(), x = 361 + 166 * k, y = 114 + 60 * k + 35 * k * k;
    const h = 15 + r() * 8;
    line(c, `M${x} ${y}q${3 + 7 * k} -14 ${9 + r() * 9} ${-h + k * 6}`, !marked || Math.sin(k * 54) > -.52 ? black : C.dead, .8 + r());
  }
  fill(c, hide, C.paper);
  c.save(); c.clip(hide);
  bloom(c, 277, 243, 308, 47, C.machine, .54, 5);
  bloom(c, 126, 193, 107, 33, dun, .21, 8);
  bloom(c, 376, 105, 170, 29, C.energy, .1, 2);
  c.restore();
}

function markings(c: Pen, marked: boolean) {
  c.save(); c.clip(hide);
  bloom(c, 170, 112, 196, 21, C.paper, .1, 3);
  bloom(c, 233, 260, 184, 51, C.ink, .28, 4);
  bloom(c, 419, 213, 141, 29, C.ink, .2, 24);
  const random = brushRandom(381);
  for (let i = 0; i < 6200; i++) {
    const x = 40 + random() * 480, y = 80 + random() * 174;
    line(c, `M${x} ${y}l${random() - 1.8} ${random() * 3 + .4}`, wash(i % 3 ? C.ink : C.paper, random() * .21), .34);
  }
  grain(c, hide, .41);
  c.restore();
  line(c, hide, C.ink, 1.2);
  legs(c, hind, "M51 176C78 191 117 178 147 208M57 185C83 200 119 191 147 221M67 198Q111 202 149 230M66 205Q104 214 148 239M84 220Q110 215 151 248M84 232Q116 224 148 251M76 243L135 254M78 259L143 263M76 280L147 268M82 293L136 283M81 302L142 293M87 314L108 302L131 310M93 332Q103 298 132 321M96 347Q108 308 136 338M107 362Q112 325 142 356M110 366L139 352M117 373L153 357M115 382L151 369M125 389L161 375", .02, marked);
  legs(c, fore, "M289 213Q324 174 356 212M290 222Q326 188 358 229M285 228Q310 204 350 234M285 234Q312 215 341 244M281 237C312 232 322 259 341 247M278 240C304 241 311 263 339 255M278 247Q312 269 336 266M284 259Q315 282 332 271M288 275Q312 290 328 282M287 286Q312 297 332 289M285 291L328 301M287 298Q301 313 326 307M284 307L325 320M283 315L315 325M280 327L312 335M283 340L313 347M281 351L314 355M281 360L312 361M281 369L311 366M281 378L315 373M282 384L312 380", .03, marked);
  for (const [x, y] of [[98, 392], [145, 392], [289, 391], [378, 382]]) {
    c.save(); c.translate(x, y);
    fill(c, "M0 10Q4 -1 19 -5Q27 -4 30 18Q14 21 0 17Z", C.inkSoft);
    fill(c, "M5 12Q13 2 22 1L29 18H9Z", C.muted);
    line(c, "M9 10Q15 3 24 2M11 15L13 10M19 16L18 8M25 15L24 7", wash(C.dead, .78), .9);
    line(c, "M0 16Q15 20 30 17", C.ink, 2);
    c.restore();
  }
  c.save(); c.clip(head);
  fill(c, head, C.paper);
  if (marked) fill(c, "M515 202Q511 231 467 260L470 249Q500 234 510 200Z M521 213C513 254 499 247 475 278L477 263Q511 243 521 213 M526 213Q523 254 489 282L494 298Q495 279 516 265Q524 258 545 266Q527 254 521 257Z M528 215L526 252Q544 260 555 257Q547 249 534 249Z M495 304Q517 253 557 279Q520 266 502 309Z M509 310Q526 268 563 292Q527 278 515 315Z M517 318Q532 279 567 301Q528 288 523 320Z M525 324Q536 295 559 307Q538 305 531 325Z M532 314Q552 303 562 292Q580 304 575 339L537 341Z", black);
  else fill(c, "M532 314Q552 303 562 292Q580 304 575 339L537 341Z", black);
  if (marked) line(c, "M530 210Q540 237 547 238M533 210L553 261L568 291M535 246Q547 242 547 251M537 247Q546 247 561 291M537 307Q550 300 559 308", C.ink, 2.8);
  bloom(c, 519, 313, 75, 45, C.ink, .31, 11);
  bloom(c, 548, 329, 17, 17, C.dead, .52, 5);
  grain(c, head, .75);
  c.restore();
  line(c, "M534 216Q548 236 552 259C556 278 579 293 570 319Q564 341 538 333Q531 330 528 318C511 297 484 297 479 260", C.ink, 1.3);
  line(c, "M473 246Q478 251 479 262M523 197Q533 208 537 220", C.ink, 1.08);
  line(c, "M531 218Q531 227 534 236M535 217Q538 228 542 235M543 253Q551 264 564 291", C.ink, 1.22);
  line(c, "M530 217L532 228M537 221L544 236M541 248L546 255", C.paper, .97);
  fill(c, "M535 320Q547 330 553 318Q557 328 564 316L562 329Q548 340 535 330Z", wash(C.ink, .45));
  line(c, "M565 300Q569 310 564 311Q561 306 565 300M570 318Q564 321 558 318", C.dead, 1.6);
  for (let i = 0; i < 32; i++) {
    const x = 527 + random() * 19;
    line(c, `M${x} ${310 + random() * 17}l${random() * 3 - 6} 6`, wash(C.dead, .69), .36);
  }
  const ear = "M517 216Q491 200 505 180C518 177 526 192 526 209L523 216Z";
  fill(c, ear, C.dead); line(c, ear, black, 2);
  fill(c, "M517 211Q496 198 509 184Q524 190 517 201L511 204Z", C.inkSoft);
  line(c, "M505 193Q512 188 518 192M506 196Q510 190 515 193M510 201L517 196M511 203L515 199", C.ink, 1);
  line(c, "M508 182Q529 194 522 207", C.paper, 1.25);
}

// Keep the muzzle low among the stems, as in the photograph.
function forage(c: Pen, t: number) {
  const r = brushRandom(776);
  for (let i = 0; i < 223; i++) {
    const x = 484 + r() * 162, y = 386 + r() * 24 - 8 * Math.sin(x / 57);
    const h = (20 + r() * 66) * (1 - Math.abs(550 - x) / 180);
    const dx = 4 * Math.sin(t * 1.7 + x / 36) + r() * 23 - 5;
    line(c, `M${x} ${y}q2 ${-.61 * h} ${dx} ${-h}`, wash(i % 4 ? dun : C.ok, .3 + .54 * r()), .37 + r());
    if (i % 3 === 0) line(c, `M${x + dx} ${y - h}l${.28 * dx} -6`, C.energy, 1.35);
  }
}

export function zebra(c: Pen, t: number, zoom: number, coat: number, range: number, local: number) {
  c.drawImage(prairie(), 0, 0, W, H);
  c.save();
  c.translate(477, 262);
  c.scale(zoom * (.9 + .1 * coat), zoom * (.96 + .04 * coat));
  const close = clamp((zoom - 1.34) / 1.7);
  c.translate(-lerp(304, 239, close), -lerp(246, 169, close));
  bloom(c, 258, 403, 275, 10, C.ink, .16, 32);
  c.save(); c.translate(49, 153);
  c.rotate(.13 + .1 * Math.sin(1.8 * t));
  const r = brushRandom(372);
  for (let j = 0; j < 56; j++)
    line(c, `M${r() * 4} 0Q-4 27 ${r() * 11 - 8} ${67 + r() * 46}`, j % 7 ? black : C.dead, .43 + .29 * r());
  c.restore();
  const stripes = ease(coat, .24, .54);
  const layer = (name: string, draw: (q: Pen, marked: boolean) => void) => {
    const paint = (marked: boolean) => c.drawImage(cached(name + marked,
      () => plate(600, 422, q => draw(q, marked))), 0, 0, 600, 422);
    if (stripes < 1) paint(false);
    faded(c, stripes, () => paint(true));
  };
  layer("undercoat", undercoat);
  c.save(); c.clip(hide);
  faded(c, stripes, () => c.drawImage(bands(coat), 40, 80, 500, 180));
  c.restore();
  layer("markings", markings);
  const blink = ease(Math.cos(2.3 * t), .97, .03);
  line(c, "M530 239Q540 238 548 239M532 246Q540 253 548 245", C.inkSoft, .96);
  fill(c, `M530 241Q540 238 548 240Q543 ${256 - 14 * blink} 530 241Z`, C.ink);
  dot(c, 542, 242, 1.13 * (1 - blink), C.paper);
  forage(c, t);
  faded(c, local, () => {
    const r = brushRandom(207);
    const zone = new Path2D();
    zone.arc(239, 169, 23 + range * 4, 0, 2 * Math.PI);
    fill(c, zone, wash(C.paper, .69));
    line(c, zone, C.membrane, .94);
    for (let i = 0; i < 96; i++) {
      const a = i * 2.4 + .09 * Math.sin(t + i), distance = r() ** .6 * (2 + 21 * range);
      dot(c, 239 + Math.cos(a) * distance + .7 * Math.sin(3 * t + i),
        169 + Math.sin(a) * distance + .9 * Math.cos(2 * t + i), .69 + r() * .73, C.membrane);
    }
  });
  c.restore();
}
