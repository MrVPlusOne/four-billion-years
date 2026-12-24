// Go into the nucleus, follow one piece out of each fold of DNA, then
// follow the letters at a join. The three colours are those of sims/vdj.
import { tr } from "../../i18n";
import { bloom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { seeded } from "../../sims/random";
import type { Moments } from "../film";
import { C, W, H, cached, camera, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { sheet, tooth } from "../membrane-art";
import { dna, dnaThread, letter } from "../molecules";
import { antibody, bCell, profile } from "./binding";
import { readingFrame } from "./cutpaste-frame";

const colours = [C.membrane, C.ok, C.energy];
const counts = [40, 23, 6];
const tips = ["round", "point", "step"] as const;
const ink = mix(C.membrane, C.ink, .44);

// newBuild is private to the site's player. Same draws, including their
// order. One stream for the three worked joins and the rest of the hundred.
const random = seeded(1722495);
const rand = (n: number) => Math.floor(n * random());
const letters = () => Array.from({ length: rand(5) }, () => "ATGC"[rand(4)]).join("");
const trials = Array.from({ length: 100 }, () => {
  const add = [letters(), letters()], cut = [rand(4), rand(4)], pick = counts.map(rand);
  const net = add.join("").length - cut[0] - cut[1];
  const [v, d, j] = pick;
  return { add, cut, pick, ok: net % 3 === 0, tip: tips[(v + d + j + add[0].length + 2 * add[1].length) % 3] };
});

// Short schematic passages, 9, 6 and 6 letters as in the figure.
const parts = [
  ["CAGGCTGAC", "GGACCT", "TTTAAT"],
  ["ACGCCACGT", "AGAACC", "GTGAAG"],
  ["GCAGGAACT", "CCTCCA", "GGGTTT"],
].map((row, i) => row.map((s, j) => s.slice(0, s.length - (trials[i].cut[j] ?? 0))));

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("cutpaste", zh, en);
  const second = at("从那一堆里", "From that pile"), join = at("接上", "It joins them");
  return {
    count: at("两万来个", "twenty thousand"), many: at("哪里写得下", "How could they"),
    enter: at("它们是临时拼的", "The keys are put together"), dna: at("DNA 里", "The DNA holds"),
    piles: at("几堆现成的零件", "a few piles"), growing: at("B 细胞长大", "As a B cell grows"),
    cut: at("剪开自己的", "cut its own"), picks: [at("从这一堆里", "From this pile"), second, lerp(second, join, .49)],
    join, seam: at("接口的地方", "and throws"), add: at("还胡乱加上", "throws in"),
    three: at("拼三次", "About two out"), bad: at("大概有两次", "the result makes"),
    scrap: at("作废", "and it's scrapped"), waste: at("浪费得很", "It's terribly wasteful"),
    left: at("可剩下的", "But of the ones"), different: at("几乎把把", "hardly any two"), frame: m("frame"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const inside = ease(t, p.enter, p.dna - p.enter + .53);
  const crowd = ease(t, Math.max(p.scrap + 2, p.waste + .28), .66);
  const close = ease(t, p.frame + .7, .9);
  const end = ease(t, Math.max(m("frame", "所以", "So it only"), m("frame", "后面的词", "and every word") + 2.51), .87);
  c.drawImage(ground("water"), 0, 0, W, H);
  faded(c, 1 - inside, () => cell(c, t, p, inside));
  faded(c, inside * (1 - close), () => {
    c.drawImage(interior(), 0, 0, W, H);
    faded(c, 1 - crowd, () => assemble(c, t, p));
    const push = ease(t, p.frame - .42, 1.79), zoom = 1 + 3.7 * push;
    faded(c, crowd, () => {
      // Centre the tip, accounting for the moving camera's magnification.
      const track = 1 - (1 - push) / zoom;
      camera(c, 480 + track * 78, 270 - track * 194, zoom, () => keys(c, t, p));
    });
  });
  faded(c, close, () => {
    c.drawImage(ground(), 0, 0, W, H);
    faded(c, 1 - ease(end, 0, .69), () => readingFrame(c, t, m));
    faded(c, end, () => hundred(c, t, m));
  });
}

function cell(c: Pen, t: number, p: Plan, enter: number) {
  c.drawImage(ground("deep"), 0, 0, W, H);
  bCell(c, -92, 495, 316, { t, alpha: .27 });
  bCell(c, 873, -74, 270, { t, alpha: .22 });
  const x = 289 + 205 * enter, y = 263 + 5 * Math.sin(t * .75);
  bCell(c, x, y, 342 + 1030 * enter ** 2, { t, tip: "point" });
  faded(c, 1 - ease(enter, 0, .42), () => {
    const count = ease(t, p.count);
    say(c, "≈ 20,000", 712, 191, { size: 64, weight: 720, color: ink, alpha: count });
    say(c, tr("基因", "genes"), 712, 254, { size: 29, weight: 600, alpha: count });
    for (let i = 0; i < 11; i++) {
      const a = ease(t, p.many + i * .11, .51);
      antibody(c, 545 + 66 * (i % 6) + 32 * Math.floor(i / 6), 338 + 75 * Math.floor(i / 6) + 6 * Math.sin(i + t),
        57, { t: t + i, alpha: a, angle: .36 * Math.sin(i * 4 + t * .5), tip: tips[i % 3] });
    }
  });
}

// The edges of the watery nucleus stay in the shot behind its DNA.
function interior() {
  return cached("inside", () => plate(W, H, q => {
    const rim = new Path2D("M-60 250C-28-142 854-217 1010 202Q1058 595 482 600Q-37 613-60 250Z");
    fill(q, rim, C.water);
    q.clip(rim);
    bloom(q, 68, 39, 340, 115, C.membrane, .17, 38);
    bloom(q, 840, 428, 255, 189, C.membrane, .16, 76);
    bloom(q, 308, 307, 459, 312, C.paper, .78, 83);
    grain(q, rim, .16);
    line(q, rim, ink, 8);
    line(q, rim, C.water, 4);
    for (const d of ["M-62 186Q28-2 283-27", "M598 562Q884 534 997 318", "M698 560Q937 478 990 363"]) {
      dnaThread(q, d, 11, { alpha: .35 });
    }
  }));
}

function assemble(c: Pen, t: number, p: Plan) {
  const piles = ease(t, p.piles, 1.32);
  faded(c, 1 - piles, () => {
    const rise = ease(t, p.enter, p.piles - p.enter + .23);
    dna(c, u => [480 + (u - .5) * lerp(402, 1180, rise), 263 + 74 * Math.sin(6 * u + .42 + .22 * t)],
      { seq: parts[0].join("").repeat(2), t, twist: 1 });
    say(c, "DNA", 480, 88, { size: 36, weight: 680, alpha: ease(t, p.dna, .36) });
  });
  const move = ease(t, p.cut + .43, p.picks[0] - p.cut);
  const read = ease(t, p.three, .94), join = ease(t, p.join, .49);
  const space = ease(t, Math.max(p.join + .71, p.seam), .53);
  faded(c, piles * (1 - join), () => library(c, t, p, move));
  const near = ease(t, p.join + .16, 1.52);
  const dim = ease(t, p.bad + .19, .42);
  const d = lerp(32 + 2 * near, 31, read), y = lerp(366 - join * 97, 111, read);
  const start = lerp(480 - d * (10.5 + 2 * space), 96, read);
  let x = start;
  for (let j = 0; j < 3; j++) {
    const seq = parts[0][j], w = d * seq.length;
    const pull = ease(t, p.picks[j] + .1, Math.min(.96, (p.picks[j + 1] ?? p.join) - p.picks[j] - .08));
    const box = slot(j, trials[0].pick[j], move);
    const dest = lerp([192, 524, 794][j], x + w / 2, join);
    const u = lerp(box.x, dest, pull), v = lerp(box.y, y, pull);
    faded(c, piles * (1 - dim), () => {
      const width = lerp(box.w, w, pull);
      band(c, j, u, v, width, lerp(box.h, d * 1.76, pull));
      faded(c, ease(pull, .8, .2), () => bases(c, seq, u - width / 2, v, width / seq.length));
    });
    x += w;
    if (j === 2) continue;
    const add = trials[0].add[j];
    for (let k = 0; k < add.length; k++) {
      const at = lerp(p.add, p.three, (j * 2 + k) * .13);
      const land = ease(t, at, Math.min(.77, (p.three - p.add) * .45));
      const a = j * 2 + k, lift = 1 - land;
      letter(c, x + (k + .5) * d + 47 * lift * Math.sin(a * 9), y - (121 + k * 30) * lift, d,
        { base: add[k], alpha: ease(t, at, .3) * (1 - dim), angle: lift * (.9 - a * .6), highlight: 1 - read });
    }
    x += d * add.length * space;
  }
  attempts(c, t, p, start, d, read);
}

// A continuous folded thread. The marked pieces are on left-to-right
// passes, so their order stays legible as they leave the folds.
function slot(j: number, i: number, move: number) {
  const n = [4, 3, 1][j], row = Math.floor(i / n), rows = Math.ceil(counts[j] / n);
  const col = row % 2 ? n - 1 - i % n : i % n;
  const x = [210, 567, 825][j] + (col - (n - 1) / 2) * [78, 69, 0][j] + 6 * Math.sin(row * 1.7 + j);
  const y = 239 - 106 * move + (row - (rows - 1) / 2) * lerp(34, 19, move);
  return { x, y, w: [65, 56, 103][j], h: 23 - 10 * move, row };
}

function library(c: Pen, t: number, p: Plan, move: number) {
  const cut = ease(t, p.cut, .82);
  const thread = new Path2D();
  thread.moveTo(-20, 78);
  let last = -20, level = 78;
  for (const [j, count] of counts.entries()) {
    for (let i = 0; i < count; i++) {
      const { x, y, w, row } = slot(j, i, move);
      const s = row % 2 ? -1 : 1, a = x - s * w / 2, b = x + s * w / 2;
      if (!i && j) {
        const gutter = [0, 415, 718][j], bottom = level + 43 - move * 17;
        thread.bezierCurveTo(last - 50, level, last - 43, bottom, last + 23, bottom);
        thread.bezierCurveTo(gutter - 12, bottom + 9, gutter, bottom - 7, gutter, bottom - 50);
        thread.bezierCurveTo(gutter, y + 37, gutter - 4, y, a, y);
      } else if (y !== level) thread.bezierCurveTo(last - s * 28, level, a - s * 28, y, a, y);
      else thread.lineTo(a, y);
      if (i === trials[0].pick[j] && cut) thread.moveTo(b, y);
      else thread.lineTo(b, y);
      last = b; level = y;
    }
  }
  thread.bezierCurveTo(last - 80, level + 81, 897, level + 73, 980, level);
  const approach = ease(t, p.growing, .9);
  dnaThread(c, thread, 8 - 3 * move, { t, alpha: .77 - .56 * cut });
  for (const [j, count] of counts.entries()) {
    const dim = ease(t, p.picks[j], .86);
    for (let i = 0; i < count; i++) {
      const { x, y, w, h } = slot(j, i, move);
      if (i !== trials[0].pick[j]) {
        faded(c, 1 - .21 * approach - .44 * cut - .13 * dim, () => band(c, j, x, y, w, h));
        continue;
      }
      const mark = ease(t, p.cut + j * .21, .49);
      for (const side of [-1, 1]) {
        const u = x + side * (w / 2 + 4);
        const slash = `M${u - 4} ${y + 15}l8-30`;
        faded(c, 1 - dim, () => {
          drawn(c, slash, 32, mark, C.paper, 8);
          drawn(c, slash, 32, mark, C.ink, 3);
        });
      }
    }
  }
}

function band(c: Pen, j: number, x: number, y: number, w: number, h: number) {
  const colour = colours[j];
  const tile = cached("piece" + j, () => plate(180, 42, q => {
    const shape = new Path2D();
    shape.roundRect(1, 1, 178, 40, 6);
    fill(q, shape, mix(colour, C.paper, .29));
    q.clip(shape);
    bloom(q, 36, 5, 78, 31, colour, .86, 35 + j);
    bloom(q, 162, 37, 99, 26, C.ink, .29, 45);
    grain(q, shape, .88);
    for (let k = 5; k < 177; k += 7) line(q, `M${k} 42l6-12`, wash(C.ink, .56), 1.3);
    line(q, shape, mix(colour, C.ink, .61), 4);
    line(q, "M8 5H173", wash(C.paper, .53), 1);
  }));
  c.drawImage(tile, x - w / 2, y - h / 2, w, h);
}

function bases(c: Pen, seq: string, x: number, y: number, d: number) {
  for (let i = 0; i < seq.length; i++) letter(c, x + (i + .5) * d, y, d, { base: seq[i] });
}

function attempts(c: Pen, t: number, p: Plan, start: number, d: number, read: number) {
  if (!read) return;
  for (const [i, trial] of trials.slice(0, 3).entries()) {
    const v = 111 + 143 * i;
    const show = i ? ease(t, p.three + .22 * i, .5) : ease(t, p.bad + .19, .42);
    const fold = ease(t, i === 2 ? p.scrap : p.bad + .28 + .31 * i, .92);
    const w = (parts[i].join("").length + trial.add.join("").length) * d;
    faded(c, show, () => {
      c.translate(lerp(start + w / 2, 480, fold), v);
      if (trial.ok) {
        faded(c, 1 - fold, () => {
          c.scale(1 - .9 * fold, 1 - .6 * fold);
          let x = -.5 * w;
          for (const [j, seq] of parts[i].entries()) {
            const span = d * seq.length;
            band(c, j, x + span / 2, 0, span, 54);
            bases(c, seq, x, 0, d);
            x += span;
            if (j === 2) break;
            bases(c, trial.add[j], x, 0, d);
            x += trial.add[j].length * d;
          }
        });
        antibody(c, 0, 0, 95 + 53 * fold, { t, tip: trial.tip, alpha: ease(fold, .42, .58) });
        return;
      }
      // Fold the same three strips back and forth into a scrap of paper.
      const radius = lerp(w / 2, 42, fold);
      for (let j = 0; j < 12; j++) {
        const sign = j % 2 ? 1 : -1;
        const x = radius * ((j + .5) / 6 - 1);
        c.save();
        c.translate(x, fold * (13 * Math.sin(5 * j + i) + 7 * sign));
        c.rotate(sign * fold * (1.4 + .65 * Math.sin(j * 11)));
        band(c, Math.floor(j / 4), 0, 0, radius / 6 + 1 + fold * 18, 54);
        c.restore();
      }
    });
  }
}

function keys(c: Pen, t: number, p: Plan) {
  const go = ease(t, Math.max(p.left, p.scrap + 2.72), .76);
  const show = ease(t, p.different, .73);
  // Alternate high and low destinations. Each surviving key moves less
  // than a column, so the six never have to pass through one another.
  const successes = trials.filter(b => b.ok);
  for (let i = 0; i < 18; i++) {
    const col = i % 6, row = Math.floor(i / 6);
    const x = 105 + 150 * col, y = 111 + 145 * row;
    if (row !== [0, 2, 1, 2, 0, 1][col]) {
      faded(c, 1 - go, () => broken(c, x, y + 20 * go, 2.7));
      continue;
    }
    const j = Math.floor(col / 2), index = j + 3 * (col % 2);
    const a = lerp(x, 182 + 298 * j, go), b = lerp(y, 145 + 222 * (col % 2), go);
    const tau = t + col, angle = .13 * Math.sin(col * 17 + t * .61), size = 115 + 79 * go;
    const { tip, pick } = successes[index];
    c.save();
    c.translate(a, b + 4 * Math.sin(tau));
    c.rotate(angle);
    antibody(c, 0, 0, size, { t: tau, tip });
    // Stain just the variable domains. Both binding faces on a molecule
    // have the same outline and the same pair of identifying marks.
    faded(c, show, () => {
      c.scale(size / 100, size / 100);
      for (const side of [-1, 1]) {
        c.save();
        c.translate(7 * side, -3);
        c.rotate(side * (.73 + .052 * Math.sin(tau * 1.4 + side)));
        c.translate(0, -51);
        sheet(c, "tip-" + index, [-18, -6, 18, 23], (q, pen) => {
          const face = new Path2D(profile[tip] + "Q17 9 12 20Q5 23 0 19Q-5 23-12 20Q-17 9-14-3Z");
          const pigment = colours[pick[2] % 3];
          fill(q, face, mix(pigment, C.paper, .33));
          q.save();
          q.clip(face);
          bloom(q, 6, 3, 14, 12, pigment, .78, 17);
          bloom(q, 9, 9, 7, 5, C.ink, .26, 22);
          tooth(q, face, .57, .16);
          q.restore();
          line(q, face, ink, Math.min(.96, pen(1.48)));
          for (let k = 0; k <= pick[0] % 3; k++) line(q, `M${-7 + k * 5} 17l2-5`, C.paper, 1.12);
        });
        c.restore();
      }
    });
    c.restore();
  }
}

function broken(c: Pen, x: number, y: number, s: number) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  for (let j = 0; j < 6; j++) {
    c.rotate(2.36);
    band(c, j % 3, 4, 0, 14, 23);
  }
  c.restore();
}

function hundred(c: Pen, t: number, m: Moments) {
  const lineUp = m("frame", "大概只有一次", "about one time");
  for (const [i, trial] of trials.entries()) {
    const x = 70 + 55 * (i % 10), y = 56 + 45 * Math.floor(i / 10);
    const show = ease(t, lineUp - .68 + .005 * i, .58);
    if (trial.ok) antibody(c, x, y, 41, { t: t + i, angle: .15 * Math.sin(i), tip: trial.tip, alpha: .42 + .58 * show });
    else faded(c, .58 - .35 * show, () => broken(c, x, y, .92));
  }
  const yes = ease(t, lineUp, .5);
  antibody(c, 751, 190, 217, { t, tip: trials[2].tip, alpha: yes });
  say(c, "≈ 1/3", 751, 373, { size: 64, color: ink, weight: 720, alpha: yes, halo: false });
}
