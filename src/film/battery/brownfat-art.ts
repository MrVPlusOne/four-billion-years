// What the brown-fat shot is painted with: a cold room at night, a newborn asleep
// on its back, and a brown fat cell packed with mitochondria.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { density } from "../../sims/lib";
import { C, cached, clamp, faded, lerp, mix, wash } from "../kit";

const TURN = 2 * Math.PI;
type Point = [x: number, y: number];
type Box = [left: number, top: number, right: number, bottom: number];

const skin = mix(mix(C.proton, C.energy, .22), C.paper, .66);
const skinDark = mix(mix(C.proton, C.selfish, .4), C.ink, .42);
const rosy = mix(C.selfish, C.proton, .35);
const hair = mix(C.ink, skinDark, .4);
const wood = mix(mix(C.energy, C.proton, .35), C.paper, .35);
/** Brown fat, and the red and gold of the heat it gives. */
export const brown = mix(mix(C.proton, C.energy, .3), C.ink, .34);
export const ember = mix(C.proton, C.energy, .42);
const chill = mix(C.membrane, C.machine, .3);

/** Paint once, in the coordinates of the thing itself. */
function tile(c: Pen, key: string, [l, t, r, b]: Box, paint: (p: Pen) => void) {
  c.drawImage(cached(key, () => plate(r - l, b - t, p => {
    p.translate(-l, -t);
    paint(p);
  })), l, t, r - l, b - t);
}

function light(c: Pen, x: number, y: number, r: number, stops: [number, string][]) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  for (const [at, ink] of stops) g.addColorStop(at, ink);
  return g;
}

// ---------- the room ----------

/** What the room's picture covers. The mattress is at FLOOR, the window's opening at SILL. */
const ROOM: Box = [-60, -120, 1200, 580];
export const FLOOR = 430;
const PANE: Box = [540, -90, 752, 138];

/** The wall, the window and the cot behind the child. `cold` and `warm` tint the light. */
export function room(c: Pen, t: number, cold: number, warm: number) {
  tile(c, "room", ROOM, wall);
  const [l, , r, b] = PANE;
  c.save();
  c.beginPath();
  c.rect(l, PANE[1], r - l, b - PANE[1]);
  c.clip();
  for (let i = 0; i < 46; i++) {
    const near = 1 + i % 3, x = l + (i * 83.7 + 9 * near * t + 7 * Math.sin(t * .7 + i)) % (r - l), y = PANE[1] + (i * 57.3 + 11 * near * t) % (b - PANE[1]);
    dot(c, x, y, .9 + .55 * near, wash(C.card, .5 + .14 * near));
  }
  c.restore();
  tile(c, "sash", [PANE[0] - 20, PANE[1] - 20, PANE[2] + 20, PANE[3] + 30], sash);
  curtain(c, t, .25 + .75 * cold);
  const [x0, y0, x1, y1] = ROOM;
  if (cold > 0) {
    c.fillStyle = wash(chill, .17 * cold);
    c.fillRect(x0, y0, x1 - x0, y1 - y0);
  }
  if (warm > 0) {
    c.fillStyle = light(c, 380, 380, 760, [[0, wash(C.energy, .3 * warm)], [.45, wash(ember, .16 * warm)], [1, wash(ember, 0)]]);
    c.fillRect(x0, y0, x1 - x0, y1 - y0);
  }
}

function wall(p: Pen) {
  const [l, t, r, b] = ROOM, all = new Path2D();
  all.rect(l, t, r - l, b - t);
  const plaster = mix(mix(C.energy, C.machine, .35), C.paper, .72);
  fill(p, all, plaster);
  const rand = brushRandom(91);
  for (let i = 0; i < 16; i++) bloom(p, lerp(l, r, rand()), lerp(t, FLOOR, rand()), 130 + 170 * rand(), 90 + 120 * rand(), [C.machine, C.paper, C.energy][i % 3], [.07, .2, .07][i % 3], 20 + i);
  grain(p, all, .13);
  // Night, with a hill under snow.
  const [wl, wt, wr, wb] = PANE, night = new Path2D();
  night.rect(wl, wt, wr - wl, wb - wt);
  fill(p, night, mix(C.membrane, C.ink, .5));
  p.save();
  p.clip(night);
  for (let i = 0; i < 6; i++) bloom(p, wl + 212 * rand(), wt + 200 * rand(), 80, 50, i % 2 ? C.ink : C.membrane, .3, 60 + i);
  fill(p, `M${wl} ${wb - 34}C${wl + 60} ${wb - 66} ${wl + 120} ${wb - 52} ${wr} ${wb - 28}V${wb}H${wl}Z`, mix(C.membrane, C.paper, .68));
  grain(p, night, .6);
  p.restore();
  // The far side of the cot.
  for (let x = -20; x <= 1190; x += 86) {
    const bar = new Path2D();
    bar.roundRect(x - 6, 290, 12, 170, 5);
    fill(p, bar, mix(wood, C.paper, .36));
    line(p, bar, wash(mix(wood, C.ink, .5), .5), 1);
  }
  const rail = new Path2D();
  rail.roundRect(-90, 268, 1330, 24, 10);
  fill(p, rail, mix(wood, C.paper, .24));
  p.save();
  p.clip(rail);
  for (let i = 0; i < 12; i++) bloom(p, 110 * i, 290, 90, 10, mix(wood, C.ink, .3), .2, 70 + i);
  grain(p, rail, .5);
  p.restore();
  line(p, rail, wash(mix(wood, C.ink, .6), .75), 1.3);
  // The mattress, dented where the child lies.
  const bed = new Path2D(`M-80 ${FLOOR - 12}C-20 ${FLOOR - 13} 20 ${FLOOR - 12} 52 ${FLOOR - 7}C70 ${FLOOR + 2} 100 ${FLOOR + 1} 200 ${FLOOR}H640C740 ${FLOOR + 1} 860 ${FLOOR + 2} 900 ${FLOOR - 6}C960 ${FLOOR - 13} 1100 ${FLOOR - 12} 1240 ${FLOOR - 12}V600H-80Z`);
  const linen = mix(mix(C.water, C.machine, .1), C.paper, .4);
  fill(p, bed, linen);
  p.save();
  p.clip(bed);
  for (let i = 0; i < 12; i++) bloom(p, -40 + 110 * i, FLOOR + 50 + 60 * rand(), 110, 36, i % 3 ? C.paper : C.machine, i % 3 ? .3 : .12, 80 + i);
  bloom(p, 440, FLOOR + 5, 430, 13, C.machine, .26, 97);
  for (const [x, y, w] of [[90, 30, 190], [430, 44, 240], [760, 28, 170], [960, 46, 160], [300, 70, 210], [640, 78, 230]])
    line(p, `M${x} ${FLOOR + y}q${w * .4} ${9} ${w} ${-3}`, wash(C.machine, .3), 1.4);
  grain(p, bed, .22);
  p.restore();
  line(p, bed, wash(C.ink, .6), 1.5);
}

/** The window's frame, its lower half pushed up a hand's breadth. */
function sash(p: Pen) {
  const [l, t, r, b] = PANE, paintwork = mix(C.paper, wood, .16), edge = wash(C.ink, .65);
  const bar = (x: number, y: number, w: number, h: number) => {
    const s = new Path2D();
    s.rect(x, y, w, h);
    fill(p, s, paintwork);
    bloom(p, x + w * .7, y + h * .7, w * .5, h * .5, wood, .16, 5);
    line(p, s, edge, 1.2);
  };
  bar(l - 14, t - 20, 14, b - t + 20);
  bar(r, t - 20, 14, b - t + 20);
  bar((l + r) / 2 - 4, t, 8, b - t - 26);
  bar(l, 16, r - l, 9);
  bar(l, b - 34, r - l, 12);
  bar(l - 20, b, r - l + 40, 13);
}

/** A thin curtain at the window's left that swings with the draught. */
function curtain(c: Pen, t: number, wind: number) {
  const n = 7, top = PANE[1] - 20, left = PANE[0] - 34, tail = 178;
  const at = (i: number, v: number): Point => {
    const swing = v ** 1.7 * wind * (-46 + 16 * Math.sin(1.5 * t - 1.6 * v) + 5 * Math.sin(3.1 * t + i * .7));
    return [left + i * 9 + swing, lerp(top, tail - 8 * wind + 3 * Math.sin(1.5 * t + i), v)];
  };
  const edge = (i: number, up = false) => Array.from({ length: 13 }, (_, j) => at(i, (up ? 12 - j : j) / 12));
  const cloth = new Path2D();
  [...edge(0), ...edge(n, true)].forEach(p => cloth.lineTo(...p));
  cloth.closePath();
  fill(c, cloth, mix(C.card, wood, .13));
  for (let i = 1; i < n; i++) {
    const fold = new Path2D();
    edge(i).forEach(p => fold.lineTo(...p));
    line(c, fold, wash(mix(wood, C.ink, .4), i % 2 ? .3 : .16), i % 2 ? 1.6 : 4);
  }
  line(c, cloth, wash(C.ink, .6), 1.3);
}

/** Cold air from the window: long strokes that slide down and across the child. */
export function draught(c: Pen, t: number, k: number) {
  if (k <= 0) return;
  const lanes: [Point, Point, Point, Point][] = [
    [[700, 124], [650, 262], [420, 150], [40, 196]],
    [[726, 124], [720, 280], [560, 176], [330, 262]],
    [[650, 124], [560, 220], [300, 96], [30, 128]],
    [[738, 124], [780, 262], [850, 190], [950, 300]],
  ];
  lanes.forEach(([p, q, r, s], i) => {
    const on = (u: number, off: number): Point => {
      const v = 1 - u, a = v ** 3, b = 3 * v * v * u, d = 3 * v * u * u, e = u ** 3;
      return [a * p[0] + b * q[0] + d * r[0] + e * s[0], a * p[1] + b * q[1] + d * r[1] + e * s[1] + 7 * Math.sin(u * 8 - t) + off * (1 + .5 * u)];
    };
    const lead = (t * .27 + i * .37) % 1.6;
    // Three strokes travel together, the middle one ahead.
    for (const [off, late, weight] of [[0, 0, 3.4], [15, .07, 2.2], [-12, .12, 1.6]]) {
      const head = lead - late, near: Point[] = [], far: Point[] = [], n = 36;
      for (let j = 0; j <= n; j++) {
        const u = clamp(head - .48 * j / n), [x, y] = on(u, off), [x1, y1] = on(u + .01, off), l = Math.hypot(x1 - x, y1 - y);
        const w = weight * Math.sin(Math.PI * (j / n) ** .7) * Math.min(1, 6 * u, 7 * (1 - u));
        near.push([x - (y1 - y) / l * w, y + (x1 - x) / l * w]);
        far.unshift([x + (y1 - y) / l * w, y - (x1 - x) / l * w]);
      }
      const stroke = new Path2D();
      [...near, ...far].forEach(p => stroke.lineTo(...p));
      stroke.closePath();
      fill(c, stroke, wash(mix(C.membrane, C.paper, .16), .7 * k));
    }
  });
}

// ---------- the newborn ----------
// It lies on its back, head to the left. One unit is about .6 mm. The mattress is at y 0.

/** From the child's own units to the room's. */
export const CHILD = { x: 60, scale: 1.2 };
export const inRoom = ([x, y]: Point): Point => [CHILD.x + x * CHILD.scale, FLOOR + y * CHILD.scale];
/** The middle of the brown fat between its shoulder blades. */
export const FAT: Point = [284, -29];

const HEAD = backwards("M204-104C216-118 219-138 210-152C205-160 196-164 188-162C186-162 184-163 183-165C183-171 177-174 172-171C170-170 168-170 167-170C167-177 161-180 156-177C154-176 153-175 152-174C155-184 151-192 143-193C135-193 131-186 124-184C112-182 104-190 92-196C68-207 36-204 14-188C-14-168-28-134-26-98C-24-44 12-2 72 0C116 1 150-14 170-38C178-47 184-51 194-53");
const TORSO = "M186-122C192-146 214-164 246-164C286-164 314-184 362-186C408-183 440-160 462-130C500-116 526-76 520-38C515-8 494 0 464 0C434 0 414-6 380-6C346-6 320 0 282 0C248 0 224-4 208-18C194-30 184-38 168-44";
const ARM = "M238-124C266-130 292-120 312-112C310-124 304-134 297-144L327-161C343-143 365-118 369-90C371-60 346-46 320-49C294-53 264-56 246-60";
const FIST = "M297-144C285-146 276-154 276-164C268-168 268-180 276-183C272-192 280-200 288-198C292-207 306-208 311-200C322-203 332-193 330-182C337-172 334-160 327-158Z";
const BLANKET = "M351-179C390-192 430-190 462-172C492-198 540-212 574-198C608-184 614-124 634-88C664-76 694-52 692-20C691-4 680 3 664 3H370C354-42 343-120 351-179Z";
const FATS = ["M176-60C190-72 213-64 221-48C225-34 211-25 197-33C184-40 170-47 176-60Z", "M230-47C262-57 322-52 352-35C361-25 341-12 311-10C271-7 238-11 228-24C221-33 222-43 230-47Z"];

/** The same curve drawn from its other end. All the pieces run clockwise, so that they add up to one silhouette. */
function backwards(d: string) {
  const n = d.match(/-?[\d.]+/g)!.map(Number), points = n.filter((_, i) => i % 2 === 0).map((x, i) => `${x} ${n[2 * i + 1]}`).reverse();
  return `M${points[0]}C${points.slice(1).join(" ")}`;
}

interface Child {
  /** How chilled its skin is, and how far heat has spread through it from the brown fat. */
  cold: number;
  heat: number;
  /** How strongly that heat shows. */
  hot: number;
  /** How plainly the brown fat shows through the skin, and how strongly it glows. */
  fat: number;
  glow: number;
  shiver: number;
}

/** One piece of the child. It also joins the silhouette `whole`. */
function piece(c: Pen, whole: Path2D, key: string, d: string, box: Box, [dx, dy, turn]: [number, number, number?], paint: (p: Pen, shape: Path2D) => void) {
  const move = new DOMMatrix().translate(dx, dy).rotate(turn ?? 0), shape = new Path2D(d);
  whole.addPath(shape, move);
  c.save();
  c.translate(dx, dy);
  c.rotate((turn ?? 0) * TURN / 360);
  tile(c, `child-${key}`, box, p => paint(p, shape));
  c.restore();
}

const ROMPER = mix(mix(C.energy, C.proton, .2), C.paper, .68), WOOL = mix(mix(C.ok, C.membrane, .45), C.paper, .4);
/** Soft cloth filling a box, for a clip already set: light on top, pooled towards the mattress. */
function fabric(p: Pen, [l, t, r, b]: Box, ink: string, seed: number) {
  const all = new Path2D(), rand = brushRandom(seed), w = r - l, h = b - t;
  all.rect(l, t, w, h);
  fill(p, all, ink);
  bloom(p, l + w * .5, b, w * .6, h * .3, mix(ink, C.ink, .5), .3, seed);
  bloom(p, l + w * .45, t + h * .25, w * .4, h * .22, C.paper, .4, seed + 1);
  for (let i = 0; i < 6; i++) bloom(p, l + w * rand(), t + h * rand(), w * .2, h * .16, i % 2 ? mix(ink, C.ink, .3) : C.paper, .12, seed + 2 + i);
  grain(p, all, .3);
}

/** Skin: a light wash, shaded towards the mattress, with an open contour. */
function flesh(p: Pen, shape: Path2D, [l, t, r, b]: Box, seed: number, dark = 0) {
  fill(p, shape, mix(skin, skinDark, dark));
  p.save();
  p.clip(shape);
  const w = r - l, h = b - t, rand = brushRandom(seed * 77 + 3);
  p.save();
  p.filter = `blur(${h * .045 * density()}px)`;
  bloom(p, l + w * .5, b - h * .02, w * .62, h * .24, skinDark, .24, seed);
  bloom(p, l + w * .42, b, w * .6, h * .11, skinDark, .22, seed + 1);
  bloom(p, l + w * .42, t + h * .28, w * .34, h * .22, C.paper, .34, seed + 2);
  p.restore();
  for (let i = 0; i < 5; i++) bloom(p, l + w * rand(), t + h * rand(), w * .2, h * .18, i % 2 ? rosy : C.paper, i % 2 ? .1 : .14, seed + 5 + i);
  grain(p, shape, .22);
  p.restore();
}
const contour = mix(skinDark, C.ink, .3);

/** Warmth around the child, for behind it: a soft halo that widens from the brown fat as `k` grows. */
export function halo(c: Pen, t: number, k: number) {
  if (k <= 0) return;
  c.save();
  c.translate(...inRoom([lerp(FAT[0], 316, k), lerp(FAT[1], -84, k)]));
  c.scale(1, .5);
  const r = 90 + 470 * k, a = k * (.94 + .06 * Math.sin(2.1 * t));
  c.fillStyle = light(c, 0, 0, r, [[0, wash(C.energy, .62 * a)], [.55, wash(mix(ember, C.energy, .5), .4 * a)], [.8, wash(ember, .16 * a)], [1, wash(ember, 0)]]);
  c.fillRect(-r, -r, 2 * r, 2 * r);
  c.restore();
}

/** The sleeping child. `t` drives its breath. */
export function child(c: Pen, t: number, state: Child) {
  const { cold, heat, hot, shiver } = state, whole = new Path2D();
  const breath = Math.sin(t * 2.1), rise = 1 + .022 * breath;
  const shake = (i: number, size: number): Point => [shiver * size * Math.sin(41 * t + i * 2), shiver * size * .7 * Math.sin(47 * t + i)];
  c.save();
  c.translate(CHILD.x, FLOOR);
  c.scale(CHILD.scale, CHILD.scale);
  c.save();
  c.scale(1, rise);
  piece(c, whole, "torso", TORSO, [160, -190, 530, 6], [0, 0], (p, shape) => {
    flesh(p, shape, [170, -182, 520, 0], 31);
    line(p, TORSO, contour, 1.8);
    // A romper, open at the neck.
    const suit = new Path2D("M222-172C214-140 206-96 218-62C222-40 214-20 204-8L210 20H560V-220H226Z");
    p.save();
    p.clip(shape);
    p.clip(suit);
    fabric(p, [200, -190, 530, 6], ROMPER, 8);
    line(p, suit, mix(ROMPER, C.ink, .45), 3);
    line(p, "M231-170C223-138 215-98 227-64C231-42 224-22 214-6", wash(mix(ROMPER, C.ink, .4), .5), 1.3);
    p.restore();
  });
  c.restore();
  piece(c, whole, "head", HEAD, [-36, -214, 226, 8], [0, 0], headArt);
  // Colour comes to the cheek when the warmth does.
  const flush = clamp((heat - .28) / .3);
  faded(c, .55 + .45 * flush - .2 * cold, () => tile(c, "cheek", [96, -196, 220, -70], p => {
    p.save();
    p.clip(new Path2D(HEAD));
    p.filter = `blur(${10 * density()}px)`;
    for (const [r, a] of [[40, .3], [25, .3]]) bloom(p, 164, -122, r, r * .9, rosy, a, 7 + r);
    p.restore();
  }));
  // A mouth that turns up a little once it is comfortable.
  const smile = lerp(lerp(166, 172, cold), 158, flush);
  line(c, `M167-170C170-165 170-161 ${smile}-155`, mix(contour, rosy, .25), 1.8);
  brownFat(c, t, state);
  // Tucked in to the waist: a blanket over the belly and the drawn-up knees, that rises with each breath.
  const [bx, by] = shake(1, 1.6);
  c.save();
  c.scale(1, 1 + .6 * (rise - 1));
  piece(c, whole, "blanket", BLANKET, [330, -230, 710, 12], [bx, by], (p, shape) => {
    p.save();
    p.clip(shape);
    fabric(p, [340, -214, 700, 6], WOOL, 33);
    const checks = new Path2D();
    for (const [i, x] of [440, 500, 560, 620].entries()) checks.addPath(new Path2D(`M${x} -230C${x - 14 + i * 4} -150 ${x + 2 + i * 5} -70 ${x + 14 + i * 5} 10`));
    for (const y of [-136, -84, -32]) checks.addPath(new Path2D(`M340 ${y}C430 ${y - 10} 520 ${y - 34} 580 ${y - 20}S660 ${y + 24} 710 ${y + 30}`));
    line(p, checks, wash(C.paper, .5), 7);
    line(p, "M470-150C500-120 512-70 508-14M560-168C574-130 580-80 610-40M424-60C440-40 446-20 446-4", wash(mix(WOOL, C.ink, .5), .4), 2);
    p.restore();
    line(p, shape, mix(WOOL, C.ink, .55), 1.9);
    const hem = new Path2D("M351-179C343-120 354-42 370 2H402C386-42 376-124 386-188C373-187 361-184 351-179Z");
    fill(p, hem, mix(WOOL, C.paper, .5));
    grain(p, hem, .3);
    line(p, hem, mix(WOOL, C.ink, .5), 1.6);
  });
  c.restore();
  const [sx, sy] = shake(0, 1.7), hand: [number, number] = [sx + 1.6 * Math.sin(t * .9), sy - 3.6 * breath];
  piece(c, whole, "fist", FIST, [262, -212, 340, -138], hand, (p, shape) => {
    flesh(p, shape, [270, -206, 333, -146], 52);
    line(p, shape, contour, 1.7);
    line(p, "M276-164C283-166 290-165 296-162M276-183C284-184 291-182 297-178M288-198C294-196 299-192 302-187", wash(contour, .8), 1.4);
    const thumb = new Path2D("M330-166C322-160 308-162 303-170C300-178 308-183 315-179C321-176 328-176 332-178");
    fill(p, thumb, mix(skin, rosy, .1));
    line(p, thumb, contour, 1.5);
  });
  piece(c, whole, "arm", ARM, [228, -170, 384, -42], hand, (p, shape) => {
    p.save();
    p.clip(shape);
    fabric(p, [234, -168, 380, -42], ROMPER, 15);
    line(p, "M292-133C303-134 320-141 334-153", mix(ROMPER, C.ink, .4), 1.5);
    p.restore();
    line(p, ARM, mix(ROMPER, C.ink, .55), 1.8);
    line(p, "M311-112C318-107 326-104 335-105M330-96C340-94 350-98 358-106", wash(mix(ROMPER, C.ink, .5), .7), 1.4);
    // The arm grows out of the shoulder without a seam.
    const g = p.createLinearGradient(244, 0, 296, 0);
    g.addColorStop(0, "#000");
    g.addColorStop(1, "#0000");
    p.globalCompositeOperation = "destination-out";
    p.fillStyle = g;
    p.fillRect(220, -180, 76, 150);
  });
  // The chill lies on all of it, and the heat spreads through all of it, as on one body.
  if (cold > 0) fill(c, whole, wash(chill, .13 * cold));
  if (heat > 0) {
    const edge = clamp(1 - heat * .5, .5, 1);
    c.fillStyle = light(c, ...FAT, 40 + 760 * heat, [[0, wash(mix(ember, C.energy, .3), .72 * hot)], [.25, wash(ember, .52 * hot)], [.72 * edge + .1, wash(ember, .34 * hot)], [1, wash(ember, 0)]]);
    c.fill(whole);
  }
  c.restore();
}

function headArt(p: Pen, shape: Path2D) {
  flesh(p, shape, [-26, -208, 216, 0], 23);
  p.save();
  p.clip(shape);
  p.restore();
  // The contour stops where head becomes neck.
  line(p, HEAD, contour, 1.8);
  // The cheek hangs full over the corner of the jaw.
  line(p, "M178-92C189-90 199-94 204-104", wash(contour, .5), 1.4);
  const ear = new Path2D("M132-78C124-92 102-96 94-83C89-71 101-60 115-62C128-64 138-68 132-78Z");
  fill(p, ear, mix(skin, rosy, .16));
  line(p, ear, contour, 1.6);
  line(p, "M124-79C114-87 102-86 100-78C99-72 107-69 114-71", wash(contour, .55), 1.3);
  // One eye, shut, low on the face and wide.
  line(p, "M121-161C131-156 133-138 124-128", mix(contour, C.ink, .5), 2.6);
  for (let i = 0; i < 6; i++) {
    const u = i / 5, y = lerp(-156, -132, u), x = 126.5 + 2.6 * Math.sin(Math.PI * u);
    line(p, `M${x} ${y}q4 ${lerp(-2, 2, u)} 7 ${lerp(-1, 5, u)}`, wash(C.ink, .65), 1);
  }
  // A brow that is no more than a soft stroke.
  line(p, "M111-158C107-151 107-143 110-136", wash(hair, .3), 3.2);
  // A knitted cap with a rolled brim.
  const cap = new Path2D("M142-210C110-178 86-142 83-94C81-52 88-22 104 14H-60V-220Z"), brim = "M139-203C108-174 84-140 81-94C79-54 86-24 101 8";
  p.save();
  p.clip(shape);
  p.save();
  p.clip(cap);
  fabric(p, [-40, -210, 150, 10], WOOL, 21);
  const knit = new Path2D();
  for (let i = 0; i < 11; i++) knit.addPath(new Path2D(`M${128 - i * 15} -214C${96 - i * 14} -178 ${72 - i * 14} -142 ${69 - i * 14} -94C${67 - i * 14} -52 ${74 - i * 14} -22 ${90 - i * 14} 14`));
  line(p, knit, wash(mix(WOOL, C.ink, .45), .45), 1.5);
  p.restore();
  line(p, brim, mix(WOOL, C.ink, .5), 19);
  line(p, brim, mix(WOOL, C.paper, .4), 15.5);
  for (let i = 0; i < 26; i++) {
    const u = i / 25, v = 1 - u, x = v ** 3 * 139 + 3 * v * v * u * 98 + 3 * v * u * u * 72 + u ** 3 * 96, y = lerp(-200, 4, u);
    line(p, `M${x - 7} ${y - 3}l14 5`, wash(mix(WOOL, C.ink, .4), .4), 1.3);
  }
  p.restore();
  line(p, HEAD, wash(contour, .6), 1.4);
  dot(p, 149, -181, 1.4, contour);
}

/** Brown fat at the nape and between the shoulder blades, seen through the skin. */
function brownFat(c: Pen, t: number, { fat, glow }: Child) {
  if (fat <= 0) return;
  const beat = .88 + .12 * Math.sin(2.4 * t);
  for (const [x, y, rx, ry] of [[199, -48, 62, 46], [290, -29, 128, 52]]) {
    c.save();
    c.translate(x, y);
    c.scale(rx, ry);
    c.fillStyle = light(c, 0, 0, 1, [[0, wash(ember, .85 * glow * beat)], [.5, wash(C.energy, .42 * glow * beat)], [1, wash(C.energy, 0)]]);
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  faded(c, fat, () => tile(c, "fat", [160, -80, 370, 0], p => {
    const rand = brushRandom(19);
    FATS.forEach((d, i) => {
      const shape = new Path2D(d);
      fill(p, shape, brown);
      p.save();
      p.clip(shape);
      // Lobules, each a handful of cells.
      for (let j = 0; j < 260; j++) {
        const x = 165 + 200 * rand(), y = -76 + 70 * rand(), r = 4 + 3.4 * rand();
        dot(p, x, y, r, mix(brown, rand() > .5 ? C.paper : C.proton, .1 + .28 * rand()));
        p.beginPath();
        p.arc(x, y, r, 0, TURN);
        p.strokeStyle = wash(mix(brown, C.ink, .6), .5);
        p.lineWidth = .7;
        p.stroke();
      }
      bloom(p, i ? 320 : 208, i ? -14 : -34, i ? 60 : 24, 12, mix(brown, C.ink, .4), .3, 9);
      p.restore();
      line(p, shape, mix(brown, C.ink, .5), 1.6);
    });
  }));
}

// ---------- brown fat, close up ----------

/** The mitochondrion the camera dives into. */
export const TARGET = { x: 556, y: 290, length: 120, angle: -.12 };
/** The place on its inner membrane where the dive ends. */
export const SPOT: Point = [TARGET.x + 4, TARGET.y - 22];

const MITO: Box = [-128, -70, 128, 70];
/** A mitochondrion, `length` long: a smooth outer membrane and an inner one folded over and over. */
export function mitochondrion(c: Pen, x: number, y: number, length: number, angle: number, kind = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(length / 240, length / 240);
  tile(c, `mito-${kind}`, MITO, p => {
    const rand = brushRandom(31 + kind * 17), outer = new Path2D(), inner = new Path2D();
    outer.roundRect(-119, -60, 238, 120, 60);
    fill(p, outer, mix(ember, C.paper, .66));
    // Folds reach in from both sides by turns.
    const n = 9, half = 50, end = 58;
    inner.moveTo(-end, -half);
    for (let i = 0; i < n; i++) {
      const x = -end + 12 + i * (2 * end - 6) / n, deep = -half + 60 + 26 * rand();
      inner.lineTo(x - 5, -half);
      inner.bezierCurveTo(x - 1, -half + 8, x - 3, deep, x + 1, deep);
      inner.bezierCurveTo(x + 5, deep, x + 2, -half + 8, x + 6, -half);
    }
    inner.lineTo(end, -half);
    inner.arc(end, 0, half, -TURN / 4, TURN / 4);
    for (let i = 0; i < n; i++) {
      const x = end - 5 - i * (2 * end - 6) / n, deep = half - 34 - 26 * rand();
      inner.lineTo(x + 5, half);
      inner.bezierCurveTo(x + 1, half - 8, x + 3, deep, x - 1, deep);
      inner.bezierCurveTo(x - 5, deep, x - 2, half - 8, x - 6, half);
    }
    inner.lineTo(-end, half);
    inner.arc(-end, 0, half, TURN / 4, TURN * .75);
    inner.closePath();
    fill(p, inner, mix(brown, C.paper, .34));
    p.save();
    p.clip(inner);
    bloom(p, 40, 24, 80, 30, brown, .5, 3 + kind);
    bloom(p, -60, -20, 60, 30, C.paper, .2, 8 + kind);
    grain(p, inner, .5);
    p.restore();
    line(p, inner, mix(brown, C.ink, .42), 3);
    line(p, outer, mix(brown, C.ink, .55), 4);
  });
  c.restore();
}

/** Brown fat under the microscope: cells crammed with mitochondria among small drops of fat. */
export function tissue(c: Pen) {
  tile(c, "tissue", [-240, -135, 1200, 675], tissueArt);
  mitochondrion(c, TARGET.x, TARGET.y, TARGET.length, TARGET.angle);
}

function tissueArt(p: Pen) {
  p.fillStyle = mix(brown, C.ink, .3);
  p.fillRect(-240, -135, 1440, 810);
  const rand = brushRandom(43), middle: Point = [480, 268], far = 440;
  const centres: Point[] = [middle];
  for (let i = 0; i < 6; i++) centres.push([middle[0] + far * Math.cos(i * TURN / 6), middle[1] + far * Math.sin(i * TURN / 6)]);
  for (const s of [-1, 1]) for (const v of [-1, 1]) centres.push([middle[0] + s * 1.5 * far, middle[1] + v * far * Math.sin(TURN / 6)]);
  centres.forEach(([x, y], n) => {
    // Neighbours share their corners.
    const shape = new Path2D(), r = far / Math.sqrt(3);
    const corners = Array.from({ length: 6 }, (_, i): Point => {
      const a = (i + .5) * TURN / 6, u = x + r * Math.cos(a), v = y + r * Math.sin(a);
      return [u + 16 * Math.sin(u * .021 + v * .013) - (u - x) * .018, v + 16 * Math.cos(v * .017 - u * .011) - (v - y) * .018];
    });
    const [first, last] = [corners[0], corners[5]];
    shape.moveTo((first[0] + last[0]) / 2, (first[1] + last[1]) / 2);
    corners.forEach((q, i) => shape.arcTo(...q, ...corners[(i + 1) % 6], 58));
    shape.closePath();
    fill(p, shape, mix(brown, C.paper, .62));
    p.save();
    p.clip(shape);
    for (let i = 0; i < 7; i++) bloom(p, x + r * (rand() * 2 - 1), y + r * (rand() * 2 - 1), 110, 80, i % 2 ? brown : ember, .16, 90 + i + n * 9);
    grain(p, shape, .5);
    const taken: [number, number, number][] = [];
    const free = (px: number, py: number, pr: number) => taken.every(([tx, ty, tr]) => Math.hypot(px - tx, py - ty) > pr + tr);
    const nucleus: Point = [x - 70, y - 52];
    taken.push([...nucleus, 50]);
    if (!n) taken.push([TARGET.x, TARGET.y, 32], [TARGET.x - 34, TARGET.y + 4, 30], [TARGET.x + 34, TARGET.y - 4, 30]);
    const core = new Path2D();
    core.ellipse(...nucleus, 46, 42, .3, 0, TURN);
    fill(p, core, mix(C.machine, C.paper, .5));
    p.save();
    p.clip(core);
    for (let i = 0; i < 7; i++) bloom(p, nucleus[0] + 60 * (rand() - .5), nucleus[1] + 60 * (rand() - .5), 20, 14, C.machine, .36, 50 + i);
    grain(p, core, .6);
    p.restore();
    line(p, core, mix(C.machine, C.ink, .5), 2);
    for (let i = 0, got = 0; i < 400 && got < 12; i++) {
      const a = rand() * TURN, q = r * Math.sqrt(rand()) * .9, s = 12 + 15 * rand(), px = x + q * Math.cos(a), py = y + q * Math.sin(a);
      if (!free(px, py, s + 2)) continue;
      got++;
      taken.push([px, py, s]);
      dot(p, px, py, s, mix(C.oil, C.paper, .5));
      bloom(p, px + s * .2, py + s * .25, s * .55, s * .45, C.oil, .4, 9 + i);
      p.beginPath();
      p.arc(px, py, s, 0, TURN);
      p.strokeStyle = mix(C.oil, C.ink, .5);
      p.lineWidth = 1.6;
      p.stroke();
    }
    // Then as many mitochondria as will go in.
    for (let i = 0; i < 9000; i++) {
      const a = rand() * TURN, q = r * Math.sqrt(rand()) * .95, l = 60 + 26 * rand(), b = rand() * TURN, px = x + q * Math.cos(a), py = y + q * Math.sin(a);
      const u = Math.cos(b) * l * .27, v = Math.sin(b) * l * .27, s = l * .235;
      if (!free(px, py, s) || !free(px - u, py - v, s) || !free(px + u, py + v, s)) continue;
      taken.push([px, py, s], [px - u, py - v, s], [px + u, py + v, s]);
      mitochondrion(p, px, py, l, b, 1 + i % 3);
    }
    p.restore();
    line(p, shape, mix(brown, C.ink, .62), 3);
  });
}
