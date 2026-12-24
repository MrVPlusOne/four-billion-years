// One specimen under the room light and on film. As in the course's tobacco
// print, the brightness of each blade falls away from the branching veins.
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, faded, lerp, mix, wash } from "../kit";

export const black = "rgb(4,9,13)";
const green = mix(C.ok, C.energy, .32);
// Gain on the long exposure. The warm yellow of the lantern has a colder green cast on film.
export const light = "rgb(200,255,119)";
const hot = mix(light, C.paper, .57), sap = mix(green, light, .5);
const stem = new Path2D("M390 521C373 409 428 271 389 136Q393 125 398 137C446 270 391 406 410 521Q400 524 390 521Z");
const ascent = new Path2D("M400 518C382 407 435 269 394 137");

type Layer = "room" | "ribs" | "blade" | "veins" | "lace";
type Point = [number, number];
// Base, displacement to the tip, half width, arch of the midrib, illumination.
type Leaf = [number, number, number, number, number, number, number];
const behind: Leaf[] = [
  [395, 384, 236, 118, 54, 38, .47],
  [403, 319, -257, -28, 58, 39, .37],
  [410, 248, 174, -209, 41, 27, .43],
  [406, 210, -78, -184, 41, 14, .6],
];
const front: Leaf[] = [
  [394, 370, -355, 78, 79, 82, .98],
  [403, 327, 361, 10, 72, 54, .92],
  [409, 272, -324, -117, 75, 33, .81],
  [409, 239, 313, -92, 65, 59, 1],
  [407, 207, -220, -151, 39, 20, .66],
  [399, 160, 79, -137, 31, 15, .76],
  [396, 144, -128, -102, 31, 13, .98],
  [402, 180, 137, -53, 33, 24, .74],
  [398, 355, 46, 137, 47, 29, .85],
];

function leaf(c: Pen, [x, y, dx, dy, half, bow, strength]: Leaf, layer: Layer) {
  const length = Math.hypot(dx, dy);
  const near = layer === "room", bend = Math.sign(dx) * bow;
  const mid = (u: number) => -4 * u * (1 - u) * bend;
  // The margins ripple independently and fold in towards the tip.
  const point = (u: number, v: number): Point => {
    const span = half * Math.sin(Math.PI * u ** .9) ** 1.05;
    const curve = Math.sin(39 * u + x + 3 * v) + .42 * Math.sin(81 * u + y);
    return [length * u, mid(u) + span * v * (1 + .041 * curve + v * .14 * Math.sin(x + 7 * u))];
  };
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(dy, dx));
  const blade = new Path2D();
  for (let i = 0; i <= 240; i++) blade.lineTo(...point(1 - Math.abs(i / 120 - 1), i < 120 ? 1 : -1));
  blade.closePath();
  const rib = new Path2D();
  rib.moveTo(0, -half * .052);
  rib.quadraticCurveTo(length / 2, -2 * bend - 1.3, length, 0);
  rib.quadraticCurveTo(length / 2, -2 * bend + 1.3, 0, half * .052);
  // Opaque masks keep a hidden leaf from shining through one in front.
  fill(c, blade, black);
  c.globalAlpha *= strength;
  if (near || layer === "blade") {
    const dark = near ? mix(black, C.ok, .29) : mix(black, C.ok, .33);
    const bright = near ? mix(green, C.water, .13) : sap;
    fill(c, blade, dark);
    c.save();
    c.clip(blade);
    const sun = -Math.sign(dx);
    bloom(c, ...point(.41, sun * .42), length * .56, half * .85, bright, .58, y);
    bloom(c, ...point(.76, -.15 * sun), length * .32, half * .71, bright, .29, x);
    bloom(c, ...point(.56, -.45 * sun), length * .36, half * .74, black, .47, y + 3);
    bloom(c, ...point(.21, -.51 * sun), length * .19, half * .62, bright, .27, y + 95);
    grain(c, blade, near ? .37 : .84);
    c.restore();
    line(c, blade, wash(near ? mix(green, C.paper, .55) : light, near ? .69 : .88), 1.3);
  }

  if (near || layer === "veins" || layer === "lace") {
    const forks = new Path2D(), web = new Path2D();
    for (const side of [-1, 1]) {
      const rng = brushRandom(x * 100 + y + 536 * side);
      const n = Math.round(length / 46) + 1;
      const bases = Array.from({ length: n }, (_, i) => .042 + .866 * (i + rng() * .34) / n);
      // Each branch turns towards the tip as it nears the margin. Across
      // two neighbours run a series of smaller loops, like the mesh of lace.
      const vein = (i: number, v: number) => {
        const u = bases[i];
        const reach = Math.min(.986 - u, .16 + .058 * u);
        return point(u + reach * v, side * Math.sin(1.36 * v));
      };
      for (let i = 0; i < n; i++) {
        const branch = new Path2D();
        for (let j = 0; j <= 20; j++) branch.lineTo(...vein(i, j / 20));
        if (layer !== "lace") {
          line(c, branch, wash(near ? black : light, near ? .29 : .23), near ? 3.4 : 5);
          line(c, branch, wash(near ? C.paper : hot, near ? .34 : .87), 2.1 - .98 * i / n);
        }
        if (!i || layer === "veins") continue;
        for (let j = 0; j < 7; j++) {
          const v = .016 + (j + .29 * rng()) * .125;
          const a = vein(i - 1, v + .112), b = vein(i, v);
          const between = (k: number): Point => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
          const [x, y] = between(.53), d = (rng() - .1) * side * 7;
          forks.moveTo(...a);
          forks.bezierCurveTo(x - 3, y - d, x + 3, y + d * 1.5, ...b);
          const [u, w] = vein(i, v + .118);
          web.moveTo(x, y);
          web.quadraticCurveTo(x + 6, y + d, x + u - b[0], y + w - b[1]);
          web.moveTo(...between(.26));
          web.lineTo(x - 2, y + w - b[1]);
        }
      }
    }
    c.save();
    c.clip(blade);
    line(c, forks, wash(near ? C.water : light, near ? .15 : .54), near ? .78 : 1.08);
    line(c, web, wash(near ? C.water : sap, near ? .09 : .72), .72);
    c.restore();
  }
  if (near || layer === "ribs") {
    line(c, rib, wash(near ? black : sap, .48), 3.2);
    fill(c, rib, near ? mix(green, C.paper, .45) : hot);
  }
  c.restore();
}

const width = 800, height = 540;
function specimen(layer: Layer) {
  return cached(layer, () => plate(width, height, c => {
    for (const blade of behind) leaf(c, blade, layer);
    fill(c, stem, layer === "room" ? green : layer === "blade" ? mix(sap, black, .32) : black);
    if (layer === "ribs" || layer === "room") line(c, ascent, layer === "room" ? mix(green, C.paper, .46) : hot, 4);
    for (const blade of front) leaf(c, blade, layer);
  }));
}

/** Place the bottom of the stem in the pot. */
export function potted(c: Pen) {
  c.drawImage(specimen("room"), 386, 35, 552, 373);
}

/** The long exposure develops in stages, from the stout midribs down to the hairline veins. */
export function photograph(c: Pen, ribs: number, blade: number, veins: number, lace: number) {
  const show = (tile: HTMLCanvasElement, amount: number) =>
    faded(c, amount, () => c.drawImage(tile, 0, 0, width, height));
  // The soft scatter is printed behind the same, sharp lines.
  const halo = cached("scatter", () => plate(width / 3, height / 3, p => {
    p.filter = `blur(${p.canvas.width * .023}px)`;
    p.drawImage(specimen("blade"), 0, 0, width / 3, height / 3);
    p.globalCompositeOperation = "lighter";
    p.drawImage(specimen("ribs"), 0, 0, width / 3, height / 3);
  }));
  show(halo, .62 * blade);
  c.save();
  c.globalCompositeOperation = "lighter";
  show(specimen("blade"), .61 * blade);
  show(specimen("ribs"), .8 * ribs);
  show(specimen("veins"), veins * .78);
  show(specimen("lace"), lace * .83);
  c.restore();
}

/** Light from a lantern or a chemical reaction falls off rapidly with distance. */
export function shine(c: Pen, x: number, y: number, radius: number, ink: string, alpha: number) {
  const g = c.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, wash(ink, alpha));
  g.addColorStop(.38, wash(ink, alpha * .42));
  g.addColorStop(1, wash(ink, 0));
  c.fillStyle = g;
  c.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
}
