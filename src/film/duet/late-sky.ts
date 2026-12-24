// One route through successively larger fields of view.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { earth } from "../replicators/doubling-art";

const { PI, cos, sin } = Math;
const tau = 2 * PI;
const midnight = mix(C.ink, C.membrane, .14), teal = mix(C.reporterA, C.ink, .48);
const frost = mix(C.reporterA, C.paper, .66), honey = mix(C.energy, C.paper, .47);
const ray = mix(C.energy, C.paper, .21), slate = mix(C.machine, C.membrane, .35);

const sky = () => cached("late stars", () => plate(1024, 600, p => {
  const rand = brushRandom(4451);
  p.drawImage(ground("night"), 0, 0, 1024, 600);
  fill(p, "M0 0H1024V600H0Z", wash(midnight, .32));
  for (let i = 0; i < 137; i++) {
    const x = rand() * 1170 - 50, y = 396 - x * .35 + (rand() - .5) * 154 + 61 * cos(x / 240);
    const w = 30 + rand() * 145;
    bloom(p, x, y, w, w * .55, [midnight, C.machine, teal, C.membrane, frost][i % 5], .02 + .071 * rand(), 57 + i);
  }
  for (let i = 0; i < 3250; i++) {
    const x = rand() * 1024, y = rand() * 600;
    dot(p, x, y, .25 + 1.4 * rand() ** 9, wash([honey, C.paper, frost][i % 3], .18 + .74 * rand()));
  }
  grain(p, new Path2D("M0 0H1024V600H0Z"), .17);
}));

// The feed looks into the dish. The tripod, rim and ribs are lit on the
// side facing the distant star.
export const antenna = () => cached("dish", () => plate(540, 540, p => {
  const base = "M99 540L215 308L267 344L357 540H325L233 386L139 540Z";
  fill(p, base, C.ink);
  line(p, base, C.ink, 6);
  line(p, "M279 377L359 526M293 390L302 436L184 358M158 450L323 365", slate, 4);
  for (let i = 0; i < 6; i++) {
    const x = 184 - 8 * i, y = 392 + 19 * i;
    line(p, `M${x} ${y}l${101 + 15 * i} 11m-3 -10l${-102 - 6 * i} 77`, C.ink, 5);
  }
  fill(p, "M206 298L238 267L290 317L267 375L208 362Z", midnight);
  line(p, "M236 282L288 317L268 368", frost, 3.1);
  p.translate(322, 282);
  p.rotate(1.09);
  const bowl = new Path2D("M-196 0Q-158 102 -9 105Q138 110 196 0Z");
  fill(p, bowl, slate);
  p.save();
  p.clip(bowl);
  bloom(p, 93, 52, 138, 89, midnight, .94, 171);
  bloom(p, -130, 28, 94, 87, frost, .87, 175);
  for (let i = -7; i <= 7; i++) {
    const x = 28 * i;
    line(p, `M0 115Q${x * .71} 73 ${x} 0`, wash(midnight, .8), 2.2);
    line(p, `M1 115Q${x * .71 + 2} 73 ${x + 2} 0`, wash(C.water, .47), 1.2);
  }
  const rust = mix(C.proton, C.ink, .41);
  for (const [x, y] of [[-148, 21], [47, 81], [123, 34], [-71, 66]]) {
    bloom(p, x, y, 22, 19, rust, .75, x + 190);
    line(p, `M${x} ${y}l-7 15m4-17l-8 13`, rust, 2.5);
  }
  grain(p, bowl, .86);
  p.restore();
  line(p, bowl, C.ink, 3.2);
  const rim = oval(0, 0, 196, 41);
  fill(p, rim, mix(slate, frost, .46));
  p.save();
  p.clip(rim);
  bloom(p, -30, -37, 154, 64, midnight, .77, 6);
  bloom(p, 100, 22, 109, 35, honey, .57, 71);
  for (let i = 0; i < 14; i++) {
    line(p, `M0 19L${201 * cos(i * PI / 7)} ${45 * sin(i * PI / 7)}`, wash(midnight, .56), 1.4);
  }
  grain(p, rim, .77);
  p.restore();
  line(p, rim, C.paper, 3);
  const arms = "M-159 -24L0 -109L160 -23M-121 31L0 -106L122 31";
  line(p, arms, midnight, 6); line(p, arms, honey, 2.3);
  fill(p, "M-10 -122H10L8 -92H-8Z", C.ink);
  line(p, "M-10 -93V-120H10M-14 -95H14", C.paper, 3);
}));


export function waiting(c: Pen, age: number) {
  const drift = Math.min(7, age);
  c.drawImage(sky(), -30 - drift * 2.1, -32 + drift, 1024, 600);
  const y = 73 + drift, x = 322 + (282 - y) * Math.tan(1.09);
  const r = 5 + sin(age * 2) * 1.4;
  line(c, `M${x - 16} ${y}h32M${x} ${y - 16}v32`, wash(honey, .57), 1.3);
  dot(c, x, y, r, honey); dot(c, x, y, r * .61, C.card);
  c.drawImage(cached("hills", () => plate(960, 540, p => {
    const rand = brushRandom(76);
    for (let j = 0; j < 4; j++) {
      const hill = new Path2D("M-12 560");
      for (let i = 0; i < 131; i++) {
        const x = i * 8;
        hill.lineTo(x, 361 + j * 42 - 39 * cos(x / 173 - j * 1.95) + 13 * sin(x / 51 + j) + rand() * 8);
      }
      hill.lineTo(1040, 560);
      fill(p, hill, mix(teal, midnight, j / 3));
      p.save(); p.clip(hill);
      for (let i = 0; i < 12; i++) bloom(p, 960 * rand(), 363 + j * 42, 186, 71, i % 2 ? C.ink : C.machine, .2, 76 + i);
      grain(p, hill, .58);
      p.restore();
    }
  })), 0, 0, 960, 540);
  c.drawImage(antenna(), 0, 0, 540, 540);
}

function stellar(red: boolean) {
  return cached(red ? "red dwarf" : "solar", () => plate(440, 440, p => {
    const rand = brushRandom(232);
    const base = red ? C.proton : C.energy, core = red ? mix(C.proton, C.paper, .55) : honey;
    const limb = oval(220, 220, 146);
    p.translate(220, 220);
    for (let i = 0; i < 180; i++) {
      p.rotate(tau / 180);
      bloom(p, 145, 0, 13 + 42 * rand() ** 2, 12 + 10 * rand(), base, .09, 85 + i);
      if (i % 7 === 0) line(p, `M138 3q${36 + 16 * rand()} 13 0 24`, wash(core, .48), 2 + 4 * rand());
    }
    p.translate(-220, -220);
    fill(p, limb, base);
    p.clip(limb);
    bloom(p, 201, 212, 144, 146, core, .87, 45);
    for (let i = 0; i < 330; i++) {
      const w = 4 + rand() ** 4 * 32;
      bloom(p, 74 + rand() * 292, 74 + rand() * 292, w, .78 * w,
        [C.proton, C.paper, core, base][i % 4], .1 + .39 * rand(), 99 + i);
    }
    grain(p, limb, .7);
    line(p, limb, core, 4);
  }));
}

// Young blue stars on the outside of each arm. Darker dust lanes toward
// the centre and a short golden bar through the bulge.
const disc = () => cached("galactic disc", () => plate(860, 860, p => {
  p.translate(430, 430);
  const random = brushRandom(319);
  for (let layer = 0; layer < 4; layer++) {
    const count = [350, 475, 261, 21800][layer];
    for (let i = 0; i < count; i++) {
      const r = .06 + .94 * random(), d = r * 396;
      const arm = i % 4 * PI / 2 + 4.4 * Math.log(.21 + r);
      const a = arm + (random() + random() - 1) * [1.4, .51, .15, .77][layer] + (layer === 2 ? -.33 : 0);
      const x = d * cos(a), y = d * sin(a), k = clamp((1 - r) * 4.8);
      const ink = r < .25 ? honey : i % 8 ? frost : mix(C.proton, C.paper, .35);
      if (layer === 3) {
        dot(p, x, y, .43 + 2.21 * random() ** 6, wash(ink, (.25 + .7 * random()) * k));
        continue;
      }
      const w = [81, 42, 29][layer] * (.35 + .65 * random());
      p.save();
      p.translate(x, y); p.rotate(a + 1.32);
      bloom(p, 0, 0, w, .45 * w, layer === 0 ? C.membrane : layer === 1 ? ink : midnight, .31 * k, 57 + i);
      p.restore();
    }
  }
  for (let i = 0; i < 16; i++) {
    const r = 137 * .84 ** i;
    bloom(p, 0, 0, r, (.4 + i * .044) * r, i < 4 ? honey : C.card, .37, i + 11);
  }
  grain(p, oval(0, 0, 387), .29);
}));

/** Diameter across the stellar disc is 792, before projection. */
export function milkyWay(c: Pen, age: number, zoom = 1) {
  c.save();
  c.translate(480, 230);
  c.rotate(-.24); c.scale(zoom, .46 * zoom);
  c.rotate(.23 + age * .032);
  c.drawImage(disc(), -430, -430, 860, 860);
  c.restore();
}

export function flash(c: Pen, x: number, y: number, radius: number) {
  dot(c, x, y, radius + 2.2, C.ink);
  dot(c, x, y, radius, ray);
  dot(c, x, y, radius * .48, C.card);
}

function beam(c: Pen, from: number, to: number, k: number) {
  const x = lerp(from, to, k);
  line(c, `M${from} 0H${x}`, wash(midnight, .89), 8);
  line(c, `M${from} 0H${x}`, ray, 3.7);
  flash(c, x, 0, 8.8);
}

/** Keep the left edge fixed as the arc tightens from a line to a semicircle. */
export function horizon(bend: number) {
  const angle = Math.max(.01, bend) * PI / 2;
  const radius = 180 / sin(angle);
  return { x: 300 + radius, radius, angle };
}

export function space(c: Pen, t: number, m: Moments, opening: number) {
  const at = (zh: string, en: string) => m("late", zh, en);
  const lap = at("光绕地球一圈", "Once around the Earth"), eighth = at("八分之一秒", "an eighth");
  const sun = at("从太阳过来", "From the sun"), minutes = at("八分多钟", "a little over eight");
  const star = at("从最近的另一颗恒星", "From the next nearest"), years = at("四年多", "more than four");
  const galaxy = at("穿过整个银河", "Across the whole"), across = at("十万年", "a hundred thousand");
  const solar = ease(t, sun, .83), far = ease(t, star, 1.05);
  const wide = ease(t, galaxy, .88), recede = ease(t, galaxy, 1.02);
  const age = t - lap;
  c.drawImage(sky(), -17 - 1.35 * age, -36 + .7 * age, 1024, 600);
  // Let the star and the Earth retreat into a single patch of one arm.
  faded(c, wide, () => milkyWay(c, t - galaxy, lerp(1.06, .95, recede)));
  faded(c, 1 - recede, () => {
    c.translate(256, 287);
    c.scale(1 - recede, 1 - recede);
    c.translate(-256, -287);
    const rim = horizon(opening);
    const earthX = rim.x - 274 * solar - 89 * far;
    const earthR = rim.radius - 8 - 114 * solar - 34 * far;
    const x = 751 - 561 * far, size = 184 - 144 * far;
    const sunY = 221 + 74 * far;
    // Keep the antipode in the Pacific. When it crosses a coastline the
    // globe's projected path can turn inside out.
    const longitude = lerp(81, 102, clamp((age + 2) / (galaxy - lap + 2)));
    faded(c, ease(opening, .22, .46), () => earth(c, earthX, 221, earthR, longitude, 17));
    faded(c, 1 - solar, () => {
      const turn = clamp((t - lap) / Math.max(.92, eighth - lap + .17));
      const a = -PI / 2 + turn * tau;
      const path = new Path2D();
      path.arc(earthX, 221, earthR + 8, -PI / 2, a);
      line(c, path, ray, 4);
      if (t >= lap) flash(c, earthX + (earthR + 8) * cos(a), 221 + (earthR + 8) * sin(a), 9);
    });
    faded(c, solar, () => {
      c.drawImage(stellar(false), x - size, sunY - size, size * 2, size * 2);
      faded(c, 1 - ease(far, 0, .28), () => {
        c.translate(0, 221);
        beam(c, x - size * .66, earthX + earthR, clamp((t - sun - .74) / Math.max(.95, minutes - sun - .51)));
      });
    });
    faded(c, far, () => {
      const size = 119 - 36 * far;
      c.drawImage(stellar(true), 836 - size, 221 - size, size * 2, size * 2);
      c.translate(0, 221);
      beam(c, 836 - .66 * size, earthX + earthR, clamp((t - star - .88) / Math.max(1.32, years - star - .59)));
    });
  });
  faded(c, ease(t, galaxy + .85, .47), () => {
    c.translate(480, 230); c.rotate(-.24);
    const span = 396 * lerp(1.06, .95, recede);
    const run = Math.max(1.68, across - galaxy + .14);
    beam(c, span, -span, clamp((t - galaxy - .92) / run));
  });
  // One caption at a time, clearing as its source leaves the picture.
  const caption = (at: number, to: number, route: string, time: string) => {
    const alpha = ease(t, at, .18) * (1 - ease(t, to, .36));
    if (!alpha) return;
    const name = { size: 27, weight: 570, color: C.water, halo: false };
    const number = { size: 54, weight: 710, color: honey, halo: false };
    const a = say(c, route, 0, 0, { ...name, alpha: 0 });
    const b = say(c, time, 0, 0, { ...number, alpha: 0 });
    say(c, route, 468 - b / 2, 446, { ...name, alpha });
    say(c, time, 492 + a / 2, 444, { ...number, alpha });
  };
  caption(eighth, sun, tr("绕地球一圈", "Around Earth"), tr("1/8 秒", "1/8 second"));
  caption(minutes, star, tr("从太阳到地球", "Sun to Earth"), tr("8 分多钟", "Over 8 minutes"));
  caption(years, galaxy, tr("从最近的另一颗恒星", "From the next nearest star"), tr("4 年多", "Over 4 years"));
  caption(across, m("distance") - .26, tr("穿过银河", "Across the galaxy"), tr("10 万年", "100,000 years"));
}
