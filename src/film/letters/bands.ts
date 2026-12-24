// Follow the dark material from the food to the letters, from letters to
// bands, and finally down the two branches of each opened zipper.
import { tr } from "../../i18n";
import { observed, predictions } from "../../sims/dnacopies-model";
import { line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, drawn, during, ease, faded, ground, lerp, ring, say, wash } from "../kit";
import { depth, feeding, gather, heights, reference, strand, tube } from "./bands-lab";
import { proofread } from "./bands-proofread";

const mid = depth(observed[1][0]);
const first = 266, second = 733;

export function paint(c: Pen, t: number, m: Moments) {
  const spin = m("heavy", "放进机器", "Spin the DNA");
  c.drawImage(ground(), 0, 0, 960, 540);
  if (t >= m("proofread")) return proofread(c, t, m);
  faded(c, 1 - ease(t, spin, .44), () => feeding(c, t, m));
  if (t < m("middle")) {
    faded(c, ease(t, spin, .5), () => reference(c, t, m));
    return;
  }
  results(c, t, m);
}

function cross(c: Pen, x: number, y: number, r: number, k: number) {
  for (const s of [-1, 1]) {
    const d = `M${x - r} ${y - s * r}Q${x + s * 17} ${y - 7} ${x + r} ${y + s * r}`;
    const stroke = ease(k, s === -1 ? 0 : .39, .61);
    drawn(c, d, 3 * r, stroke, wash(C.paper, .9), 11);
    drawn(c, d, 3 * r, stroke, C.selfish, 6);
  }
}

function duplex(c: Pen, x: number, y: number, w: number, pieces: boolean[]) {
  strand(c, x, y, w, pieces, 0);
  strand(c, x, y, w, pieces, 1);
}

function results(c: Pen, t: number, m: Moments) {
  const one = m("middle", "在正中间", "right in the middle");
  const shut = m("middle", "旧拉链", "If the old zipper");
  const repeat = m("middle", "那就再抄一遍", "So let them copy");
  const two = m("middle", "出现了两条", "two bands");
  const still = m("middle", "一条还在中间", "One is still");
  const light = m("middle", "另一条", "The other");
  const why = m("middle", "为什么", "Why?");
  const lesson = m("middle", "所以，拉链", "So the zipper");
  const move = ease(t, one + .7, 1.56);
  const again = ease(t, repeat, .92), explain = ease(t, why, .59);
  const settled = ease(t, repeat + .92, two - repeat - .92);
  // One fixed scale. First keep the empty tube exactly where the question left it.
  faded(c, 1 - explain, () => {
    const x = lerp(489, first, move);
    tube(c, x, t);
    for (const f of [0, 1]) heights(c, x, f);
    gather(c, t, x, observed[1][0], ease(t, m("middle") + .23, one - m("middle") + .58));
    say(c, tr("第一轮", "Round 1"), x, 41, { size: 23, weight: 650, alpha: again });
  });
  faded(c, during(t, shut, repeat + .3, .52), () => predictionsAfterOne(c, t, m));
  const tree = ease(t, lesson, .46);
  faded(c, again * (1 - tree), () => {
    const x = lerp(655, second, ease(t, why, 1.5));
    tube(c, x, t);
    say(c, tr("第二轮", "Round 2"), x, 41, { size: 23, weight: 650 });
    for (const f of observed[2]) {
      const y = depth(f);
      gather(c, t, x, f, settled);
      // Both bands are there. Compare their heights one at a time.
      faded(c, ease(t, f ? still : light, .52) * (1 - explain), () => {
        c.setLineDash([4, 7]);
        line(c, `M${first + 76} ${y}H${x - 76}`, C.machine, 1.5);
      });
      faded(c, explain, () => {
        line(c, `M${x + 67} ${y}h29`, C.inkSoft, 1.6);
        say(c, f ? tr("中间", "mid") : tr("轻", "light"), x + 104, y, { size: 23, weight: 650, align: "left" });
      });
    }
  });
  faded(c, ease(t, why + .35, .52) * (1 - tree), () => predictionsAfterTwo(c, t, m));
  faded(c, tree, () => family(c, t, m, lesson));
}

// The left end opens first. As the right end follows, the two rows
// level out, ready to receive their partners.
function unzip(c: Pen, x: number, w: number, gap: number, k: number, pieces: boolean[], row: number) {
  const offset = row ? gap : -gap, y = mid + offset * k;
  c.save();
  c.translate(x, y);
  c.rotate(-offset / w * .54 * Math.sin(k * Math.PI));
  strand(c, 0, 0, w, pieces, row);
  c.restore();
  return y;
}

function predictionsAfterOne(c: Pen, t: number, m: Moments) {
  const heavy = m("middle", "该有一条全重的", "there'd be a heavy");
  const out = m("middle", "这个说法", "So that idea");
  const open = m("middle", "拉链要是拉开", "If it comes open");
  const pair = m("middle", "一边重", "one heavy side");
  const light = m("middle", "一边轻", "one light side");
  const match = m("middle", "正好在中间", "and that's the middle");
  const chopped = m("middle", "可剪碎了", "But chop it");
  const both = m("middle", "也在中间", "and you'd get");
  const x = 652;
  // If the old zipper stayed whole, one band would have been down here.
  faded(c, 1 - ease(t, open, .52), () => {
    say(c, tr("一直扣着", "Stays shut"), x, 56, { size: 26, weight: 650 });
    const k = ease(t, heavy, .66);
    for (const copy of predictions[0][1].copies) {
      const y = depth(copy.fraction);
      faded(c, copy.fraction ? 1 : k, () => duplex(c, x, y, 334, copy.pieces));
      drawn(c, `M475 ${y}H342`, 136, k, C.machine, 1.9);
    }
    faded(c, 1 - ease(t, out, .54), () => ring(c, first, depth(1), 57, 29, k));
    cross(c, x, mid, 148, ease(t, out + .29, .7));
  });
  const beside = ease(t, chopped, 1.04);
  faded(c, ease(t, open + .12, .48), () => {
    const cx = lerp(x, 505, beside), w = lerp(334, 240, beside);
    say(c, tr("拉开", "Opens"), cx, 78, { size: 26, weight: 650 });
    const apart = ease(t, open + .35, pair - open - .25);
    for (const [i, copy] of predictions[1][1].copies.entries()) {
      const y = unzip(c, cx, w, 89, apart, copy.pieces, i);
      strand(c, cx, y, w, copy.pieces, 1 - i, ease(t, light, .8));
    }
    const k = ease(t, match, .53);
    const dy = 89 - .17 * w - 5;
    drawn(c, `M${cx} ${mid - dy}V${mid}H340M${cx} ${mid + dy}V${mid}`, 410, k, C.machine, 2);
  });
  faded(c, ease(t, chopped + .48, .54), () => {
    const cx = 786;
    say(c, tr("剪碎掺匀", "Mixed pieces"), cx, 78, { size: 26, weight: 650 });
    for (const [i, copy] of predictions[2][1].copies.entries()) {
      duplex(c, cx, mid + (i ? 89 : -89), 240, copy.pieces);
    }
    drawn(c, `M786 224V267H505M786 310V267`, 340, ease(t, both, .52), C.machine, 2);
  });
}

function predictionsAfterTwo(c: Pen, t: number, m: Moments) {
  const open = m("middle", "拉开以后", "Open them up");
  const heavy = m("middle", "重的那边", "The heavy side");
  const partner = m("middle", "配上新的，还是", "gets a new partner, and it");
  const half = m("middle", "还是一半重", "it's still half heavy");
  const light = m("middle", "轻的那边", "The light side");
  const fresh = m("middle", "配上新的，就", "gets a new partner, and now");
  const all = m("middle", "就全轻了", "now it's all light");
  const dispersed = m("middle", "要是掺碎片", "If old pieces");
  const old = m("middle", "总还带着点旧的", "a little old");
  const reject = m("middle", "不会有全轻的", "old in it");
  // Open one of the two hybrids. Its lower side goes on to another
  // half-heavy copy. Its upper side and a fresh partner carry no dark stain.
  faded(c, 1 - ease(t, dispersed), () => {
    const apart = ease(t, open, .9);
    for (const i of [0, 1]) {
      const copy = predictions[1][2].copies[i + 2], target = depth(copy.fraction);
      const y = unzip(c, 354, 384, 105, apart, copy.pieces, i);
      const name = i ? tr("重", "heavy") : tr("轻", "light");
      const start = i ? heavy : light;
      say(c, name, 94, y + (i ? 24 : -24), { size: 24, weight: 650, alpha: ease(t, start, .4) });
      strand(c, 354, y, 384, copy.pieces, 1 - i, ease(t, i ? partner : fresh, .75));
      const k = ease(t, i ? half : all, .71);
      drawn(c, `M559 ${y}C620 ${y} 606 ${target} 663 ${target}`, 285, k, C.inkSoft, 2.2);
    }
  });
  faded(c, ease(t, dispersed, .63), () => {
    say(c, tr("剪碎掺匀", "Mixed pieces"), 348, 75, { size: 27, weight: 650 });
    for (const [i, copy] of predictions[2][2].copies.entries()) {
      const x = 205 + i % 2 * 278, y = 181 + Math.floor(i / 2) * 167;
      duplex(c, x, y, 236, copy.pieces);
      const j = copy.pieces.indexOf(true);
      const px = x + (j % 4 - 1.5) * 59, py = y + (j < 4 ? -21 : 21);
      faded(c, 1 - ease(t, reject, .43), () => ring(c, px, py, 35, 28, ease(t, old + .08 * i, .5), C.ink));
    }
    cross(c, 347, 263, 147, ease(t, reject, .72));
  });
}

function family(c: Pen, t: number, m: Moments, start: number) {
  const end = m.end("middle");
  const step = Math.min(.78, (end + .95 - start - 1.84) / 2);
  const xs = [173, 478, 787];
  const label = [tr("起点", "Start"), tr("第一轮", "Round 1"), tr("第二轮", "Round 2")];
  for (let round = 0; round < 3; round++) {
    const k = round ? ease(t, start + .28 + step * (round - 1), step) : 1;
    if (!k) continue;
    const x = xs[round], copies = predictions[1][round].copies;
    say(c, label[round], x, 54, { size: 23, weight: 650, alpha: k });
    for (const [i, copy] of copies.entries()) {
      const y = 276 + (i - (copies.length - 1) / 2) * 392 / copies.length;
      if (!round) {
        duplex(c, x, y, 236, copy.pieces);
        continue;
      }
      const row = i % 2;
      const from = xs[round - 1], parent = y + (row ? -1 : 1) * 196 / copies.length;
      drawn(c, `M${from + 120} ${parent}Q${from + 141} ${parent} ${x - 120} ${y}`, 145, k, C.machine, 2);
      const side = ease(k, .08, .56);
      faded(c, side, () => strand(c, x, y + (parent - y) * .22 * (1 - side), 236, copy.pieces, row));
      strand(c, x, y, 236, copy.pieces, 1 - row, ease(k, .4, .6));
    }
  }
}
