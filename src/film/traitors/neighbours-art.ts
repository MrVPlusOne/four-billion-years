// An en face view of the lining. Keep the striped neighbours and the pale
// inner rim of the lesion from tissue-art, with room now for a nucleus.
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { cells, indexAt, LESION, STRIPED } from "../../sims/tissue-patch";
import { nucleus } from "../cells";
import { oval } from "../cells-art";
import { C, cached, faded, mix, wash } from "../kit";
import { divideSite } from "./division";

export const ordinary = 0, survivor = 3, dead = 4;
const rust = mix(C.selfish, C.ink, .36);
const plum = mix(C.selfish, C.ink, .29);
const stains = [
  mix(C.ok, C.water, .8), mix(C.selfish, C.paper, .75), C.selfish,
  plum, mix(C.dead, C.paper, .32), mix(C.selfish, C.paper, .53),
  mix(C.selfish, C.energy, .34), rust, mix(C.selfish, C.paper, .17),
];

const edges = stains.map((pigment, i) => i === ordinary ? mix(C.ok, C.paper, .28)
  : i === STRIPED ? rust : mix(pigment, C.ink, .57));

export const sites = cells.map(({ q, r, d }, i) => ({
  i, d, x: q + .5 * r, y: r * Math.sqrt(.75),
  adjacent: [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]]
    .map(([u, v]) => indexAt(q + u, r + v)).filter(j => j >= 0),
}));

// Displace each shared vertex once in sheet coordinates so the two cells
// either side still meet. Keep the model's six neighbours at every site.
const outlines = cells.map(({ q, r }) => {
  const corners = Array.from({ length: 6 }, (_, j) => {
    const a = Math.PI * (j / 3 - .5), u = Math.cos(a) / Math.sqrt(3), v = Math.sin(a) / Math.sqrt(3);
    const col = Math.round(q * 2 + r + 2 * u), row = Math.round(3 * r + v * Math.sqrt(12));
    const random = brushRandom(240173 + col * 28283 + (row + 30) * 173103);
    random();
    return [100 * u + 29 * (random() - .5), 100 * v + 29 * (random() - .5)];
  });
  const path = new Path2D();
  let cx = 0, cy = 0;
  for (let j = 0; j < 6; j++) {
    const [x, y] = corners[j], [u, v] = corners[(j + 1) % 6];
    const [a, b] = corners[(j + 5) % 6];
    cx += x / 6;
    cy += y / 6;
    path.lineTo(x * .77 + a * .23, y * .77 + b * .23);
    path.quadraticCurveTo(x, y, x * .77 + u * .23, y * .77 + v * .23);
  }
  path.closePath();
  return { path, cx, cy, corners };
});

function pigmentPlate(kind: number, v: number) {
  return plate(144, 152, c => {
    c.translate(72, 76);
    const random = brushRandom(497 + v * 3713), pigment = stains[kind];
    const edge = kind === ordinary ? C.ok : kind === STRIPED ? C.selfish : pigment;
    const ink = mix(edge, C.ink, .47);
    const body = new Path2D();
    body.rect(-72, -76, 144, 152);
    fill(c, body, pigment);
    bloom(c, -27 + 4 * v, -20 - 3 * v, 48, 31, C.paper, kind < LESION ? .67 : .24, 99 + v);
    bloom(c, 28, 31, 61, 33, edge, .17, 108 + v);
    bloom(c, 37, 20, 25, 48, ink, .14, 233 + v);
    bloom(c, -23, 32, 31, 23, ink, .12, 137 + v);
    for (let j = 0; j < 58; j++) {
      const x = 109 * random() - 54, y = 110 * random() - 55, r = .5 + 2.5 * random() ** 4;
      dot(c, x, y, r, wash(j % 4 ? ink : C.card, .12 + random() * .27));
      if (r > 2) line(c, oval(x, y, r + .9), wash(ink, .32), .77);
    }
    grain(c, body, .8);
    if (kind === STRIPED) {
      const cuts = new Path2D();
      for (let i = -2; i <= 3; i++) {
        cuts.moveTo(-60 + 15 * i, 62);
        cuts.lineTo(31 + 15 * i, -62);
      }
      hatch(c, body, cuts, wash(rust, .62));
      line(c, "M-43 15l20 -27M-37 29l24 -32M-25 34l17 -23", rust, 4.7);
    }
  });
}

export function cell(c: Pen, x: number, y: number, size: number, kind: number, i: number, t: number) {
  if (size < .006) return;
  c.save();
  c.translate(x, y);
  c.scale(size / 100, size / 100);
  occupant(c, kind, i, t, 0, 0, 1);
  c.restore();
}

// Keep a single occupied polygon while a neighbour takes its place.
export function exchange(c: Pen, i: number, from: number, to: number, source: number, k: number, t: number) {
  if (k >= 1) return cell(c, 0, 0, 1, to, i, t);
  if (k <= 0 || source === i) {
    cell(c, 0, 0, 1, from, i, t);
    return faded(c, k, () => cell(c, 0, 0, 1, to, i, t));
  }
  const dx = sites[source].x - sites[i].x, dy = sites[source].y - sites[i].y;
  const edge = (7 + Math.round(Math.atan2(dy, dx) * 3 / Math.PI)) % 6;
  const { path, corners } = outlines[i];
  c.save();
  c.scale(.01, .01);
  divideSite(c, path, corners, edge, k, (daughter, x, y, size) =>
    occupant(c, daughter ? to : from, i, t, x, y, size));
  c.restore();
}

function occupant(c: Pen, kind: number, i: number, t: number, x: number, y: number, size: number) {
  const v = (i * 13 + (i >>> 2)) % 7;
  const body = cached(`epithelium-${kind}-${v}`, () => pigmentPlate(kind, v));
  const core = cached("epithelial nucleus", () => plate(48, 48, p => nucleus(p, 24, 24, 45)));
  const { path, cx, cy } = outlines[i];
  c.save();
  c.clip(path);
  c.drawImage(body, -72, -76, 144, 152);
  c.restore();
  line(c, path, edges[kind], kind < LESION ? 2 : 2.7);
  if (kind >= LESION && kind !== dead) {
    c.save();
    c.scale(.86, .86);
    line(c, path, wash(C.paper, kind === survivor ? .86 : .47), kind === survivor ? 3.8 : 2.2);
    c.restore();
  }
  const a = i * 7.12, wave = Math.sin(t * 1.18 + a);
  const dx = (kind === STRIPED ? 13 : 0) + 5 * Math.cos(a) + 1.75 * wave;
  c.translate(x, y);
  c.scale(size, size);
  c.translate(cx + dx, cy + 6 * Math.sin(a) + 1.9 * Math.sin(.9 * t + i));
  c.rotate(a + wave * .12);
  const r = kind === ordinary ? 15 : kind === STRIPED ? 17 : 20 + 3.4 * Math.sin(i);
  const h = r * (.84 + .12 * Math.sin(i * 9.4));
  faded(c, kind === ordinary ? .54 : .79, () => c.drawImage(core, -r, -h, r * 2, h * 2));
  if (kind === survivor) line(c, "M-24 1Q-22 20 2 23", C.paper, 3.5);
}

// A short piece of mouse oesophagus cut across the folds of the mucosa.
// The leading line touches the lining, well inside the two muscle layers.
export function gullet(c: Pen) {
  const section = cached("oesophagus", () => plate(468, 540, p => {
    const random = brushRandom(672);
    const muscle = mix(C.selfish, C.paper, .54);
    const cut = new Path2D("M-44 297Q50 195 144 109L350 341Q277 446 136 560H-44Z");
    fill(p, cut, muscle);
    p.save();
    p.clip(cut);
    bloom(p, 71, 255, 88, 244, C.paper, .71, 41);
    bloom(p, 189, 401, 185, 135, rust, .37, 144);
    for (let j = 0; j < 130; j++) {
      const x = random() * 430 - 200, y = 547 - random() * 36;
      const dx = 270 + random() * 40;
      line(p, `M${x} ${y}q${dx * .58} -129 ${dx} -310`,
        wash(j % 3 ? rust : C.paper, .14 + .4 * random()), .4 + 2 * random());
    }
    grain(p, cut, .9);
    p.restore();
    line(p, cut, rust, 1.7);
    p.translate(244, 234);
    p.rotate(.55);
    p.scale(1.06, .87);
    const tau = Math.PI * 2;
    const point = (a: number, r: number, fold: number): [number, number] => {
      const lobes = Math.cos(6 * a + .48 * Math.cos(a * 3)) + .28 * Math.sin(4 * a + .2);
      const radius = r * (1 + .024 * Math.sin(3 * a) + .019 * Math.sin(7 * a)) + fold * lobes;
      return [radius * Math.cos(a), radius * Math.sin(a)];
    };
    const layer = (r: number, fold: number, tint: string, outline: string, w: number) => {
      const contour = new Path2D();
      for (let j = 0; j < 360; j++) contour.lineTo(...point(j * tau / 360, r, fold));
      contour.closePath();
      fill(p, contour, tint);
      p.save();
      p.clip(contour);
      bloom(p, 82, 68, 129, 94, rust, .19, r);
      bloom(p, -90, -57, 111, 127, C.paper, .55, 32 + r);
      grain(p, contour, .69);
      p.restore();
      line(p, contour, outline, w);
    };
    layer(164, 0, muscle, rust, 2.3);
    for (let i = 0; i < 102; i++) {
      const a = i * tau / 102, [x, y] = point(a, 151, 0);
      const fibre = oval(x, y, 8 + random() * 3, 3 + random(), a);
      fill(p, fibre, mix(muscle, C.selfish, .25 * random()));
      line(p, fibre, wash(rust, .67), .8);
      dot(p, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 1.23, rust);
    }
    layer(138, 0, mix(muscle, C.selfish, .25), rust, 1.3);
    for (let i = 0; i < 102; i++) {
      const a = random() * tau, r = 114 + 22 * random(), stroke = new Path2D();
      for (let j = 0; j < 12; j++) stroke.lineTo(...point(a + j * .024, r, 0));
      line(p, stroke, wash(i % 3 ? C.paper : rust, .74), .63 + .6 * random());
    }
    layer(112, 1, mix(C.energy, C.paper, .84), rust, 1.5);
    for (let i = 0; i < 175; i++) {
      const a = random() * tau, [x, y] = point(a, 67 + random() * 42, 0);
      line(p, oval(x, y, 5, .8, a + 1.43), wash(rust, .55), .85);
    }
    layer(80, 17, mix(C.machine, C.paper, .55), C.inkSoft, 1.55);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 58; i++) {
      const a = tau * (i + random() * .46) / 58, [x, y] = point(a, 75 - row * 8, 17 + row);
      fill(p, oval(x, y, 2.6 - row * .44, 3.4, a), wash(C.ink, .53));
    }
    layer(48, 22, C.paper, C.inkSoft, 1.4);
    layer(39, 22, mix(C.machine, C.ink, .63), C.inkSoft, 1.1);
  }));
  c.drawImage(section, 0, 0, 468, 540);
}
