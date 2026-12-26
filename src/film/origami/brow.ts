// The salty forehead: a kiss by candlelight, the illness behind an old saying, the first deep breath, and the
// same kiss today, at the door, beside an empty coat hook.
//
// The saying: Quinton (2007), Physiology 22, 212, after a Spanish book of 1606. Sweat with the medicine:
// Middleton et al. (2019), NEJM 381, 1809.
import { tr } from "../../i18n";
import { brushRandom, dot, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, clamp, during, ease, faded, lerp, mix, say, through, wash } from "../kit";
import type { Point } from "../molecules-art";
import { after, airway, before, bent, bentin, book as printed, breath, brow, cough, door, full, hooks, inhale, leaving, light, morning, pose, rising, shade, stuck, view } from "./plates";
import { title as card } from "./scissors-title";
import { helped } from "./gate";

const { sin, cos, PI, exp, log } = Math;
const gold = mix(C.energy, C.ink, .22);
/** Where the lips touch the forehead, and the candle's flame. */
const touch: Point = [567, 238], flame: Point = [806, 190];

/** A picture with one candle in it, whose flame stands at `at`. The flame is never quite still, and its light is a warm wash. */
function byCandle(c: Pen, t: number, picture: HTMLImageElement, at: Point, size = 1) {
  full(c, picture);
  const flicker = .5 + .22 * sin(7.3 * t) + .16 * sin(12.1 * t + 2) + .12 * sin(3.1 * t);
  light(c, at[0], at[1], size * (120 + 22 * flicker), .2 + .14 * flicker);
}

/** Salt on the skin: small white grains with an edge of ink. */
function salt(c: Pen, t: number, k: number) {
  const random = brushRandom(17);
  for (let i = 0; i < 34; i++) {
    const u = .2 + .8 * random(), x = touch[0] - 20 + 40 * u + 7 * random(), y = touch[1] + 26 - 44 * u + 12 * random(), r = 1 + 1.5 * random(), turn = PI * random(), own = 6 * random();
    faded(c, ease(k, .6 * random(), .4) * (.55 + .45 * sin(1.1 * t + own) ** 2), () => {
      c.translate(x, y);
      c.rotate(turn);
      c.fillStyle = "#ffffff";
      c.fillRect(-r / 2, -r / 2, r, r);
      c.strokeStyle = wash("#7a5a3a", .75);
      c.lineWidth = .28;
      c.strokeRect(-r / 2, -r / 2, r, r);
    });
  }
}

/** From one picture to the next over the bare page, so that nobody is seen twice. */
function turn(c: Pen, t: number, at: number) {
  shade(c, .97 * exp(-(((t - at) / .32) ** 4)));
}
/** A thread that is drawn on the empty page. */
function thread(c: Pen, t: number, k: number) {
  if (k <= 0) return;
  const d = new Path2D(), n = 160;
  for (let i = 0; i <= n * k; i++) {
    const u = i / n, x = lerp(touch[0] - 40, 60, u) + 440 * u * u + 30 * sin(9 * u), y = 214 + 90 * sin(3.4 * u + .5 * t * .6) * u + 46 * sin(13 * u + .8 * t) * u;
    d.lineTo(x, y);
  }
  c.lineCap = c.lineJoin = "round";
  for (const [w, a] of [[16, .07], [8, .14]]) line(c, d, wash(C.energy, a), w);
  line(c, d, gold, 2.4);
}

/** The candle of the wide room, and of the picture after the kiss. */
const far: Point = [775, 180], low: Point = [795, 178];

function opening(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("brow", zh, en);
  const kiss = at("亲一亲", "Kiss a child"), taste = at("要是尝到咸味", "If it tastes salty"), soon = at("这孩子", "that child"), book = at("一六〇六年", "In sixteen oh six"), why = at("真正的原因", "Nobody knew"), answer = at("答案", "The answer"), title = m("title");
  const out = ease(t, answer - .5, 1);
  // She comes to the bed, she kisses the child, and she knows.
  if (t < kiss) view(c, lerp(500, 590, ease(t, -2, kiss + 6)), lerp(272, 240, ease(t, -2, kiss + 6)), lerp(1.04, 1.34, ease(t, -2, kiss + 6)), () => byCandle(c, t, before, far, .6));
  if (t >= kiss && t < soon) view(c, lerp(500, 540, ease(t, kiss - 1, soon - kiss + 2)), lerp(262, 240, ease(t, kiss - 1, soon - kiss + 2)), lerp(1.08, 1.32, ease(t, kiss - 1, soon - kiss + 2)), () => {
    byCandle(c, t, brow, flame);
    salt(c, t, ease(t, taste, 1.4));
  });
  if (t >= soon && out < 1) {
    const on = clamp((t - soon + 1) / (answer - soon + 1));
    view(c, lerp(480, 520, on), lerp(268, 268, on), lerp(1.03, 1.2, on), () => byCandle(c, t, after, low));
  }
  turn(c, t, kiss);
  turn(c, t, soon);
  // What the book has to say about it.
  faded(c, ease(t, book - .5, .8) * (1 - ease(t, why - .5, .8)), () => {
    const on = clamp((t - book + 1) / (why - book + 1));
    view(c, lerp(430, 380, on), lerp(300, 292, on), lerp(1.06, 1.3, on), () => byCandle(c, t, printed, [850, 76], .8));
  });
  shade(c, 1 - ease(t, 0, 1.1));
  shade(c, out);
  faded(c, 1 - ease(t, title - .2, .6), () => thread(c, t, ease(t, answer + .1, title - answer - .2)));
}

/** Back to the sleeping child: somewhere in it lies the thread. */
function bridge(c: Pen, t: number, m: Moments) {
  const start = m("bridge"), thin = m("bridge", "可一根小小的线", "But how can"), on = clamp((t - start + 1) / (thin - start + 1.6));
  // Closer to the sleeping child, until only the thread is left.
  view(c, lerp(690, 672, on), lerp(340, 352, on), lerp(1.9, 2.4, on), () => byCandle(c, t, after, low));
  shade(c, Math.max(1 - ease(t, start - .2, .9), ease(t, thin - .7, 1.2)));
  thread(c, t, ease(t, thin - .2, 2.4));
}
/** The far mouth of the airway. */
const mouth: Point = [787, 231];
// Fine hairs over the painted ones, which bend with the air that passes.
const hairs = (() => {
  const random = brushRandom(505), found: { x: number; y: number; long: number; lean: number; far: number; ink: string }[] = [];
  while (found.length < 2300) {
    const a = PI * (.94 + .42 * random()), far = 90 + 860 * random() ** .8, x = mouth[0] + far * cos(a), y = mouth[1] - far * sin(a) * (sin(a) < 0 ? 1 : .62);
    if (x < -30 || y < -20 || y > 402 - .06 * x) continue;
    found.push({ x, y, far, long: far * (.045 + .05 * random()), lean: .25 + .5 * random(), ink: mix(mix("#6fa79c", "#dccf96", random() ** 1.6), "#3d7c7c", .4 * random()) });
  }
  return found.sort((a, b) => a.y - b.y);
})();
function field(c: Pen, t: number, wind: number) {
  c.lineCap = "round";
  for (const { x, y, long, lean, far, ink } of hairs) {
    // Each gust comes out of the depth and runs over the field towards us.
    const gust = sin(2.1 * t - .0125 * far) , bend = long * (lean + wind * (.42 * gust + .16 * sin(5.3 * t + .05 * x)));
    line(c, `M${x} ${y}q${.12 * long} ${-.62 * long} ${bend} ${-.95 * long}`, wash(ink, .34 + .4 * wind * Math.max(0, gust)), Math.max(.6, far / 700));
  }
}

function illness(c: Pen, t: number, m: Moments) {
  const sick = (zh: string, en: string) => m("salt", zh, en), start = m("salt");
  const back = sick("现在，回到", "So, back to"), name = sick("叫囊性纤维化", "It's called"), sweat = sick("孩子的汗", "The child's sweat"), lung = sick("肺里的痰", "and the mucus"), short = sick("一口气", "No breath"), school = sick("上世纪五十年代", "In the nineteen fifties");
  if (t < back) view(c, lerp(560, 610, clamp((t - start) / 8)), 244, lerp(1.12, 1.4, clamp((t - start) / 8)), () => byCandle(c, t, before, far, .6));
  if (t >= back && t < lung + .6) {
    const near = ease(t, sweat - .7, 2), zoom = exp(lerp(log(1.12 + .1 * clamp((t - back) / 6)), log(3.4), near));
    view(c, lerp(520, touch[0] + 6, near), lerp(258, touch[1] - 2, near), zoom, () => {
      byCandle(c, t, brow, flame);
      salt(c, t, ease(t, sweat - .3, 1.4));
    });
  }
  turn(c, t, back);
  if (t < lung + .5) say(c, tr("囊性纤维化", "Cystic fibrosis"), 480, 452, { size: 40, weight: 650, serif: true, alpha: during(t, name, sweat, .5) });
  if (t > lung - .7 && t < school + .9) faded(c, ease(t, lung - .7, 1.1), () => {
    const drift = clamp((t - lung) / 9);
    view(c, lerp(480, 560, drift), lerp(270, 252, drift), 1.04 + .16 * drift, () => {
      full(c, airway);
      faded(c, ease(t, lung + .2, 1.7), () => full(c, stuck));
      // A breath of light comes in and dies half way.
      for (const n of [0, 1]) {
        const u = clamp((t - short + .2 - 1.7 * n) / 1.7), k = sin(PI * u);
        light(c, mouth[0] - 90 * u, mouth[1] + 30 * u, 60 + 230 * u, (.5 - .2 * n) * k);
      }
    });
  });
  // School clothes on their hooks. One hook has nothing on it.
  faded(c, ease(t, school - .3, 1.1), () => {
    const near = ease(t, school, m("onegone") - school + 1);
    view(c, lerp(480, 512, near), lerp(270, 226, near), lerp(1.04, 1.42, near), () => {
      full(c, hooks);
    });
  });
}

function deep(c: Pen, t: number, m: Moments) {
  const air = (zh: string, en: string) => m("breath", zh, en);
  const loosen = air("堵在肺里", "The mucus that"), then = air("然后", "And then"), take = m.end("breath"), later = m("later");
  const gone = ease(t, take + 5.1, 1.5);
  // The coughs that are heard, on the clock of their two recordings.
  const first = [.1, .75, 1.5, 2.75, 3.3].map(s => loosen - 3.45 + s), second = [.1, .5, 1.05, 1.85].map(s => then - 3 + s);
  const jolting = (beats: number[]) => beats.reduce((s, b) => s + (t > b ? exp(-6 * (t - b)) * sin(30 * (t - b)) : 0), 0);
  // Before sunrise at the window, bent over by it.
  if (t < loosen + .6) {
    const jolt = jolting(first);
    view(c, 420 + 2 * jolt, 290 + 5 * jolt, lerp(1.1, 1.24, clamp((t - m("breath")) / (loosen - m("breath")))), () => {
      // Each cough throws her forward, and she sinks back more slowly.
      const thrown = first.reduce((k, b) => Math.max(k, through(t, [b - .06, 0], [b + .05, 1], [b + .17, 1], [b + .52, 0])), 0);
      pose(c, bent, bentin, cough, 3, 1, 300, 100, thrown);
    });
  }
  if (t > loosen - .5 && t < then + .5) faded(c, ease(t, loosen - .4, .9), () => {
    // Every cough shakes the airway and tears some of the slime loose, from the mouth inwards.
    const beats = [loosen + .5, loosen + 1.2, loosen + 2, ...second], jolt = jolting(beats);
    const freed = beats.reduce((s, b) => s + ease(t, b, .5), 0) / beats.length;
    view(c, 500 + 7 * jolt, 262 + 5 * jolt, 1.12 + .02 * jolt, () => {
      full(c, stuck);
      if (freed > 0) c.drawImage(plate(W, H, p => {
        full(p, airway);
        p.globalCompositeOperation = "destination-in";
        const r = 40 + 900 * freed, g = p.createRadialGradient(mouth[0], mouth[1], 0, mouth[0], mouth[1], r);
        for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, `rgba(0,0,0,${1 - ease(i / 8, .45, .55)})`);
        p.fillStyle = g;
        p.fillRect(0, 0, W, H);
      }), 0, 0, W, H);
    });
  });
  // The sun is up. She straightens, and with the breath that is heard her chest fills, stays full and lets go.
  if (t > then - .7 && gone < 1) faded(c, ease(t, then - .6, .9), () => {
    const on = clamp((t - then) / (take + 6 - then));
    view(c, lerp(430, 452, on), lerp(278, 268, on), lerp(1.12, 1.2, on), () => {
      pose(c, rising, inhale, breath, 7, 2, 300, 0, ease(t, take + .2, 1.5) - ease(t, take + 3.9, 1.3));
    });
  });
  // And inside, the field stands up and the air runs over it.
  if (gone > 0) faded(c, gone, () => {
    const on = clamp((t - take - 5) / (later - take - 4)), wind = ease(t, take + 5, 1.4);
    view(c, lerp(470, 610, on), lerp(276, 246, on), lerp(1.02, 1.42, on), () => {
      full(c, airway);
      field(c, t, wind);
      for (let n = 0; n < 4; n++) {
        const u = ((t - take) / 2.99 + n / 4) % 1;
        light(c, lerp(mouth[0], 250, u), lerp(mouth[1], 300, u), 90 + 430 * u, .2 * wind * sin(PI * u), "#fff0b8");
      }
      light(c, mouth[0], mouth[1], 190 + 12 * sin(t), .3 + .2 * wind, "#ffe9a0");
      const random = brushRandom(61);
      for (let i = 0; i < 120; i++) {
        const u = (random() + .16 * t * (.6 + random())) % 1, a = PI * (.86 + .5 * random()), far = 940 * u ** 1.7;
        dot(c, mouth[0] + far * cos(a), mouth[1] - far * sin(a) * .7, .5 + 1.7 * u, wash("#d9a63c", .5 * wind * sin(PI * u)));
      }
    });
  });
}

function afterwards(c: Pen, t: number, m: Moments) {
  const many = m("later", "可很多从小", "But many people"), old = m("later", "老了以后", "what they'll do");
  if (t < many + .8) helped(c, t, m);
  faded(c, ease(t, many - .5, 1.3), () => {
    const on = ease(t, many - .5, m("kiss") - many + 1.5), up = ease(t, old - 1, 4);
    view(c, lerp(470, 500, on), lerp(272, 250, on), lerp(1.03, 1.2, on), () => {
      full(c, morning);
      light(c, 785, 215, 180 + 170 * up, .16 + .3 * up, "#ffd98a");
    });
  });
}

function again(c: Pen, t: number, m: Moments) {
  const start = m("kiss"), less = m("kiss", "没有从前", "It isn't as salty"), day = ease(t, less - .8, 1.8), away = clamp((t - less + 1) / (m("finale") - less + 2));
  if (day < 1) {
    view(c, 520, 250, lerp(1.32, 1.24, ease(t, start, 4)), () => byCandle(c, t, brow, flame));
    shade(c, ease(t, less - 1.7, .9));
  }
  // The door stands open, she has her coat on, and one hook is empty again.
  faded(c, day, () => view(c, lerp(462, 480, away), lerp(196, 262, away), lerp(1.5, 1.05, ease(away, 0, 1)), () => {
    full(c, door);
    // And one thing more, before she goes.
    if (t > m.end("kiss") + 2.8) full(c, leaving);
    turn(c, t, m.end("kiss") + 2.8);
    light(c, 856, 150, 380, .16 + .05 * sin(.8 * t), "#ffeeb0");
  }));
}

export function paint(c: Pen, t: number, m: Moments) {
  if (t < m("title")) return opening(c, t, m);
  if (t < m("bridge")) return card(c, t, m("title"), m("bridge"));
  if (t < m("scissors") + 1) return bridge(c, t, m);
  // One second longer than its lines: the next picture still comes in over it.
  if (t < m("onegone") + 1) return illness(c, t, m);
  if (t < m("later")) return deep(c, t, m);
  if (t < m("kiss")) return afterwards(c, t, m);
  again(c, t, m);
}
