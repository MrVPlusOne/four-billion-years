// The last seconds of every Short: the whole course on one sheet, this Short's episode lit.
import { plate, specimens } from "../../book";
import { PLAN } from "../../content/types";
import { lang, tr } from "../../i18n";
import { bloom, brushRandom, dot, grain, line, plate as sheet, type Pen } from "../../sims/illustration";
import { cached, ease, faded, lerp, wash } from "../kit";
import { tallGround, tallWords, TH, TW } from "./tall";

// Rows of four and three, so that the fourteen lie as close as eggs in a tray.
const R = 46, MIDDLE = 247;
const seat = (i: number) => {
  const row = 2 * Math.floor(i / 7) + (i % 7 > 3 ? 1 : 0), n = i % 7 > 3 ? i % 7 - 4 : i % 7;
  return { x: MIDDLE + 107 * (n - (row % 2 ? 1 : 1.5)), y: 292 + 101 * row };
};

let pictures: HTMLImageElement[];
/** Fetch the episodes' pictures. A frame is painted at once and cannot wait for them. */
export async function readySeries() {
  pictures ??= specimens.map(([name]) => Object.assign(new Image(), { src: plate(name) }));
  await Promise.all(pictures.map(p => p.decode()));
}

/** An episode's picture drawn in light inside a dark bubble, 200 units across. */
const medal = (i: number) => cached(`medal-${i}`, () => sheet(220, 220, c => {
  c.translate(110, 110);
  const disc = new Path2D();
  disc.arc(0, 0, 100, 0, 2 * Math.PI);
  c.save();
  const depth = c.createRadialGradient(-30, -40, 10, 0, 0, 104);
  depth.addColorStop(0, "#1f5566");
  depth.addColorStop(.7, "#0f2f40");
  depth.addColorStop(1, "#081a29");
  c.fillStyle = depth;
  c.fill(disc);
  c.clip(disc);
  bloom(c, 30, 60, 110, 90, "#2f8791", .3, 5 + i);
  const p = pictures[i], k = 236 / Math.max(p.naturalWidth, p.naturalHeight * 1.5);
  // The plates are dark ink on white. Turned over, the white is gone and the ink glows in its own hue.
  c.filter = "invert(1) hue-rotate(180deg) saturate(1.7) brightness(1.25)";
  c.globalCompositeOperation = "screen";
  c.drawImage(p, -p.naturalWidth * k / 2, -p.naturalHeight * k / 2, p.naturalWidth * k, p.naturalHeight * k);
  c.globalCompositeOperation = "source-over";
  c.filter = "none";
  grain(c, disc, .12);
  c.restore();
  line(c, disc, wash("#8fd3d6", .3), 9);
  line(c, disc, wash("#c9f0ee", .8), 2.6);
  line(c, "M-84 -26A88 88 0 0 1 -30 -83", wash("#f0fffb", .75), 4);
}));

/** Paint the sheet as it is `t` seconds after it began. The lit picture starts large, where the
 * story left the eye: `emblem` paints it within 100 units of the origin. There are only seconds to
 * read it in, so the one title on it is this episode's own. */
export function series(c: Pen, t: number, episode: number, emblem: (c: Pen) => void) {
  c.drawImage(tallGround("night"), 0, 0, TW, TH);
  c.fillStyle = wash("#040c17", .62);
  c.fillRect(0, 0, TW, TH);
  const rand = brushRandom(41);
  for (let i = 0; i < 260; i++) dot(c, TW * rand(), TH * rand(), .3 + rand() ** 6 * 1.6, wash("#bfeaf0", .06 + .4 * rand() ** 3));
  const say = (words: string, y: number, size: number, ink: string) => tallWords(c, [words], y, { size, x: MIDDLE, ink, edge: "transparent" });
  faded(c, ease(t, .25, .5), () => {
    say(tr("四十亿年", "Four Billion Years"), 146, lang() === "zh" ? 68 : 52, "#fff4d8");
    say(tr("14 集", "14 episodes"), 196, 38, "#ffc86a");
  });
  const lit = episode - 1, order = PLAN.map((_, i) => i).filter(i => i !== lit);
  for (const i of order) {
    const { x, y } = seat(i), k = ease(t, .45 + Math.hypot(x - seat(lit).x, y - seat(lit).y) / 900, .5);
    faded(c, k, () => c.drawImage(medal(i), x - 1.1 * R, y + 14 * (1 - k) - 1.1 * R, 2.2 * R, 2.2 * R));
  }
  const k = ease(t, .15, 1), x = lerp(250, seat(lit).x, k), y = lerp(420, seat(lit).y, k), r = lerp(150, R * 1.25, k);
  const glow = c.createRadialGradient(x, y, r * .8, x, y, r * 1.75);
  glow.addColorStop(0, wash("#ffb443", .75));
  glow.addColorStop(1, wash("#ffb443", 0));
  c.fillStyle = glow;
  c.fillRect(x - 2 * r, y - 2 * r, 4 * r, 4 * r);
  c.save();
  c.translate(x, y);
  c.scale(r / 100, r / 100);
  emblem(c);
  c.restore();
  faded(c, ease(t, .7, .5), () => {
    say(tr(`第 ${episode} 集`, `Episode ${episode}`), 684, 26, "#d9e4e0");
    say(PLAN[lit].title[lang()], 726, 40, "#ffd275");
  });
}
