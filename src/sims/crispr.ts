// Cas9 looking for its target. The protein lands on DNA wherever random
// collisions bring it, checks for the short "GG" tag it needs next to a
// target, and only then opens the DNA and compares its guide RNA letter by
// letter. A mismatch sends it off again; a full match cuts both strands.

import { FONT, animate, button, css, playButton, readout, row, stage } from "./lib";
import { tr } from "../i18n";

/** Guide length shown (real guides are 20 letters). */
const GUIDE = 8;
const BASES = "ATGC";
const PAIR: Record<string, string> = { A: "T", T: "A", G: "C", C: "G" };
const BASE_COLORS: Record<string, string> = { A: "#3d8b5a", T: "#c2562b", U: "#c2562b", G: "#b88a1e", C: "#2f6db5" };

type Phase = "fly" | "pam" | "zip" | "leave" | "cut";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.36, 300, () => draw(), 0.75);
  const ctl = row(host);
  const play = playButton(ctl, true);
  button(ctl, tr("↺ 换一段 DNA 再来", "↺ New stretch of DNA"), () => reset());
  const out = readout(host);

  let seq = "";
  let target = 0;
  let pos = 0;
  let phase: Phase = "fly";
  let t = 0;
  /** Letters compared so far in this landing, from the tag end. */
  let checked = 0;
  let mismatchAt = -1;
  let landings = 0;
  let tags = 0;
  let compared = 0;
  let fromX = 0;

  const n = () => (s.w < 520 ? 22 : 40);

  const reset = () => {
    const N = n();
    const letters = Array.from({ length: N }, () => BASES[Math.floor(Math.random() * 4)]);
    target = 2 + Math.floor(Math.random() * (N - GUIDE - 5));
    // The target is followed by its tag; a few decoys share the tag or part of the guide.
    letters[target + GUIDE] = "G";
    letters[target + GUIDE + 1] = "G";
    seq = letters.join("");
    landings = 0;
    tags = 0;
    compared = 0;
    land();
  };

  const guide = () => seq.slice(target, target + GUIDE);

  const land = () => {
    fromX = pos;
    const N = n();
    // A landing anywhere the guide could fit, chosen by random collision.
    pos = Math.floor(Math.random() * (N - GUIDE - 1));
    phase = "fly";
    t = 0;
    checked = 0;
    mismatchAt = -1;
    landings++;
  };

  function tick(dt: number) {
    t += dt;
    if (phase === "fly" && t > 0.35) {
      phase = "pam";
      t = 0;
    } else if (phase === "pam" && t > 0.35) {
      t = 0;
      if (seq.slice(pos + GUIDE, pos + GUIDE + 2) === "GG") {
        tags++;
        phase = "zip";
      } else phase = "leave";
    } else if (phase === "zip" && t > 0.22) {
      t = 0;
      // Compare from the tag end, one letter at a time.
      const i = pos + GUIDE - 1 - checked;
      compared++;
      if (seq[i] !== guide()[GUIDE - 1 - checked]) {
        mismatchAt = i;
        phase = "leave";
      } else if (++checked === GUIDE) phase = "cut";
    } else if (phase === "leave" && t > 0.45) land();
  }

  function draw() {
    const { ctx, w, h } = s;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = css("--water");
    ctx.fillRect(0, 0, w, h);
    const N = seq.length;
    const cw = (w - 16) / N;
    const x0 = 8;
    const yTop = h * 0.56;
    const yBot = yTop + cw + 6;
    const cutX = x0 + (target + GUIDE - 3) * cw;
    const split = phase === "cut" ? Math.min(1, t / 0.6) * 18 : 0;
    // Strands open where the guide has matched so far (during the search and after the cut).
    const open = (i: number) => (phase === "zip" || phase === "cut") && i >= pos + GUIDE - checked && i < pos + GUIDE;
    ctx.font = `bold ${Math.round(cw * 0.55)}px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = 0; i < N; i++) {
      const shift = phase === "cut" ? (i < target + GUIDE - 3 ? -split : split) : 0;
      const x = x0 + i * cw + cw / 2 + shift;
      const o = open(i) ? 1 : 0;
      letter(ctx, seq[i], x, yTop - o * (cw * 1.6), cw);
      letter(ctx, PAIR[seq[i]], x, yBot, cw);
      if (!o) {
        ctx.strokeStyle = css("--line");
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, yTop + cw / 2 - 1);
        ctx.lineTo(x, yBot - cw / 2 + 1);
        ctx.stroke();
      }
    }
    // Cas9 with its guide RNA.
    const k = phase === "fly" ? ease(Math.min(1, t / 0.35)) : 1;
    const lift = phase === "fly" ? (1 - k) * 60 : phase === "leave" ? Math.min(1, t / 0.45) * 70 : 0;
    const bx = x0 + (fromX + (pos - fromX) * k) * cw;
    const alpha = phase === "leave" ? 1 - Math.min(1, t / 0.45) : 1;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "rgba(122,94,167,0.22)";
    ctx.strokeStyle = "#7b5ea7";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx - 6, yTop - cw * 3.3 - lift, (GUIDE + 2) * cw + 12, cw * 5.2, 18);
    ctx.fill();
    ctx.stroke();
    const g = guide();
    for (let j = 0; j < GUIDE; j++) {
      const i = pos + j;
      const gx = x0 + i * cw + cw / 2 + (bx - (x0 + pos * cw));
      const paired = open(i) && phase !== "fly";
      const gy = paired ? yTop + 2 : yTop - cw * 2.6 - lift;
      letter(ctx, g[j] === "T" ? "U" : g[j], gx, gy, cw * 0.9, true);
      if (i === mismatchAt && phase === "leave") {
        ctx.strokeStyle = css("--accent");
        ctx.lineWidth = 3;
        ctx.strokeRect(gx - cw / 2, gy - cw / 2, cw, cw);
      }
    }
    // The tag it checks first.
    if (phase === "pam" || phase === "zip") {
      ctx.strokeStyle = seq.slice(pos + GUIDE, pos + GUIDE + 2) === "GG" ? css("--green") : css("--accent");
      ctx.lineWidth = 3;
      ctx.strokeRect(x0 + (pos + GUIDE) * cw, yTop - cw / 2 - 2, cw * 2, cw + 4);
    }
    ctx.globalAlpha = 1;
    if (phase === "cut") {
      ctx.strokeStyle = css("--accent");
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(cutX, yTop - cw * 2);
      ctx.lineTo(cutX, yBot + cw);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.font = `11px ${FONT}`;
    ctx.fillStyle = css("--muted");
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(tr("紫色：Cas9 蛋白和它带的向导 RNA（真实的向导有 20 个字母）", "purple: Cas9 and its guide RNA (real guides have 20 letters)"), 8, 14);
    ctx.fillText(tr("方框：它先找的“GG”标签", "box: the \"GG\" tag it looks for first"), 8, h - 8);
    out.innerHTML =
      tr(`落脚 <b>${landings}</b> 次 · 旁边有 GG 的 <b>${tags}</b> 次 · 一共比对了 <b>${compared}</b> 个字母`, `<b>${landings}</b> landings · <b>${tags}</b> next to a GG · <b>${compared}</b> letters compared in all`) +
      (phase === "cut"
        ? tr(" · <b class=\"hot\">找到了，两条链都剪断。</b>", " · <b class=\"hot\">found it: both strands cut.</b>")
        : "");
  }

  animate(host, (dt) => {
    if (play.isPlaying() && phase !== "cut") tick(dt);
    else if (phase === "cut") t += dt;
    draw();
  });
  reset();
}

function letter(ctx: CanvasRenderingContext2D, b: string, x: number, y: number, size: number, rna = false) {
  ctx.fillStyle = BASE_COLORS[b];
  ctx.globalAlpha *= rna ? 0.9 : 1;
  ctx.beginPath();
  ctx.roundRect(x - size / 2 + 1, y - size / 2 + 1, size - 2, size - 2, rna ? size / 2 : 3);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.fillText(b, x, y + 0.5);
  if (rna) ctx.globalAlpha /= 0.9;
}

function ease(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
}
