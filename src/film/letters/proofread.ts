import { tr } from "../../i18n";
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { FONT } from "../../sims/lib";
import { animalCell } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, camera, clamp, ease, faded, ground, mix, ring, say, wash } from "../kit";
import { dna, letter, machine } from "../molecules";
import { strand } from "./bands-lab";

// Profile and masses of shadow traced from Sinhalese Man (c. 1880s),
// Cleveland Museum of Art 2018.221, CC0. Leave out the comb and the collar.
const profile = new Path2D(`M-31 912Q-19 789 63 744L171 657
  Q152 662 142 655Q133 659 128 652L118 656Q116 646 106 644T96 628
  Q88 628 90 619Q80 612 87 608Q80 599 86 592L81 586L87 577
  Q80 566 92 559L88 553Q102 546 97 541Q109 535 109 525L104 513
  Q101 507 102 501Q104 496 100 493Q96 488 89 493Q89 487 95 483L92 483
  Q96 474 103 473L111 466Q111 460 119 453Q105 444 112 431
  L135 400Q144 386 140 383Q132 387 127 383Q137 378 131 369
  Q119 362 120 347L138 300Q147 267 177 238
  C208 211 266 189 306 196C369 200 414 220 443 273
  Q476 324 462 384Q479 416 459 446Q450 458 435 458
  Q442 473 421 482Q420 511 401 520Q390 540 397 566
  L410 602L413 634C456 692 496 771 532 928H-32Z`);
const shadows = new Path2D(`M174 213Q291 176 350 220Q310 269 234 308Q336 312 297 438
  Q345 390 353 468Q369 469 396 545L539 436L480 162H170Z
  M70 514Q129 428 162 454Q199 498 309 420Q322 559 293 593L155 686L50 656Z
  M80 752L390 571L417 665L151 911L0 907Z`);

function portrait() {
  return cached("profile", () => plate(516, 540, p => {
    p.translate(53, -121);
    p.scale(.76, .76);
    p.clip(profile);
    fill(p, profile, wash(C.membrane, .21));
    fill(p, shadows, wash(C.ink, .26));
    bloom(p, 143, 308, 106, 165, C.paper, .33, 6);
    bloom(p, 180, 572, 95, 72, C.ink, .17, 42);
    bloom(p, 339, 552, 191, 216, C.ink, .22, 29);
    grain(p, profile, .67);
    line(p, profile, mix(C.ink, C.membrane, .46), 4);
  }));
}

function crowd(c: Pen, t: number, gather: number, many: number) {
  // Print the same cells in thousands as we draw away.
  const tissue = cached("tissue", () => plate(1000, 580, p => {
    const rand = brushRandom(71);
    const cells = Array.from({ length: 5 }, (_, i) => plate(44, 44, q => {
      animalCell(q, 22, 22, 40, { t: i, angle: i * .77 });
    }));
    for (let y = 0; y <= 580; y += 14) {
      for (let x = 0; x <= 1000; x += 17) {
        const w = 17 + 4 * rand(), px = x + 5 * rand() + y % 28 / 1.7, py = y + 4 * rand();
        p.drawImage(cells[Math.floor(5 * rand())], px - 10, py - 10, w, w);
      }
    }
  }));
  const zoom = 1 + 1.65 * (1 - many) + .012 * sin(t * .9) ** 2;
  camera(c, 480, 270, zoom, () => c.drawImage(tissue, -20, -20, 1000, 580));
  faded(c, gather, () => {
    const exterior = new Path2D();
    exterior.addPath(profile, new DOMMatrix().translate(275, -121).scale(.76));
    exterior.rect(-500, -500, 1960, 1540);
    c.clip(exterior, "evenodd");
    c.drawImage(ground(), 0, 0, 960, 540);
  });
  faded(c, gather, () => c.drawImage(portrait(), 222, 0, 516, 540));
}

const { sin, PI } = Math;

function divisions(c: Pen, t: number, m: Moments) {
  const start = m("proofread");
  const later = m("proofread", "后来的每一个细胞", "For every cell");
  const copies = m("proofread", "字母都是这样", "letters were copied");
  const copy = m("proofread", "所以", "So each time");
  const daughters = ease(t, later - .18, .4);
  const many = ease(t, later + .93, copies - later - .12);
  const outline = ease(t, copies + .47, .92);
  const approach = ease(t, copy - .68, 1.35);
  camera(c, 480, 270, 1 + 3 * approach, () => {
    const d = 435;
    animalCell(c, 480, 263, d, {
      t, alpha: 1 - daughters, divide: ease(t, start + .72, later - start - .79),
    });
    // Keep both daughter nuclei where the first furrow left them.
    for (const sign of [-1, 1]) {
      animalCell(c, 480 + sign * .395 * d, 263, .695 * d, {
        t: t + sign, angle: PI / 2, alpha: daughters * (1 - many), divide: ease(t, later + .1, .94),
      });
    }
    faded(c, many, () => crowd(c, t, outline, many));
    faded(c, approach, () => animalCell(c, 480, 270, 21 + 181 * approach, { t }));
  });
}

// The upper strand is the template. The lower one grows only up to
// the active site. A against A leaves two protruding teeth.
function correction(c: Pen, t: number, m: Moments) {
  const start = m("proofread", "抄的时候", "And as it copies"), finish = m("proofread", "平均", "In the end");
  const wrong = start + .16 * (finish - start), back = start + .38 * (finish - start), check = start + .72 * (finish - start);
  const progress = clamp((t - back) / (check - back));
  const mistake = ease(t, wrong, .57), eject = ease(progress, .24, .42);
  const fix = ease(progress, .56, .44), recheck = ease(t, check, finish - check);
  const at = 486, y = 258, pitch = 78;
  const x = at + pitch * (-1.6 * (1 - ease(t, start, wrong - start)) +
    1.23 * (ease(t, wrong + .33, .5) - ease(progress, 0, .35)) + 3.4 * recheck);
  const scan = (i: number) => {
    if (i < 2 || i > 9) return 0;
    const u = (t - check) / (finish - check) - .11 * (i - 2);
    return ease(u, 0, .055) * (1 - ease(u, .16, .055));
  };
  c.drawImage(ground("water"), 0, 0, 960, 540);
  machine(c, x, y, 553, { t, shape: "claw", open: .25 * (1 - mistake + eject - fix) });
  const seq = "GTCTGCATTGCAG", left = at - 6.5 * pitch;
  dna(c, [[left, y], [left + seq.length * pitch, y]], {
    seq, strands: ["old", null],
    mark: i => ({ highlight: scan(i) }),
  });
  const end = at - .5 * pitch;
  // Clip the backbone at the writing point. At the mismatch the
  // moving letter itself covers the gap, so it can leave by the same route.
  const join = (i: number) => ease(recheck, .09 + .19 * (i - 7), .26);
  const reach = pitch * (mistake - eject + fix + join(7) + join(8) + join(9));
  c.save();
  c.beginPath();
  c.rect(left, y - pitch, end - left + reach, 3 * pitch);
  c.clip();
  dna(c, [[left, y], [end + 4 * pitch, y]], {
    seq: seq.slice(0, 10), strands: [null, "new"],
    mark: i => ({ missing: i === 6 ? 1 : i < 6 ? 0 : 1 - join(i), highlight: scan(i) }),
  });
  c.restore();
  letter(c, at + 155 * (1 - mistake) - 98 * eject, y + 75 + 155 * (1 - mistake) + 178 * eject, pitch,
    { up: true, base: "A", alpha: ease(t, wrong, .26) * (1 - eject), angle: .17 + .64 * eject });
  faded(c, 1 - eject, () => ring(c, at, y + 17, 59, 120, ease(t, wrong + .36, .48)));
  letter(c, at + 165 * (1 - fix), y + pitch * .59 + 174 * (1 - fix), pitch,
    { up: true, base: "T", alpha: ease(progress, .52, .23), angle: .4 * (1 - fix), highlight: scan(6) });
}

function field(c: Pen, t: number, m: Moments) {
  const last = m("proofread", "平均", "In the end");
  const many = m("proofread", "十亿", "every billion");
  const one = m("proofread", "才错一个", "one mistake");
  const letters = cached("alphabet", () => plate(1000, 580, p => {
    const rand = brushRandom(3821);
    p.textAlign = "center";
    p.textBaseline = "middle";
    for (let row = -27; row < 15; row++) {
      // Foreshortening towards the horizon, widening into the foreground.
      const zoom = 1.07 ** row, y = 325 + (zoom - 1) * 299;
      p.font = `600 ${19 * zoom}px ${FONT}`;
      for (let j = -Math.ceil(500 / (18 * zoom)); j <= 500 / (18 * zoom); j++) {
        const x = 500 + j * 18 * zoom;
        p.fillStyle = wash(C.ink, (.26 + rand() * .45) * Math.min(1, zoom));
        const base = "ATGC"[Math.floor(4 * rand())];
        p.fillText(row === 0 && j === 0 ? "A" : base, x, y);
      }
    }
  }));
  c.drawImage(ground(), 0, 0, 960, 540);
  camera(c, 480, 270, 1.25 - .25 * ease(t, last, 1.46), () => {
    c.drawImage(letters, -20, -20, 1000, 580);
    const k = ease(t, one, .44);
    faded(c, k, () => {
      const patch = cached("single-letter", () => plate(150, 150, p => {
        bloom(p, 75, 75, 55, 52, C.paper, 2.7, 19);
        fill(p, oval(75, 75, 47), C.paper);
      }));
      c.drawImage(patch, 405, 230, 150, 150);
    });
    say(c, "A", 480, 307, { color: C.selfish, weight: 700, size: 57, alpha: k });
    ring(c, 480, 305, 43, 42, ease(t, one, .57));
  });
  faded(c, ease(t, many, .44), () => {
    const blank = cached("pale-wash", () => plate(758, 195, p => {
      bloom(p, 379, 101, 308, 73, C.paper, 2.6, 15);
      bloom(p, 360, 86, 301, 68, C.paper, 2.1, 9);
    }));
    c.drawImage(blank, 101, 9, 758, 195);
    say(c, "1,000,000,000", 532, 112, { weight: 700, size: 56 });
    faded(c, ease(t, one, .44), () => {
      say(c, "1", 252, 112, { weight: 700, size: 58, color: C.selfish });
      say(c, "/", 299, 113, { weight: 500, size: 56 });
    });
  });
}

// The zipper opens and is copied, then the cell divides. Each new cell takes one old side along.
function inherited(c: Pen, t: number, m: Moments) {
  const start = m("proofread", "所以", "So each time"), side = m("proofread", "都有一边是旧的", "one side of it is old");
  const from = m("proofread", "是从上一个细胞", "handed on from"), over = m("proofread", "那里接过来", "the cell before");
  const open = ease(t, start + .2, .9), grown = ease(t, start + .9, Math.max(.9, side - start - .7));
  const part = ease(t, from - .1, Math.max(1.5, over - from + 1)), d = 450, w = 176;
  const lit = ease(t, side, .4), old = Array(8).fill(true), fresh = Array(8).fill(false);
  c.drawImage(ground("water"), 0, 0, 960, 540);
  animalCell(c, 480, 270, d, { t, divide: part });
  const away = .395 * d * ease(part, .3, .6);
  faded(c, 1 - .5 * ease(part, .5, .5), () => {
    if (away < 60) c.drawImage(clearing(), 480 - 170, 160, 340, 220);
  });
  for (const s of [-1, 1]) {
    const x = 480 + s * away, y = 270 + s * 40 * open * (1 - ease(part, .3, .6)), row = s < 0 ? 0 : 1;
    if (away >= 60) c.drawImage(clearing(), x - 120, 192, 240, 156);
    faded(c, lit, () => { for (const [k, a] of [[52, .14], [40, .22], [30, .3]]) line(c, `M${x - w / 2} ${y + (row ? 16 : -16)}h${w}`, wash(C.energy, a), k); });
    strand(c, x, y, w, old, row);
    if (grown) {
      c.save();
      c.beginPath();
      c.rect(x - w / 2 - 6, 0, (w + 12) * grown, 540);
      c.clip();
      strand(c, x, y, w, fresh, 1 - row);
      c.restore();
    }
    say(c, tr("旧", "old"), x, y + (row ? 58 : -58), { size: 25, weight: 700, alpha: ease(t, over, .5) });
  }
}
const clearing = () => cached("clearing", () => plate(340, 220, p => bloom(p, 170, 110, 132, 72, C.paper, 1.5, 31)));

export function paint(c: Pen, t: number, m: Moments) {
  const kept = m("proofread", "所以", "So each time"), machine = m("proofread", "抄的时候", "And as it copies");
  const last = m("proofread", "平均", "In the end");
  c.drawImage(ground(), 0, 0, 960, 540);
  faded(c, 1 - ease(t, kept, .5), () => divisions(c, t, m));
  faded(c, ease(t, kept, .5) * (1 - ease(t, machine, .45)), () => inherited(c, t, m));
  faded(c, ease(t, machine, .45) * (1 - ease(t, last, .49)), () => correction(c, t, m));
  faded(c, ease(t, last, .52), () => field(c, t, m));
}
