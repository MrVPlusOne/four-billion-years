// Cas9 looking for its target, one landing per press. Cas9 carries a guide
// RNA copied from the bacterium's list. Wherever it lands, it first checks
// the DNA beside it for a two-letter tag, GG. Only then does it open the DNA
// and pair the guide letter by letter, starting at the tag end. A mismatch
// sends it off again; a full match cuts both strands. The bacterium's own
// copy on the list matches every letter, but a repeat sits beside it instead
// of GG, so it is never opened. Then zoom out to count landings in a separate
// probability model, where a search stops at the first hit.
//
// The guide pairs with the upper strand, so the upper strand carries the
// letters complementary to the guide; the lower strand reads like the guide
// (T for U) and carries the tag. As with real Cas9, the tag (NGG) starts one
// letter past the guide's stretch, and the cut falls three letters from it.

import { stepPlayer } from "./step-player";
import { C, PEN, button, easeInOut, guide, label, mix, readout, reducedMotion, row, stage, stepDots, stepText, wash } from "./lib";
import { bloom, fill, grain, hatch, line, plate } from "./illustration";
import { landingExperiment } from "./crispr-landings";
import { tr } from "../i18n";

/** Guide letters drawn (a real guide has 20). */
const GUIDE = 8;
/** Columns in the close-up: the guide's stretch, one free letter, then the two tag letters. */
const COLS = GUIDE + 3;
const TAG = GUIDE + 1;
/** The cut falls just before this column, three letters from the tag end of the guide. */
const CUT = GUIDE - 3;
const PAIR: Record<string, string> = { A: "T", T: "A", G: "C", C: "G" };
/** The guide in DNA letters: the lower strand of its target. */
const TARGET = "GACGTTCA";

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

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.52, 380, () => draw(), 1);
  const ctl = row(host);
  const still = reducedMotion();
  let manual = true;
  const play = stepPlayer(ctl, false, running => {
    if (running) manual = false;
    if (running && t >= scenes[step].to) go(step + 1);
  });
  const back = button(ctl, tr("上一步", "Back"), () => {
    play.set(false);
    go(step - 1, 1);
  });
  const next = button(ctl, tr("下一步", "Next step"), () => {
    play.set(false);
    manual = true;
    go(step + 1);
  }, "btn-primary");
  for (const b of ctl.querySelectorAll("button")) b.style.minHeight = "40px";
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
  const STEPS = scenes.length - 1;
  let step = 0;
  let t = 0;
  let search: ReturnType<typeof landingExperiment> | undefined;

  function experiment() {
    host.style.display = "none";
    search ??= landingExperiment(el, restart => {
      host.style.display = "";
      go(restart ? 0 : STEPS, 1);
      next.focus({ preventScroll: true });
    });
    return search;
  }

  function go(i: number, progress = still ? 1 : 0) {
    if (i > STEPS) {
      play.set(false);
      return experiment().start();
    }
    step = i;
    const sc = scenes[step];
    t = sc.from + (sc.to - sc.from) * progress;
    back.disabled = step === 0;
    next.textContent = step === STEPS ? tr("看它怎么找", "Zoom out") : tr("下一步", "Next step");
    out.textContent = (step ? stepText(step, STEPS) + " · " : "") + sc.say;
    s.canvas.setAttribute("aria-label", sc.title + " · " + sc.say);
    draw();
  }

  function draw() {
    const { ctx: c, w, h } = s;
    c.fillStyle = C.water;
    c.fillRect(0, 0, w, h);
    c.lineCap = c.lineJoin = "round";
    label(c, scenes[step].title, 13, 20, { weight: 600, size: 15, halo: false });
    if (step > 0) stepDots(c, step, STEPS, w - 13 - (STEPS - 1) * 6, 20);

    const size = Math.min(34, (w - 44) / COLS, (h - 128) / 6.4);
    const lift = size * 0.7;
    const content = 3.55 * size + 2.4 * size + 64;
    const gY = Math.max(52 + 2.4 * size, (h - content) / 2 + 30 + 2.4 * size);
    const l = scenes[step].l;
    const p = pose(l, t, WORKED);
    if (step === 0) p.alpha = 1;
    closeUp(c, w, size, gY, lift, l, p, step === STEPS);
  }

  function closeUp(c: CanvasRenderingContext2D, w: number, size: number, gY: number, liftH: number, l: Landing, p: Pose, list: boolean) {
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
  }

  play.animate(host, dt => {
    if (!manual && !play.isPlaying()) return;
    const sc = scenes[step];
    if (t < sc.to) {
      t = Math.min(sc.to, t + dt);
      draw();
    } else if (play.isPlaying()) {
      if (play.read(dt)) go(step + 1);
    }
  }, () => manual && t < scenes[step].to);
  go(0);
  next.dataset.action = "advance";
  guide(el, (part, tick, previous) => {
    if (previous < 0) {
      manual = false;
      play.set(false);
    }
    if (part > STEPS) return experiment().seek(part, tick, previous < 0);
    if (search) search.host.style.display = "none";
    host.style.display = "";
    go(part, tick / 100);
  });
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

/** The picture at time t of a landing. Leave a faded Cas9 behind as it lifts away. */
function pose(l: Landing, t: number, p: Pace): Pose {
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
  out.alpha = 1 - e * 0.7;
  return out;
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
