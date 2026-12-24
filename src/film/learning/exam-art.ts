// Keep the faces from sims/thymus at y = 0. We return to the same two
// teeth on a page, on a tray in the thymus and finally on an islet cell.
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { tCell } from "../cells";
import { edge, oval, pale, rim, surface } from "../cells-art";
import { C, cached, faded, mix, wash } from "../kit";

type Piece = "insulin" | "eye" | "enemy";
type Key = "insulin" | "light" | "miss" | "helper";

export const rust = mix(C.selfish, C.ink, .21);
export const blue = edge(C.membrane);
export const pieces = { insulin: C.selfish, eye: C.membrane, enemy: C.energy };
const step = "M-15 0H-11V6H-4V0H3V8H11V0H15";
const faces = {
  insulin: step,
  eye: "M-15 0H-9L0 8L9 0H15",
  enemy: "M-15 0H-6Q0 13 7 0H15",
};
const keys = {
  insulin: step,
  helper: faces.enemy,
  miss: "M-15 0H-7L0-7L7 0H15",
  light: "M-18 1Q-14 10-9 10Q0 13 9 10Q14 10 18 1",
};
const holder = new Path2D("M-4-29H4V-17Q25-19 18 1L14-8H-14L-18 1Q-25-19-4-17Z");

export function portion(c: Pen, kind: Piece, empty = false) {
  const sample = new Path2D(faces[kind] + "V-8H-15Z");
  if (empty) {
    c.save();
    c.setLineDash([1.6, 1.2]);
    line(c, sample, C.inkSoft, .72);
    c.restore();
    return;
  }
  surface(c, sample, 16, 10, pieces[kind], false);
  line(c, sample, edge(pieces[kind]), .92);
}

export function tray(c: Pen, x: number, y: number, scale: number, kind?: Piece, angle = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  surface(c, holder, 22, 31, pale(C.machine, .4), false);
  line(c, holder, edge(C.machine), .96);
  line(c, "M-17-11l4-4M-13-11l4-4M-9-11l4-4M7-11l4-4M11-11l4-4", C.inkSoft, .58);
  line(c, "M-1-18V-26M2-18V-26", wash(C.paper, .71), .58);
  if (kind) portion(c, kind);
  c.restore();
}

/** One receptor enlarged on the near edge. Its paired stalks continue
 * the short double strokes on the other sides of the same lymphocyte. */
export function candidate(c: Pen, t: number, x: number, y: number, scale: number, kind: Key, angle = 0, show = 1) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  tCell(c, 0, 49, 51, { t });
  faded(c, show, () => {
    const stalk = kind === "light"
      ? "Q19 14 5 18V28H-5V18Q-19 14-18 1Z"
      : "Q16 12 5 16V28H-5V16Q-16 12-15 0Z";
    const face = new Path2D(keys[kind] + stalk);
    const ink = { insulin: C.selfish, light: C.ok, miss: C.machine, helper: C.membrane }[kind];
    surface(c, face, 19, 28, pale(ink, .31), false);
    line(c, face, edge(ink), .95);
    const seams = kind === "light" ? "M0 12V28M-15 9Q-12 14-7 14M8 14Q13 12 14 9"
      : "M0 11V28M-13 6Q-11 11-6 12M8 13Q13 10 13 6";
    line(c, seams, edge(ink), .66);
  });
  c.restore();
}

/** Thymic epithelium. Enlarge the flat edge below the nucleus when
 * the voice singles out a tray. */
export function wall(c: Pen, t: number, x: number, y: number, span: number) {
  c.save();
  c.translate(x, y);
  c.scale(span / 460, span / 460);
  const body = new Path2D("M-234-280H234L230-63C222-12 129 10 0 0C-117 1-205-4-230-61Z");
  surface(c, body, 240, 250, pale(C.membrane, .77));
  rim(c, body, C.membrane, 3);
  for (let i = 0; i < 8; i++) {
    const u = 155 * Math.sin(13 * i + .04 * t);
    const v = -25 - 29 * Math.cos(i * 5.7) ** 2 + 3 * Math.cos(t + i);
    const d = oval(u, v, 5 + i % 3, 4, i);
    fill(c, d, wash(C.card, .62));
    line(c, d, wash(blue, .4), 1.1);
  }
  c.restore();
}

/** The same blue water at all three magnifications. */
export function water(c: Pen, t: number) {
  c.drawImage(cached("lymph", () => plate(960, 540, p => {
    p.fillStyle = C.water;
    p.fillRect(0, 0, 960, 540);
    bloom(p, 30, 379, 251, 315, C.membrane, .16, 21);
    bloom(p, 822, 55, 440, 159, C.machine, .14, 17);
    bloom(p, 494, 228, 372, 264, C.paper, .69, 13);
    grain(p, new Path2D("M0 0H960V540H0Z"), .24);
  })), 0, 0, 960, 540);
  for (let i = 0; i < 76; i++) {
    const x = (i * 347) % 973 + 11 * Math.cos(t * .42 + i * 7);
    const y = (i * 431) % 541 + 8 * Math.sin(t * .7 - i);
    dot(c, x, y, 1.1 + (i % 7) / 2, wash(i % 4 ? C.membrane : C.card, i % 4 ? .11 : .72));
  }
}
