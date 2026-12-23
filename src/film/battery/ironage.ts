// Where the red pairs go, first into rock, then into air and living cells.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, W, H, cached, clamp, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { electron, oxygen } from "../membrane";
import { coast, geologist, mud, shore, strata, water } from "./ironage-art";

const { sin, cos } = Math;
const bend = (i: number, t: number) => 2 * sin(.46 * i + t * .43) + .32 * cos(i);
const teal = mix(C.ok, C.reporterA, .52), deep = mix(teal, C.ink, .64);
const iron = mix(C.ok, C.machine, .6), rust = mix(C.selfish, C.proton, .42);
const cell = () => cached("cyanobacterium", () => plate(48, 48, c => {
  const wall = new Path2D("M4 23Q4 4 24 3Q44 3 44 23Q45 45 24 45Q4 45 4 23Z");
  fill(c, wall, mix(teal, C.paper, .42));
  c.save();
  c.clip(wall);
  bloom(c, 16, 29, 21, 15, teal, .8, 27);
  bloom(c, 8, 36, 18, 17, deep, .55, 6);
  grain(c, wall, .72);
  line(c, "M13 14Q22 6 34 13M10 25Q10 38 24 39M14 25Q15 36 28 35", deep, 1.15);
  for (let i = 0; i < 8; i++) dot(c, 24 + 11 * sin(i * 4), 23 + 8 * cos(i * 5), 1.3, wash(deep, .67));
  c.restore();
  line(c, wall, deep, 2);
}));

function filament(c: Pen, t: number, x: number, y: number, r: number, n: number, a: number) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  const thread = new Path2D();
  for (let i = 0; i < n; i++) {
    const u = -1.66 * r * i, v = r * bend(i, t);
    thread.lineTo(u, v);
    c.drawImage(cell(), u - r, v - r, 2 * r, 2 * r);
  }
  line(c, thread, wash(teal, .17), r * 2.39);
  c.restore();
}

// The leader and the first bubbles travel with the cells they belong to.
function source(i: number, t: number) {
  return [464 + 7 * sin(t) - 1.66 * 24 * i, 257 + 24 * bend(i, t)];
}

function mats(c: Pen, t: number) {
  c.drawImage(cached("mat", () => plate(380, 265, p => {
    const rock = new Path2D("M0 44Q44 38 81 99Q111 142 186 117T306 186L379 265H0Z");
    fill(p, rock, deep);
    const rng = brushRandom(111);
    for (let i = 0; i < 47; i++) {
      const x = 303 * rng(), y = 57 + .45 * x + 67 * rng();
      bloom(p, x, y, 31 + 36 * rng(), 25 + 21 * rng(), i % 3 ? teal : C.ok, .54, i + 8);
    }
    grain(p, rock, .87);
    for (let i = 0; i < 23; i++) {
      const x = 302 * rng(), y = 42 + .46 * x + 81 * rng();
      filament(p, i, x, y, 4 + rng() * 5, 12, rng() - .3);
    }
  })), 0, 271, 380, 265);
  faded(c, .49, () => filament(c, -t, 213, 304, 10, 16, .37));
  filament(c, t, source(0, t)[0], 257, 24, 14, 0);
  filament(c, t + 3, 259, 392, 13, 12, -.34);
}

function flake(c: Pen, x: number, y: number, r: number, a: number) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(r / 16, r / 16);
  // A crumb of rust: lumpy and pitted, with nothing sharp about it.
  const d = "M-16 1C-18-6-11-11-6-9C-3-14 6-14 8-9C14-10 18-4 15 0C18 6 12 11 7 9C3 14-5 13-7 9C-13 11-17 6-16 1Z", dark = mix(rust, C.ink, .5);
  fill(c, d, mix(rust, C.energy, .16));
  line(c, d, dark, 1.7);
  for (const [px, py, pr] of [[-8, 2, 2.6], [1, -6, 2], [7, 2, 3], [-1, 5, 1.7], [-6, -5, 1.4]]) dot(c, px, py, pr, wash(dark, .5));
  for (const [px, py, pr] of [[-3, -1, 2.2], [9, -4, 1.7], [3, 8, 1.4], [-12, 0, 1.4]]) dot(c, px, py, pr, wash(C.energy, .55));
  c.restore();
}

function snow(c: Pen, t: number, start: number, stop: number) {
  const rand = brushRandom(427);
  for (let i = 0; i < 84; i++) {
    const x = rand() * W, height = 45 + 197 * rand(), phase = 7 * rand(), r = 3 + 8 * rand() ** 2;
    const age = t - start - rand() * 1.45, delay = rand() * 1.33;
    const y = height + (age * (87 + 58 * rand())) % (520 - height);
    const clearOfLabel = clamp(Math.hypot((x - 699) / 90, (y - 160) / 53) - .8);
    const on = ease(age, 0, .45) * (1 - ease(t, stop + delay, .62)) * clamp((y - height) / 38) * clearOfLabel;
    if (on > 0) faded(c, on, () => flake(c, x + 16 * sin(age * 2 + phase), y, r, .75 * sin(age * 3 + phase)));
  }
}

function ions(c: Pen, t: number, amount: number) {
  const rng = brushRandom(556);
  for (let i = 0; i < 88; i++) {
    const x = rng() * W + 8 * sin(t + i), y = 23 + 384 * rng() + 7 * cos(t * 1.2 + 3 * i), r = 2 + 5 * rng() ** 3;
    const alpha = clamp((amount - rng() * .45) / .55);
    if ((x > 420 && x < 730 && y < 250) || (x > 620 && y < 146) || (x < 526 && y > 212)) continue;
    dot(c, x, y, r, wash(iron, .78 * alpha));
  }
}

function label(c: Pen, text: string, x: number, y: number, toX: number, toY: number, alpha: number, size = 28) {
  faded(c, alpha, () => {
    line(c, `M${x} ${y}L${toX} ${toY}`, C.ink, 1.8);
    say(c, text, x, y, { size, weight: 650 });
  });
}

function earlySea(c: Pen, t: number, m: Moments) {
  const first = m("iron", "最早大量", "The first to give");
  const name = m("iron", "叫蓝细菌", "called cyanobacteria");
  const dissolved = m("iron", "海水里溶着", "seawater was full");
  const out = m("iron", "氧一冒出来", "As soon as oxygen");
  const grab = m("iron", "被铁", "snatched up");
  const oxidize = m("iron", "铁变成铁锈", "The iron turned");
  const sink = m("iron", "沉到海底", "sank to the bottom");
  const mines = m("iron", "很多大铁矿", "Many of the world");
  const surface = through(t, [first - .66, 361], [first + 2.37, -25]);
  c.save();
  c.translate(0, surface);
  if (surface > 0) coast(c, t, 0);
  water(c, t);
  ions(c, t, ease(t, dissolved, .82));
  mats(c, t);
  // The gas disappears in the water. Follow one pair, at the tip of the strand.
  faded(c, during(t, first, out, .6), () => {
    for (let i = 0; i < 4; i++) {
      const u = ((t - first) * .36 + i * .31) % 1;
      const [x, y] = source(2 + 3 * i, t - u / .36);
      faded(c, Math.min(1, 8 * u, 4 * (1 - u)), () =>
        oxygen(c, x + u * 45 + 8 * sin(9 * u), lerp(y - 17, 50, u), 12 - i, { angle: i + u }));
    }
  });
  const leave = ease(t, out, grab - out), catchUp = ease(t, grab, .72);
  const change = ease(t, oxidize, .49), fall = ease(t, sink, mines - sink);
  const [tipX, tipY] = source(0, out);
  const x = lerp(tipX + 22, 568, leave) + 23 * sin(5 * fall), y = lerp(tipY, 163, leave) + fall * 306;
  faded(c, ease(t, dissolved, .8) * (1 - change), () => {
    for (let i = 0; i < 4; i++) {
      const a = .24 + i * Math.PI / 2;
      const r = lerp(88 + 3 * sin(t + i), 27, catchUp);
      dot(c, 568 + cos(a) * r, 163 + sin(a) * r, 10, deep);
      dot(c, 568 + cos(a) * r, 163 + sin(a) * r, 8.5, mix(iron, C.paper, .22));
    }
  });
  faded(c, ease(t, out, .4) * (1 - change), () => oxygen(c, x, y, 16, { angle: -.16 + .35 * sin(t * 1.6) }));
  if (change > 0) {
    snow(c, t, oxidize, mines);
    flake(c, x, y, 35 * change, -.28 + sin(8 * fall) * .51);
  }
  mud(c);
  const [cx, cy] = source(3, t);
  label(c, tr("蓝细菌", "Cyanobacteria"), 382, 366, cx + 5, cy + 22, during(t, name, out));
  label(c, tr("溶解的铁", "Dissolved iron"), 764, 98, 664 - 59 * catchUp, 176 - 12 * catchUp, during(t, dissolved, oxidize), 36);
  const normal = Math.atan2(160 - y, 699 - x);
  label(c, tr("铁锈", "Rust"), 699, 160, x + 32 * cos(normal), y + 32 * sin(normal), during(t, oxidize, mines), 32);
  c.restore();
  // Deposition and the present-day outcrop are the very same layers.
  const present = ease(t, mines, .89), sediment = ease(t, sink + .18, mines - sink);
  if (sediment <= 0) return;
  faded(c, present, () => c.drawImage(ground(), 0, 0, W, H));
  c.save();
  const top = 556 - 207 * sediment - 380 * present;
  c.clip(new Path2D(`M0 ${top}q200 14 391 0t569 0V540H0Z`));
  c.drawImage(strata(), 0, 0, W, H);
  c.restore();
  faded(c, present, () => {
    geologist(c, t - mines);
    say(c, tr("今天", "Today"), 806, 86, { size: 31, weight: 600, halo: false, alpha: 1 - ease(t, m("sky") - .4, .4) });
  });
}

function newSky(c: Pen, t: number, m: Moments) {
  const start = m("sky"), more = m("sky", "终于比用掉的多", "than used up");
  const air = m("sky", "空气里才开始", "and it began");
  const date = m("sky", "那大约是", "That was about");
  const react = m("sky", "氧很活泼", "Oxygen is reactive");
  const surface = through(t, [start, 39], [more, 124], [air + 1.39, 340], [react, 340], [react + 1.94, -51]);
  const blue = ease(t, air, date - air);
  c.save();
  c.translate(0, surface);
  if (surface > 0) coast(c, t, blue);
  water(c, t);
  const descent = ease(t, react, 1.27);
  faded(c, 1 - descent, () => {
    mats(c, t);
    ions(c, t, 1 - ease(t, start, 2));
    snow(c, t, start - 2.19, start + .22);
    // Spread across both the surface and the air. In the air a pair slows
    // almost to a standstill instead of vanishing as it did over the mat.
    const gas = [[423, 110], [565, 71], [389, 53], [690, 113], [516, 149], [602, 146], [765, 62], [482, 65]];
    for (const [i, [to, height]] of gas.entries()) {
      const u = t - air - .4 * i;
      if (u < -2.5) continue;
      const x = lerp(420 - 57 * (i % 3), to, clamp(1 + u / 2.5)) + 10 * sin(t * 1.2 + i);
      const y = u < 0 ? -u * 107 : -height * (1 - Math.exp(-1.52 * u)) + 8 * sin(1.3 * u);
      const r = 10 + 1.5 * sin(i);
      const bubble = new Path2D();
      bubble.arc(x, y, r * 2.39, 0, 7);
      faded(c, ease(u, -2.5, .6) * (1 - ease(u, -.19, .44)), () => {
        fill(c, bubble, wash(C.water, .43));
        line(c, bubble, C.paper, 2);
      });
      faded(c, ease(u, -2.5, .6), () => oxygen(c, x, y, r, { angle: i + .43 * sin(t * 1.5 + i) }));
    }
  });
  faded(c, descent, () => life(c, t, m));
  c.restore();
  say(c, tr("24 亿年前", "2.4 billion years ago"), 427, 86, { size: 39, weight: 680, alpha: during(t, date, react + .49) });
}

export function paint(c: Pen, t: number, m: Moments) {
  const run = m("sky", "今天会跑", "Almost every animal");
  if (t >= run) return shore(c, t, t - run, clamp((t - run) / (m("relay") - run)));
  const back = ease(t, m("sky"), .6);
  if (back < 1) earlySea(c, t, m);
  faded(c, back, () => newSky(c, t, m));
}

/** The edge of a cell `b` long and `r` high from its middle. As it withers it caves in and creases. */
function skin(b: number, r: number, wither: number) {
  const edge = new Path2D(), at = (a: number) => {
    const round = (v: number) => Math.sign(v) * Math.abs(v) ** .53;
    const k = 1 - wither * (.24 + .12 * sin(3 * a + 1.1) + .07 * sin(6 * a + 2) + .02 * sin(13 * a));
    return [b * round(cos(a)) * k, r * round(sin(a)) * k * (1 - .22 * wither)] as const;
  };
  for (let i = 0; i < 180; i++) edge.lineTo(...at(i * Math.PI / 90));
  edge.closePath();
  return { edge, tips: [at(Math.PI), at(0)] };
}

/** `dead` takes its colour. `wither` shrivels it, and its flagella go limp. */
function bacterium(c: Pen, t: number, dead: number, wither: number, parts: () => void) {
  const b = 245, r = 139, { edge: body, tips } = skin(b, r, wither);
  for (const [i, s] of [-1, 1].entries()) {
    const flagellum = new Path2D(), [x, y] = tips[i];
    for (let j = 0; j < 51; j++)
      flagellum.lineTo(x + s * j * 2.2 * (1 - .4 * wither), y + 5 + j * .43 * sin(t * 3 * (1 - wither) + j * .16) * (1 - .8 * wither) + s * j * .84 * (1 - wither) + .03 * j * j * wither);
    line(c, flagellum, mix(C.ink, C.membrane, .54), 3);
  }
  c.save();
  c.clip(body);
  c.drawImage(cached("cell", () => plate(672, 282, p => {
    p.drawImage(ground("water"), 0, 0, 672, 282);
    bloom(p, 129, 194, 198, 89, C.membrane, .31, 39);
    bloom(p, 527, 69, 126, 108, teal, .38, 36);
    bloom(p, 311, 129, 203, 96, C.paper, .76, 27);
    const rng = brushRandom(331);
    for (let i = 0; i < 560; i++) {
      const x = 672 * rng(), y = 282 * rng();
      dot(p, x, y, 1 + 3 * rng() ** 3, wash(teal, Math.abs(y - 141) / 310));
    }
    grain(p, new Path2D("M0 0h672v282H0Z"), .4);
  })), -b, -r, 2 * b, 2 * r);
  fill(c, body, wash(mix(C.dead, C.ink, .22 * wither), dead * .93));
  parts();
  c.restore();
  const rim = mix(C.membrane, C.muted, dead);
  line(c, body, rim, 13);
  line(c, body, mix(C.paper, C.membrane, .19), 7.5);
  c.save();
  c.setLineDash([1.5, 5]);
  line(c, body, rim, 6);
  c.restore();
}

function proteins(c: Pen, t: number, damage: number) {
  line(c, "M-112 -16C-34 -76 -88 79 -143 47S-1 -51 -32 23S-179 -13 -127 -56S-10 45 -94 65S-156 6 -112 -16Z", deep, 4.6);
  for (let i = 0; i < 3; i++) {
    c.save();
    c.translate([72, -30, 139][i], [-26, -77, 50][i] + sin(t + 3 * i) * 3);
    const bad = i === 0 ? damage : 0;
    if (i !== 0) c.scale(.58, .58);
    for (let j = 0; j < 9; j++) {
      const a = j * .698 + .1 * t, r = 30 + 62 * bad * (.7 + .33 * cos(2 * j));
      const x = cos(a) * r, y = sin(a) * r + 10 * bad;
      dot(c, x, y, 17 - 6 * bad, C.inkSoft);
      dot(c, x, y, 14 - 6 * bad, mix(C.machine, C.dead, bad));
    }
    c.restore();
  }
}

// The picture hangs 51 higher on the frame than it is measured here.
const TOP = 168, DROP = 78, GROUND = 502;
/** A flight of `treads` stairs whose top left corner is (x, TOP). Its last tread is `last` long. */
interface Flight { x: number; tread: number; treads: number; last: number }
const OLD: Flight = { x: 88, tread: 104, treads: 2, last: 142 }, NEW: Flight = { x: 446, tread: 80, treads: 5, last: 90 };

/** The steps an electron goes down, as far as `shown` of them, and the energy they give up, a bar as tall as the way it has come. `walked` counts stairs. */
function stairs(c: Pen, f: Flight, shown: number, walked: number, bar: number, on: number) {
  const path = new Path2D();
  let far = f.x;
  path.moveTo(f.x, TOP);
  for (let i = 0; i < f.treads; i++) {
    const k = clamp(shown - i), wide = i === f.treads - 1 ? f.last : f.tread, x = f.x + i * f.tread, y = TOP + i * DROP;
    if (k <= 0) break;
    if (i) path.lineTo(x, y - DROP * (1 - clamp(k * 2)));
    if (!i || k > .5) path.lineTo(far = x + wide * (i ? 2 * k - 1 : k), y);
  }
  // Solid ground under them, down to the same floor, so that one is seen to go much deeper than the other.
  const under = new Path2D(path);
  under.lineTo(far, GROUND);
  under.lineTo(f.x, GROUND);
  under.closePath();
  fill(c, under, wash(mix(mix(C.electron, C.paper, .5), C.machine, .25), .62));
  grain(c, under, .5);
  line(c, under, wash(mix(C.electron, C.ink, .3), .45), 1.8);
  line(c, path, C.paper, 14);
  line(c, path, C.electron, 7);
  // Out over the edge first, then down.
  const n = Math.min(f.treads - 1, Math.floor(walked)), u = walked - n, over = ease(u, 0, .62), down = ease(u, .5, .5);
  const x = f.x + 40 + (n + over) * f.tread, y = TOP - 23 + (n + down) * DROP, tall = y + 23 - TOP;
  if (tall > 1) {
    const energy = new Path2D(), ink = mix(C.energy, C.ink, .45);
    energy.roundRect(bar - 15, TOP, 30, tall, Math.min(6, tall / 2));
    line(c, `M${f.x + f.tread + 10} ${TOP}H${bar - 22}`, wash(ink, .5), 1.8);
    fill(c, energy, C.energy);
    line(c, energy, ink, 2.4);
  }
  faded(c, on, () => electron(c, x, y, 19));
}

/** What the electrons in food were worth before there was oxygen to catch them, and since. */
function compare(c: Pen, t: number, m: Moments) {
  const use = m("sky", "学会了", "learned to use"), catchIt = m("sky", "来接电子", "catch electrons");
  const deeper = m("sky", "楼梯的底", "The bottom of the staircase"), mouthful = m("sky", "同样一口饭", "the same mouthful"), buys = m("sky", "往往", "could often");
  const old = ease(t, use - .65, .5), fell = ease(t, use, .75), landed = mouthful + .95;
  const name = (text: string, x: number, alpha: number) => say(c, text, x, 100, { size: 36, weight: 700, alpha });
  faded(c, old, () => {
    // Something else took them then, from only a little way down.
    for (const [x, y, r] of [[296, TOP + DROP - 20, 16], [317, TOP + DROP - 33, 14]]) { dot(c, x, y, r, mix(C.muted, C.ink, .4)); dot(c, x, y, r - 2.4, mix(C.muted, C.paper, .3)); }
    stairs(c, OLD, 2, fell, 368, 1);
    name(tr("没有氧", "Without oxygen"), 214, 1);
  });
  const come = ease(t, use + .1, 1.1);
  oxygen(c, lerp(985, 806, come), TOP + 4 * DROP - 27 - 60 * (1 - come) + 3 * sin(2 * t) * (1 - ease(t, deeper, .8)), 20 * (1 + .3 * during(t, landed - .1, landed + .6, .3)), { angle: -.14 });
  faded(c, ease(t, catchIt - .1, .5), () => {
    stairs(c, NEW, 1 + 4 * clamp((t - deeper) / 1.15), 4 * clamp((t - deeper - .75) / (landed - deeper - .75)), 884, 1 - ease(t, landed, .3));
    name(tr("用上氧", "With oxygen"), tr("", "en") ? 570 : 520, 1);
  });
  say(c, tr("能换到更多能量", "More energy"), 736, 204, { size: 34, weight: 700, color: mix(C.energy, C.ink, .62), alpha: ease(t, buys, .35) });
}

function life(c: Pen, t: number, m: Moments) {
  const react = m("sky", "氧很活泼", "Oxygen is reactive");
  const harm = m("sky", "会损坏", "it damages");
  const spill = m("sky", "这就像", "it was like");
  const safe = m("sky", "可有些生物", "But some of them");
  const hit = ease(t, react + .3, harm + .46 - react);
  const damage = ease(t, harm + .48, 1), wither = ease(t, spill + .1, 1.15), sink = ease(t, spill + .45, 1.3);
  const zoom = ease(t, safe + .1, 1.25), inside = ease(t, safe + .7, .5);

  // In the susceptible cell a ring of parts comes apart where oxygen arrives. In the
  // leak that follows both shrivel up and go down.
  for (let i = 0; i < 2; i++) {
    const s = i ? .39 : .78;
    c.save();
    c.translate(i ? 806 : 276 - 14 * sink, lerp(i ? 194 : 225, i ? 432 : 402, sink));
    c.rotate((i ? .34 : -.27) * (1 - 1.5 * sink) + .04 * sin(t * 2) * (1 - wither));
    c.scale(s, s);
    bacterium(c, t, damage * lerp(.42, 1, wither), wither, () => faded(c, 1 - .6 * wither, () => proteins(c, t, damage)));
    c.restore();
  }
  faded(c, 1 - damage, () => oxygen(c, lerp(509, 325, hit), lerp(-58, 184, hit), 19, { angle: .65 * cos(t) }));
  faded(c, during(t, spill - 1.8, safe + .63), () => {
    for (let i = 0; i < 9; i++) {
      const x = 60 + i * 103 + 19 * sin(471 * i + t * .56);
      const y = lerp(-80, 168, ease(t, spill - 1.8 + i * .09, 1.98)) + 72 * sin(93 * i) + 15 * cos(t + i);
      oxygen(c, x, y, 12 + 2 * cos(i), { angle: i + t * .21 });
    }
  });
  mud(c);
  // The one that lives fills the frame, and what follows happens inside it.
  c.save();
  c.translate(lerp(628, W / 2, zoom), lerp(366, H / 2, zoom) + 4 * sin(1.8 * t) * (1 - zoom));
  const s = lerp(.5, 1.86, zoom);
  c.scale(s, s);
  c.rotate(-.17 * (1 - zoom));
  bacterium(c, t, 0, 0, () => faded(c, 1 - inside, () => proteins(c, t, 0)));
  c.restore();
  if (inside > 0) compare(c, t, m);
}
