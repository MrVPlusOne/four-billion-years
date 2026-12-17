// Trace one carbon, but weigh all the atoms originating in the fat.
import { tr } from "../i18n";
import { animate, arrow, C, easeInOut, label, legend, playButton, readout, reducedMotion, row, segmented } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 251, tr("脂肪里的一个碳原子随二氧化碳呼出。下方比较两种称法。", "One carbon leaves fat in carbon dioxide. Compare the mass with and without inhaled oxygen."));
  const { ctx } = f;
  ctx.canvas.style.background = C.paper;
  const still = reducedMotion();
  let all = false, time = still ? 1 : 0;
  const controls = row(f.host);
  const play = playButton(controls, true, on => { if (on && time === 1) time = 0; });
  segmented(controls, "", [
    { label: tr("只称脂肪", "Fat alone"), value: false },
    { label: tr("加上吸入的氧", "Include oxygen"), value: true },
  ], false, value => { all = value; tell(); f.redraw(); });
  const out = readout(f.host);

  function tell() {
    out.textContent = all
      ? tr("10 公斤脂肪加上约 29 公斤氧气，变成约 28 公斤二氧化碳和 11 公斤水。", "10 kg of fat plus about 29 kg of oxygen yields roughly 28 kg of CO₂ and 11 kg of water.")
      : tr("原来的 10 公斤里，约 8.4 公斤进了二氧化碳，1.6 公斤进了水。", "Of the original 10 kg, about 8.4 kg ends up in carbon dioxide and 1.6 kg in water.");
  }
  const chains = [42, 64, 86].map(y => Array.from({ length: 10 }, (_, i) => [22 + 11 * i, y + (i % 2) * 6]));
  const route = new Path2D("M121 70 Q188 17 261 72");
  const key = [
    { color: f.accent, label: tr("来自脂肪", "From fat"), shape: "square" as const },
    { color: f.blue, label: tr("来自吸入的氧", "From inhaled O₂"), shape: "square" as const },
  ];
  tell();
  f.drawWith(() => {
    f.text(tr("储存的脂肪", "Stored fat"), 72, 17, 14);
    f.text(tr("呼出的气体", "In your breath"), 269, 17, 14);
    f.line([[22, 42], [22, 86]], f.ink, 3);
    for (const chain of chains) {
      f.line(chain, f.ink, 2);
      for (const [x, y] of chain) f.dot(x, y, 2.5, f.ink);
    }
    ctx.strokeStyle = f.accent;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 5]); ctx.stroke(route); ctx.setLineDash([]);
    arrow(ctx, 194, 44, 209, 45, f.accent);
    // Only carbon is traced. The oxygen atoms can exchange through body water.
    const t = easeInOut((time - 0.1) / 0.82);
    const x = 121 + 134 * t + 6 * t * t, y = 70 - 106 * t + 108 * t * t;
    f.line([[275, 48], [303, 38]], f.ink, 2);
    f.dot(275, 48, 6, C.machine); f.dot(303, 38, 6, C.machine); f.dot(289, 43, 6, f.ink);
    ctx.globalAlpha = easeInOut((t - 0.7) / 0.3);
    f.line([[245, 72], [277, 72]], f.ink, 2);
    f.dot(245, 72, 7, C.machine); f.dot(277, 72, 7, C.machine);
    ctx.globalAlpha = 1;
    f.dot(x, y, 10, C.paper); f.dot(x, y, 8, f.accent);
    f.text("C", x, y, 13, "center", C.card);
    f.text(tr("追踪一个碳原子", "One carbon atom"), 85, 111, 13);
    f.text("CO₂", 269, 111, 15);
    f.line([[12, 130], [328, 130]], f.pale, 1.5);
    legend(ctx, key, 13, 150, 314, 13);
    for (let i = 0; i < 2; i++) {
      const y = 193 + i * 39;
      const fromFat = i ? 1.6 : 8.4;
      const value = all ? (i ? 11 : 28) : fromFat;
      f.text(i ? tr("水", "Water") : tr("二氧化碳", "Carbon dioxide"), 13, y - 14, 13, "left");
      f.box(13, y, 224, 10, f.pale, 2);
      if (all) f.box(13, y, value * 8, 10, f.blue, 2);
      f.box(13, y, fromFat * 8, 10, f.accent, 2);
      label(ctx, `≈ ${value} kg`, 327, y + 4, { align: "right", weight: 600, size: 15 });
    }
  });
  animate(f.host, dt => {
    if (!play.isPlaying()) return;
    time = Math.min(1, time + dt / 3.8);
    if (time === 1) play.set(false);
    f.redraw();
  });
}
