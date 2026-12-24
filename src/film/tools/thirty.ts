// The filling shelf is a first measure of time. For the second, the two
// days spent on the design shrink to a nick just before the first shot.
import { tr } from "../../i18n";
import { fill, line, type Pen } from "../../sims/illustration";
import { animalCell } from "../cells";
import { edge, oval, pale, surface } from "../cells-art";
import { mouse } from "../development/address-art";
import type { Moments } from "../film";
import { C, H, W, clamp, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { membrane } from "../membrane";
import { bead } from "../membrane-art";
import { exchange } from "./spike-art";
import { chain, ribosome, slip } from "../molecules";
import { lab, shelf, sleeve, vial, winter } from "./thirty-art";

const blue = mix(C.membrane, C.ink, .48), red = mix(C.selfish, C.ink, .24);
const date = { size: 46, color: blue, weight: 680, halo: false };

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("thirty", zh, en);
  const fifty = at("五十多年", "more than fifty");
  const approved = at("疫苗才获批", "the first vaccines");
  const dusk = Math.max(at("所以", "So behind"), approved + 2.04);
  return {
    other: at("另一种病毒", "another virus"), breath: at("婴儿和老人", "babies and old people"),
    wait: Math.min(fifty, at("大家想给它做疫苗", "people tried")), fifty,
    fail: at("都没做成", "and failed"), fix: at("二〇一三年", "twenty thirteen"),
    shape: at("把它动手以前", "researchers managed"), pin: at("固定住了", "pin down"), ten: at("又过了十年", "Ten years later"),
    approved, dusk, days: Math.max(dusk + .37, at("两天的背后", "two days")),
    decades: at("其实是几十年", "there are decades"), first: at("第一次有人", "The first time"),
    mouse: at("老鼠的肌肉", "mouse's muscle"), read: at("读懂一张", "to read a slip"),
    year: at("一九九〇年", "nineteen ninety"), from: at("到志愿者", "From there"),
    roll: at("卷起袖子", "rolling up"), thirty: at("三十年", "thirty years"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.lineJoin = c.lineCap = "round";
  const cabinet = ease(t, p.wait, .78), night = ease(t, p.dusk, .73);
  c.drawImage(ground(), 0, 0, W, H);
  if (cabinet < 1) {
    winter(c, t, p.breath);
    const appear = ease(t, p.other, .78);
    faded(c, appear, () => rsv(c, 174, 220 + Math.sin(t * 1.7) * 5, -.94 + .04 * Math.sin(.76 * t)));
    say(c, tr("呼吸道合胞病毒", "RSV"), 174, 401, { size: 30, weight: 660, alpha: appear });
    faded(c, cabinet, () => c.drawImage(ground(), 0, 0, W, H));
  }
  faded(c, cabinet * (1 - night), () => waiting(c, t, p));
  faded(c, night, () => years(c, t, p));
}

// RSV can be elongated, with closely spaced, short surface proteins.
const coat = mix(C.selfish, C.energy, .29);
function rsv(c: Pen, x: number, y: number, angle: number) {
  c.save(); c.translate(x, y); c.rotate(angle);
  for (let i = 0; i < 39; i++) {
    const a = 2 * Math.PI * i / 39;
    c.save(); c.translate(108 * Math.cos(a), 69 * Math.sin(a));
    c.rotate(Math.atan2(108 * Math.sin(a), 69 * Math.cos(a)));
    const stem = "M-4-3H12C16-11 23-8 23-2Q26 7 18 7L11 3H-4Z";
    fill(c, stem, pale(coat, .23)); line(c, stem, edge(coat), 1.7);
    c.restore();
  }
  const body = oval(0, 0, 109, 70);
  surface(c, body, 110, 71, pale(coat, .58));
  line(c, body, edge(coat), 2.2);
  line(c, oval(0, 0, 101, 62), coat, 3);
  for (let i = 0; i < 33; i++) {
    const a = 2.4 * i, r = Math.sqrt(i + 1);
    const x = 15 * r * Math.cos(a), y = 8.8 * r * Math.sin(a);
    fill(c, oval(x, y, 7, 5, a), pale(coat, .28));
    line(c, oval(x, y, 7, 5, a), edge(coat), 1.2);
  }
  c.restore();
}

function waiting(c: Pen, t: number, p: Plan) {
  const run = clamp((t - p.wait - .35) / Math.max(1.6, p.fail - p.wait - .21));
  shelf(c, t, ease(t, p.fix, .57), run);
  faded(c, 1 - ease(t, p.fix + .09, .35), () => {
    ticks(c, 35, 925, 374, 50, run);
    say(c, tr("50 多年", "Over 50 years"), 480, 433,
      { size: 55, weight: 720, halo: false, alpha: ease(t, p.fifty, .41) });
  });
  // Keep the stabilized shape in place as the decade runs out to the vial.
  const left = 236, right = 724;
  const decade = ease(t, p.ten, .56);
  const dose = ease(t, p.approved, .52);
  faded(c, ease(t, p.fix, .65) * (1 - decade), () => {
    rsv(c, right, 181, 0);
    enlarge(c, right - 123, 181, left, 153);
  });
  const start = Math.max(p.shape, p.pin - 1.3);
  const swap = clamp((t - start) / Math.max(1.4, p.pin - start + .44));
  faded(c, ease(t, p.fix + .23, .62), () => fixed(c, left, t, swap));
  faded(c, dose, () => {
    c.translate(right - 94, 36 - 21 * (1 - dose));
    vial(c);
  });
  // Let the old scale go before the new one occupies the same space.
  faded(c, 1 - ease(t, p.dusk, .37), () => {
    say(c, "2013", left, 432, { ...date, alpha: ease(t, p.fix + .44, .47) });
    faded(c, decade, () => {
      ticks(c, left, right, 375, 10, ease(t, p.ten, p.approved - p.ten));
      say(c, tr("10 年", "10 years"), 480, 430, { size: 33, weight: 610, halo: false });
    });
    say(c, "2023", right, 432, { ...date, alpha: dose });
  });
}

// Both sight lines touch the rims, leaving the specimen unobscured.
function enlarge(c: Pen, x: number, y: number, cx: number, radius: number) {
  const dx = cx - x, dy = 176 - y;
  const angle = Math.atan2(dy, dx);
  const side = Math.acos((18 - radius) / Math.hypot(dx, dy));
  for (const a of [angle - side, angle + side]) {
    const u = Math.cos(a), v = Math.sin(a);
    line(c, `M${x + u * 18} ${y + v * 18}L${cx + u * radius} ${176 + v * radius}`, wash(blue, .65), 1.5);
  }
  line(c, oval(x, y, 18), C.paper, 5);
  line(c, oval(x, y, 18), blue, 2.4);
}

function ticks(c: Pen, a: number, b: number, y: number, years: number, k: number) {
  const end = lerp(a, b, k);
  line(c, `M${a} ${y}H${end}`, blue, 2);
  for (let i = 0; i <= years; i++) {
    const x = lerp(a, b, i / years), large = i % 10 === 0;
    const h = (large ? 11 : 5) * ease(end, x - 16, 16);
    if (h) line(c, `M${x} ${y - h}v${2 * h}`, blue, large ? 3 : 1.25);
  }
}

// Four substitutions in the stabilized RSV F protein (DS-Cav1).
// Use the same exchange as the coronavirus, without implying the same sites.
function fixed(c: Pen, x: number, t: number, swap: number) {
  c.save(); c.translate(x, 176);
  const focus = oval(0, 0, 148);
  c.clip(focus);
  c.drawImage(ground("water"), -160, -160, 320, 320);
  membrane(c, { x0: -166, x1: 166, y: 108, thick: 46, t });
  c.translate(0, 105);
  c.rotate(.072 * (1 - swap) * Math.sin(5 * t));
  const shape = new Path2D("M-11 4L-14-72C-89-95-83-193-36-204Q14-227 51-191C81-154 62-85 15-72L11 4Z");
  fill(c, shape, pale(coat, .66)); line(c, shape, edge(coat), 3);
  line(c, "M0 0V-77M-36-173Q-72-101 0-98Q72-101 36-173", edge(coat), 9);
  for (const s of [-1, 1]) {
    bead(c, 36 * s, -172, 18, pale(coat, .23));
    exchange(c, 42 * s, -134, 17, s, swap);
    exchange(c, 18 * s, -101, 17, s, swap);
  }
  c.restore();
  line(c, oval(x, 176, 148), blue, 2.6);
  line(c, oval(x, 176, 153), wash(blue, .49), 1.2);
}

function years(c: Pen, t: number, p: Plan) {
  const back = ease(t, p.decades, 1.58);
  const close = ease(t, lerp(p.first, p.mouse, .19), p.mouse - p.first + .62);
  const away = ease(t, p.from, 1.28);
  const roll = ease(t, p.roll, .88);
  const lights = 30 * clamp((t - p.from - .24) / (p.thirty - p.from));
  lab(c, t, lights);
  const paper = ease(t, p.mouse - .57, 1.38);
  faded(c, paper - away, () => c.drawImage(ground(), 0, 0, W, H));
  faded(c, ease(t, p.from, .86), () => {
    const view = new Path2D("M0 0H960V324H0Z");
    c.clip(view);
    sleeve(c, roll);
  });
  faded(c, ease(t, p.mouse, .51), () => {
    mouse(c, t, lerp(229, 156, away), lerp(227, 304, away), lerp(.96, .62, away), 0);
  });
  faded(c, 1 - ease(t, p.from, .69), () => reading(c, t, p, close));
  const start = 124, end = 836;
  faded(c, back, () => ticks(c, start, end, 397, 30, 1));
  faded(c, ease(t, p.days, .53), () => {
    // The design preceded the first injection by 63 days.
    const x = end - (end - start) * 63 / (30 * 365.25);
    line(c, `M${lerp(start, x - 1, back)} 397H${lerp(end, x + 1, back)}`, red, 7);
    line(c, `M${x} 397v${-19 * back}l${-14 * back} ${-11 * back}`, red, 3);
    say(c, tr("设计用时 2 天", "2 days to design"), lerp(480, 712, back), 364,
      { size: lerp(43, 23, back), weight: 680, color: red, halo: false });
  });
  say(c, "1990", start, 446, { ...date, alpha: ease(t, p.year, .47) });
  say(c, "2020", end, 446, { ...date, alpha: ease(t, p.from, .59) });
  say(c, tr("30 年", "30 years"), 480, 445, { size: 44, weight: 720, halo: false, alpha: ease(t, p.thirty, .4) });
}

// Keep the paper in view as we come out of the night and into the muscle.
function reading(c: Pen, t: number, p: Plan, close: number) {
  const magnify = ease(t, p.mouse, .72);
  const lens = oval(675, 176, 163);
  faded(c, magnify, () => {
    enlarge(c, 361, 219, 675, 168);
    c.save(); c.clip(lens);
    c.drawImage(ground("water"), 506, 6, 338, 338);
    animalCell(c, 675, 187, 811, { shape: "muscle", t, cut: .72 });
    fill(c, lens, wash(C.paper, .39));
    c.restore();
    line(c, lens, blue, 2.5);
    line(c, oval(675, 176, 168), wash(blue, .58), 1.1);
  });
  const read = ease(t, p.read, .46);
  const step = ease(t, p.read + .38, .68) + ease(t, p.read + 1.45, .69);
  // Share each step between the reader and the slip so the triplet stays
  // in the lens. The shared slip leaves .36 pitches between triplets.
  const pitch = 25.5, left = 491 - 26 * step;
  const x = left + (1.5 + (step + 1) * 3.36) * pitch;
  const seq = "AUGGCUAACGGCUAC";
  faded(c, read, () => {
    ribosome(c, x, 220, 162, { t, seq: "" });
    // AUG GCU AAC GGC. The oldest residue stays at the free end.
    const beads = "MANG".slice(0, 2 + Math.floor(step));
    chain(c, Array.from(beads, (_, i) => [x - 24 + 8 * Math.sin(t * 2 + i), 106 - (1 + step - i) * 17]),
      9, { seq: beads, t });
  });
  const curve = (u: number): [number, number] => [lerp(93, left, close) + lerp(774, (seq.length + 4 * .36) * pitch, close) * u,
    lerp(175 + 36 * Math.cos(6 * u + t * .72), 220, close)];
  slip(c, curve, { seq, grouped: 1, t, mark: i => ({ highlight: read * clamp(1 - Math.abs(Math.floor(i / 3) - 1 - step)) }) });
}
