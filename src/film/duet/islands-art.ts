// Evening in the strait. The lowest strip of the cliffs is below the waterline.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, cached, ease, faded, ground, lerp, mix, wash } from "../kit";

export const honey = mix(C.energy, C.paper, .61), gold = mix(C.energy, C.proton, .32);
export const navy = mix(C.membrane, C.ink, .68), pine = mix(C.ok, navy, .64);
const reef = mix(C.machine, C.reporterA, .34), sea = mix(reef, navy, .6);
const blush = mix(C.proton, C.paper, .57), ochre = mix(gold, C.ink, .54);
const rust = mix(C.selfish, ochre, .45), moss = mix(C.ok, C.energy, .36);
const { sin, cos, PI } = Math;

function dusk(night: boolean) {
  return plate(960, 540, c => {
    const rand = brushRandom(583);
    c.drawImage(ground(night ? "night" : "water"), 0, 0, 960, 540);
    const horizon = night ? 228 : 138;
    const water = new Path2D(`M0 ${horizon}H960V540H0Z`);
    const sky = new Path2D(`M0 0H960V${horizon}H0Z`);
    c.save();
    c.clip(sky);
    fill(c, sky, night ? navy : mix(C.machine, blush, .38));
    bloom(c, 491, horizon - 18, 529, 160, night ? reef : blush, .76, 27);
    bloom(c, 485, horizon, 380, 97, night ? C.reporterA : honey, .89, 55);
    for (let i = 0; i < 19; i++) {
      const x = 990 * rand(), y = horizon * rand();
      bloom(c, x, y, 80 + 160 * rand(), 3 + 16 * rand(), i % 3 ? C.water : navy, .03 + .07 * rand(), i + 42);
    }
    if (night) {
      for (let i = 0; i < 158; i++) dot(c, rand() * 960, horizon * rand(), .28 + 1.2 * rand() ** 4, wash(C.water, .68));
    } else {
      dot(c, 497, 101, 39, mix(honey, C.card, .7));
      line(c, "M310 86Q397 83 479 89M509 119Q549 114 651 119", wash(blush, .62), 2);
    }
    for (let i = 0; i < 3; i++) {
      const mountains = new Path2D();
      mountains.moveTo(-10, horizon);
      for (let x = -10; x <= 974; x += 3) {
        const y = 44 - i * 12 + 16 * cos(x * .025 + i * 5) + 9 * sin(x * .063 + i) + 6 * rand();
        mountains.lineTo(x, horizon - y * Math.min(1, Math.abs(497 - x) / 300) + i * 3);
      }
      mountains.lineTo(980, horizon);
      fill(c, mountains, wash(night ? navy : mix(sea, blush, .42 - .2 * i), .52));
    }
    grain(c, sky, .36);
    c.restore();
    c.save();
    c.clip(water);
    fill(c, water, night ? sea : mix(reef, C.paper, .35));
    bloom(c, 23, 480, 524, 338, navy, .78, 51);
    bloom(c, 837, 508, 498, 312, navy, .71, 69);
    bloom(c, 550, 310, 467, 273, night ? navy : C.reporterA, .38, 27);
    bloom(c, 453, horizon, 493, 79, night ? reef : blush, .62, 8);
    for (let i = 0; i < 72; i++) {
      const x = 960 * rand(), y = horizon + (560 - horizon) * rand();
      bloom(c, x, y, 43 + 204 * rand(), 5 + 14 * rand(), i % 2 ? C.water : navy, .085, 53 + i);
    }
    if (!night) for (let i = 0; i < 42; i++) {
      const d = i / 42;
      bloom(c, 496 + 38 * (rand() - .5), 136 + 345 * d, 38 + 129 * d * rand(), 8 + 17 * rand(), honey, .31 * (1 - d), i + 63);
    }
    for (let i = 0; i < 1800; i++) {
      const x = rand() * 994 - 28, y = horizon + (540 - horizon) * rand();
      const d = (y - horizon) / 402, w = 2 + rand() ** 2 * (15 + 64 * d);
      line(c, `M${x} ${y}q${w * .41} ${(rand() - .5) * 4} ${w} 0`, wash(i % 4 ? navy : C.water, rand() * .22), .42 + rand() * d);
    }
    grain(c, water, .43);
    c.restore();
  });
}

/** The strait has the same swells by day and by night. */
export function strait(c: Pen, t: number, night = false) {
  c.drawImage(cached(night ? "midnight" : "sunset", () => dusk(night)), 0, 0, 960, 540);
  const rand = brushRandom(36);
  for (let i = 0; i < 207; i++) {
    const d = rand() ** 1.7, light = !night && i < 115;
    const x = (light ? 489 + (rand() - .5) * (70 + d * 193) : 966 * rand()) + 8 * sin(i + t * .66);
    const y = (night ? 228 : 138) + (night ? 312 : 402) * d + d * sin(t * 1.6 + i);
    const width = (5 + 45 * rand()) * (.66 + .33 * sin(t * 1.45 + i));
    line(c, `M${x - width / 2} ${y}q${width / 2} ${1.9 * d} ${width} 0`,
      wash(light ? honey : C.water, (light ? .78 - d * .6 : .26) * (.58 + .4 * sin(i + t))), .6 + rand() * 2.2);
  }
}

// Wind-pruned pines are taller than the broken rock around their feet.
function tree(c: Pen, x: number, y: number, size: number, seed: number) {
  const rand = brushRandom(seed);
  c.save();
  c.translate(x, y); c.scale(size, size);
  line(c, "M0 0Q-5-25 5-37T10-69M1-32Q10-50 31-49M9-52Q-6-69-19-62M6-36L-13-43", C.ink, 3);
  for (const [u, v, r] of [[14, -69, 17], [-10, -62, 16], [27, -51, 21], [-15, -45, 12]]) {
    for (let i = 0; i < 39; i++) {
      const a = rand() * 2 - 1, b = rand() * 10 + a * a * 8 - 6;
      fill(c, oval(u + a * r, v + b, rand() * 8 + 1, 2.5 + rand() * 3, -.12), b < -2 ? mix(pine, moss, rand() * .58) : pine);
    }
  }
  c.restore();
}

function outcrop() {
  return plate(390, 191, c => {
    c.translate(195, 168);
    const rand = brushRandom(6331);
    const rock = new Path2D(`M-185-4L-167-13L-154-35L-142-47L-131-75L-88-83L-64-76
      L-48-68Q-31-69-12-63L22-61L40-54L48-56Q57-51 75-53L88-48L109-49L120-47L138-31L142-22L158-18L179-4L167 2Q34 15-159 7Z`);
    tree(c, -132, -52, .98, 859);
    tree(c, -155, -34, .68, 154);
    tree(c, -42, -60, .47, 64);
    fill(c, rock, mix(C.dead, navy, .37));
    c.save(); c.clip(rock);
    bloom(c, -128, -23, 108, 70, navy, .91, 72);
    bloom(c, 121, -44, 154, 48, honey, .86, 31);
    bloom(c, 33, 0, 71, 64, rust, .28, 82);
    for (let i = 0; i < 44; i++) {
      const x = rand() * 344 - 172, y = rand() * 51 - 57;
      const path = `M${x} ${y}l12-6 -2 17 -11 10 -14 34 -3-24Z`;
      fill(c, path, wash(i % 3 ? navy : honey, .09 + .31 * rand()));
      for (let j = 0; j < 4; j++) line(c, `M${x + j * 2} ${y}l-12 27`, wash(navy, .4), .62);
    }
    const turf = "M-162-43L-110-60L-86-52L-41-53L-27-42L42-44L48-34L87-36L133-24L165-95H-163Z";
    fill(c, turf, moss);
    bloom(c, -95, -68, 112, 26, pine, .91, 23);
    bloom(c, 92, -55, 119, 14, honey, .54, 11);
    for (let i = 0; i < 470; i++) {
      const x = 293 * rand() - 156, y = -58 + x * .16 + 24 * rand();
      line(c, `M${x} ${y}l${4 * rand()} -4`, wash(rand() > .42 ? pine : honey, rand() * .67), .79);
    }
    grain(c, rock, .89);
    c.restore();
    line(c, rock, pine, 1.2);
    for (let i = 0; i < 154; i++) {
      const x = 238 * rand() - 119, y = -61 + x * .15 + 4 * rand();
      const h = 3 + 8 * rand() ** 3;
      line(c, `M${x} ${y}l${-2 * rand()} ${-h}`, wash(pine, .65), .93);
      if (i % 3 === 0) dot(c, x - 1, y - h, .65 + rand(), i % 2 ? honey : gold);
    }
    for (let i = 0; i < 59; i++) {
      const x = rand() * 342 - 177, y = rand() * 5 + 3;
      const a = rand() * 8 + 2, b = 1 + 11 * rand() ** 2;
      fill(c, `M${x} ${y}l${a * .4} -${b}h${a}l${a} ${b}Z`, mix(pine, C.dead, .39 * rand()));
      line(c, `M${x + a * .42} ${y - b}l${a} 0 ${a} ${b}`, wash(honey, .29), .86);
    }
  });
}

export function island(c: Pen, t: number, rise: number) {
  if (rise <= 0) return;
  const height = 164 * (1 - rise);
  const width = 187 * Math.sqrt(rise);
  for (let i = 0; i < 22; i++) {
    const d = i / 22, v = i * 2.1 + t * 1.4;
    const r = width * (1 - d * .42) * (.81 + .17 * cos(v));
    line(c, `M${-r + 17 * sin(v)} ${i * 2.6 + 3}h${2 * r}`, wash(navy, .51 * (1 - d)), 3);
  }
  c.save();
  c.clip(new Path2D("M-198-169H198V1Q0 20-198 1Z"));
  c.drawImage(cached("outcrop", outcrop), -195, height - 168, 390, 191);
  c.restore();
  for (let i = 0; i < 31; i++) {
    const k = i / 31, phase = 5.3 * i + t * 1.7;
    const x = (k * 2 - 1) * width, y = 4 + 26 * k * (1 - k) + 2 * cos(phase);
    line(c, `M${x} ${y}l${width * (.08 + .04 * sin(phase))} ${sin(phase)}`, wash(C.paper, .75), 1.6);
  }
  if (rise < 1) line(c, oval(0, 3, width + 32 * rise, 28 * rise), wash(C.water, 1 - rise), 2.5);
}

// The three cross-arms and the lead running down the right leg follow
// the lecture's tower. When maintenance stops, the lead hangs free.
export function tower(c: Pen, t: number, broken: boolean, call: number) {
  c.save();
  c.translate(-84, -76);
  const metal = broken ? rust : navy;
  line(c, "M-33 1L-6-121H6L33 1M-27 1H27", metal, 5);
  for (let i = 0; i < 4; i++) {
    const y = -30 * i, w = 32 - 6.5 * i;
    line(c, `M${-w} ${y}l${2 * w - 6.5} -30h${13 - 2 * w}l${2 * w - 6.5} 30`, metal, 2.4);
  }
  line(c, "M-32-2L-6-121M29-4L4-121", wash(honey, .68), 1.1);
  for (let i = 0; i < 6; i++) line(c, `M-17 ${-i * 7}h12`, C.ink, 2);
  line(c, "M-17 0V-40M-5 0V-40M-18-122H18", C.ink, 3);
  c.save(); c.translate(0, -121);
  if (broken) c.rotate(.94 + .055 * sin(t * 2));
  line(c, "M0 0V-64M-36-13H36M-28-25H28M-17-37H17", metal, 4.4);
  for (const i of [-1, 1]) line(c, `M${36 * i} -17v8M${28 * i} -29v8M${17 * i} -41v8`, metal, 2);
  dot(c, 0, -56, 12.7, C.ink);
  dot(c, 0, -56, 10, broken ? C.dead : C.energy);
  if (!broken) {
    dot(c, 0, -56, 7.2, honey);
    for (const i of [-1, 1]) for (let j = 0; j < 2; j++) {
      const r = 19 + j * 12 + call * 8;
      const wave = new Path2D();
      wave.arc(0, -56, r, PI * (.5 + i * .5) - .61, PI * (.5 + i * .5) + .61);
      line(c, wave, wash(navy, .42 + call * .56), 2.8);
    }
    faded(c, call, () => dot(c, 0, -56, 7.2, C.card));
  }
  c.restore();
  const swing = 8 * sin(2 * t);
  line(c, broken ? `M50-149Q62-120 ${53 + swing} -103M44-72Q33-29 55-2` : "M36-134C66-94 22-53 55-2",
    metal, 2.7);
  if (broken) line(c, `M${53 + swing} -103l5 6m-5-6l-3 8M44-72l-4-7m4 7l6-7`, rust, 2);
  c.restore();
}

/** Open jaw up, socket down. The same tool identifies the two repair crews. */
export function spanner(c: Pen, x: number, y: number, angle: number, size: number) {
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(size, size);
  const shape = "M-4-14Q-17-24-7-36L-6-25H6L7-36Q17-24 4-14L4 14A9 9 0 1 1-4 14Z";
  fill(c, shape, honey); line(c, shape, C.ink, 2.6);
  line(c, "M0-12V13", ochre, 2.6);
  dot(c, 0, 22, 4, C.ink);
  c.restore();
}

const side = () => cached("lacquer", () => plate(256, 66, c => {
  c.translate(124, 61);
  const skin = new Path2D("M-119-45Q-16-19 126-56Q114-39 106-21L81-1H-80Q-104-8-119-45Z");
  fill(c, skin, rust);
  c.save(); c.clip(skin);
  bloom(c, 64, -38, 98, 30, C.proton, .74, 3);
  bloom(c, -98, -18, 113, 22, C.ink, .75, 33);
  fill(c, "M-119-21Q0 2 124-32V3H-121Z", wash(C.ink, .47));
  for (let i = 0; i < 6; i++) line(c, `M-118 ${-40 + 6 * i}q109 23 240 -9`, wash(C.ink, .59), .65);
  grain(c, skin, .83);
  c.restore(); line(c, skin, C.ink, 1.74);
  for (let i = 0; i < 2; i++) {
    const d = `M-119 ${-45 + i * 6}Q-16 ${-19 + i * 6} 126 ${-56 + i * 6}`;
    line(c, d, C.ink, 4); line(c, d, honey, 2.2);
  }
  dot(c, 97, -29, 5.1, C.ink); dot(c, 97, -29, 3.3, gold);
  line(c, "M-81-1H86", C.ink, 2);
}));

/** Anchor on the waterline. Leave the middle of the boat open to the sky. */
export function hull(c: Pen, t: number, wake: number) {
  for (let i = 0; i < 14; i++) {
    const v = t * 1.9 + i * 4.1, r = (92 - i * 2.7) * (.86 + .1 * sin(v));
    const x = -r + 12 * sin(v), y = 2 + i * 2.3;
    line(c, `M${x} ${y}q${r} ${2 * cos(v)} ${2 * r} 0`, wash(i % 4 ? navy : rust, .57 - i * .038), 2.6);
  }
  c.drawImage(side(), -124, -61, 256, 66);
  for (let i = 0; i < 8; i++) {
    const x = 91 - i * 23 - 5 * sin(t * 2 + i);
    line(c, `M${x} ${i % 3 * 1.4}q-14 -2 ${-22 - i * 3 * wake} ${sin(t + i)}`, wash(C.water, .85 - .05 * i), 1.45);
  }
  const u = lerp(0, 41, ease(wake, 0, 1)) + 5 * sin(t * 2.2);
  line(c, `M87 0q9 ${-5 - u * .18} 20 -2q-52 9 ${-113 - u} 6`, wash(C.paper, .86), 1.44);
}
