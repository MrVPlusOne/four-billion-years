// The question starts in the very sea where episode one began.
import { tr } from "../../i18n";
import { bloom, brushRandom, disc, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { nightSea, underwater } from "../replicators/origin-art";
import { bottom, curl, fall, laboratory, scope, specimen } from "./protocell-art";

const R = 164;

function murchison(c: Pen, t: number, m: Moments, put: number) {
  const year = m("meteor", "一九六九年", "In nineteen");
  const across = m("meteor", "一颗陨石", "a meteorite");
  const land = m("meteor", "澳大利亚", "in Australia");
  const take = m("meteor", "提取出", "extracted");
  const lab = Math.max(m("meteor", "后来", "Years later") + .62, take - .15);
  const day = ease(t, year), rock = ease(t, land, .41), bench = ease(t, lab, .57);
  if (day < 1) nightSea(c, t, m("meteor") - 5, ease(t, m("meteor"), 4));
  if (rock < 1) faded(c, day, () => {
    camera(c, 480, 270, 1 + .04 * ease(t, year, lab - year), () => fall(c, clamp((t - across) / (land - across))));
  });
  if (bench < 1) {
    faded(c, rock, () => camera(c, 480, 270, 1 + .14 * ease(t, land, lab - land + .5), () => {
      specimen(c);
      tr("比地球上最早的|生命还老", "Older than the oldest|life on Earth").split("|").forEach((words, i) =>
        say(c, words, 482, 236 + 38 * i, { size: Number(tr("32", "28")), weight: 700, color: C.paper, halo: false, alpha: ease(t, land + .1, .3) }));
    }));
    const alpha = day * (1 - bench);
    say(c, tr("1969 年", "1969"), 883, 65, { align: "right", size: 38, weight: 600, alpha });
    say(c, tr("澳大利亚 · 默奇森", "Murchison, Australia"), 883, 110, { align: "right", size: 24, alpha: alpha * rock });
  }
  const push = ease(t, put - 1.03, 1.75), zoom = 1 + 2.4 * push;
  const pan = 1 - (1 - push) / zoom;
  faded(c, bench, () => camera(c, 480 + 170 * pan, 270 + 47 * pan, zoom, () => laboratory(c, t, take, put)));
}

const field = (() => {
  const rand = brushRandom(62), all = [{ x: 0, y: 0, r: 58, tilt: -.29 }];
  for (let i = 0; i < 300 && all.length < 57; i++) {
    const x = (rand() - .5) * 980, y = (rand() - .5) * 560, r = 8 + 36 * rand() ** 2;
    if (Math.hypot(x, y) + r < 430 && all.every(b => Math.hypot(x - b.x, y - b.y) > r + b.r + 22)) all.push({ x, y, r, tilt: 6 * rand() });
  }
  return all;
})();

function slide(c: Pen, t: number, m: Moments) {
  const put = m("meteor", "进水里", "into water");
  const form = m("meteor", "它们真的", "they really did");
  const so = m("meteor", "所以", "So the material");
  const view = ease(t, put + .51, .5), sea = ease(t, so, 1.7);
  const near = ease(t, m("divide") - .4, 1.77);
  if (view < 1) murchison(c, t, m, put);
  faded(c, view, () => {
    if (sea < 1) c.drawImage(scope(), 0, 0, W, H);
    faded(c, sea, () => underwater(c, t, -480 + 260 * sea));
    faded(c, sea, () => c.drawImage(bottom(), 0, 0, W, H));
    faded(c, near, () => c.drawImage(ground("water"), 0, 0, W, H));
    const rand = brushRandom(234);
    for (let i = 0; i < 180; i++) {
      const x = W * rand() + 15 * Math.sin(t * .36 + i), y = H * rand() + 12 * Math.cos(t * .5 + i);
      dot(c, x, y, .5 + rand() ** 3 * 2, wash(C.paper, .2 + .35 * rand()));
    }
    camera(c, 0, 0, 1 + near * (R / 103 - 1), () => {
      field.forEach(({ x, y, r, tilt }, i) => {
        const k = ease(t, form + (i ? .53 + i % 8 * .10 : 0), 1.12);
        const alpha = i ? (1 - sea) * (.52 + .48 * (i % 3) / 2) * k : 1;
        const a = i ? 1 : 1 - near;
        faded(c, alpha, () => curl(c, x + 9 * a * Math.sin(i * 3 + t), y + 9 * a * Math.cos(i + t * .85),
          i ? r : lerp(r, 103, ease(t, so, 3.4)), i ? .48 + .52 * k : k, tilt + .1 * Math.sin(t + i)));
      });
    });
  });
}

type Point = { x: number; y: number };
type Growth = {
  feed: number; join: number; swell: number; stretch: number;
  stir: number; pinch: number; split: number; seal: number;
  /** How far those that slip out at the breaks have got, and how much the rest hold back for a word. */
  leak?: number; quiet?: number;
};

const ochre = mix(C.oil, C.ink, .39);
const head = () => cached("head", () => disc(C.membrane, "open"));

// Each tail ends at (x,y), with its head one tail length along (nx,ny).
function molecule(c: Pen, x: number, y: number, dx: number, dy: number, scale: number, wiggle: number) {
  const h = 7.6 * scale;
  const tail = new Path2D();
  tail.moveTo(x + dx * 2, y + dy * 2);
  tail.lineTo(x + dx * 10 - dy * wiggle, y + dy * 10 + dx * wiggle);
  tail.lineTo(x + dx * 19, y + dy * 19);
  line(c, tail, ochre, 9.6 * scale);
  line(c, tail, C.oil, 7.5 * scale);
  c.drawImage(head(), x + 19 * dx - h, y + 19 * dy - h, 2 * h, 2 * h);
}

// Space molecules by distance along the turning edge. Open up a place for
// each arrival as it lands. The inner leaflet fills from the rest of the
// surface, as do both rows in the cross-section when the tube stretches out.
function bilayer(c: Pen, edge: Point[], side: number, t: number, g: Growth, first: boolean) {
  const length = [0], ink = new Path2D();
  edge.forEach(({ x, y }, i) => {
    ink.lineTo(x, y);
    if (i) length.push(length[i - 1] + Math.hypot(x - edge[i - 1].x, y - edge[i - 1].y));
  });
  c.save();
  c.lineCap = "butt";
  line(c, ink, wash(C.oil, .28), 33);
  line(c, ink, wash(C.paper, .52), 3);
  c.restore();
  const pieces = g.split > 0, slots = first ? 80 : 48;
  const marks: { u: number; size: number; drift: number; spin: number }[] = [];
  let distance = 0, at = 1;
  for (let i = 0; i < (pieces ? slots / 4 : slots); i++) {
    const arriving = !pieces && i % (first ? 10 : 12) === 4;
    const offset = .47 * (.5 + .5 * Math.sin(i * 1.9 + side));
    const enter = ease(g.join, offset, .53);
    const size = arriving ? enter : i % 2 ? g.stretch : 1;
    const drift = arriving && enter < 1 ? 1 - enter : 0;
    if (size || drift) marks.push({ u: distance + size / 2, size, drift, spin: i * 11.7 + side });
    distance += size;
  }
  marks.forEach(({ u, size, drift, spin }) => {
    const d = u / distance * length[length.length - 1];
    while (length[at] < d) at++;
    const a = edge[at - 1], b = edge[at], ds = length[at] - length[at - 1];
    const f = (d - length[at - 1]) / ds;
    const nx = (b.y - a.y) * side / ds, ny = (a.x - b.x) * side / ds;
    const x = lerp(a.x, b.x, f), y = lerp(a.y, b.y, f);
    const wiggle = 1.6 * Math.sin(spin + t * 3);
    if (drift) {
      // The second meal comes from the narrow lanes between neighbours.
      const travel = first ? 113 + (1 - g.feed) * 240 + 72 * Math.sin(spin) : 50 + 7 * Math.sin(spin);
      const far = drift * (travel + (first ? 13 : 6) * Math.sin(t * 2 + spin));
      const slide = (first ? 36 : 12) * Math.cos(spin + t) * drift;
      const angle = Math.atan2(ny, nx) + drift * (Math.sin(t + spin) * 1.9 + Math.cos(t * 2 + spin) * .6);
      faded(c, g.feed, () => molecule(c, x + nx * far - ny * slide, y + ny * far + nx * slide, Math.cos(angle), Math.sin(angle), 1, wiggle));
      if (size > .01) molecule(c, x, y, -nx, -ny, Math.sqrt(size), wiggle);
      return;
    }
    for (const sign of [-1, 1]) molecule(c, x, y, sign * nx, sign * ny, Math.sqrt(size), wiggle);
  });
}

// Keep the wash at the same scale as the water changes shape.
const enclosed = () => cached("inside", () => plate(1320, 480, c => {
  const area = new Path2D("M0 0H1320V480H0Z");
  fill(c, area, mix(C.water, C.membrane, .22));
  const rand = brushRandom(39);
  for (let i = 0; i < 38; i++) {
    bloom(c, 1320 * rand(), 480 * rand(), 64 + 118 * rand(), 68 + 33 * rand(), i % 3 ? C.paper : C.membrane, .095, i + 7);
  }
  grain(c, area, .22);
}));

// Positions after each generation closes, also the centres of the next one.
const place = (i: number, first: boolean) => first
  ? { x: (i - 1.5) * 332, y: [-38, 49, -54, 31][i] }
  : { x: (i - 1.5) * 216, y: [9, -27, 33, -8][i] };

/** Where a bubble of the second generation is, from the middle of the four it came with. */
function home(index: number, part: number, spread: number, t: number) {
  const at = place(part, false), key = index * 4 + part, motion = t * (.58 + .14 * (key % 4)) + key;
  at.x += 12 * Math.cos(motion) + spread * (36 * Math.sin(5.4 * key + .9) + 16 * (part - 1.5));
  at.y += 24 * Math.sin(motion) + spread * (127 * (1.5 - index) + 112 * Math.sin(7.8 * key));
  return at;
}
const upright = (index: number) => Math.PI / 2 + .12 * Math.sin(index * 2);

/** Something dissolved in the water inside: across the bubble from −1 to 1, and up or down as a share of the room there. */
type Speck = { at: number; up: number; id: number };
/** Where the four pieces of a round bubble meet, from its left end to its right. */
const CUTS = [-1, -1 / 3, 0, 1 / 3, 1];
const pieceOf = ({ at, up, id }: Speck) => {
  const part = clamp(CUTS.findIndex(cut => cut > at) - 1, 0, 3);
  return { part, along: (at - CUTS[part]) / (CUTS[part + 1] - CUTS[part]), up, id };
};
const contents = (() => {
  const rand = brushRandom(4421), all: Speck[] = [];
  for (let i = 0; all.length < 26 && i < 4000; i++) {
    const at = .86 * (2 * rand() - 1), up = .72 * (2 * rand() - 1), flat = Math.sqrt(1 - at * at);
    if (all.every(q => Math.hypot(at - q.at, up * flat - q.up * Math.sqrt(1 - q.at * q.at)) > .25)) all.push({ at, up, id: all.length });
  }
  return all.map(pieceOf);
})();
/** What each piece took with it, once it is a round bubble of its own. */
const shared = [0, 1, 2, 3].map(part => contents.filter(q => q.part === part).map(q => pieceOf({ at: .86 * (2 * q.along - 1), up: q.up, id: q.id })));
/** The bubble we end at: one near the middle, with the most inside. */
const CHOSEN = [[1, 1], [1, 2], [2, 1], [2, 2]].reduce((a, b) => shared[b[0]].filter(q => q.part === b[1]).length > shared[a[0]].filter(q => q.part === a[1]).length ? b : a);
const bit = (c: Pen, x: number, y: number, alpha: number, r = 8) => faded(c, alpha, () => {
  dot(c, x, y, r, mix(C.membrane, C.ink, .75));
  dot(c, x, y, r - 1.8, mix(mix(C.membrane, C.selfish, .42), C.ink, .12));
});

function vesicle(c: Pen, t: number, g: Growth, family?: { index: number; spread: number; live: number; asked: number }) {
  const first = !family, phase = family ? 2 * family.index : 0;
  const { swell, stretch, stir, pinch, split, seal } = g;
  const radius = first ? R : R / Math.cbrt(4);
  // A tube of half length h in units of its own radius. Each hemispherical
  // cap removes 1/3 of a unit cylinder. At an opening the radius squared is
  // 1 - p(1 - d)² within one unit of the cut, removing p/3 on each side.
  // Thus each of the four pieces encloses 1/4 of the original volume,
  // even as the ends draw shut. Bending just translates the circular slices.
  const h = lerp(1 + .87 * swell + 5.8 * stretch, 4, seal);
  const p = .77 * pinch + .23 * seal;
  const volume = 2 * h - (2 + 6 * p) / 3;
  const r = radius * Math.cbrt((4 / 3) / volume);
  const half = volume / 8;
  const wave = t * 1.2 + phase;
  const bend = (u: number) => radius * (
    (.012 + .11 * swell) * (1 - stretch) * Math.sin(7.8 * u + wave)
    + (.13 * swell + .18 * stretch + .18 * stir) * Math.sin(u * 3.9 - wave * .67)
  );
  const top: Point[] = [], base: Point[] = [], bits: (Point & { id: number })[] = [], cuts: Point[] = [];
  for (let part = 0; part < 4; part++) {
    const left = part === 0 ? 1 : p, right = part === 3 ? 1 : p;
    const mid = (2 * part - 3) * (half + p / 3);
    const start = mid - half - left / 3, end = mid + half + right / 3;
    const target = family && split ? home(family.index, part, family.spread, t) : place(part, first);
    const wall = (along: number) => {
      const tip = Math.max(0, 1 + Math.abs(along) - h);
      const neck = Math.max(0, part ? 1 + start - along : 0, part < 3 ? 1 + along - end : 0);
      const cap = tip ** 2 + p * neck ** 2;
      const depth = r * Math.sqrt(Math.max(0, 1 - cap));
      const x = (along - mid) * r + lerp(mid * r, target.x, split);
      const y = lerp(bend(along / h), target.y, seal);
      if (!family || !split) return { x, y, depth };
      // Each new bubble goes on swaying, a little longer one way and then the other.
      const key = family.index * 4 + part, sway = split * (.05 + .06 * family.live) * Math.sin(t * (1.5 + .13 * (key % 5)) + key * 2.1);
      return { x: target.x + (x - target.x) * (1 + sway), y: y + 5 * split * family.live * Math.sin((x - target.x) / r * 1.7 + t * 1.8 + key), depth: depth * (1 - sway) };
    };
    for (let j = top.length ? 1 : 0; j <= 40; j++) {
      const { x, y, depth } = wall(lerp(start, end, .5 - .5 * Math.cos(j * Math.PI / 40)));
      top.push({ x, y: y - depth });
      base.push({ x, y: y + depth });
    }
    for (const q of first ? contents : shared[family.index]) if (q.part === part) {
      // In a small round bubble they keep to the room between the tails.
      const small = first ? 0 : seal;
      const { x, y, depth } = wall(lerp(start, end, lerp(.07 + .86 * q.along, .3 + .4 * q.along, small)));
      bits.push({ x: x + 5 * Math.sin(1.9 * t + 2.3 * q.id), y: y + q.up * depth * lerp(.86, .45, small) + 5 * Math.cos(2.3 * t + 1.7 * q.id), id: q.id });
    }
    cuts.push(wall(start), wall(end));
    if (!split && part < 3) continue;
    const body = new Path2D();
    for (const point of [...top, ...base.slice().reverse()]) body.lineTo(point.x, point.y);
    c.save();
    c.clip(body);
    c.drawImage(enclosed(), target.x * seal - 660, target.y * seal - 240, 1320, 480);
    // Whatever is inside makes room for a word or a question.
    const still = family ? family.index === CHOSEN[0] && part === CHOSEN[1] ? family.asked : 0 : .8 * (g.quiet ?? 0);
    for (const { x, y } of bits) bit(c, x, y, 1 - still);
    c.restore();
    bilayer(c, top, 1, t, g, first);
    bilayer(c, base, -1, t, g, first);
    top.length = base.length = bits.length = 0;
  }
  // A few are at each break when it opens, and are gone before it closes.
  const leak = g.leak ?? 0;
  if (leak > 0 && leak < 1) for (let gap = 0; gap < 3; gap++) {
    const from = cuts[2 * gap + 1], to = cuts[2 * gap + 2];
    for (let i = 0; i < 5; i++) {
      const k = clamp(leak * 1.5 - .09 * i), out = 1 - (1 - k) ** 2, side = i % 2 ? 1 : -1, spin = 3 * gap + 1.9 * i;
      const x = lerp(from.x, to.x, .5) + side * 7 + out * (i - 2) * 19 + 9 * out * Math.sin(3.1 * t + spin);
      const y = lerp(from.y, to.y, .5) + side * out * (66 + 28 * i) + 9 * out * Math.cos(2.7 * t + 2 * spin);
      bit(c, x, y, clamp(k * 9) * clamp((1 - k) * 4), 9);
    }
  }
}

// Fine traces of the moving water, broken so the turn is visible.
function current(c: Pen, k: number) {
  if (k <= 0 || k >= 1) return;
  const rand = brushRandom(75);
  for (let i = 0; i < 32; i++) {
    const r = 290 + 290 * rand(), a = 6.28 * rand() + k * 1.95;
    const p = new Path2D();
    const end = a + .16 + .85 * rand(), strength = Math.sin(k * Math.PI);
    p.ellipse(0, 0, r, r * .5, .13, a, end);
    line(c, p, wash(C.membrane, .14 * strength), 5 + 6 * rand());
    line(c, p, wash(i % 3 ? C.membrane : C.water, .63 * strength), 1.3 + 2.4 * rand());
  }
}

function divide(c: Pen, t: number, m: Moments) {
  const feed = m("divide", "再喂它", "Feed them");
  const join = m("divide", "它们会挤进", "they slip");
  const skin = m("divide", "皮大了", "The skin grows");
  const water = m("divide", "里面的水", "than the inside can");
  const pull = m("divide", "就被拉成", "stretches into");
  const stir = m("divide", "轻轻一搅", "Stir it gently");
  const snap = m("divide", "断成几段", "breaks into pieces");
  const seal = m("divide", "每一段", "each piece");
  const again = m("divide", "一台机器", "Without a single machine");
  const many = m("divide", "好几个", "several");
  const doubt = m("divide", "没人知道", "Nobody knows");
  const simple = m("divide", "可这样", "But for bubbles");
  const reach = ease(t, pull, stir - pull);
  const spin = ease(t, stir, snap - stir);
  const cut = (t - snap) / Math.min(1.7, seal - snap);
  const told = ease(t, water, .45) * (1 - ease(t, pull - .42, .42));
  const settle = ease(t, seal, again - seal - .28);
  const recede = ease(t, again, many - again + .76);
  // Then in close among the new bubbles, to one of them.
  const close = ease(t, Math.min(doubt, simple) - .9, 2.6);
  const asked = ease(t, doubt - .1, .4) * (1 - ease(t, simple + 1.1));
  const spread = through(t, [many + .65, 0], [doubt + .65, .42], [m.end("divide"), .6]);
  const scale = (1 - .34 * reach - .16 * recede) * 2.7 ** close;
  c.drawImage(ground("water"), 0, 0, W, H);
  const [index, part] = CHOSEN, mother = place(index, true), child = home(index, part, spread, t), a = upright(index);
  const eye = { x: mother.x + child.x * Math.cos(a) - child.y * Math.sin(a), y: mother.y * .48 + child.x * Math.sin(a) + child.y * Math.cos(a) };
  camera(c, eye.x * close, eye.y * close, scale, () => {
    current(c, clamp((t - stir) / (seal - stir)));
    c.rotate(.18 * spin * (1 - settle));
    if (t < again) {
      vesicle(c, t, {
        feed: ease(t, feed, join - feed), join: clamp((t - join) / (skin - join + 1)),
        swell: through(t, [join, 0], [skin, .18], [skin + 1.6, 1]), stretch: reach,
        stir: spin, pinch: ease(cut, 0, .49), split: ease(cut, .48, .52), seal: settle,
        leak: (t - snap - .7) / Math.max(2.4, seal + 1.2 - snap - .7), quiet: told,
      });
      return;
    }
    const cycle = many - again + .52;
    current(c, clamp(((t - again) / cycle - .49) / .42));
    for (let i = 0; i < 4; i++) {
      const at = place(i, true);
      const k = (t - again - .075 * (i % 3)) / cycle;
      const turn = ease(k, 0, .33);
      c.save();
      c.translate(at.x, at.y * (1 - .52 * turn));
      c.rotate(turn * upright(i));
      const repeat = {
        feed: ease(k, 0, .18), join: clamp((k - .12) / .22), swell: ease(k, .14, .22),
        stretch: ease(k, .31, .3), stir: ease(k, .54, .14), pinch: ease(k, .67, .1),
        split: ease(k, .77, .08), seal: ease(k, .83, .17),
      };
      vesicle(c, t, repeat, { index: i, spread, live: close, asked });
      c.restore();
    }
  });
  tr("水量几乎没变", "Water volume|barely changes").split("|").forEach((words, i, all) =>
    say(c, words, 480, 264 + 38 * (i - (all.length - 1) / 2), { size: 34, weight: 700, halo: false, alpha: told }));
  say(c, tr("？", "?"), 480 + eye.x * (1 - close) * scale, 272 + eye.y * (1 - close) * scale, { size: 62, weight: 600, serif: true, alpha: asked });
}

export function paint(c: Pen, t: number, m: Moments) {
  const close = ease(t, m("divide") + .78, 1.14);
  if (close < 1) slide(c, t, m);
  faded(c, close, () => divide(c, t, m));
}
