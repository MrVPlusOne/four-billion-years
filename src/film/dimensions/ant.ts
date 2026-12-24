import { lang, tr } from "../../i18n";
import type { Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, clamp, during, ease, faded, ground, lerp, say } from "../kit";
import { comparison } from "./ant-apple";
import { bones } from "./ant-bones";
import { elephant, shadow } from "./ant-elephant";
import { arithmetic } from "./ant-load";
import { chase, onStreet } from "./ant-street";

function poster(c: Pen, t: number, m: Moments) {
  const start = m("ant");
  const run = m("ant", "追着人跑", "chase people"), real = m("ant", "可真正的昆虫", "But the heaviest");
  if (t < real + .54) {
    chase(c, t, 4.2 * (t - start) / (real - start), 1.3 * (t - run) / (real - run));
    faded(c, ease(t, real, .54), () => c.drawImage(ground("paper"), 0, 0, 960, 540));
  }
  const fruit = m("ant", "小苹果", "a small apple"), age = m("ant", "四亿年", "four hundred million years");
  const why = m("ant", "为什么没有一只", "Why have none"), big = m("ant", "大象", "an elephant");
  const far = ease(t, why, big - why + .47);
  faded(c, .53 * during(t, big - .17, m("firststep") + .11, .69), () => {
    shadow(c, clamp((t - big + .17) / (m("firststep") - big + .17)));
  });
  faded(c, during(t, real + .14, m("firststep") + .01, .48), () => comparison(c, t, fruit, far));
  say(c, tr("4 亿年", "400 million years"), lang() === "en" ? 611 : 480, 59, {
    size: 43, weight: 700, alpha: during(t, age, big + .22, .52),
  });
}

function question(c: Pen, t: number, m: Moments) {
  const take = m("firststep"), grow = m("firststep", "放大一千倍", "a thousand times bigger");
  const street = m("firststep", "放到大街上", "put it on the street");
  // A clause boundary can mean the beginning of the preceding pause.
  // The second word is inside the clause, after the stage has started to move.
  const step = m("firststep", "迈出第一步", "takes its first step");
  const enlarge = ease(t, grow, 1.21), city = ease(t, street, .74);
  // Follow the stage's shift as the choices open. The planted feet
  // and their shadows stay on the same stones throughout.
  const room = ease(t, step, .58) * (1 - ease(t, m("galileo") - .1, .6));
  const snap = m("galileo", "断了", "snap");
  c.save();
  c.translate(115 * room, 0);
  faded(c, ease(t, take), () => onStreet(c, t, lerp(.55, .96, enlarge), city, ease(t, step, 1.24), t - snap + .18));
  c.restore();
  say(c, "× 1,000", 149, 73, { size: 49, weight: 700, color: C.ink, alpha: during(t, grow, step - .05) });
}

export function paint(c: Pen, t: number, m: Moments) {
  c.drawImage(ground("paper"), 0, 0, 960, 540);
  if (t < m("firststep")) return poster(c, t, m);
  const sum = m("galileo", "先把长", "Make something");
  if (t < sum + .52) {
    question(c, t, m);
    faded(c, ease(t, sum, .52), () => c.drawImage(ground("paper"), 0, 0, 960, 540));
  }
  const author = m("galileo", "伽利略", "Galileo");
  const history = Math.min(author, m("galileo", "快四百年前", "almost four hundred years ago"));
  const past = Math.max(history, m("galileo", "扛一千倍", "a thousand times the load") + 1.68);
  const engraving = ease(t, past, .52);
  if (t >= sum) faded(c, 1 - engraving, () => arithmetic(c, t, m));
  const reveal = ease(t, m("galileo", "大象的腿", "an elephant's legs"), .6);
  faded(c, engraving * (1 - reveal), () => bones(c, t, past, author));
  faded(c, reveal, () => elephant(c, t, m("galileo", "粗得像柱子", "like pillars")));
}
