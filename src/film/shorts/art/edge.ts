// A head in the lit shallows and the same head deep in the fold.
// Pool the pigment under the lip of each scale, leaving a broken crest of paper.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../../sims/illustration";
import { cached, clamp, mix, wash } from "../../kit";
import { tallGround, TH, TW } from "../tall";

export const tau = 2 * Math.PI;
export const deep = "#061424", ice = "#b5fff7", white = "#fffde4";
const aqua = "#0dc4cf";

const body = new Path2D("M0-10C6-10 10-5 10 0Q10 5 6 8Q3 10 0 10C-6 10-10 6-10 0Q-10-5-7-7Q-4-10 0-10Z");
const crest = new Path2D("M-8 0Q-8-9 3-8Q-4-6-8 0");
const pool = new Path2D("M-9 2Q1 11 9-4Q11 9 0 10Q-7 10-9 2");

function enamel(level: number, kind: number) {
  return cached(`enamel-${level}-${kind}`, () => plate(24, 24, c => {
    const k = level / 35;
    const blue = kind === 1 ? "#208ab9" : aqua;
    const ink = k < .55 ? mix(deep, blue, k / .55) : mix(blue, ice, (k - .55) / .45);
    const edge = mix(deep, "#14546b", k);
    c.translate(12, 12);
    line(c, body, edge, 2.1);
    fill(c, body, ink);
    c.clip(body);
    bloom(c, 3, 5, 10, 6, edge, .42, 17 + kind);
    bloom(c, -3, -4, 7, 6, ice, k * .46, 5 + kind);
    fill(c, pool, wash(deep, .29));
    line(c, "M-3 8Q4 10 8 4", wash(ice, k * .78), .76);
    if (k > .77 && kind === 1) {
      line(c, "M-9 -2Q-8 -8 -3 -9", wash(white, k), 1.6);
      dot(c, -4, -4, 1.48, white);
    }
    c.rotate((kind - 1) * .35);
    fill(c, crest, wash(white, k));
    grain(c, body, .34);
  }));
}

export function head(c: Pen, x: number, y: number, r: number, light: number, id: number) {
  const s = r * 1.2;
  c.drawImage(enamel(Math.round(35 * clamp(light)), id % 3), x - s, y - s, 2 * s, 2 * s);
}

/** Two chains emerging from one head, each with a kink and a streak of light. */
export function tails(c: Pen, x: number, y: number, ex: number, ey: number, r: number, light: number, id: number) {
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(ey - y, ex - x));
  const len = Math.hypot(ey - y, ex - x), k = clamp(light);
  for (const side of [-1, 1]) {
    const h = r * side * .42, end = len * (1 + .18 * Math.sin(id + side * 3.9));
    const bend = r * .58 * Math.cos(id * 4.1), path = new Path2D();
    path.moveTo(0, h * .64);
    path.bezierCurveTo(len * .47, h + bend, len * .7, h - bend * 1.6, end, h + bend);
    line(c, path, mix("#391a24", "#a65016", k), .8 * r);
    line(c, path, mix("#be5018", "#ffca32", k), .59 * r);
    c.save();
    c.translate(0, -r * .09);
    line(c, path, wash(white, .12 + .86 * k), .19 * r);
    if (len > 3 * r) {
      for (let j = 3; j < 9; j++) {
        const t = j / 10, u = 1 - t;
        const x = 3 * u ** 2 * t * len * .47 + 3 * u * t ** 2 * len * .7 + t ** 3 * end;
        const y = h * (1 - .36 * u ** 3) + bend * (3 * t * u ** 2 - 4.8 * u * t ** 2 + t ** 3);
        const cut = new Path2D();
        cut.moveTo(x - .4, y + r * .06);
        cut.lineTo(x + .4, y + r * .31);
        line(c, cut, wash("#8b3913", .48), .44);
      }
    }
    c.restore();
  }
  c.restore();
}

/** Sample a closed contour at equal arc distances, even where the corners turn sharply. */
export function row(point: (a: number) => number[], pitch: number, offset: number, draw: (a: number, i: number) => void) {
  const n = 640, lengths = [0];
  let prev = point(0);
  for (let i = 1; i <= n; i++) {
    const p = point(i * tau / n);
    lengths.push(lengths[i - 1] + Math.hypot(...p.map((v, j) => v - prev[j])));
    prev = p;
  }
  const count = Math.max(1, Math.round(lengths[n] / pitch));
  for (let j = 1, i = 0; i < count; i++) {
    const d = lengths[n] * (i + offset) / count;
    while (lengths[j] < d) j++;
    draw((j - 1 + (d - lengths[j - 1]) / (lengths[j] - lengths[j - 1])) * tau / n, i);
  }
}

export function water(c: Pen) {
  c.lineJoin = c.lineCap = "round";
  c.drawImage(tallGround("night"), 0, 0, TW, TH);
  c.fillStyle = wash(deep, .79);
  c.fillRect(0, 0, TW, TH);
  for (let i = 0; i < 7; i++) bloom(c, 54, 150, 430 - 42 * i, 470 - 45 * i, "#117da0", .085, 21 + i);
  const rand = brushRandom(291);
  for (let i = 0; i < 470; i++) {
    const x = rand() * TW, y = rand() * TH, r = .35 + rand() ** 6 * 2;
    if (r > 1.9) bloom(c, x, y, 5 * r, 5 * r, aqua, .08, i + 1);
    dot(c, x, y, r, wash(ice, .08 + .71 * rand() ** 4));
  }
}

export function finish(c: Pen) {
  const all = new Path2D();
  all.rect(0, 0, TW, TH);
  grain(c, all, .21);
  const shade = c.createLinearGradient(0, 0, 200, TH);
  shade.addColorStop(0, wash(deep, .48));
  shade.addColorStop(.31, wash(deep, 0));
  shade.addColorStop(.72, wash(deep, 0));
  shade.addColorStop(1, wash(deep, .62));
  c.fillStyle = shade;
  c.fill(all);
}
