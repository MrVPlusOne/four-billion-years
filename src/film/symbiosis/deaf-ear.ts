// The exposed coil and the staircase of hairs follow the section in the lecture.
// The coil opens at its basal turn. In the enlargement we look along one row.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { mitochondrion, nucleus } from "../cells";
import { blue, oval } from "../cells-art";
import { C, cached, clamp, faded, mix, say, wash } from "../kit";

const umber = mix(C.proton, C.ink, .6), bone = mix(C.proton, C.paper, .69);
const nerve = mix(C.energy, C.ink, .47);

function earPlate() {
  return cached("cochlea", () => plate(490, 410, p => {
    p.translate(239, 205);
    // Three semicircular canals run back into the vestibule.
    const canals = [
      "M-66-40C-189-47-166-219-81-169C-29-138-21-68-72-34",
      "M-73-52C-170-159-233-26-163 45Q-117 96-98-11",
      "M-60-41C-89-109-206-58-181-18Q-161 14-72-20",
    ];
    for (const d of canals) {
      line(p, d, umber, 21); line(p, d, bone, 18);
      line(p, d, wash(C.proton, .36), 11); line(p, d, wash(C.paper, .59), 4);
    }
    const sac = new Path2D("M-118-51C-144-37-121 23-99 24Q-93 52-64 48Q-53 24-22 16Q24-49-33-68C-73-97-79-69-118-51Z");
    fill(p, sac, bone); line(p, sac, umber, 2.3);
    p.save(); p.clip(sac);
    bloom(p, -62, 9, 71, 31, C.proton, .66, 13);
    bloom(p, -102, -58, 32, 24, C.paper, .9, 4);
    grain(p, sac, .72);
    p.restore();
    for (const [x, y] of [[-102, -17], [-81, 20]]) {
      const port = oval(x, y, 11, 7, .31);
      fill(p, port, umber); line(p, port, C.paper, 2);
    }
    // A longitudinal cut. The two pale fluid passages flank the ribbon of sensory tissue.
    const point = (u: number, v: number) => {
      const a = -2.48 + 15.1 * u, r = 148 - 136 * u + v * (28 - 15 * u - 5 * u ** 12);
      return [53 + r * Math.cos(a), 31 + .9 * r * Math.sin(a)] as const;
    };
    const run = (v: number) => {
      const path = new Path2D();
      for (let i = 0; i <= 480; i++) path.lineTo(...point(i / 480, v));
      return path;
    };
    const coil = new Path2D();
    for (let i = 0; i <= 480; i++) coil.lineTo(...point(i / 480, 1));
    for (let i = 480; i >= 0; i--) coil.lineTo(...point(i / 480, -1));
    coil.closePath();
    fill(p, coil, bone);
    p.save(); p.clip(coil);
    bloom(p, 114, 105, 167, 97, C.proton, .48, 51);
    bloom(p, 133, -48, 72, 81, C.paper, .9, 71);
    bloom(p, -55, 118, 94, 64, C.energy, .5, 81);
    line(p, coil, wash(umber, .44), 11);
    line(p, run(.43), wash(C.paper, .9), 6);
    line(p, run(-.43), wash(C.paper, .64), 5);
    for (let j = 0; j < 324; j++) {
      const u = 1 - Math.sqrt(1 - j / 324), [x, y] = point(u, -.48), [a, b] = point(u, -1);
      line(p, `M${x} ${y}L${a} ${b}`, wash(umber, .56), .85);
    }
    grain(p, coil, .85); p.restore();
    line(p, coil, umber, 2);
    line(p, run(0), blue, 5);
    line(p, run(0), C.reporterA, 2.6);
  }));
}

function waves(c: Pen, t: number, narrow: boolean) {
  for (let i = 0; i < 3; i++) {
    const u = (t * .76 + i / 3) % 1, r = narrow ? 81 + 39 * u : 55 + 65 * u;
    const arc = new Path2D();
    arc.arc(-327, -17, r, -.54, .54);
    line(c, arc, wash(C.membrane, .88 * Math.sin(Math.PI * u)), 4.7);
  }
}

export function cochlea(c: Pen, t: number, x: number, size: number) {
  c.save(); c.translate(x, 248); c.scale(size, size);
  c.drawImage(earPlate(), -239, -205, 490, 410);
  waves(c, t, size < .8);
  c.restore();
  say(c, tr("内耳", "Inner ear"), x, 447, { size: 29, weight: 600 });
}

const cell = new Path2D("M-42 0Q-10-6 43 1C45 32 35 64 43 90C60 149 43 232 2 234C-44 234-56 151-43 99Q-37 69-42 0Z");

function cellPlate(dead: boolean) {
  return cached(dead ? "gone" : "hair", () => plate(112, 250, p => {
    p.translate(56, 8);
    const pigment = dead ? C.dead : C.reporterA, dark = dead ? C.inkSoft : blue;
    fill(p, cell, mix(pigment, dead ? C.ink : C.paper, dead ? .42 : .79));
    p.save(); p.clip(cell);
    bloom(p, 22, 161, 61, 88, dark, .47, 55);
    bloom(p, -41, 104, 48, 92, pigment, .61, 31);
    bloom(p, -5, 19, 65, 38, pigment, .51, 3);
    bloom(p, -25, 20, 20, 140, C.paper, .35, 12);
    const rand = brushRandom(40);
    for (let i = 0; i < 222; i++) dot(p, rand() * 100 - 50, rand() * 230, .48 + rand() * 1.38, wash(dark, .29));
    line(p, cell, wash(dark, .56), 10);
    for (let j = 0; j < 8; j++) line(p, `M${40 + j * 3} 140q-2 56-44 104`, wash(C.ink, .42), .9);
    grain(p, cell, .64);
    p.restore();
    line(p, cell, dark, 2);
    line(p, "M-41 2Q0-3 42 2", dark, 7);
  }));
}

function hairCell(c: Pen, t: number, lost: number, reveal: number, tracking: boolean, phase: number) {
  const alive = 1 - clamp(lost * 2.7);
  const swing = 14 * Math.sin(t * 4 - phase) * alive;
  const fibre = "M0 232C-11 301 45 301 30 418";
  line(c, fibre, nerve, 19); line(c, fibre, mix(C.energy, C.paper, .54), 15);
  const ending = oval(0, 232, 16, 11);
  fill(c, ending, mix(C.energy, C.paper, .56)); line(c, ending, nerve, 1.8);
  const signal = ((t * 4 - phase + Math.PI) / (2 * Math.PI)) % 1;
  faded(c, alive, () => {
    c.setLineDash([21, 400]); c.lineDashOffset = -201 * signal;
    line(c, fibre, C.proton, 9);
  });
  c.save();
  const collapse = clamp((lost - .38) / .62);
  c.globalAlpha *= 1 - collapse ** 4;
  c.translate(0, 222 * collapse ** 2);
  c.scale(1 - .64 * collapse ** 2, 1 - .9 * collapse ** 2);
  c.drawImage(cellPlate(false), -56, -8, 112, 250);
  faded(c, clamp(lost * 3), () => c.drawImage(cellPlate(true), -56, -8, 112, 250));
  nucleus(c, 0, 168, 61, { t, alpha: alive });
  faded(c, alive * reveal, () => {
    if (!tracking) mitochondrion(c, 0, 68, 63, { t, angle: -.69 });
    mitochondrion(c, 20, 110, 37, { t, angle: .73 });
    mitochondrion(c, -20, 112, 33, { t, angle: 1.24 });
  });
  // Graded stereocilia pivot together, joined to the next row by fine tip links.
  for (let j = 0; j < 7; j++) {
    const x = -31 + 10 * j, height = 32 + 7.6 * j, tx = x + height * swing / 75;
    const d = `M${x} 1L${tx} ${-height}`;
    if (j < 6) line(c, `M${tx} ${-height}l9-5`, blue, 1.35);
    line(c, d, mix(C.inkSoft, blue, alive), 8.6);
    line(c, d, mix(C.dead, mix(C.reporterA, C.paper, .22), alive), 5.4);
    line(c, d, wash(C.paper, .56), 1.5);
  }
  c.restore();
}

/** When tracking, the caller paints the centre cell's upper mitochondrion in motion. */
export function hearing(c: Pen, t: number, x: number, y: number, scale: number, count: number,
  reveal: number, tracking: boolean, loss: (i: number) => number) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  const w = count * 64 + 67;
  const tissue = `M-${w} 0Q0-9 ${w} 0`;
  line(c, tissue, wash(C.membrane, .24), 18);
  line(c, tissue, blue, 2.2);
  for (let i = -Math.floor(count / 2); i <= Math.floor(count / 2); i++) {
    c.save(); c.translate(126 * i, 0); c.scale(1, 1 + .057 * Math.sin(4.2 * i));
    hairCell(c, t, loss(i), reveal, tracking && i === 0, .42 * i);
    c.restore();
  }
  c.restore();
}

export function section(c: Pen, t: number, quiet: number) {
  cochlea(c, t, 262, .91);
  const d = "M426 240L559 104M432 282L522 386";
  const cut = oval(424, 261, 11, 23, -.08);
  line(c, d, C.paper, 4.5);
  line(c, d, C.inkSoft, 1.6);
  line(c, cut, C.paper, 6); line(c, cut, C.inkSoft, 2.2);
  const crop = oval(704, 262, 231, 202);
  c.save(); c.clip(crop);
  fill(c, crop, C.water);
  c.drawImage(cached("fluid", () => plate(474, 414, p => {
    bloom(p, 103, 119, 208, 143, C.membrane, .16, 132);
    bloom(p, 388, 398, 239, 120, C.reporterA, .2, 59);
    grain(p, oval(237, 207, 237, 207), .29);
  })), 467, 55, 474, 414);
  hearing(c, t, 704, 194, .92, 3, 0, false, i => i === 0 ? .37 * quiet : 0);
  c.restore();
  line(c, crop, blue, 2.4);
}
