// Hand plate, digital rays and volar pads after Keibel & Mall, Manual of
// Human Embryology I (1910), figs. 53, 296 and 73. Slightly spread the
// fingers of the last specimen so the four new spaces can be read at a distance.
import { tr } from "../../i18n";
import { cellStamp } from "../../sims/cell-stamp";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { closeUp } from "./hand-cell";
import { birds } from "./hand-feet";
import { messenger } from "./organizer";

const skin = mix(C.paper, C.proton, 0.37),
  sepia = mix(C.ink, C.proton, 0.53);
const shell = mix(C.paper, C.proton, 0.23);

// Corresponding points around the two silhouettes. A valley follows
// each tip, so its two sides can grow apart without a cut in the skin.
const paddle = [
  [61, 723, 91, 496, 88, 431, 74, 402],
  [35, 338, 9, 323, 6, 270],
  [2, 221, 18, 189, 43, 161],
  [51, 151, 61, 140, 72, 130],
  [83, 119, 97, 107, 110, 98],
  [127, 88, 136, 83, 150, 79],
  [159, 76, 172, 72, 183, 70],
  [202, 66, 223, 65, 240, 66],
  [252, 67, 265, 68, 273, 70],
  [278, 71, 288, 73, 293, 74],
  [318, 81, 332, 90, 349, 99],
  [362, 106, 373, 114, 382, 123],
  [388, 128, 397, 138, 405, 148],
  [435, 181, 465, 224, 475, 263],
  [489, 308, 482, 341, 433, 374],
  [390, 404, 365, 422, 369, 463],
  [370, 497, 374, 598, 386, 722],
];
const palm = [
  [56, 723, 76, 511, 101, 447, 77, 395],
  [46, 317, 11, 272, 5, 202],
  [1, 146, 55, 137, 68, 180],
  [80, 210, 86, 249, 93, 245],
  [101, 241, 84, 129, 94, 103],
  [107, 65, 158, 64, 164, 108],
  [171, 151, 164, 214, 175, 216],
  [189, 218, 173, 109, 183, 78],
  [195, 34, 266, 37, 262, 94],
  [259, 139, 253, 195, 265, 196],
  [278, 196, 282, 134, 290, 102],
  [303, 48, 380, 64, 373, 116],
  [368, 156, 349, 249, 357, 271],
  [372, 296, 404, 222, 445, 234],
  [492, 240, 522, 293, 472, 322],
  [397, 371, 356, 423, 348, 477],
  [333, 536, 330, 593, 337, 722],
];

function outline(k: number) {
  const path = new Path2D();
  const [x, y, ...rest] = paddle[0].map((u, j) => lerp(u, palm[0][j], k));
  path.moveTo(x, y);
  const cubic = ([a, b, c, d, e, f]: number[]) => path.bezierCurveTo(a, b, c, d, e, f);
  cubic(rest);
  for (let i = 1; i < paddle.length; i++) cubic(paddle[i].map((u, j) => lerp(u, palm[i][j], k)));
  return path;
}

function pigment() {
  return cached("palm", () =>
    plate(580, 750, c => {
      c.translate(40, 0);
      c.fillStyle = skin;
      c.fillRect(-40, 0, 580, 750);
      bloom(c, 98, 260, 155, 187, C.proton, 0.24, 19);
      bloom(c, 271, 307, 193, 94, C.proton, 0.12, 28);
      bloom(c, 474, 349, 116, 142, sepia, 0.28, 24);
      bloom(c, 131, 524, 102, 234, C.paper, 0.35, 12);
      bloom(c, 218, 475, 129, 187, C.paper, 0.29, 351);
      fill(
        c,
        "M77 369C95 444 188 441 228 416C268 403 265 368 316 407Q381 462 459 329L382 567Q282 478 167 467C118 462 67 413 77 369Z",
        wash(sepia, 0.13)
      );
      fill(c, "M156 323Q246 371 278 329C287 418 199 452 174 416C152 389 132 362 156 323Z", wash(C.paper, 0.24));
      bloom(c, 385, 594, 128, 262, sepia, 0.24, 77);
      bloom(c, 282, 417, 178, 68, sepia, 0.27, 11);
      // Broad light in the palm, then the raised ball at the base of the thumb.
      bloom(c, 211, 381, 103, 71, C.paper, 0.26, 13);
      bloom(c, 133, 379, 65, 42, C.energy, 0.09, 15);
      bloom(c, 265, 342, 104, 55, C.proton, 0.12, 76);
      bloom(c, 113, 333, 61, 88, C.paper, 0.25, 341);
      bloom(c, 338, 359, 65, 61, C.paper, 0.28, 49);
      for (let i = 0; i < 27; i++) {
        const x = 308 + 3 * i;
        line(c, `M${x} 603q-13 -93 42 -162`, wash(sepia, 0.14 + i * 0.006), 0.85);
      }
      grain(c, new Path2D("M-40 0H540V750H-40Z"), 0.24);
    })
  );
}

// Draw the pad and its ray in the same local coordinates as the tip moves.
const fingers = [
  [130, 314, 60, 195, 41, 189, 29],
  [170, 288, 132, 133, 130, 111, 32],
  [223, 282, 227, 109, 222, 87, 37],
  [286, 296, 328, 139, 331, 112, 36],
  [350, 355, 417, 246, 444, 278, 40],
];
function digit(c: Pen, i: number, k: number, rays: number) {
  const [x, y, u, v, a, b, r] = fingers[i],
    dx = lerp(u, a, k) - x,
    dy = lerp(v, b, k) - y;
  const h = Math.hypot(dx, dy);
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(dx, -dy));
  const pad = cached(`finger ${i}`, () =>
    plate(154, 330, p => {
      bloom(p, 99, 157, 47, 131, sepia, 0.21, 22 + i);
      fill(
        p,
        "M49 46C31 56 27 101 35 135Q38 149 30 200C57 190 71 201 85 213Q133 203 121 134Q114 36 86 32C108 63 99 115 66 116Q27 120 49 46Z",
        wash(sepia, 0.13)
      );
      fill(p, "M47 59Q68 25 94 63Q112 132 56 132Q36 116 47 59Z", wash(C.paper, 0.19));
      bloom(p, 66, 94, r + 2, 66, C.paper, 0.22, 24 + i);
      bloom(p, 73, 74, r * 0.91, r, C.paper, 0.36, 77 + i);
      bloom(p, 77, 247, r * 0.91, r, C.paper, 0.29, 142 + i);
      for (let j = 0; j < 8; j++) {
        line(p, `M${48 + j * 2} ${131 + j * 5}q19 15 52 -3`, wash(sepia, 0.19), 0.85);
      }
      for (let j = 0; j < 9; j++) line(p, `M${98 + 3 * j} ${97 - 4 * j}q8 23 -4 57`, wash(sepia, 0.37), 0.8);
    })
  );
  faded(c, 0.2 + 0.8 * k, () => c.drawImage(pad, -77, -h * 1.4, 154, h * 1.88));
  faded(c, rays, () => {
    const ray = new Path2D(
      `M-10 23C-20 -6 -11 -45 -18 ${-h + 20}Q-26 ${-h - 23} 0 ${-h - 22}Q23 ${-h - 21} 17 ${-h + 18}C10 -45 21 9 11 23Q1 38 -10 23`
    );
    fill(c, ray, mix(C.paper, C.energy, 0.1));
    line(c, ray, wash(sepia, 0.81), 1.7);
    line(c, `M10 10Q8 ${-h * 0.65} 12 ${-h}`, wash(C.proton, 0.34), 4);
    const rng = brushRandom(174 + i);
    for (let j = 0; j < 72; j++) dot(c, rng() * 19 - 10, 19 - rng() * (h + 31), 1 + rng() * 1.5, wash(sepia, 0.26));
  });
  c.restore();
}

// As in sims/digits, cells disappear from the rim towards the palm.
// Position in a web sets both the arrival of the signal and the delay.
const webs = [
  [91, 147, 111, 221],
  [181, 92, 186, 210],
  [274, 94, 265, 213],
  [393, 172, 344, 278],
];
const webCells = webs.flatMap(([x, y, u, v], i) => {
  const rand = brushRandom(482 + i);
  return Array.from({ length: 13 }, (_, j) => {
    const row = Math.floor(j / 2.5),
      k = row / 5;
    const n = j % 5;
    const col = n < 3 ? n - 1 : n - 3.5;
    return {
      x: lerp(x, u, k) + col * (i === 0 ? 12.5 : 16) + rand() * 4 - 2,
      y: lerp(y, v, k) + (i === 0 ? -col * 7 : i === 3 ? col * 7 : col * 2) + rand() * 6,
      r: (i === 0 ? 6 : 7.4) + 1.3 * rand(),
      at: k * 0.43 + rand() * 0.08,
      seed: rand() * 6,
    };
  });
});
// Middle row of the third web, between the middle and index fingers.
const focus = webCells[2 * 13 + 6];

function tissue(c: Pen, t: number, death: number, signal: number, hand: Path2D) {
  c.save();
  c.clip(hand);
  const tile = cached("web", () => cellStamp(shell));
  for (const cell of webCells) {
    const p = clamp((death - cell.at) / 0.37),
      { x, y, r, seed } = cell;
    if (p === 1) continue;
    const radius = r * (1 + 0.047 * Math.sin(t * 2 + seed)) * (1 - 0.82 * p);
    if (p < 0.5) {
      c.save();
      c.translate(x, y);
      c.rotate(seed);
      c.drawImage(tile, -radius, -radius, radius * 2, radius * 2);
      c.restore();
    } else
      for (let i = 0; i < 3; i++) {
        const angle = i * 2.094 + seed;
        dot(c, x + Math.cos(angle) * 4, y + Math.sin(angle) * 4, r * 0.68 * (1 - p), sepia);
      }
  }
  c.restore();
  for (const [x, y, u, v] of webs) {
    const k = ease(signal, 0, 0.84);
    faded(c, ease(signal, 0, 0.25) * (1 - ease(death, 0, 0.38)), () => {
      messenger(c, lerp(x - (u - x) * 0.9, x, k), lerp(y - (v - y) * 0.58, y - 5, k), 15);
    });
  }
}

function littleHand(c: Pen, t: number, rays: number, cells: number, death: number, signal: number) {
  const k = ease(death, 0.06, 0.94),
    shape = outline(k);
  c.save();
  c.clip(shape);
  c.drawImage(pigment(), -40, 0, 580, 750);
  for (let i = 0; i < 5; i++) digit(c, i, k, ease(rays, i * 0.1, 0.59) * (1 - k));
  line(c, shape, wash(sepia, 0.12), 22);
  faded(c, k, () => {
    const crease = wash(sepia, 0.46);
    line(c, "M124 313Q149 304 182 316Q242 333 278 311M289 413C275 399 264 363 304 320Q322 302 338 300", crease, 1.4);
    line(c, "M147 321Q187 318 205 330M274 372Q272 340 306 315M116 447Q190 456 234 445M169 459Q208 464 229 457", crease, 0.95);
  });
  line(c, shape, wash(C.paper, 0.46), 7);
  c.restore();
  line(c, shape, sepia, 2.2);
  faded(c, cells, () => tissue(c, t, death, signal, shape));
}

function before(c: Pen, t: number, m: Moments) {
  const a = (zh: string, en: string) => m("paddle", zh, en);
  const weeks = a("长到六个星期左右", "About six weeks"),
    five = a("五根手指", "with all five");
  const gaps = a("中间的缝", "So where"),
    cells = a("缝里的细胞", "The cells in between");
  const signal = a("收到一个信号", "got a signal"),
    apart = a("就自己拆掉自己", "took themselves apart");
  const dead = a("死去了", "and died"),
    duck = a("鸭子的脚", "A duck's foot");
  const show = ease(t, duck - 1, 1.64),
    start = m("paddle");
  const near = ease(t, gaps, 2.2),
    swell = ease(t, start, five - start);
  const zoom = 1 + 0.14 * swell + 0.15 * near - 0.51 * show;
  const death = clamp((t - apart) / Math.max(1, dead - apart + 0.3));
  const rays = clamp((t - five) / clamp(gaps - five - 0.14, 1.1, 2.1));
  c.save();
  c.translate(480 + 218 * show, 262 + 53 * near - 73 * show + 2 * Math.sin(t));
  c.scale(zoom, zoom);
  c.rotate(-0.17 + 0.21 * near + 0.045 * show + 0.014 * Math.sin(0.69 * t));
  c.translate(-238, -250);
  littleHand(c, t, rays, ease(t, cells), death, clamp((t - signal) / Math.max(0.55, apart - signal)));
  c.restore();
  say(c, tr("约 6 周", "~6 weeks"), 790, 112, { size: 32, weight: 600, alpha: during(t, weeks, gaps) });
}

// Return to the very same web for the close-up, and through the space
// it leaves for the last line.
function detail(c: Pen, t: number, m: Moments) {
  const start = m("tidy"),
    burst = m("tidy", "它不是", "It doesn't");
  const last = m("tidy", "这也是", "It's the last job"),
    end = m.end("tidy");
  const travel = (at: number, over: number) => (1 - Math.cos(Math.PI * clamp((t - at) / over))) / 2;
  const enter = travel(start + 0.32, Math.min(3.55, burst - start + 0.25));
  const exit = travel(last + 0.39, clamp(end - last - 0.97, 1.8, 3.1));
  const k = enter - exit,
    gone = t >= last;
  const magnify = ease(k, 0.62, 0.3);
  const zoom = Math.pow(17, k);
  const z = 1.15 * zoom;
  faded(c, 1 - magnify, () => {
    c.translate(480, 260);
    c.scale(z, z);
    c.rotate(-0.09 * (1 - k));
    const center = 1 - (1 - k) ** 6;
    c.translate(-lerp(238, focus.x, center), -lerp(250, focus.y, center));
    littleHand(c, t, 1, 1 - ease(k, 0.43, 0.32), gone ? 1 : 0, 0);
    if (!gone)
      faded(c, ease(k, 0, 0.09) * (1 - ease(k, 0.5, 0.19)), () => {
        const mark = oval(focus.x, focus.y, 11);
        line(c, mark, C.paper, 5 / z);
        line(c, mark, C.ink, 2.5 / z);
      });
  });
  // Replace the tiny tissue stamp while its nucleus is still in register.
  const reveal = gone ? magnify : ease(k, 0.43, 0.23);
  faded(c, reveal, () => closeUp(c, t, m, zoom / 17, magnify));
}

export function paint(c: Pen, t: number, m: Moments) {
  const duck = m("paddle", "鸭子的脚", "A duck's foot");
  const tryIt = m("paddle", "有人在小鸡的脚上", "Researchers blocked");
  const tidy = m("tidy"),
    back = ease(t, tidy, 0.76);
  c.drawImage(ground("water"), 0, 0, 960, 540);
  faded(c, (1 - back) * (1 - ease(t, tryIt, 0.66)), () => before(c, t, m));
  faded(c, (1 - back) * ease(t, duck, 0.7), () => birds(c, t, m));
  faded(c, back, () => detail(c, t, m));
}
