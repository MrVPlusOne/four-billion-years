// Read both trees from the living cells at the bottom back towards the past.
// The gold belongs to the mitochondria. The ink can go on without them.
import { tr } from "../../i18n";
import { bloom, dot, fill, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, mitochondrion, nucleus } from "../cells";
import { oval, rim, surface } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { dna } from "../molecules";
import { kitchen } from "./once-kitchen";
import { gut, swimmer } from "./once-swimmer";

const gold = mix(C.energy, C.proton, .18), ochre = mix(gold, C.ink, .51);
const pencil = mix(C.machine, C.paper, .36);
const xs = [172, 472, 781];

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("once", zh, en);
  const b = (zh: string, en: string) => m("without", zh, en);
  return {
    only: a("好像只成功过一次", "it only ever worked once"),
    you: a("你，", "You."), flowers: a("窗台上的花", "The flowers"), pan: a("锅里的蘑菇", "The mushrooms"),
    trace: a("把大家的线粒体", "Trace everyone's"), run: a("一个一个往回追", "mitochondria back"),
    first: a("追到的", "and they all lead"), one: a("同一个祖先", "the same ancestor"),
    yes: b("有。有几种", "There are."), tiny: b("有几种很小的生物", "A few tiny living things"),
    empty: b("身上一个线粒体", "have no mitochondria"), question: b("难道它们家", "Did their family"),
    compare: b("把它们的 DNA", "Compare their DNA"), pair: b("跟亲戚们的比一比", "with their relatives'"),
    tree: b("就露馅了", "and it gives them away"), cousins: b("许多亲戚家里都有", "Many of their relatives"),
    up: b("往上追", "and so did"), ancestor: b("那位老祖宗", "the ancestor"),
    had: b("也早就有了", "they share"), before: b("它们不是没有过", "They did have them once"),
    later: b("是后来", "And later on"), lost: b("又把它弄丢了", "they lost them"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const open = ease(t, p.yes, .83);
  if (open < 1) home(c, t, p);
  faded(c, open, () => exception(c, t, p));
}

// A little of the cell around the particular mitochondrion being followed.
function sample(c: Pen, t: number, i: number, x: number, y: number, size: number) {
  c.save();
  c.translate(x, y); c.scale(size / 100, size / 100);
  if (i === 1) {
    animalCell(c, 0, 0, 100, { cut: 0, t });
  } else {
    const wall = i ? oval(0, 0, 54, 42, -.13) : new Path2D("M-48-29Q-48-44-33-45L38-43Q51-42 50-27L49 33Q48 43 33 43L-35 44Q-49 43-48 28Z");
    const ink = i ? mix(C.energy, C.selfish, .46) : C.ok;
    surface(c, wall, 54, 46, mix(ink, C.paper, .85));
    rim(c, wall, ink, 4);
    c.save(); c.scale(.91, .9);
    rim(c, wall);
    c.restore();
  }
  if (i !== 1) {
    const vacuole = i ? oval(-18, 13, 17, 14, .11) : oval(15, 15, 25, 18, -.12);
    fill(c, vacuole, wash(i ? C.paper : C.selfish, i ? .78 : .17));
    line(c, vacuole, wash(C.ink, .54), .95);
  }
  const nuclei = [[-25, 13, 24], [-10, 19, 31], [17, 12, 27]];
  const [u, v, diameter] = nuclei[i];
  nucleus(c, u, v, diameter, { t });
  const small = [
    [[-13, 31, -.22], [-34, -22, 1.45], [36, -10, 1.26]],
    [[28, 7, -.84], [-35, 3, 1.39], [16, 26, -.41]],
    [[-36, -5, -1.13], [36, -11, 1.24]],
  ];
  for (const [dx, dy, a] of small[i]) {
    mitochondrion(c, dx, dy + Math.sin(t + dx), 15, { t, angle: a + .12 * Math.sin(t + dy) });
  }
  mitochondrion(c, 0, -17, 57, { t, angle: -.11 + .041 * Math.sin(.92 * t) });
  c.restore();
}

function home(c: Pen, t: number, p: Plan) {
  c.drawImage(ground(), 0, 0, 960, 540);
  const pull = ease(t, lerp(p.only, p.you, .35), .48 + .65 * (p.you - p.only));
  const down = ease(t, p.trace, 1.51);
  kitchen(c, t, ease(t, p.you, .5), ease(t, p.flowers), ease(t, p.pan), down);
  const y = lerp(272, 86, pull) + 169 * down, size = lerp(474, 129, pull) + 6 * down;
  const find = ease(t, p.only, .83);
  const pair = ease(t, p.run, p.first - p.run + .18);
  const join = ease(t, p.first + .18, p.one - p.first);
  const plant = ease(t, p.run + .1, p.one - p.run + .08);
  xs.forEach((x, i) => {
    const u = i === 1 ? 492 : x;
    const v = lerp([200, 202, 294][i], [367, 365, 381][i], down);
    faded(c, i === 1 ? ease(t, p.you + .34) : down, () => {
      line(c, `M${x} ${y}L${u} ${v}`, C.inkSoft, 1.65);
      dot(c, u, v, 4.3, C.inkSoft);
      dot(c, u, v, 3.3, C.paper);
    });
    faded(c, i === 1 ? 1 : ease(t, p.trace + .15 * i, .5), () => sample(c, t, i, x, y, size));
  });
  branch(c, [xs[1], y - 39, 622, 149], pair);
  branch(c, [xs[2], y - 39, 622, 149], pair);
  branch(c, [622, 149, 455, 68], join);
  branch(c, [xs[0], y - 39, 455, 68], plant);
  faded(c, ease(pair, .95, .05), () => mark(c, 622, 149, 8));
  faded(c, 1 - ease(pull, 0, .54), () => {
    line(c, `M${472 + (.29 + .06 * find) * size} ${y - .23 * size}L694 111H728`, C.inkSoft, 1.6);
    say(c, tr("线粒体", "Mitochondrion"), 742, 110, { align: "left", size: 23, weight: 600 });
  });
  faded(c, 1 - pull, () => ring(c, 472, y - .17 * size, .35 * size, .19 * size, find, ochre));
  faded(c, ease(t, p.one, .51), () => {
    token(c, t, 455, 68, 35);
    caption(c, 68);
  });
}

function caption(c: Pen, y: number) {
  say(c, tr("共同祖先", "Common ancestor"), 508, y, { size: 28, weight: 650, align: "left" });
}

function mark(c: Pen, x: number, y: number, r: number) {
  dot(c, x, y, r + 2.3, C.paper);
  dot(c, x, y, r, ochre);
  dot(c, x, y, r - 1.7, gold);
}

function token(c: Pen, t: number, x: number, y: number, r: number) {
  mark(c, x, y, r);
  mitochondrion(c, x, y, 1.57 * r, { t, angle: -.24 });
}

// The moving drop and the ink behind it use the same curve, in either direction.
type Arc = [number, number, number, number];
function branch(c: Pen, [x0, y0, x1, y1]: Arc, k: number, pen: "ink" | "gold" | "loss" = "gold") {
  if (k <= 0) return [x0, y0];
  const path = new Path2D();
  const at = (u: number) => lerp(x0, x1, u * u * (3 - 2 * u));
  for (let j = 0; j <= 60; j++) {
    const u = k * j / 60;
    path.lineTo(at(u), lerp(y0, y1, u));
  }
  const x = at(k), y = lerp(y0, y1, k);
  if (pen === "ink") line(c, path, pencil, 4.4);
  else {
    line(c, path, ochre, 7.8);
    line(c, path, gold, 5.2);
    if (pen === "gold") faded(c, ease(k, 0, .05), () => mark(c, x, y, 10 - 2 * ease(k, .91, .09)));
  }
  return [x, y];
}

function exception(c: Pen, t: number, p: Plan) {
  const age = t - p.yes, apart = ease(t, p.compare, 1.63);
  const change = Math.max(p.tree, p.pair + 1.81);
  const tree = ease(t, change, 1.05), paired = ease(t, p.pair, .49);
  const seek = ease(t, p.tiny, p.empty - p.tiny + .82);
  gut(c, age, apart);
  const x = lerp(585 - 14 * age + 6 * Math.sin(age), 755 + 26 * tree, apart);
  const y = lerp(274 + 11 * Math.cos(age * 1.2), 355 + 20 * tree, apart);
  const angle = lerp(.17 + .067 * Math.sin(age * 1.76), .15, apart);
  const size = lerp(295 + 91 * seek, 226 - 57 * tree, apart);
  const observe = ease(t, p.empty, .48) * (1 - ease(t, p.question + .38, .55));
  faded(c, observe, () => {
    c.drawImage(cached("paper", () => plate(400, 108, q => {
      bloom(q, 200, 54, 149, 34, C.paper, .77, 81);
      bloom(q, 200, 54, 155, 28, C.paper, .73, 16);
    })), 315, 9, 400, 108);
    say(c, tr("没有线粒体", "No mitochondria"), 515, 63, { size: 29, weight: 650 });
  });
  faded(c, ease(tree, .44, .56), () => family(c, t, p));
  swimmer(c, x, y, size, age, angle);
  faded(c, paired, () => swimmer(c, 207 - 35 * tree, y, 226 - 57 * tree, age + 3, -.17, 1));
  faded(c, tree, () => swimmer(c, 472, y, 157, age + 1.7, -.32, 2));
  faded(c, 1 - ease(tree, 0, .38), () => compare(c, t, p, apart, paired, x, y));
  relatives(c, t, p);
}

function compare(c: Pen, t: number, p: Plan, apart: number, paired: number, x: number, y: number) {
  // A schematic alignment of the same stretch of one strand in each cell.
  const scan = ease(t, p.pair + .12, .62);
  const seq = ["ACTTGTCAGG", "ACTTCTCAGG"];
  for (const i of [0, 1]) {
    const k = i ? paired : ease(apart, .81, .19);
    const row = i ? 215 : 143;
    faded(c, k, () => {
      line(c, i ? "M268 166L181 166L159 323" : `M692 94L741 94L${x - 46} ${y - 55}`, C.inkSoft, 1.6);
      dna(c, [[275, row], [685, row]], {
        seq: seq[i], t, strands: ["old", null],
        mark: j => ({ highlight: seq[0][j] === seq[1][j] ? ease(scan, j / 12, .18) : 0 }),
      });
    });
  }
  say(c, "DNA", 480, 54, { weight: 650, size: 27, alpha: apart });
}

const left: Arc = [192, 341, 455, 83];
const middle: Arc = [491, 326, 622, 193];
const stem: Arc = [622, 193, 455, 83];
const right: Arc = [622, 193, 781, 338];

function family(c: Pen, t: number, p: Plan) {
  for (const arc of [left, middle, stem, right]) branch(c, arc, 1, "ink");
  for (const [x, y] of [[455, 83], [622, 193]]) dot(c, x, y, 8, C.inkSoft);
  const arrive = ease(t, p.had, .55), up = ease(t, p.up, p.had - p.up);
  branch(c, left, up);
  branch(c, middle, ease(t, p.up, p.ancestor - p.up + .16));
  branch(c, stem, ease(t, p.ancestor + .16, p.had - p.ancestor));
  faded(c, ease(t, p.ancestor), () => caption(c, 83));
  faded(c, arrive, () => token(c, t, 455, 83, 35));
  const down = ease(t, p.before, p.later - p.before + .32), gone = ease(t, p.lost, .36);
  const [x, y] = branch(c, right, .57 * down, "loss");
  faded(c, ease(t, p.ancestor, .46), () => mark(c, 622, 193, 8));
  faded(c, ease(t, p.before, .5) * (1 - gone), () => token(c, t, x, y, 26 - 17 * gone));
  faded(c, gone, () => {
    line(c, "M727 264L748 234H764", C.inkSoft, 1.6);
    say(c, tr("后来丢了", "Lost later"), 779, 233, { align: "left", size: 24, weight: 650 });
  });
}

function relatives(c: Pen, t: number, p: Plan) {
  const lit = ease(t, p.cousins, .56);
  faded(c, lit, () => {
    for (const x of [192, 491]) token(c, t, x, 369, 25);
  });
}
