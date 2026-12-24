// Twenty drops make up the single measure in the bowl.
import { lang, tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { bacterium, bacteriophage } from "../cells";
import { oval } from "../cells-art";
import { spoon } from "../dimensions/sugar-art";
import type { Moments } from "../film";
import { C, cached, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { lightyears } from "./virus-space";

const { PI, sin, cos } = Math;
const dusk = mix(C.ink, C.membrane, .31), apricot = mix(C.energy, C.selfish, .37);
const light = mix(C.energy, C.paper, .74), water = mix(C.reporterA, C.ink, .45);

const evening = () => cached("evening", () => plate(960, 540, c => {
  const all = new Path2D("M0 0H960V540H0Z"), rng = brushRandom(516);
  fill(c, all, mix(C.machine, C.paper, .44));
  bloom(c, 204, 254, 895, 172, mix(apricot, C.paper, .27), .96, 31);
  bloom(c, 120, 285, 377, 113, light, .83, 14);
  for (let i = 0; i < 48; i++) {
    const y = rng() * 267, x = rng() * 1050;
    bloom(c, x, y, 14 + rng() * 205, 2 + rng() * 13, i % 3 ? C.paper : C.machine, rng() * .53, i + 11);
  }
  dot(c, 135, 255, 43, C.paper);
  fill(c, "M0 259L34 273L55 275L102 294L192 305H0Z M629 303L733 273L789 267L812 252L836 254L903 223L948 213L960 214V305Z", mix(C.machine, apricot, .24));
  fill(c, "M0 276Q59 283 88 300L109 307H0Z M746 305L820 285L858 282L910 266L922 270L960 261V311Z", dusk);
  fill(c, "M0 304H960V540H0Z", water);
  bloom(c, 247, 345, 940, 53, mix(apricot, C.paper, .4), .44, 21);
  bloom(c, 654, 506, 826, 101, dusk, .74, 39);
  for (let i = 0; i < 1580; i++) {
    const depth = rng() ** 1.4, y = 304 + depth * 244;
    const x = rng() * 1040 - 58, w = (5 + 83 * depth) * (.4 + rng());
    const ink = i % 3 ? (i % 2 ? dusk : C.paper) : C.reporterA;
    line(c, `M${x} ${y}q${w * .33} ${-4 * depth} ${w} 0`, wash(ink, .07 + rng() * .31), .8 + depth * 3);
  }
  bloom(c, 516, 469, 338, 66, dusk, .64, 18);
  grain(c, all, .34);
}));

function sea(c: Pen, t: number) {
  c.drawImage(evening(), 0, 0, 960, 540);
  const rng = brushRandom(662);
  for (let i = 0; i < 144; i++) {
    const z = rng(), y = 306 + z * 245 + z * sin(i + t) * 3;
    const x = 135 + (rng() - .5) * (113 + 172 * z) + 7 * cos(t * 1.4 + i);
    const w = 12 + rng() * (17 + z * 13);
    line(c, `M${x - w / 2} ${y}q${w * .6} ${-1 - z * sin(t + i)} ${w} 0`, wash(light, .39 + .32 * sin(i + t * 2)), 1.8 + 2 * z);
  }
}

const shape = new Path2D("M0-144C-13-99-99-40-99 6C-99 66-55 99 0 99C59 99 99 57 99 8C99-41 18-104 0-144Z");
const drop = () => cached("water drop", () => plate(346, 420, c => {
  c.translate(173, 246);
  c.scale(1.65, 1.65);
  fill(c, shape, mix(C.water, C.reporterA, .38));
  c.save();
  c.clip(shape);
  bloom(c, 14, -65, 136, 87, C.membrane, .57, 32);
  bloom(c, -2, 17, 85, 90, C.card, .84, 67);
  bloom(c, 72, 26, 48, 86, C.reporterA, .46, 85);
  bloom(c, -17, 96, 131, 22, C.membrane, .77, 19);
  fill(c, "M-85 2Q-80-41-33-79Q-55-50-60-16Q-62 3-85 2Z", wash(C.card, .77));
  line(c, "M79-21Q116 35 45 78M-74 44Q-68 66-33 78", C.water, 3);
  grain(c, shape, .18);
  c.restore();
  line(c, shape, dusk, 2);
}));

function dropAt(c: Pen, x: number, y: number, r: number) {
  c.drawImage(drop(), x - 173 * r / 165, y - 246 * r / 165, 346 * r / 165, 420 * r / 165);
}

const waterInSpoon = () => cached("spoonful", () => plate(352, 104, c => {
  c.translate(194, 56);
  c.scale(2, 2);
  const bowl = new Path2D("M-92-3C-77-31 49-29 71 0C50 20-62 24-92-3Z");
  fill(c, bowl, mix(C.water, C.reporterA, .55));
  c.save();
  c.clip(bowl);
  bloom(c, 39, -11, 57, 19, water, .54, 36);
  bloom(c, -46, -9, 32, 16, light, .42, 19);
  bloom(c, -11, 11, 61, 8, C.water, .48, 41);
  grain(c, bowl, .41);
  c.restore();
  line(c, bowl, water, 1.2);
  line(c, "M-74-4Q-42-21 27-12M-68 4Q-45 14 7 10", C.water, 1.6);
}));

function scoop(c: Pen, t: number, dip: number, lift: number, centre: number, level: number) {
  const x = lerp(lerp(574, 487, dip), centre, lift);
  const y = lerp(218 + 162 * dip, level, lift);
  c.save();
  const tilt = -.17 + .12 * dip + .095 * lift;
  spoon(c, x, y, 2.24, 0, tilt);
  c.save();
  c.translate(x, y);
  c.scale(2.24, 2.24);
  c.rotate(tilt);
  c.drawImage(waterInSpoon(), -97, -28, 176, 52);
  c.restore();
  if (y > 311 && lift < 1) {
    c.save();
    c.clip(new Path2D("M0 373Q264 350 491 375T960 364V540H0Z"));
    c.drawImage(evening(), 0, 0, 960, 540);
    c.restore();
  }
  const ripple = dip * (1 - lift);
  for (let i = 0; i < 4; i++) {
    const r = 169 + i * 35 + lift * 68;
    line(c, oval(479, 366, r, r * .118 + 3 * sin(t * 3 + i)), wash(C.paper, ripple * .65), 2);
  }
  c.restore();
}

function plankton(c: Pen, t: number, attack: number) {
  c.save();
  c.clip(shape);
  const rng = brushRandom(811);
  const ink = wash(dusk, .85 - .59 * attack);
  for (let i = 0; i < 2050; i++) {
    const x = 202 * rng() - 101, y = 244 * rng() - 144;
    const a = i + t * 1.3, r = .34 + 1.17 * rng() ** 3;
    dot(c, x + 1.26 * cos(a), y + 1.6 * sin(a), r, ink);
  }
  faded(c, attack, () => {
    c.translate(-3, 5 + 1.6 * sin(t));
    c.rotate(-.56);
    bacterium(c, 0, 0, 113, { t, width: 49 });
    // Three around each rounded end and two on either straight side.
    for (const side of [-1, 1]) {
      for (const [x, a] of [[32, -.86], [32, 0], [32, .86], [15, PI / 2], [-12, PI / 2]]) {
        const r = 36.5 + 10 * (1 - attack) + 1.5 * (1 + sin(1.7 * t + x + a + side));
        bacteriophage(c, side * (x + r * cos(a)), side * r * sin(a), 26, { t, angle: a + side * PI / 2 });
      }
    }
  });
  c.restore();
}

export function seawater(c: Pen, t: number, m: Moments) {
  const start = m("seawater"), ml = m("seawater", "一毫升", "One milliliter");
  const count = m("seawater", "二十来滴", "twenty drops"), ask = m("seawater", "里面有多少个病毒", "How many viruses");
  const answer = m("lightyears"), target = m("lightyears", "是冲着细菌去的", "are after bacteria");
  // Keep the phages at the wall for a beat even in the shorter English clause.
  const world = Math.max(m("lightyears", "要是把全世界", "If you lined up"), target + 2.57);
  const turn = lerp(start, ml, .59);
  const dip = ease(t, start + .12, (ml - start) * .61), lift = ease(t, turn, ml - turn + .38);
  const drops = ease(t, count, .58);
  // Four rows of five, the lowest row falling first into the same bowl.
  const collect = ease(t, Math.max(count + 1.18, ask), 1.62);
  const reveal = ease(t, answer + .27, .69), meet = ease(t, target, .67), space = ease(t, world, .7);
  if (space < 1) {
    sea(c, t);
    faded(c, .83 * lift, () => c.drawImage(ground("night"), 0, 0, 960, 540));
    // Cancel the stage's return pan so the bowl rises in a single arc.
    const x = 480 - 212 * ease(t, answer - .1, .6) + 35 * reveal, y = 323 - 97 * reveal;
    faded(c, 1 - meet, () => {
      scoop(c, t, dip, lift, x, y);
      for (let i = 0; i < 20; i++) {
        const u = i % 5 - 2, v = Math.floor(i / 5);
        const k = ease(collect, (3 - v) * .14, .56);
        faded(c, drops * (1 - ease(k, .78, .22)), () =>
          dropAt(c, x + u * lerp(71, 47, k), lerp(65 + v * 52, y - 12, k), 19 - 6 * k));
      }
      const style = { size: 33, color: C.paper, weight: 670, halo: false };
      const left = x - (lang() === "en" ? 97 : 70) * drops;
      say(c, tr("1 毫升", "1 mL"), left, 433, { ...style, alpha: ease(t, ml) });
      say(c, tr("≈ 20 滴", "≈ 20 drops"), left + 60, 433,
        { ...style, align: "left", alpha: ease(drops, .54, .46) });
    });
    say(c, tr("约 1000 万个病毒", "≈ 10 million viruses"), 672, 343,
      { size: 40, weight: 710, color: light, halo: false, alpha: reveal * (1 - meet) });
    faded(c, meet, () => {
      c.translate(x, 273); c.scale(1.64, 1.64);
      dropAt(c, 0, 0, 100);
      plankton(c, t, meet);
    });
    faded(c, meet, () => {
      bacteriophage(c, 698, 216, 224, { t, angle: .18 });
      say(c, tr("专门感染细菌的病毒", "A virus that attacks bacteria"), 698, 377,
        { size: 26, weight: 650, color: C.paper, halo: false });
    });
  }
  faded(c, space, () => lightyears(c, t, m, world));
}
