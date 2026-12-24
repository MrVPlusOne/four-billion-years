// A frontal section through the paddle. Use the web, flanks and dark
// condensations from digits.ts, before any of the web has disappeared.
import { cellStamp } from "../../sims/cell-stamp";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { seeded } from "../../sims/random";
import { Field } from "../../sims/turing-model";
import { C, cached, clamp, ease, faded, lerp, mix, wash } from "../kit";

const rim = mix(C.ink, C.proton, .54);
const vein = mix(C.selfish, C.ink, .36);
export const blue = mix(C.membrane, C.ink, .26);
const mouseOutline = new Path2D("M343 567 C344 458 240 469 161 398 Q100 345 134 256 C182 112 364 63 473 64 C631 58 806 148 832 279 C856 386 771 425 689 456 Q615 482 611 567Z");

const catOutline = new Path2D("M315 567Q319 489 211 448C100 396 107 260 194 170C259 101 361 83 468 83C646 75 755 133 808 249Q863 407 712 452Q626 482 630 567Z");

// Run the lecture's noisy row across a fixed fan. Each sample spans a
// smaller angle in the next specimen, i.e. diffusion reaches less far.
// A ridge in the field supplies both the centre and width of a digital ray.
function specimen(mesh: number) {
  const field = new Field(mesh, 1), random = seeded(10);
  field.start(() => random() - .5);
  const history: Float64Array[] = [];
  for (let step = 1; step <= 4200; step++) {
    field.advance(16);
    if (step >= 1400 && step % 100 === 0) history.push(field.u.slice());
  }
  const level = (i: number) => field.u[(i + mesh) % mesh];
  const peaks = Array.from(field.u.keys()).filter(i =>
    level(i) > 1.35 && level(i) > level(i + 1) && level(i) > level(i - 1));
  const origin = (peaks[0] + peaks[peaks.length - 1]) / 2;
  const pitch = 2.28 / mesh;
  return peaks.map(i => {
    const angle = (i - origin) * pitch;
    // Interpolate both crossings. An integer half-width would make a
    // one-sample displacement look like a much wider finger.
    const crossing = (side: number) => {
      let j = i;
      while (level(j + side) > 1.3) j += side;
      return Math.abs(i - j) + (level(j) - 1.3) / (level(j) - level(j + side));
    };
    const growth = history.map(row => clamp((row[i] - history[0][i]) / (level(i) - history[0][i])));
    return { angle, half: (crossing(1) + crossing(-1)) * .5 * pitch, end: .916 - .076 * angle ** 2, growth };
  });
}

export const mice = [62, 84, 120, 144, 168].map(specimen);
type Finger = { angle: number; half: number; end: number; k: number };

export function mousePaw(c: Pen, t: number, bands: typeof mice[number], gather: number) {
  bud(c, t, mouseOutline, bands.map(({ angle, half, end, growth }) => {
    const u = gather * (growth.length - 1);
    const k = lerp(growth[Math.floor(u)], growth[Math.ceil(u)], u % 1);
    return { angle, half, end, k };
  }), gather, 1);
}

export function catPaw(c: Pen, t: number, gather = 0, extra = 0) {
  const angles = [lerp(-.75, -.97, extra), lerp(-.36, -.29, extra), .08, .46, .83];
  if (extra > 0) angles.push(lerp(-.55, -.62, extra));
  bud(c, t, catOutline, angles.map((angle, i) =>
    ({ angle, half: .088, end: [.683, .89, .92, .91, .845, .838][i], k: i === 5 ? extra : gather })),
    gather, .55 + .45 * gather);
}

function tissue(contour: Path2D) {
  const tint = contour === catOutline ? C.selfish : C.proton;
  return plate(960, 540, c => {
    fill(c, contour, mix(C.paper, tint, .125));
    c.save();
    c.clip(contour);
    bloom(c, 380, 450, 380, 193, tint, .34, 49);
    bloom(c, 349, 91, 260, 193, C.card, .64, 10);
    bloom(c, 772, 329, 184, 219, C.selfish, .21, 57);
    bloom(c, 599, 243, 221, 159, C.energy, .12, 29);
    line(c, contour, wash(C.selfish, .17), 35);
    line(c, contour, wash(C.paper, .67), 25);
    line(c, contour, wash(rim, .54), 7);
    const rand = brushRandom(683);
    for (let i = 0; i < 2000; i++)
      dot(c, 100 + 760 * rand(), 60 + 495 * rand(), .6 + 1.35 * rand(), wash(rim, .19));
    grain(c, contour, .56);
    c.restore();
    line(c, contour, rim, 2);
  });
}

// Same cells in every specimen. Polar coordinates let the tissue collect
// across a ray, leaving the web between rays relatively sparsely populated.
const cells = (() => {
  const rng = brushRandom(1996), all = [];
  for (let j = 0; j < 36; j++) {
    for (let i = 0; i < 51; i++) {
      const x = 115 + 14.6 * (i + (j % 2) * .5 + .52 * rng());
      const y = 64 + 13.4 * (j + .53 * rng());
      const a = (x - 480) / 390, b = (500 - y) / 436;
      all.push({ x, y, angle: Math.atan2(a, b), r: Math.hypot(a, b), phase: rng() * 6.28 });
    }
  }
  return all;
})();

function rays(c: Pen, t: number, bands: Finger[], gather: number, contrast: number) {
  const web = cached("web", () => cellStamp(mix(C.paper, C.proton, .25)));
  const core = cached("core", () => cellStamp(vein));
  const flesh = cached("skin", () => cellStamp(C.proton));
  // Lay a broken wash under the individual cells so the stripes survive
  // reduction to phone size. They taper back into the wrist.
  bands.forEach(({ angle, end, half, k }) => {
    if (!k) return;
    c.save();
    c.translate(480, 500);
    c.scale(390 / 436, 1);
    c.rotate(angle);
    const w = half * 410, from = -Math.max(.33, end - .51) * 436, to = lerp(from, -end * 436, k);
    const band = new Path2D(`M0 ${from + 29} Q${-w * .55} ${from + 28} ${-w * .47} ${from - 14}
      L${-w * .88} ${to + w} Q${-w} ${to - 5} 0 ${to}
      Q${w} ${to - 6} ${w * .88} ${to + w} L${w * .51} ${from - 11} Q${w * .53} ${from + 25} 0 ${from + 29}Z`);
    faded(c, k * contrast, () => {
      line(c, band, wash(C.proton, .22), 10);
      fill(c, band, mix(C.proton, C.paper, .19));
      line(c, band, vein, 1.45);
    });
    c.restore();
  });

  for (const p of cells) {
    const { r, angle, phase } = p;
    let near = 0;
    for (let i = 1; i < bands.length; i++)
      if (Math.abs(angle - bands[i].angle) < Math.abs(angle - bands[near].angle)) near = i;
    const ray = bands[near], d = (angle - ray.angle) / ray.half;
    // Pigment follows the growing ray. Its tip advances at the same
    // radius as the orange outline, leaving room for a cell's diameter.
    const tip = lerp(Math.max(.33, ray.end - .51), ray.end, ray.k);
    const length = ease(r, Math.max(.27, ray.end - .58), .12) * (1 - ease(r, tip - .08, .06));
    const amount = ease(ray.k, .44 * clamp((r - .34) / .53), .53) * length;
    const pull = amount * .52 * (1 - ease(Math.abs(d), .73, 1.18));
    const a = lerp(angle, ray.angle, pull);
    const x = p.x + 390 * r * (Math.sin(a) - Math.sin(angle)) + Math.sin(phase + t * 2.3) * 1.15;
    const y = p.y + 436 * r * (Math.cos(angle) - Math.cos(a)) + Math.cos(phase * 3 + t * 1.7) * 1.23;
    const h = 7.32 + Math.cos(phase * 5) * .97;
    const k = amount * contrast * (1 - ease(Math.abs(d), .67, .84));
    const alpha = c.globalAlpha;
    c.globalAlpha *= (.33 + .12 * contrast) * (1 - .39 * gather);
    c.drawImage(web, x - h, y - h, h * 2, h * 2);
    if (k) {
      c.globalAlpha = alpha * k;
      c.drawImage(Math.abs(d) < .73 ? core : flesh, x - h, y - h, h * 2, h * 2);
    }
    c.globalAlpha = alpha;
  }
}

function bud(c: Pen, t: number, contour: Path2D, bands: Finger[], gather: number, contrast: number) {
  c.drawImage(cached(contour === catOutline ? "cat tissue" : "tissue", () => tissue(contour)), 0, 0, 960, 540);
  c.save();
  c.clip(contour);
  rays(c, t, bands, gather, contrast);
  c.restore();
}

const signal = (() => {
  const random = brushRandom(632);
  return Array.from({ length: 240 }, () => ({
    y: (random() + random() - 1) * 205, phase: random(), speed: .09 + .074 * random(),
    distance: Math.min(548, 35 - 158 * Math.log(random())), size: 2.1 + random() * 2.2,
  }));
})();

// An exponential fall in the number of molecules getting as far as x.
// Reflect for the smaller, ectopic source without changing the signal.
export function source(c: Pen, t: number, side: 1 | -1, on: number, elapsed: number, formed = 0) {
  const extent = side > 0 ? 1 : .52;
  faded(c, on, () => {
    c.clip(catOutline);
    c.translate(480, 0);
    c.scale(side, 1);
    c.translate(258, 372);
    const front = clamp(elapsed / 3.3);
    c.save();
    c.globalAlpha *= 1 - .74 * formed;
    const field = c.createRadialGradient(0, 0, 4, 0, 0, 58 + 510 * front * extent);
    field.addColorStop(0, wash(C.membrane, .83));
    field.addColorStop(.27, wash(C.membrane, .42));
    field.addColorStop(.7, wash(C.membrane, .11));
    field.addColorStop(1, wash(C.membrane, 0));
    c.fillStyle = field;
    c.fillRect(-620, -340, 760, 550);
    for (const p of signal.slice(0, 240 * extent)) {
      const u = (p.phase + p.speed * elapsed) % 1;
      const x = -p.distance * extent * u;
      const active = ease(front, -x / (548 * extent) - .045, .1) * Math.sin(Math.PI * u);
      if (active <= 0) continue;
      const y = p.y * Math.sqrt(u) - 82 * u + 11 * Math.cos(17 * u + 41 * p.phase);
      dot(c, x + 8 * Math.sin(35 * u), y, p.size, wash(blue, active));
    }
    c.restore();
    const stamp = cached("signalling", () => cellStamp(C.membrane));
    const group = [[0, -19], [8, 3], [-10, 18], [19, -32], [29, -10], [22, 16], [7, 35], [-14, 38]];
    group.slice(0, side === 1 ? 8 : 3).forEach(([x, y], i) => {
      const r = 12.4 + .7 * Math.sin(t * 2.7 + i);
      dot(c, x, y, r, C.paper);
      c.drawImage(stamp, x - r, y - r, 2 * r, 2 * r);
      dot(c, x + 1, y + 1, 3.8, C.card);
    });
  });
}
