// Follow one passage from the master copy to the chain. Keep the message
// unspaced throughout: how many letters to read together is still a puzzle.
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { aminoAcid, chain, dna, dnaThread, glucose, letter, machine, polymerase, ribosome, slip } from "../molecules";
import { synthase } from "../membrane";
import { animalCell, mitochondrion, nucleus } from "../cells";

const MESSAGE = "ATGGAATCTGGCTTTAAGGACCCA", PEPTIDE = "MESGFKDP";
const RNA = MESSAGE.replaceAll("T", "U");

const types = "MKNEVGSFRIDQWTPAYHCL";
const letters = "AUGC";
const title = { size: 34, weight: 650 };
type Point = readonly [number, number];

export function paint(c: Pen, t: number, m: Moments) {
  c.drawImage(ground("water"), 0, 0, 960, 540);
  const note = m("note"), count = m("wordlength");
  faded(c, 1 - ease(t, note - .12, .55), () => order(c, t, m));
  faded(c, during(t, note - .12, count + .46, .55), () => copying(c, t, m));
  faded(c, ease(t, count - .09, .55), () => {
    c.drawImage(ground(), 0, 0, 960, 540);
    words(c, t, m);
  });
}

function order(c: Pen, t: number, m: Moments) {
  const b = (zh: string, en: string) => m("beads", zh, en);
  const ask = b("它怎么变成", "How does it"), work = b("细胞里干活的", "Most of the work");
  const name = b("大多是蛋白质", "done by proteins"), string = b("就是一串珠子", "a string of beads");
  const amino = b("珠子叫", "The beads are called"), tray = b("常用的", "and there are twenty");
  const change = b("换一换", "Put them in"), other = b("就是另一种", "and you get");
  const code = b("DNA 上写的", "So what DNA"), spells = b("其实就是", "the order of the beads");
  const spread = ease(t, string, .94), small = ease(t, amino, .73);
  const compare = ease(t, change, .82), back = ease(t, code + .32, .86);

  // A locked zipper. Leave a space for the part before we see what it does.
  faded(c, 1 - ease(t, work, .78), () => {
    const k = ease(t, ask, 1.6), pitch = lerp(100, 73, k);
    const y = 254 - 100 * k, w = MESSAGE.length * pitch;
    dna(c, u => [480 + (u - .5) * w, y + 54 * Math.sin(7 * (u - .5))], { seq: MESSAGE });
    say(c, "?", 480, 384, { size: 108, weight: 650, alpha: during(t, ask + .6, work + .2) });
  });
  const grab = ease(t, work + .44, 1.1);
  faded(c, during(t, work, string + .55, .55), () => {
    machine(c, 480, 288, 400, { t, open: 1 - grab });
    glucose(c, 480, 74 + 149 * grab, 99, { t });
  });
  say(c, tr("蛋白质", "Protein"), 480, 71, { ...title, alpha: during(t, name, tray + .06) });
  if (t < string) return;

  const far = lerp(98, 81, small), first = (i: number): Point => {
    // The two arms of the pocket open out to the ends of the string.
    const a = i * .65 - 2.275;
    const x = 480 + 149 * Math.sin(a), y = 270 + 111 * Math.cos(a);
    const wave = Math.sin(.86 * i - .72 * t) * (69 - small * 48);
    return [lerp(x, 480 + far * (i - 3.5), spread), lerp(y, 255 - 98 * small + wave, spread)];
  };
  const upper = Array.from(PEPTIDE, (_, i): Point => {
    const [x, y] = first(i);
    return [lerp(lerp(x, 100 + 67 * i, compare), 480 + 98 * (i - 3.5), back),
      lerp(lerp(y, 150 + 17 * Math.sin(i * .82 + t), compare), 359 + 19 * Math.sin(i * .8 - t), back)];
  });
  const r = through(t, [string, 29], [string + .84, 47], [amino, 47], [amino + .85, 37], [change, 37],
    [change + .82, 31], [code, 31], [code + .94, 46]);
  chain(c, upper, r, { seq: PEPTIDE, alpha: ease(t, string, .4) });
  faded(c, during(t, amino + .14, tray + .04), () => {
    const [x, y] = upper[3];
    const label = 441 - 99 * small;
    line(c, `M${x} ${y + r}L470 ${label - 30}`, C.ink, 1.7);
    say(c, tr("氨基酸", "Amino acid"), 480, label, title);
  });
  faded(c, during(t, tray, change + .58, .31), () => {
    say(c, tr("20 种氨基酸", "20 amino acids"), 480, 59, title);
    c.drawImage(trayPlate(), 68, 245, 824, 216);
    for (let i = 0; i < 20; i++) {
      aminoAcid(c, 129 + 78 * (i % 10), 309 + 88 * Math.floor(i / 10), 36, { kind: types[i] });
    }
  });

  // A second copy drops below the first. Exchange neighbours in pairs,
  // taking them round opposite sides so neither bead passes through the other.
  const split = ease(t, change + .24, .62);
  faded(c, (1 - ease(t, code + .15, .38)) * split, () => {
    const swap = ease(t, change + .72, Math.max(.55, other - change - .72));
    const lower = upper.map((_, i): Point => [100 + 67 * i, 150 + 17 * Math.sin(i * .82 + t) + 211 * split]);
    const off = ease(swap, 0, .13), on = ease(swap, .87, .13);
    const loose = off - on;
    chain(c, lower, 31, { seq: PEPTIDE, alpha: 1 - off });
    chain(c, lower, 31, { seq: "EMGSKFPD", alpha: on });
    lower.forEach(([x, y], i) => {
      const side = i % 2 ? -1 : 1, [u, v] = lower[i + side];
      aminoAcid(c, lerp(x, u, swap), lerp(y, v, swap) + side * 40 * Math.sin(Math.PI * swap),
        31, { kind: PEPTIDE[i], alpha: loose });
    });
    for (const [y, at] of [[150, change + .44], [361, other]]) {
      const k = ease(t, at, .4);
      drawn(c, `M622 ${y}h56l-12 -10m12 10l-12 10`, 90, k, C.ink);
      faded(c, k, () => {
        if (y === 150) {
          const shut = ease(t, change + .84, .76);
          machine(c, 802, 161, 191, { t, open: 1 - shut });
          glucose(c, 802, 59 + 70 * shut, 46, { t });
        } else synthase(c, 806, 294, 199, { turn: .42 * t });
      });
    }
  });
  faded(c, ease(t, code + .75, .51), () => {
    dna(c, [[88, 139], [872, 139]], { seq: MESSAGE, t });
    say(c, "DNA", 480, 53, title);
    drawn(c, "M480 214V280L468 267M480 280L492 267", 105, ease(t, spells), C.ink, 3);
  });
}

const trayPlate = () => cached("tray", () => plate(824, 216, p => {
  const rim = new Path2D(), well = new Path2D();
  rim.roundRect(3, 3, 818, 210, 36);
  well.roundRect(13, 13, 798, 190, 27);
  fill(p, rim, mix(C.machine, C.paper, .67));
  line(p, rim, C.inkSoft, 1.8);
  line(p, well, C.card, 8);
  fill(p, well, C.paper);
  line(p, well, C.machine, 1.6);
  p.clip(well);
  bloom(p, 617, 160, 300, 112, C.energy, .13, 71);
  bloom(p, 176, 112, 362, 143, C.machine, .13, 81);
  grain(p, well, .24);
}));

// Keep the same twenty places as the number of available words increases.
const grey = (kind: string) => cached("unreached-" + kind, () => plate(78, 78, p => {
  aminoAcid(p, 39, 39, 35, { kind });
  p.globalCompositeOperation = "source-atop";
  p.fillStyle = wash(C.dead, .91);
  p.fillRect(0, 0, 78, 78);
}));

function words(c: Pen, t: number, m: Moments) {
  const w = (zh: string, en: string) => m("wordlength", zh, en);
  const twenty = w("珠子有二十种", "twenty kinds"), one = w("一个字母当", "If every letter");
  const four = w("只写得出", "that would only"), two = w("两个字母", "Two letters");
  const sixteen = w("四四十六", "sixteen words"), three = w("三个字母", "Three letters");
  const sixty = w("六十四", "sixty-four"), enough = w("够了", "and that's enough");
  const doubt = w("不等于", "doesn't mean"), alone = w("纸条上的字母", "On the slip");
  faded(c, 1 - ease(t, alone, .62), () => {
    const option = ease(t, one, .63), pairs = ease(t, two, .65), triples = ease(t, three, .68);
    const lit = (i: number) => 1 - option + ease(t, i < 4 ? four : i < 16 ? sixteen : enough, .45);
    const x = lerp(480, 252, ease(t, twenty - .52, .79)), y = 81;
    faded(c, ease(t, twenty, .5), () => {
      say(c, "20", 717, y, { size: 62, weight: 700 });
      for (let i = 0; i < 20; i++) {
        const u = 591 + 84 * (i % 4), v = 155 + 70 * Math.floor(i / 4);
        faded(c, 1 - lit(i), () => c.drawImage(grey(types[i]), u - 39, v - 39, 78, 78));
        aminoAcid(c, u, v, 35, { kind: types[i], alpha: lit(i) });
      }
    });
    faded(c, 1 - pairs, () => {
      say(c, "4", x, y, { size: 62, weight: 700 });
      for (let i = 0; i < 4; i++) {
        const a = x + (i - 1.5) * 94;
        letter(c, a, 277, 84, { base: letters[i], up: true, t: t + i, drift: .21 });
        drawn(c, `M${a - 37} 354q0 8 8 8h58q8 0 8-8`, 100, option, C.ink, 2.6);
      }
    });
    const sum = (text: string, result: string, at: number) => {
      say(c, text, x + 51, y, { size: 43, weight: 600, align: "right" });
      say(c, result, x + 69, y, { size: 62, weight: 700, align: "left", alpha: ease(t, at, .4) });
    };
    faded(c, pairs * (1 - ease(t, three, .28)), () => sum("4 × 4 =", "16", sixteen));
    // Each first letter can be followed by the entire table of pairs.
    // Keep the four-by-four arrangement as one table becomes four.
    const dots = ease(triples, .62, .32);
    for (let i = 0; i < 16 && pairs > 0; i++) {
      const row = Math.floor(i / 4), col = i % 4;
      const k = ease(t, two + .12 + (sixteen - two) * i / 19, .35);
      const a = x + (col - 1.5) * 102, b = 164 + row * 88;
      const u = 84 + (col - 1.5) * 21, v = 250 + row * 35;
      const l = lerp(a, u, triples), h = lerp(b, v, triples), r = lerp(34, 7, triples);
      const seq = letters[row] + letters[col];
      if (dots < 1) slip(c, [[l - r, h], [l + r, h]], { seq, alpha: k * pairs * (1 - dots) });
      dot(c, l, h, 7.5 * dots, C.inkSoft);
      for (let j = 1; j < 4; j++) {
        const show = ease(t, three + .43 + .14 * (j - 1), .38);
        dot(c, u + j * 112, v, 7.5 * show, C.inkSoft);
      }
    }
    faded(c, triples, () => {
      faded(c, ease(t, three + .28, .4), () => sum("4 × 4 × 4 =", "64", sixty));
      for (let j = 0; j < 4; j++) {
        const a = 84 + j * 112;
        letter(c, a, 171, 50, { base: letters[j], up: true, alpha: dots });
      }
      say(c, "?", x, 430, { size: 60, weight: 650, alpha: ease(t, doubt) });
    });
  });
  if (t < alone) return;
  const ask = w("怎么才能知道", "So how could"), settle = ease(t, alone, ask - alone);
  const pitch = lerp(34, 74, settle), span = pitch * MESSAGE.length;
  slip(c, u => [480 + span * (u - .5), 211 + 100 * (1 - settle) * Math.sin(6 * u + .9 * (t - alone))],
    { seq: RNA, alpha: ease(t, alone), t });
  say(c, "?", 480, 413, { size: 72, weight: 650, alpha: ease(t, ask, .6) });
  const step = (m("frameshift") - ask) / 3;
  for (const [i, length] of [2, 3, 4].entries()) {
    const from = ask + step * i;
    faded(c, during(t, from, from + step, .25), () => {
      const width = pitch * length;
      // The same twelve visible bases fit all three readings exactly.
      for (let a = 480 - pitch * 6; a < 480 + pitch * 6; a += width) {
        line(c, `M${a + 9} 310q0 16 15 16h${width - 48}q15 0 15 -16`, C.ink, 4);
      }
    });
  }
}

function copying(c: Pen, t: number, m: Moments) {
  const n = (zh: string, en: string) => m("note", zh, en);
  const passage = n("细胞把要用的", "When a cell needs"), copy = n("抄成一张", "it copies that part");
  const name = n("叫信使", "called messenger"), alphabet = n("它也有四个", "It has four");
  const except = n("只是 T", "except that T"), leave = n("纸条送进", "The slip goes");
  const body = n("叫核糖体", "called a ribosome"), read = n("核糖体一边", "It reads the slip");
  const build = n("一边把珠子", "and strings the beads");
  const enter = ease(t, passage, copy - passage), release = ease(t, name + .16, .43);
  const detail = ease(t, name + .66, alphabet - name + .24);
  const pull = ease(t, leave + .06, 1.11), move = ease(t, leave + .64, Math.max(1.35, body - leave - .3));
  const close = ease(t, body + .29, Math.max(1.54, read - body));
  const cx = 480 + 333 * move + 462 * close, cy = 266 + 77 * pull;

  // A book sits inside the envelope. At close range one line of type
  // opens out into the strand that the copying machine follows.
  faded(c, 1 - enter, () => {
    animalCell(c, cx, cy, 1300 + 1190 * enter, { t: t * .4 });
    nucleus(c, cx, cy, 365 + 238 * enter, { book: 1, t });
    say(c, "DNA", cx, cy - 153 - 132 * enter, title);
  });
  faded(c, ease(t, leave + .58, .58), () => {
    mitochondrion(c, cx - 577, -7, 208, { angle: -.35, t });
    mitochondrion(c, cx - 419, 534, 191, { angle: .6, t });
    nucleus(c, cx, cy, 495, { t });
    nucleus(c, cx, cy - 99, 244, { book: 1, t });
    say(c, "DNA", cx, cy - 194, { size: 26, weight: 650, alpha: 1 - ease(close, 0, .12) });
  });
  if (t < passage) return;
  const sizeP = 274, base = .064 * sizeP, half = base * MESSAGE.length / 2;
  const phase = clamp((t - copy) / (name - copy + .14));
  const copied = .65 * phase + .35 * ease(phase, 0, 1);
  const x = 480 + (2 * copied - 1) * half, y = 348;
  const picking = ease(t, passage, (copy - passage) * .84);
  faded(c, picking * (1 - release), () => {
    const word = 1 - enter;
    c.translate(480 - 96 * word, 348 - 101 * word);
    c.scale(1 - .68 * word, 1 - .68 * word);
    c.translate(-480, -348);
    dnaThread(c, `M${480 - half - 83} 348C50 348 214 69 38 42Q-3 33 -75 57M${480 + half + 83} 348C955 348 738 36 1007 42`, 14, { t, alpha: enter });
    const on = ease(t, copy - .65, .61);
    dna(c, [[480 - half, y], [480 + half, y]], { seq: MESSAGE, alpha: 1 - on });
    polymerase(c, x, y, sizeP, { seq: MESSAGE, copied, bound: on, t, alpha: on });
    // Join the exposed passage back to the fine thread, including when
    // the polymerase bubble straddles either end of the passage.
    for (const side of [-1, 1]) {
      const edge = 480 + side * half;
      const u = clamp((5.1 - Math.abs(edge - x) / base) / 3.1);
      const gap = base * (1.2 + on * 1.72 * u * u * (3 - 2 * u));
      for (const row of [-1, 1]) {
        const rail = new Path2D();
        rail.moveTo(edge, y + row * gap);
        rail.bezierCurveTo(edge + 40 * side, y + row * gap, edge + 43 * side, y + row * 3, edge + 83 * side, y + row * 3);
        line(c, rail, C.inkSoft, 4);
      }
    }
  });

  // Match the coding strand to the newly peeled strip. Both keep the
  // same horizontal register on the way in to the single T and U.
  const pitch = lerp(base, 63, detail), left = 480 - lerp(half, 63 * 6.5, detail);
  const dy = lerp(y, 370, detail);
  const lit = during(t, except, leave + .4, .38);
  faded(c, release * (1 - ease(t, leave + .14, .48)), () => {
    dna(c, [[left, dy], [left + MESSAGE.length * pitch, dy]], { seq: MESSAGE, mark: (i, row) =>
      !row && i === 6 ? { highlight: lit } : undefined });
    say(c, "DNA", 480, dy + 68, { size: 25, weight: 650, alpha: 1 - detail });
  });
  const start = lerp(179, 373, close), p = lerp(15, 26, close);
  const end = Math.max(build + 1.35, m("wordlength") - 1.54);
  const advance = clamp((t - build) / (end - build));
  const distance = 3 * ease(t, read, build - read) + 18 * (.88 * advance + .12 * ease(advance, 0, 1));
  const tx = lerp(left, start - p * distance, pull);
  const width = lerp(pitch, p, pull) * RNA.length;
  const scale = p / .072, rx = start + p * 2.6, ry = 343 + 38 * close;
  if (move > 0) {
    const opening = 1 - ease(t, body, .72);
    ribosome(c, rx, ry, scale, { seq: "", t, open: opening, alpha: ease(t, leave + 1.16, .68),
      inside: (_c, { tunnel }) => {
        const [neck, top] = tunnel(1);
        const count = distance / 3;
        const path = Array.from({ length: Math.ceil(count) }, (_, i): Point => {
          const u = count - i - 1;
          if (u < 0) return tunnel(1 + .29 * u);
          return [neck - 49 * u, top - 30 * Math.sin(.79 * u) - 7 * Math.sin(.75 * t) * Math.sin(.5 * u)];
        });
        chain(c, path, 25, { seq: PEPTIDE, alpha: ease(t, build, .25) });
      },
    });
    say(c, tr("核糖体", "Ribosome"), rx + scale * .59, ry - .4 * scale,
      { ...title, align: "left", alpha: ease(t, body, .43) });
  }
  // Start on the very curve coming out of polymerase. Unroll only once
  // the lip of the machine has faded, so we never see a second transcript.
  const level = ease(t, name + .46, .89);
  slip(c, u => {
    const s = 2 * half * (1 - u), h = Math.max(0, s - 1.5 * base);
    const rise = h - .08 * sizeP * (1 - Math.exp(-h / (.08 * sizeP)));
    return [lerp(480 + half - s + .38 * rise, tx + width * u, level),
      lerp(y + 1.13 * base - .79 * rise, lerp(149, ry, pull), level)];
  }, { seq: RNA, alpha: release, t, mark: i => i === 6 ? { highlight: lit } : undefined });
  say(c, tr("信使 RNA", "Messenger RNA"), 480, 54, { ...title, alpha: during(t, name + .65, leave + .33) });
  faded(c, 1 - ease(t, leave + .07, .31), () =>
    drawn(c, "M480 286V219L467 233M480 219L493 233", 108, ease(t, except, .38), C.ink, 3));
}
