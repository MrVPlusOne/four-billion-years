// The birches hold the cold light from the sky. The last of the sun
// reaches the torn turf but leaves the floor of the pit in shadow.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, cached, camera, ease, faded, ground, lerp, mix, say, wash } from "../kit";

const earth = mix(C.ink, C.proton, .31), dusk = mix(C.membrane, C.ink, .6);
const straw = mix(C.energy, C.paper, .4), tea = mix(C.proton, C.energy, .42);
const ivory = mix(C.paper, C.energy, .09);

function birch(c: Pen, x: number, y: number, w: number, lean: number, seed: number) {
  const r = brushRandom(seed);
  c.save();
  c.translate(x, y);
  c.transform(w / 50, 0, lean, 1, 0, 0);
  const trunk = new Path2D("M-41 6C-18-15-33-134-23-195Q-17-240-24-350L-21-590H17L16-315C23-211 21-117 26-34Q27-4 46 5Q8-1-41 6Z");
  fill(c, trunk, mix(C.paper, C.machine, .28));
  c.save();
  c.clip(trunk);
  for (let j = 0; j < 12; j++) {
    bloom(c, -23, -j * 47, 28, 82, dusk, .26, seed + j);
    bloom(c, 18, -j * 48, 19, 69, ivory, .39, seed + j);
  }
  for (let j = 0; j < 165; j++) {
    const v = -540 * r(), a = r() < .48 ? 1 : -1, u = a * (6 + r() * 19);
    const width = -a * (4 + r() * 19);
    line(c, `M${u} ${v}q${width * .4} 1 ${width} ${2 - 4 * r()}`, wash(C.ink, .25 + r() * .56), .45 + 1.65 * r());
    if (j % 5) continue;
    c.save();
    c.translate(a * 25, v); c.scale(-a * (.34 + r()), .3 + r());
    fill(c, "M-6-14Q5-3 22-5L13-3L32 0L19 1L29 4Q10 2 0 13Z", wash(C.ink, .86));
    line(c, "M4 10Q14 5 22 7M3-11L14-8", C.ink, 1.1);
    c.restore();
  }
  for (let i = 0; i < 49; i++) {
    const a = r() * 59 - 32;
    line(c, `M${a} 7l${-a * .35 + r() * 7} ${-9 - r() * 82}`, wash(C.ink, .54), r() * 4 + .5);
  }
  grain(c, trunk, .79);
  c.restore();
  line(c, trunk, wash(C.ink, .8), 1.2);
  bloom(c, 0, 4, 58, 8, C.ink, .51, seed);
  fill(c, "M-44 3Q-21 3-20-28Q-18-5-23 0L-4-5Q13 5 22-17Q25 8 54 4Q8 10-44 3", wash(C.ink, .75));
  for (let j = 0; j < 62; j++) {
    const u = (r() - .5) * 113, v = r() * 9;
    const d = (r() - .5) * 16;
    line(c, `M${u} ${v}q${d * .4} -4 ${d} ${-r() * 14}`, wash(j % 4 ? C.ink : C.energy, .65), .4 + r() * 1.5);
  }
  c.restore();
}

// Loose sprays of yellow leaves, held on fine drooping twigs.
function bough(c: Pen, x: number, y: number, scale: number, seed: number) {
  const r = brushRandom(seed);
  c.save(); c.translate(x, y); c.scale(scale, Math.abs(scale));
  fill(c, "M-15 42Q-19 18-10 19C37-11 75-13 133-56L188-71L132-51Q79-4 39 1Q9 11-2 36Q-12 34-15 42Z", C.ink);
  line(c, "M-16 44Q5 43 8 28M-18 17L-3 21M-10 14L14 7M-7 31Q13 6 62-8", wash(earth, .78), 1.5);
  line(c, "M59-6L95-34L168-70M113-40Q203-86 320-42M196-58L257-64L338-53", C.ink, 2);
  for (let j = 0; j < 21; j++) {
    const start = 52 + r() * 234, top = start < 155 ? 21 - start * .56 : -55;
    const n = 6 + r() * 16;
    let u = start, v = top;
    const twig = new Path2D();
    twig.moveTo(u, v);
    for (let k = 0; k < n; k++) {
      u += r() * 3 + 11 * (1 - k / n) ** 2; v += 3 + r() * 6;
      twig.lineTo(u, v);
      if (r() < .42) continue;
      c.save(); c.translate(u, v);
      const s = .33 + r() * .67;
      c.scale((k % 2 ? -1 : 1) * s, s);
      c.rotate(r() * .9 - .6);
      const leaf = "M0 0Q5 4 11 5Q10 14 19 17Q1 15 0 0";
      fill(c, leaf, wash(mix(tea, straw, r()), .89));
      line(c, "M0 0L14 13", wash(earth, .76), 1);
      c.restore();
    }
    line(c, twig, wash(C.ink, .84), .97);
  }
  c.restore();
}

function woods(c: Pen) {
  const r = brushRandom(1913), all = new Path2D();
  all.rect(0, 0, W, H);
  c.drawImage(ground("water"), 0, 0, W, H);
  fill(c, all, mix(C.machine, C.water, .47));
  bloom(c, 558, 137, 428, 175, tea, .49, 66);
  bloom(c, 561, 160, 258, 157, straw, .78, 131);
  dot(c, 578, 116, 36, ivory);
  for (let j = 0; j < 4; j++) {
    const tint = mix(C.machine, C.ink, j * .32);
    for (let i = 0; i < 42; i++) {
      const x = r() * W, y = 157 + j * 31 + r() * 34;
      if (Math.abs(x - 535) < 96 + j * 41 && r() < .75) continue;
      const dx = r() * 84 - 42, ink = wash(tint, .22 + .145 * j);
      line(c, `M${x} ${y}l${dx} -337`, ink, 1 + r() * (3 + j * 4));
      for (let k = 0; k < 7; k++) {
        const v = 39 + 205 * r(), a = r() < .5 ? 1 : -1, d = a * (8 + 24 * r());
        line(c, `M${x + dx * v / 337} ${y - v}l${d} -23l${.6 * d} -31m${-.6 * d} 31l${d} -8`, ink, .68 + j * .18);
      }
    }
    for (let i = 0; i < 29; i++) {
      const x = 42 * i - 60, y = 202 + j * 29 + r() * 21;
      bloom(c, x, y, 64, 38 + r() * 61, tint, .28 + j * .09, 1 + j * 29 + i);
    }
    bloom(c, 507, 205 + 27 * j, 400, 48, ivory, .22, 17 + j);
  }
  const turf = new Path2D("M-5 222Q149 235 263 227Q387 242 422 233T571 234Q751 219 961 212V550H-5Z");
  fill(c, turf, mix(earth, C.machine, .38));
  c.save(); c.clip(turf);
  for (let i = 0; i < 68; i++) {
    bloom(c, r() * W, 226 + r() * 282, 74 + r() * 131, 14 + r() * 46,
      [C.ink, C.energy, C.ink, C.machine, C.proton][i % 5], .19 + r() * .24, 311 + i);
  }
  bloom(c, 501, 244, 282, 50, straw, .52, 61);
  c.restore();
  // Low brush breaks up the boundary between the trees and the clearing.
  for (let i = 0; i < 215; i++) {
    const x = i * 4.6, y = 229 + 5 * Math.sin(x * .033) - Math.max(0, x - 560) * .03;
    const depth = .27 + Math.abs(x - 495) / 635;
    bloom(c, x, y, 10 + r() * 21, 6 + r() * 13, i % 3 ? dusk : tea, .28 * depth, i + 99);
    for (let j = 0; j < 5; j++) {
      const k = 2 * r() - 1;
      line(c, `M${x} ${y + 3}q${k * 3} -6 ${k * 12} ${-r() * 26 * depth}`, wash(C.ink, .46 * depth), .41 + r() * .74);
    }
  }
  for (const [x, y, w, d] of [[131, 260, 32, -.18], [250, 237, 21, .09], [309, 238, 11, .06], [712, 247, 19, -.11], [752, 242, 30, -.17], [905, 299, 36, .06]]) {
    birch(c, x, y, w, d, x);
  }
  for (let i = 0; i < 3200; i++) {
    const x = r() * W, y = 229 + 310 * r(), s = (y - 165) / 143;
    line(c, `M${x} ${y}l${s * (1 + r() * 5)} ${s * (r() - .53) * 3}`,
      wash([C.ink, tea, straw, C.dead, earth][i % 5], r() * .61), .2 + r() * s);
  }
  // Long breaks in the cold shade. Leave the ground between them quiet
  // for the date, then the opening of the dig.
  for (const [x, w] of [[131, 32], [250, 21], [309, 11], [712, 19], [752, 30]]) {
    const end = x + (x - 578) * 1.74;
    fill(c, `M${x} 247L${end} 533H${end + 3 * w}L${x + w * .55} 247Z`, wash(dusk, .14));
  }
  bloom(c, 515, 375, 272, 84, dusk, .42, 93);
  bloom(c, 492, 369, 185, 59, C.ink, .53, 91);
  bloom(c, 526, 170, 202, 136, straw, .31, 69);
  grain(c, all, .34);
}

function foreground(c: Pen) {
  const r = brushRandom(2211);
  birch(c, 67, 500, 87, -.14, 114);
  birch(c, 144, 357, 39, .08, 101);
  birch(c, 874, 407, 59, -.09, 121);
  birch(c, 930, 566, 81, .17, 931);
  bough(c, 140, 69, .88, 317);
  bough(c, 877, 54, -.76, 411);
  bough(c, 96, 223, .43, 219);
  for (let i = 0; i < 170; i++) {
    const x = r() * W, y = 588 - (x < 180 || x > 827 ? 220 : 80) * r();
    const h = 23 + 73 * r(), d = 75 * (r() - .5);
    const ink = mix(C.ink, tea, r() ** 3 * .91);
    line(c, `M${x} ${y}q${d * .35} ${-h * .8} ${d} ${-h}`, ink, .75 + r() * 1.4);
    if (i % 2) continue;
    for (let j = 0; j < 5; j++) {
      const u = x + d * (1 - j / 7), v = y - h * (1 - j / 11);
      fill(c, `M${u} ${v}q-11 -2 -20 -15q14 0 20 15q2 -9 19 -13q-6 12 -19 13`, wash(ink, .8));
    }
  }
}

// The same broken end appears by each of the four samples at the end.
export function fragment(c: Pen, x: number, y: number, size: number, angle: number) {
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(size / 98, size / 98);
  const bone = "M-29-8C-42-22-54-12-47-3Q-54 4-49 9Q-45 14-32 8C-18 2 18 3 44 7L39 1L49-1L42-7Q17-3-29-8Z";
  fill(c, bone, ivory); line(c, bone, earth, 1.8);
  fill(c, "M-49 6Q-42 8-32 3Q-5-3 40 3L44 7Q-4 1-32 8Q-46 15-49 6", wash(earth, .32));
  line(c, "M-46-3L-41-2M-36-7Q-33-1-38 4M-31-3Q-21 0 10 0M44-5L27-1", wash(earth, .68), 1.2);
  c.restore();
}

function excavation(c: Pen) {
  const r = brushRandom(1127);
  const pit = new Path2D("M249 277L368 270L376 273L591 266L705 274L742 312L755 318L813 399L792 414L605 429L364 433L152 424L157 407L190 364L192 349Z");
  line(c, pit, mix(earth, C.dead, .31), 7);
  fill(c, pit, earth);
  const floor = new Path2D("M268 309L469 307L684 302L807 401L648 433H149L192 382Z");
  c.save(); c.clip(pit);
  fill(c, floor, mix(earth, C.ink, .72));
  for (let i = 0; i < 78; i++) {
    const x = 150 + r() * 662, y = 261 + r() * 175;
    bloom(c, x, y, 10 + r() * 47, 5 + r() * 17, i % 4 ? C.ink : C.proton, .29, i + 43);
    line(c, `M${x} ${y}l16 -2l6 5`, wash(C.dead, .32), .9);
  }
  for (let i = 0; i < 185; i++) {
    const u = 240 + 468 * r(), v = 268 + r() * 11;
    line(c, `M${u} ${v}q-4 5 ${r() * 15 - 8} ${r() * 26 + 3}`, wash(i % 3 ? C.ink : C.dead, .36), .39 + r() * 1.18);
  }
  grain(c, pit, .54);
  c.restore();
  // Clods of different sizes on all four cut edges.
  for (const [a, b, x, y] of [[247, 275, 709, 267], [705, 273, 814, 404], [809, 413, 159, 431], [167, 405, 243, 278]]) {
    for (let i = 0; i < Math.hypot(x - a, y - b) * .81; i++) {
      const t = r(), u = lerp(a, x, t) + r() * 12 - 6, v = lerp(b, y, t) + r() * 19 - 8;
      const k = 1 + 8 * r() ** 2;
      c.save(); c.translate(u, v); c.rotate(r() - .63); c.scale(k, k * .56);
      fill(c, "M-1 0L-.8-.63L-.1-1L.83-.51L1 .42L.31 .8L-.65 .6Z", mix(earth, i % 3 ? C.ink : C.dead, r() * .78));
      line(c, "M-.81-.43L-.13-.89L.65-.65", wash(straw, .52), .16);
      c.restore();
    }
  }
  // Locations are schematic, just as in the lecture's view of the dig.
  for (let i = 0; i < 9; i++) {
    const x = [284, 408, 547, 657, 242, 364, 475, 604, 731][i];
    const y = [326, 325, 333, 322, 392, 396, 386, 395, 383][i];
    c.save(); c.translate(x, y); c.rotate(-.38 + r() * .75); c.scale(.87 + r() * .24, .7 + r() * .71);
    const cloth = new Path2D("M-48-5L-39-6L-40-9L-24-17Q-9-11-2-16L8-10Q41-16 46-6L37 1L36 7L17 14Q6 10-4 13L-18 17Q-25 8-36 6Z");
    fill(c, cloth, mix(earth, C.dead, .42 + r() * .38));
    fill(c, "M-36 5L-14-9L-21 7L11 2L-18 16ZM12 11L39-7L29 6L21 6Z", wash(C.ink, .41));
    grain(c, cloth, .46);
    line(c, "M-43-5L-22-16L-29-4M-12 13Q24-12 41-6M25 0L14 11", wash(C.paper, .35), 1.4);
    if (i % 3 !== 1) fragment(c, 1, -3, 45 + r() * 23, i % 2 ? .24 + Math.PI : -.21);
    else line(c, "M-17-8Q-8 8 14 2M-23-4Q-11 13 13 6", ivory, 3);
    c.restore();
    line(c, `M${x - 41} ${y}l-4 -36`, straw, 1.7);
    fill(c, `M${x - 45} ${y - 36}q11 -3 20 -1l1 12q-12 -2 -20 1Z`, ivory);
  }
}

function leaves(c: Pen, t: number) {
  for (let i = 0; i < 17; i++) {
    const u = (t * 34 + 271 * i) % 550;
    c.save(); c.translate((i * 359 + u * .21 + Math.sin(i + t * 1.7) * 25) % W, u - 14);
    c.rotate(i + t * 1.5); c.scale(Math.cos(i + t * 2.3), 1);
    fill(c, "M-6-3Q3-5 6 4Q-3 4-6-3", i % 2 ? tea : straw);
    c.restore();
  }
}

export function clearing(c: Pen, t: number, start: number, dig: number) {
  const near = ease(t, dig, 2.06);
  const approach = ease(t, start, dig - start + .9);
  camera(c, 480, lerp(245, 298, near), 1.11 + .045 * approach + .018 * near, () => {
    c.drawImage(cached("woods", () => plate(W, H, woods)), 0, 0, W, H);
    faded(c, ease(t, dig, .85), () => c.drawImage(cached("pit", () => plate(W, H, excavation)), 0, 0, W, H));
    c.drawImage(cached("birches", () => plate(W, H, foreground)), 0, 0, W, H);
    leaves(c, t);
  });
  say(c, "1991", 480, 400, {
    size: 77, weight: 610, serif: true, color: C.paper, halo: false, alpha: 1 - ease(t, dig, .52),
  });
}

// Allow a little of the forest to show through the paper at the margins.
export function margin(c: Pen) {
  c.drawImage(cached("margin", () => plate(W, H, q => {
    q.drawImage(cached("woods", () => plate(W, H, woods)), 0, 0, W, H);
    q.drawImage(cached("birches", () => plate(W, H, foreground)), 0, 0, W, H);
    q.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 15; i++) bloom(q, 480, i * 49 - 60, 375, 211, C.paper, 1, 211 + i);
  })), 0, 0, W, H);
}

// A still studio portrait, traced at 960 × 849 from Levitsky Studio,
// Livadiya (1913), Wikimedia Commons, File:Russian Imperial Family 1913.jpg.
// Public domain in Russia and the US. Light falls from the window on the left.
const sepia = mix(earth, C.energy, .12), skin = mix(ivory, sepia, .21);

// The eyes set the angle of each head. Keep the modelling soft in the half-light.
function face(c: Pen, contour: string, x: number, y: number, angle: number, span: number, turn: number) {
  const mask = new Path2D(contour);
  fill(c, mask, skin);
  line(c, mask, wash(earth, .65), 1.4);
  c.save();
  c.clip(mask);
  c.translate(x, y);
  c.rotate(angle);
  c.scale(span / 24, span / 24);
  bloom(c, -20, 2, 23, 37, C.paper, .8, 34);
  bloom(c, 28, 11, 23, 47, sepia, .36, 32);
  bloom(c, 5, 45, 26, 13, sepia, .28, 44);
  line(c, "M-19 13Q-15 9-8 11", wash(ivory, .56), 4);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side * 12, 0);
    c.scale(1 - side * turn * .04, 1);
    bloom(c, 0, -2, 10, 6, sepia, .28, 3);
    line(c, "M-8-5Q0-9 7-5", wash(earth, .65), 2);
    fill(c, "M-6 0Q-1-4 6 0Q0 4-6 0", ivory);
    dot(c, -.27 * turn, .2, 2.3, earth);
    line(c, "M-6 0Q-1-4 6 0", earth, 1.4);
    dot(c, -.27 * turn - .8, -.5, .66, ivory);
    c.restore();
  }
  c.translate(turn, 0);
  fill(c, "M2 0L7 15Q3 19-4 16L1 13Z", wash(sepia, .39));
  line(c, "M-3 6L-4 14L-2 14", wash(ivory, .76), 2.7);
  line(c, "M-5 16l2 .5M2 17l2-.6", wash(earth, .69), 1.2);
  fill(c, "M-9 24Q-3 21 0 23Q3 21 9 24Q-1 31-9 24", wash(earth, .32));
  line(c, "M-9 24Q-4 25 0 24Q5 25 9 24", earth, 1.3);
  line(c, "M-3 27L3 27", wash(ivory, .74), 1.5);
  c.restore();
}

function print(c: Pen) {
  const dark = mix(sepia, ivory, .18), tint = mix(sepia, ivory, .59);
  c.translate(-10, -32);
  c.lineJoin = c.lineCap = "round";
  const printArea = new Path2D();
  printArea.rect(10, 32, 940, 536);
  c.clip(printArea);
  fill(c, printArea, mix(ivory, sepia, .18));
  const r = brushRandom(1914);
  for (let j = 0; j < 35; j++) {
    const x = r() * 960, w = Math.abs(x - 480) / 480;
    bloom(c, x, r() * 548, r() * 103 + 11, 355, j % 4 ? sepia : ivory, .025 + .12 * w * w, j + 11);
  }
  bloom(c, 496, 218, 362, 260, C.paper, .56, 414);
  fill(c, "M0 318H49L67 301L96 285L114 287L150 311L251 316V570H0ZM636 409L960 429V570H636", wash(sepia, .53));
  line(c, "M0 326H193M0 331H185M73 311Q93 283 102 312Q115 279 128 309", wash(C.ink, .55), 2);

  function figure(outline: string, shade: string, coat: string, details: string) {
    const body = new Path2D(outline);
    fill(c, body, shade);
    c.save(); c.clip(body);
    fill(c, coat, mix(shade, ivory, shade === dark ? .19 : .39));
    line(c, details, wash(ivory, .59), 1.8);
    bloom(c, 507, 454, 440, 150, sepia, .17, 614);
    line(c, body, wash(sepia, .16), 12);
    c.restore();
    line(c, body, wash(sepia, .79), 1.6);
  }
  function locks(hair: string, waves: string) {
    fill(c, hair, sepia);
    line(c, waves, wash(ivory, .35), 3.3);
    c.save(); c.translate(-3, 3);
    line(c, waves, wash(ivory, .32), 1.3);
    c.restore();
  }
  // Maria and Alexandra, behind the seated pair.
  figure("M204 569L204 247Q219 215 239 201Q238 198 245 180Q246 174 248 173Q253 159 250 146Q247 138 254 127Q252 116 264 109Q270 92 281 90L281 82Q292 75 304 80Q327 75 334 95L329 95Q338 111 336 126Q341 147 334 159Q331 170 320 176L324 193Q366 200 373 222L386 274L365 569Z",
    tint, "M193 254L252 193Q294 219 346 191L387 229L351 318L339 569H195Z",
    "M281 85Q306 75 332 93M252 154Q255 206 279 253M278 184Q311 222 329 193M326 192Q326 217 352 255M296 219L347 223L349 235L306 230M263 313Q321 326 355 302");
  fill(c, "M274 142L320 154L324 194Q323 215 279 194Z", skin);
  locks("M238 202Q259 161 251 142C248 104 285 72 320 88Q338 91 336 131L327 170Q364 225 350 254L335 230L315 158L274 136Q271 154 288 210T280 260Q280 222 264 206L245 168Z",
    "M293 90Q252 112 263 161T280 234M273 130Q274 100 310 92M292 94Q299 105 315 107M333 176Q333 199 348 222");
  face(c, "M273 135Q279 138 294 116Q303 107 330 110Q338 119 336 149Q333 172 319 176Q295 175 283 151Q276 153 273 142Z", 319, 134, .03, 22, 2);
  line(c, "M283 86Q307 76 331 91", ivory, 7);
  const hand = "M340 306Q343 280 358 280L374 285Q375 305 368 305L347 307L347 298Z";
  fill(c, hand, skin);
  line(c, hand, wash(sepia, .57), 1.4);
  line(c, "M347 304L350 290M356 305L358 284M363 304L366 285", wash(sepia, .55), 1.7);
  figure("M394 304L452 265Q464 203 480 192L516 172V161Q504 153 509 119Q502 120 499 111Q494 92 502 87Q502 81 506 77L528 68L525 60Q554 60 572 68L571 79Q592 91 589 111Q592 126 576 135Q570 138 566 151L561 171Q593 186 600 200L613 243L577 355L469 340Z",
    tint, "M440 265L471 190L516 172L487 235L506 239L557 167L599 188L623 220L554 356L420 311Z",
    "M572 77L526 68M575 181Q533 210 513 275M503 177Q479 219 479 263M559 173Q524 246 481 287M489 275L557 305M505 272L570 299");
  fill(c, "M518 145L563 137L562 170L511 234L492 233L516 172Z", skin);
  locks("M507 122Q484 77 527 69L568 75Q613 103 562 150L537 118L527 90Z",
    "M502 109Q505 72 528 80M527 78Q546 91 567 89M546 95Q575 104 586 101M564 131Q580 119 581 106");
  face(c, "M531 89Q546 93 560 131L567 129Q567 144 559 146Q551 159 530 163Q506 163 507 138Q507 94 531 89Z", 531, 121, .14, 24, -2);
  dot(c, 561, 151, 3.2, ivory);
  dot(c, 561, 158, 2.6, ivory);
  line(c, "M483 199Q465 226 466 258M582 201Q536 228 538 279M573 270Q563 303 524 281", wash(C.paper, .61), 7);
  for (let i = 0; i < 8; i++) dot(c, 528 + i * 5.9, 62 + i * 1.13, 2.94, ivory);
  // Shadow of the carved chair and back of the dress in the gap.
  fill(c, "M426 311Q504 287 533 337Q556 365 546 510H439Z", dark);
  line(c, "M437 311Q546 286 537 410M437 319Q543 304 528 413", C.dead, 3.4);
  // Anastasia and Tatiana at the right.
  figure("M542 570L546 368Q549 334 596 318V307Q587 298 587 282Q579 289 574 282Q565 268 573 255Q574 243 587 233Q591 221 607 218L611 210L623 209L627 218L644 219Q656 222 659 237Q666 242 666 257Q672 269 663 286Q655 292 645 291L642 317Q680 322 694 337L716 570Z",
    tint, "M540 385L556 326L593 311Q617 362 649 318L695 334L709 570H529Z",
    "M592 317Q613 357 647 318M556 332Q583 376 575 415M577 328Q594 361 650 336M609 215L625 215");
  fill(c, "M596 287L644 287L642 319Q620 353 596 318Z", skin);
  locks("M577 284C557 258 588 222 604 221Q655 205 666 252Q669 280 650 289L583 279Z",
    "M574 266Q580 239 603 234M585 259Q588 231 617 235M610 227Q631 232 640 249M633 225Q655 229 660 250");
  face(c, "M585 272L592 273L597 252Q604 264 628 251Q648 255 646 279Q645 311 619 316Q597 317 593 288Q585 288 585 272Z", 618, 274, -.04, 24, 1);
  line(c, "M603 221L612 212H622L627 218M640 221L648 223", ivory, 6);
  figure("M655 570Q669 551 775 482Q783 442 800 420L830 386L840 381L833 356Q812 359 804 326L805 302Q791 300 790 286Q790 281 797 276Q798 262 824 261Q834 254 853 259Q867 257 871 266Q890 272 887 308L874 328L868 325Q872 354 893 365Q926 378 924 445L924 570Z",
    tint, "M664 570L828 380L841 379L819 428L878 352L929 384V570Z", "M875 355Q844 387 821 429M850 370L837 395M821 400L803 432");
  fill(c, "M822 331L865 320L878 355L840 383Z", skin);
  locks("M801 304Q780 285 809 267Q852 246 880 276Q899 310 870 330L850 306Z",
    "M795 288Q801 273 824 270M802 289Q814 278 844 278M842 264Q870 264 882 297M817 288Q843 278 858 292");
  face(c, "M805 292Q830 295 846 301L861 315Q871 308 869 320Q863 328 860 326Q852 354 829 355Q811 354 804 321Z", 825, 309, .01, 26, -3);
  dot(c, 868, 326, 2.5, ivory);
  // Olga, the uniform, and the small sailor collar at the front.
  figure("M83 570Q48 494 67 458L87 395Q90 384 102 380L154 341L163 314Q145 302 151 277Q153 262 162 259Q171 244 183 245L188 242L198 242Q219 240 233 256Q245 260 247 276Q250 287 239 303L234 303Q224 339 204 337L196 359Q232 367 242 398L270 524Q322 552 338 570Z",
    tint, "M115 570L56 515L94 381L156 340L178 401L203 399L203 354L246 377L273 512L334 570Z",
    "M154 344Q197 402 201 355M134 354L174 406L212 407M176 400L213 398M119 371L135 419M205 364L221 384");
  fill(c, "M169 293L207 323L197 359L203 396Q170 386 154 340Z", skin);
  locks("M162 318Q139 285 166 257Q203 226 235 256Q260 279 235 308L185 289Z",
    "M154 291Q153 271 174 265T189 247M162 282Q178 279 185 257M181 253Q195 275 211 258M210 250Q235 255 237 269");
  face(c, "M162 289Q169 284 172 291Q180 270 213 264Q246 269 230 310Q225 338 208 337Q176 331 170 303Q161 301 162 289Z", 213, 292, .32, 25, 2);
  figure("M305 570L305 496Q295 402 315 348L311 345L332 318L377 302L383 285Q372 262 378 245Q378 226 389 222Q404 208 417 218L439 229Q448 234 446 278Q447 296 434 306L435 318L476 329Q518 350 538 432L526 516Q560 537 565 570Z",
    dark, "M307 363L318 335L380 310L397 326L346 352L376 526H282ZM430 322L474 331L492 358L447 340L452 418L425 340Z",
    "M314 344L382 318L415 349L438 321L497 346M431 342L445 420M385 292Q398 317 432 315M328 345L356 397M385 332L417 405");
  line(c, "M317 348Q352 338 377 321M436 324L481 345M383 302Q407 329 435 311M375 356L369 368L376 375L383 366ZM413 381L421 436M415 425L426 424", wash(straw, .81), 2);
  for (let i = 0; i < 4; i++) dot(c, 437 + 4 * i, 358 + 19 * i, 2.3, straw);
  locks("M384 279Q364 228 397 219Q412 208 428 225Q453 225 444 281Z",
    "M381 251Q387 215 413 221M403 218Q421 231 432 228");
  face(c, "M378 260L386 264Q384 231 400 222Q420 231 436 228Q446 233 445 267Q445 300 423 312Q394 310 386 282Q378 285 378 260Z", 420, 262, .04, 27, 1);
  // The moustache turns down to meet the beard below the cheekbones.
  fill(c, "M385 268Q389 289 400 290Q413 283 419 282Q434 281 439 290L445 269Q448 306 423 317Q397 316 387 297Z", sepia);
  fill(c, "M394 297Q411 280 420 284Q430 278 443 296Q431 292 420 291Q409 291 394 297Z", earth);
  line(c, "M390 285Q395 304 411 309M411 300L416 312M419 300L420 310M426 300L424 307M416 286L406 291", wash(ivory, .38), 1.9);
  line(c, "M413 295Q420 293 428 295", wash(skin, .66), 1.7);
  figure("M659 570L682 428L691 424L681 405Q671 405 674 389L675 384Q671 372 681 359Q686 348 700 345Q735 335 743 372L742 397L735 412Q754 416 758 452L774 456L799 570Z",
    tint, "M664 431L682 420L696 477L734 435L768 457L792 570H663Z", "M681 423L696 455M738 419L707 461");
  fill(c, "M690 410L729 412L735 440L705 458L695 446Z", skin);
  locks("M676 394Q665 369 689 352Q724 330 743 367L739 403Z",
    "M678 376Q690 347 711 350M687 374Q708 366 713 353M706 375Q723 368 728 355");
  face(c, "M672 389L681 395Q681 377 692 378Q709 383 730 378L736 395Q735 430 709 433Q690 432 683 407Q673 409 672 389Z", 708, 393, -.06, 25, 0);
  fill(c, "M694 447L727 453L696 492Z", ivory);
  line(c, "M692 452L713 462M693 462L708 469M693 472L704 476", dark, 5);
  line(c, "M688 433Q676 458 687 497M676 526Q701 473 739 458L774 456", sepia, 12);
  line(c, "M688 433Q676 458 687 497M676 526Q701 473 739 458L774 456", ivory, 3);
  // The pale satin catches the light only on the left of each fold.
  fill(c, "M87 408L116 376L96 467L72 473ZM130 367L153 351L177 402L152 392L135 481ZM266 266L269 316L253 401L247 374L251 310ZM548 395L558 344L566 367L574 405L550 414ZM612 352L658 330L639 410L593 419ZM798 447L814 416L842 393L810 469ZM894 377L912 412L894 476L866 490Z", wash(ivory, .23));
  fill(c, "M152 490L158 449L167 483L198 479L226 485L248 461L247 501ZM659 412L648 544L639 546L635 426L585 432ZM281 321L268 464L304 421L314 330Z", wash(dark, .35));
  line(c, "M373 345Q403 385 416 432M396 355L411 425M445 340L470 406M454 340L467 373M713 483L724 469L738 446M683 426L696 467M737 443L699 494", C.dead, 1.9);
  // Sheer sleeves and the narrow cuffs that catch the window light.
  const sleeves = "M62 480Q82 372 109 384Q133 417 98 482Q84 465 62 480ZM222 391Q250 406 259 479L241 490Q257 468 222 391Z" +
    "M544 433Q543 351 563 347Q587 360 571 429L544 433ZM809 479L865 395Q892 365 905 404Q913 449 858 507Z";
  fill(c, sleeves, wash(ivory, .42));
  line(c, sleeves, wash(sepia, .46), 1.5);
  line(c, "M67 467Q86 455 100 469M546 424L572 419M820 473L862 495M819 467L865 491", wash(ivory, .77), 3.2);
  line(c, "M103 398L78 457M552 413Q553 382 562 365M838 469L881 401M856 455Q875 449 900 406M177 515Q213 499 239 508M586 465L604 547M908 497L835 542", wash(C.paper, .45), 5.8);
  // Bent sleeves, clasped hands and the child's arm around her brother.
  fill(c, "M308 556Q345 461 396 467Q454 477 525 464L514 517Q552 536 562 570H309Z", wash(earth, .53));
  fill(c, "M313 497Q347 450 387 474L428 499L416 535L362 517L327 539ZM528 449L526 516L484 532L469 496Z", dark);
  fill(c, "M319 359Q344 370 359 468L330 486ZM501 364Q535 441 489 477L475 445L496 455Z", wash(earth, .34));
  line(c, "M327 365Q351 389 352 450L338 417M491 368Q470 411 485 438M401 488Q385 495 382 524M481 487L513 502", wash(ivory, .39), 2.7);
  line(c, "M316 496Q350 451 391 477L425 501M402 487Q389 499 388 526M520 459L490 489L514 477L491 495M479 493L505 505M328 559L375 535", wash(ivory, .37), 4);
  const arms = "M424 502Q441 508 473 502Q497 502 497 516L480 544Q468 562 445 542L415 531Z" +
    "M62 480Q77 464 96 479L118 569H85ZM242 489L258 478L296 540Q321 539 333 566L292 562Z" +
    "M547 430L568 425Q568 453 581 480Q599 494 591 513Q560 516 560 496Q546 461 547 430ZM730 413Q750 410 757 443Q763 492 743 501L730 490L733 471L719 483Q717 480 732 458Z" +
    "M823 478L850 498L789 554L743 570H685L761 534Z";
  fill(c, arms, skin);
  line(c, arms, wash(sepia, .66), 1.6);
  fill(c, "M475 504L497 513L477 543L461 532ZM741 421Q761 455 742 497L753 486L756 448Z", wash(sepia, .27));
  line(c, "M449 510Q463 527 486 527M449 520L480 540M443 530L472 548M464 520L480 509M741 496L747 472M748 494L752 479M573 494L578 508M580 494L588 504M773 526L784 549M777 524L790 547", wash(sepia, .65), 1.9);
  for (const [x, y, dx, dy, n] of [[152, 341, 49, 47, 18], [591, 317, 53, 22, 19], [495, 244, 63, -75, 23], [525, 67, 43, 7, 8]]) {
    for (let j = 0; j < n; j++) {
      const k = j / (n - 1);
      dot(c, x + dx * k, y + dy * k + Math.sin(k * Math.PI) * 10, 1.8, ivory);
    }
  }
  grain(c, printArea, .16);
}

export function familyPrint(c: Pen, t: number) {
  c.drawImage(cached("woods", () => plate(W, H, woods)), 0, 0, W, H);
  c.drawImage(cached("birches", () => plate(W, H, foreground)), 0, 0, W, H);
  leaves(c, t);
  c.fillStyle = wash(C.ink, .38);
  c.fillRect(0, 0, W, H);
  c.fillStyle = C.paper;
  c.fillRect(112, 25, 736, 466);
  c.drawImage(cached("family print", () => plate(940, 536, print)), 128, 41, 704, 401);
  say(c, "1913", 480, 464, { serif: true, size: 30, color: earth });
}
