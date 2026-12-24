// The same outline bounds the bump and the hollow, in the arm's frame.
// Keep the hinge, stem, membrane and nucleus from the course paintings.
import { bloom, fill, line, type Pen } from "../../sims/illustration";
import { antibody as yShape, bCell as lymphocyte } from "../cells";
import { edge, oval, pale, specimen, surface, type Pose } from "../cells-art";
import { C, mix, wash } from "../kit";
import { keyline, sheet, tooth } from "../membrane-art";

export type Tip = "round" | "step" | "point";
interface Key extends Pose { tip?: Tip }
const { sin, cos, PI } = Math;
export const profile = {
  round: "M-14-3H-10C-10 14 10 14 10-3H14",
  step: "M-14-3H-9V9H1V3H9V-3H14",
  point: "M-14-3H-11L0 11L11-3H14",
};

export function antibody(c: Pen, x: number, y: number, size: number, o: Key = {}) {
  specimen(c, x, y, size, o, (t, seen) => {
    if (seen < 15) return yShape(c, 0, 0, 100, { t });
    const tip = o.tip ?? "round";
    const arms = [-1, 1].map(s => new DOMMatrix().translate(7 * s, -3)
      .rotate(s * (.73 + .052 * sin(t * 1.4 + s)) * 180 / PI).translate(0, -51));
    const keep = new Path2D();
    keep.rect(-80, -80, 160, 160);
    for (const a of arms) keep.addPath(new Path2D("M-17-15H17V13H-17Z"), a);
    c.save();
    c.clip(keep, "evenodd");
    yShape(c, 0, 0, 100, { t });
    c.restore();
    for (const a of arms) {
      c.save();
      c.transform(a.a, a.b, a.c, a.d, a.e, a.f);
      sheet(c, "pocket-" + tip, [-18, -6, 18, 24], (q, pen) => {
        const face = new Path2D(profile[tip] + "Q17 9 12 20Q5 23 0 19Q-5 23-12 20Q-17 9-14-3Z");
        const dye = tip === "round" ? C.membrane : tip === "step" ? C.ok : C.machine;
        fill(q, face, pale(dye, .29));
        q.save();
        q.clip(face);
        bloom(q, 9, 13, 13, 14, edge(dye), .62, 67);
        bloom(q, -8, 2, 9, 9, C.paper, .42, 5);
        tooth(q, face, .52, .2);
        q.restore();
        line(q, face, keyline, Math.min(1.9, pen(1.8)));
        line(q, "M0 13V19M4 17L12 13M6 13L12 10", edge(dye), Math.min(1, pen(.8)));
      });
      c.restore();
    }
  });
}

export function antigen(c: Pen, x: number, y: number, size: number, o: Key = {}) {
  specimen(c, x, y, size, o, () => {
    c.scale(100 / 24, 100 / 24);
    const tip = o.tip ?? "round";
    sheet(c, "bump-" + tip, [-21, -33, 21, 14], (q, pen) => {
      const d = new Path2D(profile[tip] + "Q18-8 16-13C21-24 7-32-2-28C-14-32-22-19-17-12Q-18-7-14-3Z");
      surface(q, d, 20, 31, pale(C.energy, .2), false);
      line(q, d, edge(C.energy), Math.min(1.44, pen(1.7)));
      line(q, "M-14-17Q-12-24-6-24M8-22Q16-18 13-12M9-19Q13-17 11-14", wash(C.ink, .48), Math.min(.9, pen(.92)));
    });
  });
}

// Radius and tilt of each receptor, including the ripples in the membrane.
export function receptor(t: number, i: number) {
  const a = i * PI / 6;
  const r = 48 + 1.6 * sin(5 * a - t * .56) + 1.47 * cos(11 * a + t * .73) + 1.2 * sin(27 * a + t * .45);
  const tilt = .092 * sin(t * 1.7 + i * 8);
  return { a, r, tilt };
}

export function bCell(c: Pen, x: number, y: number, size: number, o: Key & { grow?: (angle: number) => number } = {}) {
  specimen(c, x, y, size, o, (t, seen) => {
    if (seen < 90) return lymphocyte(c, 0, 0, 100, { t });
    c.save();
    c.clip(oval(0, 0, 53));
    lymphocyte(c, 0, 0, 100, { t });
    c.restore();
    for (let i = 0; i < 12; i++) {
      const { a, r, tilt } = receptor(t, i);
      const growth = o.grow?.(a) ?? 1;
      c.save();
      c.rotate(a);
      c.translate(0, -r);
      c.rotate(tilt);
      antibody(c, 0, -9 * growth, 22 * growth, { t: t + i, tip: o.tip });
      c.restore();
    }
  });
}

// Centre and axis of one binding pocket, on a cell centred at (0,0).
export function contact(size: number, t: number, i: number, side: number, angle = 0) {
  const { a, r, tilt } = receptor(t, i);
  const axis = angle + a, stem = axis + tilt;
  const arm = stem + side * (.73 + .052 * sin((t + i) * 1.4 + side));
  // Each Y is 22 hundredths of the cell diameter, with its hinge
  // 9 units above the rim and the arm pivot another 3% of a Y up.
  const pivot = 9 + .22 * 3, offset = side * .22 * 7, reach = .22 * 51;
  const x = r * sin(axis) + pivot * sin(stem) + offset * cos(stem) + reach * sin(arm);
  const y = -r * cos(axis) - pivot * cos(stem) + offset * sin(stem) - reach * cos(arm);
  return { x: x * size / 100, y: y * size / 100, arm };
}

// Small, warm, faceted envelope. The lowest cap is centred on the
// binding axis, so it can meet a receptor without crossing its neighbours.
export function virus(c: Pen, x: number, y: number, size: number, o: Key = {}) {
  specimen(c, x, y, size, o, t => {
    const tip = o.tip ?? "round";
    sheet(c, "virion-" + tip, [-75, -75, 75, 75], (q, pen) => {
      for (let i = 0; i < 8; i++) {
        q.save();
        q.rotate(i * PI / 4);
        line(q, "M0 35V55", edge(C.selfish), 6);
        antigen(q, 0, 59, 24, { tip });
        q.restore();
      }
      const coat = new Path2D("M-18-43H18L43-18V18L18 43H-18L-43 18V-18Z");
      surface(q, coat, 45, 45, mix(C.proton, C.selfish, .48));
      line(q, coat, edge(C.selfish), Math.min(2.4, pen(2)));
      line(q, "M-29-17L-9-31H11L29-14M-27-9L-8-22", wash(C.paper, .64), 2);
      // Its coiled letters; loose dots over a lower arc read as a smiling face.
      line(q, "M-25 2C-20-9-13-9-9 1S1 12 5 2 15-8 19 2 25 10 28 4M-17 17C-12 9-6 10-2 17S9 25 14 16", edge(C.selfish), 3);
    });
    line(c, oval(0, 0, 34 + sin(t)), wash(C.energy, .42), 1.3);
  });
}
