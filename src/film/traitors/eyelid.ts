import { lang, tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { cells } from "../../sims/tissue-patch";
import { nucleus } from "../cells";
import { oval, stain } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, during, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import { eye } from "./eyelid-art";
import { divideSite } from "./division";

function plan(m: Moments) {
  const e = (zh: string, en: string) => m("eyelid", zh, en);
  const p = (zh: string, en: string) => m("patchwork", zh, en);
  const s = (zh: string, en: string) => m("samehouse", zh, en);
  return {
    start: m("eyelid"), fine: e("没病没痛", "Nothing's wrong"),
    year: e("二〇一五年", "In twenty fifteen"), look: e("仔细查了", "a close look"),
    ask: e("有多大一部分", "How many of those cells"), pause: m.end("eyelid"),
    answer: m("patchwork"), patches: p("一小块", "A little patch here"),
    there: p("一小块，像", "a little patch there"), quilt: p("像一床", "like an old quilt"),
    safe: p("先别害怕", "But don't be alarmed"), mistake: p("因为光错一处", "One mistake"),
    locks: p("得撬开", "There are several locks"),
    stop: p("一把，管什么时候停", "One decides when to stop"), die: p("一把，管什么时候死", "One decides when to die"),
    stay: p("一把，管待在原地", "One keeps you"),
    houses: m("samehouse"),
    left: s("左边这一家", "the family on the left"), right: s("右边那一家", "the family on the right"),
    other: s("撬开了另一把", "has broken another"), separate: s("凑在一起", "that doesn't add"),
    single: s("得是已经", "The family that broke"), next: s("又撬开了", "has to break the next"),
    tumors: s("常见的肿瘤", "Common tumors"), two: s("两把到", "two and eight"),
    eight: s("八把", "eight broken"), why: s("所以", "That's why"), decades: s("几十年", "decades"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const zoom = through(t, [p.start, 1], [p.fine, 1.26], [p.year, 1.43], [p.look, 1.55], [p.ask, 1.85]);
  const lens = clamp((t - p.look) / (p.ask - p.look));
  const paper = ease(t, p.answer, 1.39);
  if (paper < 1) eye(c, t - p.start, 1, zoom);
  faded(c, lerp(.65 * ease(lens, .13, .82), 1, paper), () => c.drawImage(ground(), 0, 0, 960, 540));
  if (lens <= 0) return;

  const v = view(t, p, lens);
  const { x, y, radius, wide } = v;
  c.save();
  if (wide < 1) {
    const circle = oval(x, y, radius);
    line(c, circle, wash(C.paper, ease(lens, 0, .14)), 11);
    line(c, circle, wash(C.ink, ease(lens, 0, .14) * (1 - paper)), 3);
    c.clip(oval(x, y, radius - 5));
    faded(c, ease(lens, .09, .19) * (1 - paper), () => c.drawImage(ground("water"), 0, 0, 960, 540));
  }
  faded(c, ease(lens, .13, .23), () => quilt(c, t, v));
  c.restore();
  const fraction = ease(t, p.answer + .59, .51) * (1 - ease(v.isolate, 0, .22));
  const caption = during(t, p.answer + .44, p.mistake + .19, .6);
  say(c, tr("四位中老年人的", "Eyelids of four"), 135, 173, { size: 24, weight: 630, alpha: caption });
  say(c, tr("眼皮", "older people"), 135, 206, { size: 24, weight: 630, alpha: caption });
  say(c, "≈ 1/4", 135, 285, { size: 62, weight: 710, alpha: fraction, halo: false, color: mix(coral, C.ink, .32) });
  if (t >= p.locks) families(c, t, p, v.pair, v.single);
}

function view(t: number, p: Plan, lens: number) {
  const wide = ease(t, p.answer, p.patches + .3 - p.answer);
  const radius = 21 + 212 * ease(lens, .12, .84) + 525 * wide;
  const pitch = through(t, [p.look, 109], [p.ask, 128], [p.pause, 92], [p.answer, 88],
    [p.patches + .3, 46], [p.safe, 46], [p.mistake, 46.5], [p.locks, 68],
    [p.houses, 68], [p.left, 89], [p.single, 89], [p.next, 86], [p.why, 84]);
  const isolate = ease(t, p.mistake, p.locks - p.mistake);
  const pair = ease(t, p.houses, p.left - p.houses), single = ease(t, p.single, Math.min(2, p.next - p.single));
  const x = lerp(480 + 122 * wide, 480 + 2 * pitch * (1 - pair + single), isolate);
  const y = lerp(270, 470 + pair * 3 - single * 28, isolate);
  const reveal = clamp((t - p.answer - .65) / Math.max(.65, p.patches - p.answer - .65));
  const here = during(t, p.patches, p.there + .21), there = during(t, p.there, p.quilt + .4);
  return { x, y, wide, pitch, radius, reveal, here, there, isolate, pair, single,
    next: t - p.next, afternoon: Math.max(0, t - p.tumors) };
}
type View = ReturnType<typeof view>;

// Plan view. The side-on skin cell is flat, but the faces of its neighbours
// interlock. Use the hexagonal sheet from the tissue close-up, with a common
// displacement of every shared vertex so the seams still fit.
// Illustrative clone boundaries. Of 185 cells, 46 carry a change. We follow
// the two near the centre. No growth rates or ages are inferred from this map.
const field = [
   "........ee...",
  "..ccc.........",
 "...c...........",
  "............gg",
 ".dd.aa...b..g..",
  "..d.aaa.bbb...",
 "....aaa.bb...i.",
  "hh..aaa.bb...i",
 ".h...a.........",
  "......k....ll.",
 "......kk...ll..",
  "...j...k......",
   ".............",
];
const amber = mix(C.energy, C.proton, .39), coral = mix(C.selfish, C.proton, .17);
const dyes = [amber, coral, mix(C.selfish, C.energy, .46), mix(C.proton, C.selfish, .39)];
const sea = mix(C.ok, C.membrane, .33);
const spacing = Math.sqrt(.75);

function tile(x: number, y: number) {
  const corners = Array.from({ length: 6 }, (_, i) => {
    const a = i * Math.PI / 3;
    const u = x + Math.sin(a) / Math.sqrt(3), v = y - Math.cos(a) / Math.sqrt(3);
    return [100 * (u - x) + 8 * Math.cos(3.17 * u + 4.38 * v) + 6 * Math.sin(2.2 * v),
      100 * (v - y) + 8 * Math.sin(4.09 * u - 3.17 * v) + 5 * Math.cos(1.61 * u)];
  });
  const path = new Path2D();
  for (let i = 0; i < 6; i++) {
    const [x, y] = corners[i], [u, v] = corners[(i + 1) % 6];
    if (!i) path.moveTo(lerp(x, u, .19), lerp(y, v, .19));
    path.lineTo(lerp(x, u, .81), lerp(y, v, .81));
    const [p, q] = corners[(i + 2) % 6];
    path.quadraticCurveTo(u, v, lerp(u, p, .19), lerp(v, q, .19));
  }
  path.closePath();
  return { body: path, corners };
}

const skin = cells.filter(({ q, r }) => Math.abs(r) <= 6 && Math.abs(q + r / 2) <= 7)
  .map(({ q, r }, i) => {
    const x = q + r / 2, y = r * spacing, row = field[r + 6];
    const clone = row[x + (row.length - 1) / 2];
    const id = clone.charCodeAt(0) - 97;
    const pigment = dyes[id % 4];
    const phase = i * 2.67;
    return { x, y, r, clone, id, pigment, phase, ...tile(x, y) };
  });

function quilt(c: Pen, t: number, v: View) {
  for (const cell of skin) {
    const { x, y, r, clone, id } = cell;
    if (Math.hypot(x, y) > v.radius / v.pitch + .85) continue;
    const cx = v.x + x * v.pitch, cy = v.y + y * v.pitch;
    if (cx < -v.pitch || cx > 960 + v.pitch || cy < -v.pitch || cy > 540 + v.pitch) continue;
    const focus = clone === "a" ? 1 : clone === "b" ? v.pair * (1 - v.single) : 0;
    const alpha = lerp(1, lerp(.16 * ease(cy, 255, 140), 1, focus), v.isolate);
    if (alpha < .005) continue;
    const show = id < 0 ? 0 : ease(v.reveal, .035 * id, .6);
    const founder = r === 0 && x === -2;
    const child = r === -1 && Math.abs(x + 2) === .5;
    const birth = child ? clamp((v.next - (x > -2 ? .51 : 1.29)) / .88) : 0;
    c.save();
    c.globalAlpha *= alpha;
    c.translate(cx, cy);
    c.scale(v.pitch / 100, v.pitch / 100);
    divideSite(c, cell.body, cell.corners, x > -2 ? 3 : 2, .5 - .5 * Math.cos(Math.PI * birth),
      (daughter, dx, dy, size) => drawCell(c, cell, t, v, show,
        daughter ? 1 : founder ? ease(v.next, 0, .52) : 0, dx, dy, size));
    c.restore();
  }

  const birth = during(v.next, -.42, 2.1, .54);
  faded(c, birth, () => {
    const x = v.x - 2 * v.pitch;
    line(c, oval(x, v.y, v.pitch * .55), C.paper, 7);
    ring(c, x, v.y, v.pitch * .55, v.pitch * .55, ease(v.next, -.42, .53), C.ink);
  });
}

function drawCell(c: Pen, cell: typeof skin[number], t: number, v: View, show: number, double: number,
  dx: number, dy: number, size: number) {
  const { pigment, x, y, body, phase } = cell;
  const nuclei = cached("skin-nucleus", () => plate(64, 64, p => nucleus(p, 32, 32, 59)));
  const tint = show ? mix(pigment, C.selfish, double) : sea;
  const hue = mix(sea, tint, show);
  const point = cell.clone === "a" ? v.here : cell.clone === "b" ? v.there : 0;
  const pale = .7 + .05 * Math.cos(phase) - show * .42 - double * .2 - .15 * point;
  fill(c, body, mix(hue, C.water, pale));
  if (v.afternoon > 0) {
    const angle = v.afternoon * 2.49 - (v.x + v.pitch * x - .58 * (v.y + v.pitch * y)) / 89;
    const strength = ease(v.afternoon, 0, 1.4) * Math.sin(angle);
    fill(c, body, wash(strength > 0 ? C.paper : C.membrane, .26 * Math.abs(strength)));
  }
  c.save();
  c.clip(body);
  c.rotate(phase);
  stain(c, 95, 95);
  c.restore();
  line(c, body, mix(hue, C.ink, .27), 1.5 + 58 / v.pitch + 3.4 * point);
  line(c, body, wash(C.paper, .63), 42 / v.pitch);
  c.translate(dx, dy);
  c.scale(size, size);
  c.translate(6 * Math.cos(phase) + 2.3 * Math.sin(.9 * t + phase), 6 * Math.sin(phase) + 1.7 * Math.cos(t + phase));
  c.rotate(phase + .12 * Math.sin(.68 * t + phase));
  c.drawImage(nuclei, -21, -17, 42, 34);
  faded(c, show, () => {
    const mark = new Path2D();
    mark.ellipse(0, 0, 20, 16, 0, 0, Math.PI * 2);
    fill(c, mark, wash(mix(hue, C.ink, .52), .7));
    line(c, mark, mix(hue, C.ink, .55), 2.4);
    dot(c, -7 * double, 0, 6, C.paper);
    faded(c, double, () => dot(c, 7, 0, 6, C.paper));
  });
}

function families(c: Pen, t: number, p: Plan, pair: number, single: number) {
  const second = ease(t, p.next, .8);
  const other = ease(t, p.other, .73);
  const labels = [tr("该停就停", "Stops in time"), tr("该死就死", "Dies when it should"), tr("待在原地", "Stays put")];
  const broken = [tr("停不下来", "Won't stop"), tr("死不掉", "Won't die"), tr("到处跑", "Wanders off")];
  const beats = [p.stop, p.die, p.stay];
  const range = ease(t, p.tumors, p.two - p.tumors + .37);
  const both = pair * (1 - single);
  const beside = ease(pair, .9, .1) * (1 - ease(single, 0, .22));
  const gap = lerp(271, 110, pair) + single * 41;
  const left = 480 - 190 * both;
  const size = lerp(.70, .5, pair) + .033 * single;
  const y = lerp(159, 126, pair);
  const count = ease(t, p.separate, .39);
  const right = ease(t, p.right, .61);
  const offset = lang() === "zh" ? 58 : 0;
  for (let i = 0; i < 3; i++) {
    const x = lerp(left + gap * (i - 1), 275 + offset, i === 1 ? range : 0);
    const alpha = ease(t, p.locks + .14 * i, .53) * (i === 1 ? 1 : 1 - ease(range, 0, .27));
    const named = ease(t, beats[i], .44);
    const example = ease(t, beats[i] + .57, .55);
    const lift = 9 * Math.sin(Math.PI * example);
    const unlock = i === 0 ? example : Math.max(i === 1 ? second : 0, example * (1 - ease(pair, 0, .5)));
    faded(c, alpha * (1 - .32 * right * (1 - count)), () => {
      lock(c, x, y - lift + 10 * range, size, unlock, i === 1 ? C.selfish : amber);
      const plain = named * (1 - ease(pair, 0, .32));
      say(c, labels[i], x, 222, { alpha: plain, weight: 590, size: 23 });
      say(c, "↓", x, 250, { alpha: plain * example, weight: 690, size: 22 });
      say(c, broken[i], x, 279, { alpha: plain * example, weight: 690, size: 26 });
    });
    faded(c, beside * (.42 + .58 * right), () =>
      lock(c, 670 + 110 * (i - 1), 132, .51, i === 1 ? other : 0, coral));
  }
  say(c, tr("举个例子", "An example"), 116, 199, {
    size: 23, weight: 620, alpha: during(t, p.houses, p.tumors, .6) * ease(pair, .61, .36),
  });
  const text = { size: 24, weight: 640 };
  say(c, broken[0], left, 232, { ...text, alpha: ease(pair, .3, .27) * (1 - ease(single, 0, .48)) });
  say(c, broken[1], 670, 232, { ...text, alpha: beside * ease(other, .51, .49) });

  const numeral = { size: 43, weight: 720, halo: false };
  say(c, "1", 670, 188, { ...numeral, alpha: count * beside });
  say(c, "1", left, 188 + 13 * single, { ...numeral, alpha: count * (1 - ease(second, 0, .44)) });

  // The second lock and its count stay in view. The count widens to
  // a range across tumours, not a prediction for this particular patch.
  const raise = ease(range, .57, .43);
  const eight = ease(t, p.eight, .49), years = ease(t, p.decades, .5);
  say(c, "2", lerp(left, 388 + offset, raise), lerp(201, 126, raise),
    { ...numeral, size: 43 + 29 * raise, alpha: ease(second, .46, .54) });
  faded(c, eight, () => {
    say(c, "–", 441 + offset, 126, { ...numeral, size: 65 });
    say(c, "8", 494 + offset, 126, { ...numeral, size: 72 });
    say(c, tr("把锁", "broken locks"), 543 + offset, 131, { ...numeral, align: "left", size: 31, weight: 610 });
  });
  say(c, tr("几十年", "Decades"), 542, 206,
    { ...numeral, size: 34, weight: 670, alpha: years });
}

const brass = mix(C.energy, C.ink, .36), light = mix(C.energy, C.paper, .61);
const iron = mix(C.machine, C.ink, .54);

function casing(c: Pen, colour: string) {
  c.translate(90, 70);
  const body = new Path2D("M-83 -39Q-83 -54 -68 -54H68Q83 -54 83 -39L81 34Q81 49 64 53Q0 67 -64 53Q-81 49 -81 34Z");
  fill(c, body, colour);
  c.save();
  c.clip(body);
  bloom(c, -39, -41, 75, 64, C.paper, .39, 58);
  bloom(c, 58, 38, 91, 53, C.ink, .28, 39);
  line(c, body, wash(C.ink, .25), 10);
  for (let i = 0; i < 32; i++) line(c, `M${-25 + 4 * i} 19l-18 27`, wash(C.ink, .34), .77);
  grain(c, body, .77);
  c.restore();
  line(c, body, C.ink, 2.7);
  for (const d of ["M-80 -34H80", "M-78 32Q0 54 78 32"]) {
    line(c, d, C.ink, 7);
    line(c, d, brass, 4.4);
    line(c, d, light, 1.25);
  }
  for (const x of [-65, 65]) for (const y of [-18, 18]) {
    dot(c, x, y, 4.8, iron);
    dot(c, x, y - .7, 3.4, light);
    line(c, `M${x - 2.5} ${y + 1.3}l5 -4`, brass, 1.6);
  }
  const escutcheon = new Path2D("M-33 -25Q0 -38 33 -25L31 9Q28 26 0 36Q-28 26 -31 9Z");
  fill(c, escutcheon, mix(light, C.energy, .25));
  line(c, escutcheon, C.ink, 2.5);
  line(c, "M-28 -21Q0 -32 28 -21L26 9Q23 23 0 31Q-23 23 -26 9Z", brass, 1.1);
  dot(c, 0, -6, 11.2, C.ink);
  fill(c, "M-5 -4L-9 20H9L5 -4Z", C.ink);
}

function bow(c: Pen) {
  c.translate(63, 154);
  const d = new Path2D("M-54 -49V-85A54 54 0 0 1 54 -85V-6H32V-85A32 32 0 0 0 -32 -85V-49Q-43 -41 -54 -49Z");
  fill(c, d, mix(C.machine, C.dead, .3));
  c.save();
  c.clip(d);
  bloom(c, 40, -92, 37, 88, iron, .61, 16);
  line(c, "M-48 -55V-85A48 48 0 0 1 48 -85V-33", wash(C.water, .73), 6);
  line(c, "M-36 -49V-85A36 36 0 0 1 36 -85V-34M-51 -57L-31 -54", iron, 2.4);
  for (let i = 0; i < 17; i++) line(c, `M36 ${-137 + i * 4}l21 11`, wash(C.ink, .55), .9);
  grain(c, d, .74);
  c.restore();
  line(c, d, C.ink, 3);
}

/** The shackle lifts clear of the left socket, then pivots on the right post. */
function lock(c: Pen, x: number, y: number, scale: number, open: number, pigment: string) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.save();
  c.translate(43, -59 - ease(open, 0, .65) * 22);
  c.rotate(.47 * ease(open, .22, .78));
  c.drawImage(cached("bow", () => plate(126, 150, bow)), -106, -95, 126, 150);
  c.restore();
  const metal = (ink: string) => c.drawImage(cached("case" + ink, () => plate(180, 140, p => casing(p, ink))), -90, -70, 180, 140);
  if (open < 1) metal(mix(C.ok, C.machine, .67));
  faded(c, open, () => metal(pigment));
  c.restore();
}
