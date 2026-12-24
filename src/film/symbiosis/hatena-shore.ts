// Last light on wet sand. The bright path across it is where we go looking.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, W, H, cached, camera, faded, ground, mix, wash } from "../kit";

const { sin, cos, PI } = Math;
const rust = mix(C.proton, C.selfish, .27), amber = mix(C.energy, rust, .42);
const indigo = mix(C.ink, C.membrane, .44), dusk = mix(C.machine, C.selfish, .32);
const sand = mix(amber, C.paper, .68), wet = mix(dusk, amber, .25);
const sun = 572, horizon = 209;

function pine(c: Pen, x: number, y: number, height: number, lean: number, seed: number) {
  const random = brushRandom(seed), ink = mix(C.ink, indigo, .2);
  c.save();
  c.translate(x, y);
  c.scale(height / 100, height / 100);
  fill(c, `M-6 2 Q8 -30 ${lean} -58 L${lean + 18} -94 Q${lean + 18} -69 ${lean + 6} -54 Q13 -29 6 3Z`, ink);
  for (let i = 0; i < 6; i++) {
    const u = i / 5, dx = (i % 2 ? -1 : 1) * (47 - 21 * u) * (.68 + random() * .52);
    const a = lean * (.45 + .55 * u) + u * 15, b = -31 - u * 49;
    line(c, `M${a} ${b}q${dx * .56} -1 ${dx} -18`, ink, 3.7);
    for (let j = 0; j < 40; j++) {
      const v = 2 * random() - 1, x = a + dx + 25 * v;
      const y = b - 16 - (12 + 8 * random()) * (1 - v * v) + 6 * random();
      line(c, `M${x} ${y}l${5 + random() * 4} ${-random() * 8}`, ink, .9);
      fill(c, oval(x, y, 6 + random() * 7, random() * 7, -.15), wash(ink, .89));
    }
  }
  c.restore();
}

function coast(c: Pen) {
  const random = brushRandom(104), rock = mix(indigo, C.ink, .5);
  // Overlapping headlands, progressively lost in the haze.
  for (const [d, strength] of [
    ["M-4 103L57 109 81 134 127 121 152 139 193 147 225 168 278 165 319 184 339 197 394 209H-4Z", .24],
    ["M975 141L927 152 869 176 850 172 826 189 795 190 763 201 719 209H975Z", .24],
    ["M975 167L909 183 877 196 870 204 841 210H975Z", .41],
    ["M-5 122L62 136 108 161 156 165 188 185 235 179 280 204 303 212H-5Z", .45],
  ] as const) fill(c, d, wash(indigo, strength));
  for (const [x, y, h, lean] of [[9, 138, 104, 27], [45, 166, 82, 69], [72, 163, 60, 42],
    [107, 162, 48, 40], [145, 186, 29, 40], [160, 191, 24, 42], [193, 210, 23, 51]]) pine(c, x, y, h, lean, x);
  const cape = new Path2D("M-3 104L27 125 52 131 69 144 88 152 111 150 125 164 115 179 142 173 176 187 181 200 201 203 223 220 219 235 258 239 263 247 194 244 123 257 71 251 -3 267Z");
  fill(c, cape, rock);
  c.save();
  c.clip(cape);
  bloom(c, 137, 202, 87, 72, C.machine, .45, 16);
  for (let i = 0; i < 115; i++) {
    const x = random() * 250, y = 117 + random() * 134;
    line(c, `M${x} ${y}l${-5 - 12 * random()} 20l-2 9`, wash(i % 3 ? C.ink : sand, .28), 1 + random() * 4);
  }
  c.restore();
  for (const [x, y, w] of [[249, 247, 49], [303, 251, 14], [315, 239, 33], [344, 245, 7], [287, 232, 10]]) {
    fill(c, `M${x - w} ${y}l${.72 * w} ${-w * .42}l${.94 * w} ${.11 * w}L${x + w} ${y}Z`, rock);
  }
}

const beach = () => cached("tideline", () => plate(W, H, c => {
  const random = brushRandom(1245);
  c.drawImage(ground(), 0, 0, W, H);
  const page = new Path2D();
  page.rect(0, 0, W, H);
  fill(c, page, wash(amber, .24));
  bloom(c, 329, 30, 685, 152, dusk, .31, 12);
  bloom(c, 753, 2, 521, 116, indigo, .23, 61);
  bloom(c, 538, 182, 268, 115, C.energy, .45, 56);
  for (let i = 0; i < 37; i++) {
    const x = random() * W, y = random() * 189;
    bloom(c, x, y, 41 + random() * 157, 3 + random() * 13, i % 3 ? rust : C.paper, .16, 209 + i);
  }
  dot(c, sun, 159, 39, C.card);
  for (let i = 0; i < 6; i++) bloom(c, sun - 73 + 58 * i, 175 + i * 4, 128, 2.5, rust, .12, 42 + i);

  // A strip of sea, the mirror of the sky below it and a darker margin of damp sand.
  const water = new Path2D(`M0 ${horizon}H960V540H0Z`);
  fill(c, water, mix(wet, C.paper, .43));
  c.save();
  c.clip(water);
  bloom(c, 734, 244, 1057, 91, indigo, .66, 1);
  bloom(c, 210, 289, 339, 89, C.membrane, .34, 2);
  for (let i = 0; i < 9; i++) {
    bloom(c, sun + 36 * sin(i), 382, 130 + 57 * cos(i * 2), 260, amber, .08, i + 57);
  }
  for (let i = 0; i < 62; i++) {
    const y = horizon + random() * 348, d = 1 + (y - horizon) / 80;
    bloom(c, sun + (random() - .5) * 27 * d, y, 38 * d, 12, i % 3 ? C.energy : C.paper, .24, 92 + i);
  }
  for (let i = 0; i < 940; i++) {
    const y = horizon + random() ** 2 * 304, x = random() * W, l = 4 + random() * 82;
    const hue = i % 4 ? indigo : C.paper;
    line(c, `M${x} ${y}q${l * .42} ${-random() * 3} ${l} 0`, wash(hue, y < 312 ? .26 : .09), .6 + random());
  }
  const beach = new Path2D("M-5 471Q171 474 276 455T555 422Q798 400 970 353V544H-6Z");
  fill(c, beach, wash(sand, .59));
  c.clip(beach);
  bloom(c, 115, 495, 242, 65, wet, .79, 35);
  bloom(c, 905, 423, 279, 170, rust, .32, 94);
  for (let i = 0; i < 6400; i++) {
    const x = random() * W, y = 350 + random() * 190, w = .4 + random() ** 4 * 2;
    fill(c, oval(x, y, w, w * .55, -.16), wash(i % 3 ? C.ink : C.paper, random() * .5));
  }
  c.restore();
  coast(c);
  grain(c, page, .38);
  dot(c, sun, 159, 39, wash(C.card, .59));
}));

// Lace on the retreating wave. All the bubbles ride the same moving edge.
function breaker(c: Pen, t: number, y: number, scale: number) {
  const random = brushRandom(44);
  const edge = (x: number) => y + scale * (22 * sin(.89 * t) - .085 * x +
    11 * sin(x * .012 + t * .53) + 2 * sin(x * .059 - t) + 1.3 * cos(x * .133 + .9 * t));
  const roll = new Path2D(), front = new Path2D();
  for (let x = 0; x < W + 3; x += 2) {
    roll.lineTo(x, edge(x));
    front.lineTo(x, edge(x) - (6 + 4 * sin(x * .036 + t)) * scale);
  }
  line(c, front, wash(indigo, .17), 11 * scale);
  line(c, front, wash(C.water, .27), 6 * scale);
  line(c, roll, wash(C.ink, .3), 6 * scale);
  line(c, roll, C.paper, 3.2 * scale);
  for (let i = 0; i < 660; i++) {
    const x = W * random(), back = random() ** 3 * 27, r = scale * (.5 + random() ** 2 * 3);
    const a = edge(x) - back * scale;
    if (i % 3) line(c, oval(x, a, 2.1 * r, r, -.12), wash(C.paper, .71), 1.35 * scale);
    else line(c, `M${x} ${a}l${random() * 18} -1.5`, wash(C.paper, .72), r);
  }
}

export function shoreline(c: Pen, t: number, dive: number) {
  camera(c, 480 + 92 * dive, 270 + 140 * dive, 1 + .12 * t / 9 + 2.1 * dive ** 2, () => {
    c.drawImage(beach(), 0, 0, W, H);
    breaker(c, t + 2, 289, .42);
    breaker(c, t, 409, 1);
    const random = brushRandom(9);
    for (let i = 0; i < 137; i++) {
      const y = horizon + 215 * random(), d = (y - horizon) / 215;
      const x = sun + (random() - .5) * (61 + 201 * d), w = 6 + random() * 34;
      line(c, `M${x} ${y}l${w} ${-1.7 * d}`, wash(C.paper, .51 + .48 * sin(i + t * (1.1 + random()))), .6 + random() * 3);
    }
  });
}

// Angular grains of quartz and dark minerals, seen through the water between them.
const stone = (seed: number) => cached("sand-" + seed, () => plate(340, 340, c => {
  const random = brushRandom(541 * seed);
  const hue = [wet, amber, C.machine, sand, dusk, C.energy][seed % 6];
  // Small conchoidal chips and softened corners on a weathered grain.
  const vertices = Array.from({ length: 12 }, (_, j) => {
    const a = PI * (j + .56 * random()) / 6, r = 112 + 55 * random();
    return [170 + r * cos(a), 170 + r * sin(a)];
  });
  const shape = new Path2D();
  for (let j = 0; j <= vertices.length; j++) {
    const [x, y] = vertices[j % vertices.length], [u, v] = vertices[(j + 1) % vertices.length];
    if (!j) shape.moveTo((x + u) / 2, (y + v) / 2);
    else shape.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2);
  }
  shape.closePath();
  c.save();
  c.clip(shape);
  fill(c, shape, mix(hue, C.paper, .54));
  for (let i = 0; i < 12; i++) bloom(c, 332 * random(), 338 * random(), 98, 109, i % 3 ? hue : C.paper, .32, 187 + i);
  fill(c, "M-1 247L91 261 228 220 253 180 348 78V341H0Z", wash(indigo, .15));
  fill(c, "M0 206L81 71 201 40 99 120 23 245Z", wash(C.paper, .45));
  line(c, "M-3 283L143 207 207 197 220 180 320 120M143 207L168 123 219 32M239 174L252 127", wash(wet, .62), 1);
  for (let i = 0; i < 640; i++) {
    const x = random() * 340, y = random() * 340;
    dot(c, x, y, .5 + random() ** 6 * 3, wash(i % 3 ? C.ink : C.paper, .32));
  }
  grain(c, shape, .56);
  line(c, shape, wash(hue, .55), 13);
  c.restore();
  line(c, shape, wash(C.inkSoft, .59), 1.6);
}));

export function shallows(c: Pen, t: number, zoom: number, travel: number) {
  c.drawImage(ground("water"), 0, 0, W, H);
  const random = brushRandom(73);
  for (let i = 0; i < 125; i++) {
    const x = (random() * 1200 - 36 * travel + 8 * sin(t * .6 + i)) % 1200;
    const y = random() * H + 4 * cos(.7 * t + i);
    dot(c, x, y, .57 + random() ** 3 * 2.8, wash(i % 3 ? indigo : amber, .23));
  }
  const grains = [[-362, -91, 1, 1.86], [-329, 389, 3, 1.56], [1440, -30, 2, 1.94],
    [1379, 624, 4, 1.69], [-188, 781, 5, 1.38], [896, 899, 2, 1.79], [628, -462, 6, 1.83],
    [-37, 281, 2, .77], [39, 25, 4, 1.28], [99, 594, 1, 1.36], [964, -18, 3, 1.56],
    [1050, 514, 6, 1.34], [585, 706, 5, 1.14], [475, -147, 1, 1.21], [7, 435, 3, .62], [1160, 249, 2, .91]];
  for (const [x, y, seed, size] of grains) {
    const k = .49 + .51 * zoom;
    const px = 480 + (x - 480) * k - 88 * size * travel;
    const py = 270 + (y - 270) * k;
    if (Math.abs(px - 480) > 480 + 170 * size * k || Math.abs(py - 270) > 270 + 170 * size * k) continue;
    c.save();
    c.translate(px, py);
    c.rotate(seed * 4);
    c.scale(size * k, size * k);
    faded(c, .63, () => c.drawImage(stone(seed), -170, -170, 340, 340));
    c.restore();
  }
}
