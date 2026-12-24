// What if the wrong letter comes earlier in GAA?
import { bloom, plate, type Pen } from "../../sims/illustration";
import { arrow } from "../../sims/lib";
import type { Moments } from "../film";
import { C, cached, during, ease, faded, ground, lerp, mix, ring } from "../kit";
import { aminoAcid, chain, dna, letter, ribosome, slip } from "../molecules";
import type { Point } from "../molecules-art";
import { fullStop, translate } from "./stop";
import { paint as typo } from "./typo";

const blue = mix(C.membrane, C.ink, .4);

// Turn over both faces of the ladder together. The bottom letters are the
// template. Leave that row pale so the eye stays on the spelling above.
function triplet(c: Pen, x: number, y: number, p: number, seq: string, focus: number, flip: number, lit: number) {
  dna(c, [[x - 1.5 * p, y], [x + 1.5 * p, y]], {
    seq, mark: (i, row) => ({ missing: flip && i === focus ? 1 : row ? .61 : 0,
      highlight: !row && i === focus ? lit : 0 }),
  });
  if (flip) {
    c.save();
    c.translate(x + (focus - 1) * p, y);
    c.scale(Math.abs(Math.cos(Math.PI * flip)), 1);
    const base = seq[focus];
    letter(c, 0, -.59 * p, p, { base, highlight: lit });
    letter(c, 0, .59 * p, p, { base: "TAGC"["ATCG".indexOf(base)], up: true, alpha: .39 });
    c.restore();
  }
}

function charge(c: Pen, x: number, y: number, r: number, word: string, alpha: number) {
  const kind = translate(word.replaceAll("T", "U"));
  if (kind === "*") return;
  faded(c, alpha, () => {
    if (kind === "E" || kind === "K") {
      const pool = cached("charge", () => plate(200, 200, p => {
        bloom(p, 100, 100, 70, 63, C.membrane, .24, 83);
        bloom(p, 94, 100, 62, 57, C.membrane, .26, 19);
      }));
      c.drawImage(pool, x - 2 * r, y - 2 * r, 4 * r, 4 * r);
    }
    aminoAcid(c, x, y, r, { kind });
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("neighbours", zh, en);
  const two = at("前两个字母", "the first two letters");
  const take = at("还是底稿上的", "Take G A A"), middle = at("换掉中间那个", "Change the middle letter");
  const three = at("三种换法", "to anything else"), none = at("没有一颗带负电", "is negative");
  const first = at("再换第一个", "Now change the first"), a = at("换成 A", "Make it an A");
  const opposite = at("正好相反", "just the opposite"), plus = at("带的是正电", "a bead with a positive charge");
  const thymine = at("换成 T", "Make it a T");
  const copy = at("抄到纸条上", "On the slip"), uaa = at("是 UAA", "that reads U A A");
  const stop = at("句号", "It's a full stop"), end = at("链子接到这里", "The chain ends right here");
  const free = at("就断了", "right here");
  const hundreds = at("后面说不定还有几百颗", "There may have been hundreds"), gone = at("全没了", "and they're all gone");

  const intro = ease(t, m("neighbours") + .16, .72);
  if (intro < 1) typo(c, t, m);
  faded(c, intro, () => c.drawImage(ground(), 0, 0, 960, 540));
  const fan = ease(t, middle, Math.min(1.28, three - middle));
  const back = ease(t, first, .86), spread = fan * (1 - back);
  const turnA = ease(t, a, .63), turnT = ease(t, thymine, .63);
  const stage = ease(t, end, Math.min(1.5, free - end + .31));
  const pull = ease(t, take, 1.55);
  const p = 139 - 61 * pull - 9 * spread;
  const y = 261 - 122 * pull + 2 * Math.sin(t * 1.45);
  const by = 375, r = 96 - 6 * spread;
  const lit = during(t, middle, first + .43) + during(t, first + .38, copy + .6);
  const coming = ease(pull, .82, .18);
  const restore = ease(t, first, .51);
  const firstBase = turnT > .5 ? "T" : turnA > .5 ? "A" : "G";
  const positive = ease(t, opposite, .56), empty = ease(t, thymine + .15, .47);
  const dim = 1 - stage;
  faded(c, intro * dim * (1 - spread), () => {
    for (const dir of [-1, 1]) {
      const x = 480 + 4 * p * dir;
      dna(c, [[x - 2.5 * p, y], [x + 2.5 * p, y]], {
        seq: dir < 0 ? "ATCTG" : "GGCTA", mark: () => ({ missing: .78 }), alpha: .72,
      });
    }
  });

  // Keep each answer beside its word. Once all three minuses have gone
  // the original comes back to try changing just the first letter.
  for (const i of [0, 2, 1]) {
    const center = i === 1;
    const x = 480 + (i - 1) * 284 * spread;
    const change = lerp(three, none - .87, i / 2);
    const flip = ease(t, change, .52), swap = ease(t, change + .27, .5);
    const newWord = ["GTA", "GCA", "GGA"][i];
    const word = flip > .5 && restore < .5 ? newWord : firstBase + "AA";
    const turning = Math.max(...[flip, restore, turnA, turnT].filter(k => k < 1), 0);
    const beadY = by + 2.5 * Math.sin(1.61 * t + i);
    faded(c, intro * dim * (center ? 1 : ease(spread, .38, .62)), () => {
      triplet(c, x, y, p, word, restore < 1 ? 1 : 0, turning, lit);
      faded(c, coming * (1 - empty), () => {
        faded(c, 1 - during(t, a + .36, opposite + .52), () =>
          arrow(c, x, y + 1.4 * p, x, beadY - .94 * r - 6, C.inkSoft, 2.1));
        const other = swap * (1 - restore);
        charge(c, x, beadY, r, "GAA", (1 - other) * (1 - ease(t, a + .39, .63)));
        charge(c, x, beadY, r, newWord, other);
        charge(c, x, beadY, r, "AAA", positive);
        ring(c, x, beadY, 59, 57, ease(t, plus, .49), blue);
      });
    });
  }
  faded(c, intro * (1 - pull), () => {
    ring(c, 480 - p * .5, y - .59 * p, 1.01 * p, .7 * p, ease(t, two + .64, .66), blue);
  });
  const write = ease(t, copy, Math.max(.65, uaa - copy + .54));
  const width = lerp(78, 29.52, stage), x = lerp(480, 746, stage), py = lerp(255, 354, write) + 42 * stage;
  const frame = ease(t, stop, .62);
  const appear = ease(stage, .49, .51);
  faded(c, stage, () => c.drawImage(ground("water"), 0, 0, 960, 540));
  faded(c, write * (1 - appear), () => slip(c, [[x - 1.5 * width, py], [x + 1.5 * width, py]], { seq: "UAA" }));
  faded(c, appear, () => {
    // Keep UAA locked to the empty seat while pulling back.
    ribosome(c, x - 1.68 * width, py, width / .072, {
      seq: coding + "UAAGGCUAU", t, codon: made.length - 1,
      inside: (c, { tunnel }) => shortened(c, t, free, hundreds, gone, tunnel),
    });
  });
  fullStop(c, x, py, width, frame);
}

const coding = "AUGGGACUGGAUUCUGUACCGGCUCUG";
const made = coding.match(/.../g)!.map(translate).reverse().join("");

// The unmade part is attached to the newest end, never to the free tip.
const ghost = (() => {
  const d = document.createElementNS("http://www.w3.org/2000/svg", "path");
  d.setAttribute("d", `M387 62C551 58 505 139 396 122S237 143 159 114
    C58 76 8 150 88 178S266 163 392 177C507 190 485 242 405 238
    C304 233 224 205 126 223C34 241 11 291 126 291S266 275 385 289
    C503 304 468 356 381 341C265 319 181 362 68 334`);
  const length = d.getTotalLength();
  return Array.from({ length: 200 }, (_, i): Point => {
    const p = d.getPointAtLength(length * i / 199);
    return [p.x, p.y];
  });
})();

function shortened(c: Pen, t: number, free: number, hundreds: number, gone: number, tunnel: (u: number) => Point) {
  const drift = ease(t, free, hundreds - free + .29);
  const release = ease(t, free, .49);
  const lost = during(t, hundreds, gone + .48, .48);
  faded(c, lost * .64, () => {
    chain(c, ghost, 6, { seq: "EGYLGAVHGKRTILSDQVEW".repeat(10), t });
  });
  const settle = ease(t, gone, .71);
  const [exitX, exitY] = tunnel(1);
  const x = lerp(exitX, 387, drift) + settle * 26, y = lerp(exitY, 62, release) + 116 * settle;
  const p = lerp(38, 20, drift) + settle * 20;
  const points = [...made].map((_, i): Point => {
    const d = i - 2 * (1 - release);
    if (d < 0) return tunnel(1 + .25 * d);
    return [x - d * p, y - .61 * p * Math.sin(.75 * d)];
  });
  chain(c, points, .5 * p, { seq: made, t });
  ring(c, x, y, 30, 30, settle, blue);
}
