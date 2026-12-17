// The fraction still alive is compounded annually. A fixed permutation
// scatters the fading lights without introducing a new lottery on every frame.
import { FONT, NARROW, circle, readout, row, segmented, slider, stage } from "./lib";
import { tr } from "../i18n";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.52, 360, () => draw(), 0.92);
  let years = 100;
  let risk = 0.001;
  slider(row(host), {
    label: tr("年数", "Years"), value: years, min: 0, max: 1000, step: 1, fmt: String,
    onInput: (v) => {
      years = v;
      draw();
    },
  });
  segmented(row(host), tr("每年风险", "Yearly risk"), [
    { label: "1%", value: 0.01 },
    { label: "0.1%", value: 0.001 },
    { label: "0.01%", value: 0.0001 },
  ], risk, (v) => {
    risk = v;
    draw();
  });
  const out = readout(host);
  function draw() {
    const { ctx: c, w, h } = s;
    const expected = 1000 * (1 - risk) ** years;
    const lit = Math.round(expected);
    const narrow = w < NARROW;
    const cols = narrow ? 40 : 50;
    const gap = Math.min((w - 22) / cols, (h - 64) / (1000 / cols));
    c.fillStyle = "#172d40";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#f8e5ac";
    c.font = `600 ${narrow ? 14 : 17}px ${FONT}`;
    c.textAlign = "center";
    c.fillText(tr(`${years} 年后 · 约 ${lit} 人`, `After ${years} ${years === 1 ? "year" : "years"} · about ${lit} left`), w / 2, 28);
    const y0 = 17 + (h - (1000 / cols) * gap) / 2;
    for (let i = 0; i < 1000; i++) {
      const x = w / 2 + (i % cols + 0.5 - cols / 2) * gap;
      const y = y0 + (Math.floor(i / cols) + 0.5) * gap;
      const on = i * 617 % 1000 < lit;
      c.fillStyle = on ? "#f9d888" : "#395166";
      circle(c, x, y, gap * (on ? 0.34 : 0.22));
      c.fill();
    }
    const percent = expected < 1 ? tr("不到 0.1%", "Less than 0.1%") : `${(expected / 10).toFixed(1)}%`;
    out.textContent = tr(`还在的人占 ${percent}。每年都从上一年留下的人里算。`, `${percent} remain. Each year starts with the people left from the last.`);
    s.canvas.setAttribute("aria-label", out.textContent);
  }
  draw();
}
