// Pick the dictionary up from the root of the family tree. First keep
// the 64 entries in place, then sort the very same words by their bead.
import { tr } from "../../i18n";
import { bloom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, W, H, cached, clamp, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { aminoAcid } from "../molecules";
import { dictionary } from "./frame-dictionary";
import { paint as porters } from "./porters";
import { signal } from "./book-signal";

const sea = mix(C.membrane, C.ink, .48), gilt = mix(C.energy, C.paper, .39);
const cloth = mix(C.ink, C.reporterA, .48), umber = mix(C.ink, C.energy, .42);
const bold = { weight: 650, halo: false };

// Table 1, in frame-dictionary's UCAG order. Its entries aren't exported.
// Each card keeps the row and column from which it will take off.
const code = "FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG";
const bases = "UCAG";
const cards = [...code].map((kind, i) => ({
  kind, word: bases[i >> 4] + bases[(i >> 2) % 4] + bases[i % 4],
  x: 103 + 62 * (i % 8), y: 65 + 54 * (i >> 3), row: i >> 3,
}));
const stops = cards.filter(card => card.kind === "*");
const stacks = [..."FYHILVNDSQKMECPTWARG"].map((kind, i) => ({
  kind, x: 480 + (i - 9.5) * 43,
  cards: cards.filter(card => card.kind === kind).reverse(),
}));

function pigment(a: string) {
  if ("DE".includes(a)) return mix(C.selfish, C.machine, .22);
  if ("KR".includes(a)) return mix(C.membrane, C.machine, .24);
  if ("AVILMFW".includes(a)) return C.oil;
  return "STNQY".includes(a) ? C.membrane : C.machine;
}

// Borrow the actual page and the little mosaic from the preceding shot.
function emblem(c: Pen, m: Moments, x: number, y: number, size: number) {
  const tile = cached("root-emblem", () => plate(256, 256, p => {
    const mask = new Path2D();
    mask.roundRect(1, 1, 254, 254, 23);
    p.clip(mask);
    p.scale(256 / 94, 256 / 94);
    p.translate(-433, -375);
    dictionary(p, m("synonyms"), m);
  }));
  c.drawImage(tile, x - size / 2, y - size / 2, size, size);
}

function chart(c: Pen, t: number, m: Moments, tray: number) {
  const count = m("synonyms", "六十四个词", "Sixty-four words");
  const remove = m("synonyms", "去掉三个句号", "minus three");
  const lift = ease(t, m("synonyms") + .12, count - m("synonyms") - .34);
  const print = ease(lift, .63, .37);
  faded(c, 1 - ease(lift, 0, .53), () => dictionary(c, t, m));
  faded(c, 1 - print, () => emblem(c, m, lerp(480, 320, lift), lerp(422, 254, lift), lerp(94, 461, lift)));
  faded(c, print * (1 - ease(tray, 0, .28)), () => {
    const page = cached("word-table", () => plate(575, H, p => {
      dictionary(p, m("dictionary", "GAA", "G A A") - .22, m);
    }));
    c.drawImage(page, 0, 0, 575, H);
    for (const [i, { x, y, word }] of stops.entries()) {
      const ink = ease(t, remove + .18 * i, .44);
      faded(c, ink, () => {
        const stamp = new Path2D();
        stamp.roundRect(x - 30, y - 26, 60, 52, 6);
        fill(c, stamp, C.ink);
        say(c, word, x, y - 9, { ...bold, size: 22, color: C.paper });
        c.fillStyle = C.paper;
        c.fillRect(x - 7, y + 5, 14, 14);
      });
    }
  });
}

function tile(c: Pen, x: number, y: number, word: string, ink: string, small: number, large: number) {
  const w = 58 - 17 * small + 62 * large, h = 30 + 7 * small - 4 * large;
  const box = new Path2D();
  box.roundRect(x - w / 2, y - h / 2, w, h, 5);
  fill(c, box, mix(C.paper, ink, .19 + .16 * large));
  line(c, box, mix(ink, C.ink, .19), 1 + .6 * large);
  say(c, word, x, y + .5, { ...bold, size: 22 - 5 * small + 12 * large });
}

// Read up the page, clearing each row before the stacks reach it.
function arrange(c: Pen, t: number, m: Moments, tray: number, focus: number) {
  const twenty = m("synonyms", "二十种", "twenty kinds"), extra = m("synonyms", "多出来的词", "The extra words");
  const several = m("synonyms", "好几个词", "Several words");
  const sort = clamp((t - extra) / (several - extra + .48));
  const sweep = lerp(430, 0, sort), enlarge = ease(focus, .33, .67);
  const minus = ease(t, m("synonyms", "还剩", "leaves sixty-one"), .5);
  const show = ease(t, m("synonyms", "六十四个词", "Sixty-four words"), .43) * (1 - ease(sort, .04, .28));
  faded(c, show, () => {
    faded(c, 1 - tray, () => c.drawImage(cached("number", () => plate(345, 310, p => {
      bloom(p, 170, 144, 128, 103, C.energy, .18, 17);
      bloom(p, 129, 189, 114, 75, C.energy, .12, 4);
    })), 584, 97, 345, 310));
    const numbers = { ...bold, size: 100 - 27 * tray, color: sea };
    say(c, "64", 752, 229 - 17 * minus, { ...numbers, alpha: 1 - minus });
    say(c, "61", 752, 229 + 17 * (1 - minus) - 127 * tray, { ...numbers, alpha: minus });
    say(c, tr("个词", "words"), 752, 315 - 153 * tray, { ...bold, size: 41 - 12 * tray });
    faded(c, ease(t, twenty, .42), () => {
      say(c, "20", 752, 250, { ...bold, size: 73, color: sea });
      say(c, tr("种珠子", "kinds of bead"), 752, 310, { ...bold, size: 29 });
    });
  });
  faded(c, ease(sort, .81, .19) * (1 - ease(focus, 0, .35)), () => {
    say(c, tr("61 个词", "61 words"), 365, 68, { ...bold, size: 37, align: "right", color: sea });
    drawn(c, "M397 68h110l-13-10m13 10l-13 10", 152, 1, sea, 3);
    say(c, tr("20 种珠子", "20 kinds of bead"), 538, 68, { ...bold, size: 37, align: "left" });
  });
  if (!tray) return;
  for (const [i, { kind, x, cards }] of stacks.entries()) {
    const main = kind === "S" || kind === "W";
    const centre = main ? lerp(x, kind === "S" ? 290 : 670, enlarge) : x;
    const show = ease(tray, 0, .23) * (main ? 1 : 1 - ease(focus, 0, .33));
    const grow = ease(t, twenty + .037 * i, .41);
    const ink = pigment(kind);
    faded(c, show, () => {
      const r = (21 + 20 * enlarge) * grow;
      if (r > .1) aminoAcid(c, centre, 425 - 47 * enlarge + 12 * (1 - grow), r, { kind });
      for (const [j, card] of cards.entries()) {
        const from = lerp(card.y - 9, 63 + card.row * 39, ease(tray, .2, .8));
        const clear = ease(sweep, from + 26, 66);
        faded(c, clear, () => tile(c, card.x, from + 7 * (1 - clear), card.word, ink, 0, 0));
        const y = 371 - j * 46, arrive = 1 - ease(sweep, y - 86, 66);
        const top = lerp(y, 313 - j * 37, enlarge);
        faded(c, arrive, () => tile(c, centre, top + 7 * (1 - arrive), card.word, ink, 1, enlarge));
      }
    });
  }
}

// A gilt edge, the shadow in the gutter and the same blue cloth as the
// book of DNA. This dictionary carries the 8 by 8 mosaic on its cover.
function binding(front: boolean) {
  return cached(front ? "cover" : "leaf", () => plate(390, 462, p => {
    const board = new Path2D("M3 34Q115 -6 380 18L380 421Q150 397 3 455Z");
    fill(p, board, cloth);
    p.save();
    p.clip(board);
    bloom(p, 302, 76, 250, 240, C.reporterA, .48, 72);
    bloom(p, 17, 360, 190, 222, C.ink, .62, 13);
    grain(p, board, .63);
    p.restore();
    line(p, board, C.ink, 3);
    if (front) {
      line(p, "M22 30V446M32 29V441", C.ink, 2.3);
      line(p, "M52 51Q183 22 354 41V393Q172 376 52 413Z", gilt, 3);
      line(p, "M59 57Q181 29 347 47V386Q172 368 59 405Z", gilt, 1.2);
      return;
    }
    const page = new Path2D("M3 32Q108 -10 367 12V391Q149 373 3 428Z");
    for (let i = 5; i >= 0; i--) {
      p.save();
      p.translate(0, 4 * i);
      fill(p, page, i ? mix(gilt, C.paper, .53) : C.paper);
      line(p, page, umber, i ? .94 : 1.8);
      p.restore();
    }
    p.clip(page);
    bloom(p, 344, 371, 202, 183, C.energy, .13, 28);
    bloom(p, 16, 126, 148, 258, C.energy, .11, 14);
    for (let j = 1; j <= 15; j++) fill(p, `M0 0H${4 * j}Q${j} 245 ${5 * j} 438H0Z`, wash(umber, .037));
    grain(p, page, .17);
  }));
}

function cover(c: Pen, m: Moments) {
  c.drawImage(binding(true), -3, 0, 390, 462);
  emblem(c, m, 200, 211, 205);
}

function spread(c: Pen, m: Moments, shut: number) {
  const turn = Math.cos(shut * Math.PI);
  c.save();
  c.translate(480 - 190 * shut, 31);
  c.drawImage(binding(false), -3, 0, 390, 462);
  if (shut > 0 && turn > -1) {
    c.drawImage(printed(m, 1), 0, 0, 371, 432);
  }
  c.scale(-turn, 1);
  if (turn > 0) {
    c.drawImage(binding(false), -3, 0, 390, 462);
    if (shut > 0) {
      c.scale(-1, 1);
      c.drawImage(printed(m, -1), -371, 0, 371, 432);
    }
  } else cover(c, m);
  c.restore();
}

function printed(m: Moments, side: number) {
  return cached("printing-" + side, () => plate(371, 432, p => {
    p.translate(side === -1 ? -109 : -480, -31);
    labels(p, m("signal"), m);
    arrange(p, m("signal"), m, 1, 1);
  }));
}

function labels(c: Pen, t: number, m: Moments) {
  const six = m("synonyms", "六个词", "six words"), one = m("synonyms", "只有一个", "just one");
  for (const side of [-1, 1]) {
    const k = ease(t, side < 0 ? six : one, .54);
    const x = 480 + side * 190, y = side < 0 ? 128 : 313;
    const a = x + side * 69, ink = side < 0 ? sea : umber;
    drawn(c, `M${a} ${y - 18}h${side * 12}V331h${-side * 12}`, side < 0 ? 248 : 60, k, ink, 2.8);
    const label = side < 0 ? tr("六个词", "six words") : tr("一个词", "one word");
    say(c, label, x, y - 47, { ...bold, size: 34, color: ink, alpha: k });
  }
}

function synonyms(c: Pen, t: number, m: Moments) {
  const s = (zh: string, en: string) => m("synonyms", zh, en);
  const left = s("还剩", "leaves sixty-one"), few = s("可珠子", "But there are");
  const same = s("同一颗珠子", "the same bead"), recall = s("等一下", "In a little while");
  const tray = ease(t, Math.max(few, left + 1.8), .73);
  const focus = ease(t, same, 1.49);
  const closeAt = Math.max(recall, s("只有一个", "just one") + 2.1);
  const shut = ease(t, closeAt, 1.67);
  if (tray < 1) chart(c, t, m, tray);
  faded(c, ease(focus, .19, .53), () => spread(c, m, shut));
  if (shut > 0) return;
  labels(c, t, m);
  arrange(c, t, m, tray, focus);
}

export function paint(c: Pen, t: number, m: Moments) {
  const drop = m("signal", "那把萤火虫", "can you just drop");
  const enter = ease(t, drop, .7);
  c.drawImage(ground(), 0, 0, W, H);
  if (enter < 1) synonyms(c, t, m);
  faded(c, enter, () => signal(c, t, m));
  const book = m("signal", "字典管的", "The dictionary says");
  const meaning = m("signal", "每个词什么意思", "what each word");
  faded(c, ease(t, book + .69, .67), () => {
    c.save();
    c.translate(122, 42);
    c.scale(.66, .66);
    cover(c, m);
    c.restore();
    say(c, "GAA", 131, 399, { ...bold, size: 54, color: sea });
    drawn(c, "M209 399h77l-16 -12m16 12l-16 12", 120, ease(t, meaning, .62), sea, 3.7);
    aminoAcid(c, 371, 399, 63, { kind: "E", alpha: ease(t, meaning + .28, .58) });
  });
  faded(c, ease(t, m("porter") - .46, .75), () => porters(c, t, m));
}
