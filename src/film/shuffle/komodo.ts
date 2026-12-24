import { tr } from "../../i18n";
import type { Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, ease, faded, ground, say, wash } from "../kit";
import { titleCard } from "../replicators/origin";
import { leaving, tending } from "./komodo-birds";
import { inheritance, price, question } from "./komodo-cards";
import { landscape } from "./komodo-river";
import { zoo, clutch } from "./komodo-dragon";
import { specimens } from "./komodo-specimens";

function parade(c: Pen, t: number, m: Moments) {
  const k = (zh: string, en: string) => m("komodo", zh, en);
  const enclosure = k("动物园里", "In a zoo"), dragon = k("科莫多巨蜥", "Komodo dragon");
  const laid = k("也下了一窝", "laid a clutch"), hatch = k("能孵出来", "and they hatched");
  const page = k("有些蚜虫", "Some aphids"), aphid = k("蚜虫", "aphids");
  const water = k("水蚤", "water fleas"), swim = k("鱼和", "fish"), snail = k("蜗牛", "snails");
  const eggs = ease(t, laid, .49);
  if (eggs < 1) {
    zoo(c, t, m("komodo"), enclosure, dragon, laid);
    say(c, tr("科莫多巨蜥", "Komodo dragon"), 64, 66, { size: 30, weight: 650, align: "left", alpha: ease(t, dragon) });
  }
  faded(c, eggs, () => {
    c.drawImage(ground(), 0, 0, 960, 540);
    clutch(c, t, hatch, page);
    specimens(c, t, aphid, water, swim, snail);
  });
}

function river(c: Pen, t: number, m: Moments) {
  const b = (zh: string, en: string) => m("bargain", zh, en);
  const bird = b("鸟", "Birds"), fish = b("鱼", "fish"), flowers = b("花", "flowers");
  const family = b("还有人", "people"), child = b("才有孩子", "make a child");
  const why = b("那一定有", "There must be"), worth = b("值得付", "worth paying"), ask = b("是什么", "What is it?");
  const title = m("title");
  const dim = Math.max(why, worth - 1.22);
  landscape(c, t, bird, fish, flowers, family, child, dim, title);
  if (t < dim) return;
  faded(c, ease(t, dim, 1.22), () => {
    const ink = c.createLinearGradient(0, 214, 0, 530);
    ink.addColorStop(0, wash(C.ink, 0)); ink.addColorStop(.46, wash(C.ink, .79)); ink.addColorStop(1, C.ink);
    c.fillStyle = ink; c.fillRect(0, 214, 960, 326);
  });
  question(c, t, worth, ask, title);
  titleCard(c, t, title, m("pod"), tr("四十亿年 · 第 8 集", "Four Billion Years · Episode 8"),
    tr("基因洗牌", "The Genetic Shuffle"));
}

export function paint(c: Pen, t: number, m: Moments) {
  const k = (zh: string, en: string) => m("komodo", zh, en);
  const b = (zh: string, en: string) => m("bargain", zh, en);
  const gene = k("替基因", "From a gene"), both = k("两份都传", "and they both");
  const father = Math.max(k("要是有爸爸", "If the father"), both + 2.11);
  const food = k("帮着找吃的", "find food"), tend = k("看孩子", "look after"), fine = k("还好说", "fine");
  const most = k("可大多数动物", "But in most animals"), nothing = k("根本就不管", "he does nothing");
  const bargain = m("bargain"), bill = b("是一桩亏本", "looks like a terrible deal"), look = b("可你看看", "And yet");
  const dissolve = (at: number, until: number, paint: () => void) => {
    if (t < until + .56) faded(c, ease(t, at, .56), paint);
  };
  if (t < gene + .56) parade(c, t, m);
  dissolve(gene, father, () => inheritance(c, t, m));
  dissolve(father, most, () => tending(c, t, food, tend, fine));
  dissolve(most, bargain, () => leaving(c, t, most, nothing));
  dissolve(bargain, look, () => price(c, t, bill));
  faded(c, ease(t, look, .56), () => river(c, t, m));
}
