import { tr } from "../i18n";
import { arrow, C, label, mix } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";
import { bloom, disc, fill, grain, line, plate } from "./illustration";
import { waterField } from "./energy-art";

/** Compare the net energy changes after the reader has traced the oxygen. */
export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 200, tr(
    "光合作用靠阳光给水里的电子提升能量，放出氧气。呼吸链把食物里的电子传给氧气，释放能量，生成水。",
    "Sunlight raises the energy of electrons taken from water and oxygen is released. In respiration, electrons from food lose energy on their way to oxygen, forming water.",
  ));
  const { ctx } = f;
  const electron = disc(C.electron);
  const field = waterField(320, 157);
  const sun = plate(44, 44, c => {
    c.translate(22, 22);
    const edge = mix(C.energy, C.ink, 0.26);
    for (let i = 0; i < 28; i++) {
      c.rotate(Math.PI / 14);
      line(c, i % 2 ? "M12 0H15" : "M12 0H19", edge, i % 2 ? 0.65 : 1.1);
    }
    const rim = new Path2D();
    rim.arc(0, 0, 10, 0, Math.PI * 2);
    fill(c, rim, C.energy);
    line(c, rim, edge, 1.2);
    c.clip(rim);
    bloom(c, -3, -4, 11, 9, C.paper, 0.53, 71);
    grain(c, rim, 0.8);
  });
  const ray = mix(C.energy, C.ink, 0.16);
  ctx.canvas.style.background = C.paper;
  f.drawWith(() => {
    const centre = { align: "center", halo: false } as const;
    const heading = { ...centre, size: 14, weight: 600 } as const;
    label(ctx, tr("光合作用", "Photosynthesis"), 87, 16, heading);
    label(ctx, tr("呼吸链", "Respiratory chain"), 253, 16, heading);
    ctx.drawImage(field, 10, 33, 320, 157);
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
    ctx.drawImage(sun, 19, 52, 42, 42);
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
