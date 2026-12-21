import { tr } from "../i18n";
import { arrow, C, guide, label, mix, readout, row, segmented } from "./lib";
import { bloom, disc, grain, line, plate } from "./illustration";
import { carrierPlate, letterPlate, readingPlate } from "./ribosome-art";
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
  const negative = disc(f.blue), positive = disc(f.accent), neutral = disc(f.pale);
  const changed = mix(f.accent, C.ink, 0.18);
  const mutation = letterPlate(mix(f.accent, C.paper, 0.84), changed);
  const branch = plate(340, 244, c => {
    bloom(c, 60, 114, 49, 40, C.membrane, 0.12, 31);
    const field = new Path2D();
    field.ellipse(60, 114, 47, 36, 0, 0, 2 * Math.PI);
    grain(c, field, 0.18);
    // The same thin backbone runs through all three alternate triplets.
    const strand = new Path2D("M13 120 C36 82 71 147 106 112");
    line(c, strand, f.ink, 5);
    line(c, strand, C.water, 2.8);
    c.lineCap = "butt"; c.setLineDash([1, 3.2]);
    line(c, strand, f.ink, 2.8);
  });
  ctx.canvas.style.background = C.paper;
  const controls = row(f.host);
  controls.classList.add("experiment-controls");
  const choices = segmented(controls, tr("换一格", "Change letter"), [
    { label: tr("第一格", "1st"), value: 0 },
    { label: tr("第二格", "2nd"), value: 1 },
    { label: tr("第三格", "3rd"), value: 2 },
  ], pos, (v) => { pos = v; f.redraw(); });
  const out = readout(f.host);
  out.setAttribute("aria-live", "polite");
  f.drawWith(() => {
    label(ctx, tr("原词", "Start"), 61, 18, { align: "center", size: 13, weight: 600 });
    label(ctx, tr("三个邻居", "Three neighbours"), 232, 18, { align: "center", size: 13, weight: 600 });
    ctx.drawImage(branch, 0, 0, 340, 244);
    for (let i = 0; i < 3; i++) {
      const x = 36 + i * 25;
      ctx.drawImage(i === pos ? readingPlate : carrierPlate, x - 11.5, 96, 23, 33);
      label(ctx, "GAA"[i], x, 112, { align: "center", size: 17, weight: 600, color: i === pos ? C.card : f.ink, halo: false });
      if (i === pos) f.line([[x - 6, 123], [x + 6, 123]], C.card, 2);
    }
    f.text(tr("谷氨酸 (−)", "Glutamate (−)"), 62, 154, 13);
    const v = neighbours[pos];
    for (let i = 0; i < 3; i++) {
      const offset = i * 4, y = 56 + i * 58;
      const charge = v[offset + 3], stop = charge === "■";
      ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 1.45;
      ctx.beginPath(); ctx.moveTo(106, 113); ctx.bezierCurveTo(128, 113, 115, y, 136, y); ctx.stroke();
      f.dot(106, 113, 3, C.membrane);
      arrow(ctx, 136, y, 151, y, C.machine);
      f.line([[155, y], [219, y]], C.machine, 1.5);
      f.line([[157, y + 22], [326, y + 22]], C.line, 1);
      for (let j = 0; j < 3; j++) {
        const x = 167 + 20 * j;
        ctx.drawImage(j === pos ? mutation : carrierPlate, x - 9.5, y - 16, 19, 32);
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
  guide(el, position => choices.set(position));
}
