// Luck against advantage. One pond of twenty lives through a generation, then
// forty such ponds draw their histories side by side. The same histories are drawn
// again with a small advantage, in small ponds and in large, and then only counted.
import type { Pen } from "../../sims/illustration";
import { bloom, brushRandom, disc, dot, grain, line, plate } from "../../sims/illustration";
import { binomial } from "../../sims/lib";
import type { Moments } from "../film";
import { C, W, cached, camera, clamp, ease, faded, ground, lerp, mix, ring, say, tenfold, through, wash } from "../kit";
import { lang, tr } from "../../i18n";
import { oddities } from "./drift-oddities";
import { heads as islanders } from "./island";
import { dressed, person } from "./island-art";

const PONDS = 40, GENS = 80, EDGE = .02;
/** Generations a finished pond takes to leave its line for its heap. */
const LEAVE = 9;
/**
 * Runs in which every small pond finishes in time, with as many blue as chance gives on average:
 * half without the edge, 24 of 40 with it (60% in forty thousand ponds). In four thousand ponds
 * of two thousand, blue won every one.
 */
const SEEDS = { even: 136, edged: 9, many: 9 };

type XY = [number, number];

const blue = () => C.membrane, gray = () => C.dead;
const grayInk = () => mix(C.dead, C.ink, .5);

const seeded = (seed: number) => {
  const random = brushRandom(seed);
  for (let i = 0; i < 9; i++) random();
  return random;
};

// ---------- the plot ----------

const LEFT = 146, RIGHT = 630, TOP = 96, BOTTOM = 396;
const ORIGIN: XY = [LEFT, (TOP + BOTTOM) / 2];
const across = (g: number) => lerp(LEFT, RIGHT, g / GENS);
/** The middle of the clear column beside the plot. */
const ASIDE = 784;

interface History {
  /** Share of blue after each generation. */
  share: number[];
  /** The generation at which only one colour was left. */
  fixed: number;
  /** Height on the plot at each generation. A finished pond's line joins the ribbon of its colour. */
  y: number[];
  path: Path2D;
  /** Its place in the heap of its colour, for a pond that finished. */
  heap: XY;
}

interface Fan {
  runs: History[];
}

/** Wright–Fisher: every pond is refilled each generation by `n` children of parents picked at random. */
function histories(n: number, edge: number, seed: number): Fan {
  const random = seeded(seed);
  const runs = Array.from({ length: PONDS }, () => {
    const share = [.5];
    for (let g = 0; g < GENS; g++) {
      const p = share[g];
      share.push(binomial(n, p * (1 + edge) / (1 + p * edge), random) / n);
    }
    const end = share.findIndex(p => p === 0 || p === 1);
    return { share, fixed: end < 0 ? Infinity : end } as History;
  });
  const settle = (won: 0 | 1) => {
    const group = runs.filter(r => r.share[GENS] === won && r.fixed < Infinity).sort((a, b) => a.fixed - b.fixed);
    group.forEach((r, i) => {
      // The first to finish lies outermost, so later lines never cross it.
      const slot = won ? TOP - (group.length - i) * 1.8 : BOTTOM + (group.length - i) * 1.8;
      r.y = r.share.map((p, g) => lerp(level(p), slot, clamp((g - r.fixed) / 4)));
      const row = Math.floor(i / 7), x = ASIDE + (i % 7 - 3.25) * 32 + (row % 2) * 16;
      r.heap = [x, won ? 58 + row * 28 : 450 - row * 28];
    });
  };
  settle(1);
  settle(0);
  for (const r of runs) {
    r.y ??= r.share.map(level);
    r.path = new Path2D();
    r.path.moveTo(across(0), r.y[0]);
    for (let g = 0; g <= GENS * 2; g++) r.path.lineTo(across(g / 2), height(r, g / 2));
  }
  return { runs };
}
const level = (p: number) => lerp(BOTTOM, TOP, p);

/** The line's height at a generation: a smooth curve through every second one, which keeps forty of them readable. */
function height(r: History, g: number) {
  const knot = (i: number) => r.y[clamp(i * 2, 0, GENS)];
  const i = Math.round(g / 2), u = g / 2 - i + .5;
  return .5 * (1 - u) ** 2 * (i ? knot(i - 1) : 2 * knot(0) - knot(1)) + (.5 + u * (1 - u)) * knot(i) + .5 * u * u * knot(i + 1);
}

let even: Fan, edged: Fan, many: Fan;
function model() {
  even ??= histories(20, 0, SEEDS.even);
  edged ??= histories(20, EDGE, SEEDS.edged);
  many ??= histories(2000, EDGE, SEEDS.many);
}

/** Every pond's line up to generation `g`, blue where blue leads and gray where it trails. */
function lines(c: Pen, fan: Fan, g: number, alpha: number, runs = fan.runs, width = 2) {
  if (g <= 0 || alpha <= 0) return;
  const ink = c.createLinearGradient(0, TOP, 0, BOTTOM);
  ink.addColorStop(0, blue());
  ink.addColorStop(.5, mix(blue(), gray(), .38));
  ink.addColorStop(1, mix(gray(), C.ink, .16));
  c.save();
  c.beginPath();
  c.rect(LEFT - 4, 0, across(Math.min(g, GENS)) - LEFT + 4, 540);
  c.clip();
  c.strokeStyle = ink;
  c.globalAlpha *= (width > 2 ? 1 : .72) * alpha;
  c.lineWidth = width;
  for (const r of runs) c.stroke(r.path);
  c.restore();
}

/** How large a pond is at the tip of its line. */
const TIP = 8;

/** The ponds themselves at the tips of their lines. Finished ones gather in a heap of their colour. */
function heads(c: Pen, fan: Fan, pace: number | ((r: History) => number), t: number, alpha: number) {
  faded(c, alpha, () => fan.runs.forEach((r, i) => {
    const g = typeof pace === "number" ? pace : pace(r), at = Math.min(g, GENS), k = Math.round(r.share[Math.floor(at)] * 20);
    const away = r.fixed < Infinity ? ease(g, r.fixed, LEAVE) : 0;
    const x = across(at), y = height(r, at);
    const [hx, hy] = r.heap ?? [x, y];
    const bob = away * .7 * Math.sin(t * 1.4 + i * 2.1);
    small(c, k, lerp(x, hx, away), lerp(y, hy, away) - 26 * Math.sin(Math.PI * away) + bob, lerp(TIP, 14.5, away), i);
  }));
}

/** The plot without its lines. `ends` names what its two edges stand for. */
function axes(c: Pen, alpha: number, ends = 0) {
  faded(c, alpha, () => {
    const water = cached("drift-plot", () => plate(RIGHT - LEFT, BOTTOM - TOP, c => {
      const box = new Path2D(), tint = c.createLinearGradient(0, 0, 0, BOTTOM - TOP);
      box.rect(0, 0, RIGHT - LEFT, BOTTOM - TOP);
      tint.addColorStop(0, wash(C.membrane, .17));
      tint.addColorStop(.5, wash(C.membrane, .03));
      tint.addColorStop(.5, wash(C.dead, .06));
      tint.addColorStop(1, wash(C.dead, .4));
      c.fillStyle = tint;
      c.fill(box);
      grain(c, box, .16);
    }));
    c.drawImage(water, LEFT, TOP, RIGHT - LEFT, BOTTOM - TOP);
    c.lineWidth = 1.3;
    c.strokeStyle = wash(C.inkSoft, .7);
    c.beginPath();
    for (const y of [TOP, BOTTOM]) {
      c.moveTo(LEFT, y);
      c.lineTo(RIGHT, y);
    }
    c.moveTo(LEFT, TOP);
    c.lineTo(LEFT, BOTTOM);
    c.stroke();
    c.save();
    c.setLineDash([3, 6]);
    c.beginPath();
    c.moveTo(LEFT, ORIGIN[1]);
    c.lineTo(RIGHT, ORIGIN[1]);
    c.stroke();
    c.restore();
    const name = { align: "right", size: 22, weight: 650 } as const;
    say(c, tr("全蓝", "All blue"), LEFT - 12, TOP, { ...name, color: blue(), alpha: ends });
    say(c, tr("一半蓝", "Half blue"), LEFT - 12, ORIGIN[1], name);
    say(c, tr("全灰", "All gray"), LEFT - 12, BOTTOM, { ...name, color: grayInk(), alpha: ends });
    say(c, tr("一代又一代 →", "generation after generation →"), RIGHT, 462, { align: "right", size: 20 });
  });
}

// ---------- ponds ----------

/** A pond's bank, as a radius in each direction. */
const bank = (a: number) => 1 + .035 * Math.sin(3 * a + 1) + .022 * Math.sin(5 * a - .6);
const outline = new Path2D();
for (let i = 0; i < 180; i++) outline.lineTo(Math.cos(i * Math.PI / 90) * bank(i * Math.PI / 90), Math.sin(i * Math.PI / 90) * bank(i * Math.PI / 90));
outline.closePath();

/** Empty water inside its bank, which is inked `rim` wide. */
function water(c: Pen, x: number, y: number, r: number, rim: number) {
  const tile = cached("drift-water", () => plate(260, 260, c => {
    c.translate(130, 130);
    c.scale(120, 120);
    c.fillStyle = mix(C.membrane, C.paper, .85);
    c.fill(outline);
    c.save();
    c.clip(outline);
    bloom(c, -.5, .6, .9, .5, C.membrane, .13, 4);
    bloom(c, .7, -.3, .5, .8, C.membrane, .09, 9);
    bloom(c, -.3, -.5, .5, .3, C.paper, .5, 12);
    c.restore();
    c.save();
    c.setTransform(c.getTransform().scale(1 / 120));
    const wide = new Path2D();
    wide.addPath(outline, new DOMMatrix().scale(120));
    grain(c, wide, .22);
    c.restore();
  }));
  const s = r * 130 / 120;
  c.drawImage(tile, x - s, y - s, 2 * s, 2 * s);
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  line(c, outline, mix(blue(), C.ink, .6), rim / r);
  c.restore();
}

/** Room for twenty parents and, between them, their twenty children. */
const sites: XY[] = (() => {
  const random = brushRandom(29);
  const p = Array.from({ length: 40 }, (): XY => {
    const a = random() * 2 * Math.PI, r = .8 * Math.sqrt(random());
    return [r * Math.cos(a), r * Math.sin(a)];
  });
  for (let step = 0; step < 400; step++) {
    for (let i = 0; i < 40; i++) for (let j = 0; j < i; j++) {
      const dx = p[i][0] - p[j][0], dy = p[i][1] - p[j][1], d = Math.hypot(dx, dy) || .01;
      const push = Math.max(0, (i % 2 === j % 2 ? .37 : .26) - d) * .2 / d;
      p[i][0] += dx * push;
      p[i][1] += dy * push;
      p[j][0] -= dx * push;
      p[j][1] -= dy * push;
    }
    for (const q of p) {
      const d = Math.hypot(...q);
      if (d > .82) q[0] *= .82 / d, q[1] *= .82 / d;
    }
  }
  return [...p.filter((_, i) => i % 2 === 0), ...p.filter((_, i) => i % 2)];
})();
const BODY = .112;

const token = (isBlue: boolean) => cached(`drift-token-${isBlue}`, () => disc(isBlue ? blue() : gray()));
const resident = (c: Pen, isBlue: boolean, x: number, y: number, r: number) => c.drawImage(token(isBlue), x - r, y - r, 2 * r, 2 * r);

/** A whole pond of twenty, `k` of them blue, small enough to be one of many. */
function small(c: Pen, k: number, x: number, y: number, r: number, turn = 0) {
  const tile = cached(`drift-small-${k}`, () => plate(76, 76, c => {
    c.fillStyle = mix(C.membrane, C.paper, .82);
    const bankside = new Path2D();
    bankside.addPath(outline, new DOMMatrix().translate(38, 38).scale(34));
    c.fill(bankside);
    // The last few of a colour are lost in water this small: let the pond take their tint.
    c.fillStyle = k === 20 ? wash(blue(), .5) : k === 0 ? wash(gray(), .6) : "transparent";
    c.fill(bankside);
    line(c, bankside, mix(k === 0 ? gray() : blue(), C.ink, .6), 1.5);
    sites.slice(0, 20).forEach(([u, v], i) => resident(c, i < k, 38 + 34 * u, 38 + 34 * v, 34 * .13));
  }));
  const s = r * 38 / 34;
  c.save();
  c.translate(x, y);
  c.rotate(turn * 2.4);
  c.drawImage(tile, -s, -s, 2 * s, 2 * s);
  c.restore();
}

/** The same pond when it is close enough to need its detail. */
function neighbour(c: Pen, k: number, x: number, y: number, r: number, turn: number, rim: number) {
  c.save();
  c.translate(x, y);
  c.rotate(turn * 2.4);
  water(c, 0, 0, r, rim);
  sites.slice(0, 20).forEach(([u, v], i) => resident(c, i < k, r * u, r * v, r * BODY));
  c.restore();
}

/** The parent of the newcomer at each of the twenty places. These are the draws that give the first pond its first step. */
const parents = (() => {
  const random = seeded(SEEDS.even);
  const drawn = Array.from({ length: 20 }, () => Math.floor(random() * 20)), of: number[] = [];
  // Each child settles in the free place nearest its parent, so families can be seen.
  for (const p of drawn) {
    let best = -1;
    const far = (j: number) => Math.hypot(sites[20 + j][0] - sites[p][0], sites[20 + j][1] - sites[p][1]);
    for (let j = 0; j < 20; j++) if (of[j] === undefined && (best < 0 || far(j) < far(best))) best = j;
    of[best] = p;
  }
  return of;
})();
const drift = (i: number, t: number): XY => [sites[i][0] + .012 * Math.sin(t * 1.1 + i * 1.7), sites[i][1] + .012 * Math.cos(t * .9 + i * 2.3)];

/** The first pond seen close: `k` runs from its parents to the children that replace them. `seen` is how far the parents have come in. */
function family(c: Pen, x: number, y: number, r: number, t: number, k: number, rim: number, seen = 1) {
  water(c, x, y, r, rim);
  // Parents pale as their children leave them, then are gone.
  const old = lerp(1, .42, ease(k, .1, .35)) * (1 - ease(k, .74, .26));
  faded(c, old * seen, () => {
    for (let j = 0; j < 20; j++) {
      const [ax, ay] = drift(parents[j], t), [bx, by] = drift(20 + j, t), go = ease(k, j * .025, .3);
      if (go <= 0) continue;
      c.strokeStyle = wash(C.ink, .7);
      c.lineWidth = Math.max(.5, r * .009);
      c.beginPath();
      c.moveTo(x + r * ax, y + r * ay);
      c.lineTo(x + r * lerp(ax, bx, go), y + r * lerp(ay, by, go));
      c.stroke();
    }
    for (let i = 0; i < 20; i++) {
      const [u, v] = drift(i, t);
      resident(c, i < 10, x + r * u, y + r * v, r * BODY * lerp(.8, 1, old));
    }
  });
  for (let j = 0; j < 20; j++) {
    const [ax, ay] = drift(parents[j], t), [bx, by] = drift(20 + j, t), go = ease(k, j * .025, .3);
    if (go > 0) resident(c, parents[j] < 10, x + r * lerp(ax, bx, go), y + r * lerp(ay, by, go), r * BODY * lerp(.4, 1, go));
  }
}

/** Places in a pond of any size, filled from the middle outwards, and the order in which they turn blue. */
const crowd = (() => {
  const random = brushRandom(77);
  const turn = Array.from({ length: 2000 }, (_, i) => i);
  // Half of every pond is blue, however many it holds: shuffle within blocks of twenty.
  for (let b = 0; b < 2000; b += 20) for (let i = 19; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [turn[b + i], turn[b + j]] = [turn[b + j], turn[b + i]];
  }
  return turn.map((order, i) => {
    const a = i * 2.399963, d = Math.sqrt(i + .5) * bank(a);
    return { x: d * Math.cos(a) + .25 * (random() - .5), y: d * Math.sin(a) + .25 * (random() - .5), blue: (order % 20 + random()) / 20 };
  });
})();

/** A pond of `n` residents. Blue ones, better at living here, are drawn a little larger. */
function populous(c: Pen, n: number, x: number, y: number, r: number, share: number) {
  water(c, x, y, r, 2.2);
  const gap = r * .93 / Math.sqrt(n);
  for (let i = 0; i < n; i++) {
    const s = crowd[i], isBlue = s.blue < share, grown = clamp((n - i) / (n * .12) + (n >= 2000 || i < 20 ? 1 : 0));
    const size = gap * (isBlue ? .82 : .7) * grown;
    if (gap > 6) resident(c, isBlue, x + gap * s.x, y + gap * s.y, size);
    else dot(c, x + gap * s.x, y + gap * s.y, size, isBlue ? blue() : gray());
  }
}

/** Where the ponds lie before they are put on the plot, the nearest to the middle first. */
const field: XY[] = (() => {
  const all: XY[] = [];
  for (let row = 0; row < 5; row++) for (let col = 0; col < 8; col++) all.push([(col - 3.5 + (row % 2) / 2) * 128, (row - 2) * 113]);
  const far = ([x, y]: XY) => Math.hypot(x, y * 1.3);
  return all.sort((a, b) => far(a) - far(b)).map(([x, y]) => [480 + x - all[0][0], 270 + y]);
})();
const POND = 44;

// ---------- the shot ----------

export function paint(c: Pen, t: number, m: Moments) {
  model();
  c.drawImage(ground(), 0, 0, W, 540);
  const parade = m("large", "所以", "So when you notice");
  const pan = ease(t, parade - .1, 1.7);
  if (pan < 1) {
    c.save();
    c.translate(-W * pan, 0);
    if (t < m("drift", "一种颜色没了", "and once a color")) replays(c, t, m);
    else if (t < m("large", "给蓝色", "Give blue")) luck(c, t, m);
    else advantage(c, t, m);
    c.restore();
  }
  if (pan > 0) {
    c.save();
    c.translate(W * (1 - pan), 0);
    oddities(c, t, m("large", "先别急着", "don't rush"), m("large", "碰巧", "by accident"));
    traits(c, t, parade + 1.3);
    c.restore();
  }
}

/** The twenty from the head of the family tree gather in the first pond, blue and gray, and each becomes a dot there. */
function gathering(c: Pen, t: number, from: number, to: number) {
  const span = to - from, places = Array.from({ length: 20 }, (_, i) => i).sort((a, b) => sites[a][0] - sites[b][0]), scale = 3.1 * POND;
  islanders().map((who, n) => {
    const i = places[n], [u, v] = drift(i, t), late = .12 * luckOf(i) * span, k = ease(t, from + .02 * span + late, .5 * span), dye = ease(t, from + .3 * span + late, .2 * span), dot = ease(t, from + .66 * span + late, .2 * span);
    const x = lerp(who.x, 480 + scale * u, k), y = lerp(who.y, 270 + scale * v + 24, k), h = lerp(who.h, 50, k) * (1 - .45 * dot);
    return { who, i, x, y: y - 11 * dot, h, dye, dot, k };
  }).sort((a, b) => a.y - b.y).forEach(({ who, i, x, y, h, dye, dot }) => {
    if (dye < 1) person(c, x, y, h, who.look, undefined, 1 - dot);
    if (dye) person(c, x, y, h, dressed(who.look % 100, i < 10 ? 4 : 5, who.look >= 100), undefined, dye * (1 - dot));
    if (dot) faded(c, dot, () => resident(c, i < 10, x, y - h * .48, scale * BODY * (.6 + .4 * dot)));
  });
}
const luckOf = (i: number) => i * 7 % 20 / 20;

/** One story, then many: the first pond among its replays, close up for a generation, then all of them gathered at one starting point. */
function replays(c: Pen, t: number, m: Moments) {
  const every = m("drift", "每个池子", "Every pond"), again = Math.max(m("drift", "重演", "many times"), Math.min(m("drift") + 2.1, every - .75));
  const come = m("drift"), there = again - .4;
  const half = m("drift", "蓝的灰的", "half blue"), fair = m("drift", "谁也没有", "neither has");
  const same = m("drift", "谁能留下后代", "Who leaves offspring"), apart = m("drift", "一种颜色没了", "and once a color");
  const start = Math.max(half + .8, fair - .6), born = clamp((t - start) / Math.min(2.4, same - .5 - start));
  const zoom = through(t, [again - .5, 3.1], [every - .1, 1], [every + 1.2, 4.67], [same, 4.67], [same + 1, 1]);
  const y0 = field[0][1];
  const cy = through(t, [again - .5, y0], [every - .1, 270], [every + 1.2, y0 + 1.5], [same, y0 + 1.5], [same + 1, 270]);
  const gather = same + .55, last = Math.max(.35, apart - gather - .35);
  axes(c, ease(t, gather + .65, .5), 1);
  camera(c, 480, cy, zoom, () => {
    for (let i = PONDS - 1; i >= 0; i--) {
      const [x, y] = field[i];
      const shown = i ? ease(t, again - .25 + 1.25 * Math.sqrt(i / PONDS), .35) : 1;
      if (!shown) continue;
      const to = ease(t, gather + last * i / PONDS, .35 + last * .3);
      const px = lerp(x, ORIGIN[0], to), py = lerp(y, ORIGIN[1], to), r = lerp(POND, TIP, to) * shown;
      if (!i && to < .8) family(c, px, py, r, t, born, lerp(1.2, 2.6, (zoom - 1) / 3.67) / zoom, Number(t >= there));
      else if (zoom > 2) {
        if (Math.abs(x - 480) < 480 / zoom + POND && Math.abs(y - cy) < 270 / zoom + POND) neighbour(c, Math.round(even.runs[i].share[t < start + 1 ? 0 : 1] * 20), px, py, r, i, 2.6 / zoom);
      } else small(c, Math.round(even.runs[i].share[t < start + 1 ? 0 : 1] * 20), px, py, r, i);
    }
  });
  if (t < there) gathering(c, t, come, there);
  const close = ease(t, half, .4) * (1 - ease(t, same + .1, .35)) * (1 - ease(born, .55, .3));
  for (const [isBlue, x] of [[true, 172], [false, 788]] as const) faded(c, close, () => {
    resident(c, isBlue, x, 190, 23);
    say(c, "10", x, 262, { size: 68, weight: 600, color: isBlue ? blue() : grayInk(), halo: false });
  });
}

/** Four ponds to follow first: two that end up blue and two that end up gray, one of each soon and one late. */
let first: History[] | undefined;
function leaders() {
  const ended = (won: number) => even.runs.filter(r => r.share[GENS] === won && r.fixed < Infinity).sort((a, b) => a.fixed - b.fixed);
  return first ??= [1, 0].flatMap(won => [.4, .85].map(k => { const all = ended(won); return all[Math.floor(k * all.length)]; }));
}

/** Four ponds go first, then the histories of all the ponds fan out, and are wound back when the next question comes. */
function luck(c: Pen, t: number, m: Moments) {
  const apart = m("drift", "一种颜色没了", "and once a color"), name = m("drift", "叫遗传漂变", "It's called");
  const next = m("large"), give = m("large", "给蓝色", "Give blue");
  const total = m("drift", "叫遗传漂变", "It's called") + .5 - apart;
  const back = ease(t, next + .15, Math.min(1.6, give - next - .3));
  const top = m("drift", "有的变成全蓝", "Some end up"), low = m("drift", "有的变成全灰", "some all gray");
  const lead = (GENS + LEAVE) * clamp((t - apart) / Math.max(2.2, low + .3 - apart)) ** 1.2 * (1 - back);
  const g = (GENS + LEAVE) * clamp((t - top - .3) / Math.max(1.8, apart + total - top - .3)) ** 1.3 * (1 - back), four = leaders();
  axes(c, 1 - ease(t, give - .4, .4), 1);
  lines(c, even, g, 1);
  lines(c, even, lead, 1, four, 4);
  heads(c, even, r => four.includes(r) ? lead : g, t, 1);
  // The name of it stays for three seconds, over the chart that is wound back.
  const until = 1 - ease(t, clamp(name + 3.2, next, give - .4), .4);
  say(c, tr("全蓝", "All blue"), ASIDE, 154, { size: 30, weight: 600, color: blue(), alpha: ease(t, top, .4) * (1 - back) });
  say(c, tr("全灰", "All gray"), ASIDE, 352, { size: 30, weight: 600, color: grayInk(), alpha: ease(t, low, .4) * (1 - back) });
  say(c, tr("遗传漂变", "Genetic drift"), ASIDE, 253, { size: lang() === "zh" ? 50 : 38, weight: 600, serif: true, alpha: ease(t, name, .5) * until });
}

/** Two in a hundred more: it often comes to nothing among twenty, and carries nearly every pond of two thousand. */
function advantage(c: Pen, t: number, m: Moments) {
  const give = m("large", "给蓝色", "Give blue"), two = m("large", "百分之二", "two percent");
  // The voice rests before both of these sentences: a phrase from inside them starts after the rest.
  const few = m("large", "子里只", "ponds of twenty"), loses = m("large", "照样", "still loses");
  const now = m("large", "在，让每个", "put two thousand"), full = m("large", "两千个", "two thousand");
  const time = m("large", "这一次", "This time"), tiny = m("large", "池子小", "In a small pond"), big = m("large", "池子大了", "In a big one");

  // What two percent means: a hundred children for gray, and two more for blue.
  const leave = ease(t, few - .25, .4), plot = ease(t, few - .15, .4) * (1 - ease(t, tiny - .2, .4));
  if (leave < 1) faded(c, 1 - leave, () => {
    const out = ease(t, give - .3, .6);
    for (const [isBlue, y] of [[true, 190], [false, 370]] as const) {
      resident(c, isBlue, lerp(ORIGIN[0], 122, out), lerp(ORIGIN[1], y, out), lerp(TIP, 46, out));
      for (let i = 0; i < (isBlue ? 102 : 100); i++) {
        const extra = i >= 100, col = Math.floor(i / 4), x = 212 + col * 26.2 + (extra ? 7 : 0), py = y + (i % 4 - 1.5) * 26.2;
        const go = extra ? ease(t, two - .1, .45) : ease(t, give + .1 + (two - give - .1) * col / 32, .3);
        if (go) resident(c, isBlue, lerp(122, x, extra ? 1 : go), py - (extra ? 60 * (1 - go) : 0), 11.4 * go);
      }
    }
    say(c, tr("+2% 后代", "+2% offspring"), 896, 96, { align: "right", size: 48, weight: 700, color: blue(), alpha: ease(t, two + .1, .4), halo: false });
  });
  if (!leave) return;

  // Small ponds again, now with the edge.
  const start = Math.min(few + .6, loses - .8);
  const g = (GENS + LEAVE) * clamp((t - start) / Math.max(1.8, now - .4 - start)) ** 1.4;
  const climb = GENS * clamp((t - time - .15) / Math.max(1.8, tiny - .3 - time)) ** 1.1;
  // Forty of them live side by side, and one stays to grow while the others go. The chart waits for the large ponds.
  const small20 = plot * (1 - ease(t, now - .1, .5)), stays = 16, seat = (i: number): XY => [84 + (i % 8) * 76, 104 + Math.floor(i / 8) * 80];
  axes(c, plot * ease(t, time - .1, .5), 1);
  faded(c, small20, () => edged.runs.forEach((r, i) => {
    if (i === stays && t >= now) return;
    const [x, y] = seat(i);
    const blues = Math.round(r.share[Math.floor(clamp(g, 0, GENS))] * 20), py = y + .8 * Math.sin(t * 1.4 + i * 2.1);
    small(c, blues, x, py, 32, i);
    if (!blues) ring(c, x, py, 36, 36, 1);
  }));
  say(c, tr("每池 20 个", "20 per pond"), ASIDE, 250, { size: 32, weight: 600, alpha: small20 });
  faded(c, ease(t, loses, .4) * small20, () => {
    const w = say(c, tr("蓝色输了", "Blue lost"), ASIDE + 18, 346, { size: 34, weight: 700 });
    ring(c, ASIDE - w / 2 - 12, 346, 14, 14, 1);
  });

  // One pond grows a hundredfold, then keeps its place beside the plot and lives through it.
  if (t >= now && plot) faded(c, plot, () => {
    lines(c, many, climb, 1);
    if (climb) many.runs.forEach(r => dot(c, across(climb), height(r, climb), 3.4, blue()));
    const n = Math.round(tenfold(20, 2000, (t - now - .55) / (full + .35 - now - .55)));
    const swell = ease(t, now, .65), aside = ease(t, time - .1, .8);
    populous(c, n, lerp(lerp(seat(stays)[0], 400, swell), ASIDE, aside), lerp(lerp(seat(stays)[1], 254, swell), 160, aside), lerp(lerp(32, 206, swell), 100, aside), many.runs[0].share[Math.floor(climb)]);
    const named = tr("每池 2,000 个", "2,000 per pond"), look = { size: 32, weight: 600 } as const;
    say(c, named, ASIDE, 254, { ...look, alpha: ease(t, full - .1, .4) * (1 - ease(aside, 0, .3)) });
    say(c, named, ASIDE, 294, { ...look, alpha: ease(aside, .8, .2) });
  });
  outcomes(c, t, tiny + .1, big);
}

/** How all forty ponds of each size end: what an advantage of two percent is worth. */
function outcomes(c: Pen, t: number, few: number, many: number) {
  const crowded = () => cached("drift-crowded", () => plate(120, 120, c => populous(c, 2000, 60, 60, 54, 1)));
  const halves = [
    { x: 258, at: few, name: tr("每池 20 个", "Ponds of 20"), verdict: tr("常常输", "often loses"), won: (i: number) => edged.runs[i].share[GENS] === 1 },
    { x: 702, at: many, name: tr("每池 2,000 个", "Ponds of 2,000"), verdict: tr("几乎都赢", "nearly always wins"), won: () => true },
  ];
  halves.forEach(({ x, at, name, verdict, won }, n) => {
    if (t < at) return;
    say(c, name, x, 74, { size: 34, weight: 600, alpha: ease(t, at, .35) });
    for (let i = 0; i < PONDS; i++) {
      const k = ease(t, at + .1 + i * .012, .35), px = x + (i % 8 - 3.5) * 50, py = 134 + Math.floor(i / 8) * 51 + .8 * Math.sin(t * 1.4 + i * 2.1);
      if (!k) continue;
      if (n) c.drawImage(crowded(), px - 25 * k, py - 25 * k, 50 * k, 50 * k);
      else small(c, won(i) ? 20 : 0, px, py, 17 * k, i);
    }
    const look = { size: lang() === "zh" ? 46 : 36, weight: 700, color: n ? blue() : C.ink } as const, alpha = ease(t, at + .45, .35);
    faded(c, alpha, () => {
      const w = say(c, verdict, x + 22, 422, look);
      resident(c, true, x + 22 - w / 2 - 28, 422, 16);
    });
  });
  line(c, "M480 60V440", wash(C.inkSoft, .4 * ease(t, many - .2, .4)), 1.4);
}

/** The names of what varies, each beside its thing. */
function traits(c: Pen, t: number, at: number) {
  const pointer = (k: number, d: string) => faded(c, k, () => line(c, d, C.inkSoft, 1.6));
  const look = { size: 25, weight: 600 } as const, k = [0, .25, .5].map(late => ease(t, at + late, .4));
  pointer(k[0], "M100 366L120 318M124 400L198 462");
  say(c, tr("耳垂", "earlobe"), 95, 386, { ...look, alpha: k[0] });
  pointer(k[1], "M600 238L606 300");
  say(c, tr("花纹", "markings"), 600, 220, { ...look, alpha: k[1] });
  pointer(k[2], "M640 84L668 98");
  say(c, tr("花瓣", "petals"), 632, 66, { ...look, align: "right", alpha: k[2] });
}
