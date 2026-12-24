// Keep the anterior pole on the left, from the egg to the last new rib.
import { tr } from "../../i18n";
import { bloom, dot, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, clamp, drawn, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { dnaThread } from "../molecules";
import { centres, child, fly, gene, hues, mouse } from "./address-art";
import { skeleton } from "./address-bones";
import { embryo } from "./address-egg";

const position = (i: number) => 125 + i * 92 + (i < 5 ? 0 : 93);
function fruitFly(c: Pen, t: number, m: Moments, down: number) {
  const o = (zh: string, en: string) => m("order", zh, en);
  const eight = o("果蝇有八个", "eight switches"), dna = o("在 DNA 上", "along its DNA");
  const groups = o("排成前后两组", "in two groups");
  const compare = o("它们排队的次序", "they're lined up"), body = o("跟身体从头到尾", "nearly the same order");
  const front = o("这一端管头", "This end is for the head"), tail = o("那一端管尾巴", "and that end");
  const colours = clamp((t - body) / Math.max(.76, front - body - .48));
  const focus = ease(t, front, .56), rear = ease(t, tail, .56);
  c.save();
  c.translate(0, -465 * down);
  c.save();
  c.translate(200, 200);
  c.scale(.93, .93);
  fly(c, t, colours, false, ease(t, groups, 1.54));
  c.restore();
  faded(c, ease(t, dna), () => {
    dnaThread(c, "M-12 429Q52 394 125 407H863Q925 403 989 420", 9, { t });
    say(c, "DNA", 585, 445, { size: 21, weight: 620 });
  });
  for (let i = 0; i < 8; i++) {
    const x = position(i), u = 200 + .93 * centres[i];
    const v = [205, 208, 209, 222, 226, 217, 219, 211][i];
    const at = lerp(compare, body, i / 8);
    const lit = i === 0 ? focus * (1 - rear) : i === 7 ? rear : 0;
    const k = ease(t, at, .78);
    const ink = mix(hues[i], C.ink, .24);
    const d = `M${x} 390Q${x} 325 ${(x + u) / 2} 290T${u} ${v}`;
    faded(c, k, () => {
      drawn(c, d, 318, k, wash(C.paper, .85), 4.6 + lit * 3);
      drawn(c, d, 318, k, ink, 1.45 + lit * 2.6);
      faded(c, ease(k, .83, .17), () => {
        dot(c, u, v, 6 + lit * 3, C.paper);
        dot(c, u, v, 4.4 + lit * 3, ink);
      });
    });
    faded(c, ease(t, eight + i * .065, .5), () => gene(c, x, 407, 70 + lit * 9, hues[i]));
  }
  faded(c, ease(t, groups) * (1 - ease(t, compare + .45)), () => {
    for (const [a, b] of [[0, 4], [5, 7]])
      line(c, `M${position(a) - 34} 437v10H${position(b) + 34}v-10`, C.inkSoft, 2.4);
  });
  const style = { size: 26, weight: 640 };
  say(c, tr("头", "Head"), 125, 454, { ...style, alpha: focus });
  say(c, tr("尾", "Tail"), 861, 454, { ...style, alpha: rear });
  c.restore();
}

// HoxA–D, aligned by paralogue group. There is no HoxB10. The three
// switches that disappear are in the same column in the other rows.
const clusters = [
  [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 13],
  [1, 2, 3, 4, 5, 6, 7, 8, 9, 13],
  [4, 5, 6, 8, 9, 10, 11, 12, 13],
  [1, 3, 4, 8, 9, 10, 11, 12, 13],
];
function strings(c: Pen, t: number, four: number, centre: number, size: number, mark: number, enlarge: number, stop: number) {
  for (const [i, row] of clusters.entries()) {
    const x = centre - 6 * size, y = 371 + i * 29;
    faded(c, i ? ease(t, four + .17 * (i - 1), .57) : 1, () => {
      dnaThread(c, `M${x - 58} ${y + 3}Q${x - 28} ${y} ${x} ${y}h${12 * size}q33 0 58 -3`, 5, { t, alpha: (1 - mark * .68) * (1 - enlarge) });
      for (const col of row) {
        const u = x + (col - 1) * size;
        const paint = hues[[0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 6, 6, 7][col - 1]];
        const waist = col === 10;
        const k = waist ? enlarge : 0, rank = i === 0 ? 0 : i - 1;
        const off = waist ? ease(t, stop + .12 * rank, .45) : 0;
        // Open space between the rows before enlarging the switches.
        const x1 = lerp(u, 480 + 139 * (rank - 1), k);
        const grow = ease(k, .42, .58), y1 = lerp(y, 413, grow);
        faded(c, waist ? 1 : (1 - .8 * mark) * (1 - enlarge), () => {
          gene(c, x1, y1, lerp(size * (.73 + (waist ? .14 * mark : 0)), 116, grow), paint, 1 - off);
        });
      }
    });
  }
}

function mammals(c: Pen, t: number, m: Moments, down: number) {
  const mammal = m("order", "老鼠身上", "A mouse"), human = m("order", "你也有", "So do you");
  const same = m("order", "次序差不多还是一样", "And they're still");
  const copies = m("order", "只不过，排成了四串", "only now");
  const four = m("order", "四串", "four strings");
  const r = (zh: string, en: string) => m("ribs", zh, en);
  const group = r("有一组", "one group"), back = r("管的是腰", "is in charge");
  const normal = r("腰上，本来", "Normally"), year = r("二〇〇三年", "In two thousand");
  const stop = r("全都关掉了", "turned the whole group off"), look = r("看它的腰", "Now look");
  const first = r("一对，又一对", "There are ribs"), second = r("又一对", "one pair");
  const together = r("跟那只果蝇一样", "Just like in that fly");
  const both = ease(t, human, 1.37) * (1 - ease(t, m("ribs"), 1.21));
  const bones = ease(t, back, 1.22), mark = ease(t, group), enlarge = ease(t, year, 1.33);
  const close = ease(t, normal, 1.81), more = ease(t, look, Math.min(1.67, first - look + .37));
  const match = ease(t, r("也把自己当成了", "took itself"), .91);
  const pair = ease(t, together, 1.76);
  const centre = 480 + 191 * both, size = 49 - 19 * both;
  c.save();
  c.translate(0, 465 * (1 - down));
  faded(c, 1 - bones, () => {
    mouse(c, t, 443 - 181 * both, 167, 1.70 - .55 * both, ease(t, mammal, .96));
    faded(c, ease(both, .4, .6), () => {
      c.translate(671, 5); c.scale(.51, .51); c.translate(-768, 0);
      child(c, t, clamp((t - same) / Math.max(.8, copies - same)));
    });
  });
  faded(c, bones, () => {
    const zoom = .558 + .417 * close + .575 * more - .21 * pair;
    const lumbar = lerp(485 + 132 * close, 623, more) + 161 * pair;
    const x = lumbar - 651 * zoom;
    const y = 65 - 14 * close + 18 * more + 47 * pair;
    c.save();
    c.translate(x, y);
    c.scale(zoom, zoom);
    skeleton(c, t, first, second, Math.max(second + .75, together - 1.45), match);
    c.restore();
    // Lose the legs into the paper as we move in. The switches stay sharp
    // until all three have closed, at which point the chest fills the frame.
    faded(c, ease(close, 0, .16) * (1 - ease(more, 0, .29)), () => {
      c.drawImage(cached("foot", () => plate(960, 245, p => {
        p.drawImage(ground(), 0, -295, 960, 540);
        p.globalCompositeOperation = "destination-out";
        for (let i = 0; i < 14; i++) bloom(p, 75 * i, -3, 143, 37, C.ink, .98, i + 41);
      })), 0, 295, 960, 245);
    });
    const u = lumbar, v = y + zoom * 30;
    faded(c, 1 - more, () => {
      line(c, `M${u - 64 * zoom} ${v - 8}v-10h${132 * zoom}v10`, C.ink, 1.95);
      say(c, tr("腰", "Lower back"), u, v - 40, { size: 24, weight: 640 });
    });
  });
  faded(c, (1 - ease(more, 0, .23)) * ease(t, mammal, .7), () => {
    const caption = both > .5 ? tr("人", "Human") : tr("小鼠", "Mouse");
    say(c, caption, centre, 329, { size: 24, weight: 650, alpha: (1 - mark) * Math.abs(both * 2 - 1) });
    strings(c, t, four, centre, size, mark, enlarge, stop);
    faded(c, mark * (1 - enlarge), () => {
      const x = centre + size * 3;
      line(c, `M${x - 27} 350v-6h54v6M${x - 27} 471v3h54v-3`, C.inkSoft, 2);
    });
  });
  say(c, "2003", 837, 60, { size: 38, weight: 690, alpha: ease(t, year) * (1 - more) });
  // Bare paper separates the two specimens even as the camera eases back.
  faded(c, ease(pair, 0, .62), () => {
    c.drawImage(cached("margin", () => plate(566, 540, p => {
      p.drawImage(ground(), 0, 0, 960, 540);
      p.globalCompositeOperation = "destination-out";
      for (let i = 0; i < 10; i++) bloom(p, 546, i * 62, 76, 91, C.ink, .93, i + 14);
    })), 0, 0, 566, 540);
  });
  faded(c, ease(pair, .15, .83), () => {
    c.translate(80, 251);
    c.scale(.58, .58);
    fly(c, t, 1, true);
    const circle = ease(t, r("这一段，也把", "this stretch"), .69);
    ring(c, 288, 1, 58, 95, circle, C.paper);
    ring(c, 288, 1, 61, 98, circle, hues[3]);
  });
  c.restore();
}

export function paint(c: Pen, t: number, m: Moments) {
  c.drawImage(ground(), 0, 0, 960, 540);
  const adult = ease(t, m("order"), .82);
  const down = ease(t, m("order", "老鼠身上", "A mouse") - .8, 1.88);
  faded(c, 1 - adult, () => embryo(c, t, m));
  faded(c, adult * (1 - ease(down, .6, .4)), () => fruitFly(c, t, m, down));
  faded(c, ease(down, .16, .47), () => mammals(c, t, m, down));
}
