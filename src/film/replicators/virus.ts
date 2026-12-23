// Three things made the hole, and they aren't finished: an island loses its colours and
// DNA fills with guests. Then the first of the three. Would more mistakes mean faster
// evolution? A strand's mistakes multiply, it winds up inside a virus, a drug makes
// its copies go wrong, and the next virus fills while the viewer guesses. The new
// viruses, whole to look at, reach a cell and get nowhere.
import { bloom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { tr } from "../../i18n";
import { ingredient } from "./three";
import { REACH, RISE, TURN, backbones, stretch, type Place } from "./genes-art";
import { paint as eyeShot } from "./giraffe";
import { beach, canoe, drain, dressed, fronds, glints, hibiscus, person } from "./island-art";
import {
  DISH, LINKS, PITCH, SKEIN, SPOTS, bond, coil, dish, drop, drug, enzyme, facing, kindOf, link, luck, partner, shell, shine, slip, strand, violet, window_,
  type Loose, type P, type V,
} from "./virus-art";

/** Every second this shot turns on. */
function plan(m: Moments) {
  const novel = m("letters", "新花样", "Everything new"), first = m("letters", "先说抄错", "Start with mistakes");
  return {
    start: m("letters"), fell: m("collapse"), novel, first,
    /** Each of the three comes out of the eye as it is named. */
    words: [m("letters", "会复制，会抄错", "copying, mistakes"), m("letters", "会抄错", "mistakes, and"), m("letters", "地方不够", "not enough room")],
    unrest: m("letters", "还没闹完", "aren't finished"),
    island: m("letters", "小岛上的颜色", "The missing colors"),
    guests: m("letters", "DNA 里的客人", "the guests in your DNA"),
    theirs: m("letters", "都是它们干的", "those are their work"),
    named: m("letters", "抄错。新花样", "mistakes. Everything"),
    // The view goes in through the dish of mistakes to the strand.
    mistakes: Math.max(first + 1.2, novel - .25),
    more: m("letters", "那多错一点", "So would more"),
    year: m("letters", "二零零一年", "In two thousand"),
    virus: m("letters", "有人拿一种病毒", "researchers tried"),
    drug: m("letters", "他们用药", "They used a drug"),
    rate: m("letters", "让它的出错率", "to raise its error"),
    four: m("letters", "涨到了平常", "to more than four"),
    asked: m("letters", "接下来，病毒", "So what happens"),
    same: m("collapse", "取同样多的", "For the same amount"),
    infect: m("collapse", "去感染细胞", "of viral RNA"),
    ratio: m("collapse", "大约十八分之一", "about one eighteenth"),
    source: m("collapse", "抄错明明是", "Mistakes are where"),
    many: m("collapse", "多了反而要命", "And too many"),
    end: m.end("collapse"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.drawImage(ground(), 0, 0, W, H);
  if (t < p.mistakes + .9) three(c, t, m, p);
  if (t >= p.mistakes && t < p.year + 1.2) opening(c, t, p);
  if (t >= p.year && t < counted(p) + .8) particle(c, t, p);
  if (t >= counted(p) - .1 && t < p.source + 1.3) dishes(c, t, p);
  if (t >= p.source) page(c, t, p);
}

// ---------- the hole is done with, the three that made it are not ----------

const COLUMNS = [184, 480, 776], ROW = 286, SIZE = 272;
/** Where the island gives way to the DNA along the middle of the frame, and how far that edge leans. */
const SEAM = 500, LEAN = 46;
/** The three again, small, across the seam between the two things they did. */
const BELOW = [448, 592, 736], LOW = 404, LITTLE = 134;

function three(c: Pen, t: number, m: Moments, p: Plan) {
  // Close the frame down to the rim of its iris, 526 units from the middle, until the eye is the size of a dish.
  const away = ease(t, p.start, 1.3), out = p.words[0], gone = ease(t, out, .5);
  if (gone < 1) faded(c, 1 - gone, () => {
    const s = lerp(1, SIZE / 2 / 526, away), rim = new Path2D();
    rim.arc(0, 0, lerp(620, 526, clamp(away * 6)), 0, 7);
    c.save();
    c.translate(W / 2, lerp(H / 2, ROW, away));
    c.scale(s, s);
    c.save();
    c.clip(rim);
    c.translate(-W / 2, -H / 2);
    eyeShot(c, t, m);
    c.restore();
    line(c, rim, C.ink, 3 / s);
    c.restore();
  });
  // What made it comes out of it, and can't keep still: the three whirl round each other, until the island opens out of their midst.
  const open = p.island - .2, spin = Math.max(p.unrest - .1, out + 1.1), whirl = clamp((t - spin) / (open + .5 - spin));
  if (t < open + .7) for (const i of [0, 2, 1] as const) {
    const k = ease(t, p.words[i], .7);
    if (!k) continue;
    const a = 2 * Math.PI * (whirl < .5 ? 2 * whirl * whirl : 2 * whirl - .5), x = lerp(W / 2, COLUMNS[i], k * Math.cos(a)), y = ROW + (i - 1) * 130 * Math.sin(a);
    c.save();
    c.translate(x, y);
    c.rotate(a);
    faded(c, Math.min(1, 2 * k), () => ingredient(c, i, 0, 0, SIZE * (1 - .3 * Math.sin(Math.PI * whirl)), t - p.words[i] - .4));
    c.restore();
    say(c, NAMES()[i], COLUMNS[i], 456, { size: 35, weight: 650, halo: false, alpha: ease(t, p.words[i] + .3, .3) * (1 - ease(t, spin - .1, .3)) });
  }
  if (t < open) return;
  const wide = ease(t, open, .7), slide = ease(t, p.guests - .25, .7), hole = new Path2D();
  hole.arc(W / 2, ROW, 8 + 620 * wide, 0, 7);
  c.save();
  if (wide < 1) {
    line(c, hole, C.ink, 9);
    c.clip(hole);
  }
  losing(c, t, p.island);
  tag(c, tr("小岛", "An island"), lerp(480, 232, slide), ease(t, open + .4, .3));
  c.restore();
  if (slide > 0) {
    const left = lerp(W + LEAN + 20, SEAM, slide), pane = new Path2D(`M${left + LEAN} 0H1100V540H${left - LEAN}Z`);
    c.save();
    c.clip(pane);
    invaded(c, t, left + 236, p.guests);
    c.restore();
    for (const [ink, w] of [[C.ink, 11], [C.paper, 7]] as const) line(c, `M${left + LEAN} -9L${left - LEAN} 549`, ink, w);
    tag(c, "DNA", left + 138, ease(t, p.guests + .2, .3));
  }
  // Theirs, both of them. Then the first of the three comes forward.
  const chosen = ease(t, p.first - .1, .8), dive = ease(t, p.mistakes, .8);
  faded(c, chosen, () => c.drawImage(ground(), 0, 0, W, H));
  for (const i of [0, 2, 1] as const) {
    const from = p.theirs - .1 + i * .12, k = ease(t, from, .4);
    if (!k) continue;
    const mine = i === 1 ? chosen : 0, size = lerp(LITTLE * (.6 + .4 * k), 372, mine) * 9 ** (mine && dive);
    faded(c, i === 1 ? Math.min(1, k * 2) : k * (1 - clamp(chosen * 2)), () => ingredient(c, i, lerp(BELOW[i], W / 2, mine), lerp(LOW + 20 * (1 - k), 218, mine), size, t - from + 1));
  }
  say(c, NAMES()[1], W / 2, 446, { size: 54, weight: 700, halo: false, alpha: ease(t, p.named - .2, .3) * (1 - ease(t, p.mistakes - .1, .3)) });
}

const NAMES = () => [tr("会复制", "Copying"), tr("会抄错", "Mistakes"), tr("地方不够", "Not enough room")];

/** The name of a story, on a slip of paper at the top of its picture. */
function tag(c: Pen, word: string, x: number, alpha: number) {
  faded(c, alpha, () => {
    const wide = say(c, word, x, 60, { size: 38, weight: 700, alpha: 0 }), slip = new Path2D();
    slip.roundRect(x - wide / 2 - 18, 30, wide + 36, 58, 8);
    fill(c, slip, C.paper);
    line(c, slip, C.ink, 2);
    say(c, word, x, 60, { size: 38, weight: 700, halo: false });
  });
}

/** A lagoon in full colour, and somebody looking at it. From second `from` its colours leave, starting with them. */
function losing(c: Pen, t: number, from: number) {
  const zoom = 1.1 + .02 * (t - from);
  camera(c, 480, 262, zoom, () => {
    c.drawImage(beach(), -100, -60, 1160, 660);
    c.drawImage(canoe(), 462 - 7 * (t - from), 168 + 1.4 * Math.sin(t * 1.3), 128, 117);
    glints(c, t, 222, 322, .9);
  });
  person(c, 318, 512, 268, dressed(0, 2));
  c.save();
  c.translate(1010, -62);
  c.scale(-1.25, 1.25);
  fronds(c, t);
  c.restore();
  c.save();
  c.translate(76, 640);
  c.rotate(.014 * Math.sin(t * 1.1));
  c.drawImage(hibiscus(), -230, -420, 460, 432);
  c.restore();
  drain(c, 318, 300, .68 * ease(t, from + .7, 1.7));
}

/** One turn of the helix, so that it closes neatly round every guest. */
const LAP = 10.5;
/** Where the guests get in, in letters from the middle of the pane, and in what order. */
const GUESTS = [{ at: 0, n: 0 }, { at: -4, n: 1 }, { at: 4, n: 2 }];

/** A strand of DNA from corner to corner. Red pieces that nobody asked for push their way in, one after another. */
function invaded(c: Pen, t: number, x: number, from: number) {
  c.drawImage(ground(), 0, 0, W, H);
  c.save();
  c.translate(x, H / 2);
  c.rotate(-1.18);
  c.scale(3.1, 3.1);
  const sway = (i: number) => 5 * Math.sin(i * .07 + t * .7), place: Place = i => [i * RISE, sway(i), .035 * Math.cos(i * .07 + t * .7)], turn = (i: number) => i * TURN + t * .7;
  const landed = (n: number) => ease(t, from + .35 + .5 * n, .5), gap = GUESTS.map(g => LAP * landed(g.n));
  // The first opens in the middle, and the rest of the strand makes room on both sides.
  const [mid, low, high] = gap, cuts = [-40, -4 - mid / 2 - low, -4 - mid / 2, -mid / 2, mid / 2, 4 + mid / 2, 4 + mid / 2 + high, 40];
  const shifts = [mid / 2 + low, 0, mid / 2, 0, -mid / 2, 0, -mid / 2 - high];
  cuts.slice(0, -1).forEach((a, i) => {
    if (i % 2 || cuts[i + 1] <= a) return;
    const lag = shifts[i];
    stretch(c, a, cuts[i + 1], place, j => turn(j + lag));
  });
  for (const [k, middle] of [[0, 0], [1, -4 - mid / 2 - low / 2], [2, 4 + mid / 2 + high / 2]] as const) {
    const fly = 1 - ease(t, from + .5 * k - .1, .85);
    if (fly >= 1) continue;
    const side = k === 1 ? -1 : 1, tilt = side * 1.5 * fly, [mx, my] = place(middle);
    const course: Place = i => {
      if (!fly) return place(middle + i);
      const d = i * RISE;
      return [mx + 20 * fly + Math.cos(tilt) * d, my + side * 120 * fly + Math.sin(tilt) * d, tilt];
    };
    if (fly) for (const front of [false, true]) backbones(c, -LAP / 2, LAP / 2, course, turn, C.paper, C.paper, REACH / 3, front);
    stretch(c, -LAP / 2, LAP / 2, course, turn, C.selfish);
  }
  c.restore();
}

// ---------- the strand and its mistakes ----------

const STEP = 84, BIG = 1.92, GAP = 128, HALF = 11;
/** The link in this strand that is copied wrongly, and turns out to help. */
const LUCKY = 6;
const across = (i: number) => (i - 4.5) * STEP;

function opening(c: Pen, t: number, p: Plan) {
  faded(c, ease(t, p.mistakes + .3, .45), () => {
    c.drawImage(ground("water"), 0, 0, W, H);
    rows(c, t, p, lerp(.45, 1, ease(t, p.mistakes - .15, 1.2)));
  });
}

function rows(c: Pen, t: number, p: Plan, into: number) {
  const spread = p.more - .5, wide = ease(t, spread - .2, 1.9), leave = ease(t, p.year, .6);
  const zoom = into * lerp(1, .62, wide), middle = lerp(62, 196, wide);
  const bad = p.novel + 1.3, first = p.mistakes + .5, freed = bad + .45;
  const flood = clamp((t - p.more - .5) / (p.year - p.more - .3));
  const y = (r: number) => r * GAP + 2.5 * Math.sin(t * .9 + r * 2);
  camera(c, 0, middle, zoom, () => {
    // Spare links drift past, out of the way of the pair.
    for (let i = 0; i < 16; i++) {
      const x = (75 * i + 40 * luck(i, 11) + t * 11) % 1200 - 600, y = i % 3 ? 232 + 92 * luck(i, 13) : -118 - 70 * luck(i, 13);
      faded(c, .5 * (1 - ease(t, spread - .3, .7)), () => link(c, i % 4, x, y + 6 * Math.sin(t + i), 1.15, false, t * .3 * (i % 2 ? 1 : -1) + i));
    }
    // Every row slides out of the one it was copied from.
    const born = [[-1, 0, spread + 1.5], [1, 0, 0], [2, 1, spread], [3, 2, spread + .35], [4, 3, spread + .7], [5, 4, spread + 1.05], [-2, -1, spread + 2.1]] as const;
    for (const [r, from, at] of [...born].reverse()) {
      if (r === 1) continue;
      const k = ease(t, at, .6);
      if (k) faded(c, Math.min(1, k * 1.6) * (1 - leave), () => row(lerp(y(from), y(r), k), r, r > 0));
    }
    faded(c, 1 - leave, () => copy());
    // Once the view starts to pull away, the first strand belongs to the virus.
    if (t < p.year) row(y(0), 0, false);
  });

  function row(at: number, r: number, lucky: boolean) {
    const wave = (i: number) => at + 5 * Math.sin(i * .7 + t * .8);
    for (let i = -HALF; i < HALF + 9; i++) bond(c, [across(i), wave(i)], [across(i + 1), wave(i + 1)], BIG);
    if (lucky) shine(c, across(LUCKY), wave(LUCKY), 40, 1, t);
    for (let i = -HALF; i < HALF + 9; i++) {
      // Mistakes come in one after another, nearly half of all links in the end.
      const since = r ? flood * .5 - luck(i, 20 + r) : -1, new_ = clamp(since / .03), useful = lucky && i === LUCKY;
      if (useful || new_ > 0) link(c, slip(i), across(i), wave(i), BIG * (useful ? 1 : 1.35 - .35 * new_), true);
      else link(c, kindOf(i), across(i), wave(i), BIG);
    }
  }

  function copy() {
    const apart = ease(t, freed, .7), at = lerp(y(0) + 76, y(1), apart);
    if (apart >= 1) return row(at, 1, true);
    const wave = (i: number) => at + 5 * Math.sin(i * .7 + t * .8);
    const lands = (i: number) => i === LUCKY ? bad : first + (bad - first - .3) * luck(i, 1);
    const spot = (i: number): { x: number; y: number; k: number; turn: number } => {
      const k = ease(t, lands(i) - .55, .6), swim = 1 - k;
      return { k, x: across(i) + swim * (70 * (luck(i, 2) - .5) + 10 * Math.sin(t + i)), y: wave(i) + swim * (90 + 150 * luck(i, 4) + 8 * Math.cos(t * 1.2 + i * 2)), turn: swim * 3 * (luck(i, 6) - .5) };
    };
    for (let i = -HALF; i < HALF; i++) {
      const a = spot(i), b = spot(i + 1);
      if (a.k >= 1 && b.k >= 1) bond(c, [a.x, a.y], [b.x, b.y], BIG);
      if (a.k >= 1 && apart < .5) faded(c, 1 - 2 * apart, () => {
        c.save();
        c.setLineDash([1, 6]);
        for (const d of i === LUCKY ? [0] : [-9, 0, 9]) line(c, `M${a.x + d} ${y(0) + 34}V${a.y - 32}`, C.inkSoft, 3);
        c.restore();
      });
    }
    const lucky = spot(LUCKY);
    shine(c, lucky.x, lucky.y, 40, ease(t, bad + .2, .5), t);
    for (let i = -HALF; i <= HALF; i++) {
      const s = spot(i);
      link(c, i === LUCKY ? slip(i) : kindOf(i), s.x, s.y, BIG, i === LUCKY, s.turn);
    }
  }
}

// ---------- a virus, its RNA copied under the drug, and the next virus ----------

const R = 212, A = { x: 0, y: 0 }, MACHINE = { x: 556, y: 8 }, B = { x: 1190, y: 0 };
/** Where the view waits while the enzyme works, and the cell that the new viruses reach: so large that its edge is almost a wall. */
const HALT = 640, CELL = { x: B.x + 860, y: 20, r: 620 };
const GEM = PITCH * R / 44 * 1.12, SPACE = PITCH * R;

const curve = (points: P[], n: number): P[] => {
  // A smooth line through every point.
  const out: P[] = [];
  for (let j = 0; j < points.length - 1; j++) {
    const [a, b, d, e] = [points[Math.max(0, j - 1)], points[j], points[j + 1], points[Math.min(points.length - 1, j + 2)]];
    for (let i = 0; i < n; i++) {
      const u = i / n, f = (k: 0 | 1) => .5 * (2 * b[k] + (d[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * u * u + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * u ** 3);
      out.push([f(0), f(1)]);
    }
  }
  out.push(points[points.length - 1]);
  return out;
};

/** Places `SPACE` apart along a route, the first at distance `from`. Places off either end are empty. */
function beads(route: V[], from: number, count: number, step: number): (V | null)[] {
  const long = [0];
  for (let i = 1; i < route.length; i++) long.push(long[i - 1] + Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1], route[i][2] - route[i - 1][2]));
  const total = long[long.length - 1];
  return Array.from({ length: count }, (_, i) => {
    const s = from + i * step;
    if (s < 0 || s > total) return null;
    let lo = 0, hi = route.length - 1;
    while (hi - lo > 1) { const mid = lo + hi >> 1; if (long[mid] <= s) lo = mid; else hi = mid; }
    const k = (s - long[lo]) / (long[hi] - long[lo] || 1);
    return [0, 1, 2].map(j => lerp(route[lo][j], route[hi][j], k)) as V;
  });
}
const flat = (points: P[]): V[] => points.map(([x, y]) => [x, y, R]);
const length = (route: V[]) => route.reduce((s, p, i) => i ? s + Math.hypot(p[0] - route[i - 1][0], p[1] - route[i - 1][1], p[2] - route[i - 1][2]) : 0, 0);

/** One in this many links is wrong, before the drug and with it: 4.6 times as many, as 6.9 mistakes in a copy are to 1.5. */
const RARE = 23, OFTEN = 5;

/**
 * The seconds at which the view leaves the first virus, goes on to the one being filled, sees the
 * last of the copy leave the enzyme, and follows it to a cell. That last move goes with the stage, which
 * slides back as the choices leave.
 */
const legs = (p: Plan) => ({ copying: Math.min(p.virus + 1.7, p.drug - .2), wait: p.asked - .25, leave: p.fell - 1.4, go: p.fell - .2 });
/** When the new viruses have failed and the counting on two dishes begins. */
const counted = (p: Plan) => Math.max(p.same + .4, p.fell + 1.9);

function particle(c: Pen, t: number, p: Plan) {
  const { copying, wait, leave, go } = legs(p), back = ease(t, p.year, .5), along = ease(t, copying, 1.35), rest = ease(t, wait, 1.5), last = ease(t, go, .8);
  // While the viewer guesses, the next virus fills in the middle of what the choices leave free.
  const x = lerp(lerp(lerp(24, HALT, along), B.x + 6, rest), CELL.x - 640, last), y = lerp(lerp(8 * along, 108, rest), 8, last);
  const zoom = lerp(lerp(1.06, 1, along), .74, rest) * lerp(1, .5, ease(t, counted(p), .8));
  c.save();
  faded(c, back, () => c.drawImage(ground("water"), 0, 0, W, H));
  camera(c, x, y, zoom, () => {
    motes(c, t, x);
    if (x < B.x + 40) scene();
    if (last > 0) cell(c, t);
    if (x > 420) next(c, t, p);
    // Its name goes along with it when the view moves on.
    faded(c, during(t, p.virus - .3, copying + .9, .4), () => {
      line(c, "M232 -139L186 -105", C.ink, 1.5);
      say(c, tr("脊髓灰质炎病毒", "Poliovirus"), 239, -153, { size: 31, weight: 700, align: "left" });
    });
  });
  c.restore();
  gauge(c, t, p, lerp(548, 330, rest), during(t, p.rate - .1, go + .35, .35));
  say(c, tr("感染失败", "the infection fails"), tr("zh", "en") === "zh" ? 772 : 744, 122, { size: tr("zh", "en") === "zh" ? 46 : 36, weight: 700, color: C.selfish, alpha: during(t, p.fell + .5, counted(p) + .1, .3) });

function scene() {
    const turn = facing([.42, -.08, .9], lerp(-.62, .2, clamp((t - p.year) / (p.drug + 2.5 - p.year))), .3);
    const wound = coil(A.x, A.y, R, turn), gate = window_(turn, 1);
    // The strand of the last scene is reeled in from both sides.
    const reel = clamp((t - p.year - .1) / Math.max(1.2, p.virus - p.year));
    const mid = MIDDLE, before = .62, was = 196 * before, z = 1 - ease(reel, 0, .8);
    const lane = MACHINE.y - 20, exit = flat(curve([[gate[0] * R, gate[1] * R], [250, 40], [350, -22], [440, lane + 2], [MACHINE.x + 8, lane], [680, lane], [764, -70], [806, -180], [812, -340]], 14));
    const route = [...wound, ...exit.slice(1)];
    // It runs through the enzyme in step with the copy, link over link.
    const reach = length(route.slice(0, wound.length + 14 * 4)), flow = t < copying ? 0 : (reach - SPACE * (PACE * (leave - t) / SPACE + AHEAD)) * ease(t, copying - .1, 1.25);
    let at: (V | null)[];
    if (reel < 1) {
      at = wound.slice(0, LINKS).map((q, i) => {
        const k = ease(reel, .02 + .42 * Math.min(1, Math.abs(i - mid) / mid), .56), step = STEP * lerp(SPACE / STEP, before, z);
        return [lerp((i - mid - 4.5) * step, q[0], k), lerp(-was * z + 3 * Math.sin(i * .7 + t * .8), q[1], k), lerp(0, q[2], k)];
      });
    } else at = beads(route, flow, LINKS, SPACE);
    const size = lerp(GEM, BIG * before, z), kind = original;
    // Twelve pentagons close round it. The one nearest to us stays away.
    const shut = p.year + .6;
    const loose = (i: number, centre: V): Loose | null => {
      if (!i) return { gone: true };
      const k = clamp((t - shut - .45 * luck(i, 31) - (centre[2] > 0 ? .3 : 0)) / .85), e = 1 - (1 - k) ** 3;
      if (k >= 1) return null;
      return { move: centre.map(v => v * 2.3 * (1 - e)) as V, axis: [centre[1], -centre[0], .4], spin: 1.9 * (1 - e), alpha: clamp(k * 4) };
    };
    const outside = at.map((q, i) => flow > 0 && flow + i * SPACE > PITCH * R * (LINKS - 1) ? q : null);
    shell(c, { ...A, r: R, turn, loose, inside: () => strand(c, { at: at.map((q, i) => outside[i] ? null : q), size, kind, deep: reel < 1 ? undefined : R }) });
    if (t < copying) return;
    machine(c, t);
    // The copy is put together under it, and leaves for the next shell.
    const q = made(t, p);
    q.at.forEach((v, i) => v && v[0] < MACHINE.x + 88 && line(c, new Path2D(`M${v[0]} ${lane}V${v[1] - (q.wrong(i) ? 18 : 0)}`), C.inkSoft, 2));
    strand(c, { at: outside, size, kind });
    strand(c, { at: q.at.map(v => v && v[0] < B.x - R - 20 && t < leave + 1.1 ? v : null), size: GEM, kind: q.kind, wrong: q.wrong });
    medicine(c, t, p);
  }

  function machine(c: Pen, t: number) {
    c.save();
    c.translate(MACHINE.x, MACHINE.y);
    c.rotate(.02 * Math.sin(t * 5));
    c.scale(.74 + .01 * Math.sin(t * 11), .74);
    c.drawImage(enzyme(), -170, -166, 340, 320);
    c.restore();
  }

  function medicine(c: Pen, t: number, p: Plan) {
    // The drug drifts down, and one after another goes in with the letters.
    for (let i = 0; i < 20; i++) {
      const col = i % 10, sinks = p.drug - .15 + .05 * ((i * 7) % 20), k = 1 - (1 - clamp((t - sinks) / 1.4)) ** 2;
      if (k <= 0) continue;
      const goes = i % 2 === (i > 9 ? 1 : 0) ? p.rate - .3 + .2 * ((i * 3) % 10) : Infinity, u = ease(t, goes, .7);
      if (u >= 1) continue;
      const hx = 262 + col * 92 + (i > 9 ? 44 : 0) + 22 * (luck(i, 41) - .5), hy = (i > 9 ? -148 : -218) + 22 * (luck(i, 42) - .5);
      const px = lerp(hx + 8 * Math.sin(t * .7 + i), MACHINE.x + 6, u), py = lerp(lerp(-380, hy, k) + 6 * Math.cos(t * .8 + i * 2), MACHINE.y + 16, u);
      c.save();
      c.translate(px, py);
      c.rotate(t * .4 * (i % 3 ? 1 : -1) + i);
      const s = 1.05 * (1 - .5 * u);
      c.scale(s, s);
      faded(c, 1 - ease(u, .8, .2), () => c.drawImage(drug(), -32, -32, 64, 64));
      c.restore();
    }
    say(c, tr("药", "drug"), 268, -84, { size: 38, weight: 700, color: mix(violet(), C.ink, .25), alpha: during(t, p.drug + .15, leave + .1, .35) });
  }
}

const turnOfB = (t: number, p: Plan) => facing([-.36, .06, .93], lerp(-.3, .25, clamp((t - p.asked) / 11)), 1.1);

/** How fast a strand runs through the enzyme, in picture units a second. */
const PACE = 180;
/** Link `i` of the copy is made against link `i + AHEAD` of the strand from the first virus, whose middle link is the last scene's first. */
const AHEAD = 96, MIDDLE = LINKS / 2, original = (i: number) => kindOf(i - MIDDLE);

/** The new strand: from the enzyme to the next virus, and wound up inside it. */
function made(t: number, p: Plan) {
  const { leave } = legs(p), turn = turnOfB(t, p), wound = coil(B.x, B.y, R, turn).reverse(), gate = window_(turn, 1);
  const route = [...flat(curve([[MACHINE.x + 8, MACHINE.y + 24], [650, 32], [760, 46], [860, 22], [950, 20], [B.x + gate[0] * R - 50, gate[1] * R + 4], [B.x + gate[0] * R, gate[1] * R]], 16)), ...wound];
  // When the view moves on, the end of the strand slips in with it.
  const count = LINKS - 6, tail = t < leave ? -PACE * (leave - t) : (length(route) - (count - .5) * SPACE) * ease(t, leave, 1.1);
  // Links are counted from the end, so the ones made before the drug got to work have high numbers.
  const changed = PACE * (leave - acts(p)) / SPACE, spoiled = clamp((t - acts(p)) / (p.asked + 1 - acts(p)));
  const wrong = (i: number) => {
    const often = (i + Math.floor(luck(Math.floor(i / OFTEN), 61) * 3)) % OFTEN === 2;
    // The shell we come to fills with copies made under the drug, so its links go wrong while the view is still on its way.
    return i < changed ? often : i % RARE === 9 || i > changed + 22 * (1 - spoiled) && often && luck(i, 62) < spoiled;
  };
  return { at: route.length ? beads(route, tail, count, SPACE) : [], kind: (i: number) => partner(original(i + AHEAD)), wrong, turn };
}

/** Other new viruses around the one we watched being filled: where they are, and where two of them meet the cell. */
const OTHERS = [
  { from: [-250, -262], to: [228, -306], r: 100, seed: 3 }, { from: [-300, 262], to: [232, 318], r: 104, seed: 11 },
  { from: [-420, -96], to: [-250, -150], r: 92, seed: 8 }, { from: [-520, 170], to: [-262, 196], r: 100, seed: 5 },
];

/** The new viruses are whole. They reach the cell, and the one we follow passes its strand in. Nothing comes of it. */
function next(c: Pen, t: number, p: Plan) {
  const { go } = legs(p), here = ease(t, go, .5), touch = ease(t, go + .1, .6), bump = Math.sin(Math.PI * clamp((t - go - .6) / .35));
  for (const [i, o] of OTHERS.entries()) faded(c, here, () => {
    const k = ease(t, go + .1 * i, 1), turn = facing([-.3 * (i % 2 ? 1 : -1), .25 * (i % 2 ? -1 : 1), .9], .2 * Math.sin(t * .4 + i), i);
    const x = B.x + lerp(o.from[0], o.to[0], k) + 3 * Math.sin(t * .9 + i), y = B.y + lerp(o.from[1], o.to[1], k) + 4 * Math.sin(t + i);
    shell(c, {
      x, y, r: o.r, turn, loose: j => j ? null : { gone: true },
      inside: () => strand(c, { at: coil(x, y, o.r, turn), size: PITCH * o.r / 44 * 1.12, wrong: j => (j + o.seed) % OFTEN === 2, deep: o.r }),
    });
  });
  const { at, kind, wrong, turn } = made(t, p), dx = MEETS * touch - 7 * bump, moved = at.map(q => q && [q[0] + dx, q[1], q[2]] as V);
  // Its strand goes into the cell, stops, and turns grey.
  const enter = ease(t, p.fell + .35, .6), spent = ease(t, p.fell + .9, .5);
  if (enter > 0) {
    c.save();
    c.beginPath();
    c.arc(CELL.x, CELL.y, CELL.r - 6, 0, 7);
    c.clip();
    if (spent) c.filter = `grayscale(${spent})`;
    faded(c, 1 - .4 * spent, () => strand(c, { at: beads(INWARD, 330 * enter - 330, 10, 37), size: GEM * 1.25, kind: i => partner(original(i + AHEAD)), wrong: i => i % 3 !== 1 }));
    c.restore();
  }
  shell(c, {
    x: B.x + dx, y: B.y, r: R, turn, loose: i => i ? null : { gone: true },
    inside: () => strand(c, { at: moved.map(q => q && q[0] < B.x - R - 20 ? null : q), size: GEM, kind, wrong, deep: R }),
  });
}
/** How far the virus we follow has to go to touch the cell, and the way its strand takes from there. */
const MEETS = 26, INWARD = flat(curve([[B.x + 236, 6], [B.x + 300, -6], [B.x + 380, 34], [B.x + 460, 16], [B.x + 560, 44]], 14));

/** A healthy cell, beginning at the right of the picture. */
function cell(c: Pen, t: number) {
  const breath = 1 + .003 * Math.sin(t * 1.4), size = 2 * CELL.r + 40;
  c.save();
  c.translate(CELL.x, CELL.y);
  c.scale(breath, breath);
  c.drawImage(cached("virus-host", () => plate(size / 2, size / 2, c => {
    c.scale(.5, .5);
    c.translate(size / 2, size / 2);
    const body = new Path2D(), heart = new Path2D(), ink = mix(C.ok, C.membrane, .12);
    for (let i = 0; i < 180; i++) { const a = i * Math.PI / 90, r = CELL.r + 5 * Math.sin(a * 9) + 3 * Math.sin(a * 23 + 1); body.lineTo(r * Math.cos(a), r * Math.sin(a)); }
    body.closePath();
    heart.ellipse(-150, 40, 168, 152, .3, 0, 7);
    fill(c, body, mix(ink, C.paper, .78));
    c.save();
    c.clip(body);
    for (let i = 0; i < 14; i++) bloom(c, -480 + 560 * luck(i, 81), -480 + 960 * luck(i, 82), 150, 90, ink, .2, 80 + i);
    line(c, body, wash(ink, .35), 60);
    // Folds and small bodies, faint, so that it reads as a cell and not as a wall.
    for (let i = 0; i < 5; i++) line(c, `M${-420 + 16 * i} ${250 + 26 * i}q60 -34 120 0t120 0t120 0`, wash(mix(ink, C.ink, .3), .4), 7);
    for (let i = 0; i < 16; i++) { const p = new Path2D(); p.ellipse(-540 + 380 * luck(i, 83), -520 + 1000 * luck(i, 84), 26, 13, 6 * luck(i, 85), 0, 7); fill(c, p, mix(ink, C.paper, .5)); line(c, p, wash(mix(ink, C.ink, .4), .5), 3); }
    grain(c, body, .4);
    fill(c, heart, mix(ink, C.paper, .4));
    bloom(c, -110, 90, 130, 90, ink, .5, 5);
    grain(c, heart, .5);
    line(c, heart, mix(ink, C.ink, .4), 5);
    c.restore();
    line(c, body, mix(ink, C.ink, .45), 15);
    line(c, body, mix(ink, C.paper, .6), 6);
  })), -size / 2, -size / 2, size, size);
  c.restore();
}

function motes(c: Pen, t: number, x: number) {
  c.fillStyle = wash(C.card, .8);
  for (let i = 0; i < 90; i++) {
    const px = x - 640 + (luck(i, 51) * 1280 + t * 5 - x * .4 % 1280 + 12800) % 1280, py = -330 + 660 * luck(i, 52) + 8 * Math.sin(t * .6 + i);
    c.beginPath();
    c.arc(px, py, 1 + 2.4 * luck(i, 53), 0, 7);
    c.fill();
  }
}

/** When the drug begins to tell. The gauge passes four just as the voice does. */
const acts = (p: Plan) => Math.max(p.rate + .5, p.four - .3);

/** Mistakes per copy, as a multiple of the usual. */
function gauge(c: Pen, t: number, p: Plan, x: number, alpha: number) {
  if (alpha <= 0) return;
  const value = lerp(1, 4.6, ease(t, acts(p), 1.1)), y = 446, r = 80;
  const angle = (v: number) => Math.PI * (1 + v / 6);
  faded(c, alpha, () => {
    c.save();
    c.translate(x, y);
    const plate = new Path2D();
    plate.arc(0, 0, r + 17, Math.PI, 0);
    plate.lineTo(r + 17, 16);
    plate.lineTo(-r - 17, 16);
    plate.closePath();
    c.fillStyle = C.paper;
    c.fill(plate);
    line(c, plate, C.ink, 2);
    c.lineCap = "butt";
    c.beginPath();
    c.arc(0, 0, r - 5, angle(0), angle(6));
    c.lineWidth = 15;
    c.strokeStyle = mix(C.dead, C.paper, .55);
    c.stroke();
    c.beginPath();
    c.arc(0, 0, r - 5, angle(0), angle(value));
    c.strokeStyle = C.selfish;
    c.stroke();
    c.lineCap = "round";
    for (let v = 0; v <= 6; v++) {
      const a = angle(v), [s, e] = [r + 4, r + 11];
      line(c, new Path2D(`M${s * Math.cos(a)} ${s * Math.sin(a)}L${e * Math.cos(a)} ${e * Math.sin(a)}`), C.ink, 1.8);
    }
    const a = angle(value) + .012 * Math.sin(t * 17);
    line(c, new Path2D(`M0 0L${(r - 16) * Math.cos(a)} ${(r - 16) * Math.sin(a)}`), C.ink, 4.5);
    c.beginPath();
    c.arc(0, 0, 9, 0, 7);
    c.fillStyle = C.ink;
    c.fill();
    c.restore();
    say(c, tr("出错率", "error rate"), x + r + 30, y - 54, { size: 24, weight: 600, align: "left" });
    say(c, value < 2 ? tr("平常", "normal") : value > 4 ? tr("4 倍多", "more than 4×") : tr(`${Math.floor(value)} 倍`, `${Math.floor(value)}×`), x + r + 30, y - 12, { size: tr("zh", "en") === "zh" ? 46 : 30, weight: 700, align: "left", color: value > 1.5 ? C.selfish : C.ink });
  });
}

// ---------- the same amount of RNA on two dishes ----------

const LEFT = 250, RIGHT = 710, TABLE = 296, HANG = 88;

/** Where a drop is: hanging, then falling onto its dish. */
function place(t: number, p: Plan, side: 0 | 1) {
  // They land before the voice gives the result, however soon that comes.
  const from = counted(p), falls = Math.max(p.infect, Math.min(from + 1.5, Math.max(from + .9, p.ratio - .7))), k = clamp((t - falls) / .42);
  return { x: side ? RIGHT : LEFT, y: lerp(HANG + 2 * Math.sin(t * 1.6), TABLE, k * k), hit: falls + .42, k };
}

function dishes(c: Pen, t: number, p: Plan) {
  const dive = ease(t, p.source - .1, 1.3), zoom = 9 ** dive, from = counted(p), shown = ease(t, from, .6);
  const target: P = [RIGHT + SPOTS[0][0], TABLE + SPOTS[0][1]];
  faded(c, shown, () => c.drawImage(ground(), 0, 0, W, H));
  const names = [tr("平常的病毒", "normal virus"), tr("用过药", "with the drug")];
  camera(c, lerp(W / 2, target[0], ease(dive, 0, .5)), lerp(H / 2, target[1], ease(dive, 0, .5)), zoom, () => {
    for (const side of [0, 1] as const) {
      const d = place(t, p, side), since = t - d.hit, until = Math.max(.9, p.ratio - d.hit - .1);
      const rise = 1 - ease(t, from + .05 + .1 * side, .7);
      const spots = SPOTS.slice(0, side ? 1 : 18);
      const grown = spots.map((_, i) => ease(since, .12 + (side ? .3 : i / 18) * until * .72, .75));
      const x = side ? RIGHT : LEFT, y = TABLE + 300 * rise;
      dish(c, x, y, grown);
      // The drop spreads as a ring over the cells.
      if (since > 0 && since < 1) {
        for (const lag of [0, .16]) {
          const k = clamp((since - lag) / .7);
          c.beginPath();
          c.ellipse(x, y, (DISH.rx - 14) * k, (DISH.ry - 12) * k, 0, 0, 7);
          c.lineWidth = 3;
          c.strokeStyle = wash(C.membrane, .75 * (1 - k));
          c.stroke();
        }
      }
      const arrives = ease(t, from + .15 + .1 * side, .5);
      if (since < 0 && arrives) faded(c, arrives, () => {
        c.save();
        c.translate(d.x, d.y);
        drop(c, 54, d.k * 1.2);
        const turn = facing([.2, .1, 1], .3 * t), at = coil(0, 5, 60, turn, SKEIN);
        strand(c, { at, size: .27, wrong: i => i % (side ? OFTEN : RARE) === 3, deep: 60 });
        c.restore();
      });
      faded(c, 1 - ease(t, p.source - .2, .3), () => say(c, names[side], x, 466, { size: 27, weight: 650, color: side ? violet() : C.ink, alpha: ease(t, from + .4, .4) }));
    }
  });
  const still = 1 - ease(t, p.source - .2, .3), hit = place(t, p, 0).hit, alike = ease(t, from + .15, .35), count = ease(t, hit + .2, .3);
  say(c, "=", W / 2, HANG, { size: 64, weight: 700, alpha: alike * (1 - ease(t, hit - .1, .3)) });
  say(c, tr("同样多的 RNA", "same amount of RNA"), W / 2, HANG + 50, { size: 28, weight: 650, alpha: alike * (1 - ease(t, hit - .1, .3)) });
  // What the red spots are, how many of them each dish has, and what that comes to.
  faded(c, still * count, () => {
    say(c, tr("感染成功的地方", "successful infections"), W / 2, 60, { size: tr("zh", "en") === "zh" ? 28 : 24, weight: 650, color: C.selfish });
    const until = Math.max(.9, p.ratio - hit - .1), grown = clamp((t - hit - .2) / (until * .8));
    say(c, String(Math.round(18 * grown)), LEFT, 96, { size: 84, weight: 700, color: C.selfish });
    say(c, String(+(t > hit + .5)), RIGHT, 96, { size: 84, weight: 700, color: C.selfish });
  });
  say(c, "≈ 1/18", W / 2, 124, { size: 62, weight: 700, alpha: still * ease(t, Math.max(p.ratio, hit + .4), .4) });
}

// ---------- back to the strand, where the next shot's letters will stand ----------

/** Which of the twenty go wrong, and in what order. */
const WRONG = [13, 2, 17, 9, 4, 11, 0, 15, 19, 7, 10, 3];

function page(c: Pen, t: number, p: Plan) {
  const into = ease(t, p.source - .1, 1.3), z = lerp(.04, 1, into);
  faded(c, ease(t, p.source + .15, .7), () => c.drawImage(ground("water"), 0, 0, W, H));
  faded(c, ease(t, p.source + .5, .4), () => camera(c, 0, 0, z, () => {
    const pace = Math.max(1, p.end - p.many - .2) / WRONG.length;
    const riddled = ease(t, p.many, Math.max(1, p.end - p.many));
    const at = (i: number): P => {
      const n = (i + 20) % 20, r = i < 0 ? 0 : i > 19 ? 1 : Math.floor(i / 10), col = i - r * 10;
      const ill = riddled * 3.4;
      return [across(col) + ill * Math.sin(t * 7 + n * 2.1), (r ? 26 : -80) + 4 * Math.sin(col * .7 + t * .8) + ill * Math.cos(t * 8 + n * 1.3)];
    };
    // Behind it, more copies of the same strand go the same way.
    for (const [r, y] of [[1, -178], [2, 128], [3, 206], [4, 284]]) faded(c, .3, () => {
      const wave = (i: number) => y + 4 * Math.sin(i * .6 + t * .7 + r);
      for (let i = -11; i < 20; i++) line(c, `M${across(i) * .66 + r * 9 + 24} ${wave(i)}H${across(i + 1) * .66 + r * 9 - 24}`, C.inkSoft, 5);
      for (let i = -11; i < 21; i++) {
        const wrong = i === LUCKY || luck(i, 70 + r) < .55 * riddled;
        link(c, wrong ? slip(i) : kindOf(i), across(i) * .66 + r * 9, wave(i), BIG * .66, wrong);
      }
    });
    for (let i = 0; i < 20; i++) if (i !== 9 && i !== 19) bond(c, at(i), at(i + 1), BIG);
    // The strand reads on from the end of the first line to the start of the second.
    const [ax, ay] = at(9), [bx, by] = at(10), turnY = (ay + by) / 2;
    line(c, `M${ax} ${ay}H${ax + 40}Q${ax + 62} ${ay} ${ax + 62} ${ay + 24}T${ax + 40} ${turnY}H${bx - 40}Q${bx - 62} ${turnY} ${bx - 62} ${turnY + 24}T${bx - 40} ${by}H${bx}`, C.inkSoft, 3.2 * BIG);
    const good = at(LUCKY);
    shine(c, good[0], good[1], 40, ease(t, p.source + .9, .5) * (1 - ease(t, p.many + .6, .9)), t);
    for (let i = 0; i < 20; i++) {
      const [x, y] = at(i), n = WRONG.indexOf(i), k = i === LUCKY ? 1 : n < 0 ? 0 : clamp((t - p.many - n * pace) / .28);
      if (k > 0) link(c, slip(i), x, y, BIG * (i === LUCKY ? 1 : 1 + .4 * Math.sin(Math.PI * k)), true);
      else link(c, kindOf(i), x, y, BIG);
    }
  }));
}
