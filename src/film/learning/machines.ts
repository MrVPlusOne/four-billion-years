// The two memories appear in the same patch of light. Stay with the second
// one as the foreground washes away and the whole shore comes into view.
import { tr } from "../../i18n";
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, ease, faded, ground, lerp, mix, through, wash } from "../kit";
import { titleCard } from "../replicators/origin";
import { virus } from "./binding";
import { paint as brokenKeys } from "./clay";
import { gland } from "./exam-organs";
import { coast, family } from "./machines-shore";

const indigo = mix(C.ink, C.membrane, .36), bronze = mix(C.energy, C.proton, .47);
const mint = mix(C.ok, C.reporterA, .38), jade = mix(mint, C.paper, .66);
const wheat = mix(C.energy, C.paper, .66), honey = mix(C.energy, C.paper, .39);

export function paint(c: Pen, t: number, m: Moments) {
  const start = m("twomachines"), age = t - start;
  const first = m("twomachines", "一台，记得", "One remembers");
  const ill = m("twomachines", "记得你得过的病", "remembers the illnesses");
  const second = m("twomachines", "另一台", "The other");
  const mother = m("twomachines", "你妈妈的脸", "your mother's face");
  const born = m("twomachines", "生下来", "when you were born");
  const question = m("twomachines", "它们是怎么", "So how did");
  const title = m("title"), end = m("repertoire");
  const turn = ease(t, start + .58, first - start), recall = ease(t, mother, .92);
  const enter = ease(t, m.end("twomachines"), 2.45);
  const push = ease(t, title + .15, end - title + .8);
  const light = .57 + .23 * ease(t, born, 2.2) + .20 * enter;

  // Wash the sky and both silhouettes in together. Applying opacity to
  // the two arms separately would leave a dark patch over the elbow.
  if (recall > 0) {
    if (light < 1) c.drawImage(dawn(), 0, 0, W, H);
    faded(c, light, () => coast(c, age, enter, push));
    family(c, age, enter, push, ease(t, mother + .44, Math.min(born - mother, 2.6)));
  }
  const dissolve = ease(t, start, 1.24);
  if (dissolve < 1) brokenKeys(c, t, m);
  faded(c, dissolve * (1 - recall), () => c.drawImage(dawn(), 0, 0, W, H));
  const illness = ease(t, ill, .42) * (1 - ease(t, Math.max(second, ill + 1.92), .42));
  faded(c, illness, () => {
    c.translate(681, 233);
    c.rotate(.04 * Math.sin(t - ill));
    c.drawImage(cached("illness", () => plate(340, 340, p => virus(p, 170, 170, 216))), -170, -170, 340, 340);
  });

  // Keep the shoulder and neck still while each network comes into focus.
  const away = ease(t, title - .52, 1.03);
  faded(c, 1 - away, () => {
    const x = lerp(466, 271, turn) - 26 * enter, k = lerp(.88, .78, turn);
    c.translate(x, 36 - 1.6 * Math.sin(age * 1.48));
    c.scale(k, k);
    c.translate(-391, -110);
    faded(c, dissolve, () => c.drawImage(figure(), 78, 76, 610, 770));
    const together = ease(t, question, 1);
    const nodes = through(t, [first, 0], [first + .44, 1], [second, 1],
      [second + .81, .17], [question, .17], [question + 1, 1]);
    faded(c, nodes, () => lymph(c, t - first));
    const signal = t - second - .16;
    faded(c, ease(signal, 0), () => nerves(c, signal, together));
  });
  titleCard(c, t, title, end,
    tr("四十亿年 · 第 11 集", "Four Billion Years · Episode 11"), tr("两台学习机", "Two Learning Machines"));
}

const dawn = () => cached("still air", () => plate(W, H, c => {
  c.drawImage(ground(), 0, 0, W, H);
  const rand = brushRandom(5361);
  for (let i = 0; i < 68; i++) {
    const x = rand() * W, y = rand() * H;
    const shade = y < 134 || y > 445 ? C.machine : x < 320 ? C.membrane : bronze;
    bloom(c, x, y, 160 + 180 * rand(), 56 + 73 * rand(), shade, .036 + .042 * rand(), i + 69);
  }
  for (let i = 0; i < 5; i++)
    bloom(c, 665, 228, 283 - 18 * i, 201 - 15 * i, C.paper, .22, i + 31);
  grain(c, new Path2D("M0 0H960V540H0Z"), .16);
}));

// The traveller from dimensions/steady. Back and shadows from PxHere 223
// (CC0), cropped at (1465,968) and enlarged 2x. The spine follows the
// slight tilt of the head, then passes between the shoulder blades.
const outline = new Path2D(`M315 233Q310 171 324 159Q352 121 367 136
  Q384 109 418 114C467 117 500 166 488 212L475 264
  Q500 251 486 289Q474 323 458 312C438 344 426 375 458 404
  C497 416 571 437 596 467Q610 481 612 515
  Q629 568 640 657Q641 674 628 709L627 747L641 776L638 821L619 830L594 927
  H198L142 832L116 825L115 782L128 740Q125 589 155 489
  C169 438 227 443 263 418Q306 389 329 364Q335 345 322 298
  Q304 298 298 260Q296 239 315 233Z
  M211 740L226 868L236 867Q243 815 211 740Z M530 788L542 864L545 817Z`);

const figure = () => cached("traveller", () => plate(610, 770, c => {
  c.translate(-78, -76);
  c.save();
  c.clip(outline);
  fill(c, outline, mix(C.ink, indigo, .6));
  bloom(c, 514, 547, 204, 246, C.membrane, .56, 26);
  bloom(c, 222, 732, 174, 284, C.ink, .68, 17);
  bloom(c, 162, 493, 106, 198, C.machine, .34, 73);
  bloom(c, 562, 432, 161, 78, bronze, .23, 35);
  fill(c, "M148 521Q163 451 267 430Q332 379 414 388Q488 395 601 465L636 621Q570 527 517 496Q449 463 330 451Q201 450 148 521", wash(C.water, .09));
  line(c, "M212 743Q197 592 231 477M533 779Q590 547 537 477", wash(C.ink, .57), 2.4);
  fill(c, "M210 737Q188 799 156 805Q207 788 211 765L246 816L250 803L309 693L228 776L207 603Q195 675 210 737 M478 628L511 937L519 824L530 790L567 847L624 830Q532 828 541 713L521 769Z", wash(C.ink, .49));
  const neck = "M279 215L505 244L483 410Q355 377 306 390L285 360Z";
  fill(c, neck, mix(C.ink, bronze, .32));
  fill(c, "M316 229L393 292L469 271Q409 318 415 395L309 382Z", wash(C.ink, .65));
  fill(c, "M464 266Q450 293 462 306Q463 290 473 283L465 293L469 282L483 271Q479 259 464 266M317 241Q294 251 318 289Q307 250 324 258Z", wash(C.ink, .66));
  line(c, "M306 242Q293 267 314 289M487 268Q485 293 467 309M442 361Q442 398 465 405", wash(wheat, .55), 3);
  fill(c, "M333 360Q405 357 439 379L461 405Q363 393 293 400Z", indigo);
  line(c, "M297 399Q363 391 458 405M327 367Q388 360 438 381", C.ink, 2);
  line(c, "M333 360Q401 360 439 379", wash(C.water, .31), 2);
  fill(c, "M287 87H513L499 246L474 268L465 257Q456 291 424 310L430 304L409 321L412 316Q387 330 352 314L357 319Q334 309 325 279L316 238L296 233Z", C.ink);
  bloom(c, 466, 146, 74, 83, bronze, .21, 73);
  bloom(c, 333, 196, 57, 84, C.machine, .34, 14);
  line(c, outline, wash(wheat, .32), 6);
  grain(c, outline, .23);
  c.restore();
  line(c, outline, C.ink, 2);
  const rng = brushRandom(862);
  for (let i = 0; i < 71; i++) {
    const u = rng(), v = rng();
    const lock = i % 3
      ? `M${364 + u * 44} ${137 + v * 11}Q${414 + 40 * u} ${64 + 115 * v} ${437 + u * 49} ${122 + 44 * u + v * 81}`
      : `M${360 + v * 20} ${138 + v * 60}Q${327 - u * 32} ${119 + v * 61} ${318 + v * 33} ${166 + u * 62}`;
    line(c, lock, wash(i % 5 ? C.ink : wheat, .12 + .19 * rng()), .8 + .8 * rng());
  }
  for (let i = 0; i < 45; i++) {
    const x = 335 + 118 * rng(), y = 321 - .009 * (x - 384) ** 2;
    line(c, `M${x} ${y - 32}q3 15 -8 ${30 + rng() * 10}`, wash(C.ink, .43), 1.1 + rng());
  }
  c.clip(outline);
  for (let j = 0; j < 11; j++) {
    line(c, `M${176 + 4 * j} 454q-35 67 -36 ${142 - j * 7}`, wash(C.ink, .48), 1);
    line(c, `M${526 + 5 * j} 435q67 29 79 ${112 + j * 7}`, wash(wheat, .19), 1);
  }
}));

// Neck, axilla and arm on each side, with the thoracic duct crossing
// towards the person's left. The lymphatic trunks stop at the neck.
const groups = [
  [337, 290, 10, .53], [351, 307, 12, -.55], [343, 327, 8, .54],
  [354, 343, 12, -.24], [358, 369, 9, -.69], [334, 383, 10, .88],
  [309, 400, 13, 1.06], [282, 413, 9, 1.14],
  [228, 508, 12, .51], [243, 521, 14, -.42], [218, 533, 9, .21],
  [235, 547, 13, -.76], [251, 560, 9, .32], [225, 568, 9, .11],
];
const vessels = `M166 778C164 692 195 591 228 541S220 448 286 413Q341 394 356 390
  M221 542C257 512 238 457 282 436T351 390
  M322 233Q326 277 343 301T340 337Q338 356 356 389
  M361 238Q366 277 351 313C339 346 369 353 356 389
  M327 275C351 303 330 361 315 380Q276 419 271 445
  M191 781Q168 721 205 623T240 537Q233 490 197 467
  M143 692C146 638 171 602 183 551Q196 518 231 508
  M213 659Q201 595 236 548Q269 505 334 492
  M269 709Q268 664 241 604T217 526
  M358 675Q263 597 251 560Q286 548 344 594
  M324 763C301 689 299 628 250 563`;
const branches = `M322 233Q335 219 341 192M322 233Q331 222 328 207
  M361 238Q350 213 370 182M361 238Q381 211 377 196
  M197 467Q182 472 178 486M197 467Q203 458 217 454
  M143 692Q148 712 138 734M143 692Q137 706 138 718
  M334 492Q343 477 354 473M334 492Q353 489 361 496
  M228 508Q221 487 231 464M183 551Q163 551 159 591
  M213 659Q194 707 208 735M213 659Q201 680 220 701
  M269 709Q278 720 269 756M269 709Q288 725 288 741
  M358 675Q369 686 364 716M358 675Q359 696 344 705
  M344 594Q356 595 362 611M344 594Q352 590 363 592
  M251 560Q294 515 318 530Q330 533 337 523
  M234 547Q254 582 248 613M228 508Q198 524 192 543`;
const duct = "M398 814C369 714 400 641 405 561C408 498 344 470 356 389";

function sides(c: Pen, paint: (side: number) => void) {
  for (const s of [1, -1]) {
    c.save();
    c.translate(385, 0);
    c.scale(s, 1);
    c.translate(-385, s > 0 ? 0 : 8);
    paint(s);
    c.restore();
  }
}

function lymph(c: Pen, age: number) {
  const paths = cached("lymph", () => plate(598, 713, p => {
    p.translate(-90, -104);
    p.clip(outline);
    sides(p, () => {
      bloom(p, 234, 538, 65, 70, mint, .53, 71);
      bloom(p, 341, 351, 41, 83, mint, .64, 37);
      line(p, vessels, wash(C.ink, .64), 6.1);
      line(p, vessels, mint, 4.95);
      line(p, vessels, jade, 2.45);
      line(p, branches, wash(jade, .84), 1.4);
    });
    // A see-through view of the two lobes and the red marrow in
    // the upper ends of the humeri, on either side of the axillary nodes.
    p.drawImage(gland(), 351, 420, 77, 96);
    sides(p, () => {
      const bone = "M173 511Q146 493 165 472Q181 453 202 472Q221 486 197 514L181 606L156 601Z";
      fill(p, bone, wheat);
      line(p, bone, C.inkSoft, 1.8);
      const marrow = "M178 507Q157 490 173 478Q194 464 199 488L188 510L175 575L165 572Z";
      fill(p, marrow, mix(C.selfish, C.proton, .36));
      line(p, "M175 493Q171 484 182 481M182 509L172 556", wheat, 2);
    });
    line(p, duct, mint, 7.3);
    line(p, duct, jade, 3.9);
    line(p, "M405 561Q385 542 358 556M405 561Q420 546 435 548M394 640Q373 612 366 631M394 640Q419 618 438 622", jade, 2.3);
  }));
  c.drawImage(paths, 90, 104, 598, 713);
  const node = cached("node", () => plate(32, 42, p => {
    const bean = new Path2D("M14 4C3 6 1 26 10 35C16 42 29 37 26 30Q22 19 27 13C30 5 22 1 14 4Z");
    fill(p, bean, jade);
    p.save(); p.clip(bean);
    bloom(p, 21, 23, 11, 19, C.ok, .57, 64);
    line(p, "M8 26Q3 9 17 6", C.paper, 2.2);
    grain(p, bean, .29);
    p.restore();
    line(p, bean, C.ink, 2.75);
    line(p, bean, jade, 1.3);
  }));
  sides(c, s => {
    for (const [x, y, r, angle] of groups) {
      const lit = ease(age, (568 - y) / 980, .32);
      faded(c, lit, () => {
        c.translate(x + s * Math.sin(y) * 2, y);
        c.rotate(angle);
        c.drawImage(node, -1.27 * r, -1.57 * r, 2.54 * r, 3.14 * r);
        const bright = .5 + .5 * Math.cos(age * 2.5 + y * .032);
        line(c, `M0 ${-.87 * r}q${-.6 * r} 2 ${-.56 * r} ${1.12 * r}`, wash(C.paper, bright * .9), 2.5);
      });
    }
  });
}

// Posterior view. The two low, striated lobes belong to the cerebellum.
const brain = () => cached("hindbrain", () => plate(174, 166, c => {
  c.translate(87, 76);
  const crease = mix(C.ink, C.proton, .41);
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    const lobe = new Path2D("M0 34Q35 17 56 26C67 40 50 66 27 67Q16 72 4 60L-3 60Z");
    fill(c, lobe, honey);
    line(c, lobe, crease);
    for (let i = 0; i < 9; i++)
      line(c, `M5 ${39 + i * 2.5}q25 ${18 - i * .45} ${51 - i * 1.8} -8`, wash(crease, .78), 1.3);
    const side = new Path2D(`M0 -50Q6 -67 22 -63Q43 -63 48 -52Q61 -51 63 -38
      Q74 -34 72 -22Q81 -15 76 -5Q81 6 73 11Q74 22 65 26Q65 36 52 37
      Q43 48 30 43Q15 49 3 38Q-3 32 1 21L0 2L2 -12Q-2 -28 0 -50Z`);
    fill(c, side, wheat);
    c.save();
    c.clip(side);
    bloom(c, 16, 29, 55, 37, C.proton, .41, 8);
    bloom(c, 65, 14, 51, 64, C.energy, .48, 53);
    bloom(c, 26, -32, 28, 39, C.paper, .52, 35);
    const folds = new Path2D(s < 0 ? `M19 -66Q27 -58 17 -45Q7 -35 14 -24M42 -59Q53 -38 34 -37
      M29 -51Q26 -42 32 -36T26 -17Q14 -3 2 -10M55 -44Q68 -37 57 -27T49 -11
      M74 -21Q67 -17 66 -6Q66 4 54 5M4 11Q22 12 33 -8Q37 -16 44 -16
      M12 40Q4 25 21 22T43 8Q41 -4 54 -3M72 12Q63 23 50 13M34 44Q22 36 32 29T54 32`
      : `M17 -68Q27 -50 14 -46T6 -27M48 -53Q36 -58 32 -43Q32 -35 41 -37T57 -30Q60 -21 47 -19
      M65 -40Q60 -29 70 -24M17 -8Q9 -18 21 -27Q27 -30 27 -38
      M0 1Q14 5 25 -5T41 -26M75 -9Q61 -15 56 -5T32 1M13 40Q4 30 16 20T30 10Q44 16 52 -1
      M69 20Q49 14 51 38M63 2Q57 10 69 11M34 44Q24 33 35 26T43 16`);
    line(c, folds, wash(crease, .26), 4.2);
    line(c, folds, crease, 1.55);
    grain(c, side, .27);
    c.restore();
    line(c, side, crease, 2.1);
    c.restore();
  }
  fill(c, "M-5 42Q-4 53 -6 69L-1 69Q1 55 5 43Z", wheat);
}));

const cord = "M394 249C382 340 385 401 385 476S384 656 385 821";
const plexus = "M385 363C352 398 311 422 252 451C188 481 164 592 178 658Q185 698 152 783";
const fibres = `M385 320C357 311 357 276 346 263M385 327Q377 354 344 379M385 378Q364 415 315 439Q259 463 218 503
  M385 406C346 432 342 439 296 446S227 448 198 467
  M252 451Q224 470 213 526T203 616L169 768
  M252 451Q192 464 180 525T144 594M178 658Q156 668 147 716
  M213 526Q228 574 204 581M385 426Q356 437 308 475T206 523
  M296 446Q266 431 249 439M203 616Q182 647 195 682T195 750
  M178 658Q172 705 144 721M180 525Q166 553 170 581`;

function nerves(c: Pen, age: number, together: number) {
  c.save();
  c.clip(outline);
  const spread = ease(age, .18, 1.02);
  drawn(c, cord, 589, spread, bronze, 12);
  drawn(c, cord, 589, spread, wheat, 6.5);
  // The drawing pen reaches the roots of the brachial plexus about a
  // fifth of the way down the cord, and the lowest ribs near its end.
  const reach = ease(age, .57, 1.03);
  const detail = ease(age, 1.02, .58) * (1 - .76 * together);
  sides(c, s => {
    drawn(c, plexus, 540, reach, bronze, 7.5);
    drawn(c, plexus, 540, reach, wheat, 3.7);
    faded(c, detail, () => {
      line(c, fibres, honey, 2.2);
      // Paired thoracic nerves leave the cord in order and ramify
      // towards the sides. Let the outer twigs die away to a hairline.
      for (let j = 0; j < 12; j++) {
        const y = 451 + j * 23, theta = j * 2.2 + s;
        const x = 283 - 28 * Math.sin(j * .33) + 13 * Math.cos(theta);
        const v = y + 11 + 5 * j, tip = v + 9 * Math.sin(theta);
        const branch = `M385 ${y}q-20 1 -29 10Q326 ${v + 9} ${x} ${tip}`;
        line(c, branch, honey, 2.1);
        line(c, `M${x} ${tip}q-7 14 -29 17m29 -17q-18 -1 -32 -13`, wheat, 1.18);
        // Take a twig from halfway round the quadratic, on its exact curve.
        const midX = (356 + 2 * 326 + x) / 4, midY = (y + 10 + 2 * (v + 9) + tip) / 4;
        line(c, `M${midX} ${midY}q-11 1 -23 -9M356 ${y + 10}q-13 9 -15 21`, wash(wheat, .68), 1.3);
      }
    });
  });
  c.translate(400, 212);
  c.rotate(.11);
  c.drawImage(brain(), -87, -76, 174, 166);
  const wave = (age * .52) % 1;
  faded(c, clamp(5 * wave) * (1 - ease(wave, .54, .46)), () => {
    c.globalCompositeOperation = "screen";
    bloom(c, 29 - 68 * wave, 22 - 61 * wave, 28, 19, honey, .5, 9);
  });
  c.restore();
}
