// The copying pool of film one opens onto the sea. The filament from
// film thirteen comes towards us and stops here, at the surface of the water.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { scene } from "../battery/spinach-art";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, ease, faded, lerp, mix, say, wash } from "../kit";
import { black } from "../replicators/blindspot-art";
import { part, pool, wet } from "../replicators/soup-art";
import { PALE, bud, cells } from "../replicators/three-art";
import { note } from "./bird-art";

const { sin, cos, PI } = Math;
const sky = mix(C.machine, C.membrane, .36), plum = mix(C.machine, C.selfish, .24);
const deep = mix(C.ink, C.membrane, .4), indigo = mix(deep, C.machine, .25);
const amber = mix(C.energy, C.proton, .25), silk = mix(C.energy, C.card, .76);
const coral = mix(C.proton, C.selfish, .22), peach = mix(coral, C.paper, .54);
const sun = 480, horizon = 205, here = 399, spacing = 101;

function score(m: Moments) {
  const at = (zh: string, en: string) => m("yours", zh, en);
  const copy = at("开始抄写自己", "began to copy itself"), thread = at("这条线", "The line");
  const apart = Math.min(copy + .88, thread);
  return {
    start: m("yours"), first: at("有一样东西", "something"), copy, apart, thread,
    wide: Math.max(thread + .88, apart + 1.5), close: at("一直走到你这里", "and it comes all the way"),
    arrived: at("你是怎么来的", "That's how you got here"), open: at("往后怎么走", "It doesn't say"),
    note: at("下一声", "The next note"), ask: at("你想怎么接", "How do you want to go on"),
    title: m("end"), end: m.end("end"),
  };
}
type Score = ReturnType<typeof score>;

export function dawn(c: Pen, t: number, m: Moments) {
  const p = score(m);
  const wide = ease(t, p.wide, 1.54);
  if (wide < 1) poolside(c, t, p);
  scene(c, wide, q => morning(q, t, p));
  if (wide < 1) copying(c, t, p, wide);
  if (t >= p.thread && t < p.note + 15.6) thread(c, t, p, wide);
  if (t >= p.title) {
    say(c, tr("接下来的四十亿年", "The Next Four Billion Years"), 480, 68, {
      size: 36, serif: true, weight: 600, color: C.paper, halo: false, alpha: ease(t, p.title + 8.37, 1.51),
    });
    say(c, tr("四十亿年 · 一门从第一性原理讲起的生物课", "Four Billion Years · a biology course from first principles"),
      480, 435, { size: 24, color: C.paper, weight: 550, halo: false, alpha: ease(t, p.title + 10.06, 1.38) });
    c.fillStyle = wash(black, .96 * ease(t, p.end - 1.36, 1.3));
    c.fillRect(0, 0, W, H);
  }
}

function poolside(c: Pen, t: number, p: Score) {
  const age = t - p.start, step = ease(t, p.start, p.thread - p.start + .26);
  const z = 1.25 + step * .92;
  c.save();
  c.translate(sun + step * 105, 285);
  c.scale(z, z);
  pool(c);
  const rng = brushRandom(637);
  for (let i = 0; i < 158; i++) {
    const x = rng() * 670 - 335 + 6 * sin(age * .94 + i);
    const y = rng() * 460 - 230 + 4 * cos(age * 1.4 + i), r = 1.4 + 2 * rng();
    if (!wet(x, y, .94)) continue;
    const space = ease(Math.hypot(Math.max(0, Math.abs(x + 50) - 54), y), 61, 40);
    const clear = ease(Math.abs(285 + y * z - 100), 15, 42);
    faded(c, .53 * space * clear, () => part(c, x, y, r));
  }
  c.restore();
  say(c, tr("大约四十亿年前", "About four billion years ago"), 480, 100, {
    size: 38, serif: true, weight: 600, alpha: 1 - ease(t, p.copy, .72),
  });
}

function copying(c: Pen, t: number, p: Score, wide: number) {
  const k = ease(t, p.copy, p.apart - p.copy);
  const r = 17 + 59 * ease(t, p.start, p.copy - p.start) + 11 * k;
  const age = t - p.first, first = { x: -spacing * k, y: 2 * cos(age * 2.2) * (1 - k), r, colour: PALE() };
  const { child, waist } = bud(first, spacing, 5 * sin(age * 1.7) * (1 - k), first.colour, k);
  c.save();
  c.translate(sun, lerp(285, horizon, wide));
  c.scale(1 - wide, 1 - wide);
  cells(c, k ? [first, child] : [first], [waist]);
  c.restore();
}

// The sky reflected in the water, in broken layers of pigment. The
// central passage stays clear all the way to the two distant headlands.
const seascape = () => cached("first light", () => plate(W, H, c => {
  const random = brushRandom(1245), all = new Path2D("M0 0H960V540H0Z");
  const air = c.createLinearGradient(0, 0, 0, horizon);
  air.addColorStop(0, deep);
  air.addColorStop(.39, sky);
  air.addColorStop(.69, mix(peach, plum, .28));
  air.addColorStop(.88, peach);
  air.addColorStop(1, mix(amber, C.paper, .57));
  c.fillStyle = air;
  c.fillRect(0, 0, W, horizon);
  for (let i = 0; i < 28; i++) {
    const x = random() * W, y = 120 * random();
    bloom(c, x, y, 146 + random() * 225, 57 + random() * 100, i % 3 ? indigo : C.membrane, .074, 53 + i);
  }
  for (let i = 0; i < 16; i++) {
    bloom(c, sun, horizon, 434 - 23 * i, 109 - 5 * i, i < 6 ? peach : mix(amber, silk, .51), .14, 72 + i);
  }
  // Long banks of cloud, catching the sun along their lower edges.
  for (const [x, y, r, s] of [[35, 122, 250, 1], [925, 114, 274, -1], [156, 161, 215, 1], [868, 163, 200, -1]]) {
    for (let i = 0; i < 95; i++) {
      const k = random(), d = 1 - k, u = x + k * r * s;
      const base = y + (k - .5) * 24 + 5 * cos(k * 14 + y);
      const w = (9 + 75 * random()) * (.46 + d);
      const high = 2 + d * (y > 140 ? 10 : 22) * random();
      bloom(c, u, base, w, 1 + high * .18, peach, .28, 37 + i);
      bloom(c, u, base - high, w, high, i % 3 ? plum : indigo, .16, 83 + i);
    }
  }
  for (let i = 0; i < 128; i++) {
    const x = random() * W, y = 148 + 56 * random();
    bloom(c, x, y, 8 + 80 * random(), 1 + 2 * random(), i % 4 ? silk : coral, .15, 98 + i);
  }
  for (let i = 0; i < 3; i++) {
    const ridge = new Path2D();
    for (let x = -4; x < 968; x += 3) {
      const k = Math.abs(x - sun) / 480;
      const high = k * (52 + 16 * sin(x * .027 + i * 3) + 2.4 * sin(x / 6 + i) + 3 * random());
      const y = horizon - Math.max(0, high - 19 - i * 14) * ease(k, .24 + .14 * i, .4);
      ridge.lineTo(x, y);
    }
    ridge.lineTo(970, horizon + 1);
    ridge.lineTo(-4, horizon + 1);
    fill(c, ridge, wash(i ? deep : plum, .44 + i * .16));
  }
  const sea = c.createLinearGradient(0, horizon, 0, H);
  sea.addColorStop(0, mix(peach, plum, .51));
  sea.addColorStop(.19, mix(sky, plum, .33));
  sea.addColorStop(.48, mix(sky, deep, .62));
  sea.addColorStop(1, mix(deep, black, .56));
  c.fillStyle = sea;
  c.fillRect(0, horizon, W, H - horizon);
  c.save();
  c.clip(new Path2D(`M0 ${horizon}H960V540H0Z`));
  for (let i = 0; i < 48; i++) {
    const y = horizon + (H - horizon) * random();
    bloom(c, W * random(), y, 80 + random() * 205, 22 + 62 * random(), i % 2 ? C.membrane : indigo, .12, 45 + i);
  }
  for (let i = 0; i < 1320; i++) {
    const d = random() ** 1.8, y = horizon + (H - horizon) * d;
    const x = W * random() - 43, r = 5 + random() * (27 + d * 136);
    const slope = sin(x * .032 + y) * (1 + d * 3);
    const wave = `M${x} ${y}q${r * .41} ${slope} ${r} ${slope * .31}`;
    line(c, wave, wash(i % 4 ? black : C.water, (.04 + .23 * random()) * (1 - .53 * d)), .5 + d * 3);
  }
  for (let i = 0; i < 42; i++) {
    const d = random() ** 2;
    bloom(c, sun + (random() - .5) * 112, horizon + 138 * d, 38 + random() * 110,
      3 + 5 * random(), i % 4 ? amber : peach, .26 * (1 - d), 240 + i);
  }
  c.restore();
  grain(c, all, .2);
}));

function morning(c: Pen, t: number, p: Score) {
  const rise = ease(t, p.close, p.note - p.close + 2), age = t - p.thread;
  c.drawImage(seascape(), 0, 0, W, H);
  c.save();
  c.clip(new Path2D(`M0 0H960V${horizon}H0Z`));
  const drift = clamp((t - p.note) / (p.end - p.note));
  const ySun = horizon + 34 - 59 * rise - 29 * drift;
  bloom(c, sun, ySun, 173, 89, silk, .11 + .19 * drift, 23);
  dot(c, sun, ySun, 33, mix(silk, C.card, .64));
  const flight = clamp((t - p.title) / 10);
  faded(c, sin(PI * flight), () => {
    c.translate(989 - 1065 * flight, 139 - 20 * sin(5 * flight));
    const lift = -4 - 5 * sin(5 * t);
    line(c, `M-14 ${lift}Q-5 -4 0 1Q4 -5 14 ${lift - 2}`, black, 2.3);
  });
  const rng = brushRandom(542);
  for (let i = 0; i < 22; i++) {
    const x = sun - 154 + rng() * 245 + 3 * sin(.15 * age + i);
    const y = horizon - rng() * 33;
    line(c, `M${x} ${y}h${26 + 83 * rng()}`, wash(peach, .24), 1 + 2 * rng());
  }
  c.restore();
  for (let i = 0; i < 290; i++) {
    const d = rng() ** 2, k = rng() + rng() - 1, phase = age * (.65 + rng()) + i;
    const y = horizon + 1 + (H - horizon) * d + 2 * d * sin(phase);
    const w = (3 + (21 + 32 * d) * rng()) * (.76 + .24 * cos(phase));
    const x = sun + k * (63 + d * 208) - w / 2 + 3 * sin(.53 * phase);
    const shine = (1 - Math.abs(k)) * (1 - d) ** 1.55 * (.21 + .76 * rise);
    line(c, `M${x} ${y}q${w * .46} ${d * 2} ${w} 0`, wash(i % 3 ? silk : C.paper, shine * (.65 + .34 * sin(phase))), 1.1 + 2.6 * d);
  }
}

// Travel by distance. The light slows at the end of its journey, without
// speeding up on the long stretches between turns.
const curve = `M${sun} ${horizon}C519 211 556 220 474 229
  C397 238 325 245 350 260C385 280 616 264 663 293
  C733 337 467 343 480 ${here}`;
const axis = document.createElementNS("http://www.w3.org/2000/svg", "path");
axis.setAttribute("d", curve);
const length = axis.getTotalLength();
// The same gold-and-cream thread looks finer out by the horizon.
const samples = Math.ceil(length / 2);
const edge = Array.from({ length: samples + 1 }, (_, i) => {
  const s = i * length / samples, { x, y } = axis.getPointAtLength(s);
  const a = axis.getPointAtLength(s - 1), b = axis.getPointAtLength(s + 1);
  const angle = Math.atan2(b.y - a.y, b.x - a.x);
  const w = .4 + .6 * (y - horizon) / (here - horizon);
  return (d: number): [number, number] => [x - d * w * sin(angle), y + d * w * cos(angle)];
});

function thread(c: Pen, t: number, p: Score, wide: number) {
  const depart = p.wide + .48;
  const run = clamp((t - depart) / (p.arrived - depart));
  const k = run * run * (3 - 2 * run);
  const sound = ease(t, p.note, .68);
  const lift = ease(t, Math.max(p.ask, p.note + 2.18), .96);
  const gap = 1 - ease(t, p.open, p.note - p.open + .23);
  const tip = axis.getPointAtLength(k * length);
  const from = sun - 2 * spacing * (1 - wide), reach = ease(t, p.thread, .88);
  const x = lerp(from, tip.x, reach), y = tip.y;
  if (sound) ripple(c, t - p.note);
  c.save();
  // The line joins the two copies while they are still side by side.
  // Its end on the daughter keeps going as the pair recedes.
  c.translate(spacing * (1 - wide), (285 - horizon) * (1 - wide));
  if (wide < 1 && reach > 0) {
    const join = `M${from} ${horizon}H${lerp(from, sun, reach)}`;
    line(c, join, amber, 4.8);
    line(c, join, silk, 2.6);
  }
  faded(c, gap, () => {
    const end = Math.floor(k * samples);
    for (const [d, ink] of [[3.8, wash(black, .52)], [2.94, amber], [1.64, silk]] as const) {
      const strand = new Path2D();
      for (let i = 0; i <= end; i++) strand.lineTo(...edge[i](d));
      for (let i = end; i >= 0; i--) strand.lineTo(...edge[i](-d));
      fill(c, strand, ink);
    }
  });
  const r = 6.5 + 3.5 * k;
  faded(c, ease(t, p.thread, .4) * (1 - sound), () => {
    dot(c, x, y, r + 2 + sound * 4, amber);
    dot(c, x, y, r + sound * 4, C.card);
  });
  faded(c, sound * (1 - lift), () => {
    const size = r + 7 * sound;
    note(c, x, y, size + 2, deep);
    note(c, x, y, size, silk);
  });
  c.restore();
}

// A single disturbance, with the bright and dark edges of the same
// low crest. The far side is foreshortened and catches the early light.
function ripple(c: Pen, age: number) {
  const k = clamp(age / 15.6), r = 557 * k * (1.32 - .32 * k);
  const strength = ease(age, .23, .47) * (1 - ease(age, 8.2, 7.38));
  if (!strength) return;
  for (const [offset, ink, alpha, weight] of [
    [0, black, .24, 12], [1, deep, .64, 6], [-1, silk, .68, 2.9], [-12, peach, .63, 1.8],
  ] as const) {
    const arc = new Path2D();
    for (let i = 0; i <= 280; i++) {
      const a = PI * 2 * i / 280, z = 1 - r / 1250 * sin(a);
      const x = 480 + r * cos(a) / z, y = here + (r + offset) * .27 * sin(a) / z;
      const v = y + offset * .43 + k * (2 * sin(a * 17 + age) + .83 * cos(a * 37 - age));
      // Keep each break on the same patch of wave as the circle expands.
      if (offset < -1 && sin(7 * a) + .67 * cos(13 * a) + .42 * sin(37 * a) < .23) arc.moveTo(x, v);
      else arc.lineTo(x, v);
    }
    line(c, arc, wash(ink, alpha * strength), weight * (1 - k * .5));
  }
}
