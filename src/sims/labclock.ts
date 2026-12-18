import { C, label, mix, stage } from "./lib";
import { barInk } from "./comparison-kit";
import { tr } from "../i18n";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.39, 206, draw, 0.63);
  const thinking = barInk(s.ctx, C.inkSoft), waiting = barInk(s.ctx, C.membrane);
  const track = mix(C.paper, C.line, 0.44);
  s.canvas.setAttribute("aria-label", tr(
    "等细胞的时间都是十天。思考快一百倍，思考时间从九十天缩到零点九天，总时间从一百天缩到十点九天。",
    "A hundredfold speed-up cuts thinking from 90 days to 0.9. Waiting stays at 10 days, so the total falls from 100 days to 10.9.",
  ));
  function draw() {
    const { ctx: c, w, h } = s;
    const x = 14, unit = (w - x * 2) / 100, end = x + 10 * unit;
    const y = h * 0.22, bar = 21;
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    // Line up the identical waits on the same scale, with a hatch that
    // survives even when the 0.9-day stretch is only a few pixels wide.
    for (const fast of [false, true]) {
      const top = y + (fast ? h / 2 : 0);
      const days = fast ? 0.9 : 90;
      label(c, fast ? tr("思考快 100 倍", "Thinking 100× faster") : tr("原来", "Original"), x, top - 21, { weight: 600, size: 14 });
      label(c, tr(`${10 + days} 天`, `${10 + days} days`), w - x, top - 21, { align: "right", weight: 600, size: 16 });
      c.fillStyle = track;
      c.fillRect(x, top, 100 * unit, bar);
      c.fillStyle = waiting;
      c.fillRect(x, top, end - x, bar);
      c.save();
      c.beginPath(); c.rect(x, top, end - x, bar); c.clip();
      c.strokeStyle = C.water;
      c.lineWidth = 0.8;
      c.beginPath();
      for (let xx = x - bar; xx < end; xx += 5) {
        c.moveTo(xx, top + bar); c.lineTo(xx + bar, top);
      }
      c.stroke();
      c.restore();
      c.fillStyle = thinking;
      c.fillRect(end, top, days * unit, bar);
      for (let i = 1; i < 10; i++) {
        c.fillStyle = C.paper;
        c.fillRect(x + 10 * unit * i - 0.5, top, 1, bar);
      }
      c.fillStyle = C.inkSoft;
      c.fillRect(x, top + bar, 100 * unit, 0.8);
      for (let i = 0; i <= 100; i += 5) {
        c.fillRect(x + unit * i - 0.4, top + bar, 0.8, i % 10 ? 2 : 4);
      }
      const noteY = top + bar + 17;
      c.fillStyle = C.membrane;
      c.fillRect(x, noteY - 4, 9, 9);
      c.beginPath();
      c.moveTo(x, noteY + 4); c.lineTo(x + 8, noteY - 4);
      c.moveTo(x + 4, noteY + 5); c.lineTo(x + 9, noteY);
      c.strokeStyle = C.water; c.lineWidth = 0.8; c.stroke();
      label(c, tr("等细胞 10 天", "Waiting 10 days"), x + 15, noteY, { halo: false });
      c.fillStyle = C.inkSoft;
      c.fillRect(w / 2, noteY - 4, 9, 9);
      label(c, tr(`思考 ${days} 天`, `Thinking ${days} days`), w / 2 + 15, noteY, { halo: false });
    }
  }
  draw();
}
