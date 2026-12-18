// A still water field for the early pond and transport models. Share one
// print across views. Leave the first strip clear for a legend or readout.
import { C } from "./lib";
import { bloom, grain, plate } from "./illustration";

let water: HTMLCanvasElement;

export function pondWater() {
  return water ??= plate(390, 300, c => {
    const field = new Path2D();
    field.rect(0, 0, 390, 300);
    c.fillStyle = C.water;
    c.fill(field);
    bloom(c, 124, 171, 175, 93, C.membrane, 0.058, 29);
    bloom(c, 282, 196, 164, 113, C.membrane, 0.06, 57);
    bloom(c, 245, 128, 98, 45, C.paper, 0.45, 12);
    grain(c, field, 0.15);
  });
}
