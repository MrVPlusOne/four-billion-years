// The jaws of the film’s Cas9, opened to see the letters in the cleft.
import { bloom, brushRandom, dot, fill, grain, line, type Pen } from "../../sims/illustration";
import { C, shelve, wash } from "../kit";
import { tab } from "../molecules-art";
import { dark, flame, night, shadow, sun, tooth, view, words, type Tongue } from "../thumbnail-kit";

const deep = "#081832", blue = "#075382", sea = "#09a9bf", ice = "#a5f7fa", white = "#fffdea";
const wine = "#5d1229", red = "#e32a28", orange = "#ff7d29", straw = "#ffea8c";

export function paint(c: Pen, lang: Tongue) {
  shelve("thumb-scissors-read");
  c.save();
  c.lineJoin = c.lineCap = "round";
  water(c);
  // Keep the whole hinge in frame while the helix runs off both edges.
  if (view.tall) c.transform(1.09, 0, 0, 1.09, -102, -10);
  else c.translate(0, 14);
  c.translate(25, -10);
  jaws(c);
  c.save();
  c.translate(625, 295);
  c.rotate(-.53);
  helix(c);
  spark(c);
  c.restore();
  lower(c);
  c.restore();
  shadow(c, 40, 400, .31);
  tooth(c, .13);
  c.save();
  c.translate(view.tall ? 34 : 130, view.tall ? -142 : -69);
  if (lang === "zh") {
    if (view.tall) c.scale(1.14, 1.2);
    words(c, 0, [["会认字的", 83], ["剪刀", 162, 0, sun]]);
  } else {
    c.scale(.85, 1);
    c.translate(0, -12);
    words(c, 0, [["SCISSORS", 88], ["THAT", 86], ["READ", 137, 0, sun]]);
  }
  c.restore();
}

function water(c: Pen) {
  dark(c, blue, 660, 312);
  pool(c, 686, 226, 455, 419, blue, .83);
  pool(c, 718, 175, 322, 260, sea, .69);
  pool(c, 520, 45, 208, 225, ice, .44);
  pool(c, 689, 487, 290, 206, blue, .52);
  pool(c, 193, 578, 369, 185, wine, .47);
  const rand = brushRandom(529);
  // Slivers of light in the water, seen through the gap at the shoulder.
  c.save();
  c.translate(441, view.top - 268);
  for (let i = 0; i < 58; i++) {
    const u = 1036 * rand() - 405, width = 6 + 110 * rand() ** 3;
    const g = c.createLinearGradient(0, 120, 0, 832);
    g.addColorStop(0, wash(ice, .018 + .055 * rand()));
    g.addColorStop(1, wash(sea, 0));
    c.fillStyle = g;
    c.fill(new Path2D(`M0 0L${u} 841h${width}Z`));
  }
  c.restore();
  for (let i = 0; i < 472; i++) {
    const x = 975 * rand(), y = 735 * rand() - 98;
    const r = .48 + 5 * rand() ** 8, opacity = x < 420 && y < 331 ? .09 : .44;
    bloom(c, x, y, r, r * .83, i % 5 ? ice : straw, opacity * rand() ** 2, i + 4);
  }
}

function pool(c: Pen, x: number, y: number, w: number, h: number, ink: string, alpha: number) {
  c.save();
  c.translate(x, y);
  c.scale(w, h);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, wash(ink, alpha));
  g.addColorStop(.38, wash(ink, alpha * .62));
  g.addColorStop(1, wash(ink, 0));
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}

function tint(c: Pen, d: Path2D, g: CanvasGradient, ...colors: string[]) {
  colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s));
  c.fillStyle = g;
  c.fill(d);
}

// Washes of blue in the fold, a warmer edge where the DNA lights it from below.
function lobe(c: Pen, d: string, x: number, y: number, r: number, seed: number) {
  const shape = new Path2D(d);
  line(c, shape, deep, 6);
  c.save();
  c.clip(shape);
  tint(c, shape, c.createRadialGradient(x, y, 0, x + 25, y + 35, r), ice, sea, blue, deep);
  const rand = brushRandom(seed);
  for (let i = 0; i < 83; i++) {
    const a = 6.28 * rand(), h = r * rand();
    bloom(c, x + h * Math.cos(a), y + h * Math.sin(a), 12 + 52 * rand(), 8 + 38 * rand(),
      [deep, blue, sea, ice][i % 4], .08 + .12 * rand(), i + seed);
  }
  // Drier flecks collect on the ridges and break up the broad washes.
  for (let i = 0; i < 186; i++) {
    const a = rand() * 6.28, h = r * rand(), radius = .48 + 3 * rand() ** 5;
    bloom(c, x + h * Math.cos(a), y + h * Math.sin(a), radius * 1.3, radius, i % 3 ? ice : deep,
      .08 + .27 * rand(), i + seed);
  }
  line(c, shape, wash(deep, .22), 17);
  line(c, shape, wash(ice, .27), 2.6);
  grain(c, shape, .45);
  c.restore();
  return shape;
}

// Cuts pulled across the bevel in little fans, sparse on the lit side.
function etch(c: Pen, path: string, n: number, dx: number, dy: number) {
  const edge = document.createElementNS("http://www.w3.org/2000/svg", "path");
  edge.setAttribute("d", path);
  const length = edge.getTotalLength(), rand = brushRandom(n * 131);
  for (let i = 0; i < n; i++) {
    const u = (i + rand() * .45) / n;
    const { x, y } = edge.getPointAtLength(u * length);
    const reach = Math.sin(Math.PI * u) ** .5 * (.38 + rand() * .62);
    const vx = dx * reach, vy = dy * reach;
    const ink = i % 4 === 0 ? white : deep;
    fill(c, `M${x} ${y}l${vx} ${vy}L${x + .5} ${y + 1.4}Z`, wash(ink, .23 + .37 * rand()));
  }
}

// A deep binding pocket between two very different lips. The far
// ends curl around the letters. Only the thin cutting edges turn white.
function jaws(c: Pen) {
  lobe(c, "M538 157C546 69 699 83 725 129Q754 182 824 207C909 279 835 457 730 446C636 486 491 396 485 311Q472 229 538 157Z", 753, 225, 202, 142);
  pool(c, 605, 267, 212, 209, deep, .93);
  const hinge = lobe(c, "M709 178C727 116 828 133 849 197Q895 205 892 248Q936 299 905 360Q920 417 862 439C829 492 734 446 676 386Q803 302 709 178Z", 812, 244, 172, 13);
  c.save();
  c.clip(hinge);
  pool(c, 830, 225, 101, 67, orange, .88);
  pool(c, 847, 338, 76, 86, blue, .82);
  pool(c, 898, 272, 77, 69, ice, .51);
  fill(c, "M900 245C934 322 856 327 847 383Q847 339 875 318Q913 288 900 245M774 262Q815 306 857 243Q825 320 774 262Z", wash(deep, .61));
  fill(c, "M873 266Q896 285 874 318Q913 280 873 266M862 364Q925 297 914 265Q934 319 862 364", wash(ice, .59));
  fill(c, "M893 261Q914 279 883 310Q909 281 893 261M907 350Q886 399 841 407Q878 398 907 350", wash(ice, .68));
  etch(c, "M908 346Q899 430 831 432", 36, -14, -24);
  etch(c, "M874 320Q856 350 808 352", 19, -17, -21);
  c.restore();
  const crown = lobe(c, "M557 172Q511 135 521 79Q558 33 613 42C643 13 706 14 713 45C748 36 786 78 770 115C786 160 740 191 701 181Q661 189 634 158Q599 126 545 151Z", 704, 41, 151, 77);
  c.save();
  c.clip(crown);
  pool(c, 620, 104, 112, 99, deep, .89);
  pool(c, 742, 159, 61, 86, flame, .57);
  pool(c, 704, 75, 40, 82, sea, .34);
  fill(c, "M705 35Q712 94 661 94Q728 115 705 35M661 154Q724 163 728 117Q708 152 661 154", wash(deep, .56));
  fill(c, "M695 102Q718 96 714 44Q733 92 695 102M710 57Q743 41 761 85Q742 24 710 57", wash(ice, .65));
  fill(c, "M634 32Q688 4 711 45Q685 12 634 32M727 55Q753 61 756 80Q749 66 727 55", wash(ice, .85));
  etch(c, "M765 125Q753 175 678 182", 33, -12, -32);
  c.restore();
  lobe(c, "M625 399Q686 394 755 336C793 299 859 302 862 383C884 437 839 488 788 484C741 542 648 510 611 474Q568 429 625 399Z", 753, 354, 142, 63);
  pool(c, 733, 391, 155, 94, deep, .72);
  upper(c);
}

function upper(c: Pen) {
  const shell = lobe(c, `M557 222C509 197 461 147 487 98Q480 68 527 56C552 13 609 3 651 42
    Q682 43 689 72C704 100 683 139 641 134C592 130 548 142 557 222Z`, 568, 40, 135, 51);
  c.save();
  c.clip(shell);
  pool(c, 635, 107, 77, 49, deep, .94);
  fill(c, "M505 141Q483 89 545 72C603 51 634 107 647 44Q646 100 602 96Q541 85 505 141", wash(blue, .72));
  fill(c, "M482 108Q508 77 534 78Q566 68 593 80Q554 51 508 75Q535 50 579 58Q548 38 485 66Z", wash(ice, .72));
  fill(c, "M507 96Q522 80 552 78Q513 77 507 96M546 49Q584 11 632 42Q586 3 546 49", white);
  fill(c, "M525 58Q561 37 599 61Q560 46 525 58M648 42Q674 72 653 88Q666 72 648 42", wash(blue, .69));
  etch(c, "M605 124Q671 155 691 84", 28, -12, -21);
  etch(c, "M491 124Q504 81 554 79", 21, 14, 22);
  c.restore();

  const face = new Path2D(`M557 222C485 173 487 101 555 78C604 58 660 130 685 84
    C675 126 646 125 619 132C565 143 554 173 557 222Z`);
  line(c, face, deep, 3);
  c.save();
  c.clip(face);
  tint(c, face, c.createLinearGradient(518, 54, 586, 218), white, ice, sea, blue, deep);
  pool(c, 533, 196, 91, 69, orange, .9);
  etch(c, "M511 108Q532 75 598 84", 25, 12, 14);
  fill(c, "M557 222C497 115 532 86 619 108Q563 98 545 123Q528 156 557 222", wash(white, .85));
  const bevel = new Path2D("M557 222C520 126 543 93 640 112Q678 109 691 78L711 132L588 203L554 244Z");
  tint(c, bevel, c.createLinearGradient(548, 212, 620, 101), straw, white, ice, C.machine, deep);
  fill(c, "M557 222C525 143 541 110 589 108C552 121 546 136 557 222", white);
  etch(c, "M555 222Q509 193 506 131", 32, 17, -12);
  etch(c, "M554 174Q554 105 646 118", 33, 4, 16);
  grain(c, face, .53);
  c.restore();
  fill(c, "M557 222C528 152 528 103 604 107C517 99 531 161 557 222", white);
  fill(c, "M504 147C507 94 559 56 611 87C549 61 518 100 504 147", white);
}

function lower(c: Pen) {
  const shell = lobe(c, `M652 342C628 403 695 427 750 383Q820 330 848 400C860 435 829 475 786 473
    C759 515 695 508 668 490Q627 504 597 462C563 450 571 399 652 342Z`, 613, 396, 144, 23);
  c.save();
  c.clip(shell);
  pool(c, 753, 415, 100, 79, blue, .91);
  pool(c, 796, 366, 94, 47, sea, .54);
  pool(c, 627, 382, 81, 74, sun, .88);
  fill(c, "M571 427C619 458 608 499 711 470Q614 477 571 427M695 458Q792 445 785 379Q808 475 695 458", wash(blue, .79));
  etch(c, "M587 446Q628 518 698 479", 40, 17, -21);
  etch(c, "M843 402Q821 333 742 396", 41, -21, 18);
  etch(c, "M672 483Q756 535 794 449", 53, -12, -32);
  fill(c, "M590 451Q602 457 627 450Q607 464 590 451M659 491Q680 488 703 464Q683 494 659 491M774 475Q807 448 802 421Q816 452 774 475", wash(ice, .74));
  c.restore();
  const face = new Path2D("M652 342C557 405 608 490 698 458C762 442 759 378 818 366Q791 354 753 371C675 410 649 388 652 342Z");
  line(c, face, deep, 3);
  c.save();
  c.clip(face);
  tint(c, face, c.createLinearGradient(642, 347, 678, 464), straw, white, sea, blue, deep);
  const bevel = new Path2D("M652 342C592 424 684 458 765 387Q788 362 821 364V325L654 334Z");
  tint(c, bevel, c.createLinearGradient(632, 359, 681, 426), white, orange, straw, white, ice);
  pool(c, 759, 373, 84, 96, blue, .75);
  etch(c, "M596 405Q597 466 689 456", 33, 11, -22);
  etch(c, "M712 417L776 379", 25, -19, -13);
  grain(c, face, .46);
  c.restore();
  fill(c, "M652 342C594 423 669 463 765 387C680 445 597 425 652 342", white);
  pool(c, 658, 351, 30, 31, straw, .38);
  fill(c, "M603 432Q585 390 652 342Q591 389 603 432", white);
}

// The projected thickness and value both peak as a backbone comes out
// towards us. Successive crests share the same width, tangent and light.
const pitch = 130, span = 60;
type Track = { x: number; y: number; slope: number; z: number }[];

function stripe(c: Pen, points: Track) {
  const begin = points[0], end = points[points.length - 1];
  function band(a: number, b: number) {
    const path = new Path2D();
    const edge = (i: number, offset: number) => {
      const { x, y, slope, z } = points[i];
      const h = (11 + 4 * z) * offset / Math.hypot(1, slope);
      const lap = i === 0 ? -.34 : i === points.length - 1 ? .34 : 0;
      path.lineTo(x - slope * h + lap, y + h);
    };
    for (let i = 0; i < points.length; i++) edge(i, a);
    for (let i = points.length - 1; i >= 0; i--) edge(i, b);
    path.closePath();
    return path;
  }
  const rail = band(-1, 1), near = points[1].z > 0;
  const g = () => c.createLinearGradient(begin.x, begin.y, end.x, end.y);
  tint(c, rail, g(), red, near ? orange : wine, red);
  tint(c, band(-.95, .4), g(), orange, near ? sun : red, orange);
  tint(c, band(-.8, -.36), g(), straw, near ? white : flame, straw);
  tint(c, band(.53, .92), g(), C.selfish, near ? red : wine, C.selfish);
  fill(c, band(.85, 1), wine);
  fill(c, band(-1, -.9), orange);
  c.save();
  c.clip(rail);
  const rand = brushRandom(143 + Math.abs(begin.x));
  for (let i = 0; i < 51; i++) {
    const { x, y } = points[Math.floor((.18 + .64 * rand()) * points.length)];
    bloom(c, x, y, 3 + 11 * rand(), 3 + 7 * rand(), i % 3 ? white : flame, .05 + .067 * rand(), i + 8);
  }
  c.restore();
  grain(c, rail, .41);
}

function turn(c: Pen, x: number, near: boolean) {
  const points: Track = [], sign = near ? -1 : 1;
  for (let i = 0; i <= 90; i++) {
    const a = i * Math.PI / 90, z = -sign * Math.sin(a);
    points.push({ x: x + i * pitch / 90, y: sign * span * Math.cos(a), slope: z * span * Math.PI / pitch, z });
  }
  stripe(c, points);
}

function winding(c: Pen, side: -1 | 1) {
  pool(c, side * 245, 0, 256, 117, red, .55);
  // Both lengths run left to right. Rotating one would invert its highlights.
  const start = side > 0 ? pitch : -5 * pitch;
  for (let i = 0; i < 21; i++) {
    const x = side * pitch * (1 + (i + .36) / 5.25);
    const y = Math.abs(span * Math.cos((Math.abs(x) - pitch) * Math.PI / pitch));
    const rung = new Path2D();
    rung.roundRect(x - 6.1, -y, 12.2, 2 * y, 3);
    line(c, rung, wine, 2.5);
    tint(c, rung, c.createLinearGradient(x - 6, 0, x + 6, 0), red, straw, orange, C.selfish);
    c.save();
    c.clip(rung);
    tint(c, rung, c.createLinearGradient(x, -y - 5, x, y + 5), wash(wine, .67), wash(red, .12), wash(wine, .33));
    line(c, `M${x - 2.5} -4v${y + 1}`, wash(white, .63), 1.6);
    line(c, `M${x - 6} 0h12`, wash(wine, .72), 1.8);
    grain(c, rung, .46);
    c.restore();
  }
  for (const near of [false, true]) {
    for (let i = 0; i < 4; i++) turn(c, start + i * pitch, near);
  }
}

// Where the double helix opens up, one strand stays straight against
// the guide and the cut ends spring out of line.
function cut(c: Pen) {
  const left: Track = [], right: Track = [], whole: Track = [];
  for (let i = 0; i <= 90; i++) {
    const u = i / 90, a = Math.PI * u, z = Math.sin(a);
    left.push({ x: -pitch + 75 * u, y: -span - 42 * (1 - Math.cos(a)), slope: -42 * Math.PI * z / 75, z });
    right.push({ x: 11 + 119 * u, y: -span - 13 * (1 + Math.cos(a)), slope: 13 * Math.PI * z / 119, z });
    whole.push({ x: -pitch + 2 * pitch * u, y: span, slope: 0, z: z * .35 });
  }
  stripe(c, left);
  stripe(c, right);
  stripe(c, whole);
  for (const [x, y, side] of [[-55, -144, -1], [11, -86, 1]]) {
    c.save();
    c.translate(x, y);
    c.scale(side, 1);
    pool(c, 0, 0, 31, 38, orange, .91);
    const rim = new Path2D("M0-11Q-8-3 0 11Q6 2 0-11Z");
    line(c, rim, flame, 3.8);
    fill(c, rim, white);
    c.restore();
  }
}

// Parchment curled over at one corner, with the same sockets and
// teeth as the film's matching letters.
function note(c: Pen) {
  const paper = new Path2D("M-105-66Q-19-62 73-68Q111-71 119-46L110-10Q98 0 78 0H-95Q-96-39-105-66Z");
  line(c, paper, wine, 4.2);
  tint(c, paper, c.createLinearGradient(-101, -55, 123, -24), C.energy, straw, white, straw, sun, C.proton);
  grain(c, paper, .49);
  line(c, "M-98-62Q-7-58 76-64", white, 2.7);
  fill(c, "M87-62Q114-53 99-6Q114-14 119-46Q114-66 87-62Z", C.proton);
  fill(c, "M87-62Q115-50 100-12L106-20Q116-53 87-62Z", straw);
  // The short example on the slip fits "CAT" from the episode's fat cat.
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 62;
    tab(c, x, -30.5, 60, "GUA"[i], .844, {}, 1.15);
    tab(c, x, 25.9, 60, "CAT"[i], -.844, {}, 1.15);
  }
}

function helix(c: Pen) {
  pool(c, -12, 0, 264, 136, night, .9);
  winding(c, -1);
  winding(c, 1);
  note(c);
  cut(c);
}

function spark(c: Pen) {
  c.save();
  c.translate(-22, -97);
  c.globalCompositeOperation = "screen";
  pool(c, 0, 0, 125, 122, flame, .86);
  pool(c, 0, 0, 55, 56, sun, .94);
  const rand = brushRandom(9103);
  let angle = 0;
  for (let i = 0; i < 52; i++) {
    const turn = rand() * 5;
    c.rotate(turn);
    angle += turn;
    const len = 14 + (Math.sin(angle) > .3 ? 27 : 104) * rand() ** 2, w = 1 + rand() * 4;
    fill(c, `M-3 ${w}L${len} 0L-3 ${-w}Z`, wash(straw, .26 + .62 * rand()));
    const r = 37 + rand() * 86;
    if (r * Math.sin(angle) < 33) dot(c, r, 0, .44 + rand() * 2.5, sun);
  }
  dot(c, 0, 0, 11, white);
  c.restore();
}
