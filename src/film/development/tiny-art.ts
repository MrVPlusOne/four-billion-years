import { cellStamp } from "../../sims/cell-stamp";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, ease, faded, lerp, mix, wash } from "../kit";
import { margin, palm } from "./tiny-palms";

const web = mix(C.paper, C.proton, .29);
const core = mix(C.ink, C.proton, .65);
const crimson = mix(core, C.selfish, .52);
const blue = mix(C.ink, C.membrane, .67);

/** Dorsal view of the disc. The narrow streak occupies just the caudal half. */
export function disc(c: Pen, x: number, y: number, t: number) {
  const tile = cached("disc", () => plate(266, 312, q => {
    const oval = new Path2D("M139 12C224 13 253 78 250 143C249 217 193 301 123 299C65 296 9 214 14 131C19 51 67 10 139 12Z");
    fill(q, oval, web);
    q.save();
    q.clip(oval);
    bloom(q, 194, 239, 116, 103, C.selfish, .4, 53);
    bloom(q, 109, 72, 105, 107, C.card, .66, 71);
    bloom(q, 62, 193, 63, 109, C.energy, .19, 78);
    bloom(q, 128, 233, 39, 77, C.proton, .33, 29);
    const stamp = cellStamp(mix(C.paper, C.proton, .46)), random = brushRandom(359);
    q.globalAlpha = .32;
    for (let row = 0; row < 32; row++) {
      for (let i = 0; i < 25; i++) {
        const u = 11 * i + 5.5 * (row % 2), v = 9.7 * row;
        q.drawImage(stamp, u + random() * 3 - 6, v + random() * 3 - 6, 11.8, 11.8);
      }
    }
    q.restore();
    const streak = new Path2D("M121 284C119 257 124 213 121 192C107 165 144 161 143 185C135 214 136 248 128 286Z");
    fill(q, streak, wash(core, .56));
    line(q, "M125 279Q130 229 131 185", crimson, 3.7);
    line(q, "M120 274Q122 249 117 194C108 164 149 159 144 191Q137 220 131 275", wash(C.paper, .57), 2.8);
    dot(q, 131, 183, 6, wash(web, .78));
    dot(q, 131, 183, 3.8, crimson);
    grain(q, oval, .27);
    line(q, oval, mix(web, C.paper, .5), 4);
    line(q, "M22 140C25 61 67 20 142 19M240 157Q226 251 153 283", wash(core, .41), 1.5);
  }));
  c.save();
  c.translate(x, y);
  c.rotate(.15 + .022 * Math.sin(t * .86));
  c.drawImage(tile, -120, -141, 240, 282);
  c.restore();
}

function paddle() {
  return plate(550, 825, q => {
    q.translate(268, 364);
    const sheet = new Path2D();
    sheet.rect(-268, -364, 550, 825);
    fill(q, sheet, web);
    q.save();
    bloom(q, 40, -254, 202, 93, C.selfish, .32, 34);
    bloom(q, -96, -80, 126, 170, C.paper, .6, 51);
    bloom(q, 113, 16, 113, 203, C.proton, .26, 43);
    bloom(q, 74, 296, 57, 196, core, .23, 37);
    const random = brushRandom(1996), stamp = cellStamp(web);
    for (let row = -24; row < 36; row++) {
      for (let j = -16; j <= 16; j++) {
        const x = (j + (row % 2) / 2 + random() * .23) * 15;
        const y = (row + random() * .23) * 13;
        q.globalAlpha = .12 + .26 * random();
        q.drawImage(stamp, x - 8, y - 8, 16, 16);
      }
    }
    q.restore();
    grain(q, sheet, .26);
  });
}

function tissue(c: Pen, grow: number) {
  if (grow === 1) return palm(c, false, 1);
  const edge = margin(grow);
  c.save();
  c.clip(edge);
  c.drawImage(cached("tissue", paddle), -268, -364, 550, 825);
  line(c, edge, wash(C.proton, .19), 34);
  line(c, edge, wash(core, .17), 15);
  palm(c, false, 1, ease(grow, .74, .26));
  c.restore();
  line(c, edge, mix(C.ink, C.proton, .65 - .23 * grow), 2.25);
}

type Point = [number, number];
// Follow each future digit out from the wrist. As in the course's digits
// figure, one fan, five rays. Only the thumb has two phalanges.
const tips: Point[] = [[-186, -100], [-109, -194], [0, -225], [107, -193], [186, -97]];
const joints: Point[][] = [
  [[-52, 73], [-97, -39], [-143, -86], [-180, -114], [-210, -151]],
  [[-24, 78], [-47, -108], [-66, -175], [-82, -228], [-93, -286]],
  [[4, 81], [23, -119], [32, -207], [45, -272], [52, -336]],
  [[32, 80], [79, -115], [118, -183], [141, -233], [161, -290]],
  [[61, 76], [106, 24], [171, -2], [252, -25]],
];
const between = ([x, y]: Point, [u, v]: Point, f: number): Point => [lerp(x, u, f), lerp(y, v, f)];

function segment(c: Pen, a: Point, b: Point, width: number, bone: number) {
  const h = Math.hypot(b[0] - a[0], b[1] - a[1]) - 4;
  c.save();
  c.translate(...between(a, b, .5));
  c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
  const s = Math.min(width / 24, h / 33);
  c.scale(s, s);
  const l = h / (2 * s), end = l - 8;
  const shape = new Path2D(`M${-end} -13Q0 -5 ${end} -13
    Q${l} -13 ${l} -4V5Q${l} 13 ${end} 13Q0 5 ${-end} 13
    Q${-l} 13 ${-l} 4V-5Q${-l} -13 ${-end} -13Z`);
  fill(c, shape, mix(C.membrane, C.paper, .48));
  line(c, shape, blue, 1.9);
  c.clip(shape);
  // Ossification starts in the shaft. Leave cartilage at the ends.
  if (bone > 0) {
    const centre = new Path2D(), length = (l - 5) * bone;
    centre.ellipse(0, 0, length, 21 * bone, 0, 0, Math.PI * 2);
    fill(c, centre, C.paper);
    line(c, centre, core, 1.3);
    line(c, `M${-length + 1} 4Q0 7 ${length - 1} 3`, wash(C.energy, .67), 3.7);
  }
  line(c, `M${-end} 9Q0 2 ${end} 9`, wash(blue, .31), 2);
  line(c, `M${-end} -8Q0 -2 ${end} -8`, wash(C.card, .77), 2.6);
  c.restore();
}

const spot = () => plate(90, 90, q => {
  bloom(q, 45, 45, 31, 32, C.paper, .66, 5);
  bloom(q, 45, 45, 27, 26, C.membrane, .36, 35);
  const centre = new Path2D("M45 23C76 23 76 67 45 67C16 67 16 23 45 23Z");
  fill(q, centre, blue);
  line(q, centre, mix(blue, C.ink, .55), 2);
  bloom(q, 38, 38, 8, 7, C.reporterA, .5, 7);
  grain(q, centre, .37);
});

/** Same five sites in the first glimpse and on the return visit.
 * Each spot lengthens along its own ray, even as the tissue expands. */
export function hand(c: Pen, placed: number, cartilage: number, bone: number, grow: number, show: number, t: number) {
  tissue(c, grow);
  joints.forEach((digit, i) => {
    const fix = ease(placed, .171 * i, .314);
    if (fix === 0) return;
    const wrist: Point = [(i - 2) * 27, 68 - Math.abs(i - 2) * 6];
    const path = digit.map((end, j) => {
      const f = digit.length === 5 ? [0, .41, .66, .84, 1][j] : [0, .46, .75, 1][j];
      return between(between(wrist, tips[i], f), end, grow);
    });
    const site = path[2];
    faded(c, show * (1 - cartilage) * fix, () => {
      const centre = between(site, path[3], grow * .06);
      const tip = path[path.length - 1];
      c.translate(...centre);
      c.rotate(Math.atan2(tip[1] - centre[1], tip[0] - centre[0]));
      const size = (67 + 23 * fix) * (1 + .024 * Math.sin(t * 3 + i));
      c.scale(1 + grow * (i === 0 ? .61 : 1.1), 1 - grow * .58);
      c.drawImage(cached("spot", spot), -size / 2, -size / 2, size, size);
    });
    faded(c, cartilage * show, () => {
      c.translate(...site);
      c.scale(.24 + .76 * cartilage, .24 + .76 * cartilage);
      c.translate(-site[0], -site[1]);
      for (let j = 1; j < path.length; j++) segment(c, path[j - 1], path[j], 23.5 - j, bone);
    });
  });
}
