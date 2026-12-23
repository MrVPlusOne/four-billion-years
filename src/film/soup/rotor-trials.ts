// Two dozen rotors without a head, each a real run of the course's model, and
// one dial for how far they have turned on average.
import { crowd, proton, ringFromAbove } from "../membrane";
import { sheet, slate } from "../membrane-art";
import { attempt, netSteps, type Outside } from "../../sims/turbine-model";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, W, cached, clamp, ease, faded, lerp, mix, say } from "../kit";
import { lang, tr } from "../../i18n";
import { pool } from "./rotor-art";

const TURN = 2 * Math.PI, ROTORS = 24, TRIES = 112;

/** Net eighths of a turn of every rotor after every try. All three runs roll the same dice. */
const runs = (() => {
  const random = brushRandom(7590);
  for (let i = 0; i < 9; i++) random();
  const rolls = Array.from({ length: ROTORS * TRIES }, () => Math.floor(random() * 8));
  return (outside: Outside) => Array.from({ length: ROTORS }, (_, i) => {
    const net = [0];
    for (let n = 0, stop = 0; n < TRIES; n++) net.push(netSteps(stop = attempt(stop, outside, rolls[i * TRIES + n])));
    return net;
  });
})();
const results = new Map<Outside, number[][]>();
function net(outside: Outside, i: number, tries: number) {
  if (!results.has(outside)) results.set(outside, runs(outside));
  const path = results.get(outside)![i], n = clamp(Math.floor(tries), 0, TRIES), part = clamp((tries - n) / .8);
  return lerp(path[n], path[Math.min(TRIES, n + 1)], part * part * (3 - 2 * part)) / 8;
}

/** One stretch of the simulation: how many of the eight protons are outside, and when it runs. */
export interface Trial { outside: Outside; from: number; to: number }

const forward = () => C.membrane, back = () => "#8f3f96";
const COLS = 6, GAP_X = 87, GAP_Y = 98, R = 40, X0 = 92, Y0 = 118;
const spot = (i: number): [number, number] => [X0 + i % COLS * GAP_X, Y0 + Math.floor(i / COLS) * GAP_Y];
/** The rotor that the picture draws back from, and how large its drawn ring is. */
export const FIRST = { at: spot(8), size: 36 };

/** How far one has turned, like a clock: to the right for forward, to the left for back, a deeper colour for each full turn. */
function face(c: Pen, x: number, y: number, r: number, turns: number, large = false) {
  const ink = turns < 0 ? back() : forward(), full = Math.floor(Math.abs(turns)), part = Math.abs(turns) - full;
  const depth = [mix(ink, C.paper, .12), mix(ink, C.ink, .3), mix(ink, C.ink, .55)];
  // Even a little way round already takes the colour of its direction.
  dot(c, x, y, r, full ? depth[Math.min(full, 3) - 1] : mix(C.paper, ink, .36 * clamp(Math.abs(turns) * 8)));
  c.beginPath();
  c.moveTo(x, y);
  c.arc(x, y, r, -TURN / 4, -TURN / 4 + Math.sign(turns) * part * TURN, turns < 0);
  c.closePath();
  c.fillStyle = depth[Math.min(full, 2)];
  c.fill();
  c.beginPath();
  c.arc(x, y, r, 0, TURN);
  c.lineWidth = large ? 3 : 2.2;
  c.strokeStyle = mix(slate, C.ink, .6);
  c.stroke();
  // Where it began, and where it is now.
  line(c, `M${x} ${y - r}v${r * .2}`, C.ink, large ? 3 : 2.4);
  const a = turns * TURN - TURN / 4;
  line(c, `M${x} ${y}L${x + r * .97 * Math.cos(a)} ${y + r * .97 * Math.sin(a)}`, C.ink, large ? 5 : 4);
}

function small(c: Pen, x: number, y: number, turns: number) {
  face(c, x, y, R, turns);
  c.save();
  c.translate(x, y);
  c.rotate(turns * TURN);
  c.scale(1.3, 1.3);
  sheet(c, "rotor-small", [-15, -15, 15, 15], (p, pen) => {
    const ring = new Path2D();
    for (let i = 0; i <= 96; i++) {
      const b = i * TURN / 96, r = 12.4 + 1.3 * Math.cos(8 * b);
      ring.lineTo(r * Math.cos(b), r * Math.sin(b));
    }
    line(p, ring, mix(slate, C.ink, .7), 2 * pen(1.6));
    fill(p, ring, mix(slate, C.paper, .35));
    p.save();
    p.clip(ring);
    bloom(p, 4, 5, 11, 8, slate, .6, 5);
    p.restore();
    grain(p, ring, .4);
    dot(p, 0, 0, 5.6, mix(slate, C.ink, .7));
    dot(p, 0, 0, 4.6, mix(C.oil, C.paper, .55));
    for (let i = 0; i < 8; i++) dot(p, 9.4 * Math.cos(i * TURN / 8), 9.4 * Math.sin(i * TURN / 8), 1.7, i % 7 ? C.proton : C.card);
  });
  c.restore();
}

const PANEL = { x: 592, y: 26, w: 326, h: 448, top: 128, low: 372 };
const DIAL = { x: 702, y: 262, r: 86 };
const outer = crowd(12, 7, { x0: 716, y0: 50, x1: 896, y1: 104 }), inner = crowd(19, 7, { x0: 716, y0: 396, x1: 896, y1: 450 });

/** The whole table of rotors at second `t`. `aside` fades what is not a rotor. */
export function table(c: Pen, t: number, trials: Trial[], aside: number) {
  const now = Math.max(0, trials.filter(trial => t >= trial.from - .5).length - 1);
  const { outside, from, to } = trials[now];
  // Between two runs every hand goes back to the top.
  const rewind = now ? 1 - ease(t, from - .5, .45) : 0;
  const last = trials[now - 1];
  const turns = (i: number) => rewind > 0 ? net(last.outside, i, TRIES) * rewind : net(outside, i, TRIES * (t - from) / (to - from));
  let mean = 0;
  for (let i = 0; i < ROTORS; i++) {
    const v = turns(i);
    mean += v / ROTORS;
    small(c, ...spot(i), v);
  }
  faded(c, aside, () => {
    say(c, tr("模拟 · 24 台", "Simulation · 24 rotors"), X0 + 2.5 * GAP_X, 46, { size: 25, weight: 650, halo: false });
    panel(c, t, trials, now, mean);
  });
}

function panel(c: Pen, t: number, trials: Trial[], now: number, mean: number) {
  const { x, y, w, h, top, low } = PANEL;
  c.drawImage(cached("panel", () => plate(W, 540, p => {
    const all = new Path2D(), band = new Path2D();
    all.roundRect(x, y, w, h, 12);
    band.rect(x, top, w, low - top);
    p.save();
    p.clip(all);
    p.drawImage(pool("out"), 0, 0, W, 540);
    p.save();
    p.beginPath();
    p.rect(x, 250, w, 300);
    p.clip();
    p.drawImage(pool("in"), 0, 0, W, 540);
    p.restore();
    fill(p, band, mix(C.oil, C.paper, .72));
    p.save();
    p.clip(band);
    bloom(p, 640, 330, 150, 60, C.oil, .16, 8);
    bloom(p, 860, 170, 130, 50, C.oil, .12, 18);
    grain(p, band, .3);
    p.restore();
    for (const [edge, s] of [[top, 1], [low, -1]]) for (let i = 0; i < 24; i++) {
      const px = x + 7 + i * 13.6;
      line(p, `M${px - 2} ${edge}q-2 ${7 * s} 0 ${15 * s}M${px + 2} ${edge}q3 ${7 * s} 0 ${15 * s}`, mix(C.oil, C.ink, .3), 1.8);
      dot(p, px, edge, 6.6, mix(C.membrane, C.ink, .5));
      dot(p, px, edge, 5.2, mix(C.membrane, C.paper, .25));
    }
    p.restore();
    line(p, all, C.inkSoft, 1.6);
  })), 0, 0, W, 540);
  // A proton that is taken from one side comes up on the other.
  const count = (o: Outside, i: number) => Number(i < o);
  const k = now ? ease(t, trials[now].from - .5, .6) : 1, before = trials[Math.max(0, now - 1)].outside, after = trials[now].outside;
  for (const [spots, held] of [[outer(t), (i: number, o: Outside) => count(o, i)], [inner(t), (i: number, o: Outside) => count(8 - o as Outside, i)]] as const) {
    spots.forEach(([px, py], i) => {
      const here = lerp(held(i, before), held(i, after), k);
      if (here > .02) faded(c, here, () => proton(c, px, py, 14.5 * (.6 + .4 * here)));
    });
  }
  say(c, tr("外面", "Outside"), 646, 77, { size: 22, weight: 600, halo: false });
  say(c, tr("里面", "Inside"), 646, 423, { size: 22, weight: 600, halo: false });
  face(c, DIAL.x, DIAL.y, DIAL.r, mean, true);
  ringFromAbove(c, DIAL.x, DIAL.y, 104, { turn: mean + 1 / 16, slots: [1, 1, 1, 0, 0, 1, 1, 1] });
  const shown = Math.abs(mean) < .05 ? 0 : mean, ink = shown ? mix(shown < 0 ? back() : forward(), C.ink, .15) : C.ink;
  say(c, tr("平均", "Average"), 855, 194, { size: 22, weight: 600, halo: false });
  say(c, (shown > 0 ? "+" : shown < 0 ? "−" : "") + Math.abs(shown).toFixed(shown ? 1 : 0), 855, 246, { size: 50, weight: 700, color: ink, halo: false });
  say(c, tr("圈", Math.abs(shown) === 1 ? "turn" : "turns"), 855, 296, { size: 22, weight: 600, halo: false });
  say(c, tr("后退", "back"), DIAL.x - (lang() === "zh" ? 46 : 54), 157, { size: 26, weight: 650, color: mix(back(), C.ink, .2) });
  say(c, tr("前进", "forward"), DIAL.x + (lang() === "zh" ? 46 : 68), 157, { size: lang() === "zh" ? 26 : 25, weight: 650, color: mix(forward(), C.ink, .2) });
}
