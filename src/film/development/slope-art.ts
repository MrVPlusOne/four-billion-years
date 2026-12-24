// One lateral view from the chorion to gastrulation. The two ends always
// register with the ends of the plot. Coordinates start at the anterior pole.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, cached, faded, mix, wash } from "../kit";

export const LENGTH = 816;
export const head = mix(C.selfish, C.energy, .28);
export const dye = mix(C.machine, C.membrane, .72);
const amber = mix(C.energy, C.proton, .28);
const umber = mix(C.ink, amber, .32);
const pearl = mix(C.paper, C.card, .48);
const { sin, cos, PI } = Math;

// v runs from the dorsal edge (-1) to the ventral edge (+1).
export function section(u: number, v: number) {
  const half = 121 * (4 * u * (1 - u)) ** .46 * (1.22 - .46 * u + .025 * sin(7 * u));
  return 7 - 10 * cos(PI * u) + v * half;
}

function contour(k: number) {
  const path = new Path2D();
  for (let i = 0; i < 240; i++) {
    const a = PI * i / 120, u = (1 - cos(a)) / 2;
    path.lineTo(LENGTH * u, section(u, i < 120 ? -k : k));
  }
  path.closePath();
  return path;
}
export const egg = contour(1);
export const interior = contour(.932);

function base(c: Pen) {
  const rand = brushRandom(631);
  c.save();
  c.clip(egg);
  fill(c, egg, mix(C.water, pearl, .52));
  bloom(c, 560, 106, 477, 70, C.machine, .3, 38);
  bloom(c, 120, 64, 142, 100, C.membrane, .17, 14);
  bloom(c, 297, 81, 163, 90, C.energy, .16, 53);
  bloom(c, 715, 7, 121, 94, C.energy, .17, 2);
  bloom(c, 543, -47, 202, 69, C.proton, .073, 15);
  bloom(c, 260, -67, 235, 98, C.card, .72, 26);
  bloom(c, 62, -82, 154, 51, dye, .26, 19);
  bloom(c, 479, 137, 368, 42, dye, .39, 77);
  for (let i = 0; i < 410; i++) {
    const x = rand() * LENGTH, y = rand() * 270 - 134;
    const r = .6 + rand() ** 3 * 7;
    const o = oval(x, y, r * 1.22, r, rand() * PI);
    fill(c, o, wash(i % 3 ? C.card : amber, rand() * .19));
    line(c, o, wash(umber, .09), .65);
  }
  line(c, egg, wash(C.machine, .16), 22);
  line(c, egg, wash(umber, .3), 8);
  for (let i = 0; i < 13; i++) {
    const arc = new Path2D();
    for (let j = 0; j < 151; j++) {
      const u = .96 - j * .0039 - i * .006;
      arc.lineTo(LENGTH * u, section(u, .906 - .026 * i + .022 * sin(11 * u)));
    }
    line(c, arc, wash(umber, .29 - .02 * i), .76);
  }
  grain(c, egg, .38);
  c.restore();
  line(c, egg, C.inkSoft, 2);
  line(c, contour(.954), wash(C.inkSoft, .55), .9);
  line(c, interior, wash(pearl, .82), 2.1);
}

const tile = (key: string, draw: (c: Pen) => void) => cached(key, () => plate(836, 280, c => {
  c.translate(10, 140);
  draw(c);
}));

// Two flattened respiratory filaments emerge beside the operculum.
function filaments(c: Pen) {
  const back = "M164 -91C120 -110 115 -154 83 -189C67 -207 44 -210 45 -221C49 -234 77 -213 91 -196C121 -162 134 -116 171 -101Z";
  const front = "M117 -81C92 -109 76 -128 31 -144C3 -154 -34 -154 -40 -166C-44 -180 -15 -177 5 -167C62 -142 88 -144 134 -91Z";
  for (const d of [back, front]) {
    fill(c, d, mix(C.paper, C.energy, .16));
    line(c, d, umber, 1.5);
    grain(c, new Path2D(d), .47);
  }
  line(c, "M55 -218C99 -199 113 -130 158 -104M-30 -166C18 -153 84 -140 121 -89", wash(umber, .46), 3.4);
  line(c, "M46 -220Q68 -214 85 -193M-36 -170Q-18 -169 14 -157", C.card, 2);
}

// The little polygonal impressions are on the shell, not cell walls inside.
function shell(c: Pen) {
  c.save();
  c.clip(egg);
  const mesh = new Path2D();
  // Neighbouring facets share their corners, including the small bends
  // in the walls, even where the facets turn away around the poles.
  const corner = (i: number, j: number): [number, number] => {
    const d = i / 80;
    const u = .76 * d + .12 * (1 - cos(d * PI));
    const a = .047 * j + .012 * cos(4 * i + 2.2 * j);
    const dx = sin(2.32 * i + j) + 14 * (u - .5) * cos(a);
    return [LENGTH * u + dx, section(u, sin(a))];
  };
  for (let j = -10; j <= 10; j++) {
    for (let i = 1 + Math.abs(j % 2); i < 80; i += 2) {
      mesh.moveTo(...corner(i - 1, j * 3 - 1));
      mesh.lineTo(...corner(i - 1, j * 3 + 1));
      mesh.lineTo(...corner(i, j * 3 + 2));
      mesh.lineTo(...corner(i + 1, j * 3 + 1));
      dot(c, ...corner(i, j * 3), 1.2, wash(C.inkSoft, .14));
    }
  }
  line(c, mesh, wash(umber, .18), 1.1);
  c.translate(0, -1.3);
  line(c, mesh, wash(pearl, .58), 1.5);
  for (let i = 0; i < 8; i++) {
    const arc = new Path2D(), x = 107 + i * 3.1;
    arc.moveTo(x, -99);
    arc.bezierCurveTo(x - 52, -80, x - 94, -50, 2, 18 - 3.6 * i);
    line(c, arc, wash(umber, i ? .37 : .7), i ? .85 : 2.1);
  }
  c.restore();
}

export function specimen(c: Pen, surface: number) {
  faded(c, surface, () => c.drawImage(cached("filaments", () => plate(240, 174, p => {
    p.translate(54, 240);
    filaments(p);
  })), -54, -240, 240, 174));
  c.drawImage(tile("egg", base), -10, -140, 836, 280);
  faded(c, surface, () => c.drawImage(tile("chorion", shell), -10, -140, 836, 280));
}

// The cephalic furrow is a pleat in a sheet. Follow the shadow down into
// it, then cut a few short strokes across its far lip.
function pleat(c: Pen, x: number) {
  c.save();
  c.translate(x, 0);
  const turn = "M-25 -140C-14 -107 1 -69 0 -18C0 31 -9 76 -33 134";
  const lip = new Path2D(turn + "C10 91 15 18 16 -24C18 -72 2 -115 -25 -140Z");
  for (const [w, a] of [[61, .08], [42, .12], [25, .23], [14, .32]]) line(c, turn, wash(umber, a), w);
  fill(c, lip, wash(C.ink, .55));
  line(c, turn, umber, 3.3);
  line(c, "M-18 -135C4 -93 17 -40 9 10C6 61 -10 102 -29 127", wash(C.ink, .63), 2);
  line(c, "M-29 -135Q-1 -68 -7 -3T-40 133", wash(pearl, .83), 5);
  line(c, "M-40 -137Q-11 -70 -15 -10T-49 137", wash(umber, .46), 1);
  const strokes = new Path2D();
  for (let i = 0; i < 72; i++) {
    const y = -122 + 3.5 * i, t = (y + 7) / 129, dx = 12 - t * t * 26 - 5 * t;
    strokes.moveTo(dx - 3, y);
    strokes.quadraticCurveTo(dx + 3, y - 3, dx + 16 + 5 * sin(i), y - 2);
  }
  line(c, strokes, wash(C.ink, .6), .82);
  c.restore();
}

function tissue(c: Pen, where: number) {
  base(c);
  c.save();
  c.clip(egg);
  const rand = brushRandom(Math.round(10000 * where));
  fill(c, egg, wash(amber, .16));
  bloom(c, 170, -46, 189, 77, C.card, .48, 8);
  bloom(c, 93, 8, 115, 102, amber, .22, 19);
  bloom(c, 456, 44, 263, 118, amber, .25, 11);
  bloom(c, 694, 78, 213, 74, umber, .27, 7);
  bloom(c, 390, 102, 445, 31, C.machine, .35, 52);
  // Dense blastoderm seen through the flanks. The rows crowd together
  // on the turning edge, leaving the intervening yolk in softer focus.
  for (let j = -24; j <= 24; j++) {
    const a = j * .063;
    for (let i = 0; i < 95; i++) {
      const u = (i + rand() * .56 + (j % 2 + 1) * .22) / 95;
      const x = u * LENGTH, y = section(u, sin(a + .031 * rand())) + 1.7 * sin(13 * u + j * .14);
      const dense = Math.abs(sin(a)) ** 6;
      const body = oval(x, y, 2.2 + rand(), 1.45 + 1.8 * cos(a), a + .24 * sin(i));
      fill(c, body, wash(umber, .05 + rand() * .26 + .37 * dense));
      line(c, body, wash(pearl, .21 + .25 * dense), .92);
    }
  }
  // Dorsal folds and the posterior invagination, shallower than the head fold.
  for (const x of [489, 568]) {
    const d = `M${x} -122q32 22 21 49t-5 35`;
    line(c, d, wash(umber, .14), 23);
    line(c, d, wash(umber, .38), 4);
    line(c, `M${x - 9} -119q32 24 22 45t-5 32`, wash(pearl, .61), 4);
  }
  const cup = "M738 -61C731 -21 767 6 763 31C761 48 722 63 645 81";
  line(c, cup, wash(umber, .13), 39);
  line(c, cup, wash(umber, .25), 18);
  fill(c, cup + "C731 56 742 50 747 32C757 6 722 -17 738 -61Z", wash(umber, .65));
  fill(c, "M744 -64C754 -11 782 12 772 38Q758 67 637 91Q808 66 778 12C767 -11 750 -41 744 -64Z", wash(pearl, .57));
  line(c, "M766 -59C773 -21 799 5 785 39Q767 77 668 94", wash(umber, .56), 1.6);
  for (let i = 0; i < 5; i++)
    line(c, `M31 ${21 + i * 6}Q145 ${130 + 7 * i} 631 ${86 + i * 4}`, wash(umber, .37), 1);
  pleat(c, LENGTH * where);
  line(c, egg, wash(C.ink, .35), 13);
  grain(c, egg, .58);
  c.restore();
  line(c, egg, umber, 2.2);
}

// Approximate positions in the course's two specimen drawings (development-art.ts).
export const folds = [(189 - 46) / 428, (247 - 46) / 428];
export function embryo(c: Pen, i: number) {
  c.drawImage(tile("fold-" + i, p => tissue(p, folds[i])), -10, -140, 836, 280);
}
