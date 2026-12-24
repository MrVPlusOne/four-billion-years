// The eye line barely moves as windblown sand turns to snow.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, W, H, cached, clamp, drawn, ease, faded, ground, lerp, mix, wash } from "../kit";

const ochre = mix(C.energy, C.proton, .54), sienna = mix(ochre, C.ink, .55);
const sand = mix(ochre, C.paper, .51), blue = mix(C.membrane, C.machine, .45);
const dark = mix(C.selfish, C.ink, .83);

// A few tracts of guard hairs across the shorter, softer undercoat.
// Each tract has its own lay, following the planes of the face.
export function fur(c: Pen, mask: Path2D, colour: string, seed: number, rows: number[][]) {
  const r = brushRandom(seed), strands = new Path2D();
  for (const [x, y, w, h, dx, dy] of rows) {
    for (let i = 0; i < w * h / 17; i++) {
      const u = r(), v = r(), k = .24 + .76 * r();
      if (Math.min(u, 1 - u, v, 1 - v) < .19 * r()) continue;
      const a = x + w * u, b = y + h * v;
      strands.moveTo(a, b);
      strands.quadraticCurveTo(a + dx * k * .6, b + dy * k * .42, a + dx * k + r() * 5 - 2, b + dy * k + r() * 5 - 2);
    }
  }
  c.save(); c.clip(mask);
  line(c, strands, colour, .41);
  c.restore();
}

// Break up the ink line with little fans of hair that reach into the light.
export function tufts(c: Pen, seed: number, light: string, edges: number[][]) {
  const r = brushRandom(seed), tips = new Path2D();
  for (const [x, y, endX, endY, dx, dy] of edges) {
    const n = Math.hypot(endX - x, endY - y);
    for (let i = 0; i < n; i++) {
      const a = lerp(x, endX, i / n), b = lerp(y, endY, i / n);
      const k = r() ** 2 * .68 + .06;
      tips.moveTo(a - dx * .6, b - dy * .6);
      tips.quadraticCurveTo(a, b, a + dx * k + r() * 4 - 2, b + dy * k);
    }
  }
  line(c, tips, light, .48);
}

function dunes() {
  return cached("dunes", () => plate(W, H, c => {
    c.drawImage(ground("earth"), 0, 0, W, H);
    bloom(c, 550, 0, 670, 208, blue, .28, 33);
    bloom(c, 145, 158, 360, 180, C.energy, .33, 8);
    dot(c, 153, 122, 52, C.paper);
    fill(c, "M0 239Q124 208 228 233T491 221Q633 175 745 211T960 203V540H0Z", mix(sand, C.paper, .41));
    fill(c, "M0 231C214 307 258 262 421 247S708 276 960 223V540H0Z", sand);
    fill(c, "M0 330C236 295 365 357 525 326C748 282 832 223 960 252V540H0Z", mix(ochre, C.paper, .34));
    fill(c, "M960 252C868 236 820 316 694 369L960 346Z", wash(sienna, .35));
    fill(c, "M0 395C343 363 740 459 960 325V540H0Z", mix(sand, C.paper, .23));
    fill(c, "M0 486Q333 473 615 521Q734 536 960 468V540H0Z", wash(ochre, .43));
    const r = brushRandom(35);
    for (let i = 0; i < 45; i++) bloom(c, r() * W, 417 + r() * 135, 18 + r() * 190, 2 + r() * 18, i % 2 ? C.paper : sienna, .09, 61 + i);
    for (let i = 0; i < 24; i++) {
      const y = 402 + i * 8;
      line(c, `M0 ${y}Q101 ${y - 12} ${70 + r() * 340} ${y + r() * 27}`, wash(sienna, .23), .65);
    }
    const sky = new Path2D(); sky.rect(0, 0, W, H); grain(c, sky, .115);
  }));
}

// PxHere 1197014 (CC0), 1110 × 710 at (290, 90), reduced to 701 wide.
// Part the tail from the hind legs, following the bent hocks of the
// standing fennec in PxHere 1569833 (CC0), reflected to face right.
function fennec(c: Pen) {
  const body = new Path2D(`M104 271C112 252 133 217 156 207Q188 192 232 183Q299 164 390 140L477 190
    Q462 219 451 245Q446 252 411 272Q376 347 386 382Q399 382 405 390Q415 393 410 401Q412 411 391 409L355 404
    Q352 414 366 416Q374 430 345 427Q324 427 325 403Q325 340 335 279
    C275 288 271 341 192 333Q150 348 124 314Q95 300 104 271Z`);
  // A ledge under the haunch. The tail hangs over its near side.
  fill(c, "M-160 348Q83 303 217 316Q301 318 331 366L417 382L451 408Q142 431 -160 463Z", sand);
  fill(c, "M-160 387Q117 317 229 334Q291 342 295 374L371 409L-160 460Z", wash(sienna, .37));
  fill(c, "M-160 383Q-35 370 98 335L64 370L164 342L122 373L-160 432Z", wash(C.paper, .48));
  bloom(c, 207, 345, 94, 14, sienna, .67, 6);
  bloom(c, 195, 416, 118, 14, sienna, .59, 7);
  const tail = new Path2D("M142 226C89 243 108 293 63 335Q34 358 8 373L-23 403Q34 407 72 390C142 363 176 297 142 226Z");
  fill(c, tail, sand);
  c.save(); c.clip(tail);
  bloom(c, 94, 330, 68, 87, ochre, .45, 41);
  bloom(c, 65, 321, 24, 72, C.paper, .58, 17);
  fill(c, "M-30 370L10 368L22 361L19 372L34 367L30 383L53 380L50 405H-30Z", wash(dark, .8));
  grain(c, tail, .54); c.restore();
  fur(c, tail, wash(C.paper, .58), 82, [[21, 264, 132, 132, -17, 14]]);
  line(c, tail, sienna, 1.2);
  const farLeg = new Path2D("M249 264Q290 277 275 307L241 348L264 383Q296 385 299 400Q291 406 257 402Q246 399 238 382L215 348L220 300Z");
  fill(c, farLeg, mix(sand, sienna, .46));
  c.save(); c.clip(farLeg);
  bloom(c, 231, 319, 52, 54, sienna, .63, 48);
  bloom(c, 274, 395, 48, 26, C.paper, .88, 5);
  grain(c, farLeg, .54); c.restore();
  line(c, farLeg, sienna, 1.2);
  line(c, "M275 394Q281 395 282 403M285 392Q291 394 292 402", sienna, 1);
  fill(c, body, mix(sand, sienna, .32));
  c.save(); c.clip(body);
  bloom(c, 276, 265, 176, 61, sienna, .68, 4);
  bloom(c, 240, 200, 141, 41, C.paper, .58, 11);
  bloom(c, 366, 358, 49, 105, C.paper, .91, 5);
  fill(c, "M90 280C184 259 269 221 403 140L324 129L80 171Z", wash(C.paper, .46));
  fill(c, "M319 272Q334 236 350 198L407 135L488 200L448 259L374 312Q351 376 369 410L341 403Q333 296 372 270Z", wash(sienna, .51));
  fill(c, "M342 265Q410 266 424 186L487 194L469 255L404 291L377 388L397 413L375 415L369 340Z", wash(C.paper, .72));
  fill(c, "M125 256C198 194 248 245 267 309Q211 338 193 304Q181 260 125 256Z", wash(sand, .33));
  fill(c, "M350 398Q374 367 378 327L395 274L420 254L403 308Q375 366 393 388L415 420Z", wash(C.paper, .64));
  fill(c, "M185 310Q224 343 273 293Q304 267 335 271L304 321L193 341Z", wash(C.paper, .39));
  bloom(c, 202, 272, 43, 45, C.paper, .21, 83);
  grain(c, body, .54); c.restore();
  const coat = [[103, 174, 216, 91, -15, 7], [110, 268, 98, 105, 6, 17], [151, 354, 90, 62, 15, 10], [158, 239, 88, 52, 6, 8], [324, 249, 90, 175, -3, 12], [380, 176, 102, 85, -10, 8]];
  fur(c, body, wash(C.paper, .34), 81, coat);
  fur(c, body, wash(sienna, .22), 85, coat);
  line(c, body, sienna, 1.2);
  line(c, "M352 405Q352 339 379 274M386 382Q378 383 378 398M396 395L402 405M384 399Q391 402 390 408M348 411Q358 415 356 426M335 417L339 426", sienna, 1);
  tufts(c, 11, wash(C.paper, .71), [[111, 260, 99, 308, -7, 13], [76, 324, 26, 367, -12, 15], [58, 395, 88, 380, -12, 10], [442, 248, 400, 279, 9, -1], [334, 284, 325, 372, -7, 11], [208, 332, 235, 328, 2, 8]]);
  const thigh = "M155 221C116 244 123 288 142 315L137 342Q141 356 146 404Q141 427 165 427L199 425Q208 415 193 408L173 402Q163 386 166 351C188 337 237 326 234 293Q222 255 210 236";
  const nearLeg = new Path2D(thigh);
  fill(c, nearLeg, mix(sand, sienna, .25));
  c.save(); c.clip(nearLeg);
  bloom(c, 204, 287, 54, 65, sienna, .53, 63);
  bloom(c, 148, 351, 45, 66, C.paper, .74, 8);
  bloom(c, 183, 413, 38, 28, C.card, .86, 16);
  grain(c, nearLeg, .54); c.restore();
  fur(c, nearLeg, wash(C.paper, .52), 78, [[124, 227, 92, 95, 4, 14], [144, 299, 80, 45, -12, 11]]);
  line(c, nearLeg, wash(sienna, .85), 1.1);
  line(c, "M172 413Q180 416 179 426M184 412Q191 415 191 425", sienna, 1);
  tufts(c, 14, wash(C.paper, .67), [[147, 304, 133, 332, -9, 10], [176, 344, 218, 322, -6, 8]]);
  const head = new Path2D(`M390 143Q384 125 368 120C352 106 347 56 358 32Q373 13 408 60
    Q431 106 499 87Q534 78 555 64Q581 46 575 72Q562 132 513 149Q499 157 497 170
    Q485 182 465 200Q451 214 424 199Q399 182 390 143Z`);
  fill(c, head, mix(sand, C.paper, .38));
  c.save(); c.clip(head);
  bloom(c, 452, 88, 39, 33, ochre, .52, 7);
  bloom(c, 403, 147, 48, 50, sienna, .49, 27);
  bloom(c, 468, 158, 33, 64, C.card, .85, 9);
  const near = new Path2D("M402 141Q360 120 357 80Q351 6 390 45Q421 75 428 122Z");
  const far = new Path2D("M476 124C512 88 531 90 570 62Q557 132 498 149Z");
  for (const ear of [near, far]) {
    fill(c, ear, mix(C.selfish, sand, .57));
    c.save(); c.clip(ear);
    bloom(c, 396, 106, 43, 41, dark, .65, 23);
    bloom(c, 519, 116, 29, 20, dark, .44, 13);
    bloom(c, 532, 105, 35, 17, C.paper, .46, 27);
    c.restore();
  }
  fill(c, "M363 93Q380 113 409 112L384 110L400 102L381 99Q414 76 384 36Q421 62 429 120L400 135Z", wash(C.paper, .52));
  fill(c, "M474 128Q503 97 551 75Q520 97 536 117L522 114L533 125L518 122L532 132L500 149Z", wash(C.paper, .76));
  fill(c, "M403 136Q428 111 454 124L441 152Q430 131 399 146ZM404 155Q442 191 435 155L451 156Q458 196 482 173L469 210L434 201Z", wash(C.card, .81));
  fill(c, "M397 146Q428 142 435 164Q430 171 425 170L421 179Q421 166 397 146ZM450 173Q460 148 487 168Q476 164 470 171Q457 177 450 173Z", wash(sienna, .78));
  bloom(c, 415, 159, 19, 8, dark, .42, 14);
  bloom(c, 436, 159, 10, 25, C.paper, .44, 24);
  bloom(c, 464, 168, 12, 9, sienna, .39, 12);
  grain(c, head, .54); c.restore();
  const hairs = [[350, 43, 59, 84, 6, 7], [384, 72, 43, 68, -10, 4], [481, 80, 73, 62, 10, -2], [392, 142, 44, 56, -9, -5], [447, 144, 55, 61, 11, -4], [425, 104, 45, 51, 1, -8]];
  fur(c, head, wash(sienna, .25), 162, hairs);
  fur(c, head, wash(C.card, .48), 10, hairs);
  line(c, head, sienna, .76);
  tufts(c, 97, wash(C.paper, .79), [[371, 113, 391, 82, 9, 3], [375, 122, 403, 170, -6, -3], [397, 158, 423, 196, -8, -4], [471, 192, 491, 174, 9, -3], [509, 148, 535, 133, 6, -2], [446, 92, 479, 93, -2, -5]]);
  line(c, "M365 108Q387 126 411 121M405 66Q426 95 427 119M548 111Q543 127 523 127M475 119Q489 101 519 91", wash(sienna, .81), .87);
  line(c, "M361 31Q378 15 413 72M534 77Q571 52 573 61", C.paper, 1.65);
  foxEye(c, "M405 151Q427 145 431 164Q419 172 405 151Z", 419, 158, 6.4);
  foxEye(c, "M456 171Q461 151 478 162Q471 176 456 171Z", 466, 165, 6.2);
  line(c, "M402 148Q421 146 430 154M459 161Q466 152 484 165M419 175Q423 180 428 174M438 199L438 202Q444 205 452 200", sienna, .85);
  fill(c, "M429 193Q433 189 442 192Q448 196 438 201Q431 200 429 193Z", dark);
  line(c, "M432 193Q435 192 437 193", C.muted, 1.4);
  whiskers(c, 438, 190, .65);
}

function foxEye(c: Pen, edge: string, x: number, y: number, radius: number) {
  fill(c, edge, dark);
  c.save(); c.clip(new Path2D(edge));
  dot(c, x, y, radius, sienna);
  dot(c, x + .4, y - 1, radius * .86, dark);
  dot(c, x - 1.1, y - 2, radius * .21, C.card);
  c.restore();
  line(c, edge, dark, radius * .19);
}

function whiskers(c: Pen, x: number, y: number, k: number) {
  const r = brushRandom(42);
  for (const s of [-1, 1]) {
    c.save(); c.translate(x, y); c.scale(s * k, k);
    for (let i = 0; i < 6; i++) {
      const a = 16 + r() * 9, b = i * 2.2 - 4;
      dot(c, a, b, .62, wash(sienna, .45));
      line(c, `M${a} ${b}q26 ${i * 2 - 11} ${33 + r() * 32} ${i * 6 - 17 - 9 * r()}`, wash(dark, .21 + .38 * r()), .53);
    }
    c.restore();
  }
}

// PxHere 1282279 (CC0). Head and ruff in an 830 × 930 crop at (246, 420).
function arctic() {
  return cached("snow", () => plate(W, H, c => {
    c.drawImage(ground("deep"), 0, 0, W, H);
    bloom(c, 571, 59, 527, 250, blue, .51, 9);
    bloom(c, 181, 70, 143, 92, C.paper, .38, 11);
    const peaks = new Path2D("M0 173L111 111L140 132L171 142L214 184L272 192L477 221L641 171L745 108L764 119L811 85L938 188L960 174V398H0Z");
    fill(c, peaks, mix(blue, C.paper, .29));
    fill(c, "M0 173L111 111L140 132L171 142L214 184L124 147L132 162L105 133L73 166L76 154ZM635 179L745 108L764 119L811 85L938 188L807 110L824 145L787 119L734 175L743 145Z", wash(C.water, .8));
    c.save(); c.clip(peaks);
    const r = brushRandom(901);
    for (let i = 0; i < 60; i++) {
      const x = r() * W, y = 119 + r() * 97;
      bloom(c, x, y, 7 + 50 * r(), 5 + 34 * r(), i % 3 ? C.water : blue, .17, 80 + i);
    }
    grain(c, peaks, .35); c.restore();
    bloom(c, 511, 242, 733, 57, C.water, .66, 14);
    for (let i = 0; i < 17; i++) bloom(c, W * r(), 184 + r() * 38, 78 + 119 * r(), 3 + r() * 19, C.water, .23, 36 + i);
    fill(c, "M0 229Q184 286 547 255T960 232V540H0Z", C.water);
    bloom(c, 846, 339, 279, 43, blue, .27, 37);
    bloom(c, 109, 473, 183, 74, blue, .34, 15);
    for (let i = 0; i < 40; i++) bloom(c, W * r(), 280 + r() * 312, 67 + 173 * r(), 5 + r() * 24, i % 2 ? blue : C.card, .12, 36 + i);
    c.translate(480, 340); c.scale(1.63, 1.63); c.translate(-331, -154);
    const head = new Path2D(`M204 332Q207 266 217 198Q204 150 238 80Q248 12 293 30L319 46Q341 53 373 48
      Q431 19 431 96Q449 155 432 206Q486 255 496 331Z`);
    fill(c, head, C.water);
    c.save(); c.clip(head);
    bloom(c, 238, 141, 76, 191, blue, .29, 24);
    bloom(c, 328, 259, 94, 69, blue, .32, 15);
    bloom(c, 418, 130, 65, 126, C.card, .93, 8);
    bloom(c, 327, 119, 30, 91, C.machine, .21, 51);
    bloom(c, 275, 149, 43, 20, C.machine, .51, 35);
    bloom(c, 353, 195, 49, 32, C.card, .84, 17);
    fill(c, "M242 106Q255 11 287 35Q309 46 310 85Q290 62 279 89L264 97ZM369 71Q403 12 425 77L411 107Z", wash(C.paper, .76));
    fill(c, "M250 95Q256 26 281 39Q307 58 300 76Q284 67 274 91ZM374 65Q404 34 417 66Q429 105 404 113Q385 100 389 76Z", wash(blue, .49));
    fill(c, "M264 47Q265 62 285 75Q270 92 260 89Q252 72 264 47ZM391 85Q399 74 415 79Q419 91 402 97Z", wash(C.ink, .69));
    fill(c, "M264 168Q297 158 316 178L322 219L300 212L289 196ZM358 171Q372 169 394 187L358 207L340 227Z", wash(C.card, .56));
    fill(c, "M285 160Q309 161 312 181L303 205Q299 217 324 229L330 217L326 183L340 160L315 125L302 151Z", wash(blue, .21));
    bloom(c, 307, 215, 22, 15, C.machine, .26, 22);
    bloom(c, 276, 257, 67, 14, blue, .17, 24);
    // Cold reflected light under the jaw, the shaded wedge over the nose,
    // and the pale muzzle on the sunward side.
    fill(c, "M220 175Q245 212 275 219L318 240Q387 258 431 187L451 220Q420 218 397 244Q357 275 306 264Q256 252 217 213Z", wash(blue, .16));
    fill(c, "M296 102Q327 84 343 114L358 144Q342 178 352 205Q354 230 326 234Q294 224 310 174L311 139Z", wash(blue, .17));
    fill(c, "M356 173L380 181L387 199L366 199L349 222L351 191Z", wash(C.card, .75));
    bloom(c, 330, 191, 18, 19, C.ink, .39, 21);
    bloom(c, 306, 160, 12, 18, blue, .33, 28);
    bloom(c, 352, 200, 10, 25, C.card, .73, 35);
    bloom(c, 259, 191, 26, 15, C.machine, .39, 53);
    bloom(c, 289, 142, 20, 11, C.ink, .37, 51);
    bloom(c, 375, 158, 22, 12, C.machine, .54, 22);
    bloom(c, 329, 237, 44, 7, blue, .3, 13);
    grain(c, head, .43); c.restore();
    const nap = [[240, 45, 53, 47, 10, 9], [379, 49, 50, 53, -15, 6], [290, 50, 83, 119, 0, -10], [211, 100, 111, 101, -15, -7], [346, 111, 101, 100, 17, -9], [213, 188, 89, 111, -12, 12], [299, 229, 125, 85, 4, 17], [400, 203, 110, 100, 15, 11]];
    fur(c, head, wash(blue, .18), 40, nap);
    fur(c, head, wash(C.card, .57), 12, nap);
    line(c, head, wash(blue, .48), .76);
    line(c, "M236 85Q247 26 275 27Q284 25 302 37M375 47Q413 28 426 68", C.card, 1.4);
    tufts(c, 43, wash(C.card, .82), [[222, 126, 234, 93, -8, -5], [215, 151, 214, 191, -11, -6],
      [238, 81, 255, 42, -9, -5], [255, 43, 273, 26, -5, -9], [286, 28, 317, 44, 4, -7],
      [301, 45, 375, 51, 3, -9], [378, 46, 408, 42, 2, -8], [420, 59, 435, 125, 8, -8],
      [437, 127, 435, 197, 17, -8], [444, 217, 480, 274, 17, 7], [260, 96, 285, 77, 13, 0],
      [275, 94, 288, 90, 5, -14], [395, 101, 419, 92, -9, -11], [353, 224, 401, 205, 5, 7]]);
    foxEye(c, "M277 145Q301 128 309 155Q303 166 277 145Z", 295, 148, 9);
    foxEye(c, "M359 164Q366 136 387 156Q371 169 359 164Z", 372, 157, 9);
    line(c, "M269 145Q279 146 290 140M372 151Q386 158 393 157M315 231Q332 236 348 231M331 222V232", C.inkSoft, 1.2);
    fill(c, "M316 211Q319 199 331 201Q346 201 345 214Q344 224 330 226Q315 223 316 211Z", C.ink);
    fill(c, "M317 211Q327 203 344 210Q340 202 330 201Q319 203 317 211Z", wash(C.machine, .62));
    line(c, "M321 210Q320 215 327 219M340 210Q341 215 334 219", dark, 2.5);
    whiskers(c, 329, 205, .89);
  }));
}

// A cutaway of each ear. Warm pulses climb the central artery. The return
// path is only drawn once the voice has followed the blood all the way out.
function circuit(c: Pen, t: number, out: number, cool: number, back: number) {
  const red = C.selfish, violet = mix(C.membrane, red, .28);
  for (const [up, down, branches, x, y] of [
    ["M415 125C405 97 383 95 375 52", "M375 52C356 68 372 112 398 129",
      "M404 106Q387 103 382 84M399 100Q402 83 394 71M387 82Q379 82 369 73M379 69Q391 64 389 52M389 120Q388 103 372 92M382 104L384 95M396 89L400 96M399 90L403 84", 375, 52],
    ["M486 128C510 96 527 109 559 77", "M559 77C549 108 529 126 496 138",
      "M502 112Q525 117 544 101M511 108Q526 102 529 92M518 103L526 102M534 99Q541 101 547 93M515 129Q520 118 515 114M504 135Q512 125 498 115M516 123Q527 120 534 112", 559, 77],
  ] as const) {
    const a = ease(t, out, cool - out), b = ease(t, back, .48);
    line(c, branches, wash(red, .71 * a), .75);
    for (const [path, progress, colour] of [[up, a, red], [down, b, violet]] as const) {
      drawn(c, path, 89, progress, wash(C.paper, .83), 5.1);
      drawn(c, path, 89, progress, colour, 3.4);
      if (progress >= 1) {
        c.save(); c.setLineDash([2, 15]); c.lineDashOffset = -31 * (t - out);
        line(c, path, wash(C.card, .85 * ease(t, path === up ? cool : back + .48, .24)), 1.8);
        c.restore();
      }
    }
    faded(c, ease(t, cool - .13, .2), () => dot(c, x, y, 2.6, mix(red, violet, ease(t, cool, back - cool))));
  }
}

export function foxes(c: Pen, t: number, m: Moments) {
  const s = (zh: string, en: string) => m("ears", zh, en);
  const close = s("沙漠里的狐狸", "The desert fox"), warm = s("热的血流过去", "Warm blood");
  const back = s("再流回来", "flows back"), cold = s("北极的狐狸", "The arctic fox");
  // Finish the change of landscape before snow begins to fall.
  const winter = ease(t, Math.max(cold, back + 1.98), .8);
  const u = ease(t, close, clamp(warm - close - .12, 1.6, 3.85));
  if (winter < 1) {
    c.save(); c.translate(480, 270); c.scale(1 + .20 * u, 1 + .20 * u);
    c.drawImage(dunes(), -480, -270, W, H);
    const wind = brushRandom(151);
    for (let i = 0; i < 56; i++) {
      const y = 279 + 119 * wind(), x = (wind() * 1010 + t * 41) % 1010 - 30;
      line(c, `M${x - 480} ${y - 270}l${4 + 12 * wind()} -1`, wash(C.paper, .41), .76);
    }
    c.restore();
    c.save();
    c.translate(lerp(589, 480, u), lerp(150, 279, u));
    const k = lerp(1.07, 2.55, u);
    c.scale(k, k); c.translate(-445, -119);
    fill(c, "M92 407Q189 366 406 407Q507 416 654 455L350 427Z", wash(sienna, .48));
    c.translate(0, 425); c.scale(1, 1 + .003 * Math.sin(t * 3)); c.translate(0, -425);
    c.drawImage(cached("fennec", () => plate(760, 462, p => { p.translate(150, 0); fennec(p); })), -150, 0, 760, 462);
    circuit(c, t, warm, s("凉了", "cools off"), back);
    c.restore();
  }
  faded(c, winter, () => c.drawImage(arctic(), 0, 0, W, H));
  faded(c, ease(t, Math.max(cold, back + 1.98) + .8, .51), () => {
    const r = brushRandom(611);
    for (let i = 0; i < 134; i++) {
      const x = (r() * 1000 + t * (18 + 12 * r())) % 1000 - 20;
      const y = (r() * 560 + t * (30 + 27 * r())) % 560 - 10;
      const edge = clamp((Math.abs(x - 480) - 152) / 74) + clamp((141 - y) / 43);
      dot(c, x, y, 1 + r() * 2.3, wash(C.card, .86 * clamp(edge)));
    }
  });
}
