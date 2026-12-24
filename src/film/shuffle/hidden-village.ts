// A winter evening. Farmhouses stand above two bends of a river.
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { berry } from "./hidden-art";
import { C, H, W, cached, drawn, ease, faded, lerp, mix, wash } from "../kit";

const dusk = mix(C.machine, C.membrane, .2), fir = mix(C.ink, C.ok, .24);
const frost = mix(C.paper, dusk, .24), lamplight = mix(C.energy, C.paper, .53);
const homes = [
  [94, 170, .55], [270, 135, .51], [473, 164, .63], [746, 133, .52], [889, 182, .69],
  [194, 265, 1], [374, 244, .73], [604, 267, .87], [822, 293, 1.12],
  [78, 374, 1.22], [316, 384, 1.39], [518, 355, 1.16], [860, 472, 1.61],
  [225, 531, 2.06], [557, 505, 1.73],
];

function pine(c: Pen, x: number, y: number, h: number, rng: () => number) {
  const colour = mix(fir, dusk, .44 * rng());
  line(c, `M${x} ${y}v${-h * .97}`, colour, h * .032);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const w = side * (.065 + i * .022 + .037 * rng()) * h;
      const v = y - h * (1 - i * .129);
      fill(c, `M${x} ${v}q${w * .4} ${.17 * h} ${w} ${.25 * h}l${-w * .4} ${-h * .02}l${w * .13} ${h * .035}L${x} ${v + h * .32}Z`, colour);
      line(c, `M${x} ${v + .08 * h}l${w * .82} ${.15 * h}`, wash(frost, rng() * .53), h * .019);
    }
  }
}

function house(c: Pen, x: number, y: number, s: number, side: number, rng: () => number) {
  c.save();
  c.translate(x, y);
  c.scale(side * s, s);
  const walls = mix(dusk, x % 3 ? C.ink : C.selfish, .18 + .12 * rng()), shade = mix(C.ink, walls, .29);
  bloom(c, -7, -4, 69, 16, dusk, .42, x);
  fill(c, "M-41 -17L-21 -51L-1 -17L-1 7L-41 -2Z", walls);
  fill(c, "M-1 7L44 -8V-31L-1 -18Z", shade);
  fill(c, "M-22 -51L26 -62L50 -32L-1 -15Z", frost);
  line(c, "M-45 -18L-22 -51L26 -62L50 -32L-1 -15L-22 -51M-40 -15V-2L-1 7L44 -8V-29", C.ink, 1.4);
  line(c, "M-18 -48L26 -59M-11 -39L29 -50M36 -45L-6 -31M21 -52V-65", wash(walls, .57), 1.1);
  fill(c, "M16 -46V-65L22 -66V-49Z", shade);
  fill(c, "M-25 1V-16L-19 -15V2Z", shade);
  fill(c, "M-26 -26L-21 -33L-16 -25Z", lamplight);
  line(c, "M-41 -9L-1 1M-39 -5L-1 4M0 -1L44 -15M0 3L44 -11", wash(frost, .24), .63);
  line(c, "M-45 -18L-22 -51L26 -62L50 -32", wash(C.paper, .91), 1.56);
  line(c, "M15 -65L23 -66", C.ink, 2);
  for (const [u, v] of [[-31, -14], [-14, -10], [9, -11], [24, -15], [36, -20]]) {
    if (rng() < .24) continue;
    bloom(c, u, v, 7, 7, C.energy, .23, 77);
    c.fillStyle = lamplight;
    c.fillRect(u - 2.5, v - 3.3, 5, 6.6);
    line(c, `M${u} ${v - 4}v8`, wash(walls, .61), .75);
  }
  c.restore();
}

function valley() {
  return cached("valley", () => plate(W, H, c => {
    const rand = brushRandom(276);
    c.fillStyle = mix(C.paper, C.energy, .32);
    c.fillRect(0, 0, W, H);
    bloom(c, 625, 72, 420, 92, C.proton, .51, 19);
    bloom(c, 556, 49, 212, 48, C.paper, .7, 52);
    bloom(c, 42, -55, 600, 90, dusk, .53, 48);
    for (let j = 0; j < 3; j++) {
      const ridge = new Path2D("M-10 550");
      for (let x = -10; x < 980; x += 2)
        ridge.lineTo(x, 60 + j * 24 + Math.sin(x * .009 + 4 * j) * 25 - (j + 1) * 4 * rand() ** 4);
      ridge.lineTo(980, 550);
      fill(c, ridge, mix(frost, dusk, .31 + .26 * j));
      bloom(c, 375, 115 + j * 20, 480, 43, C.paper, .4, 57 + j);
    }
    const bank = new Path2D("M-20 99Q284 158 556 120T980 150V550H-20Z");
    fill(c, bank, frost);
    c.save();
    c.clip(bank);
    for (let i = 0; i < 26; i++) bloom(c, rand() * W, 130 + rand() * 429, 98 + rand() * 175, 31 + rand() * 77, i % 3 ? dusk : C.paper, .35, i + 215);
    const field = new Path2D("M0 418L273 303L590 321L300 513Z");
    fill(c, field, wash(C.dead, .37));
    const rows = new Path2D();
    for (let i = 0; i < 96; i++) {
      rows.moveTo(-40, 290 + 5 * i);
      rows.lineTo(590, 102 + 5 * i);
    }
    hatch(c, field, rows, wash(C.inkSoft, .3));
    const stream = "M701 104C425 174 874 209 690 329C595 398 722 494 419 604";
    const water = new Path2D(stream + "H643C780 491 692 417 763 324C860 192 491 174 718 104Z");
    line(c, water, wash(C.ink, .45), 6);
    fill(c, water, dusk);
    c.save();
    c.clip(water);
    bloom(c, 679, 231, 181, 230, lamplight, .63, 32);
    for (let i = 0; i < 540; i++) {
      const y = 150 + rand() * 400;
      line(c, `M${565 + 210 * rand()} ${y}h${rand() * 61}`, wash(y < 280 ? lamplight : frost, rand() * .57), rand() * 2);
    }
    c.restore();
    const lane = new Path2D("M348 573C392 396 109 396 362 305S615 81 -40 190M-20 354L223 387Q392 470 623 308L810 355Q930 379 977 359");
    line(c, lane, wash(dusk, .51), 10);
    line(c, lane, wash(frost, .93), 6);
    line(c, "M673 321L794 351", C.inkSoft, 14);
    line(c, "M673 321L794 351", C.dead, 10);
    for (let j = 0; j < 21; j++) line(c, `M${675 + j * 5.8} ${316 + 1.44 * j}l-2 10`, wash(C.ink, .74), .85);
    c.lineWidth = 20;
    const scale = c.getTransform().a;
    for (let i = 0; i < 236; i++) {
      const x = W * rand(), y = 117 + rand() * 426;
      if (c.isPointInPath(water, x * scale, y * scale) || c.isPointInStroke(water, x * scale, y * scale)) continue;
      if (c.isPointInStroke(lane, x * scale, y * scale)) continue;
      if (homes.some(([u, v, s]) => Math.hypot(x - u, y - v) < 50 * s)) continue;
      pine(c, x, y, (15 + .12 * (y - 80)) * (.26 + rand() * .83), rand);
      c.lineWidth = 20;
    }
    c.restore();
    homes.forEach(([x, y, s], i) => house(c, x, y, s, i % 2 ? -1 : 1, rand));
    for (let i = 0; i < 32; i++) pine(c, (i % 2 ? 0 : W) + 163 * (rand() - .5), 582, 90 + rand() * 153, rand);
    const all = new Path2D();
    all.rect(0, 0, W, H);
    grain(c, all, .28);
  }));
}

export function village(c: Pen, t: number, ties: number) {
  c.drawImage(valley(), 0, 0, W, H);
  homes.forEach(([x, y, s], i) => {
    if (i % 3 === 0) return;
    c.save();
    c.translate(x, y);
    c.scale(i % 2 ? -s : s, s);
    const wind = i % 2 ? -1 : 1;
    for (let j = 0; j < 13; j++) {
      const f = (j / 13 + t * .14 + i * .19) % 1;
      dot(c, 19 + (21 + 4 * Math.sin(t + i + j)) * wind * f, -67 - 43 * f, 1 + 8 * f, wash(C.paper, .19 * Math.sin(f * Math.PI)));
    }
    c.restore();
  });
  const links = [[6, 2], [6, 5], [6, 10], [6, 7], [2, 1], [5, 9], [10, 11], [7, 8], [2, 3], [5, 0], [10, 13], [11, 14], [8, 12], [3, 4]];
  links.forEach(([a, b], i) => {
    const reach = ease(ties, .047 * i, .37);
    if (reach === 0) return;
    const [x, y, s] = homes[a], [u, v, r] = homes[b];
    const path = new Path2D();
    path.moveTo(x, y - 34 * s);
    if (Math.abs(x - u) < 80) path.quadraticCurveTo(x + 89, (y + v) / 2 - 72, u, v - 34 * r);
    else path.quadraticCurveTo(lerp(x, u, .55), Math.min(y, v) - 109, u, v - 34 * r);
    drawn(c, path, Math.hypot(u - x, v - y) + 91, reach, C.paper, 3.7);
    drawn(c, path, Math.hypot(u - x, v - y) + 91, reach, berry, 1.65);
  });
  homes.forEach(([u, v, r], house) => {
    const joined = links.findIndex(([, b]) => b === house);
    faded(c, ease(ties, joined < 0 ? 0 : .047 * joined + .16, .19), () => {
      dot(c, u, v - 34 * r, 6, C.paper);
      dot(c, u, v - 34 * r, 4, berry);
    });
  });
}
