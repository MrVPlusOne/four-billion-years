// Pull back along the same line, from the sea to the Local Group.
// Galaxies mark positions like towns on a map. Distances along the line are linear.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { bacteriophage } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { earth } from "../replicators/doubling-art";

const { cos, sin, PI } = Math;
const ice = mix(C.reporterA, C.water, .62), warm = mix(C.energy, C.paper, .6);
const gold = mix(C.energy, C.paper, .41), night = mix(C.ink, C.membrane, .16);
const sky = () => cached("deep sky", () => plate(1040, 600, c => {
  c.drawImage(ground("night"), 0, 0, 1040, 600);
  const rng = brushRandom(882), dust = [ice, C.machine, C.reporterA, night, C.membrane, C.ink];
  fill(c, "M0 0H1040V600H0Z", wash(night, .56));
  for (let i = 0; i < 164; i++) {
    const x = rng() * 1140 - 60, y = 440 - x / 4 + sin(x / 230 - 3) * 165 + (rng() - .5) * 172;
    const w = 20 + rng() ** 2 * 164;
    bloom(c, x, y, w, w * (.3 + rng() * .5), dust[i % 6], .04 + rng() * .12, 179 + i);
  }
  for (let i = 0; i < 3160; i++) {
    const x = rng() * 1040, y = rng() * 600;
    const r = .26 + 1.32 * rng() ** 7;
    dot(c, x, y, r, wash([C.paper, ice, warm][i % 3], .18 + rng() * .64));
  }
  grain(c, new Path2D("M0 0H1040V600H0Z"), .31);
}));

// A dust lane along the inner edge of each arm, and blue knots of
// young stars on the other side. Andromeda is seen nearly edge-on.
function galaxy(nearby: boolean) {
  return cached(nearby ? "Andromeda" : "Milky Way", () => plate(720, 500, c => {
    c.translate(360, 250);
    const rng = brushRandom(nearby ? 141 : 454);
    c.scale(1, nearby ? .34 : .63);
    const arms = nearby ? 2 : 4;
    for (let i = 0; i < 16400; i++) {
      const d = rng(), r = 301 * d;
      const phase = (i % arms) * 2 * PI / arms + 4.3 * Math.log(.21 + d) * (nearby ? -1 : 1);
      const a = phase + (rng() + rng() - 1) * (1.1 - d * .57);
      const x = cos(a) * r, y = sin(a) * r, ink = d < .29 ? warm : i % 5 ? ice : C.paper;
      const strength = clamp((1 - d) * 2);
      if (i < 288) {
        const w = 19 + rng() * 57;
        bloom(c, x, y, w, w * .78, a < phase ? C.machine : ink, .19 * strength, i + 41);
      } else dot(c, x, y, .5 + rng() ** 5 * 3, wash(ink, (.22 + rng() * .66) * strength));
    }
    bloom(c, -1, 1, 109, 91, warm, .5, 56);
    bloom(c, 0, 0, 66, 48, warm, .8, 87);
    bloom(c, 1, -2, 33, 30, C.card, .83, 89);
    grain(c, oval(0, 0, 287), .27);
  }));
}

function disk(c: Pen, x: number, y: number, d: number, angle: number, nearby: boolean) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.drawImage(galaxy(nearby), -d / 2, -d * 250 / 720, d, d * 500 / 720);
  c.restore();
}

const moon = () => cached("moon", () => plate(100, 100, c => {
  const body = oval(50, 50, 48), rng = brushRandom(702);
  c.clip(body);
  fill(c, body, C.paper);
  for (let i = 0; i < 35; i++) {
    const r = rng() ** 3 * 15 + 4;
    bloom(c, 100 * rng(), 100 * rng(), r, r, C.machine, .33, i + 45);
  }
  fill(c, "M43 0C99 21 97 84 30 100H100V0Z", wash(night, .75));
  grain(c, body, .82);
}));

const x0 = 84, y0 = 348, dx = 792, dy = -191;
const yAt = (x: number) => y0 + (x - x0) * dy / dx;

function planets(c: Pen, age: number, arrange: number, row: number, away: number) {
  const r = lerp(224, 152, arrange) * (1 - away) + 2;
  const x = lerp(433, x0 + r * .39, arrange), y = lerp(262, yAt(x), arrange);
  earth(c, x, y, r, 147 + 3 * age, 16);
  const moonX = lerp(741, x0, away);
  faded(c, ease(arrange, .28, .69), () =>
    c.drawImage(moon(), moonX - r * .27, yAt(moonX) - r * .93, r * .54, r * .54));
  // Add a link in place. Do not sweep a whole row of repeated heads
  // across the screen as the scale changes.
  const angle = Math.atan2(dy, dx);
  for (let i = 0; i < 11; i++) {
    // From the crown (-.49) to the tip of the tail tube (+.33).
    const size = 78, u = x0 + 212 + size * (.49 + .82 * i) * cos(angle);
    const k = ease(row, i * .063, .37);
    bacteriophage(c, u, yAt(u), size, { t: age, angle: angle - PI / 2, alpha: k * (1 - ease(away, 0, .16)) });
  }
}

export function lightyears(c: Pen, t: number, m: Moments, world: number) {
  const l = (zh: string, en: string) => m("lightyears", zh, en);
  const row = l("一个接一个", "all the viruses");
  const ends = l("排成一条线", "end to end"), length = l("一千万光年", "ten million light-years");
  const neighbour = l("仙女座星系", "Andromeda galaxy"), quarter = l("两百五十万光年", "two and a half million");
  const age = t - world, start = Math.max(world + 1.7, row);
  const begin = Math.min(length - .94, Math.max(ends + .6, start + 2.05));
  const align = ease(t, world + .19, start - world - .21);
  const build = clamp((t - start) / .68), away = ease(t, begin, 1.03);
  const far = ease(t, begin + .76, length - begin + .56);
  const mark = Math.max(ease(t, neighbour, .4), ease(far, .89, .11)), compare = ease(t, quarter);
  c.drawImage(sky(), -11 - age * 1.1, -21, 1040, 600);
  faded(c, ease(away, .23, .77), () => {
    disk(c, lerp(359, x0, far), lerp(229, y0, far), lerp(898, 164, far), -.36 + age * .015, false);
    const andromeda = lerp(1050, x0 + dx / 4, far);
    faded(c, ease(far, .25, .69), () => disk(c, andromeda, yAt(andromeda), 252, -.63, true));
  });
  if (away < 1) faded(c, 1 - ease(away, .55, .45), () => planets(c, age, align, build, away));
  faded(c, ease(t, begin - .18, .48), () => {
    const end = lerp(1040, x0 + dx, ease(far, .57, .43));
    const origin = lerp(x0 + 212, x0, away);
    const stroke = `M${origin} ${yAt(origin)}L${end} ${yAt(end)}`;
    line(c, stroke, wash(C.ink, .77), 9);
    line(c, stroke, gold, 4.2);
    for (const i of [0, 1, 2, 3, 4]) {
      const x = x0 + dx * i / 4, y = yAt(x);
      const alpha = i === 0 || i === 4 ? ease(far, .79, .21) : i === 1 ? mark : compare;
      faded(c, alpha, () => {
        if (i === 2 || i === 3) line(c, `M${x - 2.5} ${y - 10}l5 20`, gold, 3);
        else {
          dot(c, x, y, 10, night);
          dot(c, x, y, 7.5, gold);
        }
      });
    }
  });
  const style = { halo: false, color: warm, weight: 700 };
  say(c, tr("1000 万光年", "10 million light-years"), 893, 98,
    { ...style, size: 44, align: "right", alpha: ease(t, length) });
  say(c, tr("银河系", "Milky Way"), 115, 263, { ...style, size: 22, color: C.paper, alpha: ease(far, .79, .21) });
  say(c, tr("仙女座星系", "Andromeda"), 339, 379, { ...style, size: 24, color: C.paper, alpha: mark });
  say(c, tr("250 万光年", "2.5 million light-years"), 339, 426, { ...style, size: 32, alpha: compare });
}
