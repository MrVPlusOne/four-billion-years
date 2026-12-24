// The population and the family. Two ways to count the same pair of cards.
import { tr } from "../../i18n";
import { bloom, dot, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { pea } from "./loose-art";
import { blue, card, emblem, rust, vector } from "./settle-art";
import { family } from "./settle-family";

// Large-population limit of sims/sickle.ts. Of the random pairs, (1-q)²
// risk malaria, q² risk sickle-cell disease and 2q(1-q) survive both.
// Count the sickle copies in the survivors, then pair afresh. In a finite
// sample of 200 the last copies can be lost by chance.
function trace(q: number, malaria: number, generations: number) {
  const values = [q];
  for (let i = 0; i < generations; i++) {
    const ordinary = (1 - q) ** 2 * (1 - malaria);
    const mixed = 2 * q * (1 - q), two = q * q * (1 - .8);
    q = (mixed / 2 + two) / (ordinary + mixed + two);
    values.push(q);
  }
  return values;
}

const converge = 48, climb = 28, decline = 70;
const rare = trace(.03, .15, converge), common = trace(.36, .15, converge);
const worse = trace(rare[converge], .3, climb), gone = trace(worse[climb], 0, decline);
const generations = [...rare, ...worse.slice(1), ...gone.slice(1)];

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("settle", zh, en);
  return {
    spread: at("越来越多", "keep spreading"), think: at("算一算", "Think it through"),
    rare: at("坏的还少", "While it's rare"), pair: at("碰上的", "it mostly gets paired"),
    shields: at("盾牌多", "Lots of shields"), knives: at("刀子少", "few knives"),
    up: at("它就涨", "so it goes up"), common: at("它一多", "Once it's common"),
    two: at("两份坏的", "two bad ones"), more: at("刀子多了", "More knives"),
    down: at("它又往下掉", "it comes down"), meet: at("到了某个地方", "Somewhere in between"),
    cancel: at("两头正好抵消", "the two cancel"), balance: at("就停住了", "there it settles"),
    test: at("在电脑里", "Try it in a computer"),
    increase: at("疟疾凶一点", "Make the malaria worse"), high: at("停的地方", "and it settles higher"),
    off: at("把疟疾整个拿掉", "Take the malaria away"), fall: at("坏的就慢慢变少", "the bad copy slowly"),
    hide: at("可它会藏", "But next to"), pea: at("跟那颗圆豆", "like in that round pea"),
    end: m("quarter"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const dusk = ease(t, p.end, 1.15);
  c.drawImage(ground(), 0, 0, W, H);
  if (dusk < 1) {
    const start = ease(t, p.think, Math.max(1.4, p.rare - p.think + .24));
    const test = ease(t, p.test, 1.5);
    faded(c, ease(start, .75, .25) * (1 - dusk), () => plot(c, t, p, test));
    faded(c, 1 - ease(test, 0, .56), () => partners(c, t, p, start));
    faded(c, ease(test, .34, .66) * (1 - dusk), () => experiment(c, t, p));
  }
  faded(c, dusk, () => family(c, t, m));
}

function partners(c: Pen, t: number, p: Plan, start: number) {
  const spread = ease(t, p.spread, 1.86) * (1 - start);
  const swap = ease(t, p.two, .84);
  const together = ease(t, p.cancel, .85);
  const x = lerp(480, 124, start), y = lerp(260, 155, start);
  const width = lerp(221, 104, start), lean = -.14 + .014 * Math.sin(1.4 * t);
  // The question is still open. A single mark multiplied across the fan.
  for (let i = 3; i > 0; i--) {
    for (const s of [-1, 1]) {
      const u = s * i * spread;
      faded(c, ease(spread, .15, .6), () => card(c, x + 104 * u, y + 11 * u * u, width * .91, true, .23 * u));
    }
  }
  faded(c, 1 - together, () => card(c, x, y, width, true, lean));
  const pair = ease(t, p.pair, .84);
  faded(c, pair * (1 - together), () => {
    c.translate(249 + 49 * (1 - pair), y);
    c.scale(Math.abs(Math.cos(Math.PI * swap)), 1);
    card(c, 0, 0, 104, swap > .5, .12);
  });
  say(c, tr("少见", "Rare"), 185, 45, { size: 26, weight: 650, alpha: ease(t, p.rare) * (1 - ease(t, p.common, .38)) });
  say(c, tr("常见", "Common"), 185, 45, { size: 26, weight: 650, alpha: ease(t, p.common + .38, .42) * (1 - ease(t, p.meet)) });

  // Follow one marked copy at a time. Its partner is also marked with
  // probability q. Each stamp represents one pairing of that copy.
  faded(c, 1 - together, () => {
    for (let i = 0; i < 30; i++) {
      const change = ease(t, p.more + .05 * (29 - i), .45);
      const flip = i >= 30 - Math.round(common[0] * 30) && i < 29 ? change : 0;
      const show = i === 29 ? ease(t, p.knives) : ease(t, p.shields + .017 * i, .47);
      const h = 36 * (1 - .82 * Math.sin(Math.PI * flip));
      faded(c, show, () => emblem(c, 62 + i % 6 * 49, 275 + Math.floor(i / 6) * 43, h, i === 29 || flip > .5));
    }
  });
  faded(c, together, () => {
    // The two pressures balance. Their incidences need not be equal.
    for (let i = 0; i < 2; i++) {
      const y = 145 + 208 * i;
      card(c, 79, y, 68, true, -.11);
      card(c, 153, y, 68, !!i, .11);
      emblem(c, 266, y, 105, !!i);
      c.save();
      c.translate(347, y);
      c.scale(1, i ? -1 : 1);
      line(c, "M0 33V-33M-11-21L0-33L11-21", i ? rust : blue, 5);
      c.restore();
    }
  });
}

function experiment(c: Pen, t: number, p: Plan) {
  const more = ease(t, p.increase, .83), none = ease(t, p.off, .95), hide = ease(t, p.hide, .85);
  faded(c, 1 - hide, () => {
    faded(c, 1 - none, () => {
      vector(c, 153, 228, 285 - 70 * more, t);
      faded(c, more, () => {
        vector(c, 104, 99, 158, t + 2);
        vector(c, 203, 314, 144, t + 4);
      });
    });
    const style = { size: 25, weight: 640 };
    say(c, tr("疟疾", "Malaria"), 157, 409, { ...style, alpha: 1 - ease(more, 0, .5) });
    say(c, tr("疟疾更凶", "Worse malaria"), 157, 409, { ...style, alpha: ease(more, .5, .5) * (1 - ease(none, 0, .5)) });
    faded(c, none, () => {
      say(c, tr("没有疟疾", "No malaria"), 157, 409, { ...style, alpha: ease(none, .5, .5) });
      faded(c, .6, () => vector(c, 153, 225, 240, 0));
      line(c, "M69 321L247 134", rust, 6);
    });
  });
  const round = ease(t, p.pea, 1.17);
  faded(c, hide, () => {
    const close = ease(t, p.hide + .44, Math.max(.65, p.pea - p.hide - .44));
    const width = lerp(99, 72, close);
    card(c, lerp(98, 65, close), 239 - 37 * close, width, true, -.1);
    card(c, lerp(218, 147, close), 246 - 37 * close, width, false, .09);
    faded(c, round, () => pea(c, 254, 161 + 41 * round, 51, 2, 0));
  });
}

// The two starting points share one vertical scale. Give the experiment
// room by shortening the horizontal distance per generation.
function plot(c: Pen, t: number, p: Plan, test: number) {
  const left = lerp(435, 365, test), base = 422;
  const x = (g: number) => left + (807 - left) * g / (converge + (climb + decline) * test);
  const y = (q: number) => base - 810 * q;
  const rise = ease(t, p.up, Math.max(1.4, p.common - p.up + .4));
  const drop = ease(t, p.down, Math.max(1.4, p.meet - p.down + .42));
  const meet = ease(t, p.meet, p.balance - p.meet + .37);
  const high = ease(t, p.high, Math.min(1.75, p.off - p.high));
  const sink = clamp((t - p.fall) / (p.end - p.fall - 1.5));
  say(c, tr("模型中镰状基因的占比", "Share of sickle copies in the model"), left, 47, { size: 25, align: "left", weight: 660 });
  say(c, tr("世代数 →", "Generations →"), 884, 456, { size: 24, align: "right" });
  for (const q of [0, .2, .4]) {
    line(c, `M${left - 6} ${y(q)}H888`, q ? wash(C.machine, .29) : C.inkSoft, q ? 1.1 : 2);
    say(c, Math.round(q * 100) + "%", left - 15, y(q), { align: "right", size: 21 });
  }
  line(c, `M${left} ${y(.43)}V${base}`, C.inkSoft, 2);
  function trail(values: number[], step: number, ink: string, alpha: number, mark: number) {
    const n = Math.floor(step), q = lerp(values[n], values[n + 1] ?? values[n], step - n);
    const u = x(step), v = y(q);
    const path = new Path2D();
    for (let i = 0; i <= n; i++) path.lineTo(x(i), y(values[i]));
    path.lineTo(u, v);
    line(c, path, ink, 4.5);
    path.lineTo(u, base);
    path.lineTo(left, base);
    c.save(); c.clip(path);
    const tile = cached("trail" + ink, () => plate(540, 380, a => {
      const all = new Path2D();
      all.rect(0, 0, 540, 380);
      a.fillStyle = wash(ink, .06); a.fill(all);
      for (let i = 0; i < 5; i++) bloom(a, 117 * i, 327, 164, 173 + 73 * Math.sin(i), ink, .093, 14 + i);
      grain(a, all, .18);
    }));
    faded(c, ink === rust ? 1 - .88 * test : 1, () => c.drawImage(tile, 355, 42, 540, 380));
    c.restore();
    faded(c, alpha, () => {
      dot(c, u, v, 13, C.paper);
      dot(c, u, v, 10.5, mix(ink, C.ink, .18));
      dot(c, u, v, 7, C.energy);
    });
    const percent = q < .035 && step > converge ? (q * 100).toFixed(1) : Math.round(q * 100);
    say(c, percent + "%", u + 20, v - 13, { size: 32, weight: 720, align: "left", color: ink, alpha: mark });
  }
  // Pin both initial frequencies to generation zero. The gold dots leave
  // these marks behind as the two populations approach the same frequency.
  const read = 1 - ease(t, p.meet, .41);
  const step = 12 * rise + (converge - 12) * meet + climb * high + decline * sink;
  trail(common, 7 * drop + (converge - 7) * meet, rust, ease(t, p.common) * (1 - meet), read * ease(drop, .21, .32));
  trail(generations, step, blue, 1, read * ease(rise, .47, .33) + ease(t, p.balance));
  faded(c, read, () => {
    function start(q: number, ink: string, label: string) {
      const v = y(q);
      dot(c, left, v, 6, ink);
      line(c, `M${left + 14} ${v}h76`, wash(ink, .64), 1.7);
      say(c, label, left + 101, v, { size: 24, weight: 640, color: ink, align: "left" });
      say(c, Math.round(q * 100) + "%", left + 201, v, { size: 32, weight: 710, color: ink, align: "left" });
    }
    start(rare[0], blue, tr("起点一", "Start 1"));
    start(common[0], rust, tr("起点二", "Start 2"));
  });

  // Leave the last reading beside each plateau as the ball moves on.
  const level = { size: 30, weight: 670, color: blue };
  const low = rare[converge], peak = worse[climb];
  say(c, Math.round(low * 100) + "%", x(converge - 12), y(low) + 30, { ...level, alpha: ease(t, p.high + .32) });
  say(c, Math.round(peak * 100) + "%", x(converge + climb - 8), y(peak) - 31, { ...level, alpha: ease(t, p.fall + .28) });
}
