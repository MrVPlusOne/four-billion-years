// Keep the hundred true calls fixed. Ten equal blocks make it possible to
// count even the largest queue, and the lower bar changes the denominator.
import { C, label, legend, mix, readout, row, segmented, stage } from "./lib";
import { barInk, transition } from "./comparison-kit";
import { tr } from "../i18n";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.52, 370, () => draw(), 0.76);
  const tween = transition(host);
  const trueInk = barInk(s.ctx, C.membrane), falseInk = barInk(s.ctx, C.selfish);
  const frame = mix(C.machine, C.paper, 0.32);
  const wall = mix(C.paper, C.water, 0.62);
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
      `每扇亮窗代表一个接到电话的人。共 ${total} 人，其中 100 人真的有病，占 ${pct}%。`,
      `Each lit window is one call. Of ${total.toLocaleString("en")} people called, 100 are ill (${pct}%).`,
    );
  }
  function draw() {
    const { ctx: c, w, h } = s;
    const blue = C.membrane;
    const orange = C.selfish;
    const unit = Math.min((w - 32) / 70, (h - 139) / 24);
    const left = (w - unit * 70) / 2;
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    legend(c, [
      { color: blue, label: tr("真警报 100", "True 100") },
      { color: orange, shape: "square", label: tr(`误报 ${shown}`, `False ${shown.toLocaleString("en")}`) },
    ], 13, 21, w - 26);
    label(c, tr("每栋 100 窗", "100 per building"), w - 13, 21, { align: "right", color: C.inkSoft });
    // Every facade has exactly ten floors of ten windows. When a call is
    // avoided, the corresponding window goes dark without the city reflowing.
    const top = 49 + (h - 127 - 23.5 * unit) / 2;
    for (let k = 0; k < 11; k++) {
      const x = left + (k ? 14 + (k - 1) % 5 * 11.5 : 0) * unit;
      const y = top + (k ? Math.floor((k - 1) / 5) * 13.5 : 6.75) * unit;
      const n = k ? shown - 100 * (k - 1) : 100;
      c.save();
      c.translate(x, y);
      c.scale(unit, unit);
      c.fillStyle = wall;
      c.fillRect(-0.35, -0.35, 10.7, 10.7);
      c.strokeStyle = frame;
      c.lineWidth = 0.85 / unit;
      c.strokeRect(-0.35, -0.35, 10.7, 10.7);
      c.fillStyle = frame;
      c.fillRect(-0.54, 10.35, 11.08, 0.33);
      c.fillRect(-0.54, -0.68, 11.08, 0.33);
      // Roof silhouettes distinguish the fixed group even without colour.
      if (!k) {
        c.beginPath();
        c.arc(5, -0.68, 3.25, Math.PI, 2 * Math.PI);
        c.fill();
        c.strokeStyle = C.inkSoft;
        c.stroke();
        c.fillStyle = C.inkSoft;
        c.fillRect(4.9, -5.4, 0.2, 1.6);
        c.strokeStyle = C.card;
        c.beginPath();
        for (const rx of [0.8, 1.8, 2.6]) {
          c.moveTo(5 - rx, -0.68);
          c.ellipse(5, -0.68, rx, 3.25, 0, Math.PI, 2 * Math.PI);
        }
        c.stroke();
      } else {
        c.fillRect(1 + k * 5 % 7, -1.38, 1.4, 0.7);
        c.fillRect(0, -0.97, 10, 0.29);
        c.fillStyle = C.inkSoft;
        c.fillRect(-0.55, -0.68, 11.1, 0.16);
      }
      for (let j = 0; j < 100; j++) {
        if (j === 0 || j === n) {
          if (j) c.fill();
          c.beginPath();
          c.fillStyle = j >= n ? C.line : k ? orange : blue;
        }
        const cx = j % 10 + 0.5;
        const cy = Math.floor(j / 10) + 0.5;
        if (k) c.rect(cx - 0.34, cy - 0.34, 0.68, 0.68);
        else {
          c.moveTo(cx + 0.39, cy);
          c.arc(cx, cy, 0.39, 0, Math.PI * 2);
        }
      }
      c.fill();
      c.restore();
    }
    const share = 100 / (100 + shown);
    label(c, tr("接到电话的人里", "Among those called"), 13, h - 53, { weight: 600, size: 13 });
    label(c, tr(`${(share * 100).toFixed(1)}% 真患病`, `${(share * 100).toFixed(1)}% ill`), w - 13, h - 53, { size: 15, weight: 600, align: "right" });
    c.fillStyle = falseInk;
    c.fillRect(13, h - 34, w - 26, 17);
    c.fillStyle = trueInk;
    c.fillRect(13, h - 34, (w - 26) * share, 17);
    c.fillStyle = C.paper;
    c.fillRect(12 + (w - 26) * share, h - 34, 2, 17);
    c.globalAlpha = 0.65;
    for (let j = 1; j < 10; j++) c.fillRect(13 + (w - 26) * j / 10, h - 22, 1, 5);
    c.globalAlpha = 1;
  }
  update(shown);
  draw();
}
