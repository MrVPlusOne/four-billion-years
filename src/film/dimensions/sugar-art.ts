// PxHere 764600 (CC0), 1200 × 800. Use the extended arm on both sides
// to remove the foreshortening. The two open palms follow the adult
// hand in PxHere 941160 (CC0), turned sideways and seen obliquely.
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, cached, ease, faded, lerp, mix, wash } from "../kit";

const body = new Path2D(`M286 175C285 138 297 109 328 107Q363 103 371 136
 Q369 145 379 155Q380 159 373 160L371 165L370 173Q371 182 352 179L357 182
 C368 171 385 178 395 181Q432 190 450 188Q478 187 521 189
 Q529 188 534 182C538 178 544 174 545 177Q546 180 538 185
 L564 181Q569 180 567 184L545 190L568 188Q573 189 570 192L545 195
 L565 198Q569 199 566 202L545 201L557 207Q559 211 554 211
 L539 205Q531 204 521 202C493 203 471 210 449 209Q418 212 393 210
 Q402 231 401 255Q401 287 405 307
 L406 328L405 333L408 345L407 353L409 373L403 375Q395 428 382 453Q374 470 372 487
 Q370 518 360 584Q369 589 370 594L389 611L391 617L333 618L336 592L340 586L339 532
 Q330 561 327 584Q334 588 332 602L327 617L301 617L302 603L309 586L311 534Q311 506 317 488
 Q325 456 319 420L311 364L305 362L309 350L303 350Q303 336 310 320L313 272Q306 265 307 242
 Q301 256 291 258L296 250Q289 262 275 258L280 252Q275 259 266 253Q280 249 280 227
 L278 228L217 228C192 228 176 221 153 221Q142 224 135 225L119 232
 Q115 232 116 228L130 221L109 222Q105 220 108 218L129 215
 L105 213Q101 210 106 209L129 210L108 205Q104 202 108 201
 L137 205Q126 198 130 196Q133 194 142 202Q149 207 155 208
 Q191 207 219 209Q245 209 281 201Q285 189 286 175Z`);
const red = mix(C.selfish, C.ink, .16), slate = mix(C.machine, C.ink, .36);
const cool = mix(C.membrane, C.ink, .32);
const trunks = [
  [[356, 229], [349, 209], [343, 187], [339, 168], [338, 145], [329, 123]],
  [[350, 209], [318, 202], [276, 212], [218, 217], [169, 214], [148, 214], [131, 213]],
  [[351, 207], [376, 194], [401, 196], [450, 199], [495, 196], [522, 196], [542, 193]],
  [[356, 228], [359, 265], [355, 304], [352, 335], [336, 359], [332, 401], [333, 461], [324, 523], [317, 585], [312, 609]],
  [[352, 335], [373, 353], [375, 394], [359, 452], [358, 487], [350, 534], [349, 585], [376, 609]],
];

function vessels(c: Pen) {
  const random = brushRandom(513);
  function twig(x: number, y: number, a: number, length: number, w: number) {
    if (length < 2.8) return;
    const u = x + length * Math.cos(a), v = y + length * Math.sin(a);
    const bend = (random() - .5) * length * .64;
    line(c, `M${x} ${y}Q${(x + u) / 2 - bend * Math.sin(a)} ${(y + v) / 2 + bend * Math.cos(a)} ${u} ${v}`,
      wash(w > 1 ? red : C.selfish, .39 + .45 * random()), w);
    for (const s of [-1, 1]) twig(u, v, a + s * (.21 + random() * .79), length * (.5 + random() * .24), w * .71);
  }
  for (const path of trunks) {
    for (let i = 1; i < path.length; i++) {
      const [x, y] = path[i - 1], [u, v] = path[i];
      const a = Math.atan2(v - y, u - x), n = Math.ceil(Math.hypot(v - y, u - x) / 5);
      for (let j = 0; j < n; j++) {
        const k = (j + random() * .6) / n, p = lerp(x, u, k), q = lerp(y, v, k);
        const r = q < 187 ? 13 : q > 411 ? 7 : p < 298 || p > 395 ? 6 : 17;
        twig(p, q, a + (j % 2 ? -1 : 1) * (.75 + random() * .92), r * (.47 + random()), 1.3);
      }
      const w = lerp(4.9, 1.1, i / path.length);
      const [l, b] = path[Math.max(0, i - 2)], [r, d] = path[Math.min(path.length - 1, i + 1)];
      const trunk = new Path2D();
      trunk.moveTo(x, y);
      trunk.bezierCurveTo(x + (u - l) / 6, y + (v - b) / 6, u - (r - x) / 6, v - (d - y) / 6, u, v);
      line(c, trunk, red, w);
      line(c, trunk, C.selfish, w * .64);
    }
  }
}

const figure = () => cached("circulation", () => plate(510, 540, c => {
  c.translate(-75, -92);
  fill(c, body, mix(C.paper, C.membrane, .19));
  c.save();
  c.clip(body);
  bloom(c, 284, 239, 123, 198, cool, .4, 89);
  bloom(c, 382, 317, 79, 195, C.card, .86, 22);
  bloom(c, 363, 187, 112, 72, C.energy, .26, 2);
  bloom(c, 310, 480, 49, 184, cool, .38, 81);
  bloom(c, 336, 613, 137, 34, C.ink, .67, 62);
  grain(c, body, .59);
  vessels(c);
  fill(c, "M262 260Q287 178 285 136L306 107L354 102L371 125Q352 119 344 142Q328 154 328 175Q311 204 310 258Z", cool);
  line(c, "M351 141Q360 137 366 142M353 146Q360 150 366 145M369 166L361 165", slate, 1.6);
  dot(c, 362, 146, 2.3, C.ink);
  bloom(c, 315, 213, 24, 92, C.ink, .19, 44);
  bloom(c, 333, 615, 72, 22, cool, .68, 29);
  c.restore();
  line(c, body, slate, 1.55);
  line(c, "M300 121Q278 151 276 208Q271 239 266 242M311 114Q284 157 292 211Q294 233 277 253M320 139Q301 217 314 241M286 196Q290 237 266 254", wash(cool, .78), 1.45);
}));

/** x is the left edge of the 1200-pixel reference, in the film frame. */
export function circulation(c: Pen, x: number, t: number) {
  c.save();
  c.translate(x + 12, -52);
  c.scale(.866, .866);
  c.drawImage(figure(), 75, 92, 510, 540);
  // The pulse divides again at the pelvis.
  const beat = t * 1.13 % 1;
  for (const [i, path] of trunks.entries()) {
    const u = (beat - (i === 4 ? .28 : 0)) / (i < 3 ? .64 : i === 4 ? .7 : .98);
    if (u <= 0 || u >= 1) continue;
    const n = u * (path.length - 1), [a, b] = path[Math.floor(n)], [d, e] = path[Math.ceil(n)];
    const px = lerp(a, d, n % 1), py = lerp(b, e, n % 1);
    if (i !== 1 || px > 307 || px < 260) dot(c, px, py, 3.2 - u * 1.9, wash(C.card, .94 * Math.sin(Math.PI * u)));
  }
  c.translate(357, 223);
  const k = 1 + .15 * Math.exp(-80 * (beat - .19) ** 2);
  c.scale(k, k);
  const heart = "M-10-3Q-11-11-5-9L-7-15Q1-19 2-10Q10-12 11-4Q17 17 11 16Q-13 10-10-3Z";
  fill(c, heart, C.selfish);
  line(c, heart, red, 1.7);
  line(c, "M-7-6Q-2-8 4 0L9 10M4 0L10 1", wash(C.card, .68), 1.2);
  c.restore();
}

// Porcelain and a paper sack. Show the open mouths, all three empty.
export function measures(c: Pen) {
  const table = "M234 365L687 365L748 462H184Z";
  fill(c, table, mix(C.paper, C.proton, .19));
  line(c, table, slate, 1.7);
  fill(c, "M184 462H748V484H184Z", mix(C.machine, C.proton, .37));
  for (const x of [278, 457, 609]) fill(c, oval(x, 426, 68, 8), wash(slate, .18));
  const set = cached("measures", () => plate(202, 343, p => {
    const handle = new Path2D("M127 39C209 0 191 106 125 104L128 89C174 85 187 24 130 58Z");
    const cup = new Path2D("M18 31C18 77 31 110 55 116L56 122Q83 132 109 122L110 116Q139 104 144 31Z");
    const mouth = oval(81, 31, 63, 19);
    for (const shape of [handle, cup, mouth]) {
      fill(p, shape, C.card);
      p.save(); p.clip(shape);
      bloom(p, shape === mouth ? 46 : 125, 56, 47, 84, C.membrane, .53, 8);
      bloom(p, 90, 110, 81, 23, cool, .41, 36);
      grain(p, shape, .54);
      p.restore(); line(p, shape, slate, 1.55);
    }
    line(p, "M20 40C32 67 133 65 143 40M30 83C53 106 115 106 130 84", cool, 3.7);
    line(p, "M21 46C32 72 129 72 141 47M47 110Q77 125 112 113", cool, 1.2);
    line(p, "M24 30Q68-3 140 29", C.card, 3);
    p.translate(16, 157);
    const sack = new Path2D("M9 17L21 63L10 82L8 161L99 174L141 153L134 72L127 59L140 8L81 2Z");
    const kraft = mix(C.energy, C.dead, .58);
    fill(p, sack, mix(kraft, C.paper, .36));
    p.save(); p.clip(sack);
    bloom(p, 104, 150, 99, 74, C.energy, .47, 22);
    bloom(p, 6, 85, 26, 94, C.paper, .56, 47);
    fill(p, "M102 28L140 9L149 153L99 175L109 82L96 62Z", wash(red, .29));
    fill(p, "M9 17L33 80L14 99L49 84L72 114L100 56L99 28Z", wash(C.card, .22));
    fill(p, "M9 17L78-5L140 9L103 32Z", mix(kraft, C.ink, .57));
    line(p, "M9 17L103 32L140 9M103 32L96 62L109 82L99 175M124 21L114 60L122 78L118 134L98 173L63 135M118 134L141 154M21 63L45 83", wash(C.ink, .66), 1.2);
    grain(p, sack, .47);
    p.restore(); line(p, sack, slate, 1.65);
  }));
  const px = set.width / 202;
  c.drawImage(set, 0, 0, set.width, px * 138, 380, 323, 165, 113);
  c.drawImage(set, 0, px * 152, set.width, px * 190, 530, 263, 183, 172);
}

const sugar = mix(C.energy, C.ink, .53);
const crystals = () => cached("crystals", () => plate(330, 148, p => {
  const r = brushRandom(43);
  const heap = new Path2D("M9 119C54 109 120 15 154 14C196 4 255 92 320 117Q275 136 151 135Q40 134 9 119Z");
  fill(p, heap, C.card);
  p.save(); p.clip(heap);
  bloom(p, 269, 78, 106, 122, C.energy, .42, 5);
  bloom(p, 131, 132, 132, 30, sugar, .23, 16);
  grain(p, heap, .53);
  p.restore(); line(p, heap, sugar, 1.3);
  const flecks = ["M0-3L3-2L2 2L-2 2L-3-1Z", "M-3-2L2-3L3 1L-1 3Z"];
  for (let i = 0; i < 3200; i++) {
    const x = r() * 322, y = r() * 140;
    if (!p.isPointInPath(heap, x * p.getTransform().a, y * p.getTransform().d)) continue;
    p.save(); p.translate(x, y); p.rotate(r() * 5);
    const d = flecks[i % 2];
    fill(p, d, wash(i % 5 ? C.card : C.energy, .65));
    line(p, d, wash(sugar, r() * .69), r() + .28);
    p.restore();
  }
}));

export function spoon(c: Pen, x: number, y: number, scale: number, full: number, tilt: number) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.rotate(tilt);
  c.drawImage(cached("spoon", () => plate(478, 166, p => {
    p.translate(104, 107);
    const edge = new Path2D("M-97 3C-100-26-30-40 34-30C84-23 79-10 108-13Q255-48 312-84C352-105 372-72 342-53C293-27 179-12 105 0Q85 4 71 18C29 50-76 46-97 3Z");
    fill(p, edge, mix(C.machine, C.paper, .54));
    p.save(); p.clip(edge);
    bloom(p, 56, 5, 99, 30, slate, .88, 53);
    bloom(p, -53, -12, 68, 26, C.card, .93, 632);
    fill(p, "M-99-8Q-50 35 82-1Q13 79-99 25Z", slate);
    fill(p, "M-94-3C-70 26 12 28 88-5L220-31Q279-43 376-80Q320-33 120-3C78-1 66 25 5 27Q-70 33-94-3Z", C.card);
    fill(p, "M-87-4Q-74-37 42-27C-9-14-35-18-50 1Z", cool);
    fill(p, "M84-13Q289-50 360-97Q248-43 107-7Z", C.card);
    const cuts = new Path2D();
    for (let i = 0; i < 18; i++) {
      const u = -47 + i * 5;
      cuts.moveTo(u, 23); cuts.lineTo(u + 19, 42);
    }
    hatch(p, edge, cuts, C.ink);
    grain(p, edge, .59); p.restore();
    line(p, edge, C.ink, 1.6);
    line(p, "M-95-4C-80 23 31 29 76 3L96-8Q231-31 336-66", slate, 1.6);
  })), -104, -107, 478, 166);
  faded(c, full, () => c.drawImage(crystals(), -91, -53, 164, 67));
  c.restore();
}

const tin = () => cached("tin", () => plate(170, 283, p => {
  p.translate(85, 35);
  const metal = mix(C.machine, C.paper, .67);
  const can = new Path2D("M-62 0L-63 11Q-74 20-74 39L-74 201Q-74 215-63 225L-61 231C-45 254 44 254 61 231L63 225Q74 215 74 201L74 37Q74 23 63 11L62 0Z");
  fill(p, can, metal);
  p.save(); p.clip(can);
  const enamel = new Path2D("M-74 31Q0 69 74 31V207Q0 245-74 207Z");
  fill(p, enamel, C.selfish);
  bloom(p, 62, 128, 41, 168, C.ink, .51, 72);
  bloom(p, -42, 125, 23, 161, C.proton, .77, 55);
  bloom(p, -38, 95, 12, 158, C.card, .29, 98);
  const r = brushRandom(454);
  for (let i = 0; i < 22; i++) {
    const x = (r() - .5) * 102, y = 61 + r() * 140;
    line(p, oval(x, y, 2 + r() ** 3 * 12), wash(C.paper, r() * .86), 1.9);
  }
  line(p, "M-72 207Q5 242 74 207M-69 22Q2 59 69 22M-63 225Q0 256 63 225", slate, 2);
  line(p, "M-70 25Q0 62 71 24M-63 228Q0 260 63 228", C.card, 3);
  grain(p, can, .74); p.restore();
  line(p, can, slate, 1.7);
  for (const w of [64, 58, 52]) {
    const lid = oval(0, 0, w, .31 * w);
    fill(p, lid, w === 58 ? C.card : metal); line(p, lid, slate, 1.45);
  }
  fill(p, oval(-30, 0, 20, 10), C.ink);
  line(p, oval(10, 0, 19, 7), slate, 6);
  line(p, oval(10, 0, 19, 7), C.card, 3);
  dot(p, -2, 0, 3.7, slate);
}));

export function pour(c: Pen, t: number, tilt: number, flow: number, gone: number) {
  const x = 747, y = 218, grow = ease(flow, .1, .9);
  c.save(); c.translate(x, y);
  c.rotate(lerp(-1.74, -2.17, tilt));
  c.scale(.88, .88);
  c.translate(30, 0);
  c.drawImage(tin(), -85, -35, 170, 283);
  c.restore();
  const r = brushRandom(62);
  for (let i = 0; i < 322; i++) {
    const u = (t * 2.48 + r()) % 1;
    const spread = 1 + 1.7 * u;
    const a = x + (r() - .5) * 12 * spread - 10 * u;
    const b = y + (173 - grow * 76) * u ** 1.66, radius = 1.2 + r() * 1.6;
    if (flow < .16 * u || flow > .84 + u * .16) continue;
    const crystal = new Path2D();
    crystal.moveTo(a - radius, b);
    crystal.lineTo(a - .6 * radius, b - radius);
    crystal.lineTo(a + radius, b - radius * .7);
    crystal.lineTo(a + radius * .7, b + radius);
    crystal.closePath();
    fill(c, crystal, i % 4 ? C.card : C.energy);
    line(c, crystal, wash(sugar, .6), .67);
  }
  if (!grow) return;
  const s = .73 * Math.cbrt(grow) * (1 - gone);
  c.drawImage(crystals(), 735 - 165 * s, 391 - 127 * s, 330 * s, 148 * s);
}
