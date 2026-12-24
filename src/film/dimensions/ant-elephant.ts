// Same animal in the shadow and in daylight. Trace of Laurent Marx's
// Elephant in Africa (CC0), commons.wikimedia.org/wiki/File:Elephant_in_Africa_(37478786891).jpg
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, camera, ease, lerp, mix, wash } from "../kit";

const hide = mix(C.machine, C.dead, .58), shade = mix(C.machine, C.ink, .68);
const ochre = mix(C.proton, C.energy, .53);
const warm = mix(C.proton, C.dead, .72), sun = mix(C.paper, C.energy, .17);
const rear = `M173 308L328 333L277 398Q250 420 265 478C272 502 271 531 286 548Q303 564 301 580
  Q247 586 210 579L206 535Q209 449 190 414Z`;
const forward = `M488 253L584 231L595 341Q626 421 653 491Q662 507 659 527Q660 557 683 564L696 582
  Q685 602 616 600Q608 596 614 569Q610 511 551 445Q505 400 504 391L500 351Z`;
const back = `M541 65C514 51 511 42 473 62Q362 98 331 89C257 58 186 69 116 163Q52 249 84 277
  Q86 300 75 328L62 401Q58 440 28 495Q27 529 13 541Q5 551 16 566Q19 575 97 566L86 550
  Q82 506 110 451C137 416 186 409 276 398Q352 388 402 362L500 349L557 320L608 252Z`;
const pillar = `M420 171Q376 239 394 327L409 393L419 418L417 507L414 557Q396 571 399 591Q416 598 485 597
  L488 589Q472 570 468 557Q486 497 487 465Q497 417 500 400Q506 343 519 333L557 319L581 245Z`;
const face = `M510 70Q559 62 594 69Q632 65 674 76Q693 80 725 129Q739 157 745 197L754 235L760 271
  L766 307L763 317Q760 326 766 335L762 351L759 406L755 475Q750 527 718 591L706 598L695 587
  L702 568Q712 531 711 491L711 449L709 416L702 372Q698 319 682 299L652 291L647 302L609 294L527 239Z`;
const ear = `M551 86Q514 36 449 84Q425 98 418 145L405 167L413 171L405 193Q413 211 436 212
  L432 222L469 246L477 238L475 247L520 268L529 278Q552 296 616 300L621 294L625 300L640 297
  Q633 244 623 230Q602 185 595 124Z`;
const tail = "M103 183Q77 208 68 244Q66 290 43 401L30 437L42 429L48 434Q55 421 51 402Q78 284 84 275";
const ivory = ["M750 314Q777 330 808 362Q780 359 744 330Z", "M684 290Q706 294 714 309C735 340 788 371 793 385Q712 343 696 315Z"];

function texture(c: Pen, path: Path2D, x: number, y: number, w: number, h: number, seed: number) {
  const rand = brushRandom(seed);
  const creases = new Path2D();
  for (let j = 0; j < 1600; j++) {
    const a = x + w * rand(), b = y + h * rand(), r = 4 + rand() * 15;
    const slope = Math.sin(.03 * a + .014 * b) * .64;
    creases.moveTo(a, b);
    creases.quadraticCurveTo(a + r * .52, b + r * slope * .3 + 2, a + r, b + r * slope);
  }
  hatch(c, path, creases, wash(C.ink, .37));
  grain(c, path, .46);
}

function skin(c: Pen, d: string, base: string, detail: (p: Path2D) => void) {
  const p = new Path2D(d);
  fill(c, p, base);
  c.save();
  c.clip(p);
  detail(p);
  c.restore();
  line(c, p, shade, 1.85);
}

function toes(c: Pen, x: number, y: number, a: number, lit: boolean) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(.94, .75);
  for (const [u, w, h] of [[-2, 10, 10], [14, 14, 12], [34, 21, 16], [60, 18, 13]]) {
    const nail = new Path2D(`M${u} 0q0 ${2 - h} ${w * .64} ${-h}q${w * .43} 1 ${w * .38} ${h}Z`);
    fill(c, nail, lit ? mix(hide, C.dead, .51) : mix(C.machine, shade, .22));
    line(c, nail, shade, 1.4);
    line(c, `M${u + 3} -5q4 ${-h + 6} ${w * .64} -5`, wash(sun, .44), .93);
  }
  c.restore();
}

function legs(c: Pen) {
  for (const d of [forward, rear]) skin(c, d, shade, p => {
    const x = d === forward ? 639 : 272;
    bloom(c, x, 501, 68, 146, hide, .8, 3);
    bloom(c, x + 35, 464, 53, 197, warm, .69, 6);
    for (let j = 0; j < 12; j++) {
      const y = 469 + 8 * j;
      line(c, `M${x - 86} ${y}q52 22 101 -5`, wash(C.ink, .46), 1.9);
    }
    texture(c, p, x - 143, 360, 202, 241, x);
  });
  toes(c, 221, 579, .02, false);
  toes(c, 625, 599, -.24, true);
  fill(c, tail, shade);
  line(c, tail, C.ink, 1.9);
  for (let i = 0; i < 11; i++) line(c, `M${42 + i} 405q${-21 + i} 21 ${-21 + 2 * i} ${43 + Math.sin(i * 3) * 18}`, shade, 1.4);
  skin(c, back, hide, p => {
    bloom(c, 244, 355, 243, 112, shade, .93, 4);
    bloom(c, 406, 241, 176, 174, shade, .73, 68);
    bloom(c, 264, 115, 161, 82, warm, .72, 23);
    bloom(c, 240, 106, 106, 32, sun, .64, 9);
    bloom(c, 104, 498, 71, 75, shade, .65, 2);
    fill(c, "M58 436Q183 319 181 219Q226 277 205 349L111 469L83 556L24 508Z", wash(shade, .62));
    for (let j = 0; j < 18; j++) {
      line(c, `M${115 + j * 3} ${174 + j * 4}q12 104 -94 144M${380 + 6 * j} 65q-75 102 -102 193`, wash(shade, .47), 1.7);
      line(c, `M27 ${452 + 6 * j}q30 32 101 20`, wash(C.ink, .5), 1.7);
    }
    texture(c, p, 0, 68, 405, 398, 17);
  });
  toes(c, 19, 566, 0, false);
  skin(c, pillar, hide, p => {
    bloom(c, 474, 279, 138, 128, shade, .96, 6);
    bloom(c, 414, 425, 62, 185, shade, .66, 9);
    bloom(c, 501, 439, 33, 142, warm, .6, 22);
    bloom(c, 449, 551, 55, 36, shade, .72, 19);
    for (let j = 0; j < 13; ++j) {
      line(c, `M${380 + 6 * j} 267q4 39 43 130M403 ${449 + 9 * j}q43 25 94 12`, wash(C.ink, .43), 1.8);
      line(c, `M406 ${453 + 9 * j}q43 21 92 10`, wash(sun, .42), 1.2);
    }
    texture(c, p, 384, 288, 146, 310, 7);
  });
  toes(c, 408, 592, .052, true);
}

function head(c: Pen) {
  fill(c, ivory[0], C.paper);
  line(c, ivory[0], shade, 1.85);
  skin(c, face, hide, p => {
    bloom(c, 635, 189, 86, 175, shade, .9, 61);
    bloom(c, 682, 94, 84, 95, warm, .8, 15);
    bloom(c, 706, 146, 47, 96, sun, .45, 23);
    bloom(c, 682, 191, 37, 42, C.ink, .77, 7);
    bloom(c, 711, 411, 33, 248, shade, .84, 21);
    bloom(c, 769, 333, 31, 124, warm, .77, 14);
    for (let i = 0; i < 71; i++) {
      const y = 201 + i * 5.5;
      line(c, `M669 ${y}q35 ${18 + Math.sin(i) * 4} 109 -2`, wash(shade, .77), 1.9);
      line(c, `M735 ${y + 8}l28 -6`, wash(sun, .67), 1.25);
    }
    texture(c, p, 623, 81, 153, 259, 43);
    line(c, "M645 304Q640 239 674 208L689 203M688 147Q711 157 724 234M701 146L727 220M653 165Q667 147 689 158", shade, 4.3);
    fill(c, "M652 176Q678 150 692 180Q680 216 661 189Z", shade);
    fill(c, "M657 177Q672 168 686 179Q681 195 665 184Z", C.ink);
    line(c, "M653 175Q671 158 687 174M661 191Q677 204 687 192", warm, 2.5);
    dot(c, 680, 180, 2, sun);
  });
  skin(c, ear, hide, p => {
    bloom(c, 537, 251, 167, 110, shade, .82, 6);
    bloom(c, 517, 88, 106, 77, warm, .78, 5);
    bloom(c, 566, 205, 42, 80, warm, .65, 8);
    fill(c, "M409 130Q450 90 519 126L458 133L495 144Q428 144 403 202Q468 147 512 166Q441 192 446 262L380 204Z", wash(shade, .69));
    for (let i = 0; i < 9; i++) line(c, `M${408 + i * 2} ${147 + i * 11}q32 -60 98 -58`, wash(shade, .53), 1.9);
    texture(c, p, 403, 76, 224, 236, 173);
  });
  line(c, "M415 150Q459 27 555 88M611 154Q602 130 553 88", wash(sun, .8), 3);
  skin(c, ivory[1], C.paper, () => {
    bloom(c, 703, 311, 34, 22, ochre, .52, 58);
  });
}

function portrait() {
  return cached("savanna", () => plate(840, 610, c => {
    legs(c);
    head(c);
  }));
}

export function shadow(c: Pen, k: number) {
  const stamp = cached("passing", () => plate(840, 610, p => {
    p.drawImage(portrait(), 0, 0, 840, 610);
    p.globalCompositeOperation = "source-in";
    p.fillStyle = shade;
    p.fillRect(0, 0, 840, 610);
  }));
  c.drawImage(stamp, 192 + 39 * k, -6, 703.5, 510.875);
}

export function elephant(c: Pen, t: number, legsAt: number) {
  const close = ease(t, legsAt - .65, 2.12);
  camera(c, 480 + 74 * close, 270 + close * 109, lerp(1, 1.5, close), () => {
    const field = cached("grass", () => plate(960, 180, g => {
      bloom(g, 452, 99, 398, 21, shade, .31, 18);
      const rand = brushRandom(52);
      for (let i = 0; i < 330; i++) {
        const x = rand() * 912, y = 92 + rand() * 49;
        line(g, `M${x} ${y}q3 -13 ${rand() * 24 - 12} ${-7 - rand() ** 3 * 45}`, wash(i % 2 ? ochre : C.ok, .64), .7 + 1.6 * rand());
      }
    }));
    c.drawImage(field, 0, 383, 960, 180);
    c.drawImage(portrait(), 128, -6, 701.4, 509.35);
    const seeds = cached("seedheads", () => plate(960, 93, g => {
      const rand = brushRandom(79);
      for (let j = 0; j < 560; j++) {
        const x = rand() * 954, y = 66 + rand() * 33;
        const h = 8 + rand() ** 3 * 33, u = x + (rand() - .5) * h * 1.15;
        const pigment = wash(j % 4 ? ochre : C.ok, .26 + rand() * .44);
        line(g, `M${x} ${y}Q${x} ${y - .76 * h} ${u} ${y - h}`, pigment, .97);
        if (j % 4 === 0) line(g, `M${u} ${y - h}l${(u - x) * .4} -6`, pigment, 3.1);
      }
    }));
    c.drawImage(seeds, 0, 447, 960, 93);
  });
}
