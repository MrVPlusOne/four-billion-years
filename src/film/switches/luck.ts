// Two daughters in one drop of water.
import { helix } from "../../sims/cell-illustration";
import { brushRandom, dot, fill, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { chromosome, light, radiance, rod, suspended } from "./luck-art";
import { copying } from "./luck-copy";
import { ball } from "./mountain-art";
import { dna, roadblock } from "../molecules";

const words = { weight: 650 };
const halo = mix(C.water, light, .55);

// Both daughters show the same short stretch. The wash runs along both
// lines of type together, then stays on the gene the narrator picks out.
function sequence(c: Pen, read: number, pick: number) {
  for (const sign of [-1, 1]) helix(c, sign < 0 ? -169 : 115, 0, 54, 10, C.water);
  const letters = "ACGTAGCT";
  for (let i = 0; i < letters.length; i++) {
    const x = 28 * (i - 3.5);
    const box = new Path2D();
    box.roundRect(x - 13, -20, 26, 40, 4);
    const pass = .35 * clamp(1.3 - Math.abs(i + 2 - read * 11));
    const on = i >= 2 && i <= 5 ? Math.max(pick, pass) : pass;
    fill(c, box, mix(C.water, C.membrane, on));
    say(c, letters[i], x, 1, { size: 25, weight: 700, color: on > .61 ? C.paper : C.ink, halo: false });
  }
}

// One protein and then a whole cluster, shown once, outside both twins.
function cluster(c: Pen, x: number, y: number, t: number, build: number) {
  radiance(c, x, y, 78 + 145 * build, 78 + 132 * build, light, .42 + .52 * build);
  for (let i = 0; i < 19; i++) {
    const a = i * 2.4 + .023 * t, r = Math.sqrt(i) * 26;
    const u = i ? ease(build, i / 28, .27) : 1;
    const px = x + r * Math.cos(a), py = y + r * Math.sin(a);
    radiance(c, px, py, 39, 39, light, .61 * u);
    dot(c, px, py, 14 * u, halo);
  }
}

function twins(c: Pen, t: number, m: Moments) {
  const together = Math.min(m("twins", "它们是同胞", "They're twins"), m("twins") - .4);
  const split = Math.min(m("twins", "前不久才分开", "that split"), m("twins") + 1.5);
  const dna = m("twins", "DNA 一样", "Same DNA");
  const food = m("twins", "吃的一样", "same food");
  const one = m("twins", "它们都有一个基因", "Both have a gene");
  const glow = m("twins", "蛋白质会发光", "a protein that glows");
  const more = m("twins", "攒得越多", "the more of it builds up");
  const ask = m("twins", "它们会一样亮吗", "Will they be");
  const result = m("noise"), bright = m("noise", "多半不一样", "one is brighter");
  const inside = m("noise", "细胞里", "Nobody in a cell");
  const zoom = ease(t, Math.max(inside, bright + 2.12), 1.54);
  const neck = ease(t, together, split - together + .23);
  const open = ease(t, split + .22, 1.4);
  const stack = ease(t, split + .72, 2.3);
  // They come back exactly as the stage makes room for the question.
  const asked = 2 * m("twins", "们会一样亮", "they be equally") - m("twins", "会一样亮", "be equally");
  const aside = ease(t, one, 1.16) * (1 - ease(t, asked, .7));
  const question = during(t, ask - 1, result + .8, .91);
  const back = ease(t, result, 1.38);
  const read = ease(t, dna, 1.75);
  const letters = during(t, dna, result + .68, .53);
  const lit = ease(t, bright, .7);

  faded(c, 1 - zoom, () => {
    // A few identical sugars in the liquid around them.
    const rand = brushRandom(741);
    faded(c, during(t, food, result + .56, .51), () => {
      for (let i = 0; i < 32; i++) {
        const x = 1020 * rand() - 30 + 20 * Math.cos(i + t), y = 540 * rand() + 15 * Math.sin(2 * i + t);
        c.save();
        c.globalAlpha *= (1 - clamp((x - 480) / 129) * aside) * (1 - clamp((x - 630) / 45) * question);
        const size = 6 + rand() * 6, sugar = new Path2D();
        for (let j = 0; j < 6; j++) {
          const angle = j * Math.PI / 3 + t * .46 + i;
          sugar.lineTo(x + size * Math.cos(angle), y + size * Math.sin(angle));
        }
        sugar.closePath();
        fill(c, sugar, wash(C.energy, .76));
        line(c, sugar, mix(C.energy, C.paper, .48), 1.4);
        c.restore();
      }
    });
    c.save();
    c.translate(480, 258);
    c.rotate(.24 * (1 - open));
    c.translate(-480, -258);
    for (const sign of [-1, 1]) {
      // Once the question is answered the upper sister takes the left lens.
      const span = lerp(200 + open * 28, 47 - 43 * question, stack);
      const x = 480 - 170 * aside - 6 * question + sign * lerp(span, 240, back);
      const y = 258 + sign * 114 * open * (1 - ease(t, result + .49, 1.19));
      const strength = lit * (sign === -1 ? 1 : .25);
      c.save();
      c.translate(x, y + open * Math.sin(sign + t * .72) * 3.8);
      c.rotate(.045 * Math.sin(t * .44 + sign) * open * (1 - letters));
      c.scale(1 + zoom * .12 - .065 * question, 1 + zoom * 1.52 - .065 * question);
      c.save();
      c.scale(-sign, 1);
      rod(c, strength, neck);
      c.restore();
      faded(c, (1 - .84 * letters) * (1 - .71 * lit), () => chromosome(c, t));
      faded(c, letters, () => sequence(c, read, ease(t, one)));
      c.restore();
    }
    c.restore();
    faded(c, during(t, glow, ask + .23, .48), () => cluster(c, 755, 251, t, ease(t, more, .75)));
  });
  faded(c, zoom, () => copying(c, t, m, zoom));
}

// A slightly irregular hexagonal packing. Reserve the central place for
// protein 2,001 so that every old dot stays exactly where it was.
function proteins() {
  const rand = brushRandom(241);
  const all = [];
  for (let j = -17; j <= 17; j++) {
    for (let i = -40; i <= 40; i++) {
      const x = 5.4 * (i + (j % 2) * .5 + .16 * (rand() - .5));
      const y = 4.68 * (j + .16 * (rand() - .5));
      const d = Math.hypot(Math.max(0, Math.abs(x) - 110), y);
      if (i || j) all.push({ x, y, d });
    }
  }
  return all.sort((a, b) => a.d - b.d).slice(0, 2000);
}
const many = proteins();

function numbers(c: Pen, t: number, m: Moments) {
  const large = m("noise", "两千个", "two thousand");
  const extra = m("noise", "多一个，看不出来", "one more makes");
  const unseen = m("noise", "看不出来", "makes no difference");
  const few = m("noise", "可要是一共才两个", "But if there are only two");
  const third = m("noise", "多一个，就多了", "a third makes");
  const half = m("noise", "就多了一半", "a big one");
  const pair = ease(t, few, 1.08);
  for (const small of [false, true]) {
    const plus = ease(t, small ? third : extra, .44);
    const show = ease(t, small ? half : unseen, .4);
    const y = small ? 373 : lerp(257, 141, pair);
    faded(c, small ? ease(t, few + .48, .6) : 1 - .18 * pair, () => {
      c.save();
      c.translate(304, y);
      c.scale(1.17, 1.1);
      rod(c);
      if (small) {
        radiance(c, 0, 0, 192, 93, light, .45 + plus * .22);
        for (const x of [-80, 0, 80]) faded(c, x > 0 ? plus : 1, () => {
          radiance(c, x, 0, 60, 60, light, .78);
          dot(c, x, 0, 24, halo);
        });
      } else faded(c, ease(t, large, .45), () => {
        radiance(c, 0, 0, 243, 119, light, .76);
        for (const p of many) dot(c, p.x, p.y, 1.95, halo);
        dot(c, 0, 0, 1.95 * plus, halo);
      });
      c.restore();
      const style = { ...words, size: 52 };
      say(c, small ? "2" : "2,000", small ? 734 : 775, y - 25, { ...style, align: "right", alpha: small ? 1 : ease(t, large, .42) });
      say(c, "+ 1", small ? 755 : 796, y - 25, { ...style, align: "left", alpha: plus });
      say(c, small ? "+50%" : "+0.05%", 760, y + 40, { ...style, size: 43, color: mix(C.ok, C.ink, .35), alpha: show });
    });
  }
}

// A guard on the DNA, a cell back on its summit, and then two cells that are the same.
function arranged(c: Pen, t: number, m: Moments) {
  const start = m("dice"), top = m("dice", "也能重新拨", "and they can be"), all = m("dice", "那两个", "Then what about");
  c.drawImage(ground(), 0, 0, W, H);
  // In their place come two balls, alike in everything.
  const two = ease(t, all - .1, .8), gone = 1 - two;
  // The guard sways, the cell rocks on its summit.
  const loose = ease(t, all, 1.5);
  faded(c, gone, () => {
    faded(c, ease(t, start, .6), () => {
      dna(c, [[70, 330], [430, 330]], { seq: "TACGGACTACCGATACTACG", twist: 1, t: .17 * t });
      c.translate(250, 330);
      c.rotate(.07 * loose * Math.sin(3.1 * t));
      roadblock(c, 0, 8 - 50 * (1 - ease(t, start + .3, .6)), 220, { t });
    });
    faded(c, ease(t, top - .2, .6), () => {
      const slope = new Path2D("M520 452C610 440 640 214 712 214S812 440 904 452");
      fill(c, slope, wash(C.ok, .2));
      line(c, slope, C.inkSoft, 2.6);
      ball(c, 712 + 9 * loose * Math.sin(2.4 * t), 178 + loose, 36, (.1 + .3 * loose) * Math.sin(2.4 * t), t);
    });
  });
  faded(c, two * (1 - ease(t, m("twins") - .8, .7)), () => {
    for (const s of [-1, 1]) ball(c, 480 + s * 170, 270 + 5 * Math.sin(1.6 * t + s), 84, .12 * s * Math.sin(t), t);
    say(c, "=", 480, 268, { size: 84, weight: 500, halo: false, color: C.inkSoft });
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const begin = m("twins");
  if (t < begin) arranged(c, t, m);
  faded(c, ease(t, begin - .9, .9), () => drops(c, t, m));
}

function drops(c: Pen, t: number, m: Moments) {
  c.drawImage(ground("water"), 0, 0, W, H);
  suspended(c, t);
  const count = ease(t, m("noise", "两千个", "two thousand") - .36, .76);
  faded(c, 1 - count, () => twins(c, t, m));
  faded(c, count, () => numbers(c, t, m));
}
