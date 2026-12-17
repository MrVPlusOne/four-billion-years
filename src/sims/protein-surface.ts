// A protein's projected lobes describe the same silhouette as the simulation.
// Ink joins them into one cut face. Only a few partial curves suggest folds.
import { C, PEN, mix, wash } from "./lib";
import { bloom, fill, grain, hatch, line, plate } from "./illustration";

type Lobe = [x: number, y: number, rx: number, ry: number, height?: number];

/** Prepare a slate section once. Keep the pocket, gate and contact edges exact. */
export function proteinSurface(w: number, h: number, lobes: Lobe[], colour: string = C.machine) {
  return plate(w, h, (c) => {
    const silhouette = new Path2D();
    for (const [x, y, rx, ry] of lobes) {
      silhouette.moveTo(x + rx, y);
      silhouette.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    }
    const edge = mix(colour, C.ink, 0.69);
    // Paint back over all internal ellipse edges, leaving a single keyline.
    line(c, silhouette, edge, PEN.contour * 2);
    fill(c, silhouette, mix(colour, C.paper, 0.49));
    c.clip(silhouette);
    const cuts = new Path2D();
    for (let y = -6; y < h + 6; y += PEN.hatchGap) {
      cuts.moveTo(0, y);
      for (let x = 0; x < w; x += 40) {
        const bend = Math.sin(x * 0.09 + y * 0.06) * 7;
        cuts.bezierCurveTo(x + 15, y + bend, x + 24, y - bend, x + 40, y);
      }
    }
    // Broad patches establish volume. On a small mechanism the reader must
    // still be able to distinguish a painted fold from an opening or a bond.
    bloom(c, w * 0.38, h * 0.5, w * 0.6, h * 0.32, colour, 0.75, 79);
    bloom(c, w * 0.72, h * 0.8, w * 0.55, h * 0.4, edge, 0.32, 53);
    grain(c, silhouette, 0.58);
    hatch(c, silhouette, cuts, wash(edge, 0.46));
    for (const [x, y, rx, ry, height] of lobes) {
      // The raised lobes carry a few tapered cuts on the inside bend.
      if (!height || Math.min(rx, ry) < 7) continue;
      c.save();
      c.translate(x, y);
      c.rotate(Math.atan2(y - h / 2, x - w / 2));
      const r = Math.min(rx, ry);
      c.scale(r, r);
      fill(c, "M-.4-.85C.48-.91.97-.12.49.7Q.85-.42-.4-.85", wash(edge, 0.75));
      fill(c, "M-.18-.95Q.87-.77.73.23Q.73-.6-.18-.95M.22-.97Q.98-.68.89-.03Q.85-.63.22-.97", wash(C.paper, 0.82));
      c.restore();
    }
  });
}
