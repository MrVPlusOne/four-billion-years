import type { Pen } from "../../../../sims/illustration";
import { brushRandom } from "../../../../sims/illustration";
import { clamp } from "../../../kit";
import { wet } from "../../art/light";
import { lamp } from "../../lights/father";

/**
 * Mitochondria that shine out from inside a body: large and small, near and deep, lying along `flow`,
 * which gives their direction at a place. `room` says how much of one may be there, from 0 to 1.
 * `near` are the ones that have to be recognised at a glance: x, y and width.
 */
export function inside(c: Pen, body: Path2D, box: [number, number, number, number], unit: number, his: boolean, seed: number, flow: (x: number, y: number) => number, room: (x: number, y: number) => number, near: readonly (readonly [number, number, number])[]) {
  const rand = brushRandom(seed), [x0, y0, x1, y1] = box, seats: [number, number, number, number][] = near.map(([x, y, s]) => [x, y, s, 0]);
  const within = (x: number, y: number) => c.isPointInPath(body, ...at(c, x, y));
  for (let i = 0; i < 9000 && seats.length < 90; i++) {
    const x = x0 + rand() * (x1 - x0), y = y0 + rand() * (y1 - y0), depth = rand(), space = room(x, y);
    const s = unit * (.3 + .85 * rand() ** 1.7) * (1 - .35 * depth);
    if (space < rand() || !within(x, y) || !within(x - s * .4, y) || !within(x + s * .4, y) || !within(x, y - s * .3)) continue;
    if (seats.some(([u, v, k]) => Math.hypot(u - x, v - y) < (k + s) * .56)) continue;
    seats.push([x, y, s, depth]);
  }
  c.save();
  c.clip(body);
  c.save();
  c.globalCompositeOperation = "screen";
  for (const [x, y, s] of seats) wet(c, x, y, s * (his ? 1.5 : .95), s * (his ? 1.3 : .8), his ? "#1d7fc0" : "#ff5a08", his ? .5 : .62);
  c.restore();
  const density = c.getTransform().a;
  // The ones deep inside first.
  for (const [x, y, s, depth] of seats.sort((a, b) => b[3] - a[3])) {
    c.save();
    c.globalAlpha *= clamp(1.1 - .45 * depth) * (.6 + .4 * room(x, y));
    c.filter = `blur(${(.004 + .03 * depth ** 3) * s * density}px)`;
    c.translate(x, y);
    c.rotate(flow(x, y) + (rand() - .5) * .7);
    lamp(c, 0, 0, s, 0, his ? "cold" : "gold", his ? .5 : .8);
    c.filter = "none";
    c.globalCompositeOperation = "overlay";
    wet(c, 0, 0, s * .62, s * .4, his ? "#39b7ff" : "#ff8a14", 1);
    c.restore();
  }
  c.restore();
}

/** Where a place of the drawing is on the sheet, which is what `isPointInPath` asks for. */
function at(c: Pen, x: number, y: number): [number, number] {
  const { a, b, c: k, d, e, f } = c.getTransform();
  return [a * x + k * y + e, b * x + d * y + f];
}
