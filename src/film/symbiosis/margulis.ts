// A sheet on the desk. The last pair of clues meet on the page, then the
// illustration on the returned manuscript becomes a row in the alignment.
import { tr } from "../../i18n";
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { bacterium, mitochondrion } from "../cells";
import { fission, lobes, oval, specimen } from "../cells-art";
import type { Moments } from "../film";
import { C, W, H, cached, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { chain, dna, dnaThread, letter, ribosome } from "../molecules";
import { bean } from "./margulis-bean";
import { family, sampleX } from "./margulis-tree";

const rust = mix(C.proton, C.ink, .32), green = mix(C.ok, C.ink, .32);
const red = mix(C.selfish, C.ink, .16);
const oak = mix(C.energy, C.ink, .64);

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("margulis", zh, en);
  const others = at("和各种细菌", "with those of all kinds");
  return {
    first: at("正是细菌", "Bacteria do"),
    machine: at("机器", "And a mitochondrion has a machine"), pair: at("它还跟细菌一样", "And it splits"),
    split: at("一个分成两个", "splits in two"),
    year: at("一九六七年", "In nineteen sixty-seven"), name: at("马古利斯", "Lynn Margulis"),
    collect: at("把这些线索", "put the clues"), voice: at("她说", "A mitochondrion"),
    once: at("就是一只细菌", "was once a bacterium"), account: at("听她自己说", "By her own account"),
    paper: at("这篇文章", "the paper"), returned: at("前后被退了", "was turned down"),
    count: at("十几次", "about fifteen times"),
    later: at("后来", "Later,"), letters: at("人们把它的字母", "people compared its letters"),
    others, compare: at("一个一个地比", "one by one"),
    found: Math.max(at("它果然排在", "And there it was"), others + 2.95),
    kin: m("beans"), inside: m("beans", "有些今天", "some are still"),
    pull: m("beans", "拔一棵豆子", "Pull up a bean plant"),
    back: m("beans", "这一家子", "They seem to have"),
  };
}
export type Plan = ReturnType<typeof plan>;

function desk(c: Pen, t: number, p: Plan) {
  const pull = ease(t, p.year, 1.55), page = ease(t, p.account, 1.27);
  const leave = ease(t, p.later + 1.06, .53);
  c.drawImage(ground(), 0, 0, W, H);
  faded(c, 1 - leave, () => {
    c.drawImage(cached("table", () => plate(W, H, q => {
      q.drawImage(ground("earth"), 0, 0, W, H);
      const rand = brushRandom(201);
      bloom(q, 65, 158, 475, 360, oak, .28, 23);
      bloom(q, 813, 342, 393, 418, oak, .33, 128);
      bloom(q, 753, 260, 290, 189, C.paper, .63, 27);
      for (let i = 0; i < 83; i++) {
        const x = rand() * 1120;
        line(q, `M${x} -8q${-45 - rand() * 25} 138 -61 290t-62 302`, wash(oak, .11 * rand()), 1 + 3 * rand());
      }
      grain(q, new Path2D("M0 0H960V540H0Z"), .19);
    })), 0, 0, W, H);
    c.save();
    c.translate(480 - 142 * page, 276 - 13 * page);
    c.rotate(-.04 + .07 * pull - .06 * page);
    const w = 925 - 82 * pull - 476 * page, h = 709 - 228 * pull - 42 * page;
    const paper = new Path2D(`M${-w / 2} ${-h / 2}h${w}v${h}h${-w}Z`);
    // Fan out the copies behind the original. Only the top one takes the stamp.
    for (let i = 14; i >= 0; i--) {
      const u = i ? ease(t, p.returned + i * .064, .44) : 1;
      if (!u) continue;
      c.save();
      c.rotate(.021 * i * (i % 2 ? 1 : -.8) * u);
      c.translate(i * 4 * u, -i * .84 * u);
      c.drawImage(ground(), -w / 2, -h / 2, w, h);
      if (i) fill(c, paper, wash(oak, .045 + .007 * i));
      line(c, paper, wash(oak, .69), 1.3);
      c.restore();
    }
    c.restore();
  });
}

function ring(c: Pen, x: number, y: number, r: number, t: number, named: number) {
  // Keep the zipper below the size at which the bases are lettered.
  dna(c, u => {
    const a = u * Math.PI * 2 + .065 * t;
    const v = r * (1 + .03 * Math.sin(3 * a + .78 * t) + .022 * Math.sin(5 * a - .7 * t));
    return [x + v * Math.cos(a), y + v * Math.sin(a)];
  }, { seq: "GCTACCTAGACT".repeat(12) });
  say(c, tr("线粒体的", "Mitochondrial"), x, y - .17 * r, { size: 20, weight: 600, alpha: named, color: rust });
  say(c, "DNA", x, y + .16 * r * named, { size: .34 * r, weight: 620 });
}

// Uncoil the bacterial chromosome for this comparison. Each daughter keeps a loop.
function rod(c: Pen, x: number, y: number, size: number, t: number, angle: number, pinch: number, width = size * .4) {
  bacterium(c, x, y, size, { t, angle, pinch, width, cut: 0 });
  specimen(c, x, y, size, { t, angle }, () => {
    const { k, copy, gap } = fission(pinch);
    const half = 50 + 27 * k, spread = copy * (half + gap) / 2;
    const rx = lerp(30, .31 * (half - gap), copy);
    const ry = width / size * 26 * (1 - .12 * k);
    const draw = (cx: number) => dnaThread(c, oval(cx, 0, rx, ry, .04 * Math.sin(t)), 1.8, { t });
    draw(-spread);
    faded(c, copy, () => draw(spread));
  });
}

function clues(c: Pen, t: number, p: Plan) {
  const answer = ease(t, p.first, .91), machine = ease(t, p.machine, .92);
  const pair = ease(t, p.pair, .77);
  const split = ease(t, p.split, 1.36);
  const year = ease(t, p.year, 1.55);
  const collect = ease(t, p.collect, Math.max(1.69, p.voice - p.collect));
  const match = ease(t, p.once, 1.04), print = ease(t, p.account, 1.27);
  const cy = 255 + 44 * year;
  faded(c, 1 - ease(collect, 0, .28), () => {
    const x = 480 - 240 * answer - 57 * machine + 13 * year;
    ring(c, x, cy, 170 - 42 * answer - 42 * machine, t, ease(answer, .42, .58) * (1 - pair));
    faded(c, ease(machine, .38, .62), () => {
      const size = 216 - 34 * pair - 12 * year;
      const u = 461 - 34 * (1 - machine), v = cy + .31 * size;
      ribosome(c, u, v, size, { seq: "AUGGCUUAUGGA", codon: 1, t });
      chain(c, a => [u - size * (.15 + .23 * a + .034 * Math.sin(10 * a + t)),
        v - size * (.72 + .24 * Math.sin(a * 2.8))], size * .049, { seq: "SGTAL" });
      say(c, tr("核糖体", "Ribosome"), u, cy + .73 * size, { size: 23, weight: 610 });
    });
  });
  faded(c, 1 - ease(collect, .36, .32), () => {
    say(c, tr("1967 年", "1967"), 288, 96, { size: 49, weight: 680, alpha: year });
    say(c, tr("琳恩·马古利斯", "Lynn Margulis"), 560, 96, {
      size: 35, weight: 610, alpha: ease(t, p.name, .42),
    });
  });

  // Keep one daughter of each pair. The two outlines come into register
  // before the folded membrane gives way to the bacterial interior.
  const x = lerp(662 + 89 * machine - 10 * year, 480, collect) - 142 * print;
  const y = lerp(cy, 262, collect) - 45 * print;
  const size = 380 - 113 * machine - 78 * pair + 150 * collect + 105 * match - 234 * print;
  const dy = lerp(72 * pair + 13 * year, 93, collect) * (1 - match);
  const arrive = ease(answer, .42, .58);
  const single = ease(t, p.collect, .5);
  const labels = (1 - ease(t, p.once, .61)) * (1 - ease(t, p.collect, .4) + ease(collect, .7, .3));
  const a = .052 * Math.sin(.9 * t) * (1 - match) * (1 - split + collect);
  faded(c, 1 - single, () => {
    faded(c, arrive, () => rod(c, x + 55 * (1 - arrive), y + dy, size, t, a, split));
    mitochondrion(c, x, y - dy, size, { t, angle: -a, divide: split, alpha: ease(pair, .49, .51) });
  });
  faded(c, single, () => {
    const u = x - 189 * .41 * (1 - collect);
    const w = size * lerp(.72, 1, collect);
    rod(c, u, y + dy, w, t, a, 0, w * (.488 - .028 * collect));
    mitochondrion(c, u, y - dy, w, { t, angle: -a, alpha: 1 - ease(match, .54, .46) });
    faded(c, ease(match, .54, .46), () => {
      c.translate(x, y);
      c.scale(size / 100, size / 100);
      line(c, lobes(50.9, 23.9, 0, 0, .045 * 23 * Math.sin(t)), C.proton, 1.3);
    });
  });
  say(c, tr("细菌", "Bacterium"), x, y + dy + size * .228 + 27,
    { color: green, size: 23, weight: 640, alpha: arrive * labels });
  say(c, tr("线粒体", "Mitochondrion"), x, y - dy - size * .23 - 24,
    { color: rust, size: 23, weight: 640, alpha: ease(pair, .45, .55) * labels });
}

function manuscript(c: Pen, t: number, p: Plan) {
  const stamp = ease(t, p.returned, .44), number = ease(t, p.count, .34);
  faded(c, ease(t, p.paper, .55), () => {
    c.drawImage(cached("type", () => plate(340, 412, q => {
      const rand = brushRandom(192);
      for (let j = 0; j < 27; j++) {
        if (j >= 5 && j < 15) continue;
        const ink = wash(C.ink, j ? .43 : .86);
        const span = j === 0 ? 230 : j === 1 ? 110 : j === 4 || j === 26 ? 189 : 288;
        for (let x = j < 2 ? 170 - span / 2 : 26; x < (j < 2 ? 170 : 26 + span / 2) + span / 2 - 10;) {
          const w = rand() * 17 + 7;
          line(q, `M${x} ${19 + j * 14.3}h${w}`, ink, j ? 2 + rand() : 6);
          x += w + (j ? 4 : 9);
        }
      }
    })), 168, 61, 340, 412);
  });
  faded(c, stamp, () => {
    c.translate(338, 344);
    const size = 1.55 - .55 * stamp;
    c.scale(size, size);
    const seal = new Path2D();
    seal.roundRect(-117, -39, 234, 78, 4);
    fill(c, seal, mix(C.paper, C.selfish, .044));
    line(c, seal, red, 4);
    line(c, "M-111-33H111V33H-111Z", red, 1.4);
    say(c, tr("退 稿", "REJECTED"), 0, -1, { size: 39, weight: 820, color: red, halo: false });
  });
  faded(c, number, () => {
    say(c, tr("十几次", "≈ 15 times"), 757, 258, { size: 49, weight: 735, color: red });
  });
}

// In this short example the lower bacterium shares two substitutions with
// the mitochondrion. Mark the odd base in each column, then light the pair.
function compare(c: Pen, t: number, p: Plan) {
  const others = ease(t, p.others, .4), out = ease(t, p.found, .5);
  const start = ease(t, p.later + 1.06, .68);
  const x = lerp(338, sampleX, start);
  const rows = ["ATGCAC", "ACGGAC", "ACGGTC"];
  const letters = ease(t, Math.max(p.later + 1.6, p.letters), .45);
  if (t < p.found) {
    mitochondrion(c, x, 217 + start * 40, 210 + 26 * start, { t, alpha: ease(start, 0, .42) });
    bacterium(c, x, 121, 198, { alpha: others, t, bend: -.68, width: 57 });
    bacterium(c, x, 393, 198, { alpha: others, t, bend: .25, width: 78 });
  }
  faded(c, 1 - out, () => {
    for (const [i, seq] of rows.entries()) {
      const y = 257 + (i - 1) * 136;
      const show = i === 1 ? letters : others;
      for (let j = 0; j < seq.length; j++) {
        const u = 395 + 94 * j, shared = j === 1 || j === 3;
        const k = ease(t, p.compare + (j - 1) * .14, .4);
        letter(c, u, y, 82, { base: seq[j], alpha: show, highlight: shared && i > 0 ? k : 0 });
        if (i !== 1 && seq[j] !== rows[1][j]) {
          faded(c, show, () => line(c, `M${u - 28} ${y + 68}h56`, red, 5));
        }
      }
    }
    say(c, tr("示意序列", "Illustrative sequences"), 630, 45,
      { size: 30, weight: 620, alpha: letters });
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  if (t < p.found + .86) {
    desk(c, t, p);
    faded(c, 1 - ease(t, p.later + 1.06, .52), () => {
      clues(c, t, p);
      manuscript(c, t, p);
    });
    if (t >= p.later) compare(c, t, p);
  } else c.drawImage(ground(), 0, 0, W, H);

  const field = ease(t, p.pull, .59) * (1 - ease(t, p.back + .31, .76));
  if (t >= p.found) faded(c, 1 - field, () => family(c, t, p));
  faded(c, field, () => bean(c, t, m));
}
