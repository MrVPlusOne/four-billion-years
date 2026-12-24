// One note left, and just enough power for the receiver.
// The pose, bill, wing and grip follow Keenan Adams's Carolina Wren (USFWS, public domain).
// https://www.fws.gov/media/carolina-wren
import { bloom, brushRandom, dot, fill, grain, line, type Pen } from "../../sims/illustration";
import { C, W, shelve, wash } from "../kit";
import { dark, night, sun, tooth, view, words, type Tongue } from "../thumbnail-kit";

const black = "#080e1b", blue = "#103653", teal = "#167a8b", aqua = "#64e1e0", ice = "#dbffff";
const bronze = "#502828", brass = "#ce772d", honey = "#ffcc67", light = "#fff7d0", fire = "#ff451b";

export function paint(c: Pen, lang: Tongue) {
  shelve("thumb-last-singer");
  c.save();
  c.lineCap = c.lineJoin = "round";
  sky(c);
  // Coordinates on the 1335 × 890 photograph. Both feet stay fixed to the same ridge.
  c.save();
  if (view.tall) c.transform(.866, 0, 0, .866, 310, -39);
  else c.transform(.683, 0, 0, .683, 366, 30);
  tail(c);
  rock(c);
  feet(c);
  body(c);
  wing(c);
  ember(c);
  antenna(c);
  head(c);
  c.restore();
  tooth(c, .14);
  c.translate(136, -26);
  if (view.tall) c.transform(1.12, 0, 0, 1.14, -72, -48);
  if (lang === "zh") words(c, 0, [["最后一个", 89], ["念头", 170, 0, sun]]);
  else {
    c.translate(0, -51);
    c.scale(.93, 1.2);
    words(c, 0, [["THE LAST", 82], ["THOUGHT", 83, 0, sun]]);
  }
  c.restore();
}

function tint(c: Pen, path: Path2D | string, g: CanvasGradient, ...inks: string[]) {
  inks.forEach((ink, i) => g.addColorStop(i / (inks.length - 1), ink));
  c.fillStyle = g;
  c.fill(typeof path === "string" ? new Path2D(path) : path);
}

function glow(c: Pen, x: number, y: number, rx: number, ry: number, ink: string, opacity: number) {
  c.save();
  c.translate(x, y);
  c.scale(rx, ry);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, wash(ink, opacity));
  g.addColorStop(.45, wash(ink, .32 * opacity));
  g.addColorStop(1, wash(ink, 0));
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}

function sky(c: Pen) {
  dark(c, blue, 748, 215);
  const g = c.createLinearGradient(0, view.top, 0, 480);
  g.addColorStop(0, wash(black, .88));
  g.addColorStop(.45, wash(night, .89));
  g.addColorStop(.75, wash(night, .8));
  g.addColorStop(1, blue);
  c.fillStyle = g;
  c.fillRect(0, view.top, W, view.height);
  glow(c, 793, 269, 318, 376, "#227a98", .77);
  glow(c, 673, 337, 199, 284, "#007586", .63);
  glow(c, 685, 423, 364, 134, "#628ba7", .46);
  glow(c, 370, 439, 420, 66, "#8b2547", .68);
  glow(c, 291, 265, 336, 288, night, 1);
  glow(c, 372, 348, 244, 92, night, 1);
  if (view.tall) {
    const rand = brushRandom(213);
    for (let i = 0; i < 155; i++) {
      const x = W * rand(), depth = rand(), y = view.top + depth * 332;
      const r = .35 + 1.1 * rand() ** 4, strength = (.25 + .29 * r) * (1 - depth ** 2);
      if (r > 1) glow(c, x, y, 6, 6, aqua, .25 * strength);
      dot(c, x, y, r, wash(ice, strength));
    }
  }
  glow(c, 370, 437, 330, 34, "#ff361a", .71);
  glow(c, 370, 431, 98, 63, "#e8200f", .96);
  glow(c, 370, 431, 54, 43, fire, .91);
  c.save();
  c.translate(370, 431);
  const star = disc(c, 16, "#f1342a", "#ff7451", "#ff311b");
  c.clip(star);
  bloom(c, 6, -5, 9, 6, fire, .45, 28);
  bloom(c, -2, 4, 13, 6, honey, .17, 34);
  grain(c, star, .31);
  c.restore();
  // The red dwarf grazes the rim of an airless world.
  const rim = "M-6 497Q392 382 975 504";
  const land = new Path2D(rim + "V658H-6Z");
  tint(c, land, c.createLinearGradient(0, 437, 0, 561), "#682a39", "#182035", black);
  c.save();
  c.clip(land);
  const rand = brushRandom(153);
  for (let i = 0; i < 3; i++) {
    const y = 445 + i * 19, points = [-14,661];
    for (let x = -17; x < 982; x += 13 + 46 * rand()) {
      points.push(x, y + .000356 * (x - 375) ** 2 - rand() ** 2 * (7 + 9 * i));
    }
    shale(c, ["#462338", "#232032", "#101627"][i], ...points, 991,661);
  }
  for (let i = 0; i < 340; i++) {
    const x = 710 * rand(), d = rand() ** 2 * 79, y = 437 + .00032 * (x - 352) ** 2 + d;
    const h = 2 + rand() * (14 + .35 * d);
    fill(c, `M${x} ${y}l${h} ${(x - 370) * h * .0006}l${-h * .8} ${-rand() * 2.3}Z`, wash(i % 3 ? black : "#c75144", .03 + .31 * rand()));
  }
  if (view.tall) {
    // Only the sunward edges of the nearer ridges still catch the red light.
    shale(c, "#231b2d", -23,564, 94,549, 120,553, 178,537, 241,544, 381,516, 518,539, 618,526, 623,669, -24,665);
    shale(c, "#12192b", -23,579, 74,554, 126,557, 178,539, 247,546, 353,521, 408,533, 489,524, 621,543, 623,669, -24,665);
    shale(c, "#0a1121", -35,558, 67,574, 94,567, 154,589, 212,577, 253,583, 391,552, 482,572, 627,539, 623,669, -24,665);
    for (let i = 0; i < 145; i++) {
      const x = 628 * rand() - 55, y = 528 + rand() * 114;
      const d = 12 + 74 * rand(), rise = (x - 370) * d * .0008;
      shale(c, wash(i % 4 ? "#365573" : "#b45547", .04 + .14 * rand()),
        x,y, x + d * .52,y + rise * .59 - 3, x + d,y + rise, x + d * .38,y + rise * .4);
    }
  }
  glow(c, 370, 437, 237, 28, fire, .68);
  line(c, rim, wash("#ff6950", .36), 2.1);
  glow(c, 370, 438, 274, 8, "#ff4826", .47);
  c.restore();
  glow(c, 372, 438, 127, 6, "#ff6627", .83);
  glow(c, 372, 440, 58, 3, honey, .7);
}

// Inside the clipped panel, stain the metal before rubbing the high points bright.
function patina(c: Pen, shape: Path2D, x: number, y: number, w: number, h: number, warm = false) {
  const rand = brushRandom(x + 11 * y);
  for (let i = 0; i < 75; i++) {
    const u = x + rand() * w, v = y + rand() * h;
    const pigment = i % 3 ? (warm ? honey : aqua) : (warm ? bronze : black);
    bloom(c, u, v, w * (.015 + .15 * rand()), h * (.018 + .085 * rand()), pigment, .03 + rand() * .09, i + 130);
  }
  for (let i = 0; i < 305; i++) {
    const u = x + w * rand(), v = y + h * rand();
    dot(c, u, v, .3 + 1.5 * rand() ** 5, wash(i % 3 ? black : light, .1 + .28 * rand()));
  }
  // Hairline abrasion follows the grain of the rolled metal.
  for (let i = 0; i < 108; i++) {
    const u = x + rand() * w, v = y + rand() * h;
    const d = 1 + 19 * rand() ** 3, slope = .15 + .72 * rand();
    for (let j = 0; j < 3; j++) {
      const b = v + j * rand() * 1.8;
      line(c, `M${u} ${b}l${d} ${d * slope}`, wash(j ? black : light, .06 + rand() * .31), .49);
    }
  }
  grain(c, shape, .36);
}

function disc(c: Pen, r: number, ...inks: string[]) {
  const p = new Path2D();
  p.arc(0, 0, r, 0, Math.PI * 2);
  tint(c, p, c.createLinearGradient(-.83 * r, -.6 * r, .64 * r, .8 * r), ...inks);
  return p;
}

function socket(c: Pen, x: number, y: number, r: number) {
  c.save();
  c.translate(x, y);
  c.scale(r / 40, r / 40);
  glow(c, 9, 14, 51, 47, black, .97);
  dot(c, 1, 1, 43, black);
  disc(c, 40, honey, light, brass, bronze, honey, bronze, "#f3a341");
  disc(c, 36, bronze, brass, light, brass, bronze, black, honey);
  dot(c, 0, 0, 31, black);
  const rand = brushRandom(986);
  for (let i = 0; i < 94; i++) {
    const a = rand() * Math.PI * 2, arc = new Path2D();
    arc.arc(0, 0, 32 + 8 * rand(), a, a + rand() * .32);
    line(c, arc, wash(i % 3 ? black : light, .12 + .28 * rand()), .24 + .42 * rand());
  }
  line(c, "M-39 -2A39 39 0 0 1 -2 -39M15 36Q28 31 33 22", light, 1.6);
  c.restore();
}

function screw(c: Pen, x: number, y: number, r: number) {
  c.save();
  c.translate(x, y);
  dot(c, 0, 1, r * 1.24, black);
  disc(c, r, honey, light, brass, bronze, honey);
  c.rotate((x + y) % 3);
  c.scale(r, r);
  line(c, "M-.78 0H.78", black, .31);
  c.restore();
}

function tail(c: Pen) {
  const tail = new Path2D("M558 549Q620 649 629 747L693 751L652 530Z");
  line(c, tail, black, 8);
  tint(c, tail, c.createLinearGradient(598, 660, 676, 647), aqua, blue, black, teal);
  c.save();
  c.clip(tail);
  line(c, "M562 607L676 575M579 640L699 607M591 704L700 673", wash(aqua, .29), 12);
  line(c, "M617 561L658 721M646 566L679 704", black, 9);
  line(c, "M617 561L658 721M646 566L679 704", brass, 3.5);
  glow(c, 652, 577, 93, 100, black, .95);
  grain(c, tail, .34);
  c.restore();
}

// Flakes of basalt. Break the edge of each plane into successively smaller chips.
function shale(c: Pen, ink: string, ...points: number[]) {
  const rand = brushRandom(Math.abs(points[0] + points[1] * 61)), path = new Path2D();
  function chip(x: number, y: number, u: number, v: number) {
    const d = Math.hypot(u - x, v - y);
    if (d < 3) return path.lineTo(u, v);
    const m = Math.min(9, .24 * d);
    const a = (x + u) * .5 + m * (rand() - .5), b = (y + v) * .5 + m * (rand() - .5);
    chip(x, y, a, b);
    chip(a, b, u, v);
  }
  path.moveTo(points[0], points[1]);
  for (let i = 0; i < points.length; i += 2) {
    const j = (i + 2) % points.length;
    chip(points[i], points[i + 1], points[j], points[j + 1]);
  }
  path.closePath();
  fill(c, path, ink);
  return path;
}

function rock(c: Pen) {
  const ochre = "#d36b41", mauve = "#624253", slate = "#365573", frost = "#6098ac";
  c.save();
  const ledge = shale(c, black, -136,940, -75,862, 20,826, 48,791, 172,735, 183,690, 247,671, 279,648, 342,622,
    388,579, 422,570, 467,597, 476,624, 507,686, 596,700, 668,675, 708,648, 778,657, 848,739, 988,770, 1010,933);
  c.clip(ledge);
  glow(c, 286, 678, 453, 238, slate, .84);
  shale(c, slate, 64,703, 308,562, 368,641, 276,714, 292,687, 91,779);
  shale(c, mauve, 146,703, 377,562, 446,582, 365,655, 302,663, 243,701, 281,669);
  shale(c, ochre, 118,692, 363,574, 439,555, 413,594, 361,619, 318,631, 287,655);
  shale(c, honey, 203,678, 404,549, 435,567, 377,591, 328,625);
  shale(c, black, 190,692, 213,689, 195,713, 350,634, 307,685, 320,654, 218,715, 125,826, 139,731);
  shale(c, blue, 439,588, 474,590, 524,712, 503,766, 393,743, 410,647);
  shale(c, slate, 412,577, 473,623, 459,683, 390,715, 367,712, 401,678, 397,646, 379,641, 397,590);
  shale(c, mauve, 409,574, 464,622, 445,613, 398,660, 416,624, 381,654, 407,614, 391,583);
  shale(c, "#303441", 111,817, 265,706, 342,687, 413,657, 457,672, 366,755, 302,739);
  shale(c, "#a96445", 117,783, 263,705, 337,681, 325,696, 301,703, 315,701, 267,717, 181,783);
  shale(c, black, 316,757, 387,691, 415,726, 393,803, 690,940, 131,966);
  shale(c, slate, 377,755, 411,681, 457,663, 484,687, 440,756, 421,721, 363,824);
  shale(c, frost, 398,686, 441,658, 483,678, 440,682, 409,703);
  shale(c, black, 456,671, 539,686, 604,717, 420,863, 436,798, 498,730);
  shale(c, slate, 498,743, 716,632, 800,657, 724,699, 686,748, 691,703, 555,781);
  shale(c, blue, 526,769, 658,685, 596,758, 628,739, 509,828);
  shale(c, frost, 601,701, 716,613, 821,652, 759,689, 717,670, 698,691, 700,674);
  shale(c, blue, 728,698, 781,652, 804,713, 866,770, 825,765, 762,703, 744,782);
  const rand = brushRandom(831);
  for (let i = 0; i < 460; i++) {
    const x = 46 + 802 * rand(), y = 562 + 288 * rand();
    const u = -(10 + rand() * 70), v = -u * (.49 + .43 * rand());
    const ink = i % 3 ? black : x < 378 ? honey : frost;
    for (let j = 0; j < 4; j++) {
      line(c, `M${x + j * 4} ${y + rand() * 11}l${u} ${v}`, wash(ink, .03 + .21 * rand()), .5 + 3.4 * rand() ** 3);
    }
  }
  glow(c, 378, 598, 156, 57, fire, .46);
  glow(c, 461, 615, 95, 49, black, .85);
  glow(c, 437, 674, 109, 44, black, .87);
  grain(c, ledge, .46);
  c.restore();
}

function feet(c: Pen) {
  // Blades taper round the rock like the claws curled round the perch.
  for (const claw of [
    "M414 557L438 570C405 581 391 564 382 610Q358 560 414 557Z",
    "M430 571C405 583 389 593 395 639Q384 651 401 666Q381 660 383 638C371 593 387 570 430 561Z",
    "M427 570Q478 580 481 599Q493 613 475 636Q478 617 466 606Q463 584 427 579Z",
    "M458 650Q378 663 395 703Q395 678 462 666Z",
    "M454 655Q393 668 402 716L415 726Q399 690 463 668Z",
    "M449 666Q468 669 480 700L486 725Q503 710 494 697Q483 661 458 656Z"
  ]) {
    line(c, claw, black, 4);
    tint(c, claw, c.createLinearGradient(391, 575, 497, 698), brass, bronze, black, honey, bronze, "#a45b34", black);
  }
  line(c, "M384 625Q379 585 404 576M374 596Q371 565 401 565M396 684Q401 666 450 658M409 695Q415 679 434 673", honey, 2.8);
  line(c, "M407 585L402 576M398 598L385 594M383 607L393 610M401 681L395 675M416 677L426 683M477 690L490 682", black, 3);
  const leg = "M542 570L466 651";
  line(c, leg, black, 25);
  line(c, leg, brass, 20);
  line(c, leg, bronze, 13);
  line(c, "M538 568L462 649", honey, 5);
  line(c, "M537 569L508 600M488 621L477 633", light, 2);
  line(c, "M492 607L509 624M479 620L496 637", black, 6);
  line(c, "M490 606L507 623M477 619L494 636", honey, 3);
  socket(c, 460, 655, 19);
  screw(c, 460, 655, 10);
}

function body(c: Pen) {
  const belly = new Path2D("M256 119C261 159 228 203 279 259Q303 284 303 340C304 421 337 503 404 552Q463 603 538 585Q589 597 630 583L558 310Q480 207 474 164Z");
  line(c, belly, black, 6);
  tint(c, belly, c.createLinearGradient(303, 347, 518, 276), honey, brass, bronze, black, blue, brass);
  c.save();
  c.clip(belly);
  glow(c, 330, 258, 204, 99, honey, .83);
  glow(c, 506, 536, 142, 140, "#075773", .79);
  glow(c, 340, 496, 200, 61, bronze, .94);
  glow(c, 333, 438, 72, 201, fire, .92);
  line(c, "M255 201Q321 295 495 188", bronze, 32);
  line(c, "M249 191Q323 279 495 176", black, 32);
  line(c, "M248 193Q320 288 482 190", honey, 6);
  line(c, "M242 192Q302 302 493 201", light, 5);
  fill(c, "M245 195Q269 251 332 252L349 312L300 291L303 398L246 365Z", wash(light, .59));
  fill(c, "M300 421Q336 495 410 486L433 527Q360 527 300 421M363 523Q426 571 485 559Q455 585 389 571Z", wash(honey, .36));
  for (let i = 0; i < 3; i++) {
    c.save();
    c.translate(7 * i, 17 * i);
    const vent = "M285 245Q318 267 374 263Q375 274 357 275Q306 275 285 245";
    fill(c, vent, bronze);
    fill(c, "M297 255Q321 269 364 266Q355 277 297 255", black);
    line(c, "M291 253Q317 281 367 275", honey, 2.6);
    c.restore();
  }
  line(c, "M304 413Q353 518 503 454M364 523Q438 593 578 521", black, 6);
  line(c, "M305 417Q354 523 504 459M365 528Q439 598 579 526", brass, 3);
  line(c, "M325 452Q371 507 445 509L486 558", bronze, 7);
  line(c, "M325 453Q359 502 444 514L477 553", honey, 2);
  // Closely spaced cuts turn under the curved seam at the belly.
  for (let i = 0; i < 57; i++) {
    const x = 373 + i * 3.8, y = 538 + (x - 373) * .59 - .003 * (x - 373) ** 2;
    line(c, `M${x} ${y}q3 12 11 25`, wash(i % 4 ? black : honey, .38), .83);
  }
  patina(c, belly, 271, 202, 259, 363, true);
  glow(c, 388, 363, 163, 196, "#ee2307", .88);
  glow(c, 358, 550, 110, 78, "#ff7642", .85);
  fill(c, "M278 230Q272 253 301 283L319 321L307 430L266 295Z", wash(light, .71));
  c.restore();
  line(c, "M256 119C261 159 228 203 279 259Q303 284 303 340C304 421 337 503 404 552", honey, 6);
  line(c, "M260 212Q265 239 279 259Q303 284 303 340Q304 391 317 420M330 462Q347 495 367 515", light, 3);
  screw(c, 389, 457, 6);
  screw(c, 450, 540, 8);
  screw(c, 367, 254, 5);
}

// Brass leading edges wrap round overlapping leaves of blue enamel.
function wing(c: Pen) {
  const blade = new Path2D("M399 244Q456 187 537 287L630 397Q697 485 668 561L674 604Q599 544 546 507Q431 425 389 332Q372 275 399 244Z");
  line(c, blade, black, 9);
  tint(c, blade, c.createLinearGradient(401, 367, 574, 269), black, blue, teal, aqua, blue);
  c.save();
  c.clip(blade);
  // Parallel narrow flight feathers meet at the trailing tip.
  const rand = brushRandom(824);
  for (let i = 0; i < 6; i++) {
    const x = 436 + i * 19, y = 387 - i * 13;
    const u = 676 - .45 * i * i, v = 606 - 17 * i;
    const path = new Path2D(`M${x - 32} ${y - 81}Q${x + 59} ${y + 102} ${u} ${v}Q${u - 42} ${v - 153} ${x - 32} ${y - 81}Z`);
    line(c, path, black, 9);
    tint(c, path, c.createLinearGradient(x + 53, y + 74, x + 122, y + 2), blue, teal, blue, black);
    c.save();
    c.clip(path);
    for (let j = 0; j < 46; j++) {
      const t = .4 + j * .013, s = 1 - t;
      const a = s * s * (x - 32) + 2 * s * t * (x + 59) + t * t * u;
      const b = s * s * (y - 81) + 2 * s * t * (y + 102) + t * t * v;
      line(c, `M${a} ${b}l${18 + rand() * 15} ${5 + rand() * 5}`, wash(j % 3 ? aqua : black, .29), .56 + rand() * 1.1);
    }
    c.restore();
    line(c, path, brass, 3.7);
    line(c, `M${x - 32} ${y - 81}Q${x + 59} ${y + 102} ${u} ${v}`, wash(light, .78), 1.65);
  }
  glow(c, 514, 435, 97, 76, black, .82);
  // A shorter row overlaps the shafts. Let each leaf catch the sky separately.
  for (const [x, y, angle, length] of [[432,332,-.81,159],[459,318,-.84,175],[486,305,-.78,170],[515,299,-.72,156],[537,292,-.62,137]]) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(1, length / 166);
    const vane = new Path2D("M-32 0Q-44 101 -4 163Q0 169 5 163Q38 113 31 -7Z");
    line(c, vane, black, 9);
    tint(c, vane, c.createLinearGradient(-34, 98, 31, 98), black, blue, teal, aqua, blue);
    line(c, vane, brass, 4);
    line(c, "M-31 23Q-35 108 -4 163Q0 169 5 163", honey, 1.7);
    fill(c, "M16 56Q24 77 13 121L10 122L12 103L7 115Z", wash(ice, .48));
    line(c, "M-7 53Q-11 116 1 149", wash(black, .7), 2.5);
    line(c, "M-5 69Q-8 109 1 137", wash(aqua, .8), 1.4);
    c.restore();
  }
  // The shoulder cap echoes the outline of the wren's spotted coverts.
  const cap = new Path2D("M378 281Q398 184 492 215L563 282Q593 363 543 395Q483 434 414 361Z");
  glow(c, 505, 384, 115, 55, black, .81);
  line(c, cap, black, 17);
  tint(c, cap, c.createRadialGradient(455, 230, 4, 443, 263, 184), ice, aqua, teal, blue, black);
  line(c, cap, brass, 8);
  line(c, cap, honey, 2);
  fill(c, "M404 251Q467 192 543 293Q467 230 443 255L440 247ZM514 254Q549 277 558 317L548 305L542 287Z", wash(ice, .58));
  glow(c, 451, 377, 99, 93, fire, .62);
  fill(c, "M467 388Q543 426 564 342Q554 424 467 388", wash(aqua, .67));
  for (const [x, y] of [[499,387],[522,385],[542,374],[553,355],[556,329]]) screw(c, x, y, 4);
  patina(c, blade, 385, 218, 311, 372);
  glow(c, 644, 577, 251, 109, black, .81);
  glow(c, 497, 326, 107, 108, black, .86);
  c.restore();
  line(c, blade, bronze, 4);
  line(c, "M411 235Q461 197 537 287L630 397Q697 485 668 561", aqua, 3.6);
  fill(c, "M437 402Q554 513 674 604Q535 506 437 402", brass);
  fill(c, "M548 302Q632 385 658 447Q615 384 548 302", wash(ice, .85));
  // A glimpse of the gear just below the cap, behind the shoulder pivot.
  c.save();
  c.translate(488, 307);
  c.rotate(-.22);
  c.scale(.95, 1);
  socket(c, 0, 0, 56);
  const teeth = new Path2D();
  for (let i = 0; i < 18; i++) {
    for (const [u, r] of [[-.5,35],[-.29,35],[-.21,42],[.21,42],[.29,35]]) {
      const a = (i + u) * Math.PI / 9;
      teeth.lineTo(r * Math.cos(a), r * Math.sin(a));
    }
  }
  teeth.closePath();
  tint(c, teeth, c.createLinearGradient(-29, -27, 27, 32), honey, brass, bronze, "#a3561f", light, brass);
  line(c, teeth, honey, 1.5);
  dot(c, 0, 0, 27, black);
  for (let i = 0; i < 6; i++) {
    c.rotate(Math.PI / 3);
    line(c, "M0 0L0 27", brass, 7);
    line(c, "M-2 0L-2 27", honey, 2);
  }
  disc(c, 18, light, brass, bronze, honey);
  screw(c, 0, 0, 11);
  c.restore();
}

function ember(c: Pen) {
  c.save();
  glow(c, 391, 379, 83, 103, black, .8);
  c.translate(380, 365);
  c.rotate(-.33);
  c.scale(.81, 1);
  socket(c, 0, 0, 78);
  disc(c, 62, bronze, black, "#90200e", honey, light);
  const glass = disc(c, 56, "#500e22", "#a32016", fire, "#9b1b13", "#470f1b");
  c.save();
  c.clip(glass);
  glow(c, -17, 14, 62, 71, "#ff8e0d", .95);
  const rand = brushRandom(78);
  for (let i = 0; i < 113; i++) {
    const a = rand() * 6.28, r = rand() * 50;
    bloom(c, r * Math.cos(a), r * Math.sin(a), 3 + rand() * 9, rand() * 6, i % 3 ? honey : bronze, .21, i + 4);
  }
  glow(c, 0, 3, 55, 59, "#ff9f06", .96);
  glow(c, -3, 1, 34, 43, light, 1);
  // One live coal, cooling to garnet at the edge of the glass.
  for (let i = 0; i < 78; i++) {
    const a = 6.28 * rand(), r = rand() * 24;
    const x = r * Math.cos(a), y = 3 + r * Math.sin(a);
    bloom(c, x, y, rand() * 7, rand() * 14, r < 17 ? C.card : honey, .5, i + 21);
  }
  glow(c, -3, -2, 29, 30, C.card, 1);
  fill(c, "M-15 9Q-22 -3 -9 -6L-6 -14Q0 -22 5 -13L9 -4Q22 0 12 9L1 16Q-4 19 -15 9", C.card);
  fill(c, "M-55 4Q-60 -51 -2 -54Q-43 -42 -47 -11ZM25 -48Q50 -35 53 -14L35 -20Z", wash(light, .67));
  fill(c, "M-35 31Q-1 69 41 24Q8 71 -35 31", wash(honey, .8));
  line(c, "M-48 -5Q-46 -28 -26 -39M-47 9L-48 3M6 52Q31 45 43 28", wash(light, .8), 1.8);
  c.restore();
  line(c, "M-78 4Q-78 -54 -30 -71M6 77A77 77 0 0 0 72 26", light, 2.5);
  c.restore();
  // Light carried by the glass spills onto the breast and under the raised wing.
  c.save();
  c.globalCompositeOperation = "screen";
  glow(c, 380, 366, 145, 172, "#ff3b00", 1);
  glow(c, 377, 368, 85, 102, "#ff6400", 1);
  glow(c, 378, 362, 72, 50, "#ffbf1c", .84);
  c.restore();
}

function antenna(c: Pen) {
  // A hinged arm carries the folded telescoping whip.
  const arm = "M403 109L507 80", mast = "M507 80L593 6";
  line(c, arm, black, 23);
  line(c, arm, brass, 18);
  line(c, arm, bronze, 11);
  line(c, "M403 103L507 74", light, 4);
  line(c, "M429 102L505 81", teal, 5);
  line(c, mast, black, 13);
  line(c, mast, honey, 9);
  line(c, mast, bronze, 5);
  line(c, "M507 77L591 4", light, 3);
  const sleeve = "M508 79L547 46";
  line(c, sleeve, bronze, 16);
  line(c, sleeve, brass, 13);
  line(c, "M508 76L546 43", light, 5);
  line(c, "M536 43L549 58M541 39L554 54", bronze, 4);
  line(c, "M536 43L544 52M541 39L549 48", honey, 3);
  socket(c, 507, 80, 17);
  screw(c, 507, 80, 8);
  c.save();
  c.translate(593, 6);
  dot(c, 0, 0, 19, black);
  disc(c, 17, light, honey, brass, bronze, blue, aqua);
  glow(c, -6, -7, 13, 12, light, 1);
  fill(c, "M-15 -4Q-12 -17 1 -15L-6 -10L-10 -5Z", C.card);
  line(c, "M-14 7Q-7 19 6 15", honey, 2);
  c.restore();
}

function head(c: Pen) {
  const crown = new Path2D("M272 77Q310 48 375 67C428 78 477 132 479 167Q473 207 408 222Q287 240 254 185Q252 163 256 122L282 114Z");
  line(c, crown, black, 9);
  tint(c, crown, c.createRadialGradient(305, 69, 0, 328, 85, 158), ice, aqua, teal, blue, black);
  c.save();
  c.clip(crown);
  glow(c, 351, 177, 127, 73, "#202345", .97);
  glow(c, 257, 184, 63, 105, honey, .78);
  glow(c, 470, 143, 41, 122, teal, .67);
  // The wren's white eyebrow, fired into the enamel.
  const brow = "M275 83Q307 49 393 96Q443 124 463 163Q432 136 381 115Q303 79 275 109Z";
  tint(c, brow, c.createLinearGradient(302, 76, 448, 150), light, C.paper, "#b1dddc", teal);
  fill(c, "M278 80Q315 39 402 81Q341 61 309 77L293 82ZM357 73Q395 74 427 110Q403 92 358 79Z", wash(ice, .73));
  const cheek = "M249 109Q316 147 362 115Q352 170 292 187Q261 194 248 187Z";
  tint(c, cheek, c.createLinearGradient(250, 138, 344, 171), light, honey, brass, bronze);
  line(c, "M251 185Q340 186 362 115Q316 147 249 109M377 65Q472 134 449 207", black, 3);
  line(c, "M251 183Q336 184 360 118M381 65Q474 133 453 202", honey, 2.5);
  patina(c, crown, 254, 61, 222, 169);
  fill(c, "M263 136Q279 144 311 147Q289 156 267 149ZM318 67Q335 60 359 66Q334 65 319 73Z", wash(light, .72));
  fill(c, "M272 193Q346 248 470 181Q383 243 303 212Z", wash(aqua, .53));
  fill(c, "M358 151Q389 138 425 171Q397 150 358 151M364 161Q396 150 422 180Q389 157 364 161M366 171Q397 165 417 189Q390 172 366 171", wash(black, .67));
  line(c, "M364 155Q392 149 415 167M373 164Q389 162 405 172M375 174Q388 173 399 180", wash(aqua, .38), 1);
  glow(c, 289, 216, 110, 86, "#f76520", .5);
  glow(c, 442, 122, 77, 97, aqua, .23);
  glow(c, 331, 116, 75, 65, black, .85);
  c.restore();
  line(c, crown, brass, 3);
  line(c, "M271 77Q310 48 375 67M255 137Q252 166 254 185Q267 206 293 214", light, 4);
  fill(c, "M377 68Q444 83 477 153Q443 91 377 68", ice);
  screw(c, 427, 144, 6);
  screw(c, 396, 205, 5);
  bill(c);
  eye(c);
}

function bill(c: Pen) {
  const upper = "M174 57Q180 45 274 74L299 115Q256 79 174 57Z";
  const lower = "M160 90Q235 86 292 116L272 128Q249 109 160 90Z";
  fill(c, "M260 85L291 87L289 121L261 115L277 108Z", bronze);
  line(c, upper, black, 5);
  tint(c, upper, c.createLinearGradient(225, 55, 215, 80), light, honey, brass, bronze);
  fill(c, "M177 56Q201 50 270 76L282 91Q231 66 177 56", wash(honey, .71));
  line(c, "M175 56Q189 47 274 74", light, 3);
  fill(c, "M246 69Q256 70 264 78Q253 79 246 69", black);
  line(c, lower, black, 5);
  tint(c, lower, c.createLinearGradient(231, 92, 226, 116), honey, brass, bronze, fire);
  line(c, "M161 90Q235 86 281 111", light, 3);
  fill(c, "M162 90Q241 101 272 126Q242 111 162 90", honey);
  fill(c, "M194 97Q246 106 270 126Q234 106 194 97", fire);
  fill(c, "M172 89Q227 89 251 101L231 98ZM183 55Q211 54 248 70L225 63Z", C.card);
  screw(c, 276, 118, 6);
}

function eye(c: Pen) {
  c.save();
  c.translate(317, 101);
  socket(c, 0, 0, 37);
  disc(c, 27, aqua, blue, black, black, teal);
  dot(c, -2, 0, 21, "#030818");
  fill(c, "M-25 -6Q-15 -35 13 -21Q23 -16 25 -4Q6 -12 -25 -6Z", wash(ice, .33));
  fill(c, "M-26 5L-15 8L-7 6L-3 10L6 7L15 11L24 6Q14 21 -7 19Q-21 15 -26 5", wash(blue, .74));
  glow(c, -12, 10, 15, 7, fire, .83);
  dot(c, -12, 10, 2, honey);
  dot(c, -10, -12, 6, C.card);
  dot(c, -2, -15, 2, ice);
  fill(c, "M-22 14Q-1 36 22 13Q3 41 -22 14", aqua);
  glow(c, -11, -12, 14, 13, ice, .52);
  c.restore();
}
