import { tr } from "../i18n";
import { C, arrow, label, mix, wash } from "./lib";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "./illustration";
import { H, W, optics } from "./eye-model";

const GLINT_Y = 24;
const sea = mix(C.membrane, C.ok, 0.4);
const gold = mix(C.energy, C.ink, 0.26);
const fin = mix(sea, C.ink, 0.63);

function fish(c: Pen, x: number, y: number, size: number) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  const fins = new Path2D("M-13 0 Q-20 -1 -27 -9 Q-23 0 -27 9 Q-19 2 -13 1 Z M-11 -3 Q-8 -10 4 -13 L8 -6 M-6 4 L-12 10 Q-4 9 4 6");
  fill(c, fins, fin);
  line(c, fins, C.ink, 0.65);
  const rays = new Path2D();
  for (let j = -3; j <= 3; j++) {
    rays.moveTo(-15, 0);
    rays.lineTo(-27, j * 2.45);
    rays.moveTo(j * 1.75 - 6, -4);
    rays.lineTo(j * 2.3 - 2, -13);
  }
  hatch(c, fins, rays, wash(C.water, 0.54));
  const body = new Path2D("M-18 -0.6 C-9 -4 -1 -16 15 -3 L18 -0.5 L14 0.3 L17 1 C5 12 -5 7 -18 1 Z");
  fill(c, body, C.ink);
  c.save();
  c.clip(body);
  bloom(c, 0, 2, 16, 5, sea, 0.73, 17);
  bloom(c, 6, 7, 14, 4, C.water, 0.7, 27);
  line(c, "M-16 0 Q0 5 10 2", wash(C.water, 0.58), 0.8);
  for (let i = 0; i < 5; i++) {
    const u = i * 2.85 - 10;
    line(c, `M${u} -7q3 3 0 6`, wash(C.water, 0.28), 0.55);
  }
  grain(c, body, 0.7);
  c.restore();
  line(c, body, C.ink, 0.65);
  fill(c, "M3 0Q-2 0 -5 6Q1 5 3 0", fin);
  line(c, "M3 0Q-2 0 -5 6 M8 -5Q4 -1 8 4", wash(C.water, 0.74), 0.6);
  dot(c, 11, -2, 2.15, C.paper);
  dot(c, 11, -2, 1.6, C.ink);
  dot(c, 11, -2, 0.9, C.energy);
  c.restore();
}

/** This plate is both the reference picture and the light source for the model. */
export function shoal() {
  return plate(W * 3, H * 3, c => {
    c.scale(3, 3);
    const water = new Path2D();
    water.rect(0, 0, W, H);
    fill(c, water, mix(C.water, sea, 0.11));
    bloom(c, 38, 8, 83, 37, C.card, 0.84, 57);
    bloom(c, 18, 66, 83, 38, sea, 0.3, 48);
    bloom(c, 93, 69, 71, 46, C.membrane, 0.2, 15);
    const rng = brushRandom(702);
    for (let i = 0; i < 8; i++) {
      const x = 17 + rng() * W;
      fill(c, `M${x} 0l-30 72h${2 + rng() * 7}l34 -72Z`, wash(C.card, 0.15));
    }
    for (let i = 0; i < 24; i++) {
      const x = rng() * W, h = 3 + rng() * 9 + (x < 12 || x > 99 ? 9 : 0);
      fill(c, `M${x} 74q-7 -8 1 -${h}q-3 6 3 ${h}Z`, wash(fin, 0.15 + 0.22 * rng()));
    }
    for (let i = 0; i < 90; i++) dot(c, rng() * W, rng() * H, rng() * 0.55, wash(C.card, 0.55));
    grain(c, water, 0.28);
    // The upper fish's eye lies on the vertical section drawn below.
    fish(c, W / 2 - 11, GLINT_Y + 2, 1);
    fish(c, 74, 48, 0.94);
    line(c, "M65 22a1.6 1.6 0 1 0 0 -3.2a1.6 1.6 0 1 0 0 3.2 M68 16a1 1 0 1 0 0 -2a1 1 0 1 0 0 2", C.card, 0.6);
  });
}

const X = 96, Y = 82, BACK = 250, SCALE = 120 / H;
const offset = (H / 2 - GLINT_Y) * SCALE;
const slope = offset / (BACK - X);
const wall = new Path2D("M92 39C112 5 203 -5 258 22L250 33C204 10 131 13 100 44Z");

/** A plain sensitive strip at the back of the cup, with no wiring implied. */
export function cup() {
  return plate(320, 164, c => {
    const cavity = new Path2D("M96 42C129 7 205 4 250 28V136C205 160 129 157 96 122Z");
    fill(c, cavity, C.water);
    for (const sign of [1, -1]) {
      c.save();
      c.translate(0, Y * (1 - sign));
      c.scale(1, sign);
      fill(c, wall, mix(sea, C.water, 0.62));
      c.save();
      c.clip(wall);
      bloom(c, 142, 18, 57, 13, sea, 0.54, 91);
      bloom(c, 227, 21, 47, 12, C.machine, 0.64, 56);
      grain(c, wall, 0.78);
      c.restore();
      const cuts = new Path2D();
      for (let x = 96; x < 255; x += 3.6) {
        const y = 11 + 0.0032 * (x - 185) ** 2;
        cuts.moveTo(x, y - 6);
        cuts.lineTo(x + (176 - x) / 16, y + 5);
      }
      hatch(c, wall, cuts, wash(C.ink, 0.56));
      line(c, wall, C.inkSoft, 1.25);
      c.restore();
    }
    for (let y = 22; y < 142; y += 5) {
      const cell = new Path2D(`M250 ${y}h9q5 2.5 0 5h-9Z`);
      fill(c, cell, mix(C.paper, C.dead, 0.68));
      line(c, cell, C.inkSoft, 0.8);
    }
    line(c, "M250 22V142 M263 82H270", C.ink, 1.3);
  });
}

/** Show just the bundle from the glint, in the same units as the image above. */
export function beam(c: Pen, lens: number, view: ReturnType<typeof optics>, size: number) {
  const r = view.radius * SCALE, span = view.spread * SCALE;
  const hit = Y + offset, start = Y - (X - 10) * slope;
  for (const side of [-1, 1]) {
    c.save();
    c.translate(X, Y);
    c.scale(1, side);
    const lip = new Path2D(`M-4 43Q-9 ${r + 3} -4 ${r}H5Q6 ${r + 8} 6 41Z`);
    fill(c, lip, fin);
    line(c, lip, C.ink, 1.2);
    c.restore();
  }
  if (lens > 0) {
    const bend = r * lens * 0.59;
    const glass = new Path2D(`M${X} ${Y - r}q${-bend} ${r} 0 ${2 * r}q${bend} ${-r} 0 ${-2 * r}Z`);
    fill(c, glass, mix(C.water, C.membrane, 0.28));
    line(c, glass, C.membrane, 1.5);
  }

  const light = new Path2D();
  for (const sign of [-1, 1]) {
    light.moveTo(10, start + sign * r);
    light.lineTo(X, Y + sign * r);
    light.lineTo(BACK, hit + sign * span);
    light.lineTo(BACK, hit);
    light.lineTo(10, start);
    light.closePath();
  }
  fill(c, light, wash(C.energy, 0.22));
  for (let i = -2; i <= 2; i++) {
    const u = i / 2;
    line(c, `M10 ${start + u * r}L${X} ${Y + u * r}L${BACK} ${hit + u * span}`, gold, i ? 1.25 : 1.8);
  }
  arrow(c, 23, start + 13 * slope, 56, start + 46 * slope, gold, 1.7);
  line(c, `M250 ${hit - span}V${hit + span}`, C.ink, 5);
  line(c, `M250 ${hit - span}V${hit + span}`, C.energy, 3.5);
  if (lens >= 1) {
    const x = X + (BACK - X) / lens, y = Y + offset / lens;
    dot(c, x, y, 4.3, C.ink);
    dot(c, x, y, 3.1, C.energy);
    dot(c, x, y, 1.3, C.card);
  }

  const style = { size, weight: 600, halo: false } as const;
  dot(c, 14, 20, 3, C.energy);
  label(c, tr("鱼眼的反光", "Eye glint"), 22, 20, style);
  label(c, tr("感光层", "Retina"), 272, 82, style);
  label(c, lens ? tr("有晶状体", "With lens") : tr("无晶状体", "No lens"), 10, 142, style);
}
