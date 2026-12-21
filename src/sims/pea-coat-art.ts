import { tr } from "../i18n";
import { C, PEN, arrow, easeInOut as ease, label, mix, wash } from "./lib";
import { bloom, brushRandom, disc, fill, grain, hatch, line, plate, type Pen } from "./illustration";
import { proteinSurface } from "./protein-surface";
import { bilayer } from "./crista";
import { lerp } from "./cell-kit";
import { loss, type Pea, RADIUS, SEGMENTS, SUGAR } from "./pea-coat-model";

const green = C.ok, dark = mix(green, C.ink, 0.45), pale = mix(green, C.paper, 0.81);
const blue = C.membrane, muted = wash(C.inkSoft, 0.5);
const TAU = 2 * Math.PI;
const cos = Array.from({ length: SEGMENTS }, (_, i) => Math.cos(i * TAU / SEGMENTS));
const sin = Array.from({ length: SEGMENTS }, (_, i) => Math.sin(i * TAU / SEGMENTS));
const centre = { align: "center", halo: false, size: 13, color: C.inkSoft } as const;
const title = { ...centre, size: 15, weight: 600, color: C.ink } as const;
const tissue = plate(160, 160, c => {
  c.fillStyle = pale;
  c.fillRect(0, 0, 160, 160);
  bloom(c, 37, 127, 62, 43, green, 0.29, 21);
  bloom(c, 144, 84, 38, 78, dark, 0.19, 9);
  bloom(c, 74, 71, 65, 59, C.paper, 0.89, 74);
  const area = new Path2D();
  area.rect(0, 0, 160, 160);
  grain(c, area, 0.34);
  for (let i = 0; i < 7; i++) {
    const p = new Path2D();
    p.arc(80, 80, 52 + 3 * i, 0.3 - 0.08 * i, 1.2 + 0.11 * i);
    line(c, p, wash(dark, 0.19 + 0.03 * i), PEN.hairline);
  }
});
const sugar = disc(C.energy);
const starch = plate(36, 32, c => {
  c.beginPath(); c.ellipse(18, 16, 16, 13.5, 0, 0, TAU);
  c.fillStyle = C.paper; c.fill();
  c.lineWidth = 2; c.strokeStyle = C.inkSoft; c.stroke();
  c.strokeStyle = C.machine; c.lineWidth = 1.35;
  for (let i = 0; i < 3; i++) {
    c.beginPath(); c.ellipse(13 + 2 * i, 16, 4 + 4 * i, 3 + i * 3.3, 0, -2.5, 2.9);
    c.stroke();
  }
});
const enzyme = proteinSurface(24, 24, [[9, 13, 7.5, 8], [13, 7, 7, 5.5], [15, 18, 6, 4.5]]);
const drop = plate(12, 16, c => {
  fill(c, "M6 0 Q8 4 10 7 C17 19 -4 19 2 7Z", blue);
  line(c, "M3.2 9 Q2.5 12 5 13", C.water, 1);
});
const membrane = bilayer();

function pod(width: number, height: number) {
  return plate(width, height, c => {
    c.scale(width / 320, height / 50);
    const shell = new Path2D("M10 32Q18 4 68 4C157 2 235 9 279 4Q296 2 311 13C296 49 249 46 163 46Q29 50 10 32Z");
    fill(c, shell, pale);
    c.save(); c.clip(shell);
    bloom(c, 163, 10, 158, 28, green, 0.29, 14);
    bloom(c, 80, 42, 143, 13, dark, 0.26, 516);
    grain(c, shell, 0.42);
    const veins = new Path2D();
    for (let x = 8; x < 315; x += 5) {
      veins.moveTo(x, 49);
      veins.quadraticCurveTo(x + 8, 45, x + 13, 34 + 2 * Math.sin(x));
    }
    line(c, veins, wash(dark, 0.47), 0.6);
    c.restore();
    line(c, shell, dark, 1.15);
    line(c, "M11 32C62 41 124 39 215 41Q287 44 304 19M21 20Q48 4 100 9", green, 1);
    const calyx = "M300 14Q285 12 278 1Q301 2 309 10L317 5L319 8L310 16Q307 31 284 35Q296 24 298 18L282 21Z";
    fill(c, calyx, mix(green, C.paper, 0.41));
    line(c, calyx, dark, 1);
    line(c, "M12 31Q6 29 2 34M309 13Q301 20 298 25", dark, 1.4);
  });
}

function copy(c: Pen, x: number, y: number, good: boolean, scale = 1) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  c.fillStyle = C.inkSoft;
  for (const offset of [-3, 2]) c.fillRect(-28, offset, 56, 1.4);
  for (let i = -27; i < 28; i += 4) c.fillRect(i, -2, 1, 5);
  if (!good) {
    c.fillStyle = C.selfish; c.fillRect(-8, -6, 16, 12);
    c.fillStyle = C.paper;
    for (let i = -5; i < 8; i += 4) c.fillRect(i, -4, 1, 8);
  }
  c.restore();
}

const examplePod = pod(330, 128);

function inheritance(c: Pen, pair: Pea[], t: number) {
  label(c, tr("母株的两份拷贝", "Parent copies"), 89, 29, { ...title, size: 14 });
  copy(c, 204, 29, true); copy(c, 282, 29, false);
  c.drawImage(examplePod, 5, 138, 330, 128);
  pair.forEach((pea, j) => {
    const x = 88 + 160 * j;
    c.save(); c.translate(x, 202); c.scale(1.07, 1);
    coat(c, 49);
    c.restore();
    const join = ease((t - 0.48) / 0.48);
    for (let i = 0; i < 2; i++) {
      const good = i ? pea.egg : pea.sperm;
      const source = good ? 204 : 282, dest = x + (i ? 35 : -35);
      const pick = ease((t - (i + j * 2) * 0.067) / 0.29);
      label(c, i ? tr("卵细胞", "Egg") : tr("精子", "Sperm"), dest, 78, centre);
      arrow(c, dest, 111, x + (i ? 18 : -18), 142, muted);
      copy(c, lerp(source, dest, pick), lerp(29, 100, pick), good, 1 - 0.17 * pick);
      if (join) copy(c, lerp(dest, x, join), lerp(100, 190 + i * 23, join), good, 0.83 + 0.17 * join);
    }
    if (join) {
      c.save(); c.globalAlpha = join;
      label(c, copies(pea), x, 283, title);
      c.restore();
    }
  });
  line(c, "M14 310H326", C.line, 1);
  copy(c, 50, 340, false);
  label(c, tr("红条是插进基因的转座子", "A transposon interrupts the gene"), 94, 340, { ...centre, align: "left" });
}

function copies(p: Pea) {
  if (p.sperm && p.egg) return tr("两份都好", "Both working");
  return p.sperm || p.egg ? tr("一好一坏", "One working") : tr("两份都坏", "Both broken");
}

// Each specimen and its inset use the very same radial samples.
function outline(radius: number, r?: Float64Array) {
  const p = new Path2D();
  if (r) {
    let x = r[SEGMENTS - 1] * cos[SEGMENTS - 1], y = r[SEGMENTS - 1] * sin[SEGMENTS - 1];
    p.moveTo((x + r[0]) / 2, y / 2);
    for (let i = 0; i < SEGMENTS; i++) {
      const j = (i + 1) % SEGMENTS;
      x = r[i] * cos[i]; y = r[i] * sin[i];
      p.quadraticCurveTo(x, y, (x + r[j] * cos[j]) / 2, (y + r[j] * sin[j]) / 2);
    }
    p.closePath();
  } else p.arc(0, 0, radius, 0, TAU);
  return p;
}

function coat(c: Pen, radius: number, r?: Float64Array) {
  const p = outline(radius, r);
  c.save(); c.clip(p);
  c.drawImage(tissue, -radius, -radius, 2 * radius, 2 * radius);
  line(c, p, wash(dark, 0.5), 13);
  line(c, p, pale, 10);
  const cuts = new Path2D();
  for (let i = 0; i < SEGMENTS; i++) {
    const d = r ? r[i] : radius;
    const depth = r ? (r[(i + 3) % SEGMENTS] + r[(i + SEGMENTS - 3) % SEGMENTS]) / 2 - d : 0;
    const length = 3 + 1.7 * Math.max(0, depth);
    cuts.moveTo(d * cos[i], d * sin[i]);
    cuts.lineTo((d - length) * cos[i] + 1, (d - length) * sin[i] + 1);
    if (depth < 2) continue;
    c.save(); c.rotate(i * TAU / SEGMENTS); c.translate(d, 0);
    fill(c, "M2 -3Q-6 -4 -14 4Q-6 -1 2 1Z", wash(dark, Math.min(0.9, depth / 9)));
    c.restore();
  }
  line(c, cuts, wash(green, 0.7), PEN.hairline);
  c.restore();
  line(c, p, green, PEN.emphasis);
}

// Scatter the loose portions into gaps between grains once. The same dots
// remain visible while the water comes and goes, even with the other coat.
function layout(pea: Pea) {
  const { packed, loose } = pea.inside;
  const grains = Math.round(packed / 5);
  const centres = Array.from({ length: grains }, (_, i) => {
    const a = (i + 0.1) * TAU / grains, d = 21 + 2 * Math.sin(7 * a);
    return { x: d * Math.cos(a), y: d * Math.sin(a) };
  });
  const places = centres.map(p => ({ ...p, gap: 13 }));
  if (pea.sperm || pea.egg) places.push({ x: 0, y: 0, gap: 13 });
  const random = brushRandom(317);
  const dots = Array.from({ length: loose }, () => {
    let x: number, y: number;
    do {
      x = random() * 70 - 35; y = random() * 70 - 35;
    } while (x*x + y*y > 35*35 || places.some(p => Math.hypot(x - p.x, y - p.y) < p.gap));
    places.push({ x, y, gap: 8 });
    return { x, y };
  });
  return { centres, dots };
}

const layouts = new Map<Pea["inside"], ReturnType<typeof layout>>();
const filled = new Map<Pea["inside"], HTMLCanvasElement>();

function contents(c: Pen, pea: Pea, t: number) {
  const { packed } = pea.inside;
  if (!layouts.has(pea.inside)) layouts.set(pea.inside, layout(pea));
  const { centres, dots } = layouts.get(pea.inside)!;
  const phase = (t - 0.32) / 0.68 * centres.length;
  centres.forEach(({ x, y }, i) => {
    const start = Math.floor(i * packed / centres.length), end = Math.floor((i + 1) * packed / centres.length);
    const grow = ease(phase - i), width = 21 * Math.sqrt((end - start) / 5) * grow;
    if (width) c.drawImage(starch, x - width / 2, y - width * 0.42, width, width * 0.84);
    if (grow === 1) return;
    for (let j = start; j < end; j++) {
      const enter = ease(5 * t - j / SUGAR);
      const u = (j - start) * TAU / (end - start), d = 8 * (1 - grow), size = 7 * (1 - grow);
      c.drawImage(sugar, lerp(-73, x + d * Math.cos(u), enter) - size / 2, (y + d * Math.sin(u)) * enter - size / 2, size, size);
    }
  });
  dots.forEach(({ x, y }, i) => {
    const enter = ease(5 * t - (i + packed) / SUGAR);
    c.drawImage(sugar, lerp(-73, x, enter) - 3.5, y * enter - 3.5, 7, 7);
  });
  if (pea.sperm || pea.egg) {
    const a = (Math.floor(phase) + 0.1) * TAU / centres.length;
    const d = phase > 0 && phase < centres.length ? 11 * Math.sin((phase % 1) * Math.PI) : 0;
    c.drawImage(enzyme, d * Math.cos(a) - 10, d * Math.sin(a) - 10, 20, 20);
  }
}

function specimen(c: Pen, pea: Pea, t: number, wet: number, frame: number, sync: boolean) {
  const s = pea.inside;
  const radius = RADIUS * Math.cbrt(1 + (s.volume - 1) * wet);
  const rim = wet === 1 ? s.rim(frame, sync) : undefined;
  const stalk = -(rim ? rim[SEGMENTS / 2] : radius);
  const stem = new Path2D();
  stem.moveTo(-74, -5); stem.quadraticCurveTo(-65, -1, stalk + 4, -11);
  stem.lineTo(stalk + 4, 11); stem.quadraticCurveTo(-65, 1, -74, 5); stem.closePath();
  fill(c, stem, pale); line(c, stem, green, 1.2);
  if (rim) {
    c.setLineDash([3, 4]);
    c.beginPath(); c.arc(0, 0, radius + 4, 0, TAU);
    c.strokeStyle = blue; c.lineWidth = 1.35; c.stroke();
    c.setLineDash([]);
  }
  coat(c, radius, rim);
  if (t < 1) contents(c, pea, t);
  else {
    if (!filled.has(s)) filled.set(s, plate(86, 86, g => { g.translate(43, 43); contents(g, pea, 1); }));
    c.drawImage(filled.get(s)!, -43, -43, 86, 86);
  }
  const water = wet * (1 - loss(frame));
  if (!water) return;
  const count = Math.round((s.volume - 1) * 12);
  c.save();
  c.globalAlpha = Math.min(1, 2 * water);
  for (let i = 0; i < count; i++) {
    const a = i * TAU / count + 0.2;
    const d = lerp(76, s.wet - 9 - (i % 2) * 4, water);
    c.drawImage(drop, d * Math.cos(a) - 2.8, d * Math.sin(a) - 4, 5.6, 8);
  }
  c.restore();
}

function profile(c: Pen, rim: Float64Array, reference: boolean) {
  const mean = rim.reduce((a, b) => a + b) / SEGMENTS;
  const p = new Path2D();
  for (let j = SEGMENTS / 2; j >= 0; j--) p.lineTo(70 - 280 * j / SEGMENTS, (rim[j] - mean) * 3.1);
  if (reference) {
    c.setLineDash([3, 3]); line(c, p, C.inkSoft, 1.5); c.setLineDash([]);
    return;
  }
  const area = new Path2D(p);
  area.lineTo(70, -28); area.lineTo(-70, -28); area.closePath();
  fill(c, area, wash(green, 0.12));
  const cuts = new Path2D();
  for (let x = -108; x < 74; x += 4) {
    cuts.moveTo(x, -29); cuts.lineTo(x + 28, 29);
  }
  hatch(c, area, cuts, wash(dark, 0.43));
  line(c, p, green, PEN.emphasis);
}

function waterDetail(c: Pen, pea: Pea, t: number) {
  const count = Math.round((pea.inside.volume - 1) * 4);
  c.drawImage(membrane, -70, -12, 140, 24);
  arrow(c, -63, -34, -63, 33, blue);
  for (let i = 0; i < count; i++) {
    const x = -52 + (i + 0.5) * 119 / count, y = lerp(-34, 29, ease(2 * t - i / count));
    c.drawImage(drop, x - 5, y - 7, 10, 14);
  }
}

/** The same two seeds stay in their columns from inheritance through drying. */
export function drawPair(c: Pen, pair: Pea[], step: number, t: number, frame: number, sync: boolean) {
  if (!step) return inheritance(c, pair, t);
  const wet = step === 1 ? 0 : step === 2 ? ease(t) : 1;
  pair.forEach((pea, j) => {
    const x = 85 + 170 * j, s = pea.inside;
    label(c, copies(pea), x, 21, title);
    const n = s.loose;
    label(c, step === 1 ? tr(`送来 ${SUGAR} 份糖`, `${SUGAR} parts sugar`) : tr(`散糖 ${n} 份`, `${n} left loose`), x, 46, centre);
    c.save(); c.translate(x, 139);
    specimen(c, pea, step === 1 ? t : 1, wet, frame, sync);
    c.restore();
    c.save(); c.translate(x, 309);
    if (step === 1) {
      const k = Math.max(0, (t - 0.32) / 0.68);
      const packed = Math.round(k * s.packed);
      c.fillStyle = C.energy; c.fillRect(-68, -3, 136, 10);
      c.fillStyle = C.machine; c.fillRect(-68, -3, 136 * packed / SUGAR, 10);
      label(c, tr(`装进淀粉 ${packed} 份`, `${packed} stored as starch`), 0, -24, centre);
      label(c, tr(`还剩 ${SUGAR - packed} 份散糖`, `${SUGAR - packed} still loose`), 0, 29, title);
    } else if (step === 2) waterDetail(c, pea, t);
    else {
      profile(c, s.rim(frame, sync), false);
      if (sync) profile(c, s.rim(frame, false), true);
    }
    c.restore();
  });
  if (step === 1) {
    c.drawImage(sugar, 22, 222, 13, 13);
    label(c, tr("糖", "Sugar"), 41, 229, { size: 13 });
    c.drawImage(starch, 103, 219, 22, 19);
    label(c, tr("淀粉粒", "Starch"), 131, 229, { size: 13 });
    c.drawImage(enzyme, 204, 217, 23, 23);
    label(c, tr("这道酶", "Enzyme"), 233, 229, { size: 13 });
    line(c, "M14 255H326", C.line, 1);
  } else if (step === 2) {
    c.drawImage(drop, 38, 226, 11, 15);
    label(c, tr("水", "Water"), 55, 234, { size: 13 });
    label(c, tr("放大看胚的细胞膜", "Cell membrane, enlarged"), 218, 234, { ...centre, weight: 600 });
    line(c, "M14 252H326", C.line, 1);
  } else {
    c.setLineDash([3, 4]); line(c, "M24 231H51", blue, 1.4); c.setLineDash([]);
    label(c, tr("鲜豆轮廓", "Fresh outline"), 60, 231, { size: 13 });
    line(c, "M202 231H229", green, PEN.emphasis);
    label(c, tr("种皮", "Seed coat"), 238, 231, { size: 13 });
    line(c, "M14 250H326", C.line, 1);
    label(c, tr("摊开下半圈种皮，放大看起伏", "Lower half of the coat, unrolled"), 170, 269, { ...centre, weight: 600 });
    if (sync) label(c, tr("灰虚线是原来的种皮", "Grey dashes show the original coat"), 170, 351, centre);
  }
}

const pods = new Map<number, HTMLCanvasElement>();
const skin = plate(144, 144, c => {
  c.fillStyle = mix(green, C.paper, 0.6);
  c.fillRect(0, 0, 144, 144);
  bloom(c, 101, 110, 90, 72, green, 0.61, 42);
  bloom(c, 43, 30, 48, 43, C.paper, 0.67, 23);
  const cuts = new Path2D();
  for (let i = 0; i < 8; i++) {
    const r = 33 + 4 * i, a = -0.35 + i * 0.04;
    cuts.moveTo(63 + r * Math.cos(a), 65 + r * Math.sin(a));
    cuts.arc(63, 65, r, a, 1.7 + 0.09 * i);
  }
  line(c, cuts, wash(dark, 0.54), 1.8);
});

const stamps = new Map<Pea["inside"], { frame: number; image: HTMLCanvasElement }>();

function miniature(pea: Pea, frame: number) {
  const key = pea.inside;
  if (!stamps.has(key)) stamps.set(key, { frame: -1, image: plate(44, 44, g => { g.translate(22, 22); g.scale(0.27, 0.27); }) });
  const stamp = stamps.get(key)!;
  if (stamp.frame === frame) return stamp.image;
  const c = stamp.image.getContext("2d")!;
  const rim = key.rim(frame, false), shape = outline(key.wet, rim);
  c.clearRect(-81, -81, 162, 162);
  c.save(); c.clip(shape);
  c.drawImage(skin, -72, -72, 144, 144);
  line(c, shape, wash(green, 0.44), 15);
  c.restore();
  line(c, shape, dark, 4.5);
  const h = rim[SEGMENTS / 2];
  c.save(); c.translate(-h, 0);
  fill(c, "M2 -16Q21 2 4 17Q-7 1 2 -16Z", C.paper);
  line(c, "M2 -16Q21 2 4 17", dark, 2);
  c.restore();
  stamp.frame = frame;
  return stamp.image;
}
export const pitch = 46;
export const peaX = (pod: Pea[], j: number) => 170 + (j - (pod.length - 1) / 2) * pitch;
export const peaY = (i: number) => 25 + i * pitch;

/** The pod shows the surface, the enlargement a section through the same contour. */
export function drawHarvest(c: Pen, crop: Pea[][], selected: Pea, frame: number, focused: boolean) {
  crop.forEach((row, i) => {
    const y = peaY(i), width = row.length * pitch + 45;
    if (!pods.has(width)) pods.set(width, pod(width, 45));
    c.drawImage(pods.get(width)!, 170 - width / 2, y - 22.5, width, 45);
    row.forEach((pea, j) => {
      const x = peaX(row, j), key = pea.inside;
      c.drawImage(miniature(pea, frame), x - 22, y - 22, 44, 44);
      if (selected !== pea) return;
      c.beginPath(); c.arc(x, y, 20, 0, TAU);
      c.lineWidth = focused ? 3 : 2; c.strokeStyle = C.ink; c.stroke();
      c.save(); c.translate(50, 321); c.scale(0.57, 0.57);
      specimen(c, pea, 1, 1, frame, false);
      c.restore();
      label(c, tr(`第 ${i + 1} 荚 · 第 ${j + 1} 颗`, `Pod ${i + 1} · Pea ${j + 1}`), 105, 294, { size: 14, weight: 600 });
      label(c, tr(`散糖 ${key.loose} 份`, `${key.loose} left loose`), 321, 294, { size: 13, align: "right" });
      for (let k = 0; k < 2; k++) {
        const good = k ? pea.egg : pea.sperm;
        const h = 321 + 25 * k;
        label(c, k ? tr("卵细胞", "Egg") : tr("精子", "Sperm"), 105, h, { size: 13 });
        copy(c, 201, h, good);
        label(c, good ? tr("好拷贝", "Working") : tr("坏拷贝", "Broken"), 321, h, { align: "right", size: 13 });
      }
    });
  });
}
