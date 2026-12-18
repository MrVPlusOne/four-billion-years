import { C, PEN, circle, label, mix, stage, wash } from "./lib";
import { bloom, fill, grain, line } from "./illustration";
import { tr } from "../i18n";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.48, 278, draw, 0.77);
  s.canvas.setAttribute("aria-label", tr(
    "预计还在的人，100 年后约占 90%，700 年后约占 50%，1,000 年后约占 37%。",
    "Expected share still alive after 100, 700 and 1,000 years, about 90%, 50% and 37% respectively.",
  ));
  function draw() {
    const { ctx: c, w, h } = s;
    const left = 48, right = w - 45, top = 44, bottom = h - 34;
    const x = (years: number) => left + (right - left) * years / 1000;
    const y = (share: number) => bottom - (bottom - top) * share;
    const survival = (years: number) => 0.999 ** years;
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    label(c, tr("预计还在的人", "Share still alive"), 13, 18, { weight: 600, size: 14 });
    label(c, tr("每年风险 0.1%", "Annual risk 0.1%"), w - 13, 18, { align: "right", color: C.inkSoft });
    for (const share of [0, 0.5, 1]) {
      c.fillStyle = C.line;
      c.fillRect(left, y(share), right - left, 1);
      label(c, `${share * 100}%`, left - 7, y(share), { align: "right", color: C.inkSoft });
    }
    const curve = new Path2D();
    for (let n = 0; n <= 1000; n += 5) curve.lineTo(x(n), y(survival(n)));
    const area = new Path2D(curve);
    area.lineTo(right, bottom);
    area.lineTo(left, bottom);
    area.closePath();
    c.save();
    c.clip(area);
    fill(c, area, wash(C.ok, PEN.ground));
    const dx = right - left, dy = bottom - top;
    bloom(c, x(175), y(0.77), dx * 0.45, dy * 0.38, C.ok, 0.29, 21);
    bloom(c, x(725), y(0.46), dx * 0.54, dy * 0.24, C.ok, 0.24, 53);
    bloom(c, x(420), bottom, dx * 0.79, dy * 0.31, C.paper, 0.68, 84);
    grain(c, area, 0.38);
    c.restore();
    const ink = mix(C.ok, C.ink, 0.29);
    line(c, curve, ink, PEN.emphasis);
    line(c, `M${left} ${bottom}H${right}`, C.inkSoft, 0.85);
    for (const n of [100, 700, 1000]) {
      const px = x(n), py = y(survival(n));
      c.strokeStyle = C.ok;
      c.lineWidth = 1.2;
      c.setLineDash([3, 4]);
      c.beginPath(); c.moveTo(px, py); c.lineTo(px, bottom); c.stroke();
      c.setLineDash([]);
      circle(c, px, py, 5);
      c.fillStyle = C.ok; c.fill();
      c.lineWidth = 1.5; c.strokeStyle = C.paper; c.stroke();
      const align = n === 1000 ? "right" : "left";
      label(c, `${Math.round(100 * survival(n))}%`, px + (n === 1000 ? 4 : 7), py - 19, { weight: 600, size: 16, align });
      label(c, tr(`${n} 年`, `${n === 1000 ? "1,000" : n} years`), px, bottom + 16, { align: "center", size: 12 });
    }
  }
  draw();
}
