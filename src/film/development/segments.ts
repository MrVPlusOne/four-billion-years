import { tr } from "../../i18n";
import { bloom, dot, fill, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, camera, clamp, drawn, during, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import { body, face, front, haltere, rear, wing } from "./segments-art";
import { room } from "./segments-room";

function plan(m: Moments) {
  const q = (zh: string, en: string) => m("fourwings", zh, en);
  const a = (zh: string, en: string) => m("segment", zh, en);
  const l = (zh: string, en: string) => m("lewis", zh, en);
  return {
    start: m("fourwings"), legs: q("哪一节长腿", "which one grows legs"), wings: q("哪一节长翅膀", "which one grows wings"),
    one: q("只有一对翅膀", "one pair of wings"), behind: q("翅膀后面那一节", "The segment behind"),
    drums: q("一对小小的鼓槌", "a pair of tiny drumsticks"), balance: q("飞的时候", "keep it steady"),
    which: q("这一节是什么", "What that segment"), gene: q("一个基因", "one gene"),
    others: q("它管着许多", "in charge of many"), broken: q("它要是在这里坏了", "If that gene breaks"),
    answer: m("segment"), perfect: a("完完整整的", "perfectly formed"), explain: a("这个基因", "This gene"),
    tells: a("它只管告诉", "It only tells"), before: a("前面那一节", "the one in front"),
    after: a("你是后面这一节", "you're the one behind"),
    silent: a("它不说话了", "When the gene goes silent"), copy: a("就把自己当成", "takes itself"),
    other: a("还有一种果蝇", "In another kind of fly"), feelers: a("该长触角", "Where its antennae"),
    feet: a("长出了一对腿", "it has a pair of legs"),
    lewis: m("lewis"), lab: l("来自美国人", "came from the lab"), name: l("刘易斯", "Edward Lewis"),
    decades: l("他花了几十年", "He spent decades"), looking: l("一只一只地看", "looking at flies"),
    fascinated: l("最让他着迷", "What fascinated him"), tidy: l("它们错得", "how tidy"),
    wing: l("翅膀，是", "The wing is"), leg: l("腿，是", "The leg has"), joints: l("一节一节的腿", "all its joints"),
    wrong: l("只是，长错了", "They're just in"), so: l("所以", "So how"),
    build: l("造翅膀的本事", "how to build a wing"), where: l("和在哪里造", "and where to build it"),
  };
}
type Plan = ReturnType<typeof plan>;
const sides = [-1, 1];
const honey = mix(C.energy, C.paper, .57);

// Slow motion, with the balancing organs beating opposite the wings.
// Both adult forms are drawn about the same pair of posterior hinges.
function appendages(c: Pen, t: number, extra: number, beat = 0, light = 0, dim = 0) {
  const stroke = beat * Math.sin(5.4 * t);
  for (const s of sides) {
    c.save();
    c.scale(s, 1);
    c.translate(62, 0);
    const flutter = .022 * Math.sin(t * 2.8 + s * .2);
    faded(c, 1 - dim, () => wing(c, -.31 - .115 * extra + .16 * stroke + flutter, 1, light));
    c.translate(-9, 70);
    faded(c, 1 - ease(extra, 0, .24), () => haltere(c, .58 - .27 * stroke - 1.4 * flutter));
    faded(c, 1 - dim, () => wing(c, lerp(.69, .34, extra) + .37 * flutter, extra, light));
    c.restore();
  }
}

// The lever from the switches film. Its contact opens at the question.
// The smaller switches are downstream of it, all in the same segment.
function contact(c: Pen, x: number, y: number, r: number, k: number) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  dot(c, 0, 0, 1.08, C.paper);
  dot(c, 0, 0, 1, C.ink);
  dot(c, 0, 0, .887, mix(C.dead, mix(C.energy, C.paper, .48), k));
  const a = lerp(.27, -.84, k);
  const d = `M-.4 .35l${1.06 * Math.cos(a)} ${1.06 * Math.sin(a)}`;
  line(c, d, C.ink, .24);
  line(c, d, C.paper, .095);
  dot(c, -.4, .35, .18, C.ink);
  dot(c, .35, -.43, .18, C.ink);
  c.restore();
}

function band(c: Pen, p: Path2D, ink: string, k: number) {
  faded(c, k, () => {
    fill(c, p, wash(ink, .67));
    line(c, p, C.paper, 3.6);
    line(c, p, mix(ink, C.ink, .24), 2);
  });
}

function marks(c: Pen, t: number, p: Plan, on: number) {
  const illuminated = during(t, p.gene, p.answer + .68, .43) + during(t, p.explain, p.copy + .4, .48);
  const example = during(t, p.before, p.other, .55);
  const same = ease(t, p.copy, .6);
  const highlight = during(t, p.behind, p.answer + .5, .5) + during(t, p.tells, p.other, .5);
  band(c, front, C.ok, example);
  band(c, rear, mix(mix(C.dead, C.energy, on), C.ok, same), highlight);
  faded(c, illuminated, () => {
    faded(c, during(t, p.others, p.answer + .3, .42), () => {
      for (const s of sides) for (let j = 0; j < 2; j++) {
        const x = s * (j === 0 ? 35 : 47), y = j === 0 ? 81 : 60;
        const k = ease(t, p.others + .2 * j, .65);
        const path = `M0 72Q${s * 25} 72 ${x} ${y}`;
        drawn(c, path, 56, k, C.ink, 3.6);
        drawn(c, path, 56, k, mix(C.dead, C.energy, on), 1.9);
        faded(c, k, () => contact(c, x, y, 8, on * k));
      }
    });
    contact(c, 0, 71, 19, on);
  });
}

function identify(c: Pen, t: number, p: Plan, zoom: number, y: number) {
  const first = tr("前面那一节", "The one in front");
  const second = tr("后面这一节", "The one behind");
  const show = 1 - ease(t, p.silent + .49, .66);
  for (const i of [0, 1]) {
    const v = y + i * zoom * 70, alpha = ease(t, i ? p.after : p.before) * show;
    faded(c, alpha, () => {
      const end = 480 - (i ? 51 : 62) * zoom;
      const ink = i ? mix(C.energy, C.ink, .41) : C.ok;
      bloom(c, 189, v, 145, 36, C.paper, 1, 17);
      bloom(c, 194, v, 132, 32, C.paper, 1, 7);
      const leader = `M302 ${v}H${end}`;
      line(c, leader, C.paper, 5);
      line(c, leader, ink, 2);
      dot(c, end, v, 5, C.paper);
      dot(c, end, v, 3, ink);
      say(c, i ? second : first, 288, v, { size: 25, weight: 630, align: "right" });
    });
  }
}

function overhead(c: Pen, t: number, p: Plan) {
  const active = ease(t, p.tells, .65) - ease(t, p.silent, .7);
  const on = 1 - ease(t, p.broken, .5) + active;
  const extra = ease(t, p.answer + .25, 1.08) - active;
  const legLight = during(t, p.legs, p.wings + .21, .42);
  const wingLight = during(t, p.wings, p.one + .52, .58) + during(t, p.perfect, p.explain, .56);
  const beat = during(t, p.one, p.behind + .16, .41) * .66 + during(t, p.balance, p.which + .35, .53);
  const focus = ease(t, p.which, 1.83) - ease(t, p.answer, 1.5);
  const dim = legLight * .85 + during(t, p.tells, p.copy + .82, .7) * .71;
  const zoom = through(t, [p.start, 1.04], [p.wings, 1], [p.behind, 1], [p.drums + .65, 1.63], [p.answer, 1.63],
    [p.answer + 1.51, 1], [p.explain + .62, 1], [p.tells + .7, 1.62], [p.copy + .47, 1.62], [p.other - .35, 1]) + focus * .29;
  const target = 46 + 29 * focus;
  const y = 270 - target * zoom;
  camera(c, 0, target, zoom, () => {
    const tilt = through(t, [p.balance, 0], [lerp(p.balance, p.which, .36), .091],
      [lerp(p.balance, p.which, .72), -.023], [p.which, 0]);
    c.rotate(tilt);
    body(c, legLight);
    // Wash across one plate at a time from head to tail.
    const progress = clamp((t - p.start) / (p.legs - p.start));
    band(c, front, honey, during(progress, .04, .54, .19));
    band(c, rear, honey, during(progress, .24, .74, .19));
    for (let i = 0; i < 4; i++) {
      const u = .42 + .092 * i, w = 56 - i * 4;
      faded(c, during(progress, u, u + .28, .13), () =>
        line(c, `M${-w} ${144 + i * 25}q${w} -9 ${2 * w} 0`, honey, 3.1));
    }
    appendages(c, t, extra, beat, wingLight, dim);
    marks(c, t, p, on);
    faded(c, 1 - ease(t, p.balance, .57), () => {
      for (const s of sides) ring(c, s * 99, 100, 23, 21, ease(t, p.drums, .61));
    });
  });
  identify(c, t, p, zoom, y);
}

function head(c: Pen, t: number, p: Plan) {
  const k = ease(t, p.feet, .91);
  const side = ease(t, p.lewis, 1.16);
  const zoom = 1.18 - .1 * ease(t, p.feelers, 1.54) - .47 * side;
  c.save();
  c.translate(-238 * side, 0);
  camera(c, 0, 10, zoom, () => {
    face(c, t, k);
    faded(c, 1 - ease(t, p.feet, .46), () => {
      for (const s of sides) {
        const draw = ease(t, p.feelers, .56);
        ring(c, s * 52, -9, 35, 58, draw, C.paper);
        ring(c, s * 52, -9, 38, 61, draw);
      }
    });
  });
  c.restore();
  faded(c, ease(side, .47, .53), () => {
    c.translate(716, 247);
    c.scale(.53, .53);
    body(c);
    appendages(c, t, 1);
  });
}

// The two specimens occupy the same page in turn, so every vein and joint
// is visible. Only at “the wrong place” does the pen return to the sockets.
function specimens(c: Pen, t: number, p: Plan) {
  const turn = ease(t, p.leg, .59);
  const fromStage = during(t, p.fascinated, p.tidy + 1.2, 1.1);
  const light = during(t, p.wing, p.leg + .46, .56);
  faded(c, 1 - turn, () => camera(c, 0, 46, 1 + .06 * fromStage, () => {
    body(c);
    appendages(c, t, 1, 0, light);
  }));
  faded(c, turn, () => camera(c, 0, 10, 1.09, () => {
    face(c, t, 1, during(t, p.joints, p.wrong + .26, .36));
    const k = ease(t, p.wrong, .46);
    for (const side of sides) {
      ring(c, side * 32, -38, 27, 27, k, C.paper);
      ring(c, side * 32, -38, 30, 30, k);
    }
  }));
}

function cards(c: Pen, t: number, p: Plan) {
  const apart = ease(t, p.so, Math.max(1.58, p.where - p.so + .18));
  for (const s of sides) {
    const how = s < 0;
    const show = ease(t, how ? p.so : p.where, .67);
    faded(c, show, () => {
      c.translate(480 + s * 216 * apart, 253 + 20 * (1 - show));
      const sheet = "M-202-187L202-186L201 187L-201 188Z";
      fill(c, sheet, C.card);
      line(c, sheet, C.dead, 1.4);
      line(c, "M-180 99L181 98", C.line, 1.4);
      const caption = how ? tr("造翅膀的本事", "How to build a wing") : tr("在哪里造", "Where to build it");
      say(c, caption, 0, 141, { weight: 660, size: 29, alpha: how ? ease(t, p.build, .45) : 1 });
      if (how) {
        c.translate(-136, 18);
        c.scale(.93, .93);
        wing(c, -.465, 1, during(t, p.build, p.where, .55));
        return;
      }
      c.translate(0, -65);
      c.scale(.44, .44);
      body(c);
      appendages(c, t, 0, 0, 0, .54);
      band(c, front, C.ok, 1);
      c.scale(2.5, 2.5);
      for (const side of sides) ring(c, side * 62 / 2.5, 0, 15, 15, ease(t, p.where + .21, .57));
    });
  }
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.drawImage(ground(), 0, 0, 960, 540);
  faded(c, 1 - ease(t, p.other, .59), () => overhead(c, t, p));
  faded(c, during(t, p.other, p.lab + .69, .61), () => head(c, t, p));
  const enter = ease(t, p.lab, .78);
  const leave = ease(t, p.fascinated, .95);
  faded(c, enter * (1 - leave), () => {
    const pass = clamp((t - p.decades) / (p.fascinated - p.decades));
    const closer = ease(t, p.looking, p.fascinated - p.looking);
    room(c, t, during(t, p.name, p.looking + 1, .58), pass, closer);
  });
  faded(c, leave * (1 - ease(t, p.so, .61)), () => specimens(c, t, p));
  faded(c, ease(t, p.so, .82), () => c.drawImage(ground("earth"), 0, 0, 960, 540));
  if (t >= p.so) cards(c, t, p);
}
