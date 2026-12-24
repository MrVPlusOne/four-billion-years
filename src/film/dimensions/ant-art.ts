// Labidus praedator. The outline from the film cover, taken apart at the
// joints. Alexander Wild, CC0, commons.wikimedia.org/wiki/File:Army_ants_swarming.jpg
// and commons.wikimedia.org/wiki/File:Soldier_ant.jpg (mirrored).
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, clamp, ease, faded, lerp, mix, wash } from "../kit";

const dark = C.ink, wine = mix(C.selfish, dark, .62), rust = C.selfish;
const amber = mix(C.proton, C.energy, .42), light = mix(C.paper, C.energy, .25);
const blue = mix(C.membrane, C.ink, .56);

function shell(c: Pen, d: string, x: number, y: number, r: number, red: boolean) {
  const p = new Path2D(d);
  fill(c, p, red ? rust : blue);
  c.save();
  c.clip(p);
  bloom(c, x, y + r * .34, r, r * .74, red ? wine : dark, .86, 19);
  bloom(c, x - r * .22, y - r * .55, r * .83, r * .6, red ? amber : C.water, .62, 8);
  bloom(c, x + r * .36, y - r * .13, r * .49, r * .55, dark, .44, 4);
  const rand = brushRandom(72);
  for (let i = 0; i < 400; ++i) {
    const u = x + r * (2 * rand() - 1), v = y + r * (2 * rand() - 1);
    line(c, `M${u} ${v}q-3 3 -4 ${3 + rand() * 12}`, wash(light, rand() * .31), .92);
  }
  grain(c, p, .78);
  c.restore();
  line(c, p, dark, 3);
}

function body() {
  return cached("ant-body", () => plate(400, 250, c => {
    c.translate(-574, 0);
    c.transform(.65, .06, -.06, .72, 305, -340);
    shell(c, "M872 485C914 454 989 459 1020 512C1062 584 1039 646 966 673Q931 685 887 643C854 614 853 532 872 485Z", 949, 556, 116, false);
    line(c, "M881 481Q969 522 930 671M972 468Q1025 586 982 671", dark, 5);
    line(c, "M890 481Q973 522 933 671M978 468Q1031 586 986 670", wash(amber, .65), 2);
    line(c, "M963 671Q1015 656 1034 599M887 474Q960 440 1010 499", light, 4);
    shell(c, "M772 551L792 530C793 497 825 469 846 491C857 450 891 442 911 480L879 508Q855 506 849 516Q821 559 802 550L783 568Z", 840, 512, 86, true);
    line(c, "M797 513Q814 480 841 487M859 472Q883 443 905 472", light, 4);
    line(c, "M847 490Q844 500 850 512", wine, 4);
    shell(c, `M530 670L544 647C555 597 616 556 667 557C700 550 740 514 773 517
      Q801 515 800 556L808 569Q837 560 867 555L881 582L839 616Q810 622 796 636
      L767 649Q756 672 693 691L666 686Q592 706 553 690Z`, 678, 620, 156, true);
    line(c, "M662 558Q716 571 655 685M680 630Q705 646 760 618Q790 610 796 576M713 647Q690 652 684 679", wine, 4);
    line(c, "M559 616Q595 565 663 559M677 558C709 546 757 506 789 527", light, 5);
  }));
}

// The short hairs catch the sky along the crest of the head.
function head() {
  return cached("ant-head", () => plate(302, 288, c => {
    c.transform(.352, 0, 0, .352, -16, -3);
    const face = new Path2D(`M100 452Q101 418 140 408L147 352C261 158 479-1 587 31L632 60
      C723 50 830 81 838 185C847 290 715 443 597 539L475 617L405 644L198 529Z`);
    fill(c, face, rust);
    c.save();
    c.clip(face);
    bloom(c, 348, 443, 401, 229, wine, .88, 91);
    bloom(c, 562, 153, 274, 186, amber, .83, 31);
    bloom(c, 761, 381, 220, 259, wine, .74, 48);
    const rand = brushRandom(4306);
    for (let i = 0; i < 70; i++) {
      const x = 105 + 710 * rand(), y = 52 + rand() * 487;
      bloom(c, x, y, 32 + 60 * rand(), 24 + 56 * rand(), i % 3 ? rust : amber, .16, i + 2);
    }
    fill(c, "M71 456L141 415Q273 288 322 238L275 371Q417 211 635 54L465 0L77 107Z", wash(wine, .43));
    fill(c, "M160 428Q265 114 624 19Q303 137 160 428M479 616Q653 479 771 337Q703 478 643 521Z", wash(amber, .75));
    fill(c, "M204 473Q393 363 465 249L400 406L501 324L445 493L604 378Q519 470 471 608Z", wash(wine, .53));
    fill(c, "M529 384Q609 211 766 165L716 195L723 208L662 226L626 280L625 267Z", wash(light, .38));
    for (let i = 0; i < 750; i++) {
      const x = 120 + 690 * rand(), y = 47 + 575 * rand(), size = 8 + 173 * rand() ** 3;
      const dx = (.36 + x / 1380 - y / 1000) * size;
      line(c, `M${x} ${y}q${dx * .36} ${-.54 * size} ${dx} ${-size}`, wash(i % 3 ? dark : light, .05 + rand() * .23), .6 + rand() * 2);
    }
    line(c, "M161 426Q335 114 648 53", wash(wine, .65), 12);
    line(c, "M268 287Q434 122 645 62M523 573Q721 442 808 267", wash(amber, .74), 5);
    for (let i = 0; i < 437; i++) {
      const x = 140 + rand() * 692, y = 61 + rand() * 543;
      dot(c, x, y, 2.8, wash(wine, .52));
      dot(c, x + 1, y + 3, 1.9, wash(light, .46));
      if (i % 4) continue;
      const l = 11 + rand() * 37;
      line(c, `M${x} ${y}q${-l * .08} ${-l * .71} ${-l * .69} ${-l}`, wash(y < 225 ? light : wine, .7), 1.7);
    }
    grain(c, face, .72);
    c.restore();
    line(c, face, dark, 7);
    line(c, "M232 233C332 120 500 6 587 31L632 60C708 52 795 77 825 136", light, 8);
    line(c, "M827 146Q839 172 838 199Q823 286 767 348", amber, 5);
    for (let i = 0; i < 59; i++) {
      const t = rand(), s = 1 - t, len = 16 + rand() ** 2 * 51;
      const x = 147 * s ** 3 + 783 * s * s * t + 1437 * s * t * t + 587 * t ** 3;
      const y = 352 * s ** 3 + 474 * s * s * t - 3 * s * t * t + 31 * t ** 3;
      fill(c, `M${x} ${y + 4}q-4 ${-len / 2} ${-11 - len * .34} ${-len}Q${x - 6} ${y - len / 2} ${x + 3} ${y + 3}`, wash(i % 4 ? light : rust, .63));
    }
    shell(c, "M105 447Q132 418 192 453L249 475Q179 510 217 682Q142 659 119 574Q100 516 105 447Z", 164, 516, 114, false);
    const jaw = new Path2D(`M243 474Q308 468 370 504L417 524Q433 565 476 600L461 621Q418 633 372 677
      Q308 727 253 718C202 702 180 633 179 593Q174 491 243 474Z`);
    fill(c, jaw, wine);
    line(c, jaw, dark, 13);
    fill(c, "M242 508L372 536Q256 553 305 625L367 589L347 633Q404 607 420 561L448 589Q382 675 273 702Q231 680 221 602L232 601L219 577L236 570L217 555Z", rust);
    fill(c, "M201 586Q236 699 295 693L393 650Q314 716 262 713Q225 699 197 638ZM320 528Q365 512 391 552L360 534L333 543Z", C.proton);
    fill(c, "M188 579Q193 671 264 717Q215 710 181 636Z", light);
    line(c, "M199 568Q214 511 254 510L327 530M361 622Q395 583 403 544", wash(amber, .73), 6);
    grain(c, jaw, .57);
    fill(c, "M96 448Q133 461 211 439L246 462L334 471L369 493L406 520L362 516Q297 483 249 495L219 472L133 485Z", dark);
    for (let i = 0; i < 16; i++) line(c, `M${103 + i * 16} ${452 + i * 2 + 5 * Math.sin(i)}q-2 11 -13 ${18 + 7 * Math.sin(i * 3)}`, wash(light, .72), 1.9);
    const eye = new Path2D("M511 425Q527 401 551 407C582 411 568 470 543 484Q523 484 513 463Q504 446 511 425Z");
    line(c, eye, amber, 16);
    line(c, eye, wine, 11);
    fill(c, eye, dark);
    c.save();
    c.clip(eye);
    for (let j = -7; j <= 7; j++) for (let i = -6; i <= 6; i++) {
      const x = 539 + (i + (j % 2) * .5) * 5.8, y = 443 + j * 5.7;
      dot(c, x, y, 2, wash(C.water, .37));
    }
    fill(c, "M505 448Q508 405 545 404L555 412Q530 406 505 448", wash(C.water, .66));
    c.restore();
    fill(c, "M112 455Q98 389 162 405L197 381L272 268Q240 344 216 405L184 442L169 425ZM253 453Q309 427 309 388Q356 331 476 299Q335 363 335 427L364 450L298 464Z", wine);
    line(c, "M120 443Q136 411 169 420M235 436Q298 481 361 446M277 400Q338 312 398 274", C.proton, 7);
  }));
}

function feeler(c: Pen, far: boolean, t: number, fallen: number) {
  const x = far ? 445 : 490, y = far ? 197 : 220;
  c.save();
  c.translate(x, y);
  c.rotate((far ? .055 : .083) * Math.sin(t * 2.4 + Number(far) * 2.3) + (far ? -.44 : .19) * fallen);
  c.translate(-x, -y);
  const stem = far ? "M445 197Q425 165 457 64" : "M490 220Q482 222 442 255L384 287";
  line(c, stem, dark, far ? 12 : 18);
  line(c, stem, far ? wine : rust, far ? 8 : 13);
  line(c, stem, amber, 3.7);
  dot(c, x, y, 10, wine);
  dot(c, x - 2, y - 3, 5, amber);
  const [kx, ky, tx, ty] = far ? [457, 64, 566, 55] : [384, 287, 219, 277];
  let u = kx, v = ky;
  for (let i = 1; i <= 11; i++) {
    const k = i / 11;
    const a = lerp(kx, tx, k), b = lerp(ky, ty, k) + (far ? -18 : 25) * k * (1 - k) * 4 + k * k * 12 * Math.sin(t * 3.3 + k * 2);
    line(c, `M${u} ${v}L${a} ${b}`, dark, far ? 9 : 12);
    line(c, `M${u} ${v}L${a} ${b}`, far ? wine : rust, far ? 6 : 9);
    line(c, `M${u} ${v - 2}L${a} ${b - 2}`, amber, 1.8);
    dot(c, u, v, far ? 3 : 4.4, wine);
    u = a; v = b;
  }
  c.restore();
}

type Point = [number, number];

// The leg narrows at its root and swells into the next joint.
function segment(c: Pen, [x, y]: Point, [u, v]: Point, w: number, far: boolean, hip = false) {
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(v - y, u - x));
  c.scale(Math.hypot(v - y, u - x) / 100, w / 20);
  const p = new Path2D(hip
    ? "M-11-5C3-11 58-14 90-6L101-5L108 3C91 10 30 13 5 8Q-20 6-11-5Z"
    : "M0-4L14-5C31-7 52-13 88-9Q103-9 102 2L100 6Q97 9 86 9C66 9 28 5 11 4L0 4Z");
  fill(c, p, far ? dark : wine);
  line(c, p, dark, 1.25);
  fill(c, "M5-3Q56-10 92-8L100-5L91-3Q55-6 22 0Z", far ? blue : C.proton);
  if (!far) {
    line(c, "M24-5Q67-10 93-7", light, 1.1);
    line(c, "M17 3Q57 7 94 6", rust, 2.3);
    for (let i = 0; i < 10; ++i) line(c, `M${38 + 6 * i} 7l${5 + i % 3} ${3 + i % 4}`, dark, .65);
  }
  c.restore();
  dot(c, u, v, w * .32, dark);
  dot(c, u - 1, v - 1, w * .21, far ? blue : rust);
  if (!far) dot(c, u - 2, v - 3, w * .096, amber);
}

function tarsus(c: Pen, [x, y]: Point, [tx, ty]: Point, w: number, far: boolean) {
  let a = x, b = y;
  for (const t of [.46, .65, .8, .92, 1]) {
    const u = lerp(x, tx, t), v = y + (ty - y) * (1 - (1 - t) ** 1.55);
    c.save();
    c.translate(a, b);
    c.rotate(Math.atan2(v - b, u - a));
    c.scale(Math.hypot(v - b, u - a) / 40, w * (1.12 - .44 * t) / 17);
    const piece = new Path2D("M-4-5Q12-4 30-8L39-11L37-7L42-6Q45 0 39 7L32 8L25 5L1 4Z");
    fill(c, piece, far ? blue : wine);
    line(c, piece, dark, 2);
    line(c, "M4 4L22 5L32 6", far ? C.machine : amber, 1.8);
    line(c, "M8-4L13-8M22-6L30-10M30 7L39 12", dark, 1.5);
    c.restore();
    a = u; b = v;
  }
  c.save();
  c.translate(tx, ty);
  c.scale(Math.sign(tx - x) * w * .083, w * .083);
  fill(c, "M-5-4Q2-4 5-7Q12-10 15-5Q11-7 8-3Q16-4 17 4Q14 0 8 1L4 4Q-6 5-5-4", dark);
  c.restore();
}

// Coxa, femur, tibia, five-part tarsus. The far feet land further up the street.
const legs = [
  [627,175, 618,201, 469,246, 301,353, 239,425, 17],
  [706,166, 690,184, 668,240, 639,377, 595,432, 18],
  [764,153, 776,180, 870,222, 894,382, 850,437, 18],
  [772,141, 790,175, 899,74, 993,365, 1038,462, 24],
  [711,167, 696,193, 796,127, 790,377, 735,469, 26],
  [665,174, 651,231, 555,332, 492,435, 406,479, 34],
];

// The two torn edges are flat and splintered, unlike the rounded joints.
function broken(c: Pen, [x, y]: Point, [u, v]: Point, w: number) {
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(v - y, u - x));
  const length = Math.hypot(u - x, v - y);
  c.scale(1, w / 20);
  const d = new Path2D(`M0 -6Q${length * .6} -10 ${length + 6} -10l-9 6 9 3 -11 3 8 8Q40 11 0 7Z`);
  fill(c, d, wine);
  line(c, d, dark, 1.8);
  line(c, `M5 4L${length - 10} 6`, C.proton, 3);
  line(c, `M${length + 6} -10l-9 6 9 3 -11 3 8 8`, light, 2.6);
  c.restore();
}

function snap(c: Pen, [x, y]: Point, time: number) {
  const k = clamp(time / .58);
  faded(c, 1 - ease(k, .48, .52), () => {
    c.save();
    c.translate(x, y);
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4, r = (32 + (i % 4) * 14) * (1 - (1 - k) ** 3);
      c.save();
      c.translate(Math.cos(a) * r, Math.sin(a) * r * .85 + 93 * k ** 2);
      c.rotate(a + k * 3);
      fill(c, "M-5-5L13 1L-4 4L-2 0Z", wine);
      line(c, "M-4-5L13 1", light, 1.8);
      c.restore();
    }
    c.restore();
  });
}

/** Body in the same coordinates as the film cover. A stride of zero keeps
 * all six feet still; step lifts just the near forefoot for the question. */
export function ant(c: Pen, t: number, stride = 0, step = 0, impact = -1) {
  const down = ease(impact, .48, .87);
  const tilt = -.245 * down;
  const tremor = step * (1 - ease(impact, 0, .2)) * Math.sin(27 * t);
  const bob = 5 * stride * Math.sin(9 * t) + 1.7 * Math.sin(3 * t) + 1.4 * tremor;
  const drop = 102 * down + bob - 7 * Math.sin(Math.PI * ease(impact, 1.35, .32));
  const joint = (x: number, y: number): Point => [
    645 + (x - 645) * Math.cos(tilt) - (y - 184) * Math.sin(tilt),
    184 + drop + (x - 645) * Math.sin(tilt) + (y - 184) * Math.cos(tilt),
  ];
  const plant = step * ease(impact, 0, .19), up = step - plant;
  const reach = 54 * up + 43 * plant;
  function leg(i: number) {
    const [x, y, u, v, kx, ky, ax, ay, tx, ty, w] = legs[i], far = i < 3, front = i === 5;
    const phase = t * 4.5 + (i % 2) * Math.PI;
    const walk = 21 * stride * Math.cos(phase), lift = stride * Math.max(0, Math.sin(phase));
    const hip = joint(u, v);
    const knee: Point = [kx + walk * .4 + (front ? 5 * up - 19 * plant + 58 * down : 0),
      ky + .6 * bob - (front ? 4 : 26) * lift + (front ? 6 * step + 113 * down : 0)];
    const ankle: Point = [ax + walk - (front ? reach : 0), ay - 47 * lift - (front ? 85 * up : 0) + 17 * down];
    const foot: Point = [tx + walk - (front ? reach - tremor * 2 : 0),
      ty - 78 * lift - (front ? 85 * up - 2 * tremor : 0)];
    // As the thorax tips, fold each intact leg around its planted foot.
    // The two segment lengths fix the knee at a circle intersection.
    if (!front && down > 0) {
      const dx = ankle[0] - hip[0], dy = ankle[1] - hip[1], d = Math.hypot(dx, dy);
      const thigh = Math.hypot(kx - u, ky - v), shin = Math.hypot(kx - ax, ky - ay);
      const along = (thigh ** 2 - shin ** 2 + d ** 2) / (2 * d);
      const side = Math.sign((ax - u) * (ky - v) - (ay - v) * (kx - u));
      const rise = side * Math.sqrt(Math.max(0, thigh ** 2 - along ** 2));
      knee[0] = hip[0] + (dx * along - dy * rise) / d;
      knee[1] = hip[1] + (dy * along + dx * rise) / d;
    }
    segment(c, joint(x, y), hip, w * 1.38, far, true);
    segment(c, hip, knee, w, far);
    if (front && impact > .19) {
      const split = ease(impact, .19, .2);
      broken(c, knee, [493 + 37 * split - 3 * down, 386 - 6 * split + 98 * down], w * .77);
      broken(c, ankle, [493 - 24 * split - 71 * down, 386 + 28 * split + 58 * down], w * .73);
      snap(c, [493, 386], impact - .19);
    } else segment(c, knee, ankle, w * (front ? .78 : .65), far);
    tarsus(c, ankle, foot, w * .5, far);
  }
  for (const i of [0, 1, 2]) leg(i);
  c.save();
  c.translate(645, 184 + drop);
  c.rotate(tilt);
  c.drawImage(body(), 574 - 645, -184, 400, 250);
  c.restore();
  leg(3);
  leg(4);
  c.save();
  c.translate(...joint(639, 173));
  c.rotate(tilt + .024 * Math.sin(t * 1.86) + .028 * step);
  c.translate(-639, -173);
  feeler(c, true, t, down);
  c.drawImage(head(), 406, 69, 302, 288);
  feeler(c, false, t, down);
  c.restore();
  leg(5);
}
