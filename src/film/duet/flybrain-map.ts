// An impression of the anterior view in Dorkenwald et al., Nature (2024),
// Figs. 1 and 5. These are brush strokes in three dimensions, not traced skeletons.
import { brushRandom, dot, type Pen } from "../../sims/illustration";
import { C, lerp, mix } from "../kit";

type Point = [number, number, number];
interface Fibre {
  knots: Point[];
  colour: string;
  width: number;
  alpha: number;
  depth: number;
}

const { sin, cos, sqrt, PI } = Math;
const sea = C.reporterA, jade = mix(C.ok, C.water, .28);
const sky = mix(C.membrane, C.water, .56), navy = mix(C.membrane, C.ink, .38);
const rose = mix(C.selfish, C.paper, .31), gold = mix(C.energy, C.paper, .36);
const fire = [C.selfish, C.proton, C.proton, rose, gold];
const tide = [navy, C.membrane, sea, sea, sky, jade];
const straw = [C.proton, C.energy, C.energy, gold, C.paper];

function fibres() {
  const all: Fibre[] = [];
  const rand = brushRandom(3409);
  const r = (span: number) => (2 * rand() - 1) * span;
  const select = (colours: string[]) => colours[Math.floor(rand() * colours.length)];
  for (const side of [-1, 1]) {
    // Unequal fibres in each bundle. Add small kinks between the main turns.
    function strand(points: Point[], colour: string, width = 1, fuzz = 4) {
      const knots: Point[] = [];
      for (let i = 1; i < points.length; i++) {
        const [x, y, z] = points[i - 1], [u, v, w] = points[i];
        const count = Math.ceil(Math.hypot(x - u, y - v, z - w) / 14);
        for (let j = 0; j < count; j++) {
          const k = j / count;
          knots.push([side * (lerp(x, u, k) + r(fuzz)), lerp(y, v, k) + r(fuzz), lerp(z, w, k) + r(fuzz)]);
        }
      }
      const [x, y, z] = points[points.length - 1];
      knots.push([side * x, y, z]);
      const depth = knots[Math.floor(knots.length / 2)][2];
      all.push({ knots, colour, width: width * (.54 + rand() ** 3), alpha: .41 + rand() * .56, depth });
    }

    // Fine, branching brush at the end of a tract. Cluster colours locally,
    // so that the reader can still see the separate bundles from a distance.
    function tuft(root: Point, colour: string) {
      const [x, y, z] = root;
      const tip: Point = [x + r(13), y + r(17), z + r(16)];
      strand([root, tip, [tip[0] + r(8), tip[1] + r(7), tip[2] + r(5)]], colour, 1.45, 3);
      strand([tip, [tip[0] + r(14), tip[1] + r(11), tip[2] + r(14)]], rand() < .19 ? gold : colour, .82, 2);
    }

    // Two tilted fans of columns. Fibres from the periphery fold back
    // through the chiasm. The lamina overhangs the medulla ventrally.
    for (let i = 0; i < 770; i++) {
      const a = r(PI), h = sqrt(rand()), v = h * sin(a), z = h * cos(a);
      const crown = sqrt(1 - h * h);
      const y = 44 + 131 * v, x = 341 + 29 * v;
      const outer: Point = [x + 54 * crown + r(5), y + 6 * v + r(7), z * 121];
      const inner: Point = [x - 39 * crown, y - 8 + r(5), 102 * z];
      const hue = select(sin(13 * v - 7 * z) + sin(9 * z + v) > 1.06 ? fire : tide);
      strand([outer, [x + r(7), y - 6, z * 117], inner], hue, 1.5, 3.5);
      if (i % 2) tuft(outer, hue);
      if (i % 3) {
        const end: Point = [218 + 21 * v + r(20), 10 + v * 96, 91 * z + r(9)];
        strand([inner, [284 + 26 * v, 18 + 114 * v, z * 114], [251, 1 + v * 67, 90 * z], end],
          select(v < -.37 || v > .45 ? fire : straw), 1.17, 3.7);
        if (i % 5) strand([end, [182 + r(19), 12 + 64 * v, 53 * z],
          [143 + r(14), -12 + 39 * v, z * 39], [100 + r(36), -58 + r(53), z * 70]], select(tide));
      }
    }
    for (let i = 0; i < 410; i++) {
      const v = r(1), z = r(1) * sqrt(1 - v * v), h = sqrt(1 - z * z);
      const x = i % 2 ? 337 : 237;
      const points: Point[] = [];
      const a = r(PI);
      for (let j = 0; j <= 7; j++) {
        const b = a + j * .28, y = sin(b) * h;
        points.push([x + (i % 2 ? 29 : 49) * y + cos(b) * h * ((i % 2 ? 45 : 72) + r(8)),
          (i % 2 ? 41 : 5) + (i % 2 ? 127 : 107) * y, z * 115]);
      }
      const hue = select(i % 2 ? tide : fire);
      strand(points, hue, .94);
      if (i % 3) tuft(points[0], hue);
    }

    // Two crowns meet above a narrow passage for the oesophagus.
    for (let i = 0; i < 630; i++) {
      const a = r(PI), z = r(104), h = sqrt(1 - (z / 109) ** 2);
      const x = 99 + 89 * cos(a) * h, y = -24 + 115 * sin(a) * h;
      const hue = select(y < -65 ? (x < 91 ? straw : fire) : tide);
      const bend: Point = [92 + r(35), -23 + r(48), z * .72];
      const end: Point = [x + r(6), y + 24 * cos(a) + r(5), z];
      strand([end, [(x + 116) * .5 + r(19), y + r(13), z], bend,
        [60 + r(46), -66 + r(57), r(65)]], hue, 1.3, 6);
      if (i % 2) tuft(end, hue);
      if (i % 3 === 0) {
        const level = r(52);
        strand([bend, [69, -76 + level, z * .57], [0, -96 + level, z],
          [-57, -80 + level * .76, z * .6], [-92 + r(35), -50 + r(27), z]], select(level < 0 ? straw : tide), 1.22);
      }
    }
    // The bridge and paired anterior lobes. Collect the descending
    // fibres into a pair of loose brushes below the central brain.
    for (let i = 0; i < 360; i++) {
      const a = r(PI), z = r(44), h = sqrt(1 - (z / 46) ** 2);
      const x = 66 + 47 * cos(a) * h, y = 22 + 46 * sin(a) * h;
      const start: Point = [x, y, 85 + z];
      const colour = select(sin(a * 2) > .5 ? straw : tide);
      strand([start, [54 + r(27), y + r(14), 76 + z], [60 + r(40), 19 + r(41), 97 + r(37)]], colour, 1.17);
      if (i % 3 === 0) tuft(start, colour);
      if (i % 2) strand([start, [48 + r(18), -12, 84 + z], [36 + r(9), -53, 65 + z],
        [97 + r(23), -107 + r(11), 47], [152 + r(20), -61 + r(22), 51]], select(fire));
      const j = r(33);
      strand([[128 + r(23), 32 + j, z], [84, 79 + j, z], [35, 88 + j, z * 1.7],
        [-19, 90 + j, z * 2], [-65 + r(35), 75 + r(30), z]], select(j > 0 ? tide : fire));
      if (i % 3 === 0) strand([[84 + r(49), 70 + j, z], [30 + r(24), 111, z],
        [19 + r(17), 135, z], [31 + r(18), 154 + r(25), z + r(18)]], colour, .94, 2);
    }
    // Long, isolated projection fibres over the much denser short arbors.
    for (let i = 0; i < 55; i++) {
      const z = 102 + r(14), y = r(14);
      strand([[184 + r(15), -43 + r(22), z], [121, -9 + y, z], [79, -15 + y, z],
        [39, -39 + y, z], [0, -22 + y, z], [-29, -23 + y, z], [-91 + r(24), -51 + r(24), z]],
      select(i % 3 ? straw : tide), 1.36, 2.2);
    }
  }
  return all.sort((a, b) => a.depth - b.depth);
}

let threads: Fibre[];

/** Turn the specimen in depth. Stable paint order keeps crossing lines from flickering. */
export function connectome(c: Pen, angle: number) {
  threads ??= fibres();
  const s = sin(angle), k = cos(angle), tilt = .13 + .16 * s;
  c.save();
  const alpha = c.globalAlpha;
  for (const f of threads) {
    const { knots, colour, width } = f;
    c.globalAlpha = alpha * f.alpha * (.76 + f.depth / 540);
    c.strokeStyle = colour;
    c.lineWidth = width;
    c.beginPath();
    let u = 0, v = 0;
    for (let j = 0; j < knots.length; j++) {
      const [x, y, z] = knots[j];
      const a = k * x + s * z, b = y + tilt * (k * z - s * x);
      if (!j) c.moveTo(a, b);
      else c.quadraticCurveTo(u, v, (a + u) / 2, (b + v) / 2);
      u = a;
      v = b;
    }
    c.lineTo(u, v);
    c.stroke();
    dot(c, u, v, width * 1.52, colour);
  }
  c.restore();
}
