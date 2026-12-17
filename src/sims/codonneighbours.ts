import { tr } from "../i18n";
import { readout, row, segmented } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";

// Nine possible one-letter neighbours of GAA in the standard code.
const neighbours = [
  ["AAA", "赖氨酸", "Lysine", "+", "CAA", "谷氨酰胺", "Glutamine", "0", "UAA", "终止", "Stop", "■"],
  ["GCA", "丙氨酸", "Alanine", "0", "GGA", "甘氨酸", "Glycine", "0", "GUA", "缬氨酸", "Valine", "0"],
  ["GAC", "天冬氨酸", "Aspartate", "−", "GAG", "谷氨酸", "Glutamate", "−", "GAU", "天冬氨酸", "Aspartate", "−"],
];

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 222, tr("从 GAA 改一个字母，三条分支给出对应的氨基酸和侧链电荷。", "Change one letter of GAA. Three branches show possible amino acids and their side-chain charge."));
  let pos = 2;
  const out = readout(f.host);
  segmented(row(f.host), tr("换一格", "Change"), [
    { label: tr("第一格", "1st letter"), value: 0 },
    { label: tr("第二格", "2nd letter"), value: 1 },
    { label: tr("第三格", "3rd letter"), value: 2 },
  ], pos, (v) => { pos = v; f.redraw(); });
  f.drawWith(() => {
    f.text(tr("原词", "Start"), 73, 16, 11);
    f.text(tr("三个邻居", "Three neighbours"), 240, 16, 11);
    f.box(28, 89, 84, 36, f.blue, 6);
    for (let i = 0; i < 3; i++) {
      const x = 48 + i * 22;
      f.text("GAA"[i], x, 107, 18, "center", "white");
      if (i === pos) f.line([[x - 6, 119], [x + 6, 119]], "white", 2);
    }
    f.text(tr("谷氨酸 (−)", "Glutamate (−)"), 71, 145, 12);
    const v = neighbours[pos];
    for (let i = 0; i < 3; i++) {
      const offset = i * 4, y = 55 + i * 55;
      f.line([[112, 107], [132, 107], [163, y]], f.pale, 2);
      f.box(163, y - 14, 63, 28, f.water);
      for (let j = 0; j < 3; j++) f.text(v[offset][j], 175 + 18 * j, y, 15, "center", j === pos ? f.accent : f.ink);
      f.text(tr(v[offset + 1], v[offset + 2]), 235, y - 5, 12, "left");
      f.text(v[offset + 3], 235, y + 11, 12, "left");
    }
    f.text(tr("＋／−／0：侧链电荷　■：终止", "+ / − / 0: side-chain charge     ■: stop"), 170, 207, 11);
    out.textContent = [
      tr("换第一格，可能从负电变成正电，也可能在这里停下来。", "A first-letter change can reverse the charge or stop the chain here."),
      tr("三个第二格邻居都失去了原来的负电荷。", "All three middle-letter neighbours lose the original negative charge."),
      tr("换第三格，有一个还是谷氨酸，另两个也都保住了负电荷。", "One last-letter change still gives glutamate. The other two retain the negative charge."),
    ][pos];
  });
}
