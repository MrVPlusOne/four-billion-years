// A plan view. The same family of curves cuts the channels through the
// reed beds and carries the moving flecks of foam out across the plain.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, W, H, cached, camera, ground, lerp, mix, wash } from "../kit";
import { glide } from "../origami/sickle-art";

const { sin, cos, floor } = Math;
const rush = mix(C.membrane, C.ok, .32);
const shallows = mix(rush, C.paper, .46);
const deep = mix(rush, C.ink, .31);
const reed = mix(C.ok, C.energy, .47);
const sedge = mix(C.ok, C.ink, .28);

function stream(x: number, i: number) {
  const a = floor((i + 4) / 9), b = floor((i + 1 - 9 * a) / 3), d = i - 9 * a - 3 * b;
  const open = glide(x, 158 + 47 * a, 479 + 45 * a);
  const branch = glide(x, 333 + a * 59 - b * 34, 650 + a * 37 + b * 12);
  const rivulet = glide(x, 461 - 77 * cos(i * .73), 842 + 55 * sin(i * 4));
  const bed = 257 + 41 * cos(x / 69 - 1.9) + 17 * sin(x / 53 + .3);
  const bend = lerp(bed, 264 + 39 * sin(x / 47 + a * 39) + 24 * cos(x / 121 + a * 7)
    + 15 * sin(x / 29 + a * 6), open);
  return bend + a * open * 201 + (b * 68 + 22 * sin(x / 37 + b * 4 + a)) * branch
    + (d * 22 + 12 * sin(.045 * x + i * 3) + 6 * cos(.098 * x + i * 4)) * rivulet;
}

function width(x: number, i: number) {
  const big = glide(x, 184, 418), little = glide(x, 350, 576), fine = glide(x, 494, 821);
  return (57 - 29 * big - 15 * little - 7 * fine) * (1 + .115 * sin(x * .037 + i) + .24 * fine * cos(x * .074 + 2 * i));
}

function channel(i: number, extra: number) {
  const bed = new Path2D();
  for (const side of [1, -1]) for (let n = 0; n <= 256; n++) {
    const x = (side > 0 ? n : 256 - n) * 4 - 28;
    const bank = 1.5 * sin(.27 * x + i) + .75 * cos(.81 * x + i);
    bed.lineTo(x, stream(x, i) + side * (width(x, i) + extra + bank));
  }
  bed.closePath();
  return bed;
}

function marshland(p: Pen) {
  p.drawImage(ground(), 0, 0, W, H);
  const random = brushRandom(9117);
  const meadow = mix(C.energy, C.paper, .54);
  const earth = mix(C.energy, C.ink, .49);
  const plants = [reed, sedge, C.ok, meadow, C.energy, earth];
  // Swards of fine leaves, the darker clumps and the grain of the silt.
  for (let i = 0; i < 255; i++) {
    const x = W * random(), y = H * random();
    bloom(p, x, y, 33 + 122 * random(), 23 + 62 * random(),
      plants[floor(random() * 6)], .1 + .18 * random(), 132 + i);
  }
  for (let i = 0; i < 2950; i++) {
    const x = W * random(), y = H * random(), r = random() ** 2 * 24 + 3;
    const ink = plants[floor(random() * 6)];
    const patch = new Path2D();
    for (let j = 0; j < 9; j++) {
      const a = j * 2.32, u = x + r * .75 * sin(a), v = y + r * .47 * cos(a);
      patch.moveTo(u, v);
      patch.quadraticCurveTo(u + r * .6, v - r * .27, u + r * 1.4, v - r * .32);
    }
    line(p, patch, wash(ink, random() * .43 + .1), .4 + random());
  }
  for (let j = 0; j < 2600; j++) {
    const x = random() * W, y = random() * H, r = .9 + random() * 7;
    const path = new Path2D();
    for (let i = -3; i <= 3; i++) {
      const u = x + r * .18 * i, v = y + r * random() * .45;
      path.moveTo(u, v); path.quadraticCurveTo(u, y - r * .72, u + i * r * .24, y - random() * r * 1.52);
    }
    line(p, path, wash(j % 3 ? sedge : meadow, .36 + .32 * random()), .73);
    if (j % 7 === 0) dot(p, x, y - r * .81, r / 5, earth);
  }
  grain(p, new Path2D("M0 0H960V540H0Z"), .86);
}

function river() {
  return cached("reed beds", () => plate(W, H, p => {
    marshland(p);
    const random = brushRandom(185);
    const water = new Path2D(), edge = new Path2D();
    for (let i = -13; i <= 13; i++) {
      water.addPath(channel(i, 0));
      edge.addPath(channel(i, 3 + 2 * sin(i * 7)));
    }
    fill(p, edge, wash(sedge, .42));
    // Meandering creeks run back and forth between the wider arms.
    for (let i = -13; i < 13; i++) {
      const path = new Path2D();
      const start = 280 + random() * 297;
      const phase = random() * 6.28, slope = 14 + random() * 24;
      for (let x = start; x < 995; x += 3) {
        const k = glide(x, start, start + 135);
        const y = .5 * (stream(x, i) + stream(x, i + 1));
        const bend = slope * sin(x / 37 + phase) + 8 * sin(x / 14 + phase) + 3 * cos(x / 8);
        path.lineTo(x, lerp(stream(x, i), y + bend, k));
      }
      const w = 1.2 + random() * 2.9;
      line(p, path, wash(sedge, .57), w + 2.9);
      line(p, path, mix(shallows, rush, .06), w);
    }
    line(p, water, wash(deep, .7), 2);
    fill(p, water, shallows);
    p.save(); p.clip(water);
    for (let i = -9; i <= 9; i += 9) {
      const thread = new Path2D();
      for (let x = -10; x <= 970; x += 4) thread.lineTo(x, stream(x, i));
      line(p, thread, wash(rush, .41), 41);
      line(p, thread, wash(deep, .22), 24);
    }
    for (let i = 0; i < 71; i++) {
      const x = W * random(), j = floor(random() * 27) - 13;
      bloom(p, x, stream(x, j), 72 + 49 * random(), 32 + 29 * random(), i % 4 ? rush : C.water, .15, i + 77);
    }
    for (let i = 0; i < 920; i++) {
      const j = floor(random() * 27) - 13, path = new Path2D();
      const x = W * random() - 50, lane = 2 * random() - 1, length = 9 + 83 * random();
      for (let u = x; u < x + length; u += 3) path.lineTo(u, stream(u, j) + lane * width(u, j));
      line(p, path, wash(i % 4 ? C.paper : deep, .12 + random() * .32), .38 + random() * .91);
    }
    grain(p, water, .5);
    p.restore();
    // Clumps of reeds stand just inside the bank. The channel opens where
    // two currents meet, so leave those junctions clear.
    for (let i = 0; i < 880; i++) {
      const x = W * random(), j = floor(random() * 27) - 13;
      const side = i % 2 ? 1 : -1;
      const y = stream(x, j) + side * (width(x, j) + 4 + 9 * random());
      if (p.isPointInPath(water, x * p.getTransform().a, y * p.getTransform().d)) continue;
      const blades = new Path2D(), height = 4 + random() * 7;
      for (let k = -3; k <= 3; k++) {
        blades.moveTo(x, y); blades.quadraticCurveTo(x + k, y - height * .64, x + 2.3 * k, y - random() * height);
      }
      line(p, blades, wash(i % 3 ? sedge : C.energy, .63), .82);
    }
  }));
}

// Equal intervals of the clock are farther apart upstream. Retain a trickle
// even in the smallest arm. The length of a streak uses that same clock.
function current(s: number) {
  if (s < 275) return s;
  const u = s - 275;
  return 275 + 203 * (1 - Math.exp(-u / 249)) + .185 * u;
}

export function marsh(c: Pen, t: number, spread: number) {
  const zoom = lerp(2.97, 1, spread);
  camera(c, W / (2 * zoom), lerp(279, 270, spread), zoom, () => {
    c.drawImage(river(), 0, 0, W, H);
    const random = brushRandom(10255);
    for (let i = 0; i < 330; i++) {
      const j = floor(27 * random()) - 13, lane = random() * 1.67 - .83;
      const s = ((t * 186 + random() * 3130) % 3130) - 55;
      const path = new Path2D(), length = 13 + random() * 36;
      for (let n = 0; n <= 20; n++) {
        const x = current(s + length * n / 20);
        path.lineTo(x, stream(x, j) + lane * width(x, j) + .68 * sin(x * .25 + i));
      }
      line(c, path, wash(C.card, .48 + random() * .48), .9 + random() * 1.42);
    }
  });
}
