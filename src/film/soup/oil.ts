// Why oil gathers. Two dishes ask the question. Then down among the water
// molecules, a real simulation of dancers with three hands gives the answer:
// oil costs the water next to it most of its moves, so the most ways to be are
// the ones with the oil in one lump.
import type { Pen } from "../../sims/illustration";
import { line } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, camera, clamp, ease, faded, ground, lerp, mix, say, simulation, through, wash } from "../kit";
import { tr } from "../../i18n";
import { BOX, LUMP, TOUCH, apart, dance, jostle, touching, type Dance, type Hold } from "./oil-model";
import { spread } from "./oil-spread";
import { DRAWING, FEW, HEAP, HEAP_WIDE, TICKET, away, barrel, body, fan, golden, settling, ticket, type Way } from "./oil-tickets";
import { hit } from "./swarm-art";

const RATE = 210, WATERS = 370, TURN = 2 * Math.PI / 3;
/** Where the oil lies when it is scattered. The first lands in view, the rest around it. */
const SCATTERED: [number, number][] = [[-1.7, .2], [-7.6, -2.8], [-6.3, 4], [.6, -4.8], [2.6, 4.6], [6.8, -3.7], [7.4, 3.2]];
const OILS = SCATTERED.length;
const HEART: [number, number] = [-.4, .1];
const HELD = [0, 0, true] as const, STILL = [0, 0, false] as const;
/** The free dancer this shot follows, and where it is kept. */
const FREE: [number, number] = [2.55, -.1];
/** And where the one beside the oil is kept. */
const BESIDE: [number, number] = [-.62, -.55];

interface Scene {
  d: Dance;
  /** Everybody's place and turn with the finest trembling taken out, for the eye. */
  x: Float64Array;
  y: Float64Array;
  a: Float64Array;
  /** Which waters touch oil, and how far their colour has got. */
  stuck: Uint8Array;
  dark: Float32Array;
  /** The free dancer, and the one beside the oil. */
  marks: [number, number];
}

const scene = (d: Dance): Scene => ({ d, x: d.x.slice(), y: d.y.slice(), a: d.a.slice(), stuck: new Uint8Array(d.n), dark: new Float32Array(d.n), marks: [-1, -1] });

const wrap = (d: number, l: number) => d - l * Math.round(d / l);
const nearest = (s: Scene, x: number, y: number, among: (j: number) => boolean) => {
  let best = -1, least = 1e9;
  for (let j = OILS; j < s.d.n; j++) {
    const q = Math.hypot(wrap(s.x[j] - x, BOX[0]), wrap(s.y[j] - y, BOX[1]));
    if (q < least && among(j)) [best, least] = [j, q];
  }
  return best;
};

function look(s: Scene) {
  const k = 1 - Math.exp(-1 / RATE / .07);
  for (let i = 0; i < s.d.n; i++) {
    s.x[i] = wrap(s.x[i] + k * wrap(s.d.x[i] - s.x[i], BOX[0]), BOX[0]);
    s.y[i] = wrap(s.y[i] + k * wrap(s.d.y[i] - s.y[i], BOX[1]), BOX[1]);
    s.a[i] += k * (s.d.a[i] - s.a[i]);
  }
}
function shade(s: Scene) {
  // Someone at the edge of touching does not flicker in and out.
  const far = new Set(touching(s.d, TOUCH * 1.26)), close = new Set(touching(s.d, TOUCH * 1.12));
  for (let j = OILS; j < s.d.n; j++) s.stuck[j] = close.has(j) || s.stuck[j] && far.has(j) ? 1 : 0;
}

/** The dance, from second `begin`. The oil lands at `land` and is held where it fell, until `gather` brings it together. */
const film = (begin: number, seed: number, land: number, mark: number, gather: number) => simulation<Scene>(begin, RATE, seed, random => {
  const d = dance(SCATTERED, WATERS, 0, random, 1500);
  const s = scene(d);
  s.marks[0] = nearest(s, ...FREE, () => true);
  return s;
}, (s, step, random) => {
  const now = begin + step / RATE, size = clamp((now - land) / .8);
  s.d.size.fill(size && lerp(.35, 1, size));
  const drawing = clamp((now - gather) / .4);
  // What if it were together? We put it there: draw the oils in, squeeze the water out from
  // between them, and play it twice as fast as the dance before.
  const { x, y } = s.d, squeeze = now > gather + .7 && now < gather + 1.7;
  const hand: Hold = i => {
    if (i === s.marks[0] && !drawing) return [2 * (FREE[0] - x[i]), 2 * (FREE[1] - y[i]), false];
    if (i === s.marks[1] && !drawing) return [6 * (BESIDE[0] - x[i]), 6 * (BESIDE[1] - y[i]), false];
    if (i >= OILS) {
      const dx = x[i] - HEART[0], dy = y[i] - HEART[1], r = Math.sqrt(dx * dx + dy * dy) + .01;
      return squeeze && r < 2.5 ? [6 * dx / r, 6 * dy / r, false] : STILL;
    }
    if (!drawing) return HELD;
    const hx = HEART[0] + LUMP[i][0] - x[i], hy = HEART[1] + LUMP[i][1] - y[i];
    const l = Math.sqrt(hx * hx + hy * hy), pull = 16 * drawing * Math.min(1, l / .3) / (l + .01);
    return [hx * pull, hy * pull, false];
  };
  for (let n = drawing ? 4 : 2; n > 0; n--) jostle(s.d, random, hand);
  look(s);
  if (step % 14 === 0) shade(s);
  if (s.marks[1] < 0 && now >= mark) s.marks[1] = nearest(s, ...BESIDE, j => !!s.stuck[j]);
  for (let j = OILS; j < s.d.n; j++) s.dark[j] += (s.stuck[j] - s.dark[j]) * .022;
});

/** The lump, once nothing holds it: it stays together by itself. */
const alone = (begin: number) => simulation<Scene>(begin, RATE, 673, random => {
  const s = scene(dance(LUMP, WATERS, 1, random, 1500));
  shade(s);
  for (let j = OILS; j < s.d.n; j++) s.dark[j] = s.stuck[j];
  return s;
}, (s, step, random) => {
  for (let i = 0; i < 2; i++) jostle(s.d, random);
  look(s);
  if (step % 14 === 0) shade(s);
  for (let j = OILS; j < s.d.n; j++) s.dark[j] += (s.stuck[j] - s.dark[j]) * .022;
});

// ---- What they look like ----

/** How well two waters hold hands, as the eye sees them. */
function grip(s: Scene, i: number, j: number, dx: number, dy: number) {
  const r = Math.sqrt(dx * dx + dy * dy);
  if (r > 1.35) return 0;
  const p = Math.atan2(dy, dx), miss = (a: number) => a - TURN * Math.round(a / TURN);
  const u = Math.cos(miss(s.a[i] - p)) - 1, v = Math.cos(miss(s.a[j] - p - Math.PI)) - 1;
  return clamp((Math.exp(-((r - 1) ** 2 + u * u + v * v) / .019) - .12) / .4);
}

/** Which of the three arms points at `a`, an angle from the first. */
const arm = (a: number) => ((Math.round(a / TURN) % 3) + 3) % 3;

/** Everybody within reach of the frame, seen from (cx, cy). */
function dancers(c: Pen, s: Scene, cx: number, cy: number, zoom: number, lit: (x: number, y: number) => number, land = 1) {
  const n = s.d.n, w = W / 2 / zoom + 1.2, h = H / 2 / zoom + 1.2;
  const X = new Float32Array(n), Y = new Float32Array(n), seen = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    X[i] = cx + wrap(s.x[i] - cx, BOX[0]);
    Y[i] = cy + wrap(s.y[i] - cy, BOX[1]);
    seen[i] = Math.abs(X[i] - cx) < w && Math.abs(Y[i] - cy) < h ? 1 : 0;
  }
  // Hands that have found each other: three strengths of one bright line, with the clasp in the middle.
  const links = [new Path2D(), new Path2D(), new Path2D()], clasps = new Path2D(), busy = new Uint8Array(3 * n);
  for (let k = 0; k < s.d.pairs; k++) {
    const i = s.d.near[2 * k], j = s.d.near[2 * k + 1];
    if (i < OILS || !seen[i] || !seen[j]) continue;
    const dx = X[j] - X[i], dy = Y[j] - Y[i];
    if (dx * dx + dy * dy > 1.9) continue;
    const g = grip(s, i, j, dx, dy);
    if (g <= .05) continue;
    const l = links[g > .7 ? 2 : g > .35 ? 1 : 0], p = Math.atan2(dy, dx);
    l.moveTo(X[i], Y[i]);
    l.lineTo(X[j], Y[j]);
    if (g < .2) continue;
    busy[3 * i + arm(p - s.a[i])] = busy[3 * j + arm(p + Math.PI - s.a[j])] = 1;
    clasps.moveTo(X[i] + dx / 2 + .055, Y[i] + dy / 2);
    clasps.arc(X[i] + dx / 2, Y[i] + dy / 2, .055, 0, 7);
  }
  const arms = new Path2D(), hands = new Path2D();
  for (let i = OILS; i < n; i++) if (seen[i]) for (let k = 0; k < 3; k++) {
    if (busy[3 * i + k]) continue;
    const p = Math.cos(s.a[i] + k * TURN), q = Math.sin(s.a[i] + k * TURN);
    arms.moveTo(X[i], Y[i]);
    arms.lineTo(X[i] + .5 * p, Y[i] + .5 * q);
    hands.moveTo(X[i] + .565 * p, Y[i] + .565 * q);
    hands.arc(X[i] + .5 * p, Y[i] + .5 * q, .065, 0, 7);
  }
  line(c, arms, mix(C.membrane, C.paper, .3), .062);
  c.fillStyle = mix(C.membrane, C.paper, .3);
  c.fill(hands);
  links.forEach((l, k) => line(c, l, wash(C.paper, .3 + .3 * k), .2));
  links.forEach((l, k) => line(c, l, wash(mix(C.membrane, C.ink, .1), .45 + .27 * k), .07 + .025 * k));
  c.fillStyle = mix(C.membrane, C.paper, .82);
  c.fill(clasps);
  for (let i = OILS; i < n; i++) if (seen[i]) {
    c.drawImage(body(i % 3, false), X[i] - .37, Y[i] - .37, .74, .74);
    const dark = s.dark[i] > .02 ? s.dark[i] * lit(X[i], Y[i]) : 0;
    if (dark > .02) faded(c, dark, () => c.drawImage(body(i % 3, true), X[i] - .37, Y[i] - .37, .74, .74));
  }
  if (land > 0) for (let i = 0; i < OILS; i++) {
    if (Math.abs(X[i] - cx) > w + 1 || Math.abs(Y[i] - cy) > h + 1) continue;
    // It comes down out of the picture's near side, and settles in.
    const high = i ? 0 : (1 - land) ** 2, r = .96 * (1 + high);
    faded(c, land * 3, () => c.drawImage(golden(), X[i] - r, Y[i] - r - high * 1.5, 2 * r, 2 * r));
  }
}

/** What the waters beside the oil have left: a few poses, none with a hand on the oil. */
function heldBack(c: Pen, s: Scene, k: number) {
  for (let j = OILS; j < s.d.n; j++) {
    const alpha = k * s.dark[j];
    if (alpha < .02) continue;
    let near: [number, number] = [9, 9];
    for (let i = 0; i < OILS; i++) {
      const to = apart(s.d, j, i);
      if (Math.hypot(...to) < Math.hypot(...near)) near = to;
    }
    faded(c, alpha, () => {
      fan(c, s.x[j], s.y[j], away(Math.atan2(near[1], near[0])), FEW, k, true);
      c.drawImage(body(j % 3, true), s.x[j] - .37, s.y[j] - .37, .74, .74);
    });
  }
}

// ---- Together: two cards, then tickets for every other way everything could be lying ----

const PX = 1000, UNIT = 40;
/** Seconds from the word until the lump has closed and can be set beside the scattered oil. */
const CLOSED = 1.9;

/** The card at column i, painted by `inside` in the units of the dance. */
function card(c: Pen, i: number, inside: () => void) {
  c.save();
  c.translate(i * PX, 0);
  const edge = new Path2D();
  edge.roundRect(-480, -270, 960, 540, 10);
  c.save();
  c.clip(edge);
  c.drawImage(ground("water"), -480, -270, W, H);
  c.scale(UNIT, UNIT);
  inside();
  c.restore();
  line(c, edge, C.ink, 4);
  c.restore();
}

let main: ReturnType<typeof film> | undefined, apartStill: ReturnType<typeof film> | undefined, last: ReturnType<typeof alone> | undefined;

export function paint(c: Pen, t: number, m: Moments) {
  const start = m("hands");
  const down = 2.1;
  if (t < start + down) spread(c, t, m, 11 ** ease(t, start - .1, down + .1));
  if (t < start) return;
  const land = m("hands", "可是油", "But oil");
  const fewer = m("hands", "能摆的姿势", "so there are fewer ways");
  const clump = m("together", "油要是聚成", "If the oil clumps");
  const both = m("together", "油要是聚成", "If the oil clumps") + CLOSED;
  main ??= film(start - .5, 17, land, fewer - .3, clump);
  if (t < both) among(c, t, m, down);
  else {
    apartStill ??= film(start - .5, 17, land, fewer - .3, Infinity);
    ways(c, t, m);
  }
}

/** Down among the dancers, up to seven oils drawn into one lump. */
function among(c: Pen, t: number, m: Moments, down: number) {
  const start = m("hands");
  const swap = m("hands", "不停地", "constantly");
  const land = m("hands", "可是油", "But oil");
  const beside = m("hands", "贴着油的", "The water right next");
  const fewer = m("hands", "能摆的姿势", "so there are fewer ways");
  const wide = m("together");
  const many = m("together", "就有很多", "a lot of water");
  const s = main!(t).s;
  const zoom = through(t, [start - .1, 9], [start + down, 100], [wide + .4, 100], [wide + 1.9, UNIT]);
  const cx = through(t, [wide + .4, .5], [wide + 1.9, 0]), cy = 0;
  // The two stay side by side until the next line has begun.
  const back = ease(t, wide + .3, .5), veil = ease(t, fewer - .4, .5) * (1 - back);
  const near = ease(t, beside, .7), open = clamp((t - swap) / 2.2);
  faded(c, ease(t, start + down * .42, down * .4), () => {
    c.drawImage(ground("water"), 0, 0, W, H);
    camera(c, cx, cy, zoom, () => {
      dancers(c, s, cx, cy, zoom, (x, y) => {
        const far = Math.hypot(x - SCATTERED[0][0], y - SCATTERED[0][1]);
        return far < 2.4 ? near : ease(t, many - .5 + far * .07, .5);
      }, clamp((t - land) / .8));
      if (veil > 0) {
        c.fillStyle = wash("#eef5f6", .72 * veil);
        c.fillRect(-14, -9, 28, 18);
      }
      const [free, stuck] = s.marks;
      if (open > 0 && back < 1) faded(c, (1 - back) * lerp(.75, 1, veil), () => {
        fan(c, s.x[free], s.y[free], .1, 12, open, false);
        c.drawImage(body(0, false), s.x[free] - .37, s.y[free] - .37, .74, .74);
      });
      if (veil > 0 && stuck >= 0) {
        const [dx, dy] = apart(s.d, stuck, 0), to = Math.atan2(dy, dx);
        faded(c, veil, () => {
          c.drawImage(golden(), s.x[0] - .96, s.y[0] - .96, 1.92, 1.92);
          // Turned so that no hand is wasted on the oil.
          fan(c, s.x[stuck], s.y[stuck], away(to), FEW, clamp((t - fewer + .1) / .6), true);
          c.drawImage(body(1, true), s.x[stuck] - .37, s.y[stuck] - .37, .74, .74);
        });
      }
    });
    // The ring of poses says what it is as soon as it opens.
    if (open > 0 && back < 1) {
      const spot = (j: number): [number, number] => [W / 2 + (s.x[j] - cx) * zoom, H / 2 + (s.y[j] - cy) * zoom];
      const [fx, fy] = spot(s.marks[0]), [sx, sy] = spot(Math.max(0, s.marks[1]));
      named(c, tr("能摆的姿势：多", "Many ways to dance"), fx, fy + 106, ease(t, swap + .2, .4) * (1 - back));
      named(c, tr("能摆的姿势：少", "Few ways to dance"), sx, sy - 106, ease(t, fewer - .1, .4) * (1 - back));
    }
    tally(c, tallyX, 268, touched(t, m), ease(t, many + .3, .5), 1);
  });
}

/** What a ring of poses is, on a slip of paper that keeps it clear of the dancers. */
function named(c: Pen, text: string, x: number, y: number, alpha: number) {
  faded(c, alpha, () => {
    const look = { size: 28, weight: 700, halo: false }, wide = say(c, text, 0, 0, { ...look, alpha: 0 }) + 28, slip = new Path2D();
    slip.roundRect(x - wide / 2, y - 23, wide, 44, 9);
    c.fillStyle = C.paper;
    c.fill(slip);
    line(c, slip, C.ink, 1.6);
    say(c, text, x, y, look);
  });
}

/** How many waters touch the oil in this dance, on average: held apart, and in one lump. From moment to moment it is a few more or fewer. */
const TOUCHING = { apart: 35, lump: 10 };
const touched = (t: number, m: Moments) => {
  const clump = m("together", "油要是聚成", "If the oil clumps");
  return lerp(TOUCHING.apart, TOUCHING.lump, ease(t, clump + .1, .8));
};
/** Clear of every oil's path to the lump. */
const tallyX = 806;
/** How many waters are held back by oil, or what else `name` says, on a slip of paper. */
function tally(c: Pen, x: number, y: number, count: number, alpha: number, slip: number, name = tr("姿势受限的水分子", "Water held back"), color = mix(C.membrane, C.ink, .12)) {
  faded(c, alpha, () => {
    const paper = new Path2D(), wide = Number(tr("196", "212"));
    paper.roundRect(x - wide / 2, y - 56, wide, 112, 10);
    faded(c, slip, () => {
      c.fillStyle = wash(C.paper, .93);
      c.fill(paper);
      line(c, paper, C.ink, 1.6);
    });
    say(c, name, x, y - 30, { size: 21, weight: 600, halo: false });
    say(c, String(Math.round(count)), x, y + 17, { size: 56, weight: 700, color, halo: false });
  });
}

/** The `n` waters nearest to the lump among those that have come loose. */
const freed = (s: Scene, n: number) => Array.from({ length: s.d.n - OILS }, (_, k) => k + OILS)
  .filter(j => !s.stuck[j] && Math.hypot(s.x[j] - HEART[0], s.y[j] - HEART[1]) > 3.6)
  .sort((i, j) => Math.hypot(s.x[i] - HEART[0], s.y[i] - HEART[1]) - Math.hypot(s.x[j] - HEART[0], s.y[j] - HEART[1])).slice(0, n);

/** Where six ways lie side by side, and which. The two that were cards come first. */
const LAID: [way: Way, column: number, row: number][] = [[-1, -1, 1], [0, 1, 0], [1, -1, 0], [2, 0, 0], [3, 0, 1], [4, 1, 1]];
const LAID_WIDE = 260;
/** The places in the heap that these six drop into. The scattered one goes under. */
const DROPS = [3, 9, 11, 6, 15, 20];
/** The tickets that are drawn, and the place of each in the row over the barrel. */
const DRAWN: Way[] = [5, 6, 7, 0], ROW = { y: 106, gap: 219, w: 204 };

/** The two arrangements side by side, then more of them as tickets, a barrel of tickets, and what is drawn from it. */
function ways(c: Pen, t: number, m: Moments) {
  const both = m("together", "油要是聚成", "If the oil clumps") + CLOSED;
  const more = m("together", "更多的水分子", "less water touches it");
  const count = m("together", "所有的站法", "Now count every");
  const far = m("together", "油聚成一团的", "Far, far more");
  const full = m("together", "一大桶签", "It's like a huge barrel");
  const bump = m("together", "每乱撞一下", "Each bit of bumping");
  const see = m("together", "所以，你看到", "So what you almost");
  const term = m("together", "这叫疏水", "It's called");
  c.drawImage(ground(), 0, 0, W, H);
  // The two cards stay until what is being counted has been read.
  const lay = count + 1;
  if (t < lay + .3) pair(c, t, m, both, more, lay);
  say(c, tr("数的是：油和水，一共有多少种站法", "Counting every arrangement of oil and water"), W / 2, 50, { size: 30, weight: 700, alpha: ease(t, count - .1, .4) * (1 - ease(t, full - .1, .4)) });

  // One way after another is laid out. Then they all go into the barrel.
  const down = full + .35, near = ease(t, bump - .7, 1.1);
  const zoom = lerp(.78, 1, near), over = lerp(438, 246, near) - 620 * (1 - ease(t, full - .35, .95));
  const seen = (x: number, y: number): [number, number] => [W / 2 + (x - W / 2) * zoom, H / 2 + (y - over) * zoom];
  const pace = Math.max(.4, (Math.min(see + .6, term - 2.6) - bump - .3) / (DRAWN.length - 1)), draw = (i: number) => bump + .3 + i * pace;
  const open = Math.min(draw(DRAWN.length - 1) + 1.7, term - 1.1);
  const jolt = Math.max(...DRAWN.map((_, i) => settling(t - draw(i) + .12)));
  const drop = (i: number) => clamp((t - down - .09 * i) / .7);
  if (t > full - .4 && t < open + .6) camera(c, W / 2, over, zoom, () => barrel(c, t, jolt, i => DROPS.includes(i) ? +(drop(DROPS.indexOf(i)) >= 1) : 1));
  const stand = ease(t, far, .5);
  LAID.forEach(([way, column, row], i) => {
    const place: [number, number] = [W / 2 + 277 * column, 182 + 194 * row], g = drop(i), rare = way < 0;
    if (g >= 1) return;
    let [x, y] = place, w = LAID_WIDE, turn = 0, alpha = 1;
    if (i < 2) {
      // The first two tickets are laid on the two cards, cover them, and then make room for the others.
      const k = ease(t, lay + .3, .7);
      x = lerp(W / 2 + (i ? 1 : -1) * 235, x, k);
      y = lerp(270, y, k);
      w = lerp(453, w, k) * (1 + .12 * (1 - ease(t, lay, .3)));
      alpha = ease(t, lay, .12);
    } else {
      const k = ease(t, lay + .7 + (i - 2) * Math.max(.2, (far + .5 - lay - .7) / 4), .55);
      if (!k) return;
      // From an edge that leads over none of those already there.
      x = lerp(column < 0 ? -170 : x + 60, x, k);
      y = lerp(column < 0 ? y + 40 : 640, y, k);
      turn = .3 * (1 - k);
    }
    if (rare) alpha *= 1 - .3 * stand * (1 - ease(t, full, .3));
    else w *= 1 + .03 * stand;
    if (g > 0) {
      const p = HEAP[DROPS[i]], [u, v] = seen(p.x, p.y), k = ease(g, 0, 1);
      x = lerp(x, u, k);
      y = lerp(y, v, k) - 70 * Math.sin(Math.PI * k);
      w = lerp(w, HEAP_WIDE * zoom, k);
      turn = p.turn * k;
    }
    faded(c, alpha, () => ticket(c, way, x, y, w, turn, 1 - ease(g, .5, .5)));
  });

  // Each knock against the barrel throws up one more ticket.
  DRAWN.forEach((way, i) => {
    const at = draw(i), side = i % 2 ? 1 : -1, since = t - at + .12;
    if (Math.abs(since) < .8) {
      const [x, y] = seen(W / 2 + side * 374, 452), far = Math.abs(since) * 330;
      c.drawImage(body(i % 3, false), x + side * (27 + far) - 30, y - (since < 0 ? .35 : .8) * far - 30, 60, 60);
      if (since > 0 && since < .35) hit(c, x, y, side > 0 ? 0 : Math.PI, 34, since / .35);
    }
    const k = ease(t, at, .65);
    if (k <= 0) return;
    const [u, v] = seen(W / 2 + (i - 1.5) * 96, 214), x = W / 2 + (i - 1.5) * ROW.gap;
    ticket(c, way, lerp(u, x, k), lerp(v, ROW.y, k), lerp(HEAP_WIDE, ROW.w, k), .5 * (1 - k) * -side, ease(k, .3, .4));
  });

  // The last one drawn opens into the water itself, on clean paper.
  const k = ease(t, open, 1.4);
  faded(c, ease(t, open + .1, .4), () => c.drawImage(ground(), 0, 0, W, H));
  if (t > open - .2) {
    last ??= alone(open - .5);
    const s = ROW.w / TICKET.w, u = DRAWING.unit * s * (52 / DRAWING.unit / s) ** k, wide = lerp(DRAWING.w * s, W + 30, k), high = lerp(DRAWING.h * s, H + 30, k);
    const x = lerp(W / 2 + 1.5 * ROW.gap, W / 2, k), y = lerp(ROW.y + DRAWING.y * s, H / 2, k), view = new Path2D();
    view.roundRect(x - wide / 2, y - high / 2, wide, high, 5);
    faded(c, ease(t, open - .2, .25), () => {
      c.save();
      c.clip(view);
      c.drawImage(ground("water"), 0, 0, W, H);
      camera(c, (W / 2 - x) / u, (H / 2 - y - 18 * k) / u, u, () => dancers(c, last!(t).s, 0, 0, Math.min(u, UNIT), () => 1));
      c.restore();
      line(c, view, C.ink, 2.4);
    });
  }
  say(c, tr("疏水效应", "The hydrophobic effect"), 480, 62, { size: 46, weight: 700, alpha: ease(t, term, .5) });
}

/** The scattered oil and the lump, side by side. */
function pair(c: Pen, t: number, m: Moments, both: number, more: number, gone: number) {
  const s = main!(t).s, w = apartStill!(t).s, k = ease(t, both, 1.2), z = .47 ** k, few = ease(t, both + .6, .8);
  const live = (scene: Scene) => {
    c.drawImage(ground("water"), -12, -6.75, 24, 13.5);
    dancers(c, scene, 0, 0, UNIT, () => 1);
    heldBack(c, scene, few);
  };
  const loose = ease(t, Math.max(more - .1, both + .9), 1.1);
  camera(c, -.5 * PX * k, 0, z, () => {
    card(c, -1, () => live(w));
    card(c, 0, () => {
      live(s);
      // The waters that no longer touch oil have all their moves back.
      if (loose > 0) for (const j of freed(s, TOUCHING.apart - TOUCHING.lump)) {
        fan(c, s.x[j], s.y[j], .1, 12, loose, false);
        c.drawImage(body(0, false), s.x[j] - .37, s.y[j] - .37, .74, .74);
      }
    });
  });
  const told = ease(t, both + .8, .4) * (1 - ease(t, gone - .4, .35));
  tally(c, tallyX, 268, touched(t, m), 1 - ease(t, both - .25, .25), 1);
  tally(c, 480 - 500 * .47, 446, TOUCHING.apart, told, 0);
  // The same waters: those that oil no longer holds back are free.
  tally(c, 480 + 500 * .47 - 108, 446, TOUCHING.lump, told, 0);
  tally(c, 480 + 500 * .47 + 108, 446, TOUCHING.apart - TOUCHING.lump, told * loose, 0, tr("又能随便跳的", "Free to dance again"), mix(C.ok, C.ink, .2));
  say(c, tr("油散开", "Oil scattered"), 480 - 500 * .47, 116, { size: 32, weight: 700, alpha: told });
  say(c, tr("油聚成一团", "Oil in a clump"), 480 + 500 * .47, 116, { size: 32, weight: 700, alpha: told });
}
