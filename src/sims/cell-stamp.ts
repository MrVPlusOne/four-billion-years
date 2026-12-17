// A small translucent cell in transmitted light. Bake the nucleus, organelles
// and rim once per colour, then reuse the stamp throughout the tissue.
import { C, circle } from "./lib";

export function cellStamp(colour: string): HTMLCanvasElement {
  const image = document.createElement("canvas");
  image.width = image.height = 48;
  const c = image.getContext("2d")!;
  circle(c, 24, 24, 23);
  c.fillStyle = colour;
  c.fill();
  const body = c.createRadialGradient(16, 13, 2, 24, 24, 23);
  body.addColorStop(0, "rgba(255,255,255,.46)");
  body.addColorStop(0.62, "rgba(255,255,255,.02)");
  body.addColorStop(0.86, "rgba(31,35,40,.21)");
  body.addColorStop(0.95, "rgba(255,255,255,.42)");
  body.addColorStop(1, "rgba(31,35,40,.48)");
  c.fillStyle = body;
  c.fill();
  c.fillStyle = C.ink;
  c.globalAlpha = 0.32;
  circle(c, 26, 26, 9);
  c.fill();
  circle(c, 29, 24, 3);
  c.fill();
  for (const [x, y] of [[14, 21], [18, 34], [34, 15], [37, 29]]) {
    circle(c, x, y, 1.5);
    c.fill();
  }
  c.globalAlpha = 0.75;
  c.strokeStyle = C.card;
  c.lineWidth = 2.6;
  c.lineCap = "round";
  c.beginPath();
  c.arc(24, 24, 17, -2.74, -1.76);
  c.stroke();
  return image;
}
