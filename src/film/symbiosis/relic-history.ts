// As in sims/nesting, the inner pair belong to the cyanobacterium.
// The alga's boundary and the pocket that took it in make three and four.
import { fill, line, plate, type Pen } from "../../sims/illustration";
import { bacterium, chloroplast, mitochondrion, nucleus } from "../cells";
import { edge, oval, pale, rim, surface } from "../cells-art";
import { C, cached, clamp, ease, faded, lerp, mix, wash } from "../kit";
import { membrane } from "../membrane";

const { cos, sin, PI } = Math;
const straight = 118;
const inner = 104;
const gap = 27;

// Straight sides and two semicircles, parametrised by distance for the
// shared bilayer. The four dry plates can be lifted independently.
function jacket(i: number) {
  const r = inner + gap * i, w = 2 * straight, end = w + PI * r;
  return cached("jacket-" + i, () => plate(w + 2 * r + 24, 2 * r + 24, c => {
    c.translate(straight + r + 12, r + 12);
    membrane(c, { x0: 0, x1: 2 * end, t: 2 * i, thick: 14, along(s) {
      const sign = s < end ? 1 : -1;
      const u = s < end ? s : s - end;
      const a = (u - w) / r, nx = sin(a), ny = -cos(a);
      if (u < w) return { x: sign * (u - straight), y: -r * sign, nx: 0, ny: -sign };
      return { x: sign * (straight + r * nx), y: sign * r * ny, nx: sign * nx, ny: sign * ny };
    } });
  }));
}

function shell(c: Pen, i: number, w: number, h: number, colour: string, detail: number) {
  const shape = new Path2D();
  shape.roundRect(-w, -h, 2 * w, 2 * h, h);
  surface(c, shape, w, h, colour, i === 0);
  const r = inner + gap * i;
  line(c, shape, edge(C.membrane), 4 + 11 * detail);
  faded(c, detail, () => {
    const hw = w * (1 + 12 / (straight + r)), hh = h * (1 + 12 / r);
    c.drawImage(jacket(i), -hw, -hh, 2 * hw, 2 * hh);
  });
}

// Each lip takes part of the lining with it as it unfolds.
// The guest clears the gap before the lips meet.
function mouth(t: number, open: number) {
  const arc = new Path2D();
  const reach = clamp((1 - open) / .64), shut = clamp(1 - open / .36);
  const corner = 216, r = 154;
  type Point = [number, number];
  for (const s of [-1, 1]) {
    const bend = (x: number, y: number, u: number, v: number, a: number, b: number): Point =>
      [lerp(lerp(x, u, reach), a, shut), s * lerp(lerp(y, v, reach), b, shut)];
    const lip: Point[] = [
      [-474, 0], [-479, 119 * s], [-387, s * (211 + 4 * cos(t))], [-270, s * 212],
      bend(-203,213, -136,212, -122,213), bend(-141,187, 60,193, 100,225), bend(-99,172, 146,175, 188,175),
      bend(-65,159, 187,166, 249,140), bend(-63,137, 259,158, 273,77), bend(-108,143, 233,139, 273,0),
      bend(-127,145, 220,134, 273,0), bend(-133,144, 211,135, corner,0), bend(-141,141, 184,140, corner,0),
      bend(-151,138, 141,146, corner,85), bend(-168,138, 105,150, 147,r), bend(-181,122, 59,154, 62,r),
      bend(-194,106, 23,156, 28,r), bend(-205,71, -30,154, -23,r), bend(-209,54, -62,151, -62,r),
      bend(-213,37, -166,135, -147,r), bend(-216,17, -216,91, -corner,85), [-corner,0],
    ];
    if (s === 1) lip.reverse();
    if (s === -1) arc.moveTo(...lip[0]);
    for (let j = 1; j < lip.length; j += 3) {
      if (j === 10 && shut === 1) arc.moveTo(...lip[j + 2]);
      else arc.bezierCurveTo(...lip[j], ...lip[j + 1], ...lip[j + 2]);
    }
  }
  return arc;
}

function host(c: Pen, t: number, open: number) {
  const arc = mouth(t, open);
  surface(c, arc, 486, 222, pale(C.membrane, .68));
  rim(c, arc, C.membrane, 5);
  nucleus(c, -337, -13, 143, { t });
  for (const [x,y,a] of [[-349,111,.39], [-284,-138,-.31], [-383,-117,.21], [-213,133,.8]]) {
    mitochondrion(c, x, y + 4 * sin(t + a), 61, { t, angle: a + .07 * sin(t) });
  }
}

export interface History {
  /** Opening the host's pocket, then folding it shut again. */
  open: number;
  /** How far back in time each layer has travelled. */
  pocket: number;
  alga: number;
  bacterium: number;
  green: number;
}

function algaWall(c: Pen, t: number, r: number, detail: number, { alga }: History) {
  const w = lerp(straight + r, 176, alga), height = lerp(r, 130, alga);
  shell(c, 2, w, height, mix(pale(C.membrane, .8), pale(C.ok, .71), alga), detail * (1 - alga));
  faded(c, alga, () => {
    const wall = new Path2D();
    wall.roundRect(-w, -height, 2 * w, 2 * height, height);
    rim(c, wall, C.ok, 4);
    nucleus(c, -100, 6, 71, { t });
    mitochondrion(c, -87, -76 + 3 * sin(t), 54, { t, angle: -.55 });
    mitochondrion(c, -72, 80 + 3 * sin(t), 56, { t, angle: .21 });
  });
}

export function layers(c: Pen, t: number, spread: number, h: History, inside: () => void) {
  const { open, pocket, bacterium: old, green } = h;
  const detail = (i: number) => ease(spread, .15 * (3 - i), .54);
  const space = (i: number) => lerp(3, gap, detail(i));
  const pair = inner + space(1), third = pair + space(2), d = third + space(3);
  const body = clamp(pocket * 1.85);
  faded(c, body, () => host(c, t, open));
  faded(c, 1 - body, () =>
    shell(c, 3, lerp(straight + d, 216, pocket), lerp(d, 154, pocket), C.water, detail(3) * (1 - pocket)));

  c.save();
  c.translate(105 * clamp((open - .45) / .55), 0);
  algaWall(c, t, third, detail(2), h);
  const size = lerp(1, .39, old);
  c.translate(48 * old, -5 * old);
  c.scale(size, size);
  c.rotate(-.17 * old);
  const small = ease(old, .45, .55);
  faded(c, 1 - small, () => {
    shell(c, 1, straight + pair, pair, C.water, detail(1) * (1 - old));
    shell(c, 0, straight + inner, inner, pale(C.machine, .84), detail(0) * (1 - old));
    inside();
  });
  faded(c, small, () => {
    bacterium(c, 0, 0, 445, { width: 217, t, colour: C.ok, alpha: 1 - green });
    chloroplast(c, 0, 0, 445, { t, alpha: green });
  });
  c.restore();
}

// Small unlabelled pieces stand for the raw materials made here. They
// leave the compartment, unlike its DNA and protein-making machinery.
export function supplies(c: Pen, u: number) {
  faded(c, Math.min(ease(u, 0, .19), 1 - ease(u, .86, .14)), () => {
    c.translate(151 + 357 * u, -8 - 68 * sin(u * PI * 1.45));
    c.rotate(-.8 + 2.5 * u);
    const ink = mix(C.machine, C.selfish, .51);
    for (const x of [-1, 0, 1]) {
      const shape = oval(x * 18, x * x * 12, 13);
      fill(c, shape, pale(ink, .26));
      line(c, shape, edge(ink), 2.2);
      line(c, `M${x * 18 - 8} ${x * x * 12}q2 -7 9 -8`, wash(C.card, .68), 2.3);
    }
  });
}
