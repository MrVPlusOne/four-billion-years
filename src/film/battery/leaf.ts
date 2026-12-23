// The worker and the child breathe in, and we go down with their breath to the oxygen
// at the foot of the stairs. Then we turn round and follow the air back to where it
// came from, a leaf on the windowsill, and see the same leaf in the tracer experiment.
import { tr } from "../../i18n";
import { line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, during, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import { carbonDioxide, electron, oxygen, proton, water } from "../membrane";
import { bead } from "../membrane-art";
import { child, halo, room } from "./brownfat-art";
import { blade, outdoors, pore, windowsill } from "./leaf-art";
import { WORKER, hall, motes, worker } from "./leak-art";
import { star } from "./oxygen-art";
import { DROP, EDGE, HIGH, LOW, RUN, cliff, rim, valley } from "./peanut-art";

// Long moves get a broad middle at nearly constant speed.
function glide(t: number, start: number, end: number) {
  const k = clamp((t - start) / (end - start));
  return k * k * (3 - 2 * k);
}

const red = C.selfish;
const vein = mix(C.ok, C.ink, .35);
const label = { size: 28, weight: 600 };
const turn = -.66;
const bladeLength = 380;
const centre = 457;
const base = { x: 506, y: 191 };

/** An oxygen that carries the gold star of the earlier breath, `mark` of its full size. */
function atom(c: Pen, x: number, y: number, r: number, mark: number) {
  bead(c, x, y, r, red);
  star(c, x, y, .66 * r * mark);
}

// ---------- back from the stairs to the leaf ----------

type Spot = [x: number, y: number];

/** The foot of the stairs, seen close, and the oxygen that waits there, in the frame. */
const FOOT = { x: 629, y: 354, zoom: 1.45 }, WAITS: Spot = [851, LOW - 33];
const onFrame = ([x, y]: Spot): Spot => [480 + (x - FOOT.x) * FOOT.zoom, 270 + (y - FOOT.y) * FOOT.zoom];
/** The open air as we first see it. */
const AIR = { x: 700, y: 190, zoom: 2.2 };

function plan(m: Moments) {
  const start = m("leaf"), down = m("leaf", "楼梯底下", "be oxygen") - .1, arrive = Math.max(down + 1.4, m("leaf", "有氧来接", "at the bottom") + .3);
  const look = m("leaf", "看看窗台", "Look at the plant"), next = m("leafoxygen");
  return {
    start, child: m("leaf", "还是婴儿", "or baby"), down, arrive, oxygen: m("leaf", "有氧来接", "oxygen at the bottom"),
    caught: Math.max(m("leaf", "接电子", "take the electrons") + .4, arrive + .5), back: m("leaf", "可空气里", "So who put") - .1,
    look, home: look + Math.min(1.25, .38 * (next - look)), next,
  };
}
type Plan = ReturnType<typeof plan>;

/** A smooth line through `points`, by the distance along it, and how long it is. */
function route(points: Spot[]) {
  const on: Spot[] = [], n = 24;
  for (let i = 0; i < points.length - 1; i++) {
    const [p, a, b, q] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]];
    for (let j = i ? 1 : 0; j <= n; j++) {
      const u = j / n;
      on.push([0, 1].map(k => .5 * (2 * a[k] + (b[k] - p[k]) * u + (2 * p[k] - 5 * a[k] + 4 * b[k] - q[k]) * u * u + (3 * a[k] - p[k] - 3 * b[k] + q[k]) * u ** 3)) as Spot);
    }
  }
  const far = [0];
  for (let i = 1; i < on.length; i++) far.push(far[i - 1] + Math.hypot(on[i][0] - on[i - 1][0], on[i][1] - on[i - 1][1]));
  const length = far[far.length - 1];
  return { length, at(d: number): Spot {
    const i = Math.max(1, far.findIndex(f => f >= Math.min(d, length - .001))), k = clamp((d - far[i - 1]) / (far[i] - far[i - 1]));
    return [lerp(on[i - 1][0], on[i][0], k), lerp(on[i - 1][1], on[i][1], k)];
  } };
}

/** How far below the two people the foot of the stairs lies. */
const DEPTH = 620;
/** Where the two pictures meet once both are in the frame. The worker stands to the left of it. */
const SEAM = 445, STANDS: Spot = [SEAM - 222, 168], NEAR = 2.2;
const END = onFrame(WAITS), LANDS: Spot = [END[0], END[1] + DEPTH];
/** Air on its way in: from the room to the nose, down the windpipe, and on down to the foot of the stairs. */
const BREATHS = [
  route([[-30, 292], [70, 276], [160, 238], [228, 192], [238, 250], [246, 400], [430, 620], [700, 690], [LANDS[0], 760], LANDS]),
  route([[560, 60], [606, 120], [646, 184], [674, 238], [708, 296], [764, 334], [820, 372], [836, 520], [LANDS[0], 690], [LANDS[0], 760], LANDS]),
];

/** The child as the last picture left it, and the worker to its left. The camera pans until both are seen. */
function people(c: Pen, t: number, { start }: Plan) {
  const pan = ease(t, start + .1, 1.3), x = lerp(572, 31, pan), zoom = .86, seam = W / 2 + (-10 - x) * zoom, calm = ease(t, start + .2, 1.2);
  camera(c, x, 244, zoom, () => {
    const heat = 1 - .5 * calm;
    room(c, t, 0, heat);
    halo(c, t, .7 * heat);
    child(c, t, { cold: 0, heat, hot: .6, fat: 1 - calm, glow: 1 - calm, shiver: 0 });
  });
  if (seam < -30) return seam;
  const edge = `L${seam + 26} -10L${seam - 26} 560`, left = new Path2D(`M-10 -10${edge}H-10Z`);
  c.save();
  c.clip(left);
  camera(c, WORKER.x + (W / 2 - STANDS[0] + SEAM - seam) / NEAR, WORKER.y + (H / 2 - STANDS[1]) / NEAR, NEAR, () => {
    hall(c, true);
    motes(c, t, .5);
    c.translate(WORKER.x, WORKER.y);
    c.scale(WORKER.scale, WORKER.scale);
    c.translate(-22, 420);
    c.rotate(.085);
    c.translate(0, -420);
    worker(c, t, { thin: 1, sweat: .7, fever: .7, shut: 0 });
  });
  c.restore();
  line(c, `M${seam + 26} -10${edge.slice(edge.lastIndexOf("L"))}`, C.paper, 12);
  return seam;
}

/** One more electron comes down to the oxygen at the bottom, which takes it. */
function stairs(c: Pen, t: number, { arrive, caught }: Plan) {
  camera(c, FOOT.x, FOOT.y, FOOT.zoom, () => {
    c.drawImage(cached("valley", valley), 0, 0, 960, 540);
    const lip = rim(1, 1), mass = new Path2D(lip);
    mass.lineTo(966, 545);
    mass.lineTo(-5, 545);
    c.save();
    c.clip(mass);
    c.drawImage(cached("cliff", cliff), 0, 0, 960, 540);
    line(c, lip, mix(C.paper, C.energy, .39), 14);
    c.restore();
    line(c, lip, C.ink, 2.35);
    // It rolls along each tread and drops off its end.
    const stops: Spot[] = [[EDGE + 40, HIGH + DROP - 21], [EDGE + RUN + 46, HIGH + 2 * DROP - 21], [EDGE + 2 * RUN + 60, LOW - 21], [WAITS[0] - 62, WAITS[1] - 38]];
    const from = arrive - .7, s = clamp(3 * (t - from) / (caught - from), 0, 3), i = Math.min(2, Math.floor(s)), k = s - i, [a, b] = [stops[i], stops[i + 1]];
    electron(c, lerp(a[0], b[0], k), lerp(a[1], b[1], i < 2 ? k * k : k) - 20 * Math.sin(Math.PI * k) + 1.2 * Math.sin(t * 2) * Number(s === 3), 21);
  });
}

/** Both breaths, one pair after another. The first of all is the one that takes the electron. The others wait behind it. */
function breaths(c: Pen, t: number, { start, child, down, arrive, back }: Plan, shift: number) {
  BREATHS.forEach(({ length, at }, who) => {
    const from = who ? Math.max(start + .8, child - .1) : start + .55, pace = length / (arrive - from);
    for (let k = 0; k < 7; k++) {
      const place = 2 * k + who, begins = from + k * .5, stop = length - (place && 66 + 78 * place), gone = (t - begins) * pace;
      if (gone <= 0) continue;
      // They slow down only at the very end.
      const slack = 60, d = gone < stop - slack ? gone : stop - slack * Math.exp(-(gone - stop + slack) / slack);
      const [x, y] = at(d), first = !place, r = first ? lerp(15, 34 * FOOT.zoom, ease(t, down + .35, arrive - down - .2)) : 15;
      faded(c, clamp(gone / 60) * (first ? 1 : 1 - ease(t, back + .5, .5)), () => oxygen(c, x + shift * clamp((H - y) / 200), y + (first ? 1.7 : 2.6) * Math.sin(t * 2 + 1.9 * place), r, { angle: (first ? 1 - ease(t, arrive - .6, .6) : 1) * .5 * Math.sin(1.7 * t + 2.3 * place) }));
    }
  });
}

/** The air's way to us, on the scale of the window: off the leaf, past the sun, over the roofs, and down. */
const WAY = route([[553, 122], [590, 84], [668, 72], [762, 98], [832, 150], [AIR.x + (END[0] - 480) / AIR.zoom, 250], [AIR.x + (END[0] - 480) / AIR.zoom, 400]]);
/** It keeps coming while we follow it upstream to where it starts. Once the window is in sight, only the start of the way matters. */
function upstream(c: Pen, t: number, { look, back, home }: Plan) {
  const gap = 50, first = (t - back) * 58, near = ease(t, look - .1, 1);
  faded(c, 1 - ease(t, home + .5, .8), () => {
    for (let i = 0; i * gap < WAY.length; i++) {
      // Each keeps its own distance and its own side of the way.
      const n = i - Math.floor(first / gap), d = i * gap + (first % gap + gap) % gap + 9 * Math.sin(n * 2.4);
      if (d < 0 || d > WAY.length) continue;
      const [x, y] = WAY.at(d), off = clamp(d / 60);
      faded(c, clamp(d / 24) * lerp(1, clamp((WAY.length - 170 - d) / 60), near), () => oxygen(c, x + off * 9 * Math.sin(n * 4.1) + 2.5 * Math.sin(t * 1.3 + n * 2), y + off * 9 * Math.cos(n * 5.3) + 2.5 * Math.sin(t * 1.7 + n), 7.4, { angle: n * 1.7 + .5 * Math.sin(1.4 * t + n * 2.4) }));
    }
  });
}

/** Where oxygen comes off the plant: the sunlit leaf first, then its neighbours. */
const BUDS: Spot[] = [[553, 122], [606, 88], [526, 156], [636, 92], [580, 104], [454, 62], [600, 150], [400, 120], [560, 176], [300, 130], [640, 210], [250, 205]];
const BEAT = .1;
/** Pairs that swell on the leaves, let go and rise into the morning. */
function bubbles(c: Pen, t: number, from: number) {
  for (let i = Math.max(0, Math.floor((t - from) / BEAT) - 27); i < (t - from) / BEAT; i++) {
    const age = t - from - i * BEAT, [x, y] = BUDS[(i * 5) % BUDS.length], up = Math.max(0, age - .3), luck = i * 2.4;
    if (age > 2.6) continue;
    faded(c, clamp((2.6 - age) / .7), () => oxygen(c, x + 9 * Math.sin(up * 2 + luck) * Math.min(1, up) + 9 * up, y - 6 - 34 * up, 6.6 * ease(age, 0, .4), { angle: luck + up }));
  }
}

function morning(c: Pen, t: number, m: Moments, clear: number) {
  const { look, home, next } = plan(m);
  const { back } = plan(m), climbs = ease(t, back, look - .3 - back);
  const at = (air: number, seen: number, close: number) => through(t, [look - .5, air], [look + 1.1, seen], [next + .12, close]);
  const zoom = Math.exp(at(Math.log(AIR.zoom), Math.log(1.12), Math.log(2)));
  const inside = ease(t, look - .5, 1.6), still = glide(t, look, next + .12);
  camera(c, at(AIR.x, 503, base.x + (480 - centre + 104) / 2) + 34 * (1 - climbs), at(AIR.y, 250, base.y - 32) + 88 * (1 - climbs), zoom, () => {
    faded(c, 1 - clear, () => outdoors(c));
    // We back in through the window: the room is nearer than the sky and sweeps past faster.
    c.save();
    c.translate(640 * (1 - lerp(2.2, 1, inside)), 260 * (1 - inside));
    c.scale(lerp(2.2, 1, inside), lerp(2.2, 1, inside));
    faded(c, 1 - clear, () => windowsill(c, t));
    blade(c, base.x, base.y, bladeLength / 2, turn + .012 * Math.sin(t * 1.3) * (1 - still));
    c.restore();
    faded(c, 1 - ease(t, next - .35, .6), () => bubbles(c, t, home - .25));
    upstream(c, t, plan(m));
  });
}

function whence(c: Pen, t: number, m: Moments, clear: number) {
  const p = plan(m), up = ease(t, p.back, 1.7), air = ease(t, p.back + .6, .9);
  if (air < 1) {
    // Down with the breath, and then up again.
    const fall = DEPTH * ease(t, p.down, p.arrive - p.down) - 560 * up;
    c.save();
    c.translate(0, -fall);
    if (fall > 0) {
      c.save();
      c.translate(0, DEPTH);
      stairs(c, t, p);
      c.restore();
    }
    let shift = 0;
    if (t < p.arrive) {
      c.save();
      c.beginPath();
      c.rect(0, 0, W, H);
      c.clip();
      shift = people(c, t, p) - SEAM;
      c.restore();
    }
    if (fall > 0) {
      // Between the two pictures there is only air.
      const mist = c.createLinearGradient(0, 360, 0, 760), whole = Number(t >= p.arrive);
      for (const [at, k] of [[0, whole], [.1, whole], [.42, 1], [.55, 1], [1, 0]]) mist.addColorStop(at, wash(C.paper, k * clamp(fall / 60)));
      c.fillStyle = mist;
      c.fillRect(0, 360, W, 400);
    }
    breaths(c, t, p, shift);
    c.restore();
    say(c, tr("氧气  O₂", "Oxygen  O₂"), END[0] - 6, 382 + 560 * up, { size: 32, weight: 700, color: mix(red, C.ink, .25), alpha: ease(t, Math.max(p.oxygen, p.arrive - .4), .4) * (1 - ease(t, p.back + .05, .35)) });
  }
  faded(c, air, () => morning(c, t, m, clear));
}

// The stem joins the midrib at (-104,334). A light rim carries the
// arrowheads over the boundary between dark pigment and bare paper.
function arrow(c: Pen, path: string) {
  line(c, path, wash(C.paper, .84), 6);
  line(c, path, C.ink, 3);
}

function leaf(c: Pen, t: number, m: Moments) {
  const clear = ease(t, m("leafoxygen") - .55, 1);
  faded(c, clear, () => {
    const stem = "M-261 566C-243 446-175 386-104 334";
    line(c, stem, vein, 15);
    line(c, stem, mix(C.ok, C.energy, .45), 11);
    line(c, stem, mix(C.energy, C.paper, .58), 4);
  });
  if (clear < 1) {
    c.save();
    c.translate(-centre, 0);
    whence(c, t, m, clear);
    c.restore();
  } else blade(c, -104, 334, bladeLength, turn);
}

function waterSupply(c: Pen, t: number, m: Moments, pair: number, mark: number, rise: number) {
  const drink = m("leafoxygen", "喝水", "takes in water");
  const waterO = m("leafoxygen", "水里有氧原子", "There's oxygen");
  const ask = m("leafoxygen", "它放出来的氧气", "Which of the two");
  const bob = 1.3 * Math.sin(t * 1.8);
  const up = ease(t, drink, 1.16);
  const x = lerp(-226, -149, up), y = lerp(487, 387, up) + bob;
  // The next two waters enter only once the first two are well inside.
  const refill = rise === 0 ? 1 : ease(rise, .31, .47);
  faded(c, ease(t, drink, .42), () => {
    for (const side of [-1, 1]) {
      const wx = x + 37 * pair * side;
      faded(c, refill * (side < 0 ? 1 : pair), () => {
        water(c, wx, y, 27 - 6 * pair);
        if (mark) atom(c, wx, y, 21 + 3 * mark, mark);
      });
    }
    faded(c, ease(t, drink + .72), () => {
      arrow(c, "M-116 347Q-90 316-50 288M-65 289L-50 288L-56 302");
      say(c, tr("水", "Water"), -139, 455, label);
    });
    faded(c, during(t, waterO, ask), () => ring(c, x, y, 34, 34, ease(t, waterO, .45), C.ink));
    faded(c, 1 - pair, () => ring(c, x, y + 3, 51, 46, ease(t, m("isotope"), .6), C.ink));
  });

  if (rise <= 0) return;
  const size = lerp(21 + 3 * mark, 28 + 4 * mark, rise);
  const mid = lerp(-149, -143, rise) + 115 * Math.sin(Math.PI * rise);
  const oy = lerp(387, 113, rise) + bob;
  for (const side of [-1, 1]) {
    const ox = mid + side * lerp(37, .82 * size, rise);
    faded(c, 1 - ease(rise, .24, .22), () => water(c, ox, oy, 21));
    atom(c, ox, oy, size, mark);
  }
}

function airSupply(c: Pen, t: number, m: Moments, air: number) {
  const breathe = m("leafoxygen", "也要吸", "and it takes in");
  const airO = m("leafoxygen", "二氧化碳里", "and there's oxygen");
  const ask = m("leafoxygen", "它放出来的氧气", "Which of the two");
  const cx = lerp(320, 83, glide(t, breathe, breathe + 1.24)), cy = 387 - 1.3 * Math.sin(t * 1.8);
  faded(c, ease(t, breathe, .5), () => {
    carbonDioxide(c, cx, cy, 25);
    if (air) for (const side of [-1, 1]) atom(c, cx + side * 39, cy, 25 + 3 * air, air);
    faded(c, ease(t, breathe + .72), () => {
      arrow(c, "M74 344Q66 320 39 296M54 297L39 296L41 311");
      say(c, tr("二氧化碳", "Carbon dioxide"), 83, 455, label);
    });
    faded(c, during(t, airO, ask), () => {
      for (const sign of [-1, 1]) ring(c, cx + sign * 37.5, cy, 32, 32, ease(t, airO, .48), C.ink);
    });
  });
}

function release(c: Pen) {
  arrow(c, "M-37 190Q-55 159-87 145M-72 142L-87 145L-80 159");
  say(c, tr("氧气", "Oxygen"), -143, 53, label);
}

function question(c: Pen, t: number, m: Moments) {
  const start = m("leafoxygen");
  const out = glide(t, start - 1.25, start + .3);
  const bob = Math.sin(t * 1.8);
  faded(c, ease(t, start - 1.22, .6), () => {
    oxygen(c, lerp(-14, -143, out), lerp(202, 113, out) + 2 * bob, lerp(9, 27, out), { angle: -.4 + .05 * bob });
    faded(c, ease(t, start + .2), () => release(c));
  });
}

function marker(c: Pen, t: number, m: Moments) {
  const heavier = ease(t, m("isotope", "比普通的氧重一点", "slightly heavier"));
  const mark = ease(t, m("isotope", "正好拿来做记号", "so they make a good marker"));
  const y = 225 + 2 * Math.sin(t);
  atom(c, 584, y, 49, 0);
  atom(c, 783, y, 49 + 8 * heavier, mark);
  faded(c, heavier, () => {
    say(c, tr("普通的氧", "Oxygen"), 584, 328, label);
    say(c, tr("较重的氧", "Heavier oxygen"), 783, 328, label);
  });
}

// Two water molecules supply one oxygen apiece, whichever input bears stars.
function trial(c: Pen, t: number, m: Moments, left: boolean) {
  const tag = left ? m("isotope", "给水里的氧", "Put them in the water")
    : m("isotope", "把记号换到", "Put them in the carbon dioxide");
  const gas = left ? m("isotope", "放出来的氧气，就带着", "and the oxygen gas")
    : m("isotope", "放出来的氧气，就没有", "and the oxygen comes out");
  const mark = ease(t, tag, .52);
  const w = left ? mark : 0, air = left ? 0 : mark;
  const pair = left ? ease(t, m("isotope", "怎么知道的", "How do we know"), 1.6) : 1;
  c.save();
  c.translate(left ? lerp(centre, 270, pair) : 713, 0);
  leaf(c, t, m);
  const begin = Math.max(tag + .34, gas - 1.1);
  airSupply(c, t, m, air);
  waterSupply(c, t, m, pair, w, glide(t, begin, gas + .3));
  if (pair < 1) faded(c, 1 - pair, () => question(c, t, m));
  faded(c, ease(t, gas + .05, .42), () => release(c));
  c.restore();
}

/** The round window in which the inside of the leaf's cells is seen far larger than the pore beside it: its middle, and how its contents are placed. */
const LENS = { x: 296, y: 250, r: 216, scale: .8 }, SEEN = { x: 325, y: 250 };
const lensed = (x: number, y: number) => [LENS.x + (x - SEEN.x) * LENS.scale, LENS.y + (y - SEEN.y) * LENS.scale] as const;

// A close view from inside the leaf, looking out through a stoma. The water is taken apart deep in a cell, not at the pore.
function split(c: Pen, t: number, m: Moments) {
  const apart = ease(t, m("isotope", "拆开", "water apart"), .95);
  const want = m("isotope", "要的其实", "what it wants");
  const blue = ease(t, want, .5);
  const lift = ease(t, want + .27, 1.05);
  const gas = m("isotope", "氧，是它", "The oxygen is just");
  const join = ease(t, gas - .9, .87);
  const settle = gas + clamp(m("light") - gas - 1.5, .74, 1.1);
  const fly = glide(t, gas, settle);
  const bob = Math.sin(t * 2);
  pore(c);
  const spot = new Path2D(), rim = new Path2D(), rays = `M644 250L${LENS.x + LENS.r * .8} ${LENS.y - LENS.r * .6}M644 268L${LENS.x + LENS.r * .8} ${LENS.y + LENS.r * .6}`;
  spot.arc(650, 259, 10, 0, 7);
  rim.arc(LENS.x, LENS.y, LENS.r, 0, 7);
  for (const d of [rays, spot]) for (const [ink, width] of [[C.paper, 5], [C.ink, 2]] as const) line(c, d, ink, width);
  c.fillStyle = mix(mix(C.ok, C.energy, .3), C.paper, .82);
  c.fill(rim);
  line(c, rim, C.paper, 9);
  line(c, rim, vein, 3.4);
  const put = (paint: () => void) => {
    c.save();
    c.translate(...lensed(0, 0));
    c.scale(LENS.scale, LENS.scale);
    paint();
    c.restore();
  };
  for (const side of [-1, 1]) put(() => {
    const x = 325 + side * 130, y = 234 + 2 * bob * side;
    for (const sign of [-1, 1]) {
      const hx = x + sign * 59;
      const hy = y + 45 + 89 * apart;
      if (apart < 1) bead(c, hx, hy, 38 - 5 * apart, mix(C.membrane, C.paper, .84));
      faded(c, apart, () => proton(c, hx, hy, 33));
    }
    const r = 62 - 32 * fly, out = (780 - LENS.x) / LENS.scale;
    const ox = 325 + out * fly + side * lerp(130, .82 * r, join);
    const oy = lerp(y, 222, join) + 32 * Math.sin(Math.PI * fly) + side * 10 * fly;
    bead(c, ox, oy, r, red);
    faded(c, blue, () => {
      for (const sign of [-1, 1]) {
        // They sit in the bonds between the oxygen and its hydrogens.
        const px = lerp(x + sign * 46, 325 + side * 86 + sign * 39, lift);
        const py = lerp(y + 36, 105 + 2 * bob, lift);
        electron(c, px, py, 17 + 11 * blue);
      }
    });
  });
  say(c, tr("水", "Water"), LENS.x, 140, { ...label, alpha: 1 - apart });
  say(c, tr("质子", "Protons"), LENS.x, 416, { ...label, alpha: apart });
  say(c, tr("电子", "Electrons"), LENS.x, 82, { ...label, alpha: lift });
  const named = ease(t, m("isotope", "叶子把水", "When a leaf") + .6, .4);
  faded(c, named, () => line(c, "M596 446L640 428", C.ink, 2.2));
  say(c, tr("叶子上的气孔", "A pore in the leaf"), 592, 452, { ...label, align: "right", alpha: named });
  // The water is taken apart in one of the green grains.
  faded(c, named, () => line(c, "M600 84L647 247", C.ink, 2.2));
  say(c, tr("叶绿体", "Chloroplast"), 590, 62, { ...label, alpha: named });
  say(c, tr("氧气", "Oxygen"), 780, 304, { ...label, alpha: ease(t, settle - .36, .4) });
}

export function paint(c: Pen, t: number, m: Moments) {
  const compare = m("isotope", "有一种氧", "Some oxygen atoms");
  const right = m("isotope", "把记号换到", "Put them in the carbon dioxide");
  const inside = m("isotope", "叶子把水", "When a leaf");
  const cut = ease(t, inside, .52);
  if (cut < 1) {
    c.drawImage(ground(), 0, 0, 960, 540);
    trial(c, t, m, true);
    faded(c, during(t, compare, right - .55), () => marker(c, t, m));
    faded(c, ease(t, right - .7, .7), () => trial(c, t, m, false));
  }
  faded(c, cut, () => split(c, t, m));
}
