// Follow one carbon from a representative triglyceride, then weigh the products
// with and without the atoms contributed by inhaled oxygen.
import { tr } from "../i18n";
import { animate, readout, row, segmented } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 225, tr("脂肪里的一个碳原子随二氧化碳呼出，下方比较两种称法。", "One carbon leaves fat in carbon dioxide. Below, weigh just the fat or all the products."));
  let all = false;
  let time = 0;
  const out = readout(f.host);
  segmented(row(f.host), "", [
    { label: tr("只称原来的脂肪", "Weigh just the lost fat"), value: false },
    { label: tr("连吸入的氧一起称", "Include inhaled oxygen"), value: true },
  ], false, (value) => { all = value; tell(); f.redraw(); });

  function tell() {
    out.textContent = all
      ? tr("10 公斤脂肪 + 约 29 公斤氧气 → 约 28 公斤二氧化碳 + 11 公斤水。", "10 kg fat + about 29 kg oxygen → about 28 kg carbon dioxide + 11 kg water.")
      : tr("原来的 10 公斤里，约 8.4 公斤进了二氧化碳，1.6 公斤进了水。", "Of the original 10 kg, about 8.4 kg ends up in carbon dioxide and 1.6 kg in water.");
  }
  // The unmarked molecule is already in the breath. The traced carbon joins
  // a second molecule, so its journey has a visible destination from the start.
  function carbonDioxide(x: number, y: number, dx: number, dy: number, carbon: string, oxygenOpacity = 1) {
    f.ctx.save();
    f.ctx.globalAlpha *= oxygenOpacity;
    f.line([[x - dx, y - dy], [x + dx, y + dy]], f.ink, 2);
    f.dot(x - dx, y - dy, 5, f.blue);
    f.dot(x + dx, y + dy, 5, f.blue);
    f.ctx.restore();
    f.dot(x, y, 5, carbon);
  }
  tell();
  f.drawWith(() => {
    f.text(tr("一份脂肪", "Stored fat"), 76, 15);
    f.text(tr("呼出的气体", "In your breath"), 265, 15);
    f.line([[29, 42], [29, 90]], f.ink, 3);
    for (let j = 0; j < 3; j++) {
      const y = 42 + j * 24;
      const points = Array.from({ length: 10 }, (_, i) => [29 + 12 * i, y + (i % 2) * 5]);
      f.line(points, f.ink, 2);
    }
    carbonDioxide(275, 44, 11, -4, f.ink);
    const phase = Math.min(1, Math.max(0, (time % 4.5 - 0.6) / 2.4));
    const x = 137 + 130 * phase;
    const y = 71 - 22 * Math.sin(Math.PI * phase);
    // Oxygen can exchange through body water; only the carbon is traced.
    carbonDioxide(x, y, 11, 0, f.accent, Math.max(0, (phase - 0.65) / 0.35));
    f.text(tr("橙点是一个碳原子", "One carbon in orange"), 86, 110);
    f.text("CO₂", 267, 100, 14);
    f.line([[12, 129], [328, 129]], f.pale, 1);
    f.text(tr("二氧化碳", "Carbon dioxide"), 12, 151, 12, "left");
    f.text(tr("水", "Water"), 12, 191, 12, "left");
    const factor = all ? 7.3 : 24;
    [all ? 28 : 8.4, all ? 11 : 1.6].forEach((value, i) => {
      const y = 162 + 40 * i;
      const fromFat = i ? 1.6 : 8.4;
      f.box(12, y, value * factor, 9, f.blue);
      f.box(12, y, fromFat * factor, 9, f.accent);
      f.text(`≈ ${value} kg`, 324, y + 4, 13, "right");
    });
  });
  animate(f.host, (dt) => { time += dt; f.redraw(); });
}
