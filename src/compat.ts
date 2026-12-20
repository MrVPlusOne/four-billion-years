// Fills in what older phone browsers lack and the course uses: Android WeChat
// still runs on Chrome 78 in places, and iPhones not updated past iOS 14 or 15
// keep their Safari. tools/compat-check.mjs keeps the built code within what
// those browsers can run; anything it allows only through this file is here.

type Radii = number | DOMPointInit | (number | DOMPointInit)[] | undefined;

// Rounded rectangles in canvas paths arrived in Chrome 99 and Safari 16.
for (const proto of [CanvasRenderingContext2D.prototype, Path2D.prototype]) {
  if (!proto.roundRect) proto.roundRect = roundRect;
}

function roundRect(this: CanvasRenderingContext2D | Path2D, x: number, y: number, w: number, h: number, radii: Radii = 0): void {
  const list = (Array.isArray(radii) ? radii : [radii]).map((r) => (typeof r === "number" ? r : (r?.x ?? 0)));
  // Corners in the order top left, top right, bottom right, bottom left, as CSS spreads 1 to 4 values.
  const [a, b = a, c = a, d = b] = list;
  let [tl, tr, br, bl] = [a, b, c, d];
  // Corners too large for the sides shrink together, as the standard says.
  const scale = Math.min(1, Math.abs(w) / (tl + tr || 1), Math.abs(w) / (bl + br || 1), Math.abs(h) / (tl + bl || 1), Math.abs(h) / (tr + br || 1));
  [tl, tr, br, bl] = [tl, tr, br, bl].map((r) => r * scale);
  this.moveTo(x + tl, y);
  this.arcTo(x + w, y, x + w, y + h, tr);
  this.arcTo(x + w, y + h, x, y + h, br);
  this.arcTo(x, y + h, x, y, bl);
  this.arcTo(x, y, x + w, y, tl);
  this.closePath();
}
