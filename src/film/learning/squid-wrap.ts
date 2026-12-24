// Three comparisons. Diameter alone, the actual speeds in two animals,
// then the course's cable model, with gates all along or only at gaps.
import { tr } from "../../i18n";
import { channel, RIM, tint } from "../../sims/cable-art";
import { LAST, record, SPAN, WIDTH, type Trial } from "../../sims/cable-model";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { outline } from "../battery/scale-body";
import type { Moments } from "../film";
import { C, cached, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";

const navy = mix(C.membrane, C.ink, .43);
const hot = mix(C.proton, C.selfish, .35);
const pitch = 134, left = 78;
const site = (i: number) => left + i * pitch;

function plan(m: Moments) {
  const w = (zh: string, en: string) => m("wrap", zh, en);
  return {
    start: m("wrap"), speed: w("消息跑得越快", "the faster the message"),
    yours: w("可要是你的", "But if every one"), swell: w("每一根都那么粗", "were as thick"),
    neck: w("脖子里根本塞不下", "they'd never fit"), fast: w("你最快的", "Your fastest ones"),
    thin: w("比它细了", "aren't even a twentieth"), faster: w("却还要快", "and yet they're several"),
    cover: w("它外面裹了", "They're wrapped"), turn: w("缠了一圈", "round and round"),
    gap: w("只隔一段", "with only a small gap"), signal: w("消息就从", "The message leaps"),
    wait: w("中间那一段段", "with no need"),
    stop: m("stripped"),
  };
}
type Plan = ReturnType<typeof plan>;

function ellipse(x: number, y: number, w: number, h: number) {
  const d = new Path2D();
  d.ellipse(x, y, w, h, 0, 0, 2 * Math.PI);
  return d;
}

function bundle(c: Pen, t: number, p: Plan) {
  const swell = ease(t, p.swell, p.neck - p.swell + .68);
  const head = cached("profile", () => plate(218, 550, q => {
    q.translate(-330, 0);
    const path = outline(.45);
    fill(q, path, mix(C.machine, C.paper, .69));
    q.clip(path);
    bloom(q, 394, 236, 70, 211, C.membrane, .25, 13);
    bloom(q, 387, 81, 77, 92, C.ink, .37, 1);
    grain(q, path, .6);
    line(q, path, navy, 2.7);
  }));
  c.drawImage(head, 64, 7, 228, 577);
  const neck = ellipse(171, 211, 37, 12);
  const area = ellipse(620, 259, 184, 184);
  line(c, "M192 201L563 84M193 221L548 429", wash(C.inkSoft, .52), 1.45);
  fill(c, neck, wash(C.paper, .78)); line(c, neck, navy, 2.4);
  fill(c, area, mix(C.paper, C.dead, .19)); line(c, area, C.dead, 10);
  const rng = brushRandom(23);
  const radius = lerp(9, 28, swell);
  for (let j = -4; j <= 4; j++) {
    for (let i = -4; i <= 4; i++) {
      const u = (i + .5 * (j % 2)) * 2.1, v = j * 1.82;
      if (Math.hypot(u, v) > 8.59) continue;
      const x = 620 + radius * u, y = 259 + radius * v;
      const r = (.84 + .14 * rng()) * radius;
      dot(c, x, y, r, navy);
      dot(c, x, y, .89 * r, mix(C.water, C.membrane, .18 + .33 * rng()));
      dot(c, x - .04 * r, y - .08 * r, .72 * r, wash(C.water, .65));
    }
  }
  faded(c, ease(t, p.neck), () => {
    c.setLineDash([10, 8]);
    line(c, area, C.paper, 8);
    line(c, area, hot, 4.2);
    line(c, neck, hot, 3);
  });
}

// A short band of depolarisation. For the first pair the speed is
// proportional to the square root of diameter in unmyelinated axons.
function strand(c: Pen, y: number, diameter: number, u: number) {
  const tube = cached("blue-core", () => plate(810, 120, q => {
    const path = new Path2D("M3 1H807V119H3Z");
    fill(q, path, mix(C.water, C.membrane, .16));
    q.save(); q.clip(path);
    for (let i = 0; i < 8; i++) {
      bloom(q, i * 119, 108, 123, 48, C.membrane, .38, 64 + i);
      bloom(q, i * 119, 26, 114, 23, C.card, .63, i + 291);
    }
    const rand = brushRandom(741);
    for (let i = 0; i < 220; i++) {
      const x = rand() * 990, v = rand() * 120;
      line(q, `M${x} ${v}q-58 -5 -137 1`, wash(i % 4 ? C.membrane : C.card, .18), 1.2);
    }
    grain(q, path, .56); q.restore();
    line(q, "M3 3H807M3 117H807", navy, 6);
    line(q, "M3 9H807M3 111H807", C.membrane, 4);
  }));
  c.drawImage(tube, left - 3, y - diameter / 2, 810, diameter);
  if (diameter < 12) line(c, `M78 ${y}H882`, navy, diameter);
  if (u < 0) return;
  const x = lerp(left, site(6), clamp(u));
  const d = Math.max(diameter, 25);
  const streak = `M78 ${y}H${x}`;
  c.save(); c.lineCap = "butt";
  line(c, streak, wash(C.proton, .54), Math.min(diameter, d * .37));
  c.restore();
  fill(c, ellipse(x, y, 12, .49 * d), hot);
  fill(c, ellipse(x, y, 5, .42 * d), C.energy);
  dot(c, x, y, 4, C.card);
}

function widths(c: Pen, t: number, p: Plan) {
  const people = t >= p.fast;
  const race = people ? (t - p.faster) / Math.max(1.62, p.cover - p.faster + .14) : (t - p.speed) / 1.16;
  const zoom = ease(t, p.cover, 1.08);
  const y = 357 - 96 * zoom;
  faded(c, 1 - zoom, () => {
    strand(c, 167, 126, people ? race / 4 : race);
    if (!people) return;
    const names = { size: 27, weight: 640, color: navy, align: "left", halo: false, alpha: 1 - ease(t, p.cover, .4) } as const;
    say(c, tr("乌贼", "Squid"), left, 61, names);
    say(c, tr("人", "Human"), left, 277, names);
    const size = ease(t, p.thin);
    line(c, "M57 104H49V230H57", wash(C.ink, size), 2);
    const speed = during(t, p.faster, p.cover, .4);
    const read = { size: 36, weight: 670, color: hot, align: "right", halo: false, alpha: speed } as const;
    say(c, tr("≈ 25 米/秒", "≈ 25 m/s"), 882, 61, read);
    say(c, tr("≈ 100 米/秒", "≈ 100 m/s"), 882, 277, read);
    say(c, tr("直径约为乌贼的 1/25", "≈ 1/25 as thick"), 480, 445, { size: 31, weight: 660, color: navy, alpha: size });
  });
  c.save();
  if (people) {
    const length = ease(t, p.fast, Math.max(.86, p.thin - p.fast));
    c.beginPath(); c.rect(14, 30, 932 * length, 460); c.clip();
  }
  strand(c, y, people ? lerp(126 / 25, 115, zoom) : 31.5, people ? -1 : race / 2);
  if (people) faded(c, ease(t, p.thin, .46) * (1 - zoom), () => {
    const x = lerp(left, site(6), clamp(race));
    const lens = ellipse(x, y, 58, 58);
    fill(c, lens, C.paper);
    c.save();
    c.clip(lens);
    strand(c, y, 30, -1);
    line(c, `M23 ${y}H78M882 ${y}H937`, mix(C.water, C.membrane, .25), 30);
    faded(c, ease(t, p.faster, .25), () => {
      line(c, `M${Math.max(left, x - 52)} ${y}H${x}`, C.proton, 18);
      dot(c, x, y, 15, hot);
      dot(c, x, y, 11, C.energy);
      dot(c, x, y, 5, C.paper);
    });
    c.restore();
    line(c, lens, navy, 3);
  });
  c.restore();
}

const gold = mix(C.oil, C.paper, .38), dark = mix(C.oil, C.ink, .55);
const bare = record(null, [{ site: 0, start: 0 }]), intact = record(0, [{ site: 0, start: 0 }]);

// A section of membrane wound in a spiral. The front face is left open
// in the close view, with the bare core projecting from the centre.
function roll(c: Pen, turns: number) {
  const radius = 17 + turns * 5;
  const face = ellipse(0, 0, .42 * radius, radius);
  c.save(); c.scale(1, radius / 42);
  c.drawImage(cached("sheath", () => plate(324, 264, q => {
    q.scale(3, 3); q.translate(2, 44);
    const path = new Path2D("M0-42C28-42 62-44 82-42C107-39 109 40 82 42Q40 43 0 42Z");
    fill(q, path, gold); q.save(); q.clip(path);
    bloom(q, 40, 29, 58, 18, C.oil, .83, 19);
    bloom(q, 39, -18, 65, 21, C.paper, .89, 42);
    bloom(q, 31, 44, 83, 16, dark, .42, 59);
    const rand = brushRandom(619);
    for (let i = 0; i < 38; i++) {
      const x = i * 2.26;
      line(q, `M${x} 44q${rand() * 8 + 8} -9 13 -${18 + rand() * 33}`, wash(dark, .36), .42);
    }
    line(q, "M14-27Q58-30 96-27", wash(C.card, .76), 2);
    for (const x of [61, 68, 75]) line(q, `M${x} -42c22 0 25 83 0 84`, wash(dark, .6), .75);
    grain(q, path, .55);
    q.restore(); line(q, path, dark, 1.12);
  })), -2, -44, 108, 88);
  c.restore();
  fill(c, face, mix(gold, C.paper, .25)); line(c, face, dark, 1.25);
  const spiral = new Path2D();
  for (let i = 0; i <= turns * 64; i++) {
    const a = i * Math.PI / 32, r = 17 + i * 5 / 64;
    spiral.lineTo(-.42 * r * Math.sin(a), -r * Math.cos(a));
  }
  line(c, spiral, C.oil, 3.8);
  line(c, spiral, dark, .81);
  // The free edge crosses the visible side once on each revolution.
  const a = turns * 2 * Math.PI, y = -radius * Math.cos(a);
  if (turns < 5 && Math.sin(a) > 0) {
    const edge = `M${-.42 * radius * Math.sin(a)} ${y}q41 -1 82 0`;
    line(c, edge, wash(dark, Math.sin(a) * .8), 1.4);
  }
}

function sleeve(c: Pen, j: number, turns: number, core: CanvasGradient) {
  if (turns <= 0) return;
  const x = site(j) + 26;
  c.save(); c.translate(x, 0);
  if (turns < .5) {
    c.beginPath(); c.rect(-24, -26, 132, 26 - 20 * Math.cos(2 * Math.PI * turns));
    c.clip();
  }
  roll(c, turns);
  c.restore();
  // Paint across the opening using the same voltage field as the rest
  // of the fibre. Keep the origin fixed even as the camera moves.
  const end = `M${x - 23} -15H${x}c8 0 8 30 0 30h-23`;
  c.fillStyle = core; c.fill(new Path2D(end));
  line(c, end, navy, 1.55);
  line(c, `M${x - 23} 12h22M${x - 23}-12h22`, C.membrane, 1.4);
}

// Keep the same core under the spiral as we pull back. The gates come
// into view as the upper lane appears, after the other wraps are in place.
function cable(c: Pen, count: number, trial: Trial, turns = 5, neighbours = 1, gates = 1) {
  const tick = Math.floor(count);
  const membrane = c.createLinearGradient(left, 0, site(6), 0);
  for (let i = 0; i <= LAST; i++) membrane.addColorStop(i / LAST, tint(trial.voltage[tick * WIDTH + i]));
  c.fillStyle = membrane;
  c.fillRect(-30, -15, 1020, 30);
  line(c, "M-30-15H990M-30 15H990", navy, 3.8);
  line(c, "M-30-12H990M-30 12H990", C.membrane, 1.6);
  if (trial === intact) {
    for (let j = 0; j < 6; j++) {
      if (j === 2) sleeve(c, j, turns, membrane);
      else faded(c, neighbours, () => sleeve(c, j, 5, membrane));
    }
  }
  if (!gates) return;
  c.save(); c.globalAlpha *= gates;
  for (let i = 0; i <= LAST; i += trial === intact ? SPAN : 3) {
    const x = site(i / SPAN), v = trial.voltage[tick * WIDTH + i];
    const active = clamp((v + 35) / 60);
    channel(c, x, -15, active, RIM);
    channel(c, x, 15, active, RIM);
    if (active > 0) dot(c, x, 0, active * 6, C.energy);
  }
  c.restore();
}

// Local current spreads under each sleeve. The colour at every point
// follows the cable recording. Only a node can regenerate the spike.
function spread(c: Pen, count: number) {
  const field = c.createLinearGradient(left, 0, site(6), 0);
  for (let i = 0; i <= LAST; i++) {
    const v = intact.voltage[Math.floor(count) * WIDTH + i];
    field.addColorStop(i / LAST, wash(C.proton, clamp((v + 61) / 73)));
  }
  c.fillStyle = field;
  c.fillRect(left, -9, 6 * pitch, 18);
  intact.sites.forEach(({ crossings }, j) => {
    const d = count - crossings[0], x = site(j);
    faded(c, during(d, -3, 24, 5), () => {
      const r = 11 + 14 * clamp(d / 22);
      line(c, ellipse(x, 0, r * .74, r * 1.45), hot, 3);
      dot(c, x, 0, 11, hot);
      dot(c, x, 0, 7, C.energy);
      dot(c, x, 0, 3, C.paper);
    });
  });
}

function race(c: Pen, t: number, p: Plan) {
  const begin = lerp(p.cover, p.turn, .65);
  const turns = .5 * ease(t, begin, .71) + 4.5 * clamp((t - begin - .71) / Math.max(1.3, p.gap - begin - .31));
  const pull = ease(t, p.gap + .14, Math.max(1.53, p.signal - p.gap - .54));
  const gates = ease(pull, .82, .18);
  const start = p.signal + .16, finish = lerp(p.wait, p.stop, .48);
  const tick = Math.max(0, (t - start) / (finish - start) * intact.sites[6].crossings[0]);
  const count = Math.min(bare.end, tick);
  const end = ease(t, p.stop - 1.74, 1.57);
  const style = { size: 26, weight: 650, color: navy, align: "left", halo: false } as const;
  faded(c, gates * (1 - end), () => {
    say(c, tr("裸露", "Bare"), 78, 57, style);
    say(c, tr("包裹", "Wrapped"), 78, 231, style);
    c.translate(0, 150);
    cable(c, count, bare);
  });

  const zoom = lerp(3.55, 1, pull) + 1.4 * end;
  const focus = lerp(site(2.5), site(3), pull);
  const y = lerp(261, 359, pull) - 96 * end;
  c.save();
  c.translate(480, y); c.scale(zoom, zoom); c.translate(-focus, 0);
  cable(c, count, intact, turns, ease(t, p.gap, .73), gates);
  faded(c, 1 - end, () => spread(c, count));
  c.restore();
  faded(c, during(t, p.gap + .26, p.signal + 1.48), () => {
    const x = 480 + (site(3) - focus) * zoom, top = y - zoom * 23;
    line(c, `M${x} ${top}v-72`, C.ink, 2);
    dot(c, x, top, 4, C.ink);
    say(c, tr("缺口", "Gap"), x, top - 96, { size: 27, weight: 650 });
  });
}

export function wrapped(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.drawImage(ground(), 0, 0, 960, 540);
  const many = during(t, p.yours, p.fast + .65, .65);
  const close = ease(t, p.cover + .41, .68);
  faded(c, (1 - many) * (1 - close), () => widths(c, t, p));
  faded(c, many, () => bundle(c, t, p));
  faded(c, close, () => race(c, t, p));
}
