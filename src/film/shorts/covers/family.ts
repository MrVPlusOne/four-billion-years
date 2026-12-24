// The same light in mother and child. The father's is another colour, and it stays with him.
import { bloom, brushRandom, grain, type Pen } from "../../../sims/illustration";
import { clamp, wash } from "../../kit";
import { lang } from "../../../i18n";
import { wet } from "../art/light";
import { headline, SHAPES, type Shape } from "../cover";
import { clothes, kiss } from "./art/family";
import { inside } from "./art/lamps";
import { figure } from "./art/man";

const places = {
  "16x9": { two: [-10, 2, .425], him: [262, -10, .84], zh: [["你的*线粒体*", 40, 414, 104], ["为什么只来自妈妈？", 40, 518, 88]], en: [["Why do your *mitochondria*", 36, 420, 72], ["come only from Mom?", 36, 512, 86]] },
  "4x3": { two: [-24, 0, .405], him: [66, -6, .78], zh: [["你的*线粒体*", 24, 412, 104], ["为什么只来自妈妈？", 24, 512, 74]], en: [["Why do your *mitochondria*", 22, 424, 52], ["come only from Mom?", 22, 506, 63]] },
  "3x4": { two: [-34, 196, .47], him: [-116, 6, .84], zh: [["你的*线粒体*", 22, 600, 96], ["为什么只来自妈妈？", 22, 690, 55]], en: [["Why do your", 20, 552, 56], ["*mitochondria*", 20, 624, 74], ["come only from Mom?", 20, 690, 47]] },
} as const;

export { ready } from "./art/family";

export function paint(c: Pen, shape: Shape) {
  const [w, h] = SHAPES[shape], { two, him, [lang()]: rows } = places[shape];
  c.fillStyle = "#0b1b2c";
  c.fillRect(0, 0, w, h);
  wet(c, w * .2, h * .4, w * .5, h * .7, "#7a3a24", .8);
  wet(c, w * .9, h * .25, w * .5, h * .7, "#1f6c94", .85);
  const rand = brushRandom(29);
  for (let i = 0; i < 24; i++) bloom(c, rand() * w, rand() * h, 40 + rand() * 130, 30 + rand() * 90, i % 2 ? "#12344c" : "#06101b", .1, 5 + i);
  c.save();
  c.translate(him[0], him[1]);
  c.scale(him[2], him[2]);
  const body = figure(c);
  // His run down from the shoulders and in towards the middle, and leave his collar free.
  inside(c, body, [370, 225, 970, 660], 88, true, 71, (x, y) => (x < 668 ? 1 : -1) * (1.15 - (y - 220) / 900),
    (x, y) => clamp((y - 250 - 60 * clamp(1 - Math.abs(x - 668) / 130)) / 60) * clamp((300 - Math.abs(x - 668)) / 60 + .3), [[500, 318, 104], [826, 338, 112], [622, 396, 96], [742, 470, 104], [520, 470, 92]]);
  // The shirt lies over them.
  c.save();
  const shirt = new Path2D("M300 230H590L668 290L746 230H1000V700H300Z");
  c.clip(shirt);
  c.globalAlpha *= .16;
  figure(c);
  c.restore();
  c.restore();
  c.save();
  c.translate(two[0], two[1]);
  c.scale(two[2], two[2]);
  // Theirs lie along her breast and round the child she holds.
  kiss(c, () => inside(c, new Path2D(clothes), [60, 500, 990, 1100], 120, false, 44,
    (x, y) => x < 420 ? 1.2 - (y - 500) / 700 : Math.atan2(y - 420, x - 520) + 1.5,
    (_, y) => clamp((y - 505) / 70), [[566, 588, 205], [812, 640, 215], [282, 660, 195], [664, 728, 190], [420, 742, 180], [900, 800, 190], [240, 850, 200], [560, 880, 200], [780, 930, 200]]));
  c.restore();
  const shade = c.createLinearGradient(0, h * .5, 0, h);
  shade.addColorStop(0, wash("#07121c", 0));
  shade.addColorStop(.5, wash("#07121c", .7));
  shade.addColorStop(1, wash("#07121c", .92));
  c.fillStyle = shade;
  c.fillRect(0, 0, w, h);
  const all = new Path2D();
  all.rect(0, 0, w, h);
  grain(c, all, .1);
  for (const [words, u, v, tall] of rows) headline(c, words, u, v, tall, { accent: "#ffb52e" });
}
