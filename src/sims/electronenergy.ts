import { tr } from "../i18n";
import { arrow, C, label, mix } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";
import { sphere } from "./protein-surface";

/** Compare the net energy changes after the reader has traced the oxygen. */
export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 200, tr(
    "光合作用靠阳光给水里的电子提升能量，放出氧气。呼吸链把食物里的电子传给氧气，释放能量，生成水。",
    "Sunlight raises the energy of electrons taken from water and oxygen is released. In respiration, electrons from food lose energy on their way to oxygen, forming water.",
  ));
  const { ctx } = f;
  const electron = sphere(C.electron), sun = sphere(C.energy);
  const ray = mix(C.energy, C.ink, 0.16);
  ctx.canvas.style.background = C.paper;
  f.drawWith(() => {
    const centre = { align: "center", halo: false } as const;
    const heading = { ...centre, size: 14, weight: 600 } as const;
    label(ctx, tr("光合作用", "Photosynthesis"), 87, 16, heading);
    label(ctx, tr("呼吸链", "Respiratory chain"), 253, 16, heading);
    f.box(10, 33, 320, 157, C.water, 12);
    f.line([[170, 42], [170, 181]], C.machine, 1);
    label(ctx, tr("用来合成糖", "To make sugar"), 106, 50, centre);
    label(ctx, tr("来自食物", "From food"), 222, 50, centre);
    arrow(ctx, 42, 143, 133, 63, C.electron, 3);
    f.line([[192, 64], [217, 64], [237, 90], [259, 90], [277, 116], [296, 116]], C.electron, 3);
    arrow(ctx, 296, 116, 313, 142, C.electron, 3);
    for (const [x, y] of [[84, 106], [248, 90]]) {
      f.dot(x, y, 12, C.card);
      ctx.drawImage(electron, x - 10, y - 10, 20, 20);
      f.line([[x - 4, y], [x + 4, y]], C.card, 2);
    }
    ctx.drawImage(sun, 28, 62, 25, 25);
    for (const offset of [-6, 0, 6]) {
      f.line([[53 - offset * 0.6, 83 + offset], [70 - offset * 0.6, 95 + offset]], ray, 1.6);
    }
    label(ctx, tr("阳光", "Sunlight"), 42, 102, centre);
    label(ctx, tr("释放能量", "Energy out"), 222, 125, centre);
    label(ctx, tr("水交出电子", "Water gives up electrons"), 89, 157, centre);
    label(ctx, tr("放出氧气", "Oxygen released"), 89, 177, { ...centre, weight: 600 });
    label(ctx, tr("氧气接走电子", "Oxygen takes electrons"), 252, 157, centre);
    label(ctx, tr("生成水", "Water forms"), 252, 177, { ...centre, weight: 600 });
  });
}
