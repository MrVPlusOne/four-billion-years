// Shared ink and watercolour. Draw rich surfaces once in object coordinates,
// then move them with the simulation. A brush never consumes model randomness.
import { C, PEN, circle, density, mix } from "./lib";

export type Pen = CanvasRenderingContext2D;

export function line(c: Pen, d: string | Path2D, ink: string, width: number = PEN.contour) {
  c.strokeStyle = ink;
  c.lineWidth = width;
  c.stroke(typeof d === "string" ? new Path2D(d) : d);
}

export function fill(c: Pen, d: string | Path2D, ink: string) {
  c.fillStyle = ink;
  c.fill(typeof d === "string" ? new Path2D(d) : d);
}

export function dot(c: Pen, x: number, y: number, r: number, ink: string) {
  circle(c, x, y, r);
  c.fillStyle = ink;
  c.fill();
}

/** Make marks once, on the object. A moving specimen carries its own texture. */
export function plate(w: number, h: number, paint: (c: Pen) => void) {
  const tile = document.createElement("canvas");
  const k = density();
  tile.width = w * k;
  tile.height = h * k;
  const c = tile.getContext("2d")!;
  c.scale(k, k);
  c.lineJoin = c.lineCap = "round";
  paint(c);
  return tile;
}

/** A repeatable sequence for marks, independent of Math.random(). Use a positive seed. */
export function brushRandom(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

// Broken pigment at three scales, from a pooled edge to the tooth of the paper.
// Tiled and printed only on the coloured shapes. The paper and type stay clean.
function granulation() {
  const tile = document.createElement("canvas");
  const n = 256;
  tile.width = tile.height = n;
  const c = tile.getContext("2d")!;
  const pixels = c.createImageData(n, n);
  const rng = brushRandom(541);
  const field = (k: number) => {
    const a = Float32Array.from({ length: k * k }, () => rng() - 0.5);
    const at = (i: number, j: number) => a[(i % k) + (j % k) * k];
    return (x: number, y: number) => {
      const u = (k * x) / n,
        v = (k * y) / n,
        i = Math.floor(u),
        j = Math.floor(v);
      const row = (j: number) => at(i, j) * (1 - u + i) + at(i + 1, j) * (u - i);
      return row(j) * (1 - v + j) + row(j + 1) * (v - j);
    };
  };
  const cloud = field(5),
    pool = field(15),
    fleck = field(65);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const v = 0.75 * cloud(x, y) + 0.65 * pool(x, y) + 0.45 * fleck(x, y) + (rng() - 0.5) * 0.52;
      const i = 4 * (x + n * y);
      pixels.data.fill(v > 0 ? 255 : 0, i, i + 3);
      pixels.data[i + 3] = 168 * Math.abs(v);
    }
  c.putImageData(pixels, 0, 0);
  const pattern = c.createPattern(tile, "repeat")!;
  pattern.setTransform(new DOMMatrix().scale(0.56));
  return pattern;
}

let texture: CanvasPattern;
/** Deposit grain only inside a painted silhouette. Use on a cached layer. */
export function grain(c: Pen, path: Path2D, strength = 1) {
  c.save();
  c.globalAlpha *= strength;
  texture ??= granulation();
  c.fillStyle = texture;
  c.fill(path);
  c.restore();
}

/** One pass of a loaded brush. The contour varies smoothly between bristle tips. */
export function bloom(c: Pen, x: number, y: number, rx: number, ry: number, ink: string, alpha: number, seed: number) {
  const rng = brushRandom(seed);
  c.save();
  c.translate(x, y);
  c.scale(rx, ry);
  c.fillStyle = ink;
  c.globalAlpha *= alpha / 4;
  for (let pass = 0; pass < 5; pass++) {
    const patch = new Path2D();
    for (let i = 0; i < 80; i++) {
      const a = (i * Math.PI) / 40;
      const r = 0.83 + 0.09 * Math.sin(5 * a + seed) + 0.12 * Math.cos(3 * a - seed) + 0.13 * rng() + pass * 0.055;
      patch.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    c.fill(patch);
  }
  c.restore();
}

/** Clip detail to a contour. Pass one path of strokes that follow the form. */
export function hatch(c: Pen, shape: Path2D, strokes: Path2D, ink: string = C.inkSoft) {
  c.save();
  c.clip(shape);
  line(c, strokes, ink, PEN.hairline);
  c.restore();
}

/** Matte particle, prepared once per colour and face. Leave plain centres free for signs. */
export function disc(colour: string, face: "plain" | "open" | "hatched" = "plain") {
  return plate(32, 32, (c) => {
    const rim = mix(colour, C.ink, 0.55);
    const body = new Path2D("M16 1C24 1 31 7 31 16Q31 22 27 26.6Q22.5 31 16 31C7.7 31 1 24.5 1 16Q1 9.7 5.3 5.4Q9.7 1 16 1Z");
    fill(c, body, colour);
    line(c, body, rim, PEN.contour);
    if (face === "plain") return;

    const inner = new Path2D();
    inner.arc(16, 16, 12, 0, 2 * Math.PI);
    fill(c, inner, mix(colour, C.paper, 0.23));
    const cuts = new Path2D();
    for (let y = -6; y <= 40; y += PEN.hatchGap) {
      cuts.moveTo(0, y + 11);
      cuts.lineTo(32, y - 11);
    }
    hatch(c, inner, cuts, rim);
    line(c, inner, rim, 1.15);
    if (face === "open") {
      dot(c, 16, 16, 7, C.paper);
      c.lineWidth = 1;
      c.strokeStyle = rim;
      c.stroke();
    }
  });
}
