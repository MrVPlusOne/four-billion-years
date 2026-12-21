// What happens after Cas9 cuts, one press per step. The cut breaks both
// strands. Joined back in a hurry, the ends often lose or gain a letter; one
// lost letter shifts every later group of three, so the reading soon meets a
// stop and the gene is broken. Given a template whose ends match both sides of
// the cut, the cell copies it across the gap instead, writing in the template's
// changed letters: the gene still reads in step, with one amino acid changed.

import { animateStep } from "./step-player";
import { C, button, easeInOut, guide, label, mix, readout, reducedMotion, row, stage, stepDots, stepText, markRestart } from "./lib";
import { tr } from "../i18n";

/** Five groups of three: ATG CCT CTG AAT GGC. Cas9 cuts after letter 6. */
const GENE = "ATGCCTCTGAATGGC";
const EDITED = "ATGCCTGAGAATGGC";
const CUT = 6;
/** The letter the hurried join loses: the C that starts the third group. */
const LOST = 6;
const PAIR: Record<string, string> = { A: "T", T: "A", G: "C", C: "G" };
const STEP_S = 1.4;

type Reading = "none" | "original" | "shifted" | "edited";
interface Pose {
  gap: number;
  lost: number;
  template: number;
  written: number;
  cas9: number;
}
interface Step {
  title: string;
  say: string;
  pose: Pose;
  reading: Reading;
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.42, 340, () => draw(), 0.72);
  const ctl = row(host);
  const still = reducedMotion();
  const back = button(ctl, tr("上一步", "Back"), () => go(step - 1, 1));
  const next = button(ctl, "", () => go(step === STEPS.length - 1 ? 0 : step + 1), "btn-primary");
  const out = readout(host);
  out.setAttribute("aria-live", "polite");

  const at = (gap: number, lost: number, template: number, written: number, cas9: number): Pose => ({ gap, lost, template, written, cas9 });
  const STEPS: Step[] = [
    {
      title: tr("剪之前", "Before the cut"),
      say: tr("一个基因里的一段。三个字母一组读出一个氨基酸（第四集），画成一颗颗珠子。Cas9 已经找到目标，停在上面。",
        "A stretch of a gene. Each group of three letters is read as one amino acid (episode 4), drawn as a bead. Cas9 has found its target and sits on it."),
      pose: at(0, 0, 0, 0, 1), reading: "original",
    },
    {
      title: tr("两条链一起剪断", "Both strands cut"),
      say: tr("Cas9 在同一处把两条链都剪断，DNA 断成了两截。细胞不能让它断着，马上动手修。",
        "Cas9 cuts both strands at the same place, and the DNA falls into two pieces. The cell can't leave it broken and starts a repair at once."),
      pose: at(1, 0, 0, 0, 1), reading: "none",
    },
    {
      title: tr("急着接回去", "Joined in a hurry"),
      say: tr("最常见的修法，是把两截断头直接接回去。接得匆忙，接口处常常多出或丢掉一两个字母：这一回丢了一个 C。",
        "The commonest repair simply joins the two broken ends back together. Done in a hurry, it often adds or loses a letter or two at the joint: this time a C is lost."),
      pose: at(0, 1, 0, 0, 0), reading: "none",
    },
    {
      title: tr("读错了位", "Out of step"),
      say: tr("少了一个字母，从接口往后，三个一组全错开了一位。这里紧接着的一组就成了“终止”；真实的基因里，错位后通常也很快碰上一个。蛋白质造到一半就断了：这个基因坏了。",
        "With one letter gone, every group of three after the joint is shifted by one. Here the very next group is already a stop; in a real gene one usually turns up soon. The protein ends half made: the gene is broken."),
      pose: at(0, 1, 0, 0, 0), reading: "shifted",
    },
    {
      title: tr("从头再来：递上模板", "Start again, with a template"),
      say: tr("回到没剪过的基因，换一种修法：剪断的同时，送进一小段 DNA 当模板。它两头和断口两边的字母一模一样，中间有两个字母改过（标亮的）。",
        "Back to the uncut gene, and another way to repair: along with the cut, a short piece of DNA is supplied as a template. Its two ends match the letters on either side of the cut; two letters in the middle are changed (highlighted)."),
      pose: at(1, 0, 1, 0, 1), reading: "none",
    },
    {
      title: tr("照着模板补", "Copied from the template"),
      say: tr("细胞认出模板两头和断口两边对得上，就照着模板把断口周围这一段重新抄了一遍，把两截接上。模板中间那两个改过的字母，也就一起抄了进去。",
        "The cell finds that the template's ends match both sides of the break, copies the stretch around the break from the template and joins the two pieces. The two changed letters in the template's middle are copied in with it."),
      pose: at(0, 0, 0.35, 1, 0), reading: "none",
    },
    {
      title: tr("改写了两个字母", "Two letters rewritten"),
      say: tr("修好了，读法也没错开，只是那两个字母换成了模板上的：CTG 变成 GAG，读出来的氨基酸换了一个。剪断再递上模板，就能这样改写基因里的字母。",
        "The DNA is whole and reads in step, but those two letters are now the template's: CTG became GAG, so one amino acid has changed. Cut, then supply a template, and a gene's letters can be rewritten this way."),
      pose: at(0, 0, 0, 1, 0), reading: "edited",
    },
  ];

  let step = 0;
  let time = STEP_S;
  let last = "";

  function go(i: number, progress = still ? 1 : 0) {
    if (i < 0) return;
    step = i;
    time = i ? STEP_S * progress : STEP_S;
    back.disabled = step === 0;
    next.textContent = step === STEPS.length - 1 ? tr("↺ 从头看", "↺ Start over") : tr("下一步", "Next step");
    markRestart(next, step === STEPS.length - 1);
    draw();
  }

  function pose(): Pose {
    const to = STEPS[step].pose;
    const from = step ? STEPS[step - 1].pose : to;
    const k = easeInOut(time / STEP_S);
    // Starting again with a template means a fresh copy of the gene, not the broken one.
    const base = step === 4 ? { ...from, lost: 0 } : from;
    const r = {} as Pose;
    for (const key of Object.keys(to) as (keyof Pose)[]) r[key] = base[key] + (to[key] - base[key]) * k;
    return r;
  }

  function draw() {
    const { ctx: c, w, h } = s;
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    c.lineCap = c.lineJoin = "round";
    const st = STEPS[step];
    label(c, st.title, 13, 20, { weight: 600, size: 15, halo: false });
    if (step > 0) stepDots(c, step, STEPS.length - 1, w - 13 - (STEPS.length - 2) * 6, 20);

    const p = pose();
    const u = Math.min(38, (w - 30) / (GENE.length + 2));
    const topY = Math.max(40 + 2.9 * u, h * 0.45);
    const lowY = topY + u + 4;
    // Each letter's x: the gap pushes the halves apart; the lost letter shrinks away.
    const xs: number[] = [];
    let x = (w - GENE.length * u) / 2 + (p.lost * u) / 2;
    for (let j = 0; j < GENE.length; j++) {
      const width = j === LOST ? u * (1 - p.lost) : u;
      const shift = j < CUT ? -p.gap * u * 0.6 : p.gap * u * 0.6;
      xs.push(x + width / 2 + shift);
      x += width;
    }

    // The template floats above the cut, its letters lined up with the gene's.
    if (p.template > 0.01) {
      c.globalAlpha = p.template;
      const ty = topY - 2.05 * u;
      const from = 2, to = 12;
      label(c, tr("模板（送进去的 DNA）", "Template (supplied DNA)"), (xs[from] + xs[to - 1]) / 2, ty - u * 0.85, { align: "center", weight: 600, halo: false });
      for (let j = from; j < to; j++) {
        const tx = (w - GENE.length * u) / 2 + (j + 0.5) * u;
        tile(c, tx, ty, u, EDITED[j], EDITED[j] !== GENE[j] ? "new" : "plain");
      }
      c.globalAlpha = 1;
    }

    // Cas9 sits over the cut while it works.
    if (p.cas9 > 0.01) {
      c.globalAlpha = p.cas9;
      const cx = (xs[CUT - 1] + xs[CUT]) / 2;
      c.fillStyle = mix(C.machine, C.paper, 0.35);
      c.beginPath();
      c.roundRect(cx - 2.4 * u, topY - 1.25 * u, 4.8 * u, 0.85 * u, u * 0.4);
      c.fill();
      label(c, "Cas9", cx, topY - 0.83 * u, { align: "center", weight: 600, color: C.card, halo: false });
      c.globalAlpha = 1;
    }

    // Copying sweeps left to right over the template's stretch, letters 2 to 11.
    const copied = (j: number) => j >= 2 && j < 12 && p.written > (j - 2) / 10;
    for (let j = 0; j < GENE.length; j++) {
      const gone = j === LOST ? p.lost : 0;
      if (gone > 0.98) continue;
      const changed = GENE[j] !== EDITED[j];
      const base = changed && copied(j) ? EDITED[j] : GENE[j];
      const style = changed && copied(j) ? "new" : gone > 0 ? "lost" : "plain";
      c.globalAlpha = 1 - gone;
      tile(c, xs[j], topY, u * (1 - gone * 0.5), base, style);
      tile(c, xs[j], lowY, u * (1 - gone * 0.5), PAIR[base], style);
      c.fillStyle = C.machine;
      c.fillRect(xs[j] - 0.5, topY + u / 2 - 1, 1, 6);
      c.globalAlpha = 1;
    }
    // The letter being copied from the template right now.
    if (p.written > 0 && p.written < 1) {
      const k = 2 + Math.min(9, Math.floor(p.written * 10));
      c.strokeStyle = C.ok;
      c.lineWidth = 2.5;
      c.strokeRect(xs[k] - u / 2, topY - u / 2, u, 2 * u + 4);
    }
    if (p.gap > 0.05) {
      const cx = (xs[CUT - 1] + xs[CUT]) / 2;
      label(c, tr("断口", "Break"), cx, lowY + u * 0.95, { align: "center", weight: 600 });
    }
    if (step === 2 && time >= STEP_S) {
      label(c, tr("丢了一个 C", "A C is lost"), xs[LOST - 1] + u / 2, lowY + u * 0.95, { align: "center", weight: 600 });
    }

    const k = st.reading === "none" ? 0 : still ? 1 : Math.min(1, time / STEP_S);
    if (k > 0) reading(c, xs, lowY + u * 0.75, u, st.reading, k);

    const text = (step ? `${stepText(step, STEPS.length - 1)} · ` : "") + st.say;
    if (text !== last) out.textContent = last = text;
  }

  /** Brackets under each group of three, with its bead, revealed left to right. */
  function reading(c: CanvasRenderingContext2D, xs: number[], y: number, u: number, kind: Reading, k: number) {
    const seq = kind === "edited" ? EDITED : kind === "shifted" ? GENE.slice(0, LOST) + GENE.slice(LOST + 1) : GENE;
    const pos = kind === "shifted" ? xs.filter((_, j) => j !== LOST) : xs;
    const groups = Math.floor(seq.length / 3);
    const shown = Math.ceil(k * groups);
    const r = Math.min(u * 0.36, 9);
    for (let g = 0; g < shown; g++) {
      const a = pos[3 * g] - u / 2 + 2, b = pos[3 * g + 2] + u / 2 - 2;
      const mid = (a + b) / 2;
      const codon = seq.slice(3 * g, 3 * g + 3);
      const stop = codon === "TAA" || codon === "TAG" || codon === "TGA";
      c.strokeStyle = C.machine;
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(a, y); c.lineTo(a, y + 4); c.lineTo(b, y + 4); c.lineTo(b, y);
      c.moveTo(mid, y + 4); c.lineTo(mid, y + 14);
      c.stroke();
      const by = y + 14 + r;
      if (stop) {
        c.fillStyle = C.ink;
        c.fillRect(mid - r, by - r, 2 * r, 2 * r);
        label(c, tr("终止", "Stop"), mid, by + r + 11, { align: "center", weight: 600, size: 12 });
        break;
      }
      const changed = kind === "edited" && codon !== GENE.slice(3 * g, 3 * g + 3);
      c.fillStyle = changed ? C.ok : C.membrane;
      c.beginPath();
      c.arc(mid, by, r, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = C.inkSoft;
      c.lineWidth = 1;
      c.stroke();
      if (changed) label(c, tr("换了一个", "Changed"), mid, by + r + 11, { align: "center", weight: 600, size: 12 });
    }
  }

  animateStep(ctl, () => time < STEP_S, dt => {
    time = Math.min(STEP_S, time + dt);
    draw();
  });
  go(0);
  back.dataset.action = "back";
  next.dataset.action = "advance";
  guide(el, (index, tick) => go(index, tick / 100));
}

function tile(c: CanvasRenderingContext2D, x: number, y: number, size: number, base: string, style: "plain" | "new" | "lost") {
  const lit = style === "new";
  c.fillStyle = lit ? C.ok : style === "lost" ? C.line : C.card;
  c.strokeStyle = lit ? C.inkSoft : C.machine;
  c.lineWidth = 1;
  c.beginPath();
  c.roundRect(x - size / 2 + 1.2, y - size / 2 + 1.2, size - 2.4, size - 2.4, 3);
  c.fill();
  c.stroke();
  label(c, base, x, y, { size: Math.min(14, Math.max(10, size * 0.5)), align: "center", weight: 600, color: lit ? C.card : C.ink, halo: false });
}
