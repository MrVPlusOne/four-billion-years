// Tiny cells are repeated across tissues. A single ink rim separates neighbours,
// and the off-centre nucleus stays legible when only a few pixels are left.
import { C, PEN, mix } from "./lib";
import { dot, fill, hatch, line, plate } from "./illustration";

const contour = new Path2D("M12 .8C18 .5 23.2 5 23.2 12C23.2 18.3 18.8 23.2 12 23.2Q5 23 2.4 17.9C-2 9.5 3.4 1.1 12 .8Z");
const cuts = new Path2D("M2 13Q4 21 14 22M1 15Q7 26 16 23M17 2Q22 5 23 12");

/** Bake one stamp per tissue colour, then reuse it for every cell. */
export function cellStamp(colour: string): HTMLCanvasElement {
  return plate(24, 24, c => {
    const ink = mix(colour, C.ink, 0.59);
    fill(c, contour, mix(colour, C.paper, 0.11));
    hatch(c, contour, cuts, ink);
    line(c, contour, ink, 1.1);
    dot(c, 13, 13, 4.4, mix(colour, C.ink, 0.39));
    line(c, "M9 15Q12 20 17 15", ink, PEN.hairline);
    dot(c, 14.6, 12, 1.4, ink);
    for (const [x, y] of [[6, 10], [9, 18], [16, 6], [19, 14]]) dot(c, x, y, 0.68, ink);
  });
}
