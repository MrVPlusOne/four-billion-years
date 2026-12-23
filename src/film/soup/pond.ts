// A time-lapse of the site's two-level selection model. Its 30 slots are
// hard-coded, so repeat the same draws here for a pond ten times as large.
import { BAGS, SPLIT_AT, example, helperCount, type Kind } from "../../sims/freerider-model";
import { seeded } from "../../sims/random";
import { tr } from "../../i18n";
import type { Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, camera, clamp, during, ease, faded, ground, lerp, say, wash } from "../kit";
import { ball, bank, current, divide, miniature, molecule, ripple, shore, skin, spark, tissue } from "./pond-art";

const N = 10 * BAGS, STEPS = 40;
const cost = .15, benefit = 3, mutation = .015;
const twinZoom = .488, leakZoom = 3.86;
const specimen = 64;
const ex = example();
/** The bubble that is crowded out: mostly free riders, like most that lose. */
const loser: Kind[] = [0, 0, 1, 0, 0, 0, 0, 0];
const split = [ex.pond[0].filter((_, i) => !(ex.mask & (1 << i))), ex.away];

function start() {
  const random = seeded(358);
  const stock = Array<Kind>((N - 2) * 8).fill(0).fill(1, 0, (N - 2) * 4);
  for (let i = stock.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [stock[i], stock[j]] = [stock[j], stock[i]];
  }
  return [...split, ...Array.from({ length: N - 2 }, (_, i) => stock.slice(i * 8, i * 8 + 8))];
}

// Site positions don't enter the model. For the distant views arrange
// bubbles in shoals by helper fraction, like beads in a moving histogram.
function trial(local: boolean) {
  const random = seeded(57);
  const cells = start();
  const helpers = cells.map(helperCount);
  // Follow the first three births in one initially tied bubble. The
  // local run gives three red copies before this site is replaced.
  let inside = cells[specimen];
  function replace(i: number, members: Kind[]) {
    cells[i] = members;
    helpers[i] = helperCount(members);
    if (i === specimen && inside.length < 11) inside = members;
  }
  function grow() {
    // Rejection sampling from the copy weights. The shared multiplier
    // cancels, since it is identical for every molecule in that pond.
    for (;;) {
      const i = Math.floor(random() * N), k = cells[i], n = k.length, h = helpers[i];
      const w = (n - cost * h) * (local ? 1 + benefit * h / n : 1);
      if (random() * SPLIT_AT * (local ? 1 + benefit : 1) >= w) continue;
      const green = random() * (n - cost * h) < (1 - cost) * h;
      const next: Kind[] = [...k, green && random() >= mutation ? 1 : 0];
      if (next.length < SPLIT_AT) return replace(i, next);
      const mask = 1 + Math.floor(random() * ((1 << SPLIT_AT) - 2));
      const other = Math.floor(random() * (N - 1));
      replace(i, next.filter((_, j) => !(mask & (1 << j))));
      return replace(other >= i ? other + 1 : other, next.filter((_, j) => mask & (1 << j)));
    }
  }
  const frames = Array.from({ length: STEPS + 1 }, (_, step) => {
    if (step) for (let i = 0; i < N * 6; i++) grow();
    const rows = cells.map((k, i) => ({ k, f: helpers[i] / k.length }));
    rows.sort((a, b) => b.f - a.f || a.k.length - b.k.length);
    return { rows, helpers: helpers.reduce((a, b) => a + b) };
  });
  return { frames, inside };
}

type Trial = ReturnType<typeof trial>;
let home: Trial, shared: Trial;

function sites() {
  const rng = seeded(491);
  const all = [];
  for (let row = -8; row <= 8; row++) for (let col = -13; col <= 13; col++) {
    const x = (col + (row % 2 ? 0 : .5)) * 36, y = row * 31.2;
    const u = x / 436, v = y / 244;
    const depth = Math.hypot(u, v) / bank(Math.atan2(v, u));
    const cluster = Math.sin(u * 6 + v * 2) + Math.sin(v * 5 - u * 2) + rng() * 1.1;
    const flow = Math.max(0, 1 - depth ** 3);
    const dx = 8 * Math.cos(y * .023 + u) * flow + 3 * (rng() - .5);
    const dy = 10 * Math.sin(x * .014 - v) * flow + 3 * (rng() - .5);
    all.push({ x: x * .936 + dx, y: y * .915 + dy, depth, cluster, phase: rng() * 7 });
  }
  return all.sort((a, b) => a.depth - b.depth).slice(0, N).sort((a, b) => b.cluster - a.cluster);
}
const places = sites();

function pond(c: Pen, t: number, run: Trial, step: number, leak: number, zoom: number, two: number) {
  const a = run.frames[Math.floor(step)], b = run.frames[Math.min(STEPS, Math.floor(step) + 1)];
  const f = step % 1, stretch = 1 + .37 * two;
  c.drawImage(shore(), -480, -280 * stretch, 960, 560 * stretch);
  // The twin close-up holds the same initial contents on both sides.
  const detail = two * ease(zoom, 1.18, 1.69) * (1 - ease(step, 0, 1));
  const gold = clamp(lerp(a.helpers, b.helpers, f) / run.frames[0].helpers);
  places.forEach(({ x, y, phase }, i) => {
    const u = x + Math.sin(t + phase * 15) * 1.45;
    const v = y * stretch + Math.cos(t * .9 + phase * 5) * 1.7;
    if (Math.abs(u) > 1060 / zoom + 40 || Math.abs(v) > 310 / zoom + 40) return;
    const first = a.rows[i], next = b.rows[i];
    const r = 11.4 + .375 * lerp(first.k.length, next.k.length, f);
    const size = r * (1 + .03 * Math.sin(t * 1.4 + phase * 5));
    const draw = (value: number, count = 0) =>
      c.drawImage(miniature(value, i % 3, leak > .17, count), u - size, v - size, size * 2, size * 2);
    if (detail < 1) {
      draw(first.f);
      if (f && next.f !== first.f) faded(c, f, () => draw(next.f));
    }
    faded(c, detail, () => draw(first.f, first.k.length));
    const rich = lerp(first.f, next.f, f);
    const a0 = phase * 3 + .35 * t;
    const distance = size * (.405 + leak * (1.15 + Math.sin(phase) * .55));
    const radius = size * (.32 + Math.cos(phase * 7 + t * 2) * .076 - .073 * detail);
    faded(c, lerp(rich, gold, leak), () => {
      spark(c, u + distance * Math.cos(a0), v + distance * Math.sin(a0), radius * (1 + .36 * leak));
    });
  });
  if (leak) {
    c.fillStyle = wash(C.energy, .22 * leak * gold);
    c.beginPath();
    c.ellipse(0, 0, 422, 236 * stretch, 0, 0, 7);
    c.fill();
  }
}

// Spend enough of the move with the neck still open to see the two lobes.
function pinch(t: number, start: number, end: number) {
  const q = clamp((t - start) / (end - start));
  return q * q * (3 - 2 * q);
}

// Track a daughter until the bubble it strikes gives way.
function family(c: Pen, t: number, copies: number, pinch: number, push: number, pop: number) {
  if (pop < 1) {
    c.save();
    const move = clamp((push - .2) / .8);
    c.translate(404 + 88 * move, -5 - 31 * move);
    c.rotate(-.15 * move);
    c.scale(1 - .23 * move, 1 + .18 * move);
    if (!pop) ball(c, t, loser, 133);
    else ripple(c, 0, 0, 133, pop);
    c.restore();
  }
  divide(c, t, ex.pond[0], ex.mask, copies, pinch, push);
}

// Four of each at first. Three copies come from red squares.
function contest(c: Pen, t: number, k: number) {
  const r = 166 + k * 10;
  const d = new Path2D();
  d.arc(0, 0, r, 0, 7);
  skin(c, d, 0, 0, r, r);
  // Put the original four helpers on the left so each extra square stands out.
  const order = [1, 2, 4, 7, 0, 3, 5, 6, 8, 9, 10];
  for (const [i, x, y] of [[1, -20, -72], [2, -51, 9], [3, 27, -19]]) {
    spark(c, x + Math.sin(t * 2 + i) * 8, y + Math.cos(t * 3 + i) * 7, 9);
  }
  const slots = [[-97, -44], [-47, -102], [40, -102], [-84, 41], [88, -36], [-19, -26], [12, 50], [81, 66],
    [136, 24], [29, 137], [-53, 107]];
  slots.forEach(([x, y], i) => {
    const birth = clamp(8 + k - i);
    if (!birth) return;
    const [u, v] = slots[i < 8 ? i : [4, 6, 6][i - 8]];
    molecule(c, home.inside[order[i]], lerp(u, x, birth), lerp(v, y, birth), 32 * birth, t, i);
  });
}

function opening(c: Pen, t: number, m: Moments) {
  const fill = m("split", "一个泡装满了", "When a bubble fills up");
  const cut = m("split", "一分为二", "it splits in two");
  const push = m("split", "就要挤掉别的泡", "and pushes out");
  const run = m("split", "这样一代一代下去", "Go on like that");
  const all = m("split", "差不多全是", "and nearly every bubble");
  const copies = ease(t, fill, .45) + ease(t, (fill + cut) / 2, .45);
  const pull = ease(t, run - .45, Math.min(3, all - run + .32));
  const zoom = 10 ** (1 - pull);
  const time = STEPS * clamp((t - run) / (m.end("split") - run)) ** 2.72;
  current(c, t);
  faded(c, ease(pull, .28, .6), () => c.drawImage(ground(), 0, 0, 960, 540));
  camera(c, 10 * (1 - pull), 2, zoom, () => {
    faded(c, ease(pull, .28, .41), () => pond(c, t, home, time, 0, zoom, 0));
    faded(c, 1 - ease(pull, .56, .31), () => {
      c.translate(-5, 0);
      c.scale(.1, .1);
      family(c, t, copies, pinch(t, cut, push), ease(t, push, .86), ease(t, push + .72, .64));
    });
  });
  const counted = during(t, fill - .2, push + .3);
  say(c, `${12 + Math.round(copies)} / 14`, 316, 461, { size: 32, weight: 700, align: "right", alpha: counted });
  say(c, tr("满 14 个就分", "splits when full"), 340, 461, { size: 26, weight: 600, align: "left", alpha: counted });
}

function comparison(c: Pen, t: number, m: Moments) {
  const again = m("control", "再比一次", "Let's run it again");
  const leak = m("control", "催化剂漏出去", "the catalyst leak out");
  const pool = m("control", "大家共用", "so everyone shares it");
  const gone = m("control", "又没了", "are gone again");
  const keep = m("control", "好处要留在自己家里", "the benefits stay at home");
  const focus = ease(t, keep, m("levels") - keep);
  const two = ease(t, again, 1.7);
  const out = ease(t, pool - .55, 1.97);
  const time = STEPS * clamp((t - pool + .12) / (gone - pool + .46)) ** 1.86;
  const zoom = lerp(lerp(1, leakZoom, two) * (twinZoom / leakZoom) ** out, 1, focus);
  const opening = ease(t, leak, Math.min(1.36, pool - leak));
  const first = 480 - 240 * (two - focus), y = lerp(lerp(268, 236, two), 266, focus);
  const seam = 960 - 480 * (two - focus);
  c.drawImage(ground(), 0, 0, 960, 540);
  for (const side of [0, 1]) {
    if (side && (!two || focus === 1)) continue;
    c.save();
    c.beginPath();
    c.rect(side ? seam + 3 : 0, 0, side ? 480 : seam - 3, 540);
    c.clip();
    c.translate(side ? seam + 240 + focus * 240 : first, y);
    c.scale(zoom, zoom);
    if (two < 1) faded(c, 1 - two, () => pond(c, t, home, STEPS, 0, zoom, two));
    faded(c, two, () => pond(c, t, side ? shared : home, time, side ? opening : 0, zoom, two - focus));
    c.restore();
  }
  // Which half is which, from the moment there are two.
  faded(c, during(t, again + 1.1, keep + .62), () => {
    for (const [word, x] of [[tr("好处留在家里", "Benefits stay at home"), 240], [tr("大家共用", "Shared by all"), 720]] as const) {
      c.fillStyle = wash(C.paper, .93);
      c.beginPath();
      c.roundRect(x - 142, 422, 284, 50, 14);
      c.fill();
      say(c, word, x, 448, { size: 28, weight: 650, halo: false });
    }
  });
}

function levels(c: Pen, t: number, m: Moments) {
  const start = m("levels");
  const inside = m("levels", "在泡里面", "Inside a bubble");
  const selfish = m("levels", "自私的赢", "selfishness wins");
  const outside = m("levels", "在泡和泡之间", "Between bubbles");
  const cooperate = m("levels", "合作的赢", "cooperation wins");
  const secure = m("levels", "合作就保得住", "cooperation holds");
  const one = m("levels", "一个泡", "A bubble");
  const whole = m("levels", "像一个整体", "like a single thing");
  const kids = m("levels", "有了自己的后代", "with its own offspring");
  const wins = m("levels", "也有了自己的输赢", "and its own wins");
  const body = m("levels", "以后讲到身体", "when we get to bodies");
  const cancer = m("levels", "讲到癌症", "and to cancer");
  const dive = ease(t, start, inside - start + .35);
  const mid = ease(t, outside, Math.min(1.65, cooperate - outside + .24));
  const wide = ease(t, cooperate + .33, 1.65);
  const returnToOne = ease(t, Math.min(one, secure + .26), Math.max(1.55, whole - secure + .12));
  const zoom = 10 ** (dive + returnToOne) * .52 ** mid * 5.2 ** -wide;
  const tissueStart = (wins + body) / 2;
  // The bubbles go into the paper, and the whole body comes out of it.
  const over = Math.min(1, body - tissueStart + .35), leave = ease(t, tissueStart, over * .5), showBody = ease(t, tissueStart + over * .5, over * .5);
  const shift = -15 * (mid - wide);
  c.drawImage(ground(), 0, 0, 960, 540);
  const near = ease(dive - wide + returnToOne, .54, .37);
  faded(c, near * (1 - leave), () => current(c, t));
  camera(c, shift, (4 + 26 * dive) / zoom, zoom, () => {
    // The pond stays as the contest left it.
    faded(c, (1 - near) * (1 - leave), () => pond(c, t, home, STEPS, 0, zoom, 0));
    faded(c, ease(dive, .38, .53) * (1 - ease(wide, .52, .37)), () => {
      c.scale(.1, .1);
      const growth = 3 * clamp((t - inside - .26) / (outside - inside - .44));
      const p = pinch(t, lerp(outside, cooperate, .35), cooperate + .18);
      const impact = ease(t, cooperate + .17, .55), pop = ease(t, cooperate + .61, .45);
      c.save();
      c.translate(76 * p + 156 * impact, 0);
      if (!pop) contest(c, t, growth);
      else ripple(c, 0, 0, 196, pop);
      c.restore();
      c.translate(-395 + 36 * p, 0);
      divide(c, t, ex.pond[0], ex.mask, 2, p, ease(t, cooperate + .11, .63));
    });
    faded(c, ease(returnToOne, .21, .6) * (1 - leave), () => {
      c.scale(.1, .1);
      divide(c, t, ex.pond[0], ex.mask, 2, pinch(t, whole, kids + .24), .18 * ease(t, kids + .05, wins - kids));
    });
  });
  const verdict = (word: string, alpha: number) => faded(c, alpha, () => {
    c.fillStyle = wash(C.paper, .92);
    c.beginPath();
    c.roundRect(355, 430, 250, 48, 14);
    c.fill();
    say(c, word, 480, 455, { size: 30, weight: 600, halo: false });
  });
  verdict(tr("自私的赢", "Selfishness wins"), during(t, selfish, outside + .29));
  verdict(tr("合作的赢", "Cooperation wins"), during(t, cooperate, secure + .44));
  faded(c, showBody, () => tissue(c, t, cancer - .4));
}

export function paint(c: Pen, t: number, m: Moments) {
  home ??= trial(true);
  shared ??= trial(false);
  if (t < m("control")) opening(c, t, m);
  else if (t < m("levels")) comparison(c, t, m);
  else levels(c, t, m);
}
