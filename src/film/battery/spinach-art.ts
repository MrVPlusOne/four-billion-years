// What the spinach shot is painted from: the bunch, a cell of its leaf, one
// chloroplast opened, the laboratory with its switch and two dishes, and Mitchell with his medal.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, cached, faded, lerp, mix, wash } from "../kit";

type Spot = [x: number, y: number];
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
/** Chlorophyll, from a young leaf to an old one. */
const GREEN = mix(mix(C.ok, C.energy, .24), "#2f8f2f", .3), PALE = mix(GREEN, C.paper, .68), DEEP = mix(GREEN, C.ink, .5);
const SKIN = "#e2b48f", COAT = "#dfe3df", WOOD = "#a9794c";

/** One watercolour shape: a pale wash, pooled pigment on the shaded side, grain and an ink edge. */
function washed(c: Pen, d: string | Path2D, ink: string, seed: number, [x, y, w, h]: number[], edge = 2.4) {
  const path = typeof d === "string" ? new Path2D(d) : d;
  if (edge) line(c, path, mix(ink, C.ink, .66), edge);
  c.save();
  c.clip(path);
  c.fillStyle = mix(ink, C.paper, .26);
  c.fillRect(x - 1.3 * w, y - 1.3 * h, 2.6 * w, 2.6 * h);
  bloom(c, x + w * .34, y + h * .3, w * .6, h * .62, ink, .8, seed);
  bloom(c, x + w * .5, y + h * .62, w * .5, h * .42, mix(ink, C.ink, .45), .34, seed + 4);
  bloom(c, x - w * .32, y - h * .3, w * .42, h * .42, C.paper, .3, seed + 9);
  grain(c, path, .42);
  c.restore();
}

// ---------- darkness ----------

const NIGHT = { ground: "#364b56", things: "#95a9b3" };
/**
 * Take the light away from what is painted so far, by `k`. Things keep more of their
 * own colour than the ground does. A lamp at `hole` lights everything within its radius.
 */
export function darken(c: Pen, k: number, what: keyof typeof NIGHT, hole?: { x: number; y: number; r: number }) {
  if (k <= .003) return;
  c.save();
  c.resetTransform();
  c.scale(devicePixelRatio, devicePixelRatio);
  c.globalAlpha *= k;
  c.globalCompositeOperation = "multiply";
  c.fillStyle = NIGHT[what];
  if (hole && hole.r > 1) {
    const g = c.createRadialGradient(hole.x, hole.y, 0, hole.x, hole.y, hole.r);
    for (const [at, ink] of [[0, "#ffffff"], [.45, "#ffffff"], [1, NIGHT[what]]] as const) g.addColorStop(at, ink);
    c.fillStyle = g;
  }
  c.fillRect(0, 0, W, H);
  c.restore();
}

let sheetOfGlass: HTMLCanvasElement | undefined;
/** Fade a whole scene over another. Darkness painted inside it must not fall on the scene beneath. */
export function scene(c: Pen, alpha: number, paint: (c: Pen) => void) {
  if (alpha <= .002) return;
  if (alpha >= .998) return paint(c);
  sheetOfGlass ??= document.createElement("canvas");
  // Setting its size also wipes it.
  sheetOfGlass.width = c.canvas.width;
  sheetOfGlass.height = c.canvas.height;
  const over = sheetOfGlass.getContext("2d")!;
  over.scale(devicePixelRatio, devicePixelRatio);
  over.lineCap = over.lineJoin = "round";
  paint(over);
  c.save();
  c.globalAlpha *= alpha;
  c.drawImage(sheetOfGlass, 0, 0, W, H);
  c.restore();
}

// ---------- the bunch ----------

/** Half the width of a spinach blade, `u` of the way from its base to its tip. */
const blade = (u: number, seed: number) => 118 * Math.sin(Math.PI * u ** .56) ** .72 * (1 - .3 * u) + 5 * Math.sin(u * 31 + seed) * Math.sin(Math.PI * u);
const LEAF = { x: -150, y: -440, w: 300, h: 460 };

function leaf(i: number, tint: number) {
  return cached(`leaf-${i}`, () => plate(LEAF.w, LEAF.h, c => {
    c.translate(-LEAF.x, -LEAF.y);
    const low = -128, high = -418, rand = brushRandom(41 + i * 7), bend = 10 * Math.sin(i * 2.1);
    const mid = (u: number): Spot => [bend * Math.sin(Math.PI * u), lerp(low, high, u)];
    const ink = mix(GREEN, [C.paper, C.ink, C.energy][i % 3], tint);
    const shape = new Path2D();
    const side = (s: number) => range(61).map((_, n): Spot => { const u = n / 60, [x, y] = mid(u); return [x + s * blade(u, i * 3 + s), y + 34 * (1 - u) ** 3 * Math.min(1, u * 12)]; });
    for (const [x, y] of [...side(-1), ...side(1).reverse()]) shape.lineTo(x, y);
    shape.closePath();
    // The stalk.
    const stalk = new Path2D(`M-8 14C-7-40-9-80-5 ${low - 26}H5C7-80 9-40 9 14Z`);
    washed(c, stalk, mix(PALE, GREEN, .3), i + 3, [0, -60, 14, 90]);
    line(c, shape, mix(ink, C.ink, .72), 3);
    fill(c, shape, mix(ink, C.paper, .12));
    c.save();
    c.clip(shape);
    bloom(c, 46, -230, 90, 130, mix(ink, C.ink, .4), .5, i + 5);
    bloom(c, -60, -330, 70, 90, C.paper, .16, i + 9);
    bloom(c, 0, low - 10, 90, 50, mix(ink, C.ink, .5), .4, i + 13);
    // The blade puffs up between its veins.
    const veins: [d: string, w: number][] = [];
    for (let n = 0; n < 8; n++) for (const s of [-1, 1]) {
      const u = .06 + n * .115, [x, y] = mid(u), reach = blade(Math.min(1, u + .16), 0) * 1.02;
      const ex = x + s * reach, ey = y - 38 - 30 * u - 12 * rand();
      veins.push([`M${x} ${y}Q${x + s * reach * .55} ${y - 12} ${ex} ${ey}`, 2.6 - u]);
      bloom(c, x + s * reach * .5, y - 30, reach * .36, 13, C.paper, .2, i * 9 + n + 2);
      bloom(c, x + s * reach * .52, y - 4, reach * .44, 7, mix(ink, C.ink, .6), .42, i * 5 + n + 1);
      for (let j = 1; j < 5; j++) {
        const k = j / 5, vx = x + s * reach * k, vy = y - 12 * k * 1.4 - (y - ey - 20) * k * k;
        veins.push([`M${vx} ${vy}q${s * 5} ${-14 - 6 * rand()} ${s * (12 + 9 * rand())} ${-24 - 8 * rand()}`, .8]);
      }
    }
    for (const [d, w] of veins) line(c, d, wash(mix(PALE, C.energy, .12), .8), w);
    grain(c, shape, .6);
    c.restore();
    line(c, range(21).map(n => { const [x, y] = mid(n / 21); return `${n ? "L" : "M"}${x} ${y}`; }).join(""), mix(PALE, C.paper, .2), 5);
    line(c, range(21).map(n => { const [x, y] = mid(n / 21); return `${n ? "L" : "M"}${x + 3} ${y}`; }).join(""), wash(DEEP, .6), 1.2);
  }));
}

const ROOT: Spot = [480, 562];
const LEAVES: [angle: number, size: number, tint: number][] = [
  [-66, .98, .3], [64, 1, .22], [-44, 1.13, .16], [42, 1.14, .3], [-20, 1.2, .12], [21, 1.2, .16], [-1, 1.22, .3],
  [-55, .8, .1], [53, .82, .12], [-31, .92, .28], [30, .9, .1], [-3, .96, .14],
];
/** Where the camera goes in: the middle of the nearest leaf. */
export const LEAF_SPOT: Spot = [516, 250];

const stalks = () => cached("stalks", () => plate(240, 120, c => {
  c.translate(-360, -420);
  c.fillStyle = mix(GREEN, C.ink, .3);
  c.fillRect(360, 420, 240, 120);
  for (const i of range(23)) {
    const a = (i - 11) * .115 + .03 * Math.sin(i * 4), d = `M${480 + 26 * Math.sin(a)} 562L${480 + 190 * Math.sin(a)} ${562 - 190 * Math.cos(a)}`;
    line(c, d, DEEP, 13);
    line(c, d, mix(PALE, GREEN, .34 + .16 * Math.sin(i * 2.3)), 10.4);
  }
}));

export function bunch(c: Pen, t: number) {
  LEAVES.forEach(([angle, size, tint], i) => {
    // The rest of the stalks, packed behind the nearer leaves.
    if (i === 7) c.drawImage(stalks(), 360, 420, 240, 120);
    c.save();
    c.translate(...ROOT);
    // Each leaf nods a little on its own stalk.
    c.rotate((angle + .7 * Math.sin(t * .9 + i * 1.7)) * Math.PI / 180);
    c.scale(size, size);
    c.drawImage(leaf(i, tint), LEAF.x, LEAF.y, LEAF.w, LEAF.h);
    c.restore();
  });
  const string = "M424 486C450 499 510 499 536 485M425 495C455 509 508 508 535 494M427 504C455 518 508 517 533 503";
  line(c, string, mix(WOOD, C.ink, .55), 7);
  line(c, string, mix(WOOD, C.paper, .5), 4.4);
}

// ---------- a cell of the leaf, and one chloroplast ----------

/** The chloroplast we enter: its centre and width in the cell picture, and its size when it fills the frame. */
export const TARGET = { x: 470, y: 392, w: 132 };
export const PLAST = { x: 480, y: 270, rx: 430, ry: 212 };

function plastid(c: Pen, x: number, y: number, w: number, angle: number, seed: number) {
  const rx = w / 2, ry = rx * PLAST.ry / PLAST.rx;
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  const body = new Path2D();
  body.ellipse(0, 0, rx, ry, 0, 0, 7);
  washed(c, body, mix(GREEN, C.paper, .12), seed, [0, 0, rx, ry], 2.6);
  // Its stacks of sacs show as darker grains.
  for (const [u, v] of [[-.55, -.05], [-.12, -.34], [.02, .3], [.36, -.18], [.62, .18], [-.38, .42], [.3, .5]]) {
    for (let j = -1; j < 2; j++) line(c, `M${u * rx - rx * .12} ${v * ry + j * ry * .14}h${rx * .24}`, wash(DEEP, .85), ry * .085);
  }
  c.restore();
}

/** Let a plate fade out along its four edges. */
function soften(c: Pen, margin: number) {
  c.save();
  c.globalCompositeOperation = "destination-in";
  for (const [x, y, size] of [[1, 0, W], [0, 1, H]]) {
    const g = c.createLinearGradient(0, 0, x * W, y * H);
    for (const [at, ink] of [[0, "#0000"], [margin / size, "#000"], [1 - margin / size, "#000"], [1, "#0000"]] as const) g.addColorStop(at, ink);
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
  }
  c.restore();
}

/** Green cells packed side by side, chloroplasts lining each one. */
export const leafCells = () => cached("cells", () => plate(W, H, c => {
  c.fillStyle = mix(PALE, C.ink, .18);
  c.fillRect(0, 0, W, H);
  const rounded = (x: number, y: number, w: number, h: number, k: number) => {
    const p = new Path2D();
    for (const i of range(120)) {
      const a = i * Math.PI / 60, q = 5, u = Math.cos(a), v = Math.sin(a), r = (Math.abs(u) ** q + Math.abs(v) ** q) ** (-1 / q) * (1 + .018 * Math.sin(3 * a + k) + .012 * Math.sin(5 * a + 2 * k));
      p.lineTo(x + w * r * u, y + h * r * v);
    }
    p.closePath();
    return p;
  };
  const cell = (x: number, y: number, w: number, h: number, seed: number, plastids: [number, number, number, number][]) => {
    const wall = rounded(x, y, w, h, seed), inner = rounded(x, y, w - 13, h - 13, seed);
    line(c, wall, DEEP, 3);
    fill(c, wall, mix(PALE, C.paper, .35));
    line(c, inner, wash(DEEP, .7), 1.6);
    c.save();
    c.clip(inner);
    fill(c, inner, mix(C.water, GREEN, .2));
    bloom(c, x + w * .3, y + h * .4, w * .7, h * .6, GREEN, .16, seed + 2);
    // The big bag of water in the middle pushes everything else to the edge.
    const water = rounded(x, y, w - 104, h - 96, seed + 1);
    fill(c, water, mix(C.water, C.membrane, .06));
    bloom(c, x - w * .2, y - h * .2, w * .5, h * .4, C.paper, .4, seed + 5);
    line(c, water, wash(C.membrane, .5), 1.6);
    grain(c, inner, .14);
    c.restore();
    plastids.forEach(([px, py, pw, a], i) => plastid(c, px, py, pw, a, seed * 3 + i));
  };
  const beyond = (x: number, dy: number, s: number): [number, number, number, number][] => range(5).map(i => [x + 6 * Math.sin(i * 3), dy + i * 116, 104, s * 1.5 + .1 * Math.sin(i * 5)]);
  cell(-66, 214, 150, 330, 3, beyond(30, 20, 1));
  cell(1024, 300, 160, 350, 4, beyond(928, 40, -1));
  cell(470, 258, 372, 226, 6, [
    [250, 92, 122, .06], [392, 80, 128, -.03], [540, 84, 124, .05], [688, 92, 122, -.06],
    [152, 190, 116, 1.5], [150, 322, 118, 1.62], [790, 178, 118, 1.6], [792, 312, 116, 1.5],
    [254, 418, 126, -.05], [TARGET.x, TARGET.y, TARGET.w, 0], [700, 418, 124, .06],
  ]);
  soften(c, 58);
}));

/** A sac inside the opened chloroplast: where the one we enter lies, and how large the whole is beside it. */
export const SAC_SPOT: Spot = [500, 296], SAC_SCALE = .19;

/** One flat sac, `w` wide from outer edge to outer edge, as it looks before we come close. */
function flatSac(c: Pen, x: number, y: number, w: number, seed: number) {
  const h = 47.5, thick = 11.4, p = new Path2D();
  p.roundRect(x - w / 2 + thick / 2, y - h / 2 + thick / 2, w - thick, h - thick, (h - thick) / 2);
  fill(c, p, mix(PALE, C.water, .5));
  line(c, p, DEEP, thick + 2.6);
  line(c, p, mix(GREEN, C.paper, .1 + .08 * Math.sin(seed)), thick);
  // A darker underside and a lighter top give the pile its depth.
  c.save();
  const rim = new Path2D();
  rim.roundRect(x - w / 2, y - h / 2, w, h, h / 2);
  c.clip(rim);
  line(c, `M${x - w / 2 + 12} ${y + h / 2 - 3}H${x + w / 2 - 12}`, wash(DEEP, .5), 5);
  line(c, `M${x - w / 2 + 14} ${y - h / 2 + 4.4}H${x + w / 2 - 14}`, wash(C.paper, .42), 2.4);
  bloom(c, x + w * .22, y + 4, w * .3, h * .5, DEEP, .16, Math.round(seed) + 5);
  grain(c, rim, .4);
  c.restore();
}
/** The turbine as a knob on a distant sac. */
function knob(c: Pen, x: number, y: number) {
  line(c, `M${x} ${y - 7}V${y + 13}`, mix(C.machine, C.ink, .6), 7);
  line(c, `M${x} ${y - 6}V${y + 12}`, mix(C.machine, C.paper, .2), 4.4);
  dot(c, x, y + 21, 10.6, mix(C.machine, C.ink, .65));
  dot(c, x, y + 21, 9.2, mix(C.machine, C.paper, .16));
}

export const chloroplast = () => cached("chloroplast", () => plate(W, H, c => {
  const { x, y, rx, ry } = PLAST, outer = new Path2D(), inner = new Path2D();
  outer.ellipse(x, y, rx, ry, 0, 0, 7);
  inner.ellipse(x, y, rx - 13, ry - 13, 0, 0, 7);
  line(c, outer, DEEP, 3);
  fill(c, outer, mix(GREEN, C.paper, .34));
  grain(c, outer, .5);
  fill(c, inner, mix(PALE, C.paper, .3));
  c.save();
  c.clip(inner);
  bloom(c, 700, 390, 260, 130, GREEN, .22, 5);
  bloom(c, 260, 170, 200, 110, C.paper, .4, 8);
  bloom(c, 220, 400, 180, 80, GREEN, .16, 12);
  grain(c, inner, .3);
  const step = 53;
  const stacks: [x: number, y: number, n: number, w: number][] = [[262, SAC_SPOT[1] + 12, 3, 150], [SAC_SPOT[0], SAC_SPOT[1], 4, 156], [728, SAC_SPOT[1] + 8, 3, 150], [394, 424, 1, 120], [566, 424, 1, 116]];
  // Flat bridges join the stacks.
  for (const [a, b, h] of [[262, 500, 190], [500, 738, 243], [262, 500, 296], [738, 900, 296], [80, 262, 255]]) {
    line(c, `M${a} ${h + 6}C${lerp(a, b, .4)} ${h + 10} ${lerp(a, b, .6)} ${h - 6} ${b} ${h}`, DEEP, 15);
    line(c, `M${a} ${h + 6}C${lerp(a, b, .4)} ${h + 10} ${lerp(a, b, .6)} ${h - 6} ${b} ${h}`, mix(GREEN, C.paper, .3), 12.6);
    line(c, `M${a} ${h + 6}C${lerp(a, b, .4)} ${h + 10} ${lerp(a, b, .6)} ${h - 6} ${b} ${h}`, mix(C.water, GREEN, .22), 4);
  }
  for (const [sx, sy, n, w] of stacks) for (const i of range(n)) flatSac(c, sx, sy - i * step, w, i * 2 + sx);
  for (const [kx, ky] of [[290, 332], [704, 328], [SAC_SPOT[0] - 150 * SAC_SCALE, SAC_SPOT[1] + 19]]) knob(c, kx, ky);
  c.restore();
  line(c, inner, wash(DEEP, .75), 1.8);
}));

// ---------- the laboratory ----------

const BENCH = 424;
/** What stands on the bench: the beaker of ground-up leaves, drawn at `BEAKER.scale`, and two dishes, the first with acid in it. */
export const BASE = 455, BEAKER = { x: 205, scale: .62 }, DISHES = [340, 488] as const;
/** A dish: half its width, its rim and the surface of its liquid. */
export const DISH = { half: 60, rim: BASE - 70, surface: BASE - 53 };
const SWITCH: Spot = [668, 196];

const room = () => cached("room", () => plate(W, H, c => {
  const all = new Path2D(`M0 0H${W}V${BENCH}H0Z`);
  fill(c, all, "#e9e6d6");
  bloom(c, 330, 180, 380, 240, C.paper, .6, 6);
  bloom(c, 900, 330, 260, 200, mix(C.ok, C.ink, .3), .1, 9);
  bloom(c, 60, 60, 200, 160, mix(C.ok, C.ink, .3), .1, 13);
  grain(c, all, .22);
  // Tiles behind the bench.
  for (let y = 306, r = 0; y < BENCH; y += 40, r++) {
    line(c, `M0 ${y}H${W}`, wash(C.inkSoft, .22), 1.2);
    for (let x = r % 2 * 40; x < W; x += 80) line(c, `M${x} ${y}V${Math.min(BENCH, y + 40)}`, wash(C.inkSoft, .16), 1);
  }
  const top = new Path2D(`M0 ${BENCH}H${W}V${H}H0Z`);
  washed(c, top, WOOD, 7, [480, 482, 490, 60]);
  c.save();
  c.clip(top);
  for (let i = 0; i < 26; i++) { const y = BENCH + 8 + i * 4.6; line(c, `M${(i * 173) % 700 - 60} ${y}q180 ${5 * Math.sin(i)} 380 ${3 * Math.cos(i * 2)}`, wash(mix(WOOD, C.ink, .6), .3), 1); }
  c.restore();
}));

const GLASS = "M232 236C238 240 240 246 240 254V402Q240 422 260 422H400Q420 422 420 402V254C420 246 422 240 428 236";
const LIQUID = "M241 300H419V402Q419 421 400 421H260Q241 421 241 402Z";
/** A beaker of ground-up spinach. */
function beaker(c: Pen, t: number) {
  c.save();
  c.translate(BEAKER.x, BASE);
  c.scale(BEAKER.scale, BEAKER.scale);
  c.translate(-330, -422);
  c.drawImage(cached("liquid", () => plate(200, 140, p => {
    p.translate(-230, -290);
    washed(p, LIQUID, mix(GREEN, C.paper, .12), 5, [330, 360, 92, 62], 0);
  })), 230, 290, 200, 140);
  // Specks of chloroplast that drift in it.
  c.save();
  c.clip(new Path2D(LIQUID));
  for (const i of range(26)) {
    const x = 330 + 78 * Math.sin(i * 2.4 + .16 * t * (1 + i % 3 * .3)), y = 362 + 50 * Math.sin(i * 1.7 + .21 * t);
    c.beginPath();
    c.ellipse(x, y, 5.4, 2.9, i + .3 * t, 0, 7);
    c.fillStyle = wash(DEEP, .75);
    c.fill();
  }
  c.restore();
  c.beginPath();
  c.ellipse(330, 300, 89, 7, 0, 0, 7);
  c.fillStyle = mix(GREEN, C.paper, .5);
  c.fill();
  c.lineWidth = 1.4;
  c.strokeStyle = wash(C.ink, .5);
  c.stroke();
  fill(c, "M250 262H258V398H250Z", wash(C.card, .5));
  line(c, GLASS, C.ink, 2.6);
  line(c, "M232 236Q330 250 428 236M232 236Q330 224 428 236", wash(C.ink, .7), 1.6);
  line(c, "M386 330h24M394 352h16M386 374h24M394 396h16", wash(C.ink, .55), 1.6);
  c.restore();
}

/** What lights the dark: acid, because it is full of protons, and water, much less. */
const LIQUIDS = [mix(C.proton, C.energy, .28), mix(C.membrane, C.water, .5)] as const;
const { half, rim, surface } = DISH;
const dishGlass = (x: number) => `M${x - half - 4} ${rim - 1}Q${x - half} ${rim + 2} ${x - half} ${rim + 8}V${BASE - 10}Q${x - half} ${BASE} ${x - half + 10} ${BASE}H${x + half - 10}Q${x + half} ${BASE} ${x + half} ${BASE - 10}V${rim + 8}Q${x + half} ${rim + 2} ${x + half + 4} ${rim - 1}`;
const dishLiquid = (x: number) => `M${x - half + 1} ${surface}H${x + half - 1}V${BASE - 10}Q${x + half - 1} ${BASE - 1} ${x + half - 10} ${BASE - 1}H${x - half + 10}Q${x - half + 1} ${BASE - 1} ${x - half + 1} ${BASE - 10}Z`;

function dish(c: Pen, i: 0 | 1) {
  const x = DISHES[i];
  c.drawImage(cached(`dish-${i}`, () => plate(140, 90, p => {
    p.translate(70 - x, 10 - rim);
    washed(p, dishLiquid(x), mix(LIQUIDS[i], C.paper, i ? .3 : .12), 5 + i, [x, (surface + BASE) / 2, half, 27], 0);
    p.beginPath();
    p.ellipse(x, surface, half - 1, 4, 0, 0, 7);
    p.fillStyle = mix(LIQUIDS[i], C.paper, .55);
    p.fill();
    line(p, dishGlass(x), C.ink, 1.7);
    line(p, `M${x - half - 4} ${rim - 1}Q${x} ${rim + 7} ${x + half + 4} ${rim - 1}Q${x} ${rim - 9} ${x - half - 4} ${rim - 1}`, wash(C.ink, .7), 1.1);
  })), x - 70, rim - 10, 140, 90);
}

/** With the lamp out, the liquids give the light and the glass catches it. */
function dishGlow(c: Pen, i: 0 | 1, k: number) {
  const x = DISHES[i], y = (surface + BASE) / 2, ink = LIQUIDS[i], strong = i ? .34 : 1;
  faded(c, k, () => {
    const g = c.createRadialGradient(x, y, 20, x, y, 150);
    g.addColorStop(0, wash(ink, .42 * strong));
    g.addColorStop(1, wash(ink, 0));
    c.fillStyle = g;
    c.fillRect(x - 150, y - 150, 300, 300);
    fill(c, dishLiquid(x), wash(ink, i ? .5 : .74));
    c.beginPath();
    c.ellipse(x, surface, half - 1, 4, 0, 0, 7);
    c.fillStyle = wash(mix(ink, C.paper, .5), .8);
    c.fill();
    line(c, dishGlass(x), CATCH, 1.5);
    line(c, `M${x - half - 4} ${rim - 1}Q${x} ${rim + 7} ${x + half + 4} ${rim - 1}Q${x} ${rim - 9} ${x - half - 4} ${rim - 1}`, wash(CATCH, .7), 1);
  });
}
/** Glass that catches a little light. */
const CATCH = "#c3d3d4";

/** Green grains, `k` of the way from a tight drop to a loose cloud around (x, y). The first is in the middle. */
function grains(c: Pen, t: number, x: number, y: number, k: number, alpha: number) {
  faded(c, alpha, () => {
    for (const i of range(17)) {
      const a = i * 2.4, r = Math.sqrt(i / 17), drift = Math.sin(t * .7 + i * 2) * k;
      c.beginPath();
      c.ellipse(x + r * Math.cos(a) * lerp(6, 34, k) + 1.6 * drift, y + r * Math.sin(a) * lerp(6, 17, k) + 1.2 * drift, 3.5, 2, a + .3 * t, 0, 7);
      c.fillStyle = mix(GREEN, C.paper, .3);
      c.fill();
      c.lineWidth = .8;
      c.strokeStyle = DEEP;
      c.stroke();
    }
  });
}

/** A long glass pipette held from above the picture. Its tip is at (x, y) and it holds `full` of its drop. */
function pipette(c: Pen, x: number, y: number, full: number) {
  c.save();
  c.translate(x, y);
  const tube = "M-1.8 0L-6 -26V-600H6V-26L1.8 0Z";
  if (full > 0) {
    const top = -10 - 44 * full;
    c.save();
    c.clip(new Path2D(tube));
    c.fillStyle = mix(GREEN, C.paper, .2);
    c.fillRect(-7, top, 14, -top);
    c.fillStyle = wash(DEEP, .7);
    for (const i of range(9)) if (-8 - i * 5 > top) c.fillRect(-4 + (i * 2.6) % 6, -8 - i * 5, 3, 1.6);
    c.restore();
  }
  fill(c, tube, wash(CATCH, .16));
  line(c, tube, CATCH, 1.4);
  for (const i of range(26)) line(c, `M6 ${-66 - i * 11}h${i % 5 ? -4 : -7}`, wash(CATCH, .7), .9);
  c.restore();
}

/** A round green drop that hangs or falls, `r` in radius. */
function drop(c: Pen, x: number, y: number, r: number) {
  const d = `M${x} ${y - 1.7 * r}C${x + r * .4} ${y - r} ${x + r} ${y - r * .4} ${x + r} ${y + r * .15}A${r} ${r} 0 0 1 ${x - r} ${y + r * .15}C${x - r} ${y - r * .4} ${x - r * .4} ${y - r} ${x} ${y - 1.7 * r}Z`;
  fill(c, d, mix(GREEN, C.paper, .24));
  line(c, d, DEEP, 1);
  for (const i of range(5)) dot(c, x + r * .5 * Math.cos(i * 2.4), y + r * .5 * Math.sin(i * 2.4), 1.2, wash(DEEP, .8));
  line(c, `M${x - r * .55} ${y + r * .2}Q${x - r * .55} ${y - r * .4} ${x - r * .15} ${y - r * .8}`, wash(C.card, .8), 1.2);
}

function lamp(c: Pen, on: number) {
  if (on > 0) {
    const g = c.createLinearGradient(0, 100, 0, BENCH);
    g.addColorStop(0, wash(C.energy, .5 * on));
    g.addColorStop(1, wash(C.energy, .14 * on));
    fill(c, `M286 104H374L560 ${BENCH}H100Z`, "#0000");
    c.fillStyle = g;
    c.fill(new Path2D(`M286 104H374L560 ${BENCH}H100Z`));
  }
  dot(c, 330, 104, 17, mix(C.dead, C.ink, .4));
  dot(c, 330, 104, 15, mix(mix(C.dead, C.paper, .3), mix(C.energy, C.card, .6), on));
  line(c, "M330-10V34", C.ink, 4);
  c.drawImage(cached("shade", () => plate(170, 100, p => {
    p.translate(-245, -20);
    washed(p, "M312 34H348V50C382 58 402 78 406 104H254C258 78 278 58 312 50Z", mix(C.ok, C.ink, .4), 4, [330, 72, 78, 38], 3);
  })), 245, 20, 170, 100);
}

/** A right hand that comes in from the right and points left with its forefinger. The fingertip is the origin. */
const pointing = () => cached("pointing", () => plate(420, 200, c => {
  c.translate(14, 100);
  const edge = mix(SKIN, C.ink, .66);
  const tube = (d: string, r: number) => { line(c, d, edge, 2 * r + 3); line(c, d, mix(SKIN, C.paper, .16), 2 * r); };
  washed(c, "M170-46C220-52 300-52 420-60V52C320 36 230 22 170 14Z", COAT, 6, [300, 0, 130, 56]);
  tube("M134 6C116 22 98 28 78 27", 10);
  washed(c, "M178-38C150-44 120-62 98-66C82-66 76-56 78-44L76 6C84 16 110 14 130 14C150 14 164 8 178 6Z", SKIN, 8, [126, -24, 54, 42]);
  tube("M100-55H78Q68-55 70-49", 8.6);
  tube("M98-38H70Q58-38 60-31", 9.6);
  tube("M95-20H66Q53-20 55-12", 10.2);
  tube("M98 0C70-3 36-1 10 0", 9.4);
  // The knuckles run on into the back of the hand without an edge.
  bloom(c, 108, -26, 16, 34, mix(SKIN, C.paper, .16), 1, 4);
  line(c, "M92-62q7 5 5 12M92-45q7 4 5 11M90-27q7 4 5 11M92-7q6 4 4 10", wash(edge, .75), 1.3);
  line(c, "M42-6q-3 5 0 11M46-6q-3 5 0 11", wash(edge, .6), 1);
  line(c, "M2-5C8-9 16-8 19-5", wash(edge, .75), 1.2);
  bloom(c, 122, 8, 30, 8, mix(SKIN, C.ink, .35), .4, 14);
  washed(c, "M168-48C178-50 188-50 192-50L194 20C186 19 176 17 168 15C171-6 171-28 168-48Z", "#f3f1e8", 9, [181, -15, 14, 36]);
}));

/** The switch by the door: `off` throws its lever down. */
function wallSwitch(c: Pen, off: number) {
  const [x, y] = SWITCH;
  c.drawImage(cached("switch", () => plate(160, 160, p => {
    p.translate(80, 80);
    const disc = new Path2D(), dome = new Path2D();
    disc.arc(0, 0, 68, 0, 7);
    dome.arc(0, 0, 42, 0, 7);
    washed(p, disc, mix(WOOD, C.ink, .1), 4, [0, 0, 70, 70], 3);
    washed(p, dome, mix(C.ink, C.dead, .3), 9, [0, 0, 44, 44], 3);
    fill(p, "M-7-22H7V22H-7Z", C.ink);
    for (const s of [-1, 1]) dot(p, 0, s * 55, 4, mix(C.energy, C.ink, .3));
  })), x - 80, y - 80, 160, 160);
  const tip = lerp(-34, 34, off);
  line(c, `M${x} ${y}V${y + tip}`, C.ink, 15);
  line(c, `M${x} ${y}V${y + tip}`, mix(C.energy, C.paper, .3), 11);
  dot(c, x, y + tip, 12, C.ink);
  dot(c, x, y + tip, 10, mix(C.energy, C.paper, .35));
}

export interface Lab {
  /** The lever, from on to off, and the light that follows it. */
  off: number;
  dark: number;
  /** How far the pointing arm is in the picture. */
  arm: number;
  /** How close we are to the dishes. The switch is lost in the dark by then. */
  near: number;
  /** The pipette's tip, and how full it is. */
  tip: Spot;
  full: number;
  /** A drop on its way down, if there is one. */
  falling?: Spot;
  /** The green cloud in each dish: how much of it is there, how far it has spread, and how far it has sunk from the surface. */
  clouds: [here: number, spread: number, sunk: number][];
}
/** Where a cloud hangs in its dish. */
export const CLOUD = BASE - 25;

export function lab(c: Pen, t: number, o: Lab) {
  c.drawImage(room(), 0, 0, W, H);
  darken(c, o.dark, "ground");
  lamp(c, 1 - o.dark);
  faded(c, 1 - o.near, () => wallSwitch(c, o.off));
  if (o.arm > 0) c.drawImage(pointing(), SWITCH[0] - 14 + 8 + 330 * (1 - o.arm), SWITCH[1] - 100 - 8 + lerp(-34, 34, o.off) + 30 * (1 - o.arm), 420, 200);
  beaker(c, t);
  dish(c, 0);
  dish(c, 1);
  darken(c, o.dark, "things");
  pipette(c, ...o.tip, o.full);
  for (const i of [0, 1] as const) {
    dishGlow(c, i, o.dark);
    const [here, spread, sunk] = o.clouds[i];
    grains(c, t, DISHES[i], lerp(surface + 7, CLOUD, sunk), spread, here);
  }
  if (o.falling) drop(c, ...o.falling, 8);
}

// ---------- the battery, the lamp, Mitchell ----------

/** An ordinary battery standing on its flat end, 150 wide and 330 high around its centre. */
export const battery = () => cached("battery", () => plate(190, 390, c => {
  c.translate(95, 195);
  washed(c, "M-26-172Q-26-184-14-184H14Q26-184 26-172V-150H-26Z", mix(C.dead, C.ink, .12), 3, [0, -166, 28, 20], 3);
  const can = new Path2D("M-75-136Q-75-154-57-154H57Q75-154 75-136V158Q75 176 57 176H-57Q-75 176-75 158Z");
  washed(c, can, mix(C.machine, C.ink, .35), 6, [0, 10, 78, 170], 3.4);
  c.save();
  c.clip(can);
  washed(c, "M-80-160H80V-40H-80Z", mix(C.proton, C.energy, .3), 11, [0, -98, 80, 62], 2);
  bloom(c, -48, 10, 12, 160, C.paper, .5, 3);
  bloom(c, 58, 10, 16, 170, C.ink, .4, 7);
  c.restore();
  line(c, can, C.ink, 3);
  line(c, "M-20-98H20M0-118V-78", C.card, 9);
  line(c, "M-20 118H20", C.card, 9);
}));

export const DESK = 400;
/** The study, drawn from its left edge: 1300 wide. */
export const study = () => cached("study", () => plate(1500, H, c => {
  const wall = new Path2D(`M0 0H1500V${DESK}H0Z`);
  fill(c, wall, "#f3e4c4");
  bloom(c, 700, 180, 460, 230, C.paper, .7, 4);
  bloom(c, 1350, 90, 220, 180, C.energy, .16, 8);
  bloom(c, 200, 320, 300, 120, WOOD, .12, 12);
  grain(c, wall, .2);
  const top = new Path2D(`M0 ${DESK}H1500V${H}H0Z`);
  washed(c, top, mix(WOOD, C.ink, .12), 7, [750, 470, 760, 74], 3);
  c.save();
  c.clip(top);
  for (let i = 0; i < 40; i++) line(c, `M${(i * 311) % 1300 - 40} ${DESK + 6 + i * 3.4}q200 ${5 * Math.sin(i)} 420 ${3 * Math.cos(i * 2)}`, wash(mix(WOOD, C.ink, .7), .3), 1);
  c.restore();
}));

/** A desk lamp whose bulb is at the origin. `on` lights it. */
export function deskLamp(c: Pen, on: number) {
  if (on > 0) {
    const g = c.createRadialGradient(0, 0, 8, 0, 0, 170);
    g.addColorStop(0, wash(mix(C.energy, C.card, .5), .85 * on));
    g.addColorStop(1, wash(C.energy, 0));
    c.fillStyle = g;
    c.fillRect(-180, -180, 360, 360);
  }
  c.drawImage(cached("desk-lamp", () => plate(240, 400, p => {
    p.translate(120, 120);
    line(p, "M0-10V236", C.ink, 12);
    line(p, "M0-10V236", mix(C.energy, C.ink, .22), 8);
    washed(p, "M-58 238C-54 222-30 216 0 216S54 222 58 238Q58 246 48 246H-48Q-58 246-58 238Z", mix(C.energy, C.ink, .25), 5, [0, 232, 60, 16], 3);
  })), -120, -120, 240, 400);
  dot(c, 0, 4, 19, mix(C.energy, C.ink, .6));
  dot(c, 0, 4, 17, mix(mix(C.dead, C.paper, .35), mix(C.energy, C.card, .75), on));
  for (const [key, k] of [["cold", 1], ["lit", on]] as const) {
    if (k <= 0) continue;
    c.save();
    c.globalAlpha *= k;
    c.drawImage(cached(`lamp-shade-${key}`, () => plate(240, 150, p => {
      p.translate(120, 120);
      washed(p, "M-44-98H44L92 2H-92Z", key === "lit" ? mix(C.energy, C.paper, .45) : mix(C.ok, C.ink, .25), 8, [0, -48, 92, 52], 3);
      line(p, "M-22-97L-46 1M0-97V1M22-97L46 1", wash(C.ink, .2), 1.2);
    })), -120, -120, 240, 150);
    c.restore();
  }
}

/** Peter Mitchell at 58, down to his desk. The middle of his face is the origin, and it is 72 wide. */
export const mitchell = () => cached("mitchell", () => plate(330, 340, c => {
  c.translate(165, 100);
  const skin = "#e8c3a2", hair = "#b9b2a4", edge = mix(skin, C.ink, .66), tweed = "#8a7558";
  // Wavy hair, combed back over the ears.
  washed(c, "M-30 26C-38 26-46 22-49 13C-46 8-50 0-49-12C-50-48-28-67 2-67C32-67 50-48 49-12C50 0 46 8 49 13C46 22 38 26 30 26Z", mix(hair, C.ink, .1), 3, [0, -14, 54, 54]);
  washed(c, "M-15 28L-18 62C-30 74 30 74 18 62L15 28Z", mix(skin, C.ink, .1), 5, [0, 50, 30, 34]);
  washed(c, "M-17 58C-34 74-70 76-94 94C-112 112-116 170-118 250H118C116 170 112 112 94 94C70 76 34 74 17 58C8 74-8 74-17 58Z", tweed, 7, [0, 160, 122, 104]);
  // Shirt, tie and lapels.
  washed(c, "M-18 58L-30 78L0 150L30 78L18 58C8 74-8 74-18 58Z", "#efe9da", 9, [0, 100, 32, 50], 1.8);
  washed(c, "M-9 78H9L6 92L13 150L0 166L-13 150L-6 92Z", mix(C.membrane, C.ink, .3), 11, [0, 118, 16, 48], 1.8);
  for (const s of [-1, 1]) {
    washed(c, `M${s * 18} 56L${s * 36} 74L${s * 14} 92L0 76Z`, "#f6f1e4", 6, [s * 18, 74, 20, 20], 1.8);
    washed(c, `M${s * 32} 74L${s * 58} 100L${s * 42} 112L${s * 48} 122L${s * 4} 190Q${s * 14} 120 ${s * 32} 74Z`, mix(tweed, C.ink, .12), 8, [s * 32, 130, 34, 62], 1.8);
    line(c, `M${s * 84} 140Q${s * 78} 190 ${s * 82} 250`, wash(C.ink, .5), 1.5);
  }
  for (const s of [-1, 1]) washed(c, `M${s * 33}-6C${s * 45}-12 ${s * 45} 15 ${s * 32} 15Z`, skin, 13, [s * 37, 3, 10, 15], 2);
  washed(c, "M-35-12C-36-42-21-54 0-54C21-54 36-42 35-12C36 10 32 28 21 41C13 50-13 50-21 41C-32 28-36 10-35-12Z", skin, 10, [0, 0, 38, 54]);
  for (const s of [-1, 1]) {
    bloom(c, s * 20, 16, 9, 6.5, "#c9675a", .13, 5 + s);
    c.beginPath();
    c.ellipse(s * 14, 0, 2.9, 3, 0, 0, 7);
    c.fillStyle = C.ink;
    c.fill();
    line(c, `M${s * 7}-4q${s * 7}-3.6 ${s * 14} 1.6`, edge, 1.6);
    line(c, `M${s * 6}-12q${s * 8}-5 ${s * 17} 1`, mix(hair, C.ink, .5), 4);
    line(c, `M${s * 24}-3l${s * 5}-3M${s * 24} 1l${s * 6} 1M${s * 9} 15q${s * 8} 4 ${s * 8} 12M${s * 9} 6q${s * 5} 3 ${s * 10} 0`, wash(edge, .8), .9);
  }
  line(c, "M-12-31q12-4 24 0M-9-37q9-3 18 0", wash(edge, .5), .9);
  line(c, "M2 1q5 12 1 15q-5 3-9 0", edge, 1.5);
  line(c, "M-12 28Q0 35 12 27M-14 26l3 3M14 25l-3 3", mix("#8d3f38", C.ink, .2), 2.2);
  // High forehead, everything above it brushed back.
  const front = new Path2D("M-40 2C-50-34-38-70 4-71C42-70 51-34 40 2C38-12 38-24 31-34C24-38 17-44 13-51C2-40-18-40-30-31C-36-22-38-12-40 2Z");
  washed(c, front, mix(hair, C.paper, .12), 12, [0, -36, 46, 36], 2.4);
  c.save();
  c.clip(front);
  for (let i = 0; i < 7; i++) {
    const ink = wash(i % 2 ? C.paper : C.ink, i % 2 ? .6 : .4);
    line(c, `M${12 - i} ${-53 - i * 2.6}C${-6 - i * 2} ${-47 - i * 3.6} ${-30 - i} ${-46 - i * 2} ${-37 - i} ${-20 + i * 2}`, ink, 1.1);
    line(c, `M${15 + i} ${-53 - i * 2.6}C${22 + i} ${-46 - i * 2} ${35 + i} ${-42 - i} ${38 + i} ${-14 + i * 2}`, ink, 1.1);
  }
  c.restore();
}));

/** The medal in its open case, 150 wide, standing on the desk at the origin. */
export const medal = () => cached("medal", () => plate(230, 230, c => {
  c.translate(115, 205);
  washed(c, "M-96-176Q-96-186-86-186H86Q96-186 96-176V0H-96Z", mix(C.selfish, C.ink, .35), 4, [0, -92, 98, 96], 3);
  washed(c, "M-82-166Q-82-172-76-172H76Q82-172 82-166V-12H-82Z", mix(C.selfish, C.paper, .12), 9, [0, -92, 84, 84], 1.8);
  const disc = new Path2D(), rim = new Path2D();
  disc.arc(0, -92, 68, 0, 7);
  rim.arc(0, -92, 60, 0, 7);
  washed(c, disc, mix(C.energy, C.ink, .06), 6, [0, -92, 70, 70], 3);
  line(c, rim, wash(mix(C.energy, C.ink, .65), .7), 1.6);
  // A bearded head in relief, looking left.
  const gold = mix(C.energy, C.ink, .66);
  const head = "M32-44C25-55 26-66 29-78C34-98 30-126 5-129C-13-130-23-119-23-107L-24-100C-27-96-32-90-33-87C-32-84-27-85-26-83L-29-79L-26-76C-31-70-29-56-17-51C-9-48-1-50 3-56C5-50 1-46-5-43C8-35 24-36 32-44Z";
  fill(c, head, wash(mix(C.energy, C.paper, .55), .85));
  line(c, head, gold, 2.2);
  line(c, "M-20-103q5-3 9 0M-17-97q3-2 6 0M7-97c6-5 11 1 7 8q-3 5-6 1M-24-77C-14-80-6-77 0-86", gold, 1.8);
  line(c, "M-21-70q1 8 8 14M-13-73q1 9 8 15M-5-75q2 9 7 12M-14-124C2-122 12-114 13-104M0-128C14-124 22-112 21-98M12-127C24-120 28-104 25-86", wash(gold, .8), 1.4);
  for (const s of [-1, 1]) for (const i of range(7)) {
    const a = Math.PI / 2 + s * (.5 + i * .2), x = 53 * Math.cos(a), y = -92 + 53 * Math.sin(a);
    c.beginPath();
    c.ellipse(x, y, 6, 2.6, a + s * 1.2, 0, 7);
    c.fillStyle = wash(mix(C.energy, C.ink, .6), .7);
    c.fill();
  }
}));
