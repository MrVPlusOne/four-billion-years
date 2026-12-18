// Cas9 looking for its target. The protein lands on DNA wherever random
// collisions bring it, checks for the short "GG" tag it needs next to a
// target, and only then opens the DNA and compares its guide RNA letter by
// letter. A mismatch sends it off again; a full match cuts both strands.

import { C, PEN, animate, button, easeInOut, label, mix, playButton, readout, row, stage, wash } from "./lib";
import { bloom, fill, grain, hatch, line, plate } from "./illustration";
import { tr } from "../i18n";

/** Guide length shown (real guides are 20 letters). */
const GUIDE = 8;
const BASES = "ATGC";
const PAIR: Record<string, string> = { A: "T", T: "A", G: "C", C: "G" };

type Phase = "fly" | "pam" | "zip" | "leave" | "cut";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.53, 355, () => draw(), 1.03);
  const ctl = row(host);
  const out = readout(host);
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
    pos = 0;
    land();
    draw();
  };

  const guide = () => seq.slice(target, target + GUIDE);

  const land = () => {
    fromX = pos;
    const N = seq.length;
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

  let previous = "";
  function draw() {
    const { ctx: c, w, h } = s;
    const moving = phase === "fly";
    const leaving = phase === "leave";
    const cut = phase === "cut";
    const drop = moving ? easeInOut(t / 0.35) : 1;
    const retreat = leaving ? easeInOut(t / 0.45) : 0;
    const split = cut ? easeInOut(t / 0.65) : 0;
    const message = moving ? tr("随机落脚", "Landing at random")
      : phase === "pam" ? tr("先看标签", "Checking the tag")
      : phase === "zip" ? tr("逐个配对", "Pairing letters")
      : cut ? tr("两条链都剪断了", "Both strands cut")
      : mismatchAt >= 0 ? tr("配不上，离开", "Mismatch · letting go") : tr("没有标签，离开", "No tag · letting go");
    c.fillStyle = C.water;
    c.fillRect(0, 0, w, h);
    label(c, message, w / 2, 22, { weight: 600, size: 15, align: "center", halo: false });

    // A fixed-size close-up makes every base readable on phones. The small
    // strip below locates this landing on the whole DNA fragment.
    const size = Math.min(32, (w - 58) / (GUIDE + 2));
    const left = (w - (GUIDE + 2) * size) / 2;
    const y = h * 0.53;
    const lower = y + size + 9;
    const guideY = y - size * 2.14 - (1 - drop + retreat) * 18;
    const cutAt = GUIDE - 3;
    const spread = split * 13;
    const xAt = (j: number) => left + (j + 0.5) * size + (j < cutAt ? -spread : spread);
    const open = (j: number) => (phase === "zip" || cut) && j >= GUIDE - checked && j < GUIDE;
    c.globalAlpha = 1 - Math.max(split, retreat);
    c.save();
    c.translate(left, guideY);
    c.scale(GUIDE * size / 204, size / 28);
    c.drawImage(protein, -9, -45, 222, 76);
    c.restore();
    label(c, tr("Cas9 和向导 RNA", "Cas9 + guide RNA"), left + size * GUIDE / 2, guideY - size * 0.92, { align: "center", weight: 600, halo: C.water });
    c.globalAlpha = 1;

    const g = guide();
    for (let j = 0; j < GUIDE + 2; j++) {
      const x = xAt(j);
      const i = pos + j;
      const paired = open(j);
      const active = phase === "zip" && j === GUIDE - checked - 1;
      const up = paired ? (1 - split) * size * 1.05 : 0;
      c.fillStyle = paired ? C.membrane : C.machine;
      c.fillRect(x - 0.75, y + size * 0.4, 1.5, lower - y - size * 0.8);
      letter(c, seq[i], x, y - up, size, false, active);
      letter(c, PAIR[seq[i]], x, lower, size, false, active);
      if (j >= GUIDE || split === 1) continue;
      c.globalAlpha = 1 - Math.max(retreat, split);
      const gy = paired ? y : guideY;
      letter(c, g[j] === "T" ? "U" : g[j], x, gy, size * 0.92, true, paired || active);
      if (mismatchAt === i) {
        label(c, "×", x, (gy + y) / 2, { size: 16, color: C.selfish, weight: 700, align: "center", halo: false });
      }
      c.globalAlpha = 1;
    }
    if (!moving && !cut) {
      c.strokeStyle = C.ink;
      c.lineWidth = 2;
      c.beginPath();
      c.roundRect(left + GUIDE * size - 1, y - size / 2 - 2, size * 2 + 2, size + 4, 6);
      c.stroke();
      const tag = phase === "pam" || (leaving && mismatchAt < 0) ? tr("标签？", "Tag?") : tr("标签", "Tag");
      label(c, tag, left + (GUIDE + 1) * size, y - size / 2 - 16, { align: "center", weight: 600, halo: false });
    }
    if (cut) {
      c.strokeStyle = C.selfish;
      c.lineWidth = 2;
      c.setLineDash([4, 4]);
      c.beginPath();
      c.moveTo(w / 2, y - size * 0.9);
      c.lineTo(w / 2, lower + size * 0.9);
      c.stroke();
      c.setLineDash([]);
    }
    const unit = (w - 82) / seq.length;
    const start = 62;
    const base = h - 29;
    label(c, "DNA", 16, base, { weight: 600, halo: false });
    c.fillStyle = C.machine;
    for (let i = 0; i < seq.length; i++) c.fillRect(start + i * unit + 0.6, base - 5, unit - 1.2, 10);
    const u = start + (fromX + (pos - fromX) * drop) * unit;
    c.strokeStyle = C.ink;
    c.lineWidth = 2;
    c.strokeRect(u, base - 10, (GUIDE + 2) * unit, 20);
    const text = tr(
      `${message} · 落脚 ${landings} 次，遇到标签 ${tags} 次，共比对 ${compared} 个字母。`,
      `${message} · Landings ${landings} · Tags found ${tags} · Letters compared ${compared}`,
    );
    if (text !== previous) out.textContent = previous = text;
  }

  const play = playButton(ctl, true, (on) => {
    if (on && phase === "cut" && t >= 0.65) reset();
  });
  button(ctl, tr("↺ 换一段 DNA 再来", "↺ New stretch of DNA"), () => reset());
  animate(s.canvas, (dt) => {
    if (!play.isPlaying()) return;
    tick(dt);
    draw();
    if (phase === "cut" && t >= 0.65) play.set(false);
  });
  reset();
}

function letter(c: CanvasRenderingContext2D, base: string, x: number, y: number, size: number, rna: boolean, active: boolean) {
  c.fillStyle = active ? C.membrane : C.card;
  c.strokeStyle = active || rna ? C.inkSoft : C.machine;
  c.lineWidth = active ? PEN.contour : 1;
  c.beginPath();
  c.roundRect(x - size / 2 + 1.5, y - size / 2 + 1.5, size - 3, size - 3, rna ? size / 2 : 4);
  c.fill();
  c.stroke();
  label(c, base, x, y, { size: Math.min(15, Math.max(11, size * 0.58)), align: "center", weight: 600, color: active ? C.card : C.ink, halo: false });
}
