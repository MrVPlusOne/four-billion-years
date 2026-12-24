// The model numbers the red slots first. Lay them clockwise from the top,
// so one red loop stays in the same place at every magnification.
import { dot, line, plate, type Pen } from "../../sims/illustration";
import { PER_CELL } from "../../sims/mitoline-model";
import { hostSurface } from "../../sims/symbiosis-art";
import { C, cached, clamp, drawn, ease, faded, lerp, mix, wash } from "../kit";
import { dnaThread } from "../molecules";

const turn = 2 * Math.PI;
const ochre = mix(C.energy, C.ink, .23);

export function copy(c: Pen, t: number, x: number, y: number, r: number, red: boolean) {
  if (r < .1) return;
  const ink = red ? C.selfish : C.energy;
  if (r < 10) {
    dot(c, x, y, r, red ? ink : ochre);
    dot(c, x, y, r * (red ? .29 : .62), C.paper);
    return;
  }
  const d = new Path2D();
  for (let i = 0; i < 76; i++) {
    const a = turn * i / 76, w = .052 * Math.sin(a * 3 + t) + .032 * Math.sin(a * 6 - t * .87);
    const rad = r * (1 + w) * (red ? .7 : .82);
    d.lineTo(x + rad * Math.cos(a), y + rad * Math.sin(a));
  }
  d.closePath();
  dnaThread(c, d, r * (red ? .58 : .31), { ink, t });
  line(c, d, wash(ink, .68), r * (red ? .41 : .14));
}

function membrane(c: Pen, x: number, y: number, r: number) {
  const art = cached("household", () => plate(374, 374, p => {
    p.beginPath();
    p.arc(187, 187, 183, 0, turn);
    hostSurface(p, 187, 187, 183);
  }));
  const d = r * 187 / 183;
  c.drawImage(art, x - d, y - d, d * 2, d * 2);
}

function seat(i: number, r: number, t = 0) {
  const a = i * turn / PER_CELL, span = r * (.685 + .016 * Math.sin(i * 5.3 + t));
  return [span * Math.sin(a), -span * Math.cos(a)] as const;
}

export function tiny(c: Pen, x: number, y: number, r: number, red: number, full = 1) {
  const art = cached("family-" + red, () => plate(68, 68, p => {
    membrane(p, 34, 34, 32);
    p.beginPath();
    p.arc(34, 34, 32, 0, turn);
    p.strokeStyle = wash(C.membrane, .73); p.lineWidth = 1.6; p.stroke();
    if (red < 0) return;
    dot(p, 34, 34, 31, wash(C.selfish, .27 * red / PER_CELL));
    for (let i = 0; i < PER_CELL; i++) {
      const [dx, dy] = seat(i, 32);
      copy(p, 0, 34 + dx, 34 + dy, i < red ? 6.1 : 5.25, i < red);
    }
  }));
  const d = r * 34 / 32;
  faded(c, full, () => c.drawImage(art, x - d, y - d, d * 2, d * 2));
}

// The copy moves from the previous red loop to a vacated place.
// In the close-up, keep the coloured arrow inside the ring of ten.
export function family(c: Pen, t: number, x: number, y: number, r: number, red: number,
                       fill = 1, arrow = 0, enter = 1) {
  c.save();
  c.translate(x, y);
  membrane(c, 0, 0, r);
  for (let i = 0; i < PER_CELL; i++) {
    const [u, v] = seat(i, r, t), k = clamp(red - i);
    const size = i ? ease(fill, (i - 1) * .065, .48) : 1;
    if (k < 1) copy(c, t + i, u, v * enter, lerp(118, r * .167, enter) * size * (1 - k), false);
    if (k === 0) continue;
    const [a, b] = seat(Math.max(0, i - 1), r, t);
    const step = .47 + .53 * k;
    copy(c, t + i, lerp(a, u, step), lerp(b, v, step), r * .178 * k, true);
  }
  if (arrow > 0) {
    const arc = new Path2D(), end = 2.28, rad = r * .36;
    arc.arc(0, 0, rad, -1.57, end);
    drawn(c, arc, rad * 3.9, arrow, C.selfish, .038 * r);
    faded(c, ease(arrow, .7, .3), () => {
      c.rotate(end); c.translate(rad, 0); c.scale(r, r);
      line(c, "M-.067-.105L0 0L.067-.105", C.selfish, .038);
    });
  }
  c.restore();
}
