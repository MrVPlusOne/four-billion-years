// One fall or three steps. Keep the food and the oxygen at the same two
// heights, and let the staircase grow into the space the first electron crossed.
import { tr } from "../../i18n";
import { bloom, brushRandom, disc, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { DROP, EDGE, HIGH, LOW, RUN, cliff, eat, flame, needs, nut, rim, shell, thermometer, valley } from "./peanut-art";

function electron(c: Pen, x: number, y: number, r: number) {
  c.drawImage(cached("electron", () => disc(C.electron)), x - r, y - r, 2 * r, 2 * r);
  line(c, `M${x - .39 * r} ${y}h${.78 * r}`, C.paper, .17 * r);
}

function oxygen(c: Pen, x: number, y: number, size: number) {
  for (const sign of [-1, 1]) {
    const dx = size * (.86 * sign - 1);
    c.drawImage(cached("oxygen", () => disc(C.selfish)), x + dx, y - size, 2 * size, 2 * size);
  }
}

function match(c: Pen, t: number, light: number) {
  faded(c, during(t, light - .58, light + .76, .38), () => {
    const reach = through(t, [light - .6, 0], [light, 1], [light + .24, 1], [light + .83, 0]);
    c.translate(166 + 162 * (1 - reach), -22 + 85 * (1 - reach));
    const stick = "M0 -9L615 230L611 248L-5 11Z";
    fill(c, stick, mix(C.energy, C.paper, .62));
    line(c, stick, C.inkSoft, 2);
    line(c, "M14 9L599 234", mix(C.energy, C.ink, .33), 2.2);
    dot(c, 0, 0, 17, C.ink);
    dot(c, -4, -3, 12, C.selfish);
    flame(c, t * 1.6, -7, -6, 62, 90);
  });
}

function twoWays(c: Pen, t: number, m: Moments) {
  const catchThem = m("peanut") + .6;
  const food = m("peanut", "来自你吃的东西", "your food");
  const pin = m("peanut", "拿一粒", "Take a peanut");
  const light = m("peanut", "点上火", "Set it on fire") + .56;
  const blaze = m("peanut", "火苗能", "and you get");
  const bite = m("peanut", "你把它嚼碎了", "Chew it") + .31;
  const swallow = m("peanut", "咽下去", "swallow it");
  const cool = m("peanut", "可你并没有", "but you don't");
  const reveal = ease(t, food, .63), shrink = ease(t, pin, Math.min(1.65, light - pin));
  const pair = ease(t, blaze, bite - blaze);
  // It lies beside a whole one in its shell, and comes to the middle to be pinned.
  const x = lerp(268, 480, shrink) - 260 * pair, y = 262 + 123 * shrink, scale = 1.08 - .27 * shrink;
  faded(c, 1 - reveal, () => {
    c.drawImage(ground("water"), 0, 0, 960, 540);
    say(c, tr("电子", "Electrons"), 480, 78, { size: 30, weight: 600 });
    faded(c, ease(t, catchThem), () => oxygen(c, 754, 263 + 4 * Math.sin(t * 2), 82));
  });
  faded(c, reveal * (1 - ease(t, pin + .3, .4)), () => shell(c, 708, 250));
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  const up = ease(t, pin, .82);
  const ignite = ease(t, light, .36), tall = ease(t, blaze, .83);
  const spread = ease(t, light + .24, .79);
  faded(c, up, () => {
    c.translate(0, 125 * (1 - up));
    fill(c, "M-8 390L-6 104L0 24L7 104L9 390Z", C.machine);
    line(c, "M-4 110L-5 360", C.water, 2.4);
  });
  faded(c, tall, () => {
    c.drawImage(cached("hot paper", () => plate(609, 608, p => {
      bloom(p, 341, 295, 186, 217, C.energy, .14, 3);
      bloom(p, 319, 364, 167, 146, C.proton, .16, 6);
    })), -324, -493, 609, 608);
  });
  flame(c, t, 137 * (1 - spread), -48, ignite * (65 + 223 * spread), ignite * (145 + 223 * tall + 8 * Math.sin(6 * t)));
  faded(c, reveal, () => nut(c, 0, 0, 1, .94 * ease(t, light, 2.8)));
  match(c, t, light);
  c.restore();
  faded(c, 1 - ease(t, light - 1.03, .45), () => {
    const gather = ease(t, catchThem, 1.23);
    for (let i = 0; i < 4; i++) {
      const bob = Math.sin(t * 1.7 + i * 4);
      const px = 233 + 163 * i - gather * (71 * i + 13) + 9 * Math.cos(t + i);
      const py = 262 + (i % 2 ? -1 : 1) * 53 + bob * 11;
      electron(c, lerp(px, x + (i - 1.5) * 69 * scale, reveal), lerp(py, y - (6 + 10 * i) * scale, reveal), lerp(65 - 12 * gather, 18.5 * scale, reveal));
    }
  });
  const check = ease(t, cool, .86);
  faded(c, ease(t, bite - .72, .58), () => eat(c, t, bite, swallow, check));
  // An ordinary body temperature, read off beside a calm face.
  faded(c, ease(t, cool, .4), () => thermometer(c, 424, 446, ease(t, cool + .15, .9)));
  say(c, "37 °C", 426, 98, { size: 44, weight: 700, alpha: ease(t, cool + .55) });
}

const OX = 851, OY = LOW - 33, R = 21, GAP = 44;
const startX = EDGE - 28, startY = HIGH - R;
const iron = mix(C.ink, C.machine, .44), brass = mix(C.energy, C.ink, .38);
const hot = mix(C.proton, C.energy, .47);
const impact = .63; // Fraction of a step spent reaching the wheel.

function splash() {
  return plate(884, 422, c => {
    c.translate(442, 410);
    const rng = brushRandom(49);
    const spray = new Path2D();
    for (let i = 0; i < 20; i++) {
      const a = Math.PI * (.02 + .96 * i / 19), distance = 135 + 217 * rng();
      const x = distance * Math.cos(a), y = -distance * Math.sin(a);
      spray.moveTo(-42, -3);
      spray.quadraticCurveTo(.29 * x, .52 * y, x, y);
      spray.quadraticCurveTo(.45 * x, .44 * y, 36, -3);
      for (let j = 1; j < 6; j++) {
        const k = 1 + j * .043;
        dot(c, x * k + 11 * rng(), y * k, rng() * 5 + 1, wash(i % 2 ? C.proton : C.energy, .81));
      }
    }
    c.clip(spray);
    fill(c, spray, mix(C.energy, C.paper, .18));
    bloom(c, 0, -83, 152, 105, C.proton, .98, 541);
    bloom(c, -120, -192, 154, 87, C.proton, .5, 55);
    bloom(c, 0, -27, 70, 82, C.paper, .83, 62);
    grain(c, spray, .81);
  });
}

function heat(c: Pen, t: number, at: number, last: number) {
  const x = 689;
  const first = ease(t, at, .45), spent = ease(t, last, 1.93);
  const blast = Math.max(during(t, at, at + 2.7, .54), during(t, last, last + 2.22, .59));
  const size = .61 * first + .39 * blast;
  faded(c, first * (1 - spent), () => {
    c.save();
    c.translate(x, LOW);
    c.scale(size, size);
    c.globalAlpha *= .52 + .48 * blast;
    c.drawImage(cached("spray", splash), -442, -410, 884, 422);
    c.restore();
    flame(c, t, x, LOW - 8, 151 + blast * 38, 154 + blast * 81);
  });
  // The last of the energy escapes well above the little pails.
  const rng = brushRandom(146);
  for (let i = 0; i < 54; i++) {
    const v = rng(), duration = 1.93 + v, age = t - last - rng() * .68;
    const dx = rng() * 880 - 526;
    const p = clamp(age / duration);
    const y = LOW - (1 - (1 - p) ** 2) * (240 + 240 * rng());
    const r = 2 + rng() ** 2 * 8;
    const clear = ease(Math.hypot((x + dx * p - 691) * .65, y - 85), 26, 25);
    if (age > 0 && p < 1) dot(c, x + dx * p, y, r, wash(hot, clear * during(age, 0, duration, .56)));
  }
  say(c, tr("热", "Heat"), 691, 85, { size: 36, color: C.selfish, weight: 700, alpha: during(t, at + .83, last + 1.9, .6) });
  faded(c, .62 * during(t, at, at + 1.13, .34), () => {
    c.fillStyle = mix(C.paper, C.energy, .26);
    c.fillRect(0, 0, 960, 540);
  });
}

function bucket(c: Pen, t: number, at: number, heart: boolean) {
  const here = ease(t, at, .43), lift = ease(t, at + .51, .78);
  const pulse = 1 + .25 * during(t, at + .39, at + .96, .26) + .14 * during(t, at + .93, at + 1.45, .25);
  const x = heart ? 533 : 408;
  faded(c, here, () => {
    c.translate(x, LOW);
    const p = clamp((t - at - .06) / .57);
    if (p < 1) dot(c, (689 - x) * (1 - p), -42 - 201 * p * (1 - p), 9, C.energy);
    const body = "M-26 -46H26L20 -2H-20Z";
    fill(c, body, C.water);
    const amount = ease(t, at + .48, .49);
    fill(c, `M-20 -2L-24 ${-2 - amount * 35}H24L20 -2Z`, C.energy);
    line(c, body, iron, 2.5);
    line(c, "M-28 -41H28M-22 -11H22M-23 -34Q0 -2 23 -34", iron, 1.75);
    c.translate(0, -141);
    needs(c, heart, heart ? pulse : lift);
  });
}

function burn(c: Pen, t: number, m: Moments) {
  const burnAt = m("fall", "烧，", "Burning");
  const jump = m("fall", "一步跳到底", "one jump");
  const land = m("fall", "一大笔能量", "A big pile");
  const hand = m("fall", "抬一下手", "lift a hand");
  const heart = m("fall", "心跳一下", "one heartbeat");
  const little = m("fall", "每次只要", "you only need");
  const all = m("fall", "一下子全放出来", "Release it all");
  // Pause on the lip, then accelerate down a single, unbroken arc.
  const step = ease(t, burnAt, jump - burnAt), p = clamp((t - jump) / (land - jump));
  const x = lerp(EDGE + 4, OX - 69, p), y = startY + (OY - startY) * p * p;
  const arc = new Path2D();
  arc.moveTo(EDGE + 4, startY);
  arc.quadraticCurveTo((x + EDGE + 4) / 2, startY, x, y);
  c.save();
  c.setLineDash([6, 10]);
  line(c, arc, wash(C.electron, .72), 2.5);
  c.restore();
  faded(c, 1 - ease(t, land, .35), () => electron(c, x - 32 * (1 - step), y - 6 * Math.sin(Math.PI * step), R));
  heat(c, t, land, all);
  bucket(c, t, hand, false);
  bucket(c, t, heart, true);
  // The two pails together are all that was needed.
  faded(c, ease(t, little, .4), () => {
    line(c, `M376 ${LOW + 12}v9H565v-9`, C.ink, 2.6);
    say(c, tr("只要这么一点", "only this much"), 470, LOW + 44, { size: 30, weight: 650 });
  });
}

function wheel(c: Pen, turn: number, on: number, lit: number) {
  // A little tread plate links the impact to the wheel. The filament
  // stays lit after the electron has moved on.
  const spoke = mix(C.machine, C.energy, on);
  line(c, "M0 -47V-28", iron, 7);
  fill(c, "M-19 -49H19V-42H-19Z", spoke);
  line(c, "M-19 -49H19V-42H-19Z", iron, 1.7);
  c.save();
  c.rotate(turn * 2.6);
  dot(c, 0, 0, 31, C.paper);
  for (let i = 0; i < 8; i++) {
    c.rotate(Math.PI / 4);
    const paddle = "M-4 0L-5 -19L-12 -29L-3 -34L4 -23L3 0Z";
    fill(c, paddle, spoke);
    line(c, paddle, iron, 1.35);
  }
  for (const r of [24, 31]) {
    c.beginPath();
    c.arc(0, 0, r, 0, 7);
    c.lineWidth = 2.3;
    c.strokeStyle = iron;
    c.stroke();
  }
  dot(c, 0, 0, 8, iron);
  dot(c, 0, 0, 4, C.paper);
  c.restore();
  c.save();
  c.translate(66, 0);
  line(c, "M-46 23Q-28 42 0 23", iron, 2);
  const glass = "M-9 14C-9 4 -19 3 -19 -10C-19 -36 19 -36 19 -10C19 4 9 4 9 14Z";
  fill(c, glass, mix(C.water, mix(C.energy, C.paper, .15), lit));
  line(c, glass, iron, 1.9);
  line(c, "M-5 14L-9 -9L-4 -5L0 -10L4 -5L9 -9L5 14", mix(iron, C.paper, lit), 2);
  fill(c, "M-10 13H10V21L6 27H-6L-10 21Z", iron);
  line(c, "M-8 17H8M-7 21H7", C.paper, 1.5);
  faded(c, lit, () => {
    c.translate(0, -10);
    for (let i = 0; i < 7; i++) {
      const a = (i - 3) * .59;
      line(c, `M${24 * Math.sin(a)} ${-24 * Math.cos(a)}l${(6 + on * 3) * Math.sin(a)} ${-(6 + on * 3) * Math.cos(a)}`, brass, 2.5);
    }
  });
  c.restore();
}

function staircase(c: Pen, t: number, m: Moments, go: number, built: number[]) {
  const bottom = m("stairs", "站在楼梯最底下", "And the one standing");
  const catchAt = m("stairs", "把电子接走的", "taking the electrons");

  // The first electron leads by nearly a tread. The fourth has to arrive
  // early enough for the three lit lamps to hold through the final breath.
  const interval = Math.min((bottom - go) / 3, (m.end("stairs") - go - 1.08) / 5.55);
  const launch = [0, .85, 1.7, 2.55].map(k => go + k * interval);
  for (let i = 0; i < 3; i++) {
    const x = EDGE + RUN * i, y = HIGH + DROP * (i + 1);
    faded(c, ease(built[i], .58, .42), () => {
      c.translate(x + 46, y + 49);
      let turn = 0, on = 0;
      for (const start of launch) {
        const hit = start + (i + impact) * interval;
        turn += ease(t, hit, .98);
        on = Math.max(on, during(t, hit, hit + 1.14));
      }
      wheel(c, turn, on, ease(t, go + (i + impact) * interval + .27, .52));
    });
  }
  for (let i = 0; i < launch.length; i++) {
    const start = launch[i];
    if (t < start) {
      const advance = launch.slice(0, i).reduce((sum, at) => sum + ease(t, at + .32, .66), 0);
      electron(c, startX - (i - advance) * GAP, startY, R);
      continue;
    }
    const u = (t - start) / interval;
    const level = Math.min(2, Math.floor(u)), k = clamp(u - level);
    const arc = clamp((k - .27) / (impact - .27));
    const roll = clamp((k - impact) / (1 - impact));
    const x = EDGE + level * RUN + (k < impact ? lerp(-28, 46, k / impact) : lerp(46, RUN - 28, roll ** 1.45));
    const y = startY + DROP * (level + arc * arc) - 4 * Math.sin(Math.PI * arc);
    const ready = i === 0 ? bottom : i === 1 ? catchAt : start;
    const meet = Math.max(ready, start + 3 * interval);
    const arms = during(t, meet - .66, meet + .78, .56);
    faded(c, arms, () => {
      const reach = 17 + 40 * arms;
      const grip = 17 + 17 * arms;
      for (const side of [-1, 1]) {
        const arm = `M806 ${OY}Q777 ${OY - side * grip} ${806 - reach} ${OY - side * (grip - 9)}`;
        line(c, arm, mix(C.ink, C.selfish, .53), 10);
        line(c, arm, C.selfish, 6);
      }
    });
    const taken = ease(t, meet, .61);
    faded(c, 1 - taken, () => electron(c, lerp(x, OX - 25, taken), lerp(y, OY, taken), R));
  }
}

function landscape(c: Pen, t: number, m: Moments) {
  const food = m("fall", "食物里的电子", "Electrons in food");
  const air = m("fall", "到了氧那里", "Next to oxygen");
  const build = m("stairs", "修了一道楼梯", "builds the electrons");
  const go = m("stairs", "电子一级一级", "They go down");
  const built = [0, .26, .5].map(f => ease(t, lerp(build, go, f), (go - build) * .5));
  const draw = ease(t, m("fall"), 1.86);
  const outline = rim(built[0], built[1]);
  c.drawImage(cached("valley", valley), 0, 0, 960, 540);
  faded(c, draw, () => {
    const mass = new Path2D(outline);
    mass.lineTo(966, 545);
    mass.lineTo(-5, 545);
    c.clip(mass);
    c.drawImage(cached("cliff", cliff), 0, 0, 960, 540);
    line(c, outline, mix(C.paper, C.energy, .39), 14);
  });
  drawn(c, outline, 1430, draw, C.ink, 2.35);
  const height = ease(t, m("fall", "高低", "energy"), 1.18);
  drawn(c, "M105 368V281M105 234V135L94 153M105 135L116 153", 310, height, C.inkSoft, 2.6);
  say(c, tr("能量", "Energy"), 105, 257, { weight: 600, size: 26, alpha: height });
  const seen = ease(t, food);
  faded(c, seen, () => {
    nut(c, 81, 75, .29);
    if (t >= m("stairs")) return staircase(c, t, m, go, built);
    const refill = ease(t, m("stairs") - 1.23, 1.2);
    for (let i = 1; i < 4; i++) electron(c, startX - (i - refill) * GAP, startY + Math.sin(t * 2 + i), R);
    faded(c, refill, () => electron(c, startX - 3 * GAP, startY, R * refill));
    faded(c, 1 - ease(t, m("stairs") - .76, .76), () => burn(c, t, m));
  });
  faded(c, ease(t, air), () => {
    oxygen(c, OX, OY + 1.7 * Math.sin(t * 2), 34);
    const receives = ease(t, m("stairs", "就是你吸进来的氧", "is the oxygen"));
    say(c, tr("氧  O₂", "Oxygen  O₂"), OX - 15, 287, { size: 24 + 3 * receives, weight: 600, color: mix(C.ink, C.selfish, receives) });
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const cut = ease(t, m("fall"), .73);
  c.drawImage(ground(), 0, 0, 960, 540);
  faded(c, 1 - cut, () => twoWays(c, t, m));
  faded(c, cut, () => landscape(c, t, m));
}
