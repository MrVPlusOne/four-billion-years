// Twelve cells per row. Both predictions add up to six lamps' worth of light.
// The observation stays covered until the reader asks to see it.
import { C, circle, label, mix, readout, row, segmented, stage } from "./lib";
import { transition } from "./comparison-kit";
import { tr } from "../i18n";

const LEVELS = [Array<number>(12).fill(0.5), [1, 0, 1, 1, 0, 0, 0, 1, 0, 1, 1, 0], [0, 0, 1, 0, 1, 1, 1, 0, 1, 0, 0, 1]];

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.43, 330, () => draw(), 0.9);
  const light = s.ctx.createRadialGradient(-0.3, -0.38, 0, 0, 0, 1);
  light.addColorStop(0, C.card);
  light.addColorStop(0.55, mix(C.energy, C.paper, 0.33));
  light.addColorStop(1, C.energy);
  const halo = s.ctx.createRadialGradient(0, 0, 0.8, 0, 0, 1.55);
  halo.addColorStop(0, C.energy);
  halo.addColorStop(1, "transparent");
  const well = s.ctx.createRadialGradient(-0.1, -0.1, 0.5, 0, 0, 1);
  well.addColorStop(0, C.card);
  well.addColorStop(1, mix(C.machine, C.water, 0.67));
  const tween = transition(host);
  const messages = [
    tr("把灯光加起来，两台电脑的预测没有分别。", "Add up all the light and the two predictions agree."),
    tr("甲猜每个都开一半。乙猜一半开足，一半关死。", "A predicts twelve half-lit cells. B predicts six fully on and six off."),
    tr("乙猜对了开灯的比例，却没猜准具体哪几个会亮。", "B got the proportion right, but missed which cells would light up."),
  ];
  let view = 0;
  let zoom = 0;
  let reveal = 0;
  segmented(row(host), "", [
    { label: tr("看总数", "Totals"), value: 0 },
    { label: tr("推近镜头", "Zoom in"), value: 1 },
    { label: tr("看结果", "Observation"), value: 2 },
  ], view, (v) => {
    view = v;
    out.textContent = messages[v];
    const z = zoom;
    const r = reveal;
    tween((p) => {
      zoom = z + (Number(v > 0) - z) * p;
      reveal = r + (Number(v === 2) - r) * p;
      draw();
    });
  });
  const out = readout(host);
  out.textContent = messages[0];
  const names = [tr("电脑甲", "Model A"), tr("电脑乙", "Model B"), tr("观测", "Observed")];

  function draw() {
    const { ctx: c, w, h } = s;
    c.fillStyle = C.water;
    c.fillRect(0, 0, w, h);
    const dx = (w - 24) / 12;
    const r = Math.min(dx * 0.425, h / 14);
    for (let i = 0; i < 3; i++) {
      const y = i * h / 3;
      const cy = y + h * 0.205;
      const hidden = i === 2 && view < 2;
      if (i) {
        c.fillStyle = C.card;
        c.fillRect(14, y, w - 28, 1.5);
      }
      label(c, names[i], 14, y + 21, { size: 14, weight: 600, halo: false });
      label(c, hidden ? tr("尚未揭晓", "Still hidden") : tr("总亮度 50%", "Total light 50%"), w - 14, y + 21, { align: "right", weight: 600, halo: false });
      if (i === 2 && reveal < 1) {
        c.globalAlpha = 1 - reveal;
        c.strokeStyle = C.machine;
        c.lineWidth = 1.5;
        c.setLineDash([4, 5]);
        c.beginPath();
        c.roundRect(14, cy - 14, w - 28, 28, 6);
        c.stroke();
        c.setLineDash([]);
        label(c, "?", w / 2, cy, { size: 16, weight: 600, align: "center", halo: false });
        c.globalAlpha = 1;
      }
      if (i !== 2 && zoom < 1) {
        c.globalAlpha = 1 - zoom;
        // A single meter measures the whole row. Its needle stays at halfway.
        c.beginPath();
        c.roundRect(14, cy - 12, w - 28, 24, 12);
        c.fillStyle = C.card;
        c.fill();
        c.lineWidth = 1;
        c.strokeStyle = C.machine;
        c.stroke();
        c.save();
        c.clip();
        c.fillStyle = C.energy;
        c.fillRect(14, cy - 12, (w - 28) / 2, 24);
        c.globalAlpha *= 0.48;
        c.fillStyle = C.card;
        c.fillRect(17, cy - 9, w - 34, 3);
        c.fillStyle = C.inkSoft;
        for (let k = 1; k < 40; k++) {
          const tick = k % 4 ? 4 : 9;
          c.fillRect(14 + (w - 28) * k / 40, cy + 12 - tick, 1, tick);
        }
        c.restore();
        c.fillStyle = C.ink;
        c.fillRect(w / 2 - 1, cy - 15, 2, 30);
        circle(c, w / 2, cy - 15, 3);
        c.fill();
      }
      c.globalAlpha = i === 2 ? reveal : zoom;
      if (c.globalAlpha > 0) LEVELS[i].forEach((v, j) => {
        const x = 12 + dx * (j + 0.5);
        const size = r * (0.7 + 0.3 * c.globalAlpha);
        c.save();
        c.translate(x, cy);
        c.scale(size, size);
        if (v) {
          c.fillStyle = halo;
          c.globalAlpha *= v * 0.48;
          c.fillRect(-1.55, -1.55, 3.1, 3.1);
          c.globalAlpha = i === 2 ? reveal : zoom;
        }
        circle(c, 0, 0, 1);
        c.fillStyle = well;
        c.fill();
        c.strokeStyle = C.machine;
        c.lineWidth = 1.3 / size;
        c.stroke();
        // The area of the gold lens, the numeral and the light all carry the same value.
        c.fillStyle = light;
        c.beginPath();
        c.arc(0, 0, 0.9, 0, Math.PI * 2 * v);
        c.fill();
        c.beginPath();
        c.arc(0, 0, 0.77, 3.55, 4.77);
        c.strokeStyle = C.card;
        c.lineWidth = 0.1;
        c.stroke();
        c.restore();
        label(c, v === 0.5 ? "½" : String(v), x, cy, { size: r < 14 ? 11 : 14, weight: 600, align: "center", halo: false });
      });
      c.globalAlpha = 1;
    }
  }
  draw();
}
