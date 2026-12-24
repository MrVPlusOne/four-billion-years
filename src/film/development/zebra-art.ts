// Outline, coat and shadows traced from the grazing zebra in PxHere 537509 (CC0).
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, ease, faded, lerp, mix, wash } from "../kit";

const coat = `M47 159 Q46 145 57 121 Q70 96 121 87 C160 85 209 90 258 88
 C291 88 316 72 352 98 C364 107 366 112 383 117 Q457 144 519 181
 C527 184 526 196 533 204 Q542 214 549 238 Q553 259 570 293 Q578 315 564 331
 Q558 337 549 335 Q535 338 530 325 C517 312 496 296 484 280 Q479 274 479 257
 C471 241 424 229 391 220 Q383 224 376 228 Q363 236 337 239
 L323 282 Q320 298 313 318 Q308 330 308 362 Q310 377 315 387
 L313 394 L292 397 C301 385 280 379 286 361 Q295 326 291 308
 Q290 300 294 289 L297 236 Q244 258 199 249 Q158 242 146 218
 Q140 242 127 285 Q121 321 132 341 L151 370 L166 391 L153 400
 Q138 398 131 387 Q119 354 94 320 Q85 308 94 290 Q102 264 88 234
 C77 205 48 184 47 159Z`;
const offHind = "M85 217 Q96 247 67 282 Q58 292 65 314 Q76 352 77 382 Q77 390 97 401 L114 396 Q99 384 96 355 Q87 304 109 263Z";
const offFore = "M325 227 Q335 268 352 310 Q362 328 367 364 C368 374 384 378 381 390 L401 383 Q378 360 376 309 Q377 298 372 279 Q366 245 369 227Z";

// Follow individual bands from the spine. Several pinch off before they reach the belly.
const flank = `M52 131 Q61 110 92 116 C126 116 155 130 157 151
 C165 167 194 187 194 216 Q193 230 186 245 Q184 236 187 226
 C192 191 168 194 149 171 Q133 145 107 138 Q78 129 52 127Z
 M58 119 Q79 99 116 96 Q141 92 174 114 C207 147 230 204 207 239
 Q206 248 219 251 L210 254 Q199 248 204 234 C216 190 181 166 155 121
 Q138 103 97 107 Q70 106 58 119Z
 M96 93 C133 79 162 103 182 105 Q187 108 193 119 Q199 131 213 144
 C228 169 230 213 223 238 Q219 250 240 252 L292 242 Q285 228 297 208
 C310 166 347 121 347 88 L133 80Z
 M347 90 Q352 118 318 167 C303 188 294 208 298 215
 Q299 201 316 191 C345 165 349 154 350 139 Q352 125 361 122 L362 98Z
 M365 105 C362 162 356 172 360 190 Q366 215 351 237 L361 235
 Q362 213 366 208 Q374 223 363 235 L383 226 Q370 225 373 204
 C375 187 368 169 372 144 Q369 160 371 177 Q369 190 371 204
 Q367 216 364 196 Q357 172 372 142 C369 175 380 184 379 211 Q383 224 388 222
 C379 208 389 200 380 169 L382 120Z`;

const shoulder = `M298 216 Q300 197 320 188 Q348 166 355 131 Q362 110 359 151
 Q352 187 357 207 Q361 219 351 235 Q356 198 340 192 Q329 187 311 199Z
 M296 216 Q324 188 346 212 L355 222 L347 225 Q331 196 296 216Z
 M295 221 Q317 204 334 215 Q345 222 344 231 Q340 232 333 226 Q320 212 295 221Z
 M295 226 Q316 212 331 228 Q338 236 342 236 L341 240 Q337 244 327 235 Q317 220 295 226Z
 M292 233 Q304 220 323 234 Q333 242 338 239 L336 245 Q329 244 323 240 Q303 225 292 233Z
 M294 239 Q304 227 326 244 L337 246 Q327 250 319 244 Q306 237 294 239Z
 M296 241 C308 242 314 249 334 249 L334 253 Q314 252 296 241Z`;

const neck = `M380 114 L395 120 Q388 143 386 158 Q385 167 392 199 L391 224
 Q382 223 384 199 Q377 161 381 142Z
 M400 121 L412 127 C403 148 415 146 405 178 Q397 197 402 226 L395 224
 Q399 207 392 177 Q386 161 400 121Z
 M414 130 L429 136 Q423 143 426 156 C425 171 404 181 412 227 L399 224
 Q405 222 405 205 C405 183 416 170 413 146Z
 M435 137 L449 146 Q442 154 445 170 C450 194 424 188 432 233 L418 229
 Q414 201 431 182 Q438 165 435 137Z
 M451 145 L462 150 C449 175 475 180 455 200 Q438 218 443 236 L431 235
 Q440 213 449 197 Q458 180 451 169Z
 M467 152 L477 157 C465 173 488 205 458 225 Q453 232 454 240 L444 237
 C445 210 474 209 467 172Z
 M480 160 L490 165 Q477 177 490 201 Q492 217 481 225 Q473 230 471 244
 L456 242 Q456 229 475 218 Q483 207 478 190Z
 M494 166 L501 170 C489 193 517 210 484 235 Q478 239 474 254 L469 249
 Q472 232 488 221 Q498 207 489 182Z
 M504 171 L513 176 Q496 194 507 206 Q510 216 490 237 L479 258 L474 257
 Q475 246 491 228 Q503 214 500 194Z`;

// Narrow bars turn across the cheek, then close in around the muzzle.
const face = `M523 191 Q535 210 531 216 Q528 220 536 226 Q540 234 538 239 L542 240
 Q546 229 535 220 Q541 219 530 202 L549 232 L552 256 L547 237 Q548 245 541 243
 Q538 244 533 240 Q528 250 535 252 Q542 255 547 251 L552 267 L546 243 Q519 248 533 231 Q537 226 529 222Z
 M517 217 Q523 218 511 232 Q492 249 488 258 Q482 264 477 265 L478 255 Q489 246 504 231 L508 210Z
 M520 216 Q516 230 511 238 Q483 256 481 274 L485 275 Q487 261 502 254 Q514 246 521 228Z
 M524 220 C514 249 497 254 486 269 L482 276 L486 280 Q499 271 511 255 Q518 245 524 220Z
 M524 225 Q525 247 515 256 Q505 265 507 276 Q513 267 521 259 Q526 255 524 225Z
 M528 230 Q529 251 531 256 L547 263 Q532 250 534 241 L533 227Z
 M485 283 Q497 275 506 274 Q524 255 538 260 Q545 261 550 271 Q534 265 526 267 Q519 267 506 283 L495 296Z
 M504 302 Q520 267 532 273 Q543 272 551 280 Q542 276 529 279 Q519 281 512 307Z
 M514 310 Q519 290 532 298 Q551 304 559 301 L557 304 Q551 307 540 302 Q528 297 520 315Z
 M520 317 Q529 299 539 308 Q544 310 546 309 Q534 304 528 322 L536 316 Q526 330 522 330Z
 M522 286 C545 284 548 281 561 300 Q557 284 547 280Z
 M521 295 Q526 290 555 299 Q522 283 521 295Z
 M551 249 Q558 278 569 296 L564 309 Q560 285 551 265Z
 M545 254 Q550 283 564 298 Q553 285 545 254Z`;

const rump = `M43 135 C73 148 120 152 149 182 Q166 195 171 215 Q176 234 174 235
 Q171 230 165 216 Q158 198 145 193 C114 165 78 167 45 149Z
 M45 163 Q58 163 63 169 Q72 163 76 168 C62 176 109 163 145 198 L141 207
 Q103 177 61 186 L50 176 Q68 177 76 168 Q60 180 45 169Z
 M57 188 C83 205 103 186 137 214 Q144 222 144 229
 Q135 206 114 209 Q87 209 78 212 L69 201 Q108 208 122 201 Q104 197 72 202Z
 M72 211 Q77 205 86 210 Q120 217 129 215 Q144 221 143 237
 Q132 224 111 224 Q87 224 72 218Z
 M85 224 C107 233 117 215 142 242 Q111 230 101 233Z
 M85 230 Q104 237 142 248 L140 250 Q104 241 85 241Z
 M85 253 Q111 248 141 258 L140 261 Q112 255 85 260Z
 M85 271 Q113 266 137 267 L134 270 Q112 272 88 282Z
 M87 289 Q103 285 131 278 L129 281 Q106 296 88 296Z
 M87 305 Q106 299 117 295 Q123 291 129 295 L128 301 Q104 300 90 315Z
 M147 206 Q156 203 158 210 L149 210 L148 216Z M157 226 Q164 223 161 216 Q157 219 157 226Z`;

const charcoal = () => mix(C.ink, C.machine, .09);
const ochre = () => mix(C.energy, C.ink, .57);

function legs(c: Pen) {
  for (const [d, x] of [[offHind, 85], [offFore, 361]] as const) {
    const shape = new Path2D(d);
    fill(c, shape, mix(C.paper, C.machine, .31));
    c.save();
    c.clip(shape);
    bloom(c, x, 248, 32, 55, C.ink, .49, 14);
    for (let j = 0; j < 14; j++) {
      const y = 249 + j * 10;
      const xx = x + (x > 200 ? (y - 294) * .24 : 0);
      const dy = 4 * Math.cos(j * 1.68), slant = x > 200 ? -2 : 1;
      fill(c, `M${xx - 21} ${y} q14 ${dy - 4} 22 -2 t20 ${slant * 4}
        q-11 ${3 - dy} -20 ${3 - slant * 4} Q${xx - 8} ${y + 4 + dy} ${xx - 21} ${y + 1}`, wash(C.ink, .85));
    }
    bloom(c, x - 12, 312, 16, 94, C.ink, .36, 85);
    bloom(c, x, 383, 31, 48, ochre(), .23, 72);
    grain(c, shape, .57);
    c.restore();
    line(c, shape, C.ink, 1.1);
  }
}

function body(c: Pen) {
  const shape = new Path2D(coat), r = brushRandom(135);
  c.save();
  c.clip(shape);
  fill(c, shape, C.paper);
  for (const d of [rump, flank, shoulder, neck, face]) fill(c, d, charcoal());

  // Light forks between the long dark ribbons, widening over the belly.
  fill(c, `M137 88 C151 93 193 95 202 106 Q213 126 230 135
    C243 146 238 202 238 209 C238 234 216 248 243 251 L261 250
    Q235 249 245 225 C251 199 248 170 247 147 Q247 130 231 125
    C222 119 218 103 208 99 Q181 90 137 88Z
    M194 90 C222 96 229 102 242 119 Q245 125 250 112 Q251 92 194 90Z
    M231 89 Q266 95 262 111 L255 151 Q264 149 268 125 Q278 93 266 92Z
    M271 88 Q293 85 284 97 Q274 122 282 116 Q296 103 293 86Z
    M302 84 C312 99 282 120 272 143 C254 166 265 193 251 227
    Q242 242 256 249 L273 245 C250 243 268 223 271 200
    Q274 157 285 144 C290 130 317 101 311 84Z
    M321 84 C327 115 297 139 290 158 Q288 175 272 218
    Q262 239 275 244 L284 242 Q274 240 286 211 Q298 188 298 173
    C303 141 335 122 329 85Z
    M340 88 C349 111 306 165 295 201 Q278 232 285 241
    L295 238 C284 223 310 191 321 173 C341 132 353 118 349 90Z`, C.paper);

  // The bars slant back over the hock, finer around the ankle.
  fill(c, `M86 305 Q102 301 109 303 Q116 306 129 307 L127 313 Q113 310 108 306 Q93 320 88 317Z
    M90 323 Q106 303 113 315 Q120 319 128 318 L127 323 Q117 323 111 318 Q106 318 97 338Z
    M101 343 Q109 313 119 333 L131 341 Q113 333 113 335 Q111 341 107 353Z
    M112 356 Q115 337 125 345 L138 351 Q127 349 122 351 L116 363Z
    M116 369 Q123 351 141 352 Q131 354 120 376Z
    M293 247 Q315 258 330 254 Q322 268 292 250Z
    M292 254 Q311 270 334 260 L331 264 Q309 278 292 259Z
    M292 266 Q310 278 331 268 L324 276 Q311 275 307 281Z
    M292 279 Q310 287 327 282 L323 289 Q309 284 306 290Z
    M290 291 Q304 303 320 301 L319 305 Q306 303 290 295Z
    M301 291 Q303 288 321 294 L321 298 Q307 298 301 291Z`, charcoal());
  for (let j = 0; j < 8; j++) {
    const y = 365 + 5.1 * j, x = 135 + j * 2.3;
    line(c, `M${x - 14} ${y + 10} q13 -19 29 -17`, charcoal(), 2.2 + r() * 2.5);
  }
  for (let j = 0; j < 13; j++) {
    const y = 305 + j * 7.5 + 1.7 * Math.sin(j * 1.9), x = 302 - 5 * Math.sin(j * .24);
    const dy = 8 * Math.sin(j * .57 + .3);
    line(c, `M${x - 17} ${y - dy} q14 ${dy * .73} 19 5 t18 ${dy + 2}`, charcoal(), 2.1 + r() * 3.3);
  }
  fill(c, "M523 333 Q533 313 541 315 Q547 309 558 310 Q562 298 560 294 Q571 291 577 302 L572 342Z", C.ink);
  fill(c, "M136 200 C183 232 208 255 294 228 Q288 216 306 189 Q287 213 312 240 L189 266 L139 226Z", wash(C.ink, .23));
  fill(c, "M65 181 Q99 179 128 195 Q150 205 137 249 Q145 219 114 211Z", wash(C.ink, .17));
  fill(c, "M332 238 Q384 201 395 206 Q459 216 499 238 L477 266Z", wash(C.machine, .31));
  for (const [x, y, w, h, pigment, opacity] of [
    [128, 139, 119, 57, C.energy, .065], [206, 211, 127, 56, C.machine, .15],
    [131, 218, 43, 48, C.ink, .15], [210, 254, 126, 38, C.ink, .26],
    [301, 109, 77, 27, C.paper, .14], [326, 199, 33, 54, C.energy, .07],
    [350, 178, 39, 72, C.machine, .16], [411, 194, 87, 51, C.energy, .10],
    [409, 236, 86, 32, C.ink, .27], [489, 292, 53, 44, C.machine, .27],
    [556, 329, 18, 13, C.machine, .55], [105, 345, 44, 63, ochre(), .23],
    [295, 338, 10, 53, C.ink, .26], [308, 369, 28, 53, ochre(), .18],
  ] as const) bloom(c, x, y, w, h, pigment, opacity, Math.round(y));
  // Short bundles of guard hairs, turning down over the ribs.
  for (const ink of [wash(C.paper, .21), wash(C.ink, .23)]) {
    const fur = new Path2D();
    for (let j = 0; j < 2900; j++) {
      const x = 44 + r() * 514, y = 80 + r() * 209;
      const dx = 2.7 * Math.sin((x - 245) / 87) - 1.8 + r();
      for (let i = 0; i < 3; i++) {
        const a = x + i * 1.2, b = y + r() * 3;
        fur.moveTo(a, b);
        fur.lineTo(a + dx, b + 1.4 + 4 * r());
      }
    }
    line(c, fur, ink, .31);
  }
  grain(c, shape, .52);
  c.restore();
  line(c, shape, C.ink, 1.2);
  line(c, "M89 235 Q102 281 93 298 M48 164 Q60 188 87 192 M134 198 Q146 207 146 218 M302 193 Q295 211 297 236 M347 214 Q342 226 337 239 M482 277 Q504 275 511 246", wash(C.ink, .64), .93);
}

function details(c: Pen) {
  const r = brushRandom(685);
  // Bristling, banded mane. The ear folds over its roots.
  for (let i = 0; i < 630; i++) {
    const u = i / 630, x = 357 + u * 172, y = 104 + 66 * u + 26 * u * u;
    const pale = Math.cos(43 * u * u + u * 25) > .4;
    const h = (13 + r() * 11) * ease(u, 0, .17) * (1 - .28 * u);
    line(c, `M${x} ${y + 4}q4 -10 ${h * (.28 + u * .49 + .44 * r())} ${-h * (1 - u ** 5)}`, wash(pale ? mix(C.paper, C.ink, .29) : C.ink, .55 + r() * .37), .3 + r() * 1.2);
  }
  const ear = "M518 216 Q497 203 505 183 Q508 176 514 180 Q529 186 525 203 L525 214";
  fill(c, ear, mix(C.dead, C.paper, .32));
  line(c, ear, C.ink, 1.6);
  fill(c, "M518 208 Q498 193 511 183 Q519 186 521 193 L513 198Z", mix(C.ink, C.machine, .32));
  for (let i = 0; i < 20; i++) {
    const x = 504 + r() * 14;
    line(c, `M${x} ${187 + 13 * r()} l4 -5`, wash(C.paper, .55), .62);
  }
  fill(c, "M527 242 Q532 238 546 243 Q544 252 534 249Z", C.ink);
  line(c, "M527 241 Q538 238 548 244 M533 249 Q538 253 545 250", C.ink, 1.15);
  dot(c, 539, 244, 1.2, C.paper);
  line(c, "M561 298 C572 302 565 316 561 317 Q553 316 558 310 M547 329 Q555 327 562 332", C.machine, 1.5);
  fill(c, "M558 315 Q564 304 565 308 Q565 316 558 315", mix(C.ink, C.inkSoft, .7));
  for (const [x, y] of [[98, 400], [151, 396], [294, 394], [382, 383]]) {
    c.save();
    c.translate(x, y);
    const hoof = new Path2D("M-2 2 Q6 -12 17 -5 Q28 5 28 12 Q17 17 -2 13Z");
    fill(c, hoof, mix(C.ink, C.machine, .21));
    const cuts = new Path2D();
    for (let i = 0; i < 11; i++) {
      cuts.moveTo(i, 0);
      cuts.lineTo(i + 7, 15);
    }
    hatch(c, hoof, cuts, wash(C.paper, .26));
    line(c, hoof, C.ink, 1.1);
    c.restore();
  }
}

function veld(c: Pen) {
  const straw = mix(C.energy, C.dead, .62), hills = mix(C.machine, C.ok, .25);
  const r = brushRandom(332);
  c.translate(115, 0);
  bloom(c, 100, 143, 372, 131, C.membrane, .084, 18);
  bloom(c, 580, 237, 295, 80, C.energy, .09, 22);
  fill(c, "M-145 245 Q12 178 117 215 T396 203 Q473 190 579 224 Q638 235 757 185 L757 303 L-145 333Z", wash(hills, .17));
  for (let j = 0; j < 21; j++) {
    bloom(c, 920 * r() - 130, 263 + 106 * r(), 210, 31 + 30 * r(), j % 4 ? straw : ochre(), .15, j + 1);
  }
  for (const [x, y, s] of [[5, 303, .67], [-52, 309, 1.1], [623, 278, .79], [678, 290, .54]]) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    fill(c, "M-4 0 Q3 -62 -24 -76 L-7 -67 L-17 -98 L0 -70 L12 -97 L7 -69 L42 -88 Q4 -65 5 -53 L2 0Z", wash(C.ink, .38));
    for (let i = 0; i < 21; i++) {
      const a = r() - .5;
      bloom(c, a * 105, -96 + 34 * a * a + r() * 6, 12 + r() * 17, 4 + 9 * r(), i % 2 ? hills : ochre(), .37, 55 + i);
    }
    c.restore();
    bloom(c, x, y, 53 * s, 7 * s, ochre(), .24, 19);
  }
  bloom(c, 300, 397, 492, 86, C.energy, .16, 5);
  bloom(c, 267, 404, 297, 20, ochre(), .22, 73);
  for (let i = 0; i < 2400; i++) {
    const x = r() * 858 - 115, y = r() * 215 + 265;
    const length = (5 + r() * 37) * (y - 210) / 230;
    const dx = (r() - .4) * length;
    line(c, `M${x} ${y} q${dx * .5} ${-length * .84} ${dx} ${-length}`, wash(i % 3 ? ochre() : C.paper, r() * .33), .4 + r());
  }
  const land = new Path2D("M-115 244 L740 213 V490 H-115Z");
  grain(c, land, .28);
}

function grass(c: Pen, t: number) {
  const r = brushRandom(532);
  for (let i = 0; i < 225; i++) {
    const root = i < 95 ? 555 : i % 3 ? -25 : 666;
    const x = root + (r() - .5) * 135, y = 399 + r() * 58;
    const dx = 88 * (r() - .35) + 6 * Math.sin(t * 2 + x / 51);
    const h = (30 + r() * (root === 555 ? 55 : 117)) * (1 - Math.abs(x - root) / 164);
    const ink = wash(i % 2 ? ochre() : C.energy, .31 + r() * .52);
    line(c, `M${x} ${y} q${dx * .23} ${-h * .8} ${dx} ${-h}`, ink, .54 + r() * 1.15);
    if (!(i % 4)) line(c, `M${x + dx} ${y - h}l${dx * .21} -6`, ink, 2.8);
  }
  for (let i = 0; i < 10; i++) {
    const x = 543 + r() * 19, dx = (r() - .51) * 77;
    line(c, `M${x} ${330 + Math.sin(t * 6) * 2}q${dx * .3} 20 ${dx + 4 * Math.cos(t * 3)} ${28 + 26 * r()}`, wash(ochre(), .78), 1);
  }
}

/** In the coordinates of the tracing. Stretch the ribs, lifting the shoulder a little, with the feet fixed. */
export function grazing(c: Pen, t: number) {
  c.drawImage(cached("veld", () => plate(850, 490, veld)), -115, 0, 850, 490);
  const zebra = cached("grazing", () => plate(960, 680, p => {
    p.scale(1.6, 1.6);
    legs(p);
    body(p);
    details(p);
  }));
  const sway = 10 * Math.sin(t * 1.8) + 42 * Math.pow(.5 - .5 * Math.cos(t * 1.23), 5);
  const r = brushRandom(389);
  for (let i = 0; i < 68; i++) {
    const x = 44 + 7 * r(), y = 262 + r() * 65;
    line(c, `M53 130 C39 156 ${x - sway * .47} 211 ${x - sway + r() * 18 - 12} ${y}`, wash(C.ink, .3 + .47 * r()), .45 + .9 * r());
  }
  const breath = 2.25 * Math.sin(t * 1.62);
  const k = zebra.width / 600;
  c.drawImage(zebra, 0, 0, 600 * k, 255 * k, 0, -breath * .42, 600, 255 + breath * 1.42);
  c.drawImage(zebra, 0, 255 * k, 600 * k, 170 * k, 0, 255 + breath, 600, 170 - breath);
  grass(c, t);
}

/** The model lies across the ribs for an instant before the traced coat takes over. */
export function drape(c: Pen, sheet: HTMLCanvasElement, amount: number) {
  faded(c, amount, () => {
    c.save();
    c.clip(new Path2D(coat));
    // The sheet has settled before it touches the coat. Bow the bands
    // over the ribs and feather their ends into the animal's own markings.
    const wrapped = cached("drape", () => plate(240, 190, p => {
      for (let y = 0; y < 190; y++) {
        const bend = Math.cos((y - 95) * .018);
        const width = lerp(177, 207, bend);
        p.drawImage(sheet, 0, sheet.height * y / 190, sheet.width, sheet.height / 190,
          120 - width / 2 + 9 * (bend - 1), y, width, 1);
      }
      p.globalCompositeOperation = "destination-in";
      p.translate(120, 95);
      p.scale(1, .76);
      const edge = p.createRadialGradient(0, 0, 52, 0, 0, 101);
      edge.addColorStop(0, C.ink);
      edge.addColorStop(1, wash(C.ink, 0));
      p.fillStyle = edge;
      p.fillRect(-120, -130, 240, 260);
    }));
    c.drawImage(wrapped, 102, 71, 240, 190);
    c.restore();
  });
}
