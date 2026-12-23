// The eye that the shot `eye.ts` builds: one sheet of skin that bends, closes
// and grows a lens, the light that falls into it, and what lands on its back.
// Everything is drawn in one section plane. Light comes from the left, and
// `y` = AXIS is the line through the middle of the opening.
import { C, cached, clamp, lerp, mix, wash } from "../kit";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";

export const AXIS = 255;
/** The fish swim in this plane, `x` in the drawing and the vertical line the section cuts. */
export const FISH_X = 194;
/** Radius of the finished eye, and half its opening before the lens. */
export const ROUND = 126, WIDE = 52;

const sea = mix(C.membrane, C.ok, .4);
export const gold = mix(C.energy, C.ink, .26);

export interface Eye {
  /** Half the length of the sheet, rim to middle, and the angle it bends through. */
  len: number;
  bend: number;
  /** Where the deepest point lies. */
  apex: number;
  /** 0 for clear water in the opening, 1 for a lens that focuses on the retina. */
  power: number;
  /** How much of a lens there is to see. */
  glass: number;
}

/** A sheet bent `bend` radians to each side, its rim held at the skin. */
export function pit(bend: number, len = 190): Eye {
  const b = Math.max(bend, .015);
  return { len, bend: b, apex: 400 + len / b * (1 - Math.cos(b)), power: 0, glass: 0 };
}

/** A round eye whose opening has the half-width `open`. */
export function globe(open: number, power = 0, glass = 0): Eye {
  const bend = Math.PI - Math.asin(open / ROUND);
  return { len: ROUND * bend, bend, apex: 642, power, glass };
}

export function between(a: Eye, b: Eye, k: number): Eye {
  const at = (key: keyof Eye) => lerp(a[key], b[key], k);
  return { len: at("len"), bend: at("bend"), apex: at("apex"), power: at("power"), glass: at("glass") };
}

/** The circle the sheet follows and the hole left in it. */
export function form(e: Eye) {
  const r = e.len / e.bend;
  return { r, x: e.apex - r, open: r * Math.sin(e.bend), rim: e.apex - r * (1 - Math.cos(e.bend)), reach: Math.min(e.bend, 2) };
}

// ---------- light ----------

/** Where a ray through the opening at (ay, az) meets the back of the eye, all measured from the axis. */
function land(e: Eye, ay: number, az: number, my: number, mz: number): [y: number, z: number, x: number] {
  const { r, x, rim } = form(e);
  const dx = rim - x;
  const a = 1 + my * my + mz * mz, b = dx + ay * my + az * mz, k = dx * dx + ay * ay + az * az - r * r;
  const s = (-b + Math.sqrt(Math.max(0, b * b - a * k))) / a;
  return [ay + my * s, az + mz * s, rim + s];
}

/** The same for light from a point of the scene, (sy, sz) from the axis. A lens turns every ray towards the one through its centre. */
export function arrive(e: Eye, sy: number, sz: number, ay: number, az: number) {
  const { rim } = form(e), far = rim - FISH_X;
  const [cy, cz, cx] = land(e, 0, 0, -sy / far, -sz / far);
  const aim = (a: number, s: number, c: number) => lerp((a - s) / far, (c - a) / (cx - rim), e.power);
  return land(e, ay, az, aim(ay, sy, cy), aim(az, sz, cz));
}

/** The patch of retina that one point of the scene lights, seen face on. */
export function patchOf(e: Eye, sy: number, sz: number) {
  const { open } = form(e), p = new Path2D();
  for (let i = 0; i < 60; i++) {
    const a = i * Math.PI / 30, [y, z] = arrive(e, sy, sz, open * Math.cos(a), open * Math.sin(a));
    p.lineTo(z, y);
  }
  p.closePath();
  return p;
}

/** How brightly the sun lights the sheet at (y, z) from the axis. The rim shades the rest. `slope` is the tangent of its angle. */
export function sunlit(e: Eye, y: number, z: number, slope: number) {
  const { r, x, open, rim } = form(e);
  const depth = x + Math.sqrt(Math.max(0, r * r - y * y - z * z)) - rim;
  return clamp((open - Math.hypot(y + depth * slope, z)) / 7 + .5);
}

/** How far from the axis the back of the eye reaches, seen face on. */
export const field = (e: Eye) => {
  const f = form(e);
  return e.bend < Math.PI / 2 ? Math.min(f.open, f.r) : Math.min(f.r * .94, f.r);
};

const SPAN = 440, GRID = 352;
let source: CanvasRenderingContext2D | undefined;
const rows = new Float32Array((GRID + 1) * GRID);

/** Look at the scene once per frame. `paint` draws it in frame coordinates. */
export function face(paint: (c: Pen) => void) {
  if (!source) {
    const el = document.createElement("canvas");
    el.width = el.height = GRID;
    source = el.getContext("2d", { willReadFrequently: true })!;
  }
  const c = source, k = GRID / SPAN;
  c.setTransform(k, 0, 0, k, GRID / 2 - FISH_X * k, GRID / 2 - AXIS * k);
  paint(c);
  const px = c.getImageData(0, 0, GRID, GRID).data;
  for (let y = 0; y < GRID; y++) {
    let sum = 0;
    for (let x = 0; x < GRID; x++) {
      const i = 4 * (y * GRID + x), v = (.22 * px[i] + .72 * px[i + 1] + .06 * px[i + 2]) / 255;
      rows[y * (GRID + 1) + x + 1] = sum += v * v;
    }
  }
}

/** Mean brightness of the scene over a disc. A wide disc only counts what is in the scene. */
function mean(sy: number, sz: number, radius: number) {
  const k = GRID / SPAN, r = Math.max(.6, radius * k);
  const cy = clamp(GRID / 2 + sy * k, 0, GRID - 1), cx = clamp(GRID / 2 + sz * k, 1, GRID - 1);
  const n = Math.min(35, Math.ceil(2 * r) + 1);
  let sum = 0, area = 0;
  for (let j = 0; j < n; j++) {
    const dy = r * (2 * (j + .5) / n - 1), y = cy + dy;
    if (y < 0 || y > GRID - 1) continue;
    const half = Math.sqrt(r * r - dy * dy) + .2, a = clamp(cx - half, 0, GRID), b = clamp(cx + half, 0, GRID);
    const y0 = Math.floor(y), fy = y - y0;
    for (const [row, w] of [[y0, 1 - fy], [Math.min(GRID - 1, y0 + 1), fy]]) {
      const at = row * (GRID + 1), i = Math.min(GRID - 1, Math.floor(a)), l = Math.min(GRID - 1, Math.floor(b));
      sum += w * (rows[at + l] + (rows[at + l + 1] - rows[at + l]) * (b - l) - rows[at + i] - (rows[at + i + 1] - rows[at + i]) * (a - i));
    }
    area += b - a;
  }
  return area ? sum / area : 0;
}

/** Light caught by one receptor at (y, z), in photons, before luck. The dimmer the opening, the fewer. */
const PHOTONS = 900;
export function caught(e: Eye, y: number, z: number) {
  const { r, x, open, rim } = form(e), far = rim - FISH_X;
  const depth = Math.max(3, x + Math.sqrt(Math.max(0, r * r - y * y - z * z)) - rim);
  const light = Math.min(1, (open / WIDE) ** 2);
  return PHOTONS * light * mean(-y * far / depth, -z * far / depth, open * (1 + far / depth) * (1 - e.power));
}
/** One fixed exposure for every eye, so a dim one looks dim. The first photons count for most, as they do for ours. */
export const tone = (photons: number) => {
  const x = photons / PHOTONS;
  return Math.min(1, .54 * x ** 1.5 / (x ** 1.5 + .0008) + .5 * x ** 1.2);
};

/** What a receptor in the dark looks like in the round view. */
export const NIGHT = () => mix(C.ink, C.membrane, .12);

const LUCK = 40009;
let luck: Float32Array[] | undefined;
function gaussians() {
  const random = brushRandom(4021);
  return Array.from({ length: 5 }, () => Float32Array.from({ length: LUCK }, () => Math.sqrt(-2 * Math.log(random())) * Math.cos(2 * Math.PI * random())));
}

const screens = new Map<string, CanvasRenderingContext2D>();
let shades: Uint32Array | undefined;
/** Paint what the back of the eye receives, seen face on, into a disc of radius `r` about the origin. `value` is the brightness at a place, 0 to 1. */
function screen(c: Pen, name: string, n: number, e: Eye, r: number, value: (y: number, z: number, i: number) => number) {
  if (!shades) {
    const ramp = document.createElement("canvas").getContext("2d")!, run = ramp.createLinearGradient(0, 0, 256, 0);
    run.addColorStop(0, NIGHT());
    run.addColorStop(1, mix(C.water, C.card, .35));
    ramp.fillStyle = run;
    ramp.fillRect(0, 0, 256, 1);
    shades = new Uint32Array(ramp.getImageData(0, 0, 256, 1).data.buffer);
  }
  let s = screens.get(name);
  if (!s) {
    const el = document.createElement("canvas");
    el.width = el.height = n;
    screens.set(name, s = el.getContext("2d")!);
  }
  const image = s.createImageData(n, n), data = new Uint32Array(image.data.buffer), reach = field(e);
  for (let j = 0, i = 0; j < n; j++) for (let k = 0; k < n; k++, i++) {
    const y = (2 * (j + .5) / n - 1), z = (2 * (k + .5) / n - 1);
    if (y * y + z * z > 1.04) continue;
    data[i] = shades[Math.round(255 * clamp(value(y * reach, z * reach, i)))];
  }
  s.putImageData(image, 0, 0);
  c.save();
  c.beginPath();
  c.arc(0, 0, r, 0, 7);
  c.clip();
  c.drawImage(s.canvas, -r, -r, 2 * r, 2 * r);
  c.restore();
}

/** The scene as it lands in this eye, with the grain of too few photons. */
export function sight(c: Pen, name: string, n: number, e: Eye, r: number, t: number) {
  luck ??= gaussians();
  // Two sets of luck, turned slowly into each other, keep the same amount of grain at every moment.
  const beat = t * 5, i = Math.floor(beat), a = luck[i % 5], b = luck[(i + 1) % 5], turn = (beat - i) * Math.PI / 2;
  const ca = Math.cos(turn), cb = Math.sin(turn);
  screen(c, name, n, e, r, (y, z, k) => {
    const m = caught(e, y, z);
    return tone(Math.max(0, m + Math.sqrt(m) * (ca * a[k % LUCK] + cb * b[k % LUCK])));
  });
}

/** The sheet under one distant light, seen face on. */
export function shade(c: Pen, name: string, n: number, e: Eye, r: number, slope: number, light: number) {
  screen(c, name, n, e, r, (y, z) => .1 + light * (.12 + .74 * sunlit(e, y, z, slope)));
}

/** Parallel light from the sun, stopped by the skin or by the sheet. */
export function sunbeams(c: Pen, e: Eye, slope: number, strength: number, t: number) {
  const { open, rim } = form(e), side = Math.sign(slope) || 1, back = 460;
  const start = (y: number) => `${rim - back} ${AXIS + y + back * slope}`;
  const hit = (y: number) => land(e, y, 0, -slope, 0);
  c.save();
  c.globalAlpha *= strength;
  const beam = new Path2D(`M${start(-side * open)}L${start(side * open)}L${rim} ${AXIS + side * open}`);
  for (let i = 0; i <= 50; i++) {
    const [y, , x] = hit(side * open * (1 - i / 25) * .9999);
    beam.lineTo(x, AXIS + y);
  }
  beam.closePath();
  fill(c, beam, wash(C.energy, .24));
  const skin = surface(e);
  for (let i = -18; i <= 18; i++) {
    const y = i * 23 + 6, inside = Math.abs(y) < open;
    const [hy, , hx] = inside ? hit(y) : [y, 0, rim];
    const x = inside ? hx : skin(Math.abs(y));
    line(c, `M${start(y)}L${x} ${AXIS + (inside ? hy : y - (x - rim) * slope)}`, inside ? gold : wash(gold, .4), inside ? 1.7 : 1.2);
    if (!inside) continue;
    // Something always travels along the light.
    const f = (t * .55 + i * .37) % 1, u = lerp(-back, hx - rim, f < 0 ? f + 1 : f);
    line(c, `M${rim + u} ${AXIS + y - u * slope}L${rim + u - 17} ${AXIS + y - (u - 17) * slope}`, C.energy, 4);
  }
  c.restore();
}

/** The light from one point that gets through the opening, up to `k` of the way to the retina. */
export function cone(c: Pen, e: Eye, sx: number, sy: number, k: number, strong = 1) {
  if (k <= 0) return;
  const { open, rim } = form(e), y = sy - AXIS;
  c.save();
  c.beginPath();
  c.rect(sx - 4, -100, (e.apex + 14 - sx) * k, 800);
  c.clip();
  const light = new Path2D(`M${sx} ${sy}L${rim} ${AXIS - open}`);
  const landed = new Path2D();
  for (let i = -20; i <= 20; i++) {
    const [hy, , hx] = arrive(e, y, 0, open * i / 20, 0);
    light.lineTo(hx, AXIS + hy);
    landed.lineTo(hx + 1, AXIS + hy);
  }
  light.lineTo(rim, AXIS + open);
  light.closePath();
  fill(c, light, wash(C.energy, .34 * strong));
  for (let i = -2; i <= 2; i++) {
    const a = open * i / 2 * .985, [hy, , hx] = arrive(e, y, 0, a, 0);
    line(c, `M${sx} ${sy}L${rim} ${AXIS + a}L${hx} ${AXIS + hy}`, wash(gold, strong), Math.abs(i) === 2 ? 2 : 1.2);
  }
  line(c, landed, C.ink, 9 * strong);
  line(c, landed, C.energy, 6.5 * strong);
  const [hy, , hx] = arrive(e, y, 0, 0, 0);
  if (e.power > .5) for (const [r, ink] of [[8, C.ink], [6.4, C.energy], [2.8, C.card]] as const) dot(c, hx, AXIS + hy, r * (2 * e.power - 1), ink);
  c.restore();
}

const smooth = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };

// ---------- flesh ----------

/** The skin's outer edge: how far along the axis it lies, `v` away from it. */
function surface(e: Eye) {
  const { open, rim } = form(e), closed = clamp((e.bend - 1.3) / 1.2);
  return (v: number) => { const u = Math.max(0, v - open); return rim - 15 * closed + lerp(.00012, .00085, closed) * (u * u + 2 * open * closed * u); };
}

function cell(lit: boolean) {
  return plate(16, 44, c => {
    const body = new Path2D("M2 2Q8 -1 14 2L15.2 30Q15 41 8 43Q1 41 .8 30Z");
    const pigment = lit ? C.energy : C.membrane;
    fill(c, body, lit ? mix(pigment, C.card, .3) : mix(mix(pigment, C.ink, .28), C.paper, .22));
    c.save();
    c.clip(body);
    bloom(c, 3, 9, 8, 22, pigment, .6, 9);
    bloom(c, 14, 34, 8, 14, C.ink, lit ? .14 : .3, 13);
    grain(c, body, .5);
    c.restore();
    line(c, body, C.ink, 1.1);
    line(c, "M3 5Q8 3 13 5M3 8.5Q8 6.5 13 8.5M3 12Q8 10 13 12M3 15.5Q8 13.5 13 15.5M3 19Q8 17 13 19", wash(C.ink, lit ? .55 : .7), .9);
    fill(c, "M5 28Q10 25 11.5 31Q11 37 7 36.5Q3.5 34 5 28", mix(C.ink, pigment, .35));
  });
}

const flesh = mix(mix(C.dead, C.proton, .2), C.paper, .5);
const skinCell = () => plate(14, 22, c => {
  const body = new Path2D("M1 1.5Q7 -.5 13 1.5V17Q12 21 7 21Q2 21 1 17Z");
  fill(c, body, mix(flesh, C.paper, .35));
  c.save();
  c.clip(body);
  bloom(c, 9, 15, 7, 8, flesh, .8, 5);
  c.restore();
  line(c, body, mix(C.ink, flesh, .3), 1);
  dot(c, 7, 13, 2.3, mix(C.ink, flesh, .45));
});

const TILE = 640;
const tissue = () => plate(TILE, TILE, c => {
  const all = new Path2D();
  all.rect(0, 0, TILE, TILE);
  fill(c, all, flesh);
  const random = brushRandom(87);
  for (let i = 0; i < 26; i++) bloom(c, TILE * random(), TILE * random(), 40 + 90 * random(), 60 + 130 * random(),
    [C.proton, C.dead, C.paper, C.machine][i % 4], [.05, .12, .2, .06][i % 4], 21 + i);
  // Loose fibres run along the skin.
  for (let i = 0; i < 150; i++) {
    const x = 30 + TILE * random(), y = TILE * random(), l = 20 + 50 * random();
    line(c, `M${x} ${y}q${5 * random() - 2} ${l / 2} ${8 * random() - 4} ${l}`, wash(i % 3 ? C.ink : C.paper, .05 + .1 * random()), .7 + random());
  }
  grain(c, all, .33);
});

const CELLS = 33;

/** The animal around the eye, cut through the middle. `bright` is how lit the receptor at `y` from the axis is, and `front` those that face away from the opening. */
export function body(c: Pen, e: Eye, bright: (y: number, front: boolean) => number) {
  const { r, x, open, rim, reach } = form(e), skin = surface(e);
  const at = (a: number, out = 0): [number, number] => [x + (r + out) * Math.cos(a), AXIS + (r + out) * Math.sin(a)];
  const trace = (p: Path2D, from: number, to: number, out: (a: number) => number) => {
    for (let i = 0; i <= 70; i++) {
      const a = lerp(from, to, i / 70);
      p.lineTo(...at(a, out(a)));
    }
  };
  const lip = 9 + (rim - skin(open)) * .7;
  const edge = new Path2D();
  const outside = (side: number, inward: boolean) => {
    for (let i = 0; i <= 40; i++) {
      const v = open + lip + 1900 * ((inward ? 40 - i : i) / 40) ** 2;
      edge.lineTo(skin(v), AXIS + side * v);
    }
  };
  outside(-1, true);
  edge.quadraticCurveTo(skin(open), AXIS - open, ...at(-e.bend));
  trace(edge, -e.bend, e.bend, () => 0);
  edge.quadraticCurveTo(skin(open), AXIS + open, skin(open + lip), AXIS + open + lip);
  outside(1, false);
  const solid = new Path2D(edge);
  solid.lineTo(3000, 2200);
  solid.lineTo(3000, -2200);
  solid.closePath();
  fill(c, solid, flesh);
  c.save();
  c.clip(solid);
  // Turned over on either side, so that the sheet has no seams.
  for (const [side, flip] of [[0, 1], [-1, -1], [1, -1]]) {
    c.save();
    c.translate(340, AXIS + side * 960);
    c.scale(1, flip);
    c.drawImage(cached("eye-tissue", tissue), 0, -480, 960, 960);
    c.restore();
  }

  // Its own dark backing keeps light from coming in from behind.
  const closed = clamp((e.bend - 1.6) / .8);
  /** Receptors shorten towards the front of a closed eye. */
  const tall = (a: number) => 1 - .78 * closed * smooth((Math.abs(a) - .95) / (reach - .95));
  const depth = (a: number) => 41 * tall(Math.min(Math.abs(a), reach)) + 5 - closed * 6 * smooth((Math.abs(a) - reach) / .3);
  const from = -.985 * e.bend, backing = new Path2D();
  trace(backing, from, -from, depth);
  line(c, backing, mix(C.ink, C.machine, .3), 12);
  line(c, backing, wash(C.machine, .5), 4);
  c.restore();

  const wide = e.len / e.bend * reach * 2 / CELLS;
  for (let v = open + lip + 5, i = 0; i < 52; i++, v += 12.4) for (const side of [-1, 1]) {
    const slope = (skin(v + 1) - skin(v)) * side;
    c.save();
    c.translate(skin(v), AXIS + side * v);
    c.rotate(Math.atan2(-slope, 1) - Math.PI / 2);
    c.drawImage(cached("eye-skin", skinCell), -6.4, 0, 12.8, 20);
    c.restore();
  }
  for (let i = 0; i < CELLS; i++) {
    const a = reach * (2 * (i + .5) / CELLS - 1), lit = clamp(bright(r * Math.sin(a), Math.abs(a) > Math.PI / 2));
    c.save();
    c.translate(...at(a));
    c.rotate(a - Math.PI / 2);
    c.drawImage(cached("eye-cell-dark", () => cell(false)), -wide * .53, 0, wide * 1.06, 41 * tall(a));
    c.globalAlpha *= lit;
    c.drawImage(cached("eye-cell-lit", () => cell(true)), -wide * .53, 0, wide * 1.06, 41 * tall(a));
    c.restore();
  }
  line(c, edge, C.ink, 2.3);
}

/** A clear lens held in the opening. It bulges as it gathers power. */
export function lens(c: Pen, e: Eye) {
  if (e.glass <= .01) return;
  const { open, rim } = form(e), half = (open + 3) * e.glass, bulge = half * (.24 + .5 * e.power);
  const glass = new Path2D(`M${rim - 3} ${AXIS - half}C${rim - 3 - bulge * 1.25} ${AXIS - half * .5} ${rim - 3 - bulge * 1.25} ${AXIS + half * .5} ${rim - 3} ${AXIS + half}C${rim - 3 + bulge * 1.25} ${AXIS + half * .5} ${rim - 3 + bulge * 1.25} ${AXIS - half * .5} ${rim - 3} ${AXIS - half}Z`);
  fill(c, glass, wash(mix(C.water, C.membrane, .35), .6));
  c.save();
  c.clip(glass);
  const cuts = new Path2D();
  for (const k of [.35, .62, .85]) cuts.addPath(new Path2D(`M${rim - 3} ${AXIS - half}Q${rim - 3 + bulge * 1.6 * k} ${AXIS} ${rim - 3} ${AXIS + half}`));
  hatch(c, glass, cuts, wash(C.membrane, .8));
  c.restore();
  line(c, glass, C.membrane, 2.6);
}

// ---------- fish and sea ----------

/** The nerve that carries what the eye catches, with signals running along it. */
export function nerve(c: Pen, x: number, y: number, dx: number, dy: number, tx: number, ty: number, t: number, busy: number) {
  const reach = Math.hypot(tx - x, ty - y) * .42, bx = x + dx * reach, by = y + dy * reach, ex = tx - reach, ey = ty;
  const path = `M${x} ${y}C${bx} ${by} ${ex} ${ey} ${tx} ${ty}`;
  line(c, path, C.ink, 13);
  line(c, path, mix(C.membrane, C.paper, .55), 10);
  line(c, path, wash(C.membrane, .8), 1.4);
  for (let i = 0; i < 4; i++) {
    const k = (t * .7 + i / 4) % 1, u = 1 - k;
    dot(c, u * u * u * x + 3 * u * u * k * bx + 3 * u * k * k * ex + k * k * k * tx, u * u * u * y + 3 * u * u * k * by + 3 * u * k * k * ey + k * k * k * ty,
      3.6, mix(mix(C.membrane, C.ink, .3), C.energy, clamp(busy)));
  }
}

/** Print a plate bent along its length: `sway` is how far each place moves up or down. (ox, oy) lands on the origin. */
function slices(c: Pen, art: HTMLCanvasElement, w: number, h: number, ox: number, oy: number, sway: (u: number) => number) {
  const k = art.width / w, step = w / 64;
  for (let i = 0; i < 64; i++) {
    const u = i * step, wide = Math.min(step + .8, w - u), y = sway(u);
    c.save();
    c.transform(1, (sway(u + step) - y) / step, 0, 1, u - ox, y - oy);
    c.drawImage(art, u * k, 0, wide * k, art.height, 0, 0, wide, h);
    c.restore();
  }
}

const FISH_W = 190, FISH_H = 96;
/** Seen from the side, its nose to the right. (95, 44) is the middle of the back's shine. */
const fishPlate = (against: boolean) => plate(FISH_W, FISH_H, c => {
  const dark = mix(sea, C.ink, .66);
  const fins = new Path2D("M42 47C28 42 16 26 3 12C10 32 13 42 12 48C13 56 9 68 2 86C18 74 30 58 42 52ZM74 30C82 14 104 4 126 6C122 14 124 22 132 30ZM84 66C80 78 72 86 62 90C82 90 98 80 104 68ZM54 57C52 64 48 69 42 72C54 72 62 66 66 60Z");
  fill(c, fins, dark);
  const rays = new Path2D();
  for (let i = -6; i <= 6; i++) rays.addPath(new Path2D(`M36 49Q20 ${49 + i * 2.4} 2 ${49 + i * 6.4}`));
  for (let i = 0; i < 10; i++) rays.addPath(new Path2D(`M${80 + i * 5.4} 32L${88 + i * 5} 2M${84 + i * 3} 64L${64 + i * 4.4} 92`));
  hatch(c, fins, rays, wash(C.water, .5));
  line(c, fins, C.ink, 1.1);
  const flank = new Path2D("M36 48C52 42 66 26 100 24C134 22 160 34 183 49C180 53 176 54 172 54C160 68 130 74 104 72C70 70 54 57 36 53Z");
  fill(c, flank, mix(sea, C.ink, .5));
  c.save();
  c.clip(flank);
  bloom(c, 100, 30, 80, 13, C.ink, .55, 17);
  bloom(c, 104, 52, 66, 12, sea, .75, 27);
  bloom(c, 122, 70, 56, 9, C.water, .75, 37);
  const scales = new Path2D();
  for (let i = 0; i < 17; i++) for (let j = 0; j < 7; j++) scales.addPath(new Path2D(`M${52 + i * 5.6 + j % 2 * 2.8} ${33 + j * 5}q3.4 2.6 0 5.2`));
  line(c, scales, wash(C.water, .3), .7);
  line(c, "M40 50Q92 44 148 49", wash(C.water, .55), 1.1);
  grain(c, flank, .6);
  c.restore();
  line(c, flank, C.ink, 1.3);
  line(c, "M150 34Q142 48 151 65", wash(C.water, .7), 1.2);
  fill(c, "M140 54C130 54 120 60 114 70C126 70 136 64 142 58Z", dark);
  line(c, "M140 54C130 54 120 60 114 70M139 56L122 68M141 57L128 68", wash(C.water, .7), .9);
  dot(c, 164, 44, 5, C.paper);
  dot(c, 164.6, 44, 3.4, C.ink);
  dot(c, 165.6, 43, 1.1, C.card);
  line(c, "M182 50Q176 51 171 49.5", C.ink, 1.1);
  if (!against) return;
  c.globalCompositeOperation = "source-atop";
  c.fillStyle = wash(C.ink, .68);
  c.fillRect(0, 0, FISH_W, FISH_H);
});

/** A swimming fish. A wave runs down its body and grows towards the tail. `way` is 1 for nose right, -1 for nose left. `against` the light, as the eye meets it, it is darker. */
export function fish(c: Pen, x: number, y: number, size: number, way: number, t: number, against = false) {
  const art = cached(`eye-fish-${against}`, () => fishPlate(against));
  c.save();
  c.translate(x, y);
  c.scale(size * way, size);
  const sway = (u: number) => { const back = 1 - u / FISH_W; return 8 * back * back * Math.sin(5.2 * t - 4.2 * back); };
  slices(c, art, FISH_W, FISH_H, 95, 46, sway);
  c.restore();
}

const WORM_W = 640, WORM_H = 170;
/** Where the eyespot sits on the animal, and how many units of the cut-away one unit of the animal is. */
export const SPOT: [number, number] = [132, 46];
export const CLOSER = 14;
const wormPlate = () => plate(WORM_W, WORM_H, c => {
  let frill = "M14 82C26 58 70 46 118 46L190 46C270 46 330 38 410 48C500 58 570 76 632 92";
  for (let i = 0; i < 15; i++) {
    const x = 632 - i * 38, y = 92 + 40 * Math.sin(Math.min(1, i / 6) * Math.PI / 2);
    frill += `Q${x - 12} ${y + 21} ${x - 38} ${92 + 40 * Math.sin(Math.min(1, (i + 1) / 6) * Math.PI / 2) - (i === 14 ? 14 : 0)}`;
  }
  const shape = new Path2D(`${frill}C38 108 8 102 14 82Z`);
  fill(c, shape, flesh);
  c.save();
  c.clip(shape);
  bloom(c, 330, 64, 330, 30, mix(C.proton, C.ink, .35), .38, 14);
  bloom(c, 80, 78, 80, 34, C.dead, .36, 24);
  bloom(c, 380, 146, 300, 20, C.paper, .85, 34);
  bloom(c, 120, 118, 120, 14, C.paper, .7, 44);
  const random = brushRandom(63);
  // A branching gut shows through the skin.
  line(c, "M120 88C240 80 420 82 590 94", wash(mix(C.proton, C.ink, .5), .32), 9);
  for (let i = 0; i < 26; i++) {
    const u = 150 + i * 16.5, s = i % 2 ? 1 : -1;
    line(c, `M${u} ${84 + i * .25}q8 ${s * 9} 13 ${s * (15 + 7 * random())}`, wash(mix(C.proton, C.ink, .5), .26), 4.5);
  }
  for (let i = 0; i < 260; i++) {
    const u = 30 + 580 * random();
    dot(c, u, 50 + 62 * random() ** 1.6, .6 + 1.5 * random(), wash(C.ink, .16 + .3 * random()));
  }
  for (let i = 0; i < 88; i++) line(c, `M${60 + i * 6.3} 136q-3 -7 -1 -15`, wash(C.ink, .22), .8);
  grain(c, shape, .75);
  c.restore();
  line(c, shape, C.ink, 1.7);
  eyespot(c, ...SPOT);
});

/** A small flat animal gliding on its fringe, drawn so that its eyespot is at the origin. From afar the spot is painted `large` times its size, to be seen at all. */
export function worm(c: Pen, t: number, large = 1) {
  slices(c, cached("eye-worm", wormPlate), WORM_W, WORM_H, ...SPOT, u => 17 * clamp((u - 190) / 450) * Math.sin(2.6 * t - u * .017));
  if (large <= 1) return;
  c.save();
  c.scale(large, large);
  eyespot(c, 0, 0);
  c.restore();
}

function eyespot(c: Pen, x: number, y: number) {
  fill(c, `M${x - 14} ${y}H${x + 14}Q${x + 12} ${y + 6} ${x + 8} ${y + 6.2}H${x - 8}Q${x - 12} ${y + 6} ${x - 14} ${y}Z`, C.ink);
  fill(c, `M${x - 12.5} ${y + .6}H${x + 12.5}Q${x + 11} ${y + 3.8} ${x + 8} ${y + 4}H${x - 8}Q${x - 11} ${y + 3.8} ${x - 12.5} ${y + .6}Z`, C.membrane);
}

/** The rock that the closing stair is cut from. */
export const rock = () => plate(860, 300, c => {
  const all = new Path2D();
  all.rect(0, 0, 860, 300);
  fill(c, all, mix(C.paper, C.ok, .36));
  const random = brushRandom(31);
  for (let i = 0; i < 12; i++) bloom(c, 860 * random(), 300 * random(), 90 + 120 * random(), 40 + 60 * random(), [C.ok, C.membrane, C.paper][i % 3], [.16, .1, .1][i % 3], 12 + i);
  grain(c, all, .3);
});

/** Shallow sea: light above, weed and stones far off. */
export const reef = () => plate(960, 540, c => {
  const all = new Path2D();
  all.rect(0, 0, 960, 540);
  fill(c, all, mix(C.water, sea, .13));
  bloom(c, 330, 20, 560, 150, C.card, .8, 57);
  bloom(c, 120, 580, 420, 130, sea, .3, 48);
  bloom(c, 820, 540, 420, 170, C.membrane, .2, 15);
  bloom(c, 40, 260, 170, 210, C.membrane, .12, 19);
  const random = brushRandom(702);
  for (let i = 0; i < 10; i++) {
    const x = 60 + 980 * random(), w = 16 + 50 * random();
    fill(c, `M${x} 0L${x - 190} 540h${w * 1.8}L${x + w} 0Z`, wash(C.card, .13));
  }
  const weed = (x: number, h: number, ink: string) => {
    for (let i = 0; i < 6; i++) {
      const u = x + (i - 2.5) * 13, l = h * (.6 + .5 * random()), s = 14 * random() + 6;
      fill(c, `M${u - 4} 545C${u - s} ${545 - l * .35} ${u + s} ${545 - l * .6} ${u + 2} ${545 - l}C${u + s + 9} ${545 - l * .6} ${u - s + 8} ${545 - l * .35} ${u + 5} 545Z`, ink);
    }
  };
  for (const [x, h] of [[40, 210], [300, 120], [560, 150], [880, 230]]) weed(x, h, wash(sea, .28));
  fill(c, "M0 540V486Q70 462 150 480T320 488T520 470T760 490T960 468V540Z", mix(mix(C.water, sea, .35), C.dead, .3));
  for (let i = 0; i < 40; i++) {
    const x = 960 * random(), r = 3 + 11 * random();
    fill(c, `M${x - r} 520Q${x - r * .8} ${520 - r * 1.2} ${x} ${520 - r}Q${x + r} ${520 - r * .8} ${x + r * 1.1} 520Z`, wash(mix(sea, C.ink, .4), .2));
  }
  for (const [x, h] of [[100, 120], [700, 90]]) weed(x, h, wash(mix(sea, C.ink, .3), .36));
  grain(c, all, .3);
});
