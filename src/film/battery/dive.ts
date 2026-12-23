// All lengths in the dive share one scale, in frame units per micrometre.
import { tr } from "../../i18n";
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, camera, ease, faded, ground, mix, say, wash } from "../kit";
import { membrane, pump, pumpGap, pumpSize } from "../membrane";
import { THIGH, bundles, fibres, stand } from "./dive-art";
import { BEAN_EDGE, BEAN_INK, BEAN_SIZE, RIND, SKINS, bean } from "./oxygen-art";
import { ONE, stairName } from "./pump";
import { ledge, staircase } from "./pump-art";
import { PUMPS, THICK, Y } from "./pump-run";

const human = .00026;
const near = (s: number, a: number, b: number) => ease(Math.log(s / a), 0, Math.log(b / a));

// Run at constant speed in doublings. Round the corners where the narration
// asks us to slow for a closer look, without stopping at intermediate scales.
function magnification(t: number, ...marks: [number, number][]) {
  // Average the log over a 0.8 s shutter. The integral of each constant
  // velocity segment is the difference of two rounded ramps.
  const ramp = (x: number) => x < -.4 ? 0 : x > .4 ? x : (x + .4) ** 2 / 1.6;
  let z = Math.log(marks[0][1]);
  for (let i = 1; i < marks.length; i++) {
    const [a, x] = marks[i - 1], [b, y] = marks[i];
    z += Math.log(y / x) * (ramp(t - a) - ramp(t - b)) / (b - a);
  }
  return Math.exp(z);
}

/** A measured length in the corner. Each one is shown only while its bar is long enough to read and still fits its paper. */
function ruler(c: Pen, s: number) {
  // Micrometres, and the magnifications between which each is used.
  const lengths: [length: number, text: string, from: number, to: number][] = [
    [500000, tr("50 厘米", "50 cm"), 0, human * 2], [50, tr("50 微米", "50 µm"), .7, 4.6],
    [10, tr("10 微米", "10 µm"), 4.7, 24], [1, tr("1 微米", "1 µm"), 28, 230],
    [.2, tr("0.2 微米", "0.2 µm"), 240, 1000], [.01, tr("10 纳米", "10 nm"), 3400, 20000],
  ];
  const paper = cached("ruler", () => plate(208, 116, p => {
    bloom(p, 97, 55, 85, 43, C.paper, 3.2, 32);
    bloom(p, 103, 56, 78, 42, C.paper, 2.7, 16);
  }));
  for (const [length, text, from, to] of lengths) {
    const w = s * length;
    faded(c, (from ? near(s, from, from * 1.2) : 1) * (to < Infinity ? 1 - near(s, to / 1.2, to) : 1), () => {
      c.drawImage(paper, 11, 10, Math.max(208, w + 96), 116);
      const path = `M56 77v9h${w}v-9`;
      c.lineCap = "butt";
      line(c, path, C.paper, 7);
      line(c, path, C.ink, 3.4);
      say(c, text, 55, 55, { size: 28, weight: 650, align: "left", halo: false });
    });
  }
}

export function paint(c: Pen, t: number, m: Moments) {
  const start = m("dive"), look = m("dive", "往你身体里看", "Look inside");
  const cell = m("dive", "这是一个细胞", "Here's one cell");
  const inside = m("dive", "里面，常常有", "It often has");
  const many = m("dive", "几百上千个线粒体", "hundreds of mitochondria");
  const name = m("dive", "线粒体", "mitochondria");
  const closer = m("dive", "凑近一个", "Get closer to one");
  const open = m("dive", "还有一层膜", "there's another membrane");
  const folded = m("dive", "折了一道又一道", "folded over and over");
  const stairs = m("dive", "楼梯，就修在", "The staircase is built");
  // Keep the cutaway legible even when the two short clauses run together.
  const intoFold = Math.max(open + 2, folded + .86);
  const s = magnification(t,
    [look + .05, human],
    [cell + .64, 1.55], [inside + .22, 4.3],
    [many - .2, 16], [closer, 39], [open, 374], [intoFold, 410],
    [Math.min(stairs + 1.3, m.end("dive") - .9), END]);
  const lit = ease(t, cell, .6), enter = ease(t, inside, .85);
  if (s < 25) camera(c, 0, 0, 1, () => {
    // The upright thigh comes level as we close in, and its fibres with it.
    const turn = near(s, human * 1.6, .3);
    if (s <= 4500 / 86000) stand(c, .5 - .5 * Math.cos(2.4 * (t - start)), s / human, turn, ease(t, look, .49), ease(t, look - .4, .4));
    c.rotate(THIGH * (1 - turn));
    for (const [i, size] of [86000, 10800].entries()) {
      const w = size * s;
      if (w < 47000) faded(c, near(w, 1160, 4500), () => bundles(c, w, i));
    }
    faded(c, near(s, .42, 1.22), () => {
      c.fillStyle = mix(C.paper, C.selfish, .16);
      c.fillRect(-600, -360, 1200, 720);
      c.scale(s, s);
      fibres(c, s, enter, lit);
    });
  });
  faded(c, near(s, 6, 11), () => c.drawImage(ground("water"), 0, 0, W, H));
  faded(c, lit * (1 - ease(t, inside + .3, .57)), () => {
    const pointer = `M702 84H656L549 ${270 - 23 * s}`;
    line(c, pointer, wash(C.paper, .89), 5);
    line(c, pointer, C.ink, 1.7);
    say(c, tr("一个肌细胞", "One muscle cell"), 714, 84, { align: "left", weight: 650, size: 23 });
  });
  // They are there as they are counted.
  const seen = ease(t, Math.min(many - .65, inside + .55), .5);
  faded(c, seen, () => {
    camera(c, 0, 0, 1, () => population(c, s, t, closer));
    mitochondrion(c, s, t, ease(t, open, .43));
  });
  faded(c, ease(t, name, .5) * (1 - ease(t, open - .47, .47)), () => {
    const leader = `M706 77H651L${480 + .16 * s} ${270 - .36 * s}`;
    line(c, leader, C.paper, 5.3); line(c, leader, C.ink, 1.6);
    const card = cached("name", () => plate(273, 97, p => {
      bloom(p, 134, 48, 106, 33, C.paper, 3, 1);
      bloom(p, 131, 48, 104, 29, C.paper, 3, 3);
    }));
    c.drawImage(card, 667, 29, 273, 97);
    say(c, tr("线粒体", "Mitochondrion"), 799, 77, { size: 24, weight: 650 });
  });
  stairName(c, ease(t, stairs, .6) * near(s, .7 * END, END));
  ruler(c, s);
}

// The same mitochondrion that the breath went into, from one of hundreds to the
// cutaway. At this scale a unit is 2.5 nm. The origin is a spot on the level
// stretch of its inner skin, with the matrix below: that is where the dive ends.
const GROWN = 1.85, blue = mix(BEAN_INK, C.membrane, .22), edge = BEAN_EDGE;
const placed = (p: Path2D, x: number, y: number) => {
  const path = new Path2D();
  path.addPath(p, new DOMMatrix().scale(GROWN).translate(x, y));
  return path;
};
const [SX, SY] = SKINS.seat, MIDDLE = [-SX * GROWN, -SY * GROWN], GAP = RIND * GROWN;
const hull = placed(SKINS.outer, 0, 0), outer = placed(SKINS.outer, -SX, -SY), inner = placed(SKINS.inner, -SX, -SY);

const shell = (small: boolean) => cached(small ? "small" : "shell", () => {
  const k = small ? .2 : 1;
  return plate(800 * k, 420 * k, c => {
    c.scale(k, k); c.translate(400, 210);
    fill(c, hull, mix(blue, C.machine, .3));
    c.save(); c.clip(hull);
    bloom(c, -190, -120, 213, 85, C.paper, .62, 22);
    bloom(c, 111, -65, 213, 104, C.membrane, .3, 17);
    bloom(c, -84, 99, 313, 80, edge, .46, 10);
    bloom(c, 254, 75, 143, 123, edge, .34, 18);
    // The folds inside show through faintly.
    if (!small) faded(c, .16, () => line(c, placed(SKINS.inner, 0, 0), edge, 5));
    grain(c, hull, .62); c.restore();
    line(c, hull, edge, small ? 18 : 5);
    line(c, hull, mix(C.membrane, C.paper, .7), small ? 5 : 1.6);
  });
});

const neighbours = () => {
  const rand = brushRandom(664);
  const field = [];
  for (let i = -9; i <= 9; i++) for (let j = -29; j <= 29; j++) {
    if ((!i && !j) || rand() < .13) continue;
    const x = j * 4.4 + (rand() - .5) * 2.5 + (i % 2) * 1.6;
    const y = i * 2.68 + (rand() - .5) * 1.23;
    if (Math.abs(y + 24) < 4.5 && Math.abs(x + 46) < 8 || Math.abs(y - 24) < 4.5 && Math.abs(x - 56) < 8) continue;
    field.push({ x, y, length: 1.15 + rand() * .96, a: (rand() - .5) * 2.05, phase: rand() * 13, pair: rand() < .16 || (!i && j === -1) });
  }
  return field;
};
const field = neighbours();

function population(c: Pen, s: number, t: number, closer: number) {
  const tile = shell(true);
  const pale = 1 - near(s, 42, 280) * .59;
  for (const b of field) {
    const x = b.x + .14 * Math.cos(t * .75 + b.phase), y = b.y + .17 * Math.sin(t + b.phase);
    if (Math.abs(x) * s > 485 + 2 * s || Math.abs(y) * s > 275 + 2 * s) continue;
    c.save(); c.translate(x * s, y * s);
    c.rotate(b.a + .13 * Math.sin(t * .85 + b.phase));
    c.globalAlpha *= (.88 + .12 * Math.sin(b.phase)) * pale;
    const w = b.length * s;
    if (!b.pair) c.drawImage(tile, -w / 2, -.265 * w, w, .53 * w);
    else {
      // The tips touch first. Their common waist widens as the two
      // outlines give way to one, with roughly the same total area.
      const joined = ease(t, closer - 1.07 + .08 * b.phase, 1.81);
      const d = (.475 - .20 * joined) * w, fuse = ease(joined, .69, .27);
      faded(c, 1 - fuse, () => {
        for (const side of [-1, 1]) c.drawImage(tile, side * d - .34 * w, -.18 * w, .68 * w, .36 * w);
      });
      faded(c, fuse, () => c.drawImage(tile, -.615 * w, -.205 * w, 1.23 * w, .41 * w));
    }
    c.restore();
  }
}

function rim(c: Pen, path: Path2D | string, k: number) {
  line(c, path, edge, 2 + 4 / k);
  line(c, path, C.membrane, 2 + 2 / k);
  line(c, path, C.water, .75 + .44 / k);
}

function mitochondrion(c: Pen, s: number, t: number, cut: number) {
  const k = s / 400;
  c.save();
  // At the very end the wall stands where the next shot has it.
  c.translate(W / 2, H / 2 + (Y - ONE.y) * ONE.zoom * near(s, 5000, END));
  c.rotate((-.14 + .042 * Math.cos(t * 1.2)) * (1 - near(s, 400, 2000)));
  c.scale(k, k);
  // The whole of it in the middle at first, then the stretch of wall.
  const off = 1 - near(s, 430, 2000);
  c.translate(-MIDDLE[0] * off, -MIDDLE[1] * off);
  if (cut < 1) {
    const [x, y] = [MIDDLE[0] - 400, MIDDLE[1] - 210];
    faded(c, 1 - near(s, 97, 145), () => c.drawImage(shell(true), x, y, 800, 420));
    faded(c, near(s, 41, 116), () => c.drawImage(shell(false), x, y, 800, 420));
  }
  // Wait until the folds on either side have left the frame and there is room to resolve the gate and its electron seat.
  const focus = near(k, 5, 8.5);
  if (cut > 0 && k < 14) {
    c.save();
    const opening = new Path2D();
    opening.ellipse(...MIDDLE as [number, number], 469 * cut, 249 * cut, 0, 0, 2 * Math.PI);
    c.clip(opening);
    const [w, h] = [BEAN_SIZE[0] * GROWN, BEAN_SIZE[1] * GROWN];
    c.drawImage(bean(), MIDDLE[0] - w / 2, MIDDLE[1] - h / 2, w, h);
    // As the skin resolves into lipids, keep its pigment on the surrounding
    // folds but let the detailed drawing take over here.
    if (focus > 0) {
      const rest = new Path2D();
      rest.rect(-500, -120, 1000, 540);
      rest.rect(-60, -4, 120, 8);
      faded(c, 1 - focus, () => rim(c, "M-60 0H60", k));
      c.clip(rest, "evenodd");
    }
    line(c, outer, edge, 3.8);
    line(c, outer, C.water, 1);
    rim(c, inner, k);
    c.restore();
  }
  if (focus > 0) {
    // Above the wall lies the narrow space between the two skins, below it the matrix.
    faded(c, near(k, 6.5, 13), () => {
      c.drawImage(ground("water"), -540 / k, -360 / k, 1080 / k, 720 / k);
      c.fillStyle = wash(C.membrane, .21);
      c.fillRect(-540 / k, -GAP, 1080 / k, GAP);
    });
    faded(c, focus, () => {
      c.scale(400 / GRAIN, 400 / GRAIN);
      wall(c, t, GRAIN / s * 530);
      if (k < 18) membrane(c, { x0: -3980, x1: 3980, y: -GAP * GRAIN / 400, thick, t });
    });
  }
  c.restore();
}

// Five nanometres of lipid. The wall is drawn in units of 1 / GRAIN micrometres, and the
// dive goes on until one pump, with its step of the staircase, has the frame to itself.
const GRAIN = 11600, thick = .005 * GRAIN, END = THICK * ONE.zoom / .005;
/** The next shot's units, in these. */
const FIT = thick / THICK;
function wall(c: Pen, t: number, reach: number) {
  const stations = PUMPS.map(x => (x - ONE.x) * FIT);
  const others = [-3310, -3030, -2300, -2000, -1740, -1040, -820, -584, 590, 820, 1060, 1820, 2190, 2450, 2700, 3440];
  const pumps = [...stations, ...others];
  membrane(c, { x0: -3980, x1: 3980, thick, t, gaps: pumps.map(x => pumpGap(x, thick)) });
  const next = (paint: () => void) => {
    c.save();
    c.scale(FIT, FIT);
    c.translate(-ONE.x, -Y);
    paint();
    c.restore();
  };
  // Not before its lower end has left the frame.
  const step = near(GRAIN * 530 / reach, 15000, 25000);
  next(() => staircase(c, step, undefined, { lift: 0, lit: 0 }));
  pumps.forEach((x, i) => {
    if (Math.abs(x) < reach + 120) pump(c, x, 0, pumpSize(thick), { station: ([1, 2, 3] as const)[i % 3], inner: 0, outer: 0 });
  });
  next(() => ledge(c, step, 0));
}
