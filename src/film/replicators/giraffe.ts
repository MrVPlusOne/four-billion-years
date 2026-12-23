// A nerve that travels nearly five metres to cover a few centimetres. We ride along it,
// watch the detour arise as a fish grows a neck, and see why no generation could undo it.
import { dot, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, camera, clamp, drawn, during, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import { tr } from "../../i18n";
import { creature, heart, inside, pose, route, skin, spark, turning, type Creature, type Inside, type P, type Pose } from "./giraffe-art";
import { BLANK, bed, bridge, eye, grass, person, savanna, sea, shore } from "./giraffe-scenes";

type View = [x: number, y: number, zoom: number];
/** The nerve of a very tall giraffe, brain to voice box, in metres. */
const METRES = 4.6;

/** A camera that visits views in turn. Zoom changes at an even rate, so nothing lunges. */
function visit(t: number, ...stops: [number, View][]): View {
  const along = (f: (v: View) => number) => through(t, ...stops.map(([at, v]) => [at, f(v)] as [number, number]));
  return [along(v => v[0]), along(v => v[1]), Math.exp(along(v => Math.log(v[2])))];
}

/** Passes through its stops without halting at each, never turning back. */
function glide(t: number, ...stops: [number, number][]) {
  const n = stops.length, i = stops.findIndex(([at]) => at > t);
  if (i === 0) return stops[0][1];
  if (i < 0) return stops[n - 1][1];
  const pace = (j: number) => (stops[j + 1][1] - stops[j][1]) / (stops[j + 1][0] - stops[j][0]);
  const at = (j: number) => { if (j === 0 || j === n - 1) return 0; const [a, b] = [pace(j - 1), pace(j)]; return a * b > 0 ? 2 * a * b / (a + b) : 0; };
  const [t0, y0] = stops[i - 1], [t1, y1] = stops[i], h = t1 - t0, k = (t - t0) / h;
  return y0 * (1 + 2 * k) * (1 - k) ** 2 + h * at(i - 1) * k * (1 - k) ** 2 + y1 * k * k * (3 - 2 * k) + h * at(i) * k * k * (k - 1);
}

/** The top of its head after each step of growth, above the ground. */
let heights: number[] | undefined;
const STEPS = 7, SHORT = 2.4;
const grown = (n: number) => lerp(SHORT, 3, n / STEPS);

export function paint(c: Pen, t: number, m: Moments) {
  // A clean cut: the engineer's bridge must not show through you and the giraffe.
  if (t < m("repair", "工程师", "An engineer") - .1) animals(c, t, m);
  else answer(c, t, m);
}

function animals(c: Pen, t: number, m: Moments) {
  const sound = m("giraffe", "它要出声", "When it makes"), think = m("giraffe", "脑子得给喉咙", "its brain has to"), speak = m("giraffe", "喉咙发个信号", "its voice box");
  const straight = m("giraffe", "直接走", "In a straight line"), whole = m("giraffe", "可是在最高的", "But in the tallest");
  const dive = m("detour"), leave = m("detour", "它从脑子出发", "It leaves the brain"), climb = m("detour", "再一路爬回", "Then it climbs"), arrive = m.end("detour") + .35;
  const who = m("fish"), rewind = m("fish", "回到鱼一样的祖先", "Go back to"), wire = m("fish", "这根神经", "This nerve"), hardly = m("fish", "几乎不绕路", "hardly a detour");
  const necks = m("neck", "有了脖子", "necks appeared"), sink = m("neck", "心脏往下移", "The heart moved"), hooked = m("neck", "神经勾在", "The nerve was hooked");
  const stays = m("neck", "喉咙却还在上面", "while the voice box"), longer = m("neck", "越拉越长", "longer, and longer");
  const old = m("tall", "旧线只要", "the old wire only"), works = m("tall", "就照样能用", "still worked"), redo = m("tall", "要改走直路", "To make it straight");
  const cut = m("tall", "神经和血管的走法", "change how both"), join = m("tall", "中间哪一步", "If any step"), between = m("tall", "喉咙就可能", "the animal could lose"), you = m("tall", "你身上也有", "You have this nerve"), swap = you - .1;

  // How far along its history the animal is. In the end it grows by small steps.
  const pace = (works + .5 - old) / STEPS, step = clamp((t - old) / pace, 0, STEPS), n = Math.min(STEPS - 1, Math.floor(step));
  const back = rewind + .2, g = t < old
    ? through(t, [back, 3], [back + 2.5, 0], [m("neck") + .15, 0], [Math.max(necks + 1.5, sink + .3), 1.55], [hooked - .1, 2.05], [longer - .2, 2.05], [longer + 1.4, SHORT])
    : lerp(grown(n), grown(n + 1), ease(step - n, 0, .75));
  const chewing = 1 - ease(t, think - .5, .5) + during(t, whole + .6, dive + .4);
  const a = creature(pose(g), t, 0, chewing * clamp(g - 2));

  // The nerve is followed by a signal, slowly down, round the vessel, and quickly up again.
  const turn = turning(a);
  const u = glide(t, [leave, 0], [m("detour", "顺着脖子", "runs all the way down"), .05], [m("detour", "进了胸腔", "into the chest"), turn - .06], [m("detour", "底下绕个弯", "next to the heart"), turn], [climb, turn + .035], [arrive, 1]);
  const all: View = [32, a.ground - 272, .87], head: View = [152, -470, 3.1];
  const near = a.nerve.at(u - .014), far = a.nerve.at(u + .014), low = 13 * during(t, m("detour", "进了胸腔", "into the chest"), climb + 1, .9), ride: View = [(near[0] + far[0]) / 2 + 8, (near[1] + far[1]) / 2 + low, lerp(5, 2.6, ease(t, climb + .2, 1.6))];
  /** Holds the voice box still near the top of the frame, so that everything else is seen to leave it. */
  const hang = (zoom: number): View => [a.voice[0] - 20 / zoom, a.voice[1] + 76 / zoom, zoom];
  const hook = a.nerve.at(turn), grow: View = [66, a.ground - 330, 1.14], heads: View = [240, -466, 3], both: View = [268, -455, 2.15];
  const tried: View = [(a.brain[0] + a.voice[0]) / 2 + APART + 6, (a.brain[1] + a.voice[1]) / 2 + 3, 5.6];
  const [x, y, z] = t >= swap ? both : t < dive
    ? visit(t, [sound - .5, all], [sound + 1.5, head], [whole - .1, head], [whole + 1.9, all])
    : t < who + 1
      ? visit(t, [dive + .2, all], [leave - .1, ride], [arrive - .05, ride], [arrive + 1.5, all])
      : visit(t, [back, all], [back + 2.4, [-4, -285, 2.5]], [wire - .3, [-4, -285, 2.5]], [wire + 1, [82, -279, 4.7]], [m("neck") + .15, [82, -279, 4.7]],
        [necks + 1.2, hang(3)], [hooked - .3, hang(2.35)], [hooked + .8, [hook[0] + 13, hook[1] - 9, 6.4]], [stays - .3, [hook[0] + 13, hook[1] - 9, 6.4]], [stays + .7, hang(2.35)], [m("tall") - .3, hang(2.2)],
        [m("tall") + 1, grow], [redo - .1, grow], [redo + 1.4, heads], [cut + .5, heads], [cut + 1.6, tried]);
  const on = ([px, py]: P): P => [W / 2 + (px - x) * z, H / 2 + (py - y) * z];

  const surface = through(t, [back + .2, 570], [back + 2.3, -30], [m("neck") + .15, -30], [necks + 1.8, 570]);
  savanna(c, on([0, a.ground])[1], z, x);
  sea(c, t, surface);

  const clear = ease(t, dive + .1, 1.1), lit = ease(t, think, .35), voiced = ease(t, speak, .35);
  const flowing = t > back + 2 && t < redo + 30, round = (t - rewind) * lerp(.8, .42, clamp(g / 3)) % 1;
  const arrival = flowing ? Math.exp(-((round - .02) ** 2) * 90) + Math.exp(-((round - 1) ** 2) * 200) : 1;
  const o: Inside = { nerve: t < arrive ? u : 1, hint: .55 * during(t, leave - .4, arrive + .4), brain: lit, voice: Math.max(voiced * (t < rewind ? 1 : 0), .35 + .65 * arrival) * voiced, large: 1 + .45 * clamp((1.6 - z) / .7) * (1 - clear) };
  if (t >= leave && t < arrive) o.signals = [u];
  else if (flowing) o.signals = [round];

  // The same animal beside it, with the nerve laid anew.
  if (t > redo + .4 && t < swap) {
    const apart = lerp(APART + 170, APART, ease(t, redo + .4, 1.1)), dark = ease(t, between + .15, .5);
    faded(c, ease(t, redo + .4, .4), () => camera(c, x - apart, y, z, () => {
      skin(c, a, z, 1);
      inside(c, a, z, 1, { nerve: 1 - ease(t, redo + .9, cut - redo - .3), hint: .5, brain: 1, voice: 1 - dark, dark });
      relaid(c, a, z, t, ease(t, cut + .75, join - cut - .15), ease(t, join + .25, .4), dark);
    }));
  }
  camera(c, x, y, z, () => {
    skin(c, a, z, clear);
    inside(c, a, z, clear, o);
    faded(c, 1 - ease(surface, 540, -60), () => { if (z < 2.4 && g > 1.6) grass(c, t, a.ground); });
    const direct = ease(t, straight + .2, .55) * (1 - ease(t, dive + .1, .6)) + ease(t, hardly, .6) * (1 - ease(t, m("neck"), .4));
    link(c, a, z, direct, C.selfish);
  });

  // Marks on the frame: each generation a little taller than the last.
  const marks = during(t, old - .1, redo + .5, .5);
  if (marks > 0) {
    heights ??= Array.from({ length: STEPS + 1 }, (_, i) => { const a = creature(pose(grown(i)), 0); return a.ground - a.head(4, -14)[1]; });
    heights.forEach((h, i) => {
      const [mx, my] = on([214, a.ground - h]);
      faded(c, marks * ease(t, old + (i - .3) * pace, .25), () => {
        c.fillStyle = i > step - .5 ? C.ink : C.muted;
        c.fillRect(mx + 8, my - 1.5, i > step - .5 ? 64 : 44, 3);
      });
    });
    const [mx, my] = on([214, a.ground - heights[0]]);
    tr("一代一代", "generation|after generation").split("|").forEach((words, i) => say(c, words, mx + 8, my + 30 + 28 * i, { size: 24, weight: 600, align: "left", alpha: marks }));
  }

  if (t >= swap) {
    const [px, py] = on([both[0] + 26, both[1] - 119]);
    c.save();
    c.translate(px, py);
    c.scale(.98, .98);
    person(c, t, 1, ease(t, you + .4, 1.5), ease(t, you + .3, .5));
    c.restore();
    name(c, tr("你的这根神经", "your own nerve"), [px + .98 * 176, py + .98 * 336], -190, -66, ease(t, you + .6, .4), C.membrane);
  }
  words(c, t, m, a, on, u);
}

/** How far to the right the animal with the new nerve stands. */
const APART = 146;

/** The nerve laid anew, `k` of the way. It comes from both ends and the ends do not meet, so every signal is lost in the gap. */
function relaid(c: Pen, a: Creature, zoom: number, t: number, k: number, failed: number, dark: number) {
  if (k <= 0) return;
  const [p, q] = [a.brain, a.voice], dx = q[0] - p[0], dy = q[1] - p[1];
  const at = (u: number, off: number): P => [p[0] + dx * u - dy * off, p[1] + dy * u + dx * off];
  const down = route([at(.1, 0), at(.25, .04), at(.4, .02), at(.52, -.06), at(.6, -.15)]), up = route([at(.97, 0), at(.88, .04), at(.8, .1)]), w = 3.4 / zoom ** .55;
  for (const [way, grown] of [[down, k], [up, clamp(k * 2 - 1)]] as const) {
    if (grown <= 0) continue;
    const path = way.part(0, grown);
    c.lineCap = "round";
    line(c, path, wash(C.card, .92), w + 3 / zoom);
    line(c, path, way === up ? mix(C.membrane, mix(C.dead, C.ink, .2), dark) : C.membrane, w);
  }
  if (k < 1) return;
  const beat = t * .9 % 1, [x, y] = at(.7, -.03);
  if (beat < .8) spark(c, down, beat / .8, zoom);
  else faded(c, 1 - (beat - .8) / .2, () => { const [ex, ey] = down.at(1); dot(c, ex, ey, (4 + 40 * (beat - .8)) / zoom ** .75, C.membrane); });
  c.save();
  c.translate(x, y);
  c.scale(1 / zoom, 1 / zoom);
  ring(c, 0, 0, 44, 38, failed);
  c.restore();
}

/** The route that would be enough: straight from the brain to the voice box. */
function link(c: Pen, a: Creature, zoom: number, k: number, ink: string) {
  if (k <= .01) return;
  const [p, q] = [a.brain, a.voice], w = 3 / zoom ** .8, dash = 7 / zoom ** .85, e: P = [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];
  c.save();
  c.lineCap = "butt";
  for (const [colour, width, dashes] of [[C.card, w * 2.2, []], [ink, w, [dash, dash * .7]]] as const) {
    c.setLineDash([...dashes]);
    c.strokeStyle = colour;
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(...p);
    c.lineTo(...e);
    c.stroke();
  }
  c.restore();
}

/** A name beside its thing, with a thin leader. */
function name(c: Pen, text: string, [x, y]: P, dx: number, dy: number, alpha: number, color: string = C.ink) {
  if (alpha <= .01) return;
  faded(c, alpha, () => {
    const side = Math.sign(dx) || 1;
    for (const [ink, w] of [[C.paper, 4.5], [color, 1.6]] as const) drawn(c, `M${x} ${y}L${x + dx - side * 6} ${y + dy}`, 999, 1, ink, w);
    say(c, text, x + dx, y + dy, { size: 22, weight: 600, align: side > 0 ? "left" : "right", color });
  });
}

function words(c: Pen, t: number, m: Moments, a: Creature, on: (p: P) => P, u: number) {
  const dive = m("detour"), leave = m("detour", "它从脑子出发", "It leaves the brain"), rewind = m("fish", "回到鱼一样的祖先", "Go back to");
  const whole = m("giraffe", "可是在最高的", "But in the tallest"), brain = tr("脑", "Brain"), voice = tr("喉", "Voice box"), nerve = tr("神经", "Nerve"), pipe = tr("血管", "Blood vessel");
  const near = 1 - .5 * ease(t, whole, 1.8);
  name(c, brain, on(a.brain), -120 * near, -64 * near, during(t, m("giraffe", "脑子得给喉咙", "its brain has to"), dive + .3));
  name(c, voice, on(a.voice), 130, 84, during(t, m("giraffe", "喉咙发个信号", "its voice box"), whole + .3));
  // From afar both names stand on the open side, away from the choices.
  name(c, voice, on(a.voice), -64, 14, during(t, whole + 1.5, dive + .3));

  // The distance counts up in one place, clear of the animal.
  const count = during(t, leave - .3, rewind + .5);
  if (count > 0) {
    say(c, tr(`${(METRES * u).toFixed(1)} 米`, `${(METRES * u).toFixed(1)} m`), 840, 384, { size: 54, weight: 700, alpha: count, color: C.membrane });
  }
  const loop = during(t, m("detour", "在心脏旁边", "It loops under"), m("detour", "再一路爬回", "Then it climbs") + .5);
  name(c, tr("心脏", "Heart"), on([a.heart[0] + 8, a.heart[1] + 4]), 120, 40, loop);
  name(c, tr("大血管", "Big blood vessel"), on(a.vessel.at(.3)), -130, -60, loop);

  // The fish, then its descendants: the same parts keep their names.
  const fish = m("neck") + .3;
  name(c, nerve, on(a.nerve.at(.24)), 34, -178, during(t, m("fish", "这根神经", "This nerve") + .5, fish), C.membrane);
  name(c, tr("鳃", "Gills"), on(a.head(17, 12)), 150, 92, during(t, m("fish", "去鳃那边", "the gills") + .1, fish));
  name(c, pipe, on(a.vessel.at(.31)), -130, 84, during(t, m("fish", "正好从一根血管", "under a blood vessel"), fish));
  const sink = m("neck", "心脏往下移", "The heart moved"), hooked = m("neck", "神经勾在", "The nerve was hooked"), stays = m("neck", "喉咙却还在上面", "while the voice box"), end = m("tall") - .1;
  name(c, tr("心脏", "Heart"), on([a.heart[0] + 10, a.heart[1] + 6]), 124, -44, during(t, sink, hooked + .1));
  name(c, pipe, on(a.vessel.at(.46)), -110, -46, during(t, m("neck", "那根血管也跟着", "that blood vessel"), hooked + .1));
  name(c, nerve, on(a.nerve.at(turning(a) - .004)), -96, 74, during(t, hooked + .5, stays), C.membrane);
  name(c, voice, on(a.voice), 90, 44, during(t, stays + .2, end));

  const redo = m("tall", "要改走直路", "To make it straight"), you = m("tall", "你身上也有", "You have this nerve"), tried = during(t, redo + .95, m("tall", "神经和血管的走法", "change how both") + .9, .35);
  say(c, tr("旧线", "Old wire"), 214, 446, { size: 23, weight: 600, alpha: tried });
  say(c, tr("改走直路", "Straightened"), 652, 446, { size: 23, weight: 600, alpha: tried });
  const gap = m("tall", "中间哪一步", "If any step");
  say(c, tr("没接上", "not connected"), 304, 336, { size: 30, weight: 650, color: C.selfish, align: "right", alpha: during(t, gap + .4, you - .1, .3) });
}

// ---------- the answer to the hole ----------

const LEVEL = 322, SIZE = .95;

function answer(c: Pen, t: number, m: Moments) {
  const start = m("repair", "工程师", "An engineer"), stop = m("repair", "可以停工", "shut things down"), again = m("repair", "重来", "start over"), cannot = m("repair", "进化做不到", "Evolution can't"), so = m("repair", "所以", "That's why");
  const good = m("repair", "精巧得惊人", "astonishingly good"), hole = m("repair", "留着一个洞", "a hole in it");
  const apart = clamp((t - stop + .35) / 1.05), from = Math.max(again - .3, stop + .85), rebuilt = clamp((t - from) / 1);
  const live = Math.max(cannot + .1, from + 1.35), moved = t > live + .15;
  const close = so - .55, zoomed = ease(t, close, 1.75);
  c.drawImage(ground(), 0, 0, W, H);
  if (!moved) bridge(c, t, apart, rebuilt, through(t, [start - .5, 0], [stop - .3, .95], [from + .8, .95], [from + 3.4, 0]));
  else if (zoomed < 1) {
    // One creature swims, wades and walks through all of it. Its legs and body grow together.
    const x = 30 + 850 * clamp((t - live) / (so + 1.3 - live)), part = (a: number, b: number) => 2 * clamp((x - a) / (b - a));
    const g: Pose = { limb: part(185, 690), tail: part(225, 670), head: part(230, 720), body: part(205, 700) };
    const a = creature(g, t, clamp(g.limb * 1.3), 0, 1.5);
    const walk = ease(part(130, 560), .1, .8), slope = walk * .65 * Math.atan2(bed(x + 60) - bed(x - 60), 120);
    // It stands on the bed at x, leaning with the slope. The fish swims above it.
    const foot = lerp(-150, a.ground, walk), floor = lerp(398 + 135 * SIZE, bed(x), walk), cos = Math.cos(slope) * SIZE, sin = Math.sin(slope) * SIZE;
    const at = ([px, py]: number[]): P => [x + px * cos - (py - foot) * sin, floor + px * sin + (py - foot) * cos], e = at(a.eye);
    const z = 1.4 * (86 ** zoomed), aim = ease(t, close - .35, 1.1);
    const cx = lerp(x + 20, e[0], aim), cy = lerp(lerp(392, bed(x) - 128, clamp(g.body - .3)), e[1], aim);
    camera(c, cx, cy, z, () => {
      const reach = W / 2 / z;
      shore(c, t, cx - reach, cx + reach, LEVEL);
      c.save();
      c.translate(x, floor);
      c.rotate(slope);
      c.scale(SIZE, SIZE);
      c.translate(0, -foot);
      skin(c, a, z * SIZE, .1);
      heart(c, a.heart[0] - 9 * clamp(g.body), a.heart[1] - 5 * clamp(g.body), a.heart[2] * .9, t);
      c.restore();
    });
    if (zoomed > .3) faded(c, ease(zoomed, .42, .3), () => look(c, t, W / 2 + (e[0] - cx) * z, H / 2 + (e[1] - cy) * z, 4.6 * SIZE * z / 480, 0, 0));
  }
  if (zoomed >= 1) look(c, t, W / 2, H / 2, 4.6 * SIZE * 1.4 * 86 / 480 + .03 * ease(t, close + 1.75, 5), ease(t, Math.max(so + .9, good - 1), 1), ease(t, hole - .15, .8));
  ringed(c, t, hole);
}

const PUPIL = (t: number, view: number) => 128 + 62 * view + 2.5 * Math.sin(t * 1.3);

function ringed(c: Pen, t: number, hole: number) {
  const s = PUPIL(t, 1) / 115 * 1.12;
  ring(c, W / 2 + BLANK[0] * s, H / 2 + BLANK[1] * s, 42, 45, ease(t, hole + .5, .6));
}

/** Our own eye, looking at the giraffe it came all this way with. */
function look(c: Pen, t: number, x: number, y: number, k: number, view: number, hole: number) {
  eye(c, x, y, k, PUPIL(t, view), () => {
    c.scale(.4, .4);
    c.translate(-W / 2, -H / 2);
    savanna(c, 508, .87, 32);
    camera(c, 32, -272, .87, () => { skin(c, creature(pose(3), t, 0, 1), .87); grass(c, t, 0); });
  }, view, hole);
}
