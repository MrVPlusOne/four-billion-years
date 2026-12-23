// Artwork for the Brownian motion shot: a drop with pollen in it, the speck, the water's
// molecules, and three things ground to dust: pollen at Brown's microscope, a rock, the Sphinx.
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, cached, clamp, ease, faded, ground, lerp, mix, wash } from "../kit";
import { MOLECULE, SPECK } from "./brownian-model";

type P = [number, number];
const pairs = (s: string): P[] => s.trim().split(/\s+/).map(p => p.split(",").map(Number) as P);
/** A supple line through points. */
function through(points: string | P[], closed = false, path = new Path2D()) {
  const p = typeof points === "string" ? pairs(points) : points, n = p.length;
  const at = (i: number) => closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)];
  path.moveTo(...p[0]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    path.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
  }
  if (closed) path.closePath();
  return path;
}
const poly = (points: string | P[]) => {
  const path = new Path2D();
  for (const q of typeof points === "string" ? pairs(points) : points) path.lineTo(...q);
  path.closePath();
  return path;
};

/** Pools of colour inside a silhouette: [x, y, rx, ry, ink, strength]. */
type Pool = [number, number, number, number, string, number];
function painted(c: Pen, shape: Path2D, base: string, pools: Pool[], o: { grain?: number; ink?: string; width?: number; seed?: number } = {}) {
  fill(c, shape, base);
  c.save();
  c.clip(shape);
  pools.forEach(([x, y, rx, ry, ink, k], i) => bloom(c, x, y, rx, ry, ink, k, (o.seed ?? 5) + 13 * i));
  c.restore();
  grain(c, shape, .42 * (o.grain ?? .6));
  if (o.width !== 0) line(c, shape, o.ink ?? C.ink, o.width ?? 1.6);
}
/** Parallel strokes across a box, bent a little, for shading a form with `hatch`. */
function strokes(x: number, y: number, w: number, h: number, dx: number, dy: number, gap: number) {
  const path = new Path2D(), n = Math.ceil((Math.abs(dy) > Math.abs(dx) ? w : h) / gap);
  for (let i = 0; i <= n; i++) {
    const a = Math.abs(dy) > Math.abs(dx) ? x + i * gap : x, b = Math.abs(dy) > Math.abs(dx) ? y : y + i * gap;
    path.moveTo(a, b);
    path.quadraticCurveTo(a + dx * .5 + 3, b + dy * .5 - 2, a + dx, b + dy);
  }
  return path;
}

const ORANGE = () => mix(C.proton, C.energy, .3);
const OCHRE = () => mix(C.energy, C.ink, .3);
const WOOD = () => mix(mix(C.proton, C.energy, .5), C.ink, .45);
const BRASS = () => mix(C.energy, C.paper, .18);
const SKIN = () => mix(mix(C.proton, C.energy, .35), C.paper, .68);
const COAT = () => mix(C.ink, C.membrane, .22);
const STONE = () => mix(mix(C.dead, C.ink, .2), C.machine, .3);
const SAND = () => mix(mix(C.energy, C.proton, .28), C.paper, .5);

// ---------------------------------------------------------------- the drop

/** Units of the speck's world for each unit of the drop's picture. */
export const DROP_SCALE = 20;
/** The pollen in the drop, in units of the drop's picture around the place the speck turns. */
export const GRAINS: [number, number, number][] = [[-57, 9, 1], [-196, -42, .92], [118, -72, .96], [231, 62, 1.05], [62, 96, .9], [-128, 108, 1], [-268, 92, .95], [-42, -104, .86], [172, 118, .92], [24, -36, .5]];

const DOME = "92,432 78,414 84,372 112,306 168,222 252,146 352,98 478,82 606,96 706,142 790,216 848,302 876,370 882,414 868,432";
export const drop = () => cached("drop", () => plate(W, H, c => {
  c.drawImage(ground(), 0, 0, W, H);
  bloom(c, 160, 90, 330, 170, C.energy, .1, 3);
  bloom(c, 830, 200, 300, 260, C.membrane, .08, 8);
  // The glass it sits on, running out of the frame.
  const glass = poly("-20,400 980,400 980,560 -20,560");
  fill(c, glass, mix(C.membrane, C.paper, .87));
  bloom(c, 480, 480, 520, 60, C.membrane, .16, 21);
  bloom(c, 470, 462, 330, 20, C.paper, .8, 5);
  grain(c, glass, .22);
  line(c, "M-20 400H980", mix(C.membrane, C.ink, .45), 1.2);
  line(c, "M-20 505H980", mix(C.membrane, C.ink, .5), 2);
  line(c, "M-20 513H980", wash(C.membrane, .4), 1);
  const dome = through(DOME + " 480,447", true);
  fill(c, dome, "#e3f0f3");
  c.save();
  c.clip(dome);
  bloom(c, 250, 130, 330, 90, C.membrane, .3, 7);
  bloom(c, 860, 350, 120, 200, C.membrane, .34, 17);
  bloom(c, 90, 370, 90, 130, C.membrane, .3, 27);
  bloom(c, 480, 96, 420, 46, C.membrane, .34, 37);
  bloom(c, 520, 280, 330, 130, C.paper, .5, 47);
  bloom(c, 560, 408, 270, 38, C.paper, .95, 57);
  bloom(c, 640, 416, 150, 17, C.energy, .12, 58);
  c.restore();
  grain(c, dome, .3);
  line(c, dome, mix(C.membrane, C.ink, .62), 2.6);
  const rim = through("104,408 112,366 140,306 192,232 268,164 362,120 478,104");
  line(c, rim, wash(C.membrane, .35), 1.4);
}));

/** A pollen grain: a ball crowded with spines that all point outwards. It fills a plate of side 2.5 around radius 1. */
export const pollen = () => cached("pollen", () => plate(500, 500, c => {
  const R = 172, orange = ORANGE(), red = mix(C.proton, C.selfish, .55), pale = mix(C.energy, C.paper, .6);
  c.translate(250, 250);
  const body = new Path2D();
  body.arc(0, 0, R, 0, 7);
  painted(c, body, mix(orange, C.paper, .25), [[-40, -50, 130, 110, C.energy, .6], [70, 70, 130, 110, red, .6], [-90, 90, 90, 70, C.proton, .5]], { width: 1.5, ink: mix(red, C.ink, .4), grain: .9 });
  const n = 900, spines: [number, number, number][] = [];
  const rand = brushRandom(91);
  for (let i = 0; i < n; i++) {
    const z = 1 - 2 * (i + .5) / n, a = i * 2.39996 + .16 * rand();
    if (z > -.12) spines.push([Math.cos(a) * Math.sqrt(1 - z * z), Math.sin(a) * Math.sqrt(1 - z * z), z]);
  }
  spines.sort((a, b) => a[2] - b[2]);
  for (const [x, y, z] of spines) {
    const long = 1.27 + .04 * rand(), bx = x * R, by = y * R, tx = x * R * long, ty = y * R * long;
    const d = Math.hypot(x, y) || 1, nx = -y / d, ny = x / d, w = 11.5;
    const lit = clamp(.55 - .5 * (x * .6 + y * .8));
    // The foot of the spine is a disc seen at a slant, its two sides meet at the tip.
    const foot = new Path2D();
    foot.ellipse(bx, by, w * Math.max(.3, z), w, Math.atan2(y, x), 0, 7);
    fill(c, foot, mix(red, orange, .25 + .7 * lit));
    line(c, foot, wash(mix(red, C.ink, .35), .5), .7);
    fill(c, poly([[bx + nx * w * .86, by + ny * w * .86], [tx, ty], [bx - nx * w * .86, by - ny * w * .86]]), mix(orange, red, .75 - .6 * lit));
    fill(c, poly([[bx + nx * w * .8, by + ny * w * .8], [tx, ty], [bx + nx * w * .1, by + ny * w * .1]]), mix(pale, orange, .5 - .45 * lit));
    line(c, `M${bx + nx * w * .86} ${by + ny * w * .86}L${tx} ${ty}L${bx - nx * w * .86} ${by - ny * w * .86}`, wash(mix(red, C.ink, .5), .75), .8);
    dot(c, tx, ty, 2.7, mix(red, C.ink, .12));
  }
}));

/** The speck the film follows, about the origin at radius 1. */
export function speck(c: Pen, x: number, y: number, r: number, turn = 0) {
  const stamp = cached("speck", () => plate(200, 200, c => {
    c.translate(100, 100);
    const skin = through("-83,6 -78,-38 -45,-74 4,-85 50,-70 82,-33 84,12 66,55 27,83 -21,82 -64,56", true), ochre = OCHRE();
    painted(c, skin, mix(C.energy, C.paper, .3), [[-22, -26, 74, 60, mix(C.energy, C.paper, .35), .8], [30, 34, 66, 52, C.energy, .95], [48, 50, 54, 40, ochre, .7], [-56, 44, 46, 30, ochre, .4]], { grain: .9, ink: mix(ochre, C.ink, .55), width: 5 });
    const cuts = new Path2D();
    for (let r = 58; r < 84; r += 6) cuts.arc(-2, -2, r, .15 + (84 - r) * .012, 1.75 - (84 - r) * .012), cuts.moveTo(400, 0);
    hatch(c, skin, cuts, mix(ochre, C.ink, .4));
    const rand = brushRandom(437);
    for (let i = 1; i < 46; i++) {
      const a = i * 2.39996, d = 74 * Math.sqrt(i / 46);
      dot(c, d * Math.cos(a), d * Math.sin(a), 1.6 + 2.7 * rand(), i % 5 ? wash(ochre, .75) : wash(C.paper, .7));
    }
  }));
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.drawImage(stamp, -r * 1.18, -r * 1.18, r * 2.36, r * 2.36);
  c.restore();
}

/** One water molecule: a big atom and two small ones. */
export function molecule(c: Pen, x: number, y: number, turn: number, tint: number, r = MOLECULE) {
  const stamp = cached(`molecule-${tint}`, () => plate(24, 24, c => {
    const blue = mix(C.membrane, C.paper, [.5, .6, .4][tint]), rim = mix(C.membrane, C.ink, .4);
    c.translate(12, 12);
    for (const side of [-1, 1]) {
      circle(c, side * 6.4, 4.6, 3.6);
      c.fillStyle = mix(C.membrane, C.paper, .86);
      c.fill();
      c.strokeStyle = rim;
      c.lineWidth = 1.1;
      c.stroke();
    }
    circle(c, 0, -1.4, 7.6);
    c.fillStyle = blue;
    c.fill();
    c.lineWidth = 1.3;
    c.stroke();
  }));
  const k = r / 9.4, a = Math.cos(turn) * k, b = Math.sin(turn) * k;
  c.transform(a, b, -b, a, x, y);
  c.drawImage(stamp, -12, -12, 24, 24);
  const d = 1 / (k * k);
  // Undo it, which is much quicker than saving the pen thousands of times.
  c.transform(a * d, -b * d, b * d, a * d, -(a * x + b * y) * d, (b * x - a * y) * d);
}
const circle = (c: Pen, x: number, y: number, r: number) => { c.beginPath(); c.arc(x, y, r, 0, 7); };

/** A hit, as a wedge that presses on the speck's rim from the side it came from. */
export function wedge(c: Pen, x: number, y: number, dx: number, dy: number, length: number, width: number, ink: string) {
  const a = SPECK + 1.5, b = a + length;
  fill(c, poly([[x + dx * a, y + dy * a], [x + dx * b - dy * width, y + dy * b + dx * width], [x + dx * b + dy * width, y + dy * b - dx * width]]), ink);
}

// ---------------------------------------------------------------- what the microscope shows

/** The round view through a microscope. `paint` draws in a circle of radius 1 around the origin, scaled to `r`. */
export function eyepiece(c: Pen, x: number, y: number, r: number, paint: () => void) {
  c.save();
  circle(c, x, y, r + 9);
  c.fillStyle = mix(C.ink, C.membrane, .12);
  c.fill();
  circle(c, x, y, r + 5.5);
  c.strokeStyle = BRASS();
  c.lineWidth = 3;
  c.stroke();
  circle(c, x, y, r);
  c.clip();
  // Its water is a little darker towards the rim.
  c.fillStyle = "#e4f0f3";
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
  c.drawImage(ground("water"), x - 480 * Math.max(1, r / 320), y - 270 * Math.max(1, r / 320), W * Math.max(1, r / 320), H * Math.max(1, r / 320));
  c.save();
  paint();
  c.restore();
  circle(c, x, y, r);
  c.strokeStyle = wash(C.membrane, .16);
  c.lineWidth = Math.min(26, r * .15);
  c.stroke();
  c.restore();
}

export type Kind = "pollen" | "rock" | "sphinx";
const GRIT = 22;
/** How a grain wanders and turns about its own place, thirty times a second for two minutes. */
const tremble = (seed: number) => {
  const rand = brushRandom(seed), out = new Float32Array(3 * 3600);
  for (let i = 0; i < 40; i++) rand();
  let x = 0, y = 0, a = 7 * rand();
  const kick = () => rand() + rand() + rand() - 1.5;
  for (let i = 0; i < out.length; i += 3) {
    x += 2 * kick() - .03 * x;
    y += 2 * kick() - .03 * y;
    a += .22 * kick();
    out.set([x, y, a], i);
  }
  return out;
};
const bags = new Map<Kind, { x: number; y: number; r: number; shape: number; path: Float32Array }[]>();
function bag(kind: Kind) {
  let b = bags.get(kind);
  if (!b) {
    const seed = { pollen: 31, rock: 57, sphinx: 83 }[kind], rand = brushRandom(seed * 101);
    for (let i = 0; i < 20; i++) rand();
    b = Array.from({ length: GRIT }, (_, i) => {
      const a = i * 2.39996 + seed, d = .84 * Math.sqrt((i + .6) / GRIT);
      return { x: d * Math.cos(a), y: d * Math.sin(a), r: .028 + .05 * rand() ** 1.6, shape: i % 5, path: tremble(seed * 977 + i * 131) };
    });
    bags.set(kind, b);
  }
  return b;
}
function crumb(kind: Kind, shape: number) {
  return cached(`crumb-${kind}-${shape}`, () => plate(40, 40, c => {
    const rand = brushRandom(17 + shape * 71 + kind.length * 1009);
    for (let i = 0; i < 9; i++) rand();
    c.translate(20, 20);
    const base = kind === "pollen" ? mix(C.energy, C.paper, .12) : kind === "rock" ? mix(STONE(), C.ink, .12) : mix(SAND(), C.proton, .22);
    const rim = mix(base, C.ink, .62);
    const n = kind === "pollen" ? 9 : 5 + shape % 3, turn = 7 * rand();
    const p = Array.from({ length: n }, (_, i): P => {
      const a = turn + (i + (kind === "pollen" ? 0 : .55 * (rand() - .5))) * 2 * Math.PI / n, r = kind === "pollen" ? 13.5 + 2.5 * rand() : 12 + 5 * rand();
      return [r * Math.cos(a), .84 * r * Math.sin(a)];
    });
    const form = kind === "pollen" ? through(p, true) : poly(p);
    painted(c, form, base, [[-5, -6, 11, 9, C.paper, .5], [6, 7, 12, 8, mix(base, C.ink, .4), .5]], { grain: .7, width: 1.8, ink: rim });
    if (kind === "pollen") dot(c, 4, 4, 2, rim), dot(c, -5, 2, 1.4, rim), dot(c, -1, -6, 1.6, rim);
    else {
      // Broken faces, meeting at a corner a little off the middle.
      const k: P = [5 * rand() - 3, 5 * rand() - 4];
      for (let i = 0; i < n; i += 2) line(c, `M${k}L${p[i]}`, wash(rim, .8), 1.2);
    }
  }));
}
/** Dust in water, never at rest. `amount` lets it arrive, from above, a few grains at a time. */
export function dust(c: Pen, kind: Kind, x: number, y: number, r: number, t: number, amount = 1) {
  bag(kind).forEach((g, i) => {
    const k = clamp(amount * 2.2 - 1.2 * ((i * 7) % GRIT) / GRIT);
    if (k <= 0) return;
    const at = Math.max(0, t * 30) % 3598, n = Math.floor(at) * 3, part = at - Math.floor(at);
    const read = (j: number) => lerp(g.path[n + j], g.path[n + 3 + j], part);
    // Small grains are knocked about more than large ones.
    const lively = r / 165 * (.55 + .03 / g.r), size = g.r * r * 1.25;
    c.save();
    c.globalAlpha *= Math.min(1, 3 * k);
    c.translate(x + g.x * r + read(0) * lively, y + g.y * r + read(1) * lively - (1 - easeOut(k)) * r * 1.1);
    c.rotate(read(2));
    c.drawImage(crumb(kind, g.shape), -size, -size, 2 * size, 2 * size);
    c.restore();
  });
}
const easeOut = (k: number) => 1 - (1 - k) ** 2;

// ---------------------------------------------------------------- Brown's room, one long desk

const DESK = 418;
function wall(c: Pen, seed: number) {
  const back = mix(mix(C.dead, C.energy, .22), C.paper, .35), all = poly([[0, 0], [W, 0], [W, H], [0, H]]);
  fill(c, all, back);
  bloom(c, 200, 330, 360, 210, mix(WOOD(), C.ink, .3), .22, seed);
  bloom(c, 760, 90, 380, 190, C.energy, .1, seed + 3);
  bloom(c, 60, 60, 240, 170, C.ink, .16, seed + 5);
  grain(c, all, .16);
}
function desk(c: Pen) {
  const top = poly([[-9, DESK], [W + 9, DESK], [W + 9, H + 9], [-9, H + 9]]), wood = WOOD();
  painted(c, top, mix(wood, C.energy, .18), [[200, 440, 420, 40, mix(wood, C.paper, .35), .55], [640, 540, 620, 60, mix(wood, C.ink, .5), .4], [240, 530, 420, 50, mix(wood, C.ink, .4), .3], [930, 430, 200, 40, C.energy, .15]], { grain: .9, width: 0 });
  const rand = brushRandom(63), veins = new Path2D();
  for (let i = 0; i < 24; i++) {
    const y = DESK + 12 + 5 * i, x = -200 + 500 * rand(), w = 280 + 560 * rand();
    veins.moveTo(x, y);
    veins.bezierCurveTo(x + w * .3, y - 4 * rand(), x + w * .6, y + 6 * rand(), x + w, y + 2);
  }
  hatch(c, top, veins, wash(mix(wood, C.ink, .6), .6));
  line(c, `M-9 ${DESK}H${W + 9}`, C.ink, 2);
  line(c, `M-9 ${DESK + 7}H${W + 9}`, wash(C.paper, .35), 1.6);
}

export const study = () => cached("study", () => plate(W, H, c => {
  wall(c, 4);
  // Bundles of pressed plants on the shelves behind him.
  for (let row = 0; row < 3; row++) {
    const y = 96 + row * 112, rand = brushRandom(40 + row * 9);
    let x = -14;
    while (x < 236) {
      const w = 13 + 17 * rand(), h = 60 + 26 * rand(), lean = rand() < .12 ? 5 : 0;
      const ink = mix([WOOD(), mix(C.selfish, C.ink, .4), mix(C.ok, C.ink, .45), mix(C.energy, C.ink, .35)][Math.floor(4 * rand())], C.dead, .35);
      const spine = poly([[x + lean, y - h], [x + w + lean, y - h], [x + w, y], [x, y]]);
      painted(c, spine, ink, [[x + w * .3, y - h * .6, w * .5, h * .5, C.paper, .16]], { grain: .6, width: 1, ink: wash(C.ink, .7) });
      line(c, `M${x + lean} ${y - h * .8}h${w}M${x + lean * .4} ${y - h * .24}h${w}`, wash(C.energy, .5), 1.1);
      x += w + .5;
    }
    painted(c, poly([[-9, y], [250, y], [250, y + 9], [-9, y + 9]]), mix(WOOD(), C.ink, .2), [], { width: 1.1 });
  }
  fill(c, poly("-9,-9 262,-9 262,420 -9,420"), wash(C.ink, .24));
  // A tall window. The light is bare paper.
  const frame = poly("300,-9 572,-9 572,344 300,344"), wood = mix(C.paper, C.dead, .35);
  painted(c, frame, wood, [[330, 200, 40, 200, C.ink, .18]], { width: 1.5 });
  const light = poly("316,-9 556,-9 556,326 316,326");
  fill(c, light, mix(C.water, C.paper, .5));
  c.save();
  c.clip(light);
  bloom(c, 420, 60, 170, 110, C.membrane, .2, 5);
  bloom(c, 370, 280, 110, 60, C.ok, .3, 15);
  bloom(c, 500, 268, 90, 74, C.ok, .22, 25);
  bloom(c, 520, 312, 120, 34, mix(C.ok, C.ink, .3), .3, 35);
  bloom(c, 450, 160, 120, 60, C.paper, .7, 45);
  c.restore();
  grain(c, light, .25);
  line(c, light, wash(C.ink, .8), 1.3);
  for (const d of ["M396 -9V326", "M476 -9V326", "M316 106H556", "M316 216H556"]) {
    line(c, d, wash(C.ink, .75), 8.5);
    line(c, d, wood, 6);
  }
  painted(c, poly("286,340 586,340 592,356 280,356"), mix(wood, C.paper, .4), [], { width: 1.5 });
  desk(c);
  // Sunlight lies along the desk.
  fill(c, poly("410,420 640,420 760,540 470,540"), wash(C.paper, .16));
}));

/** The single-lens microscope he used: a brass pillar on its box, a stage, a mirror below and a tiny lens on an arm. */
export const microscope = () => cached("microscope", () => plate(W, H, c => {
  const brass = BRASS(), dark = mix(C.energy, C.ink, .5), ink = mix(C.energy, C.ink, .8);
  const box = poly("352,368 516,368 516,424 352,424");
  painted(c, box, mix(WOOD(), C.proton, .2), [[390, 380, 70, 20, C.paper, .22], [480, 415, 60, 20, C.ink, .4]], { grain: .9 });
  line(c, "M352 380H516", C.ink, 1.2);
  dot(c, 434, 393, 4, brass);
  const part = (path: Path2D, x: number, y: number, w: number) => painted(c, path, brass, [[x - w * .3, y, w * .3, 90, C.paper, .7], [x + w * .4, y, w * .35, 90, dark, .65]], { grain: .3, ink, width: 1.6 });
  // Mirror, tipped to send the window's light up through the stage.
  line(c, "M424 352V368M404 334Q424 358 446 332", ink, 3.4);
  const mirror = new Path2D();
  mirror.ellipse(425, 326, 24, 9, -.42, 0, 7);
  painted(c, mirror, C.paper, [[418, 328, 16, 6, C.membrane, .5]], { ink, width: 2 });
  c.save();
  const beam = poly("405,336 445,316 429,254 415,254");
  c.clip(beam);
  fill(c, beam, wash(C.paper, .55));
  c.restore();
  part(poly("474,176 488,176 488,368 474,368"), 481, 270, 14);
  part(poly("466,352 496,352 502,368 460,368"), 481, 360, 40);
  part(poly("466,240 496,240 496,262 466,262"), 481, 250, 30);
  // Stage with a glass slip and the drop on it.
  part(poly("384,250 474,250 474,258 384,258"), 430, 254, 90);
  line(c, "M394 247H456", mix(C.membrane, C.ink, .4), 2.6);
  fill(c, "M412 246Q424 238 436 246Z", mix(C.membrane, C.paper, .4));
  // The arm and the lens in its cup.
  part(poly("408,196 474,186 474,196 408,206"), 440, 196, 66);
  part(poly("404,190 434,190 428,216 422,224 414,224 409,216"), 419, 205, 26);
  line(c, "M400 189H438", ink, 3.6);
  part(poly("470,166 492,166 492,180 470,180"), 481, 172, 22);
  for (const [x, y] of [[504, 251], [500, 173]]) {
    const knob = poly([[x - 6, y - 11], [x + 7, y - 11], [x + 7, y + 11], [x - 6, y + 11]]);
    part(knob, x, y, 14);
    for (let i = -8; i < 11; i += 4) line(c, `M${x - 5} ${y + i}h11`, wash(ink, .8), .9);
  }
}));

/** Robert Brown, bent over the lens. The second layer is his near arm, in front of the microscope. */
export const brown = () => cached("brown", () => plate(W, H, c => {
  const coat = COAT(), light = mix(coat, C.membrane, .35);
  const back = through("262,104 226,102 178,122 126,166 88,234 66,320 54,420 52,560 372,560 362,430 352,352 338,286 318,236 300,214", true);
  painted(c, back, mix(coat, C.paper, .1), [[150, 190, 90, 90, light, .5], [110, 330, 70, 150, C.ink, .5], [290, 380, 80, 150, C.ink, .55], [220, 260, 80, 90, light, .3]], { grain: .8, width: 2 });
  hatch(c, back, strokes(40, 90, 330, 460, 40, 150, 5), wash(C.ink, .5));
  line(c, "M300 236Q296 300 330 360Q344 400 340 470M318 236Q330 262 322 288L338 296", wash(C.ink, .9), 1.8);
  for (const y of [392, 428]) dot(c, 326, y, 4, BRASS());
  // Collar and cravat.
  painted(c, through("254,98 246,134 262,186 296,226 322,240 330,222 306,196 286,150 280,108", true), mix(coat, C.ink, .3), [[262, 130, 20, 40, light, .5]], { width: 1.8 });
  painted(c, through("280,112 290,152 306,190 326,214 338,204 330,180 312,150 300,118", true), C.paper, [[310, 180, 12, 34, C.machine, .4]], { width: 1.5 });
  line(c, "M292 140Q304 146 312 158M300 166Q312 172 322 188", wash(C.ink, .6), 1.1);
  // The head, drawn upright about his ear and then bent forward.
  c.save();
  c.translate(320, 146);
  c.rotate(.68);
  const skin = SKIN(), blush = mix(C.proton, C.paper, .35), shade = mix(WOOD(), C.paper, .3);
  const face = through("-50,-60 -10,-82 28,-80 52,-66 62,-48 63,-36 60,-27 66,-14 77,3 78,9 70,13 62,14 65,21 68,27 63,31 67,36 64,42 60,46 65,56 62,68 50,74 32,70 12,56 -2,40 -8,66 -52,58 -66,10", true);
  painted(c, face, skin, [[40, -40, 34, 40, C.paper, .5], [36, 20, 26, 18, blush, .34], [6, 40, 40, 24, shade, .55], [66, 6, 12, 10, blush, .6], [-10, 0, 40, 40, shade, .3]], { grain: .45, width: 2 });
  hatch(c, face, strokes(-10, 30, 70, 34, 26, 12, 3.4), wash(WOOD(), .6));
  // Brow, the open eye and its lid, nostril, mouth, the fold beside it.
  line(c, "M42 -37Q52 -43 62 -36", mix(WOOD(), C.ink, .5), 3.4);
  fill(c, "M45 -22Q53 -28 60 -21Q53 -17 45 -22Z", C.paper);
  dot(c, 56.3, -19.6, 2.8, C.ink);
  line(c, "M43 -22Q52 -30 61 -23", C.ink, 2);
  line(c, "M46 -17Q53 -14 58 -17", wash(WOOD(), .9), 1.1);
  line(c, "M43 -27Q52 -34 61 -29", wash(WOOD(), .9), 1.1);
  line(c, "M68 11Q63 7 60 11", mix(WOOD(), C.ink, .5), 1.8);
  line(c, "M66 27.5Q58 30 51 28", mix(C.selfish, C.ink, .5), 1.9);
  line(c, "M56 9Q47 20 47 32M20 -52Q34 -56 50 -52M24 -60Q38 -64 48 -60", wash(WOOD(), .75), 1.1);
  // Hair brushed forward, thin on top, with a long side whisker.
  const hair = mix(mix(WOOD(), C.dead, .45), C.ink, .18);
  const mop = through("30,-82 8,-94 -30,-92 -62,-72 -80,-38 -80,2 -66,38 -50,52 -34,48 -22,30 -14,14 -10,30 0,46 14,50 22,40 16,16 20,-8 14,-26 26,-44 22,-62 38,-74", true);
  painted(c, mop, hair, [[-40, -50, 36, 34, C.paper, .3], [-50, 14, 30, 34, C.ink, .4], [8, 26, 12, 24, C.ink, .25]], { grain: .7, width: 1.8 });
  const rand = brushRandom(77), locks = new Path2D();
  for (let i = 0; i < 74; i++) {
    const a = 2.1 + 3.2 * i / 74, r = 52 + 30 * rand(), x = -14 + r * Math.cos(a), y = -14 + r * Math.sin(a), k = 22 + 14 * rand();
    locks.moveTo(x, y);
    locks.quadraticCurveTo(x + k * .3 - (y + 14) * .1, y + 5, x + k, y + 9 * rand() + 4);
  }
  for (let i = 0; i < 12; i++) locks.moveTo(-6 + 2 * i, 12 + 7 * rand()), locks.quadraticCurveTo(-2 + 2 * i, 26, 2 + 1.4 * i, 44 - i);
  hatch(c, mop, locks, wash(C.ink, .8));
  painted(c, through("-12,-14 2,-20 9,-8 6,6 -1,16 -9,14 -10,2", true), mix(skin, blush, .3), [], { width: 1.6 });
  line(c, "M-6 -10Q3 -12 3 -2Q1 6 -4 8", wash(WOOD(), .9), 1.2);
  c.restore();
}));

export const arm = () => cached("arm", () => plate(W, H, c => {
  const coat = COAT(), light = mix(coat, C.membrane, .35), skin = SKIN();
  // Thumb and fingers on the focusing knob.
  painted(c, through("402,316 424,296 448,276 470,258 482,250 498,244 507,250 502,258 512,262 514,270 504,274 508,281 499,288 492,287 486,298 466,310 444,330 420,346", true), skin, [[450, 300, 34, 20, C.paper, .4], [440, 330, 44, 14, mix(C.proton, C.paper, .4), .4]], { grain: .4, width: 1.9 });
  line(c, "M502 258Q488 262 478 270M504 274Q490 276 480 284M492 287Q484 288 476 294M470 258Q478 262 488 256", mix(WOOD(), C.ink, .4), 1.4);
  painted(c, through("384,308 402,296 428,340 412,354", true), C.paper, [[404, 336, 14, 16, C.machine, .35]], { width: 1.6 });
  const sleeve = through("150,212 196,196 232,226 254,290 276,346 318,336 384,296 414,350 350,404 286,434 226,430 178,372 146,292", true);
  painted(c, sleeve, mix(coat, C.paper, .16), [[204, 250, 50, 60, light, .6], [330, 350, 80, 26, light, .5], [220, 400, 90, 40, C.ink, .6]], { grain: .8, width: 2.2 });
  hatch(c, sleeve, strokes(140, 200, 290, 240, 24, 60, 5), wash(C.ink, .5));
  line(c, "M254 290Q246 330 262 352M276 346Q262 366 240 368M232 226Q240 250 236 270", wash(C.ink, .85), 1.8);
}));

// ---------------------------------------------------------------- a rock

export const bench = () => cached("bench", () => plate(W, H, c => {
  wall(c, 44);
  // The window's light, thrown across the wall.
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const x = 60 + 84 * i, y = 40 + 92 * j + 14 * i;
    fill(c, poly([[x, y], [x + 74, y + 12], [x + 74, y + 94], [x, y + 82]]), wash(C.paper, .3));
  }
  desk(c);
  // A folded cloth to work on.
  painted(c, through("262,424 330,414 470,412 590,416 642,428 604,446 450,452 312,446", true), mix(C.paper, C.dead, .25), [[360, 434, 80, 14, C.paper, .8], [540, 440, 80, 12, C.ink, .16]], { width: 1.5 });
}));

/** The rock, whole or with the corner that the hammer takes off lying apart. */
export function rock(c: Pen, broken: number) {
  const half = (name: string, outline: string, pools: Pool[], facets: string) => cached(name, () => plate(W, H, c => {
    const shape = poly(outline), stone = STONE();
    painted(c, shape, mix(stone, C.paper, .12), pools, { grain: 1, width: 2.2 });
    line(c, facets, wash(C.ink, .7), 1.4);
    const rand = brushRandom(name.length * 37);
    c.save();
    c.clip(shape);
    for (let i = 0; i < 210; i++) dot(c, 330 + 250 * rand(), 240 + 200 * rand(), .8 + 1.6 * rand() ** 3, i % 3 ? wash(C.ink, .4) : wash(C.paper, .45));
    c.restore();
    hatch(c, shape, strokes(330, 340, 260, 100, 30, 60, 5), wash(C.ink, .35));
  }));
  const main = half("rock-main", "452,256 470,300 462,344 480,382 474,432 352,434 334,398 344,334 372,284 410,258", [[380, 300, 50, 50, C.paper, .55], [440, 390, 60, 50, C.ink, .4], [350, 410, 40, 30, C.proton, .16]], "M410 258L398 318L344 334M398 318L420 384L352 434M420 384L480 382");
  const side = half("rock-side", "452,256 502,264 540,304 552,372 542,432 474,432 480,382 462,344 470,300", [[500, 290, 34, 30, C.paper, .4], [530, 390, 40, 60, C.ink, .45]], "M502 264L508 330L552 372M508 330L496 432");
  c.drawImage(main, 0, 0, W, H);
  c.save();
  c.translate(548 + 14 * broken, 432);
  c.rotate(.2 * broken);
  c.translate(-548, -432);
  c.drawImage(side, 0, 0, W, H);
  c.restore();
  if (broken > 0) faded(c, broken, () => line(c, "M452 256L470 300L462 344L480 382L474 432", C.ink, 2.4));
}

/** His arm with the hammer, swung about the elbow. At 0 the hammer rests on the rock. */
export function hammer(c: Pen, turn: number) {
  const art = cached("hammer", () => plate(720, 300, c => {
    // Elbow at 90,190. Hammer face at 450,196. The sleeve runs on well past the edge of the frame.
    c.translate(80, 0);
    const coat = COAT(), skin = SKIN(), wood = mix(WOOD(), C.energy, .35);
    painted(c, poly("236,128 446,126 446,140 236,146"), wood, [[330, 130, 100, 6, C.paper, .4]], { grain: .8, width: 1.7 });
    const iron = through("430,86 462,82 474,92 470,120 472,178 480,192 474,198 430,198 424,190 432,176 434,120 426,100", true);
    painted(c, iron, mix(C.machine, C.ink, .35), [[444, 130, 10, 50, C.paper, .5], [468, 150, 12, 60, C.ink, .5]], { grain: .7, width: 2 });
    const fist = through("224,118 244,106 270,104 292,112 300,128 296,150 282,166 254,172 228,164 214,146", true);
    painted(c, fist, skin, [[256, 122, 34, 16, C.paper, .4], [262, 164, 40, 14, mix(C.proton, C.paper, .4), .4]], { width: 2 });
    line(c, "M244 107Q240 122 248 134M266 104Q260 120 268 132M286 110Q280 122 286 132M240 134Q262 142 298 134", mix(WOOD(), C.ink, .4), 1.5);
    painted(c, through("200,120 222,110 234,166 212,178", true), C.paper, [], { width: 1.7 });
    const sleeve = through("-120,260 -60,214 60,142 140,122 206,112 220,178 160,206 90,236 -20,300 -120,380", true);
    painted(c, sleeve, mix(coat, C.paper, .14), [[110, 146, 100, 24, mix(coat, C.membrane, .4), .6], [80, 226, 100, 30, C.ink, .6]], { grain: .8, width: 2.2 });
    hatch(c, sleeve, strokes(-20, 110, 250, 190, 20, 60, 5), wash(C.ink, .5));
  }));
  c.save();
  c.translate(92, 250);
  c.rotate(turn);
  c.drawImage(art, -170, -190, 720, 300);
  c.restore();
}

// ---------------------------------------------------------------- the Sphinx

export const giza = () => cached("giza", () => plate(W, H, c => {
  const sand = SAND(), sky = poly([[0, 0], [W, 0], [W, H], [0, H]]), dark = mix(mix(C.proton, C.energy, .5), C.ink, .5);
  fill(c, sky, mix(C.water, C.paper, .4));
  bloom(c, 300, 40, 520, 130, C.membrane, .34, 5);
  bloom(c, 820, 130, 300, 120, C.membrane, .2, 15);
  bloom(c, 420, 250, 560, 70, C.energy, .16, 25);
  grain(c, sky, .1);
  // The pyramids, one behind the other.
  painted(c, poly("596,318 772,104 960,318"), mix(sand, C.paper, .35), [[700, 280, 70, 80, C.paper, .5]], { grain: .8, width: 1.2, ink: wash(dark, .8) });
  painted(c, poly("772,104 960,318 860,318"), mix(sand, dark, .3), [[880, 260, 60, 80, dark, .25]], { grain: .9, width: 1.1, ink: wash(dark, .8) });
  painted(c, poly("-90,322 96,158 262,322"), mix(sand, C.paper, .45), [], { grain: .7, width: 1.1, ink: wash(dark, .7) });
  painted(c, poly("96,158 262,322 176,322"), mix(sand, dark, .24), [], { grain: .8, width: 1, ink: wash(dark, .7) });
  const courses = new Path2D();
  for (let i = 0; i < 16; i++) {
    const y = 126 + 12 * i, a = (y - 104) / 214;
    courses.moveTo(772 - 176 * a, y); courses.lineTo(772 + 88 * a, y + 2); courses.lineTo(772 + 188 * a, y);
  }
  line(c, courses, wash(dark, .3), .7);
  const far = through("-20,316 200,308 420,318 640,310 980,316 980,560 -20,560", true);
  painted(c, far, mix(sand, C.paper, .3), [[200, 330, 300, 30, C.paper, .5], [700, 350, 300, 40, C.energy, .3]], { grain: .7, width: 0 });

  const stone = mix(sand, dark, .1);
  const body = through("-40,300 -10,268 44,250 96,262 150,280 220,288 286,276 330,268 420,262 466,268 488,300 498,338 508,364 560,366 620,372 652,384 656,404 630,460 -40,470", true);
  painted(c, body, stone, [[60, 280, 120, 36, C.paper, .5], [260, 300, 160, 24, C.paper, .4], [180, 380, 300, 50, dark, .4], [440, 340, 60, 70, dark, .24], [590, 374, 60, 10, C.paper, .5]], { grain: 1, width: 2.2 });
  // Soft and hard beds in the rock, worn back unevenly.
  const beds = new Path2D(), rand = brushRandom(29);
  for (let i = 0, y = 284; i < 10; i++, y += 8 + 12 * rand()) {
    const bed: P[] = [];
    for (let x = -40; x <= 660; x += 38) bed.push([x, y + 8 * rand() + 9 * Math.sin(x / 100 + i * .3)]);
    through(bed, false, beds);
  }
  c.save();
  c.clip(body);
  line(c, beds, wash(dark, .5), 1.7);
  c.translate(0, 4);
  line(c, beds, wash(C.paper, .28), 2.4);
  c.restore();
  hatch(c, body, strokes(-40, 320, 560, 140, 20, 70, 6), wash(dark, .5));
  line(c, "M-10 268Q60 300 66 380Q68 420 40 440M488 300Q470 330 440 344", wash(dark, .8), 2);
  line(c, "M508 364Q520 386 512 404M600 372Q606 384 602 398M624 376Q630 388 626 400", wash(dark, .8), 1.7);

  // Neck, headcloth, face.
  const neck = through("376,212 372,250 364,282 420,296 480,288 470,262 462,236", true);
  painted(c, neck, mix(stone, dark, .2), [[400, 260, 30, 40, dark, .4]], { grain: 1, width: 0 });
  // Its foot runs into the chest without an edge.
  c.save();
  c.clip(poly("350,200 500,200 500,284 440,284 440,240 380,240 380,276 350,276"));
  line(c, neck, C.ink, 2.2);
  c.restore();
  line(c, "M372 236Q420 246 464 240M368 252Q420 264 468 256M368 268Q420 280 474 272", wash(dark, .8), 1.6);
  const cloth = through("452,82 414,70 374,78 340,108 320,156 308,212 300,256 322,268 360,264 392,250 404,214 420,170 438,130 466,112", true);
  painted(c, cloth, stone, [[352, 130, 40, 60, C.paper, .5], [330, 230, 30, 40, dark, .35], [400, 180, 20, 60, dark, .4]], { grain: 1, width: 2.2 });
  const folds = new Path2D();
  for (let i = 0; i < 17; i++) {
    const k = i / 16;
    folds.moveTo(lerp(442, 296, k), lerp(74, 250, k) - 10 * Math.sin(3 * k));
    folds.quadraticCurveTo(lerp(440, 350, k), lerp(98, 262, k), lerp(466, 404, k), lerp(110, 250, k));
  }
  hatch(c, cloth, folds, wash(dark, .85));
  line(c, "M314 214Q320 160 344 112", wash(dark, .5), 1.2);
  const face = through("452,82 474,92 486,108 490,122 494,132 490,139 492,144 486,152 489,166 485,172 491,178 497,183 490,189 495,195 492,202 485,206 489,216 484,228 466,238 440,238 414,226 404,206 408,166 424,124 438,100", true);
  painted(c, face, mix(stone, C.paper, .18), [[462, 120, 26, 26, C.paper, .6], [470, 184, 22, 18, C.paper, .4], [430, 206, 30, 26, dark, .4], [478, 160, 12, 14, dark, .4]], { grain: .9, width: 2.2 });
  // The headcloth comes down over the forehead.
  const cap = through("428,132 434,108 452,82 474,90 487,106 491,121 470,113 448,114", true);
  painted(c, cap, stone, [[462, 96, 24, 12, C.paper, .5]], { width: 2 });
  hatch(c, cap, through("424,122 446,102 472,99 496,112"), wash(dark, .9));
  hatch(c, cap, through("432,108 450,92 476,92"), wash(dark, .9));
  // A band across the brow, the eye, the scar where the nose was, the mouth, an ear.
  line(c, "M458 131Q474 124 492 132", dark, 3);
  fill(c, "M460 142Q472 134 487 142Q474 150 460 142Z", mix(dark, C.ink, .2));
  line(c, "M456 142Q472 132 490 141M458 146Q472 153 487 147", wash(dark, .9), 1.5);
  hatch(c, through("478,150 490,148 490,176 476,176 472,164", true), strokes(468, 146, 26, 34, 14, 8, 3), dark);
  line(c, "M476 176Q472 164 480 151", dark, 1.4);
  line(c, "M493 189Q480 187 466 191", mix(dark, C.ink, .3), 2.4);
  line(c, "M470 198Q480 200 490 197M460 182Q458 190 462 198", wash(dark, .8), 1.4);
  painted(c, through("428,134 442,132 448,144 444,162 434,172 428,160", true), stone, [], { grain: .8, width: 1.8 });
  line(c, "M434 140Q443 142 439 154Q437 160 434 162", wash(dark, .9), 1.5);
  line(c, "M412 176Q424 172 440 180M408 194Q424 190 446 198M412 212Q430 208 450 216", wash(dark, .5), 1.4);

  // Sand has drifted over its flanks.
  const drift = through("-20,412 70,398 170,418 290,404 410,414 520,406 610,402 690,398 800,410 980,392 980,560 -20,560", true);
  painted(c, drift, mix(sand, C.paper, .12), [[180, 440, 260, 26, C.paper, .5], [640, 430, 240, 22, C.paper, .5], [400, 520, 480, 50, C.proton, .24], [80, 510, 200, 60, C.energy, .3]], { grain: 1, width: 1.4, ink: wash(dark, .75) });
  const ripples = new Path2D();
  for (let i = 0; i < 34; i++) {
    const x = 960 * rand(), y = 428 + 104 * rand();
    ripples.moveTo(x, y); ripples.quadraticCurveTo(x + 34, y - 6, x + 70, y);
  }
  hatch(c, drift, ripples, wash(dark, .55));
  // Someone standing there, for its size.
  fill(c, "M565 398L566 381Q566 377.4 570 377.4Q574 377.4 574 381L575.4 398Z", C.ink);
  dot(c, 570, 374, 2.7, C.ink);
}));

/** Splinters thrown from where a blow landed, falling back under their own weight. */
export function chips(c: Pen, x: number, y: number, since: number, kind: Kind, seed: number, to = 420, count = 26) {
  if (since <= 0 || since > 1.6) return;
  const rand = brushRandom(seed);
  for (let i = 0; i < 9; i++) rand();
  for (let i = 0; i < count; i++) {
    const a = -Math.PI * (.08 + .84 * rand()), v = 120 + 260 * rand(), r = 2 + 6 * rand() ** 2;
    const px = x + Math.cos(a) * v * since, py = y + Math.sin(a) * v * since + 420 * since * since;
    if (py > to) continue;
    c.save();
    c.globalAlpha *= 1 - ease(since, 1, .5);
    c.translate(px, py);
    c.rotate(9 * since * (rand() - .5));
    c.drawImage(crumb(kind, i % 5), -r, -r, 2 * r, 2 * r);
    c.restore();
  }
}

/** The chip knocked off the Sphinx. */
export function fragment(c: Pen, x: number, y: number, r: number, turn: number) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.drawImage(crumb("sphinx", 1), -r, -r, 2 * r, 2 * r);
  c.restore();
}
