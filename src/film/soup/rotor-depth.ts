// The turbine cut across the middle of its membrane and looked down on: a standing
// forest of oily tails, the ring's body and the fixed part going down through it,
// and the two openings, one a shallow basin under the open sky of the outside, one
// a well that goes down to the inside. Everything has a depth below the cut, and the
// eye sees what is deeper smaller, so the forest shifts as the camera moves.
import { bead, carve, flesh, sheet, slate, tooth } from "../membrane-art";
import { slotAt } from "../membrane";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, cached, clamp, faded, mix, wash } from "../kit";

export type Point = [x: number, y: number];
export const TURN = 2 * Math.PI;

/** The ring from above: its axis and its diameter. */
export const HUB = { x: 640, y: 265, size: 430 };
/** An eighth of a turn, and where along the ring the outer opening meets it. The inner one is an eighth before that. */
export const PITCH = TURN / 8, ENTRY = 4.5;
/** The fixed part covers the ring this far to either side of the far left. */
export const COVER = 40 / 360 * TURN;
const RIM = .478 * HUB.size;
const onRing = (r: number, a: number): Point => [HUB.x + r * Math.cos(a), HUB.y + r * Math.sin(a)];
/** Where a slot stands when it is in front of one of the openings, and how far from the ring's middle line. */
export const slotX = HUB.x - .385 * HUB.size * Math.cos(PITCH / 2), slotY = .385 * HUB.size * Math.sin(PITCH / 2);

/** Where the camera is: the world point in the middle of the frame, and how near. */
export interface Eye { x: number; y: number; zoom: number }

/** From the cut down to the heads on the inside. */
export const DEEP = 150;
/** How much smaller a thing looks `depth` below the cut. */
export const shrink = (eye: Eye, depth: number) => {
  const far = 820 / Math.sqrt(eye.zoom);
  return far / (far + depth);
};
/** Paint in world units at a depth below the cut, or above it where that is negative. */
export function at(c: Pen, eye: Eye, depth: number, paint: () => void) {
  const s = shrink(eye, depth);
  c.save();
  c.translate(eye.x * (1 - s), eye.y * (1 - s));
  c.scale(s, s);
  paint();
  c.restore();
}

// ---------- the oil ----------

/** Honey in the shade. Ink alone would turn the gold green. */
export const UMBER = "#5b2f0c";
const pit = () => mix(UMBER, C.ink, .35);
/** The dim ground between the tails. */
const bed = () => cached("oil-bed", () => plate(W, H, c => {
  const all = new Path2D(), rand = brushRandom(83);
  all.rect(0, 0, W, H);
  fill(c, all, mix(UMBER, C.oil, .12));
  for (let i = 0; i < 12; i++) bloom(c, W * rand(), H * rand(), 90 + 170 * rand(), 70 + 90 * rand(), i % 3 ? pit() : C.oil, i % 3 ? .2 : .2, 31 + i);
  tooth(c, all, .3, 1.6);
}));
export const oilBed = (c: Pen) => c.drawImage(bed(), -260, -200, 1480, 940);

interface Tail { x: number; y: number; tone: number; a: number; luck: number }
const probe = document.createElement("canvas").getContext("2d")!;
/** The outline of the fixed part, whose inner side follows the ring. */
export const BODY = (() => {
  const [tx, ty] = onRing(RIM, Math.PI + COVER), [bx, by] = onRing(RIM, Math.PI - COVER);
  return new Path2D(`M${tx} ${ty}A${RIM} ${RIM} 0 0 0 ${bx} ${by}Q${bx - 24} ${by + 26} ${bx - 78} ${by + 40}Q390 446 312 446Q226 440 206 384Q190 330 200 265Q190 200 206 146Q226 90 312 84Q390 84 ${tx - 78} ${ty - 40}Q${tx - 24} ${ty - 26} ${tx} ${ty}Z`);
})();
const TONES = 3, SPACE = 23.5;
const tails = (() => {
  const rand = brushRandom(4177), list: Tail[] = [];
  probe.lineWidth = 26;
  probe.lineJoin = "round";
  for (let y = -190, row = 0; y < 720; y += SPACE * .87, row++) for (let x = -240 + (row % 2) * SPACE / 2; x < 1210; x += SPACE) {
    const px = x + 9 * (rand() - .5), py = y + 9 * (rand() - .5), a = rand() * TURN, luck = rand();
    if (Math.hypot(px - HUB.x, py - HUB.y) < RIM + 12 || probe.isPointInPath(BODY, px, py) || probe.isPointInStroke(BODY, px, py)) continue;
    // Light falls in broad patches.
    const light = .5 + .3 * Math.sin(.0105 * px + .004 * py + 1.2) + .28 * Math.sin(.013 * py - .006 * px + .4) + .3 * (luck - .5);
    list.push({ x: px, y: py, tone: Math.floor(clamp(light, 0, .999) * TONES), a, luck });
  }
  return list;
})();

/** A place where something presses against the oil, and how hard. */
export interface Press { at: Point; way: Point; k: number }

const SLABS = 6;
/** The tails from the bottom up. `between` paints what stands among them at each height, from one depth to a smaller one. */
function forest(c: Pen, t: number, eye: Eye, alpha: number, press: Press[], between: (from: number, to: number) => void) {
  const w = W / 2 / eye.zoom + 60, h = H / 2 / eye.zoom + 60;
  const seen = alpha > .01 ? tails.filter(({ x, y }) => Math.abs(x - eye.x) < w * 1.3 && Math.abs(y - eye.y) < h * 1.3) : [];
  const spots = seen.map(({ x, y, a, luck }) => {
    let px = 0, py = 0;
    for (const { at: [ax, ay], way, k } of press) {
      const near = k * Math.exp(-(((x - ax) ** 2 + (y - ay) ** 2) / 45 ** 2));
      px += 15 * near * way[0];
      py += 15 * near * way[1];
    }
    return Array.from({ length: SLABS + 1 }, (_, j): Point => {
      const depth = j * DEEP / SLABS, s = shrink(eye, depth), free = 1 - .5 * j / SLABS;
      const bend = 7.5 * free * Math.sin(depth * .05 + a * 3 + (.8 + .7 * luck) * t), side = 5 * free * Math.cos(depth * .037 + a * 5 + (1.1 - .5 * luck) * t);
      const wx = x + bend * Math.cos(a) - side * Math.sin(a) + px * free ** 2, wy = y + bend * Math.sin(a) + side * Math.cos(a) + py * free ** 2;
      return [eye.x + (wx - eye.x) * s, eye.y + (wy - eye.y) * s];
    });
  });
  const discs = (j: number, r: number, dx: number, dy: number, tone?: number) => {
    const path = new Path2D();
    spots.forEach((spot, i) => {
      if (tone !== undefined && seen[i].tone !== tone) return;
      path.moveTo(spot[j][0] + dx + r, spot[j][1] + dy);
      path.arc(spot[j][0] + dx, spot[j][1] + dy, r, 0, TURN);
    });
    return path;
  };
  const deep = shrink(eye, DEEP);
  faded(c, alpha, () => {
    fill(c, discs(SLABS, 10.5 * deep, 0, 0), mix(C.membrane, pit(), .8));
    fill(c, discs(SLABS, 8.6 * deep, 0, 0), mix(C.membrane, pit(), .6));
  });
  for (let j = SLABS - 1; j >= 0; j--) {
    const from = (j + 1) * DEEP / SLABS, to = j * DEEP / SLABS, s = shrink(eye, to), up = 1 - (j + .5) / SLABS;
    faded(c, alpha, () => {
      const paths = Array.from({ length: TONES }, () => new Path2D());
      spots.forEach((spot, i) => {
        paths[seen[i].tone].moveTo(...spot[j + 1]);
        paths[seen[i].tone].lineTo(...spot[j]);
      });
      for (const path of paths) line(c, path, wash(pit(), .7), 11.8 * s);
      paths.forEach((path, tone) => line(c, path, mix(pit(), hue(tone), up ** .95), 9.2 * s));
    });
    between(from, to);
  }
  // Their ends, where the light reaches.
  faded(c, alpha, () => {
    for (let tone = 0; tone < TONES; tone++) {
      fill(c, discs(0, 6.4, 0, 0, tone), mix(hue(tone), UMBER, .6));
      fill(c, discs(0, 5.2, 0, 0, tone), mix(hue(tone), C.paper, .16));
      fill(c, discs(0, 2, -1.4, -1.5, tone), mix(hue(tone), C.paper, .62));
    }
  });
}
const hue = (tone: number) => [mix(C.oil, UMBER, .3), mix(C.oil, UMBER, .06), mix(C.oil, C.paper, .24)][tone];

// ---------- the ring ----------

const POCKET = 6.5;
const rimPath = (scale: number) => {
  const guide = new Path2D();
  for (let i = 0; i <= 160; i++) {
    const b = i * TURN / 160, r = (42.4 + 3.6 * Math.abs(Math.cos(4 * b)) ** .8) * scale;
    guide.lineTo(r * Math.cos(b), r * Math.sin(b));
  }
  guide.closePath();
  return guide;
};
const WALL = rimPath(HUB.size / 100 * 1.035);
/** One slot, a pocket in the ring's edge that is open to whatever lies outside, for the one at the right. */
const pocket = () => {
  const a = .95, x = 38.5 + POCKET * Math.cos(a), y = POCKET * Math.sin(a);
  return new Path2D(`M54 -7.6L47 -4.9C45.4 -4.3 43.7 ${-y + 1} ${x} ${-y}A${POCKET} ${POCKET} 0 1 0 ${x} ${y}C43.7 ${y - 1} 45.4 4.3 47 4.9L54 7.6Z`);
};

/** What is in each slot, from empty (0) to a proton (1), how loudly a proton in a slot still shows its charge, how far a slot steps back, and whether it has closed and hidden its minus already while its proton is on the threshold. */
export interface Wheel { turn: number; load: readonly number[]; charge?: readonly number[]; veil?: readonly number[]; sealed?: readonly number[]; t?: number }

/** The ring from above, `HUB.size` across, round `HUB`. An empty slot is white and shows its minus. In a filled one the charges have cancelled. */
export function wheel(c: Pen, { turn, load, charge = [], veil = [], sealed = [], t = 0 }: Wheel) {
  const k = HUB.size / 100, open = pocket();
  c.save();
  c.translate(HUB.x, HUB.y);
  c.scale(k, k);
  c.rotate(turn * TURN);
  load.forEach((full, i) => {
    const shut = Math.max(full, sealed[i] ?? 0), ink = mix(C.card, mix(mix(slate, C.membrane, .18), C.paper, .3), shut), mouth = new Path2D();
    c.save();
    c.rotate(i * TURN / 8);
    c.save();
    c.beginPath();
    c.arc(0, 0, 46.4, 0, TURN);
    c.clip();
    fill(c, open, ink);
    line(c, open, ink, 1);
    c.restore();
    // One that holds its proton shows the oil a closed face.
    mouth.arc(0, 0, 46.4, -.14, .14);
    line(c, mouth, wash(mix(slate, C.ink, .72), .35 + .65 * shut), .55);
    c.restore();
  });
  sheet(c, "wheel", [-54, -54, 54, 54], (p, pen) => {
    const shape = flesh(p, pen, rimPath(1), [-47, -47, 47, 47], { grit: 3, seed: 3, ink: mix(slate, C.membrane, .18) });
    const seam = Array.from({ length: 8 }, (_, i) => {
      const b = (i + .5) * TURN / 8, to = (r: number, b: number) => `${r * Math.cos(b)} ${r * Math.sin(b)}`;
      return `M${to(15, b - .05)}Q${to(33, b + .1)} ${to(52, b)}`;
    }).join("");
    p.save();
    p.clip(shape);
    line(p, seam, mix(slate, C.ink, .72), pen(3.2));
    line(p, seam, mix(slate, C.paper, .6), pen(1));
    p.restore();
    const hole = new Path2D();
    hole.arc(0, 0, 17, 0, TURN);
    carve(p, pen, shape, hole, 1.5);
    fill(p, hole, mix(C.oil, UMBER, .2));
    p.save();
    p.clip(hole);
    bloom(p, 5, 7, 14, 11, UMBER, .3, 6);
    bloom(p, -5, -6, 11, 8, C.paper, .28, 9);
    tooth(p, hole, .5, .4);
    p.restore();
    line(p, hole, mix(slate, C.ink, .72), pen(2));
    for (let i = 0; i < 8; i++) {
      const cut = new Path2D();
      cut.addPath(open, new DOMMatrix().rotate(i * 45));
      carve(p, pen, shape, cut, 1.2);
    }
  });
  c.restore();
  load.forEach((full, i) => {
    const [x, y] = slotAt(HUB.x, HUB.y, HUB.size, i, turn), r = 21.5, loud = charge[i] ?? 0;
    // A bare charge is never quite at rest.
    const beat = 1 + .06 * Math.sin(4.2 * t + i * 2);
    faded(c, (1 - full) * (1 - (sealed[i] ?? 0)), () => line(c, `M${x - 11.5 * beat} ${y}h${23 * beat}`, C.ink, 6));
    faded(c, full, () => {
      bead(c, x, y, r, C.proton, "+", mix(C.proton, C.card, .3));
      faded(c, loud, () => bead(c, x, y, r, C.proton, "+"));
      faded(c, veil[i] ?? 0, () => dot(c, x, y, r + 1, mix(slate, C.paper, .1)));
    });
  });
}

// ---------- the fixed part ----------

/** The fixed part's top, still closed. */
export function cover(c: Pen) {
  const contact = new Path2D();
  contact.arc(HUB.x, HUB.y, .44 * HUB.size, Math.PI - COVER * .94, Math.PI + COVER * .94);
  c.save();
  c.lineCap = "butt";
  line(c, contact, mix(slate, C.paper, .16), 46);
  c.restore();
  sheet(c, "stator-above", [176, 56, 534, 474], (p, pen) => {
    flesh(p, pen, BODY, [188, 74, 502, 456], { grit: 11, seed: 16, ink: mix(mix(slate, C.membrane, .3), C.paper, .22), pale: .6 });
  });
}

/** The outer opening, or its likeness on the other side of the ring's middle line. */
const basin = (inner: boolean) => {
  const bay = new Path2D(), half = new Path2D(`M${slotX} 173H424C404 173 402 160 390 146C374 126 348 113 308 113C252 113 216 136 216 168C216 202 252 220 306 221C350 222 356 231 396 231H${slotX}Z`);
  bay.addPath(half, inner ? new DOMMatrix([1, 0, 0, -1, 0, 2 * HUB.y]) : new DOMMatrix());
  return bay;
};
const BASINS = [basin(false), basin(true)];
/** The shaft from the inner opening down to the inside. */
export const WELL = { x: 300, y: 362, rx: 71, ry: 40 };
const FLOOR = 34;

/** One opening, cut into the fixed part. `inside` paints what is down the well. */
function opening(c: Pen, eye: Eye, inner: boolean, k: number, inside: () => void) {
  const bay = BASINS[Number(inner)], dark = mix(slate, C.ink, .75);
  line(c, bay, dark, 17);
  line(c, bay, mix(slate, C.paper, .74), 13);
  c.save();
  c.clip(bay);
  for (let d = 0; d <= FLOOR; d += 3) at(c, eye, d * k, () => fill(c, bay, mix(mix(slate, C.paper, .5), C.ink, .12 + .4 * d / FLOOR)));
  at(c, eye, FLOOR * k, () => {
    fill(c, bay, inner ? mix(C.water, C.membrane, .5) : mix(C.water, C.membrane, .06));
    c.save();
    c.clip(bay);
    c.drawImage(cached(`floor-${inner}`, () => plate(360, 180, p => {
      const all = new Path2D();
      all.rect(0, 0, 360, 180);
      bloom(p, 110, 60, 90, 50, C.paper, inner ? .1 : .5, 5);
      bloom(p, 190, 120, 110, 40, C.membrane, inner ? .22 : .1, 9);
      grain(p, all, .3);
    })), 200, inner ? 290 : 90, 360, 180);
    line(c, bay, wash(C.ink, .3), 5);
    c.restore();
  });
  if (inner) {
    const hole = new Path2D(), lip = new Path2D(), s = shrink(eye, FLOOR * k);
    hole.ellipse(WELL.x, WELL.y, WELL.rx, WELL.ry, 0, 0, TURN);
    lip.addPath(hole, new DOMMatrix([s, 0, 0, s, eye.x * (1 - s), eye.y * (1 - s)]));
    line(c, lip, dark, 4);
    c.clip(lip);
    for (let d = FLOOR; d <= DEEP; d += 4) at(c, eye, d * k, () => fill(c, hole, mix(mix(slate, C.paper, .3), mix(C.membrane, C.ink, .6), .2 + .75 * (d - FLOOR) / (DEEP - FLOOR))));
    at(c, eye, DEEP * k, () => {
      fill(c, hole, mix(C.membrane, C.ink, .12));
      c.save();
      c.clip(hole);
      bloom(c, WELL.x + 14, WELL.y + 8, 50, 24, mix(C.water, C.membrane, .35), .5, 5);
      c.restore();
    });
    inside();
  }
  c.restore();
  line(c, bay, dark, 2.4);
}

// ---------- all of it ----------

export interface Section {
  eye: Eye;
  /** From the closed surface (0) to the cut, with its full depth (1). */
  cut: number;
  wheel: Wheel;
  press: Press[];
  /** What still lies over the oil, round the ring and the fixed part. */
  sheet(): void;
  /** What swims in the two openings: under the ring's edge, and down the well. */
  outside(): void;
  inside(): void;
}

export function section(c: Pen, t: number, { eye, cut, wheel: state, press, sheet: lid, outside, inside }: Section) {
  at(c, eye, DEEP * cut, () => oilBed(c));
  forest(c, t, eye, cut, press, (from, to) => {
    // The bodies of ring and fixed part, in thin slices from the bottom up.
    for (let d = from; d > to; d -= 5) at(c, eye, d * cut, () => {
      const shade = mix(slate, C.ink, .42 + .4 * d / DEEP);
      fill(c, BODY, shade);
      line(c, BODY, shade, 15);
      c.translate(HUB.x, HUB.y);
      c.rotate(state.turn * TURN);
      fill(c, WALL, shade);
    });
  });
  lid();
  cover(c);
  faded(c, clamp(cut * 1.8 - .8), () => {
    opening(c, eye, false, cut, () => {});
    opening(c, eye, true, cut, inside);
    outside();
  });
  wheel(c, { ...state, t });
}

/** The bump where a slot is turned back at the oil: a few strokes that jump off the spot. */
export function bump(c: Pen, side: -1 | 1, k: number) {
  if (k <= 0 || k >= 1) return;
  const { at: [x, y] } = oilEdge(side), a = Math.PI - side * COVER;
  for (const turn of [-.95, -.32, .32, .95]) {
    const b = a + turn, r0 = 13 + 13 * k, r1 = 17 + 26 * Math.min(1, k * 1.6), p = (r: number) => `${x - 5 * Math.cos(a) + r * Math.cos(b)} ${y - 5 * Math.sin(a) + r * Math.sin(b)}`;
    faded(c, Math.min(1, 2.4 * (1 - k)), () => {
      line(c, `M${p(r0)}L${p(r1)}`, UMBER, 8);
      line(c, `M${p(r0)}L${p(r1)}`, C.paper, 4.4);
    });
  }
}

/** The corners of the picture are a little further from the light. */
export function dusk(c: Pen, eye: Eye) {
  c.save();
  c.translate(eye.x, eye.y);
  c.scale(1 / eye.zoom, 1 / eye.zoom);
  c.drawImage(cached("dusk", () => plate(W, H, p => {
    const g = p.createRadialGradient(W / 2, H / 2, 250, W / 2, H / 2, 580);
    g.addColorStop(0, wash(pit(), 0));
    g.addColorStop(1, wash(pit(), .6));
    p.fillStyle = g;
    p.fillRect(0, 0, W, H);
  })), -W / 2, -H / 2, W, H);
  c.restore();
}

/** Where the oil begins beside the ring, at the outer opening's side (−1) or the inner one's (1), and the way from the ring's middle to there. */
export const oilEdge = (side: -1 | 1): Press => {
  const a = Math.PI - side * (COVER + .08);
  return { at: onRing(RIM + 14, a), way: [Math.cos(a - side * .9), Math.sin(a - side * .9)], k: 0 };
};
