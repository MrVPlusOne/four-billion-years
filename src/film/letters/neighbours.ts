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
  const take = at("拿 GAA", "Take the word"), first = at("把最前面的", "and change its first");
  const thymine = at("换成 T", "to T");
  const copy = at("抄到纸条上", "On the slip"), uaa = at("是 UAA", "that's U A A");
  const stop = at("句号", "Full stop"), end = at("链子接到这里", "The chain breaks off");
  const free = at("就断了", "right there");
  const hundreds = at("后面说不定还有几百颗", "There might have been hundreds"), gone = at("全没了", "and they're all gone");

  const intro = ease(t, m("neighbours") + .16, .72);
  if (intro < 1) typo(c, t, m);
  faded(c, intro, () => c.drawImage(ground(), 0, 0, 960, 540));
  const turn = ease(t, thymine, .63), empty = ease(t, thymine + .15, .47);
  const stage = ease(t, end, Math.min(1.5, free - end + .31));
  const pull = ease(t, take, 1.55), dim = 1 - stage;
  const p = 139 - 61 * pull, y = 261 - 122 * pull + 2 * Math.sin(t * 1.45), by = 375, r = 96;
  const lit = during(t, first, copy + .6);
  faded(c, intro * dim, () => {
    for (const dir of [-1, 1]) {
      const x = 480 + 4 * p * dir;
      dna(c, [[x - 2.5 * p, y], [x + 2.5 * p, y]], {
        seq: dir < 0 ? "ATCTG" : "GGCTA", mark: () => ({ missing: .78 }), alpha: .72,
      });
    }
    triplet(c, 480, y, p, (turn > .5 ? "T" : "G") + "AA", 0, turn < 1 ? turn : 0, lit);
    const beadY = by + 2.5 * Math.sin(1.61 * t);
    faded(c, ease(pull, .82, .18) * (1 - empty), () => {
      arrow(c, 480, y + 1.4 * p, 480, beadY - .94 * r - 6, C.inkSoft, 2.1);
      charge(c, 480, beadY, r, "GAA", 1);
    });
    ring(c, 480 - p, y - .59 * p, .56 * p, .72 * p, ease(t, first, .5) * (1 - ease(t, copy, .3)), blue);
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
