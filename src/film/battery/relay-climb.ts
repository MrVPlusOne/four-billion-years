// The viewer again, on their feet this time: up a flight of steps in the cold, ten kilos
// of fat inside them going grain by grain into the climb and out with the breath, and at the top
// an open window over trees and the sea. One unit is that of the glass figure's head in scale-body.ts.
import { C, H, W, cached, clamp, ease, faded, ground, lerp, mix, wash } from "../kit";
import { carbonDioxide, oxygen } from "../membrane";
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "./scale-bathroom";
import { NOSE, body, cloud, trunk } from "./scale-body";

export type Spot = [x: number, y: number];

export const RISE = 111, DEEP = 190, TOP = 8;
const HIP: Spot = [430, 575], THIGH = 245, SHANK = 238, SOLE = 48;
const skin = "#dfb48c";
const coat = () => mix(C.membrane, C.ink, .3), cloth = () => mix(C.ok, C.paper, .16);

// ---------- walking ----------

/** Where an ankle rests on stair `n`. The floor is at 0 and before, the landing at the top and after. */
const level = (n: number) => -RISE * clamp(n, 0, TOP);
const rest = (n: number): Spot => [n * DEEP + 58, level(n) - SOLE];
/** Heights change mostly while the straight leg does its work, not while the other one swings through. */
const rising = (u: number) => { const n = Math.floor(u); return n + ease(u - n, .1, .85); };

export interface Pose { hip: Spot; near: Leg; far: Leg; swing: number }
interface Leg { knee: Spot; ankle: Spot; tip: number; thigh: number }

/** The walker after `u` steps: at a whole number the leading foot has just come down on that stair. */
export function pose(u: number): Pose {
  const n = Math.floor(u), f = u - n;
  const hip: Spot = [(u - .36) * DEEP + 58, -RISE * clamp(rising(u) - 1, 0, TOP) - SOLE - 474];
  const go = clamp(f / .94);
  const [x0, y0] = rest(n - 1), [x1, y1] = rest(n + 1), across = ease(go, .06, .94), up = ease(go, 0, .7);
  const swings: Spot = [lerp(x0, x1, across), lerp(y0, y1, up) - 34 * Math.sin(Math.PI * go) ** 1.4 - 24 * Math.sin(Math.PI * clamp(go * 1.5 - .5))];
  const moving = leg(hip, swings, .55 * Math.sin(Math.PI * clamp(go * 2.2)) - .1 * Math.sin(Math.PI * clamp(go * 2 - 1)));
  const standing = leg(hip, rest(n), 0), odd = (n % 2 + 2) % 2 === 1;
  return { hip, near: odd ? standing : moving, far: odd ? moving : standing, swing: (odd ? -1 : 1) * Math.cos(Math.PI * ease(f, 0, 1)) };
}
/** A knee bends forwards. */
function leg(hip: Spot, ankle: Spot, tip: number): Leg {
  const dx = ankle[0] - hip[0], dy = ankle[1] - hip[1], d = Math.min(THIGH + SHANK - 1, Math.hypot(dx, dy));
  const thigh = Math.atan2(dx, dy) + Math.acos(clamp((THIGH ** 2 + d * d - SHANK ** 2) / (2 * THIGH * d), -1, 1));
  return { knee: [hip[0] + THIGH * Math.sin(thigh), hip[1] + THIGH * Math.cos(thigh)], ankle, tip, thigh };
}
const lerp2 = (a: Spot, b: Spot, k: number): Spot => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

const LEAN = .07;
/** Where a point of the upper body, in the glass figure's own units, is once it leans and walks. */
export function onBody(hip: Spot, x: number, y: number): Spot {
  const dx = x - HIP[0], dy = y - HIP[1];
  return [hip[0] + dx * Math.cos(LEAN) - dy * Math.sin(LEAN), hip[1] + dy * Math.cos(LEAN) + dx * Math.sin(LEAN)];
}

// ---------- the walker ----------

/** One smooth tube along `points`, as wide as each says. */
function tube(points: [x: number, y: number, r: number][]) {
  const p = new Path2D(), n = points.length, at = (i: number) => points[clamp(i, 0, n - 1)];
  for (let i = 0; i < n - 1; i++) for (let j = 0; j <= 10; j++) {
    const u = j / 10, [a, b, d, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const v = (k: 0 | 1 | 2) => .5 * (2 * b[k] + (d[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * u * u + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * u ** 3);
    p.moveTo(v(0) + v(2), v(1));
    p.arc(v(0), v(1), v(2), 0, 7);
  }
  return p;
}
/** Cloth: ink edge, wash, shade along the back, and a few folds. */
function garment(c: Pen, shape: Path2D, ink: string, k: number, shade: [x: number, y: number, rx: number, ry: number, a: number][], folds = "") {
  line(c, shape, mix(ink, C.ink, .66), 5.2 / k);
  fill(c, shape, mix(ink, C.paper, .2));
  c.save();
  c.clip(shape);
  shade.forEach(([x, y, rx, ry, a], i) => {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    bloom(c, 0, 0, rx, ry, i % 2 ? C.paper : mix(ink, C.ink, .5), i % 2 ? .2 : .34, 4 + i);
    c.restore();
  });
  if (folds) line(c, folds, wash(mix(ink, C.ink, .7), .6), 2.6 / k);
  grain(c, shape, .4);
  c.restore();
}

function trouserLeg(c: Pen, hip: Spot, { knee, ankle, tip, thigh }: Leg, far: boolean, k: number) {
  const ink = far ? mix(cloth(), C.ink, .3) : cloth();
  c.save();
  c.translate(...ankle);
  c.rotate(tip);
  const shoe = new Path2D("M-29-22C-24-30 18-30 25-24C34-10 52-3 76 4C100 10 112 18 111 34H-46C-51 16-40 6-29-22Z"), sole = new Path2D("M-49 32H113Q116 44 106 48H-41Q-52 46-49 32Z"), leather = mix(mix(C.energy, C.ink, .62), C.ink, far ? .3 : 0);
  line(c, shoe, C.ink, 5 / k);
  fill(c, shoe, leather);
  bloom(c, 40, 8, 50, 14, C.paper, .16, 7);
  line(c, "M30-14L48-22M42-7L60-14", wash(C.paper, .7), 3.4);
  line(c, sole, C.ink, 5 / k);
  fill(c, sole, mix(C.card, C.ink, far ? .3 : .1));
  c.restore();
  const mid = lerp2(hip, knee, .5), calf = lerp2(knee, ankle, .4), hem = lerp2(knee, ankle, .93);
  // The seat and thigh are full behind, the calf hangs behind the bone.
  const shape = tube([[hip[0], hip[1] - 20, 74], [mid[0] - 6 * Math.cos(thigh), mid[1], 65], [...knee, 48], [calf[0] - 7, calf[1], 45], [...hem, 38]]);
  const cut = `M${knee[0] - 34} ${knee[1] - 16}q30 -2 62 10M${knee[0] - 32} ${knee[1] + 10}q22 6 44 4M${hem[0] - 34} ${hem[1] - 22}q26 12 66 2`;
  garment(c, shape, ink, k, [[mid[0] - 38, mid[1] + 26, 46, 120, -thigh], [mid[0] + 22, mid[1] - 22, 22, 92, -thigh], [calf[0] - 34, calf[1] + 20, 26, 110, 0]], cut);
}

function arm(c: Pen, from: Spot, swing: number, far: boolean, k: number) {
  const ink = far ? mix(coat(), C.ink, .34) : mix(coat(), C.paper, .07), a = .46 * swing - .04, b = a + .62 + .22 * swing;
  const elbow: Spot = [from[0] + 148 * Math.sin(a), from[1] + 148 * Math.cos(a)], hand: Spot = [elbow[0] + 128 * Math.sin(b), elbow[1] + 128 * Math.cos(b)];
  c.save();
  c.translate(...hand);
  c.rotate(-b);
  const fist = new Path2D("M-19-8C-24 14-22 38-6 45C12 50 24 36 23 18C23 4 20-4 17-10Z");
  line(c, fist, mix(C.ink, skin, .12), 5 / k);
  fill(c, fist, mix(skin, C.paper, far ? .05 : .2));
  line(c, "M2 12Q14 16 14 32M-8 40Q-2 34 0 28", wash(mix(C.ink, skin, .3), .7), 2.6 / k);
  c.restore();
  const cuff = lerp2(elbow, hand, .92);
  garment(c, tube([[...from, 40], [...lerp2(from, elbow, .55), 37], [...elbow, 33], [...cuff, 26]]), ink, k, [[elbow[0] - 20, elbow[1], 20, 80, -a], [from[0] + 14, from[1] + 50, 12, 60, -a]],
    `M${elbow[0] - 26} ${elbow[1] - 14}q20 2 34 16M${elbow[0] - 24} ${elbow[1] + 6}q16 4 24 14`);
}

/** The walker, `k` frame units to one of its own. `inside` is painted into the near thigh, whose hip is the origin and which runs down y. `fat` is what they carry. */
export function walker(c: Pen, p: Pose, k: number, breath: number, inside?: () => void, fat?: Fat) {
  const { hip } = p, shoulder: Spot = [416, 268];
  const upper = (paint: () => void) => {
    c.save();
    c.translate(...hip);
    c.rotate(LEAN);
    c.translate(-HIP[0], -HIP[1]);
    paint();
    c.restore();
  };
  upper(() => arm(c, [shoulder[0] + 12, shoulder[1]], -p.swing, true, k));
  trouserLeg(c, [hip[0] + 4, hip[1]], p.far, true, k);
  trouserLeg(c, hip, p.near, false, k);
  upper(() => {
    // The head is the glass figure's own.
    c.save();
    c.beginPath();
    c.rect(330, 0, 240, 214);
    c.clip();
    body(c, { breath: 0, zoom: k ** 1.8 });
    c.restore();
    const f = 5 * breath;
    const chest = new Path2D(`M396 190C372 204 350 226 346 284C343 332 356 372 355 420C354 480 346 540 340 622C392 640 462 640 ${520 + f * .4} 620C${526 + f * .6} 550 ${526 + f} 480 ${524 + f} 412C${526 + f} 350 ${526 + f} 292 ${508 + f} 246C498 220 486 206 474 194C446 206 416 206 396 190Z`);
    garment(c, chest, coat(), k, [[372, 420, 34, 220, 0], [494, 330, 22, 100, .1], [430, 610, 90, 26, 0]],
      `M${506 + f} 250C${496 + f} 330 ${500 + f} 480 498 634M352 440q26 8 50 4M356 470q22 10 40 8M470 560h34v44`);
    if (fat?.seen) carried(c, chest, fat);
    const scarf = new Path2D("M384 172C408 192 452 198 478 180C492 190 492 212 482 222C452 240 406 234 380 210C374 196 376 182 384 172Z");
    garment(c, scarf, mix(C.card, C.energy, .16), k, [[400, 214, 40, 14, .3], [460, 192, 26, 10, -.2]], "M392 186Q430 214 480 200M388 202Q424 226 474 218");
  });
  if (inside) {
    c.save();
    c.translate(...hip);
    c.rotate(-p.near.thigh);
    inside();
    c.restore();
  }
  upper(() => arm(c, shoulder, p.swing, false, k));
}

// ---------- the flight of steps ----------

/** A cold early sky with the sun not far away. It stands still behind everything. */
export function sky(c: Pen, warm: number) {
  c.drawImage(ground("deep"), 0, 0, W, H);
  c.drawImage(cached("relay-sky", () => plate(W, H, p => {
    p.filter = `blur(${24 * p.getTransform().a}px)`;
    bloom(p, 200, 60, 420, 150, C.membrane, .24, 3);
    bloom(p, 760, 430, 520, 150, mix(mix(C.energy, C.proton, .4), C.paper, .62), .6, 6);
    bloom(p, 300, 500, 520, 120, C.card, .5, 9);
    p.filter = "none";
  })), 0, 0, W, H);
  faded(c, warm, () => c.drawImage(cached("relay-sun", () => plate(W, H, p => {
    p.filter = `blur(${40 * p.getTransform().a}px)`;
    bloom(p, 720, 210, 420, 330, mix(mix(C.energy, C.proton, .3), C.paper, .66), .85, 5);
    p.filter = "none";
  })), 0, 0, W, H));
}

const LAND = { x: -1500, y: -2700, w: 5200, h: 3300 }, S = .2;
/** The house at the top is open towards us from here on: its corner post, and the back wall with the window. */
const CORNER = 1548;
const PANE = { x: 1888, y: -2104, w: 412, h: 416 };
/** Steps, roofs far below, and the house at the top. */
export function flight(c: Pen) {
  c.drawImage(cached("relay-flight", () => plate(LAND.w * S, LAND.h * S, p => {
    p.scale(S, S);
    p.translate(-LAND.x, -LAND.y);
    const rand = brushRandom(63), far = mix(C.membrane, C.paper, .5);
    // A town in the morning mist.
    for (const [y, pale] of [[-420, .62], [-250, .4]] as const) for (let x = -1500 + 200 * rand(); x < 2400;) {
      const w = 210 + 170 * rand(), h = 120 + 200 * rand(), roof = 70 + 60 * rand(), ink = mix(far, C.paper, pale);
      fill(p, `M${x} 200V${y - h}L${x + w / 2} ${y - h - roof}L${x + w} ${y - h}V200Z`, ink);
      fill(p, `M${x - 16} ${y - h + 10}L${x + w / 2} ${y - h - roof - 16}L${x + w + 16} ${y - h + 10}L${x + w} ${y - h - 6}L${x + w / 2} ${y - h - roof + 14}L${x} ${y - h - 6}Z`, mix(ink, C.ink, .1));
      for (let j = 0; j < 4; j++) if (rand() < .5) fill(p, `M${x + w * (.2 + .4 * (j % 2))} ${y - h + 40 + 70 * (j >> 1)}h34v40h-34Z`, mix(C.energy, C.paper, .5));
      x += w + 30 * rand();
    }
    const stone = mix(mix(C.dead, C.energy, .22), C.paper, .3), steps = new Path2D(`M${LAND.x} 0H${DEEP}`);
    for (let n = 1; n <= TOP; n++) { steps.lineTo(n * DEEP, level(n)); steps.lineTo((n < TOP ? n + 1 : 99) * DEEP, level(n)); }
    steps.lineTo(99 * DEEP, 900);
    steps.lineTo(LAND.x, 900);
    steps.closePath();
    line(p, steps, mix(stone, C.ink, .7), 9);
    fill(p, steps, stone);
    p.save();
    p.clip(steps);
    for (let i = 0; i < 26; i++) { const x = -1200 + 4600 * rand(); bloom(p, x, level(x / DEEP) + 200 + 500 * rand(), 330, 170, i % 3 ? mix(stone, C.ink, .4) : C.paper, i % 3 ? .16 : .2, 5 + i); }
    // Courses of masonry under the treads.
    const joints = new Path2D();
    for (let r = -8; r < 8; r++) for (let x = -1500 + (r & 1) * 95; x < 3700; x += 190) {
      if (rand() < .3) continue;
      const y = r * RISE + 26;
      joints.moveTo(x, y);
      joints.lineTo(x + 170, y + 4 * rand());
      if (rand() < .6) { joints.moveTo(x, y); joints.lineTo(x + 2, y + RISE); }
    }
    line(p, joints, wash(mix(stone, C.ink, .7), .28), 5);
    grain(p, steps, .45);
    p.restore();
    for (let n = 0; n <= TOP; n++) {
      const x = n ? n * DEEP - 12 : LAND.x, w = n === TOP ? 3000 : n ? DEEP + 12 : DEEP - LAND.x, tread = new Path2D();
      tread.roundRect(x, level(n), w, 20, 8);
      fill(p, tread, mix(stone, C.paper, .62));
      line(p, tread, mix(stone, C.ink, .7), 7);
    }
    // The room at the top, warm in the light.
    const plaster = mix(mix(C.energy, C.proton, .35), C.paper, .62), wood = mix(mix(C.energy, C.ink, .5), C.paper, .12), room = new Path2D(`M${CORNER} -888V-2900H4000V-888Z`);
    fill(p, room, plaster);
    p.save();
    p.clip(room);
    for (let i = 0; i < 14; i++) bloom(p, CORNER + 1500 * rand(), -2700 + 1800 * rand(), 260, 190, i % 2 ? mix(plaster, C.ink, .3) : C.paper, .13, 8 + i);
    bloom(p, CORNER + 40, -1500, 80, 900, mix(plaster, C.ink, .4), .2, 9);
    fill(p, `M${CORNER} -936H4000V-888H${CORNER}Z`, mix(wood, C.paper, .35));
    line(p, `M${CORNER} -936H4000`, mix(wood, C.ink, .5), 6);
    grain(p, room, .4);
    p.restore();
    const post = new Path2D(`M${CORNER - 34} -888V-2900h34V-888Z`);
    line(p, post, mix(wood, C.ink, .6), 9);
    fill(p, post, wood);
  })), LAND.x, LAND.y, LAND.w, LAND.h);
}

// ---------- the open window ----------

const lime = () => mix(C.ok, C.energy, .5), dark = () => mix(C.ok, C.ink, .56);
/** One tree, its foot at (100, 250) of its plate, 240 high. */
const tree = () => cached("relay-tree", () => plate(200, 260, p => {
  const rand = brushRandom(57), sun = mix(C.energy, C.paper, .5), bark = mix(mix(C.energy, C.ink, .6), C.ink, .2);
  const trunk = "M92 256C97 214 95 184 90 150L98 154L103 116L108 152L121 134C109 180 108 218 114 256Z";
  line(p, trunk, mix(bark, C.ink, .6), 3);
  fill(p, trunk, bark);
  // Heaps of leaves, the far ones in the shade and the near ones in the sun.
  const heaps = Array.from({ length: 26 }, () => { const a = 7 * rand(), d = Math.sqrt(rand()); return [100 + 62 * d * Math.cos(a), 92 + 58 * d * Math.sin(a), 20 + 13 * rand()]; });
  for (const [x, y, r] of heaps) line(p, `M${x - r} ${y}a${r} ${r * .86} 0 1 1 ${2 * r} 0a${r} ${r * .86} 0 1 1 ${-2 * r} 0Z`, dark(), 3.4);
  for (const [i, [x, y, r]] of heaps.entries()) {
    const heap = new Path2D();
    heap.ellipse(x, y, r, r * .86, 0, 0, 7);
    fill(p, heap, mix(dark(), lime(), .3 + .5 * i / heaps.length));
    bloom(p, x - r * .3, y - r * .4, r * .7, r * .5, i % 3 ? lime() : sun, .5, 3 + i);
  }
  for (let i = 0; i < 520; i++) {
    const [x, y, r] = heaps[Math.floor(26 * rand())], a = 7 * rand(), d = r * Math.sqrt(rand()), u = x + d * Math.cos(a), v = y + d * .86 * Math.sin(a), up = clamp((y - v) / r * .5 + .5), turn = 3 * rand();
    const leaf = new Path2D();
    leaf.ellipse(u, v, 4.2, 2, turn, 0, 7);
    fill(p, leaf, wash(mix(dark(), mix(lime(), sun, .5 * rand()), up), .85));
  }
}));
/** Trees by the shore: the foot of each inside the window, and its size. */
const GROVE: [x: number, y: number, size: number][] = [[196, 372, .36], [262, 378, .42], [60, 392, .5], [146, 408, .62], [232, 432, .82], [350, 470, 1.24]];

/** The world outside: sea to the horizon, a wooded headland, and trees that stir in the wind. */
export function outlook(c: Pen, t: number, k: number) {
  const { x, y, w, h } = PANE, wood = mix(C.card, C.energy, .16), ink = mix(mix(C.energy, C.ink, .5), C.ink, .5), sea = 226;
  c.save();
  c.translate(x, y);
  c.save();
  c.beginPath();
  c.rect(0, 0, w, h);
  c.clip();
  c.drawImage(cached("relay-view", () => plate(w, h, p => {
    const rand = brushRandom(41), all = new Path2D(), blue = mix(C.membrane, C.reporterA, .3), air = p.createLinearGradient(0, 0, 0, sea);
    all.rect(0, 0, w, h);
    for (const [at, a] of [[0, .62], [.6, .3], [1, .08]]) air.addColorStop(at, mix(C.paper, blue, a));
    p.fillStyle = air;
    p.fillRect(0, 0, w, h);
    for (const [cx, cy, rx] of [[96, 70, 74], [300, 116, 96], [180, 156, 60]]) for (let i = 0; i < 12; i++) bloom(p, cx + rx * (2 * rand() - 1), cy - 12 * rand(), 14 + 16 * rand(), 5 + 7 * rand(), C.card, .5, 4 + i);
    const deep = p.createLinearGradient(0, sea, 0, h);
    deep.addColorStop(0, mix(blue, C.paper, .3));
    deep.addColorStop(1, mix(mix(C.ok, C.membrane, .6), C.paper, .3));
    p.fillStyle = deep;
    p.fillRect(0, sea, w, h - sea);
    for (let i = 0; i < 190; i++) { const v = rand() ** 1.6, long = 4 + 26 * v; line(p, `M${w * rand()} ${sea + 3 + 170 * v}q${long / 2} -1.4 ${long} 0`, wash(i % 3 ? C.card : mix(blue, C.ink, .4), .55), .7 + v); }
    // Far hills, and the low land the trees stand on.
    fill(p, `M206 ${sea + 1}C236 208 262 212 284 196C318 176 344 186 366 172C388 160 404 166 416 160V${sea + 1}Z`, mix(mix(C.ok, C.membrane, .5), C.paper, .38));
    const land = new Path2D(`M-4 372C60 350 120 352 176 358C250 352 320 346 ${w + 4} 330V${h + 4}H-4Z`);
    fill(p, land, mix(lime(), C.paper, .16));
    p.save();
    p.clip(land);
    for (let i = 0; i < 16; i++) bloom(p, w * rand(), 366 + 50 * rand(), 40, 12, i % 2 ? C.ok : mix(C.energy, C.paper, .5), .4, 6 + i);
    p.restore();
    line(p, land, wash(dark(), .6), 1.4);
    grain(p, all, .3);
  })), 0, 0, w, h);
  for (let i = 0; i < 16; i++) line(c, `M${30 + (i * 97) % 200} ${sea + 8 + (i * 53) % 96}q9 -2 18 0`, wash(C.card, .5 + .45 * Math.sin(1.7 * t + 2.3 * i)), 1.8);
  for (const [i, [tx, ty, size]] of GROVE.entries()) {
    c.save();
    c.translate(tx, ty);
    c.transform(size, 0, -.022 * Math.sin(t * 1.2 + i * 1.3), size, 0, 0);
    c.drawImage(tree(), -100, -250, 200, 260);
    c.restore();
  }
  // Its two wings stand open, away from us.
  for (const [from, to] of [[0, 34], [w, w - 34]]) {
    const wing = `M${from} -4L${to} 26V${h - 22}L${from} ${h + 4}Z`;
    fill(c, wing, wash(C.card, .3));
    line(c, wing, ink, 11);
    line(c, wing, wood, 7);
    line(c, `M${from} ${h * .5}H${to}`, ink, 8);
    line(c, `M${from} ${h * .5}H${to}`, wood, 5);
  }
  c.restore();
  const frame = new Path2D(), sill = new Path2D();
  frame.rect(-9, -9, w + 18, h + 18);
  line(c, frame, ink, 18 + 5.2 / k);
  line(c, frame, wood, 18);
  sill.roundRect(-34, h, w + 68, 24, 4);
  line(c, sill, ink, 5.2 / k);
  fill(c, sill, mix(wood, C.paper, .3));
  c.restore();
}

// ---------- ten kilos, spent and breathed out ----------

/** The fat they carry: seen through the coat as strongly as `seen`, with the part `left` of it still there. */
export interface Fat { t: number; left: number; seen: number }
const N = 260;
/** Golden grains inside the trunk, as in the glass figure of the beginning. One after another they shrink away. */
function carried(c: Pen, shape: Path2D, { t, left, seen }: Fat) {
  const spots = grainsAt(), golds = [C.oil, mix(C.oil, C.paper, .3), mix(C.oil, C.proton, .28)], paths = golds.map(() => new Path2D());
  spots.forEach(({ at: [x, y], luck, turn }, i) => {
    const r = (9 + 4 * luck) * clamp((left * 1.06 - turn) / .06);
    if (r < .4) return;
    const px = x + 4 * Math.sin(t * 1.1 + y * .02 + i), py = y + 4 * Math.cos(t * .9 + x * .02 + i * 2);
    paths[i % 3].moveTo(px + r, py);
    paths[i % 3].arc(px, py, r, 0, 7);
  });
  faded(c, seen, () => {
    c.clip(shape);
    const g = c.createRadialGradient(436, 420, 40, 436, 420, 215);
    for (const [at, a] of [[0, .94], [.62, .86], [1, 0]]) g.addColorStop(at, wash(mix(skin, C.paper, .62), a));
    c.fillStyle = g;
    c.fillRect(330, 180, 220, 470);
    paths.forEach((p, i) => { line(c, p, wash(mix(C.oil, C.ink, .5), .8), 3.4); fill(c, p, golds[i]); });
  });
}
let spots: { at: Spot; luck: number; turn: number }[] | undefined;
const grainsAt = () => spots ??= (() => {
  const rand = brushRandom(823);
  for (let i = 0; i < 9; i++) rand();
  return trunk(N).map(at => ({ at, luck: rand(), turn: rand() }));
})();

/** How far each of the three breaths goes. The last one goes out at the window. */
const REACH = [560, 500, 320];
/** Carbon dioxide in each breath, a few pieces large enough to be known. `small` shrinks them as we come close. */
export function exhale(c: Pen, t: number, breaths: number[], at: (t: number) => Spot, small: number) {
  const rand = brushRandom(77);
  for (let i = 0; i < 9; i++) rand();
  for (const b of breaths) for (let i = 0; i < 5; i++) {
    const [l0, l1] = [rand(), rand()], out = b + .13 * i, v = t - out;
    if (v <= 0 || v >= 1.9) continue;
    const [x, y] = onBody(at(t), NOSE.x + 40, NOSE.y + 14), d = 340 * (1 - Math.exp(-2.2 * v)) * (.5 + .14 * i);
    // It keeps ahead of the walker, and is only seen once it is clear of the face.
    const r = 23 * ease(v, .22, .3) * clamp((1.9 - v) / .5) * small;
    if (r > .5) carbonDioxide(c, x + d, y + ((i % 3) - 1) * .26 * d - 14 * v, r, { angle: (l0 - .5) * 1.6 + (l1 - .5) * v });
  }
}
/** Breath that shows in the cold. */
export function puffs(c: Pen, t: number, breaths: number[], at: (t: number) => Spot, ink: string) {
  for (const [n, b] of breaths.entries()) for (let i = 0; i < 9; i++) {
    const v = (t - b - i * .05) / 2.6;
    if (v <= 0 || v >= 1) continue;
    const [x, y] = onBody(at(b + i * .05), NOSE.x + 10, NOSE.y + 10), d = REACH[n] * (1 - (1 - v) ** 3.4) * (1 - .07 * i);
    cloud(c, x + d, y + .06 * d + Math.sin(i * 2.6 + n) * 60 * v ** .7 - 60 * v, 46 + (90 + .42 * REACH[n]) * v ** .7 * (.7 + .3 * Math.cos(i * 1.9)), i * 1.3 + n + .4 * v, clamp(v * 12) * (1 - v) ** 1.1, ink);
  }
}

// ---------- the breath that comes back ----------

/** Where oxygen comes from, inside the window: the crowns of the trees, and the open sea. */
const SOURCES: Spot[] = [[336, 236], [140, 262], [44, 238], [228, 292], [116, 230], [382, 268], [66, 300], [190, 236]];
/** How many times further off it starts than the nose is. */
const FAR = 7;
/** Oxygen from far away: it comes in at the window, larger as it nears, and is drawn in at the nose, which is at (x, y). */
export function given(c: Pen, t: number, from: number, x: number, y: number) {
  for (let n = 0; n < 60; n++) {
    const s = (k: number) => { const v = Math.sin(n * 91.7 + k * 47.3) * 43758.5; return v - Math.floor(v); };
    const born = from + n * .34, u = (t - born) / (2.3 + .5 * s(1));
    if (u <= 0 || u >= 1) continue;
    const [sx, sy] = SOURCES[n % SOURCES.length], near = 1 / lerp(FAR, 1, ease(u, 0, 1)), e = (near - 1 / FAR) / (1 - 1 / FAR);
    const px = lerp(PANE.x + sx + 26 * (s(2) - .5), x, e), py = lerp(PANE.y + sy, y, e) - 110 * (s(3) - .45) * Math.sin(Math.PI * e) - 14 * Math.sin(Math.PI * u) + 3 * Math.sin(2 * t + n);
    faded(c, clamp(u * 5) * clamp((1 - u) * 7), () => oxygen(c, px, py, 3.4 + 9 * Math.min(e * 1.7, 1) - 5.5 * clamp(e * 3 - 2), { angle: n + t * (s(4) - .5) * 2 }));
  }
}
