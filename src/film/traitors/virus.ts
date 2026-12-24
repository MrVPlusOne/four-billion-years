// The slip that comes out of the shell runs through the cell's own reader.
// Keep the same letters in the same order all the way to the daughter shells.
import { tr } from "../../i18n";
import { brushRandom, dot, fill, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, spike, virus } from "../cells";
import { oval, surface } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { membrane } from "../membrane";
import { chain, letter, ribosome, slip } from "../molecules";
import { ribbon } from "../molecules-art";
import { underwater } from "../replicators/origin-art";
import { inWomb } from "./placenta-art";
import { fusionEdge, pore } from "./placenta-cells";
import { seawater } from "./virus-sea";

const { sin, cos, PI } = Math;
type Point = [number, number];

function plan(m: Moments) {
  const v = (zh: string, en: string) => m("virus", zh, en);
  return {
    start: m("virus"), shell: v("一层壳", "a shell"), open: v("裹着一段字母", "wrapped around"),
    alone: v("没有自己的电池", "No battery"), approach: v("也没有造蛋白质的机器", "No machine"),
    cell: v("它钻进细胞", "It gets into a cell"), in: v("把字母往里一递", "hands over its letters"),
    machines: v("细胞里的机器", "the cell's machines"), read: v("照着念", "read them out"),
    parts: v("替它造零件", "build the virus's parts"), copies: v("它的字母", "while its letters"),
    full: v("最后", "In the end"),
    out: v("跑出来", "hundreds or thousands"), end: v("除了让自己被抄下去", "It does nothing"),
    born: v("你恐怕就生不下来", "you might never have been born"), sea: m("seawater"),
  };
}
type Plan = ReturnType<typeof plan>;

// The short example in molecules.ts. The last base is by the opening.
// Positions on the slip include the narrow space after each triplet.
const seq = "AUGGCUUAUGGAUAA", row = 335, pitch = 25;
const base = (i: number) => 493 + pitch * (.5 + i + .36 * Math.floor(i / 3));
const shellX = 1044, shellY = 166, shellD = 188;
const messageY = (t: number, p: Plan) => row - 71 * ease(t, p.copies, .97);
const coil: Point[] = [
  [2,3], [-9,-4], [2,-13], [15,-6], [16,9],
  [6,20], [-10,21], [-22,12], [-26,-3], [-22,-18],
  [-10,-28], [5,-31], [19,-26], [30,-15], [35,0],
];

function rolled(x: number, y: number, d: number, t: number): Point[] {
  return coil.map(([u, v]) => [x + u * d / 100, y + v * d / 100 + sin(t + .03 * u) * 1.7]);
}
// Feed from below. The end that left the original first reaches the middle first.
const packed = (x: number, y: number, d: number): Point[] =>
  [...coil].reverse().map(([u, v]) => [x - d * v / 100, y + d * u / 100]);
const flat = (y: number): Point[] => coil.map((_, i) => [base(i), y]);

// One letter per place on the route. Each neighbour follows exactly
// the same bends as the first letter.
function letters(c: Pen, steps: Point[], k: number, size: number, read = -1) {
  const path = new Path2D(), offset = k * (steps.length - seq.length);
  const pts = coil.map((_, i): Point => {
    const j = i + Math.floor(offset), a = steps[j], b = steps[j + 1] ?? a;
    const point: Point = [lerp(a[0], b[0], offset % 1), lerp(a[1], b[1], offset % 1)];
    path.lineTo(...point);
    return point;
  });
  ribbon(c, path, size * .22);
  pts.forEach(([x, y], i) => {
    const lit = Math.round(read) === Math.floor(i / 3) ? 1 : 0;
    letter(c, x, y, size, { base: seq[i], up: true, highlight: lit });
  });
}

function section(c: Pen, x: number, y: number, d: number) {
  c.save();
  c.translate(x, y);
  const rim = oval(0, 0, .43 * d);
  surface(c, rim, .44 * d, .44 * d, C.water, false);
  line(c, rim, C.ink, 2);
  c.restore();
}

function water(c: Pen, t: number) {
  underwater(c, t, -430);
  fill(c, "M0 0H960V540H0Z", wash(C.ink, .41));
  const rng = brushRandom(712);
  for (let i = 0; i < 96; i++) {
    const x = 980 * rng() - 10 + 11 * sin(i + t / 2), y = 566 * rng() - 10 + 10 * cos(t * .6 + i * 9);
    dot(c, x, y, .6 + 3.4 * rng() ** 4, wash(C.water, .07 + .23 * rng()));
  }
}

function cytoplasm(c: Pen, wall: number) {
  c.translate(wall + 570, 270);
  surface(c, oval(0, 0, 890, 650), 890, 400, mix(C.water, C.membrane, .09));
}

function boundary(c: Pen, t: number, x: number, hole: number) {
  const along = (s: number) => {
    const a = s / 1240;
    return { x: x + 1240 * (1 - cos(a)), y: row + 1240 * sin(a), nx: -cos(a), ny: sin(a) };
  };
  const body = new Path2D("M1500 -20");
  for (let i = -400; i <= 300; i += 5) {
    const { x, y } = along(i);
    body.lineTo(x, y);
  }
  body.lineTo(1500, 600);
  c.save();
  c.clip(body);
  cytoplasm(c, x);
  c.restore();
  membrane(c, { x0: -400, x1: 300, thick: 35, along, gaps: [[-hole, hole]], t });
}

// The same fusion seen later at the placenta, turned onto its side.
// The envelope and its spikes stay at the surface as the core goes in.
function joined(c: Pen, t: number, x: number, wall: number, hole: number) {
  const r = 105, floor = wall - x + hole * hole / 2480;
  c.save();
  c.translate(x, row);
  c.rotate(-PI / 2);
  const pocket = new Path2D();
  pocket.moveTo(-hole, floor);
  fusionEdge(pocket, 0, 0, r, floor, hole);
  // Carry the cell's wash continuously through the neck.
  c.save();
  c.clip(pocket);
  c.rotate(PI / 2);
  c.translate(-x, -row);
  cytoplasm(c, wall);
  c.restore();
  line(c, pocket, C.inkSoft, 5);
  pore(c, t, 0, 0, r, floor, hole);
  c.restore();
  for (let i = 0; i < 16; i++) {
    const a = i * PI / 8 + .026 * sin(i * 7.1 + t * .6);
    const keep = sin(a) > 0 ? 1 - ease(hole, Math.abs(r * cos(a)) - 20, 20) : 1;
    spike(c, x + r * sin(a), row - r * cos(a), 52, { t: t + i, angle: a, alpha: keep });
  }
}

function entry(c: Pen, t: number, p: Plan) {
  const age = t - p.start, cut = ease(t, p.open, 1.1);
  const move = lerp(p.approach, p.cell, .47);
  const near = .5 - .5 * cos(PI * clamp((t - move) / (p.cell + .21 - move)));
  const progress = clamp((t - p.in - .18) / (p.machines - p.in + .2));
  const feed = progress ** 2 * (3 - 2 * progress);
  const open = ease(t, p.cell + .21, .62), hole = 100 * open;
  const x = lerp(469 + 16 * sin(.48 * age), 173, near), y = lerp(253 + 8 * cos(.9 * age), row, near);
  const d = lerp(through(t, [p.start, 255], [p.shell, 307], [p.alone, 332]), 216, near);
  const angle = lerp(-.83 + .146 * age, .058 * sin(t * .75), cut) * (1 - near);
  const wall = lerp(996, 321, near);
  if (wall < 970) boundary(c, t, wall, hole);
  const read = through(t, [p.read - .2, -1], [p.read, 0], [p.parts, 1],
    [lerp(p.parts, p.copies, .34), 2], [lerp(p.parts, p.copies, .67), 3], [p.copies, 4]);
  faded(c, ease(t, p.in, .78), () => reader(c, t, p, read));
  const merge = ease(t, p.cell + .21, .39);
  faded(c, 1 - merge, () => virus(c, x, y, d, { t, angle }));
  faded(c, merge, () => joined(c, t, x, wall, hole));
  faded(c, cut, () => {
    const enter = clamp((t - p.cell - .74) / (p.in - p.cell - .74));
    const coreX = lerp(x, 425, .5 - .5 * cos(PI * enter));
    const size = lerp(d, 146, open);
    faded(c, 1 - ease(t, p.in, .37), () => section(c, coreX, y, size));
    const steps = rolled(coreX, y, size, t);
    steps.push(...flat(messageY(t, p)));
    letters(c, steps, feed, lerp(.1 * size, pitch, feed), t < p.copies + .16 ? read : -1);
  });
  const label = during(t, p.shell, p.approach + .3);
  say(c, tr("外壳", "Shell"), x - 273, y - 74, { size: 25, color: C.paper, alpha: label, halo: false });
  say(c, tr("字母", "Letters"), x + 291, y + 74, { size: 25, color: C.paper, alpha: cut * label, halo: false });
  faded(c, label, () => {
    const left = `M${x - 249} ${y - 54}h20l${229 - .48 * d} 23`;
    line(c, left, C.ink, 3.6);
    line(c, left, C.paper, 1.8);
    faded(c, cut, () => {
      const path = `M${x + 265} ${y + 54}h-36l-147-22`;
      line(c, path, C.ink, 3.6);
      line(c, path, C.paper, 1.8);
    });
  });
}

function reader(c: Pen, t: number, p: Plan, read: number) {
  const dock = ease(t, p.machines, p.read - p.machines + .12), leave = ease(t, p.copies, .86);
  const x = base(1) + pitch * (1.68 + 3.36 * Math.max(0, read)) + (1 - dock) * 142;
  const built = clamp((t - p.parts) / (p.copies - p.parts)), fold = ease(t, p.copies, .76);
  ribosome(c, x, messageY(t, p) - 25 * leave, pitch / .072, { seq: "", open: .5 * (1 - dock + leave), t, alpha: 1 - leave });
  // The bead chain emerges from the upper lip and folds into a coat protein.
  const u = lerp(x - 53, shellX - 83, fold);
  const v = lerp(row - 249, shellY - 44, fold) - 38 * sin(PI * fold);
  const pts: Point[] = [[u, v], [u - 20, v - 23], [u - 48, v - 27], [u - 70, v - 10]];
  const n = Math.ceil(built * 4);
  if (n) chain(c, pts.slice(0, n), 15, { seq: "GYAM".slice(4 - n), t, alpha: (1 - fold) * clamp(built * 7) });
  spike(c, u, v, 111 - 66 * fold, { t, angle: -1.1, alpha: fold * (1 - ease(t, p.copies + .91)) });
}

function assembly(c: Pen, t: number, p: Plan) {
  const count = clamp((t - p.copies) / (p.full - p.copies)) * 4;
  // Six separate arcs converge around a copy. Leave the bottom of the
  // shell open while the letters feed in, and close it last.
  const coat = ease(count, .03, 1.14);
  for (let i = 0; i < 6; i++) {
    // Put a seam directly below the centre. Slide its two halves apart
    // sideways until even the last letter has cleared the inner rim.
    const a = (i - .5) * PI / 3, finish = i === 1 || i === 2;
    const k = finish ? ease(count, 2.83, .52) : ease(count, .16 + .085 * i, 1.41);
    const r = 53 * (1 - k);
    faded(c, coat, () => {
      if (finish) c.translate((i === 1 ? 1 : -1) * 42 * (1 - k), 0);
      else c.translate(r * cos(a + PI / 6), r * sin(a + PI / 6));
      const patch = new Path2D();
      patch.moveTo(shellX, shellY);
      patch.arc(shellX, shellY, .71 * shellD, a - .012, a + PI / 3 + .012);
      patch.arc(shellX, shellY, .435 * shellD, a + PI / 3 + .012, a - .012, true);
      c.clip(patch);
      c.drawImage(cached("shell pieces", () => plate(280, 280, q => {
        virus(q, 140, 140, shellD);
        section(q, 140, 140, shellD);
      })), shellX - 140, shellY - 140, 280, 280);
    });
  }
  const pack = .5 - .5 * cos(PI * clamp((count - 1.06) / 1.84));
  for (let j = 0; j < 3; j++) {
    const copied = ease(count, j * .84, 1.06);
    if (!copied) continue;
    const y = messageY(t, p) + (j + 1 - (j ? pack : 0)) * 56;
    c.save();
    if (copied < 1) {
      c.beginPath();
      c.rect(461, y - 21, 460 * copied, 45);
      c.clip();
    }
    if (!j) {
      const route = flat(y);
      for (let i = 1; i <= 3; i++) route.push([lerp(base(14), shellX - 61, i / 3), y]);
      for (let i = 1; i <= 5; i++) {
        const a = i * PI / 10;
        route.push([shellX - 61 * (1 - sin(a)), y - 61 * (1 - cos(a))]);
      }
      route.push(...packed(shellX, shellY, shellD));
      letters(c, route, pack, lerp(pitch, .097 * shellD, pack));
    } else slip(c, [[493, y], [493 + pitch * 16.44, y]], { seq, grouped: 1, t });
    c.restore();
  }
}

// Small stamps retain the same forked spikes without repainting their
// hatching hundreds of times on every frame.
const child = () => cached("offspring", () => plate(72, 72, c => virus(c, 36, 36, 49)));

function swarm(c: Pen, t: number, p: Plan, wide: number) {
  const rng = brushRandom(121);
  water(c, t);
  const d = lerp(1460, 505, wide), cx = 480, cy = 265;
  const out = clamp((t - p.out) / (p.sea - p.out)), fade = ease(t, p.end, 2.2);
  const single = ease(t, p.end - .51, 2.8);
  animalCell(c, cx, cy, d, { t, cut: .24, alpha: 1 - fade });
  for (let i = 1; i < 215; i++) {
    const a = i * 2.39996 + .087 * rng(), r = Math.sqrt(i / 215);
    const start = (1 - r) * .62, fly = clamp((out - start) / (1 - start));
    const expand = 1 - (1 - fly) ** 2;
    const size = (1 + .15 * rng()) * (d * .047 + expand * (i % 5 ? 7 : 65 * rng()));
    const dist = (r * .404 + .022 * rng()) * d;
    const x = cx + (dist + expand * (292 + 275 * rng())) * cos(a) + 4 * sin(t + i);
    const y = cy + (.9 * dist + expand * (221 + 230 * rng())) * sin(a) + 4 * cos(t + i);
    if (x < -size || x > 960 + size || y < -size || y > 540 + size) continue;
    faded(c, ease(wide, .08 * r, .42) * (.92 + .08 * sin(i)), () => {
      c.translate(x, y);
      c.rotate(a + sin(t + i) * .21);
      c.drawImage(child(), -size / 2, -size / 2, size, size);
    });
  }
  const recede = ease(wide, .17, .83);
  const diameter = lerp(shellD, .037 * d, recede) + 279 * single;
  const x = lerp(shellX - 340, cx + 10 * sin(t * .85), recede), y = lerp(shellY, cy + 7 * cos(t), recede);
  virus(c, x, y, diameter, { t, angle: .14 * recede * (t - p.end) });
  faded(c, 1 - ease(wide, .14, .5) + ease(single, .29, .7), () => {
    section(c, x, y, diameter);
    letters(c, single ? rolled(x, y, diameter, t) : packed(x, y, diameter), 0, .1 * diameter);
  });
}

function infection(c: Pen, t: number, p: Plan) {
  const back = lerp(p.copies, p.full, .84);
  const wide = ease(t, back, p.out - back);
  if (wide < .6) {
    water(c, t);
    c.save();
    c.translate(-340 * ease(t, p.machines, p.copies - p.machines + .2), 0);
    entry(c, t, p);
    if (t > p.copies) assembly(c, t, p);
    c.restore();
  }
  faded(c, ease(wide, .03, .57), () => swarm(c, t, p, wide));
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m), sea = ease(t, p.sea, .56);
  const child = ease(t, Math.max(p.born, p.sea - 3.58), .77);
  if (child < 1) infection(c, t, p);
  faded(c, child, () => {
    c.drawImage(ground("earth"), 0, 0, 960, 540);
    c.translate(480, 270);
    const scale = .7 + .05 * ease(t, p.born, p.sea - p.born);
    c.scale(scale, scale); c.translate(-426, -270);
    c.clip(oval(424, 270, 337, 255));
    inWomb(c, t, 0, 0);
  });
  faded(c, sea, () => seawater(c, t, m));
}
