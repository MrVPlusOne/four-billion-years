// From the glass of a monitor to two strips in its memory.
import { tr } from "../../i18n";
import { bloom, brushRandom, fill, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, camera, clamp, drawn, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { study } from "./parasite-art";
import { blue, names, reach, red, tape, transcribe } from "./parasite-tape";

function plan(m: Moments) {
  const q = (zh: string, en: string) => m("tierra", zh, en);
  const a = (zh: string, en: string) => m("parasite", zh, en);
  const copy = a("抄的，却是", "what it copies"), self = a("却是它自己", "is itself");
  const quick = a("抄起来快", "so that's quick");
  const copied = Math.max(copy + .8, Math.min(self + .28, quick - 1.55));
  return {
    start: m("tierra"), january: q("一九九〇年一月", "In January"), name: q("托马斯·雷", "Tom Ray"),
    write: q("亲手写了", "wrote a program"), eighty: q("八十条指令", "eighty instructions"),
    computer: q("放进电脑里", "He put it"), begin: q("让它一代一代地抄", "and let it copy"),
    full: q("地方满了", "when space ran out"), oldest: q("就挤掉老的", "the oldest"),
    night: q("头一个晚上", "On the very first night"), vary: q("各种各样的后代", "all sorts of descendants"),
    later: q("后来", "And later on"), short: q("有一种特别短的", "there was one that was very short"),
    fortyFive: q("四十五条", "forty-five instructions"), ask: q("它丢掉的", "Which part do you think"),
    answer: m("parasite"), lost: a("连抄都不会了", "If it can't even copy"),
    children: a("它怎么还有后代", "how does it have any descendants"), borrow: a("它借邻居的", "It borrows"),
    long: a("旁边那个长的", "The long program"), copier: a("身上有一段", "has the instructions"),
    use: a("它就拿来用", "The short one uses them"), copy, copied, quick: Math.max(quick, copied + 1.55),
    everywhere: a("到处都是", "it's everywhere"), more: a("可它越多", "But the more"),
    fewer: a("会抄的邻居就越少", "the fewer neighbors"), harder: a("也越来越难借到", "the harder it gets"),
    parasite: a("就这样长出了", "parasites had appeared"),
  };
}
type Plan = ReturnType<typeof plan>;

const dx = 9, width = dx * 80;
const x0 = 150, first = 128, second = 274, third = 420;
// Keep the top strip below the question as it comes in from the right.
const question = { top: 232, bottom: 391, width: 416, height: 58 };
const numeral = { size: 49, weight: 700, halo: false } as const;

// A little easing at the ends of a pass, but the head advances at almost
// constant speed through the middle of the strip.
function progress(t: number, from: number, to: number) {
  const k = clamp((t - from) / (to - from));
  return k * k * (3 - 2 * k);
}

// A cool reflection at the edges of the tube. Light changes there while
// the middle of the paper stays clear for the strips.
function field(c: Pen, t: number, p: Plan) {
  c.drawImage(cached("glass", () => plate(960, 540, g => {
    g.drawImage(ground("water"), 0, 0, 960, 540);
    bloom(g, 830, 54, 319, 203, C.membrane, .084, 16);
    bloom(g, 58, 498, 298, 186, C.ok, .12, 74);
    bloom(g, 521, 230, 457, 291, C.paper, .78, 42);
    fill(g, "M-8 0H126L38 540H-8ZM139 0H162L74 540H51Z", wash(C.card, .52));
    for (const side of [-1, 1]) {
      g.save(); g.translate(480, 270); g.scale(side, 1);
      for (let i = 0; i < 9; i++) {
        const d = 6 * i;
        line(g, `M${448 + d} -295Q${492 + d} 0 ${448 + d} 295`, wash(C.machine, .08 + .02 * i), 7);
      }
      g.restore();
    }
  })), 0, 0, 960, 540);
  const night = during(t, p.night, p.short, 1.56);
  faded(c, night, () => {
    c.drawImage(cached("nightfall", () => plate(960, 540, g => {
      g.drawImage(ground("night"), 0, 0, 960, 540);
      bloom(g, 620, 112, 285, 166, C.membrane, .22, 18);
      bloom(g, 214, 406, 312, 298, C.ok, .2, 17);
    })), 0, 0, 960, 540);
  });
  const r = brushRandom(39);
  for (let i = 0; i < 22; i++) {
    const y = (r() * 586 + (60 + 76 * r()) * t) % 586 - 6;
    const x = r() * 81 + 28 - y * .13;
    line(c, `M${x} ${y}l4 -30`, wash(C.card, .5), .8 + r() * .91);
  }
}

function display(c: Pen, paint: () => void) {
  c.save();
  c.translate(498, 168); c.scale(1 / 3.3, 1 / 3.3); c.translate(-480, -270);
  const bezel = new Path2D();
  bezel.roundRect(0, 0, 960, 540, 29);
  c.clip(bezel);
  paint();
  c.restore();
}

function opening(c: Pen, t: number, p: Plan) {
  const enter = progress(t, p.january + .65, p.write + .55);
  camera(c, 480 + 18 * enter, 270 - 102 * enter, 1 + 2.3 * enter, () => {
    study(c, t);
    display(c, () => {
      faded(c, ease(enter, .4, .6), () => field(c, t, p));
      const typing = progress(t, p.write, p.eighty);
      tape(c, 120, 268, width, 85, "host", typing);
      names(c, 120, 268, width, ease(typing, .8, .2));
    });
  });
  say(c, tr("1990 年 1 月", "January 1990"), 480, 78, { alpha: during(t, p.january, p.eighty), size: 34, weight: 680 });
  say(c, tr("托马斯·雷", "Tom Ray"), 480, 137, { alpha: during(t, p.name, p.eighty), size: 32, weight: 610 });
}

// Six successive places in memory. The top one, which filled first, is
// emptied first. Varied descendants appear before we single out the 45.
function generations(c: Pen, t: number, p: Plan) {
  const up = ease(t, p.computer, p.begin - p.computer);
  const born = (row: number) => 88 + row * 72;
  const vary = ease(t, p.vary, .61);
  const examine = ease(t, p.short + .42, Math.min(2.24, p.ask - p.short - .53));
  const shrink = ease(t, p.fortyFive, Math.max(.62, p.ask - p.fortyFive - .28));
  const fade = 1 - ease(t, p.short + .26, .79);
  const n = [67, 85, 80, 74, 59, 82];
  const firstCopy = lerp(p.begin, p.full, .48);
  const read = progress(t, p.begin, firstCopy);
  const y0 = lerp(268, born(0), up);
  const count = during(t, p.eighty, p.begin + .15, .4);
  say(c, tr("80 条指令", "80 instructions"), 480, lerp(168, 43, up), {
    ...numeral, size: lerp(52, 32, up), alpha: count,
  });
  for (let i = 0; i < 6; i++) {
    const y = i === 0 ? y0 : born(i);
    const written = i === 1 ? read : 1;
    const at = lerp(firstCopy, p.full, (i - 2) / 4);
    const bornHere = i < 2 ? 1 : ease(t, at, .49);
    const old = i < 2 ? ease(t, p.oldest + i * .46, .6) : 0;
    const altered = i !== 2 ? ease(t, lerp(p.vary, p.later, [0, .42, 0, .18, .64, .29][i]), .72) : 0;
    const out = bornHere * (i === 2 || i === 3 ? 1 - ease(t, p.later, .5) : fade);
    faded(c, out * (1 - old) * (1 - altered), () => {
      const h = i === 0 ? lerp(85, 54, up) : 47;
      tape(c, 120, y + old * 25 - 45 * (1 - bornHere), width, h, "host", written);
      if (i === 0) names(c, 120, y, width, 1 - ease(t, p.begin, .44));
      faded(c, vary, () => tape(c, 120, y, width, h, "plain"));
    });
    faded(c, out * (i < 2 ? old : 1) * altered, () =>
      tape(c, 120, y, width, 47, "plain", 1, n[i]));
    if (i < 2) faded(c, fade * old * (1 - altered), () => {
      const next = ease(t, p.oldest + i * .46 + .55, .66);
      tape(c, 120, y, width, 47, "host", next);
      faded(c, vary, () => tape(c, 120, y, width, 47, "plain", next));
    });
  }
  transcribe(c, 120 + read * width, born(0), born(1), 23.5, read, blue);
  say(c, tr("最早的", "Oldest"), 121, 40, {
    size: 22, align: "left", alpha: during(t, p.full, p.oldest + .6, .3), weight: 670,
  });

  // One enlarged instruction is miscopied before the other lengths appear.
  const slip = ease(t, p.night + .74, .45);
  faded(c, during(t, p.night, p.later, .46), () => {
    const tile = new Path2D();
    tile.roundRect(331, 164, 298, 110, 17);
    line(c, "M481 164L481 148", C.paper, 5);
    line(c, "M481 164L481 148", red, 2.5);
    line(c, "M473 148h16", red, 12);
    fill(c, tile, C.paper); line(c, tile, blue, 3);
    say(c, "A", 391, 218, { size: 60, weight: 700 });
    drawn(c, "M445 218H513l-14-13m14 13l-14 13", 113, ease(t, p.night + .24), blue, 5);
    say(c, "B", 565, 218, { size: 60, weight: 700, color: red, alpha: slip });
  });
  // During the question the stage translates the picture 212 units left.
  // Neither the colour nor a gap betrays what the short strip lacks.
  if (t < p.later) return;
  delayReturn(c, t, p);
  const w = lerp(width, question.width, shrink), h = lerp(47, question.height, examine);
  const top = lerp(born(2), question.top, examine), bottom = lerp(born(3), question.bottom, examine);
  const take = ease(t, p.later, .5), birth = ease(t, p.short, .58);
  const a = 480 - w / 2;
  faded(c, take, () => tape(c, a, top, w, h, "plain"));
  faded(c, take * (1 - birth), () => tape(c, a, bottom, w, h, "plain", 1, n[3]));
  faded(c, birth, () => tape(c, a, bottom, w, h, "plain", 1, 45));
  say(c, "80", 480, top - 73, { ...numeral, alpha: examine });
  say(c, "45", a + w * 45 / 160, bottom - 73, { ...numeral, alpha: ease(t, p.fortyFive, .52) });
}

// Let the choices clear before the strips follow the stage back.
function delayReturn(c: Pen, t: number, p: Plan) {
  const leaving = ease(t, p.answer - .1, .6);
  const clear = ease(t, p.answer + .22, .6);
  c.translate(212 * (clear - leaving), 0);
}

function missing(c: Pen, t: number, p: Plan) {
  const gap = during(t, p.answer + 1, p.borrow, .61);
  faded(c, gap, () => {
    c.save(); c.setLineDash([8, 7]);
    // Show the omission directly under the copier. The 45 instructions
    // on the next row always form a single, continuous strip.
    const x = x0 + 40 * dx;
    c.fillStyle = wash(C.membrane, .16);
    c.fillRect(x, 177, 35 * dx, 48);
    line(c, `M${x} 177h315v48h-315Z`, blue, 3);
    c.restore();
    const slash = ease(t, p.lost, .63);
    drawn(c, "M648 184l39 34M687 184l-39 34", 122, slash, red, 5.5);
  });
  const unanswered = during(t, p.children, p.borrow + .19, .46);
  faded(c, unanswered, () => {
    const x = x0 + 22.5 * dx;
    drawn(c, `M${x} 311v47m-12 0h24`, 75, ease(t, p.children, .64), C.muted, 3.5);
    say(c, "?", x, third, { size: 53, weight: 640 });
  });
}

function pair(c: Pen, t: number, p: Plan, wide: number) {
  delayReturn(c, t, p);
  const open = ease(t, p.answer, 1.25), paint = ease(t, p.answer + .55, .7);
  const w = lerp(question.width, width, open), h = question.height;
  const top = lerp(question.top, first, open), bottom = lerp(question.bottom, second, open);
  const x = lerp(480 - question.width / 2, x0, open);
  if (paint < 1) {
    tape(c, x, top, w, h, "plain");
    tape(c, x, bottom, w, h, "plain", 1, 45);
  }
  faded(c, paint, () => {
    tape(c, x, top, w, h, "host");
    tape(c, x, bottom, w, h, "short");
  });
  // The neighbour's copier feeds the right edge of the new strip.
  // Reveal that same strip from the feed, keeping every mark in register.
  const end = x0 + dx * 45;
  const done = progress(t, p.copy, p.copied);
  const head = end - done * dx * 45;
  if (done) {
    c.save(); c.beginPath(); c.rect(head - 2, third - 34, end - head + 4, 68); c.clip();
    tape(c, x0, third, width, h, "short");
    c.restore();
    transcribe(c, head, second, third, 29, done, red);
  }
  faded(c, 1 - ease(wide, 0, .4), () => {
    for (const [y, n, color, alpha] of [[top, "80", C.ink, 1], [bottom, "45", mix(C.ink, red, paint), 1], [third, "45", red, ease(done, .69, .31)]] as const) {
      say(c, n, lerp(y === bottom ? 480 - question.width * 35 / 160 : 480, 91, open), y - (1 - open) * 73, { ...numeral, color, alpha: alpha * (1 - ease(open, .02, .17) + ease(open, .91, .09)) });
    }
    faded(c, paint, () => {
      const emphasis = during(t, p.copier, p.copied, .48);
      faded(c, emphasis, () => {
        line(c, "M510 96h315v64H510Z", blue, 4);
        const k = progress(t, p.use, p.copied);
        const u = 510 + k * 315;
        line(c, `M${u} 96v64`, wash(C.paper, .28), 27);
        line(c, `M${u} 88v9m0 62v9`, blue, 7);
      });
    });
    names(c, x, top, w, ease(open, .88, .12));
    missing(c, t, p);
    const loan = ease(t, p.borrow, .96);
    reach(c, x0 + dx * 22.5, second - 35, 272, -77, loan, false, progress(t, p.borrow + .88, p.copier + .38));
    const output = progress(t, p.use, p.copy);
    const feed = `M729 161C729 274 805 ${third} ${end + 3} ${third}`;
    drawn(c, feed, 415, output, C.paper, 10);
    drawn(c, feed, 415, output, blue, 6);
    faded(c, ease(output, .85, .15), () =>
      line(c, `M${end + 21} ${third - 13}l-18 13l18 13`, blue, 5));
    say(c, tr("借用", "Borrow"), 253, 204, { size: 25, weight: 650, color: blue, alpha: loan });
    say(c, tr("邻居", "Neighbor"), 228, 65, { size: 24, weight: 630, alpha: ease(t, p.long) });
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  if (t < p.eighty) return opening(c, t, p);
  if (t < p.answer) {
    field(c, t, p);
    return generations(c, t, p);
  }
  const wide = progress(t, p.quick, Math.max(p.everywhere, p.quick + 1.5));
  field(c, t, p);
  population(c, t, p, wide);
  const end = ease(t, p.parasite, .6);
  say(c, tr("寄生虫", "Parasite"), 517, 264, { size: 31, align: "left", weight: 680, color: red, alpha: end });
}

// In each little neighbourhood the curved arrow reaches up one place,
// just as it did between the two large strips.
function population(c: Pen, t: number, p: Plan, wide: number) {
  const w = 246, pitch = 97, h = 58 * pitch / (second - first);
  c.save();
  c.translate(lerp(x0, 480 - w / 2, wide), lerp(second, 264, wide));
  c.scale(lerp(1, w / width, wide), lerp(1, pitch / (second - first), wide));
  c.translate(-x0, -second);
  if (wide < 1) pair(c, t, p, wide);
  c.restore();
  if (wide <= 0) return;
  const others = ease(wide, .8, .2);
  for (let col = 0; col < 3; col++) {
    const x = 480 - w / 2 + (col - 1) * (301 + 65 * (1 - wide));
    for (let row = 0; row < 5; row++) {
      const y = 264 + (row - 2) * pitch;
      const close = col === 1 && row > 0 && row < 4;
      if (close && wide < 1) continue;
      if (close && row > 1) {
        tape(c, x, y, w, h, "short");
        continue;
      }
      const next = col === 1 ? row === 4 : row === 1 || row === 3 || (col === 0 && row === 4);
      const keep = row === 0 && col === 0;
      // Leave lending hosts in place until their arrows withdraw.
      const at = next ? lerp(p.quick, p.everywhere, .55) + col * .14 + (row - 1) * .1
        : row === 0 || close ? p.fewer + col * .21
        : lerp(p.more, p.harder - 1, ((col + row * 2) % 5) / 5);
      const change = keep ? 0 : ease(t, at, .86);
      faded(c, others, () => {
        faded(c, 1 - ease(change, 0, .54), () => tape(c, x, y + change * 24, w, h, "host"));
        tape(c, x, y, w, h, "short", ease(change, .39, .61));
      });
    }
    const u = x + w * .28125, reachWidth = w * .41875;
    const success = col === 1 ? 264 : 167;
    const link = col === 0 ? 1 : 1 - ease(t, p.fewer - .18, .47);
    faded(c, link, () => reach(c, u, success - 24, reachWidth, -49, ease(t, p.everywhere, .67)));
    const miss = ease(t, p.harder + .14 * col, .63);
    if (col === 2) reach(c, u, 167 - 23, reachWidth, -51, miss, true);
    if (col === 1) reach(c, u, 264 - 23, reachWidth, -51, miss, true);
    if (col === 2) reach(c, u, 361 - 23, reachWidth, -51, miss, true);
    say(c, tr("借不到", "No lender"), x + .63 * w, 361,
      { size: 23, weight: 630, color: red, alpha: col === 2 ? miss : 0, align: "left" });
  }
}
