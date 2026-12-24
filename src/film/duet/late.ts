// Keep the two soles at the bottom of the picture. A lens brings the
// shrew's hind leg close enough to follow without losing the scale.
import { lang, tr } from "../../i18n";
import { dot, fill, line, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { elephant } from "../dimensions/heat-elephant";
import type { Moments } from "../film";
import { C, clamp, drawn, during, ease, faded, lerp, mix, say, wash } from "../kit";
import { stopwatch } from "./islands-pick";
import { barefoot, footing, gravel, hindPoint, leg, nail, shrew, soil } from "./late-art";
import { flash, horizon, space, waiting } from "./late-sky";

function plan(m: Moments) {
  const q = (zh: string, en: string) => m("elephantleg", zh, en);
  const a = (zh: string, en: string) => m("late", zh, en);
  const light = a("再快的信使", "And no messenger");
  return {
    start: m("elephantleg"), feet: q("先看看脚底下", "Start with your own feet"),
    big: q("一头大象", "An elephant"), small: q("小小的鼩鼱", "a tiny shrew"),
    step: q("光脚踩到", "each step"), up: q("消息要", "A message"),
    order: q("抬脚的命令", "an order"), down: q("再往下跑", "run back down"),
    leg: q("大象的腿", "The elephant's leg"), length: q("长了大约一百倍", "about a hundred times"),
    nerves: q("那它的神经", "So surely"), ask: q("你猜，快多少", "How much faster"),
    answer: m("late"), race: a("所以", "So just"), time: a("大象要花的时间", "the elephant's message takes"),
    result: a("五十多倍", "more than fifty"),
    finish: Math.min(a("到得越晚", "the later the news") + .28, light - 1.52),
    light, lap: a("光绕地球一圈", "Once around the Earth"),
  };
}
type Plan = ReturnType<typeof plan>;
type Point = [number, number];
type Route = (u: number) => Point;

const blue = mix(C.membrane, C.ink, .55), amber = mix(C.energy, C.paper, .21);
const mainFoot = 325, sole = 405;
const legLength = 354, raised = 80;

// Uncurl the line round the left side of the Earth, ending at its pole.
function longNerve(u: number, bend: number): Point {
  const x = mainFoot - 16 * Math.sin(u * 7.4) + 19 * u, y = sole - legLength * u;
  if (bend === 0) return [x, y];
  const { x: centre, radius, angle } = horizon(bend);
  const a = (u * 2 - 1) * angle;
  const smooth = ease(bend, 0, .42);
  return [lerp(x, centre - radius * Math.cos(a), smooth), lerp(y, 221 - radius * Math.sin(a), smooth)];
}

function path(route: Route, to = 1) {
  const d = new Path2D();
  for (let i = 0; i <= 60; i++) d.lineTo(...route(to * i / 60));
  return d;
}

function arrowhead(c: Pen, route: Route, u: number, way: number) {
  const [x, y] = route(u), [a, b] = route(u - .03 * way);
  c.save();
  c.translate(x, y); c.rotate(Math.atan2(y - b, x - a));
  line(c, "M-13 -9L0 0L-13 9", C.paper, 7);
  line(c, "M-13 -9L0 0L-13 9", blue, 3.6);
  c.restore();
}

// For the example, a 100-fold distance and a 54-fold transit time
// give a speed ratio of 100/54. Both watches measure the ascent.
// Slow the first millisecond, then speed up both signals together.
const firstMs = 1.86;
const elephantMs = 27, shrewMs = .5;
const oneWay = (small: boolean) => small ? shrewMs : elephantMs;
function elapsed(t: number, p: Plan) {
  const dt = t - p.race;
  return clamp(dt / firstMs) + (2 * elephantMs - 1) * clamp((dt - firstMs) / (p.finish - p.race - firstMs));
}

function liftFoot(t: number, p: Plan, small: boolean) {
  return ease(t, (small ? p.race + firstMs : p.finish) + .06, small ? .43 : .61);
}

// Equal distances per beat even round the bend above the shrew's heel.
function byDistance(route: Route): Route {
  const distance = [0];
  let [x, y] = route(0);
  for (let i = 1; i <= 60; i++) {
    const [a, b] = route(i / 60);
    distance.push(distance[i - 1] + Math.hypot(x - a, y - b));
    x = a; y = b;
  }
  return u => {
    const d = distance[60] * clamp(u);
    const j = Math.max(1, distance.findIndex(v => v >= d));
    return route((j - 1 + (d - distance[j - 1]) / (distance[j] - distance[j - 1])) / 60);
  };
}

// Match the lens over the shrew. Its entire nerve is just the first
// hundredth of the elephant's. Pull back as the shrew gives its reply.
function closeUp(c: Pen, route: Route, signal: number, zoom: number) {
  const glass = oval(mainFoot + 12 * zoom, sole - 141 * zoom, 13 + 124 * zoom);
  const scale = lerp(1, 202 / 591 * 367 / 3.64, zoom ** 2);
  const footX = mainFoot + 33 * zoom, footY = sole - 27 * zoom;
  const magnified: Route = u => {
    const [x, y] = route(u);
    return [footX + scale * (x - mainFoot), footY + scale * (y - sole)];
  };
  c.save(); c.clip(glass);
  c.save(); c.translate(footX, footY); c.scale(scale, scale);
  leg(c, 0, 0, scale);
  c.restore();
  const length = Math.min(1, .1 + .8 / scale);
  line(c, path(magnified, length), blue, 8 + 5 * zoom);
  line(c, path(magnified, length), C.water, 4 + 3 * zoom);
  line(c, path(magnified, signal), amber, 4 + 3 * zoom);
  c.restore();
  line(c, glass, wash(blue, zoom), 2.4);
  flash(c, ...magnified(signal), 9);
  say(c, tr("同样放大", "Same scale"), 421, 87, { size: 24, weight: 650, color: blue, alpha: ease(zoom, .65, .35) });
}

function nerve(c: Pen, t: number, p: Plan, route: Route, small: boolean) {
  const d = path(route);
  const run = elapsed(t, p) / oneWay(small);
  const k = clamp(run);
  const show = ease(t, p.up, 1.08);
  const length = small ? 126 : 365;
  drawn(c, d, length, show, blue, 8);
  drawn(c, d, length, show, mix(C.water, C.reporterA, .18), 4.4);
  faded(c, ease(t, p.up + .76, .47), () => {
    const [x, y] = route(1);
    dot(c, x, y, 8.7, blue);
    dot(c, x, y, 5.4, C.paper);
  });
  const climb = ease(t, p.up + .29, p.order - p.up - .24);
  const descend = ease(t, p.down, p.leg - p.down + .12);
  faded(c, during(t, p.up + .35, p.order + .52), () => arrowhead(c, route, .12 + .74 * climb, 1));
  faded(c, during(t, p.down, p.leg + .42), () => arrowhead(c, route, .81 - .69 * descend, -1));
  if (!small) faded(c, during(t, p.up + .83, p.leg + .28), () => {
    const [x, y] = route(1);
    line(c, `M${x - 9} ${y}h-62`, C.paper, 2.6);
    say(c, tr("脊髓", "Spinal cord"), x - 79, y, { align: "right", size: 27, weight: 690 });
  });
  const track = byDistance(route);
  if (k > 0) line(c, path(track, k), amber, 4.3);
  const magnify = small ? 0 : ease(t, p.answer + .28, .71) *
    (1 - ease(t, p.race + firstMs * .43, .8));
  faded(c, ease(t, p.nerves, .57), () => {
    const signal = k - clamp(run - 1);
    const [x, y] = track(signal);
    const wait = 1 - ease(t, p.race, .42);
    if (magnify > 0) closeUp(c, track, signal, magnify);
    else flash(c, x, y, 9 + wait * 1.35 * Math.sin((t - p.nerves) * 4.5));
    const arrive = liftFoot(t, p, small);
    line(c, oval(x, y, 11 + arrive * 18), wash(amber, 4 * arrive * (1 - arrive)), 4);
  });
}

// The short nerve follows the heel and rises through the fur to the hip.
function lens(c: Pen, t: number, p: Plan, tiny: number, room: number, contact: number) {
  const grow = ease(t, p.small, 1.03);
  const x = lerp(tiny, 681 - 140 * room, grow), y = lerp(442, 231, grow);
  const r = lerp(13, 202 - 74 * room, grow);
  const k = r / 591;
  const angle = grow * (.36 * (1 - contact) * ease(t, p.step, .36) + .38 * liftFoot(t, p, true));
  const footX = x - 369 * k, footY = y + 245 * k;
  // A 364-unit path beside its hundredth part (367 units on the print).
  shrew(c, tiny, 451, 3.64 / 367, t, angle);
  faded(c, ease(t, p.step, .48), () => nail(c, tiny, 451, .031));
  line(c, oval(tiny + 4, 448, 14), blue, 1.65);
  line(c, `M${tiny + 13} 438L${x - r * .42} ${y + r * .91}`, blue, 1.7);
  const rim = oval(x, y, r);
  fill(c, rim, C.paper);
  c.save(); c.clip(rim);
  c.translate(footX, footY);
  c.save();
  c.scale(r / 202, r / 202);
  gravel(c);
  faded(c, ease(t, p.step, .48), () => nail(c, 0, 0, .81));
  c.restore();
  shrew(c, 0, 0, k, t, angle);
  // Let the toe emerge from behind the signal as it clears the nail.
  faded(c, grow * (1 - ease(t, p.race + firstMs + .22, .5)), () => {
    const shortNerve: Route = u => {
      const [a, b] = hindPoint(197 * u - 14 * Math.sin(7 * u), -279 * u - 17 * Math.sin(8 * u),
        angle * (1 - ease(u, .36, .22)));
      return [k * a, k * b];
    };
    nerve(c, t, p, shortNerve, true);
  });
  c.restore();
  line(c, rim, blue, 2.4);
  say(c, tr("鼩鼱（放大）", "Shrew (enlarged)"), x, y - .65 * r,
    { size: lerp(24, 21, room), color: blue, weight: 650, alpha: ease(grow, .76, .24) });
}

function comparison(c: Pen, t: number, p: Plan, room: number) {
  const length = during(t, p.length, p.ask + .16, .54) * (1 - room);
  faded(c, during(t, p.leg, p.ask + .16, .52) * (1 - room), () => {
    const height = `M250 51H228V${sole}H250`;
    line(c, height, C.paper, 7);
    line(c, height, blue, 2.3);
  });
  const speed = during(t, p.answer, p.time + .24, .32);
  const watches = ease(t, p.answer + .42, .51);
  const label = (name: string, value: string, k: number, v = k) => {
    say(c, name, 122, 271, { size: 23, weight: 650, alpha: k });
    say(c, value, 122, 320, { size: 35, weight: 720, color: blue, alpha: v });
  };
  label(tr("大象腿长", "Leg length"), tr("约 100 倍", "≈ 100×"), length);
  label(tr("传信速度", "Speed"), tr("不到 2 倍", "< 2×"), speed);
  faded(c, watches, () => {
    say(c, tr("举个例子", "An example"), 125, 44, { size: 23, weight: 650 });
    for (const small of [false, true]) {
      const x = small ? 777 : 125, y = small ? 382 : 145;
      const k = clamp(elapsed(t, p) / oneWay(small));
      c.save(); c.translate(x, y);
      if (small) c.scale(.76, .76);
      stopwatch(c, 0, 0, k * oneWay(small) / elephantMs);
      c.restore();
      const value = (k * oneWay(small)).toFixed(1);
      say(c, value + tr(" 毫秒", " ms"), x, y + (small ? 71 : 87), { size: 31, weight: 700 });
    }
    faded(c, ease(t, p.result, .41), () => {
      say(c, tr("单程时间", "One-way time"), 132, 305, { size: 26, weight: 640 });
      if (lang() === "en") say(c, "More than", 139, 347, { size: 30, weight: 650, color: blue });
      say(c, tr("五十多倍", "50×"), 139, lang() === "en" ? 397 : 361,
        { size: 45, weight: 740, color: blue });
    });
  });
}

function groundView(c: Pen, t: number, p: Plan) {
  const zoom = ease(t, p.small + .05, Math.max(1.52, p.step - p.small + .46));
  const close = ease(t, p.small + .48, .62);
  const liftAt = Math.max(p.step - .47, p.small + .88);
  const contact = ease(t, Math.max(p.step + .28, liftAt + .45), .65);
  const room = ease(t, p.ask - 1.18, 1.16) * (1 - ease(t, p.answer + .12, .94));
  const shift = 58 * (1 - zoom), k = lerp(.66, 1.08, zoom);
  const footX = mainFoot + shift;
  c.drawImage(soil(), shift - 58, 0, 1018, 540);
  // Keep the same foot planted as we come in. Only the near leg lifts.
  faded(c, ease(t, p.big, .72) * (1 - close), () => {
    c.translate(footX, 434);
    c.scale(k / .66, k / .66);
    c.translate(-329, -434);
    footing(c);
    elephant(c, t - p.big, 329 - 41 * .66, 435, .66 * 800);
  });
  faded(c, close, () => {
    const lift = ease(t, liftAt, .47);
    c.translate(footX, 434 - 64 * lift + 35 * contact - raised * liftFoot(t, p, false));
    c.scale(k / 1.08, k / 1.08);
    leg(c, 0, 0);
  });
  faded(c, 1 - ease(t, p.light - .1, .79), () => {
    faded(c, ease(t, Math.max(p.step, liftAt + .16), .46), () => nail(c, mainFoot, sole, 1));
    faded(c, ease(t, p.small, .47), () => lens(c, t, p, 470 + shift, room, contact));
    comparison(c, t, p, room);
  });
  if (t < p.light) nerve(c, t, p, u => {
    const [x, y] = longNerve(u, 0);
    return [x, y - raised * liftFoot(t, p, false) * (1 - u)];
  }, false);
  faded(c, 1 - ease(t, p.big, .47), () => barefoot(c, t));
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const day = ease(t, p.feet, .44);
  const bend = ease(t, p.light, p.lap - p.light);
  const night = ease(t, p.light, .96);
  if (day < 1) {
    const scale = 1 + .14 * (1 - ease(t, p.start, p.feet - p.start + .95));
    c.save();
    c.translate(480, 253); c.scale(scale, scale); c.translate(-480, -253);
    waiting(c, t - p.start);
    c.restore();
  }
  if (night < 1) faded(c, day, () => groundView(c, t, p));
  faded(c, night, () => space(c, t, m, bend));
  if (t < p.light) return;
  faded(c, 1 - ease(t, p.lap, .48), () => {
    const route = (u: number): Point => {
      const [x, y] = longNerve(u, bend);
      return [x, y - raised * (1 - u) * (1 - ease(bend, 0, .42))];
    };
    const d = path(route);
    line(c, d, blue, 8); line(c, d, amber, 4.3);
    if (t <= p.lap) flash(c, ...route(ease(bend, 0, 1)), 9);
  });
}
