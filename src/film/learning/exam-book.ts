// Two leaves of the atlas. The first time we see the samples. The
// second time we watch entries being copied from the cell's own book.
import { tr } from "../../i18n";
import { bloom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell } from "../cells";
import { edge, pale } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, drawn, ease, faded, lerp, mix, say, wash } from "../kit";
import { dna } from "../molecules";
import { book as binding } from "../switches/recap-art";
import { blue, candidate, pieces, portion, rust, tray, water } from "./exam-art";
import { eye, organ } from "./exam-organs";

const gilt = pale(C.energy, .53), ink = mix(C.ink, C.energy, .27);
const linen = mix(C.ink, C.reporterA, .48);
const kinds = ["insulin", "eye"] as const;

const leaf = () => cached("sample-page", () => plate(337, 410, c => {
  const board = new Path2D("M6 36Q108 3 328 17L330 382Q116 362 6 400Z");
  fill(c, board, linen);
  line(c, board, C.ink, 3);
  line(c, "M9 391Q129 349 324 374", gilt, 2);
  const block = "M7 33Q85 1 317 17V362Q132 348 7 385Z";
  fill(c, block, gilt);
  line(c, block, ink, 2.2);
  for (let j = 0; j < 7; j++) {
    const x = 317 - j * 1.6, y = 360 - j * 3.3;
    line(c, `M${x} 21V${y}Q99 ${y - 18} 6 ${y + 24}`, wash(ink, j % 2 ? .44 : .69), 1.1);
  }
  const page = new Path2D("M6 34Q98-4 304 10V333Q109 320 6 365Z");
  fill(c, page, C.paper);
  c.save();
  c.clip(page);
  bloom(c, 288, 285, 200, 198, C.energy, .067, 72);
  bloom(c, 5, 78, 161, 317, C.energy, .059, 11);
  for (let j = 0; j < 20; j++) {
    const x = 8 + j * 1.9;
    fill(c, `M0 0H${x}Q${x * .69} 136 ${x + 3} 390H0Z`, wash(ink, .023));
  }
  grain(c, page, .23);
  c.restore();
  line(c, page, ink, 1.45);
  line(c, "M33 50Q112 24 279 33M33 316Q122 291 279 306", wash(ink, .66), 1.4);
}));

/** Cover and verso meet at the vertical. A little shear lifts the
 * outer corner as it comes up off the stack. */
function spread(c: Pen, x: number, y: number, size: number, open: number, tabs: number, paint: (i: number) => void) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  const turn = Math.cos(Math.PI * open);
  c.translate(-160 * (1 + Math.min(0, turn)), 0);
  const page = leaf();
  for (let i = 0; i < 7; i++) {
    const out = ease(tabs, .1 * i, .4);
    if (!out) continue;
    const a = 301 + out * (47 + i % 2 * 9), b = i * 40 - 137;
    const d = `M261 ${b}h${a - 261}l-10 14 10 14H261Z`;
    const col = [C.membrane, C.machine, C.energy, C.selfish][i % 4];
    fill(c, d, pale(col, .23));
    line(c, d, edge(col), 1.5);
  }
  c.drawImage(page, -6, -193, 337, 410);
  if (turn < .999) {
    c.save();
    c.translate(157, -21);
    paint(1);
    c.restore();
  }
  if (Math.abs(turn) > .001) {
    c.transform(turn, -.14 * Math.sin(Math.PI * open), 0, 1, 0, 0);
    if (turn > 0) {
      c.translate(160, 12);
      c.scale(2.8, 2.8);
      binding(c, "eye", 0);
    } else {
      c.drawImage(page, -6, -193, 337, 410);
      c.translate(157, -21);
      c.scale(-1, 1);
      paint(0);
    }
  }
  c.restore();
}

function illustration(c: Pen, i: number, y: number) {
  if (i === 0) organ(c, 0, y, 216);
  else eye(c, 0, y, 131);
}

export function atlas(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("exam", zh, en);
  const book = at("里面有一本", "It keeps a book");
  const a = at("胰岛素", "a bit of insulin"), b = at("眼睛里的蛋白质", "a bit of protein");
  const rest = at("全身许多东西", "a great many other things");
  const novice = at("每个新来的", "Every young T cell");
  const rise = ease(t, novice, 1.47);
  const open = ease(t, book + .23, Math.min(1.31, a - book));
  const show = [ease(t, a, .55), ease(t, b, .55)];
  const size = lerp(1.04, 1.14, rise);
  faded(c, 1 - ease(rise, .14, .79), () => {
    spread(c, 480, 268 - 43 * rise, size, open, ease(t, rest, 1.32), i => {
      faded(c, show[i], () => {
        illustration(c, i, -69);
        say(c, i ? tr("眼睛里的蛋白质", "Eye protein") : tr("胰岛素", "Insulin"), 0, 28,
          { size: 24, weight: 670, color: i ? blue : rust, halo: false, alpha: 1 - ease(t, novice, .42) });
      });
    });
  });
  for (const [i, kind] of kinds.entries()) {
    faded(c, show[i], () => {
      const s = lerp(3.1, 3.94, rise);
      c.translate(480 + (2 * i - 1) * 157 * size, lerp(339, 155, rise));
      c.scale(s, s);
      portion(c, kind);
    });
  }
}

function switchGene(c: Pen, t: number, x: number, y: number, on: number, broken: number) {
  const ink = mix(C.inkSoft, C.dead, broken);
  c.save();
  c.translate(x, y);
  const segment = (start: number, end: number, seq: string, offset: number) => {
    dna(c, [[start, 0], [end, 0]], {
      seq, t: t * .49 + offset, twist: 1, strands: start === -28 ? [C.membrane, C.membrane] : [ink, ink],
    });
  };
  const seq = "CAGTACGTCAGTACGTCAGTACGT";
  segment(-168, -28, seq.slice(0, 10), -7 * Math.PI * 2 / 10.5 / .78);
  segment(28, 168, seq.slice(-10), 7 * Math.PI * 2 / 10.5 / .78);
  faded(c, 1 - broken, () => {
    segment(-28, 28, seq.slice(10, 14), 0);
    drawn(c, "M-35 33H35", 70, on, C.membrane, 6);
  });
  faded(c, broken, () => {
    const breakLine = "M7-26L-9-3H8L-7 26";
    line(c, breakLine, C.paper, 9);
    line(c, breakLine, rust, 4.4);
  });
  say(c, tr("翻页的基因", "Page-turning gene"), 0, -51, { weight: 660, size: 23, color: broken > .5 ? rust : blue });
  c.restore();
}

// Turn back to the sample book. The underlying genes are still there
// when the page-turning gene fails. What goes missing is their display.
function turnLeaf(c: Pen, turn: number) {
  const span = Math.cos(Math.PI * turn);
  if (Math.abs(span) < .001) return;
  c.save();
  c.transform(span, -.28 * Math.sin(Math.PI * turn), 0, 1, 0, 0);
  const page = "M0-159Q92-197 298-183V140Q103 127 0 172Z";
  fill(c, page, pale(C.energy, .91));
  line(c, page, ink, 1.3);
  for (let j = 0; j < 11; j++) {
    const d = `M43 ${j * 22 - 96}q109 -24 ${j === 10 ? 129 : 211} -18`;
    line(c, d, wash(ink, .25), 4);
  }
  c.restore();
}

function torn(c: Pen) {
  // Leave a ragged strip along the binding and reveal the unprinted
  // sheet behind it. No ghost of the missing illustration survives.
  const remnant = "M157-138L109-155L113-113L99-109L117-99L82-70L97-60L89-49L121-19L103-8L111 18L81 43L114 40L103 83L121 111L91 152L129 182L157 192Z";
  fill(c, remnant, pale(C.energy, .62));
  line(c, remnant, ink, 3.1);
  line(c, "M119-148L123-106L101-77M100-52L132-21L117-7M101 34L125 26L115 81M130 111L102 151L134 172", C.card, 4);
  for (let i = 0; i < 4; i++) line(c, `M143 ${i * 72 - 98}q7 -7 15 -3`, ink, 4.4);
}

export function copying(c: Pen, t: number, m: Moments) {
  const a = (zh: string, en: string) => m("album", zh, en);
  const cells = a("里面有些细胞", "Some of the cells");
  const read = a("专门把平时合着", "open up genes");
  const copy = [a("这里抄一页", "They copy a page here"), a("那里抄一页", "and a page there")];
  const make = a("每样造一点点", "make a tiny bit");
  const present = a("举给新来的看", "and hold it up");
  const turn = a("翻页，也得", "Turning those pages");
  const gene = a("有个基因来管", "one particular gene");
  const broken = a("坏了", "broken"), missing = a("缺了好几页", "has pages missing");
  const where = a("缺了的那一页", "And whatever"), attack = a("谁就可能挨打", "may get attacked");

  water(c, t);
  const arrive = ease(t, cells, 1.58), open = ease(t, read + .55, Math.min(1.48, copy[0] - read - .45));
  const lift = ease(t, present, 1.32), control = ease(t, turn, 1.02);
  const loss = ease(t, missing, .95), distant = ease(t, where, 1.5);
  const flip = ease(t, turn + .04, 1.24);
  const cx = lerp(459, 284, arrive) + 196 * flip + 221 * distant;
  const y = 253 + 14 * lift + 49 * flip - 56 * distant;
  const size = .78 + .06 * flip - .16 * distant;
  faded(c, 1 - control, () => animalCell(c, cx, 252, lerp(432, 788, arrive), { t, cut: 1 }));
  faded(c, arrive, () => {
    spread(c, cx, y, size, open, flip * (1 - loss), i => {
      const kind = kinds[i], color = pieces[kind];
      const lit = ease(t, copy[i], .49);
      const gone = i === 0 ? loss : 0;
      c.save();
      c.translate(-386 * gone, -82 * gone);
      c.rotate(.39 * gone);
      c.globalAlpha *= 1 - gone;
      faded(c, .64 + .36 * lit, () => illustration(c, i, -67));
      for (let j = 0; j < 5; j++) {
        const d = `M-107 ${21 + j * 19}q92 -10 ${j === 4 ? 138 : 213} -2`;
        faded(c, 1 - ease(flip, .15, .49), () => {
          line(c, d, wash(ink, .29), 4);
          if (j === 1 + i) drawn(c, d, 219, lit, color, 10);
        });
      }
      faded(c, ease(flip, .66, .34), () => {
        say(c, i ? tr("眼睛里的蛋白质", "Eye protein") : tr("胰岛素", "Insulin"), 0, 28,
          { size: 27, weight: 670, color: i ? blue : rust, halo: false });
        c.translate(0, 87);
        c.scale(3.4, 3.4);
        portion(c, kind);
      });
      c.restore();
      faded(c, gone, () => torn(c));
    });
    faded(c, Math.sin(Math.PI * flip), () => {
      c.translate(cx, y);
      c.scale(size, size);
      turnLeaf(c, flip);
    });
  });

  for (const [i, kind] of kinds.entries()) {
    const col = pieces[kind];
    const x = cx + size * (2 * i - 1) * 157;
    const lineY = y + size * (15 + i * 19);
    const k = ease(t, copy[i] + .31, 1.05);
    const fold = ease(t, make + .16 * i, .72);
    const px = 719, py = 147 + i * 222;
    const u = lerp(x, px, k), v = lerp(lineY, py, k) - 95 * Math.sin(Math.PI * k);
    faded(c, (1 - fold) * ease(t, copy[i] + .24, .34), () => {
      c.translate(u, v);
      c.rotate(-.27 * Math.sin(Math.PI * k));
      const leaf = "M-78-33Q-39-44 78-38V30Q-6 24-78 36Z";
      fill(c, leaf, C.paper);
      line(c, leaf, ink, 1.6);
      for (const j of [-1, 0, 1]) line(c, `M-60 ${j * 14}q64 -7 116 -3`, j ? C.dead : col, j ? 2 : 6.5);
    });
    const tilt = -Math.PI * .5 * lift;
    faded(c, lift * (1 - control), () => {
      tray(c, px, py, 2.51, undefined, tilt);
      candidate(c, t + i, px + 229 - 182 * lift, py, 1.94, i ? "light" : "insulin", -Math.PI / 2);
    });
    faded(c, fold * (1 - control), () => {
      c.translate(px, py);
      c.rotate(tilt);
      c.scale(2.51, 2.51);
      portion(c, kind);
    });
  }
  faded(c, ease(t, gene, .56) * (1 - distant), () => {
    switchGene(c, t, cx, 108, ease(t, gene, .75), ease(t, broken, .55));
  });
  faded(c, ease(distant, .34, .66), () => {
    const atRisk = ease(t, attack, .69);
    organ(c, 248, 241, 442, atRisk * .82);
    say(c, tr("胰腺", "Pancreas"), 230, 395, { size: 28, weight: 660 });
    say(c, tr("缺的一页", "Missing page"), cx - 107, 438, { size: 24, weight: 620, color: rust });
  });
}
