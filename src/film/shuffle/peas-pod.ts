// Two views of a dry pod. The front valve folds down along the lower seam.
// The seed coat and its folds follow the final frame of the article's model.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { DRY, inherit, RADIUS, SEGMENTS } from "../../sims/pea-coat-model";
import { C, cached, camera, ease, faded, lerp, mix, wash } from "../kit";

const husk = mix(C.energy, C.selfish, .23), umber = mix(husk, C.ink, .64);
const sap = mix(C.ok, C.energy, .49), deep = mix(C.ok, C.ink, .53);
const round = inherit(true, false).inside, wrinkled = inherit(false, false).inside;
const half = 162;

function point(rim: Float64Array, i: number, scale: number) {
  const a = 2 * Math.PI * i / SEGMENTS;
  const r = rim[i % SEGMENTS] * scale + 1.7 * Math.sin(5 * a + .5) + 1.1 * Math.sin(3 * a);
  return [r * Math.cos(a), r * Math.sin(a) * .97];
}

// The paper texture stays fixed while the skin takes up the folds.
function shell(folds: boolean) {
  return cached("pea-" + folds, () => plate(2 * half, 2 * half, c => {
    c.translate(half, half);
    const body = new Path2D();
    body.rect(-half, -half, half * 2, half * 2);
    fill(c, body, mix(sap, C.paper, .08));
    bloom(c, 32, 114, 188, 122, deep, .49, 42);
    bloom(c, 129, 11, 64, 129, C.ok, .45, 29);
    bloom(c, -35, -55, 108, 99, mix(C.energy, C.paper, .45), .46, 66);
    bloom(c, -76, -82, 60, 43, C.paper, .44, 91);
    const rand = brushRandom(219);
    for (let i = 0; i < 70; i++) {
      bloom(c, rand() * 300 - 150, rand() * 300 - 150, 4 + rand() * 30, 6 + rand() * 23,
        i % 4 ? C.paper : deep, .03 + .065 * rand(), i + 81);
    }
    for (let i = 0; i < 1100; i++) {
      dot(c, 300 * rand() - 150, 300 * rand() - 150, rand() ** 3 * 1.12 + .14, wash(i % 3 ? deep : C.paper, .24));
    }
    // Gather the engraving on the underside, leaving the lit shoulder open.
    for (let i = 0; i < 19; i++) {
      const p = new Path2D();
      p.ellipse(-8, -11, 106 + i * 3, 98 + i * 3.23, -.18, 1.36 - i * .083 - .2 * rand(), 1.47 + i * .078 + .24 * rand());
      line(c, p, wash(deep, .29 + rand() * .2), .75);
    }
    if (folds) creases(c);
    grain(c, body, .23);
  }));
}

function creases(c: Pen) {
  // Turn a crease inwards from each valley in the rim. Lost edges and
  // slivers of light on one lip keep the furrows from reading as cuts.
  for (const [i, x1, y1, x2, y2, x3, y3] of [
    [0, 79, 7, 65, 65, 33, 48], [8, 25, 52, 52, -21, -20, -8],
    [18, -25, 86, -74, 72, -61, 15], [27, -101, -25, -28, 46, -8, 25],
    [35, -57, -81, -59, -17, -33, -22], [44, 20, -102, -31, -52, 16, -50],
    [53, 75, -41, 29, -17, 69, -7],
  ]) {
    const [x, y] = point(wrinkled.rim(DRY, false), i, 2.48);
    // Each pool thins to a point. Turn the short cuts along one lip.
    const x0 = x * 1.18, y0 = y * 1.18;
    const fold = (w: number) => `M${x0} ${y0}C${x1 + w} ${y1 + w} ${x2 + .45 * w} ${y2 + .76 * w} ${x3} ${y3}`;
    for (const w of [24, 16, 10, 5, 2]) {
      const shade = fold(w) + `C${x2 - .22 * w} ${y2 - w} ${x1 - w} ${y1 - w} ${x0} ${y0}Z`;
      fill(c, shade, wash(deep, w > 10 ? .21 : .35));
    }
    c.save(); c.translate(-5, -5);
    fill(c, fold(-5) + `C${x2 - 10} ${y2 - 15} ${x1 - 29} ${y1 - 25} ${x0} ${y0}Z`, wash(C.paper, .48));
    c.restore();
    for (let j = 0; j < 6; j++) line(c, fold(j * 3), wash(deep, .62 - .085 * j), .9);
    bloom(c, x * .92, y * .92, 26, 32, deep, .43, i + 30);
    line(c, `M${x} ${y}Q${x1} ${y1} ${(x1 + x2) / 2} ${(y1 + y2) / 2}`, wash(deep, .45), 1.4);
  }
}

export function pea(c: Pen, x: number, y: number, radius: number, folds = 0, angle = 0) {
  // Only the buckling stage is shown here. Both start round, at the same
  // apparent size. The water they took up is the next question.
  const rim = folds ? wrinkled.rim(Math.round(78 + (DRY - 78) * folds), false) : round.rim(DRY, false);
  const shape = new Path2D(), scale = folds ? 2.48 : 2.92;
  for (let i = 0; i <= SEGMENTS; i++) {
    const [u, v] = point(rim, i, scale), [a, b] = point(rim, i + 1, scale);
    if (i) shape.quadraticCurveTo(u, v, (u + a) / 2, (v + b) / 2);
    else shape.moveTo((u + a) / 2, (v + b) / 2);
  }
  shape.closePath();
  const size = radius / (RADIUS * 2.94);
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(size, size);
  c.save(); c.clip(shape);
  if (folds < 1) c.drawImage(shell(false), -half, -half, half * 2, half * 2);
  faded(c, folds, () => c.drawImage(shell(true), -half, -half, half * 2, half * 2));
  line(c, shape, wash(deep, .2), 13);
  c.restore(); line(c, shape, deep, 2.5);
  // The scar of attachment sits just inside the rim.
  c.rotate(lerp(-.54, -.91, folds)); c.translate(0, lerp(121, 96, folds));
  const eye = "M-34 2C-27 -12 19 -13 31 -3C24 8 -22 14 -34 2Z";
  fill(c, eye, mix(C.paper, C.energy, .24));
  line(c, eye, deep, 1.4);
  line(c, "M-23 1Q-6 4 20 -3M-15 7L-20 4M18 4L23 0", umber, 1.8);
  c.restore();
}

const podShape = new Path2D("M-414 22C-364 -46 -356 -131 -221 -156C-116 -179 -64 -152 -4 -160C120 -174 202 -189 291 -141Q339 -115 378 -40C356 51 297 117 185 147C84 176 9 151 -69 158Q-301 180 -414 22Z");

function valve(inside: boolean) {
  return cached("valve-" + inside, () => plate(860, 380, c => {
    c.translate(430, 190);
    fill(c, podShape, mix(husk, C.paper, inside ? .61 : .21));
    c.save(); c.clip(podShape);
    const rand = brushRandom(315);
    bloom(c, 40, 135, 446, 121, umber, inside ? .22 : .56, 60);
    bloom(c, -104, -89, 348, 99, C.paper, .39, 21);
    bloom(c, 360, -78, 202, 118, C.energy, .4, 42);
    for (const x of [-153, 153]) {
      bloom(c, x + 8, 19, 160, 171, inside ? umber : C.paper, .35, 96 + x + 153);
      bloom(c, x - 16, -19, 130, 130, C.paper, .34, 162 + x);
    }
    for (let i = 0; i < 280; i++) {
      const x = 838 * rand() - 419, y = 380 * rand() - 190;
      bloom(c, x, y, 3 + 45 * rand(), 1 + 9 * rand(), i % 4 ? umber : C.paper, .09, i + 5);
    }
    for (let i = -430; i < 382; i += 3 + rand() * 6) {
      const y = rand() * 220 - 157;
      const reach = 37 + 102 * rand(), d = new Path2D();
      d.moveTo(i, y); d.bezierCurveTo(i - 27, y + 40, i - 22, y + reach * .76, i - 96, y + reach);
      line(c, d, wash(umber, .12 + .26 * rand()), .55 + .8 * rand());
    }
    for (let i = 0; i < 26; i++) {
      c.save(); c.translate(0, 2.3 * i);
      line(c, "M-402 27Q-295 171 -80 152C81 140 250 211 372 -40", wash(umber, .64), .93);
      c.restore();
    }
    line(c, podShape, wash(umber, .31), 21);
    line(c, podShape, wash(C.paper, .68), 10);
    grain(c, podShape, .21);
    c.restore();
    line(c, podShape, umber, 2.4);
    line(c, "M-413 24C-365 -32 -345 -132 -217 -150Q-174 -160 -72 -151M21 -155C131 -161 237 -200 325 -103", umber, 1.45);
  }));
}

function ends(c: Pen) {
  const cap = "M362 -58Q403 -66 441 -102L465 -105L469 -88Q401 -71 372 -25Q368 30 280 65Q338 20 341 -24L290 -12Q332 -55 298 -87L252 -143Q313 -128 362 -58Z";
  fill(c, cap, mix(husk, sap, .21));
  fill(c, "M280 65Q338 20 341 -24L290 -12Q344 -44 384 -44Q360 28 280 65Z", wash(umber, .38));
  line(c, cap, umber, 2.7);
  line(c, "M318 -69Q352 -27 370 -41Q404 -77 446 -92M301 51Q360 -1 363 -30M284 -122Q346 -86 345 -42", wash(C.paper, .6), 2.7);
  line(c, "M325 -79L355 -32M308 52Q351 23 358 -16M431 -88L457 -99M-412 21Q-443 19 -449 54Q-452 75 -470 61", umber, 2.5);
  line(c, "M-409 18Q-435 29 -438 48Q-440 81 -476 83", umber, 1.25);
}

export function pod(c: Pen, open: number, focus: number, scale: number) {
  camera(c, -89 + 177 * focus, 0, scale, () => {
    c.rotate(-.157);
    // Only the central part of the curved seam meets the fold axis.
    // Dry fibres stretch across the gap as the tips pull away.
    if (open > .76) {
      const gap = ease(open, .76, .24);
      const edge = 142 + 54 * gap;
      const hinge = `M-203 132Q42 89 244 103Q199 144 259 ${edge}Q18 ${edge - 25} -246 ${edge}Q-168 157 -203 132Z`;
      fill(c, hinge, mix(husk, C.paper, .52));
      line(c, hinge, umber, 1.2);
      for (let i = 0; i < 10; i++) {
        const x = 222 - i * 5;
        line(c, `M${x} 118Q${x - 32} 144 ${x + 33} ${edge}`, wash(umber, .68), .84);
      }
      line(c, `M-303 92Q-243 158 -314 ${edge - 4}M276 85Q257 129 280 ${edge - 14}`, umber, 1.5);
    }
    c.drawImage(valve(true), -430, -190, 860, 380);
    pea(c, -155, 0, 139);
    pea(c, 151, -5, 139, 1);
    c.save();
    // Foreshorten through edge-on, then see the inside of the near valve.
    c.translate(0, 157 - 11 * open); c.transform(1, 0, open * .12, Math.cos(open * 2.02), 0, 0);
    c.drawImage(valve(open > .78), -430, -347, 860, 380);
    c.restore();
    ends(c);
  });
}
