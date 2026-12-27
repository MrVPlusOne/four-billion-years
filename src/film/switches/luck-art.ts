// The pigment of the envelope stays in place while the amount
// of light coming from the proteins inside it changes.
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, faded, mix, wash } from "../kit";

const rim = mix(C.membrane, C.water, .61);
// Fluorescence uses the same pigments as the printed figure at higher exposure.
export const blue = mix(C.ink, C.reporterA, 1.63);
export const yellow = mix(C.ink, C.reporterB, 1.3);
export const light = mix(C.ink, mix(C.ok, C.reporterB, .09), 1.95);

/** Light scattered by fluorescent proteins into the surrounding water. */
export function radiance(c: Pen, x: number, y: number, rx: number, ry: number, ink: string, opacity: number) {
  if (opacity <= .002) return;
  c.save();
  c.translate(x, y);
  c.scale(rx, ry);
  const washout = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  for (const [d, a] of [[0, 1], [.45, .59], [.7, .2], [1, 0]]) washout.addColorStop(d, wash(ink, opacity * a));
  c.fillStyle = washout;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}

/** A rod 400 wide about the origin. The pole on the right grows in as the cell divides. */
function skin(pinch = 1, close = false) {
  const path = new Path2D("M-111 -86C-161 -86 -200 -48 -200 -1S-161 85 -111 86Q0 89 110 86");
  const gap = 86 * (1 - pinch);
  path.bezierCurveTo(110 + 51 * pinch, 86, 200, gap + 48 * pinch, 200, gap);
  if (pinch < 1) path[close ? "lineTo" : "moveTo"](200, -gap);
  path.bezierCurveTo(200, -gap - 48 * pinch, 110 + 51 * pinch, -86, 110, -86);
  path.quadraticCurveTo(0, -89, -111, -86);
  return path;
}

function washInside(seed: number) {
  return cached("cytoplasm-" + seed, () => plate(404, 180, c => {
    c.translate(202, 90);
    const body = new Path2D();
    body.rect(-202, -90, 404, 180);
    fill(c, body, mix(C.paper, C.membrane, .26));
    bloom(c, 13, 65, 245, 77, C.membrane, .3, 71);
    bloom(c, -90, -28, 169, 69, rim, .17, seed + 41);
    bloom(c, 100, -65, 120, 59, C.paper, .6, seed + 2);
    const random = brushRandom(seed);
    for (let i = 0; i < 620; i++) {
      const x = random() * 400 - 200, y = random() * 174 - 87, r = random();
      dot(c, x, y, .45 + 2.25 * r ** 3, wash(i % 3 ? rim : C.ink, .12 + .25 * random()));
    }
    grain(c, body, .32);
  }));
}

const cuts = new Path2D();
for (let x = -205; x < 201; x += 3.7) {
  const y = Math.max(0, Math.abs(x) - 110) ** 2 * .008;
  cuts.moveTo(x, 90 - y);
  cuts.quadraticCurveTo(x - x * .025, 81 - .85 * y, x - .05 * x + 4, 74 - .85 * y - 2.5 * Math.sin(x / 17));
}

/** The bacterium as a cutaway. The caller paints its contents in the same coordinates. */
export function rod(c: Pen, lit = 0, pinch = 1) {
  const shape = skin(pinch);
  radiance(c, 0, 0, 310, 195, light, lit * .74);
  c.save();
  // Close just the fill, leaving both halves continuous across the waist.
  c.clip(pinch < 1 ? skin(pinch, true) : shape);
  c.drawImage(washInside(37), -202, -90, 404, 180);
  faded(c, lit, () => {
    fill(c, shape, light);
    c.drawImage(cached("green-wash", () => plate(404, 180, p => {
      bloom(p, 140, 65, 134, 82, C.paper, .57, 16);
      bloom(p, 340, 90, 123, 108, light, .29, 94);
      bloom(p, 160, 170, 190, 51, C.ink, .36, 1);
      const box = new Path2D();
      box.rect(0, 0, 404, 180);
      grain(p, box, .46);
    })), -202, -90, 404, 180);
  });
  line(c, shape, mix(C.membrane, light, .8 * lit), 15);
  line(c, shape, mix(C.paper, light, .5 * lit), 10);
  hatch(c, shape, cuts, wash(C.ink, .5));
  c.restore();
  line(c, shape, C.ink, 2.2);
}

// One closed strand folded back on itself, with a little give in each loop.
const coils = new Path2D(
  "M-147 -5C-146 -40 -119 -50 -95 -28S-67 18 -89 20S-96 -36 -60 -46" +
  "S-31 7 -2 7S26 -21 8 -27S-29 6 7 27S47 -37 79 -42" +
  "S99 16 129 20S148 -32 125 -32S80 14 60 10S49 -17 65 -15" +
  "S112 33 93 45S63 26 40 33S-8 54 -20 33S-55 -31 -75 -3" +
  "S-28 45 -61 47S-110 4 -124 4S-134 38 -114 31S-145 42 -147 -5Z"
);

/** Coiled chromosome seen through the envelope. */
export function chromosome(c: Pen, t: number) {
  c.save();
  c.transform(1, .036 * Math.sin(t), .08 * Math.cos(t * .83), 1 + .046 * Math.sin(t * .76), 0, 0);
  line(c, coils, wash(C.ink, .82), 6);
  line(c, coils, wash(C.water, .84), 2.6);
  c.restore();
}

// A few granules in the water make even a long look into the dark feel alive.
export function suspended(c: Pen, t: number) {
  const rand = brushRandom(391);
  for (let i = 0; i < 122; i++) {
    const x = 1090 * rand() - 65, y = 670 * rand() - 65, a = i * 17 + t * .48;
    dot(c, x + 12 * Math.sin(a), y + 5 * Math.sin(1.5 * a), .5 + rand() ** 3 * 2.8, wash(rim, .08 + .28 * rand()));
  }
}
