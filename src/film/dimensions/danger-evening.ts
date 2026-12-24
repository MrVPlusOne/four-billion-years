// Both pairs of eyes share one sunset. Follow the elephant's ear uphill
// until the little animal on the ridge of its back comes into view.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { mouse } from "../development/address-art";
import { C, H, cached, during, ease, faded, ground, lerp, mix, wash } from "../kit";
import { viewer } from "../symbiosis/ending-art";
import { elephant, shoulder } from "../thumbs/art/elephant-cancer";

const { sin, cos } = Math;
const plum = mix(C.selfish, C.machine, .6), dusk = mix(C.machine, C.ink, .46);
const honey = mix(C.energy, C.proton, .49), peach = mix(C.proton, C.paper, .56);
const cream = mix(C.energy, C.card, .83);

function sky(c: Pen) {
  c.drawImage(ground("earth"), 0, 0, 1120, H);
  const r = brushRandom(131);
  for (let i = 0; i < 13; i++) {
    const x = i * 97;
    bloom(c, x, -12, 192, 92 + 74 * r(), i % 3 ? C.membrane : C.machine, .28, i + 1);
    bloom(c, x, 187, 210, 97 + r() * 62, i % 3 ? honey : C.selfish, .25, i + 79);
    bloom(c, x, 367, 195, 106, C.energy, .21, i + 12);
  }
  bloom(c, 243, 149, 222, 125, peach, .89, 71);
  bloom(c, 201, 172, 137, 105, honey, .7, 15);
  bloom(c, 634, 224, 344, 124, honey, .47, 13);
  for (let i = 0; i < 7; i++) {
    bloom(c, 482 + i * 87, 211 + sin(i) * 49, 183, 53 + 36 * cos(i), cream, .13, 37 + i);
  }
  bloom(c, 227, 141, 153, 124, cream, .56, 57);
  dot(c, 249, 142, 75, cream);
  for (let i = 0; i < 130; i++) {
    const x = 1140 * r(), y = 38 + r() * 251;
    bloom(c, x, y, 10 + 184 * r(), 1 + 14 * r() ** 3, i % 3 ? C.paper : plum, .105, i + 2);
  }
  // Layers of dust between the ridges.
  for (let i = 0; i < 4; i++) {
    const ridge = new Path2D("M0 540");
    for (let x = 0; x <= 1120; x += 4) {
      const y = 243 + 34 * i + 24 * sin(x / 96 + 21 * i) + 9 * sin(x / 47) + 2 * sin(x / 9);
      ridge.lineTo(x, y + r() * (3 + i));
    }
    ridge.lineTo(1120, 540);
    fill(c, ridge, wash(i === 1 ? plum : dusk, .16 + i * .045));
  }
  for (let i = 0; i < 530; i++) {
    const x = 1120 * r(), y = 363 + 181 * r();
    line(c, `M${x} ${y}l${1 + 48 * r()} 1`, wash(i % 3 ? honey : cream, .08 + r() * .29), .4 + 2.4 * r());
  }
  for (const [x, y, s] of [[47, 375, .92], [750, 391, .56], [884, 397, .63], [1026, 380, 1.3]]) {
    c.save(); c.translate(x, y); c.scale(s, s);
    const bark = mix(plum, dusk, .75);
    fill(c, "M-6 8Q0 -7 -2 -35L-24 -66L-5 -51L3 -38L20 -79Q14 -54 7 -39L53 -66L8 -33Q2 -11 5 9Z", bark);
    line(c, "M-1 -27Q-17 -54 -68 -65M0 -46L-34 -78M17 -47L37 -71M0 -41L4 -84M40 -61L77 -69", bark, 3);
    line(c, "M-39 -58L-55 -74M-19 -56L-57 -69M22 -43L61 -52M-28 -51L-32 -69M14 -66L36 -83M0 -63L-12 -77", bark, 1.5);
    for (let j = 0; j < 78; j++) {
      const u = r() * 166 - 83, v = -88 + u * u / 288 + r() * 16;
      bloom(c, u, v, 3 + r() * 16, 2 + r() * 8, bark, .61, j + x);
    }
    bloom(c, 2, 7, 46, 6, bark, .52, x);
    line(c, "M-5 4Q1 -13 -2 -35L-26 -59", wash(peach, .66), 1.6);
    c.restore();
  }
  for (let i = 0; i < 21; i++) bloom(c, 57 * i, 544, 103, 45 + 68 * r(), dusk, .68, 101 + i);
  grain(c, new Path2D("M0 0H1120V540H0Z"), .31);
}

// Complete the shaded shoulder beneath the ear in tcager's photograph
// (iNaturalist 547870516, CC0), in the portrait's own coordinates.
function hide(c: Pen) {
  const skin = shoulder(), r = brushRandom(337);
  c.save(); c.clip(skin);
  fill(c, skin, dusk);
  bloom(c, 487, 294, 336, 236, plum, .69, 7);
  bloom(c, 281, 236, 271, 138, C.proton, .65, 51);
  bloom(c, 366, 159, 204, 77, peach, .52, 12);
  bloom(c, 209, 498, 204, 351, C.membrane, .27, 114);
  bloom(c, 406, 628, 138, 364, dusk, .69, 89);
  bloom(c, 665, 425, 221, 271, mix(C.machine, C.ink, .68), .83, 57);
  fill(c, "M125 417Q218 289 281 272Q333 237 431 221L535 230L514 119H101Z", wash(peach, .21));
  fill(c, "M387 840Q466 757 569 398L470 333Q504 433 387 840", wash(C.ink, .68));
  // Forked wrinkles run down the domed shoulder and gather under the ear.
  for (let i = 0; i < 65; i++) {
    const x = 214 + i * 8, y = 272 + 208 * r();
    const crease = `M${x} ${y - 200}q-71 129 -29 212t${23 * r()} 223`;
    line(c, crease, wash(C.ink, .11 + .38 * r()), 1 + r() * 3);
    line(c, `M${x - 29} ${y + 10}q-4 43 -53 78`, wash(cream, .13), 1.4);
  }
  for (let i = 0; i < 790; i++) {
    const x = 153 + r() * 454, y = 146 + r() * 385;
    line(c, `M${x} ${y}q${6 + r() * 13} -9 ${r() * 42} -10`, wash(i % 3 ? C.ink : cream, .07 + r() * .24), 1.05);
  }
  line(c, "M151 339Q180 292 226 259Q279 197 373 161Q423 137 510 155", wash(cream, .65), 8);
  fill(c, "M285 210Q384 141 450 149Q389 158 285 210", wash(C.ink, .68));
  grain(c, skin, .44);
  c.restore();
  line(c, skin, dusk, 2.1);
}

function portrait(c: Pen, t: number, blink: number) {
  const nod = .011 * sin(t * 1.42);
  c.save();
  c.translate(523, 157);
  c.rotate(nod);
  c.translate(-523, -157);
  c.drawImage(cached("face", () => plate(660, 675, p => {
    p.scale(.78, .78);
    p.translate(-450, -52);
    elephant(p);
  })), 450, 52, 660 / .78, 675 / .78);
  if (blink > 0) {
    const lid = `M831 308Q855 280 876 310Q858 ${291 + blink * 50} 831 308`;
    fill(c, lid, mix(dusk, plum, .64));
    line(c, `M831 308Q858 ${291 + blink * 50} 876 310`, mix(dusk, C.ink, .8), 5.7);
    line(c, `M841 305Q854 ${285 + blink * 26} 869 306`, wash(peach, .61), 1.8);
  }
  c.restore();
}

function grass(c: Pen, t: number, shift: number) {
  const r = brushRandom(151);
  for (let i = 0; i < 173; i++) {
    const base = r() * 1440 - 440, x = base + shift, h = r() ** 3 * (87 + 32 * cos(base / 85)) + 23;
    const dx = h * (.33 * sin(i * 8) + .09 * sin(t * 1.2 + base / 71));
    const y = 561 - h, tip = x + dx;
    const ink = i % 7 ? dusk : honey;
    fill(c, `M${x} 562Q${x} ${y + 30} ${tip} ${y}Q${x + 4} ${y + 34} ${x + 5} 562Z`, wash(ink, .68));
    if (h > 80) {
      line(c, `M${x} 562Q${x} ${y + 30} ${tip} ${y}l${dx * .36} -21`, wash(ink, .69), 1.3);
      fill(c, `M${tip} ${y}q-6 -8 ${dx * .4} -26q6 9 ${-dx * .4} 26`, wash(ink, .88));
    }
  }
}

// The viewer from Symbiosis. Trace the eye, cheek and reflected
// light in the same PxHere photograph (750431, CC0), at 1200 × 1696.
function lastLight(c: Pen) {
  c.translate(-10, 7);
  c.scale(.395, .395);
  c.translate(570, 160);
  const cheek = new Path2D(`M145 26Q220 62 257 162Q294 257 283 300Q271 342 285 382
    Q297 417 356 477Q383 513 325 553Q311 562 331 588Q344 600 324 626L310 633
    Q333 642 322 671Q284 717 308 764Q310 796 271 800L150 775Q178 700 144 543Q96 391 142 289Q163 208 138 174`);
  c.save(); c.clip(cheek);
  bloom(c, 298, 482, 136, 362, peach, .6, 197);
  bloom(c, 188, 530, 86, 114, C.selfish, .22, 36);
  bloom(c, 219, 159, 66, 106, peach, .42, 15);
  bloom(c, 184, 336, 59, 78, plum, .48, 29);
  bloom(c, 271, 425, 40, 71, cream, .49, 20);
  bloom(c, 260, 673, 45, 12, plum, .22, 19);
  bloom(c, 279, 737, 53, 64, peach, .32, 31);
  fill(c, "M139 281Q193 228 248 275L251 295Q234 252 139 281M121 370Q199 287 222 328Q200 318 121 370", wash(dusk, .49));
  fill(c, "M204 488Q249 462 272 399L307 428Q262 445 257 488Q190 504 206 571Z", wash(peach, .26));
  fill(c, "M239 644Q277 606 318 598L338 596Q348 627 313 633Q289 640 239 644M242 649Q285 660 315 636Q340 652 303 674Q277 676 242 649", wash(C.selfish, .38));
  fill(c, "M112 275Q167 228 225 249Q251 258 255 290Q227 263 198 261T112 285Z", wash(C.ink, .83));
  const r = brushRandom(419);
  for (let i = 0; i < 58; i++) {
    const u = i / 58, x = 135 + 125 * u, y = 270 - 20 * sin(u * 3.9);
    line(c, `M${x} ${y + r() * 13}l${8 - 6 * u} ${-13 * r() - 4}`, wash(C.ink, .68), 1.4);
  }
  fill(c, "M146 364Q195 337 213 341Q224 372 209 376Q177 372 146 364", wash(cream, .59));
  fill(c, "M190 344Q187 373 208 375Q221 365 215 340ZM127 365Q216 326 245 340Q221 344 210 351Q165 355 127 365Z", C.ink);
  line(c, "M156 343Q193 321 217 324M141 365Q187 377 220 378", wash(C.ink, .68), 4);
  for (let i = 0; i < 11; i++) line(c, `M${194 + i * 2} 346q12 -1 ${19 + 7 * r()} ${-9 - 13 * r()}`, wash(C.ink, .76), 1.6);
  dot(c, 205, 357, 3.7, cream);
  fill(c, "M281 542Q295 511 329 519Q339 523 333 536Q293 531 281 542M241 644Q286 636 312 630Q292 642 241 644Z", wash(C.ink, .82));
  fill(c, "M273 548Q233 529 277 481Q246 524 273 548M155 385Q204 387 218 394Q178 388 155 385", wash(dusk, .57));
  fill(c, "M292 509Q337 487 365 503L354 511Q313 502 292 509M266 655Q293 652 304 649Q287 664 266 655", wash(cream, .55));
  line(c, "M257 162Q294 257 283 300Q271 342 285 382Q297 417 356 477Q383 513 325 553M325 605Q336 616 317 627M304 716Q331 778 275 799", wash(cream, .58), 12);
  grain(c, cheek, .26);
  c.restore();
  // A few strands in front of the cheek catch the grazing light.
  for (let i = 0; i < 27; i++) {
    const x = 98 + r() * 52;
    line(c, `M${x} 127Q${x + 70} 235 ${x + 4} 358Q${x + r() * 62} 542 ${x + r() * 10} 781`, wash(C.ink, .12 + .29 * r()), .6 + 1.5 * r());
  }
}

export function evening(c: Pen, t: number, animal: number, you: number, how: number, title: number) {
  const turn = Math.max(how + .16, title - .82);
  const pan = ease(t, turn, title + 1.75 - turn);
  const breath = sin(t * 1.52);
  c.drawImage(cached("evening", () => plate(1120, H, sky)), -160 * (1 - pan), 0, 1120, H);
  faded(c, ease(t, animal, .69), () => {
    c.translate(lerp(-356, -12, pan), lerp(-12, 62, pan) + 2 * breath);
    const s = lerp(.68, .75, pan);
    c.scale(s, s);
    c.drawImage(cached("shoulder", () => plate(629, 580, p => {
      p.scale(.76, .76);
      p.translate(-87, -130);
      hide(p);
    })), 87, 130, 629 / .76, 580 / .76);
    portrait(c, t, during(t, animal + 1.12, animal + 1.55, .2));
    // The paws straddle the shoulder's slope. Let the nose test the air.
    c.translate(379, 130);
    c.rotate(-.29 + .009 * sin(5 * t) - .032 * during(t, title + 2.26, title + 3.72, .56));
    c.scale(-1, 1);
    mouse(c, t, 0, 0, .56, 0);
  });
  faded(c, ease(t, you, .7), () => {
    c.translate(966 + 425 * pan, 77 + 2 * sin(t * 1.92));
    c.scale(-.87, .87);
    viewer(c);
    c.drawImage(cached("profile", () => plate(384, H, lastLight)), 0, 0, 384, H);
  });
  grass(c, t, pan * 427);
}
