// What the climb is painted with: the valley seen from its lowest ground, the green
// seats that catch the light, sugar, and the leaf and the person of the last picture.
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, camera, clamp, faded, lerp, mix, wash } from "../kit";
import { electron } from "../membrane";
import { body, outline } from "./scale-body";

export type Point = [x: number, y: number];
const TURN = 2 * Math.PI;
const stone = mix(C.ok, C.electron, .51), leafInk = mix(C.ok, C.ink, .62);
const whole = (c: Pen, key: string, paint: (p: Pen) => void) => c.drawImage(cached(key, () => plate(960, 540, paint)), 0, 0, 960, 540);

// ---------- the valley ----------

/** Heights of the ground, from the water up. */
export const LOW = 440, LEDGE = 196, STEP_A = 240, STEP_B = 284, SECOND = 328, TOP = 140;
const rim = new Path2D(`M-5 ${LOW}H64Q74 ${LOW} 79 452C92 506 212 506 225 452Q229 ${LOW} 239 ${LOW}H316Q321 ${LOW} 320 434L316 372 319 322 315 262 318 ${LEDGE}
  H430l-2 21 2 ${STEP_A - LEDGE - 21}H530l2 24 -2 ${STEP_B - STEP_A - 24}H630l-2 19 2 ${SECOND - STEP_B - 19}H752Q757 ${SECOND} 757 322L760 262 755 206 758 ${TOP}H966`);
const mass = new Path2D(rim);
mass.lineTo(966, 545);
mass.lineTo(-5, 545);
mass.closePath();

/** Hills that dissolve into the paper. Only the near ground has a hard edge. */
export function valley(c: Pen) {
  whole(c, "valley", p => {
    const rand = brushRandom(83);
    bloom(p, 250, 30, 380, 96, C.energy, .13, 17);
    bloom(p, 760, 40, 280, 70, C.electron, .1, 14);
    for (let j = 0; j < 3; j++) {
      const hill = new Path2D();
      for (let x = 0; x <= 970; x += 4) {
        const y = 250 + j * 66 - 84 * ((x - 420) / 420) ** 2;
        hill.lineTo(x, y + 31 * Math.cos(x / 55 + j * 3 + 2) + 11 * Math.sin(x / 19 + j) + 6 * rand());
      }
      hill.lineTo(970, 540);
      hill.lineTo(0, 540);
      p.save();
      p.clip(hill);
      fill(p, hill, C.paper);
      for (let i = 0; i < 28; i++) bloom(p, 960 * rand(), 120 + j * 81 + rand() * 140, 70 + rand() * 130, 65 + rand() * 110, i % 2 ? stone : C.machine, .022 + j * .009, i + 7);
      grain(p, hill, .14 + .029 * j);
      p.restore();
    }
  });
  whole(c, "ground", p => {
    p.save();
    p.clip(mass);
    fill(p, mass, mix(C.paper, stone, .34));
    const rand = brushRandom(57);
    for (let i = 0; i < 96; i++) bloom(p, 960 * rand(), 190 + 350 * rand(), rand() * 110 + 27, rand() * 100 + 40, [stone, C.ink, C.energy, C.ok, C.paper][i % 5], .05 + rand() * .13, 55 + i);
    for (const x0 of [322, 762]) for (let k = 0; k < 15; k++) {
      const x = x0 + k * k * .75 + 3;
      line(p, `M${x} ${x0 > 500 ? 146 : 202}l2 60 -5 19 6 4 -6 94 5 34 -4 7 3 120`, wash(C.ink, .05 + rand() * .2), .5 + rand());
    }
    // Quiet ground where a name will stand.
    for (let i = 0; i < 4; i++) bloom(p, 280, 476, 92 - i * 12, 42 - i * 6, C.paper, .24, 95 + i * 6);
    for (let i = 0; i < 4; i++) bloom(p, 862, 196, 118 - i * 17, 62 - i * 9, C.paper, .27, 31 + i * 6);
    line(p, rim, wash(mix(C.paper, C.energy, .39), .9), 13);
    grain(p, mass, .55);
    p.restore();
    const pool = new Path2D("M70 446C86 506 218 506 234 446Z");
    p.save();
    p.clip(pool);
    fill(p, pool, mix(C.water, C.electron, .2));
    bloom(p, 150, 486, 66, 30, C.electron, .3, 5);
    bloom(p, 112, 458, 40, 12, C.paper, .5, 9);
    grain(p, pool, .3);
    p.restore();
    line(p, "M76 447Q150 451 228 447", mix(C.electron, C.ink, .3), 1.8);
    line(p, rim, C.ink, 2.35);
  });
}

/** The dam as a small sign: a lake behind a wall. Its floor, the wall's crest, and how high the lake stands when it is `full`. */
export const POND = { left: 432, wall: 560, floor: 452, crest: 356 };
export const lakeAt = (full: number) => lerp(POND.floor - 14, POND.crest + 12, full);
export function pond(c: Pen, t: number, full: number) {
  const { left, wall, floor, crest } = POND, y = lakeAt(full), lake = new Path2D(`M${left} ${floor}V${y}`);
  whole(c, "pond-ground", p => {
    p.save();
    p.clip(mass);
    for (let i = 0; i < 5; i++) bloom(p, 512, 404, 150 - i * 12, 78 - i * 7, C.paper, .5, 31 + i * 6);
    p.restore();
  });
  for (let x = left; x <= wall + 6; x += 6) lake.lineTo(x, y + 1.6 * Math.sin(x / 15 + 2 * t));
  lake.lineTo(wall + 6, floor);
  lake.closePath();
  fill(c, lake, mix(C.membrane, C.water, .25));
  whole(c, "pond-wall", p => {
    const d = new Path2D(`M${wall} ${crest}H${wall + 16}L${wall + 46} ${floor}H${wall}Z`);
    fill(p, d, mix(C.machine, C.paper, .35));
    grain(p, d, .5);
    line(p, d, C.ink, 2.6);
    line(p, `M${left} ${crest + 4}V${floor}H${wall + 74}`, C.ink, 2.6);
  });
}

// ---------- light ----------

/** Sunlight all falls the same way. */
export const SLANT = .215;
/** Sunbeams that end on a seat at (x, y), half `w` wide there. */
export function beam(c: Pen, x: number, y: number, w: number, k: number) {
  if (k <= 0) return;
  faded(c, k, () => {
    const top = -20, dx = (y - top) * SLANT;
    const g = c.createLinearGradient(x - dx, top, x, y);
    g.addColorStop(0, wash(C.energy, .16));
    g.addColorStop(1, wash(C.energy, .4));
    c.fillStyle = g;
    c.fill(new Path2D(`M${x - dx - w * .8} ${top}L${x - w} ${y}Q${x} ${y + w * .3} ${x + w} ${y}L${x - dx + w * .8} ${top}Z`));
    for (const [u, a] of [[-.66, .5], [-.2, .8], [.32, .6], [.74, .4]]) line(c, `M${x - dx + u * w * .8} ${top}L${x + u * w} ${y - 3}`, wash(mix(C.energy, C.paper, .35), a), w * .07);
  });
}

/** One helping of light: a short wave that travels down its beam, `u` from 0 to 1. */
export function photon(c: Pen, x: number, y: number, size: number, u: number) {
  if (u <= 0 || u >= 1) return;
  const run = y + 20, wave = new Path2D();
  c.save();
  c.translate(x, y);
  c.rotate(-Math.atan(SLANT));
  c.translate(0, -run * 1.02 * (1 - u));
  for (let i = 0; i <= 40; i++) {
    const s = i / 40;
    wave.lineTo(size * .3 * Math.sin(s * 5.5 * Math.PI + u * 30) * Math.sin(Math.PI * s), -size * 2.1 * s);
  }
  line(c, wave, C.paper, size * .5);
  line(c, wave, mix(C.energy, C.ink, .42), size * .27);
  line(c, wave, mix(C.energy, C.paper, .12), size * .15);
  c.restore();
}

/** Short strokes that leap from the place light has struck, `k` from 0 to 1. */
export function burst(c: Pen, x: number, y: number, size: number, k: number) {
  if (k <= 0 || k >= 1) return;
  const d = Array.from({ length: 11 }, (_, i) => {
    const a = Math.PI * (1.04 + .92 * i / 10), r0 = size * (.5 + .6 * k), r1 = size * (.62 + (i % 2 ? .75 : 1.05) * k ** .6);
    return `M${x + r0 * Math.cos(a)} ${y + r0 * Math.sin(a) * .8}L${x + r1 * Math.cos(a)} ${y + r1 * Math.sin(a) * .8}`;
  }).join("");
  faded(c, (1 - k) * 1.6, () => {
    line(c, d, mix(C.energy, C.ink, .35), size * .09);
    line(c, d, C.energy, size * .055);
  });
}

/**
 * A chlorophyll, four green lobes round a pale heart, lying flat like a drum skin.
 * (x, y) is where an electron sits, `size` its width and `press` how far it is pushed down.
 */
export function chlorophyll(c: Pen, x: number, y: number, size: number, press: number, lit: number) {
  c.save();
  c.translate(x, y + size * .1 * press);
  c.scale(size / 200 * (1 + .1 * press), size / 200 * (1 - .28 * press));
  const paint = (bright: boolean) => cached(`chlorophyll-${bright}`, () => plate(230, 120, p => {
    p.translate(115, 60);
    const flat = (d: string, turn: number) => { const s = new Path2D(); s.addPath(new Path2D(d), new DOMMatrix().scale(1, .46).rotate(turn)); return s; };
    const base = bright ? mix(C.ok, C.energy, .3) : C.ok, ink = mix(C.ok, C.ink, .66);
    const lobe = "M-16-20C-34-34-40-62-26-84Q-12-104 10-98C34-94 40-66 30-46Q24-30 14-20Z";
    for (const turn of [45, 315, 225, 135]) {
      const s = flat(lobe, turn), thick = new Path2D();
      thick.addPath(s, new DOMMatrix().translate(0, 9));
      fill(p, thick, mix(base, C.ink, .45));
      line(p, thick, ink, 2.6);
      fill(p, s, mix(base, C.paper, bright ? .42 : .2));
      p.save();
      p.clip(s);
      const a = (turn - 90) * Math.PI / 180, px = 66 * Math.cos(a), py = 30 * Math.sin(a);
      bloom(p, px + 10, py + 6, 34, 15, base, .7, turn);
      bloom(p, px - 12, py - 6, 20, 8, C.paper, .35, turn + 3);
      const cuts = new Path2D();
      for (let i = -110; i < 110; i += 6) { cuts.moveTo(i, -50); cuts.lineTo(i + 16, 50); }
      grain(p, s, .5);
      p.restore();
      hatch(p, s, cuts, wash(ink, .3));
      line(p, s, ink, 2.6);
    }
    const heart = flat("M34 0A34 34 0 1 1-34 0A34 34 0 1 1 34 0Z", 0);
    fill(p, heart, mix(base, C.paper, .74));
    line(p, heart, ink, 2.6);
  }));
  c.drawImage(paint(false), -115, -60, 230, 120);
  faded(c, lit, () => c.drawImage(paint(true), -115, -60, 230, 120));
  c.restore();
}

// ---------- tokens ----------

export const SLOTS: Point[] = [[-.4, -.36], [.4, -.36], [-.4, .4], [.4, .4]];
/** Sugar: a ring of five dark carbons and one red oxygen, `size` from its middle to a corner, with room for four electrons. */
export function sugar(c: Pen, x: number, y: number, size: number, held: readonly number[], closed = 1) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  const corner = (i: number, away = 0): Point => [(1 + away) * Math.sin(i * TURN / 6), -(1 + away) * Math.cos(i * TURN / 6)];
  const ring = new Path2D();
  // It stands open at the upper left until its last electron is in.
  for (let i = 0; i < 6; i++) ring.lineTo(...corner(i));
  const [ax, ay] = corner(5), [bx, by] = corner(6);
  if (closed > .99) ring.closePath();
  else ring.lineTo(lerp(ax, bx, closed), lerp(ay, by, closed)), ring.moveTo(ax, ay);
  if (closed > .5) faded(c, 2 * closed - 1, () => { const inside = new Path2D(); for (let i = 0; i < 6; i++) inside.lineTo(...corner(i)); fill(c, inside, wash(mix(C.energy, C.paper, .62), .92)); });
  line(c, ring, mix(C.energy, C.ink, .62), .3);
  line(c, ring, C.energy, .19);
  for (let i = 0; i < 6; i++) {
    const [cx, cy] = corner(i), ink = i === 1 ? C.selfish : mix(C.ink, C.dead, .35);
    dot(c, cx, cy, .225, mix(ink, C.ink, .62));
    dot(c, cx, cy, .165, i === 1 ? ink : mix(ink, C.paper, .1));
  }
  c.restore();
  held.forEach((k, i) => faded(c, k, () => electron(c, x + SLOTS[i][0] * size, y + SLOTS[i][1] * size, size * .33)));
}

/** The same stairs, standing in the leaf. `top` to `foot` are where feet stand on them, `edge` is a tread's half width. */
export function block(c: Pen, treads: Point[], floor: number, edge: number) {
  const mid = (i: number) => (treads[i][0] + treads[i + 1][0]) / 2, last = treads.length - 1;
  let d = `M${treads[0][0] - edge} ${floor}V${treads[0][1]}`;
  for (let i = 0; i < last; i++) d += `H${mid(i)}V${treads[i + 1][1]}`;
  d += `H${treads[last][0] + edge * 1.2}V${floor}Z`;
  const shape = new Path2D(d);
  fill(c, shape, wash(mix(mix(C.ok, C.electron, .25), C.ink, .3), .42));
  grain(c, shape, .5);
  line(c, shape, C.ink, 2.2);
}

// ---------- the leaf ----------

const BASE: Point = [112, 446], LEAN = 28 * Math.PI / 180;
const BLADE = "M0-22C-26 22-108 34-142-46C-172-134-112-282-44-372C-24-402-9-438 3-474C9-438 24-404 46-374C116-286 170-138 141-46C108 34 26 22 0-22Z";
/** The leaf whole, its tip towards the upper right. Painted once, with a calm light middle. */
export function leaf(c: Pen) {
  c.save();
  c.translate(...BASE);
  c.rotate(LEAN);
  c.drawImage(cached("leaf", () => plate(400, 700, p => {
    p.translate(200, 520);
    const blade = new Path2D(BLADE), rand = brushRandom(29), light = mix(C.ok, C.energy, .16);
    const stem = "M0-24C-2 30 26 84 82 150";
    line(p, stem, leafInk, 12);
    line(p, stem, mix(light, C.paper, .3), 7.5);
    fill(p, blade, mix(light, C.paper, .56));
    p.save();
    p.clip(blade);
    for (let i = 0; i < 26; i++) {
      const y = -440 + 460 * rand(), side = i % 2 ? 1 : -1;
      bloom(p, side * (70 + 80 * rand()), y, 34 + 44 * rand(), 40 + 56 * rand(), i % 3 ? C.ok : mix(C.ok, C.electron, .4), .1 + .12 * rand(), 11 + i);
    }
    bloom(p, -20, -210, 74, 150, C.paper, .34, 61);
    bloom(p, 30, -120, 80, 70, mix(C.energy, C.paper, .5), .3, 67);
    const net = new Path2D(), veins = new Path2D();
    for (const side of [-1, 1]) for (let i = 0; i < 9; i++) {
      const y = -34 - i * 45, reach = 158 - i * 7, rise = 62 + i * 5;
      veins.moveTo(0, y);
      veins.bezierCurveTo(side * reach * .4, y - rise * .18, side * reach * .75, y - rise * .5, side * reach, y - rise * 1.25);
      for (let j = 1; j < 11; j++) {
        const u = j / 11, x = side * reach * u, v = y - rise * (.2 * u + .95 * u * u);
        net.moveTo(x, v);
        net.quadraticCurveTo(x + side * 7 * rand() - 3, v - 22, x + side * (8 - 13 * rand()), v - 43);
      }
    }
    line(p, net, wash(leafInk, .16), .7);
    line(p, veins, wash(leafInk, .3), 3);
    line(p, veins, mix(light, C.paper, .74), 1.7);
    line(p, "M0 20C-3-120 5-300 3-474", wash(leafInk, .5), 6.4);
    line(p, "M0 20C-3-120 5-300 3-474", mix(light, C.paper, .72), 4);
    grain(p, blade, .6);
    p.restore();
    line(p, blade, leafInk, 2.6);
  })), -200, -520, 400, 700);
  c.restore();
}

// ---------- the person ----------

/** The body of the film's opening, facing the leaf. */
const S = 1.3, X = 1365, Y = -19;
const inBody = (c: Pen, paint: () => void) => { c.save(); c.translate(X, Y); c.scale(-S, S); paint(); c.restore(); };
export const FLOORS = [304, 343, 382, 421];
const EDGES = [735, 770, 805];
/** One cell of the body, much enlarged: the food's electrons walk down their stairs in here. */
export const CELL = { x: 762, y: 362, r: 112 };
/** Where it lies in the body. */
const HOME: Point = [892, 392];
/** From the mouth, across the throat and down behind the windpipe. */
const GULLET = "M702 159C726 155 752 158 770 178C790 200 797 214 799 262";
const room = new Path2D();
room.arc(CELL.x, CELL.y, CELL.r, 0, TURN);
const floors = `M640 ${FLOORS[0]}H${EDGES[0]}V${FLOORS[1]}H${EDGES[1]}V${FLOORS[2]}H${EDGES[2]}V${FLOORS[3]}H890`;

/** The person, windpipe in front and food pipe behind it, with one cell drawn large before the body. */
export function person(c: Pen, breath: number, mouth: number, zoom: number) {
  inBody(c, () => {
    body(c, { breath, airway: 1, zoom: S * zoom });
    if (mouth > 0) {
      c.save();
      c.clip(outline(breath));
      c.beginPath();
      c.ellipse(511, 137.6, 7, 4.6 * mouth, 0, 0, TURN);
      c.fillStyle = mix(C.selfish, C.ink, .6);
      c.fill();
      c.restore();
    }
  });
  camera(c, 480, 270, 1, () => {
    line(c, GULLET, mix(C.selfish, C.ink, .45), 10.4);
    line(c, GULLET, mix(C.selfish, C.paper, .62), 7.8);
    // Which bit of the body it is that we see so large.
    const [hx, hy] = HOME, spot = new Path2D(), rays = `M${hx - 3} ${hy - 7}L${CELL.x + CELL.r * .8} ${CELL.y - CELL.r * .6}M${hx - 3} ${hy + 7}L${CELL.x + CELL.r * .82} ${CELL.y + CELL.r * .57}`;
    spot.arc(hx, hy, 7, 0, TURN);
    for (const d of [rays, spot]) line(c, d, C.paper, 4.4), line(c, d, C.ink, 1.6);
    c.drawImage(cached("room", () => plate(240, 240, p => {
      p.translate(-642, -242);
      const warm = mix(C.selfish, C.energy, .4), below = new Path2D(`${floors}V490H640Z`);
      p.save();
      p.clip(room);
      fill(p, room, mix(C.paper, warm, .1));
      bloom(p, 820, 300, 60, 50, C.energy, .14, 4);
      bloom(p, 720, 285, 40, 30, C.paper, .5, 6);
      const nucleus = new Path2D();
      nucleus.ellipse(823, 326, 19, 17, .3, 0, TURN);
      fill(p, nucleus, mix(C.machine, C.paper, .5));
      bloom(p, 828, 331, 11, 9, C.machine, .5, 9);
      line(p, nucleus, mix(C.machine, C.ink, .45), 1.4);
      p.clip(below);
      fill(p, below, mix(C.paper, warm, .42));
      const rand = brushRandom(37);
      for (let i = 0; i < 26; i++) bloom(p, 660 + 200 * rand(), 310 + 160 * rand(), 14 + 34 * rand(), 12 + 26 * rand(), [warm, C.selfish, C.paper, C.energy][i % 4], .08 + .12 * rand(), 3 + i);
      line(p, floors, wash(mix(C.paper, C.energy, .5), .9), 6);
      p.restore();
      grain(p, room, .4);
      p.save();
      p.clip(room);
      line(p, floors, C.ink, 1.5);
      p.restore();
      // Its membrane: two dark lines with a pale one between.
      line(p, room, mix(C.membrane, C.ink, .5), 6.4);
      line(p, room, mix(C.membrane, C.paper, .5), 3.6);
    })), 642, 242, 240, 240);
  });
}

/** Sky for the last picture: sun on the leaf's side, warm air on yours. */
export function air(c: Pen) {
  whole(c, "air", p => {
    p.fillStyle = C.paper;
    p.fillRect(0, 0, 960, 540);
    bloom(p, 60, 20, 330, 200, C.energy, .2, 7);
    bloom(p, 480, 300, 300, 190, C.electron, .09, 12);
    bloom(p, 500, 180, 230, 100, C.electron, .06, 15);
    bloom(p, 900, 420, 230, 210, mix(C.selfish, C.energy, .5), .1, 21);
    bloom(p, 120, 470, 260, 120, C.ok, .12, 25);
    const all = new Path2D("M0 0H960V540H0Z");
    grain(p, all, .16);
  });
}

/** Small gold strokes under a tread: energy given up there. */
export function given(c: Pen, x: number, y: number, size: number, k: number) {
  if (k <= 0 || k >= 1) return;
  const d = [-1, 0, 1].map(i => `M${x + i * size * .55} ${y + size * (.35 + .6 * k)}l${i * size * .22} ${size * .5}`).join("");
  faded(c, clamp(2 - 2 * k), () => {
    line(c, d, C.paper, size * .42);
    line(c, d, mix(C.energy, C.ink, .2), size * .2);
  });
}
