// Evolution in a test tube. A virus's RNA is copied against the clock in one tube
// after another, and what comes out of tube 74 has thrown most of itself away.
import type { Pen } from "../../sims/illustration";
import { bloom, fill, line, plate } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { tr } from "../../i18n";
import { stand, type Person } from "./genes-art";
import {
  LONG, SPEEDS, TUBE, bacterium, ball, bar, chance, copier, cork, crown, folded, letter, minutes, mouth, pipette,
  short, strip, tag, timer, tube, virus, wall,
} from "./spiegelman-art";

/** The original, a copy fresh from the machine, and what the race makes of them. */
const RNA = SPEEDS[0], NEW = mix(SPEEDS[0], C.paper, .72), FRESH = mix(SPEEDS[0], C.paper, .15), WINNER = SPEEDS[3], LAST = 74;

export function paint(c: Pen, t: number, m: Moments) {
  const open = m("short") - .8, fall = m("fitness") - .5;
  if (t < open + 1.2) laboratory(c, t, m, open);
  if (t >= open && t < fall + .7) faded(c, ease(t, open + .55, .55), () => compared(c, t, m));
  if (t >= fall) faded(c, ease(t, fall, .6), () => descendants(c, t, m, fall));
}

// ---- The bench, and the journey from tube 1 to tube 74 ----

/** Where the row of tubes runs to. Tube `u` places further on is drawn 1 / (1 + PACE u) as large. */
const FAR = { x: 960, y: 196 }, PACE = .42;
const LIP = 56, FLOOR = LIP + TUBE.h;
/** The tubes on the way to the last one. The view rests at every other of them, each time with less time on the clock. */
const ROUNDS = [2, 14, 30, 53, 67, LAST];

function laboratory(c: Pen, t: number, m: Moments, open: number) {
  const dive = m("race", "选手是一段", "His contestant") - .5;
  const put = m("race", "放进下一管", "into the next tube"), skip = m("race", "一轮比一轮", "Each round") + .55, faster = m("race", "只有抄得快的", "only the fast");
  const who = m("race", "施皮格尔曼", "Sol Spiegelman"), last = m("spiegelman"), end = last - .4;
  const inside = ease(t, dive + .75, .55) * (1 - ease(t, put - .12, .45));
  if (inside < 1) {
    const zoom = Math.exp(through(t, [dive, 0], [dive + 1.3, 1.9], [put - .2, 1.5], [put + .6, 0], [last + .3, 0], [last + 1.6, .1], [open + .3, .1], [open + 1.3, 2.2]));
    // From the first tube into the second, then a walk past the rounds where the time gets shorter, and the last tube.
    const p = t < put ? 1 + 2.2 * (1 - ease(t, m("race") - 1.4, who - m("race") + 1.6)) : 1 + ease(t, put + .1, .75);
    const second = Math.max(skip + 1.1, faster - 1.25), third = Math.max(second + 1.4, Math.min(faster + .4, end - 2.1));
    const walk = through(t, [second, 1], [second + .8, 3], [third, 3], [third + .8, 5]);
    const HERO = 230, SEAL = 440;
    // The camera dives at the liquid of the tube in front.
    const near = clamp(zoom / 1.2 - .95), asked = ease(t, end, 1.6);
    const tx = lerp(W / 2, t < end ? HERO : SEAL, clamp(near * 1.4 + asked)), ty = lerp(lerp(H / 2, 335, clamp(near * .9)), 252, asked * (1 - ease(t, open, 1.2)));
    const drop = {
      dip: through(t, [put + .05, 1], [put + .35, 0], [put + .75, 0], [put + 1.05, 1]),
      full: through(t, [put + 1.05, 1], [put + 1.35, .35]),
      shown: t < put - .5 ? 0 : 1,
    };
    camera(c, tx, ty, zoom, () => {
      const rounds = ease(t, skip, .6), sealed = ease(t, end, .7);
      if (rounds < 1) bench(c, t, p, HERO, i => i, LAST, drop);
      if (rounds > 0 && sealed < 1) faded(c, rounds, () => bench(c, t, walk, HERO, i => ROUNDS[i - 1], ROUNDS.length, undefined, ease(t, third + .9, 1.4)));
      if (sealed > 0) faded(c, sealed, () => {
        bench(c, t, LAST, SEAL, i => i, LAST);
        c.save();
        c.translate(SEAL, LIP);
        secret(c, t, 1 - ease(t, open + .3, .6));
        c.translate(0, -60 * ease(t, open, .4));
        c.rotate(.5 * ease(t, open, .5));
        faded(c, 1 - ease(t, open + .15, .4), () => cork(c));
        c.restore();
      });
    });
    // The man whose race it is.
    faded(c, during(t, who - .15, dive + .35, .45), () => {
      card(c, 700, 388, 416, 178);
      const photo = new Path2D();
      photo.roundRect(508, 314, 122, 148, 5);
      c.save();
      c.clip(photo);
      c.drawImage(ground("water"), 0, 0, W, H);
      stand(c, SPIEGELMAN, "spiegelman", 569, 386, .98);
      c.drawImage(combed(), 569 - 44, 386 - 66, 88, 66);
      c.restore();
      line(c, photo, C.inkSoft, 1.8);
      say(c, tr("索尔·施皮格尔曼", "Sol Spiegelman"), 768, 368, { size: tr("zh", "en") === "zh" ? 30 : 32, weight: 600, serif: true, halo: false });
      say(c, "1967", 768, 416, { size: 36, weight: 600, halo: false });
    });
    // One number at a time: which tube this is, and then only the clock, which allows each round less time.
    say(c, tr("第 2 管", "Tube 2"), 680, 420, { size: 54, weight: 700, alpha: during(t, put + .25, skip + .15, .3) });
    faded(c, ease(t, skip - .05, .4) * (1 - ease(t, end, .4)), () => {
      const legs = [skip, second + .8, third + .8, end + .6], i = t < second + .4 ? 0 : t < third + .4 ? 1 : 2;
      const allowed = through(t, [second + .1, 20], [second + .7, 10], [third + .1, 10], [third + .7, 5]);
      clock(c, allowed, clamp((t - legs[i]) / ((i === 0 ? second : i === 1 ? third : end + .4) - legs[i])), 1, minutes(ROUNDS[2 * i]));
    });
  }
  if (inside > 0) faded(c, inside, () => within(c, t, m, dive, put));
}

/** In his fifties when he ran it. */
const SPIEGELMAN: Person = { hair: "bald", tint: "grey", skin: "fair", wear: "slate", neck: "collar", cloth: "buttons", glasses: true, old: true, look: -.4 };

/** His short grey hair, well back at the temples and flat on the head. */
const combed = () => cached("combed", () => plate(88, 66, c => {
  c.translate(44, 66);
  const hair = new Path2D("M-36 -4C-40 -26 -32 -52 -3 -55C25 -56 40 -30 36 -4C34 -13 34 -22 31 -30C28 -41 20 -47 13 -46C7 -40 -5 -39 -11 -46C-20 -47 -28 -41 -31 -30C-34 -22 -34 -13 -36 -4Z"), ink = "#9b9890";
  fill(c, hair, ink);
  c.save();
  c.clip(hair);
  for (let i = -7; i <= 7; i++) line(c, `M${i * 4.6} -30Q${i * 5.6} -50 ${i * 3.4 + 4} -64`, mix(ink, i % 2 ? C.paper : C.ink, .35), 1);
  c.restore();
  line(c, hair, mix(ink, C.ink, .6), 1.6);
}));

/** Paper under words and dials, where the picture behind is too busy to read them on. */
function card(c: Pen, x: number, y: number, w: number, h: number) {
  const sheet = new Path2D();
  sheet.roundRect(x - w / 2, y - h / 2, w, h, 12);
  fill(c, sheet, C.paper);
  line(c, sheet, C.inkSoft, 1.8);
}

function clock(c: Pen, allowed: number, spent: number, hand: number, label: number) {
  card(c, 780, 176, 226, 288);
  c.save();
  c.translate(780, 152);
  c.scale(1.06, 1.06);
  timer(c, allowed, spent, hand);
  c.restore();
  say(c, tr(`${label} 分钟`, `${label} min`), 780, 282, { size: 46, weight: 700, halo: false });
}

/**
 * The row of tubes as seen from beside tube `p`, which stands at `hero`. Place `i` of
 * the row, up to `count`, holds the tube with the number `number(i)`.
 */
function bench(c: Pen, t: number, p: number, hero: number, number: (i: number) => number, count: number, drop = { dip: 0, full: 0, shown: 0 }, fast = 0) {
  c.drawImage(wall(), -60 - 5 * (p - 1), 0, 1400, 540);
  const size = (u: number) => 1 / (1 + PACE * u);
  const at = (u: number, y: number): [number, number] => {
    const s = size(u);
    return [FAR.x + (hero - FAR.x) * s, FAR.y + (y - FAR.y) * s];
  };
  const begin = Math.max(-1.75, .4 - p), end = count - p + .45;
  const rail = (y: number, h: number) => {
    const [x1, y1] = at(begin, y), [x2, y2] = at(end, y);
    bar(c, x1, y1, h * size(begin), x2, y2, h * size(end));
  };
  rail(LIP + 96, 16);
  rail(FLOOR - 6, 44);
  const stand = (i: number) => {
    const u = i - p, s = size(u), [x, y] = at(u, LIP);
    if (x < -120) return;
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    tube(c, RNA, s < .09 ? undefined : () => crowd(c, t, number(i), number(i) === LAST ? 0 : 1, fast));
    c.restore();
    tag(c, number(i), ...at(u, FLOOR + 16), s);
  };
  const first = Math.max(1, Math.ceil(p - 1.75));
  let i = count;
  for (; i > p + .5 && i >= first; i--) stand(i);
  if (drop.shown > 0) faded(c, drop.shown, () => {
    c.save();
    c.translate(hero, lerp(24, 268, drop.dip));
    pipette(c, drop.full, RNA);
    c.restore();
  });
  for (; i >= first; i--) stand(i);
}

/** The strands of tube `i`, each rolled up small, in the colour of its speed. One after another gives way to the fast ones, `fast` of the way. */
function crowd(c: Pen, t: number, i: number, alpha: number, fast: number) {
  if (!alpha) return;
  for (let j = 0; j < 28; j++) {
    const kind = fast > .05 + .9 * chance(i, j) ? 3 : 0;
    const y = TUBE.level + 22 + (TUBE.h - TUBE.level - 46) * chance(i, j + 50);
    const x = 64 * (chance(i, j + 90) - .5) * (y > TUBE.h - 40 ? .6 : 1);
    const r = 7.5;
    ball(c, x + 4 * Math.sin(t * (.7 + chance(j, 1)) + j), y + 5 * Math.cos(t * (.6 + chance(j, 2)) + 2 * j), r, SPEEDS[kind]);
  }
}

/** Something moves in the last tube, and the water is too cloudy to say what. */
function secret(c: Pen, t: number, murk: number) {
  if (murk <= 0) return;
  const { h, r, level } = TUBE;
  c.save();
  c.globalAlpha *= murk;
  c.clip(new Path2D(`M${-r + 5} ${level}V${h - r}A${r - 5} ${r - 5} 0 0 0 ${r - 5} ${h - r}V${level}Z`));
  const puff = (name: string, ink: string, seed: number) => cached(`murk-${name}`, () => plate(200, 200, c => {
    for (let i = 0; i < 7; i++) bloom(c, 100, 100, 64 - 8 * i, 60 - 7.5 * i, ink, .22, seed + i);
  }));
  const pale = puff("pale", mix(WINNER, C.paper, .55), 40);
  for (let i = 0; i < 5; i++) {
    c.save();
    c.translate(26 * Math.sin(t * .5 + i * 2.1), lerp(level + 20, h - 30, i / 4) + 9 * Math.cos(t * .6 + i));
    c.rotate(t * (i % 2 ? .3 : -.24) + i);
    c.drawImage(pale, -60, -60, 120, 120);
    c.restore();
  }
  c.restore();
}

// ---- Inside tube 1 ----

const LETTERS = 4217, STEP = .05, HORIZON = 172, LENS = 620, EYE = .62, TAPE = .062;

/** The strand on its way to the horizon: 4,217 letters, evenly spaced, each at its place on the floor of the tube. */
const road = (() => {
  const x = new Float32Array(LETTERS), z = new Float32Array(LETTERS);
  const spot = (a: number): [number, number] => {
    const deep = 1.22 * Math.exp(.198 * (a - .43 * Math.sin(2 * a)) / Math.PI);
    return [Math.sin(a) * deep * (.68 + .5 * Math.exp(-(a - 1) / 2.6)), deep];
  };
  let a = -.9, gone = 0, [px, pz] = spot(a);
  for (let i = 0; i < LETTERS;) {
    a += .0015;
    const [qx, qz] = spot(a), d = Math.hypot(qx - px, qz - pz);
    gone += d;
    if (gone >= STEP) {
      x[i] = qx;
      z[i++] = qz;
      gone -= STEP;
    }
    px = qx;
    pz = qz;
  }
  return { x, z };
})();

/** Where letter `i` is in the frame at second `t`, `up` above the strand, and how large its surroundings are. */
function onRoad(i: number, t: number, up: number): [number, number, number] {
  const { x: xs, z: zs } = road, a = Math.floor(i), b = Math.min(a + 1, LETTERS - 1);
  const x = lerp(xs[a], xs[b], i - a), s = LENS / lerp(zs[a], zs[b], i - a);
  const sway = .02 * Math.sin(i * .05 + t * 1.3) + .012 * Math.sin(i * .021 - t * .9);
  return [W / 2 + (x + .02 * Math.sin(i * .03 + t)) * s, HORIZON + (EYE - up - sway) * s, s];
}

/** Letters `from` to `to` of the strand as a standing tape. `lift(i)` raises it. */
function tape(c: Pen, t: number, from: number, to: number, skip: number, ink: string, haze: number, lift: (i: number) => number) {
  const top: [number, number][] = [], foot: [number, number][] = [], marks = new Path2D(), signs: [number, number, number, number][] = [];
  const turned = road.x[to] < road.x[from];
  const s = LENS / road.z[from], near = s > 190;
  for (let i = from; i <= to; i += skip) {
    const up = lift(i), a = onRoad(i, t, up + TAPE), b = onRoad(i, t, up);
    top.push([a[0], a[1]]);
    foot.push([b[0], b[1]]);
    if (s < 28) continue;
    if (near) {
      const [x, y] = onRoad(i, t, up + TAPE / 2), room = Math.abs(onRoad(i + 1, t, 0)[0] - x), size = Math.min(s * .052, room * 1.15);
      if (size > 9 && room > s * .024) {
        if (x > -20 && x < W + 20) signs.push([i, x + room / 2 * (turned ? -1 : 1), y, size]);
        continue;
      }
    }
    const kind = Math.floor(chance(i, 7) * 4), tall = (b[1] - a[1]) * [.35, .55, .75, .9][kind];
    marks.moveTo(b[0], b[1] - 1);
    marks.lineTo(b[0], b[1] - tall);
  }
  const body = new Path2D(), edges = new Path2D();
  top.forEach(([x, y], i) => { body.lineTo(x, y); i ? edges.lineTo(x, y) : edges.moveTo(x, y); });
  foot.forEach(([x, y], i) => { i ? edges.lineTo(x, y) : edges.moveTo(x, y); });
  foot.reverse().forEach(([x, y]) => body.lineTo(x, y));
  fill(c, body, mix(mix(ink, C.paper, turned ? .12 : .32), "#cfe3e9", haze));
  const rim = mix(mix(ink, C.ink, .6), "#cfe3e9", haze);
  line(c, marks, rim, Math.max(.4, s * .008));
  line(c, edges, rim, clamp(s * .006, .5, 2.6));
  for (const [i, x, y, size] of signs) say(c, "AUGC"[Math.floor(chance(i, 7) * 4)], x, y, { size, weight: 700, color: mix(ink, C.ink, .82), halo: false });
}

/** Where the strand crosses the middle of the frame at a distance. The enzyme starts near there and copies `reach` letters. */
const crossing = (deep: number) => {
  let best = 0, miss = Infinity;
  for (let i = 0; i < LETTERS; i++) {
    const off = Math.abs(road.x[i]) + 9 * Math.abs(road.z[i] - deep) / deep;
    if (off < miss) [best, miss] = [i, off];
  }
  return best;
};
const enzymeAt = (() => {
  const deep = 1.6, middle = crossing(deep), onward = Math.sign(road.x[middle + 1] - road.x[middle]), half = Math.round(deep * .5 / STEP);
  return { from: middle - half + Math.round(onward * -.1 * deep / STEP), reach: 2 * half };
})();

function within(c: Pen, t: number, m: Moments, dive: number, put: number) {
  const long = m("race", "有四千多", "more than four"), origin = m("race", "来自一种", "from a virus");
  const parts = m("race", "原料", "The raw materials"), enzyme = m("race", "负责抄写", "the enzyme that");
  const go = m("race", "抄一会", "He let it copy"), take = m("race", "取出一点", "then move");
  c.drawImage(ground("water"), 0, 0, W, H);
  c.drawImage(cached("tube-depth", () => plate(W, H, c => {
    for (let i = 0; i < 7; i++) bloom(c, 140 * i + 40, HORIZON + 40, 190, 70 + 20 * chance(i, 1), C.membrane, .05, 7 + i);
    for (let i = 0; i < 6; i++) bloom(c, 960 * chance(i, 5), 480, 260, 60, mix(C.membrane, C.ok, .5), .06, 30 + i);
  })), 0, 0, W, H);
  // Close to the letters first, then up until the whole length is in sight.
  const done = enzymeAt.reach * clamp(.42 * ease(t, enzyme + .5, go - enzyme - .3) + .58 * clamp((t - go) / (put - go + .3)) ** 1.1), begun = enzymeAt.from, at = begun + done;
  const [mx, my] = onRoad(at, t, TAPE);
  const push = ease(t, enzyme - .2, 1.3);
  const zoom = Math.exp(through(t, [dive + .7, .95], [long - .1, .85], [long + 1.7, 0]) + .36 * push);
  const cx = lerp(through(t, [dive + .7, 330], [long - .1, 560], [long + 1.7, W / 2]), lerp(W / 2, mx, .7), push);
  const cy = lerp(through(t, [long - .1, 400], [long + 1.7, H / 2]), 330, push);
  const seenAt = (x: number, y: number): [number, number] => [W / 2 + (x - cx) * zoom, H / 2 + (y - cy) * zoom];
  const landed = ease(t, enzyme - .1, .7);
  camera(c, cx, cy, zoom, () => {
    // Far to near, so that nearer loops pass in front.
    for (let to = LETTERS - 1; to > 0;) {
      const deep = road.z[to], span = deep > 14 ? 90 : deep > 6 ? 48 : 20, from = Math.max(0, to - span);
      tape(c, t, from, to, deep > 14 ? 6 : deep > 6 ? 3 : 1, RNA, clamp((deep - 2.5) / 34, 0, .7), () => 0);
      const x = Math.max(begun, from), y = Math.min(Math.floor(at), to);
      // The new strand leaves the machine and lifts away from the old one.
      if (y > x) tape(c, t, x, y, deep > 6 ? 3 : 1, NEW, clamp((deep - 2.5) / 34), i => .075 + .0028 * (at - i));
      to = from;
    }
    loose(c, t, ease(t, parts - .1, .8), [mx, my], ease(t, enzyme + .6, .6), 1 - ease(t, enzyme - .1, .6));
    const [x, y, k] = onRoad(at, t, TAPE / 2);
    machine(c, x, y - 160 * (1 - landed), k * .0031, landed, t);
  });

  // A virus shell with the same strand packed into it, on the bacterium it infects.
  const seen = during(t, origin - .1, parts + .1, .45);
  faded(c, seen, () => {
    c.save();
    c.translate(788, 104 + 4 * Math.sin(t));
    c.rotate(.12);
    bacterium(c, 236);
    c.restore();
    c.save();
    c.translate(lerp(590, 626, ease(t, origin, 1.2)), 104 + 3 * Math.sin(t * 1.3));
    virus(c, 52, true);
    c.restore();
    say(c, tr("病毒", "Virus"), 556, 104, { size: 26, weight: 600, align: "right" });
    say(c, tr("细菌", "Bacterium"), 800, 186, { size: 26, weight: 600 });
  });
  const count = Math.round(lerp(1, 42, ease(t, long + .05, 1.15))) * 100;
  say(c, tr(`约 ${count.toLocaleString("en")} 个字母`, `About ${count.toLocaleString("en")} letters`), 56, 84,
    { size: 40, weight: 700, align: "left", alpha: during(t, long + .3, parts + .1, .4) });
  say(c, tr("原料", "Raw materials"), 56, 84, { size: 34, weight: 700, align: "left", alpha: during(t, parts, enzyme + .15, .35) });
  const [ex, ey] = seenAt(mx, my);
  faded(c, during(t, enzyme + .15, go + .25, .4), () => {
    const x = clamp(ex, 190, 770), y = ey - 150;
    line(c, `M${x} ${y}V${ey - 84}`, C.inkSoft, 2.4);
    card(c, x, y, tr("zh", "en") === "zh" ? 226 : 340, 54);
    say(c, tr("负责抄写的酶", "The copying enzyme"), x, y + 1, { size: 30, weight: 700, halo: false });
  });

  // Finished copies rise, and the dropper takes some of them.
  const down = ease(t, take - .55, .5), tip: [number, number] = [480, lerp(-60, 218, down)];
  const suck = (n: number) => clamp((t - take - .05 * n) / .55);
  const copies = Array.from({ length: 5 }, (_, n) => {
    const out = ease(t, go + .05 + .13 * n, .6), k = suck(n) ** 2, taken = n < 4;
    const x0 = [640, 230, 770, 640, 870, 130, 850, 330][n], y0 = [260, 262, 350, 420, 440, 410, 296, 150][n];
    const x = lerp(x0, tip[0] + 12 * Math.sin(n * 2), taken ? k : 0), y = lerp(y0 + 40 * (1 - out) + 5 * Math.sin(t + n), tip[1] - 40 - 24 * n * k, taken ? k : 0);
    return { x, y, out, size: lerp([92, 100, 96, 84, 112, 112, 112, 108][n], 62, taken ? k : 0), tilt: .3 * Math.sin(n * 7 + t * .7) + (taken ? 1.3 * k : 0) };
  });
  for (const { x, y, out, size, tilt } of copies) faded(c, out, () => {
    c.save();
    c.translate(x, y);
    c.rotate(tilt);
    folded(c, size, FRESH);
    c.restore();
  });
  if (down > 0) {
    c.save();
    c.translate(...tip);
    mouth(c);
    c.restore();
  }
}

function machine(c: Pen, x: number, y: number, k: number, alpha: number, t: number) {
  faded(c, alpha, () => {
    const beat = 2.5 * k * Math.sin(t * 9);
    copier(c, "back", x, y + beat, k);
    copier(c, "front", x, y - beat, k);
  });
}

/** Single letters adrift. Some of them find the enzyme and go in. The `idle` rest leave it the picture. */
function loose(c: Pen, t: number, shown: number, [mx, my]: [number, number], fed: number, idle: number) {
  for (let i = 0; i < 52; i++) {
    const alpha = clamp(shown * 1.8 - chance(i, 1) * .8) * (i < 14 ? 1 : idle);
    if (alpha <= 0) continue;
    const depth = chance(i, 2), k = lerp(.5, 1.15, depth ** 2);
    const x = -30 + 1020 * chance(i, 3) + 26 * Math.sin(t * (.3 + .3 * chance(i, 5)) + i);
    const y = lerp(150, 520, .2 * chance(i, 4) + .8 * depth ** 1.4) + 14 * Math.sin(t * (.4 + .3 * chance(i, 6)) + 2 * i);
    let px = x, py = y, seen = alpha;
    if (i < 14) {
      // Each of these makes the trip again and again.
      const trip = (t * .55 + chance(i, 8)) % 1, k = fed * trip ** 2.2;
      px = lerp(x, mx - 30, k);
      py = lerp(y, my, k);
      seen *= lerp(1, Math.min(1, 6 * (1 - trip), 6 * trip), fed);
    }
    faded(c, seen, () => letter(c, px, py, k, i % 4, .5 * Math.sin(i + t * .6)));
  }
}

// ---- The original and the winner, side by side ----

/** Parts of the original that the winner still has: both ends, where the enzyme takes hold, and a little between. */
const KEPT: [number, number][] = [[0, .035], [.545, .565], [.885, 1]];
const LOST: [number, number][] = [[.035, .315], [.315, .545], [.565, .885]];
const LEFT = (W - LONG) / 2, SMALL = .17 * LONG;
const LANE = { long: 132, short: 262, pile: 334, row: 41 };

function compared(c: Pen, t: number, m: Moments) {
  // The whole strand is seen before it loses anything.
  const cut = Math.max(m("short", "扔掉了", "thrown away"), m("short") + .9), much = Math.max(m("short", "百分之八十三", "eighty-three"), cut + .95);
  const go = m("short", "速度大约", "and it copied");
  const shell = m("short", "造外壳", "building a shell"), entry = m("short", "钻进细菌", "getting into bacteria");
  const useless = m("short", "在试管里", "In a test tube"), wasted = m("short", "一样也用不上", "none of that"), drag = m("short", "留着", "It only slowed");
  const start = Math.max(go + .2, much + 1.5), beside = start - .3, finish = Math.max(shell - .5, go + 3), round = (finish - start) / 15;
  c.drawImage(ground("water"), 0, 0, W, H);

  // The original keeps its place all along. What will be missing from it later is named here.
  const named = ease(t, shell - .3, .4);
  const greyed = ease(t, wasted, .8), again = clamp((t - drag) * .11);
  const race = clamp((t - start) / (finish - start));
  const late = t > drag - .2;
  const head = LEFT + LONG * (late ? again : race);
  if (t > start && !late) strip(c, LEFT, LANE.long + 34, 0, race, t, RNA, { h: 22 });
  if (late) {
    faded(c, 1 - ease(t, drag - .2, .4), () => strip(c, LEFT, LANE.long + 34, 0, 1, t, RNA, { h: 22 }));
    strip(c, LEFT, LANE.long + 34, 0, again, t, RNA, { h: 22 });
  }
  const riding = ease(t, start - .5, .4), parked = 1 - during(t, finish + .1, drag, .3);
  faded(c, riding * parked, () => copier(c, "back", head, LANE.long, .84));
  const inks = [C.ok, C.machine, C.machine], when = [entry, shell, useless];
  LOST.forEach(([a, b], i) => {
    const lit = ease(t, when[i] - .1, .4), ink = mix(mix(RNA, inks[i], .75 * lit), C.dead, .85 * greyed);
    strip(c, LEFT + a * LONG, LANE.long - 5 * named * (1 - greyed), a, b, t, ink);
  });
  KEPT.forEach(([a, b]) => strip(c, LEFT + a * LONG, LANE.long, a, b, t, mix(RNA, WINNER, ease(t, much, .5))));
  faded(c, riding * parked, () => copier(c, "front", head, LANE.long, .84));

  // Its twin below throws parts away and closes up.
  const close = ease(t, cut + .55, .8), hue = mix(RNA, WINNER, ease(t, cut + .5, .8));
  const falling = clamp((t - cut) / 1.5);
  if (!falling) LOST.forEach(([a, b]) => strip(c, LEFT + a * LONG, LANE.short, a, b, t, RNA));
  else if (falling < 1) LOST.forEach(([a, b], n) => {
    const pieces = Math.round((b - a) * 60);
    for (let i = 0; i < pieces; i++) {
      const p = a + (b - a) * i / pieces, q = a + (b - a) * (i + 1) / pieces, mid = (p + q) / 2;
      const s = Math.max(0, falling * 1.5 - .5 * chance(i, n + 20)), drop = 420 * s * s;
      const x = LEFT + mid * LONG + 60 * s * (chance(i, n + 4) - .5), y = LANE.short + drop;
      faded(c, 1 - ease(s, .5, .45), () => {
        c.save();
        c.translate(x, y);
        c.rotate(3 * s * (chance(i, n + 9) - .5));
        strip(c, -(q - p) * LONG / 2, 0, p, q, t, mix(RNA, C.dead, clamp(s * 2.5)), { amp: s ? 0 : 3 });
        c.restore();
      });
    }
  });
  const gone = ease(t, much - .1, .4) * (1 - ease(t, beside - .1, .3));
  faded(c, gone, () => {
    c.save();
    c.setLineDash([3, 8]);
    c.beginPath();
    c.roundRect(LEFT + SMALL + 14, LANE.short - 15, LONG - SMALL - 14, 30, 6);
    c.strokeStyle = C.inkSoft;
    c.lineWidth = 1.8;
    c.stroke();
    c.restore();
  });
  // The one number, first where the lost part was, then beside the short strand, out of the way of its copies.
  say(c, "−83%", LEFT + SMALL + lerp((LONG - SMALL) / 2, 122, ease(t, beside, .5)), LANE.short, { size: 56, weight: 700, color: WINNER, alpha: ease(t, much - .1, .4) });

  // The race. Each pass of the enzyme over the short one leaves a copy on the pile. It ends at the fifteen the voice names.
  const passes = t < start ? 0 : Math.max(0, (Math.min(t, finish) - start) / round + 1e-6), made = Math.floor(passes);
  const swing = passes % 1, forth = made % 2 === 0;
  const spot = LEFT + SMALL * (forth ? swing : 1 - swing);
  const working = riding * (1 - ease(t, finish + .1, .3));
  if (passes > 0 && t < finish) strip(c, forth ? LEFT : LEFT + SMALL * (1 - swing), LANE.short + 31, 0, .17 * swing, t, WINNER, { h: 22 });
  const waiting = passes > 0 ? spot : LEFT;
  faded(c, working, () => copier(c, "back", waiting, LANE.short, .8));
  let from = LEFT;
  KEPT.forEach(([a, b]) => {
    strip(c, lerp(LEFT + a * LONG, from, close), LANE.short, a, b, t, hue);
    from += (b - a) * LONG;
  });
  faded(c, working, () => copier(c, "front", waiting, LANE.short, .8));
  const stay = 15;
  for (let n = 0; n < Math.min(made, stay); n++) {
    const fly = ease(t, start + (n + 1) * round, .5), gap = (LONG - 5 * SMALL) / 4;
    const x = lerp(LEFT, LEFT + (n % 5) * (SMALL + gap), fly), y = lerp(LANE.short + 31, LANE.pile + LANE.row * Math.floor(n / 5), fly);
    c.drawImage(cached("pile-strip", () => plate(170, 40, c => strip(c, 10, 20, 0, .17, 1, WINNER, { h: 24 }))),
      x - 10, y - 20 + 1.5 * Math.sin(t * 1.7 + n), 170, 40);
  }

  // Names and counts.
  const heads = 1 - ease(t, shell - .5, .35);
  say(c, tr("第 1 管", "Tube 1"), LEFT, 60, { size: 24, weight: 700, align: "left", alpha: heads });
  say(c, tr("第 74 管", "Tube 74"), LEFT, 218, { size: 24, weight: 700, align: "left", alpha: 1 - ease(t, start - .4, .3) });
  const tally = ease(t, start + .5, .4);
  say(c, tr(`${race >= 1 ? 1 : 0} 份`, race >= 1 ? "1 copy" : "0 copies"), W - LEFT, 56, { size: 38, weight: 700, align: "right", alpha: tally });
  const many = Math.min(stay, made);
  say(c, tr(`${many} 份`, many === 1 ? "1 copy" : `${many} copies`), W - LEFT, LANE.short + 6, { size: 58, weight: 700, align: "right", color: WINNER, alpha: tally });

  const name = (i: number, x: number, words: string, icon: () => void) => faded(c, ease(t, when[i] - .1, .4) * (1 - .4 * ease(t, drag, .6)), () => {
    c.save();
    c.translate(x, 62);
    icon();
    c.restore();
    say(c, words, x + 50, 64, { size: 26, weight: 600, align: "left" });
  });
  name(1, tr("zh", "en") === "zh" ? 382 : 470, tr("造外壳", "Building a shell"), () => virus(c, 32));
  name(0, 104, tr("钻进细菌", "Getting into bacteria"), () => {
    bacterium(c, 84);
    c.translate(-14, -28);
    virus(c, 13);
  });
}

// ---- What counts ----

function descendants(c: Pen, t: number, m: Moments, fall: number) {
  const tip = m("fitness", "越变越高级", "getting more"), one = m("fitness", "自然选择", "Natural selection");
  const world = m("fitness", "在眼下", "In the world");
  c.drawImage(ground("water"), 0, 0, W, H);
  // Another world washes in from above.
  const turn = ease(t, world - .1, 1.3);
  if (turn > 0) {
    c.save();
    c.beginPath();
    c.arc(W / 2, -160, 60 + 960 * turn, 0, 7);
    c.clip();
    c.drawImage(ground("earth"), 0, 0, W, H);
    for (const [x, y, w, a, late] of [[-40, 470, 330, -.2, 0], [330, 500, 260, .1, .2], [1010, 170, 300, .5, .1], [40, 90, 250, .4, .3]] as const) {
      c.save();
      c.translate(x + 10 * Math.sin(t * .5 + y), y + 6 * Math.cos(t * .6 + x));
      c.rotate(a + .04 * Math.sin(t * .7 + x));
      faded(c, ease(t, world + late, .8) * .55, () => bacterium(c, w));
      c.restore();
    }
    c.restore();
  }
  ladder(c, t, fall, tip, world);
  if (t > tip + .8) lines(c, t, one, world);
  say(c, tr("试管里", "In a test tube"), W / 2, 60, { size: 30, weight: 700, alpha: during(t, one, world + .2, .4) });
  say(c, tr("有细菌的地方", "Among bacteria"), W / 2, 60, { size: 30, weight: 700, alpha: ease(t, world + .5, .5) });
}

/** A staircase of progress, with the most elaborate strand crowned at the top. It does not stand for long. */
function ladder(c: Pen, t: number, fall: number, tip: number, world: number) {
  const over = Math.max(0, t - tip), dressed = ease(t, world + .2, .5), size = lerp(1, 1.35, ease(t, tip + .35, 1.1));
  const lean = over < .25 ? -.02 * Math.sin(over / .25 * Math.PI) : .9 * (over - .25) ** 2 * 2;
  const heights = [44, 104, 170, 240], sizes = [92, 92, 92, 100], lengths = [1, 2.4, 4, 1 / .17];
  c.save();
  c.translate(800, 440 + 500 * Math.max(0, over - .45) ** 2 * 2);
  c.rotate(Math.min(2.6, lean));
  c.translate(-800, -440);
  heights.forEach((h, i) => {
    const x = 160 + 160 * i, k = ease(t, fall + .1 + .1 * i, .5), y = 440 - h * k;
    const step = new Path2D(`M${x} ${y}H${x + 160}V441H${x}Z`);
    fill(c, step, mix(C.paper, C.energy, .12 + .07 * i));
    line(c, `M${x + 128} ${y + 8}V436M${x + 138} ${y + 8}V436M${x + 148} ${y + 8}V436`, wash(C.ink, .16), 1.4);
    line(c, step, C.inkSoft, 2.4);
  });
  c.restore();
  heights.forEach((h, i) => {
    // On the stairs until they go, then through the air: the first and last to their places, the others away.
    const x = 240 + 160 * i, y = 440 - h - [12, 24, 32, 42][i];
    const s = Math.max(0, over - .3), home = ease(t, tip + .35, 1.1);
    let px = x, py = y, spin = 0;
    if (i === 0 || i === 3) {
      px = lerp(x, i ? 710 : 250, home);
      py = lerp(y, 138, home) - 90 * Math.sin(Math.PI * home) * (i ? .3 : 1);
      spin = (i ? 1 : -1) * 2 * Math.PI * home;
    } else {
      px += 150 * s;
      py += -160 * s + 700 * s * s;
      spin = 3 * s;
    }
    faded(c, ease(t, fall + .3 + .1 * i, .4), () => {
      c.save();
      c.translate(px, py);
      c.rotate(spin);
      if (i === 3) c.scale(lerp(1, .5, dressed), lerp(1, .5, dressed));
      if (i) folded(c, sizes[i] * (i === 3 ? size : 1), mix(WINNER, RNA, i / 3), lengths[i], [1, 2, 3, 5][i]);
      else short(c, sizes[i] * size);
      c.restore();
      // Among bacteria its long instructions are worth having. They make a shell.
      if (i === 3 && dressed > 0) faded(c, dressed, () => {
        c.save();
        c.translate(px, py);
        virus(c, 46, true);
        c.restore();
      });
      if (i < 3) return;
      c.save();
      c.translate(x + 260 * s, y - 46 - 260 * s + 760 * s * s);
      c.rotate(5 * s);
      crown(c, .8);
      c.restore();
    });
  });
}

/** Two kinds and what they leave behind, first in the tube and then where there are bacteria. */
function lines(c: Pen, t: number, one: number, world: number) {
  line(c, "M480 196V466", wash(C.ink, .3 * ease(t, one - .2, .4)), 1.6);
  const born = (n: number, all: number, from: number, over: number) => ease(t, from + over * (n / all) ** .55, .45);
  const inTube = Math.max(1.2, world - one - .8);
  // In the tube: fifteen times as many of the short one.
  for (let n = 0; n < 45; n++) {
    const k = born(n, 45, one + .1, inTube), row = Math.floor(n / 6);
    if (k <= 0) continue;
    const x = 74 + 66 * (n % 6) + 14 * (chance(n, 1) - .5) + (row % 2) * 22, y = 206 + 34 * row + 8 * (chance(n, 2) - .5);
    // None of them can get into a bacterium.
    const lost = n === 20 ? 0 : ease(t, world + .3 + 1.7 * chance(n, 3), .6);
    faded(c, k * (1 - lost), () => {
      c.save();
      c.translate(lerp(250, x, k) + 2 * Math.sin(t + n), lerp(138, y, k) + 2 * Math.cos(t * 1.2 + n) + 50 * lost);
      c.rotate(.5 * (chance(n, 4) - .5) + .1 * Math.sin(t + n));
      short(c, 60, mix(WINNER, C.dead, lost));
      c.restore();
    });
  }
  // The long one's few offspring put on shells, enter a bacterium and come out as a crowd.
  const host = ease(t, world - .1, .9), burst = world + 1.35;
  faded(c, 1 - ease(t, burst, .5), () => {
    c.save();
    c.translate(lerp(1200, 716, host), 330);
    c.rotate(-.08);
    c.scale(1 + .12 * ease(t, burst - .35, .6), 1 + .12 * ease(t, burst - .35, .6));
    bacterium(c, 300);
    c.restore();
  });
  const dressed = ease(t, world + .2, .5), enter = ease(t, world + .75, .6);
  [[610, 250], [820, 300], [690, 400]].forEach(([x, y], n) => {
    const k = born(n, 3, one + .4, inTube);
    if (k <= 0) return;
    const [hx, hy] = [[640, 262], [800, 262], [716, 404]][n];
    c.save();
    c.translate(lerp(lerp(710, x, k), hx, dressed) + 3 * Math.sin(t + n), lerp(lerp(138, y, k), hy, dressed));
    faded(c, k * (1 - dressed), () => folded(c, 84, RNA));
    faded(c, dressed * (1 - ease(t, burst, .4)), () => virus(c, 21));
    c.restore();
    // The strand goes in. The shell stays outside.
    faded(c, dressed * (1 - ease(t, burst - .1, .3)), () => {
      c.save();
      c.translate(lerp(hx, 716 + 60 * (n - 1), enter), lerp(hy, 330, enter));
      folded(c, 30, RNA);
      c.restore();
    });
  });
  for (let n = 0; n < 45; n++) {
    const k = ease(t, burst + .5 * chance(n, 13), .9), row = Math.floor(n / 7);
    if (k <= 0) continue;
    const x = 532 + 56 * (n % 7) + (row % 2) * 26 + 10 * (chance(n, 11) - .5), y = 214 + 42 * row + 8 * (chance(n, 12) - .5);
    faded(c, clamp(k * 3), () => {
      c.save();
      c.translate(lerp(716 + 90 * (chance(n, 14) - .5), x, k) + 2 * Math.sin(t + n), lerp(330, y, k) + 2 * Math.cos(t + 2 * n));
      virus(c, 19, true);
      c.restore();
    });
  }
}
