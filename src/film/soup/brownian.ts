// A golden speck in a drop of water that turns for no reason, then the same turn with the
// water's molecules drawn in. Brown finds the dance in pollen, rock and the Sphinx;
// Einstein works out how far it should carry a speck, and Perrin measures it.
import { brushRandom, dot, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, camera, clamp, during, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import { tr } from "../../i18n";
import { BOX_H, BOX_W, MOLECULE, SPECK, record, type Run } from "./brownian-model";
import * as art from "./brownian-art";

type P = [number, number];

// ---------------------------------------------------------------- the recorded run

/** The second of the run at which the speck turns. This seed was chosen for one clean turn between two straight stretches. */
const TURN = 7.967, LAST = 13.9;
let recorded: Run | undefined;
function run() {
  if (recorded) return recorded;
  const random = brushRandom(2399);
  for (let i = 0; i < 9; i++) random();
  return recorded = record(random, 14);
}
/** Where the speck is, seen from the point where it turns. The run is shown in a mirror, so that it sets off to the right. */
const place = (s: number): P => {
  const [x, y] = run().speck(s), [a, b] = run().speck(TURN);
  return [a - x, y - b];
};
function trail(from: number, to: number) {
  const path = new Path2D();
  for (let s = from; s < to; s += 1 / 60) path.lineTo(...place(s));
  if (to > from) path.lineTo(...place(to));
  return path;
}
/** Every molecule near (x, y), in the speck's world. */
function molecules(s: number, x: number, y: number, reachX: number, reachY: number, see: (x: number, y: number, i: number) => void) {
  const [a, b] = run().speck(TURN);
  run().molecules(s, a - x, y + b, reachX, reachY, (u, v, i) => see(a - u, v - b, i));
}

/** Second `s` of the run for second `t` of the film: straight between stops, with the corners rounded off. */
function clock(t: number, stops: [number, number][], soft = .22) {
  const at = (t: number) => {
    const i = clamp(stops.findIndex(([q]) => q > t) < 0 ? stops.length - 1 : stops.findIndex(([q]) => q > t), 1, stops.length - 1);
    const [a, x] = stops[i - 1], [b, y] = stops[i];
    return lerp(x, y, clamp((t - a) / (b - a)));
  };
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += at(t + soft * (i / 4 - 1));
  return sum / 9;
}

/** The run as it is first seen, with the turn on the word. The speck needs a moment to reverse. */
const first = (t: number, m: Moments) => TURN + .22 + 1.3 * (t - m("speck", "就拐了个弯", "it turns"));

/** Move a camera [x, y, zoom] so that the eye flies evenly and keeps its goal in view. */
function fly(k: number, a: number[], b: number[]) {
  const z = a[2] * (b[2] / a[2]) ** k, far = (1 / z - 1 / b[2]) / (1 / a[2] - 1 / b[2]);
  return [b[0] + (a[0] - b[0]) * far, b[1] + (a[1] - b[1]) * far, z];
}

// ---------------------------------------------------------------- in the drop

const DROP = [0, 0, .05], NEAR = [-470, 90, .34], CLOSE = [-46, -32, 2];
const POLLEN = 560;

/** The drop and its pollen through a camera. Close in there is only clear water. */
function inDrop(c: Pen, t: number, [x, y, z]: number[], between?: () => void) {
  const clear = ease(Math.log(z), Math.log(.09), Math.log(4));
  if (clear < 1) camera(c, x, y, z, () => c.drawImage(art.drop(), -W * 10, -H * 10, W * art.DROP_SCALE, H * art.DROP_SCALE));
  faded(c, clear, () => c.drawImage(ground("water"), 0, 0, W, H));
  camera(c, x, y, z, () => {
    between?.();
    for (const [i, [gx, gy, size]] of art.GRAINS.entries()) {
      const r = POLLEN * size, px = gx * 20 + 26 * Math.sin(t * .5 + i * 2), py = gy * 20 + 30 * Math.sin(t * .4 + i);
      if (Math.abs(px - x) > W / 2 / z + 1.4 * r || Math.abs(py - y) > H / 2 / z + 1.4 * r) continue;
      c.save();
      c.translate(px, py);
      c.rotate(i * 1.3 + .06 * Math.sin(t * .3 + i));
      const side = r * 500 / 172;
      c.drawImage(art.pollen(), -side / 2, -side / 2, side, side);
      c.restore();
    }
  });
}

const find = (m: Moments) => m("unseen", "那就找", "So let's find");

/** The water that hits everything, drawn for a moment and gone again: nobody can see it. */
function unseen(c: Pen, t: number, m: Moments) {
  const start = m("unseen"), small = m("unseen", "太小了", "far too small"), nobody = m("unseen", "谁也看不见", "Nobody can see");
  const z = lerp(1.5, .8, ease(t, start, nobody - start + .8)), there = ease(t, start - .3, .7);
  c.drawImage(ground("water"), 0, 0, W, H);
  camera(c, 1720, 700, z, () => molecules(2 + 1.2 * (t - start), 1720, 700, W / 2 / z + 9, H / 2 / z + 9, (x, y, i) => {
    // They go one after another, until the water is only clear.
    const k = there * (1 - ease(t, nobody - .3 + .9 * ((i * .618) % 1), .7));
    if (k <= 0) return;
    c.globalAlpha = k * lerp(1, .8, ease(t, small, .5));
    art.molecule(c, x, y, i * 2.4 + 2.2 * Math.sin(3 * t + i), i % 3);
  }));
}

function speck(c: Pen, t: number, m: Moments) {
  const start = find(m), grains = m("speck"), golden = m("speck", "这颗金色", "this golden speck");
  const watch = m("speck", "盯住它", "Keep your eye");
  const s = Math.max(.2, first(t, m));
  const close = watch + .7, near = Math.min(grains + 1, golden - .1);
  const cam = t < close - 2.2 ? fly(ease(t, start + .5, near - start - .5), DROP, NEAR) : fly(ease(t, close - 2.2, 2.2), NEAR, CLOSE);
  // It drops out from between the spines, hangs beside the grain, then drifts to where the film will follow it.
  const out = golden - 1.1, path = place(s), free = ease(t, out, 1.3), k = ease(t, golden + .5, watch - golden + .1);
  const at: P = [lerp(lerp(-800, -330, free), path[0], k), lerp(lerp(120, 60, free) + 12 * Math.sin(t * 2.7), path[1], k)];
  inDrop(c, t, cam, () => {
    // A few more crumbs fall out with it.
    const rand = brushRandom(5);
    for (let i = 0; i < 11; i++) {
      const a = -1.15 + 2.3 * i / 10 + .2 * rand(), far = 230 + 380 * rand(), r = 9 + 13 * rand(), q = ease(t, out + .5 * rand(), 2.6);
      const d = POLLEN * (.8 + .1 * q) + far * q, wob = 9 * q;
      art.speck(c, -1140 + Math.cos(a) * d + wob * Math.sin(t * 3.1 + i * 2) + wob * Math.sin(t * 5.3 + i), 180 + Math.sin(a) * d + wob * Math.cos(t * 3.7 + i), r, i + .5 * Math.sin(t + i));
    }
    if (t > watch) line(c, trail(first(watch, m), s), wash(C.ink, .8), 1.6);
    art.speck(c, ...at, SPECK, spin(s));
  });
  const spot = (x: number, y: number): P => [W / 2 + (x - cam[0]) * cam[2], H / 2 + (y - cam[1]) * cam[2]];
  const [gx, gy] = spot(-1140, 180);
  say(c, tr("花粉", "Pollen"), gx, gy + 1.45 * POLLEN * cam[2] - 6, { size: 25, weight: 600, alpha: ease(t, near - .5, .4) * (1 - ease(t, close - 1.6, .4)) });
  const [hx, hy] = spot(...at), r = SPECK * cam[2];
  faded(c, 1 - ease(t, watch + 1.1, .5), () => ring(c, hx, hy, r + 17, r + 15, ease(t, golden - .1, .5)));
}
const spin = (s: number) => .5 * Math.sin(s * .9) + .25 * Math.sin(s * 2.3);

// ---------------------------------------------------------------- the same turn, with the water

/** `beyond` draws that many times the frame, for when all of it has to fill a round view. */
function water(c: Pen, t: number, m: Moments, beyond = 1) {
  const start = m("water"), left = m("water", "左边推一下", "A push from the left"), right = m("water", "右边也推一下", "a push from the right");
  const even = m("water", "大部分都抵消", "most of it cancels"), more = m("water", "有一边碰巧", "one side happens"), moves = m("water", "它就挪动", "the speck moves");
  // Back along its trail to before the turn, then the same run again, slow enough to see each hit.
  const was = Math.min(LAST, first(start, m)), stops: [number, number][] = [[start, was], [start + 1.1, TURN - 2.5], [more, TURN - .5], [moves, TURN + .12], [moves + 9, TURN + 5.6]];
  const s = clock(t, stops), rate = Math.max(.02, (clock(t + .05, stops) - clock(t - .05, stops)) / .1);
  const z = through(t, [start, 2], [start + 1.9, 1.02], [left - 1.5, 1.02], [left + .2, 1.9], [even + .6, 1.9], [more, 1.75]);
  const cx = through(t, [left - 1.5, -46], [left + .2, -62], [even + .6, -56], [more, -18]), cy = through(t, [left - 1.5, -32], [left + .2, -40], [even + .6, -34], [more, -26]);
  c.drawImage(ground("water"), 0, 0, W, H);
  const at = place(s);
  camera(c, cx, cy, z, () => {
    line(c, trail(first(m("speck", "盯住它", "Keep your eye"), m), was), wash(C.ink, .8 - .58 * ease(t, start + .2, .8)), 1.6);
    const shown = (t - start - .5) / 1.5;
    if (shown > 0) molecules(s, cx, cy, beyond * W / 2 / z + 9, beyond * H / 2 / z + 9, (x, y, i) => {
      // They come into view from the speck outwards.
      const k = clamp(3 * shown - 2 * Math.hypot(x - at[0], y - at[1]) / 520);
      if (k <= 0) return;
      c.globalAlpha = k;
      art.molecule(c, x, y, i * 2.4 + 1.6 * Math.sin(s * (1 + i % 5 * .5) + i), i % 3, MOLECULE * .96);
    });
    c.globalAlpha = 1;
    if (t > start + 1.1) line(c, trail(TURN - 2.5, s), C.ink, 2);
    art.speck(c, ...at, SPECK, spin(s));
    if (t > start + 1.4) hits(c, t, s, rate, at, { left, right, even, more, moves });
  });
  faded(c, ease(t, start + 1.6, .5) * (1 - ease(t, more - .4, .4)), () => {
    const text = tr("水分子画得比实际大得多", "Water molecules are drawn far too large"), look = { size: 27, weight: 600, halo: false };
    const wide = say(c, text, 0, 0, { ...look, alpha: 0 }), slip = new Path2D();
    slip.roundRect(48, 418, wide + 40, 54, 9);
    c.fillStyle = C.paper;
    c.fill(slip);
    line(c, slip, C.ink, 1.6);
    say(c, text, 68, 446, { ...look, align: "left" });
  });
}

/** Each hit on the speck presses for a moment. Hits that nothing balanced stay on when they decide the turn. */
function hits(c: Pen, t: number, s: number, rate: number, [x, y]: P, m: { left: number; right: number; even: number; more: number; moves: number }) {
  const pile = ease(t, m.more, .2);
  const onLeft = ease(t, m.left - .1, .2) * (1 - ease(t, m.right - .1, .2)), onRight = ease(t, m.right - .1, .2) * (1 - ease(t, m.even - .1, .3));
  for (const q of run().hits) {
    const age = (s - q.at) / rate;
    if (age < 0) break;
    const dx = -q.x, dy = q.y;
    const deciding = !q.paired && Math.abs(q.at - TURN) < .4 && dy > .2;
    const last = deciding && pile ? 1 - ease(t, m.moves + 1.5, .6) : 1 - clamp((age - .06) / .34);
    if (last <= 0) continue;
    const mine = Math.max(onLeft * +(dx < -.55), onRight * +(dx > .55)), other = Math.max(onLeft, onRight) * (1 - mine);
    const strong = deciding && pile > 0;
    c.globalAlpha = last * (1 - other) * (strong ? 1 : 1 - .85 * pile);
    art.wedge(c, x, y, dx, dy, (strong ? 14 : 10) + 7 * Math.min(2, q.push) + 7 * mine, strong ? 4.4 : 3.2 + 1.4 * mine, C.selfish);
  }
  c.globalAlpha = 1;
}

// ---------------------------------------------------------------- Brown

const SPOT: P = [752, 222], BIG = 164;
/** Where the three views end up, side by side under the places they came from. */
const ROW: P[] = [[170, 306], [480, 306], [790, 306]], SMALL = 118;

function brown(c: Pen, t: number, m: Moments) {
  const start = m("puzzled"), suspects = m("brown", "他怀疑", "He suspected");
  const grind = m("brown", "磨成粉", "ground up");
  const egypt = m("brown", "他甚至真的", "He even got hold"), chip = Math.max(egypt + 1.15, m("brown", "一小块碎石", "a chip from"));
  const all = m("brown", "只要够小", "If a thing is small");
  const life = t - m("speck");
  const pan = ease(t, grind - 1.5, 1.35) + ease(t, egypt - .35, 1.35), away = ease(t, all - .3, 1.7);
  const zoom = 1 / (1 + 2 * away), cx = lerp(W / 2 + W * pan, 1.5 * W, away), cy = lerp(H / 2, H * 1.5 + 2, away);
  c.drawImage(ground(), 0, 0, W, H);
  camera(c, cx, cy, zoom, () => {
    const seen = (i: number) => Math.abs((i + .5) * W - cx) < W * (.5 + .5 / zoom);
    if (seen(0)) {
      c.drawImage(art.study(), 0, 0, W, H);
      c.save();
      // He breathes, and shifts a little to see better.
      c.translate(0, 1.1 * Math.sin(t * 1.5));
      c.drawImage(art.brown(), 0, 0, W, H);
      c.restore();
      c.drawImage(art.microscope(), 0, 0, W, H);
      c.save();
      c.translate(250, 420);
      c.rotate(.006 * Math.sin(t * 2.1));
      c.translate(-250, -420);
      c.drawImage(art.arm(), 0, 0, W, H);
      c.restore();
    }
    if (seen(1)) {
      c.save();
      c.translate(W, 0);
      c.drawImage(art.bench(), 0, 0, W, H);
      const blows = [grind + .15, grind + .95, grind + 1.75], broken = ease(t, blows[0], .12) * .5 + ease(t, blows[1], .12) * .3 + ease(t, blows[2], .12) * .2;
      art.rock(c, broken);
      
      heap(c, 430, 446, clamp((t - blows[0] - .15) / 2.4));
      c.save();
      c.beginPath();
      c.rect(0, 0, W, H);
      c.clip();
      c.translate(-470 * (1 - ease(t, grind - .9, .6)), 0);
      art.hammer(c, swing(t, blows));
      c.restore();
      blows.forEach((b, i) => art.chips(c, 455, 258, t - b, "rock", 7 + i, 436));
      c.restore();
    }
    if (seen(2)) {
      c.save();
      c.translate(2 * W, 0);
      c.drawImage(art.giza(), 0, 0, W, H);
      art.chips(c, 500, 330, t - chip, "sphinx", 19, 404, 14);
      c.restore();
    }
    // Three pictures, with paper between them whenever two are in view.
    const gap = 8 * Math.min(1, 6 * Math.abs(cx / W - .5 - Math.round(cx / W - .5)) + away);
    c.fillStyle = C.paper;
    for (const i of [1, 2]) c.fillRect(i * W - gap, -9, 2 * gap, H + 18);
  });

  const kinds: art.Kind[] = ["pollen", "rock", "sphinx"], arrive = [-9, grind + .5, chip + .5];
  const names = [tr("花粉", "Pollen"), tr("石头", "Rock"), tr("狮身人面像", "The Sphinx")];
  const open = ease(t, start, 1.5);
  kinds.forEach((kind, i) => {
    const wx = W / 2 + (SPOT[0] + i * W - cx) * zoom, wy = H / 2 + (SPOT[1] - cy) * zoom;
    let x = lerp(wx, ROW[i][0], away), y = lerp(wy, ROW[i][1], away), r = lerp(BIG, SMALL, away);
    if (!i) {
      r += 14 * ease(t, suspects, .7) * (1 - away);
      x = lerp(W / 2, x, open);
      y = lerp(H / 2, y, open);
      r = lerp(580, r, open);
    }
    if (x < -r - 20 || x > W + r + 20) return;
    art.eyepiece(c, x, y, r, () => {
      if (!i && open < 1) {
        // The last view of the speck shrinks into the eyepiece.
        faded(c, 1 - ease(t, start + .2, .9), () => {
          c.translate(x, y);
          c.scale(lerp(1, .5, open), lerp(1, .5, open));
          c.translate(-W / 2, -H / 2);
          water(c, t, m, 2.2);
        });
      }
      const amount = i ? clamp((t - arrive[i]) / (i === 1 ? 1.6 : 1.1)) : ease(t, start + .5, .1);
      faded(c, i ? 1 : ease(t, start + .5, .8), () => art.dust(c, kind, x, y, r, life, amount));
    });
    say(c, names[i], x, y + r + 29, { size: 26, weight: 600, alpha: away * ease(t, all + .7 + i * .15, .4) });
  });
  // The chip itself crosses over into the drop under the lens.
  const go = clamp((t - chip) / .6);
  if (go > 0 && go < 1) art.fragment(c, lerp(500, SPOT[0] - 20, go), lerp(328, 84, go) - 60 * Math.sin(Math.PI * go), 15 - 5 * go, 5 * go);
  say(c, tr("罗伯特·布朗，1827 年", "Robert Brown, 1827"), SPOT[0] - W * pan, 440, { size: 27, weight: 600, color: C.paper, halo: false, alpha: ease(t, m("brown") + .1, .5) * (1 - away) });
}
const swing = (t: number, blows: number[]) => {
  const up = -.52;
  for (const b of blows) {
    // A slow lift, a fast blow, a short rebound.
    if (t < b - .16) return through(t, [b - .75, b === blows[0] ? up + .1 : 0], [b - .2, up]);
    if (t < b) return lerp(up, 0, ((t - b + .16) / .16) ** 2);
    if (t < b + .16) return -.05 * Math.sin(Math.PI * (t - b) / .16);
  }
  return through(t, [blows[2] + .3, 0], [blows[2] + 1.1, -.3]);
};
/** Powder gathering below the rock. */
function heap(c: Pen, x: number, y: number, k: number) {
  if (k <= 0) return;
  const rand = brushRandom(12), grey = mix(C.dead, C.ink, .35);
  for (let i = 0; i < 1100 * k; i++) {
    const a = rand() + rand() + rand() - 1.5, h = 34 * (1 - Math.abs(a) / 1.1) * rand();
    if (h >= 0) dot(c, x + 92 * a, y - h + 4 * rand(), .9 + 1.5 * rand(), i % 4 ? grey : mix(grey, C.paper, .5));
  }
}

// ---------------------------------------------------------------- Einstein and Perrin

const STEPS = 130, CROWD = 26, SPREAD = 112;
/** Paths of many specks from one point. After the whole time they are, typically, SPREAD away. */
const walks = (() => {
  const rand = brushRandom(424);
  for (let i = 0; i < 9; i++) rand();
  const kick = () => (rand() + rand() + rand() - 1.5) * 2 * SPREAD / Math.sqrt(2 * STEPS);
  const all = Array.from({ length: 9 * CROWD }, () => {
    const p: P[] = [[0, 0]];
    for (let i = 0; i < STEPS; i++) p.push([p[i][0] + kick(), p[i][1] + kick()]);
    return p;
  });
  // Follow one that is a typical distance away the whole time, and ends up and to the right.
  const far = (p: P[]) => p.reduce((sum, q, i) => sum + Math.abs(Math.hypot(...q) - 1.12 * SPREAD * Math.sqrt(i / STEPS)), 0) / STEPS + (p[STEPS][0] > 50 && p[STEPS][1] < 0 && Math.hypot(...p[STEPS]) > SPREAD ? 0 : 999);
  const hero = all.reduce((a, b) => far(b) < far(a) ? b : a);
  return [hero, ...all.slice(0, CROWD).filter(p => p !== hero)];
})();
const tip = (p: P[], k: number): P => {
  const at = clamp(k) * STEPS, i = Math.min(STEPS - 1, Math.floor(at));
  return [lerp(p[i][0], p[i + 1][0], at - i), lerp(p[i][1], p[i + 1][1], at - i)];
};
const walked = (p: P[], k: number) => {
  const path = new Path2D();
  for (let i = 0; i <= clamp(k) * STEPS; i++) path.lineTo(...p[i]);
  path.lineTo(...tip(p, k));
  return path;
};

/** Perrin's own table: seconds, and how far his grains had moved in one direction, in thousandths of a millimetre (root mean square). */
const MEASURED: P[] = [[30, 6.71], [60, 9.3], [90, 11.83], [120, 13.96]];
const AXES = { x: 556, y: 412, w: 340, h: 312, seconds: 132, far: 15.6 };
const plot = (seconds: number, far: number): P => [AXES.x + AXES.w * seconds / AXES.seconds, AXES.y - AXES.h * far / AXES.far];
const predicted = (seconds: number) => 1.24 * Math.sqrt(seconds);

function einstein(c: Pen, t: number, m: Moments) {
  const start = m("einstein"), asks = m("einstein", "爱因斯坦想", "Einstein asked"), really = m("einstein", "要是水真的", "If water really is");
  const far = m("einstein", "撞出去多远", "how far should"), solved = m("einstein", "他算了出来", "He worked it out");
  const perrin = m("einstein", "佩兰拿", "Jean Perrin"), match = m("einstein", "对上了", "it matched"), atom = m("einstein", "世界上有原子", "believed in atoms");
  // The graph stays to be read until the great statement needs the whole frame.
  const leave = atom - .9;
  const [fx, fy] = ROW[0], open = ease(t, start, 1.4), aside = ease(t, far - .5, 1.3) * (1 - ease(t, leave - .1, 1.1));
  const x = lerp(lerp(fx, W / 2, open), 268, aside), y = lerp(lerp(fy, H / 2, open), 252, aside), r = lerp(lerp(SMALL, 580, open), 206, aside);
  if (t < start + 1.5) brown(c, t, m);
  else c.drawImage(ground(), 0, 0, W, H);
  const scale = lerp(2.5, 1, ease(t, far - .5, 1.3)), hero = ease(t, start + .4, 1), done = 1 - ease(t, leave, .6);
  const again = t > perrin - .1, steady = (a: number, over: number) => clamp((t - a) / over);
  const measure = steady(perrin + .1, match + .1 - perrin), crowd = again ? measure : steady(far, solved + .4 - far);
  const scope = () => art.eyepiece(c, x, y, r, () => {
    faded(c, 1 - ease(t, start + .2, .9), () => art.dust(c, "pollen", x, y, r, t - m("speck")));
    if (t > leave) atoms(c, t, m, [x + tip(walks[0], 1)[0], y + tip(walks[0], 1)[1]]);
    c.translate(x, y);
    imagined(c, t, clamp((t - really) / 1.1) * (1 - ease(t, far - .2, .7)));
    c.scale(scale, scale);
    const own = again ? measure : steady(start + .5, far - .4 - start);
    faded(c, hero * done, () => {
      for (const p of walks.slice(1)) {
        if (crowd <= 0) break;
        line(c, walked(p, crowd), wash(mix(C.ink, C.membrane, .5), .34), .9);
      }
      if (crowd > 0) walks.slice(1).forEach((p, i) => {
        const [px, py] = tip(p, crowd);
        art.speck(c, px + .9 * Math.sin(9 * t + 2 * i), py + .9 * Math.cos(11 * t + 3 * i), 5.2);
      });
      line(c, walked(walks[0], own), C.ink, lerp(1, 1.8, aside));
      dot(c, 0, 0, lerp(2.8, 4.5, aside), C.ink);
      const [hx, hy] = tip(walks[0], own);
      // Einstein's typical distance, growing as the specks spread.
      if (again) faded(c, ease(t, perrin, .3), () => {
        c.beginPath();
        c.arc(0, 0, Math.max(2, SPREAD * Math.sqrt(measure)), 0, 7);
        c.setLineDash([7, 6]);
        c.strokeStyle = C.selfish;
        c.lineWidth = 2.4;
        c.stroke();
        c.setLineDash([]);
      });
      faded(c, ease(t, far + .1, .3) * (1 - ease(t, perrin - .4, .4)), () => ruler(c, hx, hy, ease(t, far + .1, .8)));
      if (t <= leave) art.speck(c, hx, hy, 11, spin(t));
    });
  });
  if (t <= leave) scope();
  graph(c, t, { solved, perrin, match, measure, from: (k: number): P => [x + SPREAD * Math.sqrt(k), y] });
  say(c, tr("爱因斯坦，1905 年", "Einstein, 1905"), 56, 52, { size: 28, weight: 700, align: "left", alpha: ease(t, asks, .5) * (1 - ease(t, far - .5, .4)) });
  say(c, tr("让·佩兰，1908", "Jean Perrin, 1908"), AXES.x + AXES.w / 2, 50, { size: 28, weight: 700, alpha: ease(t, perrin - .1, .4) * (1 - ease(t, leave, .4)) });
  // At the end the view through the microscope opens up over everything.
  if (t > leave) scope();
}

/** Molecules as an idea, before anyone could be sure: outlines only. */
function imagined(c: Pen, t: number, k: number) {
  if (k <= 0) return;
  const path = new Path2D(), rand = brushRandom(66), [hx, hy] = walks[0][0];
  for (let row = -8; row <= 8; row++) for (let col = -14; col <= 14; col++) {
    const x = (col + (row % 2) / 2 + .22 * rand()) * 38 + 5 * Math.sin(t * 2 + row * 3 + col), y = (row + .2 * rand()) * 36 + 5 * Math.cos(t * 2.3 + col * 2);
    if (rand() > k * 1.4 - .4 * Math.hypot(x - hx, y - hy) / 560) continue;
    path.moveTo(x + 13, y);
    path.arc(x, y, 13, 0, 7);
  }
  c.save();
  c.setLineDash([4, 4.2]);
  faded(c, ease(k, 0, .4), () => line(c, path, wash(C.membrane, .75), 1.7));
  c.restore();
}

function ruler(c: Pen, x: number, y: number, k: number) {
  const long = Math.hypot(x, y) * k, side = -1;
  c.save();
  c.rotate(Math.atan2(y, x));
  c.fillStyle = wash(C.paper, .94);
  c.strokeStyle = C.ink;
  c.lineWidth = 1.6;
  c.beginPath();
  c.rect(0, side * 7, long, side * 25);
  c.fill();
  c.stroke();
  for (let i = 0; i * 7 < long - 2; i++) line(c, `M${i * 7} ${side * 7}v${side * (i % 5 ? 7 : 13)}`, C.ink, 1.3);
  line(c, `M0 0H${long}`, C.selfish, 2.6);
  c.restore();
}

function graph(c: Pen, t: number, m: { solved: number; perrin: number; match: number; measure: number; from: (k: number) => P }) {
  const shown = ease(t, m.solved - .5, .6);
  if (shown <= 0) return;
  const { x, y, w, h } = AXES;
  faded(c, shown, () => {
    line(c, `M${x} ${y - h - 8}V${y}H${x + w + 8}`, C.ink, 2);
    line(c, `M${x - 6} ${y - h}L${x} ${y - h - 10}L${x + 6} ${y - h}M${x + w} ${y - 6}L${x + w + 10} ${y}L${x + w} ${y + 6}`, C.ink, 2);
    for (const [s] of MEASURED) line(c, `M${plot(s, 0)[0]} ${y}v7`, C.ink, 1.6);
    say(c, tr("时间", "Time"), x + w - 4, y + 30, { size: 23, weight: 600, align: "right" });
    say(c, tr("离起点多远", "Distance from the start"), x + 14, y - h - 2, { size: 23, weight: 600, align: "left" });
  });
  const under = new Path2D(), curve = new Path2D(), k = ease(t, m.solved, 1);
  under.moveTo(...plot(0, 0));
  for (let i = 0; i <= 90; i++) {
    const p = plot(128 * (i / 90) ** 2, predicted(128 * (i / 90) ** 2));
    curve.lineTo(...p);
    under.lineTo(...p);
  }
  under.lineTo(...plot(128, 0));
  c.save();
  c.beginPath();
  c.rect(x - 4, 0, (w + 24) * k, H);
  c.clip();
  c.fillStyle = wash(C.membrane, .13);
  c.fill(under);
  line(c, curve, mix(C.membrane, C.ink, .3), 3.4);
  c.restore();
  say(c, tr("爱因斯坦算的", "Einstein's prediction"), ...labelAt(66, 56), { size: 24, weight: 600, color: mix(C.membrane, C.ink, .45), align: "left", alpha: ease(t, m.solved + .5, .4) });
  MEASURED.forEach(([s, far]) => {
    // Each distance is taken from the circle of specks and set down on the graph.
    const when = m.perrin + .1 + (m.match + .1 - m.perrin) * s / 120, q = ease(t, when - .1, .4);
    if (t < when - .1) return;
    const [ax, ay] = m.from(s / 120), [bx, by] = plot(s, far), glad = 1 + .5 * during(t, m.match, m.match + .7, .3);
    dot(c, lerp(ax, bx, q), lerp(ay, by, q) - 40 * Math.sin(Math.PI * q), 10.5 * glad, C.ink);
    dot(c, lerp(ax, bx, q), lerp(ay, by, q) - 40 * Math.sin(Math.PI * q), 8 * glad, C.selfish);
  });
  say(c, tr("佩兰量的", "Perrin's measurements"), ...labelAt(66, 92), { size: Number(tr("24", "23")), weight: 600, color: C.selfish, align: "left", alpha: ease(t, m.perrin + .3, .4) });
}
/** Below the curve, `down` from where it is at that second. */
const labelAt = (seconds: number, down: number): P => {
  const [x, y] = plot(seconds, predicted(seconds));
  return [x - 78, y + down + 26];
};

/** The water around the speck comes apart into molecules: first the idea of them, then the things themselves, as far as one can see. */
function atoms(c: Pen, t: number, m: Moments, from: P) {
  const atom = m("einstein", "世界上有原子", "believed in atoms");
  const leave = atom - .9, s = 3 + .3 * (t - leave), [x, y] = place(3), at = place(s);
  const z = through(t, [atom + .5, 2.5], [atom + 2.4, .85]);
  const grown = ease(t, leave, 1.1), thought = clamp((t - atom + .6) / .8), real = clamp((t - atom + .1) / 1.1);
  const tiles = z < W / BOX_W ? 1 : 0, outlines = new Path2D(), solid: [number, number, number, number][] = [];
  const put = (px: number, py: number, i: number) => {
    if (Math.abs(px - x) > W / 2 / z + 9 || Math.abs(py - y) > H / 2 / z + 9) return;
    const far = Math.hypot(px - at[0], py - at[1]) * z / 560;
    if (3 * thought - 2 * far <= (i * 7 % 10) / 10) return;
    const k = clamp(3.2 * real - 2.2 * far);
    if (k > 0) solid.push([px, py, i, k]);
    if (k < 1) outlines.moveTo(px + 5, py), outlines.arc(px, py, 5, 0, 7);
  };
  camera(c, x, y, z, () => {
    for (let a = -tiles; a <= tiles; a++) for (let b = -tiles; b <= tiles; b++) {
      molecules(s, x, y, BOX_W, BOX_H, (px, py, i) => put(px + a * BOX_W, py + b * BOX_H, i));
      // The run has room for one speck. In its copies on either side, water takes the speck's place.
      for (let i = 1; (a || b) && i < 11; i++) put(at[0] + a * BOX_W + 10.6 * Math.sqrt(i) * Math.cos(i * 2.4), at[1] + b * BOX_H + 10.6 * Math.sqrt(i) * Math.sin(i * 2.4), i);
    }
    c.save();
    c.setLineDash([2.2, 1.9]);
    line(c, outlines, wash(C.membrane, .75), 1);
    c.restore();
    for (const [px, py, i, k] of solid) {
      c.globalAlpha = k;
      art.molecule(c, px, py, i * 2.4 + 1.2 * Math.sin(s * 3 + i), i % 3);
    }
    c.globalAlpha = 1;
  });
  const own: P = [W / 2 + (at[0] - x) * z, H / 2 + (at[1] - y) * z];
  art.speck(c, lerp(from[0], own[0], grown), lerp(from[1], own[1], grown), lerp(11, SPECK * z, grown), spin(t));
}

export function paint(c: Pen, t: number, m: Moments) {
  const look = find(m) - .2;
  if (t < look + .9) unseen(c, t, m);
  if (t < m("water")) faded(c, ease(t, look, .9), () => speck(c, t, m));
  else if (t < m("puzzled")) water(c, t, m);
  else if (t < m("einstein")) brown(c, t, m);
  else einstein(c, t, m);
}
