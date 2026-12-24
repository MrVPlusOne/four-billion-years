// Shrink, bleb, pinch off and clear. All arcs belong to a single closed
// membrane until the necks vanish. The three packages never fly apart.
import { bloom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, mitochondrion, nucleus } from "../cells";
import { edge, oval, stain } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, ease, faded, lerp, mix, wash } from "../kit";

const angles = [Math.PI, -0.986, 1.063];
const body = mix(C.paper, C.proton, 0.39),
  cold = mix(C.water, C.membrane, 0.19);
const ink = edge(C.membrane);
const tau = Math.PI * 2;

// A stroke behind an opaque fill puts the ink only on the exterior of
// intersecting lobes. No seams as the membrane puckers or cups a packet.
function membrane(c: Pen, path: Path2D, colour: string, w: number) {
  line(c, path, ink, w * 2);
  line(c, path, C.water, w * 1.27);
  line(c, path, C.membrane, w * 0.72);
  fill(c, path, colour);
}

function pigment(c: Pen, path: Path2D, size: number) {
  const pool = cached("cytoplasm", () =>
    plate(320, 320, p => {
      bloom(p, 138, 75, 115, 96, C.paper, 0.66, 12);
      bloom(p, 204, 239, 140, 90, C.proton, 0.32, 23);
      bloom(p, 59, 191, 55, 171, C.energy, 0.26, 25);
      grain(p, new Path2D("M0 0H320V320H0Z"), 0.72);
    })
  );
  c.save();
  c.clip(path);
  c.drawImage(pool, -size, -size, 2 * size, 2 * size);
  stain(c, size, size);
  c.restore();
}

const radii = [38, 24, 31], distance = 103;

// The same crumpled membrane pinches off, then moves into the neighbour.
// No second set of nuclei appears when the fragments separate.
function fragment(i: number, r: number, split: number) {
  const path = new Path2D();
  for (let j = 0; j < 72; j++) {
    const a = j * tau / 72;
    const d = r * (1 + split * (.14 * Math.cos(3 * a + i) + .085 * Math.sin(7 * a - i)));
    path.lineTo(d * Math.cos(a), d * Math.sin(a) * (1 - .28 * split));
  }
  path.closePath();
  return path;
}

function fold(c: Pen, t: number, shrink: number, bleb: number, split: number) {
  const p = ease(split, 0, 0.76),
    d = 53 * p + (distance - 53) * ease(split, 0.55, 0.45);
  const r = lerp(152 - 58 * shrink, radii[0], p);
  const shape = new Path2D();
  const parts = radii.map((radius, i) => fragment(i, lerp(152 - 58 * shrink, radius, p), p));
  parts.forEach((part, i) => {
    shape.addPath(part, new DOMMatrix().rotate(angles[i] * 360 / tau).translate(d, 0));
  });
  for (let j = 0; j < 9; j++) {
    const phase = j * 8.77;
    const a = (j * tau) / 9 + 0.14 * Math.sin(phase);
    const swell = bleb * (1 - p) * (0.72 + 0.28 * Math.sin(phase + t * 3));
    const h = (r - 13) * (1 - p) + 26 * swell,
      z = 24 * swell;
    if (z < 0.5 || p > 0.53) continue;
    const x = Math.cos(a) * h,
      y = Math.sin(a) * h;
    shape.moveTo(x + z, y);
    shape.arc(x, y, z, 0, tau);
  }
  membrane(c, shape, body, 4);
  // Pool pigment in the lobes themselves before they detach, so the
  // same texture follows each fragment into its neighbour.
  const isolate = ease(split, 0.67, 0.2);
  faded(c, 1 - isolate, () => pigment(c, shape, 162));
  c.save();
  c.clip(shape);
  const condense = ease(shrink, 0.25, 0.75),
    pieces = ease(split, 0.11, 0.38);
  faded(c, 1 - pieces, () => {
    nucleus(c, -7 * (1 - shrink), 0, 120 - 68 * condense, { t });
    fill(c, oval(0, 0, 26, 24), wash(C.ink, 0.46 * condense));
  });
  for (let i = 0; i < 3; i++) {
    const a = angles[i];
    c.save();
    c.rotate(a);
    c.translate(d, 0);
    faded(c, isolate, () => pigment(c, parts[i], 47));
    const k = 1 - p;
    if (k > 0) {
      for (let j = -1; j <= 1; j++) {
        const b = 0.64 * j + 0.058 * Math.sin(t * 1.7 + j + i);
        const s = r * (0.72 + 0.061 * Math.sin(t + j + 4 * i));
        mitochondrion(c, s * Math.cos(b), s * Math.sin(b), 30 - 9 * shrink, {
          t,
          angle: b + 0.9 + 0.35 * Math.sin(t + i),
          alpha: k,
        });
      }
    }
    c.restore();
  }
  c.restore();
}

// Along this local x axis the neighbour lies to the right. Its two lips
// grow along the surface of the package, meeting on the far side.
function neighbour(c: Pen, t: number, i: number, reach: number, take: number, ready: boolean) {
  const move = (1 - Math.cos(Math.PI * clamp((take - 0.5) / 0.5))) / 2,
    shut = (1 - Math.cos(Math.PI * clamp(take / 0.51))) / 2;
  const x = distance + move * 137,
    y = Math.sin(i * 4 + t * 0.93) * 2;
  const cx = 361 - 21 * reach,
    a = 196 + 2 * Math.sin(i + t * 0.6);
  const cell = oval(cx, y, a, 176);
  const r = radii[i] + 10,
    arm = 13;
  // A short collar joins the two arms to the cell. They meet, enclose
  // the parcel, then travel inside together.
  if (shut > 0 && move < 1) {
    const sweep = Math.PI * shut;
    cell.moveTo(x + r + arm, 0);
    cell.arc(x, 0, r + arm, 0, sweep);
    cell.arc(x + r * Math.cos(sweep), r * Math.sin(sweep), arm, sweep, sweep + Math.PI);
    cell.arc(x, 0, r - arm, sweep, -sweep, true);
    cell.arc(x + r * Math.cos(sweep), -r * Math.sin(sweep), arm, Math.PI - sweep, tau - sweep);
    cell.arc(x, 0, r + arm, -sweep, 0);
  }
  membrane(c, cell, cold, 3);
  c.save();
  c.clip(cell);
  c.translate(cx, y);
  stain(c, 314, 181);
  nucleus(c, 41, -6, 135, { t: t + 3 * i });
  for (let j = 0; j < 9; j++) {
    const b = 0.81 + j * 0.53 + 0.036 * Math.sin(j + t);
    mitochondrion(c, 153 * Math.cos(b), 116 * Math.sin(b), 29, { t: t + j, angle: b + 1.12 });
  }
  c.restore();
  if (!ready) return;
  const dissolve = ease(take, 0.74, 0.26);
  faded(c, 1 - dissolve, () => {
    c.translate(x, 0);
    const s = 1 - 0.54 * dissolve;
    c.scale(s, s);
    const disc = fragment(i, radii[i], 1);
    membrane(c, disc, mix(body, C.dead, 0.74 * move), 4);
    pigment(c, disc, 47);
  });
}

export function closeUp(c: Pen, t: number, m: Moments, zoom: number, surroundings: number) {
  const a = (zh: string, en: string) => m("tidy", zh, en);
  const small = a("先是慢慢缩小", "First it slowly shrinks");
  const divide = a("再分成", "Then it splits");
  const near = a("旁边的细胞", "And the cells");
  const swallow = a("一个一个吞进去", "swallow them");
  const clean = a("收拾干净", "and clean up");
  const last = a("这也是", "It's the last job");
  const shrink = ease(t, small, divide - small + 0.14);
  const bubble = ease(t, lerp(small, divide, 0.42), Math.max(0.48, (divide - small) * 0.58));
  const split = clamp((t - divide) / clamp(near - divide - 0.22, 1.1, 1.7));
  c.save();
  c.translate(480, 260);
  c.scale(zoom, zoom);
  faded(c, surroundings, () => {
    for (const [x, y, r] of [
      [-211, -298, 299],
      [-216, 295, 270],
      [464, 6, 264],
    ]) {
      animalCell(c, x, y, r, { t: t + x, alpha: 0.32, cut: 0.29 });
    }
    const reach = ease(t, near, clamp(swallow - near, 0.62, 1.4));
    const first = Math.max(near + 0.34, swallow - 0.65);
    const finish = Math.min(clean + 0.77, last - 0.25);
    // The next cup can begin to close as the previous package moves inside.
    const overlap = 1.83;
    const step = Math.max(0.49, (finish - first) / (2 + overlap));
    for (let i = 0; i < 3; i++) {
      const take = clamp((t - first - step * i) / (step * overlap));
      c.save();
      c.rotate(angles[i]);
      neighbour(c, t, i, reach, take, split === 1);
      c.restore();
    }
  });
  if (split < 1) {
    const breath = (1 - shrink) * (0.03 + 0.012 * Math.sin(t * 1.7));
    c.scale(1 + breath, 1 - 1.7 * breath);
    fold(c, t, shrink, bubble, split);
  }
  c.restore();
}
