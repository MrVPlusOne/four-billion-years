// What a mutation is. One chain is copied link by link, all copies alike, until a
// wrong link goes in. That copy falls apart, and another with a wrong link jams.
// A third copies faster, and hands its wrong link down to all its descendants.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { tr } from "../../i18n";
import { paint as crowd } from "./doubling";
import { inks } from "./origin-art";

/** Distance between neighbouring links, and between a chain and the copy lying against it. */
const PITCH = 40, ROW = 50;
/** The first replicator's chain: which of four kinds each link is. */
const CHAIN = [0, 1, 2, 0, 3, 1, 3, 2, 0, 1];
const N = CHAIN.length;

// ---------- links ----------

/** The same four links as when the first chain formed, here painted for a close look. They differ in shape as well as colour. */
const SHAPES = [
  "M0 -17C10 -17 17 -9.5 17 0S9.5 17 0 17S-17 10 -17 0S-9.5 -17 0 -17Z",
  "M-11 -15.5H11Q15.5 -15.5 15.5 -11V11Q15.5 15.5 11 15.5H-11Q-15.5 15.5 -15.5 11V-11Q-15.5 -15.5 -11 -15.5Z",
  "M-3.6 -17.5Q0 -22 3.6 -17.5L18.6 8.6Q20.6 14.6 14.6 15H-14.6Q-20.6 14.6 -18.6 8.6Z",
  "M-8.5 -16.5H8.5L17.8 0L8.5 16.5H-8.5L-17.8 0Z",
];

type Look = "sound" | "wrong" | "dead" | "dead wrong";
/** One link, 48 units square on a plate three times that. A wrong one wears a red band, a dead one has lost its colour. */
const link = (kind: number, look: Look) => cached(`mistake-link-${kind}-${look}`, () => plate(144, 144, c => {
  c.scale(3, 3);
  c.translate(24, 24);
  const body = new Path2D(SHAPES[kind]), ink = look.startsWith("dead") ? mix(C.dead, C.paper, kind === 3 ? .5 : .2) : inks()[kind];
  if (look.endsWith("wrong")) {
    line(c, body, C.paper, 12.5);
    line(c, body, C.selfish, 9.5);
  }
  fill(c, body, ink);
  c.save();
  c.clip(body);
  const shade = kind === 3 ? .1 : .28;
  bloom(c, 6, 9, 15, 10, mix(ink, C.ink, .4), shade, 3 + kind);
  bloom(c, -3, 13, 13, 5, mix(ink, C.ink, .4), shade * .7, 5 + kind);
  bloom(c, -6, -7, 9, 7, C.paper, .3, 8 + kind);
  c.scale(.5, .5);
  const all = new Path2D();
  all.rect(-48, -48, 96, 96);
  grain(c, all, kind === 3 ? .25 : .5);
  c.restore();
  line(c, body, mix(ink, C.ink, .74), 1.8);
}));

interface Part {
  x: number;
  y: number;
  turn: number;
  kind: number;
  size?: number;
  /** How much of it is there yet. */
  alpha?: number;
  wrong?: boolean;
}

/** Links with the stick and joint each carries on its right. `bond` is how far the joint of link i reaches the next one. */
function links(c: Pen, parts: Part[], bond: (i: number) => number, dead = 0) {
  const sticks = new Path2D(), joints: [number, number][] = [];
  parts.forEach((p, i) => {
    if ((p.alpha ?? 1) < .9) return;
    const x = p.x + Math.cos(p.turn) * PITCH / 2, y = p.y + Math.sin(p.turn) * PITCH / 2;
    const q = parts[i + 1], k = q ? bond(i) : 0;
    joints.push([x, y]);
    sticks.moveTo(p.x, p.y);
    sticks.lineTo(x, y);
    if (k > 0) sticks.lineTo(lerp(x, q.x, k), lerp(y, q.y, k));
  });
  const dark = mix(C.inkSoft, C.dead, .55 * dead);
  line(c, sticks, "#d3e2e2", 6.4);
  for (const [x, y] of joints) dot(c, x, y, 5.8, "#d3e2e2");
  line(c, sticks, dark, 3.6);
  for (const [x, y] of joints) dot(c, x, y, 4.4, dark);
  for (const p of parts) faded(c, p.alpha ?? 1, () => {
    const s = 24 * PITCH / 44 * (p.size ?? 1);
    c.translate(p.x, p.y);
    c.rotate(p.turn);
    if (dead < 1) c.drawImage(link(p.kind, p.wrong ? "wrong" : "sound"), -s, -s, 2 * s, 2 * s);
    faded(c, dead, () => c.drawImage(link(p.kind, p.wrong ? "dead wrong" : "dead"), -s, -s, 2 * s, 2 * s));
  });
}

/** Like holds like: short dashes between a link and its match. */
function contacts(c: Pen, a: Part, b: Part, k: number) {
  if (k <= 0) return;
  c.save();
  c.setLineDash([2.6, 4]);
  c.lineCap = "round";
  for (const dx of [-6, 0, 6]) line(c, `M${a.x + dx} ${a.y + 17}L${b.x + dx} ${b.y - 15}`, wash(C.ink, .75 * k), 1.8);
  c.restore();
}

/** A mistake: at which link, and which kind went in there. */
type Slip = [at: number, kind: number];

/** A chain centred on (x, y), never quite still. */
function chain(x: number, y: number, t: number, phase = 0, slip?: Slip): Part[] {
  return CHAIN.map((kind, i) => {
    const u = i * .6 + t * 1.3 + phase, wrong = i === slip?.[0];
    return { x: x + (i - (N - 1) / 2) * PITCH, y: y + 1.7 * Math.sin(u), turn: 1.7 * .6 * Math.cos(u) / PITCH, kind: wrong ? slip![1] : kind, wrong };
  });
}

/** A link on its way into `home`: it drops in from a little beyond and snaps to size. */
function arriving(home: Part, k: number, from = -20): Part {
  const e = 1 - (1 - clamp(k)) ** 3;
  return { ...home, y: home.y + from * (1 - e), size: lerp(1.5, 1, e), alpha: clamp(k * 4) };
}

// ---------- one chain, copied again and again ----------

/** The two sides of the picture, the middle row, where the template lies, and the spot above it where every copy is put together. */
const LEFT = 255, RIGHT = 705, MIDDLE = 250, TEMPLATE = MIDDLE + ROW / 2, COPY = TEMPLATE - ROW;
/** In the first bad copy a square goes in where a circle belongs. */
const FIRST: Slip = [3, 1];
const BEAT = .085, PERIOD = N * BEAT + .5;

function copying(c: Pen, t: number, slip: number, named: number, open: number) {
  const land = slip + .42, begin = land - .62 - 3 * BEAT;
  // Copies made before the bad one, each pushed farther off by those that follow.
  const leaves = (n: number) => begin + n * PERIOD + N * BEAT + .16;
  for (let n = -7; n < 0; n++) {
    let depth = 0;
    for (let later = n; later < 0; later++) depth += ease(t, leaves(later), .62);
    if (depth <= 0 || depth > 5) continue;
    const s = .78 ** depth;
    faded(c, (1 - ease(depth, 2.2, 2)) * (1 - open), () => {
      // They are out of the picture before the word needs their place.
      c.translate(LEFT, COPY - ROW * 1.12 * (1 - s) / .22 - 90 * ease(t, named - .75, .9));
      c.scale(s, s);
      links(c, chain(0, 0, t, lerp(0, n, clamp(depth))), () => 1);
    });
  }
  const own = chain(LEFT, TEMPLATE, t, 0);
  const slots = chain(LEFT, COPY, t, 0);
  const now = Math.min(0, Math.floor((t - begin) / PERIOD));
  const docks = slots.map((_, i) => {
    if (now < 0 || i < 3) return begin + now * PERIOD + i * BEAT;
    return i === 3 ? land - .3 : land + .4 + (i - 4) * .1;
  });
  const parting = now < 0 ? leaves(now) : Infinity;
  if (t < parting) {
    const copy = slots.map((home, i) => now === 0 && i === 3 ? misfit(home, t, land) : arriving(home, (t - docks[i]) / .22));
    copy.forEach((p, i) => contacts(c, p, own[i], now === 0 && i === 3 ? 0 : ease(t, docks[i] + .16, .12) * (1 - open)));
    // Each match gives its partner a small knock. That is the beat.
    own.forEach((p, i) => { if (!(now === 0 && i === 3)) p.size = 1 + .1 * through(t, [docks[i] + .1, 0], [docks[i] + .17, 1], [docks[i] + .38, 0]); });
    if (open <= 0) links(c, copy, i => ease(t, Math.max(docks[i], docks[i + 1]) + .16, .12));
  }
  return own;
}

/** The wrong link comes in from the side, hesitates over a place that isn't its own, and jams in askew. */
function misfit(home: Part, t: number, land: number): Part {
  const k = ease(t, land - .75, .6), drop = ease(t, land - .13, .13);
  const shiver = Math.max(0, 1 - Math.abs(t - land - .2) / .22) * Math.sin(t * 70);
  return {
    ...home, kind: FIRST[1], wrong: t > land,
    x: home.x + lerp(64, 0, k) + .8 * shiver, y: home.y - lerp(lerp(58, 14, k), 0, drop),
    turn: lerp(1.5, .5, k) - .36 * drop + .05 * shiver, size: lerp(1.5, lerp(1.2, 1 + .16 * through(t, [land, 0], [land + .1, 1], [land + .4, 0]), drop), k), alpha: ease(t, land - .75, .2),
  };
}

// ---------- what becomes of them ----------

/** The first bad copy lifts off its template, snaps at the wrong link, and comes to pieces from there. */
function breaking(c: Pen, t: number, from: number) {
  const snap = from + .4, loose = ease(t, snap, 1.1), at = FIRST[0];
  const parts = chain(LEFT, COPY - 62 * ease(t, from, .6), t, 0, FIRST).map((p, i) => {
    const off = i - at - .5, k = loose * clamp(1.15 - .06 * Math.abs(off));
    return { ...p, x: p.x + (7 * off + 9 * Math.sign(off)) * k, y: p.y + (15 * Math.sin(i * 2.3 + 1) + 9) * k, turn: p.turn + (i === at ? .14 : 0) + 1.1 * Math.sin(i * 1.9 + .5) * k };
  });
  links(c, parts, i => 1 - ease(t, snap + .07 * Math.abs(i - at), .16), ease(t, snap + .3, .6));
}

/** In the second one a triangle went in where a square belongs. */
const SECOND: Slip = [5, 2], STUCK = 325;

/** It comes in with a copy half made on it. At the wrong link the next piece finds no hold, tries again, and is lost. */
function jamming(c: Pen, t: number, from: number) {
  const slide = 520 * (1 - ease(t, from, .55)), jam = from + .5, dead = ease(t, jam + .5, .5), lost = ease(t, jam + .5, 1.3);
  const knock = (at: number) => clamp(1 - Math.abs(t - at) / .13), hit = knock(jam) + knock(jam + .4);
  const own = chain(LEFT + slide, STUCK, t, 2, SECOND);
  own[SECOND[0]].turn += .12 * hit * Math.sin(t * 50);
  const copy = chain(LEFT + slide, STUCK - ROW, t, 2).slice(0, SECOND[0]);
  copy.forEach((p, i) => contacts(c, p, own[i], 1 - .5 * dead));
  links(c, copy, () => 1, dead);
  links(c, own, () => 1, dead);
  const place = own[SECOND[0]];
  links(c, [{ ...place, wrong: false, kind: CHAIN[SECOND[0]], x: place.x + 7 + 34 * lost, y: STUCK - ROW - 36 + 23 * hit - 12 * lost, turn: .35 + .2 * hit + 1.5 * lost, alpha: ease(t, from + .3, .2) }], () => 0, dead);
}

const LUCKY: Slip = [6, 0];
/** Rows in the race, and the height they gather around. */
const LANE = { row: 46, y: 238 };

/** A chain and its line, doubling at each of `stages` and done by `end`. */
function lane(c: Pen, x: number, t: number, stages: number[], end: number, slip?: Slip) {
  const g = stages.filter(at => at <= t).length, rows = 2 ** Math.max(0, g - 1);
  const k = g ? clamp((t - stages[g - 1]) / ((stages[g] ?? end) - stages[g - 1])) : 0;
  const y = (r: number, of: number) => LANE.y + LANE.row * (r - (of - 1) / 2);
  const born = (i: number) => (k - .3 - .05 * i) / .24;
  for (let r = 0; r < rows; r++) {
    const at = lerp(y(r, rows), y(2 * r, 2 * rows), ease(k, 0, .42));
    const own = chain(x, at, t, 0, slip), copy = chain(x, at + LANE.row, t, 0, slip).map((p, i) => arriving(p, born(i), 16));
    if (k < 1) copy.forEach((p, i) => contacts(c, own[i], p, clamp(born(i) * 2 - 1.2) * (1 - ease(k, .9, .1))));
    if (k > 0) links(c, copy, i => clamp(born(i + 1) * 3 - 2));
    links(c, own, () => 1);
  }
}

/** Loose links in the water around, far off and faint. */
const LOOSE = (() => {
  const rand = brushRandom(77);
  return Array.from({ length: 44 }, (_, i) => ({ x: 1500 * rand() - 270, y: 900 * rand() - 180, kind: i % 4, turn: 6 * rand(), size: .32 + .3 * rand() }));
})();

/** A resident of the crowded pond near the middle of the frame, as that shot leaves it. */
const RESIDENT = [447, 276];

export function paint(c: Pen, t: number, m: Moments) {
  const start = m("mistake"), slip = m("mistake", "总会抄错", "copying is never perfect"), named = m("mistake", "突变", "mutation");
  // The copy lifts off with this sentence, and is in pieces as the voice says what most mistakes do.
  const harm = m("mistake", "多半是坏事", "do harm") - .65, next = m("pond");

  // From the crowd into one resident, along its chain to the wrong link, and a little back to see whole chains.
  // The chain comes as the crowd goes, small and far at first, so that the water never stands empty.
  const dive = ease(t, start + .1, 1.25);
  // Both failures stay long enough to be read, even where the voice hurries on.
  const once = Math.max(m("mistake", "偶尔", "Once in a while"), harm + 2.1), race = once + .75;
  const zoom = through(t, [slip - 1.1, 2.2], [named, 2.95], [harm, 3], [harm + .7, 1.95], [once + .1, 1.95], [race + .1, 1]);
  const cx = through(t, [slip - 1.1, LEFT], [named, 218], [harm, 216], [harm + .7, LEFT], [once + .1, LEFT], [race + .1, W / 2]);
  const cy = through(t, [slip - 1.1, 229], [named, 226], [harm, 226], [harm + .7, 247], [once + .1, 247], [race + .1, H / 2]);
  if (dive < 1) {
    c.save();
    c.translate(lerp(RESIDENT[0], W / 2, dive), lerp(RESIDENT[1], H / 2, dive));
    c.scale(24 ** dive, 24 ** dive);
    c.translate(-RESIDENT[0], -RESIDENT[1]);
    crowd(c, t, m);
    c.restore();
  }
  faded(c, ease(dive, .12, .38), () => c.drawImage(ground("deep"), 0, 0, W, H));
  if (dive < .5) return;

  camera(c, lerp(W / 2, cx, .3), lerp(H / 2, cy, .3), zoom ** .4, () => faded(c, .3 * ease(dive, .5, .4), () => {
    for (const [i, p] of LOOSE.entries()) {
      c.save();
      const s = 24 * p.size;
      c.translate(p.x + 9 * Math.sin(t * .5 + i), p.y + 9 * Math.cos(t * .43 + 2 * i));
      c.rotate(p.turn + .3 * Math.sin(t * .4 + i));
      c.drawImage(link(p.kind, "sound"), -s, -s, 2 * s, 2 * s);
      c.restore();
    }
  }));
  camera(c, cx, cy, zoom * 24 ** (dive - 1), () => faded(c, ease(t, start + .7, .25), () => {
    const open = ease(t, harm, .4), clear = 1 - ease(t, once, .4);
    // The template is out of the way while the bad copies fail one after the other.
    if (t < harm + .5) {
      const own = copying(c, t, slip, named, open);
      faded(c, 1 - open, () => links(c, own, () => 1));
    }
    faded(c, clear, () => {
      if (t > harm + .35) jamming(c, t, harm + .35);
      if (t > harm) breaking(c, t, harm + .12);
    });
    // Then the unchanged chain against the lucky one, whose line doubles three times while the other makes one copy.
    if (t > once) faded(c, ease(t, once + .25, .35), () => {
      const end = next - .3, span = end - race;
      lane(c, LEFT, t, [race], end);
      lane(c, RIGHT, t, [race, race + .4 * span, race + .72 * span], end, LUCKY);
    });
  }));

  // The one word, beside the wrong link.
  const at = (x: number, y: number): [number, number] => [W / 2 + (x - cx) * zoom, H / 2 + (y - cy) * zoom];
  const [x, y] = at(LEFT + (FIRST[0] - 4.5) * PITCH, COPY);
  say(c, tr("突变", "Mutation"), x, y - 41 * zoom, { size: 60, weight: 700, serif: true, alpha: ease(t, named - .15, .3) * (1 - ease(t, harm + .05, .3)) });
}
