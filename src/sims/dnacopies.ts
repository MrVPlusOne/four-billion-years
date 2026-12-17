import { tr } from "../i18n";
import { row, playButton, readout, button, animate } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 208, tr("两条旧 DNA 链分开，每条都带出一条互补的新链。", "The old strands separate. A new complementary strand grows along each."));
  const controls = row(f.host);
  let progress = 0;
  let previous = -1;
  const play = playButton(controls, false, (on) => { if (on && progress >= 1) progress = 0; });
  button(controls, tr("↺ 重来", "↺ Restart"), () => { progress = 0; play.set(false); f.redraw(); });
  const out = readout(f.host);
  const old = "AGCTTG";
  const pair: Record<string, string> = { A: "T", T: "A", C: "G", G: "C" };
  f.drawWith(() => {
    const gap = Math.min(1, progress / 0.34);
    const top = 74 - 32 * gap, bottom = 105 + 32 * gap;
    const copies = Math.min(6, Math.floor(Math.max(0, progress - 0.34) / 0.66 * 6 + 0.001));
    f.text(tr("两条亲本链", "Two parental strands"), 170, 15, 13);
    const base = (x: number, y: number, letter: string, color: string) => {
      f.box(x - 12, y - 10, 24, 20, color);
      f.text(letter, x, y, 13, "center", "white");
    };
    f.line([[32, top], [309, top]], f.ink, 3);
    f.line([[32, bottom], [309, bottom]], f.ink, 3);
    for (let i = 0; i < old.length; i++) {
      const x = 56 + 45 * i;
      if (gap < 1) {
        f.ctx.globalAlpha = 1 - gap;
        f.line([[x, top], [x, bottom]], f.blue, 2);
        f.ctx.globalAlpha = 1;
      }
      base(x, top, old[i], f.ink);
      base(x, bottom, pair[old[i]], f.ink);
      if (i < copies) {
        f.line([[x, top + 8], [x, top + 29]], f.blue);
        base(x, top + 28, pair[old[i]], f.blue);
      }
      // Opposite reading direction on the two templates.
      if (old.length - 1 - i < copies) {
        f.line([[x, bottom - 8], [x, bottom - 29]], f.blue);
        base(x, bottom - 28, old[i], f.blue);
      }
    }
    if (copies) {
      f.line([[47, top + 38], [65 + 45 * (copies - 1), top + 38]], f.blue);
      f.line([[272 - 45 * (copies - 1), bottom - 38], [290, bottom - 38]], f.blue);
    }
    f.dot(57, 178, 5, f.ink); f.text(tr("原有的链", "Old strand"), 69, 178, 12, "left");
    f.dot(190, 178, 5, f.blue); f.text(tr("新接的链", "New strand"), 202, 178, 12, "left");
    const state = progress >= 1 ? 2 : gap === 1 ? 1 : 0;
    if (previous !== state) {
      out.textContent = [
        tr("先看中间相对的两个字母。把其中一行盖住，另一行能告诉你什么？", "Look at two facing letters. Cover one row. What does the other tell you?"),
        tr("旧链各作一份模板。看新来的字母能跟哪一个旧字母配成对。", "Each old strand serves as a template. Watch which new letters can pair with it."),
        tr("两份双链 DNA 各有一条旧链、一条新链。", "Each double-stranded copy has one old strand and one new strand."),
      ][state];
      previous = state;
    }
  });
  animate(f.host, (dt) => {
    if (!play.isPlaying()) return;
    progress = Math.min(1, progress + dt / 7);
    if (progress === 1) play.set(false);
    f.redraw();
  });
}
