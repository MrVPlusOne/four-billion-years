// The same seed at the table and on the plant. The washes stay attached
// to the seed while the section in wrinkle.ts changes shape.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, mix, wash } from "../kit";

const { PI, sin, cos } = Math;
export const leaf = mix(C.ok, C.reporterB, .58), ink = mix(C.ok, C.ink, .65);
const light = mix(leaf, C.paper, .52), blue = mix(C.membrane, C.ink, .42);

function oval(x: number, y: number, a: number, b: number, angle = 0) {
  const p = new Path2D();
  p.ellipse(x, y, a, b, angle, 0, 2 * PI);
  return p;
}

export function skin(variant: number, dry: boolean) {
  return cached(`skin-${variant}-${dry}`, () => plate(228, 228, c => {
    c.translate(114, 114);
    const seed = variant * 17 + 33, random = brushRandom(seed);
    const base = dry ? mix(C.energy, leaf, .12) : mix(leaf, C.ok, .07 * variant);
    const shade = dry ? mix(C.energy, ink, .71) : mix(C.ok, leaf, .22);
    const pale = mix(base, C.paper, .65);
    const area = new Path2D();
    area.rect(-114, -114, 228, 228);
    fill(c, area, mix(base, C.paper, dry ? .39 : .06));
    if (!dry) {
      c.globalCompositeOperation = "screen";
      fill(c, area, wash(C.ok, .89));
      c.globalCompositeOperation = "multiply";
      fill(c, area, wash(C.reporterB, .24));
      c.globalCompositeOperation = "source-over";
    }
    bloom(c, 52, 46, 106, 78, shade, .53, seed);
    bloom(c, -1, 92, 112, 43, dry ? shade : ink, .32, seed + 4);
    bloom(c, 90, -7, 32, 71, shade, .37, seed + 2);
    bloom(c, -72, 24, 44, 74, base, .57, seed + 12);
    bloom(c, -24, -39, 76, 60, pale, .38, seed + 7);
    bloom(c, -48, -57, 35, 26, C.paper, .28, seed + 21);
    bloom(c, -4, -28, 65, 40, base, .18, seed + 1);
    const strokes = new Path2D();
    for (let j = 0; j < 17; j++) {
      const a = -.56 + j * .047 + random() * .2, d = 103 - 2.42 * j;
      strokes.moveTo(d * cos(a) - 7, d * sin(a) - 3);
      strokes.arc(-7, -3, d, a, 2.53 - .07 * j + random() * .15);
    }
    line(c, strokes, wash(ink, dry && variant ? .23 : .46), .77);
    for (let j = 0; j < 175; j++) {
      const a = random() * PI * 2, r = 104 * Math.sqrt(random());
      dot(c, r * cos(a), r * sin(a), .28 + random() * .66, wash(random() < .45 ? shade : pale, .45));
    }
    grain(c, area, dry ? .43 : .31);
  }));
}

// The small pale scar where the pea was attached to the pod.
export function hilum(c: Pen, angle: number) {
  c.save();
  c.rotate(angle);
  c.translate(0, 13); c.scale(.86, .78);
  const hollow = "M-23 76C-13 67 13 67 23 76C14 89-11 90-23 76Z";
  fill(c, "M-37 72Q-26 60 2 65T37 69Q24 92-6 91Q-28 91-37 72", wash(ink, .19));
  fill(c, hollow, mix(light, C.paper, .4));
  line(c, hollow, ink, 1.05);
  line(c, "M-20 76C-9 72 8 80 19 76M-33 68Q-18 60-2 62M-28 82Q-16 95 9 90", ink, .92);
  line(c, "M-26 81Q-13 94 4 91M20 83L25 79", C.paper, 1.6);
  fill(c, "M-15 75Q0 83 13 78Q-2 86-15 75", wash(ink, .58));
  dot(c, 15, 76, 1.75, ink);
  c.restore();
}

export function pod(c: Pen, front: boolean) {
  const tile = cached(front ? "lip" : "pod", () => plate(800, 340, g => {
    g.translate(400, 170);
    const s = new Path2D(front
      ? "M-356 27C-265 19-239 49-159 66C-67 86 44 90 155 68Q249 53 307-22C276 58 216 105 105 121C-112 153-198 72-268 45Q-317 30-356 27Z"
      : "M-356 27C-301 17-302-46-223-93C-142-143-89-108-16-115C121-129 196-87 271-60Q307-49 307-22C284 62 186 118 39 119C-160 138-258 21-356 27Z");
    fill(g, s, front ? leaf : light);
    g.save(); g.clip(s);
    bloom(g, -198, -18, 145, 117, C.ok, .51, 34);
    bloom(g, 10, -55, 246, 69, C.paper, .51, 92);
    bloom(g, 201, 56, 161, 118, C.ok, .53, 71);
    bloom(g, -15, 89, 230, 66, ink, .5, 35);
    bloom(g, -94, 47, 160, 42, leaf, .49, 11);
    grain(g, s, .52);
    const rand = brushRandom(74), veins = new Path2D();
    for (let i = -290; i < 272; i += front ? 4 : 13) {
      const y = 137 - .00121 * i * i, dx = i * .22;
      veins.moveTo(i, y);
      veins.quadraticCurveTo(i + dx * .4, y - 20, i + dx + 5, y - (front ? 41 : 107) - 24 * rand());
      if (!front) {
        veins.moveTo(i, -123 + i * i * .00075);
        veins.quadraticCurveTo(i + dx, -81, i + dx + 9, -21 - rand() * 35);
      }
    }
    line(g, veins, wash(ink, .4), front ? .72 : .95);
    g.restore();
    line(g, s, ink, 1.9);
    if (front) {
      line(g, "M-302 30C-254 37-171 84-77 87Q151 107 259 28", light, 3.5);
      line(g, "M-145 88C-15 136 158 121 233 63M-89 107Q-11 128 56 119", wash(ink, .83), 1.6);
      return;
    }
    line(g, "M-311 6C-267-69-221-107-157-112Q-124-115-69-108M-9-110Q86-120 167-90T281-45", C.ok, 4);
    line(g, "M-286-21Q-224-107-146-105M45-109Q146-101 220-67", C.paper, 2.8);
    // The hooked tip and the tapering sepals at the stem end.
    line(g, "M-343 25Q-372 24-380 40", ink, 2.8);
    const stem = "M276-44Q313-41 365-110L381-96Q356-57 311-24L298-9Z";
    const cap = "M302-39Q266-85 181-101Q229-81 239-57Q205-57 173-40Q218-46 247-26Q225 5 204 8Q241 12 274-3Q272 31 244 58Q310 15 308-33Z";
    fill(g, stem, leaf); line(g, stem, ink, 2);
    fill(g, cap, mix(leaf, C.ok, .63)); line(g, cap, ink, 2);
    line(g, "M213-89Q262-71 300-35L367-98M202-45Q257-42 293-32Q239 4 218 5M257 40Q280 22 303-27", light, 1.7);
    line(g, "M270-3Q287-17 290-24M299-34L260-31M316-40L376-99", ink, 1.3);
    fill(g, oval(373, -103, 10, 3, .66), light);
  }));
  c.drawImage(tile, -400, -170, 800, 340);
}

// In the same glass as the water at the end of the protein film.
export function tumbler(c: Pen, t: number) {
  const tile = cached("glass", () => plate(294, 400, g => {
    g.translate(147, 200);
    const glass = "M-134-156L-110 153C-108 193 108 194 110 153L134-156";
    const water = new Path2D("M-124-82L-104 138C-98 178 98 177 104 138L124-82Z");
    fill(g, glass, C.water);
    fill(g, water, mix(C.membrane, C.water, .21));
    g.save(); g.clip(water);
    bloom(g, 63, 92, 82, 117, C.membrane, .35, 43);
    bloom(g, -107, 13, 65, 164, C.membrane, .53, 5);
    bloom(g, -40, -23, 104, 94, C.card, .54, 121);
    fill(g, "M-111-97L-88 146L-78 147L-89-110ZM-75-104L-62 183H-54L-64-104ZM88-100L66 164L90 158L110-118Z", wash(C.card, .63));
    grain(g, water, .29);
    g.restore();
    line(g, glass, blue, 3.1);
    line(g, water, wash(blue, .64), 1.5);
    line(g, "M121-145L98 139Q95 158 39 161M-124-143L-110 39M-106 146C-79 179 71 180 106 146", blue, 1.7);
    fill(g, oval(0, -156, 134, 30), C.water);
    for (const [x, y] of [[134, 30], [129, 24]]) line(g, oval(0, -156, x, y), blue, 2.1);
    const surface = oval(0, -82, 124, 24);
    fill(g, surface, mix(C.water, C.membrane, .13));
    line(g, surface, blue, 2.1);
    line(g, "M-107-84C-90-106 89-113 113-83M-92-78Q-67-61-9-65", C.card, 3.9);
  }));
  c.drawImage(tile, -147, -200, 294, 400);
  for (let i = 0; i < 9; i++) {
    const u = (t * .14 + .381 * i) % 1;
    const x = 79 * sin(i * 5) + 3 * sin(t * 2 + i), y = 145 - 207 * u, r = 2 + i % 4;
    line(c, oval(x, y, r, r), wash(blue, .68 * sin(PI * u)), 1.4);
  }
}

export function sunshine(c: Pen, t: number) {
  c.drawImage(cached("sun", () => plate(520, 345, g => {
    bloom(g, 260, 38, 188, 119, C.energy, .13, 88);
    for (let i = -7; i <= 7; i++) {
      g.save(); g.translate(260, 30); g.rotate(.198 * i);
      const length = 135 + 103 * (1 + sin(44 * i + 2)) / 2;
      fill(g, `M-4 57Q-13 123 0 ${length}Q21 117 7 57Z`, wash(C.energy, .14));
      line(g, `M0 67V${length * .77}`, wash(C.energy, .48), 1.3);
      g.restore();
    }
    const sun = oval(260, 30, 58, 58);
    fill(g, sun, mix(C.energy, C.paper, .23));
    g.clip(sun);
    bloom(g, 249, 63, 49, 41, C.energy, .78, 41);
    grain(g, sun, .24);
    line(g, sun, C.energy, 4);
  })), 220, -12 + 4 * sin(t), 520, 345);
}

export const chosen = [480, 200];
export const chosenRadius = 54;

export function peaInBowl(c: Pen, index: number, angle: number) {
  const s = new Path2D("M-97-24C-86-72-48-98-6-98C49-102 98-69 99-5C99 56 64 96 8 98C-53 101-112 55-97-24Z");
  c.save();
  c.clip(s);
  c.drawImage(skin(index % 4, false), -114, -114, 228, 228);
  hilum(c, angle);
  c.restore();
  line(c, s, ink, 2.1);
}

export function bowl() {
  return cached("porcelain", () => plate(960, 540, c => {
    const foot = "M342 402L350 454C381 491 584 495 612 454L618 402Z";
    const face = new Path2D("M161 204C176 336 249 447 469 454C648 457 781 385 799 204C720 340 256 341 161 204Z");
    const rim = oval(480, 204, 319, 105);
    fill(c, foot, mix(C.membrane, C.paper, .31)); line(c, foot, ink, 2.2);
    line(c, "M350 446C394 482 568 484 612 446", blue, 3);
    fill(c, rim, mix(C.water, C.membrane, .28)); line(c, rim, blue, 2.2);
    c.save();
    const limit = new Path2D("M161 204L154 5H810V204C720 340 256 341 161 204Z");
    c.clip(limit);
    const rand = brushRandom(970);
    // Stagger the ranks so the mound hides the inside of the dish.
    for (const [y, n, spacing] of [[142, 5, 85], [165, 6, 85], [201, 7, 82], [247, 6, 87], [290, 5, 85]]) {
      for (let j = 0; j < n; j++) {
        c.save();
        const u = j - (n - 1) / 2;
        c.translate(480 + u * spacing + 24 * (rand() - .5), y - 31 * cos(u * .85) + 26 * (rand() - .5));
        const r = .46 + rand() * .088;
        c.scale(r, r * (.94 + rand() * .1));
        peaInBowl(c, Math.floor(rand() * 4), rand() * 2 * PI);
        c.restore();
      }
    }
    c.translate(435, 323); c.scale(.5, .48);
    peaInBowl(c, 2, .18);
    c.restore();
    fill(c, face, C.water);
    c.save(); c.clip(face);
    bloom(c, 471, 437, 310, 75, C.membrane, .3, 44);
    bloom(c, 731, 317, 146, 195, blue, .44, 93);
    bloom(c, 311, 366, 104, 114, C.card, .85, 13);
    grain(c, face, .35);
    const hatching = new Path2D();
    for (let i = 0; i < 22; i++) {
      hatching.moveTo(796 - i * 3.5, 231 + 6 * i);
      hatching.quadraticCurveTo(749 - i * 2.7, 409, 603 - 5 * i, 446);
    }
    line(c, hatching, wash(blue, .41), .8);
    line(c, "M163 238C233 386 745 376 801 231M196 324C321 466 643 460 764 327", C.membrane, 5.4);
    line(c, "M160 227C238 376 745 366 804 221M201 336C317 470 643 478 762 338", blue, 1.8);
    line(c, "M166 216C267 355 707 348 793 215", C.card, 4);
    c.restore();
    line(c, face, blue, 2.3);
    // A few shelled peas beside the bowl.
    for (const [x, y, a] of [[169, 407, .5], [247, 449, 2.4], [771, 431, -1.1]]) {
      c.save(); c.translate(x, y); c.scale(.47, .47);
      peaInBowl(c, 1, a);
      c.restore();
    }
  }));
}
