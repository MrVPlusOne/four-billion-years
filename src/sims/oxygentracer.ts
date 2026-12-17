import { tr } from "../i18n";
import { animate, arrow, C, easeInOut, label, mix, readout, reducedMotion, row, segmented } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 210, tr("把水或二氧化碳的氧标上星号，观察绿叶放出的氧气。", "Label the oxygen in water or carbon dioxide and look for the stars in the oxygen gas."));
  const { ctx } = f;
  ctx.canvas.style.background = C.paper;
  let tagWater = true, progress = 1;
  segmented(row(f.host), tr("标记", "Label"), [
    { label: tr("水里的氧", "Oxygen in water"), value: true },
    { label: tr("二氧化碳里的氧", "Oxygen in CO₂"), value: false },
  ], true, v => {
    tagWater = v;
    progress = reducedMotion() ? 1 : 0;
    describe(); f.redraw();
  });
  const out = readout(f.host);
  out.setAttribute("aria-live", "polite");
  function describe() {
    out.textContent = tagWater
      ? tr("水里的氧带星号，刚放出的氧气也带星号。", "Label water and both oxygen atoms in the fresh gas carry stars.")
      : tr("星号在二氧化碳上，刚放出的氧气里没有星号。", "Label CO₂ and the fresh oxygen gas has no stars.");
  }
  const leaf = new Path2D("M126 147 C103 82 155 52 224 40 C214 67 236 103 194 134 Q163 155 126 147Z");
  const veins = new Path2D("M112 163 Q162 108 212 54 M141 132 Q138 103 153 84 M159 111 Q162 84 179 69 M182 87 L193 59 M143 129 Q170 133 196 117 M161 108 Q190 110 208 95 M185 82 Q199 83 211 75");
  const tint = mix(C.ok, C.paper, 0.74);
  function oxygen(x: number, y: number, tag: boolean) {
    f.dot(x, y, 12, C.card); f.dot(x, y, 10.5, f.blue);
    f.text(tag ? "★" : "O", x, y, 13, "center", C.card);
  }
  describe();
  f.drawWith(() => {
    f.text(tr("进入绿叶", "Into the leaf"), 56, 18, 13);
    f.text(tr("逸出的气体", "Gas released"), 278, 18, 13);
    for (const x of [32, 72]) {
      f.line([[x - 12, 59], [x, 49], [x + 12, 59]], f.ink, 2);
      f.dot(x - 12, 59, 5, f.ink); f.dot(x + 12, 59, 5, f.ink);
      oxygen(x, 49, tagWater);
    }
    f.text("2 H₂O", 52, 83, 14);
    f.line([[31, 132], [73, 132]], f.ink, 3);
    oxygen(31, 132, !tagWater); oxygen(73, 132, !tagWater);
    f.dot(52, 132, 8, f.ink);
    f.text("CO₂", 52, 160, 14);
    ctx.fillStyle = C.ok; ctx.fill(leaf);
    ctx.strokeStyle = tint; ctx.lineWidth = 1.5; ctx.stroke(veins);
    arrow(ctx, 95, 53, 128, 75, f.blue);
    arrow(ctx, 91, 131, 111, 123, C.machine);
    arrow(ctx, 230, 83, 257, 69, f.blue);
    // Two distinct water oxygens come together. The labelled CO₂ never joins them.
    const t = easeInOut(progress);
    for (let i = 0; i < 2; i++) {
      const x = (32 + 40 * i) * (1 - t) + (276 + 22 * i) * t;
      const y = 49 + 15 * t + (38 + 18 * i) * Math.sin(Math.PI * t);
      oxygen(x, y, tagWater);
    }
    label(ctx, "O₂", 287, 96, { align: "center", weight: 600, size: 16 });
    f.text(tr("★ 表示较重的氧原子", "★ marks a heavier oxygen atom"), 170, 192, 13);
  });
  animate(f.host, dt => {
    if (progress === 1) return;
    progress = Math.min(1, progress + dt / 1.4);
    f.redraw();
  });
}
