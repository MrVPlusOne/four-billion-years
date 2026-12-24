// One among a thousand. Follow the same slips from their first run to the
// moment one of their patterns starts filling the whole bowl.
import "./questions.css";
import { tr } from "../../i18n";
import { COPY, STEP, marks } from "../../sims/byte-soup";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { blue, depths, earth, gold, nearest, panorama, vessel } from "./soup-art";
import { experiment, size } from "./soup-model";

const { sin, cos, PI } = Math;
const ink = mix(C.membrane, C.ink, .48);
const note = { color: C.paper, halo: false, weight: 600 };
const { display, pattern, pair, first } = experiment();

function plan(m: Moments) {
  const g = (zh: string, en: string) => m("gibberish", zh, en);
  const a = (zh: string, en: string) => m("takeover", zh, en);
  // The stage starts its pan at the first sound, while a phrase that
  // begins a clause can include the preceding breath. Interpolate back
  // from one and four characters in (three and twelve in English).
  const inside = g("多少锅里", "how many of them"), later = g("里，真冒出了", "of them did something");
  return {
    asked: (4 * inside - later) / 3,
    intro: g("那些数", "Those numbers"), code: g("一个会抄自己的程序", "But could a program"),
    chance: g("碰巧自己冒出来", "with nobody teaching it"),
    year: g("二〇二四年", "In twenty twenty-four"), pot: g("煮了一锅乱码", "cooked a soup"),
    number: g("十几万段", "More than a hundred thousand"),
    pick: g("随手捞起两段", "Pick out two"), join: g("接在一起", "join them"),
    run: g("当成程序跑一遍", "run them as a program"), drop: g("再扔回去", "and throw them back in"),
    returned: g("没有谁教它们", "Nobody told them"),
    many: g("这样的锅", "They cooked a thousand"), thousand: g("煮了一千锅", "a thousand of these soups"),
    ask: g("有多少锅里", "In how many of them"), answer: m("takeover"),
    wait: a("很长一段时间", "For a long time"), sudden: a("忽然", "suddenly"),
    change: a("变了样子", "the whole soup changes"), one: a("有一段学会了", "One scrap has started"),
    all: a("转眼就铺满了", "and in no time"), remember: a("不过别忘了", "But don't forget"),
    copy: a("抄一个字的这条指令", "an instruction for copying"),
    people: a("是人事先放进去的", "people had put in"), pool: a("地球上最早的", "In the first soup on Earth"),
  };
}

type Plan = ReturnType<typeof plan>;

function glyph(c: Pen, mark: number, x: number, pitch: number, color: string) {
  c.save();
  c.translate(x, 0);
  c.scale(pitch / 20, pitch / 20);
  line(c, marks[mark], color, 1.9);
  c.restore();
}

// The perforations are the same ones as on the lecture strips. Keep the
// gold square travelling across the seam while the two halves are joined.
function tape(c: Pen, word: string, width: number, copy = 0,
  highlight?: (i: number) => string | undefined, tint = C.paper) {
  const pitch = width / 5;
  const paper = new Path2D();
  paper.roundRect(-width / 2, -pitch * .61, width, pitch * 1.22, pitch * .065);
  const detail = ease(width, 48, 31);
  fill(c, paper, copy >= 1 ? gold : mix(blue, tint, detail));
  if (copy > 0 && copy < 1) {
    c.save();
    c.clip(paper);
    c.fillStyle = gold;
    c.fillRect(-width / 2, -pitch, Math.floor(copy * 5) * pitch, pitch * 2);
    c.restore();
  }
  if (detail > 0) line(c, paper, wash(ink, .82 * detail), 1.5);
  for (let i = 0; i < 5; i++) {
    const x = pitch * (i - 2);
    if (i && detail > 0) {
      const u = x - pitch * .5;
      line(c, `M${u} ${-pitch * .6}v${pitch * 1.2}`, wash(ink, .47 * detail), 1.6);
    }
    const color = highlight?.(i);
    if (color) {
      c.fillStyle = color;
      c.fillRect(x - pitch * .48, -pitch * .57, .96 * pitch, pitch * 1.14);
    }
    if (detail > 0) for (const s of [-1, 1]) dot(c, x, s * pitch * .485, .047 * pitch * detail, ink);
    glyph(c, +word[i], x, pitch, ink);
  }
}

const places = (() => {
  const rng = brushRandom(17);
  const sites: { x: number; y: number; width: number; tilt: number; phase: number; rank: number }[] = [];
  // A lens enlarges the centre of the pot without cutting off its edge.
  // Pack the smaller strips around it, leaving room for their drift.
  const add = (x: number, y: number, width: number) => {
    const r = Math.hypot(x / 318, y / 128);
    sites.push({ x, y, width, rank: r, tilt: rng() - .5, phase: 6.28 * rng() });
  };
  add(0, 0, 158);
  for (const s of [-1, 1]) {
    add(s * 141, -2, 94);
    add(s * 58, 41, 94);
    add(s * 58, -41, 94);
  }
  for (let i = 0; sites.length < size; i++) {
    const x = (rng() - .5) * 620, y = (rng() - .5) * 248;
    const r = Math.hypot(x / 318, y / 128);
    const w = (17 + 66 * (1 - r ** 1.7)) * (.77 + .37 * rng()) / (1 + i / 2600);
    if (Math.hypot((Math.abs(x) + .52 * w) / 318, (Math.abs(y) + .2 * w) / 128) > 1) continue;
    if (sites.some(p => Math.abs(p.x - x) < .55 * (p.width + w) + 1.25 && Math.abs(p.y - y) < .18 * (p.width + w) + 1.25)) continue;
    add(x, y, w);
  }
  return sites.sort((a, b) => a.rank - b.rank);
})();

function place(i: number, t: number, near = false) {
  const p = places[i];
  if (!near) {
    const r = Math.sqrt((i + 1) / size), a = 2.4 * i + 4.68 + .047 * sin(t * .61 + p.phase);
    return { x: cos(a) * 291 * r, y: 4 + sin(a) * 115 * r,
      angle: .81 * p.tilt + .16 * sin(t + 5 * i), w: 18 + 28 * (.5 + p.tilt) };
  }
  const drift = .013 * p.width;
  return { x: p.x + drift * cos(t + p.phase), y: p.y + drift * sin(t * .74 + p.phase) + 4,
    angle: p.tilt * .11 + .024 * sin(t * .61 + p.phase), w: p.width };
}

// Introduce the three meanings on one motionless strip. Its inert
// marks will reappear in the worked example, in these same positions.
function opening(c: Pen, t: number, p: Plan) {
  const word = "50124";
  const groups = [
    { at: p.intro, marks: [COPY], name: tr("抄一格", "Copy one square") },
    { at: p.code, marks: [STEP], name: tr("挪一格", "Move along one") },
    { at: p.chance, marks: [5, 2, 4], name: tr("没有意思", "Do nothing") },
  ];
  const strengths = groups.map(({ at }, i) => during(t, at, (groups[i + 1]?.at ?? p.year) + .44, .44));
  c.save();
  c.translate(480, 184);
  tape(c, word, 780, 0, i => {
    const group = groups.findIndex(g => g.marks.includes(+word[i]));
    return wash(gold, strengths[group]);
  });
  c.restore();
  groups.forEach((group, i) => faded(c, ease(t, group.at, .44), () => {
    for (const [j, mark] of group.marks.entries()) {
      c.save();
      c.translate(194 + i * 286 + (j - (group.marks.length - 1) / 2) * 62, 337);
      glyph(c, mark, 0, 76, gold);
      c.restore();
    }
    say(c, group.name, 194 + i * 286, 398, { ...note, size: 30 });
  }));
}

// The same draw stays in view from the lift until it drops back in.
// Slow down over the one write in the trace. A copy of the diamond
// crosses the seam while the triangle is still lit.
function pairInAir(c: Pen, t: number, p: Plan, y: number, scale: number) {
  const { a, b, round, result } = pair;
  const before = display[round];
  const release = lerp(p.drop, p.returned, .53);
  const land = p.returned + .82;
  const lift = through(t, [p.pick, 0], [p.join, 1], [release + .36, 1], [land, 0]);
  if (lift <= 0) return;
  const joined = ease(t, p.join, p.run - p.join) - ease(t, release, .47);
  const run = clamp((t - p.run) / (release - p.run));
  const read = through(run, [0, 0], [.1, 1], [.51, 1], [.6, 2], [.64, 2]) + 7 * clamp((run - .64) / .36);
  const fly = clamp((run - .107) / .4);
  const width = 380 + joined * 34, pitch = width / 5, height = 123;
  // Let the duplicate emerge from under the source. Neither the mark
  // being read nor the seam is ever covered by the moving paper.
  if (fly > 0 && fly < 1) {
    c.save();
    const across = .5 - .5 * cos(PI * fly);
    c.translate(480 + (across - .9) * width, height + 104 * (1 - (2 * fly - 1) ** 4));
    fill(c, "M-38 -36h76v72h-76Z", gold);
    glyph(c, +before[a][0], 0, pitch, ink);
    c.restore();
  }
  for (const [i, slot] of [a, b].entries()) {
    const u = place(slot, t), side = i ? 1 : -1;
    const x = 480 + lerp(scale * u.x, side * (width / 2 + 44 * (1 - joined)), lift);
    const h = lerp(y + scale * u.y, height, lift) - 27 * sin(PI * lift);
    c.save();
    c.translate(x, h);
    c.rotate(lerp(u.angle, 0, lift));
    const word = i && fly === 1 ? result : before[slot];
    const w = lerp(u.w * scale, width, lift);
    tape(c, word, w, 0, j => {
      const index = 5 * i + j;
      if (run > 0 && run < 1 && index === Math.round(read)) return gold;
      if (before[slot][j] !== word[j]) return wash(C.reporterA, .4 * lift);
    }, i ? C.water : C.paper);
    c.restore();
  }
  faded(c, ease(joined, .84, .16), () => {
    line(c, "M480 69V177", ink, 16);
    line(c, "M480 69V177M462 72H498M462 174H498", gold, 8);
  });
  say(c, tr("接在一起", "Joined here"), 480, 43,
    { ...note, size: 28, alpha: during(t, p.join, release + .31, .33) });
}

function content(c: Pen, t: number, round: number, near: boolean, except: number[]) {
  const tick = Math.floor(round);
  const a = display[tick], b = display[Math.min(display.length - 1, tick + 1)];
  if (!near) depths(c, t);
  for (let i = 0; i < places.length; i++) {
    if (except.includes(i)) continue;
    const point = place(i, t, near);
    const from = Number(a[i] === pattern), to = Number(b[i] === pattern);
    const k = ease(round - tick, 0, 1), lit = lerp(from, to, k);
    const w = point.w;
    faded(c, lerp(near ? .48 + .35 * Math.min(1, w / 80) : .67 + .29 * sin(i * 13.4), 1, lit), () => {
      c.translate(point.x, point.y);
      c.rotate(point.angle * (1 - lit * .87));
      const n = Math.floor(k * 5);
      const word = to && !from ? pattern.slice(0, n) + a[i].slice(n) : k < .5 ? a[i] : b[i];
      tape(c, word, w, lit);
      if (to && !from && near) line(c, `M${w * (k - .5)} ${-w * .14}v${w * .28}`, C.paper, 3);
    });
  }
}

function pots(c: Pen, t: number, p: Plan) {
  const up = ease(t, p.pot, 1.05);
  const desk = ease(t, p.pick - 1.13, 1.51) - ease(t, p.returned + .34, 1.65);
  const away = ease(t, p.many, p.ask - p.many);
  const close = ease(t, Math.max(p.answer + 2, p.wait), 1.87);
  const far = away - close;
  const horizon = ease(away, .54, .46) * (1 - ease(close, .33, .46));
  // Counter the stage pan on the ranks of pots so the many small rims
  // never sweep sideways. The number travels with the question.
  const room = ease(t, p.asked, .7) * (1 - ease(t, p.answer - .1, .6));
  c.save();
  c.translate(212 * room, 0);
  faded(c, horizon, () => panorama(c, t, p.answer));
  const scale = lerp(lerp(1, .86, desk) + .39 * close, nearest.w / 860, far);
  const y = lerp(lerp(229, 405, desk) + 38 * (1 - up), nearest.y, away) - 185 * ease(close, .03, .73);
  const before = through(t, [p.run, pair.round], [p.returned, pair.round + 1],
    [p.many, 14], [p.wait, 21], [p.sudden, first - 1]);
  // Hold at the first two gold strips until they have settled back in
  // the pot. Reserve the whole next phrase for the spread out to the rim.
  const focus = ease(t, p.sudden + .41, p.change - p.sudden) - ease(t, p.one - .48, .93);
  const round = t < p.sudden ? before : through(t,
    [p.sudden, first - 1], [p.sudden + .41, first], [p.one - .48, first + 1],
    [p.one + .45, first + 1], [p.all, 81], [p.remember - .38, display.length - 1]);
  const lifted = t > p.pick && t < p.returned + .82;
  const twins = focus > 0 && t >= p.sudden;
  faded(c, 1 - ease(far, .87, .13), () => {
    c.translate(480, y);
    c.scale(scale, scale);
    vessel(c);
    content(c, t, round, close > 0, lifted ? [pair.a, pair.b] : twins ? [0, 1] : []);
  });
  // Let the stage's pale paper arrive just ahead of its dark question.
  faded(c, ease(t, p.asked, .31) * (1 - ease(t, p.answer + .22, .35)), () => {
    const paper = c.createLinearGradient(385, 0, 491, 0);
    paper.addColorStop(0, wash(C.paper, 0));
    paper.addColorStop(1, C.paper);
    c.fillStyle = paper;
    c.fillRect(385, 0, 575, 540);
  });
  // Move the denominator ahead of the incoming paper. Leave it in
  // view as the numerator joins it, clear of the receding paper.
  const aside = ease(t, p.asked, .42) * (1 - ease(t, p.answer + .15, .56));
  const lit = ease(t, p.answer + .06, .52);
  const count = ease(t, p.thousand, .56) * horizon * (1 - ease(close, .08, .28));
  const x = 480 - 212 * aside + 83 * lit;
  const w = say(c, "1,000", x, 57, { ...note, alpha: count, size: 45, color: mix(C.paper, gold, lit) });
  say(c, "≈ 400 /", x - w / 2 - 11, 57, { ...note, align: "right", alpha: lit * count, size: 45, color: gold });
  c.restore();
  if (lifted) pairInAir(c, t, p, y, scale);
  say(c, tr("131,072 段", "131,072 scraps"), 480, 52,
    { ...note, size: 37, alpha: during(t, p.number, p.pick, .37) });
  if (twins) firstCopy(c, t, p, focus, y, scale);
}

// The two enlarged strips occupy the first two places in the same pot.
// Ease them back to those places so the next copies visibly start there.
function firstCopy(c: Pen, t: number, p: Plan, focus: number, y: number, scale: number) {
  fill(c, "M0 0H960V540H0Z", wash(C.ink, .7 * focus));
  const target = display[first][1];
  const start = p.change + .46;
  const write = 5 * clamp((t - start) / (p.one - .57 - start));
  const n = Math.floor(write), pitch = 112;
  for (const i of [0, 1]) {
    const u = place(i, t, true);
    c.save();
    c.translate(480 + u.x * scale * (1 - focus), lerp(y + scale * u.y, i ? 347 : 158, focus));
    c.rotate(u.angle * (1 - focus) * (i && write === 0 ? 1 : .13));
    const w = lerp(u.w * scale, pitch * 5, focus);
    if (i) tape(c, pattern.slice(0, n) + target.slice(n), w, write / 5);
    else tape(c, pattern, w, 1);
    c.restore();
  }
  if (write <= 0 || write >= 5) return;
  c.save();
  c.beginPath();
  c.rect(0, 202, 960, 222);
  c.clip();
  c.translate(480 + pitch * (n - 2), lerp(158, 347, write - n));
  fill(c, "M-54 -58H54V58H-54Z", gold);
  glyph(c, +pattern[n], 0, pitch, ink);
  c.restore();
}

// A pen, with the same brass nib as the one on Mitchell's desk.
function pen(c: Pen, x: number, y: number) {
  c.save();
  c.translate(x, y);
  c.rotate(.65);
  line(c, "M0 -85V-450", C.machine, 44);
  line(c, "M0 -85V-450", C.ink, 39);
  line(c, "M-9 -101V-450", wash(C.water, .47), 3);
  const nib = "M-15 -75L-21 -42L0 0L21 -42L15 -75Z";
  fill(c, nib, gold);
  line(c, nib, ink, 2);
  dot(c, 0, -38, 4.2, C.ink);
  line(c, "M0 -38V0", C.ink, 2);
  line(c, "M-22 -77H22M-22 -86H22", gold, 4);
  c.restore();
}

// It was the meaning of a single mark that people wrote into the rules.
// Keep the instruction on a page of its own, outside the evolving strip.
function rule(c: Pen, t: number, p: Plan) {
  const name = ease(t, p.copy, .46), write = ease(t, p.people, 1.1);
  const enter = ease(t, p.remember, .84);
  const page = cached("instruction", () => plate(800, 355, q => {
    const paper = new Path2D("M12 36Q217 5 402 21C564 35 711 34 789 16L785 307Q615 335 420 317Q148 301 8 329Z");
    fill(q, paper, C.paper);
    q.clip(paper);
    bloom(q, 688, 298, 266, 171, C.energy, .16, 61);
    bloom(q, 100, 61, 188, 150, C.machine, .19, 17);
    line(q, "M32 84Q216 66 405 77T768 70M34 273Q187 257 422 270T766 260", wash(ink, .27), 1.6);
    grain(q, paper, .29);
  }));
  c.save();
  c.translate(480, 269 + 30 * (1 - enter));
  c.rotate(-.019 * (1 - enter));
  c.drawImage(page, -400, -174, 800, 355);
  const triangle = "M0 -60L60 50H-60Z";
  c.translate(-228, 0);
  line(c, triangle, wash(ink, .62), 5);
  drawn(c, triangle, 372, write, ink, 14);
  line(c, "M136 -13H205M136 12H205", wash(C.ink, name), 9);
  say(c, tr("抄一个字", "Copy one letter"), 395, 1,
    { size: tr("zh", "en") === "zh" ? 62 : 43, weight: 650, alpha: name, halo: false });
  faded(c, 1 - ease(t, p.people + 1.25, .66), () => {
    const k = write * 3, lift = (1 - enter) + ease(t, p.people + 1.15, .74);
    const u = k < 1 ? 60 * k : k < 2 ? 60 - (k - 1) * 120 : 60 * (k - 3);
    const v = k < 1 ? -60 + 110 * k : k < 2 ? 50 : 50 - 110 * (k - 2);
    pen(c, u + lift * 72, v - lift * 117);
  });
  c.restore();
}

export function paint(c: Pen, t: number, m: Moments) {
  c.canvas.classList.add("duet-question");
  const p = plan(m);
  c.drawImage(ground("night"), 0, 0, 960, 540);
  const bowl = ease(t, p.pot, .92), book = ease(t, p.remember, .59);
  const real = ease(t, p.pool, 1.13);
  faded(c, 1 - bowl, () => opening(c, t, p));
  faded(c, bowl * (1 - book), () => pots(c, t, p));
  faded(c, ease(book, 0, .7), () => c.drawImage(ground("night"), 0, 0, 960, 540));
  faded(c, book * (1 - real), () => rule(c, t, p));
  faded(c, real, () => earth(c, t, t - p.pool));
  const trial = ease(t, p.year, .47);
  faded(c, 1 - trial, () => {
    fill(c, "M38 22H218V64H38Z", wash(C.ink, .95));
    say(c, tr("小模型", "Small model"), 128, 44, { ...note, size: 24 });
  });
  faded(c, trial * (1 - real), () => {
    const tab = new Path2D();
    tab.roundRect(286, 444, 388, 42, 6);
    fill(c, tab, wash(C.paper, .94));
    say(c, tr("2024 年的实验，画面从简", "A 2024 experiment, simplified"), 480, 465, {
      size: 24, weight: 640, halo: false, color: C.ink,
    });
  });
}
