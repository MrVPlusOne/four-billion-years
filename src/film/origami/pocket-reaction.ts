// The cutaway from enzyme-pass, with the same gold ring in the tube and on the pass.
import { tr } from "../../i18n";
import { fill, line, plate, type Pen } from "../../sims/illustration";
import { proteinSurface } from "../../sims/protein-surface";
import type { Moments } from "../film";
import { C, cached, clamp, during, ease, faded, lerp, mix, say } from "../kit";
import { carbonDioxide } from "../membrane";
import { bead } from "../membrane-art";
import { chance } from "../replicators/spiegelman-art";

const carbon = mix(C.ink, C.dead, .35);
const hex = "M28 0L14 24H-14L-28 0L-14 -24H14Z";
const ring = () => cached("substrate", () => plate(80, 80, p => {
  p.translate(40, 40);
  fill(p, hex, mix(C.energy, C.paper, .81));
  line(p, hex, mix(C.energy, C.ink, .63), 8);
  line(p, hex, C.energy, 5);
  for (let i = 0; i < 6; i++) {
    bead(p, 28, 0, 8.7, C.energy);
    p.rotate(Math.PI / 3);
  }
}));

/** The ring, the bond as it stretches and the bent group about to come off.
 * At separation the two oxygens straighten on either side of the carbon. */
export function molecule(c: Pen, x: number, y: number, scale: number, angle: number, strain = 0, split = 0) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.rotate(angle);
  const dx = 26 + 19 * strain, dy = -8 * strain;
  if (!split) {
    c.save();
    if (strain > .65) c.setLineDash([5, 5]);
    line(c, `M-7 0L${dx} ${dy}`, C.inkSoft, 6 - 3 * strain);
    c.restore();
  }
  c.drawImage(ring(), -75 - 4 * split, -40 - 14 * split, 80, 80);
  if (split) carbonDioxide(c, dx + 26 * split, dy - 29 * split, 11, { angle: Math.PI / 2 - 1.44 * split });
  else {
    const bend = 9 * (1 - strain);
    for (const side of [-1, 1]) bead(c, dx + bend, dy + side * 16, 11, C.selfish);
    bead(c, dx, dy, 10.5, carbon);
  }
  c.restore();
}

/** Origin at the stretched bond. The three arms are part of the protein. */
export function enzyme(c: Pen, x: number, y: number, scale: number, grip: number) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  const body = cached("enzyme", () => proteinSurface(286, 145, [
    [45, 62, 42, 41], [42, 93, 33, 27], [36, 39, 22, 28], [60, 34, 19, 29],
    [83, 103, 46, 35], [59, 86, 29, 37], [100, 85, 29, 17], [124, 106, 47, 36],
    [172, 108, 44, 29], [210, 92, 53, 36], [232, 101, 30, 27], [248, 69, 35, 36],
    [239, 38, 27, 34], [213, 63, 29, 20], [47, 114, 17, 10], [85, 119, 19, 15, 35],
    [142, 107, 28, 17, 41], [203, 102, 35, 18, 42], [257, 47, 22, 25, 31],
  ]));
  c.drawImage(body, -148, -28, 286, 145);
  const arm = (x: number, y: number, u: number, v: number, tx: number, ty: number) => {
    const d = `M${x} ${y}L${u} ${v}L${tx} ${ty}`;
    line(c, d, C.water, 11);
    line(c, d, mix(C.membrane, C.ink, .33), 8);
    line(c, d, mix(C.membrane, C.water, .49), 4.5);
    bead(c, x, y, 8, C.membrane);
    bead(c, tx, ty, 10, C.membrane);
  };
  arm(-116, 14, -96, -5, -83 + 7 * grip, -14 + 8 * grip);
  arm(-90, 69, -86, 49, -63 + 7 * grip, 49 - 10 * grip);
  arm(47, 70, 20, 62, -2, 45 - 14 * grip);
  c.restore();
}

const rate = () => tr("每秒几十次", "Dozens per second");

// Give the first turnover the whole screen. Let the viewer see the two pieces
// leaving in different directions before pulling back to the full rate.
export function reaction(c: Pen, t: number, m: Moments) {
  const incoming = m("teatime", "细胞要造", "To make an ingredient");
  const breakOff = m("teatime", "掰掉", "snap a carbon dioxide");
  const fast = m("teatime", "有酶帮忙", "The enzyme for that");
  const dozens = m("teatime", "一秒钟", "dozens of times");
  const out = m("teatime", "要是没有酶呢", "And without the enzyme");
  const away = ease(t, out, 1.35), zoom = ease(t, fast - .2, 1.62);
  const size = lerp(2.43, 1.42, zoom), y = lerp(188, 296, zoom) + 2.6 * Math.sin(t * 2);
  const fit = ease(t, incoming, Math.min(2, breakOff - incoming - .5));
  const stretch = ease(t, breakOff - .52, .6);
  const split = ease(t, breakOff, .74);
  const grip = fit * (1 - split) + zoom * .84;
  faded(c, 1 - away, () => enzyme(c, 480, y - 422 * away, size, grip));
  faded(c, ease(t, incoming, .5) * (1 - zoom), () => {
    molecule(c, 480 - 62 * (1 - fit), y - 128 * (1 - fit) - 21 * split, size, .19 * (1 - fit), stretch, split);
    faded(c, ease(t, breakOff + .22, .55), () => {
      say(c, "CO₂", 760, 78, { size: 42, weight: 650 });
    });
  });
  faded(c, zoom, () => flow(c, t, fast + 1, out, y));
  say(c, rate(), 480, 62, { size: 39, weight: 700, alpha: during(t, dozens, out + .3, .5) });
  // One more molecule comes in. With the pocket gone it simply drifts.
  faded(c, ease(t, out + .4, .6), () => {
    const arrive = ease(t, out + .33, 1.1);
    molecule(c, 150 + 330 * arrive, 148 + 98 * arrive + 6 * Math.sin(3 * t), 1.85, .11 * Math.sin(2 * t));
  });
}

export function stream(c: Pen, t: number, back: number, end: number) {
  const y = 296 + 2.6 * Math.sin(t * 2);
  enzyme(c, 480, y, 1.42, .84);
  flow(c, t, back - 1, end + 1, y);
  say(c, rate(), 480, 62, { size: 39, weight: 700, alpha: ease(t, back + .86, .55) });
}

// At 24 turnovers a second the individual reactions merge at the pocket. Spread
// out their approaches and departures so the two outgoing streams stay legible.
function flow(c: Pen, t: number, start: number, end: number, y: number) {
  const now = (t - start) * 24;
  for (let i = Math.max(0, Math.floor(now - 32)); i < Math.min(now + 32, (end - start) * 24); i++) {
    const age = (now - i) / 24, u = Math.abs(age);
    const dx = (342 + 81 * chance(i, 1)) * u;
    const h = Math.sin(u * 1.86);
    const scale = .19 + .22 * chance(i, 2);
    const angle = 1.5 * Math.sin(i + 2 * t) * clamp(3 * u);
    if (age < 0) {
      molecule(c, 465 - dx, y + 22 - h * (158 + 135 * chance(i, 3)), scale, angle, clamp(1 - 9 * u));
    } else {
      const ringY = y + 22 - h * (130 + 98 * chance(i, 5));
      const gasY = y + 22 - h * (243 + 89 * chance(i, 6));
      products(c, 454 + dx, ringY, 488 + dx, gasY, scale, angle);
    }
  }
}

/** Across a stream the two products spread apart at different rates. */
export function products(c: Pen, x: number, y: number, gasX: number, gasY: number, scale: number, angle: number) {
  const r = 40 * scale;
  c.drawImage(ring(), x - r, y - r, 2 * r, 2 * r);
  carbonDioxide(c, gasX, gasY, 13 * scale, { angle });
}
