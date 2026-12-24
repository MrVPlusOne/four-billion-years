// The plate has the proportions and coordinates of the course's Baym diagram.
// The two fans are drawings. The separate resistance test has no sample map.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { frames, LAST, PICK } from "../../sims/megaplate-contours";
import { C, cached, clamp, faded, lerp, mix, wash } from "../kit";

const band = 600 / 9, seam = frames[PICK + 1].left;
const dark = mix(C.ink, C.machine, .19);
export const blue = mix(C.membrane, C.ink, .16);
const dish = new Path2D();
dish.roundRect(0, 0, 600, 300, 7);

function curve(row: Float32Array, start = 0, end = 300) {
  const p = new Path2D();
  for (let y = start; y <= end; y++) p.lineTo(row[y], y);
  return p;
}

const pocket = curve(seam, 80, 150);
pocket.quadraticCurveTo(93, 139, 85, 115);
pocket.quadraticCurveTo(95, 91, seam[80], 80);
pocket.closePath();

function black() {
  return cached("agar", () => plate(600, 300, c => {
    fill(c, dish, dark);
    const rand = brushRandom(319);
    for (let i = 0; i < 43; i++) {
      bloom(c, 600 * rand(), 300 * rand(), 42 + 130 * rand(), 18 + 60 * rand(), i % 3 ? C.ink : C.machine, .13, 33 + i);
    }
    grain(c, dish, .21);
  }));
}

// Scallops of older growth remain visible under the fresh edge. Radial cuts
// follow each lobe from its narrow root to the curved rim.
function fan(c: Pen, root: number, mid: number, row: Float32Array, first: number, last: number) {
  const rand = brushRandom(mid + 313), area = curve(row, first, last);
  const at = (y: number, k: number) => [lerp(root, row[y], k), lerp(mid, y, k)] as const;
  area.quadraticCurveTo(root + 12, lerp(mid, last, .78), root, mid);
  area.quadraticCurveTo(root + 9, lerp(mid, first, .61), row[first], first);
  c.save();
  c.clip(area);
  fill(c, area, mix(C.paper, C.machine, .29));
  bloom(c, root, mid, 72, 47, C.membrane, .25, mid);
  bloom(c, row[mid], mid - 8, 64, 50, C.card, .89, mid + 5);
  for (let i = 0; i < 155; i++) {
    const y = Math.floor(lerp(first, last, rand())), k = rand() * .91;
    const p = new Path2D();
    p.moveTo(...at(y, k));
    p.quadraticCurveTo(...at(Math.min(last, y + 2), k + .17), ...at(y, k + .35));
    line(c, p, wash(i % 3 ? C.card : blue, .04 + .26 * rand()), .25 + 1.7 * rand() ** 3);
  }
  for (let i = 0; i < 30; i++) {
    const k = 1 - i * .029, arc = new Path2D();
    const a = first + Math.floor(rand() * (last - first) * .64);
    const b = Math.min(last, a + 8 + rand() * 49);
    for (let y = a; y < b; y++) arc.lineTo(...at(y, k));
    line(c, arc, wash(i % 3 ? C.ink : C.card, .11 + .27 * rand()), .23 + rand() * .63);
  }
  line(c, area, C.paper, 4);
  c.restore();
  line(c, area, wash(dark, .42), .72);
}

function lawn() {
  return cached("lawn", () => plate(600, 300, c => {
    const rand = brushRandom(789);
    fill(c, dish, mix(C.paper, C.machine, .13));
    for (let i = 0; i < 105; i++) {
      bloom(c, 600 * rand(), 300 * rand(), 14 + 55 * rand(), 13 + 26 * rand(), i % 2 ? C.machine : C.card, .18, i + 159);
    }
    for (const side of [0, 600]) {
      c.save();
      c.translate(side, 0);
      if (side) c.scale(-1, 1);
      const east = (f: number) => frames[f].right.map(x => 600 - x);
      const row = side ? east(LAST) : frames[LAST].left;
      const early = side ? east(0) : frames[0].left;
      for (let a = 0; a < 300;) {
        const b = Math.min(300, a + 23 + Math.round(rand() * 52));
        fan(c, -15 - 18 * rand(), Math.floor(lerp(a, b, .25 + .5 * rand())), early, a, b);
        a = b;
      }
      c.fillStyle = wash(C.paper, .36);
      c.fillRect(0, 0, band, 300);
      fan(c, 102, 30, row, 0, 63);
      fan(c, 95, 261, row, 220, 300);
      fan(c, 88, 183, row, 60, 220);
      fan(c, 85, 184, side ? east(2) : seam, 150, 220);
      fan(c, 85, 115, side ? east(2) : seam, 80, 150);
      c.restore();
    }
    for (let i = 0; i < 14600; i++) {
      dot(c, rand() * 600, rand() * 300, .16 + .91 * rand() ** 3, wash(i % 4 ? C.card : dark, .08 + .32 * rand()));
    }
    grain(c, dish, .34);
  }));
}

// Just as in megaplate.ts, interpolate along the old rim first. Interpolating
// the entire silhouette at once would swallow the whole exposed edge in a frame.
function contact(row: Float32Array) {
  let y = 150;
  while (y > 60 && row[y] > seam[y]) y--;
  return y;
}

function rim(side: "left" | "right", growth: number, page: number) {
  const i = Math.ceil(page), a = frames[Math.max(0, i - 1)][side], b = frames[i][side];
  const p = 1 + page - i, west = side === "left";
  const start = west ? contact(a) : 0, end = west ? contact(b) : 0;
  return a.map((x, y) => {
    const tooth = 1.2 * Math.sin(.64 * y) + .71 * Math.sin(1.71 * y);
    const front = band - 2 + tooth;
    if (growth < 1) {
      const wave = .13 * Math.cos(y * .145 + (west ? 1 : 3)) + .055 * Math.cos(y * .37);
      const d = lerp(-4, front, clamp(growth + Math.sin(Math.PI * growth) * wave));
      return west ? d : 600 - d;
    }
    const delay = y < start && y > end ? (start - y) / (start - end) : 0;
    const pos = lerp(x, b[y], clamp((p - delay) / (1 - delay)));
    return lerp(west ? front : 600 - front, pos, clamp(growth - 1));
  });
}

function coast(c: Pen, side: "left" | "right", row: Float32Array) {
  const x = side === "left" ? 0 : 600;
  const edge = curve(row), area = new Path2D(edge);
  area.lineTo(x, 300);
  area.lineTo(x, 0);
  area.closePath();
  c.save();
  c.clip(area);
  c.drawImage(lawn(), 0, 0, 600, 300);
  line(c, edge, wash(C.card, .72), 6);
  c.restore();
  line(c, edge, C.card, 1.3);
  const rand = brushRandom(816);
  for (let i = 0; i < 690; i++) {
    const y = Math.floor(rand() * 300);
    dot(c, row[y] + (rand() - .5) * 2, y, .24 + rand() ** 4 * .94, wash(C.card, .76));
  }
}

// Growth 0..1 fills the ends, 1..2 reaches the first outline in frames.
// Page then runs along those outlines to LAST.
export function paintDish(c: Pen, growth: number, page: number, steps: number, tint = 0, trace = 0) {
  c.save();
  line(c, dish, C.ink, 14);
  line(c, dish, mix(C.water, C.machine, .32), 10.5);
  line(c, dish, C.card, 6);
  line(c, dish, C.ink, 3.6);
  c.clip(dish);
  c.drawImage(black(), 0, 0, 600, 300);
  for (let i = 0; i < 9; i++) {
    const level = Math.abs(4 - i);
    c.fillStyle = wash(C.water, level * (level === 4 ? .063 : .06 * steps));
    c.fillRect(i * band, 0, band, 300);
  }
  const left = rim("left", growth, page);
  if (growth > 0) {
    coast(c, "left", left);
    coast(c, "right", rim("right", growth, page));
  }
  for (let i = 1; i < 9; i++) {
    const x = i * band, alpha = i === 1 || i === 8 ? 1 : steps * (1 - tint);
    line(c, `M${x} 0v300`, wash(C.ink, .48 * alpha), 2.5);
    line(c, `M${x + .6} 0v300`, wash(C.paper, .69 * alpha), 1.24);
  }
  faded(c, tint, () => {
    // Inset the stain from the traced boundary so the white cells at
    // the upper shoulder remain visible even at the widest view.
    line(c, pocket, C.paper, 7);
    c.translate(142, 114);
    c.scale(.87, .79);
    c.translate(-142, -114);
    fill(c, pocket, wash(C.membrane, .69));
    line(c, pocket, blue, .95);
  });
  faded(c, trace, () => {
    const y = contact(left);
    if (y < 80) return;
    const arc = curve(seam, 80, y);
    line(c, arc, dark, 4.1);
    line(c, arc, C.energy, 2.6);
    dot(c, seam[y], y, 3.4, dark);
    dot(c, seam[y], y, 2.44, C.energy);
  });
  c.restore();
}
