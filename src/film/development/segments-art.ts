// The outlines of the dorsal head, abdomen and wing, painted for transmitted
// light on pale paper.
// CC0 iNaturalist photos 26824694, 469627451, 47565568 and 714131070.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, ease, faded, lerp, mix, wash } from "../kit";

const honey = mix(C.energy, C.paper, .56), rust = mix(C.proton, C.ink, .32);
const ochre = mix(C.energy, C.proton, .43), umber = mix(rust, C.ink, .62);
const vein = mix(C.reporterA, C.ink, .68);
const red = mix(C.selfish, C.ink, .21);
const sides = [-1, 1];

function shell(c: Pen, d: string, hue: string, x: number, y: number, w: number, h: number) {
  const p = new Path2D(d);
  fill(c, p, hue);
  c.save();
  c.clip(p);
  bloom(c, x + .29 * w, y + .45 * h, w * 1.1, h, umber, .52, 12);
  bloom(c, x - .27 * w, y - .43 * h, w * .81, h * .93, honey, .7, 53);
  bloom(c, x + .65 * w, y + .11 * h, w * .39, h, rust, .4, 75);
  line(c, p, wash(umber, .25), 8);
  grain(c, p, .76);
  c.restore();
  line(c, p, umber, 1.7);
  return p;
}

function bristle(c: Pen, x: number, y: number, u: number, v: number, w: number) {
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(v, u));
  dot(c, 0, 0, w, wash(umber, .61));
  const l = Math.hypot(u, v);
  fill(c, `M0 ${-w / 2} Q${l * .45} ${-w * 1.6} ${l} 0 Q${l * .38} 0 0 ${w / 2}`, C.ink);
  c.restore();
}

function eye(c: Pen, d: string, x: number, y: number, r: number) {
  const p = new Path2D(d);
  fill(c, p, red);
  c.save();
  c.clip(p);
  bloom(c, x - .25 * r, y - .45 * r, 1.1 * r, 1.38 * r, C.selfish, .96, 34);
  bloom(c, x - .22 * r, y - .6 * r, .85 * r, .8 * r, C.proton, .57, 9);
  bloom(c, x + .24 * r, y + 1.2 * r, r, 1.3 * r, C.ink, .43, 8);
  bloom(c, x - .12 * r, y - .55 * r, .55 * r, .54 * r, honey, .42, 18);
  // The compound eye rolls away at both edges. Rows crowd together there.
  const random = brushRandom(345);
  for (let j = -19; j <= 19; ++j) for (let i = -11; i <= 11; ++i) {
    const u = Math.sin((i + j % 2 * .5) * .14);
    const a = x + r * (1.28 * u + j * .023), b = y + r * (.124 * j + u * .49);
    const q = .071 * r * Math.sqrt(1 - u * u);
    dot(c, a, b, q, wash(red, .12 + random() * .4));
    dot(c, a - .31 * q, b - .32 * q, q * .56, wash(honey, .05 + random() * .25));
  }
  grain(c, p, .51);
  c.restore();
  line(c, p, honey, 3.6);
  line(c, p, red, 1.9);
}

// Femur, tibia and five tarsomeres, with a pair of hooks on the last one.
// Profiles after Ken Kneidel's ventral view, iNaturalist 469627469 (CC0).
function limb(c: Pen, length: number, r: number, foot = false) {
  const ends = foot ? [0, .4, .61, .75, .87, 1] : [0, 1];
  c.save();
  const rand = brushRandom(62);
  for (let i = 1; i < ends.length; i++) {
    const l = (ends[i] - ends[i - 1]) * length;
    const p = new Path2D(`M0 0 Q-2 ${-r} ${l * .38} ${-r}
      Q${l + r * .45} ${-r * .85} ${l} 0 Q${l} ${r} ${l * .72} ${r * .75}
      C${l * .54} ${r} 0 ${r * 1.35} 0 0Z`);
    fill(c, p, mix(ochre, honey, .53));
    c.save();
    c.clip(p);
    if (!foot) {
      bloom(c, l * .27, -.14 * r, l * .35, r * .89, honey, .75, 18);
      bloom(c, l * .6, .67 * r, l * .56, .79 * r, rust, .55, 53);
      bloom(c, l, 0, l * .21, r * 1.4, umber, .52, 66);
    }
    line(c, `M2 0 Q${.56 * l} ${r} ${l-2} 0`, wash(rust, .33), r * .46);
    line(c, `M2 -1 Q${.24 * l} ${-r} ${l * .82} ${-r * .52}`, wash(C.paper, .63), .18 * r);
    grain(c, p, .52);
    c.restore();
    line(c, p, umber, 1.45);
    dot(c, l, 0, r * .49, umber);
    for (let u = 2; u < l; u += 1.6 + rand() * 4) {
      const h = (rand() > .5 ? 1 : -1) * r;
      bristle(c, u, h * .7, r * (.69 + .68 * rand()), h * (.3 + rand()), .43 + r * .032);
    }
    c.translate(l, 0);
    if (foot) c.rotate(-.115);
  }
  if (foot) line(c, "M-2 0Q5-6 6-2 M-2 0Q6 6 7 2", umber, 1.8);
  c.restore();
}

function legs(c: Pen, side: number) {
  const joints = [
    [[36, -45], [107, -92], [139, -125], [161, -165]],
    [[46, 10], [126, 21], [175, 75], [211, 117 + side * 6]],
    [[38, 72], [87, 145], [100 + side * 5, 217], [158 + side * 11, 253]],
  ];
  for (const leg of joints) for (let i = 0; i < 3; i++) {
    const [x, y] = leg[i], u = leg[i + 1][0] - x, v = leg[i + 1][1] - y;
    c.save();
    c.translate(x, y);
    c.rotate(Math.atan2(v, u));
    limb(c, Math.hypot(u, v), [5.4, 3.2, 1.85][i], i === 2);
    c.restore();
  }
}

function abdomen(c: Pen) {
  c.save();
  c.translate(-82, 91);
  c.scale(.57, .51);
  const p = shell(c, "M31 90C24 16 93-3 143 4C255 1 277 53 253 137Q254 173 242 202Q242 244 222 270Q214 298 188 312Q143 373 93 326Q73 302 68 270Q46 258 46 211Q35 192 38 152Q29 127 31 90Z", ochre, 143, 160, 116, 183);
  c.save();
  c.clip(p);
  const bars = new Path2D(`M20 97Q109 22 272 57V-49H18Z
    M30 113C75 93 110 109 150 90Q222 91 257 115L260 146Q136 100 27 153Z
    M19 171Q96 179 149 164Q221 178 265 184L268 211Q108 190 19 206Z
    M18 223Q82 236 143 221Q218 239 270 232L268 286Q142 263 16 265Z
    M20 265Q176 321 252 265L253 367H21Z`);
  fill(c, bars, umber);
  bloom(c, 98, 130, 53, 227, honey, .35, 88);
  bloom(c, 211, 205, 105, 126, C.ink, .32, 34);
  line(c, "M27 156Q136 105 260 151M19 210Q108 194 268 215M18 275Q143 253 239 285", wash(honey, .68), 3);
  grain(c, p, .8);
  const rand = brushRandom(15);
  for (let i = -8; i <= 8; i++) for (let j = 0; j < 13; j++)
    bristle(c, 144 + 13 * i + rand() * 6, 43 + j * 23 + rand() * 9, i * 1.54, 9 + rand() * 14, 1.56);
  c.restore();
  for (let i = 0; i < 4; i++) for (const side of sides)
    bristle(c, 144 + side * (108 - i * i * 3.2), 92 + i * 57, side * 18, 28, 2.8);
  line(c, p, umber, 3.5);
  c.restore();
}

export const front = new Path2D("M0-66C-43-66-64-48-69-9Q-76 31-47 40Q0 60 47 40Q76 31 69-9C64-48 43-66 0-66Z");
export const rear = new Path2D("M-49 36Q0 53 49 36Q72 48 57 83Q0 122-57 83Q-72 48-49 36Z");

function thorax(c: Pen) {
  shell(c, "M-60-32Q-58-81 0-80Q58-81 60-32Z", rust, 0, -59, 62, 24);
  for (const [p, y] of [[rear, 67], [front, -8]] as const) {
    fill(c, p, ochre);
    c.save();
    c.clip(p);
    bloom(c, 15, y + 24, 91, 63, umber, .76, 71);
    bloom(c, -15, y - 22, 55, 58, honey, .86, 12);
    bloom(c, -21, y, 47, 76, rust, .38, 5);
    const rand = brushRandom(6);
    for (let i = -7; i <= 7; i++) for (let j = -5; j <= 3; j++)
      bristle(c, 8 * i + rand() * 3, y + j * 9 + rand() * 3, i * .51, 5 + rand() * 5, .92);
    grain(c, p, .77);
    c.restore();
    line(c, p, umber, 1.7);
  }
  shell(c, "M-37 24Q0 15 37 24Q20 66 0 65Q-21 62-37 24Z", rust, 0, 39, 40, 24);
  line(c, "M-32 24Q-3 18 26 23M-57-7Q-59 18-31 37M57-7Q59 18 31 37", wash(honey, .77), 1.25);
  for (const s of sides) {
    for (const [x, y, u, v] of [[50, -45, 26, 32], [43, -10, -4, 36], [29, 32, -14, 39], [12, 56, -18, 29], [46, 74, 14, 32]])
      bristle(c, s * x, y, s * u, v, 1.86);
  }
}

function arista(c: Pen) {
  const shaft = "M0 0Q32-22 65-29M13-8l9-19M25-15l15-17M38-20l16-13M22-13l22 6M41-21l19 3M55-26l17 3";
  line(c, shaft, wash(honey, .78), 2.7);
  line(c, shaft, umber, 1.47);
}

function head(c: Pen) {
  shell(c, "M-61-67Q-79-116-39-142Q-6-161 39-142Q79-116 61-67Q35-76 0-69Q-37-76-61-67Z", ochre, 0, -112, 69, 45);
  for (const s of sides) {
    c.save();
    c.scale(s, 1);
    eye(c, "M36-143C73-141 92-88 66-68Q33-91 36-143Z", 56, -106, 21);
    line(c, "M13-137Q17-105 7-88M23-129Q28-107 32-101", rust, 1.3);
    shell(c, "M5-144Q8-158 27-161C40-164 27-137 13-137Q7-137 5-144Z", ochre, 18, -150, 12, 12);
    for (const [x, y, u, v] of [[27, -126, 8, -29], [32, -88, -27, 14], [44, -85, 31, 24], [13, -86, -7, 21]])
      bristle(c, x, y, u, v, 1.52);
    c.translate(26, -151);
    c.scale(.69, .69);
    arista(c);
    c.restore();
  }
  for (const [x, y] of [[0, -105], [-5, -97], [5, -97]]) {
    dot(c, x, y, 3.8, rust);
    dot(c, x, y, 2.4, C.ink);
  }
}

/** T2 wing hinge at (±62, 0), T3 haltere at (±53, 70). */
export function body(c: Pen, legLight = 0) {
  const layer = (name: string, paint: (p: Pen) => void) => cached(name, () => plate(470, 470, p => {
    p.translate(235, 190);
    paint(p);
  }));
  const limbs = layer("legs", p => {
    legs(p, 1);
    p.scale(-1, 1);
    legs(p, -1);
  });
  c.drawImage(limbs, -235, -190, 470, 470);
  const fly = layer("cuticle", p => { abdomen(p); thorax(p); head(p); });
  faded(c, 1 - .39 * legLight, () => c.drawImage(fly, -235, -190, 470, 470));
}

const leading = "M42 164Q95 149 201 118L208 121C267 91 449 53 566 83Q655 103 679 171";
const hinge = "M22 194Q19 175 39 155Q56 144 96 154Q113 152 129 167L112 185Q125 189 133 210Q116 227 73 214Q38 228 22 194Z";
const rim = new Path2D(leading + "C694 244 587 309 454 329Q289 361 191 319Q151 301 139 263Q121 211 46 208Z");
const veins = new Path2D(`M64 180Q158 169 215 118
  M78 184C189 178 357 128 561 82
  M74 185Q174 172 260 176C366 151 571 150 680 181
  M87 191Q193 201 256 195Q293 207 369 220Q526 212 658 238
  M97 199Q253 219 360 264Q397 291 428 335
  M260 176Q256 185 256 195M369 220Q367 245 360 264`);

function membrane(c: Pen) {
  c.save();
  c.clip(rim);
  fill(c, rim, wash(C.water, .41));
  bloom(c, 208, 159, 291, 126, C.reporterA, .31, 22);
  bloom(c, 388, 318, 210, 65, C.membrane, .39, 30);
  bloom(c, 492, 187, 205, 102, C.reporterA, .24, 7);
  bloom(c, 525, 209, 163, 62, C.paper, .88, 6);
  bloom(c, 535, 87, 110, 54, C.energy, .16, 29);
  const rand = brushRandom(789), nap = new Path2D();
  for (let i = 0; i < 4700; i++) {
    const x = 95 + rand() * 600, y = 70 + rand() * 275;
    nap.moveTo(x, y);
    nap.lineTo(x + 4 + rand() * 2, y + (y - 160) * .022);
  }
  line(c, nap, wash(vein, .28), .91);
  line(c, rim, wash(vein, .16), 24);
  line(c, rim, wash(C.water, .8), 13);
  grain(c, rim, .26);
  line(c, veins, wash(vein, .13), 13);
  c.translate(0, 4);
  line(c, veins, wash(C.water, .94), 5);
  c.translate(0, -4);
  line(c, veins, vein, 3.4);
  c.restore();
  line(c, rim, vein, 3.2);
  line(c, leading, umber, 6);
  line(c, leading, honey, 2.2);
  for (let i = 0; i < 95; i++) {
    const t = i / 95, u = 1 - t;
    const x = 208 * u ** 3 + 3 * t * u * (267 * u + 449 * t) + 566 * t ** 3;
    const y = 121 * u ** 3 + 3 * t * u * (91 * u + 53 * t) + 83 * t ** 3;
    line(c, `M${x} ${y}l${4 + rand() * 5} ${-5 - 6 * rand()}`, umber, 1.1);
  }
  const joint = shell(c, hinge, ochre, 78, 185, 61, 31);
  line(c, joint, umber, 3.4);
  line(c, "M35 173Q89 148 112 173Q97 193 78 190L45 210M81 189Q110 190 130 206", umber, 3.4);
}

/** A single pin at the shoulder. The two crossveins stay connected as the blade opens. */
export function wing(c: Pen, angle: number, spread = 1, light = 0) {
  if (spread <= 0) return;
  c.save();
  c.rotate(angle);
  c.scale(.55 * spread, .55 * spread * lerp(.14, 1, ease(spread, .15, .85)));
  c.translate(-53, -184);
  c.drawImage(cached("wing", () => plate(390, 180, p => {
    p.scale(.55, .55);
    p.translate(0, -40);
    membrane(p);
  })), 0, 40, 390 / .55, 180 / .55);
  faded(c, light, () => {
    c.clip(rim);
    c.clip(new Path2D("M0 0H700V360H0Z" + hinge), "evenodd");
    fill(c, rim, wash(C.reporterA, .18));
    line(c, veins, mix(C.membrane, C.ink, .39), 4.4);
  });
  c.restore();
}

export function haltere(c: Pen, angle: number) {
  c.save();
  c.rotate(angle);
  const stalk = "M0 0Q16-5 46 0";
  line(c, stalk, umber, 7.4);
  line(c, stalk, C.energy, 4.4);
  line(c, "M0 -2Q16-5 42-1", honey, 1.35);
  const bulb = shell(c, "M40 0C39-9 54-15 62-10C72-6 70 9 61 12Q42 14 40 0Z", C.energy, 55, 0, 14, 12);
  fill(c, bulb, wash(C.energy, .49));
  line(c, "M42-4Q52-12 59-10M4 4L8-4M9 3L13-4", honey, 1.5);
  c.restore();
}

// Frontal view traced about (350, 230) in Ken Kneidel's iNaturalist
// micrograph 469627422 (CC0). Keep the two antennal sockets fixed.
function portrait(c: Pen) {
  shell(c, "M-66 96Q-55 129-74 177Q-54 207 0 194Q54 207 74 177Q55 129 66 96Z", rust, 0, 148, 63, 46);
  shell(c, "M-52 161Q-60 215-11 219L0 212Q14 234 42 200L54 158Q21 142 0 157Q-28 132-52 161Z", ochre, 0, 179, 54, 38);
  for (let i = -6; i <= 6; i++) line(c, `M${i * 7} 161q${i * 1.3} 16 ${-i} ${46 - Math.abs(i) * 2}`, wash(umber, .5), 1.05);
  shell(c, "M-119-88Q-92-128-32-124Q0-139 32-124Q92-128 119-88C171-46 164 66 106 110Q87 138 0 122Q-87 138-106 110C-164 66-171-46-119-88Z", ochre, 0, -5, 152, 131);
  bloom(c, -31, -90, 48, 25, honey, .31, 91);
  bloom(c, 19, 62, 45, 26, rust, .32, 92);
  const rand = brushRandom(46);
  for (const s of sides) {
    c.save();
    c.scale(s, 1);
    fill(c, "M4-54Q51-81 93-52L102 98Q47 69 32 42Q14 19 4-54Z", wash(umber, .42));
    fill(c, "M0 54Q43 49 68 83L83 109Q9 70 0 91Z", wash(umber, .33));
    line(c, "M1-70Q36-67 67-87M65-88L89-66M9-51Q28-60 48-54M29 55Q46 52 78 84M7 86Q24 93 62 91", rust, 2.6);
    eye(c, "M87-111C193-91 193 40 106 85Q83 85 81 30C91-37 67-49 87-111Z", 123, -12, 42);
    shell(c, "M9-45Q26-71 55-51Q63-36 41-18Q16-10 9-45Z", rust, 32, -38, 26, 18);
    dot(c, 32, -38, 13, umber);
    for (let i = 0; i < 63; i++) {
      const y = 118 * rand() - 33;
      bristle(c, 80 - rand() * 13, y, 8 + rand() * 8, rand() * 12, 1);
    }
    for (const [x, y, u, v] of [[77, -114, -31, -58], [91, -106, 59, -26], [81, -97, 40, -41], [69, -94, 20, -27],
      [75, 83, -67, -22], [67, 90, -55, -2], [81, 104, 31, 39], [47, 168, 35, 14], [31, -120, -27, -38]])
      bristle(c, x, y, u, v, 1.92);
    c.restore();
  }
  line(c, "M-5-41Q-8-6-20 27Q-15 42 0 44M-28 90Q-18 87-6 89M-3 89L2 89", wash(honey, .72), 2.26);
  for (const [x, y] of [[0, -112], [-14, -125], [14, -125]]) {
    dot(c, x, y, 6, rust);
    dot(c, x, y, 3.8, C.ink);
  }
}

function feeler(c: Pen) {
  shell(c, "M-9-4Q4-21 20-4Q29 1 21 23Q6 28-5 18Z", ochre, 7, 4, 18, 17);
  const p = shell(c, "M9 14Q22 5 39 25C65 79 32 102 13 70Q-14 31 9 14Z", C.machine, 24, 48, 24, 36);
  fill(c, p, wash(C.ink, .4));
  line(c, "M9 21Q7 39 28 66", wash(C.water, .45), 2.4);
  bristle(c, 13, 1, 17, -25, 1.75);
  bristle(c, 18, 0, 26, -21, 1.6);
  bristle(c, 21, 6, 23, -11, 1.15);
  c.translate(27, 19);
  c.rotate(-.18);
  c.scale(2.08, 2.08);
  arista(c);
}

function headLeg(c: Pen, t: number, side: number, k: number, joints: number) {
  c.scale(k, k);
  shell(c, "M-7 6Q-18-11 16-32Q39-37 30-16Q6 15-7 6Z", ochre, 10, -13, 21, 19);
  c.translate(23, -25);
  const twitch = Math.sin(t * 1.7 + side);
  const a = -.69 + side * .055 + (1 - k) * .52, b = .96 + .035 * side + (1 - k) * .6;
  // Each part pivots about the end of the previous one.
  const part = (length: number, radius: number, foot = false) => {
    c.drawImage(cached("leg" + length, () => plate(200, 80, p => {
      p.translate(10, 40);
      limb(p, length, radius, foot);
    })), -10, -40, 200, 80);
  };
  const mark = () => faded(c, joints, () => {
    const p = new Path2D();
    p.arc(0, 0, 17, 0, Math.PI * 2);
    line(c, p, C.paper, 7);
    line(c, p, red, 4);
  });
  c.rotate(a);
  part(165, 13);
  c.translate(165, 0);
  c.rotate(b - a);
  part(157, 8);
  mark();
  c.translate(157, 0);
  c.rotate(.32 + .09 * side + .074 * twitch);
  part(112, 5, true);
  mark();
}

/** The same leg as the thorax, enlarged at the roots of the antennae. */
export function face(c: Pen, t: number, k: number, joints = 0) {
  c.drawImage(cached("portrait", () => plate(370, 420, p => {
    p.translate(185, 185);
    portrait(p);
  })), -185, -185, 370, 420);
  for (const s of sides) {
    c.save();
    c.scale(s, 1);
    c.translate(32, -38);
    faded(c, 1 - ease(k, 0, .37), () => {
      c.rotate(.057 * Math.sin(t * 2 + s));
      feeler(c);
    });
    if (k > 0) headLeg(c, t, s, k, joints);
    c.restore();
  }
}
