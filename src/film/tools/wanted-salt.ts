// White heaps reflected in the evaporation ponds, with the Mediterranean behind.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, cached, camera, ground, lerp, mix, wash } from "../kit";

const { sin, cos } = Math;
const rose = mix(C.selfish, C.card, .46), purple = mix(C.machine, C.selfish, .45);
const sea = mix(C.membrane, C.reporterA, .4), butter = mix(C.energy, C.paper, .35);
const sun = 704, shore = 194;
const page = () => new Path2D("M0 0H960V540H0Z");

function horizon(c: Pen) {
  const r = brushRandom(2214);
  c.drawImage(ground(), 0, 0, W, H);
  bloom(c, 170, 2, 655, 150, sea, .27, 19);
  bloom(c, 690, 117, 489, 96, butter, .65, 82);
  bloom(c, 850, 17, 318, 53, C.membrane, .24, 23);
  for (let i = 0; i < 36; i++) {
    bloom(c, 330 + 630 * r(), 162 * r(), 180 * r() + 34, 2 + 10 * r(), i % 4 ? C.card : rose, .25, i + 54);
  }
  dot(c, sun, 93, 42, C.card);
  for (let i = 0; i < 10; i++) bloom(c, sun + r() * 220 - 98, 113 + 35 * r(), 85, 2, butter, .31, i + 40);
  for (const d of [
    "M-1 131L65 128L97 132L143 119L156 123L204 116L232 124L258 123L316 130L366 128L456 149L502 155H-1Z",
    "M-1 113L48 122L66 118L89 121L168 138L216 134L349 157H-1Z",
    "M964 95L934 104L918 106L891 123L873 126L809 150L762 154H964Z",
  ]) fill(c, d, wash(C.machine, .37));
  const waves = new Path2D("M0 154H960V199H0Z");
  fill(c, waves, mix(sea, C.water, .31));
  c.save();
  c.clip(waves);
  bloom(c, 460, 178, 480, 31, sea, .6, 2);
  bloom(c, sun, 165, 95, 64, butter, .82, 71);
  for (let i = 0; i < 580; i++) {
    const x = r() * W, y = 154 + r() * 40;
    line(c, `M${x} ${y}h${r() * 43}`, wash(i % 3 ? C.card : C.membrane, .43 * r()), .5 + r());
  }
  c.restore();
  line(c, "M0 154H960", wash(C.ink, .41), .85);
}

// A dark, cool facet on each lee face. Small chips break the ridge line.
function heap(c: Pen, x: number, y: number, w: number, h: number) {
  const r = brushRandom(56 + x), shape = new Path2D();
  c.save();
  c.translate(x, y);
  shape.moveTo(-w * .48, 0);
  for (let i = 0; i <= 96; i++) {
    const u = i / 96, v = Math.min(1, u * 2.62, (1 - u) * 1.71);
    shape.lineTo(w * (u - .48), -h * v + h * (.021 * sin(i * .3) + .035 * r()));
  }
  shape.closePath();
  fill(c, shape, C.card);
  c.save();
  c.clip(shape);
  fill(c, `M${-.087 * w} ${-h}L${.079 * w} 0H${-w}V${-h * 1.1}Z`, mix(C.machine, C.water, .52));
  bloom(c, -w * .27, -2, w * .27, h * .66, C.membrane, .33, 7);
  bloom(c, w * .25, -h * .37, w * .24, h * .73, butter, .16, 48);
  for (let i = 0; i < 165; i++) {
    const u = r() - .5, dx = u * h * r() * .5;
    line(c, `M${w * u} ${-r() * h}l${dx} ${r() * h * .38}`, wash(i % 4 ? C.card : C.machine, r() * .6), .3 + r());
  }
  grain(c, shape, .66);
  c.restore();
  line(c, shape, wash(C.machine, .47), .94);
  c.restore();
}

const salt = () => cached("salinas", () => plate(W, H, c => {
  const r = brushRandom(58930);
  horizon(c);
  const water = new Path2D(`M0 ${shore}H960V540H0Z`);
  fill(c, water, mix(rose, C.paper, .31));
  c.save();
  c.clip(water);
  for (let i = 0; i < 38; i++) {
    bloom(c, W * r(), shore + 367 * r(), r() * 319 + 99, 12 + 77 * r(),
      [C.selfish, rose, purple, C.paper][i % 4], .28, 25 + i);
  }
  fill(c, "M-4 245L960 210L960 246L0 325Z", wash(butter, .35));
  fill(c, "M0 243L480 226L754 266L135 314L0 294Z", wash(C.machine, .23));
  fill(c, "M0 325L496 284L960 371V540H0Z", wash(rose, .69));
  fill(c, "M0 331L605 540H0Z", wash(C.selfish, .38));
  fill(c, "M0 498L960 337V540H0Z", wash(rose, .62));
  bloom(c, sun, 374, 144, 253, C.paper, .38, 73);
  for (let i = 0; i < 950; i++) {
    const y = 194 + 350 * r(), l = (y - 170) * r() * .25;
    line(c, `M${W * r()} ${y}q${l / 2} ${r() * 1.6} ${l} 0`, wash(i % 4 ? C.paper : purple, .25), .32 + r());
  }
  c.restore();

  for (const [x, y, w, h] of [[44, 195, 270, 68], [354, 195, 146, 39], [808, 196, 100, 26],
    [901, 198, 170, 52]]) {
    c.save();
    c.translate(0, 1.5 * y + 2);
    c.scale(1, -.5);
    c.globalAlpha = .28;
    heap(c, x, y, w, h);
    c.restore();
    heap(c, x, y, w, h);
  }
  // Banks taper towards the sea. Salt crust forms a broken bright lip.
  const banks = [
    [0, 194, 960, 194, 3], [-10, 245, 960, 210, 5],
    [693, 194, 976, 224, 5], [-30, 328, 983, 244, 9], [305, 212, 982, 320, 9],
    [-14, 326, 671, 562, 21], [-31, 503, 989, 332, 17],
    [731, 377, 970, 462, 25],
  ];
  for (const [x, y, a, b, width] of banks) {
    line(c, `M${x} ${y}L${a} ${b}`, wash(purple, .57), width + 3.7);
  }
  for (const [x, y, a, b, width] of banks) {
    const dy = b - y;
    c.save();
    const edge = new Path2D();
    edge.moveTo(x, y);
    edge.lineTo(a, b);
    c.translate(0, -width * .26);
    line(c, edge, C.paper, width);
    for (let i = 0; i < 320; i++) {
      const u = r(), px = lerp(x, a, u), py = y + dy * u + width * (r() - .52);
      const k = r() ** 2 * width * .4;
      fill(c, `M${px} ${py}l${k} ${-k}l${2 * k} ${k * .8}Z`, wash(i % 4 ? C.card : C.machine, .16 + .49 * r()));
    }
    c.restore();
  }
  c.save();
  c.translate(0, 338);
  c.scale(1, -.5);
  c.globalAlpha = .28;
  heap(c, 253, 225, 246, 82);
  heap(c, 89, 226, 262, 74);
  c.restore();
  heap(c, 253, 225, 246, 82);
  heap(c, 89, 226, 262, 74);
  line(c, "M0 226H392", C.paper, 4);
  for (const [x, y, h] of [[94, 481, 61], [111, 478, 44], [282, 449, 35], [777, 392, 38], [901, 434, 59]]) {
    line(c, `M${x} ${y}l4 ${h * .73}`, wash(purple, .41), h * .1);
    line(c, `M${x} ${y}l-2 ${-h}`, mix(purple, C.ink, .62), h * .12);
    line(c, `M${x + 1} ${y}l-2 ${-h}`, wash(butter, .74), h * .04);
    dot(c, x - 2, y - h, h * .055, C.paper);
  }
  grain(c, page(), .29);
}));

export function salinas(c: Pen, t: number, dive: number) {
  camera(c, 480 + 128 * dive, 270 + 92 * dive, 1 + dive * 2.4 + 5 * dive ** 4, () => {
    c.drawImage(salt(), 0, 0, W, H);
    const r = brushRandom(699);
    for (let i = 0; i < 105; i++) {
      const y = i < 40 ? 156 + 35 * r() : 213 + 333 * r(), w = .3 + (y - 145) / 180;
      const x = sun + w * (r() * 114 - 57 + 6 * cos(t + i));
      const sparkle = .5 + .5 * sin(i * 4 + t * 2.2);
      line(c, `M${x} ${y}h${w * (4 + sparkle * 24)}`, wash(C.card, .22 + .73 * sparkle), 1.2 + w);
    }
  });
}
