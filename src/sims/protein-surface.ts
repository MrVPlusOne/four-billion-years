// Cutaway illustrations in the respiration, translation and protein figures.
// The lobes describe a schematic silhouette, never an atomic structure.
import { C, mix } from "./lib";

type Lobe = [x: number, y: number, rx: number, ry: number, height?: number];

/** Bake a softly joined molecular surface once. The moving parts only blit it. */
export function proteinSurface(w: number, h: number, lobes: Lobe[], colour: string = C.machine) {
  const canvas = document.createElement("canvas");
  const width = canvas.width = w * 2, height = canvas.height = h * 2;
  const ctx = canvas.getContext("2d")!;
  const image = ctx.createImageData(width, height);
  const z = new Float32Array(width * height);
  const rgb = [1, 3, 5].map(i => parseInt(colour.slice(i, i + 2), 16));
  // A smooth maximum blends neighbouring lobes, retaining a crease at the join.
  for (const [cx, cy, rx, ry, depth = Math.min(rx, ry)] of lobes) {
    const k = depth * 0.33;
    for (let y = Math.max(0, Math.floor(2 * (cy - ry))); y < Math.min(height, 2 * (cy + ry)); y++) {
      const dy = ((y / 2 - cy) / ry) ** 2;
      for (let x = Math.max(0, Math.floor(2 * (cx - rx))); x < Math.min(width, 2 * (cx + rx)); x++) {
        const r = 1 - dy - ((x / 2 - cx) / rx) ** 2;
        if (r <= 0) continue;
        const i = y * width + x, a = z[i], b = depth * Math.sqrt(r);
        z[i] = Math.max(a, b) + (a ? Math.max(0, k - Math.abs(a - b)) ** 2 / (4 * k) : 0);
      }
    }
  }
  // Shallow secondary bumps follow the larger masses. Vary their spacing to
  // avoid a repeated texture on the cut surface.
  let seed = 1;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let n = 0; n < w * h / 45; n++) {
    const cx = Math.floor(random() * width), cy = Math.floor(random() * height);
    if (!z[cy * width + cx]) continue;
    const r = 4 + 16 * random();
    for (let y = Math.max(0, Math.floor(cy - r)); y < Math.min(height, cy + r); y++) {
      for (let x = Math.max(0, Math.floor(cx - r)); x < Math.min(width, cx + r); x++) {
        const i = y * width + x;
        if (!z[i]) continue;
        const falloff = Math.max(0, 1 - ((x - cx) ** 2 + (y - cy) ** 2) / (r * r));
        z[i] += 0.12 * r * falloff * falloff;
      }
    }
  }
  // The light comes from upper left. Slight ridges break up the broad planes.
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      if (!z[i]) continue;
      const dx = z[i - 1] - z[i + 1];
      const dy = z[i - width] - z[i + width];
      const light = (0.63 - 0.48 * dx - 0.61 * dy) / Math.sqrt(1 + dx * dx + dy * dy);
      // Bend the fine engraved lines with the relief. In full light the
      // paper shows through, in the hollows the strokes meet.
      const line = (x + 1.4 * y + z[i] * 1.8) % 6;
      const ink = (line < 1.55 - light ? 0.22 : 0) + random() * 0.065;
      const tone = 0.81 + 0.32 * light - ink;
      const shine = 0.29 * Math.max(0, light) ** 2;
      for (let c = 0; c < 3; c++) image.data[4 * i + c] = rgb[c] * tone + (251 - rgb[c]) * shine;
      image.data[4 * i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

/** Small sphere with the same light direction as the proteins. */
export function sphere(colour: string) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  const light = ctx.createRadialGradient(21, 16, 1, 31, 31, 33);
  light.addColorStop(0, mix(colour, C.paper, 0.66));
  light.addColorStop(0.32, mix(colour, C.paper, 0.25));
  light.addColorStop(0.67, colour);
  light.addColorStop(0.94, mix(colour, C.ink, 0.36));
  light.addColorStop(1, mix(colour, C.paper, 0.25));
  ctx.fillStyle = light;
  ctx.beginPath(); ctx.arc(32, 32, 31.5, 0, 2 * Math.PI); ctx.fill();
  return canvas;
}
