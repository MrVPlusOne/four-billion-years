// A daughter enters along the edge it shares with its parent. Move the two
// ends of the dividing wall along the sides of the site, so the surrounding
// cells never have to be painted over. Coordinates are local to the site.
import { line, type Pen } from "../../sims/illustration";
import { C, lerp, mix, wash } from "../kit";

export function divideSite(c: Pen, shape: Path2D, corners: number[][], edge: number, k: number,
  paint: (daughter: boolean, x: number, y: number, size: number) => void) {
  if (k <= 0 || k >= 1) return paint(k >= 1, 0, 0, 1);
  const corner = (i: number) => corners[(edge + i + 6) % 6];
  const end = (i: number, dir: number) => {
    const j = i + (k < .5 ? 0 : dir);
    return corner(j).map((v, axis) => lerp(v, corner(j + dir)[axis], (2 * k) % 1));
  };
  const [x, y] = end(0, -1), [u, v] = end(1, 1);
  const angle = Math.atan2(v - y, u - x);
  for (const daughter of [false, true]) {
    const d = daughter ? k : 1 - k;
    const side = daughter ? 0 : 3;
    const [a, b] = corner(side), [f, g] = corner(side + 1);
    c.save();
    c.beginPath();
    // The corners of the hexagon can project past either end of the
    // wall. Clip to the entire half-plane on this side of it.
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.rect(-200, daughter ? -200 : 0, 400, 200);
    c.restore();
    c.clip();
    paint(daughter, (a + f) * (1 - d) / 2, (b + g) * (1 - d) / 2, Math.min(1, 1.42 * d));
    c.restore();
  }
  c.save();
  c.clip(shape);
  const seam = `M${x} ${y}L${u} ${v}`;
  line(c, seam, mix(C.machine, C.ink, .52), 3.4);
  line(c, seam, wash(C.paper, .83), 1.2);
  c.restore();
}
