// Cas9 looking for its target, one landing per press. Cas9 carries a guide
// RNA copied from the bacterium's list. Wherever it lands, it first checks
// the DNA beside it for a two-letter tag, GG. Only then does it open the DNA
// and pair the guide letter by letter, starting at the tag end. A mismatch
// sends it off again; a full match cuts both strands. The bacterium's own
// copy on the list matches every letter, but a repeat sits beside it instead
// of GG, so it is never opened. After these worked landings, a random search
// with a tally of the three outcomes, played on or one landing per press.
//
// The guide pairs with the upper strand, so the upper strand carries the
// letters complementary to the guide; the lower strand reads like the guide
// (T for U) and carries the tag. As with real Cas9, the tag (NGG) starts one
// letter past the guide's stretch, and the cut falls three letters from it.

import { C, PEN, animate, button, easeInOut, label, mix, readout, reducedMotion, row, stage, stepDots, stepText, wash, markRestart } from "./lib";
import { bloom, fill, grain, hatch, line, plate } from "./illustration";
import { tr } from "../i18n";

/** Guide letters drawn (a real guide has 20). */
const GUIDE = 8;
/** Columns in the close-up: the guide's stretch, one free letter, then the two tag letters. */
const COLS = GUIDE + 3;
const TAG = GUIDE + 1;
/** The cut falls just before this column, three letters from the tag end of the guide. */
const CUT = GUIDE - 3;
const BASES = "ATGC";
const PAIR: Record<string, string> = { A: "T", T: "A", G: "C", C: "G" };
/** The guide in DNA letters: the lower strand of its target. */
const TARGET = "GACGTTCA";
/** Letters in the fragment searched in the last step. */
const FRAG = 40;

/** The lower strand under each worked landing. */
const NO_TAG = "CTTAGCAT" + "C" + "TC";
/** Two letters from the tag end pair; the third (U against C) does not. */
const NEAR = "TTGCAGCA" + "C" + "GG";
const HIT = TARGET + "T" + "GG";
/** A spacer in the bacterium's own list, followed by the start of its repeat (GTT…). */
const LIST = TARGET + "G" + "TT";

interface Pace {
  drop: number;
  check: number;
  letter: number;
  leave: number;
  cut: number;
}
const WORKED: Pace = { drop: 0.7, check: 0.9, letter: 0.5, leave: 0.9, cut: 0.8 };
const FAST: Pace = { drop: 0.22, check: 0.2, letter: 0.1, leave: 0.22, cut: 0.7 };
/** One landing per press in the search: slow enough to follow each check. */
const ONE: Pace = { drop: 0.5, check: 0.6, letter: 0.3, leave: 0.6, cut: 0.8 };

interface Landing {
  lower: string;
  tag: boolean;
  /** Letters that pair from the tag end before the first mismatch. */
  pairs: number;
}

interface Pose {
  /** 1 when Cas9 hovers above the DNA, 0 when docked. */
  lift: number;
  alpha: number;
  /** 0 not yet looked at, 1 being checked, 2 judged. */
  tag: number;
  /** How far each upper letter has peeled off to pair with the guide. */
  peel: number[];
  /** The column being compared, or -1. */
  active: number;
  miss: number;
  cut: number;
}

interface Scene {
  title: string;
  say: string;
  l: Landing;
  from: number;
  to: number;
}

interface Search {
  frag: string;
  /** Start of each planned landing; the last is the target. */
  plan: number[];
  i: number;
  t: number;
  l: Landing;
  /** No GG, GG but a mismatch, cut. */
  counts: [number, number, number];
  done: boolean;
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.52, 380, () => draw(), 1);
  const ctl = row(host);
  const still = reducedMotion();
  const back = button(ctl, tr("上一步", "Back"), () => go(step - 1, true));
  const next = button(ctl, "", () => go(step === STEPS ? STEPS : step + 1), "btn-primary");
  // In the search: one landing per press, or let it run on.
  const one = button(ctl, tr("落一脚", "One landing"), () => {
    if (search.done) search = newSearch();
    else if (!single) search.t = 0;
    else if (search.t >= timeline(search.l, ONE).end) advance(search, 0, ONE, true, true);
    single = true;
    draw();
  });
  const run = button(ctl, tr("▶ 连着放", "▶ Run on"), () => {
    if (search.done) search = newSearch();
    // A held landing is over: run on from the next one.
    else if (single && search.t >= timeline(search.l, ONE).end) search.t = timeline(search.l, FAST).end;
    else if (single) search.t = 0;
    single = false;
    draw();
  });
  const out = readout(host);
  out.setAttribute("aria-live", "polite");

  // The lobes surround a pale channel, leaving the letters in the foreground.
  const shell = new Path2D("M-5 1 Q-9-14 5-20 Q8-37 29-33 Q45-47 65-39 Q81-45 99-36 Q112-44 131-36 Q148-48 166-37 Q192-42 197-23 Q212-18 210 2 Q207 24 191 20 Q179 29 156 20 Q146 28 120 21 Q102 32 84 21 Q58 30 38 19 Q3 30-5 1Z");
  const folds = new Path2D("M2-5Q3-17 14-16Q14-29 28-26L40-30 M149-30Q161-38 172-30Q190-32 191-18Q201-16 202-5 M28 14Q45 11 54 19 M124 16Q137 20 147 14");
  const protein = plate(222, 76, c => {
    c.translate(9, 45);
    fill(c, shell, mix(C.machine, C.paper, 0.4));
    c.save();
    c.clip(shell);
    bloom(c, 35, -18, 72, 24, C.machine, 0.75, 39);
    bloom(c, 144, 17, 115, 32, C.inkSoft, 0.55, 17);
    bloom(c, 185, -20, 38, 32, C.machine, 0.5, 96);
    grain(c, shell, 0.7);
    c.restore();
    const cuts = new Path2D();
    for (let y = -46; y < 38; y += PEN.hatchGap) {
      cuts.moveTo(-10, y);
      cuts.bezierCurveTo(33, y - 30, 39, y + 21, 92, y + 4);
      cuts.bezierCurveTo(155, y - 18, 173, y + 18, 215, y - 2);
    }
    hatch(c, shell, cuts, wash(C.ink, 0.43));
    line(c, shell, C.inkSoft);
    line(c, folds, C.water, 1.2);
  });

  const hit = landing(HIT);
  const hitPaired = timeline(hit, WORKED).paired;
  const scenes: Scene[] = [
    {
      title: tr("Cas9 在找目标", "Cas9 is searching"),
      say: tr(
        "Cas9 带着一小段向导 RNA 在细胞里乱撞。按“下一步”，看它落到 DNA 上会怎样。",
        "Cas9 carries a short guide RNA and bumps around the cell. Press Next step to see what happens when it lands on DNA.",
      ),
      l: landing(NO_TAG), from: 0, to: 0,
    },
    {
      title: tr("先找 GG 标签", "First, look for the GG tag"),
      say: tr(
        "Cas9 落到 DNA 上，先看旁边有没有它认的小标签：两个 G，写作 GG。这里是 TC，它不掰开 DNA，直接离开。",
        "Cas9 lands on the DNA and first checks beside it for the tag it knows: two Gs, written GG. Here it finds TC, so it leaves without opening the DNA.",
      ),
      l: landing(NO_TAG), from: 0, to: 0,
    },
    {
      title: tr("有 GG，掰开来配", "GG found: open up and pair"),
      say: tr(
        "这一处旁边有 GG。Cas9 从标签这头掰开 DNA，让向导一个字母一个字母地去配：头两个配上了，第三个是 U 碰上 C，配不上，它松手离开。",
        "This spot has GG beside it. Cas9 opens the DNA from the tag end and the guide pairs letter by letter. The first two pair, but the third is U against C, so it lets go and leaves.",
      ),
      l: landing(NEAR), from: 0, to: 0,
    },
    {
      title: tr("找到目标", "The target"),
      say: tr(
        "又一处 GG。这回向导一个字母接一个字母全配上了：A 配 T，U 配 A，G 配 C（向导是 RNA，用 U 代替 T）。图里只画了 8 个字母，真实的向导有 20 个。",
        "Another GG. This time every letter of the guide pairs, one after another: A with T, U with A, G with C (the guide is RNA, with U in place of T). Only 8 letters are drawn; a real guide has 20.",
      ),
      l: hit, from: 0, to: hitPaired,
    },
    {
      title: tr("两条链都剪断", "Both strands cut"),
      say: tr(
        "全都配上了，Cas9 把 DNA 的两条链都剪断。",
        "With every letter paired, Cas9 cuts both strands of the DNA.",
      ),
      l: hit, from: hitPaired, to: 0,
    },
    {
      title: tr("细菌自己的名单", "The bacterium's own list"),
      say: tr(
        "这是细菌自己 DNA 里的名单。这段间隔和刚才的目标一字不差，向导每个字母都配得上；可它旁边接的是重复序列，没有 GG，Cas9 根本不掰开，也就不会剪。",
        "This is the list in the bacterium's own DNA. The spacer has the same letters as the target, so every letter would pair. But a repeat sits beside it, not GG, so Cas9 never opens it and never cuts.",
      ),
      l: landing(LIST), from: 0, to: 0,
    },
  ];
  for (const sc of scenes) if (!sc.to && sc !== scenes[0]) sc.to = timeline(sc.l, WORKED).end;
  const searchTitle = tr("随机搜索", "The search");
  const searchSay = tr(
    "现在连起来快放：Cas9 随机落脚，大多数地方没有 GG，有 GG 的也多半配不上，直到撞上目标。",
    "Now at speed: Cas9 lands at random. Most spots have no GG, and most GG spots don't pair, until it hits the target.",
  );
  /** The last step, the search, after the worked scenes. */
  const STEPS = scenes.length;

  let step = 0;
  let t = 0;
  let search = newSearch();
  let single = false;
  let previous = "";
  let nextLabel = "";

  function go(i: number, jump = false) {
    step = Math.max(0, i);
    one.style.display = run.style.display = step === STEPS ? "" : "none";
    if (step === STEPS) {
      search = newSearch();
      single ||= still;
    } else {
      const sc = scenes[step];
      t = jump || still ? sc.to : sc.from;
    }
    back.disabled = step === 0;
    const nl = step === STEPS ? tr("再搜一次", "Search again") : tr("下一步", "Next step");
    if (nl !== nextLabel) next.textContent = nextLabel = nl;
    markRestart(next, step === STEPS);
    draw();
  }

  function draw() {
    const { ctx: c, w, h } = s;
    c.fillStyle = C.water;
    c.fillRect(0, 0, w, h);
    c.lineCap = c.lineJoin = "round";
    const searching = step === STEPS;
    const title = searching ? searchTitle : scenes[step].title;
    label(c, title, 13, 20, { weight: 600, size: 15, halo: false });
    if (step > 0) stepDots(c, step, STEPS, w - 13 - (STEPS - 1) * 6, 20);

    const size = Math.min(34, (w - 44) / COLS, (h - 128) / 6.4);
    const lift = size * 0.7;
    // Worked scenes centre the close-up; the search adds a strip and a tally below it.
    const content = 3.55 * size + 2.4 * size + 64 + (searching ? 66 : 0);
    const gY = Math.max(52 + 2.4 * size, (h - content) / 2 + 30 + 2.4 * size);
    const l = searching ? search.l : scenes[step].l;
    const pace = single ? ONE : FAST;
    const p = searching
      ? pose(search.l, search.t, pace, false)
      : step === 0 ? { ...pose(l, 0, WORKED, true), alpha: 1 } : pose(l, t, WORKED, true);
    const lowY = closeUp(c, w, size, gY, lift, l, p, step === STEPS - 1);

    let text = (step ? `${stepText(step, STEPS)} · ` : "") + (searching ? searchSay : scenes[step].say);
    if (searching) text = (single ? "" : text + " ") + tally(c, w, lowY + size / 2 + 36, search, pace);
    if (text !== previous) out.textContent = previous = text;
  }

  /** The close-up of one landing; returns the lower strand's centre line. */
  function closeUp(c: CanvasRenderingContext2D, w: number, size: number, gY: number, liftH: number, l: Landing, p: Pose, list: boolean): number {
    const left = (w - COLS * size) / 2;
    const xAt = (j: number) => left + (j + 0.5) * size;
    const guideY = gY - p.lift * liftH;
    const pairY = gY + 1.25 * size;
    const upY = pairY + size;
    const lowY = upY + 1.3 * size;
    const upAt = (j: number) => upY - (j < GUIDE ? p.peel[j] : 0) * (upY - pairY);
    const lower = l.lower;
    const upper = [...lower].map(b => PAIR[b]);

    // Each strand is a thread through its letters, broken where Cas9 cuts.
    for (const strand of [0, 1]) {
      const yAt = (j: number) => strand ? lowY : upAt(j);
      const gap = p.cut * 6;
      c.strokeStyle = C.inkSoft;
      c.lineWidth = PEN.contour;
      c.beginPath();
      c.moveTo(left - size * 0.4, yAt(0));
      for (let j = 0; j < COLS; j++) {
        if (p.cut > 0 && j === CUT) {
          const x = left + CUT * size;
          c.lineTo(x - gap, (yAt(j - 1) + yAt(j)) / 2);
          c.moveTo(x + gap, (yAt(j - 1) + yAt(j)) / 2);
        }
        c.lineTo(xAt(j), yAt(j));
      }
      c.lineTo(left + COLS * size + size * 0.4, yAt(COLS - 1));
      c.stroke();
    }
    // Rungs: upper to lower while the DNA is closed, guide to upper once it opens.
    for (let j = 0; j < COLS; j++) {
      const peel = j < GUIDE ? p.peel[j] : 0;
      const x = xAt(j);
      if (peel < 0.5) {
        c.globalAlpha = 1 - peel * 2;
        c.fillStyle = C.machine;
        c.fillRect(x - 0.75, upAt(j) + size * 0.4, 1.5, lowY - upAt(j) - size * 0.8);
        c.globalAlpha = 1;
      }
      if (peel > 0.6 && j !== p.miss) {
        c.globalAlpha = (peel - 0.6) / 0.4;
        c.fillStyle = C.membrane;
        c.fillRect(x - 1, guideY + size * 0.4, 2, upAt(j) - guideY - size * 0.8);
        c.globalAlpha = 1;
      }
    }

    // Cas9 with its guide, sliding in from above and away again.
    c.globalAlpha = p.alpha;
    c.save();
    c.translate(left, guideY);
    c.scale(COLS * size / 204, size / 28);
    c.drawImage(protein, -9, -45, 222, 76);
    c.restore();
    label(c, tr("Cas9 和向导 RNA（20 个字母只画了 8 个）", "Cas9 + guide RNA (8 of its 20 letters shown)"), w / 2, guideY - 1.7 * size - 10, { align: "center", weight: 600, halo: C.water });
    for (let j = 0; j < GUIDE; j++) {
      const paired = p.peel[j] > 0.9 && j !== p.miss;
      letter(c, TARGET[j] === "T" ? "U" : TARGET[j], xAt(j), guideY, size * 0.92, true, paired || j === p.active ? "lit" : j === p.miss ? "miss" : "plain");
    }
    c.globalAlpha = 1;
    if (p.miss >= 0) {
      label(c, "×", xAt(p.miss), (guideY + upAt(p.miss)) / 2, { size: 18, weight: 700, align: "center", halo: C.water });
    }

    for (let j = 0; j < COLS; j++) {
      const lit = j < GUIDE && (p.peel[j] > 0.9 && j !== p.miss || j === p.active);
      letter(c, upper[j], xAt(j), upAt(j), size, false, lit ? "lit" : j === p.miss ? "miss" : "plain");
      letter(c, lower[j], xAt(j), lowY, size, false, "plain");
    }

    // The tag spot on the lower strand, once Cas9 has docked.
    if (p.tag > 0) {
      const tx = left + TAG * size;
      c.strokeStyle = C.ink;
      c.lineWidth = 2;
      c.beginPath();
      c.roundRect(tx - 2, lowY - size / 2 - 3, size * 2 + 4, size + 6, 6);
      c.stroke();
      const found = lower.slice(TAG, TAG + 2);
      const note = p.tag < 2 ? tr("有 GG 吗？", "GG here?")
        : l.tag ? tr("GG 标签", "GG tag") : tr(`${found}，不是 GG`, `${found}, not GG`);
      // Right-aligned under the box, so the longer notes stay inside the canvas on phones.
      label(c, note, Math.min(tx + size * 2 + 2, w - 12), lowY + size / 2 + 15, { align: "right", weight: 600, halo: C.water });
    }
    if (list) {
      // The spacer and the repeat that follows it in the bacterium's list.
      const y = lowY + size / 2 + 38;
      const brace = (a: number, b: number, text: string) => {
        c.strokeStyle = C.inkSoft;
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(left + a * size + 3, y - 12);
        c.lineTo(left + a * size + 3, y - 8);
        c.lineTo(left + b * size - 3, y - 8);
        c.lineTo(left + b * size - 3, y - 12);
        c.stroke();
        label(c, text, left + (a + b) / 2 * size, y + 5, { align: "center", halo: C.water });
      };
      brace(0, GUIDE, tr("间隔", "Spacer"));
      brace(GUIDE, COLS, tr("重复", "Repeat"));
    }
    if (p.cut > 0) {
      // A dashed line through both strands marks where they were cut.
      const x = left + CUT * size;
      c.globalAlpha = p.cut;
      c.strokeStyle = C.ink;
      c.lineWidth = 1.5;
      c.setLineDash([3, 3]);
      c.beginPath();
      c.moveTo(x, pairY - size * 0.55);
      c.lineTo(x, lowY + size * 0.55);
      c.stroke();
      c.setLineDash([]);
      label(c, tr("剪断", "Cut"), left + CUT * size, lowY + size / 2 + 15, { align: "center", weight: 600, halo: C.water });
      c.globalAlpha = 1;
    }
    return lowY;
  }

  /** The whole fragment with the current landing boxed, and the three outcomes counted. */
  function tally(c: CanvasRenderingContext2D, w: number, y: number, sr: Search, pace: Pace): string {
    const start = 52;
    const unit = (w - start - 14) / FRAG;
    label(c, "DNA", 13, y, { weight: 600, halo: false });
    c.fillStyle = C.machine;
    for (let i = 0; i < FRAG; i++) c.fillRect(start + i * unit + 0.6, y - 5, unit - 1.2, 10);
    const from = sr.i ? sr.plan[sr.i - 1] : sr.plan[0];
    const to = sr.plan[sr.i];
    const k = easeInOut(sr.t / pace.drop);
    c.strokeStyle = C.ink;
    c.lineWidth = 2;
    c.strokeRect(start + (from + (to - from) * k) * unit, y - 10, COLS * unit, 20);

    const parts = [tr("没有 GG", "No GG"), tr("有 GG，配不上", "GG, mismatch"), tr("剪断", "Cut")];
    // A landing held at its end in one-landing mode already counts.
    const counts = sr.counts.slice();
    if (single && !sr.done && sr.t >= timeline(sr.l, pace).end) counts[sr.l.tag ? 1 : 0]++;
    parts.forEach((p, i) => {
      const x = w * (i + 0.5) / 3;
      label(c, String(counts[i]), x, y + 27, { align: "center", size: 16, weight: 600, halo: false });
      label(c, p, x, y + 45, { align: "center", halo: false });
    });
    const n = sr.counts[0] + sr.counts[1] + sr.counts[2];
    if (single && !sr.done) {
      const k = sr.i + 1;
      if (sr.t < timeline(sr.l, pace).end) return tr(`第 ${k} 次落脚……`, `Landing ${k}…`);
      return sr.l.tag
        ? tr(`第 ${k} 次落脚：有 GG，DNA 掰开来配，第 ${sr.l.pairs + 1} 个字母配不上，Cas9 松开。按“落一脚”看下一次。`,
          `Landing ${k}: GG is there, so the DNA opens, but letter ${sr.l.pairs + 1} doesn't pair and Cas9 lets go. Press “One landing” for the next.`)
        : tr(`第 ${k} 次落脚：旁边没有 GG，DNA 不打开，Cas9 走开。按“落一脚”看下一次。`,
          `Landing ${k}: no GG beside it, so the DNA stays shut and Cas9 moves on. Press “One landing” for the next.`);
    }
    if (!sr.done) return tr(`落脚 ${sr.i + 1} 次……`, `Landing ${sr.i + 1}…`);
    return tr(
      `这一回落脚 ${n} 次：${sr.counts[0]} 次没有 GG，${sr.counts[1]} 次有 GG 但配不上，第 ${n} 次剪断。`,
      `This time: ${n} landings, ${sr.counts[0]} with no GG, ${sr.counts[1]} with GG but a mismatch, and a cut on landing ${n}.`,
    );
  }

  animate(host, (dt) => {
    if (step === STEPS) {
      if (search.done) return;
      const pace = single ? ONE : FAST;
      if (single && search.t >= timeline(search.l, pace).end) return;
      advance(search, still ? 99 : dt, pace, single);
    } else {
      const sc = scenes[step];
      if (t >= sc.to) return;
      t = Math.min(sc.to, t + dt);
    }
    draw();
  });
  go(0);
}

/** How one landing goes: the tag check, then pairing from the tag end. */
function landing(lower: string): Landing {
  const tag = lower.slice(TAG, TAG + 2) === "GG";
  let pairs = 0;
  while (pairs < GUIDE && lower[GUIDE - 1 - pairs] === TARGET[GUIDE - 1 - pairs]) pairs++;
  return { lower, tag, pairs };
}

/** When a landing docks, finishes its tag check, finishes pairing and ends (leaving or cut). */
function timeline(l: Landing, p: Pace) {
  const checked = p.drop + p.check;
  if (!l.tag) return { checked, paired: checked, end: checked + p.leave };
  const tried = Math.min(GUIDE, l.pairs + 1);
  const paired = checked + tried * p.letter;
  return { checked, paired, end: paired + (l.pairs === GUIDE ? p.cut : p.leave) };
}

/** The picture at time t of a landing. A worked landing leaves a faded Cas9 behind; a fast one vanishes. */
function pose(l: Landing, t: number, p: Pace, ghost: boolean): Pose {
  const { checked, paired } = timeline(l, p);
  const peel = new Array<number>(GUIDE).fill(0);
  const drop = easeInOut(t / p.drop);
  const out: Pose = { lift: 1 - drop, alpha: 0.35 + 0.65 * drop, tag: 0, peel, active: -1, miss: -1, cut: 0 };
  if (t < p.drop) return out;
  out.tag = t < p.drop + p.check * 0.5 ? 1 : 2;
  if (l.tag) {
    for (let k = 0; k < GUIDE && k <= l.pairs; k++) {
      const start = checked + k * p.letter;
      if (t < start) break;
      const j = GUIDE - 1 - k;
      const f = easeInOut((t - start) / (p.letter * 0.7));
      if (k < l.pairs) peel[j] = f;
      else {
        peel[j] = 0.4 * f;
        if (t >= start + p.letter * 0.5) out.miss = j;
      }
      if (t < start + p.letter) out.active = j;
    }
  }
  if (t < paired) return out;
  if (l.tag && l.pairs === GUIDE) {
    out.cut = easeInOut((t - paired) / p.cut);
    return out;
  }
  const e = easeInOut((t - paired) / p.leave);
  for (let j = 0; j < GUIDE; j++) peel[j] *= 1 - e;
  out.active = -1;
  out.lift = e;
  out.alpha = 1 - e * (ghost ? 0.7 : 1);
  return out;
}

/** A fragment with the target and two near misses beside GG, and a plan of landings that reaches the target in about ten seconds. */
function newSearch(): Search {
  const letters = Array.from({ length: FRAG }, () => BASES[rand(4)]);
  // Three windows, in random order: the target and two decoys with GG.
  const gaps = [0, 0, 0, 0];
  for (let k = FRAG - 3 * COLS; k > 0; k--) gaps[rand(4)]++;
  const starts: number[] = [];
  let x = gaps[0];
  for (let k = 0; k < 3; k++) {
    starts.push(x);
    x += COLS + gaps[k + 1];
  }
  const targetAt = starts.splice(rand(3), 1)[0];
  const write = (at: number, text: string) => [...text].forEach((b, i) => { letters[at + i] = b; });
  write(targetAt, TARGET);
  write(targetAt + TAG, "GG");
  for (const at of starts) {
    // A decoy pairs one to three letters from the tag end, then fails.
    const m = 1 + rand(3);
    for (let k = 0; k < m; k++) letters[at + GUIDE - 1 - k] = TARGET[GUIDE - 1 - k];
    const j = GUIDE - 1 - m;
    letters[at + j] = BASES.replace(TARGET[j], "")[rand(3)];
    write(at + TAG, "GG");
  }
  const frag = letters.join("");
  // Most landings find no GG; two or three land on a decoy; the last finds the target.
  const plan: number[] = [];
  const hitAt = 12 + rand(5);
  while (plan.length < hitAt) {
    const p = rand(FRAG - COLS + 1);
    if (frag.slice(p + TAG, p + TAG + 2) !== "GG") plan.push(p);
  }
  for (let k = 2 + rand(2); k > 0; k--) plan[1 + rand(hitAt - 1)] = starts[rand(2)];
  plan.push(targetAt);
  return { frag, plan, i: 0, t: 0, l: landing(frag.slice(plan[0], plan[0] + COLS)), counts: [0, 0, 0], done: false };
}

/**
 * Moves the search on by dt seconds, counting each landing as it ends. With
 * `hold`, it rests at the end of the current landing; `onward` then starts the next.
 */
function advance(sr: Search, dt: number, pace: Pace, hold = false, onward = false): void {
  sr.t += dt;
  for (;;) {
    const { end } = timeline(sr.l, pace);
    if (sr.t < end) return;
    if (hold && !onward && !(sr.l.tag && sr.l.pairs === GUIDE)) {
      sr.t = end;
      return;
    }
    onward = false;
    if (sr.l.tag && sr.l.pairs === GUIDE) {
      sr.counts[2]++;
      sr.t = end;
      sr.done = true;
      return;
    }
    sr.counts[sr.l.tag ? 1 : 0]++;
    sr.t -= end;
    sr.i++;
    const p = sr.plan[sr.i];
    sr.l = landing(sr.frag.slice(p, p + COLS));
  }
}

function letter(c: CanvasRenderingContext2D, base: string, x: number, y: number, size: number, rna: boolean, style: "plain" | "lit" | "miss") {
  const lit = style === "lit";
  c.fillStyle = lit ? C.membrane : C.card;
  c.strokeStyle = style === "miss" ? C.ink : lit || rna ? C.inkSoft : C.machine;
  c.lineWidth = style === "miss" ? 2.5 : lit ? PEN.contour : 1;
  c.beginPath();
  c.roundRect(x - size / 2 + 1.5, y - size / 2 + 1.5, size - 3, size - 3, rna ? size / 2 : 4);
  c.fill();
  c.stroke();
  label(c, base, x, y, { size: Math.min(15, Math.max(11, size * 0.5)), align: "center", weight: 600, color: lit ? C.card : C.ink, halo: false });
}

function rand(n: number): number {
  return Math.floor(Math.random() * n);
}
