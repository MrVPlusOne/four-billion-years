// Keep every stained letter in sight until both heaps have been counted.
// Only the individual zippers, never the pooled colour, predict the bands.
import { tr } from "../../i18n";
import { predictions } from "../../sims/dnacopies-model";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, camera, clamp, drawn, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { paint as family } from "./bands";
import { depth, gather, strand, tube } from "./bands-lab";

const stories = [predictions[1][2], predictions[2][2]];
const dark = mix(C.membrane, C.ink, .77), pale = mix(C.electron, C.paper, .68);
const edge = mix(C.membrane, C.ink, .55);

export function paint(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("mean", zh, en);
  const shortcut = at("只量一个平均数", "and measured only");
  const compare = at("抄完两遍以后", "After two rounds");
  const weigh = at("重的字母", "On average"), quarter = at("四分之一", "a quarter");
  const pool = at("怎么分", "and however you share");
  const separate = at("可把 DNA", "But line the zippers");
  const sort = at("一条一条排开", "one by one");
  const half = at("是一半的拉链", "Either half of them");
  const all = at("还是每一条里", "or all of them");
  const beautiful = at("后来", "People have called");
  const clear = ease(t, shortcut, .57);
  if (clear < 1) family(c, t, m);
  faded(c, clear, () => c.drawImage(ground(), 0, 0, 960, 540));

  const beads = ease(t, weigh, .52);
  const count = clamp((t - weigh - .26) / Math.max(1.8, quarter - weigh));
  const blend = ease(t, pool, 1.36), separateOut = ease(t, separate, 1.56);
  const close = ease(t, beautiful, 2.12);
  const split = ease(t, sort, 1.31);
  const light = ease(t, compare, .55) - ease(t, weigh - .55, .55);
  const turn = ease(t, (compare + weigh) / 2, .63);
  const leave = 1 - ease(t, beautiful, .77);
  // The first and last comparisons differ in the order of the specimens.
  // First keep the family tree's order, then put the lightest at the top.
  stories.forEach(({ copies, mean }, side) => {
    const x = side ? 709 : 251;
    const name = side ? tr("剪碎掺匀", "Mixed pieces") : tr("拉开", "Opens");
    const appear = ease(t, shortcut + (side ? .46 : .06), .63);
    const focus = 1 - .57 * light * (side ? 1 - turn : turn);
    const label = lerp(x, side ? 802 : 158, separateOut);
    say(c, name, label, 47, { size: 28, weight: 650, alpha: appear * focus * leave });

    faded(c, appear * focus * (1 - beads), () => {
      copies.forEach(({ pieces }, i) => {
        const y = level(i, t);
        for (const row of [0, 1]) strand(c, x, y, 257, pieces, row);
      });
    });
    const cx = lerp(x, side ? 570 : 390, separateOut);
    faded(c, beads * (1 - ease(t, separate + .42, .65)), () => {
      countLetters(c, t, side, cx, count, blend, separateOut);
      say(c, tr("四分之一", "one quarter"), x, 435,
        { size: 46, weight: 650, color: dark, alpha: ease(t, quarter, .55) * (1 - ease(t, separate, .45)) });
    });
    const zoom = side ? 0 : close;
    const point = ease(t, side ? all : half, .5) - ease(t, side ? beautiful - .95 : all, .55);
    const other = ease(t, side ? half : all, .55) - ease(t, side ? all : beautiful - .95, .55);
    faded(c, ease(t, separate + .44, .72) * (side ? leave : 1), () => {
      // End close enough to see the two soft edges, and nothing else.
      camera(c, lerp(480, cx, zoom), lerp(270, depth(mean) - 15, zoom), 1 + .8 * zoom, () => {
        c.translate(cx, 0);
        c.scale(.85 + .15 * zoom, 1);
        c.translate(-cx, 0);
        tube(c, cx, t);
        for (const fraction of new Set(copies.map(copy => copy.fraction))) {
          gather(c, t, cx, fraction, split);
        }
      });
    });
    faded(c, ease(t, separate + .95, .62) * leave * (1 - .6 * other), () => {
      const dir = side ? -1 : 1;
      const ordered = [...copies].sort((a, b) => a.fraction - b.fraction);
      ordered.forEach(({ fraction, pieces }, i) => {
        const y = 121 + i * 99, start = label + 112 * dir, end = cx - dir * 60;
        const dy = depth(fraction);
        const d = `M${start} ${y}C${start + dir * 36} ${y} ${end - dir * 27} ${dy} ${end} ${dy}`;
        const k = ease(t, sort + i * .22, .77);
        drawn(c, d, 275, k, edge, 1.9);
        faded(c, fraction ? 1 : 1 - point * .62, () => {
          for (const row of [0, 1]) strand(c, label, y, 211, pieces, row);
        });
        if (fraction) faded(c, point * k, () => line(c, d, dark, 3));
      });
    });
  });
}

const level = (i: number, t: number) => 120 + i * 102 + 2 * Math.sin(t * .92 + i * 2);

// Each mixed strand sends its two heavy letters to a different pair of
// columns. Every column then has two dark drops, just like the intact case.
const letters = stories.map(({ copies }, side) => {
  const light = new Array<number>(8).fill(2), heavy = new Array<number>(8).fill(0);
  return Array.from({ length: 64 }, (_, i) => {
    const row = Math.floor(i / 8), col = i % 8, j = Math.floor(row / 2);
    const old = copies[j].pieces[4 * (row % 2) + Math.floor(col / 2)];
    const pair = 2 * (row % 4), rank = col - (row % 2 ? 0 : 2);
    const u = !side ? col : old ? pair + col % 2 : rank + (rank >= pair ? 2 : 0);
    const v = old ? heavy[u]++ : light[u]++;
    return { row, col, old, u, v };
  });
});

// Every tooth becomes a drop of its own stain. Pack the sixteen dark
// drops into the first two rows. Both counts now make the very same wash.
function countLetters(c: Pen, t: number, side: number, x: number, count: number, blend: number, pour: number) {
  const { mean } = stories[side];
  const sample = cached("pool", () => plate(332, 332, p => {
    const pool = oval(166, 166, 146);
    fill(p, pool, mix(pale, dark, mean));
    p.save();
    p.clip(pool);
    bloom(p, 70, 93, 156, 122, C.paper, .52, 42);
    bloom(p, 215, 212, 117, 108, edge, .39, 32);
    bloom(p, 110, 265, 84, 71, C.membrane, .35, 27);
    grain(p, pool, .89);
    p.restore();
    line(p, pool, edge, 2.1);
  }));
  c.save();
  c.translate(x, 39 * pour);
  c.scale(1 - .61 * pour, 1);
  faded(c, blend, () => c.drawImage(sample, -166, 69, 332, 332));
  // Pass in separate lanes, first across a row, then along a column.
  const across = side * during(count, 0, .5, .1);
  const along = during(count, side * .5, 1, .1);
  const horizontal = ease(count, .1, .3), vertical = ease(count, side * .5 + .1, .8 - side * .5);
  const spread = ease(count, 0, .15), pack = ease(count, 0, .55);
  const radius = lerp(14, 2.7, blend) - 6.5 * during(count, 0, 1, .1);
  for (const { row, col, old, u, v } of letters[side]) {
    const lane = old ? -9 : 9;
    const a = (lerp(col, u, horizontal) - 3.5) * lerp(32, 38, spread) + lane * along;
    const start = level(Math.floor(row / 2), t) + (row % 2 ? 19 : -19);
    const b = lerp(start, 235 + (row - 3.5) * 38, pack) + (v - row) * 38 * vertical + lane * across;
    const n = 8 * v + u;
    // Follow a shallow spiral into the pooled sample. No information
    // about the arrangement of the dark letters survives the mixing.
    const angle = 2.4 * n + blend + .14 * t, r = 16 * Math.sqrt(n + 1);
    const px = lerp(a, r * Math.cos(angle), blend), py = lerp(b, 235 + r * Math.sin(angle), blend);
    dot(c, px, py, radius, mix(old ? dark : pale, edge, .4 * blend));
    line(c, oval(px, py, radius), wash(edge, 1 - blend), 1.6);
  }
  c.restore();
}
