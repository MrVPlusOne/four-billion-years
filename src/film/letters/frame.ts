// From three insertions in a phage gene to three insertions in a sentence.
// The letters move. The reader's windows never move with them.
import { lang, tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { carrierPlate } from "../../sims/ribosome-art";
import type { Moments } from "../film";
import { C, W, H, cached, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { story } from "./frame-story";
import { dictionary } from "./frame-dictionary";

const blue = mix(C.membrane, C.ink, .32), rust = mix(C.selfish, C.ink, .14);

// T4: a prolate, faceted head, collar, contractile sheath, base plate and
// six jointed tail fibres. A cutaway shows the strand packed in the head.
const virus = () => cached("phage", () => plate(330, 450, c => {
  c.translate(165, 108);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    for (const [i, x] of [78, 139, 107].entries()) {
      const y = 166 + i * 22, tip = 256 + i * 35;
      const path = `M14 217L${x} ${y}l-22 ${tip - y}`;
      line(c, path, blue, 7);
      line(c, path, mix(C.machine, C.water, .48), 3.2);
      dot(c, x, y, 6, blue);
      dot(c, x, y, 3.4, C.machine);
      line(c, `M${x - 22} ${tip}l-4 9`, blue, 4);
    }
    c.restore();
  }
  const core = "M0 83V236";
  line(c, core, C.ink, 22);
  line(c, core, C.water, 18);
  for (let i = 0; i < 16; i++) {
    const y = 94 + i * 7.7, d = `M-18 ${y}q15 5 36 -6v8q-16 9 -36 5Z`;
    fill(c, d, mix(C.machine, C.water, .46));
    line(c, d, blue, 1.9);
    line(c, `M7 ${y + 4}l10 -4`, C.machine, 4);
  }
  for (const y of [88, 97, 216, 224]) {
    const d = `M-29 ${y}l11 -6h36l11 6v7l-12 3h-34l-12 -3Z`;
    fill(c, d, C.machine); line(c, d, C.ink, 2);
    line(c, `M-17 ${y - 1}h26`, C.water, 2);
  }
  for (let j = -2; j <= 2; j++) line(c, `M${j * 12} 229l${j * 5} 16`, blue, 3.6);
  const shell = new Path2D("M-8 -102L67 -61L78 37L14 93L-60 64L-81 -34Z");
  fill(c, shell, mix(C.membrane, C.water, .28));
  c.save(); c.clip(shell);
  bloom(c, 9, 60, 84, 90, blue, .7, 7);
  bloom(c, -33, -66, 52, 65, C.card, .86, 2);
  fill(c, "M-8 -102L6 -42L67 -61L78 37L20 16L14 93L-60 64L20 16Z", wash(blue, .32));
  const rng = brushRandom(83);
  for (let i = 0; i < 310; i++) {
    const x = rng() * 170 - 85, y = rng() * 210 - 105;
    dot(c, x, y, 1 + 1.8 * rng(), wash(blue, .22));
  }
  grain(c, shell, .94);
  c.restore();
  line(c, shell, C.ink, 3);
  line(c, "M-81 -34L6 -42L-8 -102M67 -61L6 -42L20 16L78 37M20 16L14 93M-60 64L20 16", C.inkSoft, 2);
  const opening = "M-60 -27L-9 -37L26 -12L34 37L-3 56L-48 37Z";
  fill(c, opening, mix(C.ink, blue, .36));
  line(c, opening, C.paper, 2);
  c.save(); c.clip(new Path2D(opening));
  for (let j = 0; j < 8; j++) {
    const y = -19 + 7.5 * j;
    const loop = `M-48 ${y}C-8 ${y + 21} 19 ${y - 34} 23 ${y - 1}C31 ${y + 30} -47 ${y - 4} -47 ${y + 8}`;
    line(c, loop, C.ink, 4.8);
    line(c, loop, mix(C.paper, C.energy, .31), 2.4);
  }
  c.restore();
}));

function lamp(c: Pen, t: number, on: number, x: number) {
  c.save();
  c.translate(x, 146);
  faded(c, on, () => {
    c.drawImage(cached("light", () => plate(320, 300, p => {
      bloom(p, 160, 150, 119, 100, C.energy, .22, 8);
      bloom(p, 160, 149, 84, 70, C.energy, .46, 9);
    })), -160, -150, 320, 300);
    for (let i = 0; i < 11; i++) {
      if (i === 3) continue;
      const a = i * Math.PI * 2 / 11, r = 100 + 7 * Math.sin(i * 7 + 3 * t);
      line(c, `M${75 * Math.cos(a)} ${75 * Math.sin(a)}L${r * Math.cos(a)} ${r * Math.sin(a)}`, C.energy, 3.5);
    }
  });
  const glass = "M-24 78C-22 44 -62 48 -62 -7C-62 -87 62 -87 62 -7C62 44 22 44 24 78Z";
  fill(c, glass, mix(mix(C.dead, C.paper, .55), mix(C.energy, C.paper, .52), on));
  line(c, glass, C.ink, 2.4);
  line(c, "M-46 -17Q-40 -39 -19 -47M11 74L21 -5L11 5L0 -7L-10 5L-21 -5L-11 74", C.ink, 3);
  faded(c, on, () => line(c, "M21 -5L11 5L0 -7L-10 5L-21 -5", C.card, 7));
  fill(c, "M-25 73H25V99L9 111H-9L-25 99Z", C.machine);
  line(c, "M-25 73H25V99L9 111H-9L-25 99Z", C.ink, 2);
  for (let i = 0; i < 3; i++) line(c, `M-24 ${82 + i * 9}l48 -6`, C.ink, 3);
  c.restore();
}

// Insertion sites count letters of the original, so earlier insertions
// shift later sites and the rightmost surviving letter by the same amount.
function insertion(t: number, site: number, show: number, open = show + .26) {
  return { site, arrive: ease(t, show, .35), shift: ease(t, open, .49), land: ease(t, open + .27, .45) };
}

function letters(c: Pen, text: string, extra: string, steps: ReturnType<typeof insertion>[],
  place: (index: number) => number, y: number, size: number, tiles: boolean) {
  const draw = (letter: string, x: number, dy: number, inserted: boolean) => {
    if (tiles && !inserted) c.drawImage(carrierPlate, x - 18, y - 24, 36, 48);
    if (inserted) {
      const card = new Path2D();
      const w = letter === "X" ? 26 : size * 1.12;
      card.roundRect(x - w / 2, y + dy - size * .69, w, size * 1.38, 5);
      if (!tiles) line(c, card, C.paper, 4);
      fill(c, card, rust);
    }
    const crossing = !tiles && !inserted && steps.some(({ shift }) => shift > 0 && shift < 1);
    say(c, letter, x, y + dy + 1, { size, color: inserted ? C.paper : C.ink, weight: 700, halo: crossing });
  };
  [...text].forEach((ch, i) => {
    const at = steps.reduce((n, { site, shift }) => n + (site <= i ? shift : 0), i);
    const k = Math.floor(at);
    draw(ch, lerp(place(k), place(k + 1), at - k), 0, false);
  });
  steps.forEach(({ site, arrive, shift, land }, i) => faded(c, arrive, () => {
    const yShift = (1 - land) * (tiles ? 87 - 12 * arrive : 72 - 6 * arrive);
    const target = place(site + i);
    if (tiles) {
      const guide = 1 - shift, gap = (place(site + i - 1) + target) / 2;
      faded(c, guide, () => line(c, `M${gap - 6} ${y - 44}l6 10l6 -10`, rust, 3));
      draw(extra, lerp(target, gap, guide), -yShift, true);
    } else draw(extra, target, -yShift, true);
  }));
}

function experiment(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("three", zh, en);
  const gene = at("还没有人", "nobody could read"), first = at("多塞进去", "squeezing in"), second = at("再塞一个", "Another one");
  const third = at("塞到第三个", "a third"), answer = m("frame"), yes = m("frame", "又能用了", "it works again");
  const dark = ease(t, at("坏了", "it's broken"), .47), on = 1 - dark + ease(t, yes, .46);
  const ask = at("现在", "Now");
  const open = ease(t, gene - .38, 1.46), small = ease(t, ask - .99, 1.18) * (1 - ease(t, answer, 1.5));
  c.drawImage(ground("water"), 0, 0, W, H);
  const x = lerp(482, 320 + 60 * small, open) + 5 * Math.sin(t * 1.4), y = lerp(124, 90, open) + 4 * Math.sin(t);
  const zoom = lerp(1.06, .61, open);
  say(c, "1961", 176, 250, { size: 58, weight: 700, halo: false, alpha: ease(t, m("three") + .3, .6) * (1 - ease(open, 0, .4)) });
  c.save();
  c.translate(x, y);
  c.rotate(.21 + .04 * Math.sin(t * .91));
  c.scale(zoom, zoom);
  c.drawImage(virus(), -165, -108, 330, 450);
  c.restore();
  // Wait for the last two fibres to lift clear of the strand.
  faded(c, ease(open, .69, .31), () => {
    const step = lerp(53, 35, small), left = 483 - 6 * step, Y = 399, bulb = 638 - 122 * small;
    drawn(c, `M${x} ${y}C${x - 180} 74 ${left - 58} 227 ${left} ${Y}`, 680, open, C.inkSoft, 2.6);
    const right = lerp(left + 13 * step, 691, small);
    line(c, `M${left} ${Y}H${right - 19}Q${right} ${Y} ${right} 356Q${right} 287 ${bulb} 286V257`, C.inkSoft, 2.6);
    const steps = [
      insertion(t, 1, first, first + .48),
      insertion(t, 3, second, second + .37),
      insertion(t, 5, third, answer),
    ];
    letters(c, "GCTTACGGAC", "A", steps, i => left + step * i, Y, 31, true);
    lamp(c, t, on, bulb);
  });
}

function sentence(c: Pen, t: number, m: Moments) {
  const word = (zh: string, en: string) => m("frame", zh, en);
  const zh = lang() === "zh", total = zh ? 5 : 9, width = 864 / total;
  const read = [word("大熊猫", "The fat cat"), word("吃竹子", "cat saw"), word("喝泉水", "saw the"), word("晒太阳", "big red dog")];
  const first = word("多塞一个字", "Add one extra letter"), second = word("再塞一个", "Add another"), third = word("塞到第三个", "But add a third");
  const whole = word("正好多出一整组", "you've added one whole group"), back = word("后面又对齐了", "the rest lines up again");
  const spoiled = word("坏的", "Only the stretch"), rna = word("所以", "So a word"), three = word("是三个字母", "three letters long");
  const steps = [first, second, third].map((s, i) => insertion(t, (i + 1) * (zh ? 1 : 2), s));
  const split = ease(t, first + .69, .75) * (1 - ease(t, back, .84));
  const close = ease(t, three - .2, .81);
  const box = (x: number, y: number, w: number, ink: string, k: number, tint: number) => {
    const p = new Path2D();
    p.roundRect(x - w / 2 + 4, y - 42, w - 8, 84, 10);
    fill(c, p, wash(ink, tint));
    drawn(c, p, 2 * w + 162, k, ink, 2.6);
  };
  faded(c, 1 - ease(t, rna, .57), () => {
    const Y = 386;
    faded(c, 1 - ease(t, rna, .36), () => story(c, t, read, split, split * ease(t, second + .6)));
    const show = word("每三个字", "made of three-letter");
    const ok = ease(t, back, .63), wrong = ease(t, spoiled, .54), n = zh ? 2 : 3;
    const slot = (i: number) => 48 + width * (Math.floor(i / 3) + .5) + (i % 3 - 1) * (zh ? 49 : 24);
    const move = Math.max(...steps.map(({ shift }) => Math.sin(shift * Math.PI)));
    for (let i = 0; i < total; i++) {
      const x = 48 + width * (i + .5), bad = i < n, last = i === total - 1;
      const k = last ? ease(t, first + .4) : ease(t, lerp(show, read[0] - .24, i / total), .46);
      const accent = bad ? wrong : ok;
      const ink = mix(C.inkSoft, bad ? rust : greenInk, accent);
      const light = ease(t, zh ? read[i] ?? first : lerp(read[0], first - .3, i / (total - 1)), .28) * (1 - ease(t, first, .48));
      faded(c, 1 - move * .49, () => box(x, Y, width, ink, k, (!last ? light * .115 : 0) + accent * .1));
      if (!bad) drawn(c, `M${x - width / 2 + 12} ${Y + 52}h${width - 24}`, width, ease(t, back + i * .075, .4), greenInk, 4);
    }
    letters(c, tr("大熊猫吃竹子喝泉水晒太阳", "THEFATCATSAWTHEBIGREDDOG"), tr("花", "X"),
      steps, slot, Y, zh ? 43 : 30, false);
    const extra = ease(t, whole, .46);
    faded(c, 1 - ok, () => drawn(c, `M${48 + width * (total - 1) + 8} 440v13H904v-13`, width + 30, extra, blue, 3.2));
  });
  faded(c, ease(t, rna + .09, .56), () => {
    const Y = 273, seq = "AUGGCUGAAGGCUAC";
    say(c, "RNA", 480, Y - 113, { size: 36, weight: 650 });
    // The RNA is one unbroken slip. The ink closes over it in threes.
    const ribbon = cached("slip", () => plate(W, 154, p => {
      const paper = new Path2D("M0 14C92 29 205 14 393 19S743 27 960 10V135C742 151 487 128 258 135Q153 143 0 133Z");
      fill(p, paper, mix(C.energy, C.paper, .76));
      p.save(); p.clip(paper);
      bloom(p, 162, 154, 215, 31, C.energy, .35, 1);
      bloom(p, 812, 13, 204, 19, C.energy, .34, 2);
      grain(p, paper, .31); p.restore();
      line(p, paper, mix(C.energy, C.ink, .28), 2);
      line(p, "M0 126Q178 137 283 128T677 129Q852 135 960 126", wash(C.energy, .6), 1.5);
    }));
    c.drawImage(ribbon, 0, Y - 77, W, 154);
    for (let i = 0; i < 5; i++) {
      const x = 48 + 172.8 * (i + .5), k = ease(close, i * .1, .6);
      for (let j = 0; j < 3; j++) {
        const X = x + (j - 1) * lerp(57.6, 48, k);
        say(c, seq[3 * i + j], X, Y, { size: 40, weight: 700, halo: false });
      }
      box(x, Y, 172.8, blue, k, .075 * k);
    }
  });
}

const greenInk = mix(C.ok, C.ink, .32);

export function paint(c: Pen, t: number, m: Moments) {
  const game = ease(t, Math.max(m("frame", "拿一句话", "Try it with a sentence"), m("frame", "又能用了", "it works again") + 1.95), .66);
  const chart = ease(t, m("dictionary"), .56);
  c.drawImage(ground(), 0, 0, W, H);
  faded(c, 1 - game, () => experiment(c, t, m));
  faded(c, game * (1 - chart), () => sentence(c, t, m));
  faded(c, chart, () => dictionary(c, t, m));
}
