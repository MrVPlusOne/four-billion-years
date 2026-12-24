// A fly room, with the white sorting stage of a binocular dissecting scope.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, camera, faded, ground, mix, say, wash } from "../kit";

const walnut = mix(C.proton, C.ink, .54), brass = mix(C.energy, C.ink, .33);
const wood = mix(C.energy, C.dead, .51), black = mix(C.machine, C.ink, .76);
const blue = mix(C.membrane, C.machine, .69);

function ellipse(x: number, y: number, w: number, h: number) {
  const p = new Path2D();
  p.ellipse(x, y, w, h, 0, 0, 2 * Math.PI);
  return p;
}

function windowView(c: Pen) {
  c.drawImage(ground("water"), 0, 0, 960, 540);
  bloom(c, 313, 45, 450, 254, C.membrane, .23, 82);
  bloom(c, 214, 150, 209, 174, C.paper, .9, 12);
  bloom(c, 555, 186, 178, 129, C.energy, .35, 50);
  const rand = brushRandom(54);
  for (let j = 0; j < 3; j++) {
    const hills = new Path2D();
    hills.moveTo(0, 370);
    let h = 0;
    for (let i = 0; i < 150; i++) {
      h = .88 * h + (rand() - .5) * 12;
      hills.lineTo(7 * i, 167 + 32 * j + Math.cos(i * .114 + j) * 23 + h);
    }
    hills.lineTo(1000, 370);
    fill(c, hills, wash(j === 2 ? C.ok : blue, .16 + .07 * j));
  }
  // A spray of leaves against the hills beyond the sill.
  for (let j = 0; j < 7; j++) {
    c.save();
    c.translate(861, -39);
    c.rotate(-.36 - j * .175);
    const twig = mix(C.ok, black, .44);
    line(c, "M0 0Q-117-25-312 20", wash(twig, .49), 2.4);
    for (let i = 0; i < 38; i++) {
      const a = rand(), x = -234 * a - a * a * 78;
      c.save();
      c.translate(x, 90 * a * a - 50 * a);
      c.rotate(-1.5 + rand() * 1.17);
      fill(c, "M0 0Q-19-11-63 7Q-12 2 0 0", wash(mix(C.ok, brass, rand()), .21 + .28 * rand()));
      c.restore();
    }
    c.restore();
  }
  grain(c, new Path2D("M0 0H960V360H0Z"), .17);
}

function bench(c: Pen) {
  for (const x of [-33, 361, 771]) {
    fill(c, `M${x} 0h42v350h-42Z`, wood);
    fill(c, `M${x} 0h25v350h-25Z`, mix(wood, C.paper, .81));
    line(c, `M${x + 29} 0v350M${x + 38} 0v350`, wash(walnut, .53), 3.1);
  }
  fill(c, "M0 296H960V540H0Z", mix(wood, C.paper, .56));
  fill(c, "M0 315H960V335H0Z", walnut);
  const board = new Path2D("M0 335H960V540H0Z");
  fill(c, board, wood);
  bloom(c, 657, 409, 402, 92, walnut, .61, 57);
  bloom(c, 77, 472, 561, 123, walnut, .45, 90);
  const rand = brushRandom(704);
  for (let i = 0; i < 290; i++) {
    const x = rand() * 1120 - 160, y = 335 + rand() * 208;
    line(c, `M${x} ${y}q88 2 ${156 * rand()} ${rand() * 3}`, wash(i % 2 ? C.paper : walnut, .18), .42 + rand());
  }
  grain(c, board, .4);
}

function bottle(c: Pen, seed: number) {
  const glass = new Path2D("M-24-157H24Q17-129 35-110Q43-100 43-82L42-8C42 6-42 6-42-8L-43-82Q-43-100-35-110Q-17-129-24-157Z");
  const rand = brushRandom(791 + seed);
  fill(c, glass, wash(C.water, .54));
  c.save();
  c.clip(glass);
  bloom(c, 23, -74, 22, 110, blue, .31, seed + 1);
  bloom(c, -20, -66, 22, 79, C.paper, .62, 30);
  line(c, glass, wash(black, .23), 16);
  const food = "M-40-32Q-6-26 40-33V-9C32 0-39-1-40-9Z";
  fill(c, food, mix(wood, C.proton, .41));
  fill(c, ellipse(0, -31, 41, 6), mix(wood, C.paper, .52));
  for (let i = 0; i < 78; i++) dot(c, rand() * 77 - 38, -32 + 21 * rand(), .42 + rand(), wash(walnut, .31));
  line(c, "M-30-103Q-35-98-35-79L-34-17M-33-14Q-29-8-14-8M29-105Q37-93 36-54", wash(C.card, .82), 3.5);
  grain(c, glass, .43);
  c.restore();
  line(c, glass, black, 1.48);
  line(c, "M-26-115Q-39-103-39-86M-21-126L-22-122M36-42L36-20", C.card, 1.55);
  const tuft = new Path2D("M-18-139L-25-165Q-37-171-26-180Q-27-190-11-189Q0-201 14-191Q32-194 29-181Q39-170 24-165L19-139Q0-131-18-139Z");
  fill(c, tuft, C.paper);
  c.save();
  c.clip(tuft);
  for (let i = 0; i < 43; i++) bloom(c, 64 * rand() - 28, -175 + rand() * 44, 10, 7, C.dead, .3, i + 5);
  grain(c, tuft, .53);
  c.restore();
  line(c, tuft, C.muted, 1.15);
  line(c, "M-24-160Q0-156 24-160", black, 10);
  line(c, "M-24-160Q0-156 24-160", C.water, 7.4);
  line(c, "M-24-158Q0-154 24-158", C.machine, 2.6);
  const tag = new Path2D("M-29-91Q-5-86 25-93L27-66Q-9-59-28-65Z");
  fill(c, tag, C.paper);
  line(c, tag, C.dead, 1);
  for (const y of [-81, -73]) {
    const marks = new Path2D();
    marks.moveTo(-22, y);
    for (let i = 0; i < 12 + seed; i++) {
      const x = -22 + i * 2.6;
      marks.bezierCurveTo(x + 6, y - 8 * rand(), x - 4, y + 8 * rand(), x + 3, y - rand() * 2);
    }
    line(c, marks, wash(blue, .78), 1.15);
  }
}

function bottles(c: Pen, t: number, x: number, y: number, size: number, n: number) {
  const rand = brushRandom(y);
  for (let i = 0; i < n; i++) {
    c.save();
    c.translate(x + i * 91 * size, y + rand() * 6);
    c.scale(size, size * (.9 + rand() * .15));
    const variant = i % 3;
    c.drawImage(cached("bottle" + variant, () => plate(94, 210, p => {
      p.translate(47, 199);
      bottle(p, variant);
    })), -47, -199, 94, 210);
    for (let j = 0; j < 12; j++) {
      const u = rand() * 17 + t, a = rand() * 66 - 33, b = -39 - rand() * 67;
      if (Math.abs(a) < 28 && b < -55 && b > -96) continue;
      const fx = a + 3 * Math.cos(u), fy = b + 3 * Math.sin(u);
      line(c, `M${fx} ${fy}l-3 -3m3 3l3 -3`, C.machine, 1);
      fill(c, ellipse(fx, fy, 1.47, 2.24), black);
    }
    c.restore();
  }
}

function scope(c: Pen) {
  const metal = (d: string | Path2D, ink = black) => {
    const p = new Path2D(d);
    fill(c, p, ink);
    line(c, p, C.ink, 2);
    c.save();
    c.clip(p);
    bloom(c, 623, 154, 72, 164, C.machine, .46, 32);
    bloom(c, 803, 247, 52, 263, C.ink, .51, 71);
    grain(c, p, .29);
    c.restore();
  };
  metal("M482 401Q494 391 698 392L800 392Q837 394 842 420L846 446Q841 469 678 471L510 467Q468 464 471 444Z");
  metal(ellipse(656, 414, 169, 19), C.machine);
  metal(ellipse(649, 411, 140, 16), C.paper);
  line(c, "M521 454Q716 467 812 451", C.machine, 2);
  metal("M751 410L756 99H797L802 408Q789 421 751 410Z", C.machine);
  line(c, "M766 108V398", C.water, 3);
  line(c, "M784 108V402", black, 5);
  metal(ellipse(776, 101, 22, 5));
  metal("M665 166L802 158L805 213L668 227Z");
  line(c, "M701 176L783 168", C.machine, 2.5);
  for (const [r, hue] of [[33, black], [26, C.machine], [23, black], [12, brass], [6, C.ink]] as const) metal(ellipse(765, 193, r, r), hue);
  for (let i = 0; i < 36; i++) {
    const a = i * Math.PI / 18;
    line(c, `M${765 + 28 * Math.cos(a)} ${193 + 28 * Math.sin(a)}l${3 * Math.cos(a)} ${3 * Math.sin(a)}`, C.muted, 1.1);
  }
  metal("M605 231H690V299Q649 313 605 299Z");
  metal("M602 257Q649 265 693 257V273Q649 283 602 273Z", brass);
  line(c, "M616 239V299M623 240V300", C.dead, 2);
  for (const dx of [45, 0]) {
    c.save();
    c.translate(dx, -dx * .17);
    metal("M495 74L520 34L649 124L610 163Z");
    line(c, "M522 57L625 128", C.machine, 6);
    metal("M483 70L513 26L529 36L500 81Z", C.inkSoft);
    line(c, "M495 69L516 38", C.dead, 1.6);
    metal("M558 129L596 68L665 114L626 178Z", black);
    line(c, "M570 127L603 77", brass, 5);
    c.restore();
  }
  metal("M585 119Q614 104 662 113L712 147L705 221L683 240Q642 250 602 237L576 201L569 145Z");
  fill(c, "M610 178L705 164L702 219L683 234L618 239Z", wash(C.ink, .62));
  fill(c, "M573 147L609 179L616 231L585 201Z", wash(C.machine, .33));
  line(c, "M577 144L610 178L697 166M610 178L617 222M584 155L589 198", C.machine, 2.8);
  line(c, "M581 145L609 173L659 166M597 120Q606 114 640 115", C.dead, 1.3);
  line(c, "M529 62L555 79M509 77L550 106M542 44L563 59", C.dead, 1.3);
  line(c, "M602 229Q650 240 690 228", brass, 4);
  // The brush used to separate the flies on white paper.
  c.translate(0, 11);
  fill(c, "M244 533L542 476L545 482L248 547Z", walnut);
  line(c, "M258 534L520 482", wood, 2.4);
  line(c, "M506 488L550 478", black, 9);
  line(c, "M506 487L551 477", C.dead, 4.2);
  fill(c, "M548 475Q557 469 589 470Q565 482 550 481Z", black);
}

export function room(c: Pen, t: number, name: number, pass: number, close: number) {
  const angle = pass * Math.PI * 4;
  const dusk = .5 - .5 * Math.cos(angle);
  camera(c, 480 + 104 * close, 270 + 71 * close, 1 + .18 * pass + .76 * close, () => {
    c.drawImage(cached("hills", () => plate(960, 540, windowView)), 0, 0, 960, 540);
    fill(c, "M0 0H960V350H0Z", wash(mix(C.membrane, C.ink, .58), .68 * dusk));
    fill(c, "M0 0H960V350H0Z", wash(C.proton, .38 * Math.sin(angle) ** 2));
    bloom(c, 278, 170, 415, 60, C.energy, .26 * Math.sin(angle) ** 2, 53);
    c.drawImage(cached("bench", () => plate(960, 540, bench)), 0, 0, 960, 540);
    faded(c, .91, () => bottles(c, t, 9, 354, .72, 8));
    bottles(c, t, -6, 400, 1, 6);
    bottles(c, t, -24, 491, 1.34, 4);
    c.drawImage(cached("binocular", () => plate(960, 540, scope)), 0, 0, 960, 540);
    for (let i = 0; i < 7; i++) {
      const x = 604 + 16 * i, y = 411 + Math.sin(2 * i) * 5;
      c.save();
      c.translate(x, y);
      c.rotate(.42 * Math.sin(i * 28) + (i % 3 === 0 ? Math.PI : 0));
      fill(c, "M0 0Q-10-7-10-4Q-11-1 0 0M0 0Q-9 7-9 3Q-9 1 0 0", blue);
      line(c, "M0 0l2-2M-1 0l3 2M0 0l-3 2M0 0l-3-2", black, .69);
      fill(c, ellipse(0, 0, 3.6, 1.54), walnut);
      dot(c, 2.9, 0, 1.24, C.selfish);
      c.restore();
    }
    fill(c, "M0 0H960V540H0Z", wash(black, dusk * .39));
    bloom(c, 650, 412, 172, 28, C.paper, .32 * dusk, 12);
    faded(c, .34 * (1 - dusk), () => {
      c.translate(127 * Math.sin(angle), 0);
      fill(c, "M-12 334H219L441 540H107ZM271 334H549L815 540H484Z", wash(C.paper, .46));
    });
  });
  faded(c, name, () => {
    bloom(c, 184, 88, 164, 54, C.paper, .39, 14);
    say(c, tr("刘易斯", "Edward Lewis"), 184, 88, { size: 37, weight: 660 });
  });
}
