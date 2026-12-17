// Two populations, identical averages. The third row is made-up evidence.
import { FONT, NARROW, circle, readout, row, segmented, stage } from "./lib";
import { tr } from "../i18n";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.47, 355, () => draw(), 0.94);
  let view = 0;
  segmented(row(host), "", [
    { label: tr("看总数", "Totals"), value: 0 },
    { label: tr("推近镜头", "Zoom in"), value: 1 },
    { label: tr("看结果", "Observation"), value: 2 },
  ], view, (v) => {
    view = v;
    draw();
  });
  const out = readout(host);
  const names = [tr("电脑甲", "Model A"), tr("电脑乙", "Model B"), tr("观测", "Observed")];
  // In each row the brightness sums to the same six lamps' worth of light.
  const levels = [Array(12).fill(0.5), [1, 0, 1, 1, 0, 0, 0, 1, 0, 1, 1, 0], [0, 0, 1, 0, 1, 1, 1, 0, 1, 0, 0, 1]];
  function draw() {
    const { ctx: c, w, h } = s;
    const narrow = w < NARROW;
    c.fillStyle = "#132c39";
    c.fillRect(0, 0, w, h);
    c.font = `600 ${narrow ? 13 : 15}px ${FONT}`;
    const dx = (w - 28) / 12;
    for (let i = 0; i < 3; i++) {
      const y = i * h / 3;
      const hidden = i === 2 && view !== 2;
      c.fillStyle = "#fff";
      c.textAlign = "left";
      c.fillText(names[i], 14, y + 23);
      c.textAlign = "right";
      c.fillStyle = "#b9ecda";
      c.fillText(hidden ? "?" : tr("总亮度 50%", "Total light 50%"), w - 14, y + 23);
      const cy = y + h * 0.21;
      if (hidden || view === 0) {
        c.fillStyle = "#345363";
        c.fillRect(14, cy - 10, w - 28, 20);
        if (!hidden) {
          c.fillStyle = "#86e7b1";
          c.fillRect(14, cy - 10, (w - 28) / 2, 20);
        }
        continue;
      }
      levels[i].forEach((v, j) => {
        const x = 14 + dx * (j + 0.5);
        const r = Math.min(dx * 0.41, h / 15);
        c.fillStyle = v === 0 ? "#264456" : v === 1 ? "#b7ffce" : "#62a092";
        c.strokeStyle = v ? "#a5ffce" : "#5a7d8b";
        c.lineWidth = 1.4;
        c.shadowColor = "#6bffc3";
        c.shadowBlur = 12 * v;
        circle(c, x, cy, r);
        c.fill();
        c.stroke();
        c.shadowBlur = 0;
        c.fillStyle = v ? "#143c3e" : "#c2d2d9";
        c.textAlign = "center";
        c.fillText(v === 0.5 ? "½" : String(v), x, cy + 4);
      });
    }
    out.textContent = [
      tr("把灯光加起来，两台电脑的预测没有分别。", "Add up all the light and the two predictions agree."),
      tr("甲猜每个都开一半。乙猜一半开足，一半关死。", "A predicts twelve half-lit cells. B predicts six fully on and six off."),
      tr("乙猜对了开灯的比例。连乙也没猜准具体哪几个会亮。", "B called the proportions. Even B missed which individual cells would light up."),
    ][view];
    s.canvas.setAttribute("aria-label", out.textContent);
  }
  draw();
}
