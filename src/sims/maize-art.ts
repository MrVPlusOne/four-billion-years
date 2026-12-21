// Ink and washes stay attached to the growing kernel. The same surface
// coordinates describe a cell, its descendants and the site under a finger.
import { C, easeInOut, mix, wash } from "./lib";
import { bloom, brushRandom, fill, grain, hatch, line, plate, type Pen } from "./illustration";
import { DEPTH, layers, type Point } from "./maize-model";

const umber = mix(C.energy, C.ink, 0.57);
const honey = mix(C.energy, C.proton, 0.34);
const tip = new Path2D("M-29 107Q-13 104 0 107Q13 104 28 107Q23 117 -1 117Q-25 117 -29 107");
const tipColour = mix(honey, C.paper, 0.63);
const plum = mix(mix(C.selfish, C.membrane, 0.47), C.ink, 0.23);

function bend(x: number, y: number): Point {
  const f = Math.max(0, 1 - (x * x + y * y) / 12321);
  const ripple = (a: number, b: number) =>
    f * (4.8 * Math.sin(0.073 * a + 0.017 * b) + 1.4 * Math.sin(0.21 * a - 0.035 * b) + 0.35 * Math.sin(0.49 * a));
  const crown = Math.max(0, -y / 111) ** 5;
  return [
    x * (1 - 0.0024 * y) + 0.042 * y + ripple(y, x),
    y + crown * (5 * Math.cos(x / 29) + 1.4 * Math.sin(x / 12)) + ripple(x, -y),
  ];
}

function edge(path: Path2D, [x, y]: Point, [u, v]: Point) {
  const n = Math.ceil(Math.hypot(u - x, v - y) / 2);
  for (let j = 1; j <= n; j++) path.lineTo(...bend(x + (u - x) * j / n, y + (v - y) * j / n));
}

function contour(points: Point[]) {
  const path = new Path2D();
  path.moveTo(...bend(...points[0]));
  for (let i = 0; i < points.length; i++) edge(path, points[i], points[(i + 1) % points.length]);
  path.closePath();
  return path;
}

function surface(paint: (c: Pen) => void) {
  return plate(240, 240, c => {
    c.translate(120, 120);
    paint(c);
  });
}

function paintSkin(c: Pen, rim: Path2D, dark: boolean) {
  const rng = brushRandom(37);
  c.clip(rim);
  fill(c, rim, dark ? plum : mix(C.paper, C.energy, 0.58));
  bloom(c, -48, -51, 98, 107, C.paper, dark ? 0.05 : 0.54, 28);
  bloom(c, 84, 35, 87, 149, dark ? C.ink : honey, 0.36, 16);
  bloom(c, -22, 115, 121, 65, dark ? C.selfish : honey, dark ? 0.24 : 0.49, 45);
  fill(c, "M-106 -35Q-91 2 -83 40Q-67 91 1 110L-100 118Z", wash(honey, 0.3));
  fill(c, "M109 -86Q80 -23 72 36Q67 90 4 110L112 118Z", wash(umber, 0.15));
  fill(c, "M-118 -18Q-67 106 -32 82Q5 64 56 87L52 119H-88Z", wash(umber, 0.15));
  fill(c, "M-92 -60Q-66 -110 6 -98Q-61 -91 -92 -60", wash(C.paper, dark ? 0.12 : 0.66));
  const cuts = new Path2D();
  for (let i = 0; i < 58; i++) {
    const x = -82 + i * 2.9;
    cuts.moveTo(x, 113 - rng() * 8);
    cuts.quadraticCurveTo(x * 1.03, 102, x * 1.19, 84 - rng() * 21);
  }
  for (let i = 0; i < 33; i++) {
    const y = -93 + i * 4;
    const x = 108 - (y + 40) ** 2 / 170;
    cuts.moveTo(x + 8, y);
    cuts.quadraticCurveTo(x, y - 3, x - 7 - rng() * 17, y - 12);
  }
  hatch(c, rim, cuts, wash(dark ? C.paper : umber, dark ? 0.21 : 0.45));
  grain(c, rim, dark ? 0.22 : 0.16);
}

function illustrate() {
  const mesh = layers(brushRandom(844));
  const cells = mesh.map(layer => layer.map(contour));
  function centre(depth: number, i: number) {
    const points = mesh[depth][i];
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
    return bend((Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2);
  }
  const rim = cells[0][0];
  const skin = surface(c => paintSkin(c, rim, false));
  const pigment = surface(c => paintSkin(c, rim, true));
  const walls: HTMLCanvasElement[] = [];

  // Each sibling pair shares the two endpoints of its new wall. Print
  // only those cuts over the previous generation, fading older ink a little.
  function network(depth: number): HTMLCanvasElement {
    if (!walls[depth]) walls[depth] = surface(c => {
      if (depth > 1) {
        c.globalAlpha = depth < 7 ? 1 : 0.84;
        c.drawImage(network(depth - 1), -120, -120, 240, 240);
        c.globalAlpha = 1;
      }
      const grid = new Path2D();
      const layer = mesh[depth];
      for (let i = 0; i < layer.length; i += 2) {
        const [a, b] = layer[i].filter(p => layer[i + 1].includes(p));
        grid.moveTo(...bend(...a));
        edge(grid, a, b);
      }
      const width = depth < 7 ? 1.25 : 0.6;
      line(c, grid, wash(umber, depth < 7 ? 0.85 : 0.35), width);
      c.translate(0.32, 0.38);
      line(c, grid, wash(C.paper, depth < 7 ? 0.8 : 0.25), width * 0.85);
    });
    return walls[depth];
  }

  // Hit-test one branch at a time, in the unscaled coordinates of the plate.
  const pen = skin.getContext("2d")!;
  pen.resetTransform();
  function siteAt(x: number, y: number) {
    if (!pen.isPointInPath(rim, x, y)) return -1;
    let i = 0;
    for (let d = 1; d <= DEPTH; d++) {
      i *= 2;
      if (!pen.isPointInPath(cells[d][i], x, y)) i++;
    }
    return i;
  }

  function paint(c: Pen, parents: number[], left: number, age: number, small = false, marked = false, colour = 1) {
    fill(c, tip, tipColour);
    line(c, tip, umber, 1.5);
    c.drawImage(skin, -120, -120, 240, 240);
    for (const i of parents) {
      const patch = cells[DEPTH - left][i];
      c.save();
      c.globalAlpha = colour;
      c.clip(patch);
      c.drawImage(pigment, -120, -120, 240, 240);
      c.restore();
      if (marked) {
        c.save();
        line(c, patch, C.paper, 4.8);
        c.setLineDash([5, 4]);
        line(c, patch, C.ink, 2.5);
        c.restore();
      }
    }
    if (!small) {
      const depth = Math.floor(age);
      const t = easeInOut(age - depth);
      c.globalAlpha = 1 - t;
      c.drawImage(network(depth), -120, -120, 240, 240);
      if (t) {
        c.globalAlpha = t;
        c.drawImage(network(depth + 1), -120, -120, 240, 240);
      }
      c.globalAlpha = 1;
    }
    line(c, rim, umber, small ? 3.6 : 1.65);
  }

  return { paint, siteAt, centre };
}

let cached: ReturnType<typeof illustrate>;
export function kernel() {
  if (!cached) cached = illustrate();
  return cached;
}
