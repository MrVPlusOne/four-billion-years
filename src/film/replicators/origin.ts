// The first replicator: the young Earth's sea by night, down into its thin soup of
// molecules, one chain that lines up a copy of itself, and what RNA can do.
import { brushRandom, dot, fill, grain, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, camera, clamp, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { tr } from "../../i18n";
import { STEP, bubbles, link, nightSea, small, underwater } from "./origin-art";

/** A film's title, coming in after `from` and gone by `to`. */
export function titleCard(c: Pen, t: number, from: number, to: number, kicker: string, title: string) {
  const out = 1 - ease(t, to - .6, .6);
  const words = (text: string, y: number, size: number, weight: number, spacing: number, k: number) => {
    if (k * out <= 0) return;
    c.save();
    // Shadows are measured in the frame's own pixels.
    c.shadowBlur = size * .5 * c.getTransform().a;
    c.shadowColor = wash("#0b151b", .9);
    c.letterSpacing = `${spacing}px`;
    for (let i = 0; i < 2; i++) say(c, text, W / 2 + spacing / 2, y + 7 * (1 - k), { size, weight, serif: true, halo: false, color: "#fbf5e6", alpha: k * out });
    c.restore();
  };
  // A pool of shadow, so that the words can stand on any picture.
  faded(c, ease(t, from + .2, 1) * out, () => {
    c.translate(W / 2, 404);
    c.scale(1, .3);
    const pool = c.createRadialGradient(0, 0, 0, 0, 0, 430);
    pool.addColorStop(0, wash("#0b151b", .62));
    pool.addColorStop(.55, wash("#0b151b", .4));
    pool.addColorStop(1, wash("#0b151b", 0));
    c.fillStyle = pool;
    c.fillRect(-430, -430, 860, 860);
  });
  words(kicker, 366, 29, 500, tr("zh", "en") === "zh" ? 9 : 3, ease(t, from + .3, .8));
  words(title, 426, 60, 600, tr("zh", "en") === "zh" ? 5 : .5, ease(t, from + .6, .9));
}

export function paint(c: Pen, t: number, m: Moments) {
  const at = m("title"), ocean = m("ocean");
  // How high in the frame the surface is. It rises past us as we sink.
  const top = through(t, [ocean - .35, H + 40], [ocean + 4.2, -430]);
  if (top > -40) {
    nightSea(c, t, at, ease(t, at - 1, 9));
    titleCard(c, t, at, ocean, tr("四十亿年", "Four Billion Years"), tr("第一集 · 复制者", "Episode 1 · Replicators"));
  }
  if (t < ocean - .4) return;
  const pale = ease(t, m("ocean", "假如其中", "Suppose one"), 2);
  if (pale < 1) {
    underwater(c, t, top);
    bubbles(c, t, top, ease(t, ocean, .6) * (1 - ease(t, ocean + 3, 2.5)));
  }
  faded(c, pale, () => c.drawImage(ground("deep"), 0, 0, W, H));
  soup(c, t, m, top);
  rna(c, t, m);
  spread(c, t, m);
}

// ---------- links and chains ----------

interface Part { x: number; y: number; turn: number; kind: number }

/** Links with the stick and joint each carries on its right. `bond` is how far the joint of link i reaches the next one. */
function links(c: Pen, parts: Part[], bond: (i: number) => number, dim = 0) {
  const joint = parts.map(p => [p.x + Math.cos(p.turn) * STEP / 2, p.y + Math.sin(p.turn) * STEP / 2]);
  const sticks = new Path2D();
  parts.forEach((p, i) => {
    const [x, y] = joint[i], q = parts[i + 1], k = q ? bond(i) : 0;
    sticks.moveTo(p.x, p.y);
    sticks.lineTo(x, y);
    if (k > 0) sticks.lineTo(lerp(x, q.x, k), lerp(y, q.y, k));
  });
  // A pale edge keeps them visible in dark water.
  line(c, sticks, "#c4d6d6", 7);
  for (const [x, y] of joint) dot(c, x, y, 6.6, "#c4d6d6");
  line(c, sticks, C.inkSoft, 4);
  for (const [x, y] of joint) dot(c, x, y, 5, C.inkSoft);
  for (const p of parts) {
    c.save();
    c.translate(p.x, p.y);
    c.rotate(p.turn);
    if (dim < 1) c.drawImage(link(p.kind), -24, -24, 48, 48);
    faded(c, dim, () => c.drawImage(link(p.kind, true), -24, -24, 48, 48));
    c.restore();
  }
}

/** Where link i of a chain of n lies when the chain is centred on (x, y). It is never quite still. */
function slot(i: number, n: number, x: number, y: number, t: number, kind: number, phase = 0): Part {
  const u = i * .62 + t * 1.15 + phase;
  return { x: x + (i - (n - 1) / 2) * STEP, y: y + 5 * Math.sin(u), turn: 5 * .62 * Math.cos(u) / STEP, kind };
}

/** A loose piece wanders about its home and slowly turns. */
const adrift = (x: number, y: number, kind: number, t: number, i: number): Part => ({
  x: x + 13 * Math.sin(t * .53 + i * 2.3) + 6 * Math.sin(t * 1.31 + i), y: y + 11 * Math.cos(t * .47 + i * 1.7) + 5 * Math.sin(t * 1.13 + i * 3), kind,
  turn: .9 * Math.sin(i * 4.1) + .5 * Math.sin(t * .4 + i),
});

const between = (a: Part, b: Part, k: number): Part => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), turn: lerp(a.turn, b.turn, k), kind: a.kind });

const HERO = [0, 1, 2, 0, 3, 1, 3, 2, 0, 1];
/** Loose links waiting near the chain, each to lie against its own kind. */
const LOOSE: [number, number][] = [[-285, -95], [-215, -158], [-135, -112], [62, -160], [-5, -105], [-72, -165], [232, -92], [175, -150], [108, -98], [290, -152]];
/** The other chains that happen to form: centre and kinds. */
const OTHERS: [number, number, number[]][] = [[-455, -205, [2, 0, 1, 3]], [470, -215, [1, 3, 0]], [-420, 165, [0, 2, 2, 1, 3]], [430, 190, [3, 1, 0, 2, 0, 1]]];

/** Everything else in the thin soup, kept clear of the chains: [x, y, what]. Links are 0–3, other molecules follow. */
const CROWD = (() => {
  const rand = brushRandom(2024), all: [number, number, number][] = [];
  for (let n = 0; n < 2600; n++) {
    const x = 2500 * (rand() - .5), y = 1500 * (rand() - .5), what = rand() < .34 ? Math.floor(rand() * 4) : 4 + Math.floor(rand() * 6);
    if (Math.abs(x) < 330 && y > -210 && y < 60) continue;
    if (OTHERS.some(([ox, oy, k]) => Math.abs(x - ox) < k.length * 26 + 30 && Math.abs(y - oy) < 62)) continue;
    if (all.every(([a, b]) => Math.hypot(a - x, b - y) > 104)) all.push([x, y, what]);
  }
  return all;
})();

/** `far` ones show no joints: they are too small, and too faint to overlap. */
function swimmers(c: Pen, t: number, reach: number, far = false) {
  CROWD.forEach(([x, y, what], i) => {
    if (Math.abs(x) > reach) return;
    const p = adrift(x, y, what, t, i);
    if (what < 4 && !far) return links(c, [p], () => 0);
    c.save();
    c.translate(p.x, p.y);
    c.rotate(p.turn * 2);
    if (what < 4) c.drawImage(link(what), -24, -24, 48, 48);
    else c.drawImage(small(what - 4), -30, -30, 60, 60);
    c.restore();
  });
}

/** The template and its copy, from first links to two chains lying apart. */
function pair(c: Pen, t: number, m: Moments, dim = 0) {
  const form = m("ocean", "有些碰巧", "Some of them"), line_ = m("ocean", "会照着", "would line up");
  const join = m("ocean", "拼起来", "join together"), part = m("ocean", "再分开", "come away");
  const apart = ease(t, part, 1.3);
  const rand = brushRandom(64);
  const own = HERO.map((kind, i) => {
    const a = i * 2.4, r = 70 + 70 * rand(), k = ease(t, form + .1 + .07 * ((i * 7) % 10), .9);
    const there = slot(i, 10, 0, 18 * apart, t, kind);
    return between(adrift(there.x + Math.cos(a) * r, Math.sin(a) * r * .9, kind, t, i), there, k);
  });
  links(c, own, i => ease(t, form + .85 + .07 * Math.max((i * 7) % 10, (i * 7 + 7) % 10), .35), dim);
  const span = Math.max(.6, join - line_ - .75);
  const docked = HERO.map((_, i) => line_ - .25 + span * ((i * 3) % 10) / 9);
  const copy = HERO.map((kind, i) => {
    const there = slot(i, 10, 0, -53 - 55 * apart, t, kind, 1.3 * apart);
    return between(adrift(...LOOSE[i], kind, t, i + 20), there, ease(t, docked[i], .85));
  });
  // Like holds like, until the copy is whole and lets go.
  c.save();
  c.setLineDash([3, 5]);
  copy.forEach((p, i) => {
    const k = ease(t, docked[i] + .65, .3) * (1 - ease(t, part - .1, .4));
    if (k > 0) for (const dx of [-7, 0, 7]) line(c, `M${p.x + dx} ${p.y + 16}L${own[i].x + dx} ${own[i].y - 16}`, wash(C.ink, .8 * k), 2.2);
  });
  c.restore();
  links(c, copy, i => ease(t, join + .05 * i, .3), dim);
}

const MIDDLE = -45;

function soup(c: Pen, t: number, m: Moments, top: number) {
  const form = m("ocean", "有些碰巧", "Some of them"), close = m("ocean", "假如其中", "Suppose one");
  const guess = m("rna", "有一种猜想", "One idea"), like = m("rna", "它像今天", "it resembled"), all = m("rna", "只要会", "once something");
  // The unknown pair makes way for the RNA, and is back, where everything starts from it, before the last sentence.
  const pairShown = Math.max(1 - ease(t, like - .3, .7), ease(t, all - .75, .5));
  const zoom = through(t, [m("ocean") + 1.5, .54], [form + .2, .72], [close - .1, .76], [close + 2.1, 1.5], [like + .5, 1.5], [all - .8, .92]);
  const sinking = (top + 430) * .85 / zoom;
  const alone = ease(t, guess - .2, 1.2);
  faded(c, ease(-top, -330, 420), () => {
    // Farther ones, smaller and dimmer, slide less.
    const far = zoom * .42;
    faded(c, lerp(.4, .11, ease(t, close, 1.6)), () => camera(c, 0, 60 - sinking * .8, far, () => swimmers(c, t + 40, 1240, true)));
    if (pairShown > 0 && t <= all) camera(c, 0, MIDDLE - sinking, zoom, () => {
      faded(c, 1 - alone, () => swimmers(c, t, W / 2 / zoom + 60));
      OTHERS.forEach(([x, y, kinds], j) => {
        if (alone >= 1) return;
        const from = form - .2 + .16 * j;
        faded(c, 1 - alone, () => links(c, kinds.map((kind, i) => between(
          adrift(x + (i - kinds.length / 2) * 70, y + 70 * Math.sin(i * 2.2 + j), kind, t, i + 9 * j),
          slot(i, kinds.length, x, y, t, kind, j), ease(t, from + .1 * i, .9))), i => ease(t, from + .1 * i + .75, .3)));
      });
      const unknown = m("rna", "没人知道", "Nobody knows");
      faded(c, pairShown, () => pair(c, t, m, ease(t, unknown, 1)));
    });
  });
  const asked = ease(t, m("rna", "最早的复制者", "the first replicator") + .15, .6) * (1 - ease(t, guess - .3, .4));
  say(c, tr("最早的复制者？", "The first replicator?"), W / 2, 271, { size: 38, weight: 600, alpha: asked, halo: false });
}

// ---------- RNA ----------

const LETTERS = "GGCAUAGUACGAUCAAGAUGCC";
const KIND: Record<string, number> = { G: 0, U: 1, A: 2, C: 3 };
const REACH = 27, STEM = 5, BEND = .4;

/** The strand's points when it is folded by `k`, from a straight line to a hairpin, its middle at the origin. */
function strand(k: number, t: number) {
  const n = LETTERS.length, half = n / 2;
  const side = (sign: number) => {
    let x = sign * REACH / 2, y = 0, turn = 0;
    const points = [[x, y]];
    for (let j = 1; j < half; j++) {
      const target = j <= 6 ? BEND : j === 7 ? Math.PI / 2 - 6 * BEND : 0;
      turn += k * target + .035 * (1 - k) * Math.sin(j * .55 + t * 1.2 + sign);
      x += sign * Math.cos(turn) * REACH;
      y += Math.sin(turn) * REACH;
      points.push([x, y]);
    }
    return points;
  };
  const points = [...side(-1).reverse(), ...side(1)];
  return points.map(([x, y], i) => {
    const [ax, ay] = points[Math.max(0, i - 1)], [bx, by] = points[Math.min(n - 1, i + 1)];
    const a = Math.atan2(by - ay, bx - ax);
    // Inside the loop there is less room, so the letters there draw in.
    const size = i < STEM || i >= n - STEM ? 1 : lerp(1, .77, k), out = lerp(20, 17, (1 - size) / .23);
    return { x, y, size, bx: x - Math.sin(a) * out, by: y + Math.cos(a) * out };
  });
}

function rna(c: Pen, t: number, m: Moments) {
  const like = m("rna", "它像今天", "it resembled"), both = m("rna", "零件像字母", "whose parts spell");
  const fold = m("rna", "还能帮着", "and which can also") - .15, leave = m("rna", "只要会", "once something") - .7;
  if (t < like - .1 || t > leave + .6) return;
  // One thing after another: the row of letters, the fold, and the work the folded strand does.
  const k = ease(t, fold, 1.15), shown = ease(t, like, 1.3) * (LETTERS.length + 2), read = both + .3, pace = Math.max(1, fold - .35 - read) / LETTERS.length;
  const points = strand(k, t).map(p => ({ ...p, y: p.y + 3 * Math.sin(t * 1.1), by: p.by + 3 * Math.sin(t * 1.1) }));
  faded(c, 1 - ease(t, leave, .4), () => {
    c.save();
    c.translate(W / 2, lerp(300, 62, k));
    c.scale(lerp(1.42, 2.3, k), lerp(1.42, 2.3, k));
    const backbone = new Path2D();
    points.forEach((p, i) => {
      const q = points[i + 1];
      if (!i) backbone.moveTo(p.x, p.y);
      else if (i < shown) q ? backbone.quadraticCurveTo(p.x, p.y, (p.x + q.x) / 2, (p.y + q.y) / 2) : backbone.lineTo(p.x, p.y);
    });
    points.forEach((p, i) => { if (i < shown) line(c, `M${p.x} ${p.y}L${p.bx} ${p.by}`, C.inkSoft, 3.4); });
    line(c, backbone, C.inkSoft, 9);
    line(c, backbone, C.paper, 4.6);
    // Partners on the two arms hold each other.
    c.save();
    c.setLineDash([2.5, 4]);
    for (let i = 0; i < STEM; i++) {
      const a = points[i], b = points[LETTERS.length - 1 - i];
      line(c, `M${a.bx} ${a.by}L${b.bx} ${b.by}`, wash(C.ink, ease(t, fold + .95 + .05 * (STEM - i), .3)), 2.4);
    }
    c.restore();
    points.forEach((p, i) => {
      const s = clamp((shown - i) * .6) * p.size;
      if (s <= 0) return;
      c.drawImage(link(KIND[LETTERS[i]]), p.bx - 18 * s, p.by - 18 * s, 36 * s, 36 * s);
      const at = read + pace * i, pop = ease(t, at, .25);
      // The letters have done their part once the strand folds.
      say(c, LETTERS[i], p.bx, p.by + (KIND[LETTERS[i]] === 2 ? 1.8 : .8), { size: p.size * (17 + 7 * pop * (1 - ease(t, at + .2, .4))), weight: 700, halo: false, alpha: pop * (1 - ease(t, fold, .5)), color: KIND[LETTERS[i]] % 2 ? C.ink : C.paper });
    });
    work(c, t, fold + .8);
    c.restore();
    const straight = ease(t, like + .2, .4) * (1 - ease(t, fold, .3));
    say(c, "RNA", W / 2, 142, { size: 56, weight: 700, alpha: straight });
    say(c, tr("DNA 的近亲，也是一串字母", "a cousin of DNA, also a string of letters"), W / 2, 202, { size: 32, weight: 600, alpha: straight });
    say(c, "RNA", 745, 350, { size: 56, weight: 700, alpha: ease(t, fold + .9, .4) });
  });
}

/** Two halves that fit: a knob on one, a notch in the other. Each has its joining edge at x 0. */
const HALVES = ["M0 -15V-6C9 -10 14 -5 14 0S9 10 0 6V15Q0 19 -4 19H-19Q-31 19 -31 0T-19 -19H-4Q0 -19 0 -15Z", "M0 -15V-6C9 -10 14 -5 14 0S9 10 0 6V15Q0 19 4 19H25Q36 19 36 0T25 -19H4Q0 -19 0 -15Z"];

/** From second `from` two small pieces come into the folded strand's pocket, are held there, and click together. */
function work(c: Pen, t: number, from: number) {
  if (t < from) return;
  const come = ease(t, from, .85), click = ease(t, from + 1, .22), after = clamp((t - from - 1.17) / .7);
  const y = 66 + 1.2 * Math.sin(t * 2.1);
  for (const side of [-1, 1]) {
    // They come from this side of the strand, so they pass in front of it.
    const x = side * lerp(lerp(190, 7, come), 0, click) - 2, size = lerp(1.2, .86, come), body = new Path2D(HALVES[side < 0 ? 0 : 1]);
    c.save();
    c.translate(x, y - 16 * Math.sin(Math.PI * come));
    c.rotate(side * .7 * (1 - come));
    c.scale(size, size);
    c.globalAlpha *= clamp(come * 8);
    fill(c, body, side < 0 ? mix(C.selfish, "#c9b9a6", .35) : "#f4efe2");
    grain(c, body, .5);
    line(c, body, mix(C.ink, C.inkSoft, .3), 2);
    c.restore();
  }
  if (after > 0 && after < 1) {
    c.beginPath();
    c.ellipse(0, y, 36 + 14 * after, 22 + 14 * after, 0, 0, 7);
    c.strokeStyle = wash(C.paper, .95 * (1 - after));
    c.lineWidth = 3;
    c.stroke();
  }
}

// ---------- everything changes ----------

/** Each doubling sets the whole company down again beside or behind itself: [columns, rows] away. */
const ROUNDS = [[1, 0], [0, 2], [-2, 0], [0, 4], [4, 0], [0, 8], [-8, 0]];
const ACROSS = 505, BEHIND = 250, FAR = 900;

function spread(c: Pen, t: number, m: Moments) {
  const from = m("rna", "只要会", "once something");
  if (t < from) return;
  const beat = Math.max(2.2, m("growth") - from) * .9 / ROUNDS.length;
  const birth = (g: number) => from + .05 + beat * ROUNDS.length * (g / ROUNDS.length) ** .82;
  const back = ease(t, birth(1), 1.4), pull = lerp(120, 330, ease(t, from + beat, 6 * beat));
  const middle = ACROSS * through(t, [from, 0], [from + .7, .5], [Math.max(from + .8, birth(2)), .5], [birth(4), -.35]);
  const dim = 1 - ease(t, from, .5);
  const chains: { s: number; x: number; y: number; shown: number; n: number }[] = [];
  for (let n = 0; n < 2 << ROUNDS.length; n++) {
    let col = 0, row = 1 - n % 2, age = Infinity;
    ROUNDS.forEach(([dc, dr], g) => {
      if (!(n >> g + 1 & 1)) return;
      const k = ease(t, birth(g), .62);
      col += dc * k;
      row += dr * k;
      age = Math.min(age, t - birth(g));
    });
    if (age <= 0) continue;
    // A floor of water running back to the horizon.
    const s = FAR / (FAR + pull + row * BEHIND);
    const x = W / 2 + (col * ACROSS - middle + 150 * Math.sin(row * 2.4)) * s, y = 10 + 610 * s;
    chains.push({ n, shown: clamp(age / .2) * clamp(.25 + 1.7 * s),
      s: lerp(.92, s, back), x: lerp(W / 2 + .92 * (col * ACROSS - middle), x, back), y: lerp(328 - 116 * row, y, back) });
  }
  chains.sort((a, b) => a.s - b.s);
  for (const { n, s, x, y, shown } of chains) {
    if (x + 240 * s < 0 || x - 240 * s > W) continue;
    faded(c, shown, () => {
      c.translate(x, y);
      c.scale(s, s);
      links(c, HERO.map((kind, i) => slot(i, 10, 0, 0, t, kind, n < 2 ? 1.3 * (1 - n) : n * 1.7)), () => 1, dim);
    });
  }
}
