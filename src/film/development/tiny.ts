// The cloud, the grain and the five places in a hand.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { clock, sand } from "../soup/diffusion-art";
import { oval } from "../cells-art";
import { gradient } from "./noisy-egg";
import { disc, hand } from "./tiny-art";
import { ghost, palm } from "./tiny-palms";

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("tiny", zh, en);
  const b = (zh: string, en: string) => m("sand", zh, en);
  const d = (zh: string, en: string) => m("stoptime", zh, en);
  return {
    near: a("走不远", "can't go far"), twice: a("路长一倍", "Twice the distance"),
    time: a("时间就要", "takes four"), four: a("四倍", "four times"),
    small: a("得趁小的时候画好", "while everything is small"), you: a("你自己呢", "What about you"),
    ask: a("头和脚的方向", "When it was settled"),
    sand: m("sand"), weeks: b("那是受孕以后", "That was two or three weeks"),
    half: b("你还不到半毫米", "you were less than half"),
    fingers: b("你的手指也是这样", "It was the same with your fingers"),
    lay: b("一根一根排好的时候", "By the time they were laid out"),
    width: b("整只手", "your whole hand"), few: b("才几毫米宽", "only a few millimeters"),
    grow: b("再长大", "Then let it grow"),
    stop: m("stoptime"), palm: d("你的手掌", "Your palm"),
    double: d("宽了一倍还多", "more than twice"),
    why: d("为什么食指", "So why hasn't"), extra: d("没有再挤出", "squeezed in"),
    because: d("因为排手指", "Because the job"), finished: d("早就收工了", "was finished"),
    cartilage: d("那里就变成了软骨", "those spots turned into cartilage"), bone: d("又变成骨头", "into bone"),
    bigger: d("往后再怎么长", "However much you grew"), five: d("原来那五根", "the same five"),
    end: m("zebra"),
  };
}
type Plan = ReturnType<typeof plan>;
const blue = mix(C.membrane, C.ink, .36);
const rust = mix(C.ink, C.proton, .7);

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const dark = ease(t, p.sand, .72), light = ease(t, p.fingers, 1.12);
  const back = ease(t, p.because, .8);
  c.drawImage(ground(), 0, 0, W, H);
  faded(c, dark * (1 - light), () => c.drawImage(ground("night"), 0, 0, W, H));
  if (dark < 1) question(c, t, p, 1 - dark);
  if (dark > 0 && t < p.stop) size(c, t, p, dark);
  if (light > 0 && !back) palms(c, t, p, 1 - back);
  faded(c, back, () => places(c, t, p));
}

// Same Gaussian walk as the course's diffusion figure. One unit of
// elapsed time gives one unit of RMS radius. The first measurement
// stays pinned while the second continues along the very same paths.
const walks = (() => {
  const random = brushRandom(1703), count = 400;
  const at = [new Float32Array(count * 2)];
  for (let step = 0; step < 64; step++) {
    const next = at[step].slice();
    for (let j = 0; j < count * 2; j += 2) {
      const radius = Math.sqrt(-Math.log(random()) / 16), theta = 2 * Math.PI * random();
      next[j] += radius * Math.cos(theta);
      next[j + 1] += radius * Math.sin(theta);
    }
    at.push(next);
  }
  return at;
})();

function cloud(c: Pen, x: number, y: number, unit: number, time: number, t: number, measure: number, trace = 0) {
  const step = Math.min(63, Math.floor(time * 16)), r = unit * Math.sqrt(time);
  const at = (i: number) => unit * lerp(walks[step][i], walks[step + 1][i], time * 16 - step);
  const particle = wash(C.membrane, .78);
  c.drawImage(cached("dye", () => plate(420, 420, q => {
    bloom(q, 217, 214, 147, 132, C.membrane, .1, 47);
    bloom(q, 178, 188, 63, 91, C.reporterA, .18, 37);
  })), x - 1.44 * r, y - 1.44 * r, 2.88 * r, 2.88 * r);
  for (let i = 0; i < walks[0].length; i += 2) {
    const u = at(i) + 2 * Math.cos(3 * t + i), v = at(i + 1) + 2 * Math.sin(4 * t + i * 5);
    const distance = Math.hypot(u, v);
    c.save();
    c.globalAlpha *= (1 - ease(distance, 1.17 * r, .66 * r)) * (1 - measure * ease(y + v, 304, 37));
    dot(c, x + u, y + v, unit / 26, particle);
    c.restore();
  }
  const path = new Path2D();
  path.arc(x, y, r, 0, 2 * Math.PI);
  c.save();
  c.setLineDash([7, 6]);
  line(c, path, C.paper, 6);
  line(c, path, blue, 2.6);
  c.restore();
  faded(c, measure, () => {
    const ruler = `M${x} ${y}h${r}m0 -9v18`;
    line(c, ruler, C.paper, 7);
    line(c, ruler, blue, 3.2);
  });
  faded(c, trace, () => {
    // This walker doubles back before the comparison. Keep its whole
    // path so the difference between wandering and displacement shows.
    const j = 2 * 84, path = new Path2D();
    for (let i = 0; i <= step; i++) path.lineTo(x + unit * walks[i][j], y + unit * walks[i][j + 1]);
    const u = x + at(j), v = y + at(j + 1);
    path.lineTo(u, v);
    line(c, path, C.paper, 8);
    line(c, path, C.ink, 3.5);
    dot(c, u, v, 12, C.paper);
    dot(c, u, v, 9, C.ink);
  });
  dot(c, x, y, 7, C.paper);
  dot(c, x, y, 4.5, C.ink);
}

function spread(c: Pen, t: number, p: Plan) {
  c.drawImage(ground("water"), 0, 0, W, H);
  const pair = ease(t, p.near, Math.max(1.5, p.twice - p.near + .6));
  const follow = ease(t, p.near - .55, .95);
  faded(c, 1 - follow, () => gradient(c, t));
  const first = .075 + .925 * clamp((t - p.near + .55) / (p.twice - p.near + .55));
  const run = clamp((t - p.twice) / (p.four - p.twice + .76));
  const stop = ease(t, p.four, .68);
  const small = ease(t, p.small + .16, Math.max(1.5, p.you - p.small + .15));
  const near = 1 - ease(t, p.small, .71);
  faded(c, follow, () => cloud(c, 254 + 242 * small, 265 - 82 * pair + 156 * small,
    76 + 157 * small * (1 - small), first, t, pair * near, 1 - ease(t, p.twice)));
  faded(c, pair * near, () => {
    const time = first + 3 * run;
    cloud(c, 706, 183, 76, time, t, 1);
    for (const right of [false, true]) {
      const x = right ? 706 : 254;
      const text = { size: 31, weight: 670, color: blue, alpha: ease(t, p.twice) };
      say(c, tr("距离", "Distance") + (right ? " ×2" : " ×1"), x, 367, text);
      faded(c, ease(t, p.time), () => {
        const u = right ? time : first;
        clock(c, x - 62, 436, 40, u / 6);
        const sector = new Path2D();
        sector.moveTo(x - 62, 436);
        sector.arc(x - 62, 436, 29, -Math.PI / 2, -Math.PI / 2 + Math.PI * u / 3);
        fill(c, sector, wash(C.proton, .48));
        say(c, right ? "×4" : "×1", x + 27, 436, { size: 49, weight: 740, color: rust, alpha: right ? stop : 1 });
      });
    }
  });
}

function question(c: Pen, t: number, p: Plan, alpha: number) {
  const change = ease(t, p.you, .85);
  faded(c, (1 - change) * alpha, () => spread(c, t, p));
  faded(c, change * alpha, () => {
    c.translate(496, 340 + 2.8 * Math.sin(1.37 * t));
    c.rotate(-.56 + .006 * Math.sin(t));
    palm(c, true, .822);
    c.rotate(.56);
    faded(c, ease(t, p.ask, .68), () => samples(c));
  });
}

// The palm is about 80 mm across (three drawing units per mm).
// Only the lens enlarges the sand. Rice is 7 mm long, the grape 18 mm.
function samples(c: Pen) {
  const quartz = cached("quartz", () => plate(182, 164, sand));
  dot(c, -59, 0, .72, C.ink);
  c.drawImage(quartz, -59.65, -.59, 1.3, 1.18);
  const leader = "M-62 4L-129 54";
  line(c, leader, C.paper, 5);
  line(c, leader, C.ink, 1.6);
  const lens = oval(-165, 90, 51);
  fill(c, lens, C.paper);
  line(c, lens, blue, 2);
  c.drawImage(quartz, -200, 58, 70, 63);
  const rice = "M-20 7C-24 3 -16 -1 -11 -5Q-6 -9 -3 -6C0 -3 -5 2 -10 5Q-17 10 -20 7Z";
  fill(c, rice, C.card);
  line(c, rice, mix(C.ink, C.energy, .36), 1.2);
  line(c, "M-18 6Q-9 4 -4 -5", wash(C.energy, .57), 1.2);
  const grape = cached("grape", () => plate(64, 74, q => {
    const skin = oval(31, 42, 26, 28, -.26);
    line(q, "M31 17Q27 7 36 3", mix(C.ok, C.ink, .62), 3);
    fill(q, skin, "#68567a");
    q.save();
    q.clip(skin);
    bloom(q, 44, 56, 28, 20, C.ink, .73, 3);
    bloom(q, 16, 32, 14, 18, C.water, .51, 2);
    bloom(q, 30, 56, 13, 21, C.selfish, .28, 4);
    grain(q, skin, .65);
    q.restore();
    line(q, "M11 37Q12 26 21 24", wash(C.water, .74), 2.3);
    line(q, "M23 18Q30 22 36 16", C.inkSoft, 1.5);
    line(q, skin, C.ink, 1.4);
  }));
  c.drawImage(grape, 16, -42, 64, 74);
}

function rule(c: Pen, x: number, y: number, width: number, ink: string) {
  line(c, `M${x - width / 2} ${y - 8}v16m0 -8h${width}m0 -8v16`, ink, 2.5);
}

function size(c: Pen, t: number, p: Plan, alpha: number) {
  const apart = ease(t, p.weeks, 1.5), pull = ease(t, p.fingers, 1.6);
  const r = lerp(lerp(186, 145, apart), 20, pull);
  const x = lerp(lerp(480, 277, apart), 187, pull), y = lerp(246, 276, pull);
  faded(c, alpha * (1 - ease(t, p.grow)), () => {
    c.translate(x, y + Math.sin(t) * 1.6);
    c.rotate(.12 + .025 * Math.cos(t));
    c.drawImage(cached("quartz", () => plate(182, 164, sand)), -1.1 * r, -.99 * r, r * 2.2, r * 1.98);
  });
  const label = { color: C.paper, weight: 620, halo: false };
  faded(c, (1 - ease(t, p.fingers + .16, .4)) * ease(t, p.weeks + .4, .92), () => {
    disc(c, 667, 225, t);
    say(c, tr("受孕后 2–3 周", "2–3 weeks after conception"), 667, 59, { ...label, size: 23 });
    faded(c, ease(t, p.half, .41), () => {
      rule(c, 667, 385, 216, C.paper);
      say(c, tr("< 0.5 毫米", "< 0.5 mm"), 667, 428, { ...label, size: 38 });
    });
  });
  say(c, tr("一粒细沙", "A grain of sand"), x, lerp(428, 330, pull), {
    size: lerp(29, 22, pull), weight: 610, color: mix(C.paper, C.ink, pull),
    halo: false, alpha: during(t, p.weeks + .6, p.grow + .34) * (1 - during(t, p.fingers, p.fingers + 1.4)),
  });
}

function pose(c: Pen, x: number, y: number, scale: number, angle: number) {
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
}

function palms(c: Pen, t: number, p: Plan, alpha: number) {
  const grow = ease(t, p.grow, 1.58), unveil = ease(t, p.fingers + .43, 1.08);
  const compare = ease(t, p.palm, 1.5), close = ease(t, p.why, 1.58);
  const markers = 1 - ease(t, p.stop + .9, 1.06);
  const child = 1 - ease(t, p.why, .69);
  const width = during(t, p.width, p.grow + .35);
  faded(c, width, () => {
    rule(c, 568, 97, 353, C.ink);
    say(c, tr("几毫米", "A few millimeters"), 568, 56,
      { size: 32, weight: 640, alpha: ease(t, p.few, .41) });
  });
  faded(c, alpha * unveil, () => {
    const x = 568 - 80 * grow - 97 * compare + 137 * close;
    const y = 330 + 50 * grow - 28 * compare + 127 * close + 2 * Math.sin(t * 1.6);
    c.translate(x, y);
    c.rotate(-.52 * grow + .13 * close + .007 * Math.sin(t));
    faded(c, compare, () => {
      c.scale(.87 + .29 * close, .87 + .29 * close);
      palm(c, true, 1, .51 + .49 * close);
      faded(c, during(t, p.extra, p.because, .68), () => ghost(c, ease(t, p.extra, 1.47)));
    });
    faded(c, child, () => {
      c.translate(-17 * compare, 0);
      const scale = .79 + .20 * grow - .55 * compare;
      c.scale(scale, scale);
      if (markers === 0) palm(c, false, 1);
      else hand(c, clamp((t - p.lay) / (p.width - p.lay)), 0, 0, grow, markers, t);
    });
  });
  faded(c, during(t, p.palm + .26, p.why + .65, .56), () => {
    say(c, tr("小时候", "As a child"), 763, 113, { size: 24, weight: 600, color: rust });
    rule(c, 763, 148, 102, rust);
    faded(c, ease(t, p.double), () => {
      say(c, "> 2×", 763, 212, { size: 53, weight: 700 });
      rule(c, 763, 265, 230, C.ink);
      say(c, tr("现在", "Now"), 763, 299, { size: 24, weight: 600 });
    });
  });
}

function places(c: Pen, t: number, p: Plan) {
  const placed = clamp((t - p.because - .47) / (p.finished - p.because + .12));
  const cartilage = ease(t, p.cartilage, .82), bone = ease(t, p.bone, .72);
  // The outline separates as cartilage develops. By the last phrase
  // only scale changes, so every gap and finger widens together.
  const open = ease(t, p.cartilage + .46, p.bigger - p.cartilage + .3);
  const grow = ease(t, p.bigger, Math.min(2.27, p.five - p.bigger + .87));
  const stretch = ease(t, p.five, Math.max(.6, p.end - p.five - 1.56));
  c.save();
  pose(c, 407 + 55 * grow, 301 + 31 * open + 10 * grow + 53 * stretch + 1.9 * Math.sin(t * 1.37),
    .91 - .09 * open + .05 * grow + .17 * stretch, -.32 * open - .37 * grow);
  hand(c, placed, cartilage, bone, open, 1, t);
  c.restore();
  const legend = { size: 34, weight: 650 };
  say(c, tr("软骨", "Cartilage"), 780, 230,
    { ...legend, color: blue, alpha: during(t, p.cartilage, p.bone + .31) });
  say(c, tr("骨头", "Bone"), 780, 230,
    { ...legend, color: rust, alpha: during(t, p.bone + .2, p.five - .17) });
  say(c, tr("5 根手指", "5 fingers"), 788, 170, { size: 42, weight: 690, color: blue, alpha: ease(t, p.five) });
}
