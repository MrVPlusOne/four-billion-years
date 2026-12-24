// The crop holds its place while the light changes. Leaf folds and the
// branching of the tassel follow the New Ulm field in NARA 558244.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, clamp, faded, ground, mix, wash } from "../kit";
import { dna } from "../molecules";
import { honey, kernel, umber } from "../replicators/corn-art";

export const blue = mix(C.membrane, C.ink, .2);
export const grass = mix(C.ok, C.energy, .38), pine = mix(C.ok, C.ink, .54);
const lime = mix(grass, C.energy, .47), straw = mix(C.energy, C.paper, .55);
const { sin, cos, PI } = Math;

// Each ribbon rolls over at a different point. Bring the underside
// around the crease in darker ink, leaving the top of the rib pale.
function blade(c: Pen, x: number, y: number, w: number, h: number, angle: number, tint: number) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(w / 222, h / 128);
  const face = new Path2D("M-5 1C20-33 45-103 96-119C122-127 145-139 164-124L156-94C141-89 135-86 116-83C66-73 50-14 0 26Q-6 20-5 1");
  const back = new Path2D(w > 200 || w < -195
    ? "M151-128C183-126 198-84 208-66C226-43 207-23 221 8C197-6 186-48 173-53C158-62 151-92 133-90Q143-118 151-128"
    : "M145-129C176-128 191-77 201-56C227-3 204-18 224 32Q205 11 197-12C185-46 153-48 142-94Q151-117 145-129");
  fill(c, face, mix(lime, pine, tint));
  c.save(); c.clip(face);
  bloom(c, 8, -20, 84, 143, pine, .44, 33);
  bloom(c, 126, -131, 82, 42, straw, .48, 123);
  const veins = new Path2D();
  for (let i = 0; i < 12; i++) {
    veins.moveTo(-8, 3 * i);
    veins.bezierCurveTo(60, -96 + 3 * i, 97, -155 + 5 * i, 168, -128 + 4 * i);
  }
  line(c, veins, wash(pine, .4), .72);
  line(c, "M-6 16C56-79 96-121 177-110", wash(straw, .74), 2.8);
  grain(c, face, .51);
  c.restore();
  line(c, face, pine, 1.14);
  fill(c, back, mix(grass, pine, .37 + tint * .6));
  c.save(); c.clip(back);
  for (let i = 0; i < 9; i++) {
    line(c, `M${136 + i * 4}-131C${157 + i * 5}-83 ${187 + i * 3}-96 221 12`, wash(straw, i === 5 ? .53 : .19), i === 5 ? 2 : .8);
  }
  bloom(c, 167, -71, 68, 42, C.ink, .25, 68);
  grain(c, back, .54);
  c.restore();
  line(c, back, pine, 1.12);
  line(c, "M151-127Q169-124 179-105", wash(straw, .54), 1.84);
  c.restore();
}

// Seen from the side, the ear sits in a leaf axil. The silks reach
// out above it. Leave a cutaway down the centre to see the kernels.
function ear(c: Pen) {
  c.save(); c.translate(13, 443); c.rotate(.41);
  const rng = brushRandom(944);
  for (let i = 0; i < 65; i++) {
    const x = 20 * rng() - 10, end = 64 * (rng() - .39);
    line(c, `M${x}-116Q${x * 2} ${-174 - rng() * 32} ${end} ${-151 - rng() * 31}`, mix(umber, straw, rng()), 1.4);
  }
  const shape = new Path2D("M-7 0Q-28-78-17-124Q-14-148 0-148C19-149 24-116 21-63L11 0Z");
  fill(c, shape, mix(umber, honey, .36));
  c.save(); c.clip(shape);
  for (let i = 0; i < 14; i++) for (let j = -2; j <= 2; j++) {
    const x = j * 8.5, y = -141 + i * 8.4 + Math.abs(j) * 1.2;
    const k = new Path2D(`M${x - 4} ${y - 3}q4-2 8 0v6q-4 2-8 0Z`);
    fill(c, k, mix(C.energy, straw, rng() * .94));
    line(c, k, umber, .53);
    line(c, `M${x - 2} ${y - 2}l3-.5`, wash(C.paper, .64), .92);
  }
  c.restore();
  for (const s of [1, -1]) {
    c.save(); c.scale(s, 1);
    const husk = new Path2D(s > 0 ? "M9 11C47-77 19-124 16-153C14-60 8-65-16 0Z" : "M10 10Q38-41 17-160C24-46-25-52-15 0Z");
    fill(c, husk, s > 0 ? grass : lime);
    c.save(); c.clip(husk);
    for (let i = -5; i < 7; i++) line(c, `M${i * 4} 8Q${i * 3 + 25}-62 17-158`, wash(pine, .53), .72);
    bloom(c, -2, 0, 25, 63, pine, .62, 25);
    grain(c, husk, .65);
    c.restore();
    line(c, husk, pine, 1.3);
    c.restore();
  }
  c.restore();
}

// The long central spike stands above two fans of smaller branches.
// Empty glumes remain on a sterile tassel, without the hanging anthers.
function tassel(sterile: boolean) {
  return cached(`panicle-${sterile}`, () => plate(218, 175, c => {
    c.translate(109, 162);
    const random = brushRandom(155);
    for (const [x, h, bow] of [[-84, 58, 3], [81, 71, -26], [-63, 94, -6], [63, 54, -15], [-52, 63, 7],
      [37, 108, -15], [-33, 118, 6], [22, 78, -8], [88, 40, -27], [-72, 46, -6], [7, 148, -3]]) {
      const at = (u: number): [number, number] => [u * x + 3 * sin(u * PI), -h * u + (sterile ? .39 * h * u ** 2 : 0) + bow * sin(u * PI)];
      const axis = new Path2D();
      const n = Math.round(Math.hypot(x, h) / 3.3);
      for (let j = 0; j <= n; j++) axis.lineTo(...at(j / n));
      line(c, axis, umber, 1.8);
      for (let j = 4; j <= n; j++) {
        const u = j / n, [a, b] = at(u), [d, e] = at(u + .1);
        c.save(); c.translate(a, b); c.rotate(Math.atan2(e - b, d - a) + (j % 2 ? 1 : -1) * (.28 + random() * .33));
        const glume = new Path2D("M0 0Q3-3 9 0Q3 2 0 0");
        fill(c, glume, sterile ? C.dead : mix(lime, straw, random()));
        line(c, glume, umber, .66);
        c.restore();
        if (!sterile && random() > .37) {
          const side = j % 2 ? 1 : -1;
          line(c, `M${a} ${b}q${side * 4}-1 ${side * 4} 6`, umber, .65);
          line(c, `M${a + side * 4} ${b + 2}l${side * 1.1} ${3 + random() * 3}`, mix(honey, straw, random()), 2.3);
        }
      }
    }
  }));
}

/** Coordinates are given at full size relative to the stalk. The ear
 * points toward (82, 284) and the tassel branches from (0, 161). */
export function stalk(c: Pen, x: number, y: number, size: number, lean: number, sterile: number, donor = false) {
  c.save(); c.translate(x, y); c.scale(size, size);
  c.transform(1, 0, -lean, 1, lean * 540, 0);
  c.drawImage(cached(donor ? "donor" : "stalk", () => plate(522, 570, q => {
    q.translate(261, 0);
    if (donor) {
      blade(q, 0, 308, 181, 113, -.21, .32);
      blade(q, 0, 231, -121, 72, -.28, .17);
    } else {
      blade(q, 0, 311, 162, 119, -.42, .39);
      blade(q, 0, 245, -132, 86, .26, .33);
    }
    blade(q, 0, 468, 215, 141, .23, .55);
    const stem = new Path2D("M-10 590L-8 446L-12 345L-6 259L-2 154H2L5 249L7 347L12 443L13 590Z");
    fill(q, stem, grass);
    line(q, stem, pine, 1.6);
    line(q, "M-6 590L-4 446L-8 345L-3 252L-1 170", wash(straw, .73), 2.6);
    line(q, "M5 590L5 446L0 347L3 249", wash(pine, .49), 3.8);
    for (const h of [250, 327, 444, 535]) line(q, `M-9 ${h}q10 5 19 0`, pine, 2.4);
    if (donor) blade(q, -4, 330, -182, 111, .24, .41);
    else blade(q, -4, 332, -230, 105, .15, .19);
    ear(q);
    blade(q, 1, 448, -189, 121, donor ? -.31 : .04, .5);
    fill(q, "M-13 451Q-5 459 26 444L10 472L10 510L-10 490Z", grass);
    line(q, "M-13 451Q-5 459 26 444L10 472", pine, 1.3);
    line(q, "M9 452Q3 462 1 495", lime, 2);
    blade(q, 4, 551, 241, 126, .23, .33);
    blade(q, 3, 527, -235, 118, donor ? .13 : .35, .08);
  })), -261, 0, 522, 570);
  for (const bare of [false, true]) faded(c, bare ? sterile : 1 - sterile,
    () => c.drawImage(tassel(bare), -109, 0, 218, 175));
  c.restore();
}

/** A small plant in the distance or in one of the seed rows. */
export function tuft(c: Pen, x: number, y: number, size: number, colour: string, seed: number) {
  c.save(); c.translate(x, y); c.scale(size, size);
  const rng = brushRandom(seed);
  line(c, "M0 3V-39", pine, 2.1);
  for (let i = 0; i < 8; i++) {
    const h = i * 5, s = i % 2 ? 1 : -1;
    const w = (14 + rng() * 21 - i) * s, v = h + 12 + rng() * 23;
    const leaf = new Path2D(`M0 ${-h} Q${w * .72} ${-v - 15} ${w} ${-v + 18} Q${w * .83} ${-v + 3} 0 ${3 - h}`);
    fill(c, leaf, mix(colour, rng() > .5 ? pine : lime, rng() * .52));
    line(c, leaf, wash(pine, .7), .66);
    line(c, `M0 ${1 - h}Q${w * .76} ${-v - 8} ${w} ${-v + 18}`, wash(straw, .55), .86);
  }
  c.restore();
}

export function field(c: Pen, evening = false) {
  c.drawImage(cached(evening ? "evening" : "daylight", () => plate(960, 540, q => {
    q.drawImage(ground("paper"), 0, 0, 960, 540);
    const sky = new Path2D("M0 0H960V540H0Z");
    fill(q, sky, wash(evening ? C.energy : C.membrane, evening ? .14 : .08));
    for (let i = 0; i < 6; i++) {
      bloom(q, 160 * i, -47, 332, 213, evening ? C.machine : C.membrane, evening ? .26 : .084, 36 + i);
      bloom(q, 168 * i + 35, 335, 321, 166, evening ? C.proton : C.energy, evening ? .25 : .2, 95 + i);
    }
    dot(q, evening ? 604 : 745, evening ? 382 : 125, evening ? 80 : 61, wash(C.paper, .84));
    const random = brushRandom(872);
    for (let i = 0; i < 14; i++) bloom(q, random() * 990, random() * 335, 105 + random() * 97, 11 + random() * 22, C.paper, .29, i + 41);
    const horizon = evening ? 438 : 344;
    for (let i = -5; i < 975; i += 7) {
      const y = horizon + sin(i * .012) * 7;
      bloom(q, i, y, 24, 3 + 21 * random(), pine, .1, i + 525);
    }
    q.fillStyle = mix(pine, C.paper, .25); q.fillRect(0, horizon, 960, 540 - horizon);
    for (let row = 0; row < 6; row++) {
      const size = .35 + row * row * .116;
      for (let x = -30; x < 1010; x += size * 31) {
        const y = horizon + size * (evening ? 89 : 63) + 21 * random();
        tuft(q, x, y, size, mix(pine, grass, random()), 817 + Math.floor(random() * 570));
        if (random() > .29) {
          q.save();
          q.translate(x, y - size * 45);
          q.rotate(.26 * random() - .13);
          const h = (.66 + .57 * random()) * size;
          line(q, `M0 0v${-h * 14}`, pine, h * .96);
          q.drawImage(tassel(false), -h * 16, -h * 37, h * 32, h * 26);
          q.restore();
        }
      }
    }
    fill(q, sky, wash(evening ? C.ink : C.paper, evening ? .07 : .13));
    grain(q, sky, .14);
  })), 0, 0, 960, 540);
}

/** The gold ring is the same mark in the organelle and in the seed. */
export function loop(c: Pen, x: number, y: number, r: number, gene = 0) {
  const ring = new Path2D();
  ring.ellipse(x, y, r, 1.09 * r, .29, 0, PI * 2);
  fill(c, ring, mix(straw, C.paper, .66));
  line(c, ring, C.paper, r * .6);
  line(c, ring, umber, r * .44);
  line(c, ring, C.energy, r * .28);
  if (gene) {
    const arc = new Path2D();
    arc.arc(x, y, r, -.93, .21);
    line(c, arc, wash(C.selfish, gene), r * .42);
  }
}

export function seed(c: Pen, x: number, y: number, size: number, gold: number, gene: number) {
  c.save(); c.translate(x, y);
  c.scale(size / 400, size / 400);
  kernel(c, { tone: 0, spots: [], full: false }, 7);
  c.restore();
  if (gold) faded(c, gold, () => loop(c, x, y + size * .17, size * .156, gene));
}

export function spark(c: Pen, x: number, y: number, size: number, t: number) {
  c.save(); c.translate(x, y); c.scale(size / 80, size / 80);
  const path = "M-28-3L28 3";
  line(c, path, C.paper, 34);
  line(c, path, mix(C.membrane, C.paper, .79), 26);
  dna(c, [[-36, -3], [36, 3]], { seq: "GTCAGTTAC", twist: 1, t, strands: [C.membrane, blue] });
  c.restore();
}

export function pollen(c: Pen, x: number, y: number, r: number, t: number, dna: number, spoiled = 0) {
  c.save(); c.translate(x, y);
  c.scale(r / 62, r / 62);
  const rim = new Path2D();
  for (let i = 0; i < 120; i++) {
    const a = i * PI / 60, d = 61 + 1.6 * sin(5 * a) - spoiled * (9 + 12 * sin(3 * a) + 5 * cos(7 * a));
    rim.lineTo(d * cos(a), d * sin(a) * (1 - spoiled * .47));
  }
  rim.closePath();
  fill(c, rim, mix(straw, C.dead, spoiled));
  c.save(); c.clip(rim);
  bloom(c, 32, 42, 77, 62, C.energy, .5 * (1 - spoiled), 71);
  for (let i = 0; i < 57; i++) {
    const a = i * 2.4, d = 44 + sin(i * 542) * 12;
    dot(c, d * cos(a), d * sin(a), 1.7, wash(umber, .38));
  }
  c.restore();
  line(c, rim, umber, 2.8);
  faded(c, 1 - spoiled, () => line(c, "M26-44Q39-41 44-27", straw, 7));
  faded(c, dna * (1 - spoiled), () => spark(c, 0, 0, 82, t));
  faded(c, clamp(spoiled), () => line(c, "M-19-16L17 18M17-16L-19 18", C.selfish, 8));
  c.restore();
}
