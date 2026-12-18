// Printed backgrounds and calibrated bars shared by the energy figures.
// Keep the far edge at the measured position, including values near zero.
import { C, PEN, mix, wash } from "./lib";
import { bloom, grain, line, plate, type Pen } from "./illustration";

/** A still water layer for machinery. Keep the pigment away from the labels. */
export function waterField(w: number, h: number) {
  return plate(w, h, c => {
    const area = new Path2D();
    area.roundRect(0, 0, w, h, 12);
    c.clip(area);
    c.fillStyle = C.water;
    c.fillRect(0, 0, w, h);
    bloom(c, w * 0.24, h * 0.49, w * 0.51, h * 0.32, C.membrane, PEN.ground, 27);
    bloom(c, w * 0.73, h * 0.53, w * 0.39, h * 0.34, C.membrane, PEN.ground, 48);
    grain(c, area, 0.16);
  });
}

/** Print a hatched strip once. Reveal only the measured length on a live frame. */
export function barInk(colour: string) {
  const width = 224;
  const tile = plate(width, 10, c => {
    c.fillStyle = mix(colour, C.paper, 0.14);
    c.fillRect(0, 0, width, 10);
    const cuts = new Path2D();
    for (let x = -8; x < width; x += 4) {
      cuts.moveTo(x, 10);
      cuts.lineTo(x + 7, 0);
    }
    line(c, cuts, wash(C.ink, 0.4), PEN.hairline);
    line(c, `M0 0.5H${width}M0 9.5H${width}`, mix(colour, C.ink, 0.27), 1);
  });
  return (c: Pen, x: number, y: number, length: number) => {
    if (length > 0) c.drawImage(tile, 0, 0, length * 2, 20, x, y, length, 10);
  };
}
