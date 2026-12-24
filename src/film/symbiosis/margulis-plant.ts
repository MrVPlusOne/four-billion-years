// The crooked taproot and clusters on the finer side branches follow
// Isarnan's public-domain photograph, Glycine max root nodules (2014).
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { edge, oval, pale } from "../cells-art";
import { C, W, cached, clamp, ease, mix, wash } from "../kit";

const earth = mix(C.proton, C.ink, .7), husk = mix(C.energy, C.dead, .61);
const grass = mix(C.ok, C.energy, .33), pine = mix(C.ok, C.ink, .54);
const blush = mix(C.selfish, C.paper, .54), rose = mix(C.selfish, earth, .39);

function leaf(c: Pen, x: number, y: number, angle: number, length: number, side: number, seed: number) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(length / 190, length / 190 * side);
  const blade = new Path2D("M0 0C8-52 64-71 110-46Q129-39 142-27C153-19 164-6 190-4C159 6 162 12 132 29Q109 46 77 49C39 56 5 33 0 0Z");
  fill(c, blade, mix(grass, C.paper, .23));
  c.save();
  c.clip(blade);
  bloom(c, 26, 24, 95, 58, pine, .78, seed);
  bloom(c, 117, 33, 90, 46, C.ok, .76, seed + 4);
  bloom(c, 74, -30, 60, 20, C.energy, .4, seed + 6);
  bloom(c, 43, -21, 43, 74, C.ok, .47, seed + 42);
  const mid = (u: number) => -4 * u - 7 * Math.sin(u * Math.PI);
  const forks = new Path2D(), cuts = new Path2D();
  const rand = brushRandom(seed);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const u = .007 + .116 * i, x = u * 190, y = mid(u);
      const dy = (s === 1 ? 64 : -50) * Math.sin((.25 + u * .81) * Math.PI);
      const dx = 66 - u * 37;
      forks.moveTo(x, y);
      forks.bezierCurveTo(x + dx * .4, y + dy * .14, x + dx * .48, y + dy, x + dx, y + dy);
      for (let j = 1; j <= 8; j++) {
        const v = j / 9, a = x + v * dx * .87, b = y + dy * v * v * (2.81 - 1.8 * v);
        cuts.moveTo(a, b);
        cuts.quadraticCurveTo(a + 7, b + rand() * 6 * s, a + 14 + 6 * rand(), b + rand() * 20 * s);
      }
    }
  }
  line(c, cuts, wash(pine, .34), .67);
  line(c, forks, wash(pine, .51), 2.9);
  line(c, forks, wash(C.paper, .56), 1.25);
  const rib = "M-4 0Q79-16 190-4";
  line(c, rib, pine, 3.5);
  line(c, rib, pale(husk, .68), 2);
  grain(c, blade, .8);
  c.restore();
  line(c, blade, pine, 1.48);
  c.restore();
}

function pods(c: Pen, x: number, y: number, angle: number, size: number) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size, size);
  const pod = new Path2D("M0 0Q-2 7 6 17C23 34 13 44 19 62C30 76 22 86 26 96Q39 115 20 145L13 159L11 145Q-7 132-4 106L-10 78L-13 47C-19 24-2 21 0 0Z");
  fill(c, pod, grass);
  c.save();
  c.clip(pod);
  bloom(c, 4, 126, 23, 54, pine, .76, 48);
  bloom(c, 12, 57, 22, 75, C.energy, .33, 24);
  for (let i = 0; i < 3; i++) {
    const x = 1 + i * 5, y = 39 + i * 38;
    bloom(c, x, y, 13, 17, mix(C.energy, C.paper, .58), .48, 91 + i);
    line(c, `M${x - 10} ${y - 6}q-5 19 7 22`, wash(pine, .51), 1.5);
  }
  grain(c, pod, .95);
  c.restore();
  line(c, pod, pine, 1.83);
  line(c, "M1 15C-20 42 3 82 1 112Q2 137 15 143", wash(C.paper, .62), 1.34);
  c.clip(pod);
  const rand = brushRandom(913);
  for (let i = 0; i < 84; i++) {
    const x = rand() * 54 - 19, y = rand() * 135 + 11;
    line(c, `M${x} ${y}l-2 -4`, wash(earth, .28), .61);
  }
  c.restore();
}

function shoot(c: Pen) {
  leaf(c, 5, -229, -.69, 93, .72, 33);
  leaf(c, 7, -231, -1.36, 143, .9, 93);
  leaf(c, 0, -229, -2.55, 159, .75, 163);
  const stalks = [
    ["M0 12C8-99-34-111 9-229", 14],
    ["M-4-89Q-52-144-155-161", 6],
    ["M-11-146Q49-182 127-208", 5],
    ["M-12-133Q70-173 148-104", 5],
  ] as const;
  for (const [path, w] of stalks) {
    line(c, path, pine, w + 2);
    line(c, path, grass, w);
    line(c, path, wash(husk, .86), w * .44);
  }
  leaf(c, 127, -208, -1.72, 132, .91, 114);
  leaf(c, 127, -208, -.4, 184, 1.15, 62);
  leaf(c, 127, -208, .6, 129, .95, 72);
  leaf(c, -155, -161, -1.26, 129, 1.1, 67);
  leaf(c, -155, -161, -3.24, 187, 1.14, 39);
  leaf(c, -155, -161, 1.31, 148, 1.16, 15);
  for (const [dx, a, scale] of [[-19, .29, .72], [-8, -.53, .72], [0, -.09, .81]]) {
    pods(c, 148 + dx, -108 + .61 * dx, a, scale);
  }
  leaf(c, -10, -119, -2.49, 142, .87, 76);
}

function nodule(c: Pen, x: number, y: number, r: number, seed: number) {
  c.save();
  c.translate(x, y);
  c.rotate(.51 * Math.sin(seed * 21));
  c.scale(r / 28, r / 28 * (.86 + .15 * Math.sin(seed)));
  const shape = new Path2D("M-28-3C-23-21-18-24-4-28Q13-31 24-16C34 0 23 26 6 28Q-8 32-18 23Q-31 17-28-3Z");
  fill(c, shape, pale(blush, .74));
  c.save();
  c.clip(shape);
  bloom(c, 8, 11, 30, 26, blush, .86, seed);
  bloom(c, 17, 24, 21, 18, rose, .61, seed + 2);
  bloom(c, -17, -8, 17, 16, C.paper, .87, seed + 7);
  grain(c, shape, .96);
  for (let i = 0; i < 6; i++) line(c, `M${22 + i * 2} 0q-6 24 -28 ${20 + i * 2}`, wash(earth, .45), 1.1);
  c.restore();
  line(c, shape, edge(rose), 3);
  c.restore();
}

// A few crowded fibres run beside the main root, but break free of it
// below the crown. The shoulder disappears into the base of the stem.
const tap = new Path2D("M478 380Q491 355 514 371C503 402 532 452 522 513Q511 572 588 606C659 637 682 675 653 742Q617 837 630 888L632 932Q664 1010 671 1077Q667 1116 685 1187Q714 1294 720 1424T758 1623L786 1732L850 1895Q748 1730 741 1624L688 1396Q678 1284 646 1160L642 1080C608 936 572 921 597 769C622 683 621 684 547 628Q470 601 463 519Q469 466 477 380Z");
const roots: [string, number][] = [
  ["M508 494C639 490 660 495 783 509Q897 532 974 653L1046 772Q953 862 1008 1108T985 1390Q952 1453 1001 1509", 8],
  ["M479 422Q412 508 346 534Q240 684 331 777C332 863 401 989 507 1065Q605 1126 667 1158", 6],
  ["M500 551Q353 547 358 702Q378 781 330 817Q442 828 566 875", 7],
  ["M528 577C483 623 539 660 462 755Q417 825 348 850Q419 970 472 1010L554 1105", 9],
  ["M619 699Q715 741 776 748Q844 746 913 841C922 872 834 869 822 952C797 1020 701 1032 661 1105", 11],
  ["M645 731Q706 880 850 882Q984 878 990 1119", 5],
  ["M609 772C467 748 421 913 521 1061S589 1173 672 1184", 4],
  ["M622 679Q473 793 442 929Q436 1006 525 1116", 4],
  ["M607 793Q680 781 704 813Q707 875 751 910T719 979L672 1056", 5],
  ["M624 717Q572 754 547 835L502 909Q451 974 502 1084", 5],
  ["M1031 760Q906 791 918 906T1002 1084", 4],
  ["M704 1244Q621 1255 594 1383Q575 1441 604 1529L665 1592", 7],
  ["M678 1122Q825 1123 925 1198T1003 1259", 4],
  ["M527 545L551 466M637 495Q711 488 712 542M423 570Q407 651 444 647L505 605M623 649L643 620M298 711Q276 735 294 784M343 791Q377 839 376 864M452 927L485 913M625 771L573 815M620 939L597 985M723 756L688 738M745 921L742 934M929 929L944 953M698 1382L795 1462M994 830L948 664", 4],
];
const knots = [
  [346,534,26],[447,554,26],[491,564,26],[565,518,31],[619,493,17],[712,542,30],[553,467,37],[495,518,16],
  [444,647,21],[481,645,18],[499,690,21],[521,710,33],[488,613,22],[642,620,35],[678,739,24],
  [284,727,29],[339,723,28],[379,749,29],[332,778,24],[292,782,22],[349,847,30],[379,864,19],
  [486,912,25],[543,838,23],[572,816,31],[618,914,24],[597,985,20],[456,988,25],
  [702,811,30],[742,934,21],[721,977,28],[653,1102,27],[752,1409,23],[798,1461,24],
  [958,639,25],[944,665,22],[985,676,30],[1015,742,18],[1053,776,26],[944,953,19],[1026,1127,24],[1007,1260,22],
  [856,879,28],[896,885,21],[910,843,37],
];

function radicle(c: Pen) {
  const rand = brushRandom(516);
  c.scale(.35, .35);
  c.translate(-500, -415);
  for (const [x, y] of knots) {
    let angle = (rand() - .5) * 2.65;
    const path = new Path2D();
    path.moveTo(x, y);
    let a = x, b = y;
    for (let j = 1; j < 14 + y % 36; j++) {
      angle = angle * .91 + (rand() - .5) * .81;
      a += Math.sin(angle) * 11;
      b += Math.cos(angle) * 8;
      path.lineTo(a + rand() * 5, b + rand() * 4);
      if (rand() > .83) {
        path.quadraticCurveTo(a + 25 * Math.cos(j), b + 21, a + 29 * Math.sin(j), b + 32);
        path.moveTo(a, b);
      }
    }
    line(c, path, wash(earth, .64), 1.5 + rand() * 1.8);
  }
  fill(c, tap, mix(husk, earth, .32));
  c.save();
  c.clip(tap);
  bloom(c, 498, 373, 52, 116, grass, .83, 33);
  bloom(c, 674, 917, 63, 273, earth, .62, 57);
  bloom(c, 545, 620, 121, 96, C.paper, .26, 39);
  for (let j = 0; j < 11; j++) {
    c.save();
    c.translate(51 * rand() - 31, -15 * rand());
    const path = "M494 363Q493 435 490 534C500 629 679 626 638 722Q586 895 642 995L681 1178Q710 1330 773 1684";
    c.setLineDash([126 * rand() + 42, rand() * 36]);
    line(c, path, wash(j % 3 ? earth : C.paper, .49), 1.5 + rand() * 3.1);
    c.restore();
  }
  grain(c, tap, .83);
  c.restore();
  line(c, tap, earth, 3.7);
  for (const [d, w] of roots) {
    line(c, d, earth, w + 1.6);
    line(c, d, mix(husk, earth, .49), w * .8);
    c.save();
    c.setLineDash([26, 14, 9, 40, 57, 13]);
    line(c, d, wash(C.paper, .37), w * .42);
    c.restore();
  }
  for (const [x, y] of [[985,1390],[665,1592],[561,891],[525,1116],[1002,1084],[554,1105]]) {
    const path = new Path2D();
    path.moveTo(x, y);
    for (let j = 1; j <= 25; j++) path.lineTo(x + j * 2.6 + Math.sin(j * .44) * 13 + rand() * 9, y + j * 6);
    line(c, path, earth, 2.5);
  }
  for (const [i, [x, y, r]] of knots.entries()) {
    nodule(c, x, y, r, i + 17);
    for (let j = 0; j < 22; j++) {
      dot(c, x + rand() * 61 - 36, y + r + rand() * 42 - 17, rand() ** 3 * 7, wash(earth, .82));
    }
  }
}

function bed(c: Pen) {
  const rand = brushRandom(58);
  const shape = new Path2D();
  shape.moveTo(0, 288);
  for (let x = 0; x < 967; x += 4) shape.lineTo(x, 54 + Math.sin(x * .038) * 8 - 13 * rand() + 23 * Math.sin(x * .009));
  shape.lineTo(966, 288);
  shape.closePath();
  fill(c, shape, earth);
  for (let i = 0; i < 128; i++) {
    const x = rand() * W, y = 57 + Math.sin(x * .038) * 8 - 13 * rand() + 23 * Math.sin(x * .009);
    const clod = oval(x, y, 2 + rand() * 7, 2 + rand() * 6, rand() * 4);
    fill(c, clod, mix(earth, husk, rand() * .38));
    grain(c, clod, .8);
  }
  c.clip(shape);
  for (let i = 0; i < 31; i++) bloom(c, rand() * W, rand() * 158, 82, 62, i % 2 ? husk : C.ink, .33, 31 + i);
  grain(c, shape, .93);
  for (let i = 0; i < 2200; i++) {
    const r = .3 + rand() ** 3 * 5;
    fill(c, oval(rand() * W, rand() * 224, r * 1.73, r, rand() - .5), wash(i % 3 ? C.ink : husk, .31));
  }
}

export function plant(c: Pen, t: number, pull: number, roots: number, close: number): [number, number] {
  const lift = ease(t, pull + .41, 1.61), near = ease(t, roots - .22, 1.49);
  const x = 475 - 112 * near - 167 * close;
  const y = 385 - 222 * lift - 101 * near + 119 * close;
  const size = 1 + .63 * near - .84 * close;
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.save();
  c.rotate(.011 * Math.sin(1.9 * t) + .055 * Math.sin(Math.PI * lift));
  c.drawImage(cached("shoot", () => plate(700, 450, q => {
    q.translate(365, 385);
    shoot(q);
  })), -365, -385, 700, 450);
  c.restore();
  c.drawImage(cached("taproot", () => plate(410, 565, q => {
    q.translate(136, 20);
    radicle(q);
  })), -136, -20, 410, 565);
  c.restore();
  const floor = 344 + 76 * lift + 136 * near;
  const rand = brushRandom(112);
  for (let i = 0; i < 97; i++) {
    const u = clamp((t - pull - .81 - rand() * 1.12) / .81);
    const dx = rand() * 275 - 106;
    const v = y + (66 + 116 * rand()) * size + 312 * u * u;
    const r = .47 + rand() ** 2 * 6;
    if (u > 0 && u < 1) fill(c, oval(x + dx + .24 * dx * u, v, r, r * .74, i + u * 4), earth);
  }
  c.drawImage(cached("soil", () => plate(W, 288, bed)), 0, floor, W, 288);
  return [x + 143.5 * size, y + 149.8 * size];
}
