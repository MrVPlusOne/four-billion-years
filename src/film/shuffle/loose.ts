// Look through the seed coat at two cells. Match the sugar unit for unit,
// then let just one of the two chains come apart.
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { arrow } from "../../sims/lib";
import { inherit } from "../../sims/pea-coat-model";
import type { Moments } from "../film";
import { C, H, W, cached, camera, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { crowd, membrane } from "../membrane";
import { glucose } from "../molecules";
import { pea } from "./loose-art";
import { kitchen } from "./loose-plate";

const blue = mix(C.membrane, C.ink, .22);
const leaf = mix(C.ok, C.energy, .29);
const swelling = inherit(false, false).inside.wet / inherit(true, false).inside.wet;
const specks = crowd(52, 316, { x0: -10, y0: -10, x1: W + 10, y1: H + 10 });

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("loose", zh, en);
  return {
    start: m("loose"), same: at("同样多的糖", "Take the same amount"),
    string: at("串成一大串", "Strung together"), one: at("只算一个大个子", "just one big thing"),
    break: at("散开了", "Broken up"), many: at("就是一大群", "a whole crowd"),
    water: at("水进进出出", "Water is always moving"), more: at("就越是进来的多", "the more comes in"),
    less: at("出去的少", "than goes out"), sum: at("所以", "So what matters"),
    pieces: at("是散成了多少份", "It's how many pieces"), plate: m("plate"),
  };
}
type Plan = ReturnType<typeof plan>;

// The article uses sixteen units for this close-up. Each one has a place on
// the branch and a home in the loose crowd, with the same neighbours.
const sugar = [
  // x, y, joins to, free x, free y
  [-125, 12, -1, -125, 48], [-94, -15, 0, -132, -13], [-55, -10, 1, -78, 4],
  [-27, 19, 2, -53, 58], [13, 23, 3, 1, 11], [45, -4, 4, 45, -17],
  [85, 4, 5, 84, 18], [124, 18, 6, 139, 6],
  [-47, -49, 2, -43, -34], [-79, -73, 8, -100, -69], [-8, -62, 8, -14, -80],
  [50, -44, 5, 38, -68], [86, -62, 11, 89, -77], [126, -54, 12, 131, -47],
  [25, 61, 4, 17, 60], [65, 66, 14, 99, 67],
];

function sugars(c: Pen, t: number, p: Plan, right: boolean, scale: number) {
  const join = ease(t, p.string, .87), split = right ? ease(t, p.break, 1.12) : 0;
  const linked = join * (1 - split);
  const points = sugar.map(([x, y, , u, v], i) => {
    const drift = t + i * 2.4;
    return [
      lerp((u + 6 * Math.sin(1.3 * drift)) * scale, x + 6 * Math.sin(t * .83), linked),
      lerp((v + 6 * Math.cos(1.7 * drift)) * scale, y + 7 * Math.sin(t * 1.1), linked),
    ] as const;
  });
  c.save();
  c.rotate(.072 * Math.sin(.77 * t) * linked);
  const links = new Path2D();
  sugar.forEach(([, , parent], i) => {
    if (parent < 0) return;
    links.moveTo(...points[parent]);
    links.lineTo(...points[i]);
  });
  faded(c, join * (1 - ease(split, 0, .35)), () => {
    line(c, links, mix(C.energy, C.ink, .77), 10);
    line(c, links, C.energy, 4.8);
  });
  points.forEach(([x, y], i) => glucose(c, x, y, 34, { t: t + i }));
  c.restore();
}

// A rounded section through a seed cell. The blue membrane lies just
// inside the fibrous green wall. Use a single curve for both.
const turn = 2 * Math.PI;
function edge(a: number) {
  const r = 1 - .055 * Math.cos(4 * a) + .019 * Math.sin(5 * a - .4);
  return { x: 195 * r * Math.cos(a), y: 174 * r * Math.sin(a) };
}

function cellPaper() {
  return plate(440, 400, c => {
    c.translate(220, 200);
    const path = new Path2D();
    for (let i = 0; i < 256; i++) {
      const { x, y } = edge(i * turn / 256);
      path.lineTo(x, y);
    }
    path.closePath();
    line(c, path, mix(leaf, C.ink, .25), 43);
    line(c, path, mix(leaf, C.paper, .62), 40);
    line(c, path, wash(leaf, .53), 31);
    line(c, path, mix(leaf, C.paper, .72), 28);
    fill(c, path, C.water);
    c.clip(path);
    bloom(c, 156, 106, 160, 176, C.ok, .23, 8);
    bloom(c, -121, 140, 161, 98, C.membrane, .19, 61);
    bloom(c, -81, -86, 120, 96, C.card, .82, 30);
    line(c, path, wash(C.membrane, .1), 62);
    grain(c, path, .3);
  });
}

function cell(c: Pen, scale: number, t: number) {
  c.save();
  c.scale(scale, scale);
  c.drawImage(cached("seed cell", cellPaper), -220, -200, 440, 400);
  membrane(c, { x0: 0, x1: 1190, thick: 19, t, along(s) {
    const a = s * turn / 1190, p = edge(a), q = edge(a + .001);
    const d = Math.hypot(q.x - p.x, q.y - p.y);
    return { ...p, nx: (q.y - p.y) / d, ny: (p.x - q.x) / d };
  } });
  c.restore();
}

// Each arrow accounts for one stream of the same speed and density.
// The water is already crossing before we put the arrows over it.
function stream(c: Pen, x: number, y: number, t: number, direction: number, show: number) {
  const reach = direction * 56;
  for (let i = 0; i < 10; i++) {
    const phase = (i * .1 + .44 * t + 10 + x * .043) % 1;
    const u = x + 13 * Math.sin(i * 39 + t * 1.6 + x);
    const v = y + reach * (phase - .5) * 2.9;
    const a = .85 * Math.min(1, phase * 7, (1 - phase) * 7);
    dot(c, u, v, 4, wash(C.water, a));
    dot(c, u, v, 3.1, wash(C.membrane, a));
  }
  faded(c, show, () => {
    arrow(c, x, y - reach, x, y + reach, C.water, 8);
    arrow(c, x, y - reach, x, y + reach, blue, 4.7);
  });
}

function comparison(c: Pen, t: number, p: Plan) {
  const more = ease(t, p.more), less = ease(t, p.less);
  const wet = ease(t, p.more + .34, p.sum - p.more + .48);
  const focus = ease(t, p.pieces);
  const arrows = ease(t, p.water) * (1 - .34 * focus);
  const cells = [{ x: 238, scale: 1 }, { x: 702, scale: lerp(1, swelling, wet) }];
  const y = 295;
  for (const { x, scale } of cells) {
    c.save(); c.translate(x, y); cell(c, scale, t); c.restore();
  }
  specks(t).forEach(([x, y], i) => dot(c, x, y, 1.6 + i % 4 * .46, wash(C.membrane, .28)));
  cells.forEach(({ x, scale }, i) => {
    const right = i === 1;
    c.save();
    c.translate(x, y);
    const top = -168 * scale, flow = t + i * 1.31;
    for (const dx of [-94, -44]) stream(c, dx, top, flow, 1, arrows);
    stream(c, 95, top, flow, -1, arrows);
    faded(c, 1 - (right ? less : 0), () => stream(c, 45, top, flow, -1, arrows));
    if (right) faded(c, more, () => stream(c, 2, top, flow, 1, arrows));
    faded(c, ease(t, p.same, .53), () => sugars(c, t, p, right, scale));
    const style = { weight: 680, size: 30 + 6 * focus };
    const one = right ? during(t, p.one, p.break + .21, .41) : ease(t, p.one, .41);
    say(c, tr("1 份", "1 piece"), 0, 122, { ...style, alpha: one });
    if (right) say(c, tr(`${sugar.length} 份`, `${sugar.length} pieces`), 0, 122,
      { ...style, alpha: ease(t, p.many) });
    c.restore();
  });
  faded(c, arrows, () => {
    fill(c, "M470 34Q474 42 478 47C486 63 455 63 462 47Z", C.membrane);
    line(c, "M465 49Q463 54 469 55", C.water, 1.5);
    say(c, tr("水", "Water"), 470, 79, { size: 25, color: blue, weight: 640 });
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const table = ease(t, p.plate, .44);
  if (table < 1) {
    const enter = ease(t, p.start + .23, p.same - p.start + .22);
    c.save();
    if (enter < 1) {
      c.drawImage(ground(), 0, 0, W, H);
      pea(c, 480, 256, 214 + 450 * enter, 1, 0);
      c.beginPath();
      c.arc(480, 270, 577 * enter, 0, turn);
      c.clip();
    }
    c.drawImage(ground("water"), 0, 0, W, H);
    camera(c, 480, 270, lerp(.21, 1, enter), () => comparison(c, t, p));
    c.restore();
  }
  faded(c, table, () => kitchen(c, t, m));
}
