// One membrane, broad enough to turn a needle at one end, honed at the other.
import { bloom, brushRandom, dot, fill, grain, line, type Pen } from "../../sims/illustration";
import { shelve, wash } from "../kit";
import { dark, night, shadow, soft, sun, view, words, type Tongue } from "../thumbnail-kit";
import { mosquito } from "./art/shield-knife";

const blood = "#d90f27", cherry = "#ff302f", wine = "#690d26", clot = "#350e22";
const coral = "#ff7354", rose = "#ffbb99", cream = "#fff6cc", white = "#fffef1";
const brass = "#d68626", umber = "#713219", gold = "#ffd355";
const ice = "#b5f5ff", steel = "#538ea2", deep = "#142942";

export function paint(c: Pen, lang: Tongue) {
  shelve("thumb-shield-knife");
  c.save();
  c.lineJoin = c.lineCap = "round";
  dark(c, "#086698", 665, 264);
  // Backlight to show the silhouette of the insect.
  c.save();
  if (view.tall) c.transform(1.12, 0, 0, 1.13, -66, -64);
  pool(c, 387, 119, 480, 246, "#2295a8", .93);
  pool(c, 331, 112, 334, 162, "#c4fcff", .95);
  c.restore();
  pool(c, view.tall ? 545 : 512, view.tall ? 193 : 210, 161, 114, cream, .8);
  pool(c, 777, 429, 288, 249, "#0075ad", .72);
  // Stains and scattered flecks of light behind the subject.
  const rand = brushRandom(71);
  for (let i = 0; i < 105; i++) {
    const x = 960 * rand(), y = view.top + view.height * rand();
    bloom(c, x, y, 18 + rand() * 64, 11 + rand() * 28, i % 3 ? steel : night, .06, i + 1);
  }
  for (let i = 0; i < 202; i++) {
    const x = rand() * 960, y = view.top + view.height * rand();
    pool(c, x, y, 1.5 + 6 * rand(), 2 + 4 * rand(), ice, .04 + rand() ** 3 * .29);
  }
  if (view.tall) c.transform(1.11, 0, 0, 1.11, -82, -31);
  cell(c);
  // Move the point of contact along the rim. Keep the entire traced
  // insect together as it pivots about the tip of the proboscis.
  if (view.tall) c.translate(565, 202);
  else c.translate(519, 220);
  c.save();
  if (view.tall) {
    c.rotate(.14);
    c.scale(.72, .72);
  }
  mosquito(c);
  c.restore();
  spark(c);
  c.restore();

  c.save();
  shadow(c, 82, 438, .54);
  if (lang === "zh") {
    c.translate(view.tall ? 44 : 130, view.tall ? 70 : 118);
    c.scale(view.tall ? 1.04 : .91, view.tall ? 1.13 : .91);
    words(c, 0, [["坏基因", 107, 0, sun], ["为什么", 96], ["还在？", 106]]);
  } else {
    c.translate(134, 101);
    c.scale(.8, .95);
    words(c, 0, [["WHY KEEP", 71], ["A BAD", 119, 2, sun], ["GENE?", 119]]);
  }
  c.restore();
}

function tint(c: Pen, shape: Path2D, g: CanvasGradient, ...inks: string[]) {
  inks.forEach((ink, i) => g.addColorStop(i / (inks.length - 1), ink));
  c.fillStyle = g;
  c.fill(shape);
}

function pool(c: Pen, x: number, y: number, w: number, h: number, ink: string, opacity: number) {
  c.save();
  c.translate(x, y);
  c.scale(w, h);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, wash(ink, opacity));
  g.addColorStop(.47, wash(ink, opacity * .63));
  g.addColorStop(1, wash(ink, 0));
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}

const edge = "M641 19C804 60 788 221 650 192";
const back = "M641 19C983 17 1024 505 617 505";

function cell(c: Pen) {
  const shape = new Path2D(edge + "Q632 189 617 189A178 158 0 0 0 617 505C1024 505 983 17 641 19Z");
  line(c, shape, night, 7);
  tint(c, shape, c.createLinearGradient(751, 53, 889, 445), rose, blood, cherry, wine, clot);
  c.save();
  c.clip(shape);
  pool(c, 828, 230, 101, 209, coral, .72);
  pool(c, 642, 414, 245, 182, wine, 1);
  pool(c, 593, 292, 240, 218, blood, 1);
  // The upper left shoulder catches light from the impact.
  pool(c, 572, 273, 165, 103, coral, 1);
  pool(c, 541, 260, 109, 64, rose, .9);
  pool(c, 525, 325, 79, 94, cherry, .87);
  pool(c, 636, 417, 167, 82, cherry, .85);
  soft(c, 13, () => {
    line(c, "M497 321C511 241 612 213 670 237", wash(rose, .69), 33);
    line(c, "M472 377C503 491 715 495 814 357", wash(clot, .73), 40);
    line(c, back, wash(coral, .75), 17);
  });
  const rand = brushRandom(567);
  for (let i = 0; i < 102; i++) {
    const x = 443 + rand() * 438, y = 115 + rand() * 384;
    bloom(c, x, y, 10 + rand() * 37, 9 + rand() * 25, i % 3 ? cherry : wine, .083, 1 + i);
  }
  pool(c, 583, 424, 119, 64, cherry, .66);
  pool(c, 533, 408, 65, 63, coral, .47);
  soft(c, 8, () => {
    line(c, "M485 376C534 494 693 441 737 339", wash(cherry, .9), 30);
    line(c, "M522 422C615 471 729 393 738 334", wash(coral, .47), 18);
  });
  // The rounded shoulder falls into shadow before it runs out into the sickle.
  soft(c, 10, () => {
    line(c, "M496 302C470 372 558 465 700 408Q822 366 799 210", wash(coral, .42), 29);
    line(c, "M517 435C586 505 800 409 803 320", wash(clot, .68), 28);
  });
  dimple(c);
  fill(c, "M493 301C510 251 577 215 656 235Q528 234 493 301M504 313Q508 281 546 266Q517 283 504 313", wash(cream, .61));
  fill(c, "M513 274Q536 239 591 236L565 244L568 247Q537 253 513 274", wash(white, .78));
  line(c, "M579 227Q608 222 641 228M488 337Q487 315 496 297", wash(cream, .73), 2);
  blade(c);
  grain(c, shape, .29);
  c.restore();
  line(c, back, wash(ice, .86), 2.4);
  fill(c, "M632 18Q675 16 719 28Q676 21 660 23Z", white);
  rim(c);
}

// Like the film's red cell, a pale well, in shade at the top and lit at its foot.
function dimple(c: Pen) {
  c.save();
  c.translate(616, 338);
  c.rotate(-.29);
  c.scale(1.09, 1.2);
  pool(c, 0, -10, 126, 92, blood, .92);
  pool(c, 0, -11, 123, 89, wine, .96);
  pool(c, -9, -21, 116, 69, clot, .99);
  pool(c, 17, 11, 106, 68, coral, .8);
  pool(c, 23, 28, 95, 50, coral, .86);
  pool(c, 41, 22, 63, 38, rose, .49);
  soft(c, 9, () => {
    line(c, "M-104 1C-101 -66 8 -92 64 -44", wash(wine, .89), 11);
    line(c, "M-45 49C5 87 110 46 99 -15", wash(cherry, .86), 16);
  });
  soft(c, 6, () => {
    line(c, "M-93 0C-89 -50 -13 -79 46 -50", wash(wine, .86), 17);
    line(c, "M-37 49C9 76 98 48 97 -1", wash(coral, .86), 18);
  });
  fill(c, "M-93 7C-97 -42 -24 -80 40 -55C-19 -76 -94 -37 -93 7", wash(clot, .64));
  fill(c, "M-38 50C18 72 80 43 91 14C83 49 18 78 -38 50", wash(rose, .75));
  line(c, "M-79 -26Q-63 -47 -29 -53M-91 -18Q-77 -45 -49 -54", wash(wine, .68), 1.5);
  line(c, "M43 49Q71 42 87 22", wash(cream, .8), 2);
  c.restore();
}

function blade(c: Pen) {
  // Fibres gather into one cutting edge as the cell thins.
  const facet = new Path2D(edge + "C803 265 879 61 641 19Z");
  tint(c, facet, c.createLinearGradient(748, 20, 746, 221), white, ice, steel, deep, ice, white);
  line(c, edge, white, 4.3);
  line(c, "M641 19C879 61 803 265 650 192", clot, 2.4);
  fill(c, "M641 19C852 68 772 222 677 196C772 195 790 60 641 19", wash(white, .71));
  fill(c, "M641 19C912 43 907 353 725 420C936 338 972 39 641 19", wash(wine, .73));
  fill(c, "M641 19C906 43 892 327 757 395C898 310 889 44 641 19", wash(rose, .85));
  const rand = brushRandom(811);
  for (let i = 0; i < 73; i++) {
    const d = rand() * 94;
    const p = new Path2D(`M641 19C${859 + d} ${52 - .36 * d} ${928 + d} ${316 + d} ${662 - d} ${422 + d * .67}`);
    const g = c.createLinearGradient(730, 341, 702, 438);
    const ink = i % 3 ? clot : rose;
    g.addColorStop(0, wash(ink, rand() * .31));
    g.addColorStop(1, wash(ink, 0));
    c.strokeStyle = g;
    c.lineWidth = .5 + rand() * 1.6;
    c.stroke(p);
  }
  const bevel = new Path2D(back + "C929 475 934 37 641 19Z");
  tint(c, bevel, c.createLinearGradient(766, 33, 906, 411), ice, white, steel, deep, white, ice, deep, steel);
  line(c, "M641 19C934 37 929 475 617 505", wine, 3.1);
  fill(c, back + "C1008 498 971 20 641 19", white);
  fill(c, "M798 83Q890 181 834 324Q909 191 798 83", wash(white, .8));
}

// Two lips crimped around the thick end of the cell. Both dwindle to meet the bevel.
function rim(c: Pen) {
  const lip = new Path2D(`M714 188C674 203 652 189 617 189A178 158 0 0 0 617 505
    Q696 505 755 481Q690 488 617 485A158 138 0 0 1 617 209Q691 215 714 188Z`);
  soft(c, 5, () => line(c, "M701 201Q681 214 619 210A156 136 0 0 0 617 482Q669 485 703 483", wash(clot, .7), 13));
  line(c, lip, clot, 4.4);
  tint(c, lip, c.createLinearGradient(475, 233, 587, 509), cream, brass, umber, brass, gold, cream, brass, umber);
  c.save();
  c.clip(lip);
  const band = new Path2D("M704 194Q681 205 617 199A168 148 0 0 0 617 495Q691 495 757 481");
  line(c, band, umber, 12);
  line(c, band, gold, 10);
  const g = c.createLinearGradient(510, 199, 591, 515);
  [cream, gold, brass, umber, brass, cream, brass, umber, gold].forEach((ink, i) => g.addColorStop(i / 8, ink));
  c.strokeStyle = g;
  c.lineWidth = 8;
  c.stroke(band);
  line(c, "M696 201Q666 210 617 205A162 142 0 0 0 617 489Q668 491 675 489", wash(clot, .76), 2);
  fill(c, "M674 488L728 485L673 490Z", wash(clot, .76));
  line(c, "M668 196Q649 192 617 192A175 155 0 0 0 617 502Q686 503 742 484", wash(cream, .86), 2.5);
  const rand = brushRandom(49);
  for (let i = 0; i < 560; i++) {
    const a = -1.17 - 3.94 * rand(), d = rand() * 19 - 10;
    c.save();
    c.translate(617 + (168 + d) * Math.cos(a), 347 + (148 + d) * Math.sin(a));
    c.rotate(a + .24 * rand());
    line(c, `M0 0l${-2 * rand()} ${2 + 9 * rand()}`, wash(i % 2 ? cream : clot, rand() * .39), .36 + .63 * rand());
    c.restore();
  }
  grain(c, lip, .37);
  c.restore();
  // Studs share a single light source above the shield.
  for (let i = 0; i <= 10; i++) {
    const a = -1.36 - .351 * i, x = 617 + 168 * Math.cos(a), y = 347 + 148 * Math.sin(a);
    dot(c, x + .9, y + 1.7, 7.1, umber);
    const stud = new Path2D();
    stud.arc(x, y, 6.4, 0, Math.PI * 2);
    tint(c, stud, c.createRadialGradient(x - 2.4, y - 3.1, 0, x, y, 6.4), cream, gold, brass, umber, gold);
    dot(c, x - 2.4, y - 3, 1.7, white);
  }
}

function spark(c: Pen) {
  pool(c, 0, 0, 102, 97, sun, .56);
  pool(c, 0, 0, 53, 63, gold, .66);
  pool(c, 0, 0, 38, 38, cream, .97);
  const rand = brushRandom(22);
  for (let i = 0; i < 13; ++i) {
    c.save();
    c.rotate(rand() * 6.28);
    const len = 16 + rand() ** 2 * 67;
    fill(c, `M-2 0L0 ${len}L3 0Z`, i % 4 ? white : gold);
    const r = len + rand() * 13, size = .64 + rand() ** 2 * 1.8;
    if (r < 64) dot(c, 0, r, size, cream);
    c.restore();
  }
  fill(c, "M-6 -2Q60 -31 118 -29Q68 -32 6 4L-73 60Q-33 19 -6 -2M-2 -2L34 -71L4 6L-28 67Z", white);
  dot(c, 0, 0, 11, white);
}
