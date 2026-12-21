import { C, mix } from "./lib";
import { bloom, dot, fill, grain, hatch, line, plate } from "./illustration";

/** The same little mechanical singer on the desk and in the breeding pool. */
export function songbird(): HTMLCanvasElement {
  return plate(120, 100, c => {
    const brass = mix(C.energy, C.ink, 0.4);
    const teal = mix(C.membrane, C.ok, 0.56);
    const edge = mix(teal, C.ink, 0.7);
    const gold = mix(C.energy, C.paper, 0.42);
    const pin = (x: number, y: number) => {
      dot(c, x, y, 2.5, edge);
      dot(c, x, y, 1.5, gold);
    };
    // A little clockwork bird, mounted on two brass feet.
    for (const x of [57, 74]) {
      line(c, `M${x} 70l-4 14 7 5m-7-5-3 5`, brass, 2.2);
      pin(x - 4, 84);
    }
    fill(c, "M37 89H92L98 94H31Z", gold);
    line(c, "M37 89H92L98 94H31Z", brass, 1.4);
    line(c, "M39 91H92", brass, 0.7);
    for (const d of ["M47 67L5 68L35 55Z", "M43 61L3 52L34 49Z"]) {
      fill(c, d, mix(teal, C.paper, 0.5));
      line(c, d, edge);
    }
    line(c, "M12 66L40 58M10 53L35 55", teal, 0.8);
    fill(c, "M97 24L118 21L102 31Z", gold);
    line(c, "M97 24L118 21L102 31ZM99 27L115 22", brass, 1.15);
    const body = new Path2D("M25 59Q42 41 64 37C77 32 67 11 87 10Q101 10 104 26L99 37Q99 65 80 74Q55 85 25 59Z");
    fill(c, body, mix(C.card, C.energy, 0.16));
    c.save();
    c.clip(body);
    bloom(c, 58, 35, 50, 34, teal, 0.5, 10);
    bloom(c, 85, 12, 19, 14, C.membrane, 0.55, 14);
    bloom(c, 63, 83, 35, 16, brass, 0.46, 20);
    grain(c, body, 0.85);
    c.restore();
    line(c, body, edge, 1.65);
    line(c, "M74 27Q82 36 99 36M75 24Q84 33 100 33", edge, 0.8);
    dot(c, 92, 21, 5.4, gold);
    dot(c, 92, 21, 3.7, C.ink);
    dot(c, 93, 20, 1.2, C.card);
    const wing = new Path2D("M69 43Q48 36 17 58Q41 70 66 61Q76 57 69 43Z");
    fill(c, wing, mix(teal, C.paper, 0.72));
    const ribs = new Path2D();
    for (let y = 40; y < 62; y += 3) {
      ribs.moveTo(62, y);
      ribs.quadraticCurveTo(42, y + 6, 16, 58);
    }
    hatch(c, wing, ribs, teal);
    line(c, wing, edge, 1.35);
    dot(c, 71, 53, 15.5, edge);
    dot(c, 71, 53, 14, C.paper);
    for (let k = 0; k < 12; k++) {
      c.save();
      c.translate(71, 53);
      c.rotate(k * Math.PI / 6);
      line(c, "M0 -9V-13", brass, 3);
      if (k % 2 === 0) line(c, "M0 0V-9", brass, 1.5);
      c.restore();
    }
    c.beginPath();
    c.arc(71, 53, 9, 0, 2 * Math.PI);
    c.lineWidth = 3;
    c.strokeStyle = brass;
    c.stroke();
    pin(71, 53);
    pin(92, 41);
    pin(60, 70);
  });
}
