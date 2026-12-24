// The same break, twice. Both bases leave together. The reading windows
// below the ladder follow the upper strand, with that one letter gone.
import { lang, tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell } from "../cells";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { story } from "../letters/frame-story";
import { aminoAcid, chain, dna, dnaThread } from "../molecules";
import { cutter } from "./cas9";
import { lobe } from "../molecules-art";

// The five triplets and the lost C from dna-repair. Losing it puts TGA
// in the third window. Here the alternative changes just one letter.
const gene = "ATGCCTCTGAATGGC", cut = 6;
const fixed = gene.slice(0, cut) + "G" + gene.slice(cut + 1);
const blue = mix(C.membrane, C.ink, .37), red = mix(C.selfish, C.ink, .18), green = mix(C.ok, C.ink, .29);

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("mend", zh, en);
  const shift = at("三个一组", "in threes") - .65;
  // Leave a beat to see the changed words and the dark lamp. The two
  // narrations leave different amounts of room before the next thought.
  const memory = Math.max(at("第四集里", "Remember the sentence") + .35, shift + .64 + 1.5);
  const again = at("另一种修法", "The other way");
  return {
    start: m("mend"), enter: at("送进我们自己的细胞", "put these scissors"), look: at("不就能改", "Couldn't we change"),
    scissors: at("可剪刀", "But all the scissors"), snip: at("只管剪", "is cut"),
    mend: at("动手修的", "The mending"), grip: at("最常见的修法", "Most often"),
    pull: at("是赶紧把", "it just joins"), rush: at("接得急", "And in the rush"),
    loss: at("丢掉一两个", "gets lost"), read: at("细胞读字母", "A cell reads"),
    shift, memory,
    slip: at("错开一个字", "Slip by one"), nonsense: at("后面就全乱了", "and everything after it"),
    gene: at("这个基因", "So as a rule"), protein: at("多半就造不出", "can't make a working protein"),
    again, beside: at("放一段", "a correct piece"),
    copy: at("让细胞照着抄", "and let the cell copy"), fix: at("把错字改过来", "so that the mistake"),
    better: at("这个办法更好", "That's better"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const close = ease(t, p.look - .46, 1.68), paper = during(t, p.loss, p.again + .68, .85);
  const book = ease(t, p.memory, .53), result = ease(t, p.gene, .58), again = ease(t, p.again, .59);
  c.drawImage(cached("nucleoplasm", () => plate(W, H, q => {
    q.drawImage(ground("water"), 0, 0, W, H);
    const random = brushRandom(153);
    bloom(q, 76, 29, 208, 188, C.membrane, .13, 76);
    bloom(q, 905, 498, 310, 175, C.machine, .15, 44);
    bloom(q, 945, 410, 139, 106, C.membrane, .11, 8);
    for (let i = 0; i < 450; i++) {
      const x = W * random(), y = H * random();
      const k = Math.abs(y - H / 2) / H * Math.abs(x - W / 2) / W;
      dot(q, x, y, .62 + 3 * random() ** 5, wash(i % 3 ? C.card : blue, k * 1.27));
    }
    grain(q, new Path2D("M0 0H960V540H0Z"), .16);
  })), 0, 0, W, H);
  faded(c, paper, () => c.drawImage(ground(), 0, 0, W, H));
  faded(c, 1 - paper, () => {
    dnaThread(c, "M-50 108Q72 116 111 3T362-68", 17, { t, alpha: .12 });
    dnaThread(c, "M673 590C701 464 942 514 986 388", 26, { t, alpha: .12 });
  });
  faded(c, 1 - close, () => {
    const enter = Math.max(p.start, p.enter - .3);
    const size = 497 + 1190 * close, cx = 632 - 152 * close;
    animalCell(c, cx, 260, size, { t });
    for (let i = 0; i < 28; i++) {
      const u = ease(t, enter + (i % 9) * .05, Math.max(1, p.look - enter - .34));
      const x = lerp(141 + 56 * Math.sin(i * 57), cx + size * .107 * Math.sin(i * 41), u);
      const y = 260 + (46 + 32 * u) * Math.cos(2.36 * i + .63 * t) - 62 * Math.sin(u * Math.PI);
      dot(c, x, y, 6.4 + 1.6 * Math.sin(i), blue);
      dot(c, x, y, 3, C.energy);
    }
    say(c, "Cas9", 143, 356, { size: 32, weight: 640, alpha: 1 - ease(t, enter, .74) });
  });
  faded(c, close * (1 - book), () => join(c, t, p));
  faded(c, book * (1 - result), () => {
    const span = p.slip - p.memory;
    const read = [0, .12, .23, .37].map(k => p.memory + k * span);
    story(c, t, read, lang() === "en" ? 0 : ease(t, p.slip + .23, .75), 0);
  });

  const lose = ease(t, p.shift, .64);
  const row = ease(t, p.loss + .81, .32) * (1 - during(t, p.memory, p.gene + .51, .24));
  faded(c, row * (1 - again), () => {
    windows(c, gene, cut, lose, ease(t, p.read, .51), result);
  });
  faded(c, during(t, p.memory + .24, p.gene + .27, .26), () => {
    const s = tr("大熊猫吃竹子喝泉水晒太阳", "THEFATCATSAWTHEBIGREDDOG");
    const slide = ease(t, p.slip + .29, clamp(p.nonsense - p.slip - .31, .59, .8));
    windows(c, s, 3, slide, 1, 0, t - p.slip);
  });
  faded(c, result * (1 - again), () => broken(c, t, p));
  faded(c, again, () => copy(c, t, p));
}

// Each little green clamp rides on one end as the two sides meet.
function grip(c: Pen, x: number, y: number, side: number, close: number) {
  c.save();
  c.translate(x, y);
  c.scale(1, -side);
  c.translate(0, 18 * close);
  lobe(c, "repair-clamp", "M-52 16Q-58-29-29-33Q-8-41 24-34Q55-35 51 6L43 34Q30 47 21 23L18 1Q2-8-20 2L-24 24Q-34 44-48 28Z",
    [-56, -40, 54, 41], 22, C.ok, "M-42 12Q-45-23-27-22Q0-29 27-18Q42-10 39 5");
  c.restore();
}

function join(c: Pen, t: number, p: Plan) {
  const snip = ease(t, p.snip + .12, .63), lift = ease(t, p.snip + .27, .76);
  const pull = ease(t, p.pull, 1.23), seal = ease(t, p.loss + .46, .43);
  const open = snip * (1 - pull), gap = (73 + 4 * Math.sin(t * 1.4)) * open + 9 * (snip - seal);
  const wide = ease(t, p.loss - .37, 1.55);
  const pitch = lerp(61, 54, wide), x = 480 - 81 * wide, y = 312 - 65 * lift - 97 * wide;
  const tip = open * (21 + Math.sin(t * 2) * 3);
  const left = x - gap, right = x + gap;
  const dim = ease(t, p.loss + .45, .83);
  dna(c, [[left - pitch * 10, y - tip], [left, y - tip]], {
    seq: "AGTC" + gene.slice(0, cut), mark: (i, row) => ({ missing: dim * (i < 4 ? .83 : row * .32) }),
  });
  const tail = gene.slice(cut + 1) + "TAC";
  const start = right + (1 - seal) * pitch;
  dna(c, [[start, y + tip], [start + tail.length * pitch, y + tip]], {
    seq: tail, mark: (i, row) => ({ missing: dim * (i >= 8 ? .83 : row * .32) }),
  });
  const detach = ease(t, p.loss, .42), mark = ease(t, p.rush, .43);
  faded(c, 1 - ease(detach, .69, .31), () => {
    c.translate(right + pitch / 2, y + tip + 325 * detach);
    c.rotate(-.25 * detach);
    dna(c, [[-pitch / 2, 0], [pitch / 2, 0]], { seq: gene[cut] });
    faded(c, mark, () => {
      tile(c, 0, -.59 * pitch, pitch, gene[cut], red);
      tile(c, 0, .59 * pitch, pitch, "G", red);
    });
  });
  const land = ease(t, p.scissors, .56);
  faded(c, 1 - lift, () => cutter(c, x, 123 + 12 * land - 160 * lift, 494, {
    seq: gene.slice(cut - 3, cut + 3),
    bite: during(t, p.snip - .14, p.snip + .77, .34),
  }));
  const grab = ease(t, p.mend, Math.min(1.34, p.grip - p.mend + .42));
  const free = ease(t, p.loss - .34, .59), distance = 1 - grab + free;
  faded(c, grab * (1 - free), () => {
    for (const side of [-1, 1]) {
      grip(c, x + side * (gap + pitch * .91), y + side * (pitch * 1.7 + tip + 132 * distance), side, ease(t, p.grip));
    }
  });
  faded(c, during(t, p.grip, p.pull + 1.62, .54), () => {
    line(c, `M${left - 45} ${y - tip - 110}L${left + 12} 73H596`, C.inkSoft, 2);
    say(c, tr("修复蛋白", "Repair proteins"), 611, 73, { align: "left", size: 26, weight: 630, color: green });
  });
}

function tile(c: Pen, x: number, y: number, size: number, base: string, color: string) {
  const card = new Path2D();
  card.roundRect(x - size * .43, y - size * .52, size * .86, size * 1.04, 7);
  fill(c, card, color);
  line(c, card, C.card, 2);
  say(c, base, x, y + 1, { size: size * .72, weight: 710, color: C.card, halo: false });
}

// Episode four's fixed reading windows. The type slides one place, leaving
// the last window short. Use the very same movement for the sentence.
function windows(c: Pen, text: string, lost: number, shift: number, box: number, stop: number, slip?: number) {
  const sentence = slip !== undefined;
  const groups = text.length / 3, span = (sentence ? 860 : 810) / groups;
  const start = (W - span * groups) / 2, y = 360;
  const pitch = sentence ? (lang() === "zh" ? 56 : 28) : 46;
  const center = (j: number) => start + span * (j + .5);
  const slot = (i: number) => center(Math.floor(i / 3)) + ((i % 3) - 1) * pitch;
  for (let j = 0; j < groups; j++) {
    const f = new Path2D();
    f.roundRect(center(j) - span / 2 + 4, y - 42, span - 8, 84, 10);
    const change = j < lost / 3 ? 0 : shift;
    const ink = mix(blue, red, change);
    faded(c, (j > 2 ? 1 - stop * .56 : 1) * box, () => {
      fill(c, f, wash(ink, change * .08 + .04));
      drawn(c, f, 2 * span + 155, box, ink, 2.6);
    });
  }
  [...text].forEach((ch, i) => {
    if (i === lost) {
      if (slip === undefined) return;
      const k = ease(slip, 0, .18);
      say(c, ch, slot(i), y + 1, { size: lang() === "zh" ? 46 : 33, weight: 700, alpha: 1 - k });
      faded(c, k * (1 - ease(slip, .77, .41)), () => {
        tile(c, slot(i), y + 84 * ease(slip, .16, .59), lang() === "zh" ? 60 : 36, ch, red);
      });
      return;
    }
    const moved = i > lost;
    const x = moved ? lerp(slot(i), slot(i - 1), shift) : slot(i);
    say(c, ch, x, y + 1, {
      size: sentence ? (lang() === "zh" ? 46 : 33) : 40, weight: 700, color: moved ? mix(C.ink, red, shift) : C.ink,
      alpha: i >= 10 ? 1 - stop * .56 : 1, halo: moved && shift > 0 && shift < 1,
    });
  });
}

function broken(c: Pen, t: number, p: Plan) {
  const read = ease(t, p.gene + .22, 1.15);
  const stop = ease(t, p.protein, .65), off = ease(t, p.protein, .41);
  const y = 185 + 4 * Math.sin(t * 1.6);
  for (let j = 0; j < 2; j++) {
    const x = 156 + 162 * j;
    drawn(c, `M${x} 314V${y + 50}`, 104, ease(read, j * .34, .33), C.inkSoft, 2);
  }
  const second = ease(read, .36, .48);
  if (second < 1) aminoAcid(c, 156, y, 54, { kind: "M", alpha: ease(read, 0, .37) });
  chain(c, [[156, y], [318, y]], 54, { seq: "MP", alpha: second });
  faded(c, stop, () => {
    line(c, "M480 315V262", red, 2.4);
    fill(c, "M455 160H505V210H455Z", red);
    say(c, tr("终止", "Stop"), 480, 240, { size: 30, weight: 690, color: red });
  });
  say(c, tr("半截蛋白质", "Unfinished protein"), 236, 85, { size: 26, weight: 640, alpha: stop });
  lamp(c, t, 746, 167, 1.16, 1 - off);
}

// Revisit the break. Leave the corrected column aligned with its template.
function copy(c: Pen, t: number, p: Plan) {
  const present = ease(t, p.beside, .78);
  const pull = ease(t, p.again, 1.29);
  const pitch = lerp(78, 56, pull), y = 286 + 41 * pull;
  const gap = (53 + 3 * Math.sin(t)) * (1 - ease(t, p.beside, .84));
  const x = 480, edge = x - pitch / 2;
  const title = tr("另一种修法", "The other way");
  say(c, title, x, 53, { size: 34, weight: 680, color: blue });
  const ty = 148, erase = ease(t, p.copy - .69, .48);
  const progress = (i: number) => {
    const from = i <= 0 ? lerp(p.copy, p.fix, 1 + i / 2) : lerp(p.fix, p.better - .38, i / 2);
    return ease(t, from, .36);
  };
  // Clear all five columns first. Each incoming tile gets its partner
  // only as it lands. The two backbones stay in view throughout.
  function missing(i: number, row: number) {
    if (Math.abs(i) > 2) return 0;
    if (erase < 1) return erase;
    return row ? 1 - ease(progress(i), .79, .21) : 1;
  }
  dna(c, [[edge - pitch * 10 - gap, y], [edge - gap, y]], {
    seq: "AGTC" + gene.slice(0, cut), mark: (j, row) => ({ missing: missing(j - 10, row) }),
  });
  dna(c, [[edge + gap, y], [edge + gap + pitch * 11, y]], {
    seq: (erase === 1 ? fixed : gene).slice(cut) + "TA", mark: (j, row) => ({ missing: missing(j, row) }),
  });
  faded(c, 1 - erase, () => tile(c, x + gap, y - .59 * pitch, pitch, gene[cut], red));
  faded(c, present, () => {
    say(c, tr("写对的 DNA", "Correct DNA"), 292, ty, { size: 25, align: "right", weight: 670, color: green });
    say(c, tr("细胞的 DNA", "Cell DNA"), 292, 221, { size: 25, align: "right", weight: 670, color: blue });
    line(c, "M226 239V256", blue, 2);
    for (let i = -2; i <= 2; i++) {
      const k = progress(i), u = x + i * pitch;
      const base = fixed[cut + i];
      tile(c, u, ty, pitch, base, green);
      if (k) {
        faded(c, Math.sin(k * Math.PI), () => line(c, `M${u} ${ty + 25}V${y - 48}`, green, 3));
        tile(c, u, lerp(ty, y - .59 * pitch, k), pitch, base, green);
      }
    }
  });
  ring(c, x, y - .59 * pitch, .55 * pitch, .66 * pitch, ease(t, p.better, .8), green);
}

// The bulb from the reading-frame experiment, with a grey, cold filament.
function lamp(c: Pen, t: number, x: number, y: number, size: number, on: number) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  faded(c, on, () => {
    c.drawImage(cached("light", () => plate(342, 320, q => {
      bloom(q, 171, 160, 121, 107, C.energy, .24, 8);
      bloom(q, 171, 159, 81, 69, C.energy, .46, 9);
    })), -171, -160, 342, 320);
    for (let i = 0; i < 13; i++) {
      if (i === 3 || i === 4) continue;
      const a = i * Math.PI * 2 / 13, r = 105 + 6 * Math.sin(i * 7 + 3 * t);
      line(c, `M${76 * Math.cos(a)} ${76 * Math.sin(a)}L${r * Math.cos(a)} ${r * Math.sin(a)}`, C.energy, 4.5);
    }
  });
  const glass = new Path2D("M-24 78C-22 44 -62 48 -62 -7C-62 -87 62 -87 62 -7C62 44 22 44 24 78Z");
  fill(c, glass, mix(mix(C.dead, C.paper, .66), mix(C.energy, C.paper, .39), on));
  c.drawImage(cached("bulb", () => plate(140, 200, q => {
    q.translate(70, 75);
    q.save();
    q.clip(glass);
    bloom(q, 41, 32, 62, 51, C.ink, .13, 11);
    bloom(q, -24, -32, 45, 27, C.card, .35, 6);
    grain(q, glass, .43);
    for (let i = 0; i < 7; i++) line(q, `M${21 + 4 * i} 57q3 -18 23 -35`, wash(C.inkSoft, .55), 1.2);
    q.restore();
    line(q, glass, C.ink, 2.5);
    line(q, "M-46 -17Q-40 -39 -19 -47M11 74L21 -5L11 5L0 -7L-10 5L-21 -5L-11 74", C.ink, 3);
    const base = "M-25 73H25V99L9 111H-9L-25 99Z";
    fill(q, base, C.machine);
    line(q, base, C.ink, 2.4);
    for (let i = 0; i < 3; i++) line(q, `M-24 ${82 + i * 9}l48 -6`, C.ink, 3);
  })), -70, -75, 140, 200);
  faded(c, on, () => line(c, "M21 -5L11 5L0 -7L-10 5L-21 -5", C.card, 7));
  c.restore();
}
