// A word, its three neighbours and the dictionary they come from.
import { tr } from "../../i18n";
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { arrow } from "../../sims/lib";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { aminoAcid, chain, dna, letter, ribosome, slip } from "../molecules";
import { capillary, redBloodCell } from "../cells";

const blue = mix(C.membrane, C.ink, .4);
const bases = "GACU";
// Rows share two letters. Reading across changes only the third, in GACU order.
const rows = [
  ["GA", "EEDD"], ["GG", "GGGG"], ["GC", "AAAA"], ["GU", "VVVV"],
  ["CA", "QQHH"], ["CG", "RRRR"], ["CC", "PPPP"], ["CU", "LLLL"],
  ["AA", "KKNN"], ["AG", "RRSS"], ["AC", "TTTT"], ["AU", "MIII"],
  ["UA", "**YY"], ["UG", "W*CC"], ["UC", "SSSS"], ["UU", "LLFF"],
];

export function paint(c: Pen, t: number, m: Moments) {
  if (t >= m("sickle")) return blood(c, t, m);
  c.drawImage(ground(), 0, 0, W, H);
  const chart = m("forgiving", "整本字典里", "The whole dictionary");
  if (t < chart + .7) faded(c, 1 - ease(t, chart, .65), () => neighbours(c, t, m));
  faded(c, ease(t, chart, .65), () => dictionary(c, t, m));
}

// ---------- The spelling on the slip ----------

function charge(c: Pen, x: number, y: number, r: number, kind: string, strength: number) {
  const pool = cached("negative", () => plate(200, 200, p => {
    bloom(p, 100, 100, 70, 63, C.membrane, .24, 83);
    bloom(p, 94, 100, 62, 57, C.membrane, .26, 19);
  }));
  faded(c, strength, () => c.drawImage(pool, x - 2 * r, y - 2 * r, 4 * r, 4 * r));
  aminoAcid(c, x, y, r, { kind });
}

// Three identical paper hoods. Nothing of the colour or shape underneath shows.
function hood(c: Pen, x: number, y: number, opening: number) {
  const tile = cached("hood", () => plate(120, 120, p => {
    const d = new Path2D("M7 108Q16 86 16 55C16 1 103 3 104 53Q105 92 113 108Q107 112 60 112Q16 112 7 108Z");
    fill(p, d, mix(C.paper, C.machine, .19));
    p.save();
    p.clip(d);
    bloom(p, 91, 84, 33, 56, C.machine, .38, 37);
    bloom(p, 33, 45, 27, 36, C.card, .74, 42);
    for (let i = 0; i < 8; i++) line(p, `M${73 + i * 5} 112q-6 -9 -3 ${-16 - i * 7}`, wash(C.ink, .58), .8);
    grain(p, d, .64);
    p.restore();
    line(p, d, C.inkSoft, 1.8);
    line(p, "M11 101Q52 108 109 101", C.machine, 1.4);
    say(p, "?", 58, 63, { size: 49, weight: 650, color: C.inkSoft, halo: false });
  }));
  faded(c, 1 - opening, () => {
    c.translate(x + 30 * opening, y - 79 * opening);
    c.rotate(.28 * opening);
    c.drawImage(tile, -60, -60, 120, 120);
  });
}

function neighbours(c: Pen, t: number, m: Moments) {
  const wrong = m("typo", "写错了一个字母", "a wrong letter");
  const take = m("typo", "拿 GAA", "Take G A A"), call = m("typo", "它叫来的这颗珠子", "The bead it calls for");
  const minus = m("typo", "带一点负电", "a negative charge"), last = m("typo", "最后这个 A", "Now swap");
  const three = m("typo", "另外三个字母", "one of the other three");
  const show = m("forgiving"), same = m("forgiving", "还是原来那颗", "the very same bead");
  const two = m("forgiving", "另外两种", "The other two"), short = m("forgiving", "只是短了一点", "a bit shorter");
  const both = m("forgiving", "也带负电", "but still negative");
  const example = ease(t, take, .84), pair = ease(t, call, .92);
  const small = ease(t, Math.max(last, three - 1.16), 1.48);
  const opened = ease(t, show + .26, .83);
  // Let the choices fade before the rightmost answer crosses their place.
  // The stage itself returns the picture by 212 units in the first .6 s.
  c.translate(212 * (ease(t, show + .04, .79) - ease(t, show - .1, .6)), 0);
  if (example < 1) {
    const flat = ease(t, m("typo") + .35, wrong - m("typo"));
    const p = lerp(78, 103, flat);
    faded(c, 1 - example, () => {
      dna(c, [[480 - 7.5 * p, 268], [480 + 7.5 * p, 268]], {
        seq: "CATCTGGAAGGCTAT", twist: 1 - flat, t, mark: (i, row) => i === 8 && !row ? { highlight: ease(t, wrong) } : {},
      });
      ring(c, 480 + p, 207, 56, 75, ease(t, wrong, .6));
    });
  }
  const p = lerp(lerp(103, 145, example), 65, small);
  const x = 480 - 194 * pair + 91 * small, y = 207 + 42 * example - 129 * small + 2 * Math.sin(1.6 * t);
  const lift = during(t, last, three + 1.4, .58);
  faded(c, example, () => {
    slip(c, [[x - p * 1.5, y], [x + p * 1.5, y]], { seq: "GA-" });
    letter(c, x + p + 6 * lift, y - p * .54 * lift, p, { base: "A", up: true, angle: .14 * lift });
  });
  const bx = x + lerp(475, 215, small), by = y + 2 * Math.sin(2.1 * t);
  faded(c, ease(pair, .26, .7), () => {
    arrow(c, x + 1.93 * p, y, bx - .96 * p, y, C.inkSoft, lerp(3.2, 2, small));
    charge(c, bx, by, .89 * p, "E", ease(t, minus) * (.82 + .15 * Math.sin(2 * t)));
  });

  for (let i = 0; i < 3; i++) {
    const enter = ease(t, three + i * .19, .65), open = ease(t, show + i * .08, .55);
    const a = lerp(461, 480, opened) + (i - 1) * lerp(146, 263, opened);
    const b = lerp(249, 233, opened) + (1 - enter) * 16;
    const pitch = lerp(37, 56, opened), r = lerp(46, 67, opened);
    const focus = i ? ease(t, two) : during(t, same, two + .4);
    const shorter = i ? ease(t, short) : 0;
    const py = 399 + 1.5 * Math.sin(1.6 * t + i) - 9 * shorter;
    const dim = i ? during(t, same, two + .5) : ease(t, two) * (1 - ease(t, short));
    faded(c, enter * (1 - .45 * dim), () => {
      slip(c, [[a - 1.5 * pitch, b], [a + 1.5 * pitch, b]], { seq: "GA" + "GCU"[i], mark: j => j === 2 ? { highlight: 1 } : {} });
      arrow(c, a, b + 1.04 * pitch, a, py - r - 3, C.inkSoft, 1.9);
      faded(c, open, () => charge(c, a, py, r * (1 - .11 * shorter), i ? "D" : "E",
        .54 + .38 * focus + (i ? .25 * during(t, both, both + 1.3) : 0)));
      if (open < 1) hood(c, a, py, open);
    });
  }
  faded(c, 1 - ease(t, two), () => {
    ring(c, bx, by, 66, 57, ease(t, same, .55), blue);
    ring(c, 217, 399, 76, 62, ease(t, same + .22, .55), blue);
  });
  const cousins = ease(t, m("forgiving", "它的近亲", "its close cousin"));
  faded(c, 1 - ease(t, short), () => {
    for (const x of [480, 743]) ring(c, x, 399, 63, 60, cousins, blue);
  });
  const shorter = ease(t, short, .5);
  faded(c, shorter, () => {
    c.setLineDash([6, 7]);
    line(c, "M142 458H819", blue, 1.5);
    line(c, "M409 440H819", blue, 1.5);
  });
}

// ---------- The 64 words ----------

function bead(c: Pen, x: number, y: number, kind: string, r: number) {
  if (kind !== "*") return aminoAcid(c, x, y, r, { kind });
  c.fillStyle = C.ink;
  c.fillRect(x - r * .57, y - r * .57, r * 1.14, r * 1.14);
}

function dictionary(c: Pen, t: number, m: Moments) {
  const third = m("forgiving", "第三个字母", "the third letter");
  const same = m("forgiving", "常常还是原来那颗珠子", "often you get the same bead");
  const similar = m("forgiving", "就是跟它差不多的", "one that's a lot like it");
  const ask = m("forgiving", "到底有多不怕错", "how forgiving");
  const year = m("forgiving", "一九九八年", "In nineteen ninety-eight");
  const create = m("forgiving", "让电脑", "a computer make up");
  const shrink = ease(t, year, Math.max(1.72, create - year)), wave = (t - same) / (similar - same);
  const labels = 1 - ease(shrink, 0, .36);
  const like = during(t, similar, ask + .4, .45);
  if (shrink > 0) wall(c, t, m, create, shrink);
  c.save();
  c.translate(480 - 237 * shrink, 262 - 2 * shrink);
  c.scale(1 - .36 * shrink, 1 - .36 * shrink);
  for (let half = 0; half < 2; half++) {
    const x = lerp(-287 + 439 * half, -256 + 296 * half, shrink);
    faded(c, labels, () => {
      for (let j = 0; j < 4; j++) {
        const k = during(t, third + j * .24, same + .7 + j * .24);
        letter(c, x + j * 72, -202, 34, { up: true, base: bases[j], highlight: k });
      }
    });
    rows.slice(half * 8, half * 8 + 8).forEach(([prefix, set], i) => {
      const y = -144 + i * 47 - 20 * shrink;
      const keep = ease(wave, (i + half * 2) * .057, .26);
      const related = ["GA", "AU", "UU"].includes(prefix);
      // Start with the four words we have just seen. Bring the other rows up
      // around them. Later pick out three pairs of different but similar beads.
      const rest = prefix === "GA" ? 1 : .23 + .77 * ease(t, third - 1.68 + i * .08, .86);
      c.save();
      c.globalAlpha *= rest * (related ? 1 : 1 - .67 * like);
      faded(c, labels, () => {
        for (let j = 0; j < 2; j++) letter(c, x - 109 + 35 * j, y, 31, { base: prefix[j], up: true });
      });
      for (let j = 0; j < 4; j++) {
        const a = x + j * 72;
        const next = set[j + 1], match = next === set[j] && set[j] !== "*";
        const cousin = related && j === (prefix === "AU" ? 0 : 1);
        if (match || cousin) {
          const u = match ? keep : like;
          drawn(c, `M${a} ${y}h72`, 72, u, wash(match ? C.ok : C.membrane, match ? .28 : .58), 29);
          drawn(c, `M${a + 12} ${y}h48`, 48, u, match ? C.ok : C.membrane, 2.3);
        }
      }
      for (let j = 0; j < 4; j++) bead(c, x + j * 72, y, set[j], 21);
      c.restore();
    });
  }
  c.restore();
  const yearShown = ease(shrink, .44, .52);
  say(c, tr("1998 年", "1998"), 243, 66, { size: 42, weight: 640, alpha: yearShown * (1 - .24 * ease(t, create + 1.5)) });
}

// A picture of the published comparison, not a simulation of its scoring.
// Shuffle the assignments to amino acids, keeping synonym groups and stops intact.
function wall(c: Pen, t: number, m: Moments, create: number, shrink: number) {
  const count = m("forgiving", "一百万本", "a million fake dictionaries");
  const compare = m("forgiving", "一本一本地比", "compared them one by one");
  const measure = m("forgiving", "按他们的算法", "By their measure");
  const found = m("forgiving", "只找到一本", "only one of the million");
  // Smaller pages recede into the distance. The marked one is in row 16.
  const centre = 703;
  const top = (i: number) => 10 * i + .4 * i * i;
  const y = top(16), step = top(17) - y;
  const charts = cached("dictionaries", () => plate(576, H, p => {
    p.drawImage(ground("night"), 0, 0, W, H);
    const random = brushRandom(1221);
    const types = [..."AVILMFWSTNQYKRDEGPCH"];
    const inks = types.map(k => "AVILMFW".includes(k) ? C.oil :
      "DE".includes(k) ? C.selfish : "STNQYKR".includes(k) ? C.membrane : C.machine);
    const keys = rows.map(([, set]) => [...set].map(k => types.indexOf(k)));
    p.translate(centre - 384, 0);
    for (let i = 0; i < 27; i++) {
      const h = top(i + 1) - top(i);
      for (let j = -Math.ceil(320 / h); j <= Math.ceil(262 / h); j++) {
        for (let n = inks.length - 1; n > 0; n--) {
          const pick = Math.floor(random() * (n + 1));
          [inks[pick], inks[n]] = [inks[n], inks[pick]];
        }
        p.save();
        p.translate(j * h * 1.1, top(i));
        p.scale(h / 30, h / 30);
        p.fillStyle = C.paper;
        p.fillRect(-15, 1, 30, 27);
        keys.forEach((set, row) => set.forEach((k, col) => {
          p.fillStyle = inks[k] ?? C.ink;
          p.fillRect(-13 + (row >> 3) * 14 + col * 3, 3 + row % 8 * 3, 2.6, 2.6);
        }));
        p.restore();
      }
    }
    grain(p, new Path2D("M-319 0H257V540H-319Z"), .52);
  }));
  const scanning = clamp((t - compare) / (measure - compare));
  const seen = ease(t, found, .48), made = ease(t, create, 1.1);
  faded(c, made, () => {
    c.drawImage(charts, 384, 0, 576, H);
    c.fillStyle = wash(C.ink, .3 + .13 * ease(t, measure) + .25 * seen);
    c.fillRect(384, 0, 576, H);
    faded(c, Math.sin(Math.PI * scanning), () => {
      c.beginPath();
      c.rect(384, lerp(-60, 540, scanning), 576, 60);
      c.clip();
      c.drawImage(charts, 384, 0, 576, H);
    });
    faded(c, ease(t, count), () => {
      patch(c, centre, 100, 338, 115);
      say(c, tr("假字典", "Fake dictionaries"), centre, 72, { size: 24, weight: 580 });
      say(c, "1,000,000", centre, 121, { size: 54, weight: 750 });
    });
    faded(c, seen, () => {
      const k = charts.width / 576, side = step * (1 + 1.72 * seen);
      const cy = y + step / 2;
      bloom(c, centre, cy, 64, 59, C.energy, .38, 11);
      c.drawImage(charts, (centre - 384 - step * .5) * k, y * k, step * k, step * k,
        centre - side / 2, cy - side / 2, side, side);
      ring(c, centre, cy, 51, 48, seen, C.energy);
      patch(c, centre, 406, 264, 112);
      say(c, "1", centre, 384, { size: 58, weight: 750, color: blue });
      say(c, tr("更不怕错", "More forgiving"), centre, 431, { size: 25, weight: 600 });
    });
  });
  const book = cached("book", () => plate(478, 330, p => {
    p.translate(239, 168);
    for (const sign of [-1, 1]) {
      p.save();
      p.scale(sign, 1);
      const page = new Path2D("M0-133Q88-164 222-139L224 127Q132 106 0 140Z");
      for (let i = 4; i >= 0; i--) {
        p.save();
        p.translate(i * 1.8, i * 3);
        fill(p, page, i ? mix(C.paper, C.energy, .29) : C.paper);
        line(p, page, C.inkSoft, i ? 1 : 2.1);
        p.restore();
      }
      p.clip(page);
      bloom(p, 0, 0, 24, 175, C.machine, .24, 9);
      bloom(p, 231, 13, 35, 167, C.energy, .13, 13);
      grain(p, page, .22);
      p.restore();
    }
  }));
  faded(c, ease(shrink, .66, .34), () => c.drawImage(book, 4, 99, 478, 330));
  say(c, tr("真的字典", "The real dictionary"), 243, 455, { size: 28, weight: 630, alpha: ease(t, create) });
}

function patch(c: Pen, x: number, y: number, w: number, h: number) {
  const tag = cached(`paper-${w}`, () => plate(w + 40, h + 32, p => {
    const d = new Path2D();
    d.roundRect(20, 16, w, h, 9);
    for (let i = 8; i > 0; i--) line(p, d, wash(C.paper, .2), i * 3);
    fill(p, d, C.paper);
    grain(p, d, .23);
  }));
  c.drawImage(tag, x - w / 2 - 20, y - h / 2 - 16, w + 40, h + 32);
}

// ---------- One wrong letter in haemoglobin ----------

function blood(c: Pen, t: number, m: Moments) {
  const recipe = m("sickle", "有一种蛋白质", "There's one protein");
  const change = m("sickle", "写错一个字母", "a single wrong letter");
  const round = m("sickle", "圆圆软软", "a soft, round");
  const hard = m("sickle", "变成一把", "into a stiff");
  const tiny = m("sickle", "这么小的一处错", "such a tiny mistake");
  const string = m("sickle", "这跟蛋白质折好以后", "It has to do with how proteins");
  const machine = m("sickle", "而眼前这台机器里", "there's one more surprise");
  const stiff = ease(t, hard, 1.12), out = ease(t, string, .7), back = ease(t, machine, 1.55);
  c.drawImage(ground("water"), 0, 0, W, H);
  faded(c, 1 - out, () => {
    // The camera follows one disc through the narrow part of the vessel.
    const progress = clamp((t - m("sickle") - .23) / (recipe + .82 - m("sickle")));
    const journey = .8 * progress + .2 * ease(progress, 0, 1);
    const centre = 87 * ease(t, round, 1.5);
    const x = lerp(216, 591, journey) - centre;
    const y = 323 + Math.sin(1.6 * t) * 2 * (1 - stiff);
    const neck = lerp(648, 138, journey) - centre;
    const squeeze = 1 - ease(Math.abs(x - neck), 167, 222);
    const angle = (.10 * Math.sin(t) - .12) * (1 - squeeze) * (1 - stiff) - .22 * stiff;
    faded(c, 1 - ease(t, round, .93), () => {
      c.translate(neck, 323);
      capillary(c, u => [u * 1640 - 680, 0], u => lerp(139, 318, ease(Math.abs(u * 1640 - 680), 50, 149)), { t });
    });
    faded(c, stiff, () => {
      c.drawImage(ground("deep"), 0, 0, W, H);
      for (const [cx, cy, size, tilt] of [[-6, 346, 304, .49], [973, 228, 242, -.37], [765, 555, 296, -.21]]) {
        redBloodCell(c, cx + 24 * Math.sin(.4 * t + tilt * 7), cy, size, { angle: tilt, alpha: .35, t });
      }
    });
    // Messenger RNA, codons flanking the beta-6 glutamate. The middle A turns
    // over to U. The bead called for changes from glutamate to valine.
    const flip = ease(t, change, .84);
    const visible = ease(t, recipe);
    faded(c, visible, () => {
      c.drawImage(cached("strip-wash", () => plate(W, 164, p => {
        bloom(p, 421, 76, 349, 61, C.water, .71, 13);
        bloom(p, 708, 81, 177, 53, C.water, .69, 23);
      })), 0, 0, W, 164);
    });
    redBloodCell(c, x - 24 * stiff, y - 10 * stiff, 346 + 106 * ease(t, round + .66, 1.63), { t, angle, squeeze, sickle: stiff });
    faded(c, visible, () => {
      const px = 401, py = 71;
      slip(c, [[158, py], [644, py]], { seq: "CCUG-GGAG", grouped: 1, mark: i => i < 3 || i > 5 ? { missing: .48 } : {} });
      c.save();
      c.translate(px, py);
      c.scale(1, Math.abs(Math.cos(Math.PI * flip)));
      letter(c, 0, 0, 50, { base: flip < .5 ? "A" : "U", up: true });
      c.restore();
      ring(c, px, py, 26, 41, ease(t, change) * (1 - ease(t, hard)), C.selfish);
      ring(c, px, py, 26, 41, ease(t, tiny), C.selfish);
      arrow(c, 677, py, 720, py, C.ink, 2);
      const swap = ease(t, change + .66, .58);
      aminoAcid(c, 788, py, 58, { kind: "E", alpha: 1 - swap });
      aminoAcid(c, 788, py, 58, { kind: "V", alpha: swap });
    });
  });

  // A section of the mature beta chain. Let one end turn back on itself,
  // keeping each bond the same length. Leave the rest trailing in the water.
  faded(c, out * (1 - ease(t, machine, .62)), () => {
    const tuck = ease(t, string + .78, 2.27);
    const angles = [5.06, 3.73, 2.6, 1.85, 1.03, .38, -.29, -.92, -1.5, -2.1, -2.18, -1.22, -.42, .12, .66, .95, .71, .12];
    const path: [number, number][] = [[0, 0]];
    const size = 49 + 17 * ease(tuck, .4, .6);
    for (const [i, target] of angles.entries()) {
      const [x, y] = path[i];
      const a = lerp(.7 * Math.cos(.66 * i - t) + .12, target + .041 * Math.sin(t * 1.3 + i), tuck);
      path.push([x + size * Math.cos(a), y + size * Math.sin(a)]);
    }
    const mid = (a: number[]) => (Math.min(...a) + Math.max(...a)) / 2;
    c.translate(480 - mid(path.map(q => q[0])), 257 - mid(path.map(q => q[1])) - 50 * back);
    chain(c, path, size * .49, { seq: "VHLTPVEKSAVTALWGKVN" });
  });
  // Back outside the machine. The next question is still a secret.
  faded(c, ease(t, machine + .2, .63), () => {
    const closer = ease(t, machine + 1.5, Math.max(1.7, m.end("sickle") - machine - 1.5));
    ribosome(c, 480, 406 + 145 * (1 - back) + 8 * closer, 430 + 61 * closer, {
      t, seq: "AUGGUGCACCUGACUCCUGUGGAGAAGUCU", codon: 4,
    });
  });
}
