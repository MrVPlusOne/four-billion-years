import { lang, tr } from "../../i18n";
import { dot, line, type Pen } from "../../sims/illustration";
import { nucleus } from "../cells";
import { blue } from "../cells-art";
import type { Moments } from "../film";
import { C, clamp, during, ease, faded, ground, lerp, say, wash } from "../kit";
import { atp } from "../membrane";
import { egg, inside, swimmer, turn } from "./mothers-art";
import { families } from "./mothers-lines";

function plan(m: Moments) {
  const s = (zh: string, en: string) => m("sperm", zh, en);
  return {
    start: m("sperm"), egg: s("一个卵细胞", "An egg"), many: s("有几十万份", "hundreds of thousands"),
    sperm: s("精子也有", "A sperm"), few: s("只有几十个", "just a few dozen"),
    coil: s("绕在", "wound around"), power: s("给它发电", "They help to power"),
    swim: s("帮着它", "the swim"), before: s("可它还没出发", "But before"),
    dna: s("里面的 DNA", "most of the DNA"), lost: s("就先丢掉", "has already been thrown"),
    cattle: s("在牛身上", "And in cattle"), enter: s("就算进了卵子", "Even the ones"),
    tag: s("被贴上了记号", "have been tagged"), one: s("一个一个", "and one by one"),
    apart: s("全拆掉", "they're taken apart"), trouble: s("费这么大", "That's a lot"),
    who: s("是在防谁", "Who's being kept"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const tree = ease(t, m("onlymother"), .85);
  if (tree < 1) gametes(c, t, plan(m));
  faded(c, tree, () => families(c, t, m));
}

function gametes(c: Pen, t: number, p: Plan) {
  const now = t - p.start;
  const near = ease(t, p.sperm, 1.94);
  const close = ease(t, p.before, 1.67) * (1 - ease(t, p.cattle + .56, 1.51));
  const swim = ease(t, p.swim, p.before - p.swim + .35);
  const cattle = ease(t, p.cattle, 1.76);
  const entry = .5 - .5 * Math.cos(Math.PI * clamp((t - p.enter) / (p.tag - p.enter)));
  const insideAt = lerp(p.enter, p.tag, .77);
  const lift = ease(t, insideAt, p.one - insideAt - .42);
  const quiet = ease(t, p.trouble, p.who - p.trouble + 1.06);
  c.drawImage(ground("water"), 0, 0, 960, 540);
  for (let i = 0; i < 105; i++) {
    const x = i * 193 % 970 + 17 * Math.sin(i + now * .23), y = i * 113 % 555 + 14 * Math.sin(now * .43 + i);
    dot(c, x, y, 1 + i % 4, wash(i % 4 ? C.paper : blue, .19));
  }
  faded(c, 1 - ease(near, 0, .82), () => {
    egg(c, now, 165 - 600 * near, 268 + 6 * Math.sin(now * .42), ease(t, p.many, .83));
  });
  // Track the middle of the sheath through the two changes of magnification.
  const size = lerp(.16, 1.06, near) + 4.17 * close - .27 * cattle + .79 * lift;
  const a = -.15 - .14 * near + .21 * close * (1 - cattle) + .39 * cattle;
  const tilt = a + .034 * Math.sin(now * 4.4) * (1 - close) * (1 - entry);
  const x = lerp(701 - 51 * ease(t, p.start, p.sperm - p.start), 516, near) - swim * 63
    + close * 35 + cattle * 177 - entry * 148;
  const y = 307 - near * 42 + 6 * close + 21 * lift + 7 * Math.sin(now * 2.2) * (1 - entry) * (1 - close);
  // Keep the entire head outside while we pull back to see the egg.
  const outside = Math.min(242, x - size * 390 - 81);
  const border = lerp(Math.min(outside, lerp(-91, 242, cattle)), 1103, entry);
  if (border > 0) faded(c, 1 - quiet, () => inside(c, now, border));
  // Pull back from the cleared sheath. Only the DNA in the head
  // joins the egg's nuclear inheritance.
  faded(c, quiet, () => {
    c.drawImage(ground("water"), 0, 0, 960, 540);
    const pull = lerp(1.74, .87, quiet);
    c.translate(475, 265); c.scale(pull, pull);
    egg(c, now, 0, 0, quiet);
    nucleus(c, 95 - 53 * quiet, 0, 130, { t });
  });
  if (quiet >= 1) return;

  c.save();
  c.globalAlpha *= 1 - quiet;
  if (size < .7) c.imageSmoothingQuality = "high";
  c.translate(x, y); c.rotate(tilt); c.scale(size, size); c.translate(-174, 0);
  const beat = during(t, p.power, p.before + .48, .65);
  const end = lerp(p.apart, p.trouble, .98);
  const pitch = 21.5 + 16.5 * lift;
  for (const back of [true, false]) {
    if (!back) swimmer(c, now, beat, lift);
    // Fifteen near half-turns and fifteen seen behind the flagellum.
    for (let i = 0; i < 15; i++) {
      const keep = !back && (i === 4 || i === 10);
      const lose = ease(t, p.lost + (i * 7 % 15) * .021, .45);
      // Work inwards from both ends, leaving the centre for last.
      const rank = 14 - 2 * Math.abs(i - 7) + Number(i > 7);
      const split = ease(t, lerp(p.one, end - .55, rank / 14), .55);
      const alpha = back ? .81 * (1 - lift) : 1 - ease(split, .78, .22);
      if (alpha < .002) continue;
      c.save();
      c.translate(174 + (i - 7) * pitch + (back ? 8 : 0), lift * (15 * Math.sin((i - 7) * 2.49) + 1.4 * Math.sin(now + i)));
      c.scale(1, back ? -1 : 1);
      c.rotate(lift * .15 * Math.sin((i - 7) * 2.9));
      c.globalAlpha *= alpha;
      const tagged = ease(t, p.cattle + .52 + .026 * Math.abs(i - 7), .59);
      turn(c, keep ? 1 : 1 - lose, split, tagged, i, now);
      c.restore();
    }
  }
  c.restore();

  // Each new bend travels away from the mitochondria towards the tip.
  faded(c, during(t, p.power, p.before + .15), () => {
    for (let i = 0; i < 3; i++) {
      const k = ease(t, p.power + i * .27, 1.17);
      faded(c, ease(k, 0, .12), () => atp(c, x + 74 - 96 * i + 232 * k, y + 49 + i * 24 + 56 * k, 18));
    }
  });

  faded(c, during(t, p.egg, p.sperm + .4), () => {
    say(c, tr("卵细胞", "Egg"), 735, 86, { size: 27, weight: 630 });
    line(c, "M684 86H563L459 156", blue, 1.7);
    dot(c, 459, 156, 4, blue);
    faded(c, ease(t, p.many), () => {
      say(c, tr("几十万份", "Hundreds of thousands"), 735, 152, { size: lang() === "zh" ? 47 : 30, weight: 710, color: blue });
      say(c, tr("线粒体 DNA", "copies of mitochondrial DNA"), 735, 202, { size: 23, weight: 610 });
    });
  });
  const see = ease(near, .83, .17) * (1 - ease(t, p.power));
  faded(c, see, () => {
    say(c, tr("精子", "Sperm"), 176, 452, { size: 26, weight: 650 });
    say(c, tr("几十个", "A few dozen"), 505, 79, { size: 41, weight: 710, color: blue, alpha: ease(t, p.few) });
    say(c, tr("线粒体", "mitochondria"), 505, 126, { size: 24, weight: 620 });
    faded(c, ease(t, p.coil), () => {
      const lead = `M505 156L${x} ${y - 40}`;
      line(c, lead, C.paper, 5);
      line(c, lead, C.ink, 1.8);
    });
  });
  faded(c, during(t, p.dna, p.lost + .71), () => {
    const u = x - 25, v = y - 87;
    line(c, `M${u} 105V${v - 32}`, C.paper, 6);
    line(c, `M${u} 105V${v - 32}`, C.ink, 1.9);
    say(c, "DNA", u, 76, { size: 32, weight: 700 });
  });
  say(c, tr("出发前", "Before the swim"), 480, 461, {
    size: 25, weight: 620, alpha: during(t, p.before + .68, p.cattle + .66),
  });
  // Clear the label as the head approaches, even if the reading is quick.
  say(c, tr("牛的卵细胞", "Cow’s egg"), 128, 164, {
    size: 26, weight: 640, alpha: ease(t, p.cattle + 1.62, .43) * (1 - ease(entry, .14, .35)),
  });
  faded(c, during(t, p.tag, p.one + .55), () => {
    const lead = `M${x - 8} 115V${y - size * 51}`;
    line(c, lead, C.paper, 6); line(c, lead, C.ink, 1.9);
    say(c, tr("记号", "Tag"), x - 8, 85, { size: 29, weight: 670 });
  });
}
