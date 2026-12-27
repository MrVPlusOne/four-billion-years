// A question, a school report from 1949, what the boy it was about did later, and where it ended up.
import { tr } from "../../i18n";
import { dot, fill, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { full, light, view } from "../painted";
import { medal } from "./mountain-art";
import { column } from "./nucleus";
import { framed, frog, lab, looks, report, sheet } from "./plates";

const pen = "#2b4a6b", red = mix(C.selfish, C.ink, .12);

// One cell of a gut, and a whole frog.
function question(c: Pen, t: number, again: number, whole: number, leave: number) {
  const on = clamp(t / (leave + .5)), k = ease(t, whole - 1.1, 1.3);
  view(c, lerp(400, 470, on), 270, lerp(1.16, 1.04, on), () => {
    c.drawImage(ground(), 0, 0, 960, 540);
    faded(c, k, () => full(c, frog));
    c.save();
    c.translate(lerp(330, 176, ease(t, again - .2, 1.6)), 330);
    c.scale(.94, .94);
    c.drawImage(column(), -90, -246, 180, 390);
    const core = new Path2D();
    core.arc(0, 2 * Math.sin(1.4 * t), 40, 0, 7);
    fill(c, core, mix(C.machine, C.paper, .45));
    line(c, core, mix(C.membrane, C.ink, .49), 3);
    dot(c, 8, 4 + 2 * Math.sin(1.4 * t), 13, mix(C.membrane, C.ink, .3));
    c.restore();
    say(c, tr("肠子里的细胞", "A cell of the gut"), 176, 462, { size: 25, weight: 640, alpha: during(t, .7, leave) });
    say(c, "?", 336, 262, { size: 96, serif: true, weight: 600, halo: false, color: red, alpha: ease(t, whole, .5) });
  });
}

// The whole year, one dot for each pupil. He is the last.
function pupils(c: Pen, t: number, count: number, last: number) {
  const place = (i: number) => [652 + 20 * (i % 13), 74 + 17 * Math.floor(i / 13)] as const;
  const n = Math.floor(250 * ease(t, count, 1.5));
  for (let i = 0; i < Math.min(n, 249); i++) dot(c, ...place(i), 4.2, wash(C.machine, .62));
  if (n < 250) return;
  const [x, y] = place(249), k = ease(t, last, .5);
  dot(c, x, y, 4.2 + 3.4 * k, k ? red : wash(C.machine, .62));
  faded(c, k, () => line(c, `M${x + 13} ${y}h16`, red, 2));
}

/** Words written on the sheet, from left to right. */
function written(c: Pen, words: string, x: number, y: number, size: number, k: number, weight = 500) {
  if (k <= 0) return;
  c.save();
  c.beginPath();
  c.rect(x - 8, y - size, 8 + 400 * k, 2 * size);
  c.clip();
  say(c, words, x, y, { size, weight, serif: true, color: pen, align: "left", halo: false });
  c.restore();
}

export function paint(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("report", zh, en);
  const count = at("在两百五十个人里", "out of two hundred"), last = at("生物排最后一名", "came last");
  const who = at("第一个给出", "The first man"), first = Math.min(count, last);
  const teacher = at("成绩单上", "On his report"), wish = at("听说他想", "he wants to become"), verdict = at("相当可笑", "quite ridiculous");
  const up = m.end("report") + .35, later = m("tadpole");
  if (t >= m("frame")) return wall(c, t, m);
  if (t >= m("fifty")) return prize(c, t, m);
  if (t < who + .9) question(c, t, at("还能从头", "Can it start over"), at("一整只青蛙", "a whole frog"), who);
  const reading = 1 - ease(t, teacher - .5, .7);
  if (reading > 0 && t > who - .2) faded(c, ease(t, who - .2, 1), () => {
    const on = clamp((t - who) / (teacher - who));
    view(c, lerp(470, 510, on), lerp(262, 250, on), lerp(1.12, 1.04, on), () => full(c, report));
    say(c, "1949", 772, 474, { size: 46, serif: true, weight: 600, halo: false, color: C.inkSoft, alpha: during(t, who + .8, teacher - .2) });
    pupils(c, t, first, Math.max(last, first + 1.6));
  });
  // Seen from above, close enough to read the end of it.
  if (reading < 1 && t < up + .8) faded(c, 1 - reading, () => {
    const on = clamp((t - teacher) / (up - teacher));
    view(c, lerp(462, 462, on), lerp(268, 330, on), lerp(1.06, 1.62, on), () => {
      full(c, sheet);
      c.save();
      c.translate(292, 338);
      c.rotate(-.115);
      written(c, tr("听说他想当科学家……", "He wants to be a scientist …"), 0, 4, 22, ease(t, wish, 1.6));
      written(c, tr("相当可笑。", "Quite ridiculous."), 0, 58, 45, ease(t, verdict - .15, 1.1), 700);
      faded(c, ease(t, verdict + .95, .2), () => {
        const k = ease(t, verdict + .95, .5);
        line(c, `M-2 92q${110 * k} -9 ${215 * k} -2`, pen, 3);
      });
      c.restore();
    });
  });
  // He looks up at what he keeps in the jar. Then he is older, at the same place in the picture.
  if (t > up) faded(c, ease(t, up, .8), () => {
    const on = clamp((t - up) / (later - up + .6));
    view(c, lerp(420, 440, on), lerp(262, 254, on), lerp(1.08, 1.16, on), () => {
      full(c, looks);
      light(c, 560, 180, 120, .3 * ease(t, up + .8, 1.4));
    });
  });
  if (t > later - .5) faded(c, ease(t, later - .5, 1.1), () => {
    const on = clamp((t - later) / 6);
    view(c, lerp(440, 520, on), lerp(254, 246, on), lerp(1.16, 1.42, on), () => full(c, lab));
  });
}

// The same man at the same microscope, with what came of it fifty years later.
function prize(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("fifty", zh, en);
  const start = m("fifty"), won = at("一起拿到了", "Nobel Prize"), years = at("正好五十年", "exactly fifty years"), since = at("从那枚青蛙卵", "It had been");
  const on = clamp((t - start) / (m("frame") - start));
  view(c, lerp(490, 505, on), lerp(262, 268, on), lerp(1.14, 1.03, on), () => full(c, lab));
  const words = { serif: true, weight: 600, halo: false, color: C.ink };
  faded(c, 1 - ease(t, since - .3, .5), () => {
    say(c, "2012", 800, 96, { ...words, size: 44, alpha: ease(t, start + .2, .4) });
    faded(c, ease(t, Math.min(won, start + 1.6), .6), () => {
      medal(c, 800, 218);
      say(c, tr("诺贝尔奖", "Nobel Prize"), 800, 322, { ...words, size: 27 });
    });
    say(c, tr("山中伸弥　格登", "Yamanaka   Gurdon"), 800, 364, { ...words, size: 25, alpha: ease(t, start + 1, .5) });
  });
  faded(c, ease(t, since, .6), () => {
    say(c, "1962 – 2012", 800, 176, { ...words, size: 32 });
    say(c, tr("五十年", "Fifty years"), 800, 246, { ...words, size: 50, alpha: ease(t, years - .1, .5) });
  });
}

// It hangs above his desk, and his back is turned to it.
function wall(c: Pen, t: number, m: Moments) {
  const from = m("frame"), out = ease(t, m("frame", "挂在了", "He hung it") - .7, 3.2);
  view(c, lerp(640, 480, out), lerp(166, 270, out), lerp(2.7, 1.02, out), () => {
    full(c, framed);
    say(c, tr("相当可笑。", "Quite ridiculous."), 640, 214, { size: 15, weight: 700, serif: true, color: pen, halo: false, alpha: ease(t, from + .1, .5) });
    light(c, 640, 160, 190, .22 * out);
  });
}
