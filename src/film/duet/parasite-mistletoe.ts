// A tropical mistletoe. Its red tubular flowers grow on the forked green
// shoots. The old wood running across the page belongs to a different tree.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { blade } from "../battery/leaf-art";
import { C, cached, ground, mix, wash } from "../kit";

const dark = mix(C.ok, C.ink, .63), sap = mix(C.ok, C.energy, .47);
const light = mix(C.energy, C.paper, .52), bark = mix(C.ink, C.proton, .34);
const clay = mix(bark, C.energy, .35), twig = mix(C.dead, clay, .6);

function woodland(c: Pen) {
  c.drawImage(ground("water"), 0, 0, 960, 540);
  const r = brushRandom(380);
  for (let i = 0; i < 39; i++) {
    const x = r() * 960, y = r() * 540;
    const ink = i % 2 ? C.ok : C.machine;
    bloom(c, x, y, 56 + r() * 171, 40 + 62 * r(), ink, .11, 1 + i);
    line(c, `M${x} 566q${67 * r() - 29} -310 ${152 * r() - 62} -605`, wash(ink, .078), 7 + 18 * r());
  }
  bloom(c, 442, 168, 341, 206, C.paper, .89, 36);
  bloom(c, 644, 65, 329, 156, light, .32, 87);
  for (let i = 0; i < 63; i++) {
    const x = r() * 960, y = r() * 540;
    const ink = i % 3 ? dark : C.paper;
    if (x < 160 || y > 400 || x > 780) bloom(c, x, y, 78, 21 + 35 * r(), ink, .25, i + 341);
  }
  line(c, "M763 309Q802 325 788 351M774 321L807 341", dark, 7);
  line(c, "M763 309Q802 325 788 351M774 321L807 341", sap, 3);
  for (const [x, y, size, a] of [[-23, 89, 239, -.53], [-21, 103, 199, .42], [788, 349, 226, .86],
    [804, 339, 234, .34], [113, 391, 207, 1.32], [89, 384, 153, 2.54]]) {
    blade(c, x, y, size, a, .86, true);
  }
  fill(c, "M0 0H960V540H0Z", wash(C.paper, .19));
}

function bough(c: Pen) {
  const d = new Path2D(`M-20 390C72 384 120 384 178 367Q236 358 294 355Q376 350 419 325
    C449 306 449 289 483 287Q513 285 538 302Q590 310 640 295L743 274
    C780 267 809 257 823 229L836 205L841 210L853 206L854 214
    Q843 224 842 235Q835 258 875 239L980 206V274
    Q880 294 796 328Q735 353 650 363C571 376 553 361 510 397Q474 423 429 411
    C326 401 304 440 221 440Q88 474 -20 497Z`);
  fill(c, d, twig);
  c.save(); c.clip(d);
  bloom(c, 198, 438, 284, 66, bark, .88, 48);
  bloom(c, 664, 368, 327, 51, bark, .85, 72);
  bloom(c, 414, 321, 117, 59, light, .62, 41);
  bloom(c, 646, 310, 341, 82, C.energy, .21, 37);
  bloom(c, 83, 396, 128, 27, sap, .52, 60);
  const r = brushRandom(352);
  for (let i = 0; i < 710; i++) {
    const x = r() * 960, y = 392 - x * .17 + (r() * 139 - 17);
    const distance = Math.abs(x - 484);
    if (distance < 89 && Math.abs(y - 354) < 48) continue;
    const length = 5 + 83 * r();
    const dy = -.21 * length + (r() - .5) * 9;
    const path = `M${x} ${y}l${length * .41} ${dy * .27}l${length * .17} ${dy * .59}l${length * .42} ${dy * .14}`;
    line(c, path, wash(i % 3 ? bark : light, .31 + r() * .4), .55 + r() * 2.4);
  }
  for (let j = 0; j < 40; j++) {
    const x = r() * 1000, y = 401 - x * .17 + 23 * r();
    bloom(c, x, y, 15 + r() * 28, r() * 13, j % 2 ? sap : dark, .41, j + 24);
  }
  grain(c, d, .9); c.restore(); line(c, d, bark, 2.3);
  for (let i = 0; i < 6; i++) {
    const x = 408 + i * 4, y = 350 - i * 4;
    line(c, `M${x} ${y}q22 -6 35 -25M${535 + i * 6} ${331 + i * 5}q31 8 58 2`, wash(bark, .62), 1.36);
    line(c, `M${389 + 9 * i} ${387 - 4 * i}q59 21 121 -10`, wash(bark, .74), 1.23);
  }
  fill(c, "M830 218L836 205L841 210L853 206L854 214Q841 221 830 218", light);
  line(c, "M830 218Q845 224 854 214L853 206L841 210L836 205L830 218M836 223Q825 249 806 255", bark);
  // The swollen attachment interrupts the grain of the host branch.
  const collar = new Path2D("M418 341Q449 338 444 293Q467 311 502 283Q505 311 539 319Q516 349 484 351Q448 355 418 341Z");
  fill(c, collar, mix(sap, clay, .47));
  grain(c, collar, .71);
  line(c, "M418 341Q457 363 512 339L539 319M439 334Q477 349 520 317M461 347Q502 341 529 322", bark, 1.8);
}

function flowers(c: Pen, x: number, y: number, angle: number, size: number) {
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(size, size);
  line(c, "M0 0Q2 -26 15 -38", dark, 6);
  line(c, "M0 0Q2 -26 15 -38", sap, 3.4);
  for (let i = 0; i < 6; i++) {
    c.save(); c.translate(6 + i * 1.25, -23 - i * 2); c.rotate(i * .48 - 1.07 + .06 * Math.sin(i + x));
    c.scale(1, .87 + .14 * Math.cos(i * 5 + y));
    line(c, "M0 1L-1 -19", dark, 3);
    const tube = new Path2D("M-1 -14Q-11 -24 -6 -43L4 -74Q4 -86 1 -88Q19 -87 14 -75C8 -61 0 -49 4 -22Z");
    fill(c, tube, i % 2 ? C.selfish : mix(C.selfish, C.proton, .48));
    c.save(); c.clip(tube);
    bloom(c, -6, -28, 10, 24, bark, .62, 9);
    bloom(c, 10, -63, 9, 17, C.energy, .43, 18);
    line(c, "M-1 -24C-11 -47 14 -62 11 -83", wash(light, .61), 1.27);
    grain(c, tube, .65); c.restore();
    line(c, tube, mix(C.selfish, C.ink, .49), 1.14);
    if (i % 2) {
      line(c, "M9 -79Q20 -101 5 -95M10 -80Q24 -92 29 -91M10 -80Q22 -84 25 -80", C.selfish, 3);
      for (let k = 0; k < 4; k++) {
        const dx = 10 + k * 5, dy = -112 + k * 4;
        line(c, `M11 -80Q14 -92 ${dx} ${dy}`, bark, .92);
        dot(c, dx, dy, 2.7, C.energy);
      }
    }
    dot(c, -1, -15, 4.8, dark); dot(c, -2, -16, 3.4, sap);
    c.restore();
  }
  c.restore();
}

function shoots(c: Pen) {
  const stem = new Path2D(`M446 329C461 322 465 300 464 283L465 263C456 235 463 223 455 198
    Q448 163 427 129L438 124C466 150 463 174 476 202L477 218L489 255
    Q496 283 491 297Q486 322 502 325Q470 340 446 329Z`);
  fill(c, stem, sap);
  c.save(); c.clip(stem);
  bloom(c, 473, 300, 38, 45, bark, .62, 10);
  bloom(c, 455, 171, 19, 44, light, .55, 15);
  bloom(c, 489, 249, 12, 61, dark, .84, 29);
  for (let i = 0; i < 10; i++) {
    line(c, `M${443 + i * 4} 338q20 -13 18 -37q5 -28 -6 -66`, wash(i % 3 ? dark : light, .59), 1.22);
  }
  grain(c, stem, .8); c.restore();
  line(c, stem, dark, 1.86);
  for (const [path, width] of [
    ["M473 248C488 218 523 227 562 173L608 116", 16],
    ["M466 214Q438 207 403 180L358 169L296 112", 13],
    ["M474 277Q540 270 591 225L710 213", 12],
    ["M461 183Q487 156 488 102", 11],
    ["M558 178Q607 169 661 191", 9],
    ["M355 167Q306 186 286 214L232 233", 10],
  ] as const) {
    c.save(); c.lineCap = "butt";
    line(c, path, dark, width + 2.8);
    line(c, path, mix(sap, dark, .21), width);
    c.translate(-1.1, -1.8);
    line(c, path, wash(light, .49), width * .37);
    c.restore();
  }
  line(c, "M454 182Q465 189 474 178M466 216Q484 229 500 214M459 273Q478 294 506 271M463 266Q473 271 487 268", dark, 1.8);
  line(c, "M465 277Q476 290 493 282M467 220Q476 228 488 222", wash(light, .75), 1.6);
  for (const [x, y, n, angle, wide, shade] of [
    [302,115,147,-2.63,.91,1], [302,115,177,2.99,.82,1], [430,132,124,-2.06,.87,0],
    [488,111,132,-.79,.72,1], [488,105,95,-1.66,.92,0], [608,116,170,-.38,.94,0],
    [651,186,169,.16,.88,1], [706,214,187,-.49,.72,0], [595,225,132,.32,.68,0],
    [237,232,153,.22,.8,1], [239,230,184,2.81,.83,0], [399,177,143,2,.76,0],
  ]) blade(c, x, y, n, angle, wide, !!shade);
  flowers(c, 356, 171, -.29, .91);
  flowers(c, 559, 178, .12, 1.03);
  flowers(c, 665, 191, .51, .89);
  flowers(c, 285, 213, -1.09, .78);
  for (const [x, y, n, a] of [[465,209,165,-2.62], [477,237,168,-.65], [562,177,163,.05], [468,264,135,2.71]]) {
    blade(c, x, y, n, a, .81);
  }
}

export function mistletoe(c: Pen, t: number) {
  c.drawImage(cached("mistletoe-tree", () => plate(960, 540, p => {
    woodland(p); bough(p);
  })), 0, 0, 960, 540);
  c.save(); c.translate(476, 318); c.rotate(.015 * Math.sin(t * 1.71));
  c.drawImage(cached("mistletoe", () => plate(960, 350, shoots)), -476, -318, 960, 350);
  c.restore();
}
