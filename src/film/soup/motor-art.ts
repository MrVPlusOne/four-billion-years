// The inside of a nerve fibre, in perspective, and what works there: tracks built
// of protein beads, the motor with its two feet and its bag of cargo, and ATP.
// World units are nanometres. x runs along the fibre, y up, z towards the viewer.
import { atp } from "../membrane";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { proteinSurface } from "../../sims/protein-surface";
import { C, H, W, cached, clamp, lerp, mix, wash } from "../kit";

export type Spot = [x: number, y: number, z: number];

/** A camera looking at `at` from `far` nanometres away. `yaw` 0 looks along the fibre, a quarter turn looks straight across it. */
export interface Eye {
  at: Spot;
  far: number;
  yaw: number;
  pitch: number;
  /** Where on the frame `at` lands. */
  sx: number;
  sy: number;
}

const LENS = 520;
const NEAR = 9;

/** A point as the camera has it: right, up and away. */
function seen(e: Eye, x: number, y: number, z: number): Spot {
  const cy = Math.cos(e.yaw), sy = Math.sin(e.yaw), cp = Math.cos(e.pitch), sp = Math.sin(e.pitch);
  const dx = x - e.at[0], dy = y - e.at[1], dz = z - e.at[2];
  return [sy * dx + cy * dz, cy * sp * dx + cp * dy - sy * sp * dz, cy * cp * dx - sp * dy - sy * cp * dz + e.far];
}

export interface Shown { x: number; y: number; /** Frame units per nanometre here. */ k: number; away: number }
/** Where a point lands on the frame, or nothing if it is behind the camera. */
export function project(e: Eye, [x, y, z]: Spot): Shown | undefined {
  const [r, u, away] = seen(e, x, y, z);
  if (away < NEAR) return;
  const k = LENS / away;
  return { x: e.sx + r * k, y: e.sy - u * k, k, away };
}

export const cameraAt = (e: Eye): Spot => {
  const flat = Math.cos(e.pitch) * e.far;
  return [e.at[0] - Math.cos(e.yaw) * flat, e.at[1] + Math.sin(e.pitch) * e.far, e.at[2] + Math.sin(e.yaw) * flat];
};

/** How much of the watery distance lies over something, from 0 to 1. Whatever the camera looks at stays clear. */
export const haze = (e: Eye, away: number) => 1 - Math.exp(-Math.max(0, away - 1.3 * e.far) / (130 + 3.2 * e.far));

const far = () => mix("#cbdfe5", C.paper, .12);
const wall = () => mix("#8bb0bf", C.ink, .55);

// ---------- the fibre ----------

/** The fibre's own axis and radius. The motor's track runs along (0, 0). */
export const AXIS = { y: 105, z: -80, r: 330 };
/** Rings of protein hold the fibre's skin open, one every 190 nanometres or so. */
const RIB = 192;

function hoop(e: Eye, x: number) {
  const n = 56, cut: Spot[] = [];
  let last = seen(e, x, AXIS.y + AXIS.r, AXIS.z);
  for (let i = 1; i <= n; i++) {
    const a = 2 * Math.PI * i / n;
    const p = seen(e, x, AXIS.y + AXIS.r * Math.cos(a), AXIS.z + AXIS.r * Math.sin(a));
    if (p[2] > NEAR !== last[2] > NEAR) {
      const k = (NEAR - last[2]) / (p[2] - last[2]);
      cut.push([lerp(last[0], p[0], k), lerp(last[1], p[1], k), NEAR]);
    }
    if (p[2] > NEAR) cut.push(p);
    last = p;
  }
  if (cut.length < 3) return;
  const path = new Path2D();
  for (const [r, u, away] of cut) path.lineTo(e.sx + r * LENS / away, e.sy - u * LENS / away);
  path.closePath();
  return path;
}

/** The tunnel: one wash of colour from each rib to the next, paler with distance. */
export function fibre(c: Pen, e: Eye) {
  const [cx] = cameraAt(e), reach = 130 + 3.2 * e.far;
  const near = wall(), mist = far();
  const veil = (away: number) => 1 - Math.exp(-(away + .35 * e.far) / (reach * 1.15)), tint = (away: number) => mix(near, mist, veil(away));
  c.fillStyle = tint(0);
  c.fillRect(0, 0, W, H);
  for (const way of [-1, 1]) {
    const first = way > 0 ? Math.ceil(cx / RIB) : Math.floor(cx / RIB);
    for (let i = 0; i < 26; i++) {
      const at = first + way * i, x = at * RIB, away = Math.abs(x - cx);
      const path = hoop(e, x);
      if (!path) continue;
      const h = veil(away), ink = mix(near, mist, h), odd = (at * 7919 & 7) / 7;
      c.fillStyle = mix(ink, mist, .1 * odd);
      c.fill(path);
      const k = LENS / Math.max(60, away);
      const clear = 1 - .72 * h;
      c.strokeStyle = mix(ink, C.ink, .2 * clear);
      c.lineWidth = clamp(9 * k, .3, 18);
      c.stroke(path);
      c.strokeStyle = mix(ink, C.ink, .45 * clear);
      c.lineWidth = clamp(1.6 * k, .3, 2);
      c.stroke(path);
      // Fine cords lace one ring to the next, along the wall.
      c.beginPath();
      for (let j = 0; j < 44; j++) {
        const a = 2 * Math.PI * (j + (at & 1) / 2) / 44, y = AXIS.y + AXIS.r * Math.cos(a), z = AXIS.z + AXIS.r * Math.sin(a);
        const p = project(e, [x, y, z]), q = project(e, [x + way * RIB, y, z]);
        if (!p || !q) continue;
        c.moveTo(p.x, p.y);
        c.lineTo(q.x, q.y);
      }
      c.lineWidth = clamp(1.2 * k, .25, 1.4);
      c.strokeStyle = wash(mix(ink, C.ink, .35 * clear), .5);
      c.stroke();
    }
  }
  c.drawImage(cached("wet", () => plate(W, H, c => {
    const rand = brushRandom(77), all = new Path2D();
    all.rect(0, 0, W, H);
    for (let i = 0; i < 12; i++) bloom(c, W * rand(), H * rand(), 120 + 170 * rand(), 70 + 110 * rand(), i % 3 ? C.membrane : C.paper, i % 3 ? .035 : .07, 21 + i);
    grain(c, all, .2);
  })), 0, 0, W, H);
}

// ---------- plates seen through the haze ----------

const HAZES = 7;
/** A plate as it looks from afar, in one of a few strengths of haze. */
function hazy(name: string, h: number, paint: () => HTMLCanvasElement) {
  const level = Math.round(clamp(h) * HAZES);
  const clear = cached(name, paint);
  if (!level) return clear;
  return cached(`${name}~${level}`, () => {
    const tile = document.createElement("canvas");
    tile.width = clear.width;
    tile.height = clear.height;
    const c = tile.getContext("2d")!;
    c.drawImage(clear, 0, 0);
    c.globalCompositeOperation = "source-atop";
    c.globalAlpha = level / HAZES;
    c.fillStyle = far();
    c.fillRect(0, 0, tile.width, tile.height);
    return tile;
  });
}

// ---------- tracks ----------

export interface Track { y: number; z: number }
/** Thirteen rows of beads around a hollow tube 25 nanometres across. */
const ROWS = 13, BEAD = 2.8, TUBE = 10.6;
/** The axis lies this far under the feet. */
export const DEEP = TUBE + BEAD - .3;

const slate = (light: number, odd: number) => mix(mix(C.machine, odd ? C.membrane : C.paper, odd ? .2 : .42), light > 1 ? C.paper : C.ink, light > 1 ? .42 : light ? .02 : .24);

function tubulin(light: number, odd: number, size: number) {
  return plate(size, size, c => {
    c.scale(size / 40, size / 40);
    const ink = slate(light, odd), edge = mix(ink, C.ink, .62);
    const body = new Path2D("M20 2C31 1 38 9 38 20C39 31 31 38 20 38C9 39 2 31 2 20C1 9 9 2 20 2Z");
    fill(c, body, ink);
    c.save();
    c.clip(body);
    bloom(c, 15, 27, 17, 12, mix(ink, C.ink, .5), .3, 8 + odd);
    bloom(c, 26, 12, 12, 8, C.paper, .4, 3 + light);
    c.restore();
    grain(c, body, .5);
    if (size > 20) hatch(c, body, new Path2D("M4 22Q9 34 22 37M3 27Q8 36 17 38M6 17Q8 28 20 34"), edge);
    line(c, body, edge, 2.4);
  });
}

/** One track, from behind the camera to `end`. `smear` streaks the beads when the camera flies past them. */
export function track(c: Pen, e: Eye, at: Track, end = Infinity, smear = 0) {
  const [cx, cy, cz] = cameraAt(e), axis = at.y - DEEP;
  const place = (x: number) => project(e, [x, axis, at.z]);
  // The painted tube under the beads, also all there is of it far away.
  const reach = 4200, top: Shown[] = [];
  const stops = 70;
  for (let i = 0; i <= stops; i++) {
    const u = i / stops * 2 - 1, x = Math.min(end, cx + Math.sign(u) * Math.abs(u) ** 3 * (u < 0 ? 900 : reach));
    const p = place(x);
    if (p && Math.abs(p.x) < 9000 && Math.abs(p.y) < 9000) top.push(p);
    if (x === end) break;
  }
  if (top.length < 2) return;
  const R = TUBE + BEAD * .8;
  for (let i = 0; i < top.length - 1; i++) {
    const p = top[i], q = top[i + 1], len = Math.hypot(q.x - p.x, q.y - p.y) || 1;
    if (Math.max(p.x, q.x) < -200 || Math.min(p.x, q.x) > W + 200) continue;
    const nx = -(q.y - p.y) / len, ny = (q.x - p.x) / len, h = haze(e, (p.away + q.away) / 2);
    const over = .8 / len;
    const qx = q.x + (q.x - p.x) * over, qy = q.y + (q.y - p.y) * over;
    c.fillStyle = mix(slate(1, 0), far(), h);
    c.beginPath();
    c.moveTo(p.x + nx * R * p.k, p.y + ny * R * p.k);
    c.lineTo(qx + nx * R * q.k, qy + ny * R * q.k);
    c.lineTo(qx - nx * R * q.k, qy - ny * R * q.k);
    c.lineTo(p.x - nx * R * p.k, p.y - ny * R * p.k);
    c.fill();
    // Rows as streaks: ink at both edges, softer lines between.
    for (let j = -4; j <= 4; j++) {
      const off = Math.sin(j / 4 * Math.PI / 2) * R, rim = Math.abs(j) === 4;
      if (!rim && smear < .02 && p.k > .5) continue;
      c.strokeStyle = wash(mix(mix(slate(j < 0 ? 0 : 2, 0), C.ink, rim ? .55 : .1), far(), h), rim ? 1 : .75 * Math.max(smear, clamp(1.6 - p.k * 2)));
      c.lineWidth = clamp((rim ? .5 : 1.3) * p.k, .3, rim ? 2 : 14);
      c.beginPath();
      c.moveTo(p.x + nx * off * p.k, p.y + ny * off * p.k);
      c.lineTo(qx + nx * off * q.k, qy + ny * off * q.k);
      c.stroke();
    }
  }
  if (smear > .97) return;
  // The rows that face the camera, the far edges first.
  const facing = Array.from({ length: ROWS }, (_, j) => {
    const a = 2 * Math.PI * j / ROWS, ny = Math.cos(a), nz = Math.sin(a);
    const d = Math.hypot(cy - axis, cz - at.z);
    return { j, ny, nz, front: (ny * (cy - axis) + nz * (cz - at.z)) / d };
  }).filter(r => r.front > .04).sort((a, b) => a.front - b.front);
  const from = Math.floor((cx - 420) / 4), to = Math.ceil(Math.min(end, cx + 1500) / 4);
  c.save();
  c.globalAlpha *= 1 - smear;
  for (let i = to; i >= from; i--) {
    const mid = place(i * 4);
    if (!mid || mid.k * BEAD < .55 || mid.x < -40 * mid.k || mid.x > W + 40 * mid.k || mid.y < -40 * mid.k || mid.y > H + 40 * mid.k) continue;
    const h = haze(e, mid.away), small = mid.k * BEAD < 3.2;
    // Rows drop out of sight into the painted tube before they shimmer.
    const alpha = clamp((mid.k * BEAD - .55) / .7);
    if (alpha < 1) { c.save(); c.globalAlpha *= alpha; }
    for (const { j, ny, nz } of facing) {
      const p = project(e, [i * 4 + j * .92 - 6, axis + ny * TUBE, at.z + nz * TUBE]);
      if (!p || i * 4 + j * .92 - 6 > end) continue;
      const light = ny > .55 ? 2 : ny > -.1 ? 1 : 0, odd = i & 1, r = BEAD * p.k;
      const tile = hazy(`tubulin${light}${odd}${small ? "s" : ""}`, h, () => tubulin(light, odd, small ? 9 : 40));
      c.drawImage(tile, p.x - r, p.y - r, 2 * r, 2 * r);
    }
    if (alpha < 1) c.restore();
  }
  c.restore();
}

// ---------- the motor ----------

/** The two feet are twins, told apart by a lighter and a darker batch of slate. */
const batch = (which: number) => mix(mix(C.machine, C.membrane, .42), which ? C.paper : C.ink, which ? .36 : .16);
const FOOT = new Path2D("M13 60C7 41 17 25 33 21C41 6 62 3 75 14C93 11 105 25 106 42C119 52 117 75 102 83C90 92 73 90 62 86C48 95 26 92 18 81C12 75 11 67 13 60Z");
/** Nanometres in one unit of the foot's plate, along and up. */
const ALONG = .086, UP = .108;
/** The empty pocket that ATP fits, from the middle of the foot. */
export const POCKET: Spot = [1.45, 1.6, .6];

function foot(which: number) {
  return plate(120, 100, c => {
    const ink = batch(which), edge = mix(ink, C.ink, .68);
    line(c, FOOT, edge, 5);
    fill(c, FOOT, mix(ink, C.paper, .22));
    c.save();
    c.clip(FOOT);
    bloom(c, 40, 70, 46, 24, ink, .8, 12);
    bloom(c, 92, 74, 30, 20, mix(ink, C.ink, .45), .42, 15);
    bloom(c, 26, 78, 24, 16, mix(ink, C.ink, .5), .4, 19);
    bloom(c, 52, 24, 26, 13, C.paper, .42, 22);
    // Coils of the folded chain, turning with the surface.
    for (const [x, y, a, n] of [[26, 44, -.5, 6], [46, 66, .12, 7], [90, 62, .5, 5], [50, 26, -.1, 5]]) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      for (let i = 0; i < n; i++) line(c, `M${i * 5 - 12} -7Q${i * 5 - 5} 0 ${i * 5 - 12} 8`, wash(i % 2 ? edge : C.paper, i % 2 ? .8 : .55), 1.5);
      c.restore();
    }
    grain(c, FOOT, .55);
    hatch(c, FOOT, new Path2D(Array.from({ length: 12 }, (_, i) => `M${14 + i * 8} 96Q${20 + i * 8} 86 ${18 + i * 8} ${80 - i % 3 * 3}`).join("")), edge);
    c.restore();
    // The pocket: a hollow with an ink lip.
    c.beginPath();
    c.arc(77, 35, 16.5, 0, 7);
    c.fillStyle = mix(ink, C.ink, .62);
    c.fill();
    line(c, "M62 42A16.5 16.5 0 0 0 91 44", wash(C.paper, .55), 1.8);
    c.lineWidth = 2;
    c.strokeStyle = edge;
    c.stroke();
  });
}

/** The bag: a round membrane, studded with proteins, packed with parcels. */
const parcel = () => "#a8829a";
function bag() {
  return plate(280, 280, c => {
    c.translate(140, 140);
    const disc = new Path2D(), rand = brushRandom(97);
    disc.arc(0, 0, 124, 0, 7);
    const deep = mix(C.membrane, C.ink, .35), stud = mix(mix(C.machine, C.membrane, .25), C.paper, .42);
    // Proteins that stand out of the skin.
    const studs = new Path2D();
    for (const a of [.35, 1.22, 2.2, 3.05, 3.9, 4.75, 5.55]) {
      const x = Math.cos(a) * 126, y = Math.sin(a) * 126;
      const r = 9.5 + 3.5 * rand(), u = x + 9 * Math.cos(a + 1.1), v = y + 9 * Math.sin(a + 1.1);
      studs.moveTo(x + r, y);
      studs.arc(x, y, r, 0, 7);
      studs.moveTo(u + 7, v);
      studs.arc(u, v, 7, 0, 7);
    }
    line(c, studs, mix(stud, C.ink, .65), 3.4);
    fill(c, studs, stud);
    grain(c, studs, .6);
    fill(c, disc, mix(C.membrane, C.paper, .8));
    c.save();
    c.clip(disc);
    // Parcels inside, packed, each a slightly different batch.
    const spots: [number, number][] = [];
    for (let i = 0; i < 46; i++) {
      const r = 14.2 * Math.sqrt(i + .4), a = i * 2.39996;
      spots.push([r * Math.cos(a) + 4 * rand() - 2, r * Math.sin(a) + 4 * rand() - 2]);
    }
    spots.sort((a, b) => a[1] - b[1]);
    for (const [x, y] of spots) {
      const s = 10.5 + 3 * rand(), ink = mix(parcel(), rand() > .5 ? C.paper : C.ink, .28 * rand()), a = rand() * 6;
      const p = new Path2D();
      p.ellipse(x, y, s * 1.12, s * .92, a, 0, 7);
      line(c, p, mix(ink, C.ink, .6), 2.6);
      fill(c, p, mix(ink, C.paper, .4));
      c.save();
      c.clip(p);
      bloom(c, x - s * .3, y + s * .4, s, s * .7, ink, .8, 31 + Math.floor(rand() * 90));
      line(c, `M${x - s * .95} ${y + s * .1}q${s * .1} ${s * .5} ${s * .5} ${s * .75}M${x - s * .68} ${y + s * .05}q${s * .1} ${s * .4} ${s * .4} ${s * .6}`, wash(mix(ink, C.ink, .6), .5), .8);
      c.restore();
      grain(c, p, .5);
    }
    // The skin lies over them, thicker towards the edge.
    for (const [r, a] of [[124, .12], [112, .1], [98, .08]]) {
      const shell = new Path2D();
      shell.arc(0, 0, 130, 0, 7);
      shell.arc(0, 0, r - 16, 0, 7, true);
      fill(c, shell, wash(C.membrane, a));
    }
    bloom(c, -44, 66, 92, 62, deep, .3, 44);
    bloom(c, 42, -56, 64, 48, C.paper, .5, 48);
    c.restore();
    grain(c, disc, .35);
    // Two layers of heads round the edge, with the tails between them.
    const tails = new Path2D();
    for (let i = 0; i < 132; i++) {
      const a = i * Math.PI / 66;
      tails.moveTo(Math.cos(a) * 111, Math.sin(a) * 111);
      tails.lineTo(Math.cos(a) * 122, Math.sin(a) * 122);
    }
    c.beginPath();
    c.arc(0, 0, 116.5, 0, 7);
    c.strokeStyle = mix(C.oil, C.paper, .62);
    c.lineWidth = 12;
    c.stroke();
    line(c, tails, wash(mix(C.oil, C.ink, .45), .7), .8);
    for (const r of [123, 110]) for (let i = 0; i < 132; i++) {
      const a = (i + (r > 120 ? .5 : 0)) * Math.PI / 66;
      dot(c, Math.cos(a) * r, Math.sin(a) * r, r > 120 ? 3.3 : 2.8, deep);
      dot(c, Math.cos(a) * r, Math.sin(a) * r, r > 120 ? 2.3 : 1.9, mix(C.membrane, C.paper, .35));
    }
    // A few proteins face us.
    for (const [x, y, s] of [[-62, -30, 15], [38, 44, 17], [54, -58, 12], [-12, -84, 12], [-40, 74, 12]]) {
      const p = new Path2D();
      p.arc(x, y, s, 0, 7);
      p.moveTo(x + s * 1.52, y + 6);
      p.arc(x + s * .8, y + 6, s * .72, 0, 7);
      line(c, p, mix(stud, C.ink, .65), 3.4);
      fill(c, p, stud);
      c.save();
      c.clip(p);
      bloom(c, x - 3, y + s * .5, s * 1.2, s * .7, C.machine, .5, 60 + s);
      c.restore();
      grain(c, p, .6);
    }
  });
}

export const BAG = 42, NECK = 13;
const STALK = 27;

/** Where every part of the motor is. */
export interface Pose {
  /** Middle of each foot, and how far its heel is lifted, in radians. */
  feet: [Spot, Spot];
  heel: [number, number];
  /** Which foot is in front, and what its pocket holds: nothing, ATP, or what is left of one. */
  hold: [Fuel | undefined, Fuel | undefined];
  neck: Spot;
  bag: Spot;
  tilt: number;
}
export type Fuel = "atp" | "spent";

function footprint(c: Pen, e: Eye, at: Spot, heel: number, which: number, h: number, fuel?: Fuel) {
  const p = project(e, at), fore = project(e, [at[0] + 2, at[1], at[2]]);
  if (!p || !fore) return;
  // The foot lies along the track as the camera sees it, never thinner than a fold of protein can look.
  const dx = (fore.x - p.x) / 2, dy = (fore.y - p.y) / 2, len = Math.max(.82 * p.k, Math.hypot(dx, dy));
  const u = ALONG * len, v = UP * p.k;
  c.save();
  c.translate(p.x, p.y);
  c.rotate(Math.atan2(dy, dx) + heel);
  c.drawImage(hazy(`foot${which}`, h, () => foot(which)), -60 * u, -50 * v, 120 * u, 100 * v);
  if (fuel) token(c, POCKET[0] * len, -POCKET[1] * p.k, 1.6 * p.k, fuel, -.35);
  c.restore();
}

function cord(c: Pen, from: Shown, to: Shown, bend: number, width: number, ink: string) {
  const mx = (from.x + to.x) / 2 + bend, my = (from.y + to.y) / 2;
  const p = new Path2D();
  p.moveTo(from.x, from.y);
  p.quadraticCurveTo(mx, my, to.x, to.y);
  line(c, p, mix(ink, C.ink, .62), width + Math.max(1.2, width * .36));
  line(c, p, ink, width);
}

/** Two strands wound round each other, from the neck to the bag. */
function coil(c: Pen, from: Shown, to: Shown, bend: number, h: number) {
  const turns = 7, k = (from.k + to.k) / 2;
  const at = (u: number, side: number): [number, number] => {
    const x = lerp(from.x, to.x, u) + bend * Math.sin(Math.PI * u), y = lerp(from.y, to.y, u);
    return [x + side * Math.sin(u * turns * Math.PI) * 1.45 * k, y];
  };
  const strand = (side: number, a: number, b: number) => {
    const path = new Path2D(), shine = new Path2D(), n = Math.ceil((b - a) * 10);
    for (let j = 0; j <= n; j++) {
      const [x, y] = at((a + (b - a) * j / n) / turns, side);
      path.lineTo(x, y);
      shine.lineTo(x + .5 * k, y - .3 * k);
    }
    const ink = mix(batch(side > 0 ? 1 : 0), far(), h);
    c.lineCap = "butt";
    line(c, path, mix(ink, C.ink, .62 * (1 - h)), 2.9 * k);
    line(c, path, ink, 2.15 * k);
    if (k > 4) line(c, shine, wash(C.paper, .28), .5 * k);
    c.lineCap = "round";
  };
  // They cross at every whole turn, each on top in its turn.
  strand(1, 0, turns);
  strand(-1, 0, turns);
  for (let i = 1; i < turns; i += 2) strand(1, i - .47, i + .47);
}

/** Draw the whole motor, or only its feet and neck. */
export function motor(c: Pen, e: Eye, p: Pose, only?: "feet") {
  const neck = project(e, p.neck), bagAt = project(e, p.bag);
  if (!neck || !bagAt) return;
  const h = haze(e, neck.away) * .92;
  // The foot farther from the camera goes first.
  const order = p.feet[0][2] < p.feet[1][2] ? [0, 1] : [1, 0];
  for (const i of order) {
    const [x, y, z] = p.feet[i], ankle = project(e, [x - .6, y + 3.4, z]);
    if (ankle) cord(c, ankle, neck, (i ? 1 : -1) * 1.2 * neck.k, 2 * neck.k, mix(batch(i), far(), h));
    footprint(c, e, p.feet[i], p.heel[i], i, h, p.hold[i]);
  }
  if (only) return;
  const foot = [Math.sin(p.tilt) * (BAG + 1), -Math.cos(p.tilt) * (BAG + 1)];
  const under = project(e, [p.bag[0] + foot[0], p.bag[1] + foot[1], p.bag[2]])!;
  coil(c, neck, under, -.10 * (under.x - neck.x) - 1.5 * neck.k, h);
  const ink = mix(batch(0), far(), h);
  c.fillStyle = ink;
  c.strokeStyle = mix(ink, C.ink, .62 * (1 - h));
  c.lineWidth = Math.max(.5, .3 * neck.k);
  c.beginPath();
  c.ellipse(neck.x, neck.y, 2.1 * neck.k, 1.8 * neck.k, 0, 0, 7);
  c.fill();
  c.stroke();
  const r = BAG * 140 / 124 * bagAt.k;
  c.save();
  c.translate(bagAt.x, bagAt.y);
  c.rotate(p.tilt);
  c.drawImage(hazy("bag", h, bag), -r, -r, 2 * r, 2 * r);
  c.restore();
  // The stalk's two hands on the bag.
  for (const s of [-1, 1]) {
    c.beginPath();
    c.ellipse(under.x + s * 3 * under.k, under.y - .6 * under.k, 3.6 * under.k, 2.5 * under.k, s * .45 + p.tilt, 0, 7);
    c.fillStyle = mix(mix(batch(s > 0 ? 1 : 0), C.paper, .1), far(), h);
    c.fill();
    c.stroke();
  }
}

/** A bag that no motor carries. */
export function loose(c: Pen, e: Eye, at: Spot, tilt: number) {
  const p = project(e, at);
  if (!p) return;
  const r = BAG * 140 / 124 * p.k;
  c.save();
  c.translate(p.x, p.y);
  c.rotate(tilt);
  c.drawImage(hazy("bag", haze(e, p.away) * .92, bag), -r, -r, 2 * r, 2 * r);
  c.restore();
}

/** The bag rides this high over the neck. */
export const RIDE = STALK + BAG;

// ---------- small molecules ----------

/** ATP, or what is left once it is spent: gray, a body with two beads. */
export function token(c: Pen, x: number, y: number, r: number, state: Fuel, turn: number, alpha = 1) {
  if (alpha <= .01) return;
  if (state === "atp") {
    // The same lettered pill as in the other shots, tilting a little as it drifts.
    c.save();
    c.globalAlpha *= clamp(alpha);
    c.translate(x, y);
    c.rotate(.45 * Math.sin(turn));
    atp(c, 0, 0, .92 * r);
    c.restore();
    return;
  }
  const tile = cached(`token-${state}`, () => plate(76, 44, c => {
    const ink = mix(C.dead, C.inkSoft, .12), edge = mix(ink, C.ink, .55);
    line(c, "M30 22H62", edge, 4);
    for (let i = 1; i >= 0; i--) {
      dot(c, 45 + 11 * i, 22, 6.6, edge);
      dot(c, 45 + 11 * i, 22, 4.9, mix(ink, C.paper, .3));
    }
    const body = new Path2D("M22 3C33 3 41 11 41 22C41 33 33 41 22 41C11 41 3 33 3 22C3 11 11 3 22 3Z");
    fill(c, body, ink);
    c.save();
    c.clip(body);
    bloom(c, 17, 29, 17, 11, mix(ink, C.ink, .4), .28, 5);
    bloom(c, 28, 13, 11, 7, C.paper, .5, 9);
    c.restore();
    grain(c, body, .4);
    line(c, body, edge, 2.6);
  }));
  const s = r / 19;
  c.save();
  c.globalAlpha *= clamp(alpha);
  c.translate(x, y);
  c.rotate(turn);
  c.drawImage(tile, -22 * s, -22 * s, 76 * s, 44 * s);
  c.restore();
}

/** The crowd of ordinary proteins, in three shapes. */
export function crowd(c: Pen, p: Shown, size: number, kind: number, turn: number, h: number, alpha = 1) {
  const lobes: [number, number, number, number, number?][][] = [
    [[26, 30, 17, 15], [38, 24, 12, 13], [33, 40, 12, 9]],
    [[24, 24, 13, 12], [38, 32, 14, 13], [26, 38, 11, 10]],
    [[32, 32, 20, 17], [20, 26, 9, 9], [44, 40, 9, 8]],
  ];
  const tile = hazy(`crowd${kind}`, h, () => proteinSurface(64, 64, lobes[kind], mix(mix(C.machine, [C.membrane, C.ok, C.paper][kind], .3), C.paper, .35)));
  const r = size * 1.5 * p.k;
  c.save();
  c.globalAlpha *= clamp(alpha);
  c.translate(p.x, p.y);
  c.rotate(turn);
  c.drawImage(tile, -r, -r, 2 * r, 2 * r);
  c.restore();
}

// ---------- the map ----------

const LEG = "M44 -14C38 18 58 38 52 62C38 84 27 110 38 138C47 166 60 188 63 212C56 234 50 258 56 288C61 320 68 346 66 370C61 382 55 396 66 404C92 409 122 407 154 407C167 406 167 394 154 390C130 384 105 377 98 361C95 331 105 291 107 259C107 241 113 225 111 207C119 171 136 139 134 105C132 77 140 40 130 -14Z";
const NERVE = "M66 30C70 58 61 88 62 118C66 152 78 182 80 214C78 252 76 302 80 342C82 368 77 387 92 395C112 399 134 399 153 399";
let nerve: SVGPathElement | undefined;
/** A point on the nerve from the spine (0) to the toes (1). */
export function along(k: number): [number, number] {
  if (!nerve) {
    nerve = document.createElementNS("http://www.w3.org/2000/svg", "path");
    nerve.setAttribute("d", NERVE);
  }
  const p = nerve.getPointAtLength(nerve.getTotalLength() * clamp(k));
  return [p.x, p.y];
}

/** A card with the lower half of a person in profile, and the nerve that runs from spine to toes. */
export function legCard() {
  return cached("leg", () => plate(236, 448, c => {
    const card = new Path2D();
    card.roundRect(3, 3, 230, 442, 10);
    fill(c, card, C.paper);
    c.save();
    c.clip(card);
    bloom(c, 60, 380, 170, 90, C.energy, .05, 5);
    bloom(c, 180, 60, 120, 110, C.membrane, .06, 7);
    grain(c, card, .06);
    c.translate(24, 22);
    const leg = new Path2D(LEG), skin = "#dcb291";
    line(c, leg, mix(skin, C.ink, .6), 4);
    fill(c, leg, mix(skin, C.paper, .4));
    c.save();
    c.clip(leg);
    bloom(c, 44, 120, 40, 90, skin, .7, 3);
    bloom(c, 60, 290, 22, 90, skin, .7, 9);
    bloom(c, 118, 110, 26, 90, C.paper, .4, 14);
    grain(c, leg, .5);
    hatch(c, leg, new Path2D(Array.from({ length: 44 }, (_, i) => `M34 ${90 + i * 7}q12 5 24 3`).join("")), wash(mix(skin, C.ink, .5), .4));
    line(c, "M108 212Q100 222 88 218M64 214Q72 220 78 214M70 380Q80 376 90 380", mix(skin, C.ink, .45), 1.2);
    c.restore();
    // The bottom of the spine.
    for (let i = 0; i < 5; i++) {
      c.save();
      c.translate(66 + 4 * Math.sin(i * .8), -10 + i * 12.5);
      c.beginPath();
      c.roundRect(-8, -4.6, 17, 9.2, 3);
      c.moveTo(-8, 0);
      c.lineTo(-15, 4);
      c.fillStyle = mix(C.paper, "#e2d3b4", .6);
      c.fill();
      c.strokeStyle = mix("#b59a6b", C.ink, .5);
      c.lineWidth = 1.5;
      c.stroke();
      c.restore();
    }
    line(c, NERVE, mix(C.membrane, C.ink, .45), 7.5);
    line(c, NERVE, mix(C.membrane, C.paper, .6), 5);
    c.restore();
    line(c, card, C.inkSoft, 1.6);
  }));
}
