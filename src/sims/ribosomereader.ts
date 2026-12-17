import { tr } from "../i18n";
import { animate, button, playButton, readout, row, segmented } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";

const words: Record<string, [string, string, string]> = {
  AUG: ["甲硫氨酸", "methionine", "Met"], GCU: ["丙氨酸", "alanine", "Ala"],
  UAU: ["酪氨酸", "tyrosine", "Tyr"], GGA: ["甘氨酸", "glycine", "Gly"],
  UGC: ["半胱氨酸", "cysteine", "Cys"], UUA: ["亮氨酸", "leucine", "Leu"],
  UGG: ["色氨酸", "tryptophan", "Trp"], AUA: ["异亮氨酸", "isoleucine", "Ile"],
};
const original = "AUGGCUUAUGGAUAA";
const complement: Record<string, string> = { A: "U", U: "A", C: "G", G: "C" };

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 224, tr("核糖体一次读三个字母，转运 RNA 带来相应的氨基酸，短链逐个长出来。", "A ribosome reads one triplet at a time as transfer RNAs add amino acids to a growing chain."));
  const controls = row(f.host);
  let inserted = false;
  let clock = 0;
  const play = playButton(controls, false, (on) => { if (on && clock >= 5) clock = 0; });
  button(controls, tr("读一组", "Read one"), () => { play.set(false); clock = clock >= 5 ? 0 : Math.min(5, Math.floor(clock) + 1); f.redraw(); });
  segmented(row(f.host), "", [
    { label: tr("原来的纸带", "Original strip"), value: false },
    { label: tr("第四格插入 U", "Insert U at position 4"), value: true },
  ], false, (v) => { inserted = v; clock = 0; play.set(false); f.redraw(); });
  const out = readout(f.host);
  f.drawWith(() => {
    const seq = inserted ? original.slice(0, 3) + "U" + original.slice(3) : original;
    const step = Math.min(4, Math.floor(clock)), part = clock - step;
    const word = seq.slice(step * 3, step * 3 + 3);
    const stop = word === "UAA";
    const count = Math.min(5, step + (part >= 0.63 ? 1 : 0));
    const made = Array.from({ length: count }, (_, i) => words[seq.slice(3 * i, 3 * i + 3)]).filter(Boolean);
    const x0 = 19, pitch = 20;
    const x = x0 + (3 * step + 1) * pitch;
    f.text(tr("新长出来的蛋白链", "Growing protein chain"), 12, 14, 12, "left");
    made.forEach(([, , abbreviation], i) => {
      const bx = 30 + 54 * i, by = 43 + 4 * (i % 2);
      if (i) f.line([[bx - 54, 43 + 4 * ((i - 1) % 2)], [bx, by]], f.ink, 2);
      f.box(bx - 20, by - 11, 40, 22, f.green, 10);
      f.text(abbreviation, bx, by, 11, "center", "white");
    });
    // The tRNA approaches a three-base window, deposits its bead, then withdraws.
    const arrival = Math.min(1, part / 0.4, (1 - part) / 0.3);
    const ty = 82 + 22 * Math.max(0, arrival);
    f.box(x - 31, 124, 62, 33, f.water, 12);
    if (!stop && clock < 5) {
      f.line([[x - 11, ty + 11], [x - 11, ty + 2], [x, ty - 5], [x + 10, ty], [x + 10, ty + 11], [x - 11, ty + 11]], f.blue, 3);
      f.line([[x, ty - 5], [x - 7, ty - 18]], f.blue, 3);
      if (part < 0.63) f.dot(x - 7, ty - 21, 6, f.green);
      for (let j = 0; j < 3; j++) f.text(complement[word[j]], x + (j - 1) * pitch, ty + 18, 11, "center", f.blue);
    }
    for (let i = 0; i < seq.length; i++) {
      const bx = x0 + i * pitch;
      const active = clock < 5 && i >= 3 * step && i < 3 * step + 3;
      f.box(bx - 9, 130, 18, 24, active ? f.blue : f.pale);
      f.text(seq[i], bx, 142, 14, "center", active ? "white" : f.ink);
      if (inserted && i === 3) f.dot(bx, 124, 3, f.accent);
    }
    for (let i = 0; i < 5; i++) {
      const bx = x0 + 3 * i * pitch;
      f.line([[bx - 8, 159], [bx - 8, 163], [bx + 48, 163], [bx + 48, 159]], f.ink, 1);
    }
    f.text(tr("蓝框：核糖体这次读的三个字母", "Blue window: the ribosome's current triplet"), 170, 184, 12);
    const outcome = clock >= 5 ? (stop ? tr("遇到终止，蛋白链放开。", "Stop signal: the chain is released.") : tr("纸带用完；这个读法还没有遇到终止。", "End of this strip; no stop in this frame yet."))
      : stop ? tr("终止信号，无氨基酸", "Stop signal, no amino acid")
      : tr(words[word][0], words[word][1]);
    f.text(clock >= 5 ? outcome : `${word} → ${outcome}`, 170, 207, 13);
    const result = tr("已接上：", "Joined so far: ") + (made.map((v) => tr(v[0], v[2])).join(" · ") || tr("还没有", "none yet"));
    if (out.textContent !== result) out.textContent = result;
  });
  animate(f.host, (dt) => {
    if (!play.isPlaying()) return;
    clock = Math.min(5, clock + dt / 2.2);
    if (clock === 5) play.set(false);
    f.redraw();
  });
}
