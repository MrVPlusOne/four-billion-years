// A patch on the rim of an early amphibian embryo, enlarged. The three
// arrivals are shown in the order the narrator tries them.
import { tr } from "../../i18n";
import { brushRandom, fill, line, type Pen } from "../../sims/illustration";
import { egg } from "../../sims/organizer";
import { animalCell } from "../cells";
import { fission, lobes, oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, ease, faded, ground, lerp, mix, wash } from "../kit";
import { water } from "../membrane";
import { machine } from "../molecules";
import { suspended } from "./luck-art";
import { ball, name, tissue } from "./mountain-art";
import { pond } from "./nucleus-pond";
import { crests, perched } from "./timing-land";

function signal(c: Pen, t: number, x: number, y: number, start: number, touch: number, take = false) {
  if (t <= start || t >= touch + 1.06) return;
  const arrival = clamp((t - start) / (touch - start)), leave = clamp((t - touch) / 1.06);
  const u = arrival - 1 + (take ? 0 : leave);
  const alpha = take ? 1 - ease(t, touch + .5, .36) : 1;
  faded(c, alpha, () => {
    const meet = take ? ease(t, touch, .6) : 0;
    c.translate(x + 168 * u, y - (y + 45) * u ** 2 + 5 * Math.sin(u * 12) + meet * 18);
    c.scale(1 - .45 * meet, 1 - .45 * meet);
    c.rotate(.76 * u);
    machine(c, 0, 0, 65, { shape: "round", t, ink: mix(C.proton, C.energy, .32) });
  });
}

// The colour reaches both descendants, following the membrane as it pinches in.
function descendants(c: Pen, t: number, divide: number, commit: number, dye: number) {
  animalCell(c, 0, 0, 192, { t, divide, alpha: 1 - commit });
  faded(c, dye * (1 - commit), () => {
    const { k, neck, gap } = fission(divide);
    const body = lobes(50 + 24 * k, 45 - 11 * k, neck, gap, (1 - k) * (3.2 + 1.1 * Math.sin(t)), true);
    c.scale(1.92, 1.92);
    fill(c, body, wash(C.proton, .31));
    line(c, body, mix(C.energy, C.proton, .53), 3);
  });
  for (const side of [-1, 1]) faded(c, commit, () => {
    c.translate(93 * side, 0); c.rotate(-.48);
    tissue(c, "muscle", 0, 0, 186);
  });
}

function embryo(c: Pen, t: number, m: Moments) {
  const a = (zh: string, en: string) => m("window", zh, en);
  const begin = m("window"), same = a("同一个信号", "The same signal");
  const early = a("来早了", "too early"), ignore = a("细胞不理", "the cell ignores it");
  const late = a("来晚了", "It can come too late"), chosen = a("它已经选好了", "the choice has been made");
  const open = a("只有刚好", "But at just the right moment"), push = a("轻轻一推", "one gentle push");
  const life = a("就换了一辈子", "changes a whole life");
  const close = ease(t, begin + .67, same - begin);
  const radius = lerp(191, 1340, close), top = lerp(71, 197, close);
  pond(c, t);
  const jelly = oval(480, top + radius, radius * 1.06);
  fill(c, jelly, wash(C.water, .54));
  line(c, jelly, wash(C.inkSoft, .54), 2);
  c.drawImage(cached("embryo", () => egg(false)), 480 - radius, top, radius * 2, radius * 2);
  // Keep the contact surface in focus as the cells behind it go soft.
  faded(c, ease(close, .25, .55), () => {
    const surface = oval(480, top + radius, radius * .9875);
    line(c, surface, C.inkSoft, .023 * radius);
    line(c, surface, mix(C.machine, C.water, .6), .017 * radius);
    line(c, surface, mix(C.membrane, C.ink, .32), .008 * radius);
  });
  // The paler, yolk-rich hemisphere of the same frog egg as at the start.
  if (close < .6) {
    c.save(); c.clip(oval(480, top + radius, radius * .983));
    c.beginPath();
    c.ellipse(480, top + radius * 1.15, 1.36 * radius, .35 * radius, -.19, Math.PI, 0, true);
    c.lineTo(480 + radius * 1.36, top + radius * 3);
    c.lineTo(480 - radius * 1.36, top + radius * 3);
    c.clip();
    c.drawImage(cached("yolk", () => egg(true)), 480 - radius, top, radius * 2, radius * 2);
    c.restore();
  }
  const divide = ease(t, push + .12, Math.max(life - push, .57));
  const commit = ease(t, life + .14, .62);
  for (const i of [-1, 1, 0]) {
    const x = 480 + 277 * i, y = 296 + Math.abs(i) * 35;
    const ready = i < 0 ? early : i > 0 ? late : open;
    const before = i > 0 ? ease(t, late, .69) : 0;
    const focused = i < 0 ? 1 - .32 * ease(t, late) : 1;
    faded(c, ease(close, .63, .37) * focused, () => {
      c.translate(x, y);
      if (!i) return descendants(c, t, divide, commit, ease(t, push, .45));
      animalCell(c, 0, 0, 178, { t: t + i, alpha: 1 - before });
      faded(c, before, () => tissue(c, "skin", 0, 0, 235));
    });
    name(c, i < 0 ? tr("早", "early") : i > 0 ? tr("晚", "too late") : tr("正好", "just right"),
      x, 446, ease(t, ready), 28);
  }
  signal(c, t, 203, 230, same, ignore);
  signal(c, t, 757, 294, late, chosen + .47);
  signal(c, t, 480, 180, open, push, true);
}

// Hold each just astride the watershed. By the time the picture dissolves
// the two centres line up with the daughters in the next microscope field.
function poised(c: Pen, t: number, m: Moments) {
  const left = m("window", "偏左", "to the left"), right = m("window", "偏右", "to the right");
  const first = m("window", "最开头", "That first little lean");
  const stop = right + .76;
  const time = Math.min(stop, t), night = ease(t, first, 2);
  c.drawImage(ground("night"), 0, 0, 960, 540);
  suspended(c, time);
  const centres = [-1, 1].map(s => {
    const drift = ease(t, s < 0 ? left : right, .76);
    const wiggle = (2.3 * Math.sin(time * 9 + 2 * s) + 2 * Math.sin(time * 14 + s)) * (1 - drift);
    const dx = 40 * s * drift + wiggle;
    const x = 480 + s * 214 + dx;
    return { x, y: perched(x, 100), dx };
  });
  // The water keeps moving around them. Only particles close to a cell
  // deflect off its surface; the rest cross the field undisturbed.
  const rand = brushRandom(3772);
  for (let j = 0; j < 64; j++) {
    const r = 4 + 6 * rand(), a = time * 2.9 + j;
    let x = 1000 * rand() - 20 + 15 * Math.cos(a), y = 444 * rand() - 20 + 18 * Math.sin(a * 1.69);
    const cell = centres[x > 480 ? 1 : 0];
    const dx = x - cell.x, dy = y - cell.y, d = Math.hypot(dx, dy);
    if (d < 78) continue;
    if (d < 100 + 1.65 * r) {
      x = cell.x + dx * (100 + 1.65 * r) / d;
      y = cell.y + dy * (100 + 1.65 * r) / d;
    }
    faded(c, night * clamp((d - 78) / 20) * (.61 - .31 * clamp((d - 108) / 88)), () => water(c, x, y, r, { angle: time + j }));
  }
  crests(c);
  for (const { x, y, dx } of centres) ball(c, x, y, 100, dx / 100, time);
}

export function window(c: Pen, t: number, m: Moments) {
  const quiet = ease(t, m("window", "两颗小球", "Would two balls") - .52, .79);
  if (quiet < 1) embryo(c, t, m);
  faded(c, quiet, () => poised(c, t, m));
}
