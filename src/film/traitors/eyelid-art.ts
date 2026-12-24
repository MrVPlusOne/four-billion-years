// The socket, folds, lash line and values follow the sitter's left eye in
// PxHere 1102612 (CC0), the 960 × 540 crop at (1784, 2035).
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, cached, camera, faded, ground, lerp, mix, wash } from "../kit";

const sienna = mix(C.proton, C.selfish, .52), rose = mix(C.selfish, C.paper, .46);
const umber = mix(C.ink, sienna, .43), sepia = mix(C.ink, C.selfish, .22);
const peach = mix(sienna, C.paper, .61), slate = mix(C.machine, umber, .38);

function face(c: Pen) {
  c.drawImage(ground(), 0, 0, 960, 540);
  const sheet = new Path2D();
  sheet.rect(0, 0, 960, 540);
  fill(c, sheet, wash(peach, .61));
  bloom(c, 463, 277, 465, 318, sienna, .19, 14);
  bloom(c, 47, 337, 93, 270, C.paper, .5, 199);
  bloom(c, 713, 445, 335, 166, rose, .43, 31);
  bloom(c, 199, 256, 105, 364, umber, .34, 42);
  bloom(c, 435, 22, 326, 139, umber, .42, 77);
  bloom(c, 651, 116, 199, 89, slate, .3, 17);
  bloom(c, 227, 297, 116, 132, sepia, .27, 65);
  bloom(c, 450, 290, 240, 118, C.paper, .26, 22);
  bloom(c, 529, 266, 201, 117, rose, .19, 12);
  bloom(c, 612, 172, 91, 96, sienna, .15, 83);
  bloom(c, 398, 161, 169, 50, C.paper, .44, 5);
  bloom(c, 477, 307, 143, 78, C.paper, .25, 31);
  bloom(c, 681, 302, 61, 113, umber, .24, 118);
  bloom(c, 309, 304, 64, 90, sienna, .19, 26);

  // The two deep shadows join at the inner corner, beside the nose.
  fill(c, "M79 -4C121 110 69 103 106 207C137 266 100 311 157 357Q135 428 215 548H300C244 459 181 403 298 290Q333 247 430 191C214 299 194 188 181 152C139 122 97 121 79 -4", wash(umber, .22));
  fill(c, "M111 219Q174 247 235 246Q302 243 371 209C308 234 276 304 209 320Q147 356 120 314Q144 268 111 219", wash(sepia, .24));
  fill(c, "M207 -8Q207 95 316 94C509 56 630 94 753 241Q682 67 813 -4Z", wash(slate, .18));
  fill(c, "M290 51Q420 -3 611 70L698 144Q605 96 520 99Q423 63 290 51", wash(sepia, .34));
  // The short folds fan out on the temple side.
  fill(c, "M560 117C673 116 716 238 827 319C684 274 689 160 560 117M671 308Q773 343 809 421Q749 365 671 308", wash(umber, .33));
  line(c, "M743 282Q829 352 899 334M686 330C762 351 760 452 933 397M739 379Q818 456 875 446M839 118Q853 159 833 234", wash(umber, .5), 1.5);
  line(c, "M754 285Q822 335 869 330M763 373Q811 421 905 402M121 49Q134 93 178 102", wash(C.paper, .39), 2.1);
  line(c, "M697 289Q725 317 754 326M708 313Q761 345 785 387M732 292Q754 313 817 331M785 390Q825 430 884 416", wash(sepia, .45), .88);
  line(c, "M74 -3Q86 87 192 127M133 0Q154 79 258 99M13 231Q169 271 243 243M24 250Q98 262 138 287", wash(umber, .45), 1.2);
  // Lower lid, narrow wet edge and the hollow underneath.
  bloom(c, 461, 482, 130, 38, slate, .33, 89);
  bloom(c, 502, 478, 185, 47, umber, .21, 132);
  bloom(c, 391, 421, 134, 24, C.paper, .31, 12);
  fill(c, "M264 394C343 345 471 515 682 325C647 430 527 502 371 440Q301 402 264 394", wash(peach, .77));
  fill(c, "M304 399C413 486 599 478 680 339Q638 449 547 479Q423 513 304 399", wash(umber, .29));
  line(c, "M321 424Q416 483 522 456Q624 438 690 333M364 473Q442 498 511 483M681 406Q655 464 580 515M680 445Q659 492 618 517", wash(umber, .51), 1.5);
  line(c, "M318 403Q382 451 494 441M550 449Q634 421 665 369M268 406Q278 395 303 406", wash(C.paper, .54), 2.4);

  const rng = brushRandom(236);
  for (let i = 0; i < 68; i++) {
    const x = 293 + i * 5.7, y = 467 - .0021 * (x - 458) ** 2 + rng() * 22;
    line(c, `M${x} ${y}q-8 9 -10 ${13 + rng() * 17}`, wash(umber, .34), .83);
  }
  for (let i = 0; i < 430; i++) {
    const x = rng() * 975, y = 498 * rng() + 49;
    dot(c, x, y, .4 + rng() ** 4 * 4, wash(i % 3 ? sienna : C.paper, .04 + .14 * rng()));
  }
  // Silver hairs cross the dark, recessed underside of the brow.
  for (let i = 0; i < 245; i++) {
    const x = 152 + 585 * rng(), root = (x - 395) / 317;
    const y = 62 * root ** 2 - 23 + 63 * rng(), dy = -74 + 114 * (x - 152) / 585;
    const len = 39 + 99 * rng();
    const color = i > 90 ? C.paper : sepia;
    const d = `M${x} ${y}q${.36 * len} ${dy + rng() * 33} ${len} ${dy - rng() * 12}`;
    line(c, d, wash(color, .18 + rng() * .56), .54 + rng() ** 3 * 2.6);
  }
  line(c, "M522 14Q561 42 597 91T737 101M457 3Q522 50 481 58M211 57Q240 -6 364 -2", wash(C.paper, .65), 2.4);
  grain(c, sheet, .25);
}

function iris(c: Pen) {
  c.translate(105, 105);
  const sea = mix(C.membrane, C.ok, .45), flax = mix(C.energy, C.ok, .48);
  const pigment = oval(0, 0, 94, 98);
  fill(c, pigment, mix(sea, C.water, .35));
  c.clip(pigment);
  bloom(c, 45, 69, 85, 44, sea, .68, 40);
  bloom(c, 4, 8, 64, 58, flax, .4, 32);
  bloom(c, -52, -43, 86, 63, C.ink, .62, 17);
  const rng = brushRandom(53);
  for (let i = 0; i < 436; i++) {
    c.rotate(2 * Math.PI / 436);
    const light = i % 3 === 0 ? flax : C.water;
    const r = 28 + 8 * Math.sin(i * .35) + 24 * rng();
    line(c, `M${r} 0q22 ${13 * rng() - 5} ${57 * rng() + 23} 0`, wash(i % 2 ? C.ink : light, .15 + rng() * .43), .4 + 2.4 * rng());
    dot(c, 41 + Math.sin(i * .16) * 7 + rng() * 19, 0, rng() * 2, wash(umber, .38));
  }
  line(c, pigment, wash(C.ink, .38), 27);
  line(c, pigment, C.ink, 8);
  dot(c, 0, 0, 34, wash(C.ink, .6));
  dot(c, 0, 0, 28, C.ink);
  grain(c, pigment, .32);
}

type Point = [number, number];

// Common cubic knots keep the lash roots on the moving edge as the
// upper lid unfolds. The lower lid rises only a little to meet it.
const top = [[255, 398], [286, 349], [300, 339], [327, 324], [388, 266], [443, 205], [521, 218], [592, 223], [646, 256], [669, 330]];
const bottom = [[255, 398], [271, 382], [298, 371], [327, 377], [398, 414], [456, 427], [521, 418], [585, 410], [659, 366], [669, 330]];
const shut = [[255, 398], [278, 377], [298, 372], [327, 375], [398, 401], [456, 404], [521, 397], [587, 390], [656, 362], [669, 330]];

function margin(knots: number[][], k: number) {
  const points = knots.map(([x, y], i): Point => [lerp(x, shut[i][0], k), lerp(y, shut[i][1], k)]);
  const path = new Path2D();
  path.moveTo(...points[0]);
  for (let j = 0; j < 9; j += 3) path.bezierCurveTo(...points[j + 1], ...points[j + 2], ...points[j + 3]);
  function at(u: number): Point {
    const i = Math.min(2, Math.floor(u)), a = u - i, b = 1 - a;
    const coord = (axis: number) => {
      const p = (j: number) => points[3 * i + j][axis];
      return b ** 3 * p(0) + 3 * a * b ** 2 * p(1) + 3 * a ** 2 * b * p(2) + a ** 3 * p(3);
    };
    return [coord(0), coord(1)];
  }
  return { path, at };
}

function lashes(c: Pen, edge: ReturnType<typeof margin>, k: number, lower: boolean) {
  const rand = brushRandom(lower ? 17 : 46);
  const count = lower ? 44 : 92;
  for (let i = 0; i < count; i++) {
    const u = 1.03 + 1.95 * (i + rand()) / count;
    const [x, y] = edge.at(u);
    const dx = (u - 1.6) * 21 + 13 * (rand() - .5);
    const dy = (13 + rand() * 22) * (lower ? .61 : k * 1.72 - .69) * Math.min(1, u - .59);
    const root = y + (lower ? 3 : -2) * rand();
    const cx = x + .31 * dx, cy = root + .5 * dy + (lower ? 1.8 : 4.5);
    // Both edges meet at the tip. Offset the root normal to the hair,
    // including when the hairs turn almost edge-on during the blink.
    const width = (lower ? .56 : 1.12) / Math.max(1, Math.hypot(cx - x, cy - root));
    const a = width * (cy - root), b = width * (x - cx);
    const hair = new Path2D();
    hair.moveTo(x - a, root - b);
    hair.quadraticCurveTo(cx - .78 * a, cy - .78 * b, x + dx, root + dy);
    hair.quadraticCurveTo(cx + .78 * a, cy + .78 * b, x + a, root + b);
    fill(c, hair, wash(sepia, (lower ? .31 : .56) + .34 * rand()));
  }
}

export function eye(c: Pen, age: number, close: number, zoom: number) {
  camera(c, 480, 270, zoom, () => {
    c.drawImage(cached("socket", () => plate(960, 540, face)), 0, 0, 960, 540);
    const upper = margin(top, close), lower = margin(bottom, close);
    const crease = `M183 310C280 289 309 250 394 204C507 143 662 ${146 - 30 * close} 702 317`;
    line(c, crease, wash(umber, .18 - .11 * close), 13);
    line(c, crease, wash(sepia, .84 - close * .58), 3.2);
    fill(c, "M163 314C287 288 276 244 410 198C290 253 254 315 163 314", wash(sepia, .49 - .28 * close));
    line(c, "M231 204C366 216 413 103 565 129Q682 147 738 271M240 185Q323 221 454 145M354 143Q450 107 526 109", wash(umber, .48), 1.8);
    line(c, "M225 246C325 259 463 110 582 149Q649 167 685 216", wash(C.paper, .37), 2.5);
    line(c, "M271 206Q316 221 408 169T578 133Q654 150 706 212", wash(sepia, .23), 7);

    // The upper lid relaxes over the dome of the cornea.
    const fold = new Path2D(upper.path);
    fold.lineTo(674, 292);
    fold.bezierCurveTo(623, 86, 321, 181, 255, 375);
    fold.closePath();
    c.save();
    c.clip(fold);
    for (let i = 0; i < 12; i++) line(c, upper.path, wash(sienna, .034), 119 - i * 9);
    for (let i = 0; i < 77; i++) {
      const [x, y] = upper.at(.69 + .029 * i);
      const d = 8 + 6 * Math.cos(i * 5) + close * 3;
      line(c, `M${x} ${y}q3 ${-d * .45} ${10 - .33 * i} ${-d}`, wash(umber, .19), .71);
    }
    c.restore();
    if (close < 1) {
      c.save();
      const slit = new Path2D(upper.path);
      slit.addPath(lower.path);
      // Clip between the two rims, which share a straight closing chord.
      c.clip(slit, "evenodd");
      fill(c, "M250 200H680V450H250Z", mix(C.water, C.dead, .55));
      c.drawImage(cached("sclera", () => plate(430, 245, p => {
        bloom(p, 201, 149, 152, 95, C.paper, .41, 67);
        bloom(p, 238, 196, 142, 48, slate, .19, 33);
        bloom(p, 74, 122, 91, 77, rose, .42, 18);
        bloom(p, 400, 99, 74, 115, slate, .44, 39);
        line(p, "M62 176Q80 130 108 150T145 157M96 146Q101 151 117 162M402 128Q389 134 375 168T347 173M374 167Q365 161 359 162", wash(sienna, .37), .8);
        grain(p, oval(210, 122, 308, 162), .23);
      })), 250, 200, 430, 245);
      fill(c, "M242 399L306 336Q338 349 343 392L268 411Z", rose);
      line(c, "M302 345Q340 358 337 385M291 380Q296 365 319 367", wash(umber, .64), 1.6);
      const dx = 4 * Math.sin(age * 1.5);
      c.drawImage(cached("iris", () => plate(210, 210, iris)), 382 + dx, 191, 210, 210);
      for (let i = 0; i < 19; i++) {
        line(c, upper.path, wash(i < 8 ? slate : sepia, .05 + i * .004), 137 - i * 6.5);
      }
      line(c, lower.path, wash(umber, .21), 11);
      line(c, lower.path, wash(umber, .1), 28);
      fill(c, "M439 267Q448 257 458 264L454 276Q444 277 439 267M562 283Q570 277 574 284L577 293L565 297Z", C.paper);
      line(c, "M581 294L588 299M593 301L597 305M333 372Q351 384 394 398", wash(C.paper, .71), 4.7);
      c.restore();
    }
    line(c, lower.path, wash(rose, .6), 9);
    line(c, lower.path, wash(umber, .76), 2);
    faded(c, 1 - close, () => lashes(c, lower, close, true));
    line(c, upper.path, wash(umber, .15), 20);
    line(c, upper.path, wash(sepia, .41), 12);
    line(c, upper.path, sepia, 4.3);
    lashes(c, upper, close, false);
  });
}
