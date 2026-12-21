// Fixed drawing coordinates keep molecular labels legible at phone width.
// The canvas still fits its container and stays sharp on a high-density screen.
import { C, css, FONT, PEN, stage, stagePoint } from "./lib";

export function molecularFigure(el: HTMLElement, height: number, description: string) {
  const host = document.createElement("div");
  host.className = "molecular-figure";
  el.prepend(host);
  const s = stage(host, height / 340, height * 1.4, () => redraw(), height / 340);
  s.canvas.setAttribute("role", "img");
  s.canvas.setAttribute("aria-label", description);
  const ctx = s.ctx;
  const ink = C.inkSoft;
  const accent = css("--accent");
  const blue = C.electron;
  const green = C.ok;
  const pale = C.line;
  const water = C.water;
  let paint = () => {};

  const drawingScale = () => Math.min(s.w / 340, s.h / height);

  function point(event: MouseEvent): [number, number] {
    const [x, y] = stagePoint(s, event);
    const scale = drawingScale();
    return [(x - s.w / 2) / scale + 170, y / scale];
  }

  function redraw() {
    ctx.clearRect(0, 0, s.w, s.h);
    const scale = drawingScale();
    ctx.save();
    ctx.translate((s.w - 340 * scale) / 2, 0);
    ctx.scale(scale, scale);
    paint();
    ctx.restore();
  }

  function line(points: number[][], color = ink, width: number = PEN.contour) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.stroke();
  }

  function dot(x: number, y: number, r: number, color: string) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.fill();
  }

  function box(x: number, y: number, w: number, h: number, color: string, radius = 4) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function text(value: string, x: number, y: number, size = 12, align: CanvasTextAlign = "center", color = ink) {
    ctx.fillStyle = color;
    ctx.font = `${size}px ${FONT}`;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillText(value, x, y);
  }

  return { host, ctx, point, ink, accent, blue, green, pale, water, line, dot, box, text, redraw, drawWith(fn: () => void) { paint = fn; redraw(); } };
}
