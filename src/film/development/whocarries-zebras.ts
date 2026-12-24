// One pose makes the three coats comparable. Profile and shadows from PxHere
// 579747 (CC0). The other stripe tracts follow the mountain and Somali zebra
// plates in J. C. Ewart, The Penycuik Experiments (1899), pp. 81 and 84.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { tr } from "../../i18n";
import { C, cached, camera, ease, faded, ground, lerp, mix, say, wash } from "../kit";

const dark = mix(C.ink, C.dead, .06);
const sienna = mix(C.ink, C.energy, .38);

function hide(mountain: boolean) {
  const back = "M22 237Q13 205 33 179C54 154 40 121 83 79L109 52C180 59 266 89 319 106C375 105 422 125 481 117Q546 100 600 93Q626 90 672 102C703 110 700 126 720 144Q733 161 715 209C700 232 702 254 693 292";
  const hind = "Q689 301 692 331L700 369Q701 382 690 391L662 423L648 454Q643 469 631 474Q626 475 632 490L629 496L598 492Q601 482 614 475C631 462 628 451 636 438L654 410Q661 403 658 374Q658 353 644 324L634 282Q607 246 587 270";
  const front = "C554 313 504 335 434 320L389 307L361 307Q356 326 362 357Q364 368 361 381Q361 422 369 445Q373 456 361 464L357 476Q367 485 364 497L330 499Q329 487 341 474L344 450Q344 405 337 382Q331 373 330 351Q320 315 306 299Q257 294 252 258";
  return new Path2D(back + hind + front +
    (mountain ? "L243 241L201 227Q147 221 151 184" : "L243 241Q186 204 151 184") +
    "Q126 190 92 220L76 234Q68 257 43 255Q27 254 22 237Z");
}

function face(c: Pen, i: number) {
  fill(c, "M-4 192L38 177Q40 214 52 221Q80 216 79 243L60 277H3Z", dark);
  fill(c, "M21 214Q20 200 33 192Q43 211 32 230Z", C.ink);
  line(c, "M27 231Q41 211 32 200M44 251Q56 242 55 227M44 185Q26 194 18 206", wash(C.dead, .66), 3);
  line(c, "M23 239Q54 253 59 225Q68 219 72 227", C.ink, 4);
  fill(c, "M48 162Q62 134 73 127Q84 111 94 122Q90 142 70 135ZM32 187Q78 132 104 71L73 68Z", dark);
  line(c, "M36 184Q63 147 86 90M46 151Q57 140 62 111M72 123L85 111L91 89", C.paper, 3.8);
  fill(c, `M43 180Q60 148 72 141C78 148 91 147 96 148Q105 150 121 213Q110 206 95 155Q71 158 69 148Z
    M45 182Q57 158 73 164C85 169 96 160 99 169L107 213Q100 178 92 173Q73 176 65 171Q58 169 45 182Z
    M46 192C44 172 70 192 84 184Q93 181 96 211L87 190Q71 198 46 192Z
    M45 205Q52 209 79 204Q92 200 86 221Q82 209 78 210Q55 216 45 205Z
    M69 219Q86 206 78 228Z`, dark);
  line(c, "M95 98Q88 119 90 138L75 144M71 118L85 106L85 87M73 139Q90 138 90 126", dark, 3);
  fill(c, "M66 132Q73 119 91 122Q82 139 66 132", C.ink);
  line(c, "M65 131Q75 117 90 120M65 135Q78 141 89 132", C.paper, 1.9);
  dot(c, 77, 126, 1.7, C.paper);
  if (i === 2) fill(c, "M36 182Q34 236 74 232Q47 222 46 169Z", C.paper);
}

// The second foreleg is hidden in the profile. Ankles, hooves and the
// stance of the far legs follow the grazing zebra in PxHere 537509 (CC0).
function legs(c: Pen, i: number) {
  const far = new Path2D(`M276 278Q276 307 266 341Q263 353 263 366Q262 382 254 402
    L246 435Q238 453 235 461Q225 478 227 490Q247 492 256 488Q266 477 255 467
    Q256 460 266 458Q275 453 277 433L285 397Q289 381 295 375L323 299Z
    M679 277Q714 338 731 345Q738 355 732 371L715 431Q723 458 699 468
    Q689 473 694 493L660 491Q657 478 675 467Q689 453 691 432L700 364L658 332Z`);
  fill(c, far, C.dead);
  c.save();
  c.clip(far);
  legStripes(c, i);
  fill(c, far, wash(C.ink, .42));
  grain(c, far, .65);
  c.restore();
  line(c, far, C.ink, 2.4);
}

function legStripes(c: Pen, i: number) {
  const rand = brushRandom(422);
  for (let j = 0; j < 18; j++) {
    const y = 303 + j * 10;
    const ink = wash(dark, i ? .86 : Math.max(.17, .94 - j / 15));
    line(c, `M228 ${y + 4}q24 ${-12 + Math.sin(j * 2.15) * 10} 83 1M308 ${y - 4}q24 ${8 + 12 * rand()} 59 1`, ink, 4.1 + 2 * rand());
    line(c, `M628 ${y - 9}q22 ${11 * Math.sin(j)} 46 1t59 6`, ink, 5 + 2 * rand());
  }
  fill(c, "M215 463Q247 457 265 477L256 498H223ZM317 480Q345 471 361 478L375 504H320ZM581 474Q611 470 632 482L631 502H585ZM652 471Q684 468 700 482V500H655Z", dark);
  line(c, "M230 466Q248 463 257 478M337 480Q347 474 361 478M608 478Q622 479 628 487M667 475Q680 474 692 482", wash(C.dead, .8), 2);
}

// Each curve runs from one edge of a tract to the other. Interpolate
// its two sides together so the light passages survive even tight bends.
type Curve = [number, number, number, number, number, number, number, number];
function stripes(c: Pen, n: number, curves: Curve[], fraction: number, seed: number) {
  const rand = brushRandom(seed);
  const at = (u: number) => {
    const q = u * (curves.length - 1), j = Math.floor(q);
    return curves[j].map((v, k) => lerp(v, curves[j + 1][k], q - j));
  };
  for (let j = 0; j < n; j++) {
    const start = (j + rand() * .1) / n;
    const [x0, y0, x1, y1, x2, y2, x3, y3] = at(start);
    const [a0, b0, a1, b1, a2, b2, a3, b3] = at(start + fraction * (.9 + .18 * rand()) / n);
    const taper = y3 < 300 && x3 > 370 ? .6 : 0;
    const tip = lerp(a3, x3, taper), end = b3 + taper * 13 * Math.sin(1.22 * j);
    fill(c, `M${x0} ${y0}C${x1} ${y1} ${x2} ${y2} ${x3} ${y3}
      L${tip} ${end}C${a2 + 5 * rand()} ${b2} ${a1 - 4 * rand()} ${b1} ${a0} ${b0}Z`, dark);
  }
}

function coat(c: Pen, i: number) {
  stripes(c, [12, 16, 21][i], [
    [92, 35, 124, 112, 78, 104, 115, 231],
    [148, 36, 124, 108, 176, 123, 152, 232],
    [201, 51, 175, 147, 199, 170, 176, 243],
    [259, 61, 257, 130, 240, 197, 210, 265],
    [328, 86, 307, 168, 309, 190, 265, 322],
  ], .58, 17);
  const belly = [345, 286, 268][i];
  stripes(c, [6, 11, 19][i], [
    [329, 92, 301, 159, 383, 238, 376, belly],
    [374, 93, 386, 182, 423, 206, 430, belly],
    [423, 96, 419, 167, 473, 144, 465, belly],
    [451, 97, 425, 164, 500, 144, 494, belly],
  ], .61, 55);

  // Across the haunch Burchell's has pale shadow stripes, the mountain
  // zebra a few very broad sweeps and Grévy's a fan of fine bands.
  if (i === 0) {
    fill(c, "M450 124Q483 114 536 96Q481 122 469 151ZM475 156Q512 92 612 88Q491 130 485 171Z", dark);
    line(c, "M506 297C477 127 606 83 682 99M511 334C500 213 530 132 702 116M541 325C530 239 579 192 733 137M569 312C569 257 608 242 732 159M605 266C626 219 711 217 729 190M618 289Q668 232 710 236", dark, 20);
    line(c, "M558 258Q603 204 723 148M614 235Q654 216 719 186", wash(sienna, .41), 5);
  } else if (i === 1) {
    stripes(c, 6, [[453, 116, 474, 139, 487, 142, 499, 270],
      [545, 93, 472, 140, 499, 196, 516, 278], [657, 79, 488, 105, 504, 211, 539, 273]], .63, 12);
    line(c, "M537 263C516 174 553 123 716 106M552 278C543 184 605 173 734 139M576 279C573 197 672 212 730 177M605 270C626 236 681 246 714 214M621 302Q652 260 706 246", dark, 23);
    for (let j = 0; j < 8; j++) line(c, `M${552 + j * 16} 84q2 21 8 ${44 - j * 2}`, dark, 5);
  } else {
    stripes(c, 12, [[452, 104, 449, 168, 500, 147, 498, 275],
      [525, 94, 465, 140, 503, 202, 524, 276], [633, 72, 516, 122, 516, 212, 571, 264]], .55, 16);
    stripes(c, 14, [[654, 83, 523, 110, 528, 195, 572, 273],
      [737, 145, 634, 159, 562, 145, 596, 268], [737, 204, 680, 207, 618, 202, 626, 278],
      [712, 262, 665, 278, 672, 303, 626, 304]], .55, 49);
  }
  for (let j = 0; j < 6; j++) {
    const y = 186 + j * 20;
    line(c, `M${274 + 6 * j} ${256 + j * 9}Q${312 - 2 * j} ${y + 2} 324 ${y}Q335 ${y + 1} ${362 + 4 * Math.sin(j)} ${248 + 10 * j}`, dark, 8.1);
  }
  legStripes(c, i);
  face(c, i);
}

function zebra(c: Pen, i: number) {
  const body = hide(i === 1);
  const rand = brushRandom(104);
  legs(c, i);

  // Fine hairs soften the ends of the upright mane.
  fill(c, "M55 101Q43 35 114 27Q171 31 246 61Q302 80 319 112L101 77Z", dark);
  for (let j = 0; j < 510; j++) {
    const x = 61 + j * .50, y = x < 97 ? 104 - (x - 61) * 1.27 : 57 + .22 * (x - 97);
    const dx = x < 100 ? (x - 100) * .57 : (x - 147) * .15;
    const h = 31 + 13 * rand() - Math.max(0, (x - 275) * .6);
    line(c, `M${x} ${y + 8}q${dx / 3} ${-h * .68} ${dx + 3 * rand()} ${-h}`, wash((j + 5 * rand()) % 43 < 29 ? C.ink : C.dead, .53), .6 + 1.1 * rand());
  }
  fill(c, body, C.paper);
  c.save();
  c.clip(body);
  coat(c, i);
  if (i) bloom(c, 456, 312, 86, 45, C.paper, .33, 48);
  bloom(c, 434, 310, 268, 76, sienna, .29, 71);
  bloom(c, 257, 135, 170, 114, C.energy, .085, 7);
  bloom(c, 583, 126, 172, 42, C.card, .18, 3);
  fill(c, "M95 218Q138 156 161 178Q225 223 274 230L291 289L378 297C450 326 523 322 583 247Q612 265 613 199Q605 277 656 319L535 410H105Z", wash(C.ink, .23));
  line(c, "M301 237Q285 264 301 292M365 262Q395 285 369 299M581 258Q611 242 623 228", wash(C.ink, .66), 3.5);
  grain(c, body, .87);
  c.restore();
  line(c, body, dark, 3);
  // Ear conch, with the broader, rounder ears of Grévy's zebra.
  c.translate(113, 92);
  if (i === 2) c.scale(1.36, 1.48);
  fill(c, "M-6 1Q-38-8-39-37Q-19-41-9-32Q-2-42 8-22Q14-3 9 4Z", C.paper);
  fill(c, "M0 1Q-32-2-38-33Q-20-34-7-19L4-4Z", sienna);
  line(c, "M-7-5Q-26-8-34-28M-18-27Q-7-17-7-11", wash(C.ink, .67), 3);
  line(c, "M-4-1C-5-22-48-55-36-23Q-33-14-18-6M-13-27L-3-34Q8-34 10-8Q12 6 0 5", C.ink, 4);
}

function meadow(c: Pen) {
  c.drawImage(ground(), 0, 0, 960, 540);
  const rand = brushRandom(493);
  // Distant ridges stop short of the lettering. The ground and the
  // first animal pull back together, keeping the feet in the grass.
  bloom(c, 461, 169, 716, 137, C.membrane, .13, 81);
  for (let i = 0; i < 6; i++) {
    bloom(c, 230 * i, 109 + 36 * rand(), 176, 30, C.paper, .34, 126 + i);
  }
  fill(c, "M0 205L120 214L192 201L278 205L398 173L464 182L492 177L623 207L768 224L781 234L781 290Q427 305 0 294Z", wash(C.machine, .15));
  fill(c, "M0 273Q133 259 233 265L361 246L375 249L558 232L638 211L717 205L739 192L762 195L862 167L917 170L960 161V295Q501 307 0 297Z", wash(C.machine, .24));
  bloom(c, 564, 302, 761, 59, C.energy, .23, 71);
  for (let i = 0; i < 9; i++) {
    bloom(c, 133 * i, 299 - 8 * rand(), 165, 17 + 21 * rand(), C.paper, .24, 220 + i);
  }
  for (let i = 0; i < 11; i++) {
    bloom(c, 112 * i, 322 + 21 * rand(), 125, 16 + 28 * rand(), i % 2 ? sienna : C.energy, .17, 221 + i);
  }
  const hills = new Path2D();
  hills.rect(0, 112, 960, 245);
  grain(c, hills, .19);
  for (let i = 0; i < 1290; i++) {
    const x = 972 * rand(), y = 293 + 71 * rand(), d = (y - 293) / 71;
    line(c, `M${x} ${y}q${rand() * 9} -6 ${11 * rand() - 4} ${-44 * d * rand()}`, wash(sienna, rand() * .36), .5 + d);
  }
}

export function herd(c: Pen, t: number, start: number, different: number) {
  const apart = ease(t, start + .18, different - start + .65);
  const centre = lerp(.714, .36, apart);
  camera(c, 480, 270, centre / .36, () => {
    c.drawImage(cached("meadow", () => plate(960, 540, meadow)), 0, 0, 960, 540);
  });
  const names = [tr("布氏斑马", "Burchell’s zebra"), tr("山斑马", "Mountain zebra"), tr("细纹斑马", "Grévy’s zebra")];
  for (let i = 0; i < 3; i++) {
    const x = 159 + i * 312;
    const s = i === 1 ? centre : .36;
    const show = i === 1 ? 1 : ease(t, different + .34, .58);
    faded(c, show, () => {
      c.save();
      c.translate(x - s * 400, 270 + s * (69 / .36 - 480));
      c.scale(s, s);
      const swing = 23 * Math.sin(1.67 * t + 4 * i);
      faded(c, ease(show, .44, .56), () => {
        for (let j = 0; j < 26; j++) {
          const d = j - 13;
          line(c, `M709 ${141 + d * .4}C774 173 ${756 + d} 214 ${784 + d + swing * .6} 249q${37 + swing} 41 ${5 + swing} ${82 + 17 * Math.cos(j)}`,
            j % 4 ? wash(C.ink, .71) : C.dead, j % 4 ? 3.1 : 1.8);
        }
      });
      c.drawImage(cached("hide" + i, () => plate(750, 510, q => zebra(q, i))), 0, 0, 750, 510);
      const rand = brushRandom(171 + i);
      for (let k = 0; k < 125; k++) {
        const u = 119 + 631 * rand(), h = 37 + 58 * rand();
        line(c, `M${u} ${498 + rand() * 30}q7 ${-h * .72} ${-14 + 36 * rand()} ${-h}`, wash(k % 3 ? sienna : C.energy, .54), 2.3);
      }
      c.restore();
      say(c, names[i], x, 399, { size: 23, weight: 600, alpha: ease(t, different + .48, .48), halo: false });
    });
  }
}

/** Keep each adult beside the corresponding piece of unrolled skin. */
export function profile(c: Pen, i: number, x: number, y: number) {
  c.save();
  c.translate(x - 73, y - 44);
  c.scale(.18, .18);
  line(c, "M710 140Q765 187 774 265Q775 304 792 335", C.ink, 9);
  fill(c, "M769 238Q793 253 793 292L807 338Q771 322 769 238Z", C.ink);
  c.drawImage(cached("hide" + i, () => plate(750, 510, q => zebra(q, i))), 0, 0, 750, 510);
  c.restore();
}
