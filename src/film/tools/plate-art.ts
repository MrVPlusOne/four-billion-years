// The paper coordinates and the lobed outlines are those of the course's
// drawing after Baym et al., Fig. 1C. The rims between them are illustrations.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { frames } from "../../sims/megaplate-contours";
import { C, cached, clamp, ease, faded, lerp, mix, wash } from "../kit";

export const band = 600 / 9, first = 115;
export const wine = mix(C.selfish, C.ink, .33);
const indigo = mix(C.ink, C.membrane, .37), salt = mix(C.paper, C.water, .48);
const blue = mix(C.membrane, C.reporterA, .43);
type Side = "left" | "right";

// Distance in from either end, so one brush can be used for both shores.
const shores = {
  left: frames.map(f => f.left),
  right: frames.map(f => f.right.map(x => 600 - x)),
};
const tips = { left: [31, first, 184, 258], right: [29, 91, 161, 236, 291] };

function rectangle(x: number, y: number, w: number, h: number, r: number) {
  const p = new Path2D();
  p.roundRect(x, y, w, h, r);
  return p;
}
const field = rectangle(0, 0, 600, 300, 5);

function glass() {
  return cached("glass", () => plate(624, 324, c => {
    c.translate(12, 12);
    const rim = rectangle(-8, -8, 616, 316, 11);
    fill(c, rim, mix(C.machine, C.paper, .64));
    c.save();
    c.clip(rim);
    bloom(c, 110, 10, 202, 101, C.membrane, .24, 13);
    bloom(c, 500, 338, 195, 101, C.ink, .23, 9);
    grain(c, rim, .33);
    c.restore();
    line(c, rim, C.ink, 1.3);
    line(c, rectangle(-6.6, -6.6, 613.2, 313.2, 10), C.water, 1.3);
    line(c, rectangle(-3.6, -3.6, 607.2, 307.2, 8), wash(indigo, .76), .9);
    line(c, rectangle(-1, -1, 602, 302, 6), C.ink, 2.5);
    const rng = brushRandom(148);
    for (const y of [-4, 304]) {
      for (let j = 0; j < 100; j++) {
        const x = rng() * 594, v = y + 4 * (rng() - .5);
        line(c, `M${x} ${v}h${Math.min(597 - x, 38 * rng() ** 2)}`, wash(j % 3 ? C.card : C.ink, .42), .5 + rng());
      }
    }
    c.clip(field);
    fill(c, field, indigo);
    c.globalCompositeOperation = "multiply";
    fill(c, field, mix(C.ink, C.machine, .72));
    c.globalCompositeOperation = "source-over";
    bloom(c, 270, 100, 260, 162, C.machine, .12, 93);
    for (let i = 0; i < 85; i++) {
      const r = rng() * 71;
      bloom(c, rng() * 600, rng() * 300, r, r * .77, i % 3 ? indigo : C.machine, rng() * .13, i + 13);
    }
    grain(c, field, .22);
  }));
}

function bands() {
  return cached("bands", () => plate(600, 300, c => {
    const rng = brushRandom(73);
    for (let i = 0; i < 9; i++) {
      const k = 4 - Math.abs(i - 4), x = band * i;
      const strip = rectangle(x, 0, band, 300, 0);
      c.save();
      c.clip(strip);
      const colour = mix(indigo, wine, k ** 2 / 16);
      fill(c, strip, wash(colour, .54 + .084 * k));
      for (let j = 0; j < 16; j++) {
        const r = 4 + rng() * 26;
        bloom(c, x + rng() * band, rng() * 300, r, r * 1.65, j % 3 ? colour : C.ink, .21, 54 + j);
      }
      // The dark pool and the thin dry marks where the wash met a seam.
      const edge = k === 4 ? C.proton : C.machine;
      for (let j = 0; j < 190; j++) {
        const x0 = x + (j % 2 ? band : 0) + (j % 2 ? -1 : 1) * 12 * rng() ** 3;
        line(c, `M${x0} ${rng() * 300}v${3 + rng() ** 2 * 34}`, wash(edge, .04 + .12 * rng()), rng() + .25);
      }
      grain(c, strip, .26);
      c.restore();
    }
  }));
}

/** A ridge printed on the paper. Only the leading edge moves. */
function arc(row: Float32Array, lo = 0, hi = 300) {
  const p = new Path2D();
  for (let y = lo; y <= hi; y++) p.lineTo(row[y], y);
  return p;
}

// The first patches open in every direction. Leave broken tide lines
// round each one, as in the shell-shaped marks of the course illustration.
function patch(c: Pen, y: number) {
  const rng = brushRandom(173 * y);
  bloom(c, 12, y, 56, 41, C.paper, .52, y);
  bloom(c, 48, y + 16, 26, 24, blue, .21, y + 13);
  for (let i = 0; i < 90; i++) {
    const r = 6 + rng() * 77, start = -1.28 + 2.13 * rng();
    const p = new Path2D();
    p.ellipse(-7, y, r, .78 * r, -.12, start, start + .19 + .71 * rng());
    line(c, p, wash(i % 3 ? C.card : indigo, .1 + .32 * rng()), .29 + 1.28 * rng() ** 3);
  }
}

// Fine cuts radiate from each narrow passage. Leave pale channels at
// the tips and broken lines of darker ink where the fans crowded together.
function fan(c: Pen, row: Float32Array, a: number, b: number, x: number, y: number) {
  const rng = brushRandom(y * 37 + 98);
  const p = arc(row, a, b);
  p.bezierCurveTo(x + 28, b - 6, x + 15, y + 29, x, y);
  p.bezierCurveTo(x + 12, y - 29, x + 34, a + 7, row[a], a);
  p.closePath();
  c.save();
  c.clip(p);
  bloom(c, x, y, 83, 67, blue, .4, y);
  bloom(c, x, y, 40, 39, indigo, .28, y + 17);
  bloom(c, row[y], y, 65, 54, C.paper, .83, y + 22);
  for (let i = 0; i < 220; i++) {
    const u = Math.round(lerp(a, b, rng())), k = rng(), end = k + .12 + rng() * .48;
    const path = new Path2D();
    path.moveTo(lerp(x, row[u], k), lerp(y, u, k));
    path.quadraticCurveTo(lerp(x, row[u], k + .11), lerp(y, u, k + .11) + rng() * 7 - 3,
      lerp(x, row[u], end), lerp(y, u, end));
    line(c, path, wash(i % 3 ? C.card : indigo, .06 + rng() * .28), .24 + rng() ** 3 * 2.4);
  }
  for (let i = 0; i < 14; i++) {
    const u = a + Math.floor((b - a) * rng()), s = .31 + rng() * .69;
    c.save();
    c.translate(x * (1 - s), y * (1 - s));
    c.scale(s, s);
    line(c, arc(row, u, Math.min(b, u + 5 + Math.round(38 * rng()))), wash(i % 3 ? salt : indigo, .48), .6 + rng());
    c.restore();
  }
  c.restore();
}

function pigment(side: Side) {
  return cached(side, () => plate(330, 300, c => {
    const rng = brushRandom(side === "left" ? 1617 : 2289);
    const area = rectangle(0, 0, 330, 300, 0), rows = shores[side];
    fill(c, area, mix(salt, blue, .29));
    for (let i = 0; i < 270; i++) {
      const r = 3 + 34 * rng();
      bloom(c, 330 * rng(), 302 * rng(), r, r * (.55 + rng()), i % 3 ? salt : indigo, .06 + rng() * .27, i + 17);
    }
    const ys = tips[side];
    ys.forEach((v, i) => {
      const a = i ? Math.round((v + ys[i - 1]) / 2) : 0;
      const b = i === ys.length - 1 ? 300 : Math.round((v + ys[i + 1]) / 2);
      patch(c, v);
      fan(c, rows[2], a, b, band, v);
    });
    if (side === "left") {
      fan(c, rows[6], 60, 220, 183, 157);
      fan(c, rows[6], 220, 300, 136, 255);
      fan(c, rows[6], 0, 60, 140, 32);
    } else {
      fan(c, rows[6], 46, 135, 170, 92);
      fan(c, rows[6], 137, 195, 134, 169);
      fan(c, rows[6], 195, 270, 175, 231);
    }
    for (const i of [0, 2, 4]) {
      const ridge = arc(rows[i]);
      line(c, ridge, wash(blue, .24), 10);
      line(c, ridge, wash(indigo, .32), 4.6);
      line(c, ridge, wash(indigo, .76), 1.05);
      c.save();
      c.translate(-2.35, 0);
      line(c, ridge, salt, 2);
      for (let j = 0; j < 450; j++) {
        const y = rng() * 300;
        dot(c, rows[i][Math.round(y)] - 3 * rng(), y, .23 + .91 * rng() ** 2, salt);
      }
      c.restore();
    }
    const flecks = [wash(indigo, .27), wash(C.card, .72), wash(C.ink, .23), wash(salt, .5), wash(C.paper, .69)];
    for (let i = 0; i < 14500; i++) {
      const x = 330 * rng() ** 1.28, y = 300 * rng();
      dot(c, x, y, .21 + 1.04 * rng() ** 3, flecks[i % flecks.length]);
    }
    grain(c, area, .52);
  }));
}

// Round beginnings, then the scalloped outlines of the print. At each of
// the first two boundaries one tip moves before its neighbours do.
function rimAt(side: Side, growth: number) {
  const rows = shores[side], ys = tips[side], west = side === "left";
  const row = new Float32Array(301);
  const step = Math.min(6, Math.floor(growth)), part = growth - step;
  const radii = ys.map((_, i) => {
    const wait = step === 0 ? 0 : west && i === 1 ? 0 : .34 + .12 * (i % 3) + (west ? 0 : .06);
    return 86 * clamp((part - wait) / (1 - wait));
  });
  for (let y = 0; y <= 300; y++) {
    const limit = (i: number) => {
      if (!i) return 0;
      if (i === 1) return band;
      const target = i === 3 ? Math.min(rows[2][y] + 5, rows[3][y]) : rows[i - 1][y];
      return Math.min(target, Math.min(i, i < 6 ? 4 : 5) * band);
    };
    if (step >= 3) {
      // The source drawing ends short of contact. Complete the final
      // illustrated pair of fans along one shared edge in the middle strip.
      const last = step === 6 ? 300 - .05 * Math.max(0, Math.abs(y - 96) - 9) ** 2 : 0;
      row[y] = lerp(limit(step), Math.max(last, limit(step + 1)), part);
      continue;
    }
    let r2 = 0;
    for (let j = 0; j < ys.length; j++) r2 = Math.max(r2, radii[j] ** 2 - (y - ys[j]) ** 2);
    const tooth = 1.5 * Math.sin(y * .52 + step) + .73 * Math.cos(2.4 * y) + 2.4 * Math.sin(y * .21);
    const tip = limit(step) + Math.max(0, Math.sqrt(r2) + tooth * clamp(r2 / 150));
    const end = limit(step + 1);
    row[y] = lerp(Math.max(limit(step), Math.min(end, tip)), end, ease(part, .84, .16));
  }
  return row;
}

function shore(c: Pen, side: Side, growth: number) {
  const row = rimAt(side, growth), edge = new Path2D();
  edge.moveTo(row[0], 0);
  for (let j = 1; j < 300; j++) {
    edge.quadraticCurveTo(row[j], j, (row[j] + row[j + 1]) / 2, j + .5);
  }
  edge.lineTo(row[300], 300);
  const area = new Path2D(edge);
  area.lineTo(0, 300);
  area.lineTo(0, 0);
  area.closePath();
  c.save();
  if (side === "right") {
    c.translate(600, 0);
    c.scale(-1, 1);
  }
  c.clip(area);
  c.drawImage(pigment(side), 0, 0, 330, 300);
  line(c, edge, wash(blue, .16), 18);
  line(c, edge, wash(salt, .24), 12);
  line(c, edge, wash(C.paper, .5), 7);
  line(c, edge, C.card, 1.65);
  const rng = brushRandom(side === "left" ? 160 : 94);
  const mist = wash(C.card, .75);
  for (let i = 0; i < 2300; i++) {
    const y = 300 * rng();
    dot(c, row[Math.round(y)] - 11 * rng() ** 2, y, .14 + 1.29 * rng() ** 4, mist);
  }
  c.restore();
  return row[first];
}

/** Overhead drawing, 600 × 300. Growth 1 is the first halt, 7 the final view.
 * Returns the x coordinate the magnifier follows at the left. */
export function dish(c: Pen, growth: number, colour: number) {
  c.drawImage(glass(), -12, -12, 624, 324);
  c.save();
  c.clip(field);
  for (let i = 0; i < 9; i++) {
    const level = 4 - Math.abs(i - 4);
    faded(c, ease(colour, level * .16, .36), () => {
      c.beginPath();
      c.rect(i * band, 0, band + .2, 300);
      c.clip();
      c.drawImage(bands(), 0, 0, 600, 300);
    });
  }
  const tip = shore(c, "left", growth);
  shore(c, "right", growth);
  for (let i = 1; i < 9; i++) {
    faded(c, ease(colour, Math.min(i, 9 - i) * .16, .32), () => {
      const x = band * i;
      line(c, `M${x - .68} 0v300`, wash(C.ink, .5), 1.5);
      line(c, `M${x + .4} 0v300`, wash(C.water, .49), .91);
    });
  }
  line(c, field, wash(C.ink, .5), 4.2);
  line(c, field, wash(C.paper, .54), 1.4);
  c.restore();
  return tip;
}
