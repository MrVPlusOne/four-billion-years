import { tr } from "../i18n";
import { arrow, C, label, mix, readout, row, segmented } from "./lib";
import { sphere } from "./protein-surface";
import { molecularFigure } from "./molecular-drawing-kit";

// Nine possible one-letter neighbours of GAA in the standard code.
const neighbours = [
  ["AAA", "赖氨酸", "Lysine", "+", "CAA", "谷氨酰胺", "Glutamine", "0", "UAA", "终止", "Stop", "■"],
  ["GCA", "丙氨酸", "Alanine", "0", "GGA", "甘氨酸", "Glycine", "0", "GUA", "缬氨酸", "Valine", "0"],
  ["GAC", "天冬氨酸", "Aspartate", "−", "GAG", "谷氨酸", "Glutamate", "−", "GAU", "天冬氨酸", "Aspartate", "−"],
];

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 244, tr("从 GAA 改一个字母，三条分支给出对应的氨基酸和侧链电荷。", "Change one letter of GAA. Three branches show possible amino acids and their side-chain charge."));
  let pos = 2;
  const { ctx } = f;
  const negative = sphere(f.blue), positive = sphere(f.accent), neutral = sphere(f.pale);
  const changed = mix(f.accent, C.ink, 0.18);
  ctx.canvas.style.background = C.paper;
  segmented(row(f.host), tr("换一格", "Change letter"), [
    { label: tr("第一格", "1st"), value: 0 },
    { label: tr("第二格", "2nd"), value: 1 },
    { label: tr("第三格", "3rd"), value: 2 },
  ], pos, (v) => { pos = v; f.redraw(); });
  const out = readout(f.host);
  out.setAttribute("aria-live", "polite");
  f.drawWith(() => {
    label(ctx, tr("原词", "Start"), 61, 18, { align: "center", size: 13, weight: 600 });
    label(ctx, tr("三个邻居", "Three neighbours"), 232, 18, { align: "center", size: 13, weight: 600 });
    // A curved strand carries the same three positions into every branch.
    ctx.strokeStyle = f.blue; ctx.lineWidth = 2;
    for (const d of [0, 4]) {
      ctx.beginPath(); ctx.moveTo(13, 118 + d);
      ctx.bezierCurveTo(36, 80 + d, 71, 145 + d, 106, 110 + d); ctx.stroke();
    }
    for (let i = 0; i < 3; i++) {
      const x = 36 + i * 25;
      f.box(x - 11.5, 96, 23, 34, C.membrane, 11);
      f.box(x - 10, 97, 20, 30, i === pos ? f.blue : C.water, 10);
      label(ctx, "GAA"[i], x, 112, { align: "center", size: 17, weight: 600, color: i === pos ? C.card : f.ink, halo: false });
      if (i === pos) f.line([[x - 6, 123], [x + 6, 123]], C.card, 2);
    }
    f.text(tr("谷氨酸 (−)", "Glutamate (−)"), 62, 154, 13);
    const v = neighbours[pos];
    for (let i = 0; i < 3; i++) {
      const offset = i * 4, y = 56 + i * 58;
      const charge = v[offset + 3], stop = charge === "■";
      ctx.strokeStyle = C.machine; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(106, 113); ctx.bezierCurveTo(128, 113, 115, y, 136, y); ctx.stroke();
      f.dot(106, 113, 3, C.membrane);
      arrow(ctx, 136, y, 151, y, C.machine);
      f.line([[155, y], [219, y]], C.machine, 1.5);
      f.line([[157, y + 22], [326, y + 22]], C.line, 1);
      for (let j = 0; j < 3; j++) {
        const x = 167 + 20 * j;
        f.box(x - 9.5, y - 16, 19, 32, j === pos ? mix(f.accent, C.paper, 0.82) : C.water, 9);
        if (j === pos) f.line([[x - 5, y + 11], [x + 5, y + 11]], f.accent, 2);
        f.text(v[offset][j], x, y - 1, 16, "center", j === pos ? changed : f.ink);
      }
      f.text(tr(v[offset + 1], v[offset + 2]), 225, y, stop ? 13 : 12, "left", stop ? C.ink : C.muted);
      if (stop) f.box(307, y - 8, 16, 16, f.ink, 2);
      else {
        ctx.drawImage(charge === "−" ? negative : charge === "+" ? positive : neutral, 302, y - 13, 26, 26);
        label(ctx, charge, 315, y, { size: 18, weight: 700, align: "center", color: charge === "0" ? f.ink : C.card, halo: false });
      }
    }
    f.text(tr("＋／−／0  表示侧链电荷     ■  终止", "+ / − / 0   Side-chain charge      ■   Stop"), 170, 223, 13);
    out.textContent = [
      tr("换第一格，可能从负电变成正电，也可能在这里停下来。", "A first-letter change can reverse the charge or stop the chain here."),
      tr("三个第二格邻居都失去了原来的负电荷。", "All three middle-letter neighbours lose the original negative charge."),
      tr("换第三格，有一个还是谷氨酸，另两个也都保住了负电荷。", "One last-letter change still gives glutamate. The other two retain the negative charge."),
    ][pos];
  });
}
