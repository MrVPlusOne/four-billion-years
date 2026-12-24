// One field of crowded cells. Run the same attempted divisions beside
// fast and ordinary neighbours, then follow the clump that has room to grow.
import { tr } from "../../i18n";
import { dot, type Pen } from "../../sims/illustration";
import { batch, indexAt, LESION, rewind, round, STRIPED } from "../../sims/tissue-patch";
import type { Moments } from "../film";
import { C, clamp, drawn, during, ease, faded, ground, lerp, say, through } from "../kit";
import { cell, exchange, gullet, ordinary, sites } from "./neighbours-art";
import { growTumour } from "./neighbours-drug";

function trial() {
  const pairs = batch().slice(0, 1);
  // Four uneven patches beside seven identical starting cells. Replay
  // the same sequence of attempted divisions on the ordinary side.
  const start = new Uint8Array(sites.length);
  for (const { i, d, x, y } of sites) {
    start[i] = d < 2 ? LESION : +(Math.hypot(x + 1.9, y + .9) < 1.69 || Math.hypot(x - 2.4, y - 1) < 1.84
      || Math.hypot(x + .6, y - 2.95) < 1.45 || Math.hypot(x - 1.5, y + 2.8) < 1.45);
  }
  rewind(pairs, start, 171);
  const { near, far } = pairs[0];
  far.set(start.map(h => h === STRIPED ? ordinary : h));
  const frames = [{ near: near.slice(), far: far.slice() }];
  for (let k = 0; k < 3; k++) {
    round(pairs, true);
    frames.push({ near: near.slice(), far: far.slice() });
  }
  return frames;
}
const frames = trial();

const tumour = growTumour(frames[3].far);
const middle = indexAt(0, 0);
const islands = sites.map(({ i, x, y }) =>
  frames[0].near[i] === STRIPED && Math.sin(3 * Math.atan2(y, x) + .45) > -.24);

function plan(m: Moments) {
  const n = (zh: string, en: string) => m("neighbours", zh, en);
  return {
    start: m("neighbours"), reveal: n("是邻居", "It's the neighbors"),
    quilt: n("那床打满补丁的被子", "In that patchwork quilt"),
    mistake: n("补丁自己带着错", "the patches carry mistakes"),
    divide: n("分裂得也勤", "and divide a little too eagerly"),
    clump: n("要是旁边冒出", "If a small clump"), sometimes: n("有时候", "patches like these"),
    push: n("能把它挤走", "crowd it out"),
    observed: n("在小鼠的食道里", "Scientists have really seen"),
    mouse: n("小鼠的食道", "in the gullet of a mouse"),
    space: n("身上的地方", "There's only so much room"),
    take: n("坏的想占", "Before the bad ones"), beat: n("也得先抢得过", "they have to beat"),
    end: m("drug"),
  };
}
type Plan = ReturnType<typeof plan>;

function opening(c: Pen, i: number, t: number, p: Plan) {
  const { d, x, y, adjacent } = sites[i], kind = frames[0].near[i];
  if (kind === ordinary) return cell(c, 0, 0, 1, ordinary, i, t);
  if (kind === LESION) {
    const k = ease(t, p.clump + (d ? .66 + .14 * Math.sin(i) : .13), .59);
    return exchange(c, i, ordinary, kind, middle, k, t);
  }
  // Let separate islands of stripes meet at the edges of the future clump.
  if (islands[i]) {
    const at = lerp(p.reveal, p.mistake, .27 + .23 * Math.cos(Math.atan2(y, x)));
    return exchange(c, i, ordinary, STRIPED, i, ease(t, at, .82), t);
  }
  const parent = adjacent.find(j => islands[j]);
  const at = p.divide + (parent === undefined ? .55 : .26 * Math.sin(i * 13) ** 2);
  const source = parent ?? adjacent.find(j => frames[0].near[j] === STRIPED)!;
  exchange(c, i, ordinary, STRIPED, source, ease(t, at, .82), t);
}

function lining(c: Pen, t: number, p: Plan, side: "near" | "far", pitch: number, compact: number) {
  const near = side === "near";
  const repeat = t >= p.space;
  const start = repeat || !near ? p.take : lerp(p.sometimes, p.push, .35);
  const end = repeat || !near ? Math.min(p.end - 1.28, p.beat + 1.44) : Math.min(p.push + 1.22, p.observed + .34);
  const step = clamp((t - start) / (end - start)) * 3;
  const a = Math.min(2, Math.floor(step)), prev = frames[a][side], next = frames[a + 1][side];
  c.scale(pitch, pitch);
  for (const { i, x, y, d, adjacent } of sites) {
    if (t >= p.end && !near && next[i] === LESION) continue;
    const dist = Math.hypot(x, y);
    const focus = 1 - .81 * ease(dist, 2.6, 3.4);
    const alpha = lerp(focus, 1 - ease(dist, 2.55, 1.99), compact);
    if (alpha < .003) continue;
    faded(c, alpha, () => {
      c.translate(x, y);
      if (near && !repeat && t < start) return opening(c, i, t, p);
      // Some peripheral sites change hands and immediately change back
      // between samples. Keep those at their net state through the cut.
      if (frames[0][side][i] === frames[3][side][i]) return cell(c, 0, 0, 1, frames[0][side][i], i, t);
      const old = prev[i], kind = next[i];
      if (kind === old) return cell(c, 0, 0, 1, old, i, t);
      const source = adjacent.find(j => prev[j] === kind) ?? adjacent.find(j => next[j] === kind) ?? i;
      const lift = near && !repeat && old === LESION;
      if (lift) return cell(c, 0, 0, 1, kind, i, t);
      exchange(c, i, old, kind, source, ease(step - a, .08 * d / 4, .88), t);
    });
  }
  // Each lost site sends its occupant above the surface. Once detached,
  // the red cell drifts out of the picture, retaining its nucleus.
  if (near && !repeat) for (let j = 0; j < 3; j++) {
    for (const { i, x, y } of sites) {
      if (frames[j].near[i] !== LESION || frames[j + 1].near[i] === LESION) continue;
      const lift = lerp(start, end, j / 3);
      const u = clamp((t - lift) / 1.42);
      if (t < lift || u >= 1) continue;
      const dx = .49 * Math.sin(i * 33) + .32 * x;
      cell(c, x + dx * Math.sin(u * 2.4), lerp(y, -6, u ** 1.35),
        (1 + .32 * Math.sin(u * Math.PI)) * (1 - ease(u, .82, .18)), LESION, i, t);
    }
  }
}

function neighbours(c: Pen, t: number, p: Plan) {
  const pair = ease(t, p.observed, 1.65);
  const wide = through(t, [p.start, 136], [p.quilt, 90], [p.divide, 72], [p.clump, 69], [p.push, 79]);
  const pitch = lerp(wide, 48, pair);
  const left = ease(t, p.space, .83), label = ease(t, p.space + .24, .65);
  faded(c, 1 - during(t, p.space - .46, p.space + .47, .45), () => {
    c.translate(480 + 230 * pair, 267 + 42 * pair);
    lining(c, t, p, "near", pitch, pair);
  });
  faded(c, ease(t, p.mouse, .58) * (1 - left), () => {
    gullet(c);
    const k = ease(t, p.mouse, .52);
    const leader = "M316 211Q407 165 521 197";
    drawn(c, leader, 230, k, C.paper, 4.4);
    drawn(c, leader, 230, k, C.ink, 1.7);
    dot(c, 316, 211, 5.4, C.paper);
    dot(c, 316, 211, 3.6, C.ink);
  });
  say(c, tr("小鼠的食道", "A mouse's gullet"), 237 + 243 * left, 45,
    { size: 30, weight: 660, alpha: ease(t, p.mouse, .46) });
  faded(c, left, () => {
    c.translate(250, 309);
    lining(c, t, p, "far", 48, 1);
  });
  say(c, tr("普通邻居", "Ordinary neighbors"), 250, 90, { size: 30, weight: 640, alpha: label });
  say(c, tr("带着错的邻居", "Neighbors with mistakes"), 710, 90, { size: 30, weight: 640, alpha: label });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.drawImage(ground(), 0, 0, 960, 540);
  faded(c, 1 - ease(t, p.end, .92), () => neighbours(c, t, p));
  if (t >= p.end) tumour(c, t, m);
}
