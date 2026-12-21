import { bloom, dot, grain, line, plate, type Pen } from "./illustration";
import { tr } from "../i18n";
import { arrow, C, css, label, mix, stage } from "./lib";

// End-on views of the openings, with the forks showing how the flow divides.
// Diameters and the number of vessels are schematic.
export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const draw = capillarySection();
  const s = stage(host, 0.51, 307, () => draw(s.ctx, s.w, s.h), 0.83);
  s.canvas.setAttribute("aria-label", tr(
    "同样多的血分流到毛细血管，总截面积约为主动脉的 1,000 倍，平均流速从每秒约 300 毫米降到 0.3 毫米。",
    "The same flow divides among capillaries with about 1,000 times the aorta’s total cross-section. Average speed falls from about 300 to 0.3 millimetres per second.",
  ));
  draw(s.ctx, s.w, s.h);
}

// The lecture points to the same cross-section without offering controls
// for a static comparison.
export function capillarySection() {
  const wall = css("--cell"), blood = mix(C.selfish, C.ink, 0.25);
  // Cut across the vessel. The walls are concentric, with short strokes
  // following each layer. Leave the tiny capillary openings unshaded.
  const aorta = plate(104, 104, pen => {
    const ring = (r: number) => {
      const path = new Path2D();
      path.arc(52, 52, r, 0, 2 * Math.PI);
      return path;
    };
    const outside = ring(50), lumen = ring(35);
    pen.fillStyle = wall;
    pen.fill(outside);
    pen.save();
    pen.clip(outside);
    bloom(pen, 21, 77, 53, 27, blood, 0.42, 2);
    bloom(pen, 82, 26, 40, 34, C.paper, 0.65, 19);
    pen.fillStyle = mix(C.selfish, C.paper, 0.14);
    pen.fill(lumen);
    pen.save();
    pen.clip(lumen);
    bloom(pen, 63, 47, 33, 33, C.selfish, 0.69, 43);
    bloom(pen, 34, 37, 17, 28, blood, 0.46, 7);
    pen.restore();
    grain(pen, outside, 0.57);
    pen.restore();
    line(pen, outside, blood, 1.8);
    line(pen, lumen, blood, 1.5);
    for (let i = 0; i < 4; i++) {
      pen.setLineDash([5 + i * 1.6, 1.9]);
      line(pen, ring(38 + i * 3.1), i % 2 ? blood : C.paper, 1.25);
    }
  });
  const small = plate(20, 20, pen => {
    dot(pen, 10, 10, 9.2, wall);
    pen.strokeStyle = blood;
    pen.lineWidth = 1.5;
    pen.stroke();
    dot(pen, 10, 10, 7.4, C.selfish);
  });
  return (c: Pen, w: number, h: number) => {
    const a = w * 0.205, b = w * 0.736, y = (h - 34) / 2;
    const field = Math.min(w * 0.222, (h - 113) / 2);
    const r = field * 0.44, gap = field * 0.145;
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    const title = { size: 14, weight: 600, align: "center", halo: false } as const;
    label(c, tr("主动脉", "Aorta"), a, 19, title);
    label(c, tr("毛细血管", "Capillaries"), b, 19, title);
    c.drawImage(aorta, a - r, y - r, 2 * r, 2 * r);
    // Pack the little cut ends close enough for the eye to add their areas.
    for (let i = -8; i <= 8; i++) {
      for (let j = -7; j <= 7; j++) {
        const dx = (j + (i % 2) / 2) * gap, dy = i * gap * 0.88;
        if (Math.hypot(dx, dy) > field - gap * 0.42) continue;
        const size = gap * (0.9 + 0.05 * Math.sin(31 * i + 17 * j));
        c.drawImage(small, b + dx - size / 2, y + dy - size / 2, size, size);
      }
    }
    const fork = (a + r + b - field) / 2, tip = b - field - 6;
    c.strokeStyle = C.inkSoft; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(a + r + 7, y); c.lineTo(fork, y);
    for (const sign of [-1, 1]) {
      const dy = sign * field * 0.56;
      c.moveTo(fork - 6, y);
      c.bezierCurveTo(fork + 5, y, fork - 2, y + dy, tip - 7, y + dy);
    }
    c.stroke();
    arrow(c, fork - 5, y, tip, y);
    for (const sign of [-1, 1]) arrow(c, tip - 7, y + sign * field * 0.56, tip + 8, y + sign * field * 0.56);
    c.fillStyle = C.line;
    c.fillRect(14, h - 72, w - 28, 1);
    const middle = (a + b) / 2;
    for (const [yy, name, one, many] of [
      [h - 51, tr("总截面积", "Total area"), "1×", "≈ 1,000×"],
      [h - 21, tr("平均流速", "Speed"), tr("300 毫米/秒", "300 mm/s"), tr("0.3 毫米/秒", "0.3 mm/s")],
    ] as const) {
      label(c, name, middle, yy, { align: "center", color: C.inkSoft, halo: false });
      label(c, one, a, yy, title);
      label(c, many, b, yy, title);
    }
  };
}
