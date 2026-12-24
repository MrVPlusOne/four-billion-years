// Follow the book from nose to tail, then look outside the room it lives in.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, bacterium, mitochondrion, nucleus } from "../cells";
import { stain } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { dna, dnaThread } from "../molecules";
import { black } from "../replicators/blindspot-art";
import { molecules, water } from "../replicators/finale-art";
import { pond, tadpole } from "./nucleus-pond";
import { book, switches } from "./recap-art";

type Point = [number, number];
const { sin, cos } = Math;
const navy = mix(C.membrane, C.ink, .6);
const edge = mix(C.ink, C.energy, .28);
const ivory = mix(C.paper, C.energy, .19);

export function paint(c: Pen, t: number, m: Moments) {
  const end = m("end"), title = m("finale", "大合并", "The Great Merger");
  const cell = m("finale", "把它的一个细胞", "Put one of its cells");
  const dive = ease(t, cell, 1.52);
  if (dive < .76) swimmer(c, t, m, dive);
  if (t >= end) card(c, t, end);
  else if (dive > 0) specimen(c, t, m, dive, title);
  say(c, tr("下一集：大合并", "Next: The Great Merger"), W / 2, 104,
    { color: C.paper, halo: false, size: 44, weight: 600, serif: true, alpha: ease(t, title, .48) });
  c.fillStyle = wash(black, .96 * ease(t, m.end("end") - 1, .95));
  c.fillRect(0, 0, W, H);
}

// Keep the marks on the muscle itself. These are the same tangents and
// segment lengths as the travelling wave in nucleus-pond.
function spine(t: number) {
  let x = 278, y = 0;
  return Array.from({ length: 101 }, (_, i) => {
    const u = i / 100;
    const a = u * (.69 * sin(6 * u - 4.7 * t) + .29 * sin(3 * u - t)) + .18 * sin(5 * u);
    if (i) { x += 6.14 * cos(a); y += 6.14 * sin(a); }
    return { x, y, a };
  });
}

function swimmer(c: Pen, t: number, m: Moments, dive: number) {
  const r = (zh: string, en: string) => m("recap", zh, en);
  const start = m("recap"), head = r("从头到尾", "From nose to tail"), cells = r("它的细胞里", "nearly every cell");
  const block = r("有些蛋白质", "Some proteins"), help = r("有些管扶", "some help");
  const tilt = r("有些互相压着", "some hold each other"), luck = r("再加上", "and there's");
  const tail = r("尾巴读", "the tail reads"), gut = r("肠子读", "the gut reads");
  const whole = r("而整本书", "And the whole book"), leave = m("finale");
  const age = t - start, beat = 4 + .48 * age + .09 * sin(age);
  const wide = ease(t, start + .2, head + .76 - start), dusk = ease(t, tail, 2.2);
  if (dusk < 1) pond(c, age);
  faded(c, dusk, () => pond(c, age, true));

  const explain = during(t, block, tail + .56, .49);
  const scale = lerp(1.34, .93, wide), z = scale * Math.pow(5.3, dive);
  const x = lerp(244, 94, wide) - age * 1.7, y = lerp(252, 329, wide) + 6 * sin(age);
  const angle = lerp(-.24, -.023, wide) + .017 * sin(.94 * age);
  const fin = spine(beat), spot = fin[37];
  const targets: Point[] = [[72, -81], [204, 0], [spot.x, spot.y]];
  c.save();
  // Keep the patch just behind the gut under the lens as we draw closer.
  c.translate(lerp(x + 286 * scale * cos(angle), 336, dive), lerp(y + 286 * scale * sin(angle), 257, dive));
  c.rotate(angle);
  c.scale(z, z);
  c.translate(-286, 0);
  faded(c, 1 - .21 * dusk, () => tadpole(c, beat));
  pages(c, fin, t, ease(t, head, 1.54), ease(t, whole, 1.03));
  c.restore();

  faded(c, explain, () => c.drawImage(cached("shallows", () => plate(W, 270, p => {
    for (let i = 0; i < 6; i++) bloom(p, i * 194, 93, 330, 120, C.paper, .32, i + 44);
  })), 0, 0, W, 270));

  const away = ease(t, leave - .38, .7), closed = 1 - ease(t, block, .55);
  for (const [i, part] of (["eye", "gut", "tail"] as const).entries()) {
    const [u, v] = targets[i], a = x + z * (u * cos(angle) - v * sin(angle)), b = y + z * (u * sin(angle) + v * cos(angle));
    // Start at the tail as the die settles. Leave the seesaw room to fade.
    const at = [gut + 1.09, gut, tail + .28][i];
    const shown = (ease(t, cells + i * .17, .62) * closed + ease(t, at, .59)) * (1 - away);
    const turn = clamp((t - at - .27) / .91);
    const bx = lerp(a, [168, 423, 712][i], shown), by = lerp(b, 106, shown);
    faded(c, shown, () => {
      const lead = `M${a} ${b}L${bx} ${by}`;
      line(c, lead, wash(C.paper, .82), 4);
      line(c, lead, navy, 1.6);
      dot(c, a, b, 6, ivory);
      dot(c, a, b, 3.4, navy);
      c.translate(bx, by);
      c.scale(shown, shown);
      book(c, part, turn);
    });
  }
  faded(c, ease(t, block + .1, .44) * explain, () => switches(c, t, [block, help, tilt, luck]));
}

function pages(c: Pen, fin: ReturnType<typeof spine>, t: number, glint: number, last: number) {
  if (glint <= 0) return;
  const rng = brushRandom(108);
  const mark = (u: number, v: number, w: number, a: number) => {
    const phase = u / 865;
    const shine = .5 + .5 * sin(3 * t - phase * 12 + 4 * rng());
    if (u < 39) return;
    const flash = Math.exp(-76 * (glint * 1.24 - phase) ** 2);
    const k = ease(last, phase * .52, .48);
    if (k + flash < .01) return;
    c.save();
    c.translate(u, v);
    c.rotate(a);
    dot(c, 0, 0, w * .43, wash(ivory, .87 * flash));
    faded(c, k * (.35 + .65 * shine), () => {
      c.scale(w / 20, w / 20);
      const page = "M0 -4Q-5 -9 -10 -6V6Q-4 4 0 8Q4 4 10 6V-6Q5 -9 0 -4Z";
      fill(c, page, ivory);
      line(c, page, edge, .9);
      line(c, "M0 -4V7", edge, 1.2);
      line(c, "M-7 -2h4M-7 1h4M3 0l4 -2", C.energy, 1.2);
    });
    c.restore();
  };
  for (let j = -2; j <= 2; j++) {
    const inset = 21 + Math.abs(j) * 18;
    for (let i = inset; i < 296 - Math.abs(j) * 22; i += 24 + 11 * rng()) {
      const v = j * 29 + 14 * rng() - 7 + 9 * sin(i * .027);
      if (Math.hypot(i - 72, Math.abs(v) - 81) > 25) mark(i, v, 15 + 12 * rng(), .64 * rng() - .32);
    }
  }
  for (let i = 3; i < 96; i += 4) {
    const { x, y, a } = fin[i];
    const w = 22 - i * .12;
    mark(x, y + 4 * sin(i * .39), w, a);
    if (i < 39) for (const s of [-1, 1]) {
      const off = s * (23 + 3 * sin(i) - i * .18);
      mark(x + 11 * cos(a) - off * sin(a), y + 11 * sin(a) + off * cos(a), w * .68, a + .18 * s);
    }
  }
}

const diameter = 472, focus = 153, length = 63;

function leader(c: Pen, x: number, y: number, endX: number, endY: number) {
  const d = `M${x} ${y}L${endX} ${endY}`;
  line(c, d, wash(C.paper, .88), 5);
  line(c, d, C.ink, 1.65);
  dot(c, endX, endY, 3.6, C.ink);
}

function specimen(c: Pen, t: number, m: Moments, dive: number, title: number) {
  const f = (zh: string, en: string) => m("finale", zh, en);
  const microbe = f("和一只细菌", "a bacterium"), bigger = f("它大了几千倍", "thousands of times");
  const genome = Math.max(bigger + 1.94, f("它的 DNA", "Nearly all its DNA"));
  const room = f("一间单独", "a room");
  const outside = f("屋子外面", "And outside"), plants = f("还有一大群", "there's a crowd");
  const odd = f("奇怪的是", "Oddly enough"), own = f("自己的 DNA", "DNA of their own");
  const next = f("下一集", "Next time");
  const approach = ease(t, genome, 1.78), pull = ease(t, outside, 1.67);
  const enter = ease(t, odd, Math.max(1.72, own - odd));
  const dissolve = ease(t, next, title - next + .18);
  const cx = 336 + 81 * approach + 25 * pull, cy = 257;
  const scale = 1 + .52 * approach - .38 * pull, zoom = scale * Math.pow(11, enter);
  const px = lerp(cx + focus * scale, 480, enter);
  const py = cy + 6 * enter;
  const spin = -.18 + .03 * sin(t), sway = .043 * sin(t * .6);

  faded(c, dive / .76, () => c.drawImage(ground("water"), 0, 0, W, H));
  faded(c, dive / .88, () => {
    const z = zoom * (.09 + .91 * dive);
    c.translate(px + (z - zoom) * focus, py);
    c.scale(z, z);
    c.translate(-focus, 0);
    animalCell(c, 0, 0, diameter, { t: .73 * t, cut: 0 });
    faded(c, 1 - ease(t, bigger - .46, .46), () => {
      c.translate(0, -33);
      c.scale(.87, .87);
      book(c, "gut", 0);
    });
    faded(c, ease(t, genome, .8), () => {
      nucleus(c, 0, 0, 192, { t: t * .5 });
      c.rotate(sway);
      dnaThread(c, "M-62 22C-47 -6 -75 -17 -49 -44S-46 -10 -12 -43S49 -51 24 -21S56 16 64 -14C75 -55 21 -12 45 14Q50 20 53 29Q59 48 34 54C9 60 10 29 3 40S-46 62 -48 46", 3, { t });
    });
    // Rings at different depths. Keep a gap on the near side for the
    // mitochondrion the camera follows.
    const crowd = ease(t, plants, .88);
    if (crowd > 0 && enter < .87) for (let j = 1; j <= 18; j++) {
      const a = lerp(.43, 2 * Math.PI - .43, (j - 1) / 17) + .035 * sin(.53 * t + j * 4);
      const radius = 162 + 21 * cos(j * 3) + 5 * sin(.48 * t + j);
      const alpha = ease(crowd, .32 * (j * 3 % 7) / 6, .68) * (1 - ease(enter, .43, .44));
      faded(c, alpha, () => {
        c.translate(radius * cos(a), radius * .92 * sin(a));
        c.rotate(a + .91 + .67 * sin(j * 3.7 + .36 * t));
        powerPlant(c, 40 + 11 * sin(j * 7.4), t * .68 + j, 0, 0);
      });
    }
  });

  // A short rod beside a much larger, almost spherical cell. The linear
  // ratio is 15 to 1. The spoken comparison is in volumes.
  const label = { size: 24, weight: 600, color: C.ink };
  const compare = 1 - ease(t, genome, .45);
  faded(c, compare, () => {
    const k = ease(t, microbe, .57);
    bacterium(c, 729 + 5 * sin(t), 252 + 4 * sin(t * 1.2), diameter / 15,
      { t, angle: -.32 + .13 * cos(t), width: 19, alpha: k, cut: 0, colour: mix(C.ok, C.ink, .43) });
    say(c, tr("细菌", "Bacterium"), 729, 310, { ...label, alpha: k });
    say(c, tr("蝌蚪的细胞", "Tadpole cell"), 336, 310, { ...label, alpha: ease(dive, .66, .34) });
    faded(c, ease(t, bigger, .43), () => {
      say(c, tr("体积", "Thousands of times"), 336, 200, { size: 34, weight: 700, color: navy });
      say(c, tr("大了几千倍", "the volume"), 336, 250, { size: 41, weight: 700, color: navy });
    });
  });
  faded(c, during(t, genome + .47, plants - .04), () => {
    const x = cx + zoom * (53 * cos(sway) - 29 * sin(sway));
    const y = cy + zoom * (53 * sin(sway) + 29 * cos(sway));
    leader(c, 641, 338, x, y);
    say(c, "DNA", 685, 338, { ...label, size: 29 });
    faded(c, ease(t, room, .46), () => {
      leader(c, 629, 157, cx + zoom * 77, cy - zoom * 52);
      say(c, tr("细胞核", "Nucleus"), 641, 157, { ...label, align: "left" });
    });
  });
  faded(c, during(t, plants + .17, odd + .51), () => {
    leader(c, 727, 201, px + length * .3, py - 7);
    say(c, tr("小发电站", "Power plants"), 742, 201, { ...label, align: "left" });
  });

  if (dissolve > 0) faded(c, dissolve, () => {
    water(c, t);
    molecules(c, t, .64);
  });
  const w = lerp(length * zoom, 112, dissolve), y = lerp(py, 276, dissolve);
  faded(c, ease(t, plants, .63), () => {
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
