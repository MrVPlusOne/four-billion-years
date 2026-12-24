// Follow one messenger out of the gut, then put all one hundred in
// rows of ten. Read the very same arrangement again a week later.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { blood } from "../learning/memory-art";
import { watch } from "../origami/poses-art";
import { blue, cards, dinner, green, midnight, strand, vessel } from "./signal-art";
import { closeUp, copy } from "./signal-mechanism";

const { PI, sin } = Math;

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("twominutes", zh, en);
  const b = (zh: string, en: string) => m("weekly", zh, en);
  return {
    start: m("twominutes"), cut: a("剪字母", "and we've borrowed"),
    third: a("第三样本事", "The third trick"), meal: a("你吃了一顿饭", "You eat a meal"),
    gut: a("肠子", "your gut"), release: a("放出一种", "releases a signal"),
    name: a("GLP-1", "GLP-1"), brain: a("告诉大脑", "It tells your brain"),
    food: a("吃的到了", "food has arrived"), count: a("假如刚放出", "Say a hundred"),
    ask: a("过多久", "How long until only"),
    two: m("weekly"), four: b("马上就擦掉", "it wipes it away"),
    shot: b("现在很火", "One of the weight-loss"), same: b("学的就是", "copies this very"),
    week: b("过了一个星期", "A week later"),
    half: b("还剩下一半", "about half of it"), empty: b("饭早就吃完了", "The meal is long over"),
    heard: b("大脑还一直听见", "but the brain keeps"), said: b("吃的到了", "that food is here"),
    tail: m("tail"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const open = ease(t, p.third + .75, Math.min(1.51, p.meal - p.third - .55));
  const finish = Math.max(p.gut, p.release - .75);
  const stream = ease(t, finish, .69), injection = ease(t, p.shot, .66);
  const later = ease(t, p.week + .18, .34), night = during(t, Math.max(p.half + 1.89, p.empty), p.tail + .71, .71);
  if (open < 1) cards(c, t - p.start, p.cut - p.start, p.third - p.start, open);
  if (stream < 1) faded(c, ease(open, .12, .52), () => {
    // The last card opens out across the frame.
    const half = lerp(85, 873, open);
    c.beginPath();
    c.rect(777 - open * 297 - half, 0, half * 2, H);
    c.clip();
    dinner(c, t - p.third, clamp((t - p.meal) / (finish - p.meal)));
  });
  if (t < p.shot + .66) {
    faded(c, stream, () => count(c, t, p, false));
    if (injection === 0) return;
  }
  if (night < 1) faded(c, injection, () => {
    blood(c, t, .52 * ease(t, p.same, 1.23) * (1 - during(t, p.week, p.tail, .51)));
    if (t < p.week + .32) faded(c, 1 - ease(t, p.week, .32), () => copy(c, t, m));
    if (t < p.tail) faded(c, later, () => count(c, t, p, true));
    else closeUp(c, t, m);
  });
  faded(c, night, () => midnight(c, t, p.heard, p.said));
}

const messengers = (() => {
  const r = brushRandom(427);
  return Array.from({ length: 100 }, (_, i) => ({
    row: Math.floor(i / 10), col: i % 10, lead: i === 9, release: i !== 9 ? .21 + 1.54 * r() : 0,
    x: 44 * r() - 22, y: 126 + 24 * r(), phase: r() * PI * 2,
  }));
})();

// In the distance a single mark stands for a whole molecule. The
// one at the front stays magnified until it joins the other 99.
function token(c: Pen, r: number, drug: boolean, loss: number) {
  const ink = drug ? green : blue;
  if (loss > 0) dot(c, 0, 0, r * .83, wash(C.dead, .26 * loss));
  if (loss === 1) return;
  faded(c, 1 - loss, () => {
    if (loss && !drug) {
      for (const side of [-1, 1]) {
        const half = new Path2D();
        half.arc(side * r * loss, -side * r * loss, r, PI * (.67 + side * .5), PI * (1.67 + side * .5));
        fill(c, half, C.dead);
      }
      return;
    }
    dot(c, 0, 0, r, ink);
    dot(c, 0, 0, r * .85, drug ? C.ok : C.membrane);
    if (drug) {
      const zig = 'M' + (-r * .6) + ' ' + (r * .6) + 'l-3 4 3 3-3 4';
      line(c, zig, mix(C.oil, C.ink, .43), 3.6);
      line(c, zig, C.oil, 2.2);
    }
  });
}

function count(c: Pen, t: number, p: Plan, drug: boolean) {
  const grid = drug ? 1 : ease(t, p.count, Math.min(1.7, p.ask - p.count));
  // Hold the example in place through the stage's question exit. Only
  // spread out the dots once the space on the right is clear.
  const clear = p.two + .5;
  const wide = ease(t, clear, .89);
  const shift = 212 * ease(t, p.two - .1, .6) * (1 - wide);
  if (!drug) {
    if (grid < 1) vessel(c, t, p.brain, p.food);
    faded(c, grid, () => c.drawImage(ground(), 0, 0, W, H));
  }
  // Leave five rows after one half-life, two and a half after two.
  // Each departing mark has time to break apart before it fades.
  const start = drug ? p.week + .73 : clear;
  const end = drug ? p.half + .32 : p.two + Math.min(1.34, .51 * (p.four - p.two));
  const first = clamp((t - start) / (end - start));
  const second = drug ? 0 : clamp((t - p.four) / Math.min(1.15, .41 * (p.shot - p.four)));
  const mid = lerp(518, 665, wide) - shift, step = lerp(24.5, 33, wide);
  for (const [i, q] of messengers.entries()) {
    const age = t - p.release - q.release;
    if (age <= 0) continue;
    const run = ease(age, 0, p.brain + .72 - p.release);
    const from = 207 + 33 * sin(i * 3.7);
    const u = q.lead ? lerp(from, 674, run) : lerp(from, 185 + 37 * q.col + q.x + 4 * sin(t + q.phase), run);
    const v = q.lead ? lerp(154, 288, ease(age, 0, .85)) - 17 * run
      : lerp(q.y, 253 + q.row * 7 + 6 * sin(q.phase + t), ease(age, 0, 1.15));
    const x = lerp(u, mid + (q.col - 4.5) * step + (q.col < 5 ? -4 : 4), grid);
    const y = lerp(v, 86 + q.row * 28.8 + (q.row < 5 ? -5 : 5), grid);
    const loss = i >= 50 ? ease(first, .014 * (99 - i), .31)
      : i >= 25 ? ease(second, .028 * (49 - i), .31) : 0;
    c.save();
    c.translate(x, y + 1.05 * sin(t * 1.7 + q.phase));
    const focus = q.lead && !drug ? ease(age, .24, .47) * (1 - grid) : 0;
    const magnify = focus * ease(age, .92, .7);
    const small = 1 - magnify;
    faded(c, ease(age, 0, .39) * small, () => token(c, lerp(3.81, 8.8, grid) + 11 * focus, drug, loss));
    faded(c, magnify, () => {
      c.rotate(.13 - .38 * run);
      strand(c, 4 + 37 * magnify);
    });
    c.restore();
    if (q.lead && grid < .5) {
      const k = ease(t, p.name, .47) * (1 - ease(grid, 0, .5));
      const pointer = new Path2D();
      pointer.moveTo(531, 160);
      pointer.quadraticCurveTo(548, 183, x - 10, y - 29);
      faded(c, k, () => {
        drawn(c, pointer, 279, k, blue, 1.75);
        say(c, "GLP-1", 530, 132, { size: 34, weight: 700, color: blue });
      });
    }
  }
  const ink = drug ? green : blue;
  const reading = { size: 50, color: ink, weight: 720, halo: false };
  const cx = lerp(320, 261, wide) - shift;
  faded(c, ease(grid, .53, .47), () => {
    const half = ease(t, end, .36) * (1 - ease(second, .03, .32));
    if (drug) calendar(c, cx, half);
    else watch(c, cx, 239, .395 + .505 * wide, 2 * (first + second));
    say(c, drug ? tr("减重针", "Weight-loss shot") : "GLP-1", mid, 451, {
      size: 25, weight: 640, color: ink, halo: false,
    });
    const held = (n: string, k: number) => say(c, n, mid, 401, { ...reading, alpha: k });
    held("100", 1 - ease(t, start - .17, .17));
    held("50 / 100", half);
    held("25 / 100", ease(second, .57, .43));
    say(c, tr("举个例子", "An example"), cx, drug ? 60 : 53,
      { size: 22, weight: 570, alpha: 1, color: C.inkSoft, halo: false });
    if (!drug && t >= p.two) {
      say(c, tr("2 分钟", "2 minutes"), cx, 435, { ...reading, alpha: half });
      say(c, tr("4 分钟", "4 minutes"), cx, 435, { ...reading, alpha: ease(second, .68, .32) });
    }
  });
}

function calendar(c: Pen, x: number, elapsed: number) {
  c.drawImage(cached("week", () => plate(284, 285, p => {
    const leaf = new Path2D("M11 41Q8 31 26 29H262Q276 30 273 42V258L256 273H16Z");
    fill(p, leaf, C.paper);
    p.save(); p.clip(leaf);
    fill(p, "M0 0H284V95H0Z", C.ok);
    bloom(p, 201, 22, 120, 55, C.ink, .27, 11);
    line(p, "M14 88H276", mix(C.ok, C.paper, .55), 1.7);
    grain(p, leaf, .29);
    p.restore();
    line(p, leaf, C.inkSoft, 2.3);
    line(p, "M12 259H251Q271 261 273 225M17 266H258", C.inkSoft, 1.5);
    for (const a of [63, 218]) {
      line(p, 'M' + a + ' 13v41', C.ink, 24);
      line(p, 'M' + a + ' 13v41', mix(C.machine, C.water, .52), 17);
    }
  })), x - 142, 92, 284, 285);
  say(c, tr("一星期", "1 week"), x, 269, { size: 50, weight: 700, color: green, halo: false, alpha: elapsed });
}
