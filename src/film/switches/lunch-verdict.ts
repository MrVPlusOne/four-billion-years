import { tr } from "../../i18n";
import { bloom, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, clamp, during, ease, faded, ground, mix, say, wash } from "../kit";
import { dna, glucose, lactose, polymerase, roadblock, slip } from "../molecules";
import { blue, entrance, helper, message, rust, tools } from "./lunch-art";
import { medal } from "./mountain-art";

function comparison(c: Pen, t: number, burst: number, progress: number) {
  const make = ease(t, burst, .68);
  line(c, "M480 37V472M46 253H914", wash(C.inkSoft, .29), 1.5);
  for (const i of [0, 1, 2, 3]) {
    const lac = i % 2, glu = i < 2;
    const x = 251 + lac * 458, y = glu ? 158 : 384;
    c.save();
    c.translate(x, y);
    const label = lac ? glu ? tr("两种糖都有", "Both sugars") : tr("只有乳糖", "Lactose only")
      : glu ? tr("只有葡萄糖", "Glucose only") : tr("两种糖都没有", "Neither sugar");
    if (i === 3) bloom(c, 17, -4, 209, 105, C.energy, .2, 77);
    const symbols = (glu ? 60 : 0) + (lac ? 93 : 0);
    const style = { weight: 665, size: 25, halo: false };
    const left = -(say(c, label, symbols / 2, -91, style) + symbols) / 2;
    if (glu) glucose(c, left + 24, -93, 45, { t });
    if (lac) lactose(c, left + symbols - 54, -91, 37, { t });
    c.translate(-37, 26);
    c.scale(.35, .35);
    entrance(c, -138, 0);
    if (i === 3) {
      const run = -138 + 230 * progress;
      polymerase(c, run, 0, 205, { t, seq: "" });
      slip(c, [[run - 135, -186], [run - 44, -42]], { seq: message.slice(0, 9) });
    }
    dna(c, [[-463, 0], [235, 0]], { seq: "ATCTGACTACGTTACCTTAGCTATCC", twist: 1, t: t * .15 });
    if (!glu) helper(c, -337, -9, 184, t, 1, lac);
    if (!lac) roadblock(c, -118, -13, 216, { t });
    if (i === 1) tools(c, 459, -48, 124);
    if (i === 3) {
      for (let j = 0; j < 5; j++) {
        const on = j ? make : 1;
        faded(c, on, () => tools(c, 348 + (j % 2) * 229 + (j === 4 ? 115 : 0), 88 - Math.floor(j / 2) * 132, 98));
      }
    }
    c.restore();
  }
}

export function verdict(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("verdict", zh, en);
  const burst = at("才大批地造", "Lots of tools"), two = at("可守在 DNA 上", "And right there on the DNA");
  const stop = at("一个管堵", "one that blocks"), help = at("一个管扶", "and one that helps");
  const blind = at("它们谁也不知道", "Neither of them"), people = at("想明白", "François Jacob");
  const prize = at("诺贝尔奖", "a Nobel Prize");
  c.drawImage(ground(), 0, 0, 960, 540);
  const pair = ease(t, two, .88);
  const start = m("verdict");
  faded(c, 1 - pair, () => comparison(c, t, burst, clamp((t - start) / (two + .88 - start))));
  const close = ease(t, people, 1.56);
  const shut = ease(t, stop, .69), brace = ease(t, help, .72);
  const away = ease(t, blind + .82, 1.18);
  const on = pair * (1 - away);
  faded(c, pair, () => {
    c.translate(188 * close, 0);
    const y = 335 + 11 * on + 13 * close;
    const dock = brace * on;
    faded(c, on, () => {
      entrance(c, 266, 348);
      entrance(c, 779, 348);
    });
    faded(c, dock, () => polymerase(c, 779 + (1 - dock) * 51, 348 - 149 * (1 - dock), 218, { seq: "", t }));
    faded(c, on, () => {
      for (const x of [266, 712]) {
        dna(c, [[x - 190, 348], [x + 190, 348]], { seq: "TACGGACTACCGATAC", twist: 1, t: t * .17 });
      }
    });
    roadblock(c, 266, y - 47 * (1 - shut) + 5 * Math.sin(t) * away, 260 + close * 66, { t, open: .59 * (1 - shut) });
    say(c, tr("堵住", "Block"), 266, 68, { size: 34, weight: 700, color: rust, alpha: during(t, stop, people + .4) });
    faded(c, 1 - close, () => {
      const x = 697 - 110 * on;
      helper(c, x, y - 24 + 4 * Math.cos(t), 235, t, 1, brace);
      say(c, tr("扶住", "Steady"), 674, 68, { size: 34, weight: 700, color: blue, alpha: ease(t, help) });
    });
  });
  faded(c, close, () => {
    const words = { size: 28, weight: 650, halo: false };
    say(c, tr("弗朗索瓦·雅各布", "François Jacob"), 325, 414, words);
    say(c, tr("雅克·莫诺", "Jacques Monod"), 631, 414, words);
    faded(c, ease(t, prize, .64), () => {
      medal(c, 620, 275);
      say(c, tr("1965  诺贝尔奖", "1965  Nobel Prize"), 480, 456, { ...words, color: mix(C.energy, C.ink, .7) });
    });
  });
}
