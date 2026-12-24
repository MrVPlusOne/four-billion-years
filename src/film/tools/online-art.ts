// The few lit windows across from a single desk. Use a different scale
// of windows in each plane of the city, down to the pinpricks in the mist.
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, cached, ease, faded, ground, mix, wash } from "../kit";
import { syringe } from "../learning/memory-art";

const midnight = mix(C.ink, C.membrane, .22), dusky = mix(C.machine, C.membrane, .37);
const sky = mix(C.machine, C.water, .38), lamp = mix(C.paper, C.energy, .48);
const steel = mix(C.membrane, C.water, .54), dark = mix(C.ink, C.machine, .18);

function horizon(c: Pen) {
  c.drawImage(ground("night"), 0, 0, W, H);
  const rand = brushRandom(224);
  const pane = new Path2D("M0 0H960V398H0Z");
  c.save();
  c.clip(pane);
  bloom(c, 661, 173, 518, 249, dusky, .78, 11);
  bloom(c, 783, 207, 287, 116, sky, .89, 17);
  bloom(c, 661, 191, 348, 61, lamp, .65, 20);
  bloom(c, 746, 176, 141, 41, C.proton, .29, 18);
  for (let i = 0; i < 48; i++) {
    const x = rand() * W;
    bloom(c, x, 95 + rand() * 145, 100 * rand() + 34, 14 * rand() + 4, i % 3 ? sky : C.ink, .14, i + 29);
  }
  for (let j = 0; j < 3; j++) {
    const dx = 5 + 3 * j;
    for (let x = -10; x < 960;) {
      const w = dx * (2 + Math.floor(4 * rand())), y = 106 + j * 67 + 118 * rand();
      const ink = mix(midnight, sky, rand() * .25 + .18 * (2 - j));
      c.fillStyle = ink;
      c.fillRect(x, y, w, 410 - y);
      c.fillRect(x + .28 * w, y - 6, .6 * w, 7);
      c.fillStyle = wash(C.ink, .34);
      c.fillRect(x, y, w / 5, 410 - y);
      if (rand() < .3) {
        const a = x + w * .63;
        line(c, `M${a} ${y}v-24`, ink, 1);
        dot(c, a, y - 24, 1.1, lamp);
      }
      for (let v = y + 8; v < 400; v += dx * 1.14) {
        for (let u = x + w / 5; u < x + w - dx * .55; u += dx) {
          c.fillStyle = wash(rand() > .7 ? lamp : sky, .24 + rand() * .7);
          if (rand() > .36) c.fillRect(u, v, dx * .42, dx * .51);
        }
      }
      x += w;
    }
  }
  // Across the street, curtain, pendant lamp, a figure watching the night.
  fill(c, "M777 408V76L812 63L967 73V410Z", midnight);
  fill(c, "M812 63L967 73V410H812Z", mix(dark, dusky, .46));
  fill(c, "M790 74V51H804V69ZM823 66V54H905V72Z", midnight);
  line(c, "M777 85L812 72L968 81", midnight, 4);
  line(c, "M822 54H906M789 51H806", wash(sky, .58), 1.4);
  line(c, "M877 54V14M858 24L896 22M863 33L890 32", dark, 1.4);
  for (let j = 0; j < 5; j++) {
    const y = 95 + j * 67;
    line(c, `M778 ${y + 51}l35 -5l149 5`, C.ink, 3.4);
    line(c, `M812 ${y + 45}l150 5`, wash(sky, .5), 1);
    for (const x of [786, 826, 902]) {
      const w = x < 810 ? 17 : 51;
      const lit = x === 826 && j === 1;
      c.save();
      c.translate(x, y + (x === 902 ? 3 : 0));
      const frame = new Path2D();
      frame.rect(0, 0, w, 34);
      fill(c, frame, lit ? lamp : rand() < .33 ? mix(lamp, dusky, rand() * .51) : midnight);
      c.clip(frame);
      bloom(c, 32, 5, 27, 33, lit ? C.paper : sky, lit ? .43 : .24, j * x + 1);
      fill(c, `M0 0H9Q12 20 4 34H0ZM${w} 0h-7q-3 24 4 34h3Z`, wash(C.machine, .53));
      if (lit) {
        line(c, "M15 0V8M4 27H26", dark, 1.5);
        fill(c, "M10 12L13 8H17L20 12ZM30 34Q30 19 33 19L37 17Q44 18 43 34ZM10 27L9 23H14V26L16 23V27Z", dark);
        dot(c, 36, 14, 4, dark);
      }
      line(c, frame, dark, 3.6);
      line(c, `M${w * .51} 0v34M0 7H${w}`, midnight, 1.6);
      c.restore();
    }
  }
  grain(c, pane, .4);
  c.restore();
  line(c, "M613 0V402M699 0V402M0 393H966", C.ink, 17);
  line(c, "M691 0V400M709 0V400M0 383H960", wash(sky, .78), 2);
  fill(c, "M715 205L796 0H831L715 252ZM716 270L843 0H851L716 293Z", wash(C.water, .047));
}

function desk(c: Pen) {
  const rand = brushRandom(193);
  const table = new Path2D("M0 402L960 399V540H0Z");
  fill(c, table, dark);
  c.save(); c.clip(table);
  bloom(c, 405, 449, 491, 87, dusky, .68, 19);
  bloom(c, 310, 453, 333, 63, steel, .43, 24);
  bloom(c, 872, 417, 161, 18, lamp, .26, 8);
  for (let i = 0; i < 210; i++) {
    const x = rand() * W, y = 397 + rand() * 155;
    line(c, `M${x} ${y}l${rand() * 224} ${-1 - rand()}`, wash(i % 2 ? sky : C.ink, rand() * .38), rand() * 1.2);
  }
  grain(c, table, .34); c.restore();
  // The silver foot and keys catch the light from the screen.
  fill(c, "M324 383H447L460 435L515 442L520 449H248L252 443L311 434Z", C.ink);
  fill(c, "M314 432H456L513 443H256Z", sky);
  line(c, "M256 444H516M326 394L317 431", steel, 2.4);
  fill(c, "M102 472L607 470L681 550H36Z", midnight);
  line(c, "M36 550L102 472L607 470L681 550", sky, 3.2);
  for (let j = 0; j < 5; j++) {
    const dx = 32 + 1.6 * j;
    for (let i = 0; i < 15; i++) {
      if (j === 3 && i > 3 && i < 10) continue;
      const x = 119 - 9 * j + i * dx, y = 478 + j * 14;
      const w = j === 3 && i === 3 ? 7 * dx : dx;
      const d = `M${x} ${y}h${w - 4}l${i * .73 - 5} 9h-${w - 3}Z`;
      fill(c, d, mix(sky, dark, rand() * .27 + .34));
      line(c, `M${x} ${y}h${w - 4}`, steel, 1.25);
      if (w === dx) line(c, `M${x + 10} ${y + 4}h${4 + rand() * 6}`, wash(C.water, .52), 1.36);
    }
  }
  const casing = new Path2D();
  casing.roundRect(71, 52, 618, 352, 11);
  fill(c, casing, C.ink);
  line(c, casing, mix(sky, C.ink, .55), 2.2);
  const face = new Path2D("M84 65H676V378H84Z");
  fill(c, face, mix(C.water, C.reporterA, .17));
  c.save(); c.clip(face);
  bloom(c, 318, 179, 325, 209, C.paper, .86, 22);
  bloom(c, 636, 320, 151, 202, C.membrane, .13, 6);
  grain(c, face, .1); c.restore();
  dot(c, 652, 391, 2, lamp);
  line(c, "M81 401H676", wash(sky, .6), 1);
  const handle = "M828 387C899 361 878 444 824 441";
  line(c, handle, C.ink, 17);
  line(c, handle, mix(dusky, C.ink, .47), 13);
  line(c, handle, wash(lamp, .37), 2);
  const cup = new Path2D("M730 368Q782 352 836 368L830 449C828 469 739 470 736 449Z");
  fill(c, cup, mix(dusky, C.ink, .36));
  c.save(); c.clip(cup);
  bloom(c, 746, 432, 47, 87, steel, .76, 72);
  bloom(c, 815, 406, 29, 80, C.ink, .79, 94);
  grain(c, cup, .31);
  line(c, "M731 374Q785 392 836 376M735 443Q783 461 831 443", wash(lamp, .62), 2.3);
  c.restore();
  line(c, cup, dark, 2);
  const tea = new Path2D("M730 368C736 356 831 354 836 368C826 380 737 380 730 368Z");
  fill(c, tea, C.ink);
  line(c, tea, mix(lamp, steel, .4), 2.5);
}

export function room(c: Pen, t: number, late: number) {
  c.drawImage(cached("room", () => plate(W, H, p => {
    horizon(p);
    desk(p);
  })), 0, 0, W, H);
  faded(c, ease(t, late, .68), () => {
    c.fillStyle = wash(midnight, .94);
    c.fillRect(826, 162, 51, 34);
  });
  for (let i = 0; i < 3; i++) {
    const wisps = new Path2D();
    for (let j = 0; j < 80; j++) {
      const a = j / 80, f = t * 1.35 + i * 2;
      wisps.lineTo(765 + i * 11 + (3 + a * 14) * Math.sin(f - 7 * a) + 13 * a, 363 - j + 7 * Math.sin(f + a * 2));
    }
    line(c, wisps, wash(C.water, .11 + .08 * Math.sin(t * 2 + i)), 1.6 + i * .74);
  }
}

// Rolled cuff and upper arm traced from Lisa Ferdinando's public-domain
// DoD photograph, Wikimedia Commons, File:COVID-19 vaccination (2020) B.jpg.
// Crop (1440,1580) 1920 × 2160 at half size. Omit the clinician's hand.
function sleeve(c: Pen) {
  c.translate(-327, -25);
  const teal = mix(C.reporterA, C.ink, .33), fold = mix(C.ink, teal, .37);
  const shirt = new Path2D("M310-12L355 0 381 15Q396-4 407 19L436 18Q465 25 494 40L550 46Q586 69 602 98Q637 112 670 164L500 265Q521 405 560 475L662 665H310Z");
  fill(c, shirt, teal);
  c.save(); c.clip(shirt);
  bloom(c, 526, 92, 189, 133, steel, .69, 92);
  bloom(c, 376, 375, 184, 166, C.ink, .57, 79);
  bloom(c, 501, 265, 52, 193, C.membrane, .33, 76);
  fill(c, "M344-15Q303 133 429 416Q326 139 344-15M351 4C325 132 395 283 423 401Q372 216 351 4M456 110Q506 39 547 46L527 44Q489 54 456 110M473 142Q549 49 614 106Q556 65 473 142M399 242Q534 55 656 136Q517 73 399 242M411 377Q464 441 461 264L474 260L532 493Q468 456 411 377", fold);
  line(c, "M385 234Q368 124 471 32M397 290Q366 130 492 40M481 112Q524 52 579 81M431 215Q504 63 625 114M397 300Q411 409 518 478M349 0Q319 109 386 276", wash(C.water, .34), 3.2);
  line(c, "M536 483Q420 438 391 362Q411 453 548 501M379 215Q389 96 483 35M434 205Q561 37 670 164M471 257Q445 371 522 472M328 480L471 487L557 520", fold, 2);
  c.save(); c.setLineDash([4, 3]);
  line(c, "M438 127Q472 48 520 40M443 130Q479 51 521 44M334 487Q433 497 487 503", wash(C.ink, .79), 1.6);
  c.restore();
  for (let j = 0; j < 12; j++) {
    const u = 419 + 4.2 * j;
    line(c, `M${u} ${208 - j * 6}q38-70 103 -89`, wash(fold, .41), 1.1);
  }
  grain(c, shirt, .39); c.restore();
  line(c, shirt, C.ink, 2);
  const arm = new Path2D("M477 265Q490 212 496 187Q500 171 507 169L519 164L535 145Q620 121 670 164C716 196 721 260 741 304Q775 354 835 428Q917 526 954 662L648 707Q563 574 526 482Q489 383 477 265Z");
  const skin = mix(mix(C.proton, C.energy, .29), C.paper, .66);
  const umber = mix(C.proton, C.ink, .54);
  fill(c, arm, skin);
  c.save(); c.clip(arm);
  bloom(c, 619, 234, 137, 171, C.paper, .48, 78);
  bloom(c, 615, 421, 115, 204, C.paper, .28, 46);
  bloom(c, 654, 477, 164, 164, C.proton, .1, 87);
  bloom(c, 758, 347, 47, 152, umber, .068, 57);
  fill(c, "M515 152Q446 354 660 668L659 714L421 399L449 180Z", wash(umber, .28));
  fill(c, "M501 162L633 123Q543 145 527 167Q497 189 485 234Z", wash(umber, .26));
  const cuts = new Path2D();
  for (let j = 0; j < 57; j++) {
    cuts.moveTo(471 + j * .49, 288 + j * 4.6);
    cuts.quadraticCurveTo(483 + j, 300 + j * 4.8, 500 + j * 1.36, 319 + j * 4.9);
  }
  hatch(c, arm, cuts, wash(umber, .45));
  const rand = brushRandom(901);
  for (let j = 0; j < 390; j++) dot(c, 477 + 346 * rand(), 141 + 409 * rand(), .35 + 1.11 * rand(), wash(umber, .22 * rand()));
  grain(c, arm, .12); c.restore();
  line(c, arm, umber, 1.8);
}

export function volunteer(c: Pen, t: number, approach: number, press: number) {
  const breath = Math.sin(t * 1.54) * 2;
  c.drawImage(cached("sleeve", () => plate(660, 567, sleeve)), 0, breath - 5, 660, 567);
  // The needle disappears behind the point of contact as the plunger moves.
  c.save();
  c.translate(397, 226 + breath);
  c.rotate(-.288);
  c.beginPath(); c.rect(0, -82, 819, 164); c.clip();
  syringe(c, 48 - 87 * approach, 0, .84, press, 0);
  c.restore();
}
