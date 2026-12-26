// In the stack each layer is a whole chain. Keep every link the same length,
// even as two curls open out and the folds settle into register.
import { tr } from "../../i18n";
import { brushRandom, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, clamp, drawn, during, ease, faded, ground, lerp, mix, say, through } from "../kit";
import { chain, dna, slip } from "../molecules";
import { fibres } from "../molecules-art";
import { brain, eaten, extinct, full, light, pasture, shade, sheep as scratching, view } from "./plates";

type Point = [number, number];

// A short model chain, with the oil beads tucked into the two curls.
const seq = "ANQTSLIVTNSQA";
const curl = [-194, -120, -61, -2, 45, 65, 65, 45, -2, -61, -120, -194];
const gap = 1.38;

function pose(coil: number, pleat: number) {
  const pts: Point[] = [[0, 0]];
  for (const [i, angle] of curl.entries()) {
    const a = (coil * angle + pleat * (i % 4 < 2 ? 32 : -32)) * Math.PI / 180;
    pts.push([pts[i][0] + Math.cos(a), pts[i][1] + Math.sin(a)]);
  }
  const centre = (axis: number) => {
    const values = pts.map(p => p[axis]);
    return (Math.min(...values) + Math.max(...values)) / 2;
  };
  const cx = centre(0), cy = centre(1);
  return pts.map(([x, y]): Point => [x - cx, y - cy]);
}
const normal = pose(1, 0), flat = pose(0, 1);

function strand(c: Pen, x: number, y: number, size: number, points: Point[], bent: number, angle = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size, size);
  const ribbon = new Path2D();
  for (const pt of points) ribbon.lineTo(...pt);
  const hue = mix(C.ok, C.machine, bent);
  line(c, ribbon, mix(hue, C.ink, .61), 1.18);
  line(c, ribbon, mix(hue, C.paper, .34), 1.08);
  line(c, ribbon, mix(hue, C.paper, .14), .85);
  fibres(c, ribbon, 1.08);
  chain(c, points, .442, { seq });
  c.restore();
}

function plan(m: Moments) {
  const q = (zh: string, en: string) => m("twoshapes", zh, en);
  const a = (zh: string, en: string) => m("prion", zh, en);
  return {
    start: m("twoshapes"), brain: q("你的脑子里", "In your brain"),
    healthy: q("折得好好的", "folded the way"), same: q("同样一条链子", "the very same chain"),
    compare: q("一颗珠子都不改", "without a single bead"), other: q("还能折成", "can also fold"),
    enter: q("现在", "Now a little stack"), question: q("旁边那些好好的", "What do the healthy ones"),
    answer: m("prion"), ends: a("两头，就像模子", "The ends"), near: a("好的靠上来", "A healthy chain"),
    touch: a("被它带着", "gets pulled"), copy: a("折成了一样", "the same shape"),
    join: a("叠了上去", "and joins"), next: a("自己又成了", "Now it's the mold"),
    longer: a("越叠越长", "The stack gets longer"), snap: a("一断", "it snaps"),
    four: a("四头", "four"), faster: a("长得更快了", "and it grows faster"),
    dying: a("神经细胞", "one by one"), unchanged: a("没改过", "not one letter"), shape: a("是一个形状", "It's a shape"), cow: a("疯牛病", "mad cow disease"),
  };
}
type Plan = ReturnType<typeof plan>;

// The neighbours at the edges are in a different plane of focus.
const neighbours = [
  [65, 65, 39, -.82], [206, 285, 34, .8], [60, 479, 44, -1.1],
  [791, 54, 33, -.65], [866, 255, 44, 1.42], [774, 505, 38, .76],
  [365, 8, 26, .03], [732, 389, 23, -2.06], [304, 482, 30, -.58],
];

function water(c: Pen, t: number, p: Plan) {
  c.drawImage(ground("water"), 0, 0, 960, 540);
  const age = t - p.start, compare = during(t, p.same - .6, p.question, 1.3);
  const focus = 1 - ease(t, p.answer, .86);
  const zoom = through(t, [p.start, 1.52], [p.brain, 1.36], [p.healthy, 1], [p.same + 1, 1.65], [p.question, 1.07]);
  neighbours.forEach(([x, y, r, a], i) => {
    const u = age * .77 + i * 6.81;
    const far = i >= 6;
    const alpha = (far ? .19 : .56) * (1 - compare * .81) * focus;
    faded(c, alpha, () => strand(c, 480 + (x - 480) * zoom + Math.sin(u) * 11,
      270 + (y - 270) * zoom + Math.cos(u * .82) * 12, r * zoom, normal, 0, a + .12 * Math.cos(u)));
  });
  faded(c, during(t, p.enter, p.answer + .86, .84) * .89, () =>
    strand(c, 556 - 16 * Math.sin(age * .8), 442 + 8 * Math.cos(age), 29, normal, 0, -.93 + .09 * Math.sin(age)));
}

// The two copies uncurl side by side. Only the lower one takes the other fold.
function compare(c: Pen, t: number, p: Plan) {
  const split = ease(t, p.healthy + .25, p.same - p.healthy), open = ease(t, p.same, p.compare - p.same);
  const refold = ease(t, p.other, Math.min(1.5, p.enter - p.other));
  const settle = ease(t, p.enter, Math.min(1.85, p.question - p.enter));
  const s = through(t, [p.start, 88], [p.brain, 76], [p.healthy, 50], [p.compare - .55, 50], [p.compare, 62], [p.other, 62], [p.enter, 51]);
  const wave = Math.sin(t * 1.3) * (1 - open + refold);
  const align = 1 - ease(1 - open + refold, 0, .34);
  strand(c, 480 + 10 * wave * (1 - split) - 54 * settle, lerp(265 - split * 128 + align * 66, 83, settle) + wave * 4,
    lerp(s, 33, settle), pose(1 - open + refold, 0), 0, -.32 * (1 - split + settle) + .04 * wave);
  faded(c, ease(t, p.same - .24, .72), () => {
    const size = lerp(s, 33, settle);
    const y = lerp(389 - align * 66, 268 - gap * 33, settle);
    strand(c, 480, y, size, pose(1 - open, refold), refold);
    for (let i = 1; i <= 2; i++) {
      const k = ease(t, p.enter + i * .13, 1.35);
      faded(c, k, () => strand(c, 480, y + i * gap * size + 138 * (1 - k), size, flat, 1));
    }
  });
}

// Slide in as far as the first contact with the exposed face permits.
// After the last turn, every bead is exactly one layer from its counterpart.
function contact(points: Point[], side: number) {
  let distance = gap;
  for (const [x, y] of points) for (const [u, v] of flat) {
    const dx = x - u;
    if (Math.abs(dx) < 1.2) distance = Math.max(distance, side * (v - y) + Math.sqrt(1.44 - dx * dx));
  }
  return distance;
}

function joining(c: Pen, x: number, y: number, r: number, side: number, k: number, standOff = 0) {
  const pts = pose(1 - k, k);
  const d = contact(pts, side) + standOff;
  strand(c, x, y + side * r * d, r, pts, k);
}

function pointer(c: Pen, x: number, y: number, r: number, side: number, k: number) {
  const a = x + (side < 0 ? 1.7 : 3.4) * r, b = y + side * 1.3 * r;
  const path = new Path2D();
  path.moveTo(a + 32, b + 35 * side);
  path.quadraticCurveTo(a + 11, b + 32 * side, a, b);
  drawn(c, path, 53, Math.min(1, 1.46 * k), C.selfish, 4.2);
  faded(c, ease(k, .55, .45), () =>
    line(c, `M${a + 15} ${b + 8 * side}L${a} ${b}L${a - 7} ${b + 15 * side}`, C.selfish, 4.2));
}

function spreading(c: Pen, t: number, p: Plan) {
  const close = ease(t, p.answer, 2), wide = ease(t, p.next, Math.min(1.9, p.longer - p.next));
  const hold = through(t, [p.touch, 0], [p.copy, .22], [p.join, 1]);
  const r = lerp(lerp(33, 39, close), 24, wide), step = gap * r;
  const centre = lerp(268 + 25 * close, 254 + step / 2, wide);
  const top = centre - step, bottom = centre + step;
  const branches = [p.faster, p.faster + 1.3];
  const offset = 151;
  const pair = clamp((t - p.longer + .62) / (p.snap - p.longer + .32));
  const pairFold = ease(pair, .43, .57);

  // Break between the third and fourth layers. Pull the pieces clear
  // before they drift apart, then let them come back to the same level.
  const snap = p.snap, apart = ease(t, snap + .16, 1);
  const shift = through(t, [snap, 0], [snap + .3, -1.4], [snap + .89, -1.4], [snap + 1.52, 1.5]);
  const layer = (row: number): Point => {
    const half = row < 0 ? -1 : 1;
    return [480 + offset * apart * half, centre + step * (row - half * shift)];
  };
  function fixed(row: number) {
    strand(c, ...layer(row), r, flat, 1);
  }
  for (let i = -1; i <= 1; i++) fixed(i);

  if (hold < 1) {
    const come = ease(t, p.near, p.touch - p.near);
    const pts = pose(1 - hold, hold);
    const y = lerp(83 + 4 * Math.sin(t * 1.3), top - r * contact(pts, -1), come);
    strand(c, lerp(426, 480, come), y, r, pts, hold, (-.32 + .04 * Math.sin(t * 1.3)) * (1 - come));
  } else fixed(-2);

  for (const side of [-1, 1]) {
    const row = side < 0 ? -3 : 2;
    if (pair < 1) {
      const u = ease(pair, 0, .43);
      faded(c, ease(pair, 0, .21), () => joining(c, 480, side < 0 ? top - step : bottom, r, side, pairFold, 2 * (1 - u)));
    } else fixed(row);

    // The original faces follow the pieces. Two new ones are exposed.
    const old = side < 0 ? top - hold * step : bottom;
    const [x, y] = layer(row);
    const hide = side < 0 ? during(t, p.near, p.next + .3) : 0;
    const show = (1 - ease(t, p.faster, .35)) * (1 - during(t, p.longer - .75, p.snap + .08, .32));
    faded(c, show, () => {
      faded(c, 1 - hide, () => pointer(c, x, lerp(old, y, pair), r, side, ease(t, p.ends + (side + 1) * .12)));
      pointer(c, ...layer(side < 0 ? 0 : -1), r, side, ease(t, p.four, .38));
    });
  }
  branches.forEach((at, i) => {
    if (t < at) return;
    const duration = i === branches.length - 1 ? 1.2 : Math.min(1.4, branches[i + 1] - at);
    const k = clamp((t - at) / duration);
    const pleat = ease(k, .41, .59);
    for (const x of [480 - offset, 480 + offset]) for (const side of [-1, 1]) {
      const y = 254 + side * (1 + i) * step;
      faded(c, ease(k, 0, .22), () => joining(c, x, y, r, side, pleat, 1.36 * (1 - ease(k, 0, .41))));
    }
  });
  // The one number that matters: two ends to grow at, then four.
  const ends = ease(t, p.ends) * (1 - during(t, p.snap - .1, p.four + .3, .3)) * (1 - ease(t, p.faster + .6));
  say(c, tr(t < p.four ? "两头" : "四头", t < p.four ? "2 ends" : "4 ends"), 846, 254, { size: 48, weight: 720, color: C.selfish, halo: false, alpha: ends });
}

function history(c: Pen, t: number, m: Moments, cow: number) {
  const s = (zh: string, en: string) => m("prusiner", zh, en);
  const year = m("prusiner"), name = s("普鲁西纳", "Stanley Prusiner");
  const proposal = s("他提出", "He proposed"), protein = s("蛋白质", "a protein");
  const noDna = s("没有 DNA", "No DNA"), noRna = s("也没有 RNA", "No RNA");
  const answer = s("它传下去的", "What it passes on") - .5, fold = s("是折法", "the fold");
  const who = tr("普鲁西纳", "Stanley Prusiner");

  const paper = ease(t, proposal, 1);
  if (paper < 1) {
    // Fog again, and the animals that rub their wool off on the posts.
    const flock = ease(t, year - 1.3, 1.2), drift = clamp((t - cow) / 26);
    if (flock < 1) pasture(c, t, drift);
    faded(c, flock, () => view(c, 560, 290, 1.04 + .1 * clamp((t - year) / 9), () => full(c, scratching)));
    fog(c, t);
    const style = { align: "left", halo: false, weight: 680 } as const;
    say(c, "1982", 330, 112, { ...style, size: 59, alpha: ease(t, year) });
    say(c, who, 330, 175, { ...style, size: 36, alpha: ease(t, name) });
  }
  faded(c, paper, () => c.drawImage(ground(), 0, 0, 960, 540));
  if (t < proposal) return;
  const enter = ease(t, proposal + .45, 1);
  const tell = ease(t, answer, .94);
  const copy = ease(t, fold, .72);
  const r = through(t, [proposal + 1, 62], [protein, 58], [noDna + .2, 36], [answer, 36], [fold, 53]);
  faded(c, enter, () => {
    const y = lerp(233 + 3 * Math.sin(t), 320, tell);
    strand(c, 480, y, r, flat, 1);
    say(c, tr("蛋白质", "Protein"), 480, 332, { size: 33, weight: 610, alpha: ease(t, protein) * (1 - ease(t, answer, .44)) });
    faded(c, ease(tell, .37, .63), () => joining(c, 480, y, r, -1, copy, 1 - tell));
  });
  faded(c, 1 - ease(tell, 0, .56), () => {
    for (const side of [-1, 1]) {
      const u = ease(t, side < 0 ? noDna : noRna, .6);
      const x = 480 + side * 332, y = 233;
      faded(c, u, () => {
        if (side < 0) dna(c, [[x - 92, y], [x + 92, y]], { seq: "AGTCCGTAGCTA", twist: 1, t });
        else slip(c, [[x - 92, y], [x + 92, y]], { seq: "AGUCCGUAGCUA", t });
        say(c, side < 0 ? "DNA" : "RNA", x, y + 63, { size: 32, weight: 680 });
        drawn(c, `M${x - 83} ${y + 41}l166 -84`, 190, ease(u, .35, .65), C.selfish, 6);
      });
    }
  });
}

/** The brain as a forest of lamps. What spreads through it puts them out. */
const lamps: [number, number, number][] = [[846 / 2, 240, 0], [700, 330, .16], [150, 200, .3], [905, 120, .42], [200, 480, .5]];

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const dive = ease(t, p.healthy - .9, 1.7), spread = p.dying - .7, dark = ease(t, spread, .9), leave = ease(t, p.cow - .3, 1.1);
  if (t < spread + 1) {
    water(c, t, p);
    if (t < p.answer) compare(c, t, p);
    else spreading(c, t, p);
  }
  if (dive < 1) faded(c, 1 - ease(dive, .55, .45), () =>
    view(c, lerp(500, 308, dive), lerp(270, 240, dive), lerp(1.04 + .012 * (t - p.start), 5, dive ** 1.6), () => {
      full(c, brain);
      twinkle(c, t, 1);
    }));
  if (dark > 0 && leave < 1) faded(c, dark, () => {
    const out = clamp((t - spread - .4) / 5);
    view(c, 480, 270, 1.1 - .04 * out, () => {
      eaten(c, brain, extinct, lamps, out);
      twinkle(c, t, 1 - ease(out, 0, .7));
      // What did it, still at it: one bent chain after another, the same shape again.
      const grown = 2 + 5 * clamp((t - p.unchanged) / Math.max(1, p.cow - p.unchanged - .4));
      faded(c, ease(t, p.unchanged - .5, .9), () => {
        for (let i = 0; i < 8; i++) faded(c, clamp(grown - i), () => strand(c, 640, 372 - 22 * i - 20 * (1 - clamp(grown - i)), 16, flat, 1));
      });
    });
  });
  faded(c, leave, () => history(c, t, m, p.cow));
  const next = m("alone");
  if (t < next + 1) shade(c, ease(t, next - 1, .95));
}

/** Small lights running along the branches. */
function twinkle(c: Pen, t: number, k: number) {
  const random = brushRandom(12);
  for (let i = 0; i < 46; i++) {
    const x = W * random(), y = H * random(), a = random() * 7;
    light(c, x, y, 5 + 5 * random(), .7 * k * clamp(Math.sin(1.6 * t + a)), "#ffc552");
  }
}

function fog(c: Pen, t: number) {
  for (let i = 0; i < 5; i++) {
    const x = (i * 263 + 9 * t * (1 + i % 2)) % 1400 - 220;
    c.save();
    c.translate(x, 292 + 13 * (i % 3));
    c.scale(3.4, .42);
    light(c, 0, 0, 110, .1, "#cddbe0");
    c.restore();
  }
}
