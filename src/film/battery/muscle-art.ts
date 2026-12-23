// The painted pieces of the muscle shot, from one myosin head to a whole leg.
// Molecules are laid out in tenths of a nanometre and at their true proportions.
import { C, cached, clamp, lerp, mix, wash } from "../kit";
import { grain, plate } from "../../sims/illustration";
import { TURN, bloom, brushRandom, carve, dot, fill, flesh, hatch, hollow, keyline, line, nib, part, sheet, slate, tooth, type Pen } from "../membrane-art";

export type Point = [x: number, y: number];

// ---------- molecules ----------

/** Beads along one strand of the thread, and the length after which its two strands have swapped places. */
export const BEAD = 55, CROSS = BEAD * 7;
/** Height of bead centres above (−) or below (+) the thread's axis. The second strand sits half a bead along. */
export const strandY = (x: number, strand: number) => (strand ? -22 : 22) * Math.cos(Math.PI * x / CROSS);
/** From a rod's axis to the axis of the thread beside it. */
export const REACH = 290;
export const ROW = 2 * REACH;
/** Heads that face the same thread stand this far apart. */
export const PITCH = 430;

const green = C.ok;
/** One bead of the thread, darker the further back it sits. */
function actin(p: Pen, pen: (width: number) => number, x: number, y: number, depth: number, luck: number) {
  const body = new Path2D();
  body.arc(x, y, 30, 0, TURN);
  line(p, body, mix(green, C.ink, .66), 2 * pen(1.6));
  fill(p, body, mix(green, C.paper, .3 + .22 * depth + .08 * luck));
  p.save();
  p.clip(body);
  bloom(p, x + 9, y + 13, 26, 18, mix(green, C.ink, .45), .3, 3 + Math.round(40 * luck));
  bloom(p, x - 9, y - 11, 17, 12, C.paper, .32, 9 + Math.round(40 * luck));
  tooth(p, body, .4, .55);
  p.restore();
}
/** One full turn of an actin thread, two strands of beads, starting at `x`. */
export function threadTurn(c: Pen, x: number, y: number) {
  c.save();
  c.translate(x, y);
  sheet(c, "thread", [0, -62, 2 * CROSS, 62], (p, pen) => {
    const beads: [x: number, y: number, depth: number, luck: number][] = [];
    const rand = brushRandom(311);
    const luck = Array.from({ length: 28 }, rand);
    for (let k = -1; k <= 15; k++) for (const s of [0, 1]) {
      const bx = BEAD * (k + s / 2);
      beads.push([bx, strandY(bx, s), Math.sin(Math.PI * bx / CROSS) * (s ? -1 : 1), luck[(k + 14) % 14 + 14 * s]]);
    }
    beads.sort((a, b) => a[2] - b[2]);
    for (const [bx, by, depth, l] of beads) {
      actin(p, pen, bx, by, depth, l);
    }
    // The regulators that sit on the thread at every crossing are what the eye can follow when it slides.
    for (const tx of [CROSS / 2, 1.5 * CROSS]) {
      const knob = new Path2D();
      knob.ellipse(tx, -6, 24, 13, -.5, 0, TURN);
      line(p, knob, mix(green, C.ink, .8), 2 * pen(1.4));
      fill(p, knob, mix(green, C.ink, .52));
      bloom(p, tx - 6, -11, 12, 5, C.paper, .25, 5);
    }
  });
  c.restore();
}

/** A stretch of the thick rod, a bundle of tails wound round each other. */
export function rodPiece(c: Pen, x: number, y: number) {
  c.save();
  c.translate(x, y);
  sheet(c, "rod", [0, -84, 2 * PITCH, 84], (p, pen) => {
    const body = new Path2D();
    body.rect(-20, -75, 2 * PITCH + 40, 150);
    line(p, body, keyline, 2 * pen(1.9));
    const g = p.createLinearGradient(0, -75, 0, 75);
    for (const [at, ink] of [[0, mix(slate, C.paper, .46)], [.3, mix(slate, C.paper, .62)], [.7, mix(slate, C.paper, .2)], [1, mix(slate, C.ink, .22)]] as const) g.addColorStop(at, ink);
    p.fillStyle = g;
    p.fill(body);
    p.save();
    p.clip(body);
    const wind = new Path2D(), pale = new Path2D();
    for (let k = -1; k < 9; k++) for (let u = 0; u <= 1.001; u += .04) {
      const a = Math.PI * u, px = PITCH * (k / 2 + 1.5 * u) - PITCH * .5, py = -76 * Math.cos(a);
      u ? wind.lineTo(px, py) : wind.moveTo(px, py);
      u ? pale.lineTo(px + 7, py + 3) : pale.moveTo(px + 7, py + 3);
    }
    line(p, pale, wash(C.paper, .34), pen(2.2));
    line(p, wind, wash(keyline, .62), pen(1.3));
    for (let i = 0; i < 6; i++) bloom(p, 90 + i * 136, 34, 60, 24, C.membrane, .12, 21 + i);
    tooth(p, body, .5, .9);
    p.restore();
  });
  c.restore();
}

const POCKET = "M-26-20H36C46-20 50-10 50 0S46 20 36 20H-26C-37 20-41 10-41 0S-37-20-26-20Z";
/** Where a head keeps its ATP, from the head's centre. */
export const POCKET_AT: Point = [2, 8];

/** A head's body, centred on (0, 0), with a saddle on top for a bead and an open pocket. `far` is paler. */
function headBody(c: Pen, far: boolean) {
  sheet(c, `head-${far}`, [-84, -66, 84, 66], (p, pen) => {
    const guide = new Path2D("M-68 6C-70-26-52-42-26-44C-10-34 10-34 26-44C54-42 72-24 69 8C66 38 34 53 2 53C-34 53-65 38-68 6Z");
    const shape = flesh(p, pen, guide, [-72, -48, 72, 56], { grit: 7.5, seed: 5, ink: far ? mix(slate, C.paper, .42) : undefined, pale: far ? .5 : 0 });
    p.save();
    p.translate(...POCKET_AT);
    const pocket = new Path2D(POCKET), moved = new Path2D();
    moved.addPath(shape, new DOMMatrix().translate(-POCKET_AT[0], -POCKET_AT[1]));
    carve(p, pen, moved, pocket, 3);
    p.globalCompositeOperation = "destination-over";
    fill(p, pocket, mix(hollow, slate, .16));
    p.restore();
  });
}
/** The two fingers that close on a bead. */
function finger(c: Pen, side: number, open: number, far: boolean) {
  c.save();
  c.translate(41 * side, -28);
  c.scale(-side, 1);
  c.rotate(-.62 * open);
  sheet(c, `finger-${far}`, [-34, -84, 34, 28], (p, pen) => {
    const shape = new Path2D("M-16 12C-25-12-21-44-5-63C4-74 21-75 22-66C22-59 14-54 11-40C9-30 12-20 16-8C18 8 0 20-16 12Z");
    part(p, pen, shape, [-22, -72, 22, 16], far ? mix(slate, C.paper, .4) : mix(slate, C.membrane, .18), 8);
  });
  c.restore();
}
/** The arm that swings: from its hinge at (x, y) to the underside of the head at (hx, hy). */
function arm(c: Pen, x: number, y: number, hx: number, hy: number, far: boolean) {
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(hy - y, hx - x));
  c.scale(Math.hypot(hx - x, hy - y) / 90, 1);
  sheet(c, `arm-${far}`, [-26, -28, 112, 28], (p, pen) => {
    const shape = new Path2D("M-4-15C20-15 30-19 52-19S84-22 98-20Q106 0 98 20C84 22 74 19 52 19S20 15-4 15C-24 14-24-14-4-15Z");
    const ink = far ? mix(slate, C.paper, .4) : mix(slate, C.membrane, .35);
    part(p, pen, shape, [-20, -20, 104, 20], ink, 12);
    line(p, "M30-18Q36 0 30 18M62-19Q68 0 62 19", wash(mix(ink, C.ink, .7), .55), pen(1.2));
    dot(p, 0, 0, 5, mix(slate, C.ink, .55));
  });
  c.restore();
}

export interface Head {
  /** The hinge of its arm, on the rod. */
  x: number;
  y: number;
  /** The centre of the head. */
  hx: number;
  hy: number;
  /** Fingers closed on a bead (0) or apart (1). */
  open: number;
  tilt: number;
  /** How plainly the bead between the fingers stands out from the thread. */
  held: number;
  /** 0 for a neighbour painted pale, 1 for full strength. */
  strength: number;
}

/** One myosin head: a tail out of the rod, the arm, and the head itself. Fingers and pocket only where they can be seen. */
export function head(c: Pen, h: Head, detail: boolean, cargo?: () => void) {
  const ink = mix(slate, C.paper, .25);
  const tail = `M${h.x - 96} ${h.y + 34}Q${h.x - 40} ${h.y + 6} ${h.x} ${h.y}`;
  line(c, tail, keyline, 17 + 2 * nib(c, 1.6));
  line(c, tail, ink, 17);
  if (h.held > .01) {
    c.save();
    c.globalAlpha *= h.held;
    c.translate(h.hx, h.hy - 66);
    sheet(c, "held-bead", [-36, -36, 36, 36], (p, pen) => actin(p, pen, 0, 0, 1.1, .4));
    c.restore();
  }
  const paint = (far: boolean) => {
    arm(c, h.x, h.y, h.hx - 6 * Math.sin(h.tilt), h.hy + 38, far);
    c.save();
    c.translate(h.hx, h.hy);
    c.rotate(h.tilt);
    headBody(c, far);
    if (detail) for (const side of [-1, 1]) finger(c, side, h.open, far);
    c.restore();
  };
  if (h.strength < 1) paint(true);
  if (h.strength > .01) {
    c.save();
    c.globalAlpha *= h.strength;
    paint(false);
    c.restore();
  }
  if (!cargo) return;
  c.save();
  c.translate(h.hx, h.hy);
  c.rotate(h.tilt);
  c.translate(...POCKET_AT);
  cargo();
  c.restore();
}

// ---------- fibrils and fibres ----------

/** A rod, and a sarcomere from one end plate to the next while the muscle is slack. */
export const ROD = 8000, SARCOMERE = 2 * 10810, RODS = 20, THREAD = 9240;
const FIBRIL = RODS * ROW;
export const FIBRIL_STEP = FIBRIL + 900;
/** Muscle as the naked eye sees it. */
const meat = mix(C.selfish, C.proton, .35);

const rodBand = (c: Pen) => sheet(c, "rod-band", [-ROD - 100, -FIBRIL / 2, ROD + 100, FIBRIL / 2], (p, pen) => {
  const rods = new Path2D(), barbs = new Path2D();
  for (let j = 0; j < RODS; j++) {
    const y = (j + .5) * ROW - FIBRIL / 2;
    rods.roundRect(-ROD, y - 78, 2 * ROD, 156, 78);
    for (let i = 2; i < 19; i++) for (const d of [-1, 1]) for (const side of [-1, 1]) {
      const x = d * (i * PITCH + (side + 1) * PITCH / 4 + 40 * ((i * 7 + j * 5) % 5 - 2) / 2);
      barbs.moveTo(x - d * 40, y + side * 70);
      barbs.lineTo(x + d * 20, y + side * 150);
      barbs.moveTo(x + d * 20 + 66, y + side * 175);
      barbs.ellipse(x + d * 20, y + side * 175, 66, 44, 0, 0, TURN);
    }
  }
  fill(p, barbs, mix(slate, C.paper, .3));
  line(p, barbs, wash(keyline, .5), pen(.6));
  line(p, rods, keyline, 2 * pen(.9));
  fill(p, rods, mix(slate, C.membrane, .12));
  const middle = new Path2D();
  for (const x of [-220, 0, 220]) { middle.moveTo(x, -FIBRIL / 2 + 200); middle.lineTo(x, FIBRIL / 2 - 200); }
  line(p, middle, wash(keyline, .5), pen(.8));
});
/** The threads of one half, hung on their end plate at x = 0 and reaching left. */
const comb = (c: Pen) => sheet(c, "comb", [-THREAD, -FIBRIL / 2 - 80, 300, FIBRIL / 2 + 80], (p, pen) => {
  const threads = new Path2D(), zig = new Path2D();
  for (let j = 0; j <= RODS; j++) {
    const y = j * ROW - FIBRIL / 2;
    threads.roundRect(-THREAD, y - 48, THREAD, 96, 48);
    zig.lineTo(j % 2 ? 130 : -130, y);
  }
  line(p, threads, mix(green, C.ink, .6), 2 * pen(.8));
  fill(p, threads, mix(green, C.paper, .3));
  line(p, zig, mix(C.ink, slate, .25), 130 + pen(2));
});

const tile = 24 * SARCOMERE, FIBRE = 10 * FIBRIL_STEP + 5000, BUNDLE = 9 * FIBRE + 14000;
/** From one fibril's middle to that of the `j`-th above or below it, in groups of ten that make a fibre. */
const fibrilY = (j: number) => j * FIBRIL_STEP + Math.floor((j + 5) / 10) * 5000;

/** Fibrils side by side, striped by their sarcomeres. Rods keep their length; the threads slide in between. */
export function fibrils(c: Pen, reach: number, slack: number, blood: number) {
  const width = SARCOMERE * slack, nx = Math.ceil(reach / width) + 1, ny = Math.ceil(reach * .75 / FIBRIL_STEP);
  c.fillStyle = mix(mix(C.water, C.membrane, .12), meat, .5 * blood);
  c.fillRect(-reach * 1.3, -reach * 1.3, reach * 2.6, reach * 2.6);
  for (let j = -ny; j <= ny; j++) {
    const y = fibrilY(j), shift = j ? .09 * width * Math.sin(j * 2.4) : 0;
    c.fillStyle = mix(C.water, C.paper, .4);
    c.fillRect(-reach * 1.3, y - FIBRIL / 2 - 150, reach * 2.6, FIBRIL + 300);
    c.save();
    c.translate(shift, y);
    for (let i = -nx; i <= nx; i++) for (const d of [-1, 1]) {
      c.save();
      c.translate(i * width, 0);
      c.scale(d, 1);
      c.translate(width / 2, 0);
      comb(c);
      c.restore();
    }
    for (let i = -nx; i <= nx; i++) {
      c.save();
      c.translate(i * width, 0);
      rodBand(c);
      c.restore();
    }
    c.restore();
  }
  c.fillStyle = wash(mix(meat, C.paper, .24), .62 * blood);
  c.fillRect(-reach * 1.3, -reach * 1.3, reach * 2.6, reach * 2.6);
  for (let k = -1; k <= 2; k++) {
    const y = (k - .5) * FIBRE;
    c.fillStyle = mix(C.paper, meat, .22);
    c.fillRect(-reach * 1.3, y - 2300, reach * 2.6, 4600);
    for (const d of [-1, 1]) line(c, `M${-reach * 1.3} ${y + d * 2300}H${reach * 1.3}`, mix(meat, C.ink, .55), nib(c, 1.8));
  }
}

/** Bundles of nine fibres each, in their pale sheaths. */
export function bundles(c: Pen, reach: number, slack: number) {
  const nx = Math.ceil(reach / tile / slack), ny = Math.ceil(reach * .7 / BUNDLE);
  c.save();
  c.scale(slack, 1);
  for (let j = -ny; j <= ny; j++) for (let i = -nx - 1; i <= nx; i++) {
    c.save();
    c.translate((i + .5 * (j & 1)) * tile, j * BUNDLE);
    sheet(c, "bundle", [0, -BUNDLE / 2, tile, BUNDLE / 2], (p, pen) => {
      const all = new Path2D(), stripes = new Path2D(), rand = brushRandom(83);
      all.rect(-9, -BUNDLE / 2, tile + 18, BUNDLE);
      fill(p, all, mix(C.paper, meat, .16));
      for (let k = -4; k <= 4; k++) {
        const y = k * FIBRE, fibre = new Path2D();
        fibre.rect(-9e3, y - FIBRE / 2 + 2300, tile + 18e3, FIBRE - 4600);
        const g = p.createLinearGradient(0, y - FIBRE / 2, 0, y + FIBRE / 2);
        for (const [at, dark] of [[0, .12], [.3, .34], [.72, .02], [1, -.18]] as const) g.addColorStop(at, dark < 0 ? mix(meat, C.ink, -dark) : mix(meat, C.paper, dark + .16));
        p.fillStyle = g;
        p.fill(fibre);
        line(p, fibre, mix(meat, C.ink, .58), pen(1.6));
        for (let i = 0; i < 24; i++) stripes.rect((i + .16) * SARCOMERE, y - FIBRE / 2 + 5200, SARCOMERE * .62, FIBRE - 10400);
      }
      fill(p, stripes, wash(mix(slate, meat, .35), .42));
      for (let k = -4; k <= 4; k++) for (let n = 0; n < 2; n++) {
        const nucleus = new Path2D();
        nucleus.ellipse(tile * (.15 + .5 * n + .25 * rand()), k * FIBRE + (rand() < .5 ? -1 : 1) * (FIBRE / 2 - 12500), 24000, 7000, 0, 0, TURN);
        fill(p, nucleus, mix(slate, C.membrane, .4));
        line(p, nucleus, keyline, pen(1.2));
      }
      tooth(p, all, .4, tile / 1100);
    });
    c.restore();
  }
  c.restore();
}

// ---------- the leg ----------

const rose = mix(C.selfish, C.energy, .45), cloth = mix(C.membrane, C.ink, .42);
export const THIGH = 200, SHANK = 195, ANKLE = 38;
/** How many of the molecules' units make one of the leg's. The scales in between are drawn closer together than they are. */
export const LEG = BUNDLE / 9.5;

/** The course of a smooth outline through these points. */
function smooth(points: Point[]) {
  const p = new Path2D(), n = points.length, mid = (i: number): Point => [(points[i % n][0] + points[(i + 1) % n][0]) / 2, (points[i % n][1] + points[(i + 1) % n][1]) / 2];
  p.moveTo(...mid(0));
  for (let i = 1; i <= n; i++) p.quadraticCurveTo(...points[i % n], ...mid(i));
  p.closePath();
  return p;
}

export interface Leg {
  hip: Point;
  ankle: Point;
  /** How far the foot is tipped onto its toes, in radians. */
  tip: number;
}
/** The knee of a leg, bent forwards, and the turn of its two bones from hanging straight down. */
export function joints({ hip, ankle }: Leg) {
  const dx = ankle[0] - hip[0], dy = ankle[1] - hip[1], d = Math.min(THIGH + SHANK - .5, Math.hypot(dx, dy));
  const lean = Math.atan2(dx, dy), bend = Math.acos(clamp((THIGH ** 2 + d ** 2 - SHANK ** 2) / (2 * THIGH * d), -1, 1));
  const thigh = lean + bend, knee: Point = [hip[0] + THIGH * Math.sin(thigh), hip[1] + THIGH * Math.cos(thigh)];
  return { thigh, knee, shank: Math.atan2(ankle[0] - knee[0], ankle[1] - knee[1]) };
}

// The outline of a leg that hangs straight from the hip at (0, 0): down its front, then up its back.
const LIMB: Point[] = [
  [40, -40], [43, 0], [45, 45], [45, 90], [41, 130], [34, 160], [31, 178], [35, 192], [34, 206], [27, 220], [25, 234], [22, 262], [19, 300], [16, 340], [14, 372], [15, 398],
  [-17, 398], [-17, 372], [-22, 345], [-32, 312], [-37, 282], [-34, 252], [-26, 226], [-24, 204], [-27, 180], [-34, 145], [-42, 100], [-50, 55], [-54, 15], [-52, -40],
];
const SHORTS: Point[] = [[44, -110], [44, -60], [48, -10], [54, 40], [56, 78], [30, 86], [0, 90], [-30, 90], [-56, 86], [-64, 50], [-66, 10], [-62, -25], [-50, -60], [-46, -110]];

/** Bend an outline of the hanging leg to a pose. */
function posed(points: Point[], leg: Leg): Point[] {
  const { thigh, knee, shank } = joints(leg);
  const turned = ([x, y]: Point, a: number, [ox, oy]: Point): Point => [ox + x * Math.cos(a) + y * Math.sin(a), oy + y * Math.cos(a) - x * Math.sin(a)];
  return points.map(([x, y]) => {
    const upper = clamp((y + 40) / 90), lower = clamp((y - 168) / 64);
    const a = turned([x, y], thigh * upper, leg.hip), b = turned([x, y - THIGH], shank, knee);
    return [lerp(a[0], b[0], lower), lerp(a[1], b[1], lower)];
  });
}

/** Draw in the space of a bone: (0, 0) is its upper joint and y runs down it. */
function along(c: Pen, [x, y]: Point, turn: number, paint: () => void) {
  c.save();
  c.translate(x, y);
  c.rotate(-turn);
  paint();
  c.restore();
}

function shoe(c: Pen, far: number) {
  sheet(c, `shoe-${far}`, [-50, -40, 104, 46], (p, pen) => {
    const dim = (ink: string) => mix(ink, C.paper, far * .34);
    const sock = new Path2D("M-19-34H17L20-8H-22Z");
    line(p, sock, dim(C.inkSoft), 2 * pen(1.3));
    fill(p, sock, mix(C.paper, C.ink, .04 + far * .04));
    line(p, "M-16-27H17M-17-21H17", wash(dim(C.inkSoft), .35), pen(1.1));
    const upper = new Path2D("M-24-15C-20-20 12-22 19-19C27-8 40-2 60 4C80 9 92 14 91 28H-38C-42 14-32 6-24-15Z");
    part(p, pen, upper, [-40, -20, 92, 28], dim(cloth), 14);
    line(p, "M-36 10C-22 14-14 2-12-17M52 27C54 14 62 10 72 9", wash(C.paper, .5), pen(1.3));
    line(p, "M22-13L36-17M29-7L44-11M37-2L52-6", dim(C.card), pen(2.6));
    const sole = new Path2D("M-40 23H92Q95 33 86 38H-34Q-43 36-40 23Z");
    line(p, sole, dim(C.ink), 2 * pen(1.4));
    fill(p, sole, mix(C.card, C.ink, .03 + far * .06));
    line(p, "M-37 31H89", wash(dim(C.ink), .3), pen(1));
  });
}

/** Skin, shoe and shorts of one leg. `inside` is painted under the shorts' edge and over the skin, in the thigh's space. */
export function limb(c: Pen, leg: Leg, far: number, inside?: () => void) {
  const { thigh, knee, shank } = joints(leg), pen = (width: number) => nib(c, width);
  const dim = (ink: string) => mix(ink, C.paper, far * .3);
  const skin = smooth(posed(LIMB, leg));
  c.save();
  c.lineJoin = c.lineCap = "round";
  line(c, skin, dim(mix(C.ink, rose, .2)), 2 * pen(1.7));
  fill(c, skin, mix(rose, mix(C.paper, C.ink, far * .1), .6));
  c.save();
  c.clip(skin);
  for (const [at, turn, key] of [[leg.hip, thigh, "thigh"], [knee, shank, "shank"]] as const) along(c, at, turn, () => sheet(c, `skin-${key}`, [-80, -60, 80, 240], p => {
    const calf = key === "shank";
    bloom(p, calf ? -28 : -40, calf ? 84 : 70, 26, 96, mix(rose, C.ink, .28), .3, 4);
    bloom(p, calf ? -30 : -36, calf ? 66 : 120, 20, 60, rose, .4, 7);
    bloom(p, calf ? 10 : 18, calf ? 90 : 84, 14, 78, C.paper, .34, 6);
    const cuts = new Path2D(), box = new Path2D();
    box.rect(-80, 8, 80, calf ? 190 : 182);
    for (let y = -10; y < 230; y += 5) { cuts.moveTo(-70, y - 8); cuts.quadraticCurveTo(-34, y + 2, (calf ? -19 : -25) - 5 * Math.sin(y * .06), y + 9); }
    hatch(p, box, cuts, wash(C.ink, .2));
    const all = new Path2D();
    all.rect(-80, -60, 160, 300);
    tooth(p, all, .24, .7);
    p.globalCompositeOperation = "destination-in";
    const g = p.createLinearGradient(0, -60, 0, 240);
    for (const [k, a] of [[0, "#0000"], [.24, "#000"], [.8, "#000"], [.94, "#0000"]] as const) g.addColorStop(k, a);
    p.fillStyle = g;
    p.fillRect(-80, -60, 160, 300);
  }));
  along(c, knee, (thigh + shank) / 2, () => line(c, "M13-12C22-12 27-3 23 8M15 17Q20 20 21 26", wash(mix(C.ink, rose, .3), .55 - .3 * far), pen(1.3)));
  c.restore();
  c.save();
  c.translate(...leg.ankle);
  c.rotate(leg.tip);
  shoe(c, far);
  c.restore();
  const shorts = smooth(posed(SHORTS, leg));
  line(c, shorts, dim(C.ink), 2 * pen(1.7));
  fill(c, shorts, mix(dim(cloth), C.paper, .22));
  c.save();
  c.clip(shorts);
  along(c, leg.hip, thigh * .7, () => sheet(c, `cloth-${far}`, [-90, -120, 90, 120], (p, pen) => {
    bloom(p, -40, 20, 40, 90, dim(mix(cloth, C.ink, .5)), .4, 5);
    bloom(p, 26, 10, 24, 80, C.paper, .16, 8);
    line(p, "M36-34C18-18-6-10-30-12M40-14C24 2 6 8-10 8M48 30C38 44 32 56 30 78M-52 20C-40 40-34 60-34 82", wash(dim(C.ink), .5), pen(1.2));
    const all = new Path2D();
    all.rect(-90, -120, 180, 240);
    tooth(p, all, .5, .7);
  }));
  c.restore();
  if (inside) {
    const body = new Path2D(skin);
    body.addPath(shorts);
    c.save();
    c.clip(body);
    along(c, leg.hip, thigh, inside);
    c.restore();
  }
  c.restore();
}

/** The middle of the great muscle on the front of the thigh: how far down the thigh, and how far in front of the bone. */
export const BELLY = { top: 26, middle: 84, front: 14 };
/** That muscle, seen through the skin, in the thigh's space. `slack` is its length, 1 at rest. */
export function thighMuscle(c: Pen, slack: number) {
  const fat = 1 / Math.sqrt(slack), pull = BELLY.top + 152 * slack;
  // Skin and cloth pale around it, as if they had been wiped away.
  const cleared = new Path2D();
  cleared.ellipse(BELLY.front + 2, (BELLY.top + pull) / 2, 31, (pull - BELLY.top) / 2 + 12, -.04, 0, TURN);
  for (const grow of [10, 5, 0]) line(c, cleared, wash(mix(C.paper, rose, .16), .3), grow * 2);
  fill(c, cleared, wash(mix(C.paper, rose, .16), .86));
  c.save();
  c.translate(BELLY.front, BELLY.top);
  c.rotate(Math.PI / 2);
  c.scale(slack, fat);
  sheet(c, "thigh-muscle", [-8, -34, 162, 34], (p, pen) => {
    const shape = new Path2D("M-2-7C22-19 48-23 74-23C104-22 130-15 156-6Q158 0 154 4C128 15 104 23 74 23.5C46 23.5 18 17-2 7Q-6 0-2-7Z");
    line(p, shape, mix(meat, C.ink, .66), 2 * pen(1.6));
    fill(p, shape, mix(meat, C.paper, .2));
    p.save();
    p.clip(shape);
    bloom(p, 70, 13, 80, 12, mix(meat, C.ink, .5), .5, 6);
    bloom(p, 64, -14, 60, 8, C.paper, .3, 9);
    const seams = new Path2D(), fine = new Path2D();
    // Bundles, thickest in the middle and gathered at both ends, as `bundles` shows them.
    const at = (k: number, x: number) => k * 9.5 * Math.sin(Math.PI * clamp((x + 26) / 210)) ** .8;
    for (let k = -2.5; k <= 2.5; k += .125) for (let x = -6; x <= 160; x += 8) {
      const seam = Math.abs(k) < 2.4 && (k + 10.5) % 1 === 0, q = seam ? seams : fine;
      x === -6 ? q.moveTo(x, at(k, x)) : q.lineTo(x, at(k, x));
    }
    line(p, fine, wash(mix(meat, C.ink, .55), .4), Math.min(pen(.7), .5));
    line(p, seams, mix(C.paper, meat, .3), 1.2);
    line(p, seams, wash(mix(meat, C.ink, .6), .7), .3);
    tooth(p, shape, .45, .5);
    p.restore();
  });
  c.restore();
}

/** The first stair's edge, how far the stairs go back, and how high each one is. */
export const STAIR = { x: 440, floor: 470, deep: 200, rise: 80 };
/** The foot of a staircase, in the leg's space. */
export function staircase(c: Pen) {
  c.drawImage(cached("staircase", () => plate(1500, 900, p => {
    p.translate(300, 300);
    const wall = new Path2D();
    wall.rect(-300, -300, 1500, 900);
    fill(p, wall, mix(C.paper, C.energy, .05));
    for (let i = 0; i < 9; i++) bloom(p, -200 + i * 160, 60 + 90 * Math.sin(i * 2), 190, 150, i % 2 ? C.membrane : mix(C.energy, C.proton, .5), .05, 31 + i);
    const board = new Path2D();
    board.rect(-300, STAIR.floor - 34, 300 + STAIR.x, 34);
    fill(p, board, mix(C.paper, C.ink, .035));
    line(p, `M-300 ${STAIR.floor - 34}H${STAIR.x}M-300 ${STAIR.floor - 27}H${STAIR.x}`, wash(C.ink, .3), 1.1);
    // Rail and posts, pale, far behind the legs.
    const wood = mix(mix(C.energy, C.proton, .55), C.ink, .34), posts = new Path2D();
    for (let i = 0; i < 14; i++) {
      const x = STAIR.x + 50 + i * STAIR.deep / 3, foot = STAIR.floor - STAIR.rise * (Math.floor((x - STAIR.x) / STAIR.deep) + 1);
      posts.roundRect(x - 5, foot - 330, 10, 330, 3);
    }
    fill(p, posts, mix(wood, C.paper, .74));
    line(p, posts, wash(wood, .4), 1);
    const steps = new Path2D(), y = (n: number) => STAIR.floor - STAIR.rise * n;
    steps.moveTo(-300, STAIR.floor);
    steps.lineTo(STAIR.x, STAIR.floor);
    for (let n = 1; n < 6; n++) { steps.lineTo(STAIR.x + (n - 1) * STAIR.deep, y(n)); steps.lineTo(STAIR.x + n * STAIR.deep, y(n)); }
    steps.lineTo(1200, 600);
    steps.lineTo(-300, 600);
    steps.closePath();
    fill(p, steps, mix(wood, C.paper, .62));
    p.save();
    p.clip(steps);
    for (let n = 0; n < 6; n++) {
      const x = STAIR.x + (n - 1) * STAIR.deep;
      bloom(p, x + 60, y(n) + 60, 130, 50, wood, .26, 51 + n);
      bloom(p, x + 150, y(n) + 14, 110, 12, C.paper, .4, 61 + n);
    }
    const veins = new Path2D(), rand = brushRandom(23);
    for (let i = 0; i < 190; i++) { const x = -300 + 1500 * rand(), v = 150 + 430 * rand(), l = 60 + 130 * rand(); veins.moveTo(x, v); veins.quadraticCurveTo(x + l / 2, v + 5 * (rand() - .5), x + l, v); }
    line(p, veins, wash(mix(wood, C.ink, .4), .22), .9);
    p.restore();
    for (let n = 1; n < 6; n++) {
      const x = STAIR.x + (n - 1) * STAIR.deep, tread = new Path2D();
      tread.roundRect(x - 10, y(n), STAIR.deep + 10, 13, 4);
      p.save();
      p.clip(steps);
      bloom(p, x + 60, y(n) + 20, 90, 8, C.ink, .12, 71 + n);
      p.restore();
      fill(p, tread, mix(wood, C.paper, .42));
      line(p, tread, mix(wood, C.ink, .5), 1.9);
      line(p, `M${x} ${y(n) + 14}V${y(n - 1)}`, mix(wood, C.ink, .5), 1.9);
    }
    line(p, `M-300 ${STAIR.floor}H${STAIR.x}`, mix(wood, C.ink, .5), 1.9);
    grain(p, wall, .1);
    grain(p, steps, .3);
  })), -300, -300, 1500, 900);
}
