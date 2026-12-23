// The waterline is y = 0. The same headland marks the coast before and after
// the haze clears, and again in the present.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, W, cached, clamp, faded, ground, lerp, mix, wash } from "../kit";

const { sin, cos } = Math;
const slate = mix(C.machine, C.ink, .56), basalt = mix(slate, C.ink, .62);
const sienna = mix(C.proton, C.selfish, .47), umber = mix(sienna, C.ink, .58);
const lagoon = mix(C.ok, C.membrane, .36);
const pale = mix(C.energy, C.paper, .83);

function area(w: number, h: number) {
  const a = new Path2D();
  a.rect(0, 0, w, h);
  return a;
}

function sky(clear: boolean) {
  return cached(clear ? "day" : "haze", () => plate(W, 400, c => {
    c.drawImage(ground(), 0, 0, W, 400);
    const rng = brushRandom(570);
    const high = clear ? mix(C.membrane, C.reporterA, .25) : mix(sienna, C.ink, .28);
    const haze = clear ? C.water : mix(C.energy, C.proton, .45);
    const base = c.createLinearGradient(0, 0, 0, 365);
    base.addColorStop(0, wash(high, .77));
    base.addColorStop(.58, wash(clear ? C.reporterA : C.proton, .46));
    base.addColorStop(1, wash(haze, .21));
    c.fillStyle = base;
    c.fillRect(0, 0, W, 400);
    for (let i = 0; i < 27; i++)
      bloom(c, rng() * W, 280 * rng(), 100 + 160 * rng(), 20 + rng() * 67, i % 4 ? high : haze, .09, i + 1);
    bloom(c, 676, 230, 260, 143, pale, .35, 22);
    dot(c, 676, 218, 63, wash(pale, .58));
    dot(c, 676, 218, 61, C.paper);
    // Low banks of cloud catch light along the top of each billow.
    for (const [x, y, w, h] of [[85, 143, 366, 78], [910, 107, 240, 64], [820, 269, 329, 47], [344, 278, 182, 20]]) {
      for (let i = 0; i < 90; i++) {
        const u = 2 * rng() - 1, v = rng(), r = 8 + rng() * 26;
        const top = Math.sqrt(1 - u * u) * (.66 + .24 * sin(u * 8) + .12 * sin(u * 15));
        bloom(c, x + w * u, y - top * v * h, r * 1.65, r * .44, v > .42 ? C.paper : high, .12 + v * .19, i + 4);
      }
      bloom(c, x, y + 6, w, 6, C.paper, .46, 36);
    }
    for (let j = 0; j < 3; j++) {
      const path = new Path2D();
      path.moveTo(0, 377);
      for (let x = 0; x <= W; x += 3) {
        const h = 58 * (1 + sin(x / 165 + j * 1.2)) + 18 * sin(x / 38 - j) + 5 * sin(x / 11 + j);
        path.lineTo(x, 354 - Math.max(0, h - j * 20) * .65 - 6 * rng());
      }
      path.lineTo(W, 380);
      fill(c, path, wash(clear ? C.membrane : umber, .15 + .08 * j));
    }
    // A black volcanic promontory, with broken columns on its seaward side.
    const rock = new Path2D("M-2 146L45 152L64 180L111 187L116 202L130 204L136 247L175 264L197 259L203 236L221 231L228 216L246 217L251 253L265 262L269 309L292 323L316 317L340 341L392 360L386 380L0 400Z M960 258L925 275L908 305L879 321L848 318L837 349L772 362L960 398Z");
    fill(c, rock, basalt);
    c.save();
    c.clip(rock);
    for (let i = 0; i < 98; i++) {
      const x = i < 66 ? 347 * rng() : 780 + 206 * rng(), y = 138 + 230 * rng();
      const w = 4 + rng() ** 3 * 38, h = 13 + rng() * 120;
      fill(c, `M${x} ${y}l${w} -17l${-w * .24} ${h}l${-w} 23Z`, wash(i % 2 ? C.ink : C.dead, .25));
      line(c, `M${x} ${y}l${w} -17l${-w * .24} ${h}`, wash(C.ink, .4), 1);
    }
    bloom(c, 51, 212, 225, 128, clear ? C.membrane : sienna, .28, 61);
    c.restore();
    line(c, rock, slate, 1.3);
    const blue = clear ? mix(C.reporterA, C.membrane, .5) : lagoon;
    fill(c, "M0 388L148 378L296 371L393 357H775L870 369L960 381V401H0Z", mix(blue, C.paper, .29));
    for (let i = 0; i < 540; i++) {
      const x = W * rng(), y = 358 + 42 * rng(), d = Math.abs(x - 676);
      if (y < 358 + Math.max(0, 397 - x, x - 775) * .08) continue;
      line(c, `M${x} ${y}q8 -1 ${5 + 53 * rng()} 0`, wash(d < 60 + rng() * 70 ? pale : i % 3 ? C.paper : C.ink, .27 + .5 * rng()), .5 + rng());
    }
    grain(c, area(W, 400), .47);
  }));
}

export function coast(c: Pen, t: number, clear: number) {
  if (clear < 1) c.drawImage(sky(false), 0, -400, W, 400);
  // Lift the haze off the horizon first. Each slice has a soft leading edge.
  if (clear > 0) {
    const edge = 64 - clear * 525;
    if (clear === 1) c.drawImage(sky(true), 0, -400, W, 400);
    else for (let i = 0; i < 12; i++) {
      const y = edge - i * 6;
      c.save();
      c.clip(new Path2D(`M0 ${y}q176 -14 380 8t580 -13v${i ? 7 : 480}q-376 35 -580 13t-380 -8Z`));
      faded(c, 1 - i / 12, () => c.drawImage(sky(true), 0, -400, W, 400));
      c.restore();
    }
  }
  for (let i = 0; i < 38; i++) {
    const x = 683 + sin(19 * i) * (11 + i * 2.6) - 17;
    line(c, `M${x} ${-41 + i + sin(t * 2 + i)}q7 -1 24 0`, wash(C.card, .46 + .42 * sin(i + t * 3)), 2);
  }
}

export function water(c: Pen, t: number) {
  c.drawImage(cached("shallows", () => plate(W, 630, p => {
    p.drawImage(ground("water"), 0, 0, W, 630);
    const rng = brushRandom(227), sea = mix(C.ok, C.energy, .19);
    const depth = p.createLinearGradient(0, 0, 0, 599);
    depth.addColorStop(0, wash(lagoon, .4));
    depth.addColorStop(.26, wash(sea, .23));
    depth.addColorStop(1, wash(lagoon, .87));
    p.fillStyle = depth;
    p.fillRect(0, 0, W, 630);
    for (let i = 0; i < 46; i++)
      bloom(p, W * rng(), 600 * rng(), 67 + rng() * 159, 28 + rng() * 94, i % 3 ? sea : lagoon, .12, 4 + i);
    bloom(p, 546, 201, 345, 245, C.paper, .62, 21);
    for (let i = 0; i < 30; i++) {
      const x = 492 + 382 * rng(), w = 5 + 48 * rng(), bend = (x - 817) * .9;
      fill(p, `M${x} 0h${w}l${bend} 552l${-w * 2} 0Z`, wash(pale, .04 + rng() ** 3 * .17));
    }
    // Dimmer domes further out on the shelf.
    for (let i = 0; i < 44; i++) {
      const x = W * rng(), y = 400 + rng() * 145 - Math.abs(x - 500) * .24;
      const r = 26 + 60 * rng();
      fill(p, `M${x - r} 612V${y}a${r} ${r * .87} 0 0 1 ${2 * r} 0V612Z`, wash(lagoon, .11));
    }
    grain(p, area(W, 630), .32);
  })), 0, 0, W, 630);
  for (let i = 0; i < 120; i++) {
    const x = W * (.5 + .52 * cos(173 * i)) + 9 * sin(t + i), y = 252 + 237 * sin(127 * i) + 9 * cos(t * .8 + 3 * i);
    dot(c, x, y, 1 + sin(i), wash(C.paper, .62));
  }
  const wave = new Path2D();
  for (let x = -4; x <= 970; x += 6)
    wave.lineTo(x, 4 + 2 * sin(x * .048 + t * 1.6) + 3 * sin(x * .026 - t * 1.3));
  line(c, wave, lagoon, 8);
  line(c, wave, C.water, 4.5);
  line(c, wave, wash(lagoon, .5), 1.1);
}

// A single outcrop. Exposure starts at its foot, so that each line appears
// above the last one and earlier layers never scroll under the camera.
export const strata = () => cached("strata", () => plate(W, 540, c => {
  const rng = brushRandom(281);
  const body = new Path2D("M-1 32L53 35L106 25L157 26L187 51L278 63L333 46L397 53L442 40L473 49L491 92L556 103L568 125L666 134L708 145L698 180L677 194L693 242L735 254L725 284L767 309L760 344L853 386L960 408V545H-1Z");
  c.save();
  c.clip(body);
  fill(c, body, slate);
  let y = -24;
  for (let j = 0; y < 550; j++) {
    const ink = j % 2 ? mix(C.machine, C.ink, rng() * .9) : mix(sienna, umber, rng() * .71);
    const h = 6 + rng() ** 2 * 36;
    const band = new Path2D(), cuts = new Path2D();
    for (let x = -5; x <= 967; x += 6) {
      const v = y + 22 * sin(x * .008 + y * .004) + 7 * sin(x * .023 - y * .009) + 2 * sin(.08 * x + j) + 2 * rng();
      band.lineTo(x, v);
      if (rng() < .37) {
        cuts.moveTo(x, v + h * .66);
        cuts.lineTo(x + 12 + 31 * rng(), v + h * .57);
      }
    }
    const surface = new Path2D(band);
    band.lineTo(W + 6, y + 92);
    band.lineTo(-5, y + 92);
    fill(c, band, ink);
    line(c, surface, wash(C.ink, .75), 3);
    line(c, surface, wash(j % 2 ? C.paper : C.energy, .46), 1.4);
    line(c, cuts, wash(C.paper, .47), .83);
    for (let i = 0; i < 9; i++)
      bloom(c, W * rng(), y + 16 * rng(), 28 + 92 * rng(), 3 + rng() * 9, i % 2 ? C.paper : C.ink, .27, i + j + 1);
    y += h;
  }
  // Joints cut across the bedding, leaving alternating facets in the light.
  for (let i = 0; i < 47; i++) {
    let x = W * rng(), y = -50 + 442 * rng();
    const seam = new Path2D();
    seam.moveTo(x, y);
    for (let j = 0; j < 9; j++) {
      x += rng() * 23 - 9;
      y += rng() * 30;
      seam.lineTo(x, y);
    }
    line(c, seam, wash(C.ink, .62), 1 + 2 * rng());
    seam.lineTo(x + 12 + rng() * 74, y - 135);
    fill(c, seam, wash(i % 2 ? C.paper : C.ink, .19));
  }
  for (let i = 0; i < 90; i++)
    bloom(c, W * rng(), 540 * rng(), 33 + rng() * 96, 12 + rng() * 39, i % 3 ? C.ink : C.paper, .12, i + 5);
  grain(c, body, .96);
  c.restore();
  line(c, body, basalt, 2.2);
}));

const talus = () => cached("talus", () => plate(W, 235, c => {
  const rng = brushRandom(48);
  const slope = new Path2D("M0 64L146 76L246 100L361 124L510 138L714 150L960 123V235H0Z");
  fill(c, slope, mix(pale, umber, .29));
  for (let i = 0; i < 370; i++) {
    const x = W * rng(), y = 72 + Math.min(x * .14, 72) + 84 * rng() ** 2;
    const r = 3 + rng() ** 5 * 43;
    const a = r * (.22 + .42 * rng()), w = r * (.4 + .23 * rng());
    const top = `M${-r} 0L${-w} ${-a}L${r * .48} ${-a * (.8 + rng() * .6)}`;
    const d = `${top}L${r} 0L${w} ${a * .66}L${-r * .76} ${a * .24}Z`;
    c.save();
    c.translate(x, y);
    c.rotate(.52 * rng() - .22);
    fill(c, d, mix(i % 2 ? umber : slate, pale, .48 * rng()));
    fill(c, top, wash(pale, .52));
    fill(c, `M${w} ${a * .66}L${r * .48} ${-a}L${r} 0Z`, wash(basalt, .32));
    line(c, d, wash(umber, .6), .9);
    c.restore();
  }
  grain(c, slope, .53);
}));

export function geologist(c: Pen, t: number) {
  c.drawImage(talus(), 0, 305, W, 235);
  c.save();
  c.translate(638, 461);
  const skin = mix(C.proton, C.paper, .48);
  fill(c, "M-9 -54L11 -55L13 -30L22 -4H10L-3 -33L-9 -4H-20L-15 -33Z", basalt);
  line(c, "M-10 -45L-15 -29L-13 -27L-16 -12M-2 -39L7 -24L5 -23L12 -9", wash(C.dead, .66), 1.25);
  fill(c, "M-20 -9H-8L-7 0H-28Q-30 -5 -20 -6ZM10 -9L21 -10L24 0H4Q3 -4 11 -6Z", C.ink);
  fill(c, "M-15 -87L-15 -83L-18 -79L-15 -78L-14 -74L-8 -74L-7 -69L3 -73L1 -90Z", skin);
  fill(c, "M-10 -89L5 -90L4 -78L-3 -76L-5 -83L-8 -82Z", C.ink);
  dot(c, -13, -83, 1, C.ink);
  fill(c, "M-10 -72L2 -78Q11 -77 14 -49L-10 -47Z", C.energy);
  line(c, "M-10 -49L13 -51M-8 -71L4 -61L9 -59", C.inkSoft, 2.5);
  fill(c, "M6 -76Q21 -86 22 -71L25 -55L12 -53Z", C.membrane);
  line(c, "M12 -70L21 -72M14 -60L23 -62", C.water, 1.35);
  fill(c, "M-18 -87Q-15 -99 -4 -98Q4 -97 7 -89Z", C.energy);
  line(c, "M-21 -86L7 -89", C.ink, 2);
  line(c, "M-12 -94Q-7 -98 -4 -96", C.paper, 1.3);
  // The forearm, glove and the rock hammer turn together about the elbow.
  line(c, "M-2 -70L-6 -54", C.ink, 10);
  line(c, "M-2 -70L-6 -54", C.water, 7);
  c.translate(-6, -54);
  c.rotate(.17 * sin(t * 2.7));
  line(c, "M0 0L-19 -10", C.ink, 10);
  line(c, "M0 0L-19 -10", C.water, 7);
  line(c, "M-13 -2L-30 -29", umber, 4.6);
  line(c, "M-14 -2L-31 -29", C.energy, 1.4);
  line(c, "M-39 -24L-25 -33", C.ink, 6);
  fill(c, "M-28 -35L-16 -37L-26 -30Z", C.ink);
  dot(c, -19, -11, 4.7, C.energy);
  c.restore();
}

export function mud(c: Pen) {
  c.drawImage(cached("silt", () => plate(W, 158, p => {
    const silt = mix(slate, C.ok, .27), rng = brushRandom(122);
    const bed = new Path2D("M0 20Q171 67 332 35T662 44Q773 60 960 18V160H0Z");
    fill(p, bed, mix(silt, C.dead, .6));
    p.save();
    p.clip(bed);
    for (let i = 0; i < 98; i++) bloom(p, W * rng(), 158 * rng(), 12 + 96 * rng(), 5 + 21 * rng(), i % 4 ? silt : C.paper, .31, i + 1);
    for (let i = 0; i < 1320; i++) dot(p, W * rng(), 151 * rng(), .4 + rng() ** 2 * 3.4, wash(i % 3 ? basalt : C.paper, .36));
    grain(p, bed, .59);
    p.restore();
    line(p, bed, silt, 2);
  })), 0, 390, W, 205);
}

// Gallop in profile. Offsets from shoulder or hip to elbow/stifle, carpus/hock
// and hoof. In the first two intervals of stance the hoof stays on the sand.
type Point = [number, number];
const fore = [
  [7, 30, 34, 64, 57, 108], [-6, 32, 5, 71, 11, 108], [-19, 29, -24, 71, -35, 108],
  [-26, 22, -48, 59, -77, 88], [-22, 25, -37, 62, -83, 58], [-16, 29, 5, 63, -42, 65],
  [-3, 32, 34, 50, -6, 72], [12, 30, 55, 37, 64, 83], [21, 22, 65, 29, 108, 47], [17, 26, 53, 47, 87, 81],
];
const hind = [
  [38, 24, 23, 65, 69, 110], [31, 36, -2, 72, 23, 110], [16, 40, -24, 70, -23, 110],
  [-9, 41, -50, 64, -70, 108], [-30, 32, -77, 46, -117, 77], [-37, 25, -83, 28, -135, 41],
  [-31, 30, -73, 43, -120, 51], [-12, 39, -55, 59, -73, 90], [19, 37, -24, 60, 9, 93], [39, 20, 13, 57, 59, 85],
];

function leg(c: Pen, front: boolean, phase: number, height: number, ink: string) {
  const poses = front ? fore : hind, step = 10 * (phase % 1), i = Math.floor(step);
  const [a, b, x, y, u, v] = poses[i].map((n, j) => lerp(n, poses[(i + 1) % 10][j], step - i));
  const lift = (height - (front ? 108 : 110)) * (clamp(4 - step) + clamp(step - 9));
  const joints: Point[] = [[0, 0], [a, b + lift * .23], [x, y + lift * .62], [u, v + lift - 6]];
  c.save();
  c.translate(front ? 53 : -56, -height);
  const width = [front ? 17 : 22, front ? 8 : 11, 4, 2.8];
  for (let j = 0; j < 3; j++) {
    const [x0, y0] = joints[j], [x1, y1] = joints[j + 1], angle = Math.atan2(y1 - y0, x1 - x0);
    const path = new Path2D();
    path.moveTo(x0 - width[j] * sin(angle), y0 + width[j] * cos(angle));
    path.lineTo(x1 - width[j + 1] * sin(angle), y1 + width[j + 1] * cos(angle));
    path.lineTo(x1 + width[j + 1] * sin(angle), y1 - width[j + 1] * cos(angle));
    path.lineTo(x0 + width[j] * sin(angle), y0 - width[j] * cos(angle));
    fill(c, path, ink);
    dot(c, x1, y1, width[j + 1], ink);
  }
  c.translate(...joints[3]);
  c.rotate(step <= 2 ? 0 : Math.atan2(y - v, x - u) + Math.PI / 2);
  fill(c, "M-3 -2L3 -1L8 6H-3Z", ink);
  c.restore();
}

function gazelle(c: Pen, gait: number, ink: string, buck: boolean) {
  const h = 117 + 14 * cos(6.283 * (gait + .16)), other = mix(ink, C.machine, .32);
  leg(c, true, gait + .11, h, other);
  leg(c, false, gait + .63, h, other);
  c.save();
  c.translate(0, -h);
  fill(c, "M-87 -4C-84 -48 -40 -34 -12 -31Q23 -27 49 -37Q72 -47 89 -73L101 -58Q88 -38 79 -8C74 25 38 33 5 24Q-30 10 -54 24C-76 33 -91 14 -87 -4Z", ink);
  fill(c, `M-79 -19Q-96 -14 -107 ${-37 + 10 * cos(gait * 6.28)}Q-95 -24 -79 -27Z`, ink);
  line(c, "M-63 -27Q-56 -31 -21 -26M12 19Q34 26 49 17", wash(pale, .58), 1.6);
  c.translate(95, -65);
  c.rotate(.09 * sin(gait * 6.28));
  if (buck) for (const j of [0, 1]) {
    c.save();
    c.rotate(-.14 * j);
    fill(c, "M2 -9C-13 -52 -35 -41 -32 -92C-43 -42 -20 -39 -10 -7Z", ink);
    c.restore();
  }
  fill(c, "M-5 -7Q-25 -27 -41 -19Q-29 -6 -11 -4C-18 7 4 20 17 13Q41 23 40 9Q15 -9 12 -14Q-1 -20 -5 -7Z", ink);
  dot(c, 10, -3, 2, pale);
  line(c, "M14 -1L29 9M-12 -9L-29 -16", wash(pale, .63), 1.45);
  c.restore();
  leg(c, true, gait, h, ink);
  leg(c, false, gait + .52, h, ink);
}

// A little fan of spray stays with the hoof mark as the animal leaves it.
function spray(c: Pen, phase: number) {
  const u = ((phase + .8) % 1) * 4;
  if (u >= 1) return;
  faded(c, 1 - u * u, () => {
    const x = 18 - 115 * u;
    line(c, `M${x - 32} 2q38 -4 54 0`, C.paper, 2);
    for (let i = 0; i < 19; i++) {
      const d = sin(i * 7) ** 2;
      dot(c, x - u * (54 * d + 17 * sin(i)), -4 * u * (1 - u) * (8 + 18 * cos(i * 41) ** 2), 1 + d, C.paper);
    }
  });
}

export function shore(c: Pen, t: number, elapsed: number, progress: number) {
  c.save();
  c.drawImage(ground("water"), 0, 0, W, 540);
  c.translate(-172 - 35 * progress, 324);
  c.scale(1.23, 1.23);
  c.globalAlpha *= .74;
  coast(c, t, 1);
  c.restore();
  c.drawImage(cached("beach", () => plate(W, 245, p => {
    const rng = brushRandom(174);
    // Sea mist softens the distant promontory behind the smaller animals.
    const mist = p.createLinearGradient(0, 0, 0, 85);
    mist.addColorStop(0, wash(C.water, 0));
    mist.addColorStop(.65, wash(C.water, .48));
    mist.addColorStop(1, wash(C.water, .04));
    p.fillStyle = mist;
    p.fillRect(0, 0, W, 85);
    p.translate(0, 85);
    fill(p, area(W, 177), mix(C.reporterA, C.paper, .51));
    for (let i = 0; i < 28; i++)
      bloom(p, W * rng(), 56 * rng(), 86 + 197 * rng(), 4 + 9 * rng(), i % 3 ? C.membrane : pale, .26, i + 1);
    for (let i = 0; i < 170; i++) {
      const x = W * rng(), y = 38 * rng() - 6;
      line(p, `M${x} ${y}q9 -1 ${6 + rng() * 53} 0`, wash(C.water, .5), 1.2);
    }
    const beach = new Path2D("M-2 32Q213 59 410 42T973 44V179H-2Z");
    fill(p, beach, mix(pale, C.dead, .28));
    p.save();
    p.clip(beach);
    for (let i = 0; i < 80; i++)
      bloom(p, W * rng(), 184 * rng(), 124 + 96 * rng(), 4 + 17 * rng(), i % 3 ? umber : C.card, .087, i + 9);
    p.restore();
    line(p, beach, C.paper, 6);
    grain(p, area(W, 177), .52);
  })), 0, 207, W, 334);
  for (const [x, y, scale, phase] of [[116, 394, .61, .43], [813, 398, .79, .37], [464, 463, 1.26, .87]]) {
    c.save();
    c.translate(x + (progress - .5) * 131, y);
    c.scale(scale, scale);
    const stride = elapsed * .96 + phase, ink = scale > 1 ? C.ink : slate;
    c.save();
    c.scale(1, -.47);
    c.globalAlpha *= .19;
    gazelle(c, stride, ink, scale > 1);
    c.restore();
    gazelle(c, stride, ink, scale > 1);
    spray(c, stride);
    c.translate(-97, 0);
    spray(c, stride + .52);
    c.restore();
  }
}
