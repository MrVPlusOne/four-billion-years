// Eyes cut open and standing upright: light falls in from above, the wiring leaves below.
// Ours is the eyeball of episode 1. The octopus's is drawn here, in the same units and the same hand.
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../../sims/illustration";
import { tr } from "../../../i18n";
import { C, cached, clamp, faded, mix, wash } from "../../kit";
import { DISC, drawEyeball, rain, rays, retina, sheets, traffic } from "../../replicators/retina-art";
import { tallWords } from "../tall";

export interface Stand { x: number; y: number; size: number }
/** Our eye alone in the frame. */
export const EYE: Stand = { x: 236, y: 446, size: 1.02 };

const rust = mix(C.selfish, C.energy, .26), umber = mix(rust, C.ink, .64), slate = mix(C.machine, C.membrane, .3);
const teal = mix(C.membrane, C.ok, .4), ink = mix(C.ink, teal, .15), signal = mix(C.energy, C.proton, .5);

/** Paint in an eyeball's own units, in which light comes from the left, turned so that it comes from above. */
export function upright(c: Pen, { x, y, size }: Stand, paint: () => void) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.rotate(Math.PI / 2);
  paint();
  c.restore();
}
/** Where a point of the eyeball comes to lie in the frame. */
export const place = ([u, v]: readonly [number, number], at: Stand): [number, number] => [at.x - v * at.size, at.y + u * at.size];

// ---------- the octopus's eye ----------

const OCT = { x: -240, y: -260, w: 760, h: 520 }, BACK = 1.9;
/** The bundles that leave its back, each straight through the wall and on to the lobe behind. */
const bundles = Array.from({ length: 17 }, (_, i) => {
  const a = (i - 8) * .158, [u, v] = [Math.cos(a), Math.sin(a)], land = [318 - 26 * Math.cos(a * 1.1), 112 * Math.sin(a * 1.02)];
  return `M${186 * u} ${186 * v}L${207 * u} ${207 * v}C${232 * u} ${232 * v} ${land[0] - 46} ${land[1]} ${land[0]} ${land[1]}`;
});
const octopusEyeball = () => cached("octopus-eyeball", () => plate(OCT.w * 1.5, OCT.h * 1.5, c => {
  c.scale(1.5, 1.5);
  c.translate(-OCT.x, -OCT.y);
  const arc = (r: number, a: number, b: number) => {
    const p = new Path2D();
    p.arc(0, 0, r, a, b);
    return p;
  };
  // The lobe of the brain that the wires run to.
  const lobe = new Path2D("M296-128C340-150 398-96 402-30C405 6 405 20 402 44C394 108 338 152 296 128C276 114 322 60 322 0S276-114 296-128Z");
  fill(c, lobe, mix(C.selfish, C.paper, .78));
  c.save();
  c.clip(lobe);
  bloom(c, 372, 60, 50, 90, rust, .22, 5);
  bloom(c, 350, -80, 40, 60, slate, .16, 9);
  for (let i = 0; i < 9; i++) line(c, `M${318 + i * 9} ${-128 + i * 7}Q${342 + i * 8} 0 ${318 + i * 9} ${128 - i * 7}`, wash(umber, .28), .8);
  grain(c, lobe, .6);
  c.restore();
  line(c, lobe, ink, 1.8);
  for (const [i, d] of bundles.entries()) {
    line(c, d, mix(C.membrane, C.ink, .42), 6.4);
    line(c, d, mix(C.membrane, C.paper, [.12, .34, .22][i % 3]), 4.4);
    line(c, d, mix(C.membrane, C.ink, .2), .8);
  }

  const wall = arc(203, 0, 7);
  fill(c, wall, mix(C.energy, C.paper, .84));
  c.save();
  c.clip(wall);
  bloom(c, 40, 190, 190, 34, rust, .2, 8);
  bloom(c, 150, -130, 70, 60, rust, .14, 12);
  grain(c, wall, .5);
  c.restore();
  const jelly = arc(170, 0, 7);
  fill(c, jelly, mix(teal, C.paper, .8));
  c.save();
  c.clip(jelly);
  bloom(c, 50, 100, 150, 84, teal, .24, 3);
  bloom(c, 80, -80, 100, 70, C.membrane, .12, 6);
  bloom(c, -50, -50, 100, 70, C.paper, .35, 9);
  grain(c, jelly, .35);
  c.restore();
  // Light-sensing cells come first here, and the wires begin behind them.
  c.lineCap = "butt";
  line(c, arc(188, -BACK, BACK), mix(C.membrane, C.paper, .5), 8);
  line(c, arc(183, -BACK, BACK), umber, 3);
  line(c, arc(176, -BACK, BACK), rust, 13);
  const ticks = new Path2D();
  for (let k = -BACK; k < BACK; k += .0135) {
    ticks.moveTo(169.5 * Math.cos(k), 169.5 * Math.sin(k));
    ticks.lineTo(182 * Math.cos(k), 182 * Math.sin(k));
  }
  line(c, ticks, wash(umber, .6), .6);
  c.lineCap = "round";
  // Every bundle goes out where it starts.
  for (const [i, d] of bundles.entries()) {
    c.save();
    c.clip(arc(210, 0, 7));
    line(c, d, mix(C.membrane, C.ink, .42), 6.4);
    line(c, d, mix(C.membrane, C.paper, [.12, .34, .22][i % 3]), 4.4);
    c.restore();
  }
  // In front: a skin, two flaps, and a round lens made of two halves.
  for (const s of [-1, 1]) {
    const flap = new Path2D(`M-172 ${s * 106}C-186 ${s * 78} -186 ${s * 50} -176 ${s * 28}Q-168 ${s * 22} -165 ${s * 32}C-168 ${s * 60} -160 ${s * 84} -150 ${s * 112}Z`);
    fill(c, flap, rust);
    c.save();
    c.clip(flap);
    bloom(c, -168, s * 92, 18, 30, umber, .5, 6);
    grain(c, flap, .8);
    c.restore();
    line(c, flap, ink, 1.6);
    const lash = new Path2D();
    for (let i = 0; i < 7; i++) {
      lash.moveTo(-122 + i * 1.4, s * 53);
      lash.lineTo(-146 + i * 7, s * (94 + i * 3));
    }
    line(c, lash, mix(ink, C.paper, .3), 1);
  }
  const lens = new Path2D();
  lens.arc(-122, 0, 54, 0, 7);
  fill(c, lens, mix(teal, C.paper, .62));
  c.save();
  c.clip(lens);
  bloom(c, -104, 22, 34, 40, teal, .5, 4);
  for (let i = 1; i < 6; i++) line(c, new Path2D(`M${-122 - 54 + i * 9} 0A${54 - i * 9} ${54 - i * 9} 0 1 1 ${-122 + 54 - i * 9} 0A${54 - i * 9} ${54 - i * 9} 0 1 1 ${-122 - 54 + i * 9} 0`), wash(ink, .4), .8);
  grain(c, lens, .5);
  c.restore();
  line(c, "M-138-51Q-131 0-138 51", ink, 1.2);
  line(c, lens, ink, 1.8);
  line(c, wall, ink, 2.4);
  const cuts = new Path2D();
  for (let i = 0; i < 46; i++) {
    const a = .5 + i * .038;
    cuts.moveTo(196 * Math.cos(a), 196 * Math.sin(a));
    cuts.lineTo(202 * Math.cos(a + .02), 202 * Math.sin(a + .02));
  }
  line(c, cuts, ink, .7);
}));

const messages = bundles.map(d => new Path2D(d));
/** The octopus's eye with its signals, `alpha` of them seen. */
function octopusEye(c: Pen, t: number, alpha: number) {
  c.drawImage(octopusEyeball(), OCT.x, OCT.y, OCT.w, OCT.h);
  faded(c, alpha, () => messages.forEach((path, i) => {
    c.save();
    c.setLineDash([9, 61]);
    c.lineDashOffset = -t * 70 - i * 27;
    line(c, path, umber, 5);
    line(c, path, signal, 3.4);
    c.restore();
  }));
}

// ---------- names ----------

/** A name with a thin line to its thing, `alpha` of it seen. */
export function tag(c: Pen, text: string, x: number, y: number, to: [number, number], alpha = 1, size = 31) {
  faded(c, alpha, () => {
    c.save();
    c.font = `700 ${size}px ${getComputedStyle(document.documentElement).getPropertyValue("--sans")}`;
    const w = c.measureText(text).width;
    c.restore();
    const over = to[0] > x && to[0] < x + w, from = over ? [to[0], y + (to[1] > y ? 8 : -size)] : [to[0] < x ? x - 7 : x + w + 7, y - size * .34];
    line(c, `M${from[0]} ${from[1]}L${to[0]} ${to[1]}`, C.paper, 6);
    line(c, `M${from[0]} ${from[1]}L${to[0]} ${to[1]}`, C.ink, 2.4);
    dot(c, to[0], to[1], 4.6, C.ink);
    tallWords(c, [text], y, { size, x, align: "left", plain: true, edge: wash(C.paper, .92) });
  });
}

/** A ring drawn round a spot, `k` of the way. */
export function spotRing(c: Pen, [x, y]: [number, number], r: number, k: number) {
  if (k <= 0) return;
  const ring = new Path2D();
  ring.arc(x, y, r, -1.9, -1.9 + (k < 1 ? 2 * Math.PI * k : 7));
  line(c, ring, C.selfish, 3.6);
}

// ---------- side by side ----------

const HALF = .6, OURS: Stand = { x: 137, y: 252, size: HALF };
export const THEIRS: Stand = { x: 403, y: 252, size: HALF };
export const LENS = { r: 121, y: 634 };

export interface Glass { x: number; y: number; r: number; zoom: number }
/** A round close view of a back wall under falling light. `turn` rolls the wall inside the glass and `dark` puts its cells out. */
export function glassAt(c: Pen, g: Glass, kind: "human" | "octopus", t: number, o: { turn?: number; dark?: number; wires?: number; until?: number } = {}) {
  const round = new Path2D(), { turn = 0, dark = 0 } = o;
  round.arc(g.x, g.y, g.r, 0, 7);
  fill(c, round, C.paper);
  c.save();
  c.clip(round);
  c.translate(g.x, g.y);
  c.scale(g.zoom, g.zoom);
  const middle = kind === "human" ? 290 : 272, light = rain(sheets[kind], 0, 60, 9, 170, 61).filter(l => l.at < (o.until ?? 60) && Math.abs(l.at - t) < 4);
  if (turn) {
    // The wall carries its ground with it, so that its edge never shows; the light keeps coming from above.
    c.save();
    c.rotate(turn);
    c.translate(0, -middle);
    retina(c, sheets[kind], t, { light, speed: 300, wires: o.wires });
    c.restore();
    faded(c, dark, () => {
      const beam = rain(sheets.octopus, 0, 6, 11, 215, 17);
      for (const { i, at } of beam) {
        const x = sheets.octopus.xs[i], stop = -20 + 60 * Math.sin(i * 2.7), y = -240 + ((t - at) * 150 + 3000) % 460;
        const k = clamp((stop - y) / 40);
        if (y > stop) continue;
        faded(c, .35 + .65 * k, () => {
          line(c, `M${x} ${y - 30}V${y}`, wash(C.energy, .55), 3);
          dot(c, x, y, 4.4, C.energy);
          c.lineWidth = 1.2;
          c.strokeStyle = umber;
          c.stroke();
        });
      }
    });
  } else {
    c.translate(0, -middle);
    retina(c, sheets[kind], t, { light, speed: 300, wires: o.wires ?? .4 });
  }
  c.restore();
  line(c, round, C.ink, 3.4);
  line(c, round, mix(C.energy, C.paper, .3), 1);
}

/** A glass with the spot on the eye that it shows. */
function glass(c: Pen, x: number, kind: "human" | "octopus", from: [number, number], t: number, wires: number, focus: number) {
  const spot = 15, [fx, fy] = from, reach = LENS.y - fy, far = Math.hypot(x - fx, reach), way = Math.atan2(reach, x - fx);
  for (const s of [-1, 1]) {
    const a = way + s * Math.acos(clamp((spot - LENS.r) / far, -1, 1));
    line(c, `M${fx + spot * Math.cos(a)} ${fy + spot * Math.sin(a)}L${x + LENS.r * Math.cos(a)} ${LENS.y + LENS.r * Math.sin(a)}`, wash(C.ink, .55), 1.2);
  }
  const small = new Path2D();
  small.arc(fx, fy, spot, 0, 7);
  line(c, small, C.ink, 2);
  glassAt(c, { x, y: LENS.y, r: LENS.r, zoom: .72 }, kind, t, { wires });
  const ring = new Path2D();
  ring.arc(x, LENS.y, LENS.r + 6, 0, 7);
  faded(c, focus, () => line(c, ring, C.selfish, 5));
}

/** The pair stands a little smaller than drawn, so that the words have room below it. */
export const PAIR: Stand = { x: 32, y: 12, size: .88 };
/** The two eyes under the same light, and under each what its back wall looks like. `taken`: our glass has left its place. */
export function compareEyes(c: Pen, t: number, { front = 0, behind = 0, taken = false } = {}) {
  c.save();
  c.translate(PAIR.x, PAIR.y);
  c.scale(PAIR.size, PAIR.size);
  upright(c, OURS, () => {
    // The nerve goes on behind the glass and ends there.
    c.save();
    c.beginPath();
    c.rect(-900, -900, 900 + (LENS.y - OURS.y) / HALF, 1800);
    c.clip();
    drawEyeball(c);
    traffic(c, t, 1);
    c.restore();
    rays(c, t, 1, [176, -22]);
  });
  upright(c, THEIRS, () => {
    octopusEye(c, t, 1);
    rays(c, t, 1, [170, -14]);
  });
  if (!taken) glass(c, 137, "human", place([DISC[0] + 6, DISC[1]], OURS), t, .4 + 1.6 * front, front);
  glass(c, 403, "octopus", place([184, 34], THEIRS), t, .4 + 1.6 * behind, behind);
  for (const [text, x] of [[tr("人", "Human"), 137], [tr("章鱼", "Octopus"), 403]] as const) tallWords(c, [text], 82, { size: 38, x, edge: wash(C.paper, .9) });
  tag(c, tr("电线在前", "wiring in front"), 66, 800, [92, 572], 1, 29);
  tag(c, tr("电线在后", "wiring behind"), 340, 800, [386, 690], 1, 29);
  c.restore();
}
