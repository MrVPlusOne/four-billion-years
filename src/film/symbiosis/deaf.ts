// From a window in Shanghai to a hearing cell, and back to the family tree.
import { tr } from "../../i18n";
import type { Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { mitochondrion } from "../cells";
import { atp } from "../membrane";
import { C, during, ease, faded, ground, lerp, ring, say, through } from "../kit";
import { cochlea, hearing, section } from "./deaf-ear";
import { ampoule, bacterialTarget, dose, magnify, mutation, specimen } from "./deaf-machine";
import { britain, maternal, street } from "./deaf-street";

function plan(m: Moments) {
  const d = (zh: string, en: string) => m("deaf", zh, en);
  const w = (zh: string, en: string) => m("deafwhy", zh, en);
  const die = w("死了", "They die");
  return {
    start: m("deaf"), families: d("上海有", "In thirty-six families"),
    course: d("只用过一个疗程", "a single course"), medicine: d("抗生素", "an antibiotic"),
    ordinary: d("剂量也很普通", "at an ordinary dose"), deaf: d("耳朵就聋了", "and lost their hearing"),
    drug: d("这种药", "This drug"), seize: d("卡住细菌", "jam bacteria"),
    protein: d("不让它们造蛋白质", "It stops them"), ask: d("它怎么会伤到", "So why would it"),
    why: m("deafwhy"), mito: w("线粒体里", "A mitochondrion"),
    own: w("也有一台", "has its own machine"), compare: w("模样很像", "and it looks"),
    later: w("后来在几个", "Later"), DNA: w("查出线粒体", "they found that"),
    letter: w("有一个字母", "one letter"), change: w("变了", "had changed"),
    like: w("让这台机器", "and made this machine"),
    arrives: w("药一来", "So the drug"), caught: w("把它也卡住了", "jammed it too"),
    failure: w("发电就出了毛病", "and the power"), ear: w("耳朵里听声音", "The cells that hear"),
    sound: w("最受不了断电", "can't bear that"), die,
    inherit: Math.max(w("这个字母", "And this letter"), die + 2.32),
    mother: w("跟着妈妈传", "is passed on"),
    uk: w("在英国", "In Britain"), one: w("就有一个", "one person"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.drawImage(ground(), 0, 0, 960, 540);
  if (t < p.why + .55) mystery(c, t, p);
  if (t >= p.why && t < p.inherit + .55) answer(c, t, p);
  const survey = Math.min(p.one - .48, Math.max(p.mother + 2.25, p.uk));
  faded(c, during(t, p.inherit, survey + .45, .45), () => maternal(c, ease(t, p.mother, .75)));
  faded(c, ease(t, survey, .56), () => britain(c, ease(t, p.one, .65)));
}

function mystery(c: Pen, t: number, p: Plan) {
  faded(c, 1 - ease(t, p.course, .6), () => street(c, t, p.start, p.families));
  const inner = Math.max(p.ordinary + .37, p.deaf - .78);
  const target = Math.max(p.drug, p.deaf + 1.96);
  faded(c, during(t, p.course, inner + .55, .55), () => dose(c, t, ease(t, p.course, 1.41), ease(t, p.medicine, .46)));
  faded(c, during(t, inner, target + .55, .55), () => section(c, t, ease(t, p.deaf, .46)));
  faded(c, during(t, target, p.ask + .41, .43), () => {
    const grab = ease(t, p.seize, .79);
    const run = 3 * ease(t, target + .15, p.seize - target + .64);
    bacterialTarget(c, t, run, grab, ease(t, p.protein, .46));
  });
  // The stage moves the centre of the picture 212 units left as the choices open.
  // No mitochondria or family connections while the question is unanswered.
  faded(c, during(t, p.ask + .09, p.why + .55, .55), () => {
    ampoule(c, 313, 257, .76, t);
    cochlea(c, t, 536, .72);
  });
}

function answer(c: Pen, t: number, p: Plan) {
  const expand = ease(t, p.mito + .24, 1.3), pair = ease(t, p.compare, 1.52);
  const show = ease(t, Math.max(p.mito + .9, p.own), .71);
  const caught = Math.max(p.arrives + .65, p.caught);
  // Follow the organelle out of the comparison while the jam is still visible.
  const follow = Math.max(caught + .32, p.failure - .75);
  const context = 1 - ease(t, follow - .31, .4);
  const fail = ease(t, follow, .95), leave = ease(fail, .04, .49);
  const powerLoss = Math.max(p.failure, follow + .74);
  const out = ease(t, p.ear, 1.58);
  const reveal = ease(t, p.mito, .44);
  faded(c, ease(t, p.why, .55) * (1 - expand), () => {
    hearing(c, t, 480, 148, 1.24, 5, reveal, true, () => 0);
    ring(c, 480, 257, 87, 209, ease(t, p.why + .52, .79), C.membrane);
  });
  // Return to the same cell. The surviving cells keep sending signals past
  // the empty places after the three central cells have fallen silent.
  faded(c, ease(t, p.ear + .63, .87) * (1 - ease(t, p.inherit, .55)), () => {
    hearing(c, t, 480, 155, 1.12, 7, 1, out < 1, i => {
      if (Math.abs(i) > 1) return 0;
      const delay = .17 * (i + 1);
      return .37 * ease(t, p.sound + delay, .42) + .63 * ease(t, p.die + delay, .48);
    });
    say(c, tr("听声音的细胞", "Sensory hair cells"), 480, 45, { size: 28, weight: 620, alpha: 1 - ease(t, p.inherit - .48, .48) });
  });
  // Follow one organelle all the way from the cell to the comparison and back.
  const travel = (cell: number, detail: number, top: number, power: number, back: number) =>
    lerp(lerp(lerp(cell, detail, expand), top, pair), lerp(power, back, out), fail);
  const x = travel(480, 224, 141, 480, 480), y = travel(148 + 68 * 1.24, 262, 66, 211, 155 + 68 * 1.12);
  const size = travel(63 * 1.24, 350, 152, 650, 63 * 1.12), angle = travel(-.69, -.25, -.12, -.08, -.69);
  if (out < 1) mitochondrion(c, x, y, size, { angle, t, alpha: reveal });
  say(c, tr("线粒体", "Mitochondrion"), 224, 401, { size: 30, weight: 640, alpha: ease(expand, .77, .23) * (1 - ease(pair, 0, .32)) });
  say(c, tr("线粒体", "Mitochondrion"), 239, 66, { align: "left", size: 26, weight: 620, alpha: ease(pair, .7, .3) * context });
  faded(c, show * (1 - leave), () => {
    const inspect = Math.max(p.compare + 3.02, p.later);
    const close = ease(t, inspect, Math.max(1.5, Math.min(2.1, p.DNA - inspect)));
    const fit = ease(t, p.like, .88);
    const drug = ease(t, p.arrives, caught - p.arrives);
    const run = through(t, [p.own, 0], [p.later, 2], [p.arrives, 3.6], [caught, 4]);
    faded(c, expand * (1 - ease(pair, 0, .31)), () => magnify(c));
    specimen(c, t, pair, close, fit, drug, run, false, context);
    faded(c, ease(pair, .76, .24), () => specimen(c, t, 1, close, 1, 1, 3, true, context));
    const flip = ease(t, p.change, .67);
    faded(c, ease(t, p.DNA, .51) * context, () => {
      const point = during(t, p.like, p.arrives, .62);
      mutation(c, t, flip, ease(t, p.letter, .46), point);
    });
  });
  for (const i of [-1, 0, 1]) {
    const spent = ease(t, powerLoss + .4 + .3 * (i + 1), .48);
    faded(c, ease(fail, .48, .5) * (1 - spent), () => atp(c, 480 + i * 154, 431 + 6 * Math.sin(i + 2 * t), 29));
  }
}
