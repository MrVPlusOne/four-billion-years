// Weight in the STEP 1 extension. Keep the last day of treatment fixed
// on the page while the follow-up year unfolds to its right.
import { tr } from "../../i18n";
import { bloom, disc, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { flame } from "../battery/peanut-art";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { syringe } from "../learning/memory-art";
import { watch } from "../origami/poses-art";
import { BRAIN, brain } from "../replicators/blindspot-art";
import { rice } from "../shuffle/pots-art";
import { peptide } from "./borrow-art";

const blue = mix(C.membrane, C.ink, .43), ochre = mix(C.proton, C.energy, .21);
const rust = mix(ochre, C.ink, .39), steel = mix(C.machine, C.ink, .55);
const label = { size: 24, weight: 600 };
const { sin, cos, PI } = Math;

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("stopping", zh, en);
  return {
    shots: at("大家打了", "people took the shots"), coach: at("还有人指导", "with coaching"),
    exercise: at("怎么动", "exercise"), loss: at("平均瘦了", "and lost"), percent: at("百分之十七", "seventeen percent"),
    study: at("另有人", "Another study"), less: at("主要是因为吃得少了", "People ate less"),
    rest: at("坐着不动", "At rest"), burn: at("并没有变多", "didn't burn"),
    trial: at("回到前一项试验", "In that first trial"), stop: at("针停了", "the shots then stopped"),
    both: at("指导也停了", "and so did the coaching"), year: at("一年以后", "A year later"),
    back: at("平均回来了", "two thirds"), fraction: at("三分之二", "two thirds"),
    start: at("原来一百斤的", "From a hundred"), low: at("先到八十三", "down to eighty-three"),
    high: at("再回到九十四", "and back up to ninety-four"), gap: at("比最开始", "That's still"),
    drug: at("药把一句话", "The drug"), loud: at("声音调大了", "turns up the volume"),
    brain: at("可脑子管体重", "But your brain"), dial: at("有点像空调", "a bit like a thermostat"),
    setting: at("有它自己想守的", "with a setting"), quiet: at("声音一停", "When the message stops"),
    pull: at("它就可能往回拉", "it can pull you back"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  // Give each result a full reading even in the shorter Chinese clauses.
  const other = ease(t, Math.max(p.study, p.percent + 2), .64) * (1 - ease(t, Math.max(p.trial, p.burn + 2), .52));
  const message = ease(t, p.drug, .68);
  c.drawImage(ground(), 0, 0, W, H);
  faded(c, (1 - other) * (1 - message), () => {
    faded(c, ease(t, p.loss, .6), () => trial(c, t, p));
    faded(c, 1 - ease(t, p.year, .57), () => treatment(c, t, p));
  });
  faded(c, other, () => intake(c, t, p));
  faded(c, message, () => feedback(c, t, p));
}

function bowl(c: Pen, t: number, x: number, y: number, scale: number, less = 0) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  // Lower just the mound past the lip, leaving some rice above the rim.
  if (less > 0) {
    c.save();
    c.clip(new Path2D("M-170 0A170 45 0 0 1 170 0V162H-170Z"));
    c.translate(0, -267);
    rice(c, 0, t, false);
    c.restore();
    c.clip(new Path2D("M-153 0C-99 54 112 54 153 0V-230H-153Z"));
    c.translate(0, 39 * less);
    c.clip(new Path2D("M-151 10Q-151 -21 -126 -33Q-117 -56 -94 -61V-230H103V-66Q120 -61 135 -38Q154 -28 152 10V50H-151Z"));
  }
  c.translate(0, -267);
  rice(c, 0, t, true);
  c.restore();
}

// Put both interventions beside the same date. Each one goes quiet
// separately as it is named, before the line resumes.
function treatment(c: Pen, t: number, p: Plan) {
  const pair = ease(t, p.coach, 1.03), small = ease(t, p.loss - .42, 1.47);
  const stop = ease(t, p.stop, .57), both = ease(t, p.both, .57);
  const x = lerp(154 - 84 * pair, 604, small), arc = sin(PI * small);
  const y = lerp(372 - 61 * pair, 135, small) - 66 * arc;
  const size = lerp(1.27 - .44 * pair, .5, small);
  const style = { ...label, size: 27 - 3 * small };
  syringe(c, x, y, size, .46 * ease(t, p.shots, 1.6), -.39 + .16 * small + .09 * arc);
  const nameX = lerp(480 - 220 * pair, 733, small), nameY = lerp(436 - 34 * pair, 174, small);
  say(c, tr("打针", "Shots"), nameX, nameY,
    { ...style, alpha: ease(t, p.shots) * (1 - ease(stop, 0, .48)) * (1 - ease(arc, 0, .28)) });
  faded(c, ease(t, p.coach + .57, .54), () => {
    const bx = lerp(637, 692, small), by = lerp(222, 286, small), r = .88 - .41 * small;
    const clock = Math.min(t, p.both);
    bowl(c, clock, bx, by, r);
    faded(c, ease(t, p.exercise, .54), () => watch(c, bx + 172 * r, by + 54 * r, r * .6, clock / 25));
    say(c, tr("饮食和运动指导", "Food & exercise coaching"), lerp(686, 733, small), lerp(402, 390, small),
      { ...style, alpha: ease(t, p.exercise, .45) * (1 - ease(both, 0, .48)) });
  });
  for (const [k, y, top, text] of [[stop, 174, 0, tr("停针", "Shots stopped")], [both, 390, 184, tr("停止指导", "Coaching stopped")]] as const) {
    faded(c, k, () => {
      // Veil the finished drawings together so the bowl never shows through the watch.
      faded(c, .75, () => {
        c.clip(new Path2D(`M555 ${top}H920V${y - 16}H555Z`));
        c.drawImage(ground(), 0, 0, W, H);
      });
      const width = say(c, text, 733, y, { ...label, weight: 700, alpha: ease(k, .32, .68) });
      line(c, `M${turn} ${y}H${719 - width / 2}`, C.inkSoft, 1.7);
      dot(c, turn, y, 4, C.ink);
    });
  }
}

// Blundell et al. measured intake and resting energy use separately.
// The dashed contours keep the comparison in view as the portion changes.
function intake(c: Pen, t: number, p: Plan) {
  const less = ease(t, p.less, 1.06), rest = ease(t, p.rest, .71);
  const x = lerp(480, 246, ease(t, p.less + .25, 1.56));
  bowl(c, t, x, 211, 1.19, less);
  faded(c, less, () => {
    c.translate(x, 211);
    c.setLineDash([7, 8]);
    line(c, "M-174 -4Q-167 -45 -116 -63Q-68 -104 7 -101C85 -94 161 -69 176 -4", C.inkSoft, 2.1);
  });
  say(c, tr("吃得少了", "Ate less"), x, 437, { ...label, size: 30, color: blue, alpha: less });
  faded(c, rest, () => {
    flame(c, t, 702, 369, 211, 265);
    c.setLineDash([7, 8]);
    line(c, "M562 104H842", C.inkSoft, 2);
  });
  say(c, tr("静息耗能", "Energy burned at rest"), 702, 412, { ...label, alpha: rest });
  say(c, tr("没有增加", "No increase"), 702, 451, { ...label, size: 30, color: rust, alpha: ease(t, p.burn, .41) });
}

// Wilding et al. (2022), doi:10.1111/dom.14725, Fig. 1A. Week and mean
// percentage lost from baseline. Intermediate visits read from the plot,
// endpoints from the paper. Only the spoken example rounds to whole units.
const visits = [[0, 0], [4, 2.4], [8, 4.3], [12, 6.3], [16, 8.1], [20, 10],
  [28, 12.4], [36, 14.1], [44, 15.6], [52, 16.6], [60, 17], [68, 17.3],
  [75, 13.8], [80, 11.3], [104, 6.7], [120, 5.6]];
const xAt = (week: number) => 128 + 5.5 * week;
// The full starting weight fills the 285 units above zero.
const yAt = (lost: number) => 421 - 2.85 * (100 - lost);
const first = xAt(0), turn = xAt(68), last = xAt(120);
const base = yAt(0), low = yAt(17.3), high = yAt(5.6);

function slope(c: Pen, week: number, rising: boolean) {
  const path = new Path2D(), colour = rising ? ochre : C.membrane;
  const start = rising ? 68 : 0, end = rising ? 120 : 68;
  let y = rising ? low : base;
  for (let i = 1; i < visits.length; i++) {
    const [a, u] = visits[i - 1], [b, v] = visits[i];
    if (a < start || b > end || week < a) continue;
    path.lineTo(xAt(a), yAt(u));
    y = yAt(lerp(u, v, clamp((week - a) / (b - a))));
    path.lineTo(xAt(Math.min(b, week)), y);
  }
  c.save();
  const washArea = new Path2D(path);
  washArea.lineTo(xAt(week), 421);
  washArea.lineTo(xAt(start), 421);
  c.clip(washArea);
  c.drawImage(cached("slope-" + start, () => plate(W, H, q => {
    for (const [week, lost] of visits) {
      if (week < start || week > end) continue;
      bloom(q, xAt(week), yAt(lost) + 11, 80, 88, colour, rising ? .27 : .19, week + 2);
      bloom(q, xAt(week), yAt(lost), 59, 33, rising ? C.proton : blue, .14, week + 5);
    }
    grain(q, new Path2D("M0 0H960V421H0Z"), .28);
    if (rising) {
      bloom(q, 767, 310, 112, 68, C.paper, .81, 91);
      bloom(q, 742, 297, 105, 55, C.paper, .9, 14);
    }
  })), 0, 0, W, H);
  c.restore();
  line(c, path, rising ? rust : blue, 5);
  return y;
}

function point(c: Pen, x: number, y: number, colour: string, pulse = 0) {
  dot(c, x, y, 11 + pulse * 5, C.paper);
  dot(c, x, y, 8 + pulse * 5, colour);
  dot(c, x, y, 3 + pulse, C.paper);
}

// Measure the original drop in thirds. The horizontal guide follows the
// rising weight up the scale, leaving the unregained part in grey.
function thirds(c: Pen, x: number, y: number, fraction: number) {
  c.save();
  c.setLineDash([6, 6]);
  const guide = wash(C.inkSoft, .72);
  line(c, `M${turn + 13} ${low}H850`, guide, 1.5);
  line(c, `M${x + 12} ${y}H850`, guide, 1.5);
  c.restore();
  for (let i = 0; i < 3; i++) {
    const a = lerp(low, base, i / 3) - 2, b = lerp(low, base, (i + 1) / 3) + 2;
    const stroke = `M868 ${a}V${b}`;
    line(c, stroke, C.dead, 8);
    drawn(c, stroke, a - b, clamp((a - y) / (a - b)), ochre, 8);
  }
  say(c, tr("回升约", "Regained"), 758, 273, { ...label, color: rust, alpha: fraction, halo: false });
  say(c, "2/3", 758, 321, { size: 53, weight: 700, color: rust, alpha: fraction, halo: false });
}

function trial(c: Pen, t: number, p: Plan) {
  const down = ease(t, p.loss, 1.14), more = ease(t, p.year, 1.32), up = ease(t, p.back, 1.23);
  const end = lerp(turn, last, more), stop = ease(t, p.stop);
  const gap = ease(t, p.gap, .69);
  const guide = wash(C.inkSoft, .72);
  const tick = { ...label, color: C.inkSoft };
  c.save();
  c.setLineDash([7, 7]);
  line(c, `M${first} ${base}H${lerp(first, end + 50 * more, down)}`, guide, 1.6);
  line(c, `M${turn} ${lerp(low, 80, stop)}V421`, guide, 1.6);
  c.restore();
  line(c, `M${first} 110V421H${end}M${first} 414V429M${turn} 414V429`, C.inkSoft, 1.8);
  for (const weight of [0, 50, 100]) {
    const y = yAt(100 - weight);
    line(c, `M${first - 8} ${y}h8`, C.inkSoft, 2);
    say(c, String(weight), first - 16, y, { ...tick, size: 30, align: "right" });
  }
  say(c, tr("开始", "Start"), first, 454, tick);
  say(c, tr("第 68 周", "Week 68"), turn, 454, tick);
  faded(c, ease(more, .77, .23), () => {
    line(c, `M${last} 414V429`, C.inkSoft, 1.8);
    say(c, tr("一年后", "A year later"), last, 454, tick);
  });
  say(c, tr("平均体重", "Average weight"), 196, 49, { size: 31, weight: 680, color: blue });
  say(c, tr("停针、停止指导", "Shots and coaching stopped"), turn + 46, 49, { ...label, alpha: more });
  say(c, tr("起初 = 100", "Start = 100"), 252, 376, { ...label, color: blue });
  say(c, tr("举个例子", "An example"), 407, 376, { size: 22, weight: 600, alpha: ease(t, p.start, .43) });

  const y = slope(c, down * 68, false);
  const pulse = (at: number) => during(t, at, at + 1.33, .53);
  point(c, first, base, blue, pulse(p.start));
  if (up) {
    const week = 68 + up * 52, x = xAt(week), height = slope(c, week, true);
    faded(c, during(t, p.back, p.low + .55, .55), () =>
      thirds(c, x, height, ease(t, Math.max(p.back + .75, p.fraction), .55)));
    point(c, x, height, rust, pulse(p.high));
  }
  point(c, xAt(68 * down), y, blue, pulse(p.low));
  const big = { size: 50, weight: 700, color: blue };
  const percent = ease(t, p.percent, .43);
  faded(c, percent, () => {
    line(c, `M${turn - 45} ${low + 37}l32 -29`, blue, 2);
    say(c, "−17%", turn - 98, low + 66, { ...big, alpha: 1 - ease(t, p.low, .34) });
  });
  say(c, tr("100 斤", "100"), 145, 94, { ...big, align: "left", alpha: ease(t, p.start + .31, .5) });
  say(c, tr("83 斤", "83"), turn - 84, low + 64, { ...big, alpha: ease(t, p.low + .29, .41) });
  say(c, tr("94 斤", "94"), last - 10, high - 44, { ...big, color: rust, alpha: ease(t, p.high, .48) });
  faded(c, gap, () => {
    line(c, `M${last + 14} ${high}H885M850 ${base}H885`, rust, 2);
    drawn(c, `M875 ${base}V${high}`, high - base, gap, rust, 4.5);
  });
}

function feedback(c: Pen, t: number, p: Plan) {
  const open = ease(t, p.brain, 1.6), loud = ease(t, p.loud, .87), quiet = ease(t, p.quiet, .72);
  const close = ease(t, p.quiet - .5, 1.56), pull = ease(t, p.pull, .8);
  const x = lerp(696, 480, close) + 92 * (1 - open);
  faded(c, 1 - quiet, () => {
    c.translate(429 - 213 * open - 64 * close, 258 + 4 * sin(t));
    const s = 1.48 - .6 * open;
    c.scale(s, s);
    const a = sin(t * 1.4) * .08;
    c.save();
    c.rotate(a);
    // Keep the swap and the oil tether on the same beads as satiety-signal.
    line(c, "M-66 0L-57 27L-77 45L-55 62L-66 91", rust, 8);
    line(c, "M-66 0L-57 27L-77 45L-55 62L-66 91", C.oil, 5);
    c.drawImage(cached("oil", () => disc(C.oil, "hatched")), -91, 66, 50, 50);
    peptide(c, 30, d => [132 - d, 0]);
    c.drawImage(cached("changed", () => disc(C.ok)), 36, -30, 60, 60);
    c.restore();
    for (let j = 0; j < 3; j++) {
      const u = ((t - p.drug) / 2.45 + j / 3) % 1;
      const arc = new Path2D(), r = 50 + u * (38 + loud * (138 - 42 * open));
      arc.arc(132, 0, r, -.76, .76);
      line(c, arc, wash(blue, sin(PI * u) * .9), 3 + 5 * loud);
    }
    say(c, tr("“吃的到了”", "“Food is here”"), 0, -104, { ...label, size: 29 });
  });
  faded(c, ease(t, p.brain + .64, .96), () => {
    c.translate(x, 263);
    c.save();
    c.rotate(-PI / 2);
    c.scale(.68, .643);
    c.translate(-BRAIN.w / 2, -BRAIN.h / 2);
    brain(c);
    c.restore();
    faded(c, ease(t, p.dial, .75), () => thermostat(c, ease(t, p.setting), pull));
  });
}

function thermostat(c: Pen, setting: number, pull: number) {
  c.drawImage(cached("dial", () => plate(316, 316, q => {
    q.translate(158, 158);
    const rim = oval(0, 0, 153);
    fill(q, rim, mix(C.water, C.machine, .6));
    q.save();
    q.clip(rim);
    bloom(q, 63, 99, 142, 91, steel, .64, 7);
    bloom(q, -75, -121, 118, 112, C.paper, .93, 1);
    grain(q, rim, .65);
    q.restore();
    for (const r of [153, 146, 135]) line(q, oval(0, 0, r), steel, r === 146 ? 1.4 : 3.2);
    dot(q, 0, 0, 133, C.paper);
    const arc = new Path2D();
    arc.arc(0, 12, 112, -PI / 2 - 1.26, -PI / 2 + 1.26);
    line(q, arc, mix(C.membrane, C.paper, .56), 14);
    for (let i = -10; i <= 10; i++) {
      const a = i * .12, r = i % 2 ? 93 : 83;
      line(q, `M${r * sin(a)} ${12 - r * cos(a)}L${102 * sin(a)} ${12 - 102 * cos(a)}`, steel, i % 2 ? 1.6 : 3);
    }
  })), -158, -158, 316, 316);
  say(c, tr("体重", "Weight"), 0, 72, { ...label, size: 30, color: blue, halo: false });
  c.translate(0, 12);
  // The tab stays put. Carry the colour of the returning part of the
  // curve around the rim as the needle swings back towards it.
  const angle = lerp(-.96, .49, pull);
  if (pull) {
    const trace = new Path2D();
    trace.arc(0, 0, 112, -PI / 2 - .96, -PI / 2 + angle);
    line(c, trace, ochre, 13);
  }
  faded(c, setting, () => {
    const red = C.selfish;
    line(c, "M66 -114L101 -186H134", C.paper, 6);
    line(c, "M66 -114L101 -186H134", red, 2.2);
    say(c, tr("自己想守的数", "Its own setting"), 125, -212,
      { size: 25, weight: 670, color: red });
    c.rotate(.6);
    const mark = "M-15 -149H15V-127L0 -105L-15 -127Z";
    fill(c, mark, red);
    line(c, mark, rust, 2.5);
  });
  c.rotate(angle);
  fill(c, "M-8 22L-5 -94L0 -118L5 -94L8 22Z", blue);
  dot(c, 0, 0, 14, steel);
  dot(c, 0, 0, 9, C.energy);
  line(c, "M-5 0H5", rust, 2);
}
