// Keep the hundred true calls fixed. Ten equal blocks make it possible to
// count even the largest queue, and the lower bar changes the denominator.
import { C, circle, label, legend, readout, row, segmented, stage } from "./lib";
import { transition } from "./comparison-kit";
import { tr } from "../i18n";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.52, 370, () => draw(), 0.76);
  const tween = transition(host);
  let shown = 1000;
  const falseCalls = (per: number) => Math.round(999900 / per);
  segmented(row(host), tr("误报", "False alarms"), [
    { label: tr("千分之一", "1/1,000"), value: 1000 },
    { label: tr("万分之一", "1/10,000"), value: 10000 },
    { label: tr("十万分之一", "1/100,000"), value: 100000 },
  ], 1000, (v) => {
    const start = shown;
    update(falseCalls(v));
    tween((p) => {
      shown = Math.round(start + (falseCalls(v) - start) * p);
      draw();
    });
  });
  const out = readout(host);
  function update(fp: number) {
    const total = 100 + fp;
    const pct = (10000 / total).toFixed(1);
    out.textContent = tr(
      `每格装 100 人。接到电话的 ${total} 人里，100 人真的有病，占 ${pct}%。`,
      `A full block is 100 people. Of ${total.toLocaleString("en")} people called, 100 are ill (${pct}%).`,
    );
  }
  function draw() {
    const { ctx: c, w, h } = s;
    const blue = C.membrane;
    const orange = C.selfish;
    const unit = Math.min((w - 24) / 68, (h - 125) / 22);
    const left = (w - unit * 68) / 2;
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    legend(c, [
      { color: blue, label: tr("真警报 100", "True 100") },
      { color: orange, shape: "square", label: tr(`误报 ${shown}`, `False ${shown.toLocaleString("en")}`) },
    ], 13, 21, w - 26);
    // The blocks never move. Empty outlines are the calls no longer made.
    const top = 42 + (h - 122 - 21.5 * unit) / 2;
    for (let k = 0; k < 11; k++) {
      const x = left + (k ? 13 + (k - 1) % 5 * 11.25 : 0) * unit;
      const y = top + (k ? Math.floor((k - 1) / 5) * 11.5 : 5.75) * unit;
      const n = k ? Math.min(100, shown - 100 * (k - 1)) : 100;
      if (n < 100) {
        c.strokeStyle = C.line;
        c.lineWidth = 1.5;
        c.strokeRect(x, y, unit * 10, unit * 10);
      }
      c.fillStyle = k ? orange : blue;
      c.beginPath();
      for (let j = 0; j < n; j++) {
        const cx = x + (j % 10 + 0.5) * unit;
        const cy = y + (Math.floor(j / 10) + 0.5) * unit;
        if (k) c.rect(cx - unit * 0.34, cy - unit * 0.34, unit * 0.68, unit * 0.68);
        else {
          circle(c, cx, cy, unit * 0.39);
          c.fill();
        }
      }
      if (k) c.fill();
    }
    const share = 100 / (100 + shown);
    label(c, tr("接到电话的人里", "Among those called"), 13, h - 53, { weight: 600, size: 13 });
    label(c, tr(`${(share * 100).toFixed(1)}% 真患病`, `${(share * 100).toFixed(1)}% ill`), w - 13, h - 53, { size: 15, weight: 600, align: "right" });
    c.fillStyle = orange;
    c.fillRect(13, h - 34, w - 26, 17);
    c.fillStyle = blue;
    c.fillRect(13, h - 34, (w - 26) * share, 17);
    c.fillStyle = C.paper;
    c.fillRect(12, h - 34, 1.5, 17);
    c.fillRect(12 + (w - 26) * share, h - 34, 2, 17);
  }
  update(shown);
  draw();
}
