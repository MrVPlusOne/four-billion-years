// What she gave in return: the little power plants in every cell, with DNA of their own.
import { tr } from "../../i18n";
import { dot, line, type Pen } from "../../sims/illustration";
import { animalCell, mitochondrion, nucleus } from "../cells";
import { stain } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { dna, dnaThread } from "../molecules";
import { full, light, view } from "../painted";
import { black } from "../replicators/blindspot-art";
import { molecules, water } from "../replicators/finale-art";
import { arrive } from "./plates";

type Point = [number, number];
const { sin, cos } = Math;

export function paint(c: Pen, t: number, m: Moments) {
  const end = m("end"), title = m("finale", "大合并", "The Great Merger"), inside = m("finale", "你的细胞里", "In your cells");
  if (t < inside + .8) {
    // From her arms into one of his cells.
    const on = ease(t, inside - .7, 1.5);
    view(c, lerp(440, 398, on), lerp(220, 128, on), 1.42 * Math.pow(3.4, on), () => {
      full(c, arrive);
      light(c, 398, 128, 60, .5 * on, "#ffd260");
    });
  }
  if (t >= end) card(c, t, end);
  else if (t > inside - .1) faded(c, ease(t, inside - .1, .9), () => specimen(c, t, m, title));
  say(c, tr("下一集：大合并", "Next: The Great Merger"), W / 2, 104,
    { color: C.paper, halo: false, size: 44, weight: 600, serif: true, alpha: ease(t, title, .48) });
  c.fillStyle = wash(black, .96 * ease(t, m.end("end") - 1, .95));
  c.fillRect(0, 0, W, H);
}

const diameter = 472, focus = 153, length = 63;

function leader(c: Pen, x: number, y: number, endX: number, endY: number) {
  const d = `M${x} ${y}L${endX} ${endY}`;
  line(c, d, wash(C.paper, .88), 5);
  line(c, d, C.ink, 1.65);
  dot(c, endX, endY, 3.6, C.ink);
}

function specimen(c: Pen, t: number, m: Moments, title: number) {
  const f = (zh: string, en: string) => m("finale", zh, en);
  const inside = f("你的细胞里", "In your cells"), plants = f("一大群", "a crowd"), mother = f("几乎全是", "nearly all of them");
  const odd = f("奇怪的是", "Oddly enough"), own = f("自己的 DNA", "DNA of their own"), next = f("下一集", "Next time");
  const enter = ease(t, odd, Math.max(1.72, own - odd)), dissolve = ease(t, next, title - next + .18);
  const cx = 442, cy = 257, scale = 1.14 + .06 * ease(t, inside, 3), zoom = scale * Math.pow(9, enter);
  const px = lerp(cx + focus * scale, 480, enter), py = cy + 6 * enter;
  const spin = -.18 + .03 * sin(t);
  c.drawImage(ground("water"), 0, 0, W, H);
  c.save();
  c.translate(px, py);
  c.scale(zoom, zoom);
  c.translate(-focus, 0);
  animalCell(c, 0, 0, diameter, { t: .73 * t, cut: 0 });
  nucleus(c, 0, 0, 192, { t: t * .5 });
  c.save();
  c.rotate(.043 * sin(t * .6));
  dnaThread(c, "M-62 22C-47 -6 -75 -17 -49 -44S-46 -10 -12 -43S49 -51 24 -21S56 16 64 -14C75 -55 21 -12 45 14Q50 20 53 29Q59 48 34 54C9 60 10 29 3 40S-46 62 -48 46", 3, { t });
  c.restore();
  // Rings at different depths. Keep a gap on the near side for the
  // mitochondrion the camera follows.
  const crowd = ease(t, plants - .3, 1.1), warm = during(t, mother, odd + 1, .8);
  if (crowd > 0 && enter < .87) for (let j = 1; j <= 18; j++) {
    const a = lerp(.43, 2 * Math.PI - .43, (j - 1) / 17) + .035 * sin(.53 * t + j * 4);
    const radius = 162 + 21 * cos(j * 3) + 5 * sin(.48 * t + j);
    const alpha = ease(crowd, .32 * (j * 3 % 7) / 6, .68) * (1 - ease(enter, .43, .44));
    faded(c, alpha, () => {
      c.translate(radius * cos(a), radius * .92 * sin(a));
      light(c, 0, 0, 42, .7 * warm, "#ffd260");
      c.rotate(a + .91 + .67 * sin(j * 3.7 + .36 * t));
      powerPlant(c, 40 + 11 * sin(j * 7.4), t * .68 + j, 0, 0);
    });
  }
  c.restore();
  const label = { size: 24, weight: 600, color: C.ink };
  faded(c, during(t, plants + .4, odd + .3), () => {
    leader(c, 740, 201, px + length * .3, py - 7);
    say(c, tr("小发电站", "Power plants"), 755, 201, { ...label, align: "left" });
  });
  if (dissolve > 0) faded(c, dissolve, () => {
    water(c, t);
    molecules(c, t, .64);
  });
  const w = lerp(length * zoom, 112, dissolve), y = lerp(py, 276, dissolve);
  faded(c, crowd, () => {
    c.translate(px, y);
    c.rotate(spin);
    const reveal = ease(t, own, .55);
    const [ringX, ringY] = powerPlant(c, w, t, reveal, ease(dissolve, .36, .62));
    faded(c, reveal * (1 - ease(t, next, .38)), () => {
      const tipX = px + ringX * cos(spin) - ringY * sin(spin);
      const tipY = y + ringX * sin(spin) + ringY * cos(spin);
      c.rotate(-spin);
      c.translate(-px, -y);
      leader(c, 121, 126, tipX, tipY);
      say(c, "DNA", 115, 98, { size: 34, weight: 700 });
    });
  });
}

// The cutaway in cells.ts already has a small loop at the left pole.
// Lay down the same matrix wash there until the voice names the DNA,
// then resolve the loop into two strands. Return a point on it for the label.
function powerPlant(c: Pen, w: number, t: number, reveal: number, retreat: number): Point {
  mitochondrion(c, 0, 0, w, { t });
  const x = -.3344 * w, y = .0068 * (-3.5 + 1.2 * sin(t)) * w;
  faded(c, 1 - retreat, () => {
    c.scale(w / 100, w / 100);
    c.beginPath();
    c.ellipse(-33.44, y * 100 / w, 6.12, 7, 0, 0, 2 * Math.PI);
    c.clip();
    c.fillStyle = mix(C.energy, C.paper, .77);
    c.fillRect(-42, -14, 17, 26);
    stain(c, 50, 28);
  });
  const ring = (u: number): Point => {
    const a = 2 * Math.PI * u, r = 1 + .091 * sin(3 * a + t * .84) + .038 * sin(5 * a);
    return [x + w * .053 * r * cos(a), y + w * .065 * r * sin(a)];
  };
  faded(c, reveal * (1 - retreat), () => dna(c, ring, {
    seq: "ATTCGGAGCTTGAC".repeat(5), strands: [C.ink, C.ink],
  }));
  return ring(.71);
}

// As in Four Letters, keep the two 300 × 169 end-screen positions clear.
function card(c: Pen, t: number, from: number) {
  water(c, t);
  molecules(c, t, .64);
  const age = t - from;
  mitochondrion(c, 480 + 7 * sin(age * .5), 276 + 11 * sin(age * .64), 112, { t, angle: -.18 + .03 * sin(t) + .32 * sin(age * .42) });
  const words = { color: C.paper, halo: false };
  const alpha = ease(t, from + 1.6, .9);
  say(c, tr("四十亿年 · 一门从第一性原理讲起的生物课", "Four Billion Years · a biology course from first principles"),
    W / 2, 414, { ...words, size: 23, alpha });
}
