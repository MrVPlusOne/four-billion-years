import { lang, tr } from "../../i18n";
import { cellStamp } from "../../sims/cell-stamp";
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oxygen } from "../membrane";
import { darkling } from "./beetle-art";
import { mitochondrion } from "../cells";
import type { Moments } from "../film";
import { C, cached, drawn, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { forest, griffinfly, hawk } from "./griffin-art";
import { titan } from "./griffin-titan";

const ink = mix(C.membrane, C.ink, .54);
const label = { size: 24, weight: 620 };
const number = { size: 38, weight: 680 };
const ancient = () => tr("3 亿年前", "300 million years ago");

function flight(c: Pen, t: number, m: Moments) {
  const start = m("griffin"), age = t - start;
  const air = m("griffin", "可能比今天浓", "much more oxygen");
  const enter = m("griffin", "那时候", "Back then");
  const near = m("griffin", "像蜻蜓", "like a dragonfly");
  const spread = m("griffin", "翅膀张开", "with wings");
  const measure = m("griffin", "七十厘米", "more than two feet");
  const compare = ease(t, spread, 1.48);
  const returnFlight = ease(t, m("richair") + .21, 1.32);
  const side = compare * (1 - returnFlight);
  forest(c, age);
  const light = lerp(.2 * ease(t, enter, 1), .94, side);
  faded(c, light, () => c.drawImage(ground(), 0, 0, 960, 540));
  faded(c, during(t, start, enter + .32, .68), () => {
    say(c, ancient(), 482, 172, { ...number, size: 36 });
    say(c, tr("氧气  约 30%", "Oxygen  ~30%"), 482, 235, { ...number, color: ink, alpha: ease(t, air) });
  });

  // Establish the span in flight before lifting the insect onto the paper.
  const approach = ease(t, enter, Math.max(1.8, near - enter + .4));
  const bank = through(t, [enter, -.9], [near, -.39], [spread, .11], [spread + 1.18, 0]);
  const x = lerp(758, 479, approach) + 12 * Math.sin(age * 1.17);
  const y = lerp(345, 142, approach) + 8 * Math.sin(age);
  const s = through(t, [enter, 64], [near, 571], [spread, 673]);
  faded(c, ease(t, enter, .7), () =>
    griffinfly(c, t - enter, lerp(x, 251, side), lerp(y, 167, side), lerp(s + 25 * returnFlight, 392, side), bank * (1 - side) - .23 * returnFlight,
      .24 + .76 * ease(t, near, .88)));
  faded(c, during(t, spread + 1.02, m("richair") + .51, .51), () => {
    hawk(c, 706, 172, 392);
    say(c, tr("今天的雀鹰", "Sparrowhawk today"), 706, 438, { ...label, size: 26 });
    const show = ease(t, measure);
    for (const x of [251, 706]) drawn(c, `M${x - 196} 382v16v-8h392v-8v16`, 450, show, C.inkSoft, 2);
    say(c, tr("70 厘米", "2 ft 4 in"), 251, 438, { ...number, alpha: show });
  });
}

// A cut down the tube. A folded muscle surface follows its blind tip.
// Oxygen vanishes as it reaches the mitochondria between the contractile fibres.
const tissue = mix(C.selfish, C.paper, .68);
const muscle = () => cached("muscle", () => plate(960, 540, c => {
  c.drawImage(ground("water"), 0, 0, 960, 540);
  const shape = new Path2D("M230 -2H962V543H209Q238 425 269 402C445 373 660 425 714 329Q739 272 714 208C672 111 380 174 263 134Q244 87 230 -2Z");
  fill(c, shape, tissue);
  c.save(); c.clip(shape);
  bloom(c, 517, 18, 363, 160, C.proton, .28, 71);
  bloom(c, 765, 221, 139, 222, C.paper, .9, 13);
  bloom(c, 900, 398, 215, 214, C.selfish, .24, 64);
  const rng = brushRandom(73);
  for (let j = -1; j < 9; j++) {
    const y = j * 78 - 23;
    const fibres = new Path2D();
    for (let i = 0; i < 26; i++) {
      const h = y + i * 2.4 + rng() * 1.4;
      fibres.moveTo(155, h); fibres.bezierCurveTo(334, h - 12, 624, h + 15, 1000, h - 7);
    }
    line(c, fibres, wash(C.selfish, .27), .88);
    line(c, `M155 ${y + 66}q306 -13 850 -4`, wash(C.paper, .52), 4);
    for (let x = 155; x < 1000; x += 48) {
      const dx = x + rng() * 7;
      const path = `M${dx} ${y + 1}q-6 26 0 60`;
      line(c, path, wash(C.selfish, .14), 21);
      line(c, path, wash(C.selfish, .45), 1.5);
    }
  }
  grain(c, shape, .18);
  c.restore();
  line(c, shape, mix(C.selfish, C.ink, .4), 2.2);
}));

const lumen = mix(C.membrane, C.water, .80);
const tubeWall = new Path2D("M186 143C221 180 256 163 413 170L603 173C671 172 702 206 702 268C702 337 658 365 603 364L415 367C282 370 221 354 186 399");
const pipe = () => cached("tube", () => plate(550, 291, c => {
  c.translate(-170, -126);
  const edge = tubeWall;
  line(c, edge, ink, 22);
  line(c, edge, mix(C.machine, C.water, .58), 17);
  line(c, edge, C.paper, 7);
  fill(c, edge, wash(lumen, .36));
  c.save(); c.clip(edge);
  bloom(c, 452, 352, 226, 37, C.membrane, .16, 32);
  bloom(c, 557, 192, 282, 62, C.paper, .66, 42);
  for (let x = 236; x < 632; x += 23) {
    const p = `M${x} 157q23 50 11 105t-3 111`;
    line(c, p, wash(ink, .12), 3.2);
    line(c, p, wash(C.paper, .67), 1.5);
  }
  grain(c, edge, .12);
  c.restore();
  line(c, edge, ink, 2.1);
}));

// The extra supply starts outside and reaches the tip later. When the
// cross-section falls to 21/30, the original throughput is enough again.
function drift(c: Pen, t: number, rich: number, thin: number) {
  const rng = brushRandom(562);
  for (let i = 0; i < 40; i++) {
    const x = 16 + i % 5 * 32 + Math.sin(t * 1.7 + i) * 9 + rng() * 12;
    const y = 155 + Math.floor(i / 5) * 34 + 11 * Math.cos(t * 1.54 + 12 * i) + 8 * rng();
    faded(c, i % 10 < 7 ? 1 : ease(t, rich + i % 3 * .1), () => oxygen(c, x, y, 5.4, { angle: t * .73 + i }));
  }
  // Stagger the paths so the density decreases towards the muscle even
  // in a single frame. A linear concentration profile has a quadratic
  // cumulative distribution. A little oxygen remains at the inner end.
  for (let i = 0; i < 30; i++) {
    const extra = i >= 21, n = extra ? 9 : 21;
    const p = (t / 3.65 + (i % n + .8 * rng()) / n) % 1;
    const fade = extra ? ease(t - p * 1.86, rich) * (1 - thin) : 1;
    const u = (1 - Math.sqrt(1 - .91 * p)) / .7;
    const a = Math.PI * u, phase = i * 15.79 + t * (3.7 + .91 * rng());
    const x = lerp(148, 809, u) + (23 * Math.sin(phase) + 11 * Math.sin(phase * 3.7)) * Math.sin(a);
    const w = (1 - .17 * thin) * (1 - ease(x, 556, 210) * .63);
    const y = 268 + w * (33 * Math.cos(phase * .74) + 10 * Math.cos(phase * 2.42) + 35 * Math.sin(2.1 * i));
    faded(c, fade * during(p, 0, 1, .038), () => oxygen(c, x, y, 7.5, { angle: phase * .32 }));
  }
}

function inside(c: Pen, t: number, m: Moments) {
  const muscleAt = m("richair", "肌肉一直", "the muscles");
  const more = m("richair", "外面越浓", "The more there is outside");
  const thin = ease(t, m("richair", "细一点的管子", "a thinner tube"), .99);
  c.drawImage(muscle(), 0, 0, 960, 540);
  for (const [x, y, s, a] of [[854, 175, 106, -.32], [783, 268, 146, -1.42], [885, 358, 129, .28]]) {
    mitochondrion(c, x, y, s, { t, angle: a });
  }
  const r = Math.sqrt(1 - .3 * thin);
  c.save(); c.translate(0, 268); c.scale(1, r); c.translate(0, -268);
  c.drawImage(pipe(), 170, 126, 550, 291);
  c.restore();
  if (thin > 0) {
    c.save(); c.setLineDash([10, 8]);
    line(c, tubeWall, wash(C.paper, thin), 7);
    line(c, tubeWall, wash(C.ink, thin), 3.4);
    c.restore();
  }
  drift(c, t, more, thin);
  say(c, tr("气管", "Air tube"), 452, 114, { ...label, color: ink });
  say(c, tr("肌肉", "Muscle"), 804, 88, { ...label, alpha: ease(t, muscleAt) });
  say(c, tr("氧气", "Oxygen"), 104, 68, label);
  const rich = ease(t, more);
  say(c, "21%", 104, 104, { ...number, size: 31, alpha: 1 - ease(rich, 0, .5) });
  say(c, tr("约 30%", "~30%"), 104, 104, { ...number, size: 31, alpha: ease(rich, .36, .64) });
}

const cut = () => cached("opening", () => plate(320, 320, c => {
  const cell = cellStamp(tissue), rng = brushRandom(302);
  const p = new Path2D();
  p.arc(160, 160, 147, 0, 2 * Math.PI);
  fill(c, p, mix(C.proton, C.paper, .57));
  line(c, p, C.ink, 16); line(c, p, C.machine, 11); line(c, p, C.line, 6);
  c.save(); c.clip(p);
  for (let i = 0; i < 140; i++) {
    const u = Math.sqrt((i + .5) / 140) * 144;
    const x = 160 + u * Math.sin(i * 2.4), y = 160 + u * Math.cos(i * 2.4);
    const d = 21 + rng() * 9;
    c.drawImage(cell, x - d / 2, y - d / 2, d, d);
  }
  grain(c, p, .75); c.restore();
  line(c, p, C.ink, 2);
}));

const airTube = () => cached("openingAir", () => plate(300, 300, c => {
  const p = new Path2D(); p.arc(150, 150, 147, 0, 2 * Math.PI);
  fill(c, p, lumen);
  c.save(); c.clip(p);
  bloom(c, 75, 71, 115, 112, C.paper, .57, 18);
  bloom(c, 218, 246, 141, 73, C.membrane, .34, 4);
  grain(c, p, .18); c.restore();
  line(c, p, ink, 3.4);
  const ring = new Path2D(); ring.arc(150, 150, 139, 0, Math.PI * 2);
  line(c, ring, C.paper, 6);
}));

// As in sims/trachea, the lumens are combined into one equal-area circle.
// The length ruler, unlike this magnified section, has the same scale throughout.
function section(c: Pen, t: number, x: number, len: number, o2: number, caption: string, show: number, mark: number) {
  say(c, caption, x, 56, { ...label, size: 30, alpha: show });
  const k = .69 + .18 * (len / 26);
  const share = .9 * (len / 16) ** .75 * 21 / o2;
  const r = 150 * k * Math.sqrt(share);
  c.drawImage(cut(), x - 160 * k, 214 - 160 * k, 320 * k, 320 * k);
  c.drawImage(airTube(), x - r, 214 - r, 2 * r, 2 * r);
  // Keep the same oxygen density as the section expands. Leave the
  // centre quiet for the name, including the wider English lettering.
  const rng = brushRandom(226);
  for (let i = 0; i < o2; i++) {
    const a = (i + .1 * rng()) * 2.4, d = 112 * Math.sqrt((i + .5) / o2);
    const h = t + 8 * rng(), dx = d * Math.cos(a) + 4 * Math.sin(h), dy = d * Math.sin(a) + 5 * Math.cos(h * 1.15);
    const clear = ease(Math.max(Math.abs(dx) - 49, Math.abs(dy) - 18), 0, 8);
    const show = ease(r - d, 13, 10) * (.52 + .37 * Math.sin(h * 1.8));
    faded(c, show * clear, () => oxygen(c, x + dx, 214 + dy, 5, { angle: h }));
  }
  say(c, tr("气管", "Air tube"), x, 214, { ...label, color: ink, size: 23, halo: false });
  const start = x - 177, y = 441, end = start + 12.5 * len;
  line(c, `M${start} ${y}h350`, C.inkSoft, 1.8);
  const tick = lang() === "zh" ? 1 : 1.27;
  for (let i = 0; i * tick <= 28; i++) {
    const major = i % (tick === 1 ? 5 : 2) === 0;
    line(c, `M${start + 12.5 * i * tick} ${y}v${major ? 14 : 7}`, C.inkSoft, major ? 2.3 : 1.3);
  }
  c.save(); c.setLineDash([7, 6]);
  line(c, `M${start} ${y - 3}v-13H${end}v13`, ink, 3.4);
  c.restore();
  say(c, tr("推算", "Estimate"), x - 105, 391, { size: 31, weight: 680, alpha: mark });
  say(c, o2 === 21 ? tr("约 16 厘米", "≈ 6 in") : tr("约 26 厘米", "≈ 10 in"), x + 65, 391, { ...number, color: ink, alpha: mark });
}

function limits(c: Pen, t: number, m: Moments) {
  const now = m("richair", "今天的空气里", "In today's air");
  const first = m("richair", "十六厘米，", "six inches");
  const old = m("richair", "换成三亿年前", "In the air of three");
  const second = m("richair", "二十六厘米", "about ten");
  const split = ease(t, old, 1.34);
  const modern = through(t, [now, 5], [first + .46, 16]);
  const past = through(t, [old + 1.46, 16], [Math.max(old + 2.14, second + .49), 26]);
  c.drawImage(ground(), 0, 0, 960, 540);
  faded(c, 1 - ease(split, 0, .47), () => {
    const x = 292, y = 224;
    darkling(c, t, .78 + modern / 128, x, y, true);
    const leader = `M${x + 11} ${y + 11}L428 310L577 255`;
    line(c, leader, C.paper, 6);
    line(c, leader, C.ink, 1.9);
    const circle = new Path2D(); circle.arc(x, y, 16, 0, Math.PI * 2);
    line(c, circle, C.paper, 7); line(c, circle, C.ink, 2.7);
    say(c, tr("后腿根部", "Base of hind leg"), 239, 434, label);
  });
  section(c, t, 676 - 420 * split, modern, 21, tr("今天", "Today"), ease(t, now), ease(t, first));
  faded(c, ease(t, old + .91, .46), () => section(c, t, 704, past, 30, ancient(), 1, ease(t, second)));
}

export function paint(c: Pen, t: number, m: Moments) {
  const tip = m("richair", "气管最里头", "At the inner end");
  const beetles = m("richair", "拿那种甲虫", "Take those beetles");
  const real = m("richair", "今天真有", "There's a real beetle");
  const wide = ease(t, tip, .67), joint = ease(t, beetles, .65), tree = ease(t, real, .67);
  if (wide < 1) flight(c, t, m);
  if (joint < 1) faded(c, wide, () => inside(c, t, m));
  if (tree < 1) faded(c, joint, () => limits(c, t, m));
  faded(c, tree, () => titan(c, t, m));
}
