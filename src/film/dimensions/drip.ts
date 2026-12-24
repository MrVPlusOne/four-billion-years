// The drip is regular. Blood sugar isn't. The same bend of the pen follows
// the water from too cold to too hot and all the way back again.
import { tr } from "../../i18n";
import { cellStamp } from "../../sims/cell-stamp";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { arrow } from "../../sims/lib";
import { capillary, redBloodCell } from "../cells";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { glucose, machine } from "../molecules";
import { tissue } from "../switches/mountain-art";
import { bathroom, adjustment, type Water } from "./drip-shower";
import { ward } from "./drip-ward";

const gold = mix(C.energy, C.ink, .39), blue = mix(C.membrane, C.ink, .19);
const label = { size: 24, weight: 650, align: "left" } as const;

function plan(m: Moments) {
  const s = (zh: string, en: string) => m("shower", zh, en);
  const liver = s("肝脏少放糖", "the liver lets"), late = s("慢了半拍", "React a little late");
  const hard = s("再用力过猛", "a little too hard"), past = s("就容易一头冲过去", "and you shoot right past");
  const hold = s("所以", "So to hold steady");
  return {
    shower: s("洗澡", "in the shower"), cold: s("水凉了", "The water is too cold"),
    turn: s("你往热拧", "turn it up."), more: s("你又拧了", "turn it up some more"),
    arrives: s("等它到了", "Then it arrives"), jump: s("烫得你直跳", "you jump"),
    back: s("赶紧往回拧", "quickly turn it down"), tooFar: s("拧过了头", "Too far"),
    again: s("又凉了", "it's cold again"), insulin: s("胰岛素", "Insulin"),
    release: s("从放出来", "After it's released"), muscle: s("肌肉多收糖", "the muscles take"),
    // Allow a pause to see the liver slow down and later the water overshoot.
    liver, late: Math.max(late, Math.min(hard - .6, liver + 2.1)), hard, past,
    resetAt: Math.max(hold + .52, past + 2.15), quick: s("还得管得及时", "You have to be quick"),
    light: s("手还要轻", "a light touch"), settle: m("onemeal") - 1.54,
  };
}
type Plan = ReturnType<typeof plan>;

const x0 = 212, span = 680, y0 = 395;
// As in the lecture's infusion sketch, 208 minutes is the mean interval
// between glucose peaks. The amplitudes are illustrative, not patient data.
const day = 24 * 60 / 208;
const wave = (cycle: number) => Math.sin(cycle * Math.PI * 2);

function trace(c: Pen, to: number, curve: (u: number) => number, ink: string, width: number, pool = 0) {
  const path = new Path2D();
  for (let i = 0; i < span * to; i++) path.lineTo(x0 + i, curve(i / span));
  const x = x0 + span * to, y = curve(to);
  path.lineTo(x, y);
  line(c, path, ink, width);
  if (pool) {
    path.lineTo(x, y0); path.lineTo(x0, y0);
    fill(c, path, wash(ink, pool));
    dot(c, x, y, 7, ink);
  }
}

function axis(c: Pen) {
  c.save(); c.setLineDash([6, 7]);
  line(c, `M${x0} ${y0}h${span}`, wash(C.inkSoft, .48), 1.4);
  c.restore();
}

function infusion(c: Pen, t: number, m: Moments) {
  const d = (zh: string, en: string) => m("drip", zh, en);
  const ask = d("血里的糖", "So was the sugar"), no = d("不是。", "It wasn't");
  const up = d("它一会儿高", "It went up"), down = d("一会儿低", "and it went down");
  const waves = d("像波浪一样", "like a slow wave"), period = d("三个多小时", "a little over three");
  // Interpolate each half-wave between the marked turning points.
  const crests = [.25, 1.18, 2.23, 3.27, 4.2, 5.29, 6.25, 7.26];
  const heights = [1, .83, 1.05, .93, .79, 1.08, .92, .9];
  const reading = (v: number) => {
    if (v < .25) return wave(v);
    const i = crests.findIndex(x => x > v) - 1;
    const u = (v - crests[i]) / (crests[i + 1] - crests[i]);
    return lerp(heights[i], heights[i + 1], .5 - .5 * Math.cos(Math.PI * u)) * Math.cos(2 * Math.PI * u);
  };
  ward(c, t, m);
  say(c, tr("血糖", "Blood sugar"), 54, y0, { ...label, color: gold, alpha: ease(t, Math.max(ask, d("你猜", "So was") + 1.1), .65) });
  if (t < no) return;
  // Follow the first rise and fall closely, then open the rest of the day.
  const complete = m.end("drip") - .54;
  const cycles = through(t, [no, 0], [up, .035], [down, .25], [waves, .75])
    + (day - .75) * travel(t, waves, complete);
  faded(c, ease(t, no), () => {
    axis(c);
    say(c, tr("示意图", "Illustration"), 884, 292, { size: 23, weight: 630, align: "right" });
    trace(c, cycles / day, u => y0 - 52 * reading(u * day), gold, 5, .15);
  });
  const fourthPeak = lerp(waves, complete, (crests[3] - .75) / (day - .75));
  faded(c, ease(t, Math.max(period, fourthPeak), .5), () => {
    const x = x0 + span / day * crests[2], width = span / day * (crests[3] - crests[2]);
    line(c, `M${x} 327V317h${width}v10`, C.inkSoft, 2.4);
    for (const i of [2, 3]) {
      const u = x0 + span / day * crests[i], y = y0 - 52 * heights[i];
      dot(c, u, y, 9, C.paper); dot(c, u, y, 6.8, gold);
    }
    say(c, tr("3 个多小时", "Just over 3 hours"), x + width / 2, 292, { size: 31, weight: 700 });
  });
}

// The coloured boundaries start at the valve and only affect the spray
// when they reach the head. Each transit ends on the corresponding word.
const travel = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

function shower(t: number, p: Plan) {
  const warm = travel(t, p.turn + .15, p.arrives + .14);
  const hot = travel(t, p.more + .12, p.jump + .05);
  const cold = travel(t, p.back + .12, p.again);
  const turn = ease(t, p.turn, .65), more = ease(t, p.more, .55);
  const back = ease(t, p.back, .72), far = ease(t, p.tooFar, .45);
  const jump = ease(t, p.jump, .31) - ease(t, p.jump + .36, .53);
  const setting = -.91 + 1.24 * turn + .67 * more - 1.33 * back - .67 * far;
  const heat = .79 * ease(t, p.arrives + .08, .54) + .21 * ease(t, p.jump, .38) - ease(t, p.again, .48);
  const water: Water = { setting, heat, jump, fronts: [[1, 0], [warm, .79], [hot, 1], [cold, 0]] };
  const cycle = through(t, [p.cold, 0], [p.turn + .67, .17], [p.more, .22], [p.arrives, .25],
    [p.jump, .59], [p.jump + .46, .71], [p.again, .75], [p.again + .64, 1.25]);
  return { water, cycle };
}

// Bring the tap back for the two different corrections, over the old trace.
function correction(t: number, p: Plan) {
  const reset = ease(t, p.resetAt, .72);
  const advance = travel(t, p.resetAt, Math.max(p.settle, p.light));
  return { reset, advance };
}

function oscillation(c: Pen, t: number, p: Plan, cycle: number, insulin: number) {
  const { reset, advance } = correction(t, p);
  const temp = (u: number) => y0 + 54 * wave(u * 1.25);
  const ink = mix(blue, gold, insulin);
  const chase = ease(t, p.late, .72);
  say(c, tr("水温", "Water temp."), 53, y0, { ...label, color: blue, alpha: 1 - ease(insulin, 0, .5) });
  say(c, tr("血糖", "Blood sugar"), 53, y0, { ...label, color: gold, alpha: ease(insulin, .5, .5) });
  axis(c);
  faded(c, 1 - chase * .74 - reset * .1, () => {
    trace(c, cycle / 1.25, temp, ink, 5, .095);
  });
  faded(c, chase * (1 - reset), () => {
    const u = through(t, [p.late, 0], [p.hard, .17], [p.past, .2], [p.past + .65, .6]);
    trace(c, u, temp, ink, 6, .095);
    c.beginPath(); c.rect(x0 + span * .4, 306, span, y0 - 306); c.clip();
    trace(c, u, temp, C.selfish, 6, .19);
  });
  faded(c, reset, () => {
    trace(c, advance, v => y0 + 19 * Math.sin(Math.PI * clamp(v / .4)) ** 2, ink, 6, .13);
  });
}

function organs(c: Pen) {
  const stamp = cellStamp(mix(C.proton, C.paper, .54));
  for (let i = 0; i < 25; i++) {
    const r = Math.sqrt(i) * 12;
    c.drawImage(stamp, 125 + r * Math.cos(2.4 * i), 65 + r * Math.sin(2.4 * i), 27, 27);
  }
  tissue(c, "muscle", 440, 80, 275);
  c.save();
  c.translate(626, -5); c.scale(.89, .66);
  const liver = new Path2D("M42 88Q104 27 233 73Q270 84 279 107L216 135Q206 157 169 153L72 213Q30 239 35 169Z");
  fill(c, liver, mix(C.selfish, C.paper, .17));
  c.save(); c.clip(liver);
  bloom(c, 90, 189, 142, 82, C.ink, .58, 61);
  bloom(c, 116, 65, 77, 49, C.proton, .45, 91);
  bloom(c, 254, 100, 71, 69, C.ink, .22, 49);
  for (let j = 0; j < 9; j++) line(c, `M${46+j*4} 112q-18 82 ${j*8} 107`, wash(C.ink, .43), .94);
  grain(c, liver, .65);
  c.restore();
  line(c, liver, C.ink, 2.3);
  line(c, "M195 64Q187 102 210 140M66 115Q114 75 166 86", wash(C.ink, .58), 2);
  line(c, "M202 65Q193 96 215 132M65 90Q88 68 140 68", wash(C.paper, .55), 2.4);
  c.restore();
}

function signal(c: Pen, t: number, p: Plan) {
  c.drawImage(cached("organs", () => plate(W, 173, organs)), 0, 0, W, 173);
  capillary(c, u => [-10 + 980 * u, 199], 73, { t });
  for (let i = 0; i < 7; i++) {
    const x = (i * 161 + t * 43) % 1127 - 80;
    redBloodCell(c, x, 183 + 1.8 * Math.sin(i + t), 38, { angle: .3 * Math.sin(t + i), t });
    glucose(c, x + 74, 185, 24, { t });
  }
  const insulin = (x: number, y: number, d: number) => machine(c, x, y, d, { t, shape: "double", ink: C.membrane });
  insulin(92, 279, 37);
  say(c, tr("胰岛素", "Insulin"), 119, 280, { ...label, color: blue });
  for (let i = 0; i < 5; i++) {
    const at = t - Math.max(.24, .12 * (p.muscle - p.release)) * i;
    const enter = travel(at, p.release, p.muscle);
    const x = 141 + 299 * enter ** 1.4 + 330 * travel(at, p.muscle, p.liver);
    const y = 102 + ease(enter, 0, .33) * 117;
    const visible = ease(at, p.release - .55, .44) * (1 - ease(at, p.liver, .43));
    faded(c, visible, () => insulin(x, y, 30));
  }
  const muscle = ease(t, p.muscle), liver = ease(t, p.liver);
  say(c, tr("肌肉多收糖", "Muscle takes in more"), 442, 280, { ...label, align: "center", alpha: muscle });
  say(c, tr("肝脏少放糖", "Liver releases less"), 764, 280, { ...label, align: "center", alpha: liver });
  for (let i = 0; i < 3; i++) {
    const x = 382 + i * 59;
    const u = (t * .81 + i * .27) % 1;
    const alpha = ease(u, 0, .13) * (1 - ease(u, .8, .2));
    const count = i === 1 ? 1 : muscle;
    const amount = i === 1 ? 1 : 1 - liver;
    faded(c, count, () => {
      arrow(c, x, 160, x, 109, gold, 4);
      glucose(c, x, 173 - 98 * u, 25, { t, alpha });
    });
    faded(c, amount, () => {
      arrow(c, x + 324, 100, x + 324, 162, gold, 4);
      glucose(c, x + 324, 86 + 87 * u, 25, { t, alpha });
    });
  }
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m), change = ease(t, p.shower, .79);
  c.drawImage(ground(), 0, 0, W, H);
  faded(c, 1 - change, () => infusion(c, t, m));
  if (change === 0) return;
  const body = ease(t, p.insulin, .73), hand = ease(t, p.quick, .47);
  const { water, cycle } = shower(t, p);
  const insulin = body * (1 - hand);
  faded(c, change * (1 - body), () => bathroom(c, t, water));
  faded(c, insulin, () => signal(c, t, p));
  faded(c, hand, () => {
    const setting = through(t, [p.quick, -.18], [p.quick + .47, .11],
      [p.light, .11], [p.light + .34, -.05], [p.light + .7, 0]);
    adjustment(c, t, setting);
  });
  faded(c, ease(t, p.cold), () => oscillation(c, t, p, cycle, insulin));
}
