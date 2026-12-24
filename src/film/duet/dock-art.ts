// Back view in the last light. Profile, shoulder, hair and the light in it
// after the Chinese New Year photograph, https://pxhere.com/en/photo/660463 (CC0).
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, ground, mix, wash } from "../kit";
import { night, spacecraft, tail } from "./wans-art";

export const blue = mix(C.membrane, C.ink, .54), red = mix(C.selfish, C.proton, .2);
export const amber = mix(C.energy, C.proton, .54), light = mix(C.paper, C.energy, .27);
const dusk = mix(C.machine, C.ink, .5), mist = mix(C.machine, C.paper, .4);
const peach = mix(C.proton, C.paper, .6), lake = mix(C.reporterA, C.machine, .61);

export function oval(x: number, y: number, rx: number, ry: number, angle = 0) {
  const d = new Path2D();
  d.ellipse(x, y, rx, ry, angle, 0, 2 * Math.PI);
  return d;
}

type Pool = [number, number, number, number, string, number];
export function glaze(c: Pen, d: string | Path2D, color: string, ...pools: Pool[]) {
  const shape = typeof d === "string" ? new Path2D(d) : d;
  fill(c, shape, color);
  c.save();
  c.clip(shape);
  pools.forEach(([x, y, w, h, ink, alpha], i) => bloom(c, x, y, w, h, ink, alpha, 97 + i * 17));
  c.restore();
  grain(c, shape, .2);
}

function hairColours(young: boolean) {
  const grey = young ? mix(C.ink, C.machine, .41) : mix(C.dead, C.machine, .35);
  const glint = young ? mix(amber, dusk, .94) : mix(C.dead, C.paper, .35);
  const black = mix(C.ink, C.machine, .085);
  return { grey, glint, black };
}

function hair(c: Pen, young: boolean) {
  const { grey, glint, black } = hairColours(young);
  const crown = new Path2D(`M110 258C84 229 104 157 126 122Q161 63 225 41
    C289 37 362 58 380 124Q394 152 386 201L391 256Q377 336 317 363
    C290 374 270 364 245 376Q205 378 169 349Q149 331 131 280Z`);
  glaze(c, crown, black, [105, 85, 208, 154, grey, .61], [204, 52, 165, 68, glint, .55],
    [252, 270, 113, 95, C.ink, .67], [345, 215, 19, 46, amber, .31]);
  c.save();
  c.clip(crown);
  const rng = brushRandom(173);
  for (let i = 0; i < 243; i++) {
    const u = rng(), a = Math.PI * (1.67 * u - .45);
    const x = 238 - 167 * Math.cos(a), y = 217 - 195 * Math.sin(a);
    const d = new Path2D();
    d.moveTo(x, y);
    d.bezierCurveTo(x + 15 + 69 * Math.cos(a), y + 53 * Math.sin(a + .76),
      278 + 61 * u, 375 - u * 235, 337 + rng() * 19, 261 - 17 * u + rng() * 16);
    const tone = i % 7 ? grey : glint;
    line(c, d, wash(i % 3 ? tone : C.ink, .05 + rng() * .32), .65 + rng() ** 5 * 4.8);
  }
  c.restore();
  line(c, crown, C.ink, 2);
  // Short strokes of light across the part. The long strands cross them
  // and gather into the tie at the nape.
  for (let i = 0; i < 35; i++) {
    const x = 113 + rng() * 118;
    const y = 45 + (226 - x) ** 2 * .008;
    line(c, `M${x} ${y}q${17 + rng() * 30} ${9 + rng() * 25} ${31 + rng() * 43} ${26 + rng() * 21}`,
      wash(light, rng() * (young ? .18 : .42)), 1.1 + rng() * 1.4);
  }
  line(c, "M101 186Q113 88 191 57M112 142Q134 85 183 63M161 79Q224 14 318 55M245 42Q302 31 359 83M264 46Q339 34 377 124", wash(dusk, .69), 1.3);
  line(c, "M107 226Q90 203 119 140M110 199Q119 143 147 114M106 156Q144 80 179 76M153 107Q181 60 232 43M130 129Q147 141 184 151", wash(light, .49), 1.8);
  line(c, "M129 271Q130 333 181 356M124 205C100 230 124 293 136 312M134 268Q118 328 164 387M156 293C166 345 208 379 238 381M303 349Q353 335 366 299", wash(C.ink, .73), 1.5);
  line(c, "M316 252Q334 272 358 261M300 259Q328 279 351 266", C.ink, 7);
  ponytail(c, young, rng);
}

export function ponytail(c: Pen, young: boolean, rng = brushRandom(173)) {
  const { grey, glint, black } = hairColours(young);
  glaze(c, tail, black, [368, 254, 147, 83, grey, .52], [322, 343, 55, 130, amber, .24],
    [468, 560, 79, 219, grey, .33], [380, 635, 38, 136, C.ink, .57]);
  c.save();
  c.clip(tail);
  for (let i = 0; i < 115; i++) {
    const f = rng(), x = 195 * f;
    line(c, `M${342 + 24 * f} 240C${320 + x} 362 ${240 + x} 370 ${372 + x} 595Q${421 + x} 675 ${348 + x} 810`,
      wash(i % 4 ? C.ink : glint, .07 + rng() * .36), .9 + rng() ** 4 * 6);
  }
  c.restore();
  line(c, "M343 265C429 221 525 324 498 471S598 629 584 553M371 257Q419 270 438 310M358 275C308 309 282 376 312 450M330 362Q303 428 357 543", wash(grey, .72), 1.8);
  line(c, "M351 250Q393 241 435 293M360 254L390 261M365 260Q391 256 410 272", wash(light, .72), 2.4);
}

export function earring(c: Pen, x: number, y: number) {
  c.save();
  c.translate(x, y);
  const loop = "M0-3Q17 18 6 33Q-11 46-9 16Q-8 5 0-3";
  line(c, loop, wash(dusk, .72), 5.5);
  line(c, loop, amber, 3.5);
  dot(c, 0, 0, 7.4, C.energy);
  dot(c, -2, -2, 4.3, light);
  c.restore();
}

function sitter(c: Pen, home: boolean, young: boolean) {
  // Extend the photograph below the shoulders into the folds of the coat.
  const coat = home ? mix(C.dead, amber, .22) : blue;
  const collar = home ? red : mix(blue, C.membrane, .46);
  const cloth = `M-24 910C8 720 86 610 147 563Q169 522 181 472L411 394L530 470
    Q587 511 600 603Q655 720 682 910Z`;
  glaze(c, cloth, coat, [120, 636, 215, 167, home ? light : lake, .58],
    [519, 680, 269, 236, dusk, .55], [448, 546, 148, 138, C.ink, .55]);
  line(c, cloth, C.ink, 2.5);
  line(c, "M80 865Q108 684 179 634T304 636M87 867Q110 690 179 641", wash(dusk, .6), 2);
  fill(c, "M115 855Q172 627 298 644Q162 680 152 855M178 562Q248 499 324 541L310 516H198Z", wash(C.ink, .18));
  line(c, "M32 746Q86 608 149 562M53 716Q105 611 134 590", wash(light, .68), 4);
  const skin = `M102 211Q118 266 127 298L136 355Q147 388 173 399L189 432L184 480L387 419L347 210Z`;
  glaze(c, skin, mix(red, dusk, .51), [135, 370, 78, 116, amber, .86], [125, 335, 22, 79, peach, .85]);
  fill(c, "M139 299C174 396 175 359 194 426L310 378L311 285Z", wash(C.ink, .34));
  line(c, "M128 305Q136 393 165 384M132 316Q158 328 144 358", wash(red, .68), 3);
  earring(c, 142, 364);

  if (home) {
    const end = "M204 461C273 551 187 612 222 734Q233 831 194 876L291 897Q282 774 312 717L339 490Z";
    glaze(c, end, red, [215, 565, 131, 95, C.ink, .49], [202, 695, 51, 214, amber, .63]);
    line(c, "M237 564Q235 780 197 891M244 594Q242 776 206 889", wash(light, .7), 3);
  }
  const neck = "M156 555Q136 532 163 500Q148 436 208 402C280 358 356 359 418 388L420 555C333 513 226 514 156 555Z";
  glaze(c, neck, collar, [176, 418, 133, 105, home ? C.proton : lake, .78], [316, 511, 144, 72, C.ink, .49]);
  line(c, neck, C.ink, 2);
  fill(c, "M151 523Q184 465 338 442Q205 486 151 523M202 535Q234 491 363 488L356 520Z", wash(C.ink, .32));
  line(c, "M163 487Q172 416 284 389M166 502Q181 469 260 451", wash(light, .68), 4);
  for (let i = 0; i < 16; i++) line(c, `M${164 + i * 5} ${539 - i * 2.6}l-3 -12`, wash(light, .33), 1.6);
  hair(c, young);
}

// Both copies on the day of sailing use the same pose, down to the loose strands.
export function wan(c: Pen, x: number, top: number, size: number, home: boolean, young: boolean, tilt = 0, lookLeft = home || young) {
  const img = cached(`wan-${home}-${young}`, () => plate(383, 456, p => {
    p.scale(.5, .5);
    p.translate(53, 0);
    sitter(p, home, young);
  }));
  c.save();
  c.translate(x, top + 478 * size);
  c.rotate(tilt);
  c.scale(lookLeft ? size : -size, size);
  c.drawImage(img, -302, -518, 766, 912);
  c.restore();
}

function distance(c: Pen, night: boolean) {
  c.drawImage(ground(night ? "night" : "paper"), 0, 0, 960, 540);
  const sky = "M0 0H960V540H0Z";
  const sun = mix(light, C.paper, .44);
  const horizon = night ? mix(amber, dusk, .38) : mix(peach, C.paper, .31);
  glaze(c, sky, night ? dusk : mix(mist, C.water, .4),
    [480, 229, 710, 148, horizon, .94], [479, 233, 321, 91, night ? amber : C.energy, .63],
    [150, 22, 377, 111, lake, .39], [870, 118, 285, 85, red, .13]);
  const rand = brushRandom(195);
  for (let i = 0; i < 82; i++) {
    const x = rand() * 960, y = rand() * 192;
    if (night) dot(c, x, y, .35 + 1.18 * rand() ** 5, wash(C.paper, rand() * .85));
    else bloom(c, x, y, rand() * 133, 2 + 9 * rand(), i % 2 ? peach : C.water, .14, 43 + i);
  }
  if (!night) fill(c, oval(485, 199, 46, 46), sun);
  for (let i = 0; i < 3; i++) {
    let coast = "M0 302";
    for (let x = 0; x <= 975; x += 5) {
      const y = 274 - (.5 + .36 * Math.sin(x / 76 + i * 5) + .17 * Math.cos(x / 31)) *
        (Math.abs(x - 480) / 3 + 21) * (1 - i * .27) - 6 * rand() + i * 5;
      coast += `L${x} ${y}`;
    }
    fill(c, coast + "V302Z", wash(night ? C.ink : dusk, .23 + i * .13));
  }
  for (const side of [1, -1]) {
    c.save();
    c.translate(side < 0 ? 960 : 0, 0);
    c.scale(side, 1);
    for (let i = 0; i < 93; i++) {
      const x = rand() * 373, h = Math.pow(1 - x / 433, 1.3) * rand() * 87;
      line(c, `M${x} 288v-${h}`, wash(dusk, .37), 2 + 15 * rand());
      dot(c, x, 289 - h, 1.7, wash(light, rand()));
    }
    for (const x of [38, 143, 268]) {
      line(c, `M${x} 292v-67l46 -36M${x} 223l-14 -12L${x + 44} 191v26`, wash(dusk, .74), 2);
      line(c, `M${x + 3} 283v-72l19 -9`, dusk, 1);
    }
    c.restore();
  }
  glaze(c, "M0 283L960 282V540H0Z", night ? blue : lake, [450, 291, 522, 62, horizon, .79],
    [470, 368, 117, 218, horizon, .66], [839, 467, 337, 167, C.ink, .42]);
  for (let i = 0; i < 435; i++) {
    const x = rand() * 960, y = 285 + 255 * rand();
    line(c, `M${x} ${y}q${rand() * 23} -2 ${rand() * 78} 0`, wash(i % 3 ? dusk : C.paper, rand() * .28), rand() * 3);
  }
}

export function bay(c: Pen, t: number, night = false) {
  c.drawImage(cached("sea-" + night, () => plate(960, 540, p => distance(p, night))), 0, 0, 960, 540);
  const rand = brushRandom(329);
  for (let i = 0; i < 153; i++) {
    const y = 283 + rand() * 254, x = (rand() - .5) * (43 + 1.5 * (y - 280));
    const phase = t * (1 + rand()) + rand() * 9;
    line(c, `M${485 + x + Math.sin(phase) * 6} ${y + 1.3 * Math.cos(phase)}l${(9 + rand() * 23) * (1.22 + Math.sin(phase))} 0`,
      wash(light, .37 + .31 * Math.sin(phase)), 1.1 + rand() * 2);
  }
}

export function rail(c: Pen) {
  line(c, "M0 444L960 448M65 441V540M899 448V540", C.ink, 21);
  line(c, "M0 436L960 440M57 449V540M891 452V540", wash(light, .59), 3);
  line(c, "M0 510L960 514", dusk, 3.5);
  for (const x of [65, 899]) {
    fill(c, oval(x, 436, 16, 8), C.ink);
    line(c, `M${x - 13} 434q4 -6 20 -5`, light, 1.9);
  }
}

// The hatch sill is the first footfall. The hull, its wake and its
// passenger translate together until the ship is alongside the quay.
export function ship(c: Pen, offset = 0, reach = 1) {
  const hull = cached("return-ship", () => plate(700, 486, p => {
    p.translate(-700, 80);
    fill(p, "M741 244Q800 407 964 415H1410V272L812 256Z", night);
    spacecraft(p);
  }));
  c.save();
  c.translate(675 + offset, 316);
  c.scale(.56, .56);
  c.drawImage(hull, -170, -398, 700, 486);
  for (let i = 0; i < 7; i++) {
    const x = -31 + i * 82, y = 87 + i % 3 * 5;
    line(c, `M${x} ${y + 11}h106`, wash(blue, .39), 7);
    line(c, `M${x} ${y}q51 -10 100 0`, wash(C.water, .86), 5);
  }
  c.restore();

  glaze(c, "M0 388H960V540H0Z", dusk, [482, 406, 428, 95, amber, .52]);
  for (let y = 389; y < 540; y += 37) line(c, `M0 ${y}h960`, wash(light, .64), 2);
  if (!reach) return;
  const x = 654 - 240 * reach, y = 316 + 81 * reach;
  fill(c, `M654 316H696L${x + 42} ${y}H${x}Z`, mist);
  for (let i = 1; i < 13 * reach; i++) line(c, `M${656 - i * 240 / 13} ${316 + 81 * i / 13}h38`, light, 3);
  const h = 33 * Math.min(1, reach * 4);
  line(c, `M${x} ${y}v-${h}L654 ${316 - h}V316`, blue, 4);
}
