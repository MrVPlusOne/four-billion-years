// Branch lengths are schematic. Leave the order of divergence of the
// mitochondrial lineage and the other members of this group unresolved.
import { tr } from "../../i18n";
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, bacterium, mitochondrion, nucleus } from "../cells";
import { edge, pale, surface } from "../cells-art";
import { C, W, H, cached, camera, clamp, drawn, ease, faded, lerp, mix, say, wash } from "../kit";
import type { Plan } from "./margulis";

const bark = mix(C.energy, C.ink, .77), fresh = mix(C.ok, C.ink, .18);
export const sampleX = 206;
type Point = [number, number];

function limb(a: Point, b: Point, d: Point, e: Point, from: number, to: number, w: number, tip: number) {
  const path = new Path2D();
  path.moveTo(...a);
  path.bezierCurveTo(...b, ...d, ...e);
  function at(t: number): Point {
    const u = 1 - t;
    const axis = (i: number) => u ** 3 * a[i] + 3 * t * u * u * b[i] + 3 * t * t * u * d[i] + t ** 3 * e[i];
    return [axis(0), axis(1)];
  }
  const outline = new Path2D(), ink = new Path2D(), rand = brushRandom(w * 67 + tip);
  let length = 0;
  for (let i = 0; i <= 120; i++) {
    const t = 1 - Math.abs(1 - i / 60), s = i < 60 ? 1 : -1;
    const [x, y] = at(t), [x1, y1] = at(t + 1 / 60);
    const step = Math.hypot(x1 - x, y1 - y);
    if (i < 60) length += step;
    const r = s * (lerp(w, tip, t ** .6) + .6 * rand()) / step;
    outline.lineTo(x + r * (y1 - y), y - r * (x1 - x));
  }
  outline.closePath();
  for (let i = 0; i < 3 * w; i++) {
    const offset = rand() * 2 - 1, start = rand() * .85, span = .07 + rand() * .48;
    for (let j = 0; j <= 15; j++) {
      const t = start + j * span / 15, [x, y] = at(t), [u, v] = at(t + .01);
      const r = (offset + .065 * Math.sin(j * .51 + i)) * lerp(w, tip, t ** .6) / Math.hypot(u - x, v - y);
      if (j) ink.lineTo(x + r * (v - y), y - r * (u - x));
      else ink.moveTo(x + r * (v - y), y - r * (u - x));
    }
  }
  return { path, from, to, w, length, outline, ink };
}

const fork: Point = [405, 430], left: Point = [206, 267], kin: Point = [580, 330];
const branches = [
  limb([359, 603], [390, 533], [425, 502], fork, 0, .24, 62, 22),
  limb(fork, [339, 331], [291, 399], left, .24, .59, 17, 10),
  limb(left, [169, 219], [107, 235], [97, 167], .59, .94, 9, 3),
  limb(left, [188, 178], [251, 185], [232, 100], .59, 1, 9, 3),
  limb(left, [180, 290], [115, 261], [90, 329], .59, .94, 8, 3),
  limb(fork, [444, 367], [530, 427], kin, .24, .57, 20, 13),
  limb(kin, [537, 260], [426, 289], [388, 178], .57, .99, 11, 3),
  limb(kin, [599, 230], [534, 222], [575, 128], .57, 1, 10, 3),
  limb(kin, [648, 260], [741, 266], [741, 165], .57, 1, 10, 3),
  limb(kin, [666, 320], [786, 367], [867, 305], .57, .95, 10, 3),
];

function wood(c: Pen) {
  for (const { outline, ink, w } of branches) {
    fill(c, outline, mix(bark, C.paper, .29));
    line(c, outline, bark, 1.5);
    c.save();
    c.clip(outline);
    line(c, ink, wash(bark, .72), 1.2);
    if (w > 15) bloom(c, 411, 489, 85, 122, C.ink, .45, 7);
    grain(c, outline, .94);
    c.restore();
  }
}

function trunk(c: Pen, k: number, lit: number, trace: number) {
  for (const { path, w, length, from, to } of branches) {
    const progress = clamp((k - from) / (to - from));
    if (!progress) continue;
    drawn(c, path, length, progress, bark, .66 * w);
  }
  // The fine lines are the last strokes of the brush.
  faded(c, ease(k, .76, .24), () => {
    c.drawImage(cached("wood", () => plate(W, H, wood)), 0, 0, W, H);
  });
  for (const [ink, width] of [[pale(C.ok, .44), .61], [fresh, .35]] as const) {
    for (const { path, w, length, from, to } of branches.slice(5)) {
      const progress = clamp((lit - from + .24) / (to - from));
      drawn(c, path, length, progress, ink, w * width);
    }
  }
  // Follow just the mitochondrial path before we widen to its relatives.
  for (const [ink, width] of [[C.paper, .89], [C.proton, .58]] as const) for (const i of [5, 7]) {
    const { path, w, length } = branches[i];
    const progress = clamp(2 * trace - (i === 7 ? 1 : 0));
    drawn(c, path, length, progress, ink, w * width);
  }
}

function guests(c: Pen, t: number, u: number, x: number, y: number, plant: boolean) {
  faded(c, u, () => {
    c.translate(x, y);
    if (plant) {
      const wall = new Path2D("M-75-29Q-72-51-19-64Q17-71 59-49Q75-39 75-14L70 30Q62 52 19 62Q-16 70-55 45Q-76 37-75-29Z");
      surface(c, wall, 78, 71, pale(C.selfish, .86));
      line(c, wall, edge(C.selfish), 4);
      line(c, wall, pale(C.selfish), 2);
      nucleus(c, -32, -32, 34, { t });
    } else {
      animalCell(c, 0, 0, 150, { cut: 0, t });
      nucleus(c, 38, 27, 38, { t });
    }
    const rods = plant ? [[32,-32,.18],[-43,18,-.54],[3,38,-.24],[48,6,1.15]] : [[-23,-31,.51],[-21,34,1.02]];
    for (const [a, b, angle] of rods) {
      bacterium(c, a, b + 1.3 * Math.sin(t + a), plant ? 32 : 36, { t, angle });
    }
  });
}

export function family(c: Pen, t: number, p: Plan) {
  const grow = clamp((t - p.found - .24) / 1.15);
  const focus = ease(t, p.kin, 1.89);
  const enter = ease(t, p.inside, 1.05), house = ease(t, p.inside + .45, 1.05);
  const again = ease(t, p.back, 2.5);
  camera(c, 480 + 143 * focus, 270 - 48 * focus, 1 + .34 * focus - .05 * again, () => {
    faded(c, grow, () => {
      c.drawImage(cached("boughs", () => plate(W, H, q => {
        const shape = new Path2D("M0 0H960V540H0Z");
        bloom(q, 184, 200, 173, 122, C.machine, .1, 73);
        bloom(q, 632, 222, 268, 135, C.ok, .09, 191);
        bloom(q, 381, 498, 259, 75, bark, .16, 39);
        grain(q, shape, .13);
      })), 0, 0, W, H);
    });
    trunk(c, grow, ease(t, p.kin, 1.91), ease(t, p.found + 1.04, .89));
    faded(c, ease(grow, .66, .32) * (1 - focus), () => {
      bacterium(c, 232, 81, 97, { t, angle: -.36, width: 55 });
      bacterium(c, 90, 334, 111, { t, angle: -.37, width: 32, bend: -.41 });
    });
    faded(c, ease(grow, .57, .4), () => {
      guests(c, t, enter, 388, 160, true);
      guests(c, t, house, 741, 150, false);
      bacterium(c, 741, 150, 115 - 53 * house, { t, angle: -.25 + .037 * Math.sin(t) });
      bacterium(c, 870, 292, 111, { t, angle: -.61, bend: .49 });
    });
    // The three specimens travel from the left edge of the alignment.
    const land = ease(t, p.found + .2, 1.32);
    bacterium(c, lerp(sampleX, 97, land), 121 + 22 * land, 198 - 94 * land,
      { t, angle: .51 * land, bend: -.68 + 1.5 * land, width: 57 - 15 * land, alpha: 1 - focus });
    bacterium(c, lerp(sampleX, 388, land), 393 - 233 * land, 198 - 83 * land - 53 * enter,
      { t, angle: .26 * land + .037 * Math.sin(t) * land, bend: .25 * (1 - land) });
    mitochondrion(c, lerp(sampleX, 575, land), 257 - 139 * land, 236 - 86 * land, { t, angle: -.096 * land });
    say(c, tr("线粒体", "Mitochondrion"), 575, 58, {
      size: 23, weight: 650, color: edge(C.proton), alpha: ease(land, .48, .52) * (1 - ease(t, p.pull - .3, .34) + ease(t, p.back + .84, .45)),
    });
  });
}
