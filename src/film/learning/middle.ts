// A longitudinal cut through a bare nerve fibre. Watch it twice, first at
// speed and then close enough to see the catch on the inside of the gate.
import { tr } from "../../i18n";
import { neuron } from "../cells";
import { sodium as sodiumIon } from "./synapse";
import { DT, LAST, SPAN, WIDTH, record, type Trial } from "../../sims/cable-model";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, camera, clamp, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { leakGap, leakGate, leakSize, membrane } from "../membrane";

const middle = record(null, [{ site: 3, start: 0 }]);
const ends = record(null, [{ site: 0, start: 0 }, { site: 6, start: 0 }]);
const X = (i: number) => 480 + (i - 3) * 128;
const Y = 205, thickness = 65, size = leakSize(thickness), breadth = 1.3;
const gaps = middle.sites.map((_, i) => leakGap(X(i), thickness * breadth));
const sin = Math.sin, cos = Math.cos;

function moments(m: Moments) {
  const r = (zh: string, en: string) => m("refractory", zh, en);
  return {
    nerve: m("middle", "拿一根神经", "Take a nerve"),
    place: m("middle", "在正中间", "and give it a small shock"),
    // The stage finishes putting the fibre back in the centre.
    shock: m("refractory") + .38,
    why: r("为什么不会弹回来", "Why doesn't it bounce back"),
    open: r("一扇门开过以后", "once a gate has opened"),
    lock: r("会先锁上一小会儿", "it locks for a moment"),
    push: r("怎么推也推不动", "no amount of pushing"),
    behind: r("每一道消息身后", "behind each message"),
    trail: r("都跟着一小段", "there's always a short stretch"),
    ahead: r("它只能往前", "It can go forward"),
    back: r("没法回头", "but it can't turn around"),
    both: r("要是两头同时", "And what if you give both ends"),
    two: r("两个消息", "Two messages"),
    meet: r("撞在一起", "and meet"),
    blocked: r("前面都是刚锁上的门", "In front of each of them"),
    gone: r("就都没了", "And they're both gone"),
    end: m("oneway"),
  };
}
type When = ReturnType<typeof moments>;

// Read the recording at a steady rate between the spoken events. Interpolate
// the samples even when only a few model ticks pass in a second of film.
function clock(t: number, ...stops: [number, number][]) {
  for (let i = 1; i < stops.length; i++) {
    const [a, u] = stops[i - 1], [b, v] = stops[i];
    if (t < b) return lerp(u, v, clamp((t - a) / (b - a)));
  }
  return stops[stops.length - 1][1];
}

function playback(t: number, w: When) {
  const centre = middle.sites[3].peak, end = middle.sites[6].peak, meet = ends.sites[3].peak;
  if (t < w.open) return clock(t, [w.shock, 0], [w.shock + .29, centre],
    [w.why - .14, end], [w.why + .67, 8 / DT]);
  if (t < w.two) return clock(t, [w.open, 0], [lerp(w.open, w.lock, .58), centre],
    [w.lock, centre + 7], [w.push - .4, centre + 40], [w.behind, middle.sites[4].peak],
    [w.trail, middle.sites[4].peak + 21], [w.ahead, middle.sites[5].peak],
    [w.back, end], [w.both, 7.4 / DT], [w.two - .65, middle.end]);
  return clock(t, [w.two, 0], [w.two + .4, ends.sites[0].peak], [w.meet + .28, meet],
    // At 6.6 ms the last patch has just crossed back below its resting voltage.
    [w.blocked, meet + 12], [w.gone, meet + 29], [Math.min(w.gone + .65, w.end - 1.5), 6.6 / DT]);
}

export function paint(c: Pen, t: number, m: Moments) {
  const w = moments(m);
  const close = through(t, [w.why + .42, 0], [w.open + .4, 1], [w.behind - .49, 1], [w.trail + .74, 0]);
  const collision = ease(t, w.meet - .25, 1.65);
  const zoom = 1 + 4.1 * close + .58 * collision + .045 * (1 - ease(t, w.nerve - 1, 2));
  const tick = playback(t, w), trial = t < w.two ? middle : ends;
  const read = (s: Float32Array, j = 0, step = 1) =>
    lerp(s[Math.floor(tick) * step + j], s[Math.ceil(tick) * step + j], tick % 1);

  c.drawImage(ground("paper"), 0, 0, 960, 540);
  c.drawImage(water(), 0, 0, 960, 540);
  const reveal = ease(t, w.nerve, Math.min(1.62, w.place - w.nerve + .48));
  faded(c, 1 - reveal, () => {
    neuron(c, 180, 264, 114, { t, length: 660 });
    line(c, "M350 235V225H660V235M350 293V303H660V293", C.inkSoft, 2);
  });
  // Keep the middle gate on a straight, short path as it fills the screen.
  const focus = Y + (lerp(65, 17, close) + 47 * collision) / zoom;
  const ask = during(t, m("middle", "消息会往哪边跑", "Which way does the message"), m("refractory") + .42, .48);
  faded(c, reveal, () => camera(c, 480, focus, zoom, () => {
    c.drawImage(fibre(), 0, 150, 960, 300);
    wave(c, j => read(trial.voltage, j, WIDTH));
    membrane(c, { x0: 53, x1: 909, y: Y, thick: thickness, gaps, t });
    sodium(c, t);
    for (const [i, s] of trial.sites.entries()) {
      // As in cable-art, exaggerate the small open fraction of a *population*.
      // A bar across a single representative gate shows the inactivated state.
      const h = read(s.h), open = clamp(6 * read(s.m) ** 3 * h);
      const lock = ease((.34 - h) * 5, .47, .42);
      gate(c, X(i), open * (1 - lock), t >= w.lock ? lock : 0, tick - s.peak);
    }
    probe(c, 480, t, w.place, w.shock);
    for (const x of [X(0), X(6)]) probe(c, x, t, lerp(w.both, w.two, .24), w.two);
    const outward = during(t, w.shock + .38, w.why + .98)
      + during(t, w.trail + .32, w.both);
    const inward = during(t, w.two + .7, w.meet + .26);
    faded(c, outward + inward, () => directions(c, trial, tick));
    faded(c, during(t, w.blocked, w.gone + .25), () => {
      for (const i of [2, 4]) {
        const x = X(i);
        const mark = `M${x} 279V230m-8 11l8 -11 8 11`;
        line(c, mark, C.paper, 7);
        line(c, mark, C.ink, 3.5);
      }
    });
    // Clear the quiet right margin while the stage shows the choices.
    faded(c, ask, () => {
      const clear = c.createLinearGradient(622, 0, 779, 0);
      clear.addColorStop(0, wash(C.paper, 0));
      clear.addColorStop(1, C.paper);
      c.fillStyle = clear;
      c.fillRect(620, 0, 365, 540);
    });
  }));
  closeUp(c, t, w);
}

function water() {
  return cached("water", () => plate(960, 540, c => {
    bloom(c, 401, 281, 813, 262, C.membrane, .08, 73);
    bloom(c, 804, 340, 350, 239, C.membrane, .06, 89);
    bloom(c, 62, 324, 239, 212, C.membrane, .07, 29);
  }));
}

function fibre() {
  return cached("cut", () => plate(960, 300, c => {
    c.translate(0, -150);
    const outline = "M902 204C947 216 959 357 909 397Q884 432 730 416C530 402 371 444 132 417C28 408 9 365 22 272Q26 223 58 204";
    const tube = new Path2D(outline + "Z");
    const blue = mix(C.membrane, C.ink, .4);
    fill(c, tube, C.water);
    c.save();
    c.clip(tube);
    bloom(c, 583, 418, 673, 84, C.membrane, .51, 162);
    bloom(c, 306, 426, 426, 63, blue, .22, 32);
    bloom(c, 182, 381, 320, 80, C.membrane, .25, 117);
    bloom(c, 870, 325, 100, 129, blue, .22, 97);
    bloom(c, 353, 231, 549, 86, C.membrane, .22, 622);
    bloom(c, 448, 303, 405, 66, C.paper, .56, 26);
    const rand = brushRandom(741);
    for (let i = 0; i < 72; i++) {
      const x = rand() * 960, y = 378 + rand() * 46;
      line(c, `M${x} ${y}q${rand() * 68} ${rand() * 11 - 6} ${18 + rand() * 147} ${rand() * 8 - 4}`,
        wash(i % 3 ? C.paper : blue, .15 + .28 * rand()), .5 + rand() * 1.4);
    }
    const cuts = new Path2D();
    for (let x = 0; x < 954; x += 3.4) {
      cuts.moveTo(x - 9, 427);
      cuts.quadraticCurveTo(x + 2, 415, x + 3, 394 + rand() * 17);
    }
    hatch(c, tube, cuts, wash(blue, .52));
    for (let i = 0; i < 90; i++) {
      const x = 960 * rand(), y = 225 + 185 * rand();
      dot(c, x, y, 1 + 4 * rand(), wash(blue, .056 + .14 * rand()));
    }
    grain(c, tube, .22);
    c.restore();
    line(c, outline, blue, 2.5);
    line(c, outline, wash(blue, .33), 11);
  }));
}

// The ink edge is the voltage along all 73 compartments at this instant.
// Leave only a faint line at rest. No bead travels the length of the axon.
function wave(c: Pen, voltage: (j: number) => number) {
  const base = 373, edge = new Path2D(), rise = new Path2D();
  const colour = mix(C.proton, C.ink, .26);
  let peak = 0;
  rise.moveTo(X(0), base);
  for (let j = 0; j <= LAST; j++) {
    const v = voltage(j) + 65, x = X(j / SPAN), y = base - v;
    peak = Math.max(peak, v);
    edge.lineTo(x, y);
    rise.lineTo(x, Math.min(base, y));
  }
  rise.lineTo(X(6), base);
  rise.closePath();
  if (peak <= 0) return;
  c.save(); c.clip(rise);
  c.drawImage(cached("voltage", () => plate(960, 120, p => {
    const field = new Path2D();
    field.rect(0, 0, 960, 120);
    fill(p, field, C.proton);
    for (let i = 0; i < 9; i++) {
      bloom(p, 110 * i, 121, 137, 78 + 14 * sin(i * 3), C.energy, .39, 51 + i);
      bloom(p, 110 * i + 12, 132, 95, 47 + 12 * cos(i * 7), C.paper, .3, 72 + i);
    }
    grain(p, field, .42);
  })), 0, base - 120, 960, 120);
  c.restore();
  faded(c, ease(peak, 0, 22), () => {
    line(c, edge, C.paper, 6);
    line(c, edge, colour, 3.4);
  });
}

function sodium(c: Pen, t: number) {
  for (let i = 0; i < 29; i++) {
    if (i === 14) continue; // Leave the tip of the central electrode clear.
    const x = 47 + i * 31 + 7 * sin(i * 19.75) + 5 * sin(1.06 * t + i * 12.2);
    const y = 118 + 21 * cos(i * 17.1) + 7 * sin(.8 * t + i * 7.7);
    sodiumIon(c, x, y, 5.7 + 1.7 * sin(i * 171));
  }
}

function gate(c: Pen, x: number, open: number, lock: number, age: number) {
  c.save();
  c.translate(x, Y);
  c.scale(breadth, 1);
  leakGate(c, 0, 0, size, open);
  faded(c, ease(open, .3, .66), () => {
    bloom(c, 0, 3, 6.7, 48, C.energy, .32, 13);
    for (let i = -1; i <= 1; i++) {
      const y = (age - 4) * 3.6 + i * 36;
      faded(c, during(y, -72, 71, 18), () => {
        c.save(); c.scale(1 / breadth, 1);
        sodiumIon(c, 0, y, 5.9);
        c.restore();
      });
    }
  });
  c.scale(1 / breadth, 1);
  faded(c, ease(lock, 0, .36), () => {
    const right = lerp(-24, 24, lock);
    const bar = `M-24 12H${right}`;
    line(c, bar, C.paper, 16);
    line(c, bar, C.ink, 12);
    line(c, `M-24 9H${right}`, C.machine, 1.7);
    for (const end of [-24, right]) {
      dot(c, end, 12, 7, C.ink);
      dot(c, end, 12, 3, C.dead);
      line(c, `M${end - 1.7} 13.7l3.4 -3.4`, C.ink, .9);
    }
  });
  c.restore();
}

function directions(c: Pen, trial: Trial, tick: number) {
  const inward = trial === ends, source = inward ? 6 : 3;
  const distance = clock(tick, ...[0, 1, 2, 3].map((i): [number, number] =>
    [trial.sites[source + (inward ? -i : i)].peak, i]));
  const width = 128 * distance - (inward ? 29 : 0);
  if (width < 38) return;
  for (const sign of [-1, 1]) {
    c.save();
    c.globalAlpha *= ease(width, 38, 30);
    c.translate(480 + (inward ? sign * 384 : 0), 63);
    c.scale(inward ? -sign : sign, 1);
    const way = `M19 0Q${width / 2} -7 ${width} 0m-19 -12l19 12 -21 9`;
    line(c, way, C.paper, 10);
    line(c, way, C.ink, 5);
    c.restore();
  }
}

function closeUp(c: Pen, t: number, w: When) {
  faded(c, during(t, w.lock + .84, w.behind - .38), () => {
    const leader = "M626 333L698 450H722";
    line(c, leader, C.paper, 5);
    line(c, leader, C.ink, 2);
    say(c, tr("锁上", "Locked"), 735, 450, { size: 33, weight: 650, align: "left" });
  });
  faded(c, during(t, w.push, w.behind - .5), () => {
    const x = 270 - 33 * cos(6 * (t - w.push));
    const arrow = `M${x - 90} 314H${x}m-21 -12l21 12 -21 12`;
    line(c, arrow, C.paper, 12);
    line(c, arrow, C.ink, 6);
  });
}

// The point comes to rest before the question. Only the shock itself sparks.
function probe(c: Pen, x: number, t: number, down: number, fire: number) {
  const y = Y - 40 - 220 * (1 - ease(t, down, 1.13) + ease(t, fire + .2, .8));
  if (y < -4) return;
  c.save();
  c.translate(x, y);
  const pin = "M-9 -69L-3 -4Q0 3 3 -4L9 -69Z";
  fill(c, pin, C.dead); line(c, pin, C.ink, 2);
  line(c, "M-5 -55L-1 -13", C.paper, 2);
  const brass = mix(C.energy, C.ink, .27);
  const grip = "M-24 -221V-104Q-24 -91 -17 -89H17Q24 -91 24 -104V-221Z";
  fill(c, grip, C.inkSoft); line(c, grip, C.ink, 2);
  for (let i = -4; i <= 4; i++) line(c, `M${i * 5} -221V-105`, wash(C.paper, .34), 1.1);
  for (const [top, radius, height] of [[-105, 26, 13], [-92, 20, 24], [-70, 14, 9]]) {
    const band = new Path2D();
    band.roundRect(-radius, top, 2 * radius, height, 3);
    fill(c, band, mix(brass, C.paper, .39));
    const cuts = new Path2D();
    for (let j = 1; j < 9; j++) { cuts.moveTo(j * 3, top); cuts.lineTo(j * 3 - 3, top + height); }
    hatch(c, band, cuts, brass);
    line(c, band, C.ink, 2);
    line(c, `M${-radius + 5} ${top + 2}v${height - 4}`, C.paper, 2);
  }
  faded(c, during(t, fire, fire + .44, .12), () => {
    for (const side of [-1, 1]) {
      c.save(); c.scale(side, 1);
      const spark = "M6 -6L31 -39L29 -23L54 -28L21 -4L22 -16Z";
      fill(c, spark, C.energy); line(c, spark, C.ink, 1.6);
      c.restore();
    }
  });
  c.restore();
}
