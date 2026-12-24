// The two hands around the stoneware and the hand tipping the flask are traced from CC0 photographs.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, camera, clamp, ease, faded, ground, lerp, mix, wash } from "../kit";
import { amber, blue, glaze, light, oval, red } from "./dock-art";

const flesh = mix(C.proton, C.paper, .55), rose = mix(C.selfish, flesh, .69);
const umber = mix(C.proton, C.ink, .56), sepia = mix(red, C.ink, .62);
const peach = mix(C.paper, C.proton, .48);
const clay = mix(C.proton, C.paper, .17), cream = mix(C.paper, amber, .16);
const pool = mix(C.reporterA, C.ink, .44), frost = mix(C.reporterA, C.water, .71);

function skin(c: Pen, path: string, shadow: string, sun: string) {
  const shape = new Path2D(path);
  c.save();
  c.clip(shape);
  fill(c, shape, flesh);
  fill(c, shadow, wash(umber, .32));
  bloom(c, 347, 439, 310, 121, umber, .28, 117);
  bloom(c, 208, 176, 143, 160, cream, .39, 71);
  fill(c, sun, wash(cream, .48));
  bloom(c, 260, 350, 290, 93, red, .19, 14);
  grain(c, shape, .16);
  c.restore();
  line(c, shape, wash(sepia, .82), 2.1);
}

function nail(c: Pen, path: string, edge: string) {
  fill(c, path, mix(rose, C.paper, .19));
  line(c, path, wash(umber, .8), 1.5);
  line(c, edge, wash(cream, .79), 3.2);
}

// https://pxhere.com/en/photo/1094488. Keep the opening and the grip
// together in a single plate so the fingers always follow the uneven lip.
function pottery(c: Pen) {
  const vessel = "M151 182Q149 243 206 366C239 433 287 452 389 459C507 451 536 401 568 336Q605 214 603 167Z";
  glaze(c, vessel, clay, [242, 258, 119, 149, light, .65], [530, 300, 90, 175, sepia, .6],
    [397, 436, 286, 80, umber, .75]);
  line(c, vessel, sepia, 3.4);
  c.save();
  c.clip(new Path2D(vessel));
  for (const [y, w] of [[219, 5], [229, 2], [275, 13], [288, 2]]) {
    line(c, `M149 ${y}C164 ${y + 122} 561 ${y + 112} 603 ${y - 9}`, cream, w);
  }
  const rand = brushRandom(68);
  for (let i = 0; i < 173; i++) {
    dot(c, 139 + rand() * 451, 226 + rand() * 215, .4 + rand() ** 4 * 2.6, wash(i % 3 ? umber : light, rand() * .69));
  }
  c.restore();
  const rim = "M152 187C164 114 290 102 374 103C475 95 590 98 603 160C613 235 500 268 368 276C238 281 138 250 152 187Z";
  glaze(c, rim, cream, [556, 180, 72, 128, clay, .35], [218, 150, 110, 50, C.paper, .85]);
  line(c, rim, umber, 3);
  const hollow = "M173 191C181 140 270 117 376 119C484 112 582 119 581 166C579 213 491 254 363 257C245 265 168 239 173 191Z";
  glaze(c, hollow, mix(umber, C.machine, .6), [501, 125, 119, 77, blue, .72],
    [224, 208, 91, 80, peach, .64], [373, 245, 170, 69, pool, .32]);
  line(c, hollow, umber, 2);
  line(c, "M155 183Q178 106 373 108M174 227Q221 273 368 269Q525 266 583 202", C.paper, 5.2);
}

function sleeves(c: Pen) {
  const wool = mix(C.dead, amber, .19);
  for (const side of [1, -1]) {
    c.save();
    c.translate(side > 0 ? 0 : 750, 0);
    c.scale(side, 1);
    const sleeve = "M-306 -99Q16 -84 179 48C264 139 208 274 90 325L-314 394Z";
    glaze(c, sleeve, wool, [126, 52, 211, 116, cream, .74], [36, 270, 228, 132, C.ink, .27]);
    c.clip(new Path2D(sleeve));
    line(c, sleeve, umber, 3);
    line(c, "M43 -43C174 61 142 245 10 361", mix(wool, umber, .25), 81);
    line(c, "M11 -43C143 61 110 245 -21 361M-6 -43C126 61 93 245 -38 361", cream, 4);
    for (let i = 0; i < 19; i++) line(c, `M${81 + 30 * Math.sin(i * .2) - i * 2} ${52 + i * 15}l-61 -9`, wash(sepia, .3), 2.1);
    c.restore();
  }
}

function holding(c: Pen) {
  skin(c, `M118 328Q40 260 84 222Q65 161 101 125C134 55 171 77 229 65Q272 55 313 101L428 97
    Q478 20 542 47Q567 55 638 95Q704 167 676 237Q725 314 633 359L514 453Q475 472 399 514Q369 511 338 480L256 480Z`,
    "M41 148Q156 220 193 117L550 103L685 196V484H33Z", "M108 62L296 52L259 117L92 160ZM429 86L549 21L662 87L672 162Q597 92 567 112Z");
  pottery(c);
  skin(c, "M378 469Q374 511 399 514Q433 515 497 453L421 442Z",
    "M383 453L493 452L413 504L359 500Z", "M391 500L431 483L404 514Z");
  nail(c, "M393 508Q397 481 427 488Q432 504 404 512Z", "M404 508L421 500");

  // Little fingers first. Their neighbours overlap them at the base of the bowl.
  skin(c, "M213 435Q230 489 292 494Q346 524 387 491Q405 478 372 450L343 437Z",
    "M178 390L382 425L394 490L331 516L268 472Z", "M203 432L351 463L282 473Z");
  skin(c, "M175 363Q178 411 197 440Q236 505 363 472Q393 463 366 430C337 390 264 437 230 353Z",
    "M111 328L380 389L359 431Q244 433 274 487L141 453Z", "M261 458Q311 400 366 434Z");
  skin(c, "M92 281Q117 370 120 390Q131 447 191 435Q217 435 294 411C349 409 326 343 279 347L239 354L201 293Z",
    "M93 279L265 326L258 367Q183 368 223 431L144 439Z", "M164 389C216 371 284 327 317 369Q254 360 186 417Z");
  skin(c, "M85 227Q48 253 97 326C119 365 166 350 222 366C268 377 257 322 230 306Q199 278 143 264L119 218Z",
    "M62 240Q98 221 142 246L164 272Q82 279 140 313L256 365L108 366Z", "M120 287Q182 254 252 327Q180 303 120 303Z");
  skin(c, "M91 149Q81 180 84 211Q74 290 117 261Q164 249 150 182",
    "M74 211L108 249L165 227L130 290L84 274Z", "M80 173Q108 154 136 202L157 135L99 130Z");
  skin(c, "M428 427Q387 447 419 469Q548 517 566 430Q531 420 493 421Q452 410 428 427Z",
    "M381 451Q481 422 569 474L561 499L400 497Z", "M425 461Q444 424 531 455Z");
  skin(c, "M557 334Q587 389 527 375L478 362C440 351 419 393 454 413Q578 494 613 414Q638 381 627 328Z",
    "M451 388Q557 454 584 408Q624 379 584 337L639 326L629 446L546 467L429 422Z", "M441 379Q465 345 534 380Q579 393 604 373Q594 417 541 405Z");
  skin(c, "M600 244Q611 304 555 290C489 279 480 332 526 342Q621 393 664 332Q715 295 675 224L628 172Z",
    "M505 314Q630 366 659 290L671 207L707 269L666 371L549 382Z", "M490 306C520 268 602 315 644 282Q679 285 653 315L571 321Z");
  skin(c, "M662 140Q719 216 640 294C614 321 579 265 604 188",
    "M658 158Q661 218 591 247L604 311L694 296L712 161Z", "M578 146Q648 192 598 253L652 182L620 104Z");

  nail(c, "M89 263Q78 204 117 199Q139 203 121 249Q113 260 89 263Z", "M90 260L118 249");
  nail(c, "M235 364Q181 342 191 326Q215 314 233 343L235 364Z", "M226 338L235 362");
  nail(c, "M318 395Q256 420 252 395Q248 356 305 365Z", "M303 368L316 395");
  nail(c, "M374 456Q309 487 309 450Q319 430 361 436Q373 441 374 456Z", "M362 437L373 456");
  nail(c, "M331 485Q345 465 378 469L387 490Q345 509 331 485Z", "M378 470L386 489");
  nail(c, "M637 296Q593 270 619 223C628 208 656 216 655 234Q655 266 637 296Z", "M614 275L636 293");
  nail(c, "M505 323Q525 284 556 311Q578 354 505 323Z", "M505 322L526 303");
  nail(c, "M446 399Q463 355 504 390Q511 437 446 399Z", "M447 398L465 379");
  nail(c, "M415 457Q431 428 467 449Q485 486 415 457Z", "M418 458L432 442");
  line(c, "M119 154Q142 98 202 94M527 68Q598 83 621 127M147 293Q176 274 215 308M517 303Q554 293 591 313", wash(cream, .74), 3.1);
  line(c, "M96 184L118 171M95 189L109 182M622 198Q637 196 645 204M625 189L646 197M152 313L147 324M288 447L293 466M297 444L300 455M497 451L492 467", wash(umber, .49), 1.6);
  line(c, "M134 311q-7 12 4 25M140 312q-6 9 0 16M177 388q-4 17 7 27M587 305q7 17 -3 31M579 312q5 13 -4 20M532 402l-4 18", wash(umber, .7), 2);
}

// A double wall, a short threaded neck and a broad lip.
function bottle(c: Pen) {
  const body = "M130 225Q91 222 81 285L76 325Q71 382 114 391L550 471L584 303Z";
  glaze(c, body, mix(pool, C.water, .54), [430, 345, 167, 119, pool, .87],
    [361, 287, 246, 37, C.water, .9], [165, 403, 162, 109, C.ink, .65]);
  line(c, body, blue, 5);
  line(c, "M135 234L555 309M128 380L561 457", frost, 8);
  fill(c, "M550 461L582 312L634 320L602 473Z", frost);
  for (let x = 583; x < 632; x += 13) line(c, `M${x} 317q-49 79 -32 148`, blue, 5);
  fill(c, oval(615, 396, 27, 79, .22), pool);
  line(c, oval(615, 396, 27, 79, .22), light, 6);
}

// The bands and engraved Saturn are on the near side of the glass.
function engraving(c: Pen) {
  line(c, "M503 291L472 454M520 295L489 457", blue, 9);
  c.save();
  c.translate(363, 349);
  c.rotate(.91);
  line(c, oval(0, 0, 53, 12), C.water, 4);
  fill(c, oval(0, 0, 29, 27), light);
  for (const y of [-14, -9, 3, 14]) line(c, `M-21 ${y}q21 6 42 0`, wash(amber, .67), 2.5);
  line(c, "M-52 0C-49 16 49 16 52 0", pool, 6);
  line(c, "M-52 0C-49 16 49 16 52 0", C.water, 3);
  c.restore();
}

function grip(c: Pen) {
  // https://pxhere.com/en/photo/714486, mirrored.
  skin(c, `M-8 23Q98 97 251 143Q301 152 317 179Q372 218 419 246
    C449 270 497 293 487 312Q482 325 468 313C420 264 395 285 347 263
    Q267 223 249 230Q205 252 207 257C218 292 266 338 236 365Q199 391 173 322
    Q163 282 145 279Q87 276 47 197L-8 184Z`,
    "M-4 68C53 159 85 122 152 219L200 322L238 330L235 399L0 296ZM200 240Q241 159 322 224L500 310L490 365L208 273Z",
    "M-4 6L338 128L506 306L311 204Q257 157 218 205C196 241 232 267 246 325L213 330L132 161L0 82Z");
  nail(c, "M198 342Q220 313 237 327Q259 361 220 367Q199 362 198 342Z", "M218 364Q238 364 241 348");
  line(c, "M169 292Q185 276 206 278M174 301Q193 284 210 287M187 303L200 295M360 227L351 239M367 229L358 244M437 269L430 278", wash(umber, .63), 2);
  const sleeve = "M-435 -215L121 91Q48 123 46 211L-446 193Z";
  glaze(c, sleeve, blue, [7, 68, 127, 77, C.membrane, .7], [41, 204, 115, 67, C.ink, .67]);
  line(c, sleeve, C.ink, 3);
  line(c, "M97 81Q32 111 30 207M87 77Q23 104 19 208", wash(C.water, .62), 3);
}

export function shard(c: Pen, x: number, y: number, s: number, turn: number) {
  if (s <= 0) return;
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.scale(s, s);
  const d = "M-41 -4L-22 -35L14 -39L38 -22L44 10L25 30L-3 39L-33 23Z";
  fill(c, d, frost);
  fill(c, "M-41 -4L-22 -35L14 -39L38 -22L7 -4Z", C.water);
  fill(c, "M7 -4L38 -22L44 10L25 30L-3 39Z", mix(C.reporterA, C.water, .36));
  fill(c, "M-41 -4L-23 -1L-16 26L-33 23ZM8 -4L13 -38L21 -34Z", wash(C.reporterA, .44));
  line(c, "M-40 -4L7 -4L38 -22M7 -4L-3 39M-18 19L-22 6L-29 4M24 -11L31 -1L27 11", C.water, 2.6);
  line(c, d, C.water, 3.2);
  line(c, "M-34 24L-3 39L25 30L44 10", blue, 1.7);
  for (const [u, v, r] of [[-7, 6, 3.7], [-12, 12, 1.9], [16, -15, 2.3], [27, -17, 1.3], [13, 22, 1.5]]) dot(c, u, v, r, C.paper);
  c.restore();
}

function tip(c: Pen, angle: number, x: number, y: number, flight: number) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(.68, .68);
  c.translate(-340, -331);
  c.drawImage(cached("flask", () => plate(657, 490, bottle)), 0, 0, 657, 490);
  if (flight <= 0) {
    const roll = clamp(1 + flight / .88);
    const slide = roll * roll * (2.73 - 1.73 * roll);
    const x = lerp(144, 699, slide), y = lerp(329, 414, slide) + 14 * Math.sin(Math.PI * slide) ** 2;
    // See the ice through the body and the open mouth, never through the
    // solid threaded neck. Beyond the mouth it passes in front of the far lip.
    const clear = oval(615, 396, 24, 76, .22);
    clear.addPath(new Path2D("M76 221L566 304L532 464L75 383ZM635 306L825 338L782 516L595 481Z"));
    c.save();
    c.clip(clear);
    shard(c, x, y, 1.19, slide * 2.1 - 1.79);
    c.restore();
  }
  engraving(c);
  line(c, "M631 319C599 316 571 468 598 474", frost, 10);
  line(c, "M632 320C600 317 572 469 599 475", C.water, 4);
  c.drawImage(cached("pour", () => plate(962, 615, p => { p.translate(455, 223); grip(p); })), -455, -223, 962, 615);
  c.restore();
}

function bowl(c: Pen, y: number, thaw: number, drop: number, t: number) {
  c.save();
  c.translate(180, y - 152);
  c.scale(.8, .8);
  c.drawImage(cached("wool", () => plate(1230, 510, p => { p.translate(240, 106); sleeves(p); })), -240, -106, 1230, 510);
  c.drawImage(cached("cup", () => plate(750, 540, holding)), 0, 0, 750, 540);
  if (drop > 0) {
    // One shard on the dry clay. Its foot stays put as the top sinks
    // and the meltwater spreads out from underneath it.
    const ice = 1 - thaw;
    const x = 402 - 7 * thaw, level = 229;
    c.save();
    c.clip(new Path2D("M0 -600H750V165L581 166C579 213 491 254 363 257C245 265 168 239 173 191H0Z"));
    const radius = 66 * Math.sqrt(thaw);
    faded(c, ease(thaw, 0, .08), () => {
      const water = oval(x, level, radius, radius * .28, -.041);
      c.clip(water);
      fill(c, water, pool);
      fill(c, oval(x, level, radius * .9, radius * .22, -.046), wash(C.reporterA, .29));
      line(c, water, frost, 2.2);
      line(c, `M${x - radius * .81} ${level + 5}q7 4 20 4M${x + radius * .46} ${level - 9}q11 0 15 3`,
        wash(C.water, .78 + .16 * Math.sin(t * 2)), 1.9);
    });
    // (699, 414) in the tipped flask is (347.5, 74.5) here, clear of both lips.
    c.translate(lerp(347.5, x, drop), lerp(74.5, level - 23 * ice, drop * (.18 + .82 * drop)));
    shard(c, 0, 0, 1.012 * ice, .47 + .14 * thaw);
    c.restore();
  }
  c.restore();
}

function backdrop(c: Pen) {
  c.drawImage(ground("night"), 0, 0, 960, 540);
  bloom(c, 450, 117, 645, 238, C.machine, .56, 26);
  const scarf = "M139 -24C185 155 370 178 550 283L837 -21Z";
  glaze(c, scarf, mix(red, C.ink, .55), [382, 94, 210, 147, red, .78]);
  fill(c, "M204 -18Q392 168 643 51Q432 194 255 96L368 165Z", wash(umber, .57));
  line(c, "M310 55Q474 151 747 -15M285 70Q346 112 400 119", wash(amber, .45), 3.5);
  for (let i = 0; i < 5; i++) {
    const y = 265 + 86 * i;
    glaze(c, `M0 ${y}l960 -54v86l-960 54Z`, mix(umber, C.ink, .52),
      [456, y, 445, 68, amber, .29], [83, y + 37, 245, 54, C.ink, .56]);
    line(c, `M0 ${y}l960 -54`, C.ink, 4);
    line(c, `M0 ${y + 3}l960 -54`, wash(cream, .32), 2);
  }
}

export function cup(c: Pen, t: number, m: Moments, last: boolean) {
  const h = (zh: string, en: string) => m("harbor", zh, en);
  const gift = h("一位，带来一只", "The other has brought"), pour = h("她们把冰", "They tip the ice");
  const wait = h("等它化", "and wait for it"), ask = h("回来的那位问", "The one who's come back");
  const sing = h("留下的那位", "So the one who stayed");
  const sliver = m("form", "冰快化完了", "The ice is almost gone");
  const more = m("form", "你把刚才那句", "sing that line again");
  const turn = ease(t, pour, .92), shift = ease(t, gift, 1.64);
  // The neck clears the bowl first. The ice then leaves with some
  // horizontal speed, continuing its arc under gravity in bowl coordinates.
  const flight = t - pour - 1.39;
  const drop = clamp(flight / .39), away = ease(flight, .15, 1.1);
  const touch = ease(t, Math.max(wait, pour + 2.29), 1.53);
  const landed = Math.max(wait, pour + 1.78);
  const thaw = last ? lerp(.78, 1, ease(t, sliver + .59, (more - sliver) * .56)) :
    .62 * clamp((t - landed) / (sing - landed));
  const settle = ease(t, ask, 2.6);
  const scale = last ? 1.98 + .24 * ease(t, sliver, 2.55) : 1 + .21 * (1 - shift) + .09 * settle;
  c.drawImage(cached("counter", () => plate(960, 540, backdrop)), 0, 0, 960, 540);
  camera(c, 480, last ? 224 : 270, scale, () => {
    const sway = 1.9 * Math.sin(t * 1.7);
    const y = 275 - 68 * touch + sway + 26 * (1 - shift);
    faded(c, ease(t, gift, .96), () => bowl(c, y, thaw, drop, t));
    if (away < 1) {
      tip(c, -1.24 + .63 * shift + .77 * turn - .56 * away,
        463 - 237 * shift - 542 * away, 277 - 129 * shift - 60 * turn - 120 * away + sway, flight);
    }
  });
}
