// The painted parts of the island story: the atoll from the air, the typhoon,
// the beach and its people. Everything is painted once and moved by island.ts.
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, cached, clamp, faded, lerp, mix, wash } from "../kit";

const lagoon = mix(C.membrane, C.ok, .42);
const deep = mix(C.membrane, C.ink, .18);
const leaf = mix(C.ok, C.energy, .3);
const forest = mix(C.ok, C.ink, .45);
const umber = mix(C.energy, C.ink, .62);
const sand = mix(C.paper, C.energy, .2);
const slate = mix(C.machine, C.ink, .3);

/** Open ocean, filling the frame. */
export const ocean = () => cached("island-ocean", () => plate(W, H, c => {
  const all = new Path2D();
  all.rect(0, 0, W, H);
  fill(c, all, mix(deep, C.paper, .5));
  const rand = brushRandom(90);
  for (let i = 0; i < 26; i++) bloom(c, W * rand(), H * rand(), 120 + 150 * rand(), 40 + 60 * rand(), i % 3 ? deep : lagoon, .16, 60 + i);
  for (let i = 0; i < 420; i++) {
    const x = rand() * W, y = rand() * H, w = 8 + 34 * rand();
    line(c, `M${x} ${y}q${w / 2} ${-2 - 2 * rand()} ${w} 0`, wash(i % 3 ? C.paper : deep, .28), .8);
  }
  grain(c, all, .32);
}));

/** Sun on the swell: short glints that come and go in place. */
export function glints(c: Pen, t: number, from: number, to: number, strength: number) {
  const rand = brushRandom(51);
  for (let i = 0; i < 90; i++) {
    const x = rand() * W, y = from + (to - from) * rand(), beat = rand() * 7, w = 5 + 12 * rand();
    const on = Math.max(0, Math.sin(t * (.8 + .5 * rand()) + beat));
    line(c, `M${x + 3 * Math.sin(t * .4 + beat)} ${y}q${w / 2} -2 ${w} 0`, wash(C.paper, strength * on), 1.4);
  }
}

/** How far the reef reaches in each direction from the middle of the lagoon: a rounded, uneven triangle. */
const reach = (a: number) => 1 + .06 * Math.cos(3 * a - 1.2) + .03 * Math.sin(5 * a + .6) + .014 * Math.sin(11 * a + 2) + .008 * Math.sin(23 * a);
const onReef = (a: number, k: number): [number, number] => [486 + 376 * k * reach(a) * Math.cos(a), 272 + 192 * k * reach(a) * Math.sin(a)];
const REEF = new Path2D();
for (let i = 0; i < 240; i++) REEF.lineTo(...onReef(i * Math.PI / 120, 1));
REEF.closePath();

/** Land heaped on the reef from one direction to another, `wide` at its widest. */
function islet(from: number, to: number, wide: number, lean: number) {
  const p = new Path2D(), n = 90;
  const width = (u: number) => wide * Math.sin(Math.PI * u ** lean) ** .75 * (1 + .1 * Math.sin(9 * u + from) + .04 * Math.sin(27 * u));
  for (let i = 0; i <= n; i++) p.lineTo(...onReef(lerp(from, to, i / n), 1.02 + .008 * Math.sin(17 * lerp(from, to, i / n))));
  for (let i = n; i >= 0; i--) p.lineTo(...onReef(lerp(from, to, i / n), 1.02 - width(i / n)));
  p.closePath();
  return p;
}
/** The three islets on the ring: the near one is home. */
const HOME = islet(.02, 2.86, .66, 1.25), NORTH = islet(-1.12, -.42, .2, 1), WEST = islet(3.42, 4.02, .17, .9);

/** One palm seen from above: a few fronds round a dark heart. */
function crown(c: Pen, x: number, y: number, r: number, turn: number, ink: string) {
  const fronds = new Path2D();
  for (let i = 0; i < 7; i++) {
    const a = turn + i * .9;
    fronds.moveTo(x, y);
    fronds.quadraticCurveTo(x + Math.cos(a) * r * .6, y + Math.sin(a) * r * .4 - r * .3, x + Math.cos(a) * r, y + Math.sin(a) * r * .72);
  }
  line(c, fronds, ink, r * .24);
}

/** Pingelap from the air, looking across it. `bare` is the island after the storm. */
export const atoll = (bare: boolean) => cached(`island-atoll-${bare}`, () => plate(W, H, c => {
  const ring = REEF;
  const rand = brushRandom(229);
  // The reef's skirt falls away into deep water without an edge.
  for (let i = 0; i < 64; i++) {
    const a = i * Math.PI / 32;
    bloom(c, 490 + 368 * Math.cos(a), 266 + 172 * Math.sin(a), 74, 48, mix(lagoon, C.paper, .3), .16, 20 + i);
  }
  c.save();
  c.clip(ring);
  fill(c, ring, mix(lagoon, C.paper, .45));
  bloom(c, 500, 240, 280, 110, lagoon, .55, 26);
  bloom(c, 560, 220, 170, 64, C.membrane, .4, 37);
  bloom(c, 320, 180, 130, 50, C.paper, .3, 83);
  for (let i = 0; i < 150; i++) {
    const x = 130 + rand() * 740, y = 90 + rand() * 280, w = 12 + 40 * rand();
    line(c, `M${x} ${y}q${w / 2} -2 ${w} 0`, wash(C.paper, .5), .8);
  }
  grain(c, ring, .5);
  c.restore();
  // The reef flat: pale shallows, coral heads, and surf breaking along the outside.
  line(c, ring, wash(mix(lagoon, C.paper, .62), .9), 38);
  line(c, ring, wash(mix(C.energy, C.paper, .62), .75), 20);
  c.lineWidth = 34;
  for (let i = 0; i < 5200; i++) {
    const x = 80 + 830 * rand(), y = 50 + 430 * rand();
    c.lineWidth = 34;
    if (!c.isPointInStroke(ring, x * scaleOf(c), y * scaleOf(c))) continue;
    c.beginPath();
    c.ellipse(x, y, 1 + 3.4 * rand(), .7 + 1.8 * rand(), 0, 0, 7);
    c.fillStyle = wash([umber, lagoon, forest][i % 3], .3);
    c.fill();
  }
  for (let i = 0; i < 3; i++) {
    c.save();
    c.translate(490, 266);
    c.scale(1.055 + .012 * i, 1.075 + .018 * i);
    c.translate(-490, -266);
    c.setLineDash([30 - 7 * i, 6 + 5 * i, 12, 9]);
    line(c, ring, wash(C.paper, .95 - .25 * i), 4 - i);
    c.restore();
  }
  for (const [k, land] of [NORTH, WEST, HOME].entries()) {
    line(c, land, sand, 9);
    fill(c, land, sand);
    line(c, land, wash(umber, .4), 1);
    c.save();
    c.clip(land);
    for (let i = 0; i < 26; i++) {
      const x = k === 2 ? 150 + 730 * rand() : k ? 150 + 100 * rand() : 740 + 140 * rand();
      const y = k === 2 ? 300 + 180 * rand() : 90 + 100 * rand();
      bloom(c, x, y, 58, 26, bare ? umber : i % 3 ? leaf : C.ok, bare ? .1 : .2, 7 + i);
    }
    grain(c, land, .55);
    c.restore();
    // Palms crowd the lagoon side. The storm leaves a few, and trunks on the ground.
    const palms = k === 2 ? 190 : 60;
    for (let i = 0; i < palms; i++) {
      const u = (i + rand()) / palms;
      const [from, to, inner] = [[-1.1, -.44, .84], [3.44, 4, .86], [.12, 2.76, .42]][k];
      const [x, y] = onReef(lerp(from, to, u), k === 2 ? inner + .5 * (Math.abs(u - .46) * 1.5) ** 2 + .17 * rand() : inner + .17 * rand());
      if (!c.isPointInPath(land, x * scaleOf(c), y * scaleOf(c))) continue;
      const r = (k === 2 ? 11 : 7) * (.8 + .5 * rand());
      if (!bare || i % 9 === 0) crown(c, x, y, bare ? r * .75 : r, 6 * rand(), bare ? mix(umber, leaf, .3) : mix(forest, leaf, .7 * rand()));
      else if (i % 2) line(c, `M${x} ${y}l${r * 1.7} ${r * (rand() - .3)}`, wash(umber, .8), 1.7);
    }
  }
}));

const scaleOf = (c: Pen) => c.getTransform().a;

/** Exactly `count` places to stand on the home islet, in a shuffled order that begins with `alone` well apart. */
export function dwellings(count: number, alone: number) {
  const c = plate(8, 8, () => {}).getContext("2d")!;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.lineWidth = 11;
  for (let gap = 9; ; gap -= .25) {
    const rand = brushRandom(4021), spots: { x: number; y: number; rank: number }[] = [];
    for (let y = 290, row = 0; y < 486; y += gap * .92, row++) for (let x = 90 + gap / 2 * (row % 2); x < 890; x += gap) {
      const px = x + gap * (rand() - .5), py = y + gap * (rand() - .5), rank = rand();
      if (c.isPointInPath(HOME, px, py) && !c.isPointInStroke(HOME, px, py)) spots.push({ x: px, y: py, rank });
    }
    if (spots.length < count) continue;
    spots.sort((a, b) => a.rank - b.rank);
    // The first ones, who will be left alone, stand clear of each other.
    const apart: typeof spots = [];
    for (const s of spots) if (apart.length < alone && apart.every(o => Math.hypot(o.x - s.x, o.y - s.y) > 31)) apart.push(s);
    return [...apart, ...spots.filter(s => !apart.includes(s))].slice(0, count);
  }
}

/** A person too small for features, standing at (x, y), `h` tall. */
export function tiny(p: Path2D, x: number, y: number, h: number) {
  p.moveTo(x + h * .15, y - h * .85);
  p.arc(x, y - h * .85, h * .15, 0, 7);
  p.moveTo(x - h * .2, y - h * .62);
  p.quadraticCurveTo(x, y - h * .76, x + h * .2, y - h * .62);
  p.lineTo(x + h * .14, y);
  p.lineTo(x - h * .14, y);
  p.closePath();
}

/** One ring of the typhoon's cloud, between two radii of a unit storm 300 across. */
const cloudRing = (i: number) => cached(`island-storm-${i}`, () => plate(600, 600, c => {
  const rand = brushRandom(700 + i);
  const [r0, r1, arms] = [[140, 246, 5], [66, 176, 4], [27, 92, 5]][i];
  // Grey undersides first, then thinner greys and whites over them, each leaving some of the last.
  for (const [layer, ink] of [slate, mix(slate, C.paper, .55), C.paper, mix(slate, C.paper, .8), C.paper].entries()) for (let arm = 0; arm < arms; arm++) {
    const start = arm * 2 * Math.PI / arms + i;
    const n = 34;
    for (let s = 0; s < n; s++) {
      const u = s / (n - 1), r = r0 + (r1 - r0) * u, lag = [.27, .16, -.04, .1, -.1][layer] + .1 * rand();
      const a = start + 2.1 * Math.log(r / r0) * (i ? 1 : 1.5) + lag, size = r * (.075 + .095 * rand()) * [1.1, 1, 1, .6, .62][layer] * (i ? 1 : 1 - .5 * u);
      bloom(c, 300 + r * Math.cos(a), 300 + r * Math.sin(a), size * 1.25, size, ink, [.6, .55, .8, .5, .9][layer] * (1 - .5 * u * +(i === 0)), 1 + Math.floor(rand() * 900));
    }
  }
  // Brush lines drawn in towards the eye.
  for (let k = 0; k < 46; k++) {
    const path = new Path2D(), from = r0 + (r1 - r0) * .75 * rand(), a0 = 7 * rand();
    for (let s = 0; s <= 24; s++) {
      const r = from * (1 + .017 * s), a = a0 + 2.1 * Math.log(r / from);
      if (r < 256) path.lineTo(300 + r * Math.cos(a), 300 + r * Math.sin(a));
    }
    line(c, path, wash(k % 3 ? slate : C.paper, .3), .4 + .7 * rand());
  }
  c.globalCompositeOperation = "source-atop";
  const all = new Path2D();
  all.rect(0, 0, 600, 600);
  grain(c, all, .5);
}));

/** A typhoon of the northern Pacific from above, turning anticlockwise round its eye. */
export function typhoon(c: Pen, x: number, y: number, radius: number, t: number) {
  for (const [i, speed] of [.13, .24, .42].entries()) {
    c.save();
    c.translate(x, y);
    c.scale(radius / 250, radius / 250 * .76);
    c.rotate(-speed * t);
    c.drawImage(cloudRing(i), -300, -300, 600, 600);
    c.restore();
  }
}

/** The storm from inside: a bank of cloud wider than the frame. */
export const cloudBank = () => cached("island-bank", () => plate(960, 420, c => {
  const rand = brushRandom(311);
  for (const [ink, n, a] of [[slate, 80, .7], [mix(slate, C.paper, .4), 60, .7], [C.paper, 40, .7], [mix(slate, C.paper, .3), 34, .6], [mix(slate, C.paper, .75), 44, .7], [C.paper, 20, .8]] as const) {
    for (let i = 0; i < n; i++) {
      const x = 190 + 580 * rand(), y = 70 + 280 * rand(), size = 34 + 52 * rand();
      bloom(c, x, y, size * 1.5, size * .8, ink, a, 1 + Math.floor(900 * rand()));
    }
  }
  c.globalCompositeOperation = "source-atop";
  const all = new Path2D();
  all.rect(0, 0, 960, 420);
  grain(c, all, .5);
}));

/** The lagoon from the beach. The plate runs past the frame so the view can move. */
export const beach = () => cached("island-beach", () => plate(1160, 660, c => {
  c.translate(100, 60);
  const rand = brushRandom(77);
  const sky = new Path2D("M-100 -60H1060V186H-100Z"), sea = new Path2D("M-100 186H1060V352Q760 306 480 328T-100 340Z");
  const shore = new Path2D("M-100 340Q240 352 480 328T1060 352V600H-100Z");
  fill(c, sky, mix(C.membrane, C.paper, .76));
  c.save();
  c.clip(sky);
  bloom(c, 160, 20, 360, 90, C.membrane, .32, 5);
  bloom(c, 760, 0, 330, 60, C.membrane, .24, 15);
  for (let i = 0; i < 7; i++) bloom(c, 160 * i, 190, 190, 34 + 16 * (i % 3), C.paper, .42, 25 + i);
  for (const [x, y, s] of [[250, 118, 1], [330, 104, 1.3], [410, 124, .9], [-20, 140, 1.1], [905, 130, 1], [980, 116, 1.2]]) {
    bloom(c, x, y + 10, 62 * s, 16 * s, C.machine, .24, x + 200);
    bloom(c, x, y, 60 * s, 20 * s, C.paper, .95, x + 201);
  }
  grain(c, sky, .22);
  c.restore();
  fill(c, sea, mix(lagoon, C.paper, .35));
  c.save();
  c.clip(sea);
  fill(c, "M-100 186H1060V213H-100Z", mix(deep, C.paper, .16));
  for (let i = 0; i < 12; i++) bloom(c, -80 + 100 * i, 250 + 12 * Math.sin(i * 2), 120, 24, i % 3 ? lagoon : C.membrane, .4, 40 + i);
  for (let i = 0; i < 12; i++) bloom(c, -80 + 100 * i, 330, 100, 22, C.paper, .4, 80 + i);
  for (let i = 0; i < 230; i++) {
    const y = 218 + 118 * rand() ** 1.3, w = 6 + (y - 210) * .4 * rand(), x = -100 + 1160 * rand();
    line(c, `M${x} ${y}q${w / 2} -2 ${w} 0`, wash(i % 4 ? C.paper : deep, .5), .6 + (y - 210) / 120);
  }
  grain(c, sea, .42);
  // Waves break on the far side of the reef.
  for (let i = 0; i < 90; i++) {
    const x = -100 + 13 * i + 10 * rand(), w = 8 + 22 * rand();
    line(c, `M${x} ${213 + rand()}q${w * .4} ${-3 - 3 * rand()} ${w} 0`, wash(C.paper, .9), 1.5 + 2.2 * rand());
  }
  c.restore();
  // The islet across the lagoon.
  const far = new Path2D("M120 215C150 200 200 197 262 198C334 197 392 206 424 216Z");
  fill(c, far, sand);
  for (let i = 0; i < 54; i++) {
    const x = 142 + 256 * (i + rand()) / 54, y = 203 + 5 * rand(), h = 14 + 22 * rand() * Math.sin(Math.PI * (x - 120) / 304);
    bloom(c, x, y - 4, 9, 7, forest, .5, 1 + i);
    line(c, `M${x} ${y}q${3 * rand()} ${-h / 2} ${2 - 4 * rand()} ${-h}`, umber, 1);
    crown(c, x, y - h, 8, 6 * rand(), mix(forest, leaf, .6 * rand()));
  }
  line(c, far, wash(umber, .6), 1);
  fill(c, shore, mix(sand, C.paper, .3));
  c.save();
  c.clip(shore);
  for (let i = 0; i < 16; i++) bloom(c, -100 + 1160 * rand(), 390 + 200 * rand(), 170, 34, i % 3 ? C.energy : umber, .1, 130 + i);
  for (let i = 0; i < 700; i++) dot(c, -100 + 1160 * rand(), 350 + 250 * rand(), .5 + .9 * rand(), wash(umber, .35));
  grain(c, shore, .4);
  c.restore();
  const wet = "M-100 340Q240 352 480 328T1060 352";
  line(c, wet, wash(C.paper, .95), 7);
  c.translate(0, 7);
  line(c, wet, wash(umber, .22), 5);
}));

/** A sailing canoe, about 90 wide, afloat at the origin. */
export const canoe = () => cached("island-canoe", () => plate(120, 110, c => {
  const sail = new Path2D("M52 84C40 50 46 24 66 6C88 26 98 50 96 74Z");
  fill(c, sail, mix(C.energy, C.paper, .3));
  c.save();
  c.clip(sail);
  bloom(c, 84, 50, 26, 40, C.proton, .5, 6);
  hatch(c, sail, new Path2D("M66 6L58 90M66 6L74 90M66 6L88 90"), umber);
  grain(c, sail, .8);
  c.restore();
  line(c, sail, umber, 1.6);
  line(c, "M66 6Q60 50 64 92", umber, 2);
  const hull = new Path2D("M12 84Q60 98 110 82Q100 102 62 102T12 84Z");
  fill(c, hull, umber);
  grain(c, hull, .8);
  line(c, hull, C.ink, 1.4);
}));

/** Hibiscus growing at the edge of the frame. Its root is at the bottom centre. */
export const hibiscus = () => cached("island-hibiscus", () => plate(320, 300, c => {
  const rand = brushRandom(19);
  for (let i = 0; i < 74; i++) {
    const a = Math.PI * (1.02 + .96 * rand()), r = 40 + 190 * Math.sqrt(rand());
    const x = 160 + .66 * r * Math.cos(a), y = 290 + r * Math.sin(a) * .98, s = 15 + 13 * rand();
    c.save();
    c.translate(x, y);
    c.rotate(a + Math.PI / 2 + 1.4 * (rand() - .5));
    const blade = new Path2D(`M0 ${s}C${s} ${s * .4} ${s * .7} ${-s * .8} 0 ${-s * 1.3}C${-s * .7} ${-s * .8} ${-s} ${s * .4} 0 ${s}Z`);
    fill(c, blade, mix(mix(C.ok, C.ink, .4 * rand()), leaf, .65 * rand()));
    grain(c, blade, .7);
    line(c, blade, wash(forest, .9), 1);
    line(c, `M0 ${s}V${-s}`, wash(C.paper, .4), .9);
    c.restore();
  }
  for (const [x, y, s] of [[96, 122, 1.1], [190, 84, 1.25], [232, 168, 1], [142, 196, 1.15], [60, 212, .85]]) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.rotate(x);
    for (let i = 0; i < 5; i++) {
      c.rotate(2 * Math.PI / 5);
      const petal = new Path2D("M0 0C-15 -8 -17 -27 -4 -31Q2 -27 7 -31C19 -25 14 -8 0 0Z");
      fill(c, petal, mix(C.selfish, C.paper, .16));
      bloom(c, 0, -8, 8, 12, C.selfish, .8, 4 + i);
      grain(c, petal, .7);
      line(c, petal, mix(C.selfish, C.ink, .4), 1.1);
    }
    line(c, "M0 0Q8 -8 11 -19", C.energy, 3);
    for (let i = 0; i < 4; i++) dot(c, 8 + i, -13 - 3 * i, 1.9, C.energy);
    c.restore();
  }
}));

/** Coconut fronds that hang into the frame from above, swaying from the origin. */
export function fronds(c: Pen, t: number) {
  for (const [i, turn] of [-.62, -.16, .3, .8, 1.3].entries()) {
    c.save();
    c.rotate(turn + .025 * Math.sin(t * .9 + i));
    c.drawImage(cached("island-frond", () => plate(330, 150, c => {
      c.translate(8, 30);
      const rib = (u: number) => [310 * u, 74 * u * u];
      for (let i = 0; i < 92; i++) {
        const u = .06 + .94 * i / 92, [x, y] = rib(u), side = i % 2 ? 1 : -1, l = 62 * Math.sin(Math.PI * (.14 + .8 * u));
        const tip = [x + l * .55, y + side * l * .55 + l * .38];
        const blade = new Path2D(`M${x - 3} ${y}Q${(x + tip[0]) / 2 + 3} ${(y + tip[1]) / 2 - 7} ${tip[0]} ${tip[1]}Q${(x + tip[0]) / 2 - 4} ${(y + tip[1]) / 2 + 2} ${x + 3} ${y}Z`);
        fill(c, blade, mix(mix(C.ok, C.ink, .34), leaf, i * 7 % 10 / 13));
        line(c, blade, wash(forest, .7), .6);
      }
      line(c, "M0 0Q155 0 310 74", mix(umber, leaf, .4), 3.4);
    })), -8, -30, 330, 150);
    c.restore();
  }
}

/** Which of a person's two copies are changed: the one worn on the left, the one on the right. */
export type Copies = readonly [left: boolean, right: boolean];

const TUNIC = "M50 57C40 58 33 62 31 72L36 112C35 140 30 164 27 186Q60 197 93 186C90 164 85 140 84 112L89 72C87 62 80 58 70 57Q60 63 50 57Z";
const half = (side: number) => new Path2D(side ? "M60 40H110V210H60Z" : "M10 40H60V210H10Z");
const skin = mix(mix(C.proton, C.ink, .52), C.paper, .14);

/** What people wear: undyed, sea blue, leaf green, straw; then the plain blue and gray of the ponds that follow. */
const DYES = () => [mix(C.paper, C.energy, .16), mix(C.membrane, C.paper, .58), mix(C.ok, C.paper, .58), mix(C.energy, C.paper, .45), C.membrane, C.dead];
/** Someone's looks: how they wear their hair, what they wear, and whether they face us. */
export const dressed = (hair: number, dye: number, front = false) => hair % 3 + 3 * dye + (front ? 100 : 0);

function cloth(c: Pen, side: number, changed: boolean, paleness = 0, dye = 0) {
  const tunic = new Path2D(TUNIC), ink = changed ? C.selfish : DYES()[dye];
  c.save();
  c.clip(half(side));
  c.save();
  c.clip(tunic);
  fill(c, tunic, changed ? mix(ink, C.paper, .12 + paleness) : ink);
  bloom(c, side ? 86 : 34, 150, 20, 60, changed ? mix(ink, C.ink, .25) : umber, changed ? .5 : .2, 8 + side);
  hatch(c, tunic, new Path2D("M42 120Q40 160 36 190M50 126Q50 160 47 192M71 126Q71 160 74 192M80 120Q81 160 85 190"), mix(ink, C.ink, .5));
  grain(c, tunic, .7);
  c.restore();
  line(c, tunic, mix(changed ? ink : umber, C.ink, .45), 3);
  c.restore();
}

/** Someone looking out to sea, or turned round to us. The two halves of the cloth are the two copies of the gene. */
const someone = (look: number, copies: Copies, shading: boolean) => cached(`someone-${look}-${copies}-${shading}`, () => plate(130, 250, c => {
  c.translate(5, 0);
  const front = look >= 100, style = look % 100 % 3, dye = Math.floor(look % 100 / 3);
  const dark = mix(skin, C.ink, .45);
  const limb = (d: string, w: number) => {
    line(c, d, dark, w + 3);
    line(c, d, skin, w);
  };
  limb("M48 180Q48 210 47 236", 11);
  limb("M72 180Q72 210 73 236", 11);
  limb("M46 239L41 242M74 239L79 242", 7);
  limb("M35 72Q23 104 24 140", 9);
  if (shading) limb("M86 72L110 54L79 23", 9);
  else limb("M85 72Q97 104 96 140", 9);
  const mane = mix(C.ink, umber, .22);
  if (front && style === 1) fill(c, "M42 34C38 6 82 6 78 34C84 56 82 76 80 88Q60 80 40 88C37 72 37 54 42 34Z", mane);
  limb("M60 44V60", 12);
  c.beginPath();
  c.ellipse(60, 29, 15, 18.5, 0, 0, 7);
  c.fillStyle = skin;
  c.fill();
  c.lineWidth = 2;
  c.strokeStyle = dark;
  c.stroke();
  const hair = new Path2D([
    "M43 34C40 8 80 8 77 34Q70 46 60 45T43 34Z",
    "M42 34C38 6 82 6 78 34C84 56 80 76 76 84Q60 90 45 84C40 72 37 54 42 34Z",
    "M43 33C40 9 80 9 77 33Q70 44 60 43T43 33ZM51 11C49 -1 71 -1 69 11Q60 17 51 11Z",
  ][style]);
  if (front) {
    fill(c, "M43 32C39 7 81 7 77 32C74 22 67 18 60 19S46 22 43 32Z", mane);
    if (style === 2) fill(c, "M51 13C49 0 71 0 69 13Z", mane);
    for (const x of [54, 66]) dot(c, x, 31, 1.9, C.ink);
    line(c, "M55 38.5Q60 42 65 38.5", C.ink, 1.7);
  } else if (style !== 1) fill(c, hair, mane);
  cloth(c, 0, copies[0], 0, dye);
  cloth(c, 1, copies[1], 0, dye);
  line(c, "M60 62V193", wash(C.ink, .55), 1.4);
  if (front) return;
  if (style === 1) fill(c, hair, mane);
  hatch(c, hair, new Path2D("M48 14Q44 40 48 84M55 11Q53 40 55 86M65 11Q67 40 65 86M72 14Q76 40 72 84"), wash(C.paper, .3));
}));

/** Draw a person standing at (x, y), `h` tall. */
export function person(c: Pen, x: number, y: number, h: number, look: number, copies: Copies = [false, false], alpha = 1, shading = 0) {
  const w = h * 130 / 246, top = y - h;
  faded(c, alpha, () => {
    if (shading < 1) c.drawImage(someone(look, copies, false), x - w / 2, top, w, h * 250 / 246);
    if (shading > 0) faded(c, shading, () => c.drawImage(someone(look, copies, true), x - w / 2, top, w, h * 250 / 246));
  });
}

/** One changed copy by itself: half of somebody's cloth, on its way to a child. */
export function copy(c: Pen, x: number, y: number, h: number, side: number, alpha: number) {
  const w = h * 130 / 246;
  faded(c, alpha, () => c.drawImage(cached(`copy-${side}`, () => plate(130, 250, c => {
    c.translate(5, 0);
    cloth(c, side, true);
    line(c, "M60 60V193", mix(C.selfish, C.ink, .45), 3);
  })), x - w / 2, y - h, w, h * 250 / 246));
}

/** Everything seen without colour, spreading from a point until it fills the frame. */
export function drain(c: Pen, x: number, y: number, k: number) {
  if (k <= 0) return;
  c.save();
  c.globalCompositeOperation = "saturation";
  c.fillStyle = "#808080";
  c.beginPath();
  c.arc(x, y, 1120 * clamp(k), 0, 7);
  c.fill();
  c.restore();
}

/** More light than the eye can take: pale things burn out first. */
export function glare(c: Pen, k: number) {
  if (k <= 0) return;
  c.save();
  c.globalCompositeOperation = "color-dodge";
  const v = Math.round(255 * clamp(k * .9));
  c.fillStyle = `rgb(${v},${v},${v})`;
  c.fillRect(0, 0, W, H);
  c.restore();
}

/** Bare ground with the sea on every side: the page on which the family tree is drawn. */
export const shoreline = () => cached("island-shoreline", () => plate(W, H, c => {
  c.drawImage(ocean(), 0, 0, W, H);
  const land = new Path2D("M30 -20C16 90 40 180 22 280S36 440 24 560H938C920 450 946 370 934 270S944 90 928 -20Z");
  for (const [ink, w] of [[mix(lagoon, C.paper, .45), 34], [C.paper, 13], [sand, 7]] as const) line(c, land, wash(ink, .9), w);
  fill(c, land, C.paper);
  c.save();
  c.clip(land);
  for (let i = 0; i < 9; i++) bloom(c, 80 + 100 * i, i % 2 ? 60 : 480, 190, 90, C.energy, .02, 12 + i);
  grain(c, land, .07);
  c.restore();
  line(c, land, wash(umber, .5), 1.2);
}));
