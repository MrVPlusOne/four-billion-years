import { tr } from "../i18n";
import { animate, guide, arrow, C, easeInOut, label, mix, readout, reducedMotion, row, segmented } from "./lib";
import { bloom, brushRandom, disc, fill, grain, line } from "./illustration";
import { molecularFigure } from "./molecular-drawing-kit";

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 210, tr("把水或二氧化碳的氧标上星号，观察绿叶放出的氧气。", "Label the oxygen in water or carbon dioxide and look for the stars in the oxygen gas."));
  const { ctx } = f;
  ctx.canvas.style.background = C.paper;
  let tagWater: boolean | null = true, progress = 1;
  const labelOxygen = segmented<boolean | null>(row(f.host), tr("标记", "Label"), [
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
    out.textContent = tagWater === null ? tr("选一种原料，标记其中的氧。", "Choose which source of oxygen to label.") : tagWater
      ? tr("水里的氧带星号，刚放出的氧气也带星号。", "Label water and both oxygen atoms in the fresh gas carry stars.")
      : tr("星号在二氧化碳上，刚放出的氧气里没有星号。", "Label CO₂ and the fresh oxygen gas has no stars.");
  }
  const blade = document.createElement("canvas");
  blade.width = 420; blade.height = 447;
  const pen = blade.getContext("2d")!;
  pen.scale(3, 3); pen.translate(22, 124); pen.rotate(-0.82);
  const leaf = new Path2D("M0 0Q6-14 16-23Q31-37 54-37C72-39 87-36 104-28Q115-24 123-17Q136-6 151 0Q137 2 120 12C102 24 88 33 72 34Q54 40 39 35Q19 32 9 15Q2 7 0 0Z");
  const darkLeaf = mix(C.ok, C.ink, 0.56);
  const lightLeaf = mix(C.energy, C.paper, 0.64);
  fill(pen, leaf, mix(C.ok, C.paper, 0.27));
  pen.save(); pen.clip(leaf);
  bloom(pen, 53, -25, 74, 27, C.energy, 0.52, 12);
  bloom(pen, 105, -3, 63, 48, C.ok, 0.95, 6);
  bloom(pen, 46, 18, 56, 29, C.ok, 0.84, 23);
  bloom(pen, 72, 4, 83, 13, darkLeaf, 0.72, 46);
  fill(pen, "M0 0Q79-5 151 0V43H0Z", C.ink + "39");
  grain(pen, leaf);
  // Branching secondary veins and the fine cells between them follow the
  // same gently bowed midrib. Pigment ends at the blade, outside the arrows.
  const rng = brushRandom(87);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      const a = 3 + 13.8 * i + (side > 0 ? 5 : 0);
      const x = (t: number) => a + (63 * t - 27 * t * t);
      const y = (t: number) => -2 * Math.sin(a / 48) + side * (28 * t + 17 * t * t);
      const vein = new Path2D();
      vein.moveTo(a, y(0));
      vein.quadraticCurveTo(a + 31.5, y(0) + 14 * side, x(1), y(1));
      line(pen, vein, darkLeaf, 1.56);
      line(pen, vein, lightLeaf, 0.85);
      for (let j = 1; j < 11; j++) {
        const t = (j + rng() * 0.65) / 12;
        const v = y(t), u = x(t), d = side * (1.8 + rng() * 3.8);
        line(pen, `M${u} ${v}q6 ${-d} 12 ${-d * 0.54}`, C.paper + "aa", 0.46);
        line(pen, `M${u + 5} ${v - d * 0.6}l4 ${d}`, darkLeaf, 0.35);
      }
    }
  }
  pen.restore();
  line(pen, leaf, darkLeaf, 1.2);
  line(pen, "M-17 2Q41-7 148 0", darkLeaf, 3.7);
  fill(pen, "M-17 0Q53-6 149 0Q44-1-17 4Z", lightLeaf);
  const blue = disc(f.blue), dark = disc(C.inkSoft);
  function oxygen(x: number, y: number, tag: boolean | null) {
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
    oxygen(31, 132, tagWater === false); oxygen(73, 132, tagWater === false);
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
    if (tagWater !== null) f.text(tr("★ 表示较重的氧原子", "★ marks a heavier oxygen atom"), 170, 192, 13);
  });
  guide(el, (source, tick, previous) => {
    if (previous < 0) labelOxygen.set(source === 2 ? null : source === 0);
    progress = tick / 100;
    f.redraw();
  });
  animate(f.host, dt => {
    if (progress === 1) return;
    progress = Math.min(1, progress + dt / 1.4);
    f.redraw();
  });
}
