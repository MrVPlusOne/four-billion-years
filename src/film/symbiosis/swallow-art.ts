// The arms are part of the outline. Only after their tips meet can the dark
// patch of sea behind the guest give way to the host's pale interior.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { chromosome } from "../../sims/merger-art";
import { C, H, W, cached, ease, faded, ground, lerp, mix, wash } from "../kit";

const { sin, cos } = Math;
const tide = mix(C.ok, C.membrane, .57);
const lip = mix(C.membrane, C.ink, .4);

function undersea() {
  return cached("sea", () => plate(W, H, p => {
    p.drawImage(ground("night"), 0, 0, W, H);
    bloom(p, 341, 110, 714, 412, tide, .67, 68);
    bloom(p, 157, -82, 445, 294, C.ok, .52, 557);
    bloom(p, 677, 311, 381, 219, C.membrane, .29, 375);
    const rng = brushRandom(3123);
    // Uneven bands of light enter at the upper left.
    p.save();
    p.rotate(.33);
    for (let i = 0; i < 18; i++) {
      bloom(p, 18 + rng() * 607, -89 + rng() * 123, 175 + rng() * 280, 37 + rng() * 60,
        i % 3 ? mix(C.water, C.ok, .34) : C.ink, .028 + .04 * rng(), 72 + i);
    }
    p.restore();
    // Suspended sediment, dense below and in the foreground.
    for (let i = 0; i < 39; i++) {
      const x = W * rng(), y = 485 + rng() * 107 - Math.abs(x - 480) * .12;
      bloom(p, x, y, 112 * rng() + 41, 84 * rng() + 40, i % 3 ? C.ink : tide, .31, 90 + i);
    }
    for (let i = 0; i < 23; i++) {
      const x = rng() * W;
      bloom(p, x, 579 + rng() * 14 - Math.abs(x - 480) * .17, 87, 60, C.ink, .54, 210 + i);
    }
    for (let i = 0; i < 1400; i++) {
      const x = W * rng(), y = H * rng();
      dot(p, x, y, .24 + 2.4 * rng() ** 6, wash(i % 3 ? C.water : C.ink, .04 + .21 * rng()));
    }
    const page = new Path2D();
    page.rect(0, 0, W, H);
    grain(p, page, .24);
  }));
}

export function sea(c: Pen, t: number, day: number) {
  if (day < 1) c.drawImage(undersea(), 0, 0, W, H);
  faded(c, day, () => c.drawImage(ground("water"), 0, 0, W, H));
  const rng = brushRandom(1416), flake = mix(C.paper, tide, day);
  for (let i = 0; i < 105; i++) {
    const speed = .2 + rng() ** 2;
    const x = (rng() * 1030 + t * speed * 5 + 6 * cos(t * .53 + i)) % 1030 - 35;
    const y = (rng() * 612 + t * speed * 3 + 7 * sin(t * .32 + i)) % 612 - 36;
    dot(c, x, y, speed * (i % 7 ? 1.8 : 5.3), wash(flake, (.3 - .2 * day) * rng()));
  }
}

// A single piece of painted cytoplasm used below the moving folds and in
// their descendants. Keep the centre clear for the two independent DNA loops.
export function cytoplasm(c: Pen, path: Path2D, x: number, rx: number, ry: number) {
  const paint = cached("cytoplasm", () => plate(540, 402, p => {
    p.fillStyle = mix(C.membrane, C.water, .47);
    p.fillRect(0, 0, 540, 402);
    bloom(p, 227, 124, 255, 154, C.paper, .72, 421);
    bloom(p, 354, 260, 161, 99, C.water, .5, 58);
    bloom(p, 388, 378, 240, 135, C.membrane, .51, 26);
    bloom(p, 45, 269, 84, 177, tide, .46, 17);
    bloom(p, 66, 70, 130, 93, C.water, .62, 249);
    bloom(p, 446, 68, 129, 48, tide, .26, 657);
    bloom(p, 286, 165, 206, 62, C.water, .48, 524);
    bloom(p, 177, 270, 125, 94, C.water, .23, 73);
    bloom(p, 217, 337, 175, 41, tide, .21, 44);
    const rng = brushRandom(113);
    for (let i = 0; i < 1530; i++) {
      const u = rng() * 540, v = rng() * 402;
      const r = .43 + rng() ** 4 * (i % 9 ? 1.6 : 6);
      dot(p, u, v, r, wash(i % 4 ? C.ink : C.paper, .06 + rng() * .2));
      if (r > 3) {
        const arc = new Path2D();
        arc.arc(u, v, r * .9, -.61, 2.7);
        line(p, arc, wash(lip, .4), 1);
      }
    }
    const box = new Path2D();
    box.rect(0, 0, 540, 402);
    grain(p, box, .42);
  }));
  c.save();
  c.clip(path);
  c.drawImage(paint, x - rx, -ry, rx * 2, ry * 2);
  line(c, path, wash(C.membrane, .22), .095 * ry);
  line(c, path, wash(C.water, .74), .056 * ry);
  c.restore();
}

// Wind round the stem and its forks, tapering the widths towards their tips.
// A stroke of the same width throughout would leave a blunt step at each fork.
type Joint = [x: number, y: number, radius: number];

function twig(path: Path2D, points: Joint[]) {
  const side = (i: number, sign: number) => {
    const [x, y, r] = points[i];
    const [a, b] = points[Math.max(0, i - 1)], [u, v] = points[Math.min(points.length - 1, i + 1)];
    const q = sign * r / Math.hypot(u - a, v - b);
    return [x - (v - b) * q, y + (u - a) * q];
  };
  const edges = points.map((_, i) => side(i, 1)).concat(points.map((_, i) => side(i, -1)).reverse());
  const [x, y] = edges[0], [a, b] = edges[edges.length - 1];
  path.moveTo((x + a) / 2, (y + b) / 2);
  edges.forEach(([x, y], i) => {
    const [u, v] = edges[(i + 1) % edges.length];
    path.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2);
  });
  path.closePath();
}

function sprig(c: Pen, x: number, y: number, angle: number, length: number, i: number, t: number) {
  if (length < 1) return;
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(length / 120, (i % 2 ? -1 : 1) * Math.min(1, length / 85));
  const a = sin(t * .86 + i * 1.64), b = cos(t * .63 + i * 3.25);
  const path = new Path2D();
  const h = 14 + a * 8, k = -9 + b * 17;
  twig(path, [[-12,0,12], [12,-13,8], [28,-12,8.4], [53,h,7], [73,h,5.4], [98,k,6.2],
    [119,k,4], [136,k+18,3.7], [151,k+16+12*a,1.6]]);
  twig(path, [[40,0,4.6], [62,0,5.5], [69,-21,3], [84,-40+6*a,4.2], [107,-38+7*b,1.2]]);
  if (i % 3 !== 1) twig(path, [[68,h,5], [92,h-7,3.7], [101,29,3.5], [118,39+12*b,1.7]]);
  line(c, path, wash(tide, .46), 7);
  line(c, path, C.membrane, 3.5);
  fill(c, path, mix(C.membrane, C.water, .59 + .14 * cos(i * 4)));
  const vein = new Path2D();
  vein.moveTo(-10, 0);
  vein.bezierCurveTo(38, -36, 43, h + 11, 71, h);
  vein.bezierCurveTo(95, h - 5, 99, k - 9, 122, k + 4);
  c.clip(path);
  line(c, vein, wash(C.water, .62), 2.2);
  c.restore();
}

// Half-profiles measured from the rear pole. The first four cubics follow
// the outer face of an arm. The final two return along its inner face.
const loose = [-144,89, -87,148, -11,146, 49,145, 67,109, 95,108,
  145,106, 176,159, 225,151, 243,148, 246,137, 235,135,
  187,142, 155,82, 121,84, 99,82, 137,46, 137,0];
const caught = [-144,89, -82,150, -10,149, 63,148, 61,101, 117,95,
  196,86, 244,112, 312,84, 357,65, 375,27, 362,21,
  349,18, 360,69, 277,68, 212,68, 143,90, 143,0];
const joined = [-144,94, -68,172, 7,166, 60,162, 89,141, 153,135,
  238,127, 276,131, 326,107, 357,92, 383,56, 383,0,
  382,51, 336,75, 275,75, 209,75, 146,89, 146,0];
const resting = [-144,103, -48,182, 120,182, 178,182, 205,176, 237,164,
  280,148, 314,128, 337,103, 366,72, 384,43, 384,0];

function profile(t: number, side: number, reach: number, fold: number, settle: number) {
  const r = reach + side * .32 * reach * (1 - reach);
  return loose.map((v, i) => {
    const k = i === 23 ? ease(fold, .3, .7) : fold;
    const point = lerp(lerp(lerp(v, caught[i], r), joined[i], k), resting[i] ?? joined[i], settle);
    if (!(i % 2)) return point;
    // Bend both faces together at the same distance along an arm.
    const wave = .028 * sin(t * .67 + side) + .043 * side * cos(loose[i-1] * .024);
    return side * point * (1 + wave + .16 * (1 - r) * sin(t + side) * (i > 10 ? 1 : 0));
  });
}

function contour(top: number[], bottom: number[], close: boolean) {
  const path = new Path2D();
  path.moveTo(-144, 0);
  const last = close ? 24 : 36;
  for (let i = 0; i < last; i += 6) {
    path.bezierCurveTo(top[i], top[i+1], top[i+2], top[i+3], top[i+4], top[i+5]);
  }
  for (let i = last - 6; i >= 0; i -= 6) {
    path.bezierCurveTo(bottom[i+2], bottom[i+3], bottom[i], bottom[i+1], bottom[i-2] ?? -144, bottom[i-1] ?? 0);
  }
  path.closePath();
  return path;
}

export function embrace(c: Pen, t: number, reach: number, fold: number, settle: number, clarity: number) {
  const top = profile(t, -1, reach, fold, settle), bottom = profile(t, 1, reach, fold, settle);
  const path = contour(top, bottom, fold === 1);
  const length = 1 - settle * .53 - clarity * .47;
  for (let i = 0; i < 10; i++) {
    const a = .96 + i * .484 + .068 * cos(t * .57 + i * 2);
    sprig(c, 119 * cos(a), 123 * sin(a), a + .14 * sin(i * 4), length * (111 + 28 * cos(i * 11)), i, t);
  }
  sprig(c, top[16], top[17], -1.98 + .98 * reach, (1 - fold) * 57, -1, t);
  sprig(c, bottom[16], bottom[17], .7 + .3 * reach, (1 - fold) * 83, 1, t);
  const soft = 1 - clarity;
  line(c, path, wash(C.water, soft * .06), 22);
  line(c, path, wash(C.water, soft * .15), 13);
  cytoplasm(c, path, 120, 270, 205);
  c.save();
  c.clip(path);
  c.beginPath();
  c.rect(-151, 0, 550, 205);
  c.clip();
  // Curved cuts pool on the underside and follow the membrane as it turns.
  for (let i = 0; i < 16; i++) {
    c.save();
    c.translate(0, -7 - i * 3);
    line(c, path, wash(lip, .34 - i * .018), .91);
    c.restore();
  }
  c.restore();
  if (fold === 1 && settle < 1) {
    const seam = new Path2D();
    for (const p of [top, bottom]) {
      seam.moveTo(383 - settle * 42, 0);
      seam.bezierCurveTo(p[24], p[25], p[26], p[27], p[28], p[29]);
      seam.bezierCurveTo(p[30], p[31], p[32], p[33], p[34], p[35]);
    }
    faded(c, 1 - ease(settle, 0, .64), () => {
      c.save();
      c.clip(seam);
      c.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
      c.drawImage(undersea(), 0, 0, W, H);
      c.restore();
      line(c, seam, C.membrane, 6);
      line(c, seam, C.water, 2);
    });
  }
  line(c, path, mix(C.membrane, lip, clarity), 6 - clarity * 2);
  line(c, path, C.water, 1.9 - .6 * clarity);
  c.save();
  c.translate(3 - 8 * settle, 4 + 35 * settle + 8 * sin(t * .62));
  c.rotate(-.16 + .1 * sin(t * .5));
  c.globalAlpha *= .68 - settle * .14;
  chromosome(c, 0, 0, 60 - settle * 14);
  c.restore();
}
