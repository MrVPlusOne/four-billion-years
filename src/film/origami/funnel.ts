// A cut through the near wall lets us follow one chain all the way down.
import { tr } from "../../i18n";
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { hit, water } from "../soup/swarm-art";
import { paint as inWater } from "./water";
import { bath, bead, contact, depths, thread } from "./water-art";
import { before, first, fold, type Point, type Stop, type Strand } from "./water-fold";

const jade = mix(C.membrane, C.ok, .58), deep = mix(C.membrane, C.ink, .61);
const sand = mix(C.oil, C.paper, .55), rust = mix(C.selfish, C.proton, .56);
const bottom: Point = [480, 426];

// u runs round the open mouth, v from its rim down to the floor. The
// undulations belong to the hillside, so all the marks follow its folds.
function slope(u: number, v: number): Point {
  const r = 66 + 385 * (1 - v) ** 1.43;
  const a = u * Math.PI / 2, w = (1 - v) ** .7;
  const x = 480 + Math.sin(a) * r + 12 * Math.sin(6 * v) * Math.sin(v * Math.PI);
  const y = 170 + 270 * v - .266 * r * Math.cos(a);
  const crease = 7 * Math.sin(16 * u + 4 * v) + 6 * Math.cos(31 * u - 4 * v) + 3 * Math.sin(58 * u + 9 * v) + 2.5 * Math.cos(137 * u + v);
  return [x, y + w * crease + 3 * Math.sin(v * 25 + u * 5)];
}

function contour(p: Path2D, v: number, from = -1, to = 1) {
  const steps = Math.ceil(Math.abs(to - from) * 150);
  for (let j = 0; j <= steps; j++) p.lineTo(...slope(lerp(from, to, j / steps), v));
}

// The rim and the outside of each wall meet at precisely the same cut.
function lip(path: Path2D, y: number, side = -1, up = false) {
  const bank: Point[][] = [
    [[29, y], [37, 193], [55, 204]],
    [[55, 204], [97, 231], [187, 244]],
    [[187, 244], [242, 273], [279, 279], [335, 344]],
    [[335, 344], [372, 387], [405, 421], [429, 454]],
  ];
  if (up) bank.reverse().forEach(piece => piece.reverse());
  for (const piece of bank) {
    if (side > 0) for (const p of piece) p[0] = W - p[0];
    const [a, b, d, end] = piece;
    path.lineTo(...a);
    if (end) path.bezierCurveTo(...b, ...d, ...end);
    else path.quadraticCurveTo(...b, ...d);
  }
}

// A scoop in the hillside. The back lies in shade, the lip catches light.
function hollow(c: Pen, x: number, y: number, w: number, h: number, turn: number, seed: number) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.scale(w / 80, h / 26);
  const basin = new Path2D("M-81-2Q-61-18-37-20Q-2-32 20-24C36-20 63-19 81-5Q66 3 53 15Q37 30 14 32Q-29 39-49 18Q-62 3-81-2Z");
  bloom(c, 0, 22, 84, 22, deep, .21, seed);
  bloom(c, -11, 15, 65, 15, C.paper, .72, seed + 4);
  fill(c, basin, mix(C.paper, jade, .51));
  c.save();
  c.clip(basin);
  bloom(c, -31, -8, 55, 38, deep, .78, seed + 1);
  bloom(c, 29, 0, 47, 27, C.membrane, .43, seed + 5);
  bloom(c, 26, 22, 55, 14, C.water, .55, seed + 3);
  for (let i = 0; i < 9; i++) {
    const q = i * 2.9;
    line(c, `M${-68 + q} -25q7 30 ${27 + q} 39`, wash(deep, .37), .85);
  }
  c.restore();
  line(c, "M-82-2Q-61-18-37-20Q-2-32 20-24Q28-22 51-18", wash(deep, .8), 1.45);
  line(c, "M-71 2Q-47 24-22 21C19 18 46 33 77-5", mix(C.paper, sand, .27), 5);
  line(c, "M-73 1Q-47 18-22 18C19 15 46 30 77-5", deep, 1.2);
  c.restore();
}

// The two uncut shoulders of the near wall, closer to us than the paths.
function shoulder(c: Pen, side: number) {
  c.save();
  if (side === 1) c.transform(-1, 0, 0, 1, W, 0);
  const ridge = new Path2D();
  lip(ridge, slope(side, 0)[1]);
  const shape = new Path2D(ridge);
  shape.quadraticCurveTo(392, 458, 333, 398);
  shape.bezierCurveTo(241, 310, 121, 272, 55, 226);
  shape.quadraticCurveTo(4, 197, 29, slope(side, 0)[1]);
  const ochre = mix(C.oil, C.machine, .35);
  fill(c, shape, mix(sand, jade, side < 0 ? .27 : .59));
  c.save();
  c.clip(shape);
  const rng = brushRandom(153 + side);
  bloom(c, 284, 358, 245, 89, deep, .72, 31);
  bloom(c, 120, 243, 85, 37, C.paper, .49, 58);
  const strokes = new Path2D();
  for (let i = 0; i < 56; i++) {
    const x = rng() * 310 + 55, y = 188 + .44 * x;
    c.save();
    c.translate(x, y);
    c.rotate(.94 + rng() * .4);
    bloom(c, 0, 0, 46 + rng() * 76, rng() * 10 + 2, i % 2 ? ochre : deep, .19, 7 + i);
    c.restore();
    strokes.moveTo(x, y - 36);
    strokes.quadraticCurveTo(x + 10, y + 20, x + 63, y + 84);
  }
  line(c, strokes, wash(deep, .32), .95);
  line(c, ridge, wash(C.paper, .61), 13);
  grain(c, shape, .8);
  c.restore();
  line(c, shape, deep, 1.55);
  c.restore();
}

function terrain() {
  return cached("basin", () => plate(W, H, c => {
    const rng = brushRandom(813);
    c.drawImage(ground(), 0, 0, W, H);
    bloom(c, 438, 61, 530, 102, sand, .42, 14);
    for (let i = 0; i < 3; i++) {
      const ridge = new Path2D();
      ridge.moveTo(-3, H);
      for (let x = -3; x <= W + 5; x += 3) {
        const y = 123 + 121 * i + 44 * Math.sin(x * .012 + 5 * i) + 12 * Math.cos(x * .037 + i) + 7 * rng();
        ridge.lineTo(x, y);
      }
      ridge.lineTo(W + 3, H);
      fill(c, ridge, mix(C.paper, jade, .14 + .08 * i));
      bloom(c, 456, 396 + i * 46, 689, 129, C.paper, .49, 53 + i);
      grain(c, ridge, .25);
    }
    const bowl = new Path2D();
    contour(bowl, 0);
    lip(bowl, slope(1, 0)[1], 1);
    bowl.bezierCurveTo(506, 466, 454, 466, 429, 454);
    lip(bowl, slope(-1, 0)[1], -1, true);
    bowl.closePath();
    c.save();
    c.clip(bowl);
    fill(c, bowl, mix(C.paper, jade, .29));
    bloom(c, 421, 94, 505, 130, sand, .49, 35);
    bloom(c, 593, 247, 301, 152, jade, .57, 96);
    bloom(c, 288, 289, 221, 121, C.membrane, .51, 103);
    bloom(c, 482, 377, 128, 109, deep, .82, 75);
    // Pigment runs into the gullies. Each run has a light and a dark bank.
    for (let i = 0; i < 65; i++) {
      const u = rng() * 2 - 1, v = rng() * .92;
      const [x, y] = slope(u, v), [a, b] = slope(u, v + .08);
      c.save();
      c.translate(x, y);
      c.rotate(Math.atan2(b - y, a - x));
      bloom(c, 0, 0, 30 + rng() * 101, 6 + rng() * 31, i % 2 ? deep : C.paper, .08 + rng() * .22, i + 16);
      c.restore();
    }
    for (let i = 0; i < 10; i++) {
      const v = (i + .27) / 10, band = new Path2D();
      contour(band, v);
      band.lineTo(W, H);
      band.lineTo(0, H);
      fill(c, band, wash(i % 3 ? deep : jade, .048));
      const ridge = new Path2D();
      contour(ridge, v, -.96, .96);
      line(c, ridge, wash(C.paper, .31), 1.47);
      for (let j = 0; j < 5; j++) {
        const from = 1.87 * rng() - 1, path = new Path2D();
        contour(path, v + .004, from, Math.min(1, from + rng() * .42));
        line(c, path, wash(deep, .42), .85);
      }
    }
    for (let i = 0; i < 135; i++) {
      const u = rng() * 2 - 1, v = rng() * .83, len = rng() * .12 + .03;
      const p = new Path2D();
      for (let j = 0; j < 5; j++) {
        const d = u + j * .005;
        p.moveTo(...slope(d, v));
        const size = len * (.3 + .7 * rng());
        for (let k = 1; k <= 10; k++) p.lineTo(...slope(d, v + size * k / 10));
      }
      line(c, p, wash(i % 3 ? deep : C.paper, .25), .71);
    }
    hollow(c, 319, 244, 78, 25, -.04, 67);
    hollow(c, 541, 132, 58, 13, .23, 49);
    hollow(c, 695, 190, 46, 9, -.32, 81);
    hollow(c, 502, 293, 27, 5.7, -.11, 61);
    hollow(c, 146, 165, 29, 6, .28, 21);
    const pool = new Path2D();
    pool.ellipse(480, 436, 67, 21, 0, 0, 7);
    fill(c, pool, mix(jade, C.water, .51));
    bloom(c, 494, 442, 73, 14, C.water, .57, 205);
    line(c, pool, wash(deep, .66), 1.9);
    grain(c, bowl, .64);
    c.restore();
    line(c, bowl, deep, 1.9);
    shoulder(c, -1);
    shoulder(c, 1);
  }));
}

// Coordinates are on the drawing of the slope. One step along a route
// passes one landmark, including a short roll back into the first hollow.
const route: Point[] = [
  [210, 115], [231, 128], [253, 152], [293, 177], [292, 210],
  [309, 241], [323, 243], [370, 217], [411, 269], [388, 311],
  [426, 364], [464, 389], bottom,
];
const others: Point[][] = [
  [[97, 140], [116, 178], [173, 202], [239, 225], [307, 285], [360, 310], [403, 368], bottom],
  [[409, 71], [389, 120], [418, 159], [468, 185], [471, 241], [453, 312], [494, 366], bottom],
  [[630, 87], [616, 146], [555, 190], [573, 236], [564, 274], [517, 331], [525, 377], bottom],
  [[841, 137], [814, 175], [731, 214], [663, 232], [631, 282], [575, 326], [527, 393], bottom],
];

function along(points: Point[], step: number): Point {
  const i = Math.min(points.length - 2, Math.floor(step)), k = step - i;
  const b = points[i], a = points[i - 1] ?? b, d = points[i + 1], e = points[i + 2] ?? d;
  const pos = (j: number) => lerp(b[j], d[j], k * k * (3 - 2 * k)) +
    .5 * k * (1 - k) * ((1 - k) * (d[j] - a[j]) - k * (e[j] - b[j]));
  return [pos(0), pos(1)];
}

function track(c: Pen, points: Point[], step: number) {
  const p = new Path2D();
  for (let k = 0; k < step; k += .06) p.lineTo(...along(points, k));
  p.lineTo(...along(points, step));
  line(c, p, wash(C.paper, .86), 5.4);
  line(c, p, rust, 2.5);
}

// A band of engraved strokes lets the eye follow the roll.
function ball(c: Pen, [x, y]: Point, turn: number, r: number) {
  const stamp = cached("rolling", () => plate(46, 46, b => {
    b.translate(23, 23);
    const rim = new Path2D();
    rim.arc(0, 0, 18, 0, 7);
    fill(b, rim, rust);
    b.save();
    b.clip(rim);
    bloom(b, -5, -6, 15, 13, C.oil, .54, 77);
    for (let k = 0; k < 5; k++) line(b, `M-18 ${k * 2 - 8}q17 ${15 + k} 36 1`, wash(C.ink, .45), .81);
    grain(b, rim, .93);
    b.restore();
    line(b, rim, C.paper, 6);
    line(b, rim, C.ink, 2.3);
  }));
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  const half = 23 * r / 18;
  c.drawImage(stamp, -half, -half, 2 * half, 2 * half);
  c.restore();
}

function knock(c: Pen, [x, y]: Point, dt: number, a: number) {
  if (Math.abs(dt) > .57) return;
  const d = 32 + Math.abs(dt) * 176, u = Math.cos(a), v = Math.sin(a);
  faded(c, during(dt, -.57, .57, .29), () => {
    water(c, x + d * u - dt * v * 42, y + d * v + dt * u * 42, 27, a + .61 + dt * 4);
    if (dt > 0 && dt < .32) hit(c, x + 16 * u, y + 16 * v, a, 20, dt / .32);
  });
}

function pose(c: Pen, s: Strand, [x, y]: Point, [dx, dy]: Point, link: number) {
  const r = .38 * s.size;
  const mist = cached("mist", () => plate(320, 220, q => {
    bloom(q, 160, 110, 104, 49, C.paper, .63, 22);
    bloom(q, 160, 110, 100, 41, C.paper, .87, 30);
  }));
  const height = 162 + Math.max(...s.pts.map(p => Math.abs(p[1]))) * 2.4;
  faded(c, 1 - ease(s.size, 25, 33), () => c.drawImage(mist, x + dx - 160, y + dy - height / 2, 320, height));
  faded(c, link, () => {
    const p = new Path2D();
    const u = dx + s.pts[0][0], v = dy + s.pts[0][1], d = Math.hypot(u, v);
    p.moveTo(x + 20 * u / d, y + 20 * v / d);
    p.lineTo(x + u, y + v);
    line(c, p, C.paper, 4);
    line(c, p, C.ink, 1.55);
  });
  c.save();
  c.translate(x + dx, y + dy);
  const path = new Path2D();
  for (const p of s.pts) path.lineTo(...p);
  thread(c, path, .16 * s.size);
  for (const { i, j, strength } of s.links) faded(c, strength, () => contact(c, s.pts[i], s.pts[j], r));
  s.pts.forEach(([u, v], i) => bead(c, u, v, r, before[i] === "1"));
  c.restore();
}

export function paint(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("funnel", zh, en);
  const spot = at("是地上的一个点", "a spot on the ground"), steady = at("越稳当", "and the steadier");
  const low = at("地势越低", "the lower"), all = at("整片地", "All together");
  const dents = at("只是壁上", "with bumps"), top = at("链子从随便", "The chain starts");
  const wet = at("被水撞着", "gets knocked"), slide = at("一路往下", "and slides");
  const fall = at("掉进一个小坑", "It falls"), again = at("再一撞", "takes another knock");
  const out = at("又出来了", "and it's out"), many = at("许多条路", "There are many");
  const same = at("都通到", "and they lead"), spare = at("所以", "So it never");
  const down = at("它只要总的来说", "On the whole"), swap = m("swap");
  const leave = ease(t, down, Math.max(1.5, swap - down - .35));
  if (leave === 1) return inWater(c, t, m);
  // First see what a single point stands for. Draw back to see the whole
  // terrain, then go closer again to see how a chain escapes a shallow dent.
  const wide = ease(t, all, dents - all + .38), close = during(t, top, same, 2.1);
  const firstHit = wet + .33, lastHit = lerp(again, out, .48);
  const finish = same + .35;
  const exit = out + .14;
  const run = clamp((t - exit) / (finish - exit));
  const s = t < exit ? through(t, [firstHit, 0], [slide, 1], [fall, 3.64], [lerp(fall, again, .62), 5],
    [again, 6], [lastHit, 6], [exit, 7]) : 7 + 5 * run * run * (3 - 2 * run);
  const p = along(route, s);
  const moves: Stop[] = [
    [m("funnel"), first[0], 18], [firstHit, first[0], 18], [slide, first[6], 20],
    [fall, first[13], 19], [again, first[33], 22], [lastHit, first[33], 22],
    [out, first[35], 22], [many, first[38], 23], [finish, first[250], 22],
  ];
  const chain = fold(t, moves, .48 - .38 * ease(t, finish - .8, .8));
  const othersDone = Math.min(spare + .76, down - .48);
  const zoom = lerp(2.03, 1, wide) + .43 * close;
  const cx = lerp(316, 480, wide) - 97 * close, cy = lerp(161, 270, wide) - 54 * close;
  const mark = ease(t, spot, .49);
  camera(c, cx, cy, zoom, () => {
    c.drawImage(terrain(), 0, 0, W, H);
    faded(c, during(t, steady, all + .91), () => {
      const lower: Point = [346, 193];
      pose(c, fold(0, [[0, first[51], 20], [1, first[51], 20]], 0), lower, [107, -8], 1);
      ball(c, lower, 0, 15);
    });
    track(c, route, s);
    const series = others.map((path, i) => {
      const start = many + i * .23;
      const k = clamp((t - start - .15) / (othersDone - start - .15));
      const step = (path.length - 1) * k * k * (3 - 2 * k);
      track(c, path, step);
      return { point: along(path, step), step, start };
    });
    const follow: Point = [134 + 38 * ease(s, 8, 4), -19 - 34 * ease(s, 2, 3) + 54 * ease(s, 8, 4)];
    if (t <= finish) pose(c, chain, p, follow, mark);

    knock(c, p, t - firstHit, -2.72);
    knock(c, p, t - slide, -1.8);
    knock(c, p, t - lastHit, 2.93);
    for (const { point, step, start } of series) {
      faded(c, ease(t, start, .42), () => ball(c, point, step * 3, 14));
    }
    faded(c, mark, () => ball(c, p, s * 2.5, 18));
  });
  const label = during(t, low, top + .5, .48);
  faded(c, label, () => {
    const paper = cached("label", () => plate(388, 106, q => {
      bloom(q, 194, 54, 161, 35, C.paper, .95, 93);
      bloom(q, 194, 49, 154, 32, C.paper, .72, 72);
    }));
    c.drawImage(paper, 4, 364, 388, 106);
    say(c, tr("越低越稳", "Lower is steadier"), 198, 417, { size: 30, weight: 690 });
  });
  // Return to the very same pose, size and centre that open the swap.
  if (t > finish) {
    const size = lerp(22, 114, leave);
    const final = fold(t, [[0, first[250], size], [1, first[250], size]], .1 * (1 - leave));
    const dx = 172 * (1 - leave), dy = lerp(1, -172, leave);
    faded(c, leave, () => {
      c.drawImage(ground("water"), 0, 0, W, H);
      depths(c, t, 0);
      bath(c, t, final.pts.map(([x, y]) => [480 + dx + x, 426 + dy + y]), .38 * size, .8);
    });
    pose(c, final, bottom, [dx, dy], 1 - ease(leave, 0, .52));
  }
}
