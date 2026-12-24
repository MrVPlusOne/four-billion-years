// Follow the same six letters from the invading thread into the file.
// The viewer reads the same face of both DNAs, like two lines of print.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { bacteriophage, bacterium, virus } from "../cells";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { cas9, dna, dnaThread, letter, machine } from "../molecules";

const { sin, cos, PI } = Math;
const rust = mix(C.selfish, C.ink, .18), blue = mix(C.membrane, C.ink, .32);
const green = mix(C.ok, C.ink, .28);
// Same abbreviated example as the course's CRISPR illustration.
const first = "ACGTTC", changed = "ACGGTC";
const errorIndex = [...first].findIndex((base, i) => changed[i] !== base);
const pitch = 72, left = 394, right = left + first.length * pitch;
const column = (i: number) => left + pitch * (i + .5);
const wall = 226, incoming = 150, shelf = 328;
const cutAfter = 4, pivot = left + pitch * cutAfter;
const rail = (y: number) => y - .61 * pitch;

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("bacteria", zh, en);
  const back = at("下次病毒再来", "The next time");
  const cut = at("就把病毒的", "they cut up"), copy = at("可病毒抄自己", "But viruses");
  // In English the voice has already started the next sentence when the
  // two severed ends settle. Keep them in view until we can see the gap.
  const clear = Math.max(copy, cut + 2.3);
  return {
    start: m("bacteria"), defence: at("也有自己的办法", "and they have a trick"),
    attack: at("会从来过的病毒身上", "When a virus attacks"),
    snip: at("剪下一小段字母", "snip out a short piece"),
    keep: at("存进自己的", "and keep it"), file: at("像一本通缉名册", "like a book"),
    returnAt: back + .52, check: at("拿名册一查", "they check"),
    match: at("字母对上了", "If the letters match"), cut, clear,
    error: at("也会抄错", "copying mistakes"),
    here: at("碰巧错在这几个字母上", "and if one happens"),
    miss: at("名册就认不出来了", "the poster doesn't match"),
    add: at("细菌再添新的一页", "The bacteria add"),
    chase: at("就这样", "And on it goes"), change: at("一直改", "the other chasing"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const close = ease(t, p.defence, p.attack - p.defence + .21);
  const age = t - p.start;
  const lift = 81 * (1 - ease(t, p.snip + .39, .9));
  sea(c, age, close);
  // Rotate about the point of contact. The phage's six fibres stay planted
  // as the skin turns into the left edge of the picture.
  c.save();
  c.translate(lerp(429, wall, close), lerp(198 + 5 * sin(age), rail(incoming) + lift, close));
  c.rotate((.57 + .03 * sin(age)) * (1 - close));
  const width = lerp(310, 876, close), bend = .14 - .06 * close;
  const clock = age * .61, bow = (.62 * bend + .045 * sin(clock)) * width / 2;
  bacterium(c, (width + bow) / 2, 0, lerp(588, 1850, close), {
    t: clock, width, angle: -PI / 2, cut: 1 - close, bend,
    colour: mix(C.ok, C.water, .46 * close),
  });
  const arrivals = [p.start, p.returnAt];
  const exits = [p.file + .34, p.clear + .38];
  for (const [i, at] of arrivals.entries()) {
    const dock = ease(t, at, i ? .73 : p.defence - at + .24);
    const size = 198 + 16 * close;
    const retreat = 1 - dock;
    const angle = -PI / 2 - .043 * dock + retreat * (.23 + .11 * sin(age));
    const x = -.46 * size + lerp(4, 1, close) * dock - (i ? 197 : 131) * retreat;
    const y = retreat * (i ? -42 : 86) + sin(age) * retreat * 5 + 3 * dock;
    bacteriophage(c, x, y, size, { t: age, angle, cut: i ? dock : close,
      alpha: (i ? ease(t, at, .38) : 1) * (1 - ease(t, exits[i] - .4, .4)) });
  }
  c.restore();
  if (close < 1) {
    const a = during(t, p.start + .22, p.defence + .76);
    faded(c, a, () => {
      line(c, "M668 362L724 332H740", C.paper, 4);
      line(c, "M668 362L724 332H740", green, 1.8);
      say(c, tr("细菌", "Bacterium"), 754, 332, { size: 24, weight: 640, color: green, align: "left" });
    });
  }
  if (t < p.attack) return;
  inside(c, t, p, lift);
}

function sea(c: Pen, t: number, close: number) {
  c.drawImage(cached("shallows", () => plate(W, H, q => {
    q.drawImage(ground("deep"), 0, 0, W, H);
    bloom(q, 44, 514, 299, 203, C.membrane, .23, 19);
    bloom(q, 107, 99, 332, 211, C.water, .32, 61);
    bloom(q, 846, 6, 341, 210, C.membrane, .16, 34);
  })), 0, 0, W, H);
  faded(c, 1 - close, () => {
    for (const [x, y, size, angle] of [[27, 438, 335, -.89], [904, 53, 241, .45], [770, 555, 154, -.75]]) {
      bacterium(c, x + 9 * sin(t + y), y + 8 * cos(.7 * t + x), size, { t, angle, alpha: .22, cut: .43 });
    }
    for (const [x, y, size, angle] of [[70, 60, 67, -1.1], [266, 442, 111, -2.05], [865, 253, 77, 1.21]]) {
      bacteriophage(c, x + 8 * sin(t + y), y + 13 * cos(.62 * t + x), size, { t, angle: angle + .22 * sin(t + x), alpha: .38 });
    }
  });
  const random = brushRandom(5923);
  for (let i = 0; i < 148; i++) {
    const x = random() * W, y = random() * H;
    dot(c, x + sin(.6 * t + i) * 15, y + cos(.37 * t + i) * 11, .42 + 2.4 * random() ** 3,
      i % 3 ? wash(C.card, .57) : wash(blue, .24));
  }
}

// The slack on either side of the place where the bacterium keeps a record.
function archive(c: Pen, t: number, gap: number) {
  c.save();
  c.translate(0, rail(shelf));
  const wave = 9 * sin(t * .79);
  // Use six turns. The outer half-turns meet the thread at one end
  // and the incoming strip at the other, precisely at a crossing.
  const halfTurn = (right - left) / 10;
  const a = left - halfTurn, b = right + halfTurn;
  dnaThread(c, `M${a} 0 C321 6 362 ${100 + wave} 428 123 S530 198 404 256
    M${b} 0 C970 -13 981 ${71 - wave} 888 124 S766 198 968 226`, 11, { ink: blue, t });
  c.beginPath();
  c.rect(335, -50, 275 - 216 * gap, 100);
  c.rect(610 + 216 * gap, -50, 280 - 216 * gap, 100);
  c.clip();
  c.scale(1, 1.83);
  dna(c, [[a, 0], [b, 0]], {
    seq: "TACCGAGTACGTTACAGTACC".repeat(3), twist: 1, t: PI / (2 * .78), strands: [blue, C.membrane],
  });
  c.restore();
}

function inside(c: Pen, t: number, p: Plan, lift: number) {
  const add = ease(t, p.add + .19, .7);
  const chase = .5 - .5 * cos(PI * clamp((t - p.chase) / (p.change - p.chase + .27)));
  const save = ease(t, p.keep, Math.min(.85, p.file - p.keep));
  const poster = ease(t, p.file, .48);
  const y = shelf - 67 * add + 174 * chase;
  const age = t - p.start;
  faded(c, ease(t, p.attack, .9), () => {
    c.drawImage(cached("cytoplasm", () => plate(W, H, q => {
      bloom(q, 654, 209, 301, 226, C.water, .62, 38);
      bloom(q, 752, 422, 355, 227, C.paper, .53, 73);
    })), 0, 0, W, H);
    const paper = new Path2D();
    paper.roundRect(308, 21, 608, 462, 35);
    fill(c, paper, wash(C.paper, .87));
    for (let i = 0; i < 36; i++) {
      const x = 337 + (i * 201) % 642, v = i % 2 ? 502 : 23;
      dot(c, x + 5 * sin(age + i), v + 24 * sin(i * .87 + .53 * age), 1.1 + (i % 6) * .56, wash(blue, .24));
    }
  });
  faded(c, ease(t, p.snip + .55, .81) * (1 - poster), () => {
    archive(c, age, ease(t, p.keep, .67));
    say(c, tr("细菌的 DNA", "Bacterial DNA"), 610, 424, {
      size: 25, color: blue, weight: 660, alpha: during(t, p.keep, p.file + .25),
    });
  });
  if (t < p.file) {
    const extract = ease(t, p.snip + .41, .6);
    c.save();
    c.translate(0, lift);
    attack(c, age, ease(t, p.attack, 1.32), extract, 0);
    for (const x of [left, right]) claw(c, t - p.snip, x);
    c.restore();
  }
  const spread = during(t, p.file, p.returnAt + .59, .59);
  const savedY = shelf - 96 * spread + 107 * add + 174 * chase;
  faded(c, ease(t, p.file + .23, .41), () => past(c, spread, add));
  // The newest card takes the front slot. Keep both older sequences
  // intact as the file moves down to make room for the next variant.
  faded(c, ease(chase, 0, .18), () => {
    const top = shelf - 67;
    page(c, top, 0, 1);
    strip(c, "ACGGAC", top, blue, clamp((t - lerp(p.chase, p.change, .54)) / 1.29));
    ring(c, column(4), top, 42, 55, ease(t, p.change + .16, .63), rust);
  });
  faded(c, poster, () => page(c, savedY, during(t, p.file + .25, p.add + .34), add));
  strip(c, first, lerp(incoming + lift, savedY, save), mix(rust, blue, save), ease(t, p.attack + .61, .82));
  // As the old picture slips down, uncover the new sheet only as far
  // as its edge. Neither line of print can show through the other.
  if (add) {
    c.save();
    c.beginPath();
    c.rect(0, 0, W, y - 75 + 165 * add);
    c.clip();
    page(c, y, 0, 1);
    c.restore();
  }

  faded(c, during(t, p.returnAt, p.clear + .38, .38), () => {
    const clip = ease(t, p.cut + .35, .45);
    attack(c, age, ease(t, p.returnAt + .43, .67), 0, clip);
    strip(c, first, incoming, rust, ease(t, p.returnAt + .65, .48), { split: clip });
    const check = Math.max(p.check, p.returnAt + 1);
    compare(c, first, first, shelf, during(t, check, p.cut + .35), ease(t, p.match, .36));
    cutter(c, t - p.cut);
  });
  if (t < p.clear) return;
  const update = ease(t, p.add + .36, .72);
  say(c, tr("通缉名册", "Wanted"), 560, 106,
    { size: 38, weight: 700, color: rust, alpha: ease(t, p.add + 1, .46) });
  const here = Math.max(p.error, p.clear + .42);
  const mark = during(t, here, p.add + .36, .46);
  const attempt = during(t, p.here, p.add + .32, .43);
  const reveal = ease(t, p.clear + .21, .48);
  const swap = ease(t, here, .49);
  strip(c, swap > .5 ? changed : first, lerp(incoming, y, update), mix(rust, blue, update), reveal, { mark });
  compare(c, changed, first, shelf, attempt, ease(t, p.miss, .32));
  faded(c, mark, () => ring(c, column(errorIndex), incoming, 45, 58, swap, rust));
  say(c, tr("病毒的 DNA", "Viral DNA"), 610, 52,
    { size: 27, weight: 670, color: rust, alpha: reveal * (1 - update) });
}

// Fold the page up from behind the file, leaving the sampled letters in place.
const leaf = () => cached("wanted", () => plate(720, 201, c => {
  const shape = new Path2D("M9 9Q158 1 324 8T709 6Q704 83 711 153L679 190Q390 197 260 190T6 194Q16 101 9 9Z");
  fill(c, shape, C.paper);
  c.save();
  c.clip(shape);
  bloom(c, 453, 17, 257, 66, C.energy, .12, 42);
  bloom(c, 61, 121, 84, 107, C.machine, .19, 52);
  bloom(c, 505, 173, 285, 68, C.energy, .17, 96);
  grain(c, shape, .14);
  c.restore();
  line(c, shape, mix(C.dead, C.ink, .67), 1.6);
  const fold = "M679 190L676 153Q699 156 711 153Z";
  fill(c, fold, mix(C.dead, C.paper, .53));
  line(c, fold, C.inkSoft, 1.15);
}));

function page(c: Pen, y: number, title: number, stacked: number) {
  c.save();
  c.translate(203, y - 75);
  c.drawImage(leaf(), 0, 0, 720, 201 - 36 * stacked);
  bacteriophage(c, 93, 96 - 15 * stacked, 138 - 28 * stacked, { angle: .19 });
  say(c, tr("通缉名册", "Wanted"), 407, 160 - 15 * stacked, {
    size: 30, weight: 720, color: rust, halo: false, alpha: title,
  });
  c.restore();
}

// As the new entry settles, fan out the previous pages for a moment.
// Tuck their lettering behind the front leaf before we need to read it.
function past(c: Pen, spread: number, add: number) {
  for (const s of [-1, 1]) {
    c.save();
    const high = s < 0;
    const top = high ? lerp(268, 61, spread) : lerp(352, 332, spread);
    c.translate(high ? 51 : 73, top - add * 31);
    c.rotate(s * (.007 + spread * .03));
    c.drawImage(leaf(), 0, 0, 620, 139);
    if (high) virus(c, 77, lerp(45, 62, spread), 56);
    else bacteriophage(c, 68, 66, 91, { angle: -.29 });
    const text = high ? "CTGAGC" : "TACGAG";
    const y = high ? 87 : lerp(58, 87, spread);
    if (spread) dna(c, [[167, y], [527, y]], { seq: text, strands: [blue, null] });
    c.restore();
  }
}

function strip(c: Pen, text: string, y: number, ink: string, reveal: number, { split = 0, mark = 0 } = {}) {
  if (!reveal) return;
  for (const s of split ? [-1, 1] : [0]) {
    c.save();
    c.translate(pivot + s * 54 * split, rail(y) + s * 12 * split);
    c.rotate(s * split * .113);
    const start = s > 0 ? cutAfter : 0, stop = s < 0 ? cutAfter : text.length;
    const x = (start - cutAfter) * pitch;
    const u = clamp(reveal * text.length - start, 0, stop - start);
    if (u > 0) {
      const d = `M${x} 0h${u * pitch}`;
      line(c, d, mix(ink, C.ink, .48), 13);
      line(c, d, ink, 10);
      line(c, d, wash(C.paper, .32), 3);
    }
    for (let i = start; i < stop; i++) {
      const appear = ease(reveal * text.length, i, 1);
      const enlarge = i === errorIndex ? mark : 0;
      letter(c, column(i) - pivot, pitch * .61, pitch * (1 + .21 * enlarge),
        { base: text[i], alpha: appear, highlight: enlarge });
    }
    c.restore();
  }
}

// The whole thread comes through the tail before the letters resolve.
function attack(c: Pen, t: number, enter: number, plucked: number, split: number) {
  const y = rail(incoming), angle = .113 * split;
  const wave = 8 * sin(.86 * t);
  const head = pivot - 54 * split - (pivot - left) * cos(angle) - 58 * plucked;
  const tail = pivot + 54 * split + (right - pivot) * cos(angle) + 69 * plucked;
  const low = y - 12 * split + (pivot - left) * sin(angle) - 25 * plucked;
  const high = y + 12 * split + (right - pivot) * sin(angle) - 26 * plucked;
  faded(c, enter * (1 - ease(plucked, .5, .5)), () => {
    c.save();
    c.beginPath();
    c.rect(0, 0, lerp(195, W, enter), H);
    c.clip();
    const d = `M196 ${y}C264 ${y} 302 ${low + wave} ${head} ${low}
      M${tail} ${high}C${tail + 74} ${high} 911 ${y + 81} 981 ${y + 63 + wave}`;
    dnaThread(c, d, 11, { ink: rust, t });
    if (!split && !plucked) dnaThread(c, `M${left} ${y}H${right}`, 10, { ink: rust, t });
    c.restore();
    say(c, tr("病毒的 DNA", "Viral DNA"), 610, 47, { size: 27, weight: 660, color: rust });
  });
}

function compare(c: Pen, a: string, b: string, y: number, check: number, judge: number) {
  faded(c, check, () => {
    for (let i = 0; i < a.length; i++) {
      const x = column(i), level = clamp(check * 2 - (a.length - 1 - i) / a.length);
      const top = incoming + 59, base = rail(y) - 12, mid = (top + base) / 2;
      const same = a[i] === b[i];
      if (same) {
        drawn(c, `M${x} ${base}V${top}`, base - top, level, blue, 2.5);
        dot(c, x, base, 3, blue);
        dot(c, x, lerp(base, top, level), 3, blue);
      } else {
        line(c, `M${x} ${base}V${mid + 22}M${x} ${top}V${mid - 22}`, rust, 2);
        drawn(c, `M${x - 13} ${mid - 13}l26 26m-26 0l26-26`, 74, judge, rust, 6);
        ring(c, x, y, 36, 48, judge, rust);
      }
      if (same) for (const y0 of [incoming, y]) {
        letter(c, x, y0, pitch, { base: a[i], alpha: judge, highlight: 1 });
      }
    }
  });
}

function claw(c: Pen, age: number, x: number) {
  const bite = during(age, 0, 1.07, .39);
  faded(c, bite, () => {
    c.translate(x, rail(incoming) - 51 + 41 * bite);
    c.rotate(PI);
    machine(c, 0, 0, 84, { open: 1 - bite, t: age });
  });
}

function cutter(c: Pen, age: number) {
  const close = during(age, 0, .91, .36);
  faded(c, close, () => {
    cas9(c, pivot, rail(incoming) - 58 + 58 * close, 115, { open: 1 - close, guide: "" });
  });
}
