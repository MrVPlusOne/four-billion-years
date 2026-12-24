// A clearing in the coal forest. The edge of the mist becomes the oxygen
// curve and the last specimen in the record flies out into the open sky.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { dragonfly, hunter } from "./birds-art";

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("birds", zh, en);
  return {
    start: m("birds"), drop: at("先是氧气少了", "First the oxygen dropped"),
    gone: at("它们也没了", "they disappeared"), time: at("在那以后很久", "For a long time"),
    rich: at("氧气多，", "when there was more oxygen"), large: at("最大的虫子", "the biggest insects"),
    thin: at("氧气少，", "when there was less"), small: at("就小一点", "they were smaller"),
    date: at("大约一亿五千万年前", "about a hundred and fifty million years ago"),
    again: at("氧气又多起来了", "the oxygen went up again"),
    same: at("虫子却没有跟着变大", "the insects didn't follow"),
    idea: at("有人猜", "One idea"), bird: at("天上有了鸟", "there were birds"),
    turn: at("大虫子拐弯不灵", "A big insect"), meal: at("正好是一顿饭", "and that makes it a meal"),
    so: at("所以", "So how big"), breath: at("不光看它喘不喘得上气", "isn't only about breathing"),
    maybe: at("可能还得看", "It may also be about"), mouth: at("头顶上有没有一张嘴", "whether there's a mouth"),
  };
}
type Plan = ReturnType<typeof plan>;

const leaf = mix(C.ok, C.ink, .55);
const haze = mix(C.membrane, C.ok, .4);
const blue = mix(C.membrane, C.ink, .36);

function frond(c: Pen, x: number, y: number, angle: number, length: number, seed: number) {
  const r = brushRandom(seed);
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(length / 310, length / 310);
  const mid = (u: number) => 75 * u * u - 24 * u;
  for (let i = 0; i < 54; i++) {
    const u = i / 55, s = i % 2 ? -1 : 1;
    const d = (53 + 47 * Math.sin(u * 3) + 10 * r()) * Math.pow(1 - u, .65);
    const ink = mix(leaf, C.ok, .29 * r());
    c.save(); c.translate(mid(u), -310 * u); c.rotate(Math.atan((150 * u - 24) / 310));
    c.scale(s * d / 60, d / 60);
    const blade = new Path2D("M0 1C8 -3 28 1 63 -29C46 -1 18 17 0 1Z");
    fill(c, blade, ink);
    line(c, "M0 1Q21 5 59 -25", wash(C.energy, .59), 1.2);
    for (let j = 0; j < 12; j++) {
      const a = j / 12;
      line(c, `M${2 + 49 * a} ${1 + 6 * a - 24 * a * a}l6 -6`, wash(C.paper, .24), .65);
    }
    c.restore();
  }
  line(c, "M0 0Q-12 -155 51 -310", leaf, 4);
  line(c, "M0 0Q-12 -155 51 -310", wash(C.energy, .53), 1.3);
  c.restore();
}

const forest = () => cached("hills", () => plate(W, H, c => {
  const rand = brushRandom(422);
  for (let i = 0; i < 4; i++) {
    const ridge = new Path2D();
    const treetops = new Path2D();
    ridge.moveTo(0, H);
    for (let x = 0; x <= W; x++) {
      const y = 360 + 54 * i + 31 * Math.sin(x / 146 - i * .67 - 1.5)
        + 13 * Math.sin(x / 48 + i) + 3 * Math.cos(x / 13);
      ridge.lineTo(x, y - rand() ** 2 * (3 + 3 * i));
      if (i < 1 || rand() > .09) continue;
      const h = (i + 1) * (7 + 10 * rand());
      treetops.moveTo(x, y - h);
      for (let j = 0; j < 8; j++) {
        const a = h * (j + 2) / 10, w = a * (.09 + rand() * .13);
        treetops.lineTo(x - w, y - h + a);
        treetops.lineTo(x, y - h + a * .88);
        treetops.lineTo(x + w, y - h + a);
        treetops.lineTo(x, y - h + a * .77);
      }
      treetops.lineTo(x, y + 4);
      treetops.closePath();
    }
    ridge.lineTo(W, H); ridge.closePath();
    fill(c, treetops, mix(C.water, leaf, .14 + .19 * i));
    c.save(); c.clip(ridge);
    fill(c, ridge, mix(C.water, leaf, .14 + .19 * i));
    for (let j = 0; j < 21; j++) {
      bloom(c, 54 * j, 379 + 47 * i, 38 + 88 * rand(), 44 + rand() * 64, j % 3 ? haze : C.energy, rand() * .27, j + 961);
    }
    grain(c, ridge, .68); c.restore();
    for (let j = 0; j < 6; j++) bloom(c, j * 193, 418 + 55 * i, 163, 33, C.paper, .27, 244 + j);
  }
}));

const undergrowth = () => cached("ferns", () => plate(W, H, c => {
  for (const side of [-1, 1]) {
    c.save(); c.translate(side < 0 ? W : 0, side < 0 ? 33 : 0); c.scale(side, 1);
    frond(c, -21, 526, .27, side < 0 ? 292 : 237, 23);
    frond(c, -46, 598, side < 0 ? .73 : .84, 351, 83);
    frond(c, 58, 589, 1.1, side < 0 ? 215 : 291, 28);
    frond(c, -12, 615, .29, 219, 47);
    c.restore();
  }
}));

// A stand of tree ferns on the near bank. The grove recedes into the
// mist as the record unrolls from the left.
const grove = () => cached("grove", () => plate(440, 505, c => {
  const rand = brushRandom(516);
  for (const [x, y, size] of [[90, 299, .38], [147, 249, .55], [337, 190, .73], [222, 207, .76], [360, 104, 1.11]]) {
    c.save(); c.translate(x, y); c.scale(size, size);
    const stem = new Path2D("M-11 0Q-23 176 15 600H49Q-6 231 8 0Z");
    fill(c, stem, leaf);
    c.save(); c.clip(stem);
    for (let i = 0; i < 160; i++) {
      const u = i * 4;
      line(c, `M-18 ${u}q22 ${12 + 8 * rand()} 69 0`, wash(C.paper, .19 + rand() * .29), 1.4);
    }
    grain(c, stem, .82); c.restore();
    for (let i = 0; i < 12; i++) {
      const a = -2 + .34 * i;
      c.save(); c.scale(1, .54);
      // Bend the long outer leaves down over the shorter crown.
      c.transform(1, a * .26, 0, 1, 0, 0);
      frond(c, 0, 0, a, 106 + 42 * rand() + Math.abs(a) * 20, 37 + i);
      c.restore();
    }
    c.restore();
  }
  c.globalCompositeOperation = "source-atop";
  bloom(c, 150, 289, 186, 162, C.water, .64, 587);
  bloom(c, 300, 379, 228, 115, C.paper, .77, 922);
  bloom(c, 388, 128, 158, 103, haze, .35, 364);
  c.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 6; i++) bloom(c, 80 * i, 504, 148, 94, C.paper, .98, 180 + i);
}));

function sky(c: Pen, t: number, p: Plan) {
  const cool = ease(t, p.drop, 1.9), open = ease(t, p.gone, 1.86);
  const air = ease(t, p.idea, 1.9);
  c.drawImage(ground(), 0, 0, W, H);
  faded(c, cool * .86, () => c.drawImage(ground("water"), 0, 0, W, H));
  faded(c, 1 - .7 * cool + .45 * air, () => c.drawImage(cached("sun", () => plate(W, H, q => {
    bloom(q, 415, 244, 374, 260, C.paper, .76, 19);
    bloom(q, 729, 154, 193, 136, C.paper, .55, 169);
    bloom(q, 515, 353, 381, 167, C.energy, .12, 883);
  })), 0, 0, W, H));
  const high = ease(t, p.so, 2.3);
  c.drawImage(forest(), 0, -42 + open * 74 + 15 * air + 57 * high, W, H + 42);
  const years = ease(t, p.large, p.date - p.large);
  faded(c, (.39 + .14 * open) * (1 - years), () => {
    c.drawImage(grove(), 602 - 70 * open + 47 * years, -10 + 48 * open, 440, 505);
  });
  // Recall the oxygen wash under the survivor as the voice returns to breathing.
  const breath = ease(t, p.breath, 1.52);
  const drift = 21 * Math.sin((t - p.start) * .35);
  c.drawImage(cached("vapour", () => plate(W + 78, 176, q => {
    for (let i = 0; i < 17; i++) {
      bloom(q, i * 68, 81 + Math.cos(i * .7) * 13, 136, 32, i % 3 ? C.paper : C.membrane, .18, 681 + i);
    }
  })), drift - 39, 313 + open * 66 - breath * 97, W + 78, 176);
  const sway = Math.sin(1.3 * (t - p.start)) * 3;
  c.drawImage(undergrowth(), -36 * open - 52 * high, 107 * open - 46 * air + 57 * high + sway, W + 72 * open + 104 * high, H + 24);
}

// Qualitative sequence from Clapham & Karr (2012). The mist gives relative
// oxygen, and the insects show relative maxima, with no numerical scale.
const contour = "M-10 363Q60 367 128 367C224 367 224 277 321 277S447 367 551 367H638C716 367 719 277 819 277H970";
const mist = () => cached("mist", () => plate(W, 214, c => {
  c.translate(0, -256);
  const air = new Path2D(contour + "V437H-10Z");
  c.save(); c.clip(air);
  fill(c, air, mix(C.water, C.membrane, .22));
  const rand = brushRandom(363);
  for (let i = 0; i < 35; i++) {
    bloom(c, 30 * i, 272 + rand() * 64, 96, rand() * 86 + 59, i % 5 ? C.membrane : C.paper, .21, 732 + i);
    bloom(c, 30 * i, 425, 61, rand() * 34 + 17, C.paper, .42, 83 + i);
  }
  grain(c, air, .42); c.restore();
  line(c, contour, blue, 2.8);
}));

function atmosphere(c: Pen, t: number, p: Plan) {
  const low = ease(t, p.drop, p.gone - p.drop + .3);
  const plot = ease(t, p.time, .8);
  const right = through(t, [p.time, 53], [lerp(p.time, p.rich, .44), 128], [p.rich, 157], [p.large + .51, 366], [p.thin, 385],
    [p.small + .46, 557], [p.date, 592], [p.again, 638], [p.same, 883]);
  const air = ease(t, p.drop, .45);
  const y = lerp(73, 367, low);
  const strip = cached("light", () => plate(W, 170, q => {
    for (let i = 0; i < 16; i++) {
      bloom(q, i * 65, 84, 100, 56, C.paper, .68, 210 + i);
    }
  }));
  faded(c, air * (1 - plot), () => {
    c.drawImage(cached("fall", () => plate(W, 504, q => {
      const band = new Path2D("M-12 20C205 4 634 36 976 17V514H-12Z");
      q.clip(band); fill(q, band, wash(C.membrane, .19));
      for (let i = 0; i < 14; i++) bloom(q, i * 80, 33, 144, 49, C.membrane, .17, 85 + i);
      grain(q, band, .25); line(q, band, blue, 5);
    })), 0, y - 20, W, 504);
  });
  faded(c, air * (.65 + .35 * plot), () => c.drawImage(strip, 0, y - 11, W, 170));
  faded(c, plot, () => {
    c.save(); c.beginPath(); c.rect(53, 262, Math.max(0, right - 53), 181); c.clip();
    c.drawImage(mist(), 0, 256, W, 214); c.restore();
    line(c, "M52 437H910L899 431M910 437L899 443", C.inkSoft, 2);
    say(c, tr("时间", "Time"), 89, 456, { size: 21, weight: 600 });
  });
  say(c, tr("氧气", "Oxygen"), 113, y + 37, { size: 27, weight: 700, color: blue, alpha: air });
  const date = ease(t, p.date, .8);
  faded(c, date, () => {
    c.save(); c.setLineDash([6, 6]);
    line(c, "M638 68V436", wash(C.ink, .61), 1.65); c.restore();
    dot(c, 638, 437, 4, C.ink);
    say(c, tr("约 1.5 亿年前", "About 150 million years ago"), 638, 458, { size: 27, weight: 700 });
  });
  return right;
}

// The last insect in the record is the one we follow into the chase.
const survivor = { x: 819, y: 162, span: 118 };

function history(c: Pen, t: number, p: Plan) {
  const right = atmosphere(c, t, p);
  faded(c, 1 - ease(t, p.gone, .83), () => {
    const flight = ease(t, p.start, p.gone - p.start);
    dragonfly(c, 454 + 68 * flight, 167 + 9 * Math.sin(1.7 * t), 536, .14 + .08 * flight, t * 7);
  });
  const large = 219, small = survivor.span;
  const stops = [[128, 367, p.time, small, small], [321, 277, p.large, small, large],
    [551, 367, p.small, large, small], [survivor.x, 277, p.same, small, small]];
  for (const [x, top, at, from, to] of stops) {
    const span = lerp(from, to, ease(t, at + .22, .79));
    const root = survivor.y - (span - small) * .34;
    const shown = ease(t, at, .4);
    if (x !== survivor.x) faded(c, shown, () => dragonfly(c, x, root, span, 0, 0));
    faded(c, shown * ease(right, x - 5, 7), () => {
      line(c, `M${x} ${root + span * .62 + 6}V${top}`, wash(C.ink, .54), 1.45);
      dot(c, x, top, 5, C.paper); dot(c, x, top, 3.5, blue);
    });
  }
  say(c, tr("最大的昆虫", "Largest insects"), 321, 52, { size: 26, weight: 660, alpha: ease(t, p.large) });
}

function pursuit(c: Pen, t: number, p: Plan) {
  const intoSky = ease(t, p.idea, p.turn - p.idea);
  const dodge = ease(t, p.turn + .19, .85);
  const near = ease(t, p.so + .24, Math.min(3.18, p.maybe - p.so));
  const smallX = survivor.x - 161 * intoSky + 116 * dodge - 206 * near;
  const smallY = survivor.y + 146 * intoSky - 181 * dodge + 108 * near;
  const forward = ease(t, p.maybe, 1.6);
  const x = smallX + 112 * forward + 7 * near * Math.sin(t * 2);
  const y = smallY + 69 * forward + 6 * near * Math.cos(t * 2.5);
  const bank = Math.sin(Math.PI * dodge);
  faded(c, ease(t, p.same, .4), () => {
    const span = survivor.span + near * 286 - 57 * forward;
    dragonfly(c, x, y, span, 1.17 * intoSky - .96 * bank, intoSky * (t - p.idea) * 9, .8 * bank);
  });
  if (t < p.idea) return;

  const catchAt = p.meal + .28;
  const enter = ease(t, p.bird, p.turn - p.bird + .16);
  // Build speed through the bank. The bill should still be open and
  // behind the thorax until the voice reaches the catch.
  const u = clamp((t - p.turn) / (catchAt - p.turn));
  const dive = u ** 4 * (5 - 4 * u);
  const exit = ease(t, Math.max(catchAt + 1.54, p.so), 2.45);
  const awayX = 242 * exit, awayY = 979 * exit;
  const tilt = .75 + .21 * dive + .29 * exit;
  const size = .35 + .36 * dive - .12 * exit;
  const gripX = 574 + awayX, gripY = 321 + awayY;
  const beakX = lerp(-50 + 403 * enter, gripX, dive);
  const beakY = lerp(53 + 164 * enter, gripY, dive);
  const open = through(t, [p.turn, 0], [p.meal - .02, 1], [catchAt, .08]);
  const turn = ease(t, p.turn + .13, p.meal + .08 - p.turn);
  const beat = Math.min(t - catchAt, 0) * 6;
  if (exit < 1) {
    hunter(c, beakX, beakY, size, tilt, .07 * Math.sin(t * 3) + .47 * dive + .24 * exit, open, () => {
      const cx = lerp(305 + 155 * intoSky, gripX, dive);
      const cy = lerp(409 - 78 * intoSky, gripY, dive);
      const roll = .50 * turn + .49 * Math.sin(turn * Math.PI);
      faded(c, intoSky, () => dragonfly(c, cx, cy, 202, 1.44 - 1.82 * turn + .29 * exit, beat, roll));
    });
  }

  // Return to the survivor. A second mouth only enters on the last phrase.
  const above = ease(t, p.mouth, 1.03);
  if (above > 0) hunter(c, 270 + 178 * above, -73 + 296 * above, 1.65, 1.02, .2, .73 * above);
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  sky(c, t, p);
  faded(c, 1 - ease(t, p.idea, .79), () => history(c, t, p));
  pursuit(c, t, p);
}
