// First meet the two populations. Follow one of the surviving copies
// into the wheel, then a pair of strands on which the damage can move.
import { tr } from "../../i18n";
import { chromosomePaint } from "../../sims/chromosome-art";
import { bloom, dot, line, plate, type Pen } from "../../sims/illustration";
import { seeded } from "../../sims/random";
import { makePond, pondGeneration } from "../../sims/ratchet-model";
import { chromosomePair } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import { pond, ratchet } from "./ponds-art";

const red = mix(C.selfish, C.ink, .12), blue = mix(C.membrane, C.ink, .29);
const { sin, cos, PI } = Math;

// The few ribbons and the single crossover are worked examples. The traces
// are actual minima, with the two ponds on the same horizontal scale.
// Here neither of the two clean strands is copied at generation 11.
// Further clicks at 25 and 35. The other pond loses zero at 35, regains it at 41.
const history = (() => {
  const random = seeded(471), ponds = [makePond(false), makePond(true)];
  const traces = [[0], [0]];
  for (let i = 1; i <= 43; i++) {
    ponds.forEach((p, j) => {
      pondGeneration(p, random);
      traces[j].push(p.best);
    });
  }
  return traces;
})();

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("ponds", zh, en);
  const b = (zh: string, en: string) => m("ratchet", zh, en);
  return {
    start: m("ponds"), look: a("看两个小池塘", "Look at these two ponds"),
    left: a("左边这一群，只会", "On the left"), copy: a("只会照抄自己", "only ever copy"),
    right: a("右边这一群", "On the right"), pair: a("生孩子要洗牌", "they shuffle"),
    each: a("每抄一回", "And every copy"), flaw: a("添个小毛病", "add a small flaw"),
    year: a("有一年运气不好", "One unlucky year"), best: a("左边毛病最少", "the ones on the left"),
    lost: a("一个孩子也没留下", "leave no children"), question: a("左边这一群，还能变得", "Can this pond ever get back"),
    answer: m("ratchet"), child: b("孩子照抄妈妈", "A child copies"), old: b("旧毛病", "every old flaw"),
    extra: b("再添新的", "new ones get added"), gone: b("最好的没了", "Once the best are gone"),
    next: b("次好的", "the second best"), first: b("一格，又", "One click"), second: b("又一格", "and then another"),
    forward: b("只能往一边转", "only turns one way"), other: b("右边就不一样", "On the right"),
    strand: b("这一条", "This strand"), front: b("坏在前半截", "in the front half"),
    secondStrand: b("那一条", "That one"), back: b("坏在后半截", "in the back half"),
    swap: b("换一截", "Swap"), perfect: b("完好的", "one that's perfect"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.drawImage(ground(), 0, 0, 960, 540);
  const zoom = lerp(1.2, 1, ease(t, p.start, p.look + .9 - p.start));
  c.translate(480, 264); c.scale(zoom, zoom); c.translate(-480, -264);
  // Centre the left pond before the stage carries the world 212 units
  // left. It stays in close-up when the answers go away.
  const close = ease(t, p.year, Math.min(2, p.lost - p.year));
  const wide = ease(t, p.gone, Math.min(p.next - p.gone, 1.84));
  const x = 247 + 233 * close * (1 - wide);
  const compare = clamp((t - p.other) / clamp(p.strand - p.other, 1.6, 2));
  const settle = ease(compare, 0, .55);
  // The two clean strands disappeared before the question. Open on
  // generation 11, keeping that first loss in the history of the curve.
  const left = reading(0, through(t, [p.next, 11], [p.first, 24],
    [lerp(p.first, p.second, .78), 25], [p.second, 34], [p.second + .68, 35], [p.other, 43]));
  copying(c, t, p, x, close, wide, settle, left.level - 1);
  // At first the wheel and trace take the whole page. Bring the trace
  // down clear of the wheel before making room for its neighbour.
  faded(c, ease(wide, .7, .3), () => {
    const slide = .5 - .5 * cos(PI * clamp((compare - .22) / .78));
    trace(c, lerp(709, 247, slide), left, settle);
  });
  faded(c, .19 * compare, () => c.drawImage(ground(), 0, 0, 960, 540));
  faded(c, 1 - close, () => shuffling(c, t, p, 713 + 1.25 * (x - 247)));
  // Both strands have a mark until the back half crosses to the top.
  const meet = lerp(p.swap, p.perfect, .44);
  const right = reading(1, through(t, [p.strand, 35], [p.back, 40],
    [meet, 40.2], [p.perfect, 41], [p.perfect + .84, 43]));
  const swap = .25 * (ease(t, p.swap, meet - p.swap) + 1 - right.level) + .5 * ease(t, p.perfect, .46);
  faded(c, ease(compare, .41, .55), () => exchange(c, t, p, compare, swap));
  faded(c, ease(compare, .76, .24), () => trace(c, 713, right, 1));
}

function cross(c: Pen, x: number, y: number, r: number) {
  const path = `M${x - r} ${y - r}l${2 * r} ${2 * r}m0 ${-2 * r}l${-2 * r} ${2 * r}`;
  line(c, path, C.card, .93 * r + 2);
  line(c, path, C.selfish, .55 * r + .8);
}

// Run the pen parallel to the strip. A tilted oval would cross the ends.
function cleanStrip(c: Pen, w: number, h: number, k: number) {
  const outline = new Path2D();
  outline.roundRect(-w / 2, -h / 2, w, h, h / 2);
  drawn(c, outline, 2 * (w - h) + PI * h, k, wash(C.card, .84), 6);
  drawn(c, outline, 2 * (w - h) + PI * h, k, C.ok, 3);
}

function ribbon(c: Pen, x: number, y: number, w: number, kind: number, angle: number, marks: number[], ink: number) {
  c.save();
  c.translate(x, y); c.rotate(angle);
  const scale = Math.max(1.25, w / 147);
  c.save();
  c.scale(scale, scale);
  chromosomePaint(c)(-w / scale / 2, 0, w / scale, kind);
  c.restore();
  faded(c, ink, () => {
    for (const mark of marks) cross(c, (mark - .5) * w, 0, Math.max(7, w * .038));
  });
  c.restore();
}

// Take the very same strand twice. Even the direction of the fine cuts
// stays unchanged when a daughter separates from her mother.
function clone(c: Pen, t: number, y: number, w: number, ink: number) {
  c.save();
  c.translate(0, y);
  c.scale(1, Math.max(1, 216 / w));
  c.beginPath(); c.rect(-w * .51, -w * .06, w * 1.02, w * .12); c.clip();
  chromosomePair(c, 0, .083 * w, w, { t });
  c.restore();
  faded(c, ink, () => cross(c, .27 * w, y, Math.max(7, w * .038)));
}

// The two pale ones share the same stretch of open water. Leave that
// water empty for the whole question once their ripples have died out.
function shoal(c: Pen, t: number, p: Plan, right: boolean) {
  const ink = ease(t, p.flaw + .43, .73);
  const light = right ? 0 : ease(t, p.best, .57);
  const vanish = right ? 0 : ease(t, p.lost, Math.min(1, p.question - p.lost));
  const still = light * (1 - vanish);
  const draw = (i: number, x: number, y: number, w: number, angle: number, marks: number[]) => {
    const phase = .81 * t + i * 3.74 + (right ? 2.8 : 0);
    ribbon(c, x + 4 * sin(phase), y + 5 * cos(phase), w, i % 3, angle + .052 * sin(phase * .72), marks, ink);
  };
  faded(c, 1 - .5 * still, () => {
    draw(2, -75, 85, 119, right ? -.18 : .18, [.24, .74]);
    draw(0, 81, 79, 117, right ? .23 : -.28, [.52]);
    draw(1, right ? 20 : -16, 132, 121, right ? .14 : -.13, [.19, .52, .85]);
  });
  for (const side of [-1, 1]) {
    const phase = .81 * t + 3.74 * side;
    const x = 70 * side + 3 * sin(phase), y = -84 + 3 * side + 4 * cos(phase);
    const size = 107 * (1 - .38 * vanish);
    faded(c, 1 - vanish, () => {
      c.translate(x, y); c.rotate(.1 * side + .06 * sin(phase * .6));
      if (!right) cleanStrip(c, size + 20, 40, light);
      ribbon(c, 0, 0, size, side < 0 ? 1 : 0, 0, right ? [.26 + .12 * side, .78] : [], ink);
    });
    if (right) continue;
    const ripple = clamp((t - p.lost) / 2.36);
    for (const r of [33, 47]) {
      line(c, oval(x, y, r + 40 * ripple, (r + 34 * ripple) * .52), wash(C.card, sin(PI * ripple)), 2.4);
    }
  }
}

function pondName(c: Pen, title: string, y: number, alpha: number) {
  faded(c, alpha, () => {
    c.drawImage(cached("paper", () => plate(230, 74, q => {
      bloom(q, 115, 37, 86, 23, C.paper, .92, 81);
      bloom(q, 115, 37, 72, 22, C.paper, .85, 21);
    })), -115, y - 37, 230, 74);
    say(c, title, 0, y, { size: 27, weight: 680 });
  });
}

function copying(c: Pen, t: number, p: Plan, x: number, close: number, wide: number, settle: number, turns: number) {
  const isolate = ease(t, p.answer, 1.3);
  const y = 264 - 18 * wide - 61 * settle;
  const size = (1 + .14 * close) * (1 - .08 * wide - .23 * settle);
  const ink = ease(t, p.each, .69), light = during(t, p.best, p.lost + .91, .48);
  c.save(); c.translate(x, y);
  faded(c, 1 - .8 * wide - .1 * settle, () => {
    c.save(); c.scale(size, size);
    pond(c, t, 1, wide);
    faded(c, 1 - isolate, () => shoal(c, t, p, false));
    c.restore();
  });
  pondName(c, tr("照抄", "Copying"), 44 - y, ease(t, p.left) * (1 - isolate * (1 - wide)));

  const scale = 1 + .35 * wide * (1 - settle);
  c.scale(scale, scale);
  const copy = ease(t, p.copy, .91);
  const w = lerp(lerp(253 * size, 412, isolate), 133, wide);
  const mother = lerp(lerp(-27 * copy * size, -72, isolate), 0, wide);
  faded(c, 1 - .62 * light, () => {
    faded(c, copy * (1 - isolate), () => {
      const v = (27 * copy + 1) * size;
      clone(c, t, v, w, ink);
      const newMark = ease(t, p.flaw, .45);
      faded(c, newMark, () => cross(c, -.26 * w, v, w * .038));
      const mark = during(t, p.flaw, p.year + .47, .47);
      faded(c, mark, () => ring(c, -.26 * w, v, 25, 24, mark, red));
    });
    const chosen = ease(t, p.next, .48);
    faded(c, (1 - chosen) * ease(wide, .27, .69), () => {
      ribbon(c, 0, mother - 57, w, 2, 0, [.19, .48, .78], 1);
    });
    clone(c, t, mother, w, ink);
    faded(c, ease(t, p.child, .42) * (1 - chosen), () => {
      offspring(c, t, p, w, mother, wide);
    });
    say(c, tr("妈妈", "Mother"), 0, mother - 59, { size: 24, weight: 600, alpha: isolate * (1 - ease(t, p.gone)) });
    for (let i = 0; i < 2; i++) {
      faded(c, ease(turns, i, 1), () => cross(c, -i * .27 * w, mother, 7));
    }
  });
  faded(c, ease(t, p.next + .25, Math.max(.45, p.first - p.next - .25)), () => {
    ratchet(c, turns);
    const turn = ease(t, p.forward, .85);
    drawn(c, "M-141 29A144 144 0 0 1-74 -124", 186, turn, C.ink, 4.2);
    faded(c, ease(turn, .8, .2), () => line(c, "M-94 -125L-74 -124L-80 -105", C.ink, 4.2));
  });
  c.restore();
}

function offspring(c: Pen, t: number, p: Plan, w: number, mother: number, wide: number) {
  const birth = ease(t, p.child, 1), old = .27 * w;
  const v = mother + lerp(144, 57, wide) * birth, extra = ease(t, p.extra, .52);
  clone(c, t, v, w, 1);
  const held = during(t, p.old, p.extra + .27, .5);
  faded(c, held, () => {
    for (const center of [mother, v]) ring(c, old, center, 35, 34, held, red);
    drawn(c, `M${old} ${mother + 35}v71`, 71, held, red, 2.4);
    faded(c, ease(held, .8, .2), () => line(c, `M${old - 8} ${v - 50}l8 13 8 -13`, red, 3));
  });
  faded(c, extra, () => {
    cross(c, 0, v, Math.max(7, w * .038));
    faded(c, 1 - ease(t, p.gone), () => ring(c, 0, v, 35, 34, extra, red));
  });
  say(c, tr("孩子", "Child"), 0, v + 60, { size: 24, weight: 600, alpha: birth * (1 - ease(t, p.gone)) });
}

function shuffling(c: Pen, t: number, p: Plan, x: number) {
  c.save(); c.translate(x, 264);
  pond(c, t, -1, 0);
  shoal(c, t, p, true);
  pondName(c, tr("洗牌", "Shuffling"), -220, during(t, p.right, p.year + .56, .56));
  chromosomePair(c, 0, 0, 255, {
    t, crossings: [.5], exchange: ease(t, p.pair, 1.05), angle: .12 * (1 - ease(t, p.right, .9)),
  });
  faded(c, ease(t, p.flaw + .18, .67), () => {
    cross(c, -69, -21, 10); cross(c, 70, -21, 10);
    cross(c, 19, 21, 10);
  });
  c.restore();
}

function exchange(c: Pen, t: number, p: Plan, focus: number, swap: number) {
  c.translate(713, 185);
  faded(c, .77, () => {
    c.scale(1, .68);
    pond(c, t, -1, 1);
  });
  pondName(c, tr("洗牌", "Shuffling"), -141, 1);
  const w = lerp(248, 357, focus);
  const join = clamp(4 * swap - 1);
  const clean = ease(t, p.perfect, .43);
  // Same centreline as chromosomePair, at a quarter and three quarters.
  // Only the back mark trades rows with its half of the ribbon.
  const top = -w * (.083 + .005 * sin(t + 2.25));
  const bottom = w * (.083 + .005 * sin(t + 6.75)) * (1 - 2 * join);
  chromosomePair(c, 0, 0, w, { t, exchange: swap, crossings: [.5] });
  faded(c, during(t, p.strand, p.swap + .3), () => {
    c.setLineDash([6, 6]);
    line(c, "M0 -68V68", C.ink, 2);
  });
  cross(c, -.23 * w, top, w * .039);
  cross(c, .23 * w, bottom, w * .039);
  for (const side of [-1, 1]) {
    const k = side < 0 ? during(t, p.front, p.secondStrand + .12, .49) : during(t, p.back, p.swap, .49);
    faded(c, k, () => ring(c, side * .23 * w, side < 0 ? top : bottom, 31, 30, k, red));
  }
  faded(c, clean, () => {
    c.translate(0, 30);
    cleanStrip(c, w + 29, 54, clean);
  });
}

// Use the same fractional step for the moving dot, the ink on the
// strands and the ratchet. The number changes halfway through the step.
function reading(side: number, generation: number) {
  const values = history[side], last = Math.floor(generation);
  const next = values[last + 1] ?? values[last];
  const part = generation - last;
  const level = lerp(values[last], next, clamp((part - .2) / .8));
  const end = (last + (values[last] === next ? part : clamp(5 * part))) * 6.75;
  return { values, last, level, end, colour: side ? blue : red };
}

function trace(c: Pen, x: number, point: ReturnType<typeof reading>, settle: number) {
  const { values, last, level, end, colour } = point;
  const dy = lerp(47, 29, settle);
  c.save(); c.translate(x - 146, lerp(347, 449, settle));
  say(c, tr("每代最少的毛病数", "Fewest flaws per generation"), 146, -4 * dy, { size: 24 - 3 * settle, weight: 600 });
  for (let i = 0; i <= 3; i++) {
    const y = -dy * i;
    line(c, `M0 ${y}h291`, wash(C.ink, i ? .14 : .48), 1.2);
    say(c, String(i), -18, y, { size: 24 - 4 * settle, weight: 600 });
  }
  const path = new Path2D();
  path.moveTo(0, 0);
  for (let i = 1; i <= last; i++) {
    path.lineTo(6.75 * i, -dy * values[i - 1]);
    path.lineTo(6.75 * i, -dy * values[i]);
  }
  const y = -dy * level;
  path.lineTo(end, -dy * values[last]);
  path.lineTo(end, y);
  line(c, path, colour, 4.8);
  dot(c, end, y, 6, colour);
  say(c, String(Math.round(level)), end + 27, y, { size: 43 - 8 * settle, color: colour, weight: 740 });
  c.restore();
}
