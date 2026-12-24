// A long exposure. The nearest leaf comes out of the photograph towards us.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { W, lerp, mix, shelve, wash } from "../kit";
import { black, light, shine } from "../letters/tobacco-plant";
import { dark, soft, sun, tooth, view, words, type Tongue } from "../thumbnail-kit";

const white = "#faffdc", lime = "#a5ff19", grass = "#32d253";
const teal = "#00a393", pine = "#023334", indigo = "#03091a";

export function paint(c: Pen, lang: Tongue) {
  shelve("thumb-glowing-plant");
  const { tall, top, height } = view;
  c.save();
  c.lineCap = c.lineJoin = "round";
  dark(c, teal, 671, 259);
  c.fillStyle = wash(indigo, .8);
  c.fillRect(0, top, W, height);
  c.save();
  if (tall) {
    c.translate(-68, -66);
    c.scale(1.11, 1.11);
  }
  c.save();
  c.translate(640, 491);
  c.scale(.8, tall ? .83 : .95);
  c.translate(-640, -486);
  if (tall) groundLight(c);
  pot(c);
  c.restore();
  const plant = plate(W, height, p => {
    p.translate(0, -top);
    leaf(p, 654, 319, tall ? 861 : 888, 469, 41, 52, 72, .38);
    leaf(p, 668, 265, 861, 31, 41, 44, 56, .39);
    leaf(p, 664, 217, 608, 7, -15, 38, 41, .52);
    stem(p);
    leaf(p, 667, 209, 762, 26, 34, 39, 58, .79);
    leaf(p, 671, 243, 470, 27, 27, 66, 71, .94);
    leaf(p, 670, 260, tall ? 895 : 936, tall ? 67 : 83, 37, 66, 98, 1);
    leaf(p, 661, 324, 486, 327, 54, 54, 39, .79);
    leaf(p, 652, 355, tall ? 895 : 989, 415, tall ? 85 : 96, 44, 86, .97);
    leaf(p, 647, 374, 728, 461, 24, 43, 25, .56);
    // Turn the end of the long blade into view, keeping the ridge under the feet.
    if (tall) leaf(p, 642, 406.5, 95, 559, 33, 33, 94, .79);
    else leaf(p, 642, 407, -35, 574, 24, 27, 86, .79);
  });
  const expose = () => c.drawImage(plant, 0, top, W, height);
  // Light scattered behind the leaves and a smaller haze over the bright veins.
  c.save();
  c.globalCompositeOperation = "screen";
  for (const radius of [54, 14]) {
    c.filter = `blur(${radius * c.getTransform().a}px)`;
    c.globalAlpha = .75;
    expose();
  }
  c.restore();
  expose();
  c.save();
  c.globalCompositeOperation = "screen";
  c.globalAlpha = .35;
  soft(c, 5, expose);
  c.restore();
  beetle(c);
  c.restore();
  tooth(c, .1);
  if (lang === "zh") {
    c.translate(tall ? 44 : 133, tall ? -170 : -107);
    c.scale(.8, 1);
    words(c, 0, [["草里面", tall ? 157 : 131], ["装了萤火虫", tall ? 107 : 89, 2, sun]]);
  } else {
    c.translate(133, -111);
    c.scale(.79, 1);
    words(c, 0, [["A PLANT", 96], ["THAT READS", 71], ["FIREFLY", 105, 0, sun]]);
  }
  c.restore();
}

function stem(c: Pen) {
  const stalk = new Path2D("M624 487C620 379 701 226 653 128Q654 116 661 123C713 247 645 352 651 487Q633 492 624 487Z");
  fill(c, stalk, pine);
  c.save();
  c.clip(stalk);
  const axis = "M637 498C628 388 708 231 658 128";
  line(c, axis, teal, 23);
  soft(c, 2, () => {
    line(c, axis, grass, 18);
    line(c, axis, lime, 12);
    line(c, axis, white, 8);
  });
  line(c, axis, white, 3);
  grain(c, stalk, .57);
  shine(c, 637, 497, 48, black, 1);
  c.restore();
  const foot = new Path2D("M602 491L615 490L618 487L623 486L625 483L630 484L638 482L646 485L654 483L659 487L671 492L664 496H609Z");
  fill(c, foot, black);
  earth(c, foot);
}

function earth(c: Pen, shape: Path2D) {
  c.save();
  c.clip(shape);
  const rng = brushRandom(552);
  shine(c, 640, 477, 107, "#adb963", .3);
  for (let i = 0; i < 690; i++) {
    const x = 514 + rng() * 258, y = 477 + rng() * 21;
    const r = .6 + 4 * rng() ** 2;
    c.save();
    c.translate(x, y);
    c.rotate(rng() - .5);
    c.scale(r, r * (.61 + rng() * .42));
    fill(c, "M-1 .1L-.41 -1L.72 -.64L1.3 .26L.23 .9L-.7 .81Z", mix(black, "#676147", rng() ** 2 * .7));
    fill(c, "M-1 .1L-.4 -1L.72 -.64L-.31 -.52Z", wash(light, rng() ** 3 * .63));
    c.restore();
  }
  grain(c, shape, .29);
  c.restore();
}

function groundLight(c: Pen) {
  c.save();
  c.translate(640, 602);
  c.scale(1, .24);
  shine(c, -232, 0, 570, teal, .34);
  shine(c, -272, 9, 384, lime, .23);
  shine(c, 183, -86, 347, grass, .24);
  const rng = brushRandom(156);
  for (let i = 0; i < 480; i++) {
    const x = rng() * 1220 - 793, y = rng() * 590 - 337;
    const falloff = Math.exp(-((y / 145) ** 2));
    bloom(c, x, y, 3 + 67 * rng() ** 3, 1 + 7 * rng(), i % 3 ? indigo : light, .09 * falloff, i + 1);
  }
  c.restore();
  const shadow = new Path2D();
  shadow.ellipse(648, 602, 125, 17, 0, 0, Math.PI * 2);
  soft(c, 10, () => fill(c, shadow, black));
  const contact = new Path2D();
  contact.ellipse(640, 600, 103, 13, 0, 0, Math.PI * 2);
  soft(c, 2, () => fill(c, contact, black));
}

function pot(c: Pen) {
  const base = view.tall ? "L737 598C734 616 546 616 541 598" : "L746 558H529";
  const body = new Path2D(`M507 484Q643 465 775 484L767 526Q765 529 752 531${base}L521 531L514 526Z`);
  const clay = c.createLinearGradient(505, 0, 779, 0);
  [indigo, "#6d462e", "#906141", "#53302d", "#2b2025", indigo, "#4f4e3f"]
    .forEach((ink, i) => clay.addColorStop(i / 6, ink));
  c.fillStyle = clay;
  c.fill(body);
  c.save();
  c.clip(body);
  if (view.tall) {
    // Under the overhang the clay is in shade, with green light reflected from the ground.
    const shade = c.createLinearGradient(0, 525, 0, 613);
    shade.addColorStop(0, wash(black, .8));
    shade.addColorStop(.47, wash(black, .12));
    shade.addColorStop(1, wash(black, .71));
    c.fillStyle = shade;
    c.fill(new Path2D("M519 526C555 540 721 541 755 527V614H519Z"));
    shine(c, 516, 569, 72, light, .23);
    shine(c, 756, 563, 64, teal, .28);
    line(c, "M541 596C546 613 733 613 738 596", wash(black, .56), 4);
    fill(c, "M539 590Q546 602 637 604Q545 603 539 590", "#966748");
  }
  const lip = "M512 523C538 542 743 542 768 525";
  line(c, lip, wash(indigo, .65), 12);
  line(c, lip, black, 3);
  fill(c, "M513 521Q535 531 646 532Q530 534 513 521", "#b67a4d");
  shine(c, 619, 471, 88, grass, .31);
  grain(c, body, .44);
  c.restore();
  const soil = new Path2D();
  soil.ellipse(641, 486, 130, 14, 0, 0, Math.PI * 2);
  fill(c, soil, black);
  earth(c, soil);
  line(c, soil, "#848453", 6);
  fill(c, "M511 486C517 502 768 505 771 486C769 508 514 506 511 486", mix(white, teal, .25));
}

type Point = [number, number];
type Surface = (u: number, v: number) => Point;

// As in the film, u runs up the midrib. The two halves of a blade turn
// independently, so their widths can be very different in projection.
function leaf(c: Pen, x: number, y: number, tx: number, ty: number, bow: number, far: number, near: number, exposure: number) {
  const length = Math.hypot(tx - x, ty - y), rng = brushRandom(x + 9 * y);
  const mid = (u: number) => -4 * bow * u * (1 - u);
  const point: Surface = (u, v) => {
    const span = Math.sin(Math.PI * u ** .91) ** .93;
    const wave = .053 * Math.sin(x + 35 * u + v) + .023 * Math.sin(y + 71 * u + v * 3) + .007 * Math.sin(u * 149 + v + x);
    const curl = .27 * Math.sin(7 * u + y) + wave;
    const reach = v * span * (v > 0 ? near : far);
    const twist = v ** 2 * span * Math.sin(6 * u + x);
    return [length * u - twist * Math.min(22, length / 12), mid(u) + reach * (1 + v * curl)];
  };
  c.save();
  c.translate(x, y);
  c.scale(Math.sign(tx - x), 1);
  c.rotate(Math.atan2(ty - y, Math.abs(tx - x)));
  const blade = new Path2D();
  for (let j = 0; j <= 480; j++) blade.lineTo(...point(1 - Math.abs(j / 240 - 1), j < 240 ? 1 : -1));
  blade.closePath();
  c.save();
  c.filter = `blur(${c.canvas.width / W * 9}px)`;
  fill(c, blade, black);
  c.restore();
  fill(c, blade, pine);
  c.save();
  c.clip(blade);
  for (const side of [-1, 1]) {
    const half = side > 0 ? near : far;
    for (let j = 0; j < 108; j++) {
      const u = .07 + .89 * rng(), v = rng();
      bloom(c, ...point(u, side * v), length * (.013 + rng() * .12), half * (.04 + rng() * .32),
        side > 0 ? (v > .31 ? teal : grass) : (v > .74 ? grass : lime), .21, x + j);
    }
    // Pools of dark pigment between the high points of the blade.
    for (let j = 0; j < 11; j++) {
      const u = .06 + j * .083 + rng() * .036;
      const lit = Math.sin(u * 13 + x + side) > .23;
      shine(c, ...point(u, side * (.56 + .29 * rng())), half * (.45 + .52 * rng()), lit ? lime : indigo, lit ? .49 : .59);
    }
  }
  const rib = new Path2D();
  rib.moveTo(0, 0);
  rib.quadraticCurveTo(length / 2, -bow * 2, length, 0);
  c.save();
  c.filter = `blur(${c.canvas.width / W * 6}px)`;
  line(c, blade, wash(black, .48), 17);
  line(c, rib, wash(lime, .91), 21);
  c.restore();
  veins(c, point, length, rng);
  const flecks = new Path2D();
  for (let i = 0; i < length * 6; i++) {
    const [a, b] = point(.04 + .94 * rng(), 2 * rng() - 1);
    flecks.moveTo(a, b);
    flecks.arc(a, b, .21 + .63 * rng() ** 4, 0, 6.29);
  }
  fill(c, flecks, wash(white, .19));
  grain(c, blade, .48);
  const thick = Math.min(5, length * .014);
  fill(c, `M0 ${-thick}Q${length / 2} ${-bow * 2 - thick * .44} ${length} 0Q${length / 2} ${-bow * 2 + thick * .44} 0 ${thick}Z`, light);
  c.save();
  c.filter = `blur(${c.canvas.width / W * 1.6}px)`;
  line(c, rib, white, thick * .9);
  c.restore();
  line(c, rib, white, 1.2);
  c.restore();
  line(c, blade, wash(light, .77), 1.1);
  const turn = c.createLinearGradient(0, 0, length, 0);
  [1 - exposure * .89, 1 - exposure, 1 - exposure * .95, 1 - exposure * .85, 1 - exposure * .42]
    .forEach((opacity, i) => turn.addColorStop(i / 4, wash(indigo, opacity)));
  c.fillStyle = turn;
  c.fill(blade);
  // Carry the midrib over the thin edge of the blade and into the stem.
  if (exposure > .5) {
    const a = Math.atan2(ty - y, Math.abs(tx - x)), n = Math.min(length * .13, 19);
    const axis = new Path2D();
    const start: Point = [14 * Math.sin(a), 14 * Math.cos(a)], end: Point = [n, mid(n / length)];
    axis.moveTo(...start);
    axis.quadraticCurveTo(-2, 1, ...end);
    const fade = c.createLinearGradient(...start, ...end);
    fade.addColorStop(0, wash(light, 0));
    fade.addColorStop(.48, wash(white, exposure));
    fade.addColorStop(1, wash(light, 0));
    c.save();
    c.strokeStyle = fade;
    c.lineWidth = thick * 1.22;
    c.filter = `blur(${c.canvas.width / W * .77}px)`;
    c.stroke(axis);
    c.restore();
    shine(c, 0, 1, 23, light, .48 * exposure);
  }
  // Pale glandular hairs on the backlit margin.
  const hairs = new Path2D();
  for (let i = 0; i < length * .71; i++) {
    const u = .06 + .91 * rng(), side = i % 2 ? 1 : -1;
    const [a, b] = point(u, side);
    hairs.moveTo(a, b);
    hairs.lineTo(a + .6 + rng() * 1.6, b + side * (.4 + 2.2 * rng() ** 2));
  }
  line(c, hairs, wash(light, exposure * .69), .48);
  c.restore();
}

// Successive ribs bow out towards the edge. Fine cross-veins knit
// one to the next, taking the shape of the folded surface with them.
function veins(c: Pen, point: Surface, length: number, rng: () => number) {
  for (const side of [-1, 1]) {
    const n = Math.round(length / 56) + 2, glow = new Path2D(), ribs = new Path2D();
    const starts = Array.from({ length: n }, (_, i) => .061 + (i + rng() * .4) * .882 / n);
    const branch = (i: number, t: number): Point => {
      const start = starts[i];
      const end = Math.min(.994, start + .205 * Math.sin(Math.PI * start ** .79) + .054);
      const drift = t * (1 - t) * .012 * Math.sin(13 * t + i * 7);
      return point(lerp(start, end, t ** 1.16) + drift, side * (Math.sin(1.39 * t) / Math.sin(1.39) + drift * 3));
    };
    for (let i = 0; i < n; i++) {
      glow.moveTo(...branch(i, 0));
      // The vein tapers into a thread as it turns to follow the margin.
      for (let j = 0; j <= 80; j++) {
        const t = 1 - Math.abs(j / 40 - 1), [a, b] = branch(i, t);
        const [u, v] = branch(i, Math.max(t - .015, 0)), [x, y] = branch(i, Math.min(t + .015, 1));
        const k = (1.95 - 1.1 * i / n) * (1 - t * .91) / Math.hypot(x - u, y - v);
        const d = j < 40 ? k : -k;
        if (j <= 40) glow.lineTo(a, b);
        if (!j) ribs.moveTo(a + d * (y - v), b - d * (x - u));
        else ribs.lineTo(a + d * (y - v), b - d * (x - u));
      }
      ribs.closePath();
      if (!i) continue;
      net(c, t => branch(i - 1, t), t => branch(i, t), rng);
    }
    c.save();
    c.translate(-3, 1);
    c.filter = `blur(${c.canvas.width / W * 3.5}px)`;
    line(c, glow, wash(indigo, .63), 10);
    c.restore();
    c.save();
    c.globalCompositeOperation = "screen";
    c.filter = `blur(${c.canvas.width / W * 2.7}px)`;
    line(c, glow, wash(lime, .89), 7);
    c.restore();
    fill(c, ribs, white);
    line(c, glow, wash(white, .9), .62);
  }
}

const between = (a: Point, b: Point, t: number): Point => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

// Smaller veins meet in threes. The short ones fork at a different place
// on each cross-vein, making a fine irregular mesh rather than a grille.
function net(c: Pen, left: (t: number) => Point, right: (t: number) => Point, rng: () => number) {
  const lace = new Path2D(), threads = new Path2D();
  let previous: Point[] = [];
  const rows = 10, cols = 10;
  for (let j = 0; j <= rows; j++) {
    const t = j / rows;
    const a = t + (1 - t) * (.08 + .12 * rng()), b = t * (.86 + .09 * rng());
    const row: Point[] = [];
    for (let k = 0; k <= cols; k++) {
      const u = k / cols, wave = Math.sin(Math.PI * u) * .042 * (rng() - .5);
      const p = between(left(Math.min(1, a + wave)), right(Math.max(0, b + wave)), u);
      row.push(p);
      if (!k) lace.moveTo(...p);
      if (k < 1) continue;
      const node = between(row[k - 1], p, .5);
      lace.quadraticCurveTo(...row[k - 1], ...node);
      if (!j || (j + k) % 2) continue;
      const q = between(previous[k - 1], previous[k], .5);
      threads.moveTo(...node);
      threads.quadraticCurveTo(lerp(node[0], q[0], .5) + rng() * 4 - 2, lerp(node[1], q[1], .5), ...q);
    }
    lace.lineTo(...row[cols]);
    previous = row;
  }
  line(c, threads, wash(light, .36), .49);
  line(c, lace, wash(light, .49), .69);
}

// Photinus pyralis in profile, mirrored from kirstie3's CC0 iNaturalist
// photo 685594975, the same individual as in the opening scene.
function beetle(c: Pen) {
  c.save();
  c.translate(476, 296);
  c.scale(-.24, .24);
  const blue = "#9ec6df", amber = "#db9252";
  shine(c, 1076, 649, 400, lime, .63);
  shine(c, 254, 400, 274, teal, .26);
  const feet = "M367 596L427 592M521 664L554 637M925 718L929 760M285 576L336 574M626 599L635 624M788 661L816 676";
  c.save();
  c.filter = `blur(${c.canvas.width / W * 1.5}px)`;
  line(c, feet, wash(black, .78), 15);
  c.restore();
  // The far legs fold under the thorax. The hind knee clears the
  // abdomen so the tibia can be followed back to the hip.
  const far = "M525 473L454 520Q397 549 342 567M613 462Q602 519 609 536L622 585M656 487Q662 536 678 584Q678 589 683 593L770 649";
  line(c, far, black, 12);
  line(c, far, "#674934", 5);
  tarsus(c, 342, 567, 278, 575);
  tarsus(c, 622, 585, 636, 628);
  tarsus(c, 770, 649, 818, 676);
  const body = new Path2D("M589 379Q672 348 859 455L1210 654Q1137 689 1055 677L968 655L860 602Q829 622 810 607Q697 586 662 514Q596 474 589 379Z");
  fill(c, body, black);
  c.save();
  c.clip(body);
  shine(c, 830, 636, 213, "#ce7524", .73);
  for (let i = 0; i < 4; i++) {
    const seam = `M${726 + 71 * i} ${410 + 29 * i}q48 115 -18 160`;
    line(c, seam, wash(amber, .47), 18);
    line(c, seam, black, 12);
  }
  fill(c, "M994 536L1265 635L1197 728L936 690Q1020 624 994 536", light);
  grain(c, body, .55);
  c.restore();
  const breast = new Path2D("M427 393L572 371L658 423Q618 466 587 480Q565 535 519 525Q489 521 443 486L396 479Z");
  fill(c, breast, "#583123");
  c.save();
  c.clip(breast);
  shine(c, 493, 503, 99, amber, .95);
  line(c, "M437 485Q517 546 562 518", light, 10);
  grain(c, breast, .49);
  c.restore();
  nearLegs(c);
  const hood = new Path2D("M393 390Q516 326 565 343Q637 340 655 411Q628 434 604 437Q562 471 511 473L439 453Z");
  fill(c, hood, "#ea5122");
  c.save();
  c.clip(hood);
  shine(c, 551, 394, 108, "#ffcf95", 1);
  fill(c, "M419 393Q535 439 659 406L615 495L399 464Z", wash("#93182a", .65));
  fill(c, "M456 389Q541 409 583 408Q513 419 456 389M539 358Q568 347 593 360Q562 355 539 358", "#ffefc6");
  fill(c, "M378 394Q469 393 521 334L462 319Z", black);
  grain(c, hood, .37);
  c.restore();
  line(c, "M406 385Q531 326 582 352M597 351Q627 359 648 404L620 412", white, 6);
  fill(c, "M391 469L401 500L379 507Q348 510 345 484L359 456Z", "#362326");
  fill(c, "M381 490Q368 504 354 505L332 521L341 498L353 473Z", black);
  line(c, "M389 491L374 500L368 516L354 524", black, 8);
  line(c, "M343 502L336 516M376 501L370 516L357 525", wash(light, .5), 3);
  const eye = new Path2D("M370 401Q394 369 429 385Q476 393 472 441Q468 483 421 490Q370 505 358 458Q350 424 370 401");
  fill(c, eye, black);
  shine(c, 410, 419, 62, "#3c5e78", .9);
  for (let x = -48; x <= 48; x += 6) {
    for (let y = -48; y <= 48; y += 6) {
      if (x * x + y * y < 2100) dot(c, 414 + x, 434 + y + x % 4, 1.55, wash(blue, .13));
    }
  }
  line(c, "M367 468Q390 509 450 481", wash(light, .49), 5);
  fill(c, "M395 419Q401 398 431 410L440 434Q420 436 395 419", blue);
  dot(c, 407, 415, 6, white);
  antenna(c, [[366, 457], [332, 432], [333, 406], [338, 381], [338, 351], [336, 322],
    [330, 293], [324, 268], [315, 243], [308, 220], [303, 199], [298, 181]]);
  antenna(c, [[364, 461], [322, 431], [303, 393], [286, 348], [264, 302], [240, 266],
    [210, 233], [176, 200], [147, 165], [123, 132], [102, 98], [86, 62]]);
  const wing = new Path2D("M626 359Q653 333 729 357C877 395 1108 506 1283 638Q1246 680 1164 646C1004 568 874 515 766 483Q675 451 647 411Q647 382 626 359Z");
  fill(c, wing, "#0a1021");
  c.save();
  c.clip(wing);
  c.translate(705, 365);
  c.rotate(.408);
  shine(c, 391, 5, 244, "#42566a", .73);
  for (let i = 0; i < 18; i++) line(c, `M-80 ${27 + i * 3}Q256 ${i * 3 - 36} 655 ${21 + i * 1.8}`, wash(blue, .09), 5);
  const rng = brushRandom(85), hairs = new Path2D();
  for (let i = 0; i < 960; i++) {
    const x = 746 * rng() - 80, y = 158 * rng() - 46;
    hairs.moveTo(x, y);
    hairs.lineTo(x + 3 + rng() * 10, y - 4 + rng() * 6);
  }
  line(c, hairs, wash(white, .34), 1.2);
  c.restore();
  grain(c, wing, .43);
  line(c, "M626 359Q653 333 729 357C877 395 1108 506 1283 638", "#b8e7da", 6);
  fill(c, "M644 405Q695 450 774 477Q937 529 1201 657Q916 536 766 487Q690 461 644 416Z", white);
  c.globalCompositeOperation = "screen";
  shine(c, 1077, 645, 276, lime, .93);
  shine(c, 1077, 645, 135, white, 1);
  shine(c, 1077, 645, 60, white, 1);
  c.restore();
}

// CC0 Photinus pyralis, iNaturalist photos 490587618 (bug_catcher_dyl)
// and 378299452 (mixbass). The first profile shows the folded middle leg
// and the pads on the hind foot. The second gives the forward reach.
function nearLegs(c: Pen) {
  const hips = new Path2D(`M558 448Q563 478 542 494Q526 500 519 488L531 455Z
    M638 447Q668 465 660 498Q653 516 632 510L613 480Z
    M651 448Q688 455 711 486Q722 512 706 526Q676 531 661 505L644 487Z`);
  fill(c, hips, "#512d1c");
  line(c, hips, black, 5);
  const femora = new Path2D(`M546 469Q559 481 538 497Q517 516 496 517Q486 508 501 497Q522 477 546 469Z
    M640 488Q666 503 647 520Q620 527 577 501Q562 487 576 480Q595 478 640 488Z
    M681 490C699 476 747 506 789 546Q818 566 800 593Q783 598 778 578Q750 551 701 533Q678 524 681 490Z`);
  fill(c, femora, "#764024");
  line(c, femora, black, 5);
  c.save();
  c.clip(femora);
  line(c, "M496 513L543 478M571 487Q603 492 652 508M688 498Q741 518 795 567", "#bf7f42", 14);
  line(c, "M500 510L538 482M585 488L629 501M692 494Q746 519 786 558", "#f7c989", 3.5);
  grain(c, femora, .35);
  c.restore();
  const shins = new Path2D(`M492 506Q506 502 501 517L449 580L432 590Q425 587 430 576L483 518Z
    M578 482Q585 488 576 501Q568 513 578 595Q580 610 568 609Q560 608 561 595L557 524Q554 489 578 482Z
    M806 576Q788 591 810 598L915 660Q924 670 910 674L789 598Q775 581 795 573Z`);
  fill(c, shins, "#382921");
  line(c, shins, black, 4);
  line(c, "M487 522L436 581M571 492Q561 506 567 554L571 599M792 585Q789 591 803 598L908 665", "#aa7a4b", 4);
  line(c, "M495 515L483 530M574 490L569 500M795 585Q792 589 814 602M873 639L910 661", light, 2.3);
  tarsus(c, 436, 584, 359, 595);
  tarsus(c, 571, 604, 510, 666);
  tarsus(c, 915, 667, 927, 764);
}

// The tarsus lies along the leaf. Its two lobes spread just before the claws.
function tarsus(c: Pen, x: number, y: number, tipX: number, tipY: number) {
  const k = Math.hypot(tipX - x, tipY - y) / 97;
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(tipY - y, tipX - x));
  c.scale(k, Math.sqrt(k));
  fill(c, `M-4 -4Q11 -9 27 -7L29 -5Q38 -10 45 -9L48 -6Q57 -11 63 -8L65 -6
    Q79 -15 89 -9Q91 -5 82 -2L94 -2Q100 -1 100 6L93 2L84 3Q93 9 88 12
    Q76 16 64 7Q57 12 44 6Q40 10 26 6Q15 9 -4 4Z`, black);
  fill(c, "M2 -2L24 -5L18 2L2 1M29 -2L44 -6L35 2M48 -2L59 -6L55 1M65 2Q74 -8 83 -8L73 -2L84 7Q74 9 65 2", "#865432");
  line(c, "M8 -3L23 -5M37 -4L43 -6M73 -5L82 -8M93 0L97 3", wash(light, .75), 1.9);
  c.restore();
}

// Each flagellomere narrows at its base. The nearer antenna is seen in full,
// the other almost end-on.
function antenna(c: Pen, points: Point[]) {
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1], [u, v] = points[i];
    const len = Math.hypot(u - x, v - y), r = 10 - i * .5;
    c.save();
    c.translate(x, y);
    c.rotate(Math.atan2(v - y, u - x));
    const joint = `M0 0Q${len * .3} ${-r} ${len * .75} ${-r}Q${len + 4} ${-r} ${len} 0Q${len - 2} ${r * 1.36} 0 ${r * .4}Z`;
    line(c, joint, "#77a691", 3.5);
    fill(c, joint, black);
    line(c, `M${len * .28} ${-r * .49}L${len * .68} ${-r * .67}`, wash(light, .67), 1.8);
    c.restore();
  }
}
