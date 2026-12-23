import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { cellStamp } from "../../sims/cell-stamp";
import { C, cached, clamp, ease, faded, ground, lerp, mix, wash } from "../kit";

const sea = C.membrane, green = C.ok, red = C.selfish;
const dark = mix(sea, C.ink, .48), ochre = mix(C.energy, C.selfish, .34);
const star = new Path2D("M0 -10Q1 -2 8 0Q1 1 0 10Q-2 1 -8 0Q-1 -2 0 -10Z");

export function spark(c: Pen, x: number, y: number, r: number) {
  c.save();
  c.translate(x, y);
  c.scale(r / 10, r / 10);
  line(c, star, C.paper, 3);
  fill(c, star, C.energy);
  line(c, star, ochre, 1);
  c.restore();
}

function particle(ink: string) {
  return cached(ink, () => plate(54, 54, c => {
    const d = new Path2D();
    if (ink === green) d.arc(27, 27, 24, 0, 7);
    else d.roundRect(6, 6, 42, 42, 3);
    const rim = mix(ink, C.ink, .58);
    fill(c, d, ink);
    c.save();
    c.clip(d);
    bloom(c, 14, 12, 23, 19, C.paper, .26, 29);
    bloom(c, 30, 48, 28, 14, rim, .36, 28);
    grain(c, d, .56);
    const cuts = new Path2D();
    for (let j = 0; j < 9; j++) {
      cuts.moveTo(37 + j * 3, 19);
      cuts.lineTo(8 + j * 3, 57);
    }
    hatch(c, d, cuts, wash(rim, .67));
    c.restore();
    line(c, d, rim, 1.9);
  }));
}

export function molecule(c: Pen, k: number, x: number, y: number, r: number, t: number, i: number) {
  c.save();
  c.translate(x + 3 * Math.sin(t * 2.9 + 17 * i), y + 3 * Math.cos(t * 3.4 + i * 7));
  c.rotate(.24 * Math.sin(t + i * 5));
  c.drawImage(particle(k ? green : red), -r, -r, r * 2, r * 2);
  c.restore();
}

// The two faces of a membrane travel together around the narrowing waist.
export function skin(c: Pen, shape: Path2D, x: number, y: number, w: number, h: number) {
  const water = cached("inner", () => plate(380, 320, p => {
    p.fillStyle = mix(C.water, C.paper, .43);
    p.fillRect(0, 0, 380, 320);
    bloom(p, 78, 269, 170, 58, sea, .23, 36);
    bloom(p, 344, 169, 57, 171, sea, .21, 53);
    bloom(p, 86, 168, 124, 141, green, .10, 41);
    bloom(p, 46, 83, 153, 51, C.paper, .6, 27);
    const all = new Path2D();
    all.rect(0, 0, 380, 320);
    grain(p, all, .31);
  }));
  c.save();
  c.clip(shape);
  c.drawImage(water, x - w, y - h, w * 2, h * 2);
  c.restore();
  line(c, shape, dark, 18);
  line(c, shape, mix(sea, C.water, .35), 16);
  line(c, shape, dark, 10);
  line(c, shape, mix(C.energy, C.paper, .65), 8);
  c.save();
  c.lineCap = "butt";
  c.setLineDash([1.2, 3]);
  line(c, shape, ochre, 8);
  c.setLineDash([.85, 7.55]);
  line(c, shape, wash(dark, .5), 16);
  c.restore();
}

export function ripple(c: Pen, x: number, y: number, r: number, k: number) {
  faded(c, 1 - k, () => {
    const cut = new Path2D();
    for (let i = 0; i < 13; i++) {
      const a = i * Math.PI / 6.5, b = r * (1 + k * (.28 + .31 * Math.sin(i) ** 2));
      cut.moveTo(x + b * Math.cos(a), y + b * Math.sin(a));
      cut.arc(x, y, b, a, a + .45 * (1 - k));
      dot(c, x + (b + r * k * .27) * Math.cos(a), y + (b + r * k * .27) * Math.sin(a), 3.5, sea);
    }
    line(c, cut, sea, 6);
    line(c, cut, C.water, 2);
  });
}

// A narrow, irregular strip of exposed paper where the pond meets land.
export const bank = (a: number) => 1 + .037 * Math.sin(3 * a + 1.6) + .032 * Math.sin(6 * a - .4) + .019 * Math.cos(10 * a);

export function shore() {
  return cached("shore", () => plate(960, 560, c => {
    const path = (dr: number, start = 0, span = Math.PI * 2) => {
      const d = new Path2D();
      for (let i = 0; i <= 320; i++) {
        const a = start + span * i / 320;
        const r = bank(a) + dr + .007 * Math.sin(a * 29 + dr * 37) + .003 * Math.cos(a * 55);
        d.lineTo(480 + 436 * r * Math.cos(a), 280 + 244 * r * Math.sin(a));
      }
      return d;
    };
    const edge = path(0);
    const rng = brushRandom(144);
    for (let j = 0; j < 46; j++) {
      const a = j * 2.4;
      bloom(c, 480 + 435 * Math.cos(a), 280 + 230 * Math.sin(a), 59, 34, j % 2 ? C.energy : sea, .11, j + 5);
    }
    fill(c, edge, mix(C.water, sea, .14));
    c.save();
    c.clip(edge);
    bloom(c, 289, 402, 337, 137, sea, .28, 27);
    bloom(c, 726, 130, 239, 170, sea, .19, 75);
    bloom(c, 486, 227, 388, 193, C.paper, .74, 53);
    grain(c, edge, .4);
    c.restore();
    line(c, edge, dark, 2);
    for (let i = 0; i < 65; i++) {
      const a = 6.28 * rng(), r = bank(a) + .022 + .029 * rng();
      line(c, path((rng() - .45) * .11, a, .03 + .53 * rng()), wash(dark, .49), .76);
      dot(c, 480 + 436 * r * Math.cos(a), 280 + 244 * r * Math.sin(a), .6 + 1.4 * rng(), wash(dark, .53));
    }
  }));
}

// At pond scale a wash carries the mixture. The same disc or square in
// the middle picks out the more numerous type, even on a small screen.
export function miniature(f: number, variant: number, leaky: boolean, members = 0) {
  const index = f < .5 ? Math.floor(f * 8) : Math.ceil(f * 8);
  return cached(`cell-${index}-${variant}-${leaky}-${members}`, () => plate(48, 48, c => {
    const rim = new Path2D();
    rim.arc(24, 24, 22.2, 0, Math.PI * 2);
    const hue = index >= 4 ? green : red, strength = Math.abs(index - 4) / 4;
    fill(c, rim, mix(C.paper, hue, members ? .06 : .21 + .59 * strength));
    c.save();
    c.clip(rim);
    bloom(c, 29, 34, 23, 18, hue, members ? .16 : .55, 58 + variant);
    bloom(c, 12, 9, 17, 13, C.paper, .47, 24 + variant);
    grain(c, rim, .66);
    c.restore();
    if (members) {
      // Eight molecules can still be counted while the walls open.
      c.save();
      c.translate(24, 24);
      c.rotate(variant * 2.3);
      const count = Math.round(f * members);
      for (let i = 0; i < members; i++) {
        const [x, y] = inside(i, members, 21);
        const ink = i < count ? green : red;
        c.drawImage(particle(ink), x - 5.35, y - 5.35, 10.7, 10.7);
      }
      c.restore();
    } else if (index === 4) {
      c.drawImage(particle(green), 6, 11, 21, 21);
      c.drawImage(particle(red), 21, 18, 21, 21);
    } else {
      c.drawImage(particle(hue), 10, 10, 28, 28);
    }
    if (leaky) c.setLineDash([10, 7.4]);
    line(c, rim, dark, 3.3);
    line(c, rim, C.water, 1.3);
  }));
}

// At zero separation these are the two halves of a circle. As the
// shoulders move apart, the common waist draws down to a single point.
function waist(a: number, b: number, p: number) {
  const d = new Path2D(), h = Math.min(a, b) * (1 - p ** 1.15);
  d.moveTo(0, -h);
  for (const sign of [1, -1]) {
    const r = sign === 1 ? b : a, x = sign * p * r;
    const s = sign * r, u = x * .45 * (1 - p);
    const bend = sign * (h + .552 * (r - h) * p);
    d.bezierCurveTo(u, -bend, x * .45, -s, x, -s);
    d.bezierCurveTo(x + .552 * s, -s, x + s, -.552 * s, x + s, 0);
    d.bezierCurveTo(x + s, .552 * s, x + .552 * s, s, x, s);
    d.bezierCurveTo(x * .45, s, u, bend, 0, sign * h);
  }
  return d;
}

// Arrange the example's two random subsets so that copies emerge by their
// parents, then move into the two lobes without crossing the constriction.
const left = [[-36,-112], [-97,-69], [-56,10], [-98,57], [-35,-50], [-118,-6], [-41,66], [-4,111]];
const right = [[33,-109], [118,-10], [32,32], [93,-71], [29,-42], [76,81]];
const home = [6, 5, 0, 3, 7, 4, 1, 2], away = [4, 1, 3, 5, 0, 2];

/** An irregular ring with one central molecule. */
function inside(i: number, n: number, r: number) {
  const a = (i - 1) / (n - 1) * 2 * Math.PI + .23;
  return i ? [r * .626 * Math.cos(a), r * .626 * Math.sin(a)] : [0, 0];
}

export function ball(c: Pen, t: number, members: number[], r: number) {
  const path = new Path2D();
  path.arc(0, 0, r, 0, 7);
  skin(c, path, 0, 0, r, r);
  members.forEach((k, i) => {
    const [x, y] = inside(i, members.length, r);
    molecule(c, k, x, y, r * .19, t, i);
    if (k && i % 2) spark(c, x * .58, y * .58, 7 + Math.sin(t * 4 + i));
  });
}

/** The same division, first in slow motion, then among competing bubbles. */
export function divide(c: Pen, t: number, full: number[], mask: number, copies: number, p: number, travel: number) {
  const r = 158 + copies * 10, a = lerp(r, 130, p), b = lerp(r, 113, p);
  const dx = travel * 151;
  if (p < 1) skin(c, waist(a, b, p), 0, 0, (1 + p) * a, a);
  else {
    for (const [x, radius] of [[-a, a], [b + dx, b]]) {
      const d = new Path2D();
      d.arc(x, 0, radius, 0, 7);
      skin(c, d, x, 0, radius, radius);
    }
  }
  let l = 0, j = 0;
  const pos = full.map((_, i) => {
    const out = mask & (1 << i), n = out ? j++ : l++;
    const [sx, sy] = out ? right[n] : left[n];
    const [x, y] = out ? inside(away[n], 6, b) : inside(home[n], 8, a);
    return [lerp(sx, x + (out ? b : -a), p) + (out ? dx : 0), lerp(sy, y, p)];
  });
  full.forEach((k, i) => {
    const birth = clamp(12 + copies - i);
    if (!birth) return;
    const [x, y] = pos[i], [u, v] = pos[i < 12 ? i : i - 8];
    molecule(c, k, lerp(u, x, birth), lerp(v, y, birth), 25 * birth, t, i);
  });
  c.save();
  if (p < 1) c.clip(waist(a, b, p));
  for (let i = 0; i < 9; i++) {
    const angle = i * 2.4 + t * .26, d = .26 + i % 3 * .26;
    const side = i % 2 ? b : -a;
    const x = p * side + (i % 2 ? dx : 0);
    const size = d * Math.abs(side);
    spark(c, x + size * Math.cos(angle), size * Math.sin(angle), 8 + Math.sin(i + t * 3) * 2);
  }
  c.restore();
}

// A tissue seen right out to its silhouette. The contour of the nose,
// lips and collar is kept clean even where only part of a cell fits.
const bust = new Path2D(`M126 544C141 443 198 409 302 371Q374 346 369 305
 C368 258 317 232 315 147C313 54 391 14 479 19
 C554 22 612 64 618 137Q624 163 617 176Q613 183 624 197
 L650 231Q655 242 644 246L625 250Q621 255 630 265Q633 271 618 277
 Q630 283 623 290Q613 296 616 303Q627 329 603 335
 Q581 338 549 333Q536 365 563 383C624 417 725 413 762 544Z`);
function hairWash(c: Pen) {
  const hair = new Path2D("M275 68Q437 -71 612 44C610 96 574 97 540 114Q512 136 509 191L466 209Q417 249 374 309L272 242Z");
  fill(c, hair, wash(dark, .38));
  c.save();
  c.clip(hair);
  bloom(c, 390, 223, 133, 114, dark, .49, 25);
  grain(c, hair, .59);
  c.restore();
}

const portrait = () => cached("body", () => plate(960, 540, c => {
  fill(c, bust, mix(green, C.paper, .57));
  c.save();
  c.clip(bust);
  bloom(c, 338, 158, 107, 188, sea, .61, 40);
  bloom(c, 583, 130, 121, 159, C.paper, .72, 29);
  bloom(c, 273, 466, 224, 137, green, .63, 66);
  bloom(c, 474, 275, 114, 64, dark, .28, 22);
  grain(c, bust, .56);
  hairWash(c);
  const rng = brushRandom(99);
  const cells = [.26, .5, .69].map(k => cellStamp(mix(green, C.paper, k)));

  for (let row = -16; row <= 9; row++) for (let col = -16; col <= 13; col++) {
    const x = 470 + (col + row % 2 * .5) * 25, y = 358 + row * 22;
    if (!row && col >= 0 && col <= 1) continue;
    const r = 10 + 3 * rng();
    c.globalAlpha = .23 + .6 * clamp((y - 180 + 135 * rng()) / 222);
    c.drawImage(cells[Math.floor(rng() * 3)], x - r + 3 * rng() - 1, y - r + 3 * rng() - 1, 2 * r, 2 * r);
  }
  c.restore();
  const ink = mix(green, C.ink, .75);
  line(c, bust, ink, 2);
  const cuts = new Path2D();
  for (let i = 0; i < 6; i++) {
    cuts.moveTo(345 + 4 * i, 76 + 3 * i);
    cuts.bezierCurveTo(280 + 4 * i, 221, 416 + 6 * i, 254, 368 + 3 * i, 334 - 4 * i);
    cuts.moveTo(111 + 7 * i, 562);
    cuts.bezierCurveTo(165 + 8 * i, 410, 219, 422 + 5 * i, 289 - 5 * i, 377 + 6 * i);
  }
  for (let i = 0; i < 14; i++) {
    cuts.moveTo(604 - i * 4, 68 - i * 5);
    cuts.bezierCurveTo(590 - i * 6, 125 - i * 4, 447 - i * 9, 76 - i * 3, 405 - i * 7, 186 + i * 3);
  }
  hatch(c, bust, cuts, wash(ink, .62));
  line(c, "M476 226C455 211 445 170 472 168Q501 166 501 197M467 189Q482 183 488 207L481 213M494 235Q478 245 476 227", wash(ink, .72), 1.65);
  line(c, "M562 174Q586 154 606 163M569 191Q583 198 601 192L609 186M618 277L599 276M604 233Q613 238 620 235M558 334Q519 322 500 297", wash(ink, .8), 2);
  line(c, "M532 385Q516 425 510 472M525 463Q562 426 644 433M486 467Q401 417 323 436", wash(ink, .6), 1.4);
}));

export function tissue(c: Pen, t: number, cancer: number) {
  c.drawImage(portrait(), 0, 0, 960, 540);
  const normal = cached("normal", () => plate(176, 176, p => {
    const edge = new Path2D();
    edge.arc(88, 88, 82, 0, 7);
    fill(p, edge, mix(green, C.paper, .6));
    p.save();
    p.clip(edge);
    bloom(p, 40, 113, 67, 65, green, .52, 16);
    bloom(p, 139, 114, 71, 55, green, .38, 19);
    grain(p, edge, .49);
    p.restore();
    line(p, edge, mix(green, C.ink, .46), 4);
    line(p, "M16 105Q27 161 88 161M27 117Q36 150 77 155M133 27Q159 46 159 85", green, 1.4);
    dot(p, 93, 94, 32, green);
    dot(p, 103, 88, 10, mix(green, C.ink, .44));
    for (const [x, y] of [[35,73], [55,133], [123,45], [138,112]]) dot(p, x, y, 5, green);
  }));
  // These centres line up with the two daughters as the focus changes.
  c.drawImage(normal, 483, 346, 24, 24);
  const change = ease(t, cancer, .36), p = ease(t, cancer + .26, 1.04);
  c.save();
  c.translate(470, 358);
  faded(c, 1 - change, () => c.drawImage(normal, -14, -14, 28, 28));
  faded(c, change, () => {
    c.rotate(-.49);
    const r = 19 + 1.2 * Math.sin(4 * (t - cancer)) - p * 2;
    const cell = waist(r, r, p);
    line(c, cell, C.paper, 5);
    fill(c, cell, mix(red, C.paper, .24));
    line(c, cell, mix(red, C.ink, .44), 1.7);
    for (const s of [-1, 1]) {
      const x = s * r * p;
      dot(c, x, 0, r * .56, red);
      dot(c, x + 1.5, 1.8, r * .24, mix(red, C.ink, .64));
      dot(c, x - 2, -r * .78, r * .066, red);
      dot(c, x + r * .71, 4, r * .085, red);
    }
  });
  c.restore();
}

/** Peripheral bubbles seen beyond the focal plane. */
export function current(c: Pen, t: number) {
  c.drawImage(ground("water"), 0, 0, 960, 540);
  const edge = cached("drift", () => plate(1050, 630, p => {
    bloom(p, 40, 208, 183, 276, sea, .16, 43);
    bloom(p, 803, 559, 240, 150, sea, .14, 26);
    bloom(p, 574, 171, 502, 239, C.paper, .6, 44);
    for (const [x, y, r] of [[8,180,150],[186,651,144],[496,-87,176],[890,-41,125],[1026,464,181],[663,692,153]]) {
      const path = new Path2D();
      path.arc(x, y, r, 0, 7);
      fill(p, path, wash(sea, .09));
      line(p, path, wash(sea, .21), 12);
      line(p, path, wash(C.water, .64), 6);
      grain(p, path, .36);
    }
  }));
  c.drawImage(edge, -45 + 10 * Math.cos(t * .6), -45 + 13 * Math.sin(t * .56), 1050, 630);
}
