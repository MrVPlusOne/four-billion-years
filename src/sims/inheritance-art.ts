// A single light wash behind the chromosome exchange and the two pond
// experiments. Keep the centre quiet for the moving copies and small counts.
import { C, PEN } from "./lib";
import { bloom, fill, grain, plate } from "./illustration";

let field: HTMLCanvasElement;
export function pond() {
  return field ??= plate(320, 200, c => {
    const edge = new Path2D("M4 24Q5 5 31 4C116 1 195 6 292 3Q314 2 317 21C314 75 320 119 316 176Q316 197 292 196C201 199 89 194 27 197Q2 198 4 176C1 130 5 83 4 24Z");
    fill(c, edge, C.water);
    c.clip(edge);
    bloom(c, 57, 171, 121, 68, C.membrane, PEN.ground, 43);
    bloom(c, 295, 88, 73, 128, C.membrane, 0.08, 15);
    bloom(c, 154, 35, 137, 63, C.paper, 0.55, 62);
    grain(c, edge, 0.16);
  });
}
