// The same two flowers open the chapter as specimens and close it as a painting.
import { FONT, NARROW, animate, circle, css, row, segmented, stage } from "./lib";
import { tr } from "../i18n";

export function mount(el: HTMLElement, data: DOMStringMap): void {
  const card = data.mode === "postcard";
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, card ? 0.55 : 0.46, 420, () => draw(), card ? 0.78 : 0.68);
  let show = false;
  let reveal = 0;

  segmented(row(host), "", [
    { label: card ? tr("冰箱上的画", "On the fridge") : tr("肉眼", "Naked eye"), value: false },
    { label: card ? tr("打开第四路", "Fourth channel") : tr("紫外照片", "UV photograph"), value: true },
  ], false, (v) => {
    show = v;
    reveal = show && card && !matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1;
    draw();
  });
  if (card) animate(el, (dt) => {
    if (!show || reveal >= 1) return;
    reveal = Math.min(1, reveal + dt / 1.8);
    draw();
  });

  function draw() {
    const { ctx: c, w, h, canvas } = s;
    const uv = show && !card;
    const narrow = w < NARROW;
    const r = Math.min(w * 0.215, h * (card ? 0.36 : 0.4));
    const y = card ? h * 0.48 : (h - 21) / 2;
    const bg = c.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, card ? "#fff4cd" : uv ? "#152441" : "#edf4ea");
    bg.addColorStop(1, card ? "#f5dfb0" : uv ? "#35426a" : "#d5e8e3");
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);
    c.lineCap = "round";
    if (card) {
      // A biscuit stain and the magnet from the story.
      c.strokeStyle = "#ad6e3a33";
      c.lineWidth = 4;
      c.beginPath();
      c.arc(w * 0.96, h * 0.93, r * 0.43, 2.3, 5);
      c.stroke();
      c.fillStyle = "#a44d36";
      circle(c, w / 2, h * 0.092, r * 0.115);
      c.fill();
      c.fillStyle = "#ffd0a5";
      circle(c, w / 2 - r * 0.035, h * 0.092 - r * 0.04, r * 0.03);
      c.fill();
    }
    for (const side of [-1, 1]) {
      const x = w * (0.5 + side * 0.245);
      const cy = y + (card ? side * r * 0.15 : 0);
      const extent = side < 0 ? 0.33 : 0.78;
      if (card) {
        c.strokeStyle = "#507d50";
        c.lineWidth = r * 0.064;
        c.beginPath();
        c.moveTo(x, cy);
        c.quadraticCurveTo(x - side * r * 0.23, h * 0.84, x - side * r * 0.13, h + 3);
        c.stroke();
        c.fillStyle = "#739455";
        c.beginPath();
        c.moveTo(x - side * r * 0.14, h * 0.95);
        c.quadraticCurveTo(x - side * r * 0.55, h * 0.98, x - side * r * 0.88, h * 0.8);
        c.quadraticCurveTo(x - side * r * 0.4, h * 0.78, x - side * r * 0.14, h * 0.95);
        c.fill();
      }
      flower(c, x, cy, r, uv, extent, side);
      if (card) continue;
      c.font = `600 ${narrow ? 13 : 15}px ${FONT}`;
      c.textAlign = "center";
      c.fillStyle = uv ? "#edf5ff" : css("--ink");
      c.fillText(uv ? (side < 0 ? tr("约 ⅓", "About ⅓") : tr("约 ¾", "About ¾")) : side < 0 ? "A" : "B", x, h - 10);
    }
    if (card && show) printBee(c, w, h, r, reveal);
    canvas.setAttribute("aria-label", card
      ? show ? tr("一只蜜蜂绕了一圈，落在右边那朵花上。", "A bee loops round and lands on the right flower.") : tr("冰箱上两朵黄花的画。", "A painting of two yellow flowers on the fridge.")
      : uv ? tr("左边约三分之一的花瓣长度是深色，右边约四分之三。", "The dark patch covers about a third of each petal on the left, three quarters on the right.") : tr("两朵向日葵的花瓣都是黄色的。", "Two sunflowers with yellow petals."));
  }
  draw();
}

function flower(c: CanvasRenderingContext2D, x: number, y: number, r: number, uv: boolean, extent: number, side: number) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  c.rotate(side * 0.17);
  for (let i = 0; i < 34; i++) {
    c.rotate(Math.PI * 2 * 13 / 34);
    const tip = 0.96 + 0.04 * Math.sin(i * 7 + side);
    const paint = c.createLinearGradient(0, -0.31, 0, -tip);
    paint.addColorStop(0, uv ? "#111935" : "#bc5a11");
    paint.addColorStop(uv ? extent - 0.04 : 0.42, uv ? "#26356a" : "#f2a50c");
    paint.addColorStop(uv ? extent + 0.04 : 0.75, uv ? "#a8cafa" : "#ffd333");
    paint.addColorStop(1, uv ? "#e6f5ff" : "#ffeb79");
    c.fillStyle = paint;
    c.strokeStyle = uv ? "#5d79a9" : "#d78516";
    c.lineWidth = 0.007;
    c.beginPath();
    c.moveTo(0, -0.24);
    c.bezierCurveTo(-0.08, -0.43, -0.21, -0.77, 0.04, -tip);
    c.bezierCurveTo(0.16, -0.84, 0.16, -0.62, 0, -0.24);
    c.fill();
    c.stroke();
    c.beginPath();
    c.moveTo(0, -0.4);
    c.quadraticCurveTo(-0.035, -0.68, 0.03, -tip + 0.1);
    c.stroke();
  }
  c.fillStyle = uv ? "#101631" : "#643a25";
  circle(c, 0, 0, 0.345);
  c.fill();
  for (let i = 0; i < 225; i++) {
    const d = Math.sqrt(i / 225) * 0.327;
    const a = i * 2.4;
    c.fillStyle = uv ? "#415184" : d > 0.28 ? "#d99a38" : i % 2 ? "#8c582c" : "#ae7537";
    circle(c, d * Math.cos(a), d * Math.sin(a), 0.014);
    c.fill();
  }
  c.restore();
}

function printBee(c: CanvasRenderingContext2D, w: number, h: number, r: number, t: number) {
  c.save();
  const ink = "#493889";
  c.strokeStyle = ink;
  c.lineWidth = Math.max(2, r * 0.024);
  c.setLineDash([0.041 * r, 0.063 * r]);
  const endX = w * 0.72;
  const endY = h * 0.48 + r * 0.08;
  c.beginPath();
  c.moveTo(0, h * 0.82);
  c.bezierCurveTo(w * 0.24, h * 0.85, w * 0.52, -h * 0.03, w * 0.51, h * 0.41);
  c.bezierCurveTo(w * 0.5, h * 0.72, w * 0.29, h * 0.16, endX, endY);
  c.clip(new Path2D(`M0 0 H${w * Math.min(1, t * 0.95)} V${h} H0Z`));
  c.stroke();
  c.setLineDash([]);
  c.translate(endX, endY);
  c.rotate(-0.28);
  c.scale(r, r);
  c.lineWidth = 0.026;
  const oval = (x: number, y: number, a: number, b: number, angle: number, fill: string) => {
    c.fillStyle = fill;
    c.beginPath();
    c.ellipse(x, y, a, b, angle, 0, 2 * Math.PI);
    c.fill();
    c.stroke();
  };
  oval(-0.09, -0.16, 0.14, 0.071, 0.86, "#c3dcff");
  oval(0.06, -0.15, 0.13, 0.065, -1.1, "#e5f4ff");
  oval(0, 0, 0.19, 0.12, 0, "#fbd769");
  for (const x of [-0.08, 0.02]) {
    c.lineWidth = 0.04;
    c.beginPath();
    c.moveTo(x, -0.097);
    c.quadraticCurveTo(x - 0.045, 0, x, 0.097);
    c.stroke();
  }
  oval(0.155, -0.008, 0.075, 0.086, 0, ink);
  c.fillStyle = "#fff";
  circle(c, 0.17, -0.04, 0.022);
  c.fill();
  c.restore();
}
