// A turning backbone and the sky of shapes. The curves are smoothed for
// drawing. These are examples of protein folds, not AlphaFold output.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, cached, clamp, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { family } from "./relatives-desk";

type XYZ = [number, number, number];

// Cα positions (Å), centred and rounded, from the Protein Data Bank (CC0).
// Ubiquitin, S. Vijay-Kumar, C. E. Bugg & W. J. Cook, doi:10.2210/pdb1UBQ/pdb.
const ubiquitin: XYZ[] = [
  [-4.1, -5.0, -15.6], [-3.5, -1.4, -14.5], [-4.2, -0.3, -10.9], [-3.6, 3.0, -9.2], [-1.8, 3.6, -5.9],
  [-2.7, 6.9, -4.2], [-0.2, 8.2, -1.7], [-0.8, 10.8, 1.1], [1.0, 13.5, -0.8], [-1.4, 13.6, -3.7],
  [0.8, 11.6, -6.1], [-0.9, 8.6, -7.7], [1.3, 5.9, -9.2], [0.1, 3.5, -11.9], [1.3, -0.1, -11.8],
  [0.8, -3.1, -14.1], [-0.1, -6.2, -12.2], [-1.9, -9.5, -12.4], [-4.6, -10.6, -9.9], [-2.3, -13.6, -9.2],
  [0.4, -11.3, -7.8], [1.0, -11.3, -4.1], [0.9, -8.2, -2.0], [4.6, -8.7, -1.3], [5.2, -8.5, -5.1],
  [3.1, -5.3, -5.4], [5.2, -3.7, -2.7], [8.4, -4.6, -4.5], [7.1, -3.0, -7.7], [6.3, 0.2, -5.7],
  [9.9, 0.1, -4.3], [11.3, -0.4, -7.8], [9.4, 2.6, -9.2], [9.3, 5.1, -6.3], [12.0, 3.9, -4.0],
  [9.8, 3.3, -0.9], [11.1, 0.4, 1.2], [8.4, -2.4, 1.5], [8.7, -2.3, 5.3], [7.3, 1.2, 5.3],
  [4.3, 0.5, 3.1], [0.8, -0.1, 4.4], [-1.6, -0.8, 1.5], [-5.4, -0.2, 2.0], [-8.3, -1.3, -0.2],
  [-12.0, -1.3, 0.7], [-11.0, -0.5, 4.3], [-8.8, -3.6, 4.7], [-5.0, -3.5, 5.2], [-3.6, -5.9, 2.6],
  [-1.4, -8.7, 3.9], [1.9, -9.7, 2.1], [1.2, -13.4, 1.4], [-2.3, -13.0, -0.1], [-2.8, -12.2, -3.8],
  [-4.8, -9.3, -5.3], [-7.5, -11.8, -6.4], [-8.0, -12.8, -2.7], [-9.3, -9.2, -2.1], [-11.3, -9.0, -5.4],
  [-9.2, -6.1, -6.7], [-10.3, -5.6, -10.4], [-8.7, -3.6, -13.2], [-8.5, 0.2, -12.5], [-9.0, -0.1, -8.8],
  [-7.2, 2.4, -6.5], [-5.2, 1.2, -3.4], [-4.2, 3.7, -0.7], [-0.6, 3.7, 0.4], [0.1, 5.0, 4.0],
  [3.8, 5.1, 5.1], [4.8, 3.8, 8.5], [8.3, 5.1, 9.3], [10.5, 3.4, 11.9], [11.5, 6.2, 14.3],
  [10.0, 9.4, 15.6],
];
// Crambin, W. A. Hendrickson & M. M. Teeter, doi:10.2210/pdb1CRN/pdb.
const crambin: XYZ[] = [
  [5.6, 2.6, -2.1], [2.5, 1.2, -0.3], [2.3, 0.5, 3.4], [-0.7, -1.2, 5.0], [-1.9, -1.2, 8.6],
  [-2.7, -4.9, 8.9], [-2.5, -8.1, 6.8], [-6.2, -8.0, 6.0], [-5.8, -4.5, 4.7], [-2.9, -5.6, 2.4],
  [-4.9, -8.6, 1.2], [-7.8, -6.3, 0.3], [-5.4, -3.9, -1.4], [-4.0, -6.6, -3.6], [-7.6, -7.6, -4.7],
  [-8.5, -3.9, -5.3], [-5.5, -3.7, -7.6], [-6.4, -6.8, -9.7], [-8.6, -4.8, -12.2], [-6.0, -2.0, -12.4],
  [-7.6, 0.4, -9.9], [-5.2, 3.3, -9.1], [-3.3, 2.9, -5.9], [-4.8, 6.1, -4.5], [-8.3, 4.7, -4.7],
  [-7.2, 1.3, -3.2], [-5.5, 3.3, -0.4], [-8.7, 5.0, 0.8], [-10.7, 1.8, 0.2], [-8.4, -0.2, 2.5],
  [-6.6, 2.1, 5.0], [-3.2, 1.5, 3.2], [-1.1, 4.5, 2.4], [1.2, 5.7, -0.4], [4.6, 7.2, 0.5],
  [7.3, 8.6, -1.7], [10.1, 6.7, 0.1], [10.7, 3.0, 0.6], [10.6, 2.7, 4.4], [7.1, 2.1, 5.9],
  [6.6, 3.2, 9.5], [6.0, 0.7, 12.3], [2.2, 1.4, 12.4], [1.9, 0.5, 8.7], [4.1, -2.6, 8.8],
  [2.1, -4.8, 6.5],
];
// Villin headpiece, C. J. McKnight, doi:10.2210/pdb1VII/pdb.
const villin: XYZ[] = [
  [-0.6, -9.8, -6.4], [-2.1, -8.8, -3.0], [-5.5, -10.5, -3.2], [-8.3, -8.5, -1.5], [-7.9, -10.3, 1.9],
  [-4.1, -10.1, 1.9], [-4.3, -6.4, 1.0], [-6.6, -5.9, 3.9], [-4.0, -7.0, 6.4], [-1.4, -5.0, 4.6],
  [-2.2, -1.4, 3.5], [-5.7, -0.7, 4.9], [-7.9, 0.5, 2.1], [-7.6, -1.1, -1.4], [-4.7, -1.3, -3.9],
  [-6.8, 0.7, -6.4], [-7.4, 3.5, -3.9], [-3.9, 2.8, -2.6], [-2.7, 4.3, -5.9], [-4.2, 7.7, -4.9],
  [-1.4, 8.8, -2.6], [1.8, 10.5, -4.0], [4.0, 8.2, -6.1], [6.8, 8.5, -3.6], [4.1, 7.7, -1.0],
  [3.3, 4.6, -3.1], [6.7, 3.0, -3.4], [7.1, 3.8, 0.3], [3.8, 2.3, 1.7], [4.8, -0.5, -0.6],
  [8.3, -1.6, 0.4], [6.9, -0.7, 3.8], [4.0, -3.2, 3.2], [2.2, -5.1, 0.5], [5.6, -6.1, -0.8],
  [5.2, -9.5, 0.9],
];
// Protein G domain B1, T. Gallagher et al., doi:10.2210/pdb1PGB/pdb.
const domain: XYZ[] = [
  [4.6, 5.9, 11.7], [3.8, 7.0, 8.1], [3.4, 4.4, 5.5], [2.8, 5.0, 1.7], [0.9, 3.2, -0.9],
  [1.7, 3.5, -4.7], [-1.3, 2.5, -6.8], [-0.7, 1.4, -10.2], [-4.1, 0.0, -11.2], [-5.7, -0.0, -14.6],
  [-8.0, 2.9, -13.6], [-6.7, 4.4, -10.4], [-3.1, 5.7, -10.2], [-1.2, 7.7, -7.6], [0.1, 7.7, -4.0],
  [-1.5, 8.0, -0.6], [-0.3, 7.7, 3.0], [-1.6, 6.7, 6.3], [-0.4, 6.7, 10.0], [-0.3, 3.3, 11.6],
  [1.3, 1.8, 14.6], [2.9, -0.9, 12.5], [3.1, -2.5, 9.1], [0.3, -5.1, 9.4], [-2.1, -2.4, 10.5],
  [-1.2, -0.2, 7.5], [-1.5, -3.2, 5.1], [-5.0, -3.7, 6.5], [-6.3, -0.2, 5.8], [-4.5, -0.1, 2.4],
  [-6.1, -3.4, 1.3], [-9.6, -2.1, 2.3], [-9.0, 1.1, 0.5], [-7.8, -0.7, -2.7], [-10.7, -3.0, -2.5],
  [-13.3, -0.2, -2.0], [-11.9, 1.4, -5.1], [-12.0, -1.8, -7.1], [-8.2, -2.3, -7.4], [-7.2, -5.9, -7.4],
  [-3.5, -6.6, -8.1], [-0.1, -8.0, -6.8], [1.3, -6.4, -3.7], [4.8, -5.6, -2.5], [6.1, -4.1, 0.8],
  [9.5, -2.6, 1.4], [10.3, -1.9, 5.0], [13.3, 0.2, 4.2], [11.0, 3.0, 2.8], [7.8, 1.9, 4.4],
  [6.1, 1.7, 1.1], [3.4, -0.7, -0.2], [2.6, -1.1, -3.9], [-0.4, -2.6, -5.7], [-0.2, -3.3, -9.4],
  [-3.1, -4.4, -11.7],
];

const specimens = [ubiquitin, crambin, villin, domain];
const teal = mix(C.membrane, C.ok, .56), sea = mix(C.reporterA, C.machine, .53);

// Subdivide the backbone in space, then rotate it. The gradual wash from
// indigo to turquoise follows one continuous chain through the crossings.
function spine(points: XYZ[]) {
  const curve: XYZ[] = [];
  for (let i = 0; i < points.length; i++) {
    const a = points[Math.max(i - 1, 0)], b = points[i], d = points[Math.min(i + 1, points.length - 1)];
    for (let j = 0; j < 5; j++) {
      const t = j / 5;
      curve.push(b.map((v, k) => v + .5 * ((a[k] - v) * (1 - t) ** 2 + (d[k] - v) * t ** 2)) as XYZ);
    }
  }
  return curve;
}
const curves = specimens.map(spine);

function project(index: number, yaw: number, pitch: number) {
  const ca = Math.cos(yaw), sa = Math.sin(yaw), cb = Math.cos(pitch), sb = Math.sin(pitch);
  return curves[index].map(([x, y, z]): XYZ => {
    const u = x * ca + z * sa, v = z * ca - x * sa;
    return [u, y * cb - v * sb, v * cb + y * sb];
  });
}

// Ubiquitin's five sheet strands (with a neighbour running alongside)
// and two helices. The width of each ribbon turns with the molecule.
const strands = [[1, 7, 16, 10], [10, 17, 7, 1], [64, 72, 1, 7], [40, 45, 71, 66], [48, 50, 45, 43]];
const helices = [[23, 34], [56, 59]];
type Mark = { d: Path2D; z: number; w: number; ink: string };

function ribbon(paths: Mark[], points: XYZ[], a: number, b: number, from?: number, to?: number) {
  const site = (j: number) => points[(j - 1) * 5 + 2];
  const helix = !from || !to;
  const across = (i: number, j: number) => site(j).map((v, k) => v - site(i)[k]);
  const l = helix ? across(a, b) : across(a, from);
  const r = helix ? l : across(b, to);
  const start = (a - 1) * 5 + 2, end = (b - 1) * 5 + 2;
  const edge = (i: number) => {
    const f = (i - start) / (end - start);
    const neck = lerp(.31, 1.31, clamp((i - start) / 2));
    const w = helix ? Math.min(neck, .31 + .5 * (end - i)) : i < end - 5 ? neck : lerp(2.1, .12, (i - end + 5) / 5);
    const v = l.map((x, k) => lerp(x, r[k], f));
    const scale = w / Math.hypot(...v);
    return (s: number) => points[i].map((x, k) => x + s * scale * v[k]) as XYZ;
  };
  for (let i = start; i < end; i++) {
    const p = edge(i), q = edge(i + 1);
    const [x, y, z] = p(-1), [u, v] = q(-1), [X, Y, Z] = p(1), [U, V] = q(1);
    const side = (u - x) * (Y - y) - (v - y) * (X - x);
    const depth = (z + Z) / 2;
    const colour = helix ? teal : mix(C.membrane, C.machine, .24);
    const shade = clamp(.49 + depth / 34 + .22 * Math.tanh(side));
    const ink = mix(mix(colour, C.ink, .31), mix(colour, C.paper, .66), shade);
    const face = new Path2D();
    face.moveTo(x, y); face.lineTo(u, v); face.lineTo(U, V); face.lineTo(X, Y); face.closePath();
    paths.push({ d: face, z: depth + 1, w: 0, ink });
    for (const s of [-1, -.68, .52, .74, 1]) {
      const [x0, y0] = p(s), [x1, y1] = q(s);
      const d = new Path2D();
      d.moveTo(x0, y0);
      d.lineTo(x1, y1);
      paths.push({ d, z: depth + 1.42, w: Math.abs(s) === 1 ? .123 : .06,
        ink: Math.abs(s) === 1 ? mix(C.ink, colour, .21) : wash(s < 0 ? C.paper : C.ink, s < 0 ? .73 : .39) });
    }
  }
}

/** Deposit the outer ink slightly behind the pigment, so neighbouring
 * pieces join seamlessly but the rim survives at an overpass. */
function trace(c: Pen, points: XYZ[], ink: string, miniature: boolean) {
  const paths: Mark[] = [], rim = mix(C.ink, ink, .23);
  for (let i = 1; i < points.length; i++) {
    const [ax, ay, az] = points[i - 1], [bx, by, bz] = points[i];
    const z = (az + bz) / 2;
    const d = new Path2D();
    d.moveTo(ax, ay);
    d.lineTo(bx, by);
    const w = miniature ? 2.3 : .76;
    const colour = mix(mix(ink, C.ink, .45), mix(ink, C.paper, .63), clamp((miniature ? .65 : .53) + z / 31));
    paths.push({ d, z: z - 1.65, w: w + (miniature ? .68 : .24), ink: rim }, { d, z, w, ink: colour });
  }
  if (!miniature) {
    for (const [a, b, from, to] of strands) ribbon(paths, points, a, b, from, to);
    for (const [a, b] of helices) ribbon(paths, points, a, b);
  }
  paths.sort((a, b) => a.z - b.z);
  for (const { d, ink, w } of paths) {
    if (!w) fill(c, d, ink);
    line(c, d, ink, w || .06);
  }
}

function specimen(c: Pen, x: number, y: number, size: number, k: number, roll: number) {
  const id = k % 16;
  const tile = cached(`specimen-${id}`, () => plate(120, 120, p => {
    const points = project(id % 4, id * 2.27 - 1.2, .57 * Math.sin(id * 3.69));
    const xs = points.map(v => v[0]), ys = points.map(v => v[1]);
    const s = 98 / Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
    p.translate(60, 60);
    p.scale(s, s);
    p.translate(-(Math.min(...xs) + Math.max(...xs)) / 2, -(Math.min(...ys) + Math.max(...ys)) / 2);
    trace(p, points, [C.machine, teal, C.membrane, sea, C.energy][id % 5], true);
  }));
  c.save();
  c.translate(x, y);
  c.rotate(roll);
  c.drawImage(tile, -size / 2, -size / 2, size, size);
  c.restore();
}

const sky = (() => {
  const rnd = brushRandom(907);
  return Array.from({ length: 280 }, (_, i) => {
    const row = Math.floor(i / 22), size = 17 + rnd() * 42;
    const x = (i % 22 + (row % 2) * .5) * 46 + rnd() * 18;
    const y = row * 46 + rnd() * 20;
    return { x, y, size, a: rnd() * 6, id: Math.floor(rnd() * 16), delay: rnd() };
  });
})();

export function constellation(c: Pen, t: number, today: number, number: number, year: number) {
  const many = ease(t, today - .1, 2.1), prize = ease(t, year + .25, 1.75);
  const show = ease(t, number, .77);
  const night = ease(t, today, .84);
  faded(c, night, () => c.drawImage(ground("night"), 0, 0, W, H));
  faded(c, 1 - prize * .78, () => {
    for (const { x, y, size, a, id, delay } of sky) {
      const onset = ease(t, today + delay * 1.53, .82);
      const space = ease(Math.hypot((x - 480) / 319, (y - 255) / 118), .75, .56);
      const k = lerp(1.65, 1, many);
      faded(c, space * onset * (.26 + .71 * size / 52), () => {
        specimen(c, 480 + (x - 480) * k, 255 + (y - 255) * k, size * k, id, a + .052 * (t - today));
      });
    }
  });
  faded(c, show * (1 - ease(t, year, .6)), () => {
    const style = { size: 74, weight: 720, color: C.paper, halo: false } as const;
    say(c, tr("2 亿+", "200 million+"), 480, 228, style);
    say(c, tr("种蛋白质", "proteins"), 480, 298, { ...style, size: 34, weight: 500 });
  });
}

function coin(c: Pen) {
  const gold = mix(C.energy, C.paper, .33), dark = mix(C.energy, C.ink, .64);
  c.translate(160, 160);
  const disc = new Path2D();
  disc.arc(0, 0, 153, 0, Math.PI * 2);
  fill(c, disc, gold);
  c.save();
  c.clip(disc);
  bloom(c, 91, 84, 178, 147, C.energy, .73, 56);
  bloom(c, 46, 144, 145, 79, dark, .29, 41);
  bloom(c, -107, -59, 85, 194, C.paper, .5, 33);
  grain(c, disc, .73);
  c.restore();
  line(c, disc, dark, 3.2);
  for (const r of [149, 140, 130]) {
    const rim = new Path2D();
    rim.arc(0, 0, r, 0, Math.PI * 2);
    line(c, rim, r === 140 ? dark : C.paper, 1.6);
  }
  for (let j = 0; j < 120; j++) {
    c.rotate(Math.PI / 60);
    line(c, "M0 148V143", dark, .96);
    dot(c, 0, 135, 1.38, dark);
  }
  // Laurel boughs around the folding chain, an emblem for the prize.
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    line(c, "M-14 113Q98 98 102 -12", dark, 2.5);
    for (let j = 0; j < 10; j++) {
      const a = j * .16;
      c.save();
      c.translate(103 * Math.sin(a), 103 * Math.cos(a));
      c.rotate(-a);
      for (const s of [1, -1]) {
        c.scale(1, s);
        const leaf = "M0 2Q19 2 26 18Q7 17 0 2Z";
        fill(c, leaf, mix(C.energy, dark, .39));
        line(c, leaf, dark, 1);
        line(c, "M1 3Q10 7 23 16", gold, 1);
      }
      c.restore();
    }
    c.restore();
  }
  c.scale(.86, .86);
  const ribbon = "M-71 -20C-91 -63 -18 -91 -6 -45C3 -2 -77 35 -52 51C-30 69 36 -74 57 -56S31 13 -11 13S-21 -77 38 -39S94 62 43 50Q22 46 31 16";
  line(c, ribbon, dark, 16);
  line(c, ribbon, gold, 12);
  line(c, ribbon, C.energy, 6);
}

export function medal(c: Pen, t: number, year: number, award: number) {
  const on = ease(t, year + .4, .97), words = ease(t, award, .72);
  faded(c, on, () => {
    c.translate(480, 221);
    c.scale(.92 + .08 * on, .92 + .08 * on);
    c.drawImage(cached("medal", () => plate(320, 320, coin)), -160, -160, 320, 320);
    say(c, "2024", 0, -90, { size: 34, weight: 720, color: mix(C.ink, C.energy, .29), halo: false });
  });
  say(c, tr("诺贝尔化学奖", "Nobel Prize in Chemistry"), 480, 435, { size: 39, weight: 660, alpha: words, color: C.paper, halo: false });
}

/** The measured backbone turns slowly enough to see which strand is in front. */
export function model(c: Pen, t: number, times: { clear: number; name: number; clues: number; learn: number; close: number; today: number }) {
  const { clear, name, clues, learn, close, today } = times;
  const age = t - clear, turn = -1.35 + age * .18;
  const points = project(0, turn, -.24 + .32 * Math.sin(age * .29));
  const aside = ease(t, name - .4, 1.7) * (1 - ease(t, close - .3, 1.7));
  const recede = ease(t, today - .22, 1.45);
  const scale = lerp(13.4 - 1.2 * aside, 1.5, recede);
  const x = 480 + 148 * aside - 327 * recede;
  faded(c, 1 - ease(t, today + .62, .77), () => {
    c.translate(x, 262 - 152 * recede);
    c.scale(scale, scale);
    trace(c, points, teal, false);
  });
  faded(c, ease(t, name, .7) * (1 - ease(t, close - .3, .55)), () => {
    say(c, "AlphaFold", 212, 159, { size: 49, weight: 700, halo: false });
    const learned = ease(t, learn, .78);
    faded(c, ease(t, clues, .53) * (1 - learned), () => {
      family.slice(0, 3).forEach((row, i) => {
        const y = 235 + i * 50;
        line(c, `M79 ${y}h266`, C.dead, 2.8);
        for (let j = 0; j < 8; j++) {
          dot(c, 79 + 38 * j, y, row[j] === "1" ? 15 : 7, j === 1 || j === 6 ? C.membrane : mix(C.machine, C.paper, .55));
        }
      });
    });
    for (let i = 0; i < 3; i++) {
      faded(c, ease(t, learn + .15 * i, .64), () => specimen(c, 112 + i * 100, 255, 97, i + 1, i * .45));
    }
    say(c, tr("10 万+", "100,000+"), 212, 355, { size: 41, weight: 650, alpha: learned, halo: false });
  });
}
