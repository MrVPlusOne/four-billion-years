import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, camera, ease, faded, ground, mix, say, through, wash } from "../kit";
import { night } from "../thumbnail-kit";
import { contact, profileStudy, vigil } from "./devil-art";

const blue = mix(C.machine, C.membrane, .39);
const mist = mix(C.water, C.machine, .25);
const gum = mix(C.ok, night, .8);

// Backlit gum leaves. They hang edge down in long, loose sprays.
function spray(c: Pen, x: number, y: number, angle: number, scale: number, ink: string) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  fill(c, "M0-3Q89-26 210 47Q87-19 0 4Z", ink);
  const rand = brushRandom(716);
  for (let i = 0; i < 34; i++) {
    const u = rand(), a = 178 * u + 33 * u * u, b = -52 * u + 99 * u * u;
    c.save();
    c.translate(a, b);
    c.rotate(-angle + rand() * 1.6 - 1.2);
    const h = .39 + rand() * .77;
    c.scale(h, h);
    line(c, "M0 0Q6 24 0 38", ink, 1.7);
    fill(c, "M3 18C13 39-16 77 2 113Q-24 71 3 18", ink);
    line(c, "M2 23Q-8 60-5 83", wash(mist, .23), .74);
    c.restore();
  }
  c.restore();
}

function sky() {
  return cached("bush", () => plate(960, 540, p => {
    p.drawImage(ground("night"), 0, 0, 960, 540);
    const rand = brushRandom(714);
    bloom(p, 487, 209, 594, 271, blue, .29, 411);
    bloom(p, 729, 227, 465, 178, mist, .42, 413);
    bloom(p, 560, 310, 620, 145, mist, .45, 22);
    bloom(p, 783, 99, 176, 144, mist, .32, 2);
    for (let i = 0; i < 132; i++) dot(p, 960 * rand(), rand() * 189, .2 + rand() ** 4 * 1.3, wash(mist, rand() * .73));
    dot(p, 849, 77, 47, mix(C.paper, C.energy, .06));
    for (let i = 0; i < 8; i++) bloom(p, 579 + rand() * 393, 123 + rand() * 38, 113, 6 + rand() * 12, blue, .12, i + 3);
    const shades = [mix(blue, night, .13), mix(blue, night, .59), gum];
    shades.forEach((ink, i) => {
      const ridge = new Path2D();
      ridge.moveTo(-10, 550);
      for (let x = 0; x <= 970; x += 3) {
        const y = 261 + 73 * i + 43 * Math.cos(.012 * x - 1.1 + i) + 12 * Math.sin(.045 * x + i) - rand() * (4 + 4 * i);
        ridge.lineTo(x, y);
      }
      ridge.lineTo(970, 550);
      fill(p, ridge, ink);
      for (let j = 0; j < 17; j++) bloom(p, rand() * 960, 310 + i * 86 + rand() * 30, 148, 18 + 22 * rand(), mist, .14, j + 4);
    });
    for (const [a, b, k] of [[80, 422, .77], [917, 419, -.67], [261, 404, .43], [726, 424, -.33], [689, 437, .3]]) {
      p.save();
      p.translate(a, b);
      p.scale(k, Math.abs(k));
      fill(p, "M-15 10Q15-139-15-236L-84-341L-8-248L12-367L5-216L27-163L94-254L23-136L16 0Z", gum);
      for (let i = 0; i < 6; i++) spray(p, i < 3 ? -52 : 87, i < 3 ? -300 : -248, i * .81 - 2.6, .62, gum);
      p.restore();
    }
    fill(p, "M0 402Q135 389 245 419T559 460Q775 429 964 379V540H0Z", gum);
    grain(p, new Path2D("M0 0H960V540H0Z"), .29);
  }));
}

function fallenLog() {
  return cached("log", () => plate(550, 204, p => {
    p.translate(-110, -411);
    const wood = new Path2D("M121 620L217 597L244 535L254 521L268 517L280 504L301 500L302 483L333 462L360 445L382 451L394 444L434 450L475 469L512 482L563 548L658 606Z");
    fill(p, wood, night);
    p.save();
    p.clip(wood);
    bloom(p, 301, 462, 251, 79, blue, .42, 42);
    const rand = brushRandom(113);
    for (let i = 0; i < 100; i++) {
      const x = 207 + rand() * 370, y = 431 + rand() * 138;
      if (i % 6 === 0) bloom(p, x, y, 35, 14, gum, .77, i + 2);
      line(p, `M${x} ${y}q-11 -4-34 19`, wash(i % 3 ? night : mist, .52), .3 + rand() * 1.9);
    }
    grain(p, wood, .93);
    p.restore();
    line(p, "M218 589L250 531L275 518L303 499L307 484L350 453L380 451L396 445L434 451L475 471L511 483", mist, 1.3);
    for (let i = 0; i < 100; i++) {
      const x = 279 + rand() * 210, y = 447 + Math.abs(385 - x) * .46 + rand() * 9;
      dot(p, x, y, 1 + rand() * 3.7, wash(i % 4 ? gum : mist, .58));
    }
  }));
}

export function bush(c: Pen, t: number) {
  c.drawImage(sky(), 0, 0, 960, 540);
  const wind = .025 * Math.sin(t * 1.32);
  spray(c, -29, 7, -.24 + wind, 1.3, night);
  spray(c, 999, -19, 2.45 + wind, .75, night);
  const rand = brushRandom(419);
  for (const side of [-1, 1]) for (let i = 0; i < 110; i++) {
    const x = 480 + side * (168 + rand() * 356), h = (67 + rand() * 97) * Math.abs(x - 480) / 455;
    const k = (rand() - .48) * 95 + h * wind;
    fill(c, `M${x} 545q0 ${-.8 * h} ${k} ${-h}q${-k * .87} ${h * .39} ${6 - k} ${h}`, i % 9 ? night : gum);
  }
}

function encounter(c: Pen, t: number, m: Moments) {
  const s = (zh: string, en: string) => m("devil", zh, en);
  const name = s("叫袋獾", "called the Tasmanian devil"), temper = s("脾气很坏", "a terrible temper");
  const meet = s("见了面", "When two"), bite = s("对方脸上咬", "biting each other");
  const year = s("一九九六年", "In nineteen ninety-six"), notice = s("有人发现", "people noticed");
  const swell = s("长出了一大团", "huge tumors"), months = s("过不了几个月", "Within months");
  const hunger = s("吃不下东西", "couldn't eat"), gone = s("饿死了", "they starved");
  const jaws = ease(t, temper, .68), study = ease(t, year, .75);
  bush(c, t);
  faded(c, 1 - jaws, () => {
    const zoom = ease(t, m("devil"), name + 1 - m("devil"));
    camera(c, 480 + 50 * zoom, 270 - 31 * zoom, 1 + .16 * zoom, () => {
      c.translate(8, -109);
      c.scale(1.1, 1.1);
      vigil(c, t);
      c.drawImage(fallenLog(), 110, 411, 550, 204);
    });
    say(c, tr("袋獾", "Tasmanian devil"), 80, 121, { size: 36, weight: 620, align: "left", halo: false, color: C.paper, alpha: ease(t, name, .45) });
  });
  faded(c, jaws * (1 - study), () => {
    const challenge = ease(t, meet, .85);
    const strike = ease(t, bite - .22, .65);
    contact(c, t, challenge, strike, ease(t, bite + .04, .53));
  });
  faded(c, study, () => {
    const low = ease(t, hunger, 1.45);
    const growth = through(t, [swell, 0], [months, .81], [hunger + .4, 1]);
    c.save();
    c.translate(338, 254 + 3 * Math.sin(1.6 * t));
    c.rotate(-.085 + .157 * low);
    const scale = 1.01 + .035 * ease(t, notice, 2.7);
    c.scale(scale, scale);
    c.translate(-382, -257);
    profileStudy(c, growth);
    c.restore();
    say(c, "1996", 157, 334, { size: 54, weight: 690, halo: false, color: C.paper, alpha: 1 - ease(t, months) });
    faded(c, ease(t, gone, 1) * .81, () => c.drawImage(ground("night"), 0, 0, 960, 540));
  });
}

// Natural Earth, 1:10m, public domain. The focus is in the northeast.
// A wash marks the direction of spread, not surveyed boundaries or dates.
const island = new Path2D(`M638 417 627 404 618 419 608 405 613 401 601 393 607 379 615 392 627 392 623 374 592 365 595 384 583 393
  579 387 586 388 587 375 581 377 566 358 575 377 572 393 565 391 565 421 556 423 549 418 550 407 545 414
  541 402 537 404 537 415 549 427 536 432 545 434 532 444 541 450 530 457 532 468 511 470 495 449 496 456
  489 458 462 451 459 458 455 454 443 460 435 435 452 435 456 442 458 435 464 438 464 431 458 424 443 430
  432 413 427 423 432 427 425 427 414 400 408 400 410 394 388 376 380 349 368 335 360 281 384 305 388 323
  397 300 389 300 376 274 371 276 368 285 364 281 368 271 362 251 333 216 317 178 320 171 302 123 312 106
  314 76 318 87 340 89 353 99 366 96 368 86 374 102 393 103 398 111 414 115 422 127 462 144 495 141
  498 147 513 132 520 144 533 145 523 138 523 128 541 120 556 124 573 115 583 124 604 100 621 109 630 104
  635 89 646 92 671 121 665 129 670 160 664 169 673 161 666 182 670 203 664 229 674 282 670 292 664 287
  670 271 654 263 662 256 656 248 658 255 651 263 660 267 648 268 635 300 641 297 639 323 627 327 634 350
  623 371 630 372 631 366 639 375 633 397Z`);
const coast = new Path2D(island);
coast.addPath(new Path2D(`M573 432 571 453 563 451 561 442 558 452 548 441 556 448 557 434 562 438 570 422Z
  M579 404 583 419 575 421 576 415 568 407 575 397Z
  M652 335 656 341 640 351 641 336 646 331Z
  M332 53 325 47 330 41 338 45Z
  M681 40 686 49 679 56 672 57 668 48 653 50 638 46 646 37 658 39 672 31Z
  M640 11 627 -5 627 -23 614 -25 634 -47 653 -21 668 -14 661 8 668 4 671 20 660 18 651 27 643 23Z
  M253 -23 254 -5 233 8 226 -18 229 -30 229 -49 241 -66 254 -52Z`));

// Both maps use the same outbreak front, in the island's local coordinates.
export function outbreak(c: Pen, k: number) {
  const r = 16 + 384 * k;
  c.save();
  c.translate(621, 136);
  c.scale(r, r * .97);
  // The advance down the east coast precedes the spread into the west.
  c.transform(1, -.14, -.28, 1, 0, 0);
  const stain = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  stain.addColorStop(0, wash(C.selfish, .92));
  stain.addColorStop(.72, wash(C.selfish, .8));
  stain.addColorStop(1, wash(C.selfish, 0));
  c.fillStyle = stain;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}

export function tasmania(c: Pen, spread: number) {
  c.drawImage(cached("tasmania", () => plate(960, 540, p => {
    p.drawImage(ground("water"), 0, 0, 960, 540);
    for (const w of [100, 56, 27, 14]) line(p, coast, wash(C.membrane, .08), w);
    line(p, coast, C.paper, 7);
    fill(p, coast, mix(C.paper, C.ok, .44));
    p.save();
    p.clip(coast);
    const rand = brushRandom(425);
    for (let i = 0; i < 149; i++) {
      const x = rand() * 404 + 270, y = rand() * 440 + 43;
      const ink = i % 4 === 0 ? C.energy : i % 2 ? gum : C.water;
      bloom(p, x, y, 17 + rand() * 45, 10 + rand() * 17, ink, .16, i + 12);
      line(p, `M${x} ${y}l-17 -4 -10 6 -23 -3`, wash(gum, .2), .75);
    }
    grain(p, coast, .86);
    p.restore();
    line(p, coast, gum, 1.7);
  })), 0, 0, 960, 540);
  c.save();
  c.clip(island);
  outbreak(c, spread);
  c.restore();
  dot(c, 621, 136, 10, C.paper);
  dot(c, 621, 136, 7, C.selfish);
  line(c, "M627 129L706 93H746", C.inkSoft);
  say(c, String(1996 + Math.round(spread * 19)), 759, 92, { align: "left", size: 46, weight: 700, color: C.selfish });
  say(c, tr("塔斯马尼亚岛", "Tasmania"), 176, 339, { size: 30, weight: 620 });
}

export function opening(c: Pen, t: number, m: Moments) {
  const map = m("devil", "这种病", "The disease spread");
  const from = m("devil", "从岛的一头", "from one end");
  const show = ease(t, map, .76);
  if (show < 1) encounter(c, t, m);
  faded(c, show, () => tasmania(c, ease(t, from, Math.max(2.42, m("whatspreads") - from - .96))));
}
