// A small instrument case, seen from above the catch. The back edge of the
// tray is the hinge. Paint both faces of the lid flat, then turn them about it.
import { bloom, brushRandom, disc, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, cached, ease, faded, lerp, mix, wash } from "../kit";
import { chain } from "../molecules";
import type { Point } from "../molecules-art";

const brass = mix(C.energy, C.proton, .21), straw = mix(C.energy, C.paper, .67);
const bronze = mix(brass, C.ink, .68), mahogany = mix(C.selfish, C.ink, .41);
const cedar = mix(C.proton, C.energy, .33), walnut = mix(mahogany, C.ink, .44);
const silver = mix(C.machine, C.water, .63), steel = mix(C.machine, C.ink, .4);
const velvet = mix(C.membrane, C.ink, .57);

// The same illustrative message and emerging chain on both sides of
// the cut from the printed letters to the wider view of the cell.
export const message = "AUGGCUUAUGGAACGUUA";

export function growingChain(c: Pen, t: number, [x, y]: Point, codon: number) {
  const beads: Point[] = [];
  for (let i = 0; i < codon; i++) {
    const a = (codon - i) * .42;
    beads.push([x - 90 * (1 - Math.cos(a)), y + 25 - 90 * Math.sin(a) + 3 * Math.sin(t + i)]);
  }
  chain(c, beads, 19, { seq: "MAYG", t });
}

// Two dark beads at the leading end and three pale ones, as in satiety-signal.
export function peptide(c: Pen, r: number, path: (s: number) => Point) {
  const front = cached("signal-head", () => disc(C.membrane));
  const tail = cached("signal-tail", () => disc(mix(C.membrane, C.paper, .5)));
  const points = Array.from({ length: 5 }, (_, i) => path(i * r * 2.2));
  const link = new Path2D();
  for (const point of points) link.lineTo(...point);
  line(c, link, C.ink, .37 * r);
  line(c, link, silver, .15 * r);
  for (let i = 0; i < 5; i++) {
    const [x, y] = points[i];
    c.drawImage(i < 2 ? front : tail, x - r, y - r, 2 * r, 2 * r);
  }
}

// The two blades share a pivot. Pass the strand between them.
export function shears(c: Pen, x: number, y: number, size: number, angle: number, open: number, between: () => void) {
  for (const side of [-1, 1]) {
    c.save();
    c.translate(x, y);
    c.rotate(angle + side * .49 * open);
    c.scale(size * side, size);
    c.drawImage(blade(), -22, -192, 112, 390);
    if (side === 1) {
      dot(c, 0, 0, 11, bronze);
      dot(c, 0, 0, 9, brass);
      line(c, "M-8 1Q-7-9 4-7", straw, 2);
      line(c, "M-5 3L5-3", walnut, 2.2);
    }
    c.restore();
    if (side < 0) between();
  }
}

const blade = () => cached("blade", () => plate(112, 390, c => {
  c.translate(22, 192);
  c.save();
  c.scale(1, 1.18);
  const blade = new Path2D("M-14 3Q-15-16 6-24L21-17Q17 6 14 26L2 159Q1 165-2 161Z");
  fill(c, blade, silver);
  c.save();
  c.clip(blade);
  bloom(c, 14, 61, 21, 80, C.machine, .67, 4);
  bloom(c, -7, 89, 19, 51, C.water, .88, 7);
  fill(c, "M-14 12L12 49L4 101L-12 62Z", wash(C.paper, .57));
  fill(c, "M-14 6L-2 162L-4 20Z", C.paper);
  line(c, "M-2 162L-4 20M10 26L1 155", steel, 1.3);
  const cuts = new Path2D();
  for (let i = 0; i < 32; i++) {
    cuts.moveTo(15 - .34 * i, 21 + i * 3.55);
    cuts.lineTo(8 - .18 * i, 14 + i * 3.55);
  }
  line(c, cuts, wash(C.ink, .51), .82);
  grain(c, blade, .55);
  c.restore();
  line(c, blade, steel, 2.1);
  c.restore();
  const stem = "M3-17C23-33 8-81 32-106";
  line(c, stem, bronze, 19);
  line(c, stem, brass, 15);
  line(c, "M-1-17C19-37 5-80 30-109", straw, 4);
  line(c, "M9-16C29-30 14-81 38-105", mahogany, 2.6);
  const grip = oval(44, -143, 29, 38, .3);
  line(c, grip, bronze, 19);
  line(c, grip, brass, 15);
  line(c, oval(44, -143, 33, 42, .3), wash(cedar, .83), 4);
  line(c, "M11-135C13-183 53-198 74-168M68-146Q68-120 48-110", straw, 3.1);
  line(c, "M16-115Q36-87 65-115M27-159Q43-182 61-163", wash(walnut, .68), 2.3);
  for (let i = 0; i < 4; i++) {
    const y = -25 - 4 * i;
    line(c, `M${.98 * i + 5} ${y}l14 6`, bronze, 1.6);
  }
  c.save();
  c.globalCompositeOperation = "source-atop";
  bloom(c, 67, -109, 29, 28, bronze, .46, 14);
  bloom(c, 22, -155, 27, 41, straw, .43, 71);
  for (let i = 0; i < 8; i++) {
    const a = .02 + i * .067;
    line(c, `M${44 + 23 * Math.cos(a)} ${-143 + 30 * Math.sin(a)}l9 5`, wash(bronze, .64), .77);
  }
  grain(c, panel(-2, -192, 96, 180, 1), .5);
  c.restore();
}));

function panel(x: number, y: number, w: number, h: number, r: number) {
  const p = new Path2D();
  p.roundRect(x, y, w, h, r);
  return p;
}

// Thin, interrupted lines split around a knot. Let the ochre show at the edges.
function wood(c: Pen, shape: Path2D, h: number, seed: number) {
  const rand = brushRandom(seed);
  fill(c, shape, mahogany);
  c.save();
  c.clip(shape);
  for (let i = 0; i < 33; i++) {
    bloom(c, rand() * 700, rand() * h, 68 + 153 * rand(), 12 + 39 * rand(), i % 3 ? cedar : C.ink, .27, seed + i);
  }
  for (let i = 0; i < h * 1.5; i++) {
    const x = rand() * 755 - 55, y = h * rand(), d = rand() * 302, k = (y / h - .37) * 17;
    const cut = new Path2D();
    for (let j = 0; j < 40; j++) {
      const u = x + j / 39 * d;
      const v = k * 39 / (1 + k * k + ((u - 248) / 48) ** 2);
      cut.lineTo(u, y + .83 * Math.sin(u * .046 + k) + v + rand() * .78);
    }
    line(c, cut, wash(i % 3 ? walnut : straw, .06 + .29 * rand()), .6 + 1.4 * rand() ** 4);
  }
  grain(c, shape, .59);
  c.restore();
  line(c, shape, walnut, 2.6);
}

function fitting(c: Pen, x: number, y: number, w: number, h: number) {
  const p = panel(x, y, w, h, 3);
  fill(c, p, brass);
  c.save();
  c.clip(p);
  bloom(c, x + .26 * w, y + .27 * h, w * .4, h * .4, straw, .44, 23);
  bloom(c, x + w, y + h, w * .47, h * .82, bronze, .41, 96);
  grain(c, p, .55);
  c.restore();
  line(c, p, bronze, 1.7);
  line(c, `M${x + 1} ${y + h - 2}v${4 - h}h${w - 3}`, straw, 1.5);
  line(c, `M${x + 3} ${y + h - 3}h${w - 6}`, wash(mahogany, .51), 3);
  for (const u of [x + 8, x + w - 8]) {
    dot(c, u, y + h / 2, 3.3, bronze);
    line(c, `M${u - 1.5} ${y + h / 2 + 1}l3-2`, straw, 1.1);
  }
}

const lid = (inside: boolean) => cached(inside ? "lining" : "top", () => plate(700, 220, c => {
  wood(c, panel(2, 2, 696, 216, 10), 220, 122);
  const pad = panel(23, 20, 654, 180, 9);
  if (inside) {
    fill(c, pad, velvet);
    c.save();
    c.clip(pad);
    bloom(c, 152, 48, 275, 159, C.membrane, .69, 6);
    bloom(c, 555, 191, 220, 146, C.ink, .74, 13);
    grain(c, pad, .61);
    c.restore();
  }
  line(c, pad, walnut, 7);
  line(c, pad, brass, 2);
  line(c, panel(32, 29, 636, 162, 7), wash(straw, .55), 1.2);
  // A thread of gold inlaid in both faces of the lid.
  const y = (u: number) => 42 * Math.sin(4 * Math.PI * u);
  for (let i = 0; i <= 21; i++) {
    const u = i / 21;
    line(c, `M${152 + 396 * u} ${110 - y(u)}v${2 * y(u)}`, brass, 2.3);
  }
  for (const side of [-1, 1]) {
    const path = new Path2D();
    for (let i = -12; i <= 208; i++) path.lineTo(152 + 396 * i / 196, 110 + side * y(i / 196));
    line(c, path, bronze, 8);
    line(c, path, brass, 5);
    line(c, path, straw, 2);
  }
  for (const x of [92, 552]) fitting(c, x, 1, 56, 18);
  fitting(c, 319, 196, 62, 23);
}));

const tray = () => cached("tray", () => plate(700, 306, c => {
  wood(c, panel(2, 2, 696, 300, 11), 306, 735);
  line(c, "M4 218H696", walnut, 5);
  line(c, "M6 215H694", wash(straw, .64), 2);
  for (const x of [21, 243, 465]) {
    const well = panel(x, 17, 214, 184, 6);
    fill(c, well, mix(C.machine, C.paper, .76));
    c.save();
    c.clip(well);
    bloom(c, x + 64, 133, 99, 90, C.paper, .61, 17);
    bloom(c, x + 188, 25, 124, 86, C.machine, .22, 36);
    grain(c, well, .39);
    c.restore();
    line(c, well, walnut, 5);
    line(c, well, brass, 1.2);
  }
  for (const x of [7, 651]) fitting(c, x, 250, 42, 46);
  for (const x of [7, 666]) fitting(c, x, 220, 27, 39);
  for (const x of [92, 552]) fitting(c, x, 1, 56, 18);
  fitting(c, 319, 219, 62, 57);
  fill(c, "M345 266L347 255A7 7 0 1 1 353 255L355 266Z", walnut);
  line(c, "M322 235H378", bronze, 2);
}));

export function toolbox(c: Pen, open: number, push: number, cards: () => void) {
  c.save();
  c.translate(480, lerp(140, 199, open));
  c.scale(.96 + push * .045, .96 + push * .045);
  // Oblique projection. The tray runs towards the right and the catch
  // drops vertically. The short sides of the lid turn through a quarter arc.
  c.transform(1, -.052, 0, 1, -372, 19);
  const body = tray(), k = body.width / 700;
  const side = "M2 8L46 217V295Q44 303 40 288L2 80Z";
  fill(c, side, walnut);
  line(c, side, bronze, 2);
  line(c, "M3 25L45 227M2 74L42 276", wash(cedar, .54), 3);
  c.drawImage(body, 0, 218 * k, body.width, 88 * k, 44, 218, 700, 88);
  c.save();
  c.transform(1, 0, .2, 1, 0, 0);
  c.drawImage(body, 0, 0, body.width, 219 * k, 0, 0, 700, 219);
  cards();
  faded(c, 1 - ease(open, 0, .55), () => {
    fill(c, panel(4, 4, 692, 212, 8), wash(walnut, .77));
  });
  c.restore();
  const a = open * Math.PI / 2;
  const height = Math.cos(a) - .67 * Math.sin(a);
  const dx = 44 * Math.cos(a), dy = 220 * height;
  line(c, `M${dx + 7} ${dy}h686`, walnut, 11);
  line(c, `M${dx + 7} ${dy}h686`, cedar, 3);
  if (Math.abs(height) > .005) {
    c.save();
    c.transform(1, 0, dx / 220, height, 0, 0);
    c.drawImage(lid(height < 0), 0, 0, 700, 220);
    c.restore();
  }
  for (const x of [92, 552]) {
    line(c, `M${x + 2} 0h52`, bronze, 7);
    line(c, `M${x + 2} 0h52`, brass, 4);
    line(c, `M${x + 4} -1h47`, straw, 1.4);
    line(c, `M${x + 17} -3v6m20-6v6`, walnut, 1.1);
  }
  c.restore();
}
