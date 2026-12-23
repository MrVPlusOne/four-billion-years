// The ways of a proton through the turbine seen from above, the turn from the side view
// to that one, and the walking motor's feet for the last scene. The view from above
// itself is in rotor-depth.ts.
import { bead, flesh, sheet, slate, tooth } from "../membrane-art";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { membrane, synthase } from "../membrane";
import { C, H, W, cached, clamp, faded, lerp, mix, wash } from "../kit";
import { ENTRY, HUB, PITCH, TURN, cover, oilBed, slotX, slotY, wheel, type Point } from "./rotor-depth";

export { ENTRY, HUB, TURN, type Point };

/** The size of the side view whose ring is as wide as the one from above. */
export const SIDE = HUB.size * .92 / .306;
export const THICK = SIDE * .25;

/** A way through the fixed part, as evenly spaced points from the pool to the slot. */
function way(d: string): Point[] {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", d);
  const n = 60, length = path.getTotalLength();
  return Array.from({ length: n + 1 }, (_, i) => {
    const p = path.getPointAtLength(length * i / n);
    return [p.x, p.y];
  });
}
/** Down from the outside to the ring, and from the ring to the well that leads to the inside. */
const IN = `M214 40C232 130 256 169 306 170C344 171 350 ${HUB.y - slotY} 392 ${HUB.y - slotY}H${slotX}`;
const OUT = `M320 374Q324 338 372 ${HUB.y + slotY}H${slotX}`;
export const ways = { in: way(IN), out: way(OUT).reverse() };
export function along(points: Point[], k: number): Point {
  const s = clamp(k) * (points.length - 1), i = Math.min(points.length - 2, Math.floor(s));
  return [lerp(points[i][0], points[i + 1][0], s - i), lerp(points[i][1], points[i + 1][1], s - i)];
}

// ---------- water, oil and lipids ----------

const inks = () => ({ out: mix(C.water, C.membrane, .07), in: mix(C.water, C.membrane, .27) });

/** One of the two waters, filling a whole frame. */
export const pool = (side: "out" | "in") => cached(`pool-${side}`, () => plate(W, H, c => {
  const all = new Path2D(), rand = brushRandom(side === "out" ? 31 : 57);
  all.rect(0, 0, W, H);
  fill(c, all, inks()[side]);
  for (let i = 0; i < 9; i++) bloom(c, W * rand(), H * rand(), 150 + 170 * rand(), 70 + 100 * rand(), i % 3 ? C.membrane : C.paper, i % 3 ? .06 : .25, 11 + i);
  grain(c, all, .2);
}));

const HEAD = .088 * THICK, STEP = .185 * THICK, DEEP = STEP * .88;
/** The membrane's outer heads in rows across it, seen `rise` (in radians) from above its edge. It reaches `near` towards us. */
export function heads(c: Pen, t: number, rise: number, near: number) {
  const up = (THICK / 2 - HEAD) * Math.cos(rise), slope = Math.sin(rise);
  for (let row = -17; row * DEEP <= near + DEEP; row++) {
    const z = row * DEEP, y = HUB.y - up + z * slope;
    if (y < -HEAD || y > H + HEAD) continue;
    faded(c, Math.min(clamp((near - z) / DEEP + 1), clamp((row + 18) / 4)), () => {
      for (let i = -12; i < 7; i++) {
        const luck = Math.abs(i * 7 + row * 5) % 3, beat = 1.2 * t + i * 2.4 + row;
        bead(c, HUB.x + (i + (row & 1) / 2) * STEP + 2 * Math.sin(beat), y + 2 * slope * Math.sin(.8 * beat), HEAD, mix(C.membrane, [C.paper, C.ink, C.paper][luck], [.16, .05, .08][luck]));
      }
    });
  }
}

let layer: HTMLCanvasElement | undefined;
/** From the side (`tilt` 0) up and over until we look straight down (1). What sits in the membrane has a body, so its wall sinks under the sheet as its top comes round. */
export function overTheTop(c: Pen, t: number, tilt: number, turn: number, load: number[]) {
  const rise = tilt * Math.PI / 2, cos = Math.cos(rise), sin = Math.sin(rise), near = 520 * tilt ** 1.2;
  c.drawImage(pool("out"), 0, 0, W, H);
  c.save();
  c.beginPath();
  c.rect(0, HUB.y, W, H);
  c.clip();
  c.drawImage(pool("in"), 0, 0, W, H);
  c.translate(0, HUB.y);
  c.scale(1, Math.max(.02, cos));
  synthase(c, HUB.x, 0, SIDE, { turn, load });
  c.restore();

  const far = HUB.y - THICK / 2 * cos - 16 * DEEP * sin, edge = HUB.y - THICK / 2 * cos + near * sin;
  c.save();
  c.beginPath();
  c.rect(0, far, W, edge - far);
  c.clip();
  faded(c, clamp(tilt * 5), () => oilBed(c));
  c.restore();
  if (edge < H && cos > .02) {
    c.save();
    c.translate(HUB.x, HUB.y + near * sin);
    c.scale(1, cos);
    membrane(c, { x0: -900, x1: 600, thick: THICK, t });
    c.restore();
  }
  heads(c, t, rise, near);

  // The wall of ring and fixed part, column by column: each stands as far forward as the body is deep there.
  layer ??= document.createElement("canvas");
  layer.width = c.canvas.width;
  layer.height = c.canvas.height;
  const side = layer.getContext("2d")!, k = c.getTransform().a;
  side.setTransform(c.getTransform());
  side.lineCap = side.lineJoin = "round";
  synthase(side, HUB.x, HUB.y, SIDE, { turn, load });
  const R = .46 * HUB.size, TOP = 236, SURFACE = THICK / 2 - 8, wide = 2, turning = clamp(tilt * 9);
  if (cos > .03) for (let x = 146; x < HUB.x + R + 6; x += wide) {
    const off = x + wide / 2 - HUB.x, inRing = off > -R;
    const front = inRing ? Math.sqrt(Math.max(0, R * R - off * off)) : 168 * Math.sqrt(Math.max(0, 1 - ((x - 296) / 150) ** 2));
    // The side view looks a little down into the ring already. That opening closes as the ring's real top comes round.
    const dip = inRing ? 76 - 32 * (1 - front / R) : 0, from = TOP - dip * turning, lift = inRing ? Math.max(0, 199 - TOP + dip) * turning : 0;
    // Once the sheet reaches further forward than the wall, only what stands out of it is left to see.
    const tall = from + (front > near ? inRing ? 262 : 228 : lift - SURFACE);
    if (tall > 0) c.drawImage(layer, x * k, (HUB.y - from) * k, wide * k, tall * k, x, HUB.y - (from + lift) * cos + front * sin, wide + .4, tall * cos);
  }
  const top = (up: number, paint: () => void) => {
    c.save();
    c.translate(HUB.x, HUB.y - up * cos);
    c.scale(1, Math.max(.001, sin));
    c.translate(-HUB.x, -HUB.y);
    paint();
    c.restore();
  };
  faded(c, clamp(tilt * 9), () => {
    top(182, () => cover(c));
    top(199, () => wheel(c, { turn, load, charge: load, t }));
  });
}

/** A way round the ring's edge that has been travelled: an arc with a head, in pitches from the right. */
export function arc(c: Pen, x: number, y: number, r: number, from: number, to: number, ink: string, width: number, headed = true) {
  const a = from * PITCH, b = to * PITCH, s = Math.sign(b - a);
  if (Math.abs(b - a) * r < 4) return;
  const head = width * 2.3, tip: Point = [x + r * Math.cos(b), y + r * Math.sin(b)];
  const body = new Path2D(), stop = headed ? a + s * Math.max(0, Math.abs(b - a) - head * .8 / r) : b;
  body.arc(x, y, r, a, stop, s < 0);
  const point = new Path2D(), dx = -Math.sin(b) * s, dy = Math.cos(b) * s;
  for (const [l, w] of [[0, 0], [-head * 1.5, head * .85], [-head * 1.5, -head * .85]]) point.lineTo(tip[0] + dx * l - dy * w, tip[1] + dy * l + dx * w);
  point.closePath();
  c.save();
  c.lineCap = c.lineJoin = "round";
  line(c, body, wash(C.paper, .85), width + 5);
  if (headed) line(c, point, wash(C.paper, .85), 5);
  line(c, body, ink, width);
  if (headed) fill(c, point, ink);
  c.restore();
}

/** Water, as this film draws it: blue, with two white hydrogens. */
export function water(c: Pen, x: number, y: number, r: number, turn: number) {
  const tile = cached("water", () => plate(64, 64, c => {
    const edge = mix(C.membrane, C.ink, .5);
    for (const s of [-1, 1]) {
      dot(c, 32 + s * 15, 21, 10.5, edge);
      dot(c, 32 + s * 15, 21, 8.5, C.paper);
    }
    const body = new Path2D();
    body.arc(32, 35, 17, 0, 7);
    fill(c, body, mix(C.membrane, C.paper, .5));
    c.save();
    c.clip(body);
    bloom(c, 35, 45, 17, 10, C.membrane, .45, 8);
    c.restore();
    grain(c, body, .4);
    line(c, body, edge, 2);
  }));
  const a = Math.cos(turn) * r / 32, b = Math.sin(turn) * r / 32;
  c.save();
  c.transform(a, b, -b, a, x, y);
  c.drawImage(tile, -32, -33, 64, 64);
  c.restore();
}

/** Some other protein, in one of three shapes, about 90 across. */
export function stranger(c: Pen, kind: number) {
  const outline = ["M-34-8C-30-34 4-40 20-24C42-14 40 16 20 26C-2 38-38 22-34-8Z", "M-40 0C-42-20-14-26-2-14C10-30 40-22 38 0C40 22 12 28 0 14C-14 26-38 20-40 0Z", "M-22-30C2-44 32-24 28 0C34 26 6 40-14 30C-38 22-40-14-22-30Z"][kind];
  sheet(c, `stranger-${kind}`, [-56, -56, 56, 56], (p, pen) => flesh(p, pen, new Path2D(outline), [-44, -44, 44, 44], { grit: 8, seed: 61 + kind, ink: mix(slate, C.membrane, .45), pale: .5 }));
}

// ---------- the walking motor, as in its own shot ----------

/** Between two places a foot can stand, and how high its middle is over the track. */
export const STRIDE = 107, ANKLE = 62;
const batch = (which: number) => mix(mix(C.machine, C.membrane, .42), which ? C.paper : C.ink, which ? .36 : .16);
const FOOT = new Path2D("M13 60C7 41 17 25 33 21C41 6 62 3 75 14C93 11 105 25 106 42C119 52 117 75 102 83C90 92 73 90 62 86C48 95 26 92 18 81C12 75 11 67 13 60Z");
/** The pocket that ATP fits, from the middle of a foot. */
export const POCKET: Point = [19.5, -21.8];

function footPlate(which: number, open: boolean) {
  return cached(`foot${which}${open}`, () => plate(240, 200, c => {
    c.scale(2, 2);
    const ink = batch(which), edge = mix(ink, C.ink, .68);
    line(c, FOOT, edge, 4);
    fill(c, FOOT, mix(ink, C.paper, .22));
    c.save();
    c.clip(FOOT);
    bloom(c, 40, 70, 46, 24, ink, .8, 12);
    bloom(c, 92, 74, 30, 20, mix(ink, C.ink, .45), .42, 15);
    bloom(c, 26, 78, 24, 16, mix(ink, C.ink, .5), .4, 19);
    bloom(c, 52, 24, 26, 13, C.paper, .42, 22);
    for (const [x, y, a, n] of [[26, 44, -.5, 6], [46, 66, .12, 7], [90, 62, .5, 5], [50, 26, -.1, 5]]) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      for (let i = 0; i < n; i++) line(c, `M${i * 5 - 12} -7Q${i * 5 - 5} 0 ${i * 5 - 12} 8`, wash(i % 2 ? edge : C.paper, i % 2 ? .8 : .55), 1.5);
      c.restore();
    }
    tooth(c, FOOT, .55, .7);
    hatch(c, FOOT, new Path2D(Array.from({ length: 12 }, (_, i) => `M${14 + i * 8} 96Q${20 + i * 8} 86 ${18 + i * 8} ${80 - i % 3 * 3}`).join("")), edge);
    c.restore();
    if (open) {
      const pocket = new Path2D();
      pocket.arc(77, 35, 17, 0, 7);
      fill(c, pocket, mix(ink, C.ink, .62));
      line(c, "M62 42A16.5 16.5 0 0 0 91 44", wash(C.paper, .55), 1.8);
      line(c, pocket, edge, 2);
    } else line(c, "M66 40Q77 28 89 34", edge, 3);
  }));
}

/** The motor's lower half. `x` is where the hind foot stood; `step` from 0 to 1 swings it past the other to the next place. */
export function walker(c: Pen, x: number, ground: number, step: number, t: number) {
  const lift = 58 * Math.sin(Math.PI * step), y = ground - ANKLE;
  const hind: Point = [x + 2 * STRIDE * step, y - lift], front: Point = [x + STRIDE, y];
  const neck: Point = [(hind[0] + front[0]) / 2 + 3 * Math.sin(2.1 * t), ground - 178 + 2 * Math.sin(3.3 * t)];
  const cord = (foot: Point, which: number, bend: number) => {
    const d = `M${foot[0] - 6} ${foot[1] - 44}Q${(foot[0] + neck[0]) / 2 + bend} ${(foot[1] + neck[1]) / 2 - 12} ${neck[0]} ${neck[1]}`;
    line(c, d, mix(batch(which), C.ink, .62), 34);
    line(c, d, mix(batch(which), C.paper, .06), 27);
  };
  const place = ([fx, fy]: Point, which: number, open: boolean, lean: number) => {
    c.save();
    c.translate(fx, fy);
    c.rotate(lean);
    c.drawImage(footPlate(which, open), -69, -72.5, 138, 145);
    c.restore();
  };
  c.save();
  c.lineCap = c.lineJoin = "round";
  cord(hind, 1, 12);
  place(hind, 1, step > .8, -.35 * Math.sin(Math.PI * step));
  cord(front, 0, -8);
  place(front, 0, true, 0);
  // Two strands wound round each other, up to a cargo that is out of sight.
  const turns = 7, top: Point = [neck[0] - 14 + 6 * Math.sin(.9 * t), ground - 560], n = 9;
  const at = (u: number, side: number) => `${lerp(neck[0], top[0], u) + side * Math.sin(u * turns * Math.PI) * 20} ${lerp(neck[1], top[1], u)}`;
  for (const near of [0, 1]) for (const side of [-1, 1]) for (let i = 0; i < turns; i++) {
    if (((i & 1) === Number(side > 0)) !== !!near) continue;
    const d = Array.from({ length: n + 1 }, (_, j) => (j ? "L" : "M") + at((i + j / n) / turns, side)).join("");
    const ink = mix(batch(side > 0 ? 1 : 0), near ? C.paper : C.ink, .14);
    c.lineCap = "butt";
    line(c, d, mix(ink, C.ink, .62), 40);
    c.lineCap = "round";
    line(c, d, ink, 32);
  }
  dot(c, neck[0], neck[1], 27, mix(batch(0), C.ink, .62));
  dot(c, neck[0], neck[1], 23.5, batch(0));
  c.restore();
}

/** The track: rows of protein beads round a tube, from `x0` to `x1`, its top at `y`. */
export function track(c: Pen, x0: number, x1: number, y: number) {
  const R = 142, r = 37;
  const bobble = (light: number, odd: number) => cached(`tubulin${light}${odd}`, () => plate(80, 80, c => {
    c.scale(2, 2);
    const ink = mix(mix(C.machine, odd ? C.membrane : C.paper, odd ? .2 : .42), light > 1 ? C.paper : C.ink, light > 1 ? .42 : light ? .02 : .24), edge = mix(ink, C.ink, .62);
    const body = new Path2D("M20 2C31 1 38 9 38 20C39 31 31 38 20 38C9 39 2 31 2 20C1 9 9 2 20 2Z");
    fill(c, body, ink);
    c.save();
    c.clip(body);
    bloom(c, 15, 27, 17, 12, mix(ink, C.ink, .5), .3, 8 + odd);
    bloom(c, 26, 12, 12, 8, C.paper, .4, 3 + light);
    c.restore();
    tooth(c, body, .5, .6);
    hatch(c, body, new Path2D("M4 22Q9 34 22 37M3 27Q8 36 17 38M6 17Q8 28 20 34"), edge);
    line(c, body, edge, 1.8);
  }));
  const rows = [0, 6, 1, 5, 2, 4, 3];
  for (const j of rows) {
    const a = j * TURN / 13, cy = y + r + R - R * Math.cos(a), light = j < 2 ? 2 : j < 4 ? 1 : 0;
    for (let i = Math.ceil((x0 - j * 12) / 53.5); i * 53.5 + j * 12 < x1; i++) {
      c.drawImage(bobble(light, i & 1), i * 53.5 + j * 12 - r, cy - r, 2 * r, 2 * r);
    }
  }
}
