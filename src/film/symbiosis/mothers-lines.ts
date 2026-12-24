// Follow the same ten maternal families twice. Each horizontal thread
// belongs to one family. A father can connect it to a different thread.
import { tr } from "../../i18n";
import { bloom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { PER_CELL, redChance } from "../../sims/mitoline-model";
import { seeded } from "../../sims/random";
import { mitochondrion } from "../cells";
import { edge, oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { margin } from "./tsar-woods";

const gold = mix(C.energy, C.ink, .18), slate = mix(C.machine, C.ink, .55);
const scarlet = mix(C.selfish, C.ink, .19);
const source = 4;
const fathers = [
  [1, 0, 3, 2, 5, 4, 7, 6, 9, 8],
  [1, 0, 4, 6, 2, 7, 3, 5, 9, 8],
  [2, 3, 0, 4, 1, 8, 5, 9, 6, 7],
];

// Hold the pairings fixed for this illustration and use the lecture's
// within-cell draws. The next shot samples the parents as well.
function pedigree(both: boolean) {
  const random = seeded(263);
  const copies = (n: number) => {
    let count = 0;
    for (let i = 0; i < (both ? PER_CELL / 2 : PER_CELL); i++) count += Number(random() < redChance(n));
    return count;
  };
  let cells: number[] = Array.from({ length: 10 }, (_, i) => Number(i === source));
  return fathers.map(pair => {
    const trace = pair.map((father, i) => ({ father, direct: copies(cells[i]), cross: both ? copies(cells[father]) : 0 }));
    cells = trace.map(d => d.direct + d.cross);
    return trace;
  });
}
const both = pedigree(true), one = pedigree(false);

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("onlymother", zh, en);
  return {
    pair: a("要是爸爸妈妈", "If mitochondria"), mix: a("每次都混在一起", "got mixed"),
    red: a("像酵母", "a freeloader"), spread: a("就能从一家", "could spread"),
    only: a("只从妈妈", "If only mothers"),
    father: a("它就没法", "it can't use"), another: a("钻进别人家", "slip into another"),
    fail: a("自己这一家", "And if its own"), gone: a("它也跟着", "it goes down"),
    return: a("你的线粒体", "That may well"), mother: a("只来自妈妈", "your mitochondria"),
  };
}

// The medallions follow the opening family tree. A father is a square.
function seal(c: Pen, x: number, y: number, r: number, father = false) {
  const ink = father ? C.machine : C.energy;
  const tile = cached("parent-" + father, () => plate(156, 156, q => {
    q.translate(78, 78);
    const border = (s: number) => {
      if (!father) return oval(0, 0, s);
      const p = new Path2D();
      p.roundRect(-s, -s, 2 * s, 2 * s, 10);
      return p;
    };
    const shape = border(75);
    fill(q, shape, mix(C.paper, ink, .12));
    q.save(); q.clip(shape);
    bloom(q, -39, 58, 129, 60, ink, .51, 31);
    bloom(q, 72, -49, 47, 126, ink, .21, 15);
    bloom(q, -35, -26, 80, 68, C.paper, .82, 68);
    grain(q, shape, .32);
    for (let i = 0; i < 17; i++) line(q, `M${i * 4.5 - 86} 79l-92-92`, wash(slate, .44), .96);
    q.restore();
    line(q, border(68), wash(slate, .79), 1.25);
    line(q, shape, mix(slate, ink, .22), 3.2);
  }));
  c.drawImage(tile, x - r, y - r, r * 2, r * 2);
}

function copy(c: Pen, x: number, y: number, r: number, red: boolean) {
  const shape = oval(x, y, red ? r : r * 1.5, red ? r : r * .66, -.56);
  line(c, shape, C.paper, 4.4);
  fill(c, shape, red ? C.selfish : C.ok);
  line(c, shape, edge(red ? C.selfish : C.ok), 1.4);
  if (red) line(c, oval(x, y, r * .53), C.paper, 1.8);
}

function branch(c: Pen, path: string, length: number, k: number, color = gold) {
  drawn(c, path, length, k, wash(color, .14), 16);
  drawn(c, path, length, k, color, 6);
  drawn(c, path, length, k, wash(C.paper, .46), 1.6);
}

// The father comes from the row with the first red copy. Show one cross
// in close-up alongside the paths it opens in the rest of the pedigree.
function parents(c: Pen, t: number, join: number, red: number, pass: number, only: number) {
  const a = 100, b = 283;
  const label = { size: 24, weight: 650 };
  branch(c, `M${a} 151L${b} 264`, 216, join);
  faded(c, 1 - only, () => branch(c, `M${a} 375L${b} 264`, 216, join, slate));
  seal(c, a, 151, 56);
  seal(c, a, 375, 56, true);
  const sway = 2 * Math.sin(t * 2);
  copy(c, a, 151 + sway, 17, false);
  faded(c, 1 - red, () => copy(c, a, 375 - sway, 17, false));
  faded(c, red, () => copy(c, a, 375 - sway, 20, true));
  faded(c, join, () => {
    seal(c, b, 264, 58);
    copy(c, lerp(a, b, join), lerp(151, 248 + 16 * only, join), 13, false);
    faded(c, (1 - pass) * (1 - only), () => copy(c, lerp(a, b, join), lerp(375, 280, join), 13, false));
    say(c, tr("孩子", "Child"), b, 347, label);
  });
  faded(c, ease(pass, .04, .19), () => copy(c, lerp(a, b, pass), lerp(375 - sway, 280, pass), 16, true));
  say(c, tr("妈妈", "Mother"), a, 75, label);
  say(c, tr("爸爸", "Father"), a, 451, label);
  say(c, tr("捣乱的", "Freeloader"), a + 13, 283, { ...label, color: scarlet, alpha: red });
}

const y = (row: number) => 65 + row * 43;

function threads(c: Pen, t: number, p: ReturnType<typeof plan>, trace: typeof both, red: number, forward: number) {
  const fail = ease(t, p.fail + .28, .97);
  const next = ease(t, p.gone, .87);
  const first = 1 - ease(t, p.pair, 1.92), last = ease(t, p.fail + .29, 1.58);
  const dx = 158 + 63 * first + 18 * last;
  const x = (step: number) => 405 - 256 * (first + last) + step * dx;
  // First draw the family lines. Highlight only crossings that actually
  // carry red, so the eye can follow a single branch through the crowd.
  for (let i = 0; i < 10; i++) {
    const v = y(i);
    // Keep the past on the page. Only the other families add a generation.
    faded(c, i === source ? 1 - .65 * fail : 1, () => {
      const child = i === source ? 0 : next;
      line(c, `M${x(0)} ${v}H${x(3 + child)}`, wash(gold, .51), 3.1);
      for (let j = 0; j <= 4; j++) faded(c, j === 4 ? ease(child, .65, .35) : 1, () => {
        const cell = oval(x(j), v, 16.2);
        fill(c, cell, mix(C.paper, C.energy, .14));
        line(c, cell, wash(slate, .69), 1.45);
        if (i !== source || !fail) copy(c, x(j), v + 1.3 * Math.sin(t * 1.7 + i + j), 7, false);
      });
    });
  }
  faded(c, red * (1 - .62 * next), () => {
    const marks: [number, number][] = [];
    const route = (from: number, to: number, j: number, k: number) => {
      const start = x(j), dy = y(to) - y(from);
      const path = `M${start} ${y(from)}L${start + dx} ${y(to)}`;
      const length = Math.hypot(dx, dy);
      drawn(c, path, length, k, C.paper, 7);
      drawn(c, path, length, k, C.selfish, 3.5);
      marks.push([start + k * dx, y(from) + k * dy]);
    };
    trace.forEach((generation, j) => {
      const k = lerp(ease(forward, j, 1), clamp(forward - j), .34);
      if (!k) return;
      generation.forEach(({ father, direct, cross }, i) => {
        if (direct) route(i, i, j, k);
        if (cross) route(father, i, j, k);
      });
    });
    for (const [u, v] of marks) copy(c, u, v, 12, true);
    copy(c, x(0), y(source), 14, true);
  });
}

function maternal(c: Pen, t: number, open: number, travel: number) {
  const labels = [tr("外婆", "Grandmother"), tr("妈妈", "Mother"), tr("你", "You")];
  faded(c, .29 * open, () => margin(c));
  const v = lerp(y(5), 250, open), r = lerp(17, 92, open);
  const a = lerp(149, 190, open), b = lerp(501, 770, open);
  branch(c, `M${a} ${v}H${b}`, b - a, 1);
  labels.forEach((name, i) => {
    const u = lerp(a, b, i / 2);
    seal(c, u, v, r);
    const take = i === 2 ? travel : 1;
    if (take) mitochondrion(c, u - (1 - take) * (b - a) / 2, v, r * 1.38, {
      t: t + i, angle: -.45, alpha: ease(take, 0, .31),
    });
    say(c, name, u, v + r + 46, { size: 29, weight: 650, alpha: ease(open, .54, .46) });
  });
}

export function families(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const join = ease(t, p.mix, .95);
  const red = ease(t, p.red, .63);
  const spread = Math.max(1.41, p.only - p.spread - 1.39);
  const back = Math.max(p.only + .2, p.spread + spread + 1.5);
  const only = clamp((t - back) / 1.19);
  const mixed = only < 1;
  const pass = ease(t, p.spread, .67) * (1 - ease(only, .03, .85));
  const advance = clamp((t - p.spread) / spread);
  const replayFrom = Math.max(back + 1.19, p.father);
  const replay = clamp((t - replayFrom) / Math.max(1.2, p.another + .63 - replayFrom));
  const goldLine = ease(t, Math.max(p.return + .26, p.gone + 1.99), 1.68);
  c.drawImage(ground(), 0, 0, 960, 540);
  faded(c, 1 - ease(goldLine, 0, .54), () => {
    faded(c, ease(t, p.pair + .66, .59) * (1 - ease(t, p.fail, .76)), () => parents(c, t, join, red, pass, only));
    threads(c, t, p, mixed ? both : one, red, 3 * (mixed ? advance * (1 - only) : replay));
  });
  if (goldLine > 0) maternal(c, t, goldLine, ease(t, p.mother + .85, 1.18));
}
