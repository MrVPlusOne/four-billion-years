// Morning light through amber reagent bottles, then the same window at dusk.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { testTube } from "../cells";
import { oval } from "../cells-art";
import { C, cached, clamp, ease, faded, ground, mix, say, wash } from "../kit";

const walnut = mix(C.proton, C.ink, .64), brass = mix(C.energy, walnut, .44);
const ochre = mix(C.proton, C.energy, .54), cream = mix(C.energy, C.paper, .8);
const pine = mix(C.ok, C.ink, .43), teal = mix(C.ok, C.machine, .49);

function wood(c: Pen, y: number, height: number, light: number) {
  const board = new Path2D(`M-10 ${y}h990v${height}h-990Z`);
  fill(c, board, mix(walnut, ochre, light));
  c.save();
  c.clip(board);
  bloom(c, 651, y, 532, 97, cream, .42, 4);
  bloom(c, 89, y + 36, 288, 74, walnut, .58, 9);
  const rand = brushRandom(98);
  for (let i = 0; i < height * 2; i++) {
    const x = rand() * 1150 - 240;
    line(c, `M${x} ${y + rand() * height}q76 -3 ${60 + rand() * 310} ${rand() * 5}`, wash(i % 3 ? walnut : cream, .25), rand() * 1.3 + .4);
  }
  grain(c, board, .46);
  c.restore();
  line(c, board, walnut, 2);
}

function glass(c: Pen, tint: string) {
  const dark = mix(tint, C.ink, .62);
  const body = new Path2D("M-20 -140H20V-123C21 -110 51 -120 53 -91L52 -10Q52 2 0 1Q-53 2 -53 -10L-53 -91C-51 -120 -22 -111 -20 -123Z");
  fill(c, body, mix(tint, cream, .48));
  c.save();
  c.clip(body);
  fill(c, "M-54 -88Q0 -77 54 -88V0H-54Z", tint);
  fill(c, oval(0, -86, 52, 4.1), mix(tint, ochre, .59));
  bloom(c, 0, -45, 33, 52, C.energy, .45, 43);
  bloom(c, 41, -70, 27, 116, dark, .87, 9);
  bloom(c, -49, -38, 20, 113, dark, .8, 78);
  line(c, body, wash(dark, .42), 12);
  line(c, "M-14 -134V-118Q-15 -114 -31 -108Q-45 -104 -45 -85L-45 -14Q-32 -4 12 -7", wash(cream, .7), 3.4);
  line(c, "M-10 -129L-10 -120M-37 -97Q-39 -94 -39 -84V-24M-31 -16V-20M41 -12Q46 -13 46 -18L47 -93", wash(C.paper, .56), 1.4);
  line(c, "M-35 -10Q-4 -4 35 -11M-22 -123Q1 -120 22 -123", wash(dark, .79), 2);
  grain(c, body, .54);
  c.restore();
  line(c, body, dark, 1.65);
  const label = new Path2D("M-33 -74Q3 -68 33 -74V-26Q3 -21 -33 -26Z");
  fill(c, label, mix(C.paper, cream, .68));
  line(c, label, dark, 1);
  line(c, "M-29 -70Q0 -65 29 -70V-30Q0 -25 -29 -30Z", wash(walnut, .72), .72);
  for (const side of [-1, 1]) {
    line(c, `M${side * 19} -55Q${side * 16} -61 0 -61`, wash(brass, .74), .8);
    line(c, `M${side * 19} -41Q${side * 16} -35 0 -35`, wash(brass, .74), .8);
  }
  line(c, "M-13 -50H13M-8 -45H8", walnut, 1.35);
  const collar = "M-23 -143Q1 -146 23 -143V-134Q0 -129 -23 -134Z";
  fill(c, collar, mix(tint, cream, .35));
  line(c, collar, dark, 1.5);
  fill(c, oval(0, -142, 22, 3.1), dark);
  line(c, "M-21 -140Q-4 -137 19 -140", cream, 1.25);
}

function stopper(c: Pen) {
  const cork = new Path2D("M-16 -134L-20 -162Q-18 -168 0 -167Q17 -168 20 -162L16 -134Q0 -131 -16 -134Z");
  fill(c, cork, mix(brass, C.paper, .28));
  c.save();
  c.clip(cork);
  bloom(c, 17, -144, 18, 28, walnut, .57, 41);
  const rand = brushRandom(284);
  for (let i = 0; i < 46; i++) dot(c, 41 * rand() - 20, -164 + 31 * rand(), .36 + rand(), wash(i % 3 ? walnut : C.paper, .67));
  grain(c, cork, .71);
  c.restore();
  line(c, cork, walnut, 1.4);
  fill(c, oval(0, -163, 19, 3.5), mix(brass, cream, .52));
  line(c, oval(0, -163, 19, 3.5), walnut, .93);
}

function bottle(c: Pen, x: number, y: number, size: number, tint: string, open = 0) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.drawImage(cached("glass-" + tint, () => plate(224, 308, p => {
    p.scale(2, 2);
    p.translate(56, 150);
    glass(p, tint);
  })), -56, -150, 112, 154);
  c.translate(-47 * open ** 2, -148 - 178 * open);
  c.rotate(-.53 * open);
  c.drawImage(cached("cork", () => plate(92, 80, p => {
    p.scale(2, 2);
    p.translate(23, 170);
    stopper(p);
  })), -23, -22, 46, 40);
  c.restore();
}

function window(c: Pen) {
  c.drawImage(ground("paper"), 0, 0, 960, 540);
  const rand = brushRandom(54);
  bloom(c, 371, 72, 606, 402, C.energy, .2, 89);
  bloom(c, 153, 329, 366, 240, teal, .36, 49);
  bloom(c, 914, 94, 240, 211, C.energy, .14, 19);
  for (let i = 0; i < 36; i++) {
    const x = rand() * 1030;
    bloom(c, x, 387 - rand() * 113, 59, 72, i % 3 ? pine : ochre, .065, i + 4);
  }
  // A vine against the edge of the glass.
  for (const [x, s] of [[964, 1], [33, -1]]) {
    c.save();
    c.translate(x + 70 * s, -40);
    c.scale(s, 1);
    line(c, "M-40 0Q-36 110 -191 183M1 55Q-9 188 -47 255", wash(pine, .54), 3);
    for (let i = 0; i < 20; i++) {
      const u = rand(), b = i % 3 === 0;
      c.save();
      c.translate(b ? -47 * u : -40 - 151 * u ** 2, b ? 55 + 200 * u : 220 * u - 37 * u ** 2);
      c.rotate(rand() * 1.8 - .74);
      const leaf = "M0 0Q-7 -27 -68 6Q-39 29 0 0";
      fill(c, leaf, wash(i % 4 ? teal : brass, .32 + rand() * .35));
      line(c, "M-1 0Q-17 -4 -53 4", wash(cream, .67), 1.1);
      c.restore();
    }
    c.restore();
  }
  grain(c, new Path2D("M0 0H960V398H0Z"), .18);
}

function bench(c: Pen) {
  for (const x of [51, 423, 881]) {
    fill(c, `M${x} -4h21v399h-21Z`, mix(walnut, cream, .45));
    line(c, `M${x} 0v398m17 0V0`, mix(walnut, cream, .23), 3.3);
    line(c, `M${x + 7} 0v398`, cream, 5);
  }
  wood(c, 375, 22, .57);
  wood(c, 397, 109, .87);
  wood(c, 506, 41, .34);
  line(c, "M0 402H960M0 509H960", wash(cream, .85), 3.2);
  fill(c, "M106 397H290L459 505H219ZM538 397H819L1050 505H726Z", wash(cream, .23));
}

function shelves(c: Pen) {
  fill(c, "M0 0H426V396H0Z", wash(walnut, .26));
  const colors = [teal, walnut, brass, pine, C.machine];
  const rand = brushRandom(93);
  for (const y of [143, 362]) {
    for (let i = 0; i < 6; i++) {
      bottle(c, 23 + 69 * i, y, .48 + .16 * rand(), colors[(y + 2 * i) % 5]);
    }
    wood(c, y + 1, 18, .31);
  }
  fill(c, "M0 0H426V376H0Z", wash(C.ink, .27));
  bloom(c, 176, 453, 207, 20, walnut, .65, 8);
  bottle(c, 52, 438, 1.58, pine);
  bottle(c, 168, 461, 1.13, walnut);
}

// The three groups Landsteiner originally distinguished.
function tubes(c: Pen, t: number) {
  const oak = mix(walnut, brass, .44);
  for (const x of [468, 837]) {
    line(c, `M${x} 216V443`, walnut, 24);
    line(c, `M${x - 4} 218V441`, brass, 6);
    dot(c, x, 217, 14, oak);
    dot(c, x - 2, 213, 9, brass);
  }
  line(c, "M472 235H837", oak, 36);
  for (const [i, type] of ["A", "B", "O"].entries()) {
    const x = 545 + i * 108;
    testTube(c, x, 276, 325, { t, level: .54, colour: mix(C.selfish, C.ink, .18) });
    fill(c, `M${x - 32} 266h67v125a33.5 34 0 0 1 -67 0Z`, wash(C.selfish, .46));
    say(c, type, x, 180, { weight: 680, size: 42 });
  }
  line(c, "M457 247H849M454 445H852", walnut, 27);
  line(c, "M455 242H850M447 439H859", brass, 13);
  line(c, "M456 238H850M447 435H860", cream, 1.7);
  for (const x of [468, 837]) {
    dot(c, x, 245, 8, walnut);
    dot(c, x, 245, 5, brass);
  }
}

export function laboratory(c: Pen, t: number, doctor: number, clear: number, open: number, away: number, weeks: number) {
  c.drawImage(cached("lab-window", () => plate(960, 540, window)), 0, 0, 960, 540);
  const dusk = Math.sin(weeks * Math.PI) ** 2;
  fill(c, "M0 0H960V398H0Z", wash(mix(C.ink, C.membrane, .36), .78 * dusk));
  faded(c, dusk, () => fill(c, "M756 56A41 41 0 1 0 800 119A52 52 0 0 1 756 56", cream));
  faded(c, 1 - dusk, () => dot(c, 579 + 194 * weeks, 91 - 32 * Math.sin(weeks * 2 * Math.PI), 48, wash(C.energy, .36 * clamp(10 * weeks))));
  c.drawImage(cached("lab-bench", () => plate(960, 540, bench)), 0, 0, 960, 540);
  faded(c, 1 - away, () => {
    c.drawImage(cached("lab-shelves", () => plate(432, 480, shelves)), 0, 0, 432, 480);
    bottle(c, 316, 453, 1.59, mix(C.proton, C.energy, .24), open);
    faded(c, 1 - clear, () => tubes(c, t));
    say(c, tr("兰德施泰纳", "Karl Landsteiner"), 653, 65, {
      size: 33, weight: 640, alpha: doctor * (1 - open),
    });
  });
  // Floating dust in the light, all but still.
  for (let i = 0; i < 23; i++) {
    const x = (183 * i + 11) % 960 + 22 * Math.sin(i + t * .33);
    const y = (i * 79 + 273) % 372 + 26 * Math.sin(7 * i + t * .2);
    dot(c, x, y, .75 + (i % 5) * .29, wash(C.card, .52));
  }
  say(c, tr("几个星期", "A few weeks"), 710, 245, { size: 39, weight: 640, alpha: ease(weeks, 0, .18) });
}
