import { tr } from "../i18n";
import { arrow, C, circle, css, label, mix, stage } from "./lib";

// End-on views of the openings, with the forks showing how the flow divides.
// Diameters and the number of vessels are schematic.
export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.51, 307, draw, 0.83);
  s.canvas.setAttribute("aria-label", tr(
    "同样多的血分流到毛细血管，总截面积约为主动脉的 1,000 倍，平均流速从每秒约 300 毫米降到 0.3 毫米。",
    "The same flow divides among capillaries with about 1,000 times the aorta’s total cross-section. Average speed falls from about 300 to 0.3 millimetres per second.",
  ));
  const wall = css("--cell"), blood = mix(C.selfish, C.ink, 0.25);
  const { ctx: c } = s;
  const lumen = c.createRadialGradient(0.28, 0.35, 0.04, 0, 0, 1);
  lumen.addColorStop(0, mix(wall, C.selfish, 0.48));
  lumen.addColorStop(0.78, C.selfish);
  lumen.addColorStop(1, blood);
  const rim = c.createLinearGradient(-1, -1, 1, 1);
  rim.addColorStop(0, C.paper); rim.addColorStop(0.4, wall); rim.addColorStop(1, blood);
  function opening(x: number, y: number, r: number, large: boolean) {
    c.save(); c.translate(x, y); c.scale(r, r);
    circle(c, 0, 0, 1);
    c.fillStyle = rim; c.fill();
    c.strokeStyle = blood;
    c.lineWidth = (large ? 1.4 : 0.75) / r;
    c.stroke();
    if (large) {
      for (let i = 0; i < 4; i++) {
        circle(c, 0, 0, 0.94 - i * 0.055);
        c.lineWidth = 0.7 / r;
        c.strokeStyle = i % 2 ? C.paper : blood;
        c.setLineDash([0.1 + i * 0.08, 0.035]); c.stroke();
      }
      c.setLineDash([]);
    }
    circle(c, 0, 0, large ? 0.7 : 0.82);
    c.fillStyle = lumen; c.fill();
    c.restore();
  }
  function draw() {
    const { w, h } = s;
    const a = w * 0.205, b = w * 0.736, y = (h - 34) / 2;
    const field = Math.min(w * 0.222, (h - 113) / 2);
    const r = field * 0.44, gap = field * 0.145;
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    const title = { size: 14, weight: 600, align: "center", halo: false } as const;
    label(c, tr("主动脉", "Aorta"), a, 19, title);
    label(c, tr("毛细血管", "Capillaries"), b, 19, title);
    opening(a, y, r, true);
    // Pack the little cut ends close enough for the eye to add their areas.
    for (let i = -8; i <= 8; i++) {
      for (let j = -7; j <= 7; j++) {
        const dx = (j + (i % 2) / 2) * gap, dy = i * gap * 0.88;
        if (Math.hypot(dx, dy) > field - gap * 0.42) continue;
        opening(b + dx, y + dy, gap * (0.45 + 0.025 * Math.sin(31 * i + 17 * j)), false);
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
  }
  draw();
}
