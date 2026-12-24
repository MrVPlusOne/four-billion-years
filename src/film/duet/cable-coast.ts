// A section through the two headlands. The nearest tower has its own
// projection: as we climb, the singers recede into the distance behind it.
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, faded, ground, lerp, mix, wash } from "../kit";

const slate = mix(C.machine, C.ink, .48), blue = mix(C.membrane, slate, .57);
const sea = mix(blue, C.ok, .19), granite = mix(slate, C.dead, .57);
const honey = mix(C.energy, C.paper, .64), peach = mix(C.proton, C.paper, .56);
const grass = mix(C.ok, C.energy, .42);

function sky() {
  return cached("strait", () => plate(1440, 880, c => {
    c.translate(440, 261);
    c.drawImage(ground("water"), -440, -261, 1440, 880);
    const rand = brushRandom(907);
    // The last light is caught between the sea and a bank of cloud.
    bloom(c, 488, 255, 347, 84, peach, .73, 12);
    bloom(c, 463, 272, 237, 62, honey, .87, 6);
    for (let i = 0; i < 23; i++) {
      const x = rand() * 1340 - 360, y = rand() * 209 - 160;
      bloom(c, x, y, 255 + 152 * rand(), 166, i % 2 ? slate : blue, .29, 53 + i);
    }
    for (let i = 0; i < 60; i++) {
      const x = rand() * 1340 - 360, y = 169 + rand() * 104;
      bloom(c, x, y, 46 + 159 * rand(), 3 + 14 * rand(), i % 3 ? slate : C.paper, .14, 73 + i);
    }
    const hill = new Path2D("M-451 148L24 164L150 190L240 246L301 232L339 249L377 250L435 285L462 289L593 286L670 244L692 249L766 197L803 205L981 115V319H-451Z");
    fill(c, hill, wash(slate, .27));
    fill(c, "M-451 171L158 223L229 264L349 277L388 305L587 307L666 278L705 268L777 213L810 224L981 192V317H-451Z", wash(blue, .32));
    for (let j = 0; j < 9; j++) bloom(c, 960 * rand(), 307, 203, 28, C.water, .23, j + 41);
    for (let i = 0; i < 9; i++) bloom(c, 477, 289, 325 - 11 * i, 32, C.water, .17, 122 + i);
    const water = new Path2D("M-451 353Q495 244 990 330V598H-451Z");
    fill(c, water, mix(sea, C.water, .48));
    c.save(); c.clip(water);
    bloom(c, 485, 310, 124, 67, honey, .65, 15);
    bloom(c, 422, 443, 690, 112, sea, .67, 2);
    for (let j = 0; j < 490; j++) {
      const x = rand() * 1340 - 360, y = 312 + rand() * 253;
      line(c, `M${x} ${y}q${rand() * 26} -2 ${4 + rand() * 38} 0`, wash(j % 3 ? C.water : blue, rand() * .49), .3 + rand() * 1.4);
    }
    c.restore();
    const depth = new Path2D("M-451 383Q314 388 426 382T990 382V599H-451Z");
    fill(c, depth, mix(sea, C.ink, .23));
    c.save(); c.clip(depth);
    for (let i = 0; i < 16; i++) bloom(c, 136 + rand() * 832, 370, 40 + rand() * 99, 69, C.water, .074, 91 + i);
    bloom(c, 562, 550, 673, 96, C.ink, .54, 3);
    c.restore();
    line(c, depth, wash(C.paper, .8), 1.8);
    for (let j = 0; j < 260; j++) {
      const a = 360 + 247 * rand(), b = 376 + 12 * rand();
      line(c, `M${a} ${b}q3 1 ${1 + 15 * rand()} ${rand() * 2 - 1}`, wash(C.paper, .57 * rand()), .94);
    }
    const all = new Path2D(); all.rect(-440, -261, 1440, 880);
    grain(c, all, .18);
  }));
}

export function strait(c: Pen, t: number, age: number, close: number) {
  const z = 1 - .30 * close;
  c.translate(960 * (1 - z), 158 * close);
  c.scale(z, z);
  c.drawImage(sky(), -440, -261, 1440, 880);
  const y = 207 + 57 * age + 3 * Math.sin(.24 * t);
  dot(c, 480, y, 28, honey);
  dot(c, 480, y, 26, C.paper);
  for (let i = 0; i < 7; i++) {
    const x = 296 + i * 29 + 17 * Math.sin(t * .16 + i * 9);
    line(c, `M${x} ${233 + i * 10}q42 1 124 -1`, wash(granite, .32), 1.3 + i % 3);
  }
  const rand = brushRandom(340);
  for (let i = 0; i < 96; i++) {
    const k = rand();
    const x = 478 + (rand() - .5) * (i % 2 ? 460 : 50 + k * 61);
    const u = Math.sin(1.12 * t + 6 * k + i * 21);
    const h = 312 + k * 71 + u * k * 1.9;
    line(c, `M${x + 4 * u} ${h}q5 -1 ${9 + 6 * u + 12 * k} 0`, wash(i % 2 ? C.water : C.paper, .42 + .29 * u), .78 + k);
  }
  faded(c, age, () => {
    c.drawImage(cached("squall", () => plate(1440, 558, q => {
      for (let i = 0; i < 21; i++) bloom(q, i * 73, 193, 311, 198, i % 2 ? sea : C.ink, .16, 29 + i);
    })), -440, -261, 1440, 558);
  });
}

const ridge = "M-451 203L-12 203L15 221L26 217L32 240L56 246L95 243L120 246L136 262Q170 266 197 259L214 286L226 296L273 294L300 329Q334 334 367 327L376 350L364 369L371 378";

function rocks(side: number) {
  return cached("headland" + side, () => plate(850, 431, c => {
    c.translate(451, -181);
    const rand = brushRandom(side + 957);
    const wall = ridge + (side > 0
      ? "L384 410L362 436L365 457L323 489L309 535L274 555L244 591"
      : "L377 406L361 433L375 453L358 472L356 501L293 538L281 592");
    const cliff = new Path2D(wall + "H-451Z");
    fill(c, cliff, granite);
    c.save(); c.clip(cliff);
    for (let j = 0; j < 24; j++) {
      const x = rand() * 650 - 250, y = 210 + rand() * 346;
      bloom(c, x, y, 106, 70, j % 3 ? slate : honey, .48, j + 30);
    }
    for (let j = 0; j < 50; j++) {
      const x = rand() * 613 - 241, y = 122 + 351 * rand(), w = 38 * rand();
      const d = new Path2D(`M${x} ${y}l${w} -6l-6 23l-16 19l-4 22l-59 75l39 -116Z`);
      fill(c, d, wash(j % 4 ? C.ink : C.paper, .08 + rand() * .16));
      const cuts = new Path2D();
      for (let i = 0; i < 21; i++) {
        cuts.moveTo(x + 6 + 3.26 * i, y);
        cuts.lineTo(x + 3.26 * i - 57, y + 108);
      }
      hatch(c, d, cuts, wash(C.ink, .34));
    }
    // Seams of lighter rock taper away inland.
    for (let i = 0; i < 32; i++) {
      const x = 377 - rand() ** 2 * 291, y = 266 + rand() * 295, h = 13 + rand() * 39;
      const shape = `M${x + 12} ${y - h}l-18 ${h}l-11 7l3 6l-13 23l-37 14l-8 23`;
      line(c, shape, wash(C.ink, .31), .76 + rand() * 1.9);
      line(c, `M${x + 9} ${y - h}l-20 ${h}l-8 4`, wash(honey, .38), 1.7);
    }
    line(c, ridge, wash(grass, .7), 24);
    line(c, ridge, wash(honey, .82), 6);
    fill(c, "M-451 384H394V590H-451Z", wash(sea, .62));
    grain(c, cliff, .27);
    c.restore();
    line(c, wall, C.inkSoft, 1.9);
    for (const [x, y] of [[48, 245], [131, 262], [218, 296], [300, 329]]) {
      for (let i = 0; i < 64; i++) {
        const a = x + rand() * 62, b = (rand() - .5) * 7, h = rand() ** 2 * 12;
        line(c, `M${a} ${y + 2}q1 ${-h * .81} ${b} ${-h}`, i % 3 ? grass : C.inkSoft, 1);
      }
    }
    for (let j = 0; j < 45; j++) {
      const x = 375 + 8 * (rand() - .5), y = 381 + 4 * rand();
      line(c, `M${x} ${y}q${rand() * 13} ${-6 - 19 * rand()} ${rand() * 21} 0`, wash(C.paper, .57), .83);
    }
  }));
}

export function shore(c: Pen, side: number, age: number) {
  c.drawImage(rocks(side), -451, 181, 850, 431);
  faded(c, age, () => {
    c.drawImage(cached("lichen" + side, () => plate(398, 196, q => {
      for (const [x, y] of [[47, 245], [136, 262], [222, 296], [304, 329]]) {
        moss(q, x, y - 200, 60, 42, x + side);
      }
    })), 0, 200, 398, 196);
  });
}

export function moss(c: Pen, x: number, y: number, w: number, h: number, seed: number) {
  const rand = brushRandom(seed);
  const ivy = mix(C.ok, C.ink, .42);
  for (let i = 0; i < w * .38; i++) {
    const a = x + rand() * w, b = y + (.14 + .84 * rand() ** 2) * h, bend = rand() * 15 - 8;
    line(c, `M${a} ${y}q${bend} 0 ${bend} ${b - y}`, ivy, 1.2);
    for (let v = 0; v < b - y; v += 2.7) {
      const r = 1 + rand() * 3, u = a + bend * Math.sqrt(v / (b - y));
      const dx = (rand() > .5 ? -1 : 1) * r;
      const p = new Path2D(`M${u} ${y + v}q${1.8 * dx} -1 ${dx} ${r * 2.3}q${-1.8 * dx} -1 ${-dx} ${-r * 2.3}Z`);
      fill(c, p, mix(ivy, grass, rand()));
      if (r > 2) line(c, p, wash(ivy, .58), .43);
    }
    bloom(c, a, y - 1 + 6 * rand(), 4 + 6 * rand(), 5 + rand() * 5, mix(grass, ivy, rand()), .87, seed + i);
    for (let j = 0; j < 8; j++) dot(c, a + 10 * rand() - 5, y - 6 + rand() * 7, 1.5 * rand(), mix(grass, honey, rand()));
  }
}

// The far endpoint recedes with its shore. The near endpoint stays fixed
// to the bottom collar, in the larger tower's coordinates.
export function channel(close: number) {
  const z = 1 - .30 * close;
  const x = (81.52 + (316 - 81.52) * close - 960 * (1 - z)) / z;
  const y = (159.72 + (373 - 159.72) * close - 158 * close) / z;
  return `M${x} ${y}C${x} ${lerp(386, 371, close)} 178 393 303 430C426 469 547 469 669 430C790 391 878.48 350 878.48 159.72`;
}
export const copper = mix(C.energy, C.proton, .53);

const route = document.createElementNS("http://www.w3.org/2000/svg", "path");
route.setAttribute("d", channel(0));

export function current(c: Pen, at: number) {
  for (const k of [at, 1 - at]) {
    const { x, y } = route.getPointAtLength(k * route.getTotalLength());
    dot(c, x, y, 8, C.ink);
    dot(c, x, y, 6.4, C.paper);
  }
}

// The colony at the foot of one tower, with the other shore lost in mist.
export function foreground(c: Pen) {
  c.drawImage(cached("colony", () => plate(960, 540, q => {
    for (let i = 0; i < 12; i++) bloom(q, 111 * i, 149, 267, 224, C.water, .24, i + 21);
    bloom(q, 523, 240, 248, 102, honey, .4, 49);
    const hill = new Path2D("M0 263L137 237L229 255L270 253L367 290L406 294L495 351L604 318L764 330L910 258L960 227V414H0Z");
    fill(q, hill, wash(slate, .21));
    grain(q, hill, .16);
    const rim = "M-30 390Q162 403 284 384L332 402L348 398L391 437L415 441L446 482L508 493L566 433L595 435L644 416L817 408L860 379L997 368";
    const shelf = new Path2D(rim + "V570H-30Z");
    fill(q, shelf, granite);
    const rand = brushRandom(88);
    q.save(); q.clip(shelf);
    for (let i = 0; i < 34; i++) bloom(q, rand() * 960, 479, 64, 95, i % 2 ? slate : C.paper, .32, i + 95);
    for (let i = 0; i < 69; i++) {
      const x = rand() * 960, y = 378 + 158 * rand();
      const d = `M${x} ${y}l54 -15l-27 42l-7 5l-65 84l24 -68Z`;
      fill(q, d, wash(i % 4 ? slate : honey, rand() * .41));
      line(q, d, wash(C.ink, .21), .73);
    }
    line(q, rim, grass, 37);
    line(q, rim, honey, 5);
    grain(q, shelf, .52);
    q.restore();
    for (const [x, y, w] of [[280, 389, 23], [391, 439, 22], [560, 439, 47], [864, 382, 96]]) {
      moss(q, x, y, w, 42, x);
      for (let j = 0; j < w; j++) {
        const a = x + w * rand(), dy = 7 + 41 * rand() ** 2, bend = 8 - 19 * rand();
        line(q, `M${a} ${y + 7}q0 -11 ${bend} ${-dy}`, mix(C.ink, grass, rand()), 1.5);
        if (dy > 32) {
          line(q, `M${a + bend} ${y + 7 - dy}l${bend * .4} -9`, slate, 4);
          line(q, `M${a + bend} ${y + 7 - dy}l${bend * .4} -9`, honey, 2.6);
        }
      }
    }
  })), 0, 0, 960, 540);
}
