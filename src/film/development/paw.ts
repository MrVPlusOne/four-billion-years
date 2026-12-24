import { tr } from "../../i18n";
import { dot, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, camera, clamp, during, ease, faded, ground, lerp, ring, say } from "../kit";
import { blue, catPaw, mice, mousePaw, source } from "./paw-bud";
import { keyWest } from "./paw-house";
import { letters, thread } from "./paw-thread";

function mouse(c: Pen, t: number, m: Moments) {
  const a = (zh: string, en: string) => m("mousepaw", zh, en);
  const start = m("mousepaw"), mouse = a("小鼠的爪子", "a mouse's paw");
  const cells = a("里面的细胞", "the cells inside");
  const gather = a("聚成了一条一条", "gather into strips");
  const genes = a("再改几个基因", "changed a few more genes");
  const narrow = a("把间距调小", "made the spacing smaller");
  const many = a("排出了十几根", "more than ten");
  const pull = ease(t, start + .35, mouse - start + 1);
  const k = clamp((t - cells) / (gather - cells + 1.21));
  const at = [start, a("本来就多指", "already had extra fingers"), narrow + .2, many, many + 2];
  const change = at.map(s => ease(t, s, .48));
  camera(c, 480, lerp(212, 270, pull), lerp(2.43, 1, pull), () => {
    mice.forEach((bands, i) => {
      const show = (i ? change[i] : 1) * (1 - (change[i + 1] ?? 0));
      faded(c, show, () => mousePaw(c, t, bands, k));
    });
  });
  say(c, tr("小鼠胚胎的爪子", "Paw of a mouse embryo"), 49, 50, { size: 23, weight: 600, align: "left", alpha: ease(t, mouse) });
  const labels = change.map((v, i) => (i ? v : ease(t, gather + .51, .44)) * (1 - (change[i + 1] ?? 0)));
  const visible = Math.max(...labels);
  mice.forEach((rays, i) => say(c, String(rays.length), 107, 122, {
    size: 59, color: C.ink, weight: 730, alpha: ease(labels[i], .5, .5),
  }));
  faded(c, during(t, genes, many + 2.53), () => {
    const x = (offset: number) => mice.reduce((pos, bands, i) => {
      const ray = bands[Math.floor(bands.length / 2) + offset];
      return lerp(pos, 480 + 345 * Math.sin(ray.angle), change[i]);
    }, 0);
    const l = x(-1), r = x(0);
    line(c, `M${l} 65V42H${r}V65`, C.ink, 2.75);
    faded(c, ease(visible, .55, .45), () => {
      c.setLineDash([3, 4]);
      line(c, `M${l} 65V127M${r} 65V113`, C.ink, 1.3);
      dot(c, l, 127, 3, C.ink); dot(c, r, 113, 3, C.ink);
    });
  });
}

function cat(c: Pen, t: number, m: Moments) {
  const b = (zh: string, en: string) => m("catpaw", zh, en);
  const family = b("住着一群", "there lives a whole family");
  const toes = b("六个脚趾", "with six toes");
  const paddle = b("爪子还是小桨", "While a paw");
  const group = b("有一小群细胞", "a small group of cells");
  const first = b("一直在往外发信号", "keeps sending out a signal");
  const little = b("靠小指那边", "on the little-toe side");
  const thumb = b("哪边长拇指", "from its thumb side");
  const count = b("能排下几个脚趾", "how many toes will fit");
  const code = b("这些猫的 DNA 上", "In the DNA of these cats");
  const change = b("只改了一个字母", "just one letter is different");
  const other = b("拇指这边", "a few cells on the thumb");
  const second = b("开始发同样的信号", "started sending the same signal");
  const more = b("就多排出了一个脚趾", "one more toe grew");
  const view = ease(t, Math.min(little - .4, Math.max(paddle + 1.15, toes + 2.94)), .74);
  if (view < 1) keyWest(c, t, ease(t, family, .88), ease(t, toes, .55));
  faded(c, view, () => {
    c.drawImage(ground(), 0, 0, 960, 540);
    const dna = ease(t, code, 1.47) * (1 - ease(t, other - .43, 1.38));
    const condense = ease(t, count, 1.26);
    const on = ease(t, second, .59);
    const newToe = ease(t, more, .87);
    say(c, tr("小猫胚胎的爪子", "Paw of a cat embryo"), 480, 48,
      { size: 24, weight: 610, alpha: 1 - dna });
    camera(c, 480, 270 + dna * 124, 1 - .31 * dna, () => {
      catPaw(c, t, condense, newToe);
      source(c, t, 1, ease(t, group, .54), t - first, condense);
      source(c, t, -1, on, t - second, newToe);
      const label = { size: 24 + 6 * dna, weight: 650, color: blue };
      faded(c, ease(t, little), () => {
        say(c, tr("小指侧", "Little-toe side"), 818, 113, label);
        line(c, "M837 138Q887 273 789 347", blue, 1.75);
      });
      faded(c, ease(t, thumb), () => {
        say(c, tr("拇指侧", "Thumb side"), 138, 113, label);
        line(c, "M123 138Q73 273 174 347", blue, 1.75);
      });
      const cue = during(t, other, second + .91);
      faded(c, cue, () => ring(c, 222, 372, 37, 39, ease(t, other, .84), blue));
      const extra = ease(t, more + .59);
      faded(c, extra, () => ring(c, 298, 213, 42, 43, extra));
    });
    faded(c, dna, () => {
      letters(c, t, 480, 408 + 39 * (1 - dna), 39, ease(t, change, .65));
      say(c, tr("1 个字母", "1 letter"), 818, 407,
        { size: 31, weight: 680, color: C.selfish, alpha: ease(t, change, .4) });
    });
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  c.lineJoin = c.lineCap = "round";
  c.drawImage(ground(), 0, 0, 960, 540);
  const house = ease(t, m("catpaw"), .55);
  const away = ease(t, m("faraway"), .76);
  if (house < 1) mouse(c, t, m);
  faded(c, house * (1 - away), () => cat(c, t, m));
  faded(c, away, () => thread(c, t, m));
}
