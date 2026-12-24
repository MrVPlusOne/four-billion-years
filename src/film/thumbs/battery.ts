// A reservoir in the chest, seen both from downstream and through a cut
// in the bank. The cut edge of the wall shows the living membrane.
import { bloom, brushRandom, dot, fill, grain, line, type Pen } from "../../sims/illustration";
import { C, lerp, mix, shelve, wash } from "../kit";
import { membrane } from "../membrane";
import { bead } from "../membrane-art";
import { dark, flame, night, soft, sun, view, words, type Tongue } from "../thumbnail-kit";
import { figure } from "./battery-face";

const turn = 2 * Math.PI;
const blue = mix(C.membrane, C.reporterA, .48), pale = mix(blue, C.water, .72);
const deep = mix(night, C.membrane, .35), orange = mix(flame, sun, .32);
const cream = mix(C.paper, sun, .25), rust = mix(C.proton, night, .56);

function tint(c: Pen, shape: Path2D, g: CanvasGradient, ...inks: string[]) {
  inks.forEach((ink, i) => g.addColorStop(i / (inks.length - 1), ink));
  c.fillStyle = g;
  c.fill(shape);
}

export function paint(c: Pen, lang: Tongue) {
  shelve("thumb-battery");
  dark(c, blue, 678, 203);
  c.save();
  if (view.tall) {
    c.translate(-23, 0);
    c.scale(1.05, 1.05);
  }
  c.lineJoin = c.lineCap = "round";
  const body = figure(c);
  c.clip(body);
  // Lower the waterline to clear his chin. The whole dam moves with it.
  c.translate(667, 242);
  c.scale(.91, .91);
  c.translate(-682, -201);
  c.save();
  // The cut follows the ribs and leaves both shoulders in view.
  const left = "M499 668L471 557C442 446 402 306 433 200Q438 181 451 166";
  const right = "916 166Q920 184 924 205C945 281 920 417 871 556L831 668";
  const chest = new Path2D(view.tall
    ? left + "L" + right + "Z"
    : "M443 166H921Q971 262 883 565H473Q392 325 443 166Z");
  c.clip(chest);
  tint(c, chest, c.createLinearGradient(0, 165, 0, 204), wash(deep, 0), deep);
  reservoir(c);
  dam(c);
  river(c);
  membrane(c, { x0: 204, x1: view.tall ? 680 : 587, thick: 43, t: 1.5,
    along: y => ({ x: 557 + (y - 210) * .29 + 4 * Math.sin(y / 56 + 1.72), y, nx: -.96, ny: .28 }) });
  wheel(c);
  jet(c);
  grain(c, chest, .27);
  c.restore();
  const sides = view.tall ? left + "M" + right : "M441 189Q396 325 475 578M918 191Q963 292 880 565";
  soft(c, 10, () => line(c, sides, wash(deep, .62), 15));
  c.restore();
  if (lang === "zh") {
    c.save();
    if (view.tall) {
      c.translate(0, -50);
      c.scale(1, 1.15);
    }
    const size = view.tall ? 90 : 92;
    words(c, view.tall ? 27 : 21, [["你身体里", size], ["有座水坝", size, 2, sun]]);
    c.restore();
  } else words(c, 25, [["THERE'S A", 74], ["DAM", 158, 0, sun], ["IN YOU", 106]]);
}

function ion(c: Pen, x: number, y: number, r: number) {
  dot(c, x, y, r * 1.11, sun);
  dot(c, x, y, r * 1.04, cream);
  bead(c, x, y, r, mix(C.proton, flame, .64), "+");
}

// The exposed high side and the thin sheet of water seen from above.
function reservoir(c: Pen) {
  const lake = new Path2D(view.tall
    ? "M390 201H907V319H584L704 672H390Z"
    : "M390 201H907V319H584L672 563H390Z");
  tint(c, lake, c.createLinearGradient(0, 199, 0, view.tall ? 620 : 490), sun, orange, C.proton, rust, deep);
  const rand = brushRandom(431);
  c.save();
  c.clip(lake);
  soft(c, 12, () => line(c, "M528 194Q524 336 598 413", flame, 77));
  for (let i = 0; i < 48; i++) {
    const x = 416 + 225 * rand(), y = 195 + 320 * rand();
    bloom(c, x, y, 14 + 39 * rand(), 5 + 17 * rand(), i % 3 ? sun : flame, .21, i + 1);
  }
  for (let i = 0; i < (view.tall ? 645 : 410); i++) {
    const x = 421 + rand() * (view.tall ? 243 : 211), y = 215 + rand() * (view.tall ? 404 : 257);
    dot(c, x, y, .6 + 5 * rand() ** 4, wash(i % 3 ? sun : cream, .1 + rand() * .65));
  }
  if (view.tall) {
    for (let i = 0; i < 86; i++) {
      const x = 442 + 227 * rand(), y = 433 + 199 * rand();
      bloom(c, x, y, 12 + 46 * rand(), 6 + 18 * rand(), i % 3 ? orange : deep, .19, i);
    }
  }
  const surface = new Path2D("M391 189L907 190V279L547 228L391 216Z");
  tint(c, surface, c.createLinearGradient(0, 196, 0, 269), orange, sun, cream, orange);
  for (let i = 0; i < 269; i++) {
    const x = 423 + 460 * rand(), y = 196 + rand() * (x < 556 ? 21 : 68);
    line(c, `M${x} ${y}q13 -1 ${9 + rand() * 33} 0`, wash(i % 3 ? cream : rust, rand() * .61), 1.4);
  }
  tint(c, lake, c.createLinearGradient(0, 385, 0, view.tall ? 655 : 532), wash(deep, 0), wash(deep, .53), deep);
  c.restore();
  line(c, "M401 216L558 227", cream, 4);
  line(c, "M392 201H904", cream, 3.5);
  // The glow is deepest where the particles press against the gate.
  c.save();
  c.globalCompositeOperation = "screen";
  soft(c, 12, () => {
    bloom(c, 536, 330, 41, 79, flame, .64, 9);
    bloom(c, 523, 225, 61, 13, sun, .58, 73);
  });
  c.restore();
  for (const [x, y, r] of [[480, 264, 31], [531, 327, 34], [492, 395, 29]]) ion(c, x, y, r);
}

function river(c: Pen) {
  const rand = brushRandom(83);
  const bank = "879 451L872 475L847 496L841 524L829 531L819 559L796 580L793 603L754 650L750 676";
  const pool = new Path2D(view.tall ? "M628 453Q698 457 761 451L" + bank + "H681Z"
    : "M628 453Q698 457 761 451L994 452V560H655Z");
  if (view.tall) tint(c, pool, c.createLinearGradient(0, 448, 0, 636), pale, blue, deep, blue, deep, blue);
  else tint(c, pool, c.createLinearGradient(0, 448, 0, 545), pale, blue, deep, blue);
  c.save();
  c.clip(pool);
  if (view.tall) soft(c, 7, () => line(c, "M" + bank, night, 29));
  for (let i = 0; i < (view.tall ? 590 : 294); i++) {
    const y = 451 + rand() * (view.tall ? 199 : 93), x = 630 + 316 * rand();
    line(c, `M${x} ${y}q16 ${6 * rand() - 3} ${10 + 42 * rand()} 0`, wash(i % 3 ? pale : night, .12 + rand() * .41), .6 + rand() * 3);
  }
  c.restore();
  line(c, view.tall ? "M628 453Q698 457 761 451H879" : "M628 453Q698 457 761 451H980", pale, 3.2);
  if (view.tall) line(c, "M" + bank, wash(pale, .53), 2.1);
}

function jet(c: Pen) {
  const rand = brushRandom(38);
  line(c, "M698 376Q769 390 800 476", blue, 37);
  soft(c, 13, () => {
    line(c, "M714 380Q760 384 801 478", pale, 39);
    bloom(c, 799, 477, 95, 22, pale, .86, 8);
  });
  for (let i = 0; i < 178; i++) {
    const d = rand() + rand() - 1;
    const path = new Path2D();
    path.moveTo(690 + 19 * d, 376 - 17 * d + 4 * rand());
    path.quadraticCurveTo(756 + d * 37, 388 - 22 * d, 797 + 61 * d, 480 + 14 * d);
    line(c, path, wash([pale, C.water, cream, blue][i % 4], .48 + .41 * rand()), .6 + 4.7 * rand() ** 3);
  }
  // The opening and the lip of the outlet are lost in the froth.
  for (let i = 0; i < 132; i++) {
    const d = rand() + rand() - 1;
    dot(c, 696 + 16 * d + 13 * rand(), 364 - 7 * d + 26 * rand(), .75 + 3 * rand() ** 2, wash(C.water, .28 + .6 * rand()));
  }
  for (let i = 0; i < 750; i++) {
    const k = rand() + rand() - 1, x = 803 + 127 * k, y = 482 + 9 * rand() - 65 * rand() ** 4;
    dot(c, x, y, .5 + 6 * rand() ** 3, wash(i % 3 ? C.paper : pale, .25 + rand() * .72));
  }
  ion(c, 753, 406, 21);
}

function tower(c: Pen, x: number, y: number, r: number) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  const shaft = new Path2D("M-16 16L-13 -39H13L16 16Z");
  tint(c, shaft, c.createLinearGradient(-16, 0, 16, 0), deep, blue, pale, C.paper);
  line(c, shaft, deep, 2.5);
  line(c, "M-8-33L-9 6M0-33V6M8-33L9 6", deep, 4.5);
  line(c, "M3-34V6M11-35L12 6", C.water, 2);
  const cap = new Path2D("M-13 -37L-20 -42L-21 -56L8 -55L22 -59L21 -43L13 -38Z");
  tint(c, cap, c.createLinearGradient(-16, 0, 16, 0), deep, blue, C.water);
  line(c, cap, deep, 2.2);
  line(c, "M-20-43L9-42L21-45M7-54L7-42M-14-51V-48M-7-51V-48M0-51V-48", night, 3.4);
  line(c, "M-21-56L8-55L22-59M-17 10H16", C.paper, 3);
  c.restore();
}

// A curved spillway flaring at its foot, cool in the shadow of the ridge.
function dam(c: Pen) {
  const crest = "M562 213Q734 321 934 182";
  const onCrest = (k: number) => [562 + k * (344 + 28 * k), 213 + k * (216 - 247 * k)];
  const wall = new Path2D(crest + "L836 468L622 512Z");
  tint(c, wall, c.createLinearGradient(587, 356, 927, 382), deep, blue, pale, C.paper, pale, deep);
  c.save();
  c.clip(wall);
  const rand = brushRandom(213);
  for (let i = 0; i < 38; i++) {
    const x = 548 + 373 * rand(), y = 200 + 241 * rand();
    bloom(c, x, y, 16 + 55 * rand(), 24 + 90 * rand(), i % 3 ? blue : cream, .16, 50 + i);
  }
  for (let i = 0; i <= 9; i++) {
    const k = i / 9, [x, y] = onCrest(k);
    const seam = (u: number) => `M${x + u} ${y}Q${lerp(566, 910, k) + u} 387 ${646 + 185 * k + u * .5} 510`;
    for (let n = 0; n < 32; n++) line(c, seam(44 * rand()), wash(n % 4 ? deep : C.paper, .03 + .052 * rand()), .4 + rand() * 2.2);
    line(c, seam(3), wash(C.paper, .48), 4.4);
    line(c, seam(-2), wash(night, .56), 1.5);
  }
  soft(c, 12, () => {
    bloom(c, 614, 339, 66, 154, deep, .58, 15);
    bloom(c, 781, 321, 75, 122, cream, .43, 16);
    bloom(c, 715, 458, 186, 58, deep, .7, 7);
    dot(c, 648, 378, 63, night);
  });
  const stains = new Path2D();
  for (let i = 0; i < 260; i++) {
    const x = 576 + 320 * rand(), y = 230 + 143 * rand() ** 2;
    const d = 18 + 55 * rand();
    stains.moveTo(x, y);
    stains.lineTo(x + (726 - x) * d / 461, y + d);
  }
  line(c, stains, wash(C.water, .18), .79);
  line(c, crest, night, 52);
  line(c, crest, blue, 43);
  line(c, crest, pale, 34);
  line(c, crest, deep, 30);
  c.restore();
  line(c, crest, deep, 19);
  line(c, crest, C.paper, 12);
  line(c, crest, C.machine, 6);
  for (let i = 0; i < 37; i++) {
    const [x, y] = onCrest(i / 36);
    line(c, `M${x} ${y - 2}v-6`, night, 1.6);
  }
  tower(c, 621, 233, .87);
  tower(c, 836, 228, .77);
  const cliff = new Path2D("M954 161L917 179L893 197L890 224L879 263L876 306L860 358L834 390L824 462" +
    (view.tall ? "L701 680H994Z" : "L994 479Z"));
  tint(c, cliff, c.createLinearGradient(866, 238, 944, 322), mix(blue, deep, .44), deep, night);
  c.save();
  c.clip(cliff);
  if (view.tall) {
    fill(c, `M906 365L889 484L866 523L883 467Z
      M873 480L837 574L845 520L821 576L811 609L797 580Z`, wash(blue, .29));
    fill(c, "M844 490L857 462L841 524L810 580L822 521ZM868 528L856 578L838 608L847 566Z", wash(pale, .12));
  }
  for (let i = 0; i < (view.tall ? 235 : 100); i++) {
    const x = 835 + 119 * rand(), y = 200 + (view.tall ? 443 : 247) * rand();
    const ledge = view.tall ? x - Math.max(0, y - 385) * .37 : x;
    line(c, `M${ledge} ${y}l${-13 * rand()} ${19 + rand() * 40}`, wash(pale, .18 * rand()), .7 + rand() * 2.5);
  }
  c.restore();
}

// Eight vanes, as many as the places a proton can ride round the film's ring.
function wheel(c: Pen) {
  c.save();
  c.translate(673, 359);
  c.scale(.65, .69);
  const rim = new Path2D();
  rim.arc(0, 0, 85, 0, turn);
  dot(c, -11, -4, 91, deep);
  tint(c, rim, c.createLinearGradient(-47, -72, 28, 84), C.water, C.machine, deep, pale);
  line(c, rim, night, 3.2);
  dot(c, 0, 0, 74, night);
  const blade = new Path2D("M8 6Q23-39 56-45Q70-28 71-5Q37-12 20 14Z");
  for (let i = 0; i < 8; i++) {
    c.rotate(turn / 8);
    const lit = .5 + .48 * Math.cos(turn * (i + 1) / 8 - 4.9);
    tint(c, blade, c.createLinearGradient(33, -32, 50, 2),
      C.paper, mix(blue, pale, lit), mix(C.machine, deep, .65), night);
    line(c, blade, night, 1.8);
    line(c, "M11 5Q24-37 56-43", cream, 3.8);
    line(c, "M25 0Q38-24 66-22", wash(C.paper, .6), 1.1);
  }
  dot(c, 0, 0, 24, night);
  dot(c, 0, 0, 20, blue);
  dot(c, 4, -3, 15, deep);
  dot(c, 5, -5, 12, pale);
  const rand = brushRandom(87);
  for (let i = 0; i < 95; i++) {
    const a = rand() * turn, r = 50 + 29 * rand(), path = new Path2D();
    path.arc(0, 0, r, a, a + .1 + rand() * .89);
    line(c, path, wash(i % 3 ? pale : sun, .16 + rand() * .3), .6 + rand() * 2);
  }
  c.restore();
}
