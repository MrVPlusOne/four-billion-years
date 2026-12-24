// The classroom's two runs of the same life. A dot stands for a broken lock.
// Keep the whole patch in view, even when one cell gets a closer look.
import { lang, tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { advance, HITS, makeTissue } from "../../sims/tissue-kit";
import { animalCell } from "../cells";
import { scout } from "./patrol-art";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, camera, clamp, drawn, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";

const side = 15, pitch = 28, mid = 215;
const x = (i: number) => 646 + (i % side - 7) * pitch;
const y = (i: number) => 286 + (Math.floor(i / side) - 7) * pitch;
const red = mix(C.selfish, C.ink, .28);
const green = mix(C.ok, C.ink, .32);

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("lifetime", zh, en);
  const first = at("第一个就出现了", "the first cancer cell");
  const spread = Math.max(at("到九十岁，整块皮肤", "By ninety"), first + 2.1);
  const all = at("全都是这种细胞的后代", "descended from cells like it");
  const ninety = Math.min(all + .84, m.end("lifetime") - .67);
  return {
    start: m("lifetime"), build: at("在电脑里", "Let's build"), patch: at("造一小块皮肤", "little patch"),
    count: at("两百多个细胞", "just over two hundred cells"), rules: at("规矩是我们定的", "We make the rules"),
    one: at("一个细胞", "If one cell"), four: at("攒够四个错", "collects four mistakes"),
    cancer: at("就算成了癌", "we'll call it cancer"),
    copy: at("我们还故意", "And on purpose"), mistake: at("很爱抄错", "very careless copiers"),
    patrol: at("先让巡逻的守着", "First, with the guards"), birth: at("从出生", "run it from birth"),
    half: at("一多半的细胞", "More than half"), none: at("可没有一个", "But not one"),
    away: at("把巡逻的撤掉", "Now take the guards away"), again: at("从头再来", "and start again"),
    // Give most of the remaining time to the years in which the patch changes.
    first, spread, full: lerp(spread, ninety, .75), ninety,
  };
}
type Plan = ReturnType<typeof plan>;

function lifetime(check: number) {
  const state = makeTissue(side, side, 2006);
  const cells = [state.hits.slice()];
  const caught: { i: number; year: number }[] = [];
  let first = -1, full = -1;
  while (state.years < 90) {
    state.flash.fill(0);
    advance(state, 1 / 8, .01, check);
    cells.push(state.hits.slice());
    if (first < 0 && state.cancerAt >= 0) first = state.years;
    if (first >= 0 && full < 0 && state.hits.every(h => h === HITS)) full = state.years;
    // A few representative crosses, each where a daughter was actually stopped.
    const i = state.flash.findIndex(v => v < 0);
    if (i >= 0 && state.years - (caught.at(-1)?.year ?? 0) > 3) caught.push({ i, year: state.years });
  }
  const marked = state.hits.filter(h => h > 0).length;
  const cancer = state.hits.filter(h => h === HITS).length;
  return { cells, caught, first, full, marked, cancer };
}
const guarded = lifetime(.85), unguarded = lifetime(0);
const origin = unguarded.cells[unguarded.first * 8].indexOf(HITS);

function clock(t: number, p: Plan) {
  if (t < p.again) return 90 * clamp((t - p.birth) / (p.half - p.birth));
  // Stop one tick short, then hold on the very first four-dot cell.
  if (t < p.first) return (unguarded.first - .125) * clamp((t - p.again - .22) / (p.first - p.again - .44));
  if (t <= p.spread) return unguarded.first;
  if (t < p.full) return lerp(unguarded.first, unguarded.full, (t - p.spread) / (p.full - p.spread));
  return lerp(unguarded.full, 90, clamp((t - p.full) / (p.ninety - p.full)));
}

// Like the tissue figure's printing plates, with a fine double edge, wet
// pigment gathered along one flank, and a quiet centre reserved for dots.
function tile(variant: number, hits: number) {
  return cached(`skin-${variant}-${hits}`, () => plate(110, 110, c => {
    c.translate(55, 55);
    const random = brushRandom(7301 + variant * 6397);
    const a = random() * 17 - 8, b = random() * 14 - 7;
    const body = new Path2D(`M-48 ${-19 + a} Q-49 -46 ${-23 + b} -47
      C-6 -49 15 ${-49 + b} ${28 - a} -46 Q48 -42 48 ${-20 - a}
      C47 6 52 ${23 - b} 40 39 Q31 49 ${1 + b} 48
      C-26 47 -45 51 -48 ${25 + a} Q-50 2 -48 ${-19 + a}Z`);
    const hue = [C.ok, C.energy, mix(C.energy, C.selfish, .43), C.selfish, C.selfish][hits];
    const base = [mix(C.ok, C.water, .76), mix(C.energy, C.paper, .29), mix(hue, C.paper, .13),
      mix(C.selfish, C.energy, .39), mix(C.selfish, C.ink, .16)][hits];
    const rim = mix(hue, C.ink, hits ? .46 : .18);
    fill(c, body, base);
    c.save();
    c.clip(body);
    bloom(c, 17 + a, 35, 47, 23, hits === HITS ? rim : hue, .42, 21 + variant);
    bloom(c, -26, -35 + b, 44, 25, C.paper, hits > 2 ? .13 : .52, 47 + variant);
    bloom(c, 40, -7, 16, 54, rim, .22, 14 + variant);
    line(c, body, wash(rim, .14), 14);
    for (let j = 0; j < 100; j++) {
      const u = 96 * random() - 48, v = 96 * random() - 48;
      if (Math.hypot(u, v) > 35) dot(c, u, v, .3 + random(), wash(j % 3 ? rim : C.paper, .32));
    }
    for (let j = 0; j < 10; j++) {
      const u = j * 3 + 11;
      line(c, `M${u} 45 q7 -4 12 -16`, wash(C.ink, .31), .65);
    }
    grain(c, body, .72);
    c.restore();
    line(c, body, mix(rim, base, .27), 3.2);
    c.scale(.93, .93);
    line(c, body, wash(C.paper, .46), 1.45);
    if (hits) return;
    c.translate(a, b);
    c.rotate(variant * 1.8);
    const centre = oval(0, 0, 19, 13);
    fill(c, centre, mix(C.ok, C.water, .56));
    c.clip(centre);
    bloom(c, 3, 8, 17, 11, C.ok, .31, 32);
    grain(c, centre, .61);
    line(c, centre, wash(rim, .56), 2.3);
  }));
}

const pips = [[], [[0, 0]], [[-1, -1], [1, 1]], [[0, -1], [1, 1], [-1, 1]],
  [[-1, -1], [1, 1], [-1, 1], [1, -1]]];

function cell(c: Pen, i: number, u: number, v: number, size: number, hits: number) {
  const a = Math.floor(hits), b = Math.ceil(hits), k = hits - a;
  const variant = Math.imul(i ^ (i >>> 4), 2654435761) >>> 16;
  c.save();
  c.translate(u, v);
  c.rotate(.052 * Math.sin(i * 11));
  c.scale(size / 100, size / 100);
  c.drawImage(tile(variant % 9, a), -55, -55, 110, 110);
  if (k) faded(c, k, () => c.drawImage(tile(variant % 9, b), -55, -55, 110, 110));
  c.translate(4 * Math.sin(i * 6.8), 4 * Math.cos(i * 3.2));
  c.rotate(.36 * Math.sin(i * 3.7));
  pips[b].forEach(([dx, dy], j) => {
    const [fx, fy] = pips[a][j] ?? [dx, dy];
    const r = lerp(a === 1 ? 12 : 8.5, b === 1 ? 12 : 8.5, k) * (j < a ? 1 : k);
    dot(c, 16 * lerp(fx, dx, k), 16 * lerp(fy, dy, k), r, hits > 3.5 ? C.paper : C.ink);
  });
  c.restore();
}

function cross(c: Pen, u: number, v: number, size: number, k: number) {
  c.save();
  c.translate(u, v);
  c.scale(size / 100, size / 100);
  for (const [path, start] of [["M-33 -37Q-15 -23 34 37", 0], ["M34 -34Q2 -2 -36 34", .38]] as const) {
    const f = ease(k, start, .62);
    drawn(c, path, 104, f, C.paper, size < 40 ? 21 : 15);
    drawn(c, path, 104, f, C.ink, size < 40 ? 11 : 8);
  }
  c.restore();
}

function patrol(c: Pen, t: number, p: Plan) {
  const move = ease(t, p.build, p.patch - p.build + .62);
  const age = t - p.start;
  faded(c, 1 - move, () => c.drawImage(ground("water"), 0, 0, 960, 540));
  camera(c, lerp(207, 480, move), lerp(175, 270, move), lerp(2.33, 1, move), () => {
    c.translate(0, -35 * move);
    for (let r = 0; r < 3; r++) {
      for (let q = 0; q < 4; q++) {
        const i = r * 4 + q;
        const u = 10 + 138 * q - (r % 2) * 42;
        const alpha = (q === 3 || !q ? 1 - move : 1) * (1 - r * .16);
        animalCell(c, u, 254 + r * 56 + 2 * Math.sin(i + t), 154,
          { shape: "skin", t: age + i, angle: .04 * Math.cos(i), alpha });
      }
    }
    scout(c, age, 144 + 104 * ease(t, p.start - 1, 5.7), 164 + 2.4 * Math.sin(age), 123);
  });
}

// Sample at intervals the eye can follow. Between two snapshots only the
// sites that changed hands dissolve into their next occupants.
function patch(c: Pen, t: number, p: Plan, age: number, attention: number) {
  const run = t < p.again ? guarded : unguarded;
  const after = run === unguarded && age >= run.first;
  const start = after ? run.first : 0;
  const stop = run === guarded ? 90 : after ? run.full : run.first - .125;
  const step = run === guarded ? 9 : after ? 1 : 3.5;
  const from = Math.min(stop, start + Math.floor((age - start) / step) * step);
  const to = Math.min(stop, from + step);
  const alpha = to > from ? (age - from) / (to - from) : 0;
  const a = run.cells[from * 8], b = run.cells[to * 8];
  const spread = clamp((t - p.patch) / (p.count - p.patch));
  const dim = during(t, p.rules, p.copy + 1.18, .76);
  const reset = run === guarded ? ease(t, p.away + .25, p.again - p.away - .46) : 0;
  for (let i = 0; i < a.length; i++) {
    const u = x(i), v = y(i);
    const grow = ease(spread, .63 * Math.hypot(i % side, i / side - 7) / 16, .37);
    if (grow <= 0) continue;
    const size = pitch * grow * (1 + .013 * Math.sin(.93 * t + .2 * i));
    const h = a[i], next = b[i];
    const muted = i === origin ? 1 : 1 - .67 * attention;
    faded(c, (1 - .39 * dim) * muted, () => {
      cell(c, i, u, v, size, h);
      if (h !== next) faded(c, alpha, () => cell(c, i, u, v, size, next));
      if (h && reset) faded(c, reset, () => cell(c, i, u, v, size, 0));
    });
  }
  if (run === unguarded || t >= p.half) return;
  for (const { i, year } of guarded.caught) {
    const at = lerp(p.birth, p.half, year / 90);
    faded(c, during(t, at, at + .48, .14), () => cross(c, x(i), y(i), pitch, clamp((t - at) / .18)));
  }
}

function example(c: Pen, t: number, p: Plan) {
  const show = ease(t, p.rules, (p.one - p.rules) * .7);
  const separate = lerp(p.copy, p.mistake, .56);
  const copy = ease(t, lerp(p.copy, p.mistake, .32), .63);
  const split = ease(t, separate, p.mistake - separate + .18);
  const bad = ease(t, p.mistake, .46);
  const caught = ease(t, p.patrol, .62);
  const shrink = ease(t, p.birth - .62, .7);
  const i = 107;
  const u = lerp(x(i), mid, show) - 81 * split;
  const v = lerp(y(i), 196, show) + 81 * ease(t, separate - .1, .63);
  const size = lerp(pitch, 206 - 83 * copy, show);
  const k = clamp((t - p.four) / (p.cancer - p.four)) * HITS;
  const hits = Math.floor(k) + ease(k % 1, 0, 1);
  faded(c, show * (1 - copy), () => {
    line(c, `M${u + (size / 2 - 4) * show} ${v + size * .095 * show}L${x(i) - 20} ${y(i) - 4}`, C.ink, 1.6);
    cell(c, i, x(i), y(i), pitch, hits);
    ring(c, x(i), y(i), 22, 22, show, C.ink);
    cell(c, i, u, v, size, hits);
    say(c, tr("4 个错", "4 mistakes"), mid, 340,
      { size: 35, weight: 670, halo: false, alpha: ease(t, p.cancer - .12, .36) });
    say(c, tr("癌细胞", "Cancer cell"), mid, 396, { size: 39, weight: 720, color: red, halo: false, alpha: ease(t, p.cancer, .42) });
  });
  faded(c, copy * (1 - shrink), () => {
    cell(c, i, u, v, size, 0);
    const dest = mid + 81 * split, top = v - 26 * Math.sin(Math.PI * split);
    faded(c, ease(split, 0, .64), () => cell(c, i + 1, dest, top, size * (.5 + split * .5), bad));
    cross(c, dest, top, size, caught);
  });
}

function counter(c: Pen, t: number, p: Plan, age: number) {
  const next = t >= lerp(p.away, p.again, .5);
  const label = next ? tr("没有巡逻", "Without guards") : tr("有巡逻", "With guards");
  say(c, label, mid, 117, { size: 31, weight: 620, color: next ? red : green, halo: false,
    alpha: next ? ease(t, p.again - .72) : during(t, p.patrol, p.away + .58) });
  const n = next && t < p.again ? 0 : Math.floor(age);
  const alpha = next ? ease(t, p.again - .43, .45) : during(t, p.birth - .5, p.away + .58, .5);
  faded(c, alpha, () => {
    const zh = lang() === "zh";
    say(c, String(n), mid + (zh ? 17 : 0), 176, { size: 64, weight: 720, halo: false, align: zh ? "right" : "left" });
    say(c, tr("岁", "Age"), mid + (zh ? 43 : -45), 184, { size: 33, weight: 620, halo: false });
  });
}

function result(c: Pen, row: number, label: string, count: number, colour: string, alpha: number) {
  const v = 280 + row * 117;
  faded(c, alpha, () => {
    say(c, label, mid, v - 25, { size: 25, weight: 590, halo: false });
    say(c, `${count} / ${side * side}`, mid, v + 21, { size: 43, weight: 700, color: colour, halo: false });
  });
}

function firstCell(c: Pen, t: number, p: Plan, attention: number) {
  if (t < p.first) return;
  const u = x(origin), v = y(origin);
  const grow = ease(t, p.first, .59);
  faded(c, attention, () => {
    const leader = `M${u - 20} ${v + 12}L${mid + 56} 304`;
    for (const [ink, width] of [[C.paper, 6], [C.ink, 2]] as const) {
      drawn(c, leader, 290, grow, ink, width);
    }
    ring(c, u, v, 23, 23, ease(t, p.first, .5), C.ink);
  });
  const settle = ease(t, p.spread + .19, .96);
  cell(c, origin, lerp(u, mid, grow), lerp(v, 317 - 27 * settle, grow), lerp(pitch, 152 - 33 * settle, grow), HITS);
  say(c, tr("第一个癌细胞", "First cancer cell"), mid, 435, { size: 26, weight: 660, color: red, halo: false, alpha: attention * grow });
  faded(c, ease(t, p.full), () => {
    say(c, tr("癌细胞", "Cancer cells"), mid, 380, { size: 23, weight: 560, halo: false });
    say(c, `${unguarded.cancer} / ${side * side}`, mid, 429, { size: 43, weight: 680, color: red, halo: false });
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.drawImage(ground(), 0, 0, 960, 540);
  faded(c, 1 - ease(t, p.patch, .63), () => patrol(c, t, p));
  say(c, tr("简化模型，不是预测", "Simplified model, not a prediction"), 480, 46, { size: 31, weight: 660 });
  if (t <= p.patch) return;
  const age = clock(t, p);
  const attention = during(t, p.first, p.spread + .42, .42);
  patch(c, t, p, age, attention);
  faded(c, during(t, p.count, p.rules + 1.16, .48), () => {
    const w = say(c, tr("225 个细胞", "225 cells"), mid, 419, { size: 39, weight: 690, halo: false });
    line(c, `M${mid + w / 2 + 12} 419H400M428 79H416V494H428`, C.inkSoft, 1.6);
  });
  if (t >= p.rules && t < p.birth + .5) example(c, t, p);
  counter(c, t, p, age);
  result(c, 0, tr("至少 1 个错", "At least 1 mistake"), guarded.marked, C.ink,
    during(t, p.half, p.away + .58, .5));
  result(c, 1, tr("4 个错", "All 4 mistakes"), guarded.cancer, green,
    during(t, Math.min(p.none, p.away - 3.36), p.away + .58, .36));
  firstCell(c, t, p, attention);
}
