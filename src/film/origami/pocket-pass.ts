// A landscape in which the contour is the reaction's energy profile.
import { tr } from "../../i18n";
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { water } from "../membrane";
import { chance } from "../replicators/spiegelman-art";
import { enzyme, molecule, products } from "./pocket-reaction";

const HIGH = 171, LEFT = 396, RIGHT = 426;
const xAt = (u: number) => 149 + 662 * u;
// The sin² function from enzyme-pass. Only the activation barrier changes.
function height(u: number, top: number) {
  return lerp(u < .5 ? LEFT : RIGHT, top, Math.sin(Math.PI * clamp(u)) ** 2);
}

function ridge(top: number) {
  const path = new Path2D();
  path.moveTo(-2, LEFT - 8);
  path.quadraticCurveTo(23, LEFT, xAt(0), LEFT);
  for (let i = 1; i <= 160; i++) path.lineTo(xAt(i / 160), height(i / 160, top));
  path.quadraticCurveTo(938, RIGHT, W + 2, RIGHT - 8);
  return path;
}

const jade = mix(C.membrane, C.ok, .47);
const ink = mix(C.membrane, C.ink, .66);
function hills() {
  return cached("hills", () => plate(W, H, c => {
    c.drawImage(ground(), 0, 0, W, H);
    bloom(c, 618, 30, 523, 186, C.membrane, .1, 55);
    const rng = brushRandom(601);
    for (let i = 0; i < 3; i++) {
      const range = new Path2D();
      range.moveTo(-2, H);
      for (let x = -2; x < W + 6; x += 4) {
        const y = 238 + 48 * i - 60 * Math.cos(.01 * x + i * 1.91) + 11 * Math.sin(.054 * x + 2 * i) + 7 * rng();
        range.lineTo(x, y);
      }
      range.lineTo(W, H);
      fill(c, range, mix(C.paper, jade, .1 + i * .074));
      c.save();
      c.clip(range);
      bloom(c, 511, 318 + i * 37, 600, 94, C.paper, .71, 98);
      grain(c, range, .32);
      c.restore();
    }
  }));
}

function pigment() {
  return cached("ridge", () => plate(W, H, c => {
    c.fillStyle = mix(jade, C.paper, .56);
    c.fillRect(0, 0, W, H);
    const box = new Path2D();
    box.rect(0, 0, W, H);
    const rng = brushRandom(198);
    bloom(c, 535, 289, 266, 211, jade, .8, 15);
    bloom(c, 366, 331, 150, 161, C.membrane, .38, 81);
    bloom(c, 761, 441, 298, 203, C.ink, .46, 39);
    for (let i = 0; i < 60; i++) {
      const x = rng() * W, y = 181 + 272 * rng();
      c.save();
      c.translate(x, y);
      c.rotate((x - 469) / -378);
      bloom(c, 0, 0, 14 + 48 * rng(), 40 + 108 * rng(), i % 2 ? C.ink : C.paper, .15, i + 8);
      c.restore();
    }
    const ravine = new Path2D();
    for (let i = 0; i < 135; i++) {
      const x = W * rng(), y = 167 + 258 * rng(), spread = .34 * (x - 480);
      ravine.moveTo(x, y);
      ravine.quadraticCurveTo(x + spread * .15, y + 53, x + spread, y + 94);
    }
    line(c, ravine, wash(C.ink, .18), .85);
    bloom(c, 336, 510, 448, 89, C.water, .91, 48);
    bloom(c, 826, 517, 376, 88, C.paper, .69, 64);
    grain(c, box, .67);
  }));
}

function landscape(c: Pen, top: number, amount: number) {
  const outline = ridge(top), area = new Path2D(outline);
  area.lineTo(W + 2, H);
  area.lineTo(-2, H);
  area.closePath();
  faded(c, amount, () => {
    c.clip(area);
    c.drawImage(pigment(), 0, 0, W, H);
    line(c, outline, wash(C.paper, .55), 15);
  });
  faded(c, amount, () => line(c, outline, ink, 3));
}

// After the first crossing a new molecule approaches the pass. Pause again
// at the half-broken bond, so the viewer sees just what the pocket supports.
function climb(c: Pen, t: number, m: Moments, top: number, machine: number) {
  const move = m("pass", "像翻一座山", "like crossing a mountain");
  const loose = m("pass", "得先松开", "to be pulled apart");
  const strain = m("pass", "整个分子", "before the new shape");
  const peak = m("pass", "就是山顶", "is the top");
  const normal = m("pass", "平时", "Normally");
  const hit = m("pass", "在水里撞来撞去", "it gets jostled");
  const rare = m("pass", "难得有一次", "only once");
  const cross = m("pass", "才翻得过去", "to get over");
  const prop = m("pass", "酶的口袋", "The enzyme's pocket");
  const back = ease(t, normal, .85);
  const climb = through(t, [move + .56, 0], [loose, .2], [strain + .51, .386], [peak, .5]);
  const lastHit = lerp(rare, cross, .47);
  // Thrown at the slope again and again, a little higher each time, and always back.
  const tries = [0, 1, 2].map(i => lerp(hit + .3, lastHit - .75, i / 3)), hop = (lastHit - .75 - hit - .3) / 3;
  const jolt = through(t, ...tries.flatMap((at, i): [number, number][] => [[at, 0], [at + .45 * hop, .15 + .075 * i]]), [lastHit - .7, 0], [lastHit, 0], [cross + .08, .5], [prop - .03, 1]);
  const u = climb * (1 - back) + jolt;
  const entrance = ease(t, move - .23, 1.65);
  const size = lerp(2.4, 1.13 + .37 * ease(t, loose, 1.9), entrance) - .59 * back;
  const stretch = lerp(ease(t, loose, 1.53), ease(u, .22, .24), back);
  const split = ease(u, .501, .17);
  const slope = Math.atan2(height(u + .05, HIGH) - height(u - .05, HIGH), 66.2);
  const angle = .89 * slope + .04 * Math.sin(t * 4.5);
  const x = lerp(480, xAt(u), entrance);
  const y = lerp(235, height(u, HIGH) - 41 * size / Math.cos(angle), entrance);
  faded(c, 1 - ease(t, prop, .63), () => molecule(c, x, y, size, angle, stretch, split));
  faded(c, during(t, m("pass", "原来连着", "The old bond"), strain + .88, .53), () => {
    const d = (8 + 9 * stretch) * size;
    const tx = x + d * Math.cos(angle) - 10, ty = y + d * Math.sin(angle) - 13;
    const label = Math.max(51, ty - 75);
    line(c, `M${tx} ${ty}L${tx - 32} ${label + 19}`, C.ink, 1.6);
    say(c, tr("键", "Bond"), tx - 45, label, { size: 26, weight: 600 });
  });

  // A pair of kicks at the foot of the mountain. For the second the incoming
  // water meets the ring just as it falls back into the left-hand valley.
  faded(c, during(t, normal + .18, cross + .33, .42), () => {
    for (let i = 0; i < 6; i++) {
      const x = 41 + i * 35 + 23 * Math.sin(t * 6 + i * 2);
      const y = 242 + 26 * Math.cos(i * 2) + 33 * Math.sin(i + 8 * t);
      faded(c, .61, () => water(c, x, y, 11, { angle: i + 4 * t }));
    }
    for (const [i, impact] of [...tries, lastHit].entries()) {
      const dt = t - impact;
      faded(c, during(dt, -.7, .4, .15), () => {
        const dx = Math.abs(dt), speed = 163 + 12 * i;
        water(c, 69 - 80 * dx, LEFT - 37 - speed * dx, 16, { angle: 6 * dt });
      });
    }
  });
  faded(c, ease(t, prop - .15, .7), () => {
    const rise = ease(t, m("pass", "正好托", "is just right") - .5, 1.5), u = .5 * rise;
    const x = xAt(u), y = height(u, top) - 44 - 31 * Math.sin(rise * Math.PI), size = .94 + .31 * rise;
    const lowered = m("pass", "低了一截", "lower");
    const release = ease(t, lowered + .55, .78);
    // Keep the old profile visible above the smaller pocket as the flow starts.
    const small = ease(t, lowered - .5, .8), glass = during(t, lowered - .5, m("pass", "低一小截", "Lower it a little") + 1.4, .5);
    faded(c, machine * (1 - .72 * glass), () => enzyme(c, 480, top - 44 + 35 * (1 - machine) + 19 * small, 1.25 - .57 * small, machine));
    faded(c, 1 - release, () => molecule(c, x + 150 * release, y + 90 * release - 120 * Math.sin(Math.PI * release), size, .018 * Math.sin(t * 5), ease(u, .24, .23), release));
  });
}

// Send 10 and then 100 across over the same interval. Vary paths within each
// group, so the stream reads continuously even on low-frame-rate displays.
function crossing(c: Pen, t: number, start: number, count: number, top: number) {
  const rate = Math.min(count, 100), first = (t - start) * rate;
  for (let i = Math.max(0, Math.floor(first - 191)); i < Math.min(count, first + 2); i++) {
    const age = t - start - (i + chance(i, 2)) / rate;
    if (age < 0 || age > 1.85) continue;
    const u = age / 1.85;
    const fan = (chance(i, 4) - .5) * (32 + 65 * Math.abs(u - .5));
    const inside = Math.exp(-(((u - .5) / .07) ** 2));
    const x = xAt(u), y = height(u, top) - 44 + fan * (1 - .7 * inside) + 26 * inside - 24 * Math.sin(2 * Math.PI * u) ** 2;
    const angle = .22 * Math.sin(i + 7 * u);
    faded(c, during(age, 0, 1.85, .18), () => {
      const size = .12 + .11 * chance(i, 1);
      if (u <= .5) molecule(c, x, y, size, angle, ease(u, .31, .18));
      else {
        const spread = ease(u, .5, .19);
        products(c, x - 35 * size, y + 8 * spread, x + 45 * size, y - 43 * spread, size, angle);
      }
    });
  }
}

/** Where the summit was, in front of everything, and how far it has come down. */
function former(c: Pen, top: number) {
  faded(c, clamp((top - HIGH) / 6), () => {
    c.setLineDash([9, 8]);
    line(c, ridge(HIGH), ink, 3);
    c.setLineDash([]);
    const x = 480, from = HIGH + 3, to = Math.max(from + 4, top - 3);
    line(c, `M${x} ${from}V${to}M${x - 8} ${to - 9}L${x} ${to}L${x + 8} ${to - 9}`, C.selfish, 3.2);
  });
}

export function pass(c: Pen, t: number, m: Moments) {
  const rise = m("pass", "像翻一座山", "like crossing a mountain");
  const lower = m("pass", "低了一截", "lower");
  const ten = m("pass", "就多出十倍", "ten times");
  const again = m("pass", "再低一截", "A little more");
  const hundred = m("pass", "一百倍", "a hundred times");
  const more = m("pass", "一截一截低下去", "Keep going");
  const blink = m("pass", "一眨眼", "the blink");
  const stream = hundred - .78;
  let steps = 2.4 * ease(t, lower, .79) + 2.4 * ease(t, again, .7);
  for (let i = 0; i < 14; i++) steps += .8 * ease(t, lerp(more, blink - .38, i / 13), .34);
  const top = HIGH + steps * 12.4;

  c.drawImage(hills(), 0, 0, W, H);
  landscape(c, top, ease(t, rise, 1.3));
  climb(c, t, m, top, ease(t, m("pass", "酶的口袋", "The enzyme's pocket") - .3, .8));
  crossing(c, t, ten - .78, 10, top);
  crossing(c, t, stream, Math.ceil(100 * (m("redcell") - stream + 1)), top);
  former(c, top);
  for (const [at, end, number] of [[ten, hundred, 10], [hundred, Math.max(hundred + 2.25, more + 1), 100]]) {
    say(c, tr(`${number} 倍`, `${number}×`), 759, 78, { size: 63, weight: 700, color: ink, alpha: during(t, at, end, .39) });
  }
}
