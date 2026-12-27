// One stretch of DNA, first blocked, then open but difficult to bind,
// finally held steady for one start after another.
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, camera, clamp, during, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import { membrane } from "../membrane";
import { glucose, polymerase, roadblock, slip } from "../molecules";
import { bentSugar, block, blue, copier, door, entrance, finish, grip, helper, message, rust, scissors, seat, signal, start, strand, tools, track } from "./lunch-art";
import { meal } from "./lunch-meal";
import { verdict } from "./lunch-verdict";

const { sin, cos } = Math;
const type = { size: 26, weight: 650 };

function plan(m: Moments) {
  const r = (zh: string, en: string) => m("roadblock", zh, en);
  const h = (zh: string, en: string) => m("helper", zh, en);
  return {
    look: r("看这段 DNA", "Look at this stretch"),
    pages: r("造工具的那几页", "the pages for the tools"),
    start: r("有个入口", "there's an entrance"),
    arrive: r("抄写的机器", "A copying machine"),
    copy: r("把它们抄下来", "and copies them out"),
    make: r("工具才造得成", "and only then"),
    block: r("蹲着一个路障", "a roadblock is sitting"),
    none: r("没有乳糖的时候", "With no lactose"),
    shut: r("路几乎总堵着", "the road is nearly"),
    rare: r("偶尔漏过去", "A machine slips through"),
    few: r("造出几样工具", "and a few tools"),
    use: r("靠着它们", "enough to let"),
    in: r("乳糖进来了", "some lactose in"),
    change: r("其中一点", "A bit of that"),
    clip: r("扣到路障身上", "and clips onto"),
    twist: r("路障一扭", "The roadblock twists"),
    lose: r("抓不住", "loses its grip"),
    fall: r("掉了下来", "and falls off"),
    open: r("路，通了", "The road is open"),
    still: h("机器在这里", "the machine doesn't"),
    once: h("偶尔抄成", "Now and then"),
    slips: h("多半滑走", "but mostly"),
    need: h("得有个帮手", "It needs a helper"),
    rich: h("葡萄糖多的时候", "While there's plenty"),
    absent: h("帮手不来", "no helper comes"),
    low: h("葡萄糖快吃完", "When the glucose"),
    signal: h("细胞里就冒出", "a signal starts"),
    catch: h("帮手接到信号", "A helper picks"),
    dock: h("贴上 DNA", "settles on the DNA"),
    hold: h("扶住机器", "and holds the machine"),
    busy: h("这下", "And now"),
    verdict: m("verdict"),
  };
}
type Plan = ReturnType<typeof plan>;

function background(c: Pen, t: number) {
  c.drawImage(cached("inside", () => plate(960, 540, p => {
    p.drawImage(ground("water"), 0, 0, 960, 540);
    bloom(p, 371, 245, 526, 235, C.paper, .62, 31);
    bloom(p, 38, 26, 266, 155, C.ok, .12, 66);
    bloom(p, 859, 557, 344, 196, C.membrane, .16, 77);
  })), 0, 0, 960, 540);
  for (let i = 0; i < 68; i++) {
    const x = 480 + 475 * sin(i * 18.31) + 11 * cos(.58 * t + i);
    const y = 270 + 268 * cos(i * 24.75) + 8 * sin(.64 * t + i);
    dot(c, x, y, 1.7 + 3 * sin(i * 5) ** 2, wash(i % 3 ? C.card : C.machine, i % 3 ? .46 : .14));
  }
}

// A glimpse of the same book as in the gut-cell scene. Each picture
// identifies an instruction before the machine gets to work.
function book(c: Pen) {
  const leaf = cached("tool-page", () => plate(140, 156, p => {
    const page = new Path2D("M4 24Q46 3 133 15V137Q57 124 4 144Z");
    for (const dy of [6, 3, 0]) {
      p.save();
      p.translate(0, dy);
      fill(p, page, C.paper);
      line(p, page, C.inkSoft, 1.8);
      p.clip(page);
      bloom(p, -9, 63, 60, 151, C.energy, .19, 4);
      grain(p, page, .35);
      p.restore();
    }
    for (let i = 0; i < 3; i++) line(p, `M22 ${114 + 6 * i}Q69 ${102 + 6 * i} 115 ${109 + 6 * i}`, C.machine, 1.1);
  }));
  for (const side of [-1, 1]) {
    c.save();
    c.translate(678, 115);
    c.scale(side, 1);
    c.drawImage(leaf, -4, -77, 140, 156);
    c.restore();
  }
  scissors(c, 616, 102, 70);
  door(c, 740, 101, 67);
  line(c, "M678 198V240", C.inkSoft, 1.7);
}

function template(c: Pen, t: number, p: Plan, close: number) {
  // Three gene arrows, as in lactose-switch. Two of the products have
  // a job in this story.
  const pages = ease(t, p.pages, .6);
  faded(c, pages * (1 - ease(t, p.copy - .53, .61)), () => book(c));
  faded(c, pages * (1 - close), () => {
    for (let i = 0; i < 3; i++) {
      const x = 509 + 119 * i;
      const arrow = `M${x} 396h94l16 11-16 11h-94Z`;
      fill(c, arrow, mix(C.machine, C.paper, .52));
      line(c, arrow, C.inkSoft, 1.8);
    }
    say(c, tr("造工具的几页", "Pages for the tools"), 682, 454, type);
  });
  faded(c, ease(t, p.start), () => {
    entrance(c, start, track, 1 - close);
    say(c, tr("入口", "Entrance"), start, 454, { ...type, color: blue, alpha: 1 - close });
  });
  strand(c, t);
  say(c, "DNA", 139, 454, { ...type, alpha: ease(t, p.look + .84) * (1 - close) });
}

// A machine in solution has no strand in its jaws. On docking, the very
// same piece of the helix passes through the throat between the two halves.
function writer(c: Pen, t: number, x: number, y: number, hold: number, angle = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  polymerase(c, 0, 0, copier, { t, seq: "", bound: hold });
  c.restore();
  faded(c, ease(y, track - 48, 48), () => {
    c.beginPath();
    c.rect(x - copier * .49, track - 49, copier * .98, 98);
    c.clip();
    strand(c, t);
  });
}

/** A transcript grows from the top left lip, then comes free and floats up. */
function copy(c: Pen, t: number, from: number, to: number) {
  if (t < from || t > to + 1.32) return;
  const u = clamp((t - from) / (to - from)), free = ease(t, to, 1.26);
  const amount = .71 * u + .29 * ease(u, 0, 1);
  const x = lerp(start, finish, amount);
  const off = ease(t, to, .76);
  faded(c, 1 - off, () => writer(c, t, x + 59 * off, track - 114 * off, 1 - off, off * .24));
  if (amount < .03) return;
  // Feed the full ribbon through a fixed opening at the lip. Adding
  // each letter must not rescale all the ones already printed.
  faded(c, ease(amount, .03, .16) * (1 - free), () => {
    c.beginPath();
    c.rect(-50, -160, x + 13, 500);
    c.clip();
    slip(c, v => {
      const d = amount - v, wave = 14 * sin(10 * d + 1.6 * t) * sin(d * Math.PI);
      return [x - 37 - 248 * d - 104 * free, track - 48 - 137 * d + wave - 202 * free];
    }, { seq: message, t });
  });
}

function firstCopy(c: Pen, t: number, p: Plan) {
  const on = ease(t, p.arrive, Math.min(1.2, p.copy - p.arrive));
  faded(c, on, () => {
    if (t < p.copy) writer(c, t, start - 189 * (1 - on), track - 183 * (1 - on), on, -.34 * (1 - on));
    copy(c, t, p.copy, p.make + .06);
    say(c, tr("抄写的机器", "Copying machine"), start, 153, { ...type, alpha: ease(on, .75, .25) * (1 - ease(t, p.copy, .44)) });
  });
  faded(c, during(t, p.make, p.block + .45), () => tools(c, 741, 97, 104));
}

// Watch one machine come up against the obstruction. A rare, brief
// dissociation lets it through even before any lactose has entered.
function stopped(c: Pen, t: number, p: Plan) {
  const approach = ease(t, p.none, p.shut - p.none + .45);
  const go = p.rare + .72;
  const release = through(t, [p.rare, 0], [go, 1], [lerp(go, p.few, .68), 1], [p.few + .19, 0]);
  const clear = ease(t, p.rare + .29, .43);
  if (t < go) {
    const surge = 1 - approach, push = sin(5 * t) * approach * (1 - clear);
    faded(c, ease(t, p.none, .55), () => writer(c, t, lerp(228 - 110 * surge + push * 3, start, clear),
      track - 152 * surge, clear, -.31 * surge + .029 * push));
  }
  copy(c, t, go, p.few + .64);
  const land = ease(t, p.block, .87);
  const turn = ease(t, p.twist, Math.max(.62, p.lose - p.twist));
  const twist = .58 * turn + .42 * ease(t, p.lose, .65);
  const fall = ease(t, p.fall, Math.min(1.42, p.open - p.fall));
  // One rotation carries both the sugar and its binding site away.
  faded(c, land, () => {
    const lift = 1 - land + release;
    c.translate(block + 125 * fall - 81 * lift, grip - 160 * lift + 457 * fall);
    c.rotate(-.37 * lift + .12 * twist + 1.03 * fall);
    roadblock(c, 0, 0, 216, { t, open: twist });
    if (t >= p.few) induction(c, t, p, twist);
  });
  say(c, tr("路障", "Roadblock"), block, 69, { ...type, size: 32, color: rust, alpha: during(t, p.block + .4, p.rare, .45) });
}

function induction(c: Pen, t: number, p: Plan, twist: number) {
  // The door made by the rare transcript fits into a patch of membrane.
  const appear = ease(t, p.few + .18, .53), deploy = ease(t, p.use, .73);
  const cross = ease(t, p.in, p.change - p.in + .18), bend = ease(t, p.change + .14, p.clip - p.change - .27);
  const snap = ease(t, p.clip, Math.min(1.17, p.twist - p.clip - .14));
  const x = 782 - block, y = 99 + 6 * deploy - grip;
  faded(c, appear * (1 - ease(t, p.change, .6)), () => {
    faded(c, deploy, () => {
      c.translate(x, y); c.rotate(-Math.PI / 2);
      // Turn this patch away at the bottom to keep the route to the DNA clear.
      membrane(c, {
        x0: -333, x1: 210, thick: 82, t, gaps: [[-58, 58]],
        along: s => {
          if (s >= -24) return { x: s, y: 0, nx: 0, ny: -1 };
          const arc = Math.min(Math.PI / 2, (-24 - s) / 68);
          return { x: -24 - 68 * sin(arc), y: 68 * (1 - cos(arc)) + Math.max(0, -s - 24 - 34 * Math.PI),
            nx: -sin(arc), ny: -cos(arc) };
        },
      });
    });
    door(c, x, y, 103 + deploy * 39, .32 + .68 * sin(cross * Math.PI));
    faded(c, 1 - deploy, () => scissors(c, 650 - block, 92 - grip, 100));
  });
  const travel = lerp(916, 618, cross);
  faded(c, ease(t, p.in, .39), () => {
    bentSugar(c, lerp(travel - block, 0, snap), lerp(y, -116 - 20 * twist, snap), 43 + 21 * bend, bend);
  });
  say(c, tr("乳糖", "Lactose"), 618 - block, 190 - grip, { ...type, alpha: during(t, p.in + .42, p.change + .83) });
}

function failedStart(c: Pen, t: number, from: number, to: number) {
  if (t < from || t > to) return;
  const u = (t - from) / (to - from), land = ease(u, 0, .39), lose = ease(u, .45, .55);
  const x = start + 113 * (1 - land) + lose * 153;
  const y = track - 170 * (1 - land) - lose * 163;
  faded(c, during(u, 0, 1, .22), () => writer(c, t, x, y, .9 * land * (1 - lose), .18 * (1 - land) + .57 * lose));
}

function recruitment(c: Pen, t: number, p: Plan) {
  const settle = ease(t, p.dock, p.hold - p.dock);
  const catchSignal = ease(t, p.catch, Math.min(1.15, p.dock - p.catch - .12));
  const steady = ease(t, p.hold, p.busy - p.hold - .14);
  const depart = ease(t, p.absent, .94) * (1 - ease(t, p.signal, 1.33));
  const hx = lerp(178 + sin(t) * 10 - 62 * depart, seat, settle);
  const hy = lerp(181 + 8 * cos(1.51 * t) - 36 * depart, grip, settle);
  const show = ease(t, p.need, .72);
  faded(c, show * (1 - .73 * depart), () => {
    helper(c, hx, hy, 187, t, catchSignal, steady);
    say(c, tr("帮手", "Helper"), hx, hy + 39, { ...type, color: blue, alpha: 1 - ease(settle, 0, .21) });
  });
  for (const [i, [x, y]] of [[617, 98], [690, 147], [776, 87], [824, 164], [584, 189], [707, 57], [878, 84]].entries()) {
    const gone = ease(t, p.low + .18 * i, .62);
    glucose(c, x + 7 * cos(t + i), y + 6 * sin(t * 1.52 + x) + 26 * gone, 74 - 25 * gone,
      { t, alpha: ease(t, p.rich + i * .08) * (1 - gone) });
  }
  say(c, tr("葡萄糖", "Glucose"), 726, 232, { ...type, alpha: during(t, p.rich + .29, p.low + .9) });

  const fade = ease(t, p.dock, .87);
  for (const [i, [x, y]] of [[372, 132], [534, 93], [468, 184], [612, 153], [429, 64]].entries()) {
    const a = i ? 0 : catchSignal;
    faded(c, ease(t, p.signal + .24 * i) * (i ? 1 - fade : 1 - ease(a, .95, .05)), () => {
      signal(c, lerp(x + 9 * sin(t + i), hx, a), lerp(y + 8 * cos(t + x), hy - 86, a), 48);
    });
  }
  say(c, tr("信号", "Signal"), 712, 125, { ...type, alpha: during(t, p.signal + .4, p.dock + .56) });
  if (t < p.busy) {
    const on = ease(t, p.dock + .09, p.hold - p.dock + .33);
    faded(c, on, () => writer(c, t, start + 98 * (1 - on), track - 193 * (1 - on), steady, .23 * (1 - on)));
  }
}

function running(c: Pen, t: number, p: Plan) {
  // Keep the travel speed. What goes up is the frequency of starts.
  const duration = 1.73, period = 1.03;
  for (let i = 0; i < 6; i++) {
    const from = p.busy + period * i;
    if (t < from) {
      const approach = ease(t, from - .47, .47);
      faded(c, approach, () => writer(c, t, start + 38 * (1 - approach), track - 119 * (1 - approach), approach));
    }
    copy(c, t, from, from + duration);
    const made = from + duration - .34;
    faded(c, ease(t, made, .45), () => {
      const size = 72 + 3 * sin(i);
      tools(c, 840 - (i % 3) * 171, 61 + Math.floor(i / 3) * 89, size);
    });
  }
}

function switchOn(c: Pen, t: number, p: Plan) {
  const close = during(t, p.change - .27, p.open + 1.75, 1.94);
  const broad = ease(t, p.look, 1.66);
  background(c, t);
  camera(c, 480 - 19 * close, 270 - 63 * close + 36 * (1 - broad), 1.4 - broad * .4 + .41 * close, () => {
    template(c, t, p, Math.max(ease(close, .01, .23), 1 - ease(broad, .81, .19)));
    if (t < p.block + .45) firstCopy(c, t, p);
    if (t >= p.block && t < p.open) stopped(c, t, p);
    faded(c, 1 - ease(t, p.still - .45, .45), () =>
      ring(c, start, track, 100, 72, ease(t, p.open, .77), blue));
    if (t < p.still) return;
    failedStart(c, t, p.still, p.once - .15);
    const run = p.once + .48;
    if (t >= p.once - .33 && t < run) {
      const land = ease(t, p.once - .33, .81);
      faded(c, land, () => writer(c, t, start, track - (1 - land) * 165, land));
    }
    copy(c, t, run, p.slips + .21);
    failedStart(c, t, p.slips, p.rich);
    recruitment(c, t, p);
    if (t >= p.busy) running(c, t, p);
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  if (t >= p.verdict) return verdict(c, t, m);
  const inside = ease(t, p.look - .74, .99);
  if (inside < 1) meal(c, t, m);
  faded(c, inside, () => switchOn(c, t, p));
  // All that glucose is still there while the road stands open.
  const plenty = m("plenty");
  faded(c, during(t, plenty, m("helper") + .5, .7), () => {
    for (let i = 0; i < 11; i++) {
      const come = ease(t, plenty + .11 * i, .9);
      glucose(c, 86 + 79 * i + 6 * sin(t + i), 84 + 34 * sin(i * 2.7) - 120 * (1 - come), 60, { t: t + i });
    }
    say(c, tr("葡萄糖", "Glucose"), 480, 172, { ...type, alpha: ease(t, plenty + 1, .5) });
  });
}
