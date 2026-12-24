// The sky and the lashes are reflected in the film of tears, above the iris.
import { bloom, brushRandom, dot, fill, grain, line, type Pen } from "../../sims/illustration";
import { faded, shelve, wash } from "../kit";
import { iris, IRIS } from "../replicators/blindspot-art";
import { dark, soft, sun, view, words, type Tongue } from "../thumbnail-kit";

const ink = "#0a0e1c", plum = "#391c29", clay = "#a4432b", peach = "#ffae69", milk = "#fff7d7";
const cyan = "#38cdff", ice = "#b7f6ff", blue = "#127cee", sea = "#064477", white = "#fffef9";

function glaze(c: Pen, shape: Path2D, g: CanvasGradient, ...inks: string[]) {
  inks.forEach((color, i) => g.addColorStop(i / (inks.length - 1), color));
  c.fillStyle = g;
  c.fill(shape);
}

export function paint(c: Pen, lang: Tongue) {
  shelve("thumb-breathing-eye");
  dark(c, sea, 484, 217);
  c.save();
  c.lineJoin = c.lineCap = "round";
  c.save();
  c.translate(700, 264);
  const scale = view.tall ? 1.05 : .88;
  c.scale(scale, scale);
  c.translate(-730, -265);
  lids(c);
  eye(c);
  waterline(c);
  // Keep the last two pairs registered to the cornea in both formats.
  // The reflection crosses the leading atom as it enters the tear film.
  oxygen(c, 585, 242, 20, -.91);
  faded(c, .74, () => oxygen(c, 627, 291, 13.5, .61));
  c.save();
  c.clip(opening);
  line(c, dome, wash(ice, .35), 14);
  line(c, dome, white, 2.4);
  c.restore();
  lashes(c);
  c.restore();
  breath(c);
  c.translate(134, 65);
  if (view.tall) {
    c.translate(-94, -23);
    c.scale(1, 1.04);
    words(c, 0, [["你的眼睛", 108], ["在呼吸", 144, 1, sun]]);
  } else if (lang === "zh") words(c, 0, [["你的眼睛", 96], ["在呼吸", 128, 1, sun]]);
  else {
    c.scale(.78, 1.13);
    c.translate(0, -35);
    words(c, 0, [["YOUR EYE", 100], ["IS BREATHING", 73, 3, sun]]);
  }
  c.restore();
}

// Traced in profile from Mahmoud Hassan Fouda's macro of his daughter's eye,
// mirrored. The far side of the lids and sclera are from Pixel.la 15537.
// CC0, https://commons.wikimedia.org/?curid=152301970
//      https://commons.wikimedia.org/?curid=51438995
const dome = "M650 93C604 170 591 236 606 321Q614 372 645 435";
const upper = "C674 19 893 65 990 194Q1026 249 1060 297";
const lower = "C654 487 830 499 990 402Q1029 374 1060 297";
const top = "M650 93" + upper, bottom = "M645 435" + lower;
const opening = new Path2D(dome + lower + "Q1026 249 990 194C893 65 674 19 650 93Z");

function lids(c: Pen) {
  const profile = "M564 -210C610 -160 650 -60 639 -20Q628 25 650 93";
  const cheek = "C636 449 608 440 596 482Q571 570 533 610L452 777";
  const skin = new Path2D(profile + "L645 435" + cheek + "H1120V-210Z");
  c.save();
  c.clip(skin);
  glaze(c, skin, c.createLinearGradient(700, -110, 817, 655), peach, clay, plum, "#743438", peach, clay);
  soft(c, 17, () => {
    bloom(c, 843, -37, 219, 105, peach, .85, 20);
    bloom(c, 619, -52, 114, 93, milk, .93, 3);
    bloom(c, 774, 89, 229, 77, plum, .86, 7);
    bloom(c, 744, 446, 289, 109, plum, .84, 31);
    bloom(c, 935, 595, 195, 96, plum, .81, 54);
    bloom(c, 594, 607, 163, 74, peach, .7, 12);
  });
  const ridge = "M622 22C699 -41 903 13 1009 154";
  soft(c, 9, () => {
    line(c, ridge, wash(milk, .6), 21);
    line(c, top, ink, 74);
    line(c, bottom, wash(clay, .89), 42);
    line(c, bottom, wash(peach, .88), 32);
    bloom(c, 658, 498, 103, 33, milk, .87, 83);
    bloom(c, 881, 502, 105, 38, clay, .62, 33);
  });
  soft(c, 3, () => {
    line(c, "M641 31C767 -18 918 71 986 158", wash(clay, .56), 8);
    line(c, bottom, wash(milk, .8), 15);
    line(c, "M603 466Q616 442 635 443", milk, 6);
  });
  // Raking light across the narrow strip of skin at the base of the lashes.
  soft(c, 6, () => {
    line(c, "M611 497C718 552 931 512 1038 414", wash(plum, .73), 20);
    line(c, "M620 483C744 534 925 482 975 449", wash(clay, .57), 9);
  });
  const rand = brushRandom(781);
  for (let i = 0; i < 1100; i++) {
    const u = rand(), x = 609 + 385 * u, y = i % 2
      ? 490 + 121 * u - 188 * u * u + rand() ** 1.9 * 72 : 28 - 131 * u + 254 * u * u - rand() ** 1.9 * 71;
    const w = .5 + rand() ** 4 * 4.2;
    line(c, `M${x} ${y}l${w} ${w * (rand() - .6)}`, wash(i % 3 ? milk : plum, .04 + rand() ** 3 * .43), .42 + rand() * 1.32);
  }
  // Continue the same skin texture into the light above and below the lids.
  if (view.tall) for (let i = 0; i < 620; i++) {
    const x = 529 + 462 * rand(), y = i % 2 ? 530 + 96 * rand() : -87 + 134 * rand();
    const w = .5 + rand() ** 4 * 3.6;
    line(c, `M${x} ${y}l${w} ${w * (rand() - .6)}`, wash(i % 3 ? milk : plum, .04 + rand() ** 3 * .24), .42 + rand());
  }
  line(c, bottom, milk, 3);
  fill(c, "M630 23Q697 -32 852 44Q697 -21 630 23M644 35Q669 16 718 21Q670 22 644 35M841 30Q913 63 945 101Q899 58 841 30", wash(clay, .52));
  fill(c, "M655 516Q748 540 863 505Q754 549 655 516M810 490Q902 469 930 450Q907 471 810 490", wash(plum, .41));
  const lit = profile + "M645 435" + cheek;
  soft(c, 7, () => line(c, lit, wash(ice, .53), 16));
  line(c, lit, wash(milk, .69), 4);
  grain(c, skin, .34);
  c.restore();
}

// Pull the first film's radial fibres into perspective behind the curved surface.
function eye(c: Pen) {
  c.save();
  c.clip(opening);
  glaze(c, opening, c.createLinearGradient(908, 111, 977, 433), ink, "#787585", "#bcd2dc", milk, "#cfa29b");
  soft(c, 17, () => {
    bloom(c, 1001, 322, 59, 154, plum, .7, 41);
    bloom(c, 873, 333, 73, 83, milk, .47, 85);
  });
  bloom(c, 938, 234, 101, 64, blue, .09, 31);
  bloom(c, 872, 451, 94, 91, peach, .18, 16);
  c.save();
  c.translate(735, 267);
  c.scale(145 / IRIS, 212 / IRIS);
  const rim = new Path2D();
  rim.arc(0, 0, IRIS + 16, 0, Math.PI * 2);
  glaze(c, rim, c.createRadialGradient(0, 0, 376, 0, 0, 416), ink, ink, wash(plum, .26), wash(ink, 0));
  const disc = new Path2D();
  disc.arc(0, 0, IRIS - 6, 0, 2 * Math.PI);
  c.clip(disc);
  iris(c, 155);
  c.globalCompositeOperation = "color";
  glaze(c, disc, c.createRadialGradient(0, 0, 160, 0, 0, 395), "#e06722", "#ffb825", "#cd6c0b", "#672d13");
  c.globalCompositeOperation = "source-over";
  glaze(c, disc, c.createRadialGradient(0, 0, 154, 0, 0, 315), wash(plum, .94), wash(clay, .4), wash(peach, 0));
  // Dark crypts punctuate the collar round the pupil.
  const rand = brushRandom(219);
  for (let i = 0; i < 87; i++) {
    c.rotate(.072 + rand() * .012);
    const a = 168 + rand() * 49, w = 2 + 10 * rand(), tip = a + 25 + rand() ** 3 * 86;
    fill(c, `M${a} 0Q${a + 18} ${-w} ${tip} -5Q${a + 14} ${w} ${a} 0`, wash(plum, .13 + rand() * .37));
  }
  dot(c, 0, 0, 157, ink);
  glaze(c, disc, c.createRadialGradient(0, 0, 306, 0, 0, 412), wash(ink, 0), wash(ink, .3), ink);
  c.restore();
  glaze(c, opening, c.createLinearGradient(727, 64, 694, 343), ink, wash(plum, .65), wash(clay, .19), wash(peach, 0));
  soft(c, 12, () => line(c, top, ink, 82));
  tears(c);
  grain(c, opening, .15);
  c.restore();
  // Let the two bright edges join without a seam.
  line(c, dome + lower, ice, 3);
  fill(c, "M615 176Q590 256 617 361Q583 264 615 176", white);
}

function tears(c: Pen) {
  // Turn of the horizon, reflected across the pupil.
  const sky = new Path2D("M567 -23H872Q916 129 888 228Q816 250 754 242Q694 247 668 239L658 248L643 241L620 269L581 275Z");
  soft(c, 2, () => glaze(c, sky, c.createLinearGradient(601, 195, 885, 139), white, wash(cyan, .54), wash(ice, .13), wash(ice, 0)));
  soft(c, 10, () => bloom(c, 678, 165, 66, 27, ice, .38, 35));
  fill(c, "M661 239L667 237L673 238L683 235L690 239L698 237L704 239L717 238L721 236Q728 239 742 238L756 242L721 244L699 242Z", wash(ice, .18));
  fill(c, "M756 241Q768 238 771 239L775 237L784 238L789 235L794 237Q804 236 808 240L787 242L778 241L767 243Z", wash(ice, .16));
  soft(c, 9, () => line(c, dome, ice, 26));
  const glass = new Path2D(dome + "C616 355 587 256 671 108Z");
  glaze(c, glass, c.createLinearGradient(600, 147, 631, 371), ice, wash(cyan, .62), wash(white, .59));
  fill(c, "M632 140Q594 224 620 325Q589 227 632 140M622 315Q628 385 648 402Q623 349 622 315", wash(white, .76));
  fill(c, "M637 178Q623 200 624 253L628 262Q628 214 637 178M640 209Q636 235 643 243Q640 220 640 209", white);

  // The reflections turn down and then back up at the base of the dome.
  const rand = brushRandom(33);
  for (let i = 0; i < 32; i++) {
    const x = 641 + 6.7 * i + rand() * 10, y = 139 + rand() * 19 + .16 * Math.abs(x - 700);
    const end = x + 25 + rand() * 36 - .22 * (x - 700), bend = x - 28 - 15 * rand();
    const path = `M${x} 25Q${bend} ${y - 6} ${end} ${y}Q${bend + 3 + rand() * 6} ${y - 10} ${x + rand() * 9} 25`;
    fill(c, path, wash(ink, .26 + rand() * .56));
  }
  for (let i = 0; i < 18; i++) {
    const x = 627 + rand() * 92, y = 376 + rand() * 47;
    fill(c, `M${x} 479Q${x - 24} ${y} ${x + 25} ${y - 5}Q${x - 16} ${y} ${x + 6} 479`, wash(plum, .13 + rand() * .35));
  }
  soft(c, 11, () => dot(c, 692, 197, 27, wash(ice, .83)));
  fill(c, "M666 202Q670 175 688 166L711 171Q695 181 697 211Z M700 212Q699 190 715 173L721 176Q710 193 709 214Z", white);
  dot(c, 719, 219, 6, white);
  soft(c, 2, () => line(c, bottom, wash(ice, .7), 12));
}

// Moist lower lid. Points of light break up where the surface meets skin.
function waterline(c: Pen) {
  const rand = brushRandom(301);
  const inner = "M646 415Q648 444 660 448Q692 466 746 465Q855 464 969 401";
  const pool = new Path2D(inner + "C923 450 742 512 654 462Q639 447 646 415Z");
  soft(c, 1.3, () => glaze(c, pool, c.createLinearGradient(649, 420, 662, 474), wash(sea, .12), wash(ice, .08), wash(sea, .2), wash(ice, .7), wash(white, .38)));
  fill(c, "M648 434Q652 477 763 471Q701 475 671 465Q648 457 648 434M798 465Q884 453 956 412Q895 453 798 465", white);
  fill(c, "M640 457Q654 478 739 482Q652 483 640 457M661 448Q677 462 710 463Q671 462 661 448", wash(milk, .77));
  for (let i = 0; i < 133; i++) {
    const x = 621 + rand() * 102, y = 483 + (x - 655) * .37 + 23 * (rand() + rand() - 1);
    const r = .45 + rand() ** 6 * 3.1;
    line(c, `M${x} ${y}l${r} ${r * (rand() - 1.2)}`, wash(white, .24 + rand() * .64), r);
  }
}

// Lashes grow in fans. Lay down a broad base at the lid and let both sides
// converge on the same tangent at the tip, including in the reflection.
function fringe(c: Pen, fans: number[][], count: number, width: number, seed: number) {
  const rand = brushRandom(seed);
  for (const [x, y, ax, ay, bx, by, u, v] of fans) {
    for (let i = 0; i < count; i++) {
      const k = rand() - .5, t = rand() - .5;
      const w = width * (.43 + .57 * rand());
      const path = new Path2D();
      const root = x + 17 * k, height = y + 7 * t;
      const end = u + 58 * t;
      let tip = v + 44 * k + rand() * 6;
      if (view.tall) {
        // Keep the roots on the traced lids and finish the outermost hairs.
        if (tip < -37) tip = -37 + (tip + 37) * .31;
        if (tip > 570) tip = 570 + (tip - 570) * .35;
      }
      soft(c, 4, () => dot(c, root, height, w * 2.2, wash(plum, .12)));
      path.moveTo(root, height);
      path.bezierCurveTo(ax + 18 * k, ay + 9 * t, bx, by + 28 * k, end, tip);
      path.bezierCurveTo(bx, by + 28 * k + .37 * w, ax + 18 * k, ay + 9 * t + 1.46 * w, root + 1.55 * w, height + .3 * w);
      const hair = c.createLinearGradient(root, height, end, tip);
      glaze(c, path, hair, wash(ink, 0), ink, i % 5 ? ink : plum, ink, wash(ink, .35));
      if (i % 3 === 0) {
        const light = c.createLinearGradient(root, height, end, tip);
        [0, .2, 0, .32, 0].forEach((a, n) => light.addColorStop(n * .25, wash(n < 2 ? peach : ice, a)));
        c.strokeStyle = light;
        c.lineWidth = .64;
        c.stroke(path);
      }
    }
  }
}

function lashes(c: Pen) {
  // The upper lashes sweep out past the bright lip of the lid.
  fringe(c, [
    [652, -18, 576, -59, 526, -9, 445, -77],
    [685, -4, 609, -41, 508, 21, 451, -37],
    [709, 16, 620, -36, 546, 33, 462, -7],
    [731, 29, 622, -54, 558, 93, 446, 10],
    [692, 10, 609, -9, 566, 73, 446, 60],
    [659, 9, 607, 12, 529, 77, 451, 22],
    [685, 16, 589, 60, 516, 142, 419, 67],
    [683, 22, 572, 48, 546, 135, 429, 99],
    [711, 26, 632, 23, 550, 141, 476, 109],
    [752, 23, 665, 28, 590, 181, 527, 121],
    [775, 25, 697, 15, 624, 157, 555, 151],
    [793, 41, 719, 27, 630, 118, 607, 157],
    [828, 47, 764, 36, 705, 76, 650, 108],
    [870, 65, 819, 56, 763, 114, 735, 128],
    [902, 78, 856, 69, 818, 129, 784, 150],
    [939, 106, 904, 89, 863, 145, 834, 161],
    [986, 132, 962, 133, 942, 150, 912, 193],
  ], 6, 5, 21);
  // Let the lower fan sweep under the last character on the taller cover.
  const drop = view.tall ? 46 : 0;
  fringe(c, [
    [625, 474, 558, 434 + drop / 2, 510, 449 + drop, 448, 483 + drop],
    [620, 487, 555, 471, 486, 434 + drop, 439, 467 + drop],
    [608, 496, 559, 495, 495, 431 + drop, 402, 446 + drop],
    [623, 503, 562, 510, 518, 456, 457, 499],
    [640, 512, 574, 485, 524, 469, 455, 526],
    [674, 522, 597, 483, 559, 481, 482, 554],
    [696, 527, 615, 498, 564, 506, 496, 579],
    [725, 532, 631, 507, 583, 540, 539, 633],
    [759, 534, 689, 520, 628, 543, 601, 618],
    [797, 524, 714, 522, 692, 564, 671, 621],
    [832, 514, 775, 526, 761, 557, 762, 605],
    [868, 505, 826, 520, 822, 531, 809, 575],
    [887, 497, 849, 511, 852, 550, 850, 579],
    [907, 492, 875, 505, 881, 523, 879, 562],
  ], 4, 3.2, 32);
}

function oxygen(c: Pen, x: number, y: number, r: number, angle: number) {
  const dx = .79 * r * Math.cos(angle), dy = .79 * r * Math.sin(angle);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(x + side * dx, y + side * dy);
    c.scale(r, r);
    const atom = new Path2D();
    atom.arc(0, 0, 1, 0, 2 * Math.PI);
    line(c, atom, sea, .2);
    glaze(c, atom, c.createRadialGradient(-.37, -.5, .1, -.19, -.22, 1.21), ice, cyan, blue, sea);
    fill(c, "M-.8 -.25Q-.62 -.86 .13 -.8Q-.45 -.66 -.8 -.25M-.47 -.34Q-.26 -.74 .07 -.57Q-.02 -.26 -.47 -.34", white);
    fill(c, "M-.82 .17Q-.58 .79 .21 .85Q-.57 .94 -.82 .17M.32 .91Q.83 .61 .91 .02Q.96 .66 .32 .91", ice);
    grain(c, atom, .28);
    c.restore();
  }
}

// Brush a little of the air in behind each pair.
function breath(c: Pen) {
  c.save();
  // Fan the air up into the extra room on the taller cover.
  if (view.tall) {
    c.translate(551, 244);
    c.rotate(.145);
    c.translate(-572, -244);
  }
  const trail = new Path2D("M-110 128C143 -28 476 32 602 286Q359 74 0 158Z");
  soft(c, 28, () => glaze(c, trail, c.createLinearGradient(38, 124, 580, 204),
    wash(sea, 0), wash(blue, .5), wash(cyan, .37), wash(ice, .09)));
  const rand = brushRandom(347);
  for (let i = 0; i < 54; i++) {
    const x = rand() * 486 - 104, h = (rand() - .5) * 87;
    const y = 67 + .00121 * (x - 200) ** 2 + h, end = Math.min(548, x + 48 + rand() * 221);
    const mid = (end + x) / 2, bend = y + .00121 * (x - 200) * (end - x);
    const path = new Path2D();
    path.moveTo(x, y);
    path.quadraticCurveTo(mid, bend, end, 67 + .00121 * (end - 200) ** 2 + h);
    path.quadraticCurveTo(mid, bend + 1.4 + rand() ** 4 * 4, x, y);
    fill(c, path, wash(i % 2 ? cyan : ice, .05 + rand() * .23));
  }
  fill(c, "M135 78Q250 23 308 74Q245 34 135 78M301 109Q354 110 405 146Q377 117 301 109M428 118Q482 136 515 186Q483 143 428 118M468 188Q531 208 553 234Q540 206 468 188", wash(ice, .55));
  for (let i = 0; i < 200; i++) {
    const x = 48 + rand() * 487, y = 84 + .00121 * (x - 215) ** 2 + (rand() + rand() - 1) * 103;
    dot(c, x, y, .28 + rand() ** 5 * 2.3, wash(ice, rand() * .78));
  }
  for (const [x, y, r, a, alpha] of [
    [172, 106, 18, -.69, .74], [304, 72, 28, .53, 1], [404, 149, 19, -.81, .9],
    [510, 177, 24, .58, 1],
  ]) faded(c, alpha, () => oxygen(c, x, y, r, a));
  c.restore();
}
