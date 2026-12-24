// Turn the paper under the equations into the plot. The two curves are
// independent readings from the original figure, including the small
// differences in peak height, width and the dip below rest.
import { tr } from "../../i18n";
import { dot, fill, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, clamp, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { brown } from "../shuffle/dice-art";
import { washed } from "../soup/dam-art";
import { calculator, desk, pen } from "../shuffle/dice-desk";

const ink = mix(C.ink, C.membrane, .44);
const red = mix(C.proton, C.selfish, .56);

function plan(m: Moments) {
  const s = (zh: string, en: string) => m("squid", zh, en);
  return {
    page: s("写成了几条方程", "and boiled it down"), ask: s("可方程写对了吗", "But were the equations"),
    sit: s("赫胥黎坐下来", "Huxley sat down"), machine: s("守着一台", "with a hand-cranked"),
    crank: s("摇了差不多", "and cranked"), weeks: s("三个星期", "three weeks"),
    pulse: s("算出来一道", "Out came a pulse"), run: s("往前跑的电压", "running along"),
    real: s("跟真乌贼身上的", "almost exactly like"),
  };
}
type Plan = ReturnType<typeof plan>;

function equations(c: Pen, t: number, p: Plan) {
  const row = ["I = C", "m", " dV/dt + I", "Na", " + I", "K", " + I", "L"];
  line(c, "M169 272H791", wash(C.machine, .38), 1.5);
  faded(c, ease(t, p.page, .55), () => {
    let x = 192;
    row.forEach((text, j) => {
      const sub = j % 2;
      x += say(c, text, x, 226 + 13 * sub, { align: "left", color: ink, size: sub ? 31 : 45, serif: true, halo: false });
    });
    drawn(c, "M195 264Q250 258 373 263", 183, ease(t, p.ask, .66), red, 3);
  });
}

// Follow the calculator's handle, including the tilt of the machine.
function hand(c: Pen, turns: number) {
  c.save();
  c.translate(246, 255); c.rotate(-.124); c.scale(.92, .92);
  const a = .16 + turns * 2 * Math.PI;
  c.translate(274 - 96 * Math.sin(a), -74 + 96 * Math.cos(a));
  const skin = mix(C.proton, C.paper, .68);
  const grip = new Path2D(`M-24 23Q-36 11 -35 -13Q-37 -27 -27 -25Q-23 -41 -11 -34
    Q-6 -47 6 -38Q13 -43 21 -31L38 -12Q55 4 50 43
    L${-72 + 82 * Math.sin(a)} 610H${-169 + 82 * Math.sin(a)}L-12 62Q-28 45 -24 23Z`);
  washed(c, grip, skin, [-32, -40, 45, 83], 15, { edge: 2, pale: .2 });
  line(c, "M-27-25Q-20-8-25 5M-11-34Q-4-15-9-7M6-38Q15-23 14-14M-23 23Q-10 35 1 27M30-21Q39 4 23 18", brown, 1.7);
  const thumb = new Path2D("M-18 47Q-42 24 -39 8Q-40 -12 -21 -9L-4 3Q2 15 -15 15L-8 31");
  fill(c, thumb, skin); line(c, thumb, brown, 2);
  line(c, "M-22 -7L-12 3Q-13 12 -22 9L-29 2Z", brown, 1);
  const cuff = new Path2D(`M-21 72L48 85L${-60 + 82 * Math.sin(a)} 622H${-184 + 82 * Math.sin(a)}Z`);
  washed(c, cuff, C.machine, [-76, 72, 47, 320], 41, { edge: 2 });
  line(c, "M-20 82L44 94", C.water, 8);
  c.restore();
}

function progress(t: number, p: Plan) {
  return clamp((t - p.crank) / (p.pulse - p.crank + .39));
}

function calendarEnd(p: Plan) {
  return Math.max(p.weeks + 1.65, p.pulse + .21);
}

function calendar(c: Pen, t: number, p: Plan) {
  const days = 1 + Math.floor(20 * clamp((t - p.crank) / (p.weeks - p.crank)));
  const weeks = ease(t, p.weeks, .32);
  c.save(); c.translate(761, 126);
  const card = "M-107-52H107V52H-107Z";
  fill(c, card, C.card); line(c, card, brown, 1.8);
  fill(c, "M-106-51H106V-24H-106Z", red);
  for (const x of [-64, 64]) {
    dot(c, x, -40, 5, C.ink);
    line(c, `M${x} -40v-23`, C.inkSoft, 6);
    line(c, `M${x + 1} -41v-21`, C.dead, 1.6);
  }
  const day = tr(`第 ${days} 天`, `Day ${days}`);
  c.beginPath(); c.rect(-104, -22, 208, 72); c.clip();
  say(c, day, 0, 12 - 71 * weeks, { size: 35, weight: 660, halo: false });
  say(c, tr("三个星期", "Three weeks"), 0, 83 - 71 * weeks, { size: 30, weight: 700, halo: false, color: red });
  c.restore();
}

function work(c: Pen, t: number, p: Plan, open: number) {
  desk(c);
  const aside = ease(t, p.sit, p.machine - p.sit + .86);
  const paper = aside * (1 - open);
  const x = lerp(110, 566, aside) * (1 - open), y = lerp(34, 21, aside) * (1 - open);
  const w = lerp(740, 960, open);
  line(c, `M${x} 540V${y}h${w}V540`, brown, 4);
  c.drawImage(ground(), x, y, w, 540);
  faded(c, 1 - open, () => {
    faded(c, 1 - aside, () => { c.translate(x - 110, 0); equations(c, t, p); });
    faded(c, 1 - aside, () => {
      c.translate(-56, -6);
      pen(c);
    });
    faded(c, ease(t, p.machine, .68), () => {
      c.translate(12 - 90 * (1 - paper), 54); c.scale(.87, .87);
      const turns = .08 + 2 * progress(t, p);
      calculator(c, turns);
      faded(c, ease(t, p.machine, .75), () => hand(c, turns));
    });
  });
}

// Hodgkin & Huxley, J Physiol 117 (1952), p.528 Fig.15 A, C, at 18.5°C.
// Change from rest in mV, sampled every ~0.05 ms on their common axes.
const calculated = [
  0, 0, .5, .5, 1, 2, 3, 4, 7, 13, 22, 36, 57, 74, 84, 88, 86, 80, 72, 64, 56, 48, 39,
  32, 24, 17, 11, 6, 1, -2, -4, -6, -7, -8, -8, -9, -9, -9, -9, -9, -10, -10, -10, -10, -10, -10,
];
const measured = [
  0, 0, 0, 0, .5, .5, 1, 2, 4, 7, 13, 22, 35, 59, 85, 99, 102, 99, 92, 82, 70, 56, 41,
  25, 10, -1, -6, -8, -10, -11, -12, -12, -12, -12, -12, -12, -12, -12, -12, -12, -12, -12, -12, -12, -11, -11,
];

export function sweep(c: Pen, part: number) {
  const d = new Path2D();
  measured.forEach((v, i) => d.lineTo(69 + i * 3.51, 280 - 1.02 * v));
  c.save();
  c.beginPath(); c.rect(65, 165, 168 * part, 136); c.clip();
  line(c, d, mix(C.ok, C.paper, .65), 4);
  c.restore();
}

function plot(c: Pen, t: number, p: Plan, open: number) {
  // The little graph on the desk expands to become the comparison.
  c.translate(516 * (1 - open), lerp(196, -23, open));
  const zoom = lerp(.48, 1, open);
  c.scale(zoom, zoom);
  const reveal = ease(t, p.real, 1.12);
  const X = (i: number) => 133 + i * 16.6, Y = (v: number) => 357 - 2.51 * v;
  faded(c, ease(open, .55, .45), () => {
    for (let i = 0; i <= 9; i++) {
      const x = X(5 * i);
      line(c, `M${x} ${i > 5 ? 187 : 76}V405`, wash(C.machine, .21), 1);
    }
    for (let i = 0; i <= 4; i++) line(c, `M133 ${Y(i * 25)}H${i > 2 ? X(25) : 884}`, wash(C.machine, .22), 1);
    line(c, "M133 74V404M127 357H907", C.inkSoft, 1.8);
    const plain = { size: 20, weight: 570, color: C.inkSoft, halo: false };
    say(c, tr("电压变化", "Voltage change"), 149, 72, { ...plain, align: "left", halo: true });
    say(c, "100 mV", 88, Y(100), plain);
    say(c, "0", 109, Y(0), plain);
    for (const i of [1, 2]) {
      faded(c, i === 1 ? 1 : ease(t, calendarEnd(p) + .39, .34), () => {
        line(c, `M${X(20 * i)} 350v14`, C.ink, 2);
        say(c, tr(`${i} 毫秒`, `${i} ms`), X(20 * i), 421, plain);
      });
    }
  });
  const trace = (data: number[], k: number, color: string, points: boolean) => {
    const path = new Path2D();
    path.moveTo(X(0), Y(0));
    for (let i = 1; i < data.length; i++) {
      const v = data[i], u = data[i - 1];
      const a = (v - (data[i - 2] ?? u)) / 6, b = ((data[i + 1] ?? v) - u) / 6;
      path.bezierCurveTo(X(i - 2/3), Y(u + a), X(i - 1/3), Y(v - b), X(i), Y(v));
    }
    c.save();
    c.beginPath(); c.rect(123, 54, 10 + (X(45) - X(0) + 9) * k, 366); c.clip();
    line(c, path, color, points ? 3.7 : 5.2);
    if (points) data.forEach((v, i) => dot(c, X(i), Y(v), 4.7, color));
    c.restore();
  };
  trace(calculated, progress(t, p), ink, true);
  // Read the same pulse along a fibre: the leading edge is the early
  // part of the trace. Behind it each patch returns towards rest.
  faded(c, ease(t, p.run, .39), () => {
    const crest = lerp(-153, 1130, clamp((t - p.run) / Math.max(1.3, p.real - p.run + .44)));
    line(c, "M-12 477H972", ink, 31);
    line(c, "M-12 477H972", mix(C.water, C.membrane, .22), 24);
    const wave = c.createLinearGradient(crest + 129, 0, crest - 258, 0);
    calculated.forEach((v, i) => wave.addColorStop(i / 45, wash(C.proton, clamp(v / 88))));
    c.fillStyle = wave;
    c.fillRect(0, 465, 960, 24);
  });
  faded(c, ease(t, calendarEnd(p) + .29, .38), () => {
    const key = { size: 25, weight: 640, align: "left" } as const;
    line(c, "M571 111h60", ink, 3.7);
    for (const x of [577, 601, 625]) dot(c, x, 111, 5, ink);
    say(c, tr("方程算出", "Calculated"), 647, 111, { ...key, color: ink });
    faded(c, ease(t, p.real, .48), () => {
      line(c, "M571 159h60", red, 5);
      say(c, tr("乌贼实测", "Squid recording"), 647, 159, { ...key, color: red });
      trace(measured, reveal, red, false);
    });
  });
}

export function notebook(c: Pen, t: number, m: Moments) {
  const p = plan(m), open = ease(t, p.pulse, .97);
  if (open < 1) work(c, t, p, open);
  else c.drawImage(ground(), 0, 0, 960, 540);
  faded(c, ease(t, p.crank, .32), () => plot(c, t, p, open));
  faded(c, ease(t, p.crank, .34) * (1 - ease(t, calendarEnd(p), .38)), () => calendar(c, t, p));
}
