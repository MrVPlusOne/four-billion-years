import { tr } from "../i18n";
import { animate, arrow, C, easeInOut, label, mix, readout, reducedMotion, row, segmented } from "./lib";
import { sphere } from "./protein-surface";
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
  const blade = document.createElement("canvas");
  blade.width = 420; blade.height = 447;
  const pen = blade.getContext("2d")!;
  pen.scale(3, 3); pen.translate(22, 124); pen.rotate(-0.82);
  const leaf = new Path2D("M0 0C17 -46 61 -51 101 -29Q117 -19 151 0C114 3 92 44 46 37Q18 33 0 0Z");
  const green = pen.createLinearGradient(0, -43, 2, 40);
  green.addColorStop(0, mix(C.ok, C.energy, 0.31));
  green.addColorStop(0.48, C.ok); green.addColorStop(0.51, mix(C.ok, C.ink, 0.49));
  green.addColorStop(1, C.ok);
  pen.fillStyle = green; pen.fill(leaf);
  pen.save(); pen.clip(leaf);
  pen.lineCap = "round";
  for (const d of [-1, 1]) {
    for (let i = 0; i < 13; i++) {
      const x = 5 + i * 10.5;
      pen.strokeStyle = mix(C.ok, C.paper, 0.63);
      pen.lineWidth = i % 2 ? 0.45 : 1.15;
      pen.beginPath(); pen.moveTo(x, 0); pen.quadraticCurveTo(x + 32, d * 16, x + 35, d * 46); pen.stroke();
      for (let j = 0; j < 7; j++) {
        pen.lineWidth = 0.29; pen.beginPath();
        const t = (j + 1) / 9, u = x + 64 * t - 29 * t * t, v = d * (32 * t + 14 * t * t);
        pen.moveTo(u, v); pen.lineTo(u + 9, v - d * 1.5); pen.stroke();
      }
    }
  }
  pen.restore();
  pen.strokeStyle = mix(C.ok, C.energy, 0.52); pen.lineWidth = 3;
  pen.beginPath(); pen.moveTo(-16, -1); pen.lineTo(3, 0); pen.stroke();
  pen.fillStyle = mix(C.energy, C.paper, 0.62); pen.fill(new Path2D("M-2 -1Q46 -3 148 0Q52 1 0 2Z"));
  const blue = sphere(f.blue), dark = sphere(C.inkSoft);
  function oxygen(x: number, y: number, tag: boolean) {
    f.dot(x, y, 12, C.card); ctx.drawImage(blue, x - 11, y - 11, 22, 22);
    f.text(tag ? "★" : "O", x, y, 13, "center", C.card);
  }
  describe();
  f.drawWith(() => {
    f.text(tr("进入绿叶", "Into the leaf"), 56, 18, 13);
    f.text(tr("逸出的气体", "Gas released"), 278, 18, 13);
    for (const x of [32, 72]) {
      f.line([[x - 12, 59], [x, 49], [x + 12, 59]], f.ink, 2);
      ctx.drawImage(dark, x - 17, 54, 10, 10); ctx.drawImage(dark, x + 7, 54, 10, 10);
      oxygen(x, 49, tagWater);
    }
    f.text("2 H₂O", 52, 83, 14);
    f.line([[31, 132], [73, 132]], f.ink, 3);
    oxygen(31, 132, !tagWater); oxygen(73, 132, !tagWater);
    ctx.drawImage(dark, 43, 123, 18, 18);
    f.text("CO₂", 52, 160, 14);
    ctx.drawImage(blade, 100, 22, 140, 149);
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
