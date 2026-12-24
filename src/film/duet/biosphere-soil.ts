// Through a pore in the soil to the adjacent concrete. Depth and magnification
// are compressed so the roots, microbes and mineral deposits can share the cut.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { bacterium } from "../cells";
import { C, H, W, cached, clamp, ease, faded, lerp, mix, say, wash } from "../kit";
import { carbonDioxide, oxygen } from "../membrane";
import { stalk } from "../symbiosis/corn-art";
import { sky } from "./biosphere-art";
import type { Plan } from "./biosphere";

const { PI, sin, cos } = Math;
const sand = mix(C.proton, C.paper, .72), clay = mix(C.energy, C.proton, .54);
const loam = mix(clay, C.ink, .53), blue = mix(C.machine, C.ink, .42);
const chalk = mix(C.energy, C.paper, .72);
const wall = new Path2D("M677 65H907V545H677Z");

function stone(c: Pen, x: number, y: number, size: number, rng: () => number, pigment: string) {
  const path = new Path2D();
  const sides = 5 + Math.floor(rng() * 6);
  for (let i = 0; i < sides; i++) {
    const a = i * PI * 2 / sides, r = size * (.52 + rng() * .61);
    path.lineTo(x + r * cos(a), y + r * .69 * sin(a));
  }
  path.closePath();
  fill(c, path, pigment);
  line(c, path, wash(C.ink, .42), .92);
}

function concrete(c: Pen) {
  const rng = brushRandom(197);
  c.save(); c.clip(wall);
  fill(c, wall, mix(C.machine, C.ink, .24));
  bloom(c, 690, 349, 64, 259, C.water, .24, 19);
  bloom(c, 860, 469, 84, 302, C.ink, .41, 27);
  for (let j = 0; j < 160; j++) {
    const x = 672 + 248 * rng(), y = 82 + 472 * rng();
    stone(c, x, y, 4 + 22 * rng() ** 2, rng, mix(blue, C.dead, .63 * rng()));
  }
  for (let i = 0; i < 720; i++) dot(c, 676 + 237 * rng(), 73 + 489 * rng(), rng() * 2.3, wash(i % 3 ? C.water : C.ink, .22));
  fill(c, "M672 75H925V146H672Z", wash(blue, .88));
  grain(c, wall, .78); c.restore();
  line(c, wall, C.ink, 3);
  const cap = "M663 79V53H919V79Z";
  fill(c, cap, C.dead); line(c, cap, C.ink, 2);
  line(c, "M666 57H916M681 81V540", C.paper, 3);
  line(c, "M896 82V540", wash(C.ink, .58), 6);
}

function roots(c: Pen) {
  const rng = brushRandom(824);
  for (let j = 0; j < 8; j++) {
    const x = 104 + rng() * 23, y = 178;
    const reach = 194 * sin(3 * j + 1), h = 181 + 231 * rng();
    const path = new Path2D();
    path.moveTo(x, y);
    for (let i = 0; i < 19; i++) {
      const u = (i + 1) / 19, a = x + reach * (.6 * sin(2.5 * u) + .37 * u) + 7 * sin(j + i);
      const b = y + h * u, w = 65 * (rng() - .5);
      line(c, `M${a} ${b}q${w * .43} -1 ${w} 26`, chalk, 1.24);
      path.lineTo(a, b);
    }
    line(c, path, loam, 5.8); line(c, path, chalk, 3.47);
  }
}

function cut() {
  return cached("under the crops", () => plate(W, H, c => {
    const rng = brushRandom(251);
    sky(c, 0);
    const pane = "M0 0H875V85H705V540H0Z";
    fill(c, pane, mix(C.paper, C.energy, .13));
    c.save(); c.clip(new Path2D(pane));
    bloom(c, 188, 174, 412, 154, C.energy, .26, 18);
    bloom(c, 586, 15, 383, 160, C.membrane, .15, 55);
    for (let i = 0; i < 5; i++) {
      line(c, `M${54 + i * 197} 0l-127 220`, wash(C.card, .47), 9);
    }
    line(c, "M0 130H715", wash(C.card, .59), 7);
    const sill = "M840 0H878V63H840Z";
    fill(c, sill, C.dead); line(c, sill, blue, 3);
    stalk(c, 47, -90, .52, -.24, 0, true);
    stalk(c, 114, -293, .91, .05, 0);
    const soil = new Path2D("M-4 176Q81 161 151 186T315 211Q419 182 512 216T704 203V545H-4Z");
    fill(c, soil, sand); c.clip(soil);
    bloom(c, 110, 391, 196, 300, loam, .81, 71);
    bloom(c, 437, 533, 236, 98, clay, .6, 23);
    bloom(c, 489, 351, 191, 167, C.paper, .57, 9);
    for (let i = 0; i < 240; i++) {
      const x = 710 * rng(), y = 153 + rng() * 393;
      const r = x < 242 || y > 479 || y < 238 ? 5 + 31 * rng() : 3 + 8 * rng();
      stone(c, x, y, r, rng, mix(loam, sand, rng() * .89));
    }
    roots(c);
    bloom(c, 404, 415, 137, 44, C.paper, .86, 31);
    for (let j = 0; j < 2030; j++) dot(c, rng() * 706, 175 + rng() * 370, rng() * 1.5, wash(loam, .42));
    grain(c, soil, .61); line(c, soil, loam, 4);
    c.restore(); concrete(c);
  }));
}

// A rhombohedron of calcite grows at each site where carbon is fixed.
function calcite(c: Pen, x: number, y: number, size: number, angle: number, light: number) {
  if (size <= .01) return;
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(size / 30, size / 30);
  const edge = mix(blue, C.ink, .65);
  const shapes = ["M0 0L-16-7L-1-15L15-8Z", "M0 0L-16-7L-10 13L6 21Z", "M0 0L15-8L21 13L6 21Z"];
  const shades = [mix(chalk, C.card, light), mix(chalk, blue, .46), mix(C.dead, C.water, light)];
  shapes.forEach((shape, i) => { fill(c, shape, shades[i]); line(c, shape, edge, .84); });
  line(c, "M-15-7L0 0L15-8M0 0L6 20", C.card, 1.8);
  line(c, "M-11 4L2 11M-10 7L4 14", wash(edge, .5), .75);
  c.restore();
}

/** The same cut at the scale of the building, including its concrete floor. */
export function foundation(c: Pen, t: number, bright: number) {
  c.drawImage(cached("footing", () => plate(790, 154, q => {
    q.translate(-90, -320);
    const footing = new Path2D("M95 418H733V323H760V418H878V453H95Z");
    fill(q, footing, blue); line(q, footing, C.water, 1.9);
    q.clip(footing);
    const rng = brushRandom(517);
    for (let i = 0; i < 520; i++) {
      const x = 94 + 792 * rng(), y = 417 + 37 * rng();
      stone(q, x, y, 1 + 8 * rng(), rng, mix(blue, C.dead, .61 * rng()));
    }
    grain(q, footing, .6);
  })), 90, 320, 790, 154);
  for (const [x, y] of [[742, 355], [749, 396], [741, 427], [667, 433], [516, 429], [430, 432], [291, 432], [155, 430]]) {
    for (let j = 0; j < 6; j++) {
      const a = x + j * 2.39;
      const r = 4 + 5 * bright + 3 * sin(a);
      calcite(c, x + (y < 416 ? 6 : 16) * sin(a), y + 6 * cos(a), r, a, .54 + .46 * cos(a + t));
    }
  }
}

const colony = [
  [400, 321, 203, -.3], [243, 267, 96, .59], [582, 427, 106, -.29],
  [228, 397, 94, 1.18], [135, 316, 65, -.74], [127, 234, 56, .27],
  [322, 498, 104, -.22], [553, 514, 88, .44], [77, 376, 111, -.44], [404, 548, 124, -.22],
  [47, 275, 61, -.91], [162, 467, 54, 1.8], [630, 485, 63, .37], [448, 492, 72, -.8],
];

function microbes(c: Pen, t: number, p: Plan) {
  const use = ease(t, p.use, .55), more = ease(t, p.more, .7);
  const slow = ease(t, p.out, .81);
  for (const [i, [x, y, r, a]] of colony.entries()) {
    bacterium(c, x + 3 * sin(t * 1.5 + i), y + 2 * cos(t + i), r,
      { t: t + i, angle: a + .056 * sin(t + 7 * i), bend: .22 * sin(i), cut: i < 3 ? 1 : .3,
        colour: i % 3 === 1 ? mix(C.ok, C.membrane, .45) : C.ok });
  }
  // Follow the pairs from the air into several cells at different depths.
  const time = Math.max(0, t - p.use);
  const targets = [[468, 450, 297], [390, 353, 338], [632, 591, 419],
    [430, 399, 316], [516, 455, 300], [553, 553, 430]];
  targets.forEach(([from, x, y], i) => {
    const u = (time * .62 + .395 * i) % 1;
    const px = lerp(from, x, u) + 11 * sin(9 * u + i) + 6 * cos(17 * u);
    const show = (i < 3 ? use : more) * (1 - slow) * ease(u, 0, .15) * (1 - ease(u, .83, .17));
    faded(c, show, () => oxygen(c, px, lerp(112, y, u), 11.4, { angle: i + u * 3.7 }));
  });
}

function exchange(c: Pen, t: number, p: Plan) {
  if (t < p.carbon) return;
  // Some CO₂ returns to the air. Keep that plume clear of its name above.
  for (let i = 0; i < 3; i++) {
    const elapsed = (t - p.carbon) / 2.26 - i / 3;
    if (elapsed <= 0) continue;
    const u = elapsed % 1;
    const x = lerp(413, 242 + i * 13, u) + 13 * sin(u * 6 + i);
    const show = ease(u, 0, .1) * (1 - ease(u, .84, .16));
    const diverted = i === 0 ? 0 : ease(t, p.sink, .91);
    faded(c, show * (1 - diverted), () =>
      carbonDioxide(c, x, 297 - 166 * u, 10.7, { angle: .58 * sin(u * 5 + i) }));
  }
  // Follow individual molecules to separate pores. The gas disappears
  // and a solid remains at the same spot as the next molecule arrives.
  const sites = [[738, 283, -101], [794, 380, 12], [769, 191, -75], [724, 430, -19]];
  const first = Math.max(p.sink + .84, p.wall + .32);
  sites.forEach(([x, y, arc], i) => {
    const struck = lerp(first, Math.max(first + 1.5, p.stay + .56), i / (sites.length - 1));
    const depart = Math.max(p.carbon, struck - 1.63);
    const u = clamp((t - depart) / (struck - depart));
    const fixed = ease(t, struck - .12, .51);
    const px = lerp(465, x, u);
    const py = lerp(302, y, u) + arc * sin(PI * u) + 10 * sin(4 * PI * u);
    faded(c, ease(u, 0, .16) * (1 - ease(u, .91, .09)), () => {
      c.translate(px, py); c.rotate(i + u * 2.5);
      line(c, "M-18 0H18", wash(C.paper, .9), 27.5);
      carbonDioxide(c, 0, 0, 12);
    });
    for (let j = 0; j < 8; j++) {
      const s = 16 + 22 * (j === 7 ? 1 : .52 * cos(4 * j + i));
      const a = j * 2.36 + i, r = j === 7 ? 0 : 22 + 9 * cos(i + j);
      calcite(c, x + r * sin(a), y + r * cos(a), fixed * s, a, .5 + .47 * sin(t + i + j));
    }
  });
}

export function section(c: Pen, t: number, p: Plan, inside: number) {
  faded(c, inside, () => {
    c.drawImage(cut(), 0, 0, W, H);
    microbes(c, t, p);
    exchange(c, t, p);
    const weight = 650, size = 25;
    say(c, tr("土里的微生物", "Soil microbes"), 399, 414, { size, weight, alpha: 1 - ease(t, p.out) });
    const out = ease(t, p.carbon);
    faded(c, 1 - ease(t, p.carbon - .37, .38), () => {
      oxygen(c, 385, 76, 15, { angle: -.34 });
      say(c, tr("氧气", "Oxygen"), 437, 78, { weight, size: 28, halo: false, align: "left" });
    });
    faded(c, out, () => {
      carbonDioxide(c, 371, 76, 14, { angle: -.18 });
      say(c, tr("二氧化碳", "Carbon dioxide"), 425, 78, { weight, size: 26, halo: false, align: "left" });
    });
    say(c, tr("水泥墙", "Concrete wall"), 792, 112, { size, weight, color: C.paper, halo: false, alpha: ease(t, p.wall) });
  });
}
